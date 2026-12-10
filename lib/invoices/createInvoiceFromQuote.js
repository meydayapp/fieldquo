// lib/invoices/createInvoiceFromQuote.js
//
// Build a DRAFT invoice from an accepted quote. Shared by BOTH paths so they
// can never diverge (AGENTS.md failure class #4):
//   • the automatic path — a client approving a quote from the public link, and
//   • the manual "Convert to invoice" button (the override, for when the office
//     agrees to proceed off a phone call rather than the client link).
//
// Idempotent: one invoice per quote (the primary invoice, parentInvoiceId null).
// A second approval webhook, or a manual click after the auto-path already ran,
// returns the existing invoice instead of creating a duplicate the client would
// dispute.
//
// ── Why a transaction + row lock, and not a @unique on Invoice.quoteId ─────
//
// The obvious DB-level fix — `Invoice.quoteId String? @unique`, caught the
// same way Payment.stripePaymentIntentId's P2002 already is — was tried and
// rejected: it is actively wrong, not just risky over old data. Editing a
// SENT invoice creates a new VERSION row that deliberately carries the SAME
// quoteId as the original (app/api/invoices/[id]/route.js, the amend insert:
// `quoteId: existing.quoteId`) — a flat unique constraint would reject the
// very next time anyone amends an invoice raised from a quote, which is
// ordinary, frequent behaviour, not a bug to guard against. A composite
// `@@unique([quoteId, parentInvoiceId])` doesn't help either — Postgres
// treats every NULL in a unique index as distinct, so two ROOT invoices
// (parentInvoiceId: null) racing for the same quote would sail straight
// through it. What's actually needed is a unique index on quoteId scoped to
// `WHERE parentInvoiceId IS NULL` — a partial index Prisma's schema.prisma
// has no syntax for, and this repo has no migration files to hand-write raw
// SQL into (`prisma db push` reconciles the database to match schema.prisma;
// an index it doesn't know about is drift the next push could silently drop).
//
// `SELECT ... FOR UPDATE` inside a transaction gets the same guarantee this
// specific race needs without any of that: whichever of two concurrent
// accepts gets there first holds the lock on the Quote row until it commits,
// so the second can't even run its own "does an invoice already exist" check
// until the first is already done.

import { offlineDiscountAmount } from "@/lib/payments/offlineDiscount";
import { promoSaving } from "@/lib/quotes/promoDiscount";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { allocateInvoiceNumber } from "@/lib/invoices/invoiceNumber";
import { carriedClientPo } from "@/lib/documents/clientPo";
import { resolveAddOnRows } from "@/lib/quotes/addOnText";

// The invoice number sequence is the server's to own — never client-side.
// Moved to lib/invoices/invoiceNumber.js, which also decides when an invoice
// borrows its quote's number. Re-exported so existing importers are unchanged.
export {
  getNextInvoiceNumber,
  invoiceNumberFromQuote,
} from "@/lib/invoices/invoiceNumber";

/**
 * @param {string} quoteId
 * @param {object} [opts]
 * @param {string|null} [opts.createdById] the staff member, when there is one
 *   (the public approval path has no member — pass null).
 * @returns {{ invoice: object|null, created: boolean, reason: string }}
 *   reason ∈ "created" | "exists" | "not_found" | "not_accepted"
 */
const round2 = (n) => Math.round(Number(n) * 100) / 100;

export async function ensureInvoiceForQuote(quoteId, { createdById = null, db: deps } = {}) {
  const prisma = deps || db;

  return prisma.$transaction(async (tx) => {
    // Serialises every concurrent call for THIS quote — see the file header
    // for why this replaces a @unique constraint rather than sitting beside
    // a check-then-create the way the old version did.
    await tx.$queryRaw`SELECT id FROM "Quote" WHERE id = ${quoteId} FOR UPDATE`;

    const quote = await tx.quote.findUnique({
      where: { id: quoteId },
      include: {
        scopeGroups: { orderBy: { sortOrder: "asc" } },
        // Only the extras the client actually ticked — a declined add-on must
        // never reach the invoice.
        addOns: { where: { selected: true }, orderBy: { sortOrder: "asc" } },
      },
    });
    if (!quote) return { invoice: null, created: false, reason: "not_found" };
    if (quote.status !== "accepted")
      return { invoice: null, created: false, reason: "not_accepted" };

    const existing = await tx.invoice.findFirst({
      where: { quoteId: quote.id, parentInvoiceId: null },
    });
    if (existing) return { invoice: existing, created: false, reason: "exists" };

    // Q-2026-0008 bills as INV-2026-0008. One quote, one invoice, one number to
    // match them by — see lib/invoices/invoiceNumber.js.
    const nextNumber = await allocateInvoiceNumber(tx, {
      companyId: quote.companyId,
      quoteNumber: quote.quoteNumber,
    });

    // Flatten from scope groups (the group label prefixes each item) — NOT from
    // quote.lineItems, which is null for every quote built with the scope-group
    // builder. Plus the ticked add-ons.
    const scopeItems = quote.scopeGroups.flatMap((g) => {
      const items = Array.isArray(g.lineItems) ? g.lineItems : [];
      return items.map((li) => ({
        ...li,
        description: g.label ? `${g.label}: ${li.description}` : li.description,
      }));
    });
    // The invoice inherits `language: quote.language` below, so the extras it
    // bills have to be worded in that language too — otherwise a French quote
    // whose extras an estimator typed in English produces a French invoice
    // with English lines on it, which is the mixed-language document
    // AGENTS.md's white-label rule exists to prevent. A lookup on the stored
    // draft (lib/quotes/addOnText.js), never a translation at billing time.
    const addOnItems = resolveAddOnRows(quote.addOns, quote.language).map((a) => ({
      description: a.description,
      quantity: 1,
      amount: Number(a.amount),
    }));
    const lineItems = [
      ...(scopeItems.length ? scopeItems : Array.isArray(quote.lineItems) ? quote.lineItems : []),
      ...addOnItems,
    ];

    // acceptedTotal is exactly what the client agreed to (extras included), set
    // when they approved — preferring it makes the invoice match the number on the
    // page they clicked. Fall back to the quote's own total for quotes accepted
    // before this existed or marked accepted by hand.
    const useAccepted = quote.acceptedTotal !== null;

    // ── The e-transfer / cheque discount the client chose ─────────────────
    //
    // Folded INTO `discount` so every reader of subtotal − discount + tax
    // stays right, and recorded beside it so the document can say what part
    // of the discount it is and "How to pay" can leave the card link off
    // (lib/payments/offlineDiscount.js). The amount is derived from the same
    // base the approval route used — the accepted subtotal less the flat
    // discount — and only when the client's choice was recorded.
    const offlinePct = Number(quote.offlineDiscountPct);
    const offlineAmount =
      quote.offlineDiscountChosen === true && useAccepted && Number.isFinite(offlinePct) && offlinePct > 0
        ? offlineDiscountAmount(Number(quote.acceptedSubtotal) - Number(quote.discount), offlinePct)
        : 0;
    // ── The time-limited promotion the client confirmed in time ───────────
    //
    // Folded into `discount` for the same reason, and it is not optional: the
    // invoice's `total` is quote.acceptedTotal, so leaving the saving out of
    // the discount would break subtotal − discount + tax = total and bill the
    // client MORE than they signed for. Clamped by the same pure helper the
    // approval priced it with (lib/quotes/promoDiscount.js), against the same
    // base — the accepted subtotal, less the flat discount, less the
    // e-transfer / cheque discount — so the two can never disagree about the
    // figure.
    const promoAmount =
      quote.promoDiscountChosen === true && useAccepted
        ? promoSaving(quote, Number(quote.acceptedSubtotal) - Number(quote.discount) - offlineAmount)
        : 0;
    const invoiceDiscount = round2(Number(quote.discount) + offlineAmount + promoAmount);

    // The client's PO: the job's when the job has one (a PO is usually issued
    // AFTER the quote is approved, so it is typed onto the job), else the
    // quote's — lib/documents/clientPo.js carriedClientPo. The oldest job is
    // the one the acceptance created, the same rule lib/invoices/jobLink.js
    // reads "the job for this quote" by.
    const quoteJob = await tx.job.findFirst({
      where: { quoteId: quote.id, companyId: quote.companyId },
      orderBy: { createdAt: "asc" },
      select: { clientPoNumber: true },
    });
    const clientPoNumber = carriedClientPo(quoteJob, quote);

    const invoice = await tx.invoice.create({
      data: {
        companyId: quote.companyId,
        invoiceNumber: nextNumber,
        clientId: quote.clientId,
        quoteId: quote.id,
        createdById,
        lineItems,
        subtotal: useAccepted ? quote.acceptedSubtotal : quote.subtotal,
        discount: invoiceDiscount,
        offlineDiscountAmount: offlineAmount > 0 ? offlineAmount : null,
        tax: useAccepted ? quote.acceptedTax : quote.tax,
        // Carried from the quote, not re-derived. The invoice must make the same
        // statement the client already read: a quote raised with tax switched
        // off becomes an invoice with tax switched off, and a zero on either is
        // zero for the same stated reason (lib/tax/documentTax.js).
        taxEnabled: quote.taxEnabled,
        // And what the tax line SAID — rate, what it applied to, the rates
        // month — copied verbatim, so the invoice explains its tax the way
        // the quote did rather than re-resolving against a newer table.
        // Prisma refuses a bare null on a Json column; DbNull is the value.
        taxResolution: quote.taxResolution ?? Prisma.DbNull,
        total: useAccepted ? quote.acceptedTotal : quote.total,
        // Seed the balance owing so it's correct before any payment.
        amountDue: useAccepted ? quote.acceptedTotal : quote.total,
        // Photos come across with the job. A COPY, like lineItems above: the
        // quote can be edited afterwards, and an invoice showing pictures that
        // no longer match what was billed is worse than showing none. Already
        // sanitised on the way into the quote, so it is safe to carry as-is.
        clientPhotos: quote.clientPhotos ?? undefined,
        language: quote.language,
        clientPoNumber,
      },
      include: { client: true },
    });
    return { invoice, created: true, reason: "created" };
  });
}
