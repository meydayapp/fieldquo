// app/api/public/quotes/[token]/route.js
//
// The client's side of a quote. No session — the share token IS the
// credential, same pattern as app/api/kitchen-design/[token].
//
// Because there's no auth, the response is assembled field by field rather
// than passed straight through from Prisma. A spread of the quote row would
// leak internal costing, createdById, the tier group, and the company's whole
// record to anyone with the link.
export const runtime = "nodejs";

import { NextResponse, after } from "next/server";
import { db } from "@/lib/db";
import { getAppOrigin } from "@/lib/appUrl";
import { attachServiceSettings } from "@/lib/documents/loadServiceSettings";
import { loadDocumentCustomFields } from "@/lib/customFields/values";
import { onQuoteAccepted, onQuoteDeclined } from "@/lib/quotes/quoteLifecycle";
import { notifyEvent } from "@/lib/notifications/notify";
import { recordActivity } from "@/lib/activity/log";
import { canPreviewCompanyDocument } from "@/lib/quotes/previewAccess";
import { clientFileHref } from "@/lib/media/fileOpen";
import { buildSignatureRecord } from "@/lib/documents/signatureAudit";
import { resolveClientLanguage } from "@/lib/i18n/clientLanguage";
import { isTextLine } from "@/lib/quotes/textBlocks";
import { resolveAddOnRows } from "@/lib/quotes/addOnText";
import { offlineDiscountLine, offlineDiscountAmount } from "@/lib/payments/offlineDiscount";
import { promoLine, promoSaving, promoStands } from "@/lib/quotes/promoDiscount";
import { taxStatement } from "@/lib/tax/documentTax";
import { documentTaxSentence } from "@/lib/tax/documentSentence";
import { usableSections } from "@/lib/documents/templateKind";
import { financingOffer, financingPhrases } from "@/lib/estimate/financing";
import { loadPhrases } from "@/lib/i18n/phrases";
import { financingTerms } from "@/lib/financing/monthlyEstimate";
import { HOW_TO_PAY_COMPANY_SELECT, depositHowToPay } from "@/lib/payments/offlineMethods";
import { demoSafeContact, demoSafeHowToPay } from "@/lib/demo/clientFacing";
// The proposal beside the quote — story, gallery, documents, reviews,
// services, the day plan — and the waivers attached to it. Loaded per
// company, projected without ids; see lib/proposal/load.js.
import {
  PROPOSAL_COMPANY_SELECT,
  loadProposalContent,
  loadQuoteWaivers,
  loadWorkPlan,
  projectProposal,
} from "@/lib/proposal/load";
import { pendingWaiversForQuote, fileSignedWaiversForJob } from "@/lib/waivers/service";
import { quoteChangeOrderAddendum } from "@/lib/quotes/importOptions";
import { quotePageClientFacts } from "@/lib/quotes/gcSignup";
import { isBusinessClient } from "@/lib/quotes/addToQuoteLink";

// First hop of x-forwarded-for is the client on Vercel. Best-effort — an audit
// record with a null IP is still a valid signature, just weaker evidence.
function clientIp(request) {
  const xff = request.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return request.headers.get("x-real-ip") || null;
}
import {
  resolveServiceContent,
  dominantGlossary,
  dominantProcessSteps,
} from "@/lib/documents/serviceContent";
// From lib/documents, NOT from the PDF section that also uses it — that
// module imports @react-pdf/renderer, and a public endpoint a stranger hits
// on a phone has no business loading a PDF engine to format a percentage.
import { parsePaymentSchedule } from "@/lib/documents/paymentSchedule";
// Pure apart from the Cloudinary-URL test; imports no PDF engine either.
import { measureEvidence } from "@/lib/measure/measureImages";
import { traceOutline } from "@/lib/documentSections/traceOutline";
import { localisedCompany } from "@/lib/i18n/companyText";
import { offerPricing, offersTaken, planStartDate } from "@/lib/servicePlans/templates";

const num = (v) => Number(v ?? 0);

async function loadQuote(token) {
  if (!token) return null;

  const quote = await db.quote.findUnique({
    where: { shareToken: token },
    include: {
      client: {
        // `type` decides two things and is never forwarded itself: the
        // addToQuote boolean below, and whether quotePageClientFacts adds a
        // BUSINESS client's contact block (contactName, email, phone,
        // address — the PDF's own "Prepared for" panel; lib/quotes/gcSignup.js
        // says why that is no new exposure). A homeowner's object is the name.
        // organizationUnit: a business client's department or branch, printed
        // under its name on the page and on the signed PDF — the same line
        // the emailed PDF carries (lib/documents/clientUnit.js), never for a
        // homeowner.
        select: { name: true, email: true, address: true, language: true, type: true, contactName: true, phone: true, organizationUnit: true },
      },
      company: {
        // No id. `present()` returns this object wholesale to an
        // unauthenticated caller, and quote.companyId below covers the one
        // place the id is actually needed.
        select: {
          name: true,
          logoUrl: true,
          brandColor: true,
          email: true,
          phone: true,
          website: true,
          address: true,
          paymentTerms: true,
          currency: true,
          // The deposit's "How to pay" block is built server-side from these
          // and every one is stripped in present() — the homeowner receives
          // the sentences (an e-transfer address), never the settings.
          ...HOW_TO_PAY_COMPANY_SELECT,
          // The company default is only the fallback in resolveClientLanguage,
          // below the quote's own language and the client's preference — but
          // the page still needs it to land somewhere sensible for a client
          // who never set a language on an older quote with none frozen.
          defaultLanguage: true,
          // Stripped back out in present() — see the destructure there. It is
          // selected because the financing block is built from it server-side,
          // not because a stranger should receive the raw setting.
          financing: true,
          // ── Also stripped in present() ────────────────────────────────────
          //
          // These five decide what the TAX LINE on this page is allowed to
          // say, and the decision is made server-side: the page receives
          // `taxKind` and a province name, never the company's tax settings.
          //
          // province/country add no exposure — `address` above already carries
          // both to the same stranger. The other three are settings and are
          // peeled off before the response is built.
          province: true,
          country: true,
          taxRate: true,
          autoApplyLocalTax: true,
          taxMode: true,
          vatRegistered: true,
          usTaxOverrides: true,
          // The "About us" section and the company's section defaults.
          // Stripped from `company` in present() and re-published only
          // through the proposal projection.
          ...PROPOSAL_COMPANY_SELECT,
          // A demo's How-to-pay block and its fictional 555 / example.com
          // contact details stay off the page (lib/demo/clientFacing.js) —
          // decided by this row's own flag, and stripped in present().
          isDemo: true,
        },
      },
      scopeGroups: {
        orderBy: { sortOrder: "asc" },
        include: { category: { select: { key: true, label: true } } },
      },
      addOns: { orderBy: { sortOrder: "asc" } },
      // Maintenance plans on the quote, with their frozen terms. Projected
      // field by field in present() — the template id, the company id and
      // the plan an approval created never leave this file.
      planOffers: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!quote) return null;

  // Per-service wording this company has customised, if any. Attached before
  // present() so the page and the PDF resolve identical content — a client who
  // reads the web quote and then opens the attachment should not find two
  // different documents.
  quote.scopeGroups = await attachServiceSettings(
    db,
    quote.companyId,
    quote.scopeGroups,
  );
  // The company's own boxes flagged for the document. Attached here for the
  // same reason as the scope wording above: present() and the approved PDF
  // read the same object, so the page and the attachment agree. Labels in
  // the document's language, resolved exactly as present() resolves it.
  quote.customFields = await loadDocumentCustomFields(db, quote.companyId, "quote", quote.id, {
    language: resolveClientLanguage({ document: quote, client: quote.client, company: quote.company }),
  });

  return quote;
}

// The rate actually applied to THIS quote, recovered from its own stored
// figures rather than read off the company record.
//
// Those two can differ — a company that changed its tax rate last month must
// not have that change silently reprice a quote sent before it, and a quote
// with tax switched off must stay that way when an extra is added. Deriving
// it from what's on the document keeps the maths consistent with the numbers
// the client is already looking at.
function effectiveTaxRate(quote) {
  if (!quote.taxEnabled) return 0;
  const base = num(quote.subtotal) - num(quote.discount);
  if (base <= 0) return 0;
  return num(quote.tax) / base;
}

const round = (n) => Math.round(n * 100) / 100;

/**
 * Recomputes the document total for a set of chosen extras.
 *
 * THE ONLY PLACE a total involving add-ons is ever produced. The browser
 * shows a figure so the client can see what they're agreeing to, but that
 * figure is never sent back and never trusted — this function recalculates
 * from the prices stored on the server, using only the ids that were ticked.
 * Someone editing the page can change what they SEE; they cannot change what
 * they are charged.
 */
function priceWithAddOns(quote, selectedIds, { payOffline = false, now = new Date() } = {}) {
  const chosen = quote.addOns.filter((a) => selectedIds.includes(a.id));

  const extras = chosen.reduce((s, a) => s + num(a.amount), 0);
  const taxableExtras = chosen
    .filter((a) => a.taxable)
    .reduce((s, a) => s + num(a.amount), 0);

  const rate = effectiveTaxRate(quote);
  const subtotal = round(num(quote.subtotal) + extras);

  // ── The e-transfer / cheque discount, if this quote offered it and the
  // client took it ─────────────────────────────────────────────────────────
  //
  // A flag from the browser, never an amount: the percentage is the one
  // frozen on the quote row (Quote.offlineDiscountPct), and a quote that
  // offered nothing prices the flag as nothing. Taken off the base BEFORE
  // tax — the client saves 3% of what they would otherwise be charged, and
  // tax on money they were never charged is the bug lib/quotes/totals.js
  // exists to prevent — so the tax line drops by the rate on the discount.
  const offlinePct = num(quote.offlineDiscountPct);
  const offlineChosen = payOffline && offlinePct > 0;
  const offlineAmount = offlineChosen
    ? offlineDiscountAmount(subtotal - num(quote.discount), offlinePct)
    : 0;

  // ── The time-limited promotion, if it still stands ───────────────────────
  //
  // The browser sends NOTHING for this — no flag, no amount. The server
  // decides from its own clock and this quote's own row
  // (lib/quotes/promoDiscount.js promoStands), so there is nothing for a page
  // edit to lie about and nothing to trust. A lapsed promotion simply takes
  // nothing off and the approval still succeeds at the full price; it does
  // NOT expire the quote (that gate is validUntil's, below, and untouched).
  //
  // Last off before tax, after the flat discount AND the e-transfer / cheque
  // discount — both may apply at once — and clamped by promoSaving against
  // what is left, so no combination can produce a negative total or a
  // negative tax. The tax line drops by the rate on the saving for the same
  // reason the offline discount's does: the client must not be taxed on money
  // they did not pay.
  const promoChosen = promoStands(quote, now);
  const promoAmount = promoChosen
    ? promoSaving(quote, subtotal - num(quote.discount) - offlineAmount)
    : 0;

  const tax = round(
    Math.max(0, num(quote.tax) + taxableExtras * rate - (offlineAmount + promoAmount) * rate),
  );
  const total = round(subtotal - num(quote.discount) - offlineAmount - promoAmount + tax);

  return {
    chosen,
    extras: round(extras),
    subtotal,
    tax,
    total,
    offlineChosen,
    offlineAmount,
    promoChosen,
    promoAmount,
  };
}

// What the client-facing page is told about financing, or null.
//
// Two separate things, deliberately kept apart:
//
//   offer  — mode/note/url, the company's own words and (maybe) a hand-off link.
//            financingOffer has never had a number in its shape and still doesn't.
//   terms  — the APR and term the COMPANY typed into its own settings, or null.
//            Null is the normal case, and null means the page shows no monthly
//            figure at all. There is no default rate and no default term
//            anywhere in the stack to fall back on.
//
// The terms travel rather than a computed payment because the total moves as
// the client ticks extras, and an instalment that stayed frozen at the
// pre-extras figure would be a wrong number on the one line they'll act on. The
// page recomputes with the same pure module the check script exercises. Nothing
// numeric is ever sent back — see priceWithAddOns.
//
// `tr` is the phrase lookup for the company's own note in the document's
// language (lib/i18n/phrases.js), loaded by GET before present() — the note
// is drafted when it is saved, never translated here.
function financingBlock(quote, tr = null) {
  const raw = quote.company?.financing;
  const offer = financingOffer(raw, {
    language: resolveClientLanguage({
      document: quote,
      client: quote.client,
      company: quote.company,
    }),
    tr,
  });
  if (!offer) return null;
  return { ...offer, terms: financingTerms(raw) };
}

/**
 * One plan offer as a stranger holding the link may see it. Named fields only:
 * no template id, no company id, no ServicePlan id.
 */
function publicPlanOffer(o, quote) {
  const terms = {
    pricePerVisit: num(o.pricePerVisit),
    discountPct: num(o.discountPct),
    taxRatePct: o.taxRatePct === null ? null : num(o.taxRatePct),
    frequency: o.frequency,
    visitCount: o.visitCount,
  };
  const p = offerPricing(terms);
  return {
    id: o.id,
    mode: o.mode,
    name: o.name,
    description: o.description || "",
    serviceName: o.serviceName,
    frequency: o.frequency,
    visitCount: o.visitCount ?? null,
    // Once approved, the first visit is a DATE — the one the plan was created
    // with (planStartDate, the same rule lib/servicePlans/fromQuote.js used) —
    // rather than "one month after you approve", which is a promise about a
    // moment that has now happened.
    startDate:
      quote?.status === "accepted" && quote.acceptedAt && (o.mode === "included" || o.selected)
        ? planStartDate(o, new Date(quote.acceptedAt))
        : o.startDate || null,
    discountPct: terms.discountPct,
    taxRatePct: terms.taxRatePct,
    perVisitGross: p.perVisit.gross,
    perVisitSaving: p.perVisit.discount,
    perVisit: p.perVisit.subtotal,
    monthly: p.monthly,
    yearly: p.yearly,
    termTotal: p.term ? p.term.subtotal : null,
    selected: o.mode === "optional" ? o.selected === true : false,
  };
}

function present(quote, { financingTr = null } = {}) {
  // financing is company-level configuration, not something a stranger with a
  // link should receive verbatim; `company` below is returned wholesale, so it
  // is peeled off here and re-published only in the shape financingBlock allows.
  //
  // The five tax settings go the same way, for the same reason: what a
  // stranger needs is what this quote's tax line SAYS, not the configuration
  // behind it. `taxLine` below is that sentence and nothing more.
  const {
    financing: _financing,
    taxRate: _taxRate,
    autoApplyLocalTax: _autoApply,
    taxMode: _taxMode,
    vatRegistered: _vatRegistered,
    usTaxOverrides: _usTaxOverrides,
    paymentMethods: _paymentMethods,
    paymentMethodDetails: _paymentMethodDetails,
    stripeAccountId: _stripeAccountId,
    stripeChargesEnabled: _stripeChargesEnabled,
    stripeBankDebitEnabled: _stripeBankDebitEnabled,
    offerFinancing: _offerFinancing,
    stripeAffirmStatus: _stripeAffirmStatus,
    // The proposal's own inputs, published under `proposal` (GET below)
    // in the shape the sections rule allows — never the raw setting.
    story: _story,
    storyHeadline: _storyHeadline,
    storyVideoUrl: _storyVideoUrl,
    teamPhotoUrl: _teamPhotoUrl,
    proposalSections: _proposalSections,
    // Read for the two demo decisions below, never forwarded.
    isDemo: _isDemo,
    ...companyPublic
  } = quote.company || {};
  const isDemo = _isDemo === true;

  // ── Why the page is told a KIND and not just a number ────────────────────
  //
  // Q-2026-0011 rendered "Tax $0.00" here on $5,250 of Ontario work with tax
  // switched on. A money row saying zero is a claim the quote could not back.
  // The kind lets the page print "To be confirmed" instead — and, when the
  // rate came from the contractor's own province rather than the homeowner's,
  // say so to the one person who can correct it.
  const statement = taxStatement({
    taxEnabled: quote.taxEnabled,
    tax: quote.tax,
    // What the line said when the quote was written; a stated US zero is a
    // "none" on the homeowner's page too.
    stored: quote.taxResolution || null,
    company: quote.company || {},
    client: quote.client,
    asOf: quote.createdAt,
    lang: resolveClientLanguage({
      document: quote,
      client: quote.client,
      company: quote.company,
    }),
  });

  // Resolved ONCE, because two things below must agree on it: the `language`
  // the page frames itself in, and the language the scope prose is looked up
  // in. Until 2026-09-06 only the frame was resolved — a French quote said
  // "Préparé pour" over "We replace the doors and drawer fronts…".
  const docLanguage = resolveClientLanguage({
    document: quote,
    client: quote.client,
    company: quote.company,
  });
  return {
    quoteNumber: quote.quoteNumber,
    status: quote.status,
    // The fully RESOLVED language, not the raw quote.language, so the page
    // matches the PDF and the covering email exactly: quote.language →
    // client.language → company.defaultLanguage → en. A quote created before
    // languages existed (no frozen language) still reaches the client's own
    // preference instead of silently defaulting to English on screen.
    language: docLanguage,
    notes: quote.notes,
    processNotes: quote.processNotes,
    validUntil: quote.validUntil,
    // Only definitions the company flagged showOnDocuments, with an answer —
    // never the whole set. See lib/customFields/values.js.
    customFields: Array.isArray(quote.customFields) ? quote.customFields : [],
    // The client's own PO number, when they gave one — their reference, read
    // back to them; printed as "PO #" beside the custom facts and never as an
    // empty label (lib/documents/clientPo.js).
    clientPoNumber: quote.clientPoNumber || null,
    sentAt: quote.sentAt,
    subtotal: num(quote.subtotal),
    discount: num(quote.discount),
    tax: num(quote.tax),
    // "charged" | "off" | "none" | "unresolved" — see lib/tax/documentTax.js.
    // Recomputed on the page as add-ons are ticked: an extra that carries tax
    // turns an unresolved line into a charged one.
    taxKind: statement.kind,
    // The province the rate was ASSUMED from, or null. Never presented as
    // determined — see QuoteApproval.
    taxAssumedRegion: statement.assumed ? statement.assumedRegion : null,
    // The US sentence, already in the document's language: what the rate is
    // and where it came from, or why nothing is charged. "" elsewhere.
    taxSentence:
      statement.kind === "off" ? "" : documentTaxSentence(quote.taxResolution, docLanguage),
    total: num(quote.total),
    // Present once decided, so a client reopening the link sees the figure
    // they actually agreed to rather than the pre-add-on quote total.
    acceptedTotal:
      quote.acceptedTotal === null ? null : num(quote.acceptedTotal),
    // The rate is sent so the page can show a live total as boxes are ticked.
    // It's display only — see priceWithAddOns.
    taxRate: effectiveTaxRate(quote),
    // The words in the DOCUMENT's language. A catalogue-sourced row was
    // already written in it (lib/quotes/offeredAddOns.js resolves the
    // Product's own reviewed wording at creation) and resolveAddOnText falls
    // straight through; a hand-typed row carries a cached draft
    // (lib/quotes/addOnTranslations.js) and this is where it is read back.
    // Nothing is translated here — this is a lookup on a stored value, which
    // is what keeps #6 intact and what keeps a render free.
    //
    // Words only. `amount`, `taxable` and `selected` are untouched, and
    // priceWithAddOns above reads the ROWS, never this payload — the browser
    // still posts ids and nothing else (non-negotiable #5).
    addOns: resolveAddOnRows(quote.addOns, docLanguage).map((a) => ({
      id: a.id,
      description: a.description,
      detail: a.detail,
      amount: num(a.amount),
      taxable: a.taxable,
      selected: a.selected,
      // The room a takeoff option belongs under (null otherwise). A label
      // the estimator wrote, never a rate — see QuoteAddOn.areaLabel.
      areaLabel: a.areaLabel ?? null,
    })),
    // Maintenance plans offered on this quote — included in the deal, or for
    // the client to tick. The figures are THIS quote's frozen terms run
    // through the plan engine's own arithmetic (offerPricing →
    // occurrenceAmounts), so "$148.50 a visit" here is what each visit's
    // invoice will say. Display only: the approval posts ids, never a figure,
    // and a plan never changes the one-time total above (it is billed per
    // visit, which the page says).
    planOffers: (quote.planOffers || []).map((o) => publicPlanOffer(o, quote)),
    // Built by the one function the GC signup prefill is built from
    // (lib/quotes/gcSignup.js), so the prefill can never show more about the
    // client than this page does.
    client: quotePageClientFacts(quote.client),
    // "Add this price to your own quote →" under the approved confirmation —
    // a business client only (Client.type === "company"), exactly the rule
    // the email's line uses (lib/quotes/addToQuoteLink.js). A homeowner's
    // page is byte-for-byte what it was: false, and nothing is drawn.
    addToQuote: isBusinessClient(quote.client),
    // Where the work is — the quote's own job address, or nothing. A
    // homeowner's own address is not repeated here; the PDF's "Prepared for"
    // panel already carries it, and this page names the client only.
    siteAddress: quote.siteAddress || null,
    // The e-transfer / cheque offer this quote made, or null. The amount is
    // recomputed on the page as extras are ticked (from the pct, never from
    // a figure the page could edit); the server reprices at approval.
    offlineDiscount: offlineDiscountLine(quote, { language: docLanguage }),
    // ── The time-limited promotion ────────────────────────────────────────
    //
    // The saving, the deadline and which of the three states it is in
    // ("offer" | "row" | "ended" — lib/quotes/promoDiscount.js). Null when
    // this quote carries no promotion. The page counts down from `endsAt`
    // with its own clock and prints the saving; nothing numeric comes back
    // from it, and the server reprices from this row at approval.
    //
    // `kind` is resolved HERE rather than left to the page so the banner, the
    // PDF and the covering email cannot disagree about whether the offer is
    // still open — the browser's clock may be wrong, and the server's is the
    // one that decides what the client actually pays.
    promo: promoLine(quote, { language: docLanguage }),
    // A real company's object as it always was; a demo's without the seed's
    // 555 phone and example.com email/website (lib/demo/clientFacing.js).
    company: demoSafeContact(companyPublic, isDemo),
    financing: financingBlock(quote, financingTr),
    scopeGroups: quote.scopeGroups.map((g) => {
      // Resolved server-side rather than sent as a category key for the page
      // to look up. The client bundle then carries no copy of the trade
      // content at all — it's several kilobytes of prose that a stranger's
      // phone has no reason to download sixty trades of.
      // g.takeoff is read HERE and never returned. It picks which scope
      // paragraph this trade prints — a refacing job in thermofoil is not the
      // sanded-and-sprayed job painted MDF is — and it must not travel any
      // further: a countertop takeoff carries the supplier's cost and the
      // company's markup, which is precisely what this endpoint exists to keep
      // away from a stranger's browser. The ONE projection that does travel
      // is `measure` below — the captured satellite still and its caption,
      // through measureEvidence, which reads a fixed handful of fields by
      // name and never the takeoff itself.
      const content = resolveServiceContent(
        g.category?.key,
        g.companySettings || null,
        g.takeoff,
        docLanguage,
        // Read here for one answer, a drywall group's finish level, and never
        // returned — the same rule as the takeoff above.
        g.intakeValues,
        // A trade paragraph added after this quote was written stays off it.
        quote.createdAt,
      );
      return {
        label: g.label || g.category?.label || "Scope",
        subtotal: num(g.subtotal),
        accent: content.accent,
        // "" for a trade that declares none, so the page renders no paragraph
        // rather than an empty block above the prices.
        description: content.description,
        included: content.included,
        // Empty for every trade that has none, so the page renders nothing
        // rather than a heading over a blank panel.
        mayChange: content.mayChange,
        // The still the price was measured from and "Lawn measured: 1,850
        // sq ft" — the same evidence the PDF prints, so the page and the
        // attachment stay one document. Null for a group with none.
        measure: measureEvidence(g.takeoff, g.category?.key, docLanguage),
        // The traced shape as points in a small box, drawn beside the
        // caption — the same projection the PDF draws
        // (lib/documentSections/traceOutline.js). Geometry, not a rate;
        // null for a group nobody traced.
        outline: traceOutline(g.takeoff),
        lineItems: (Array.isArray(g.lineItems) ? g.lineItems : []).map(
          (li) => ({
            description: li.description || "",
            quantity: li.quantity ?? 1,
            amount: num(li.amount),
            // The scope under the line. The page has rendered `li.detail`
            // since the PDF learned to, and this projection never sent it —
            // so the printed quote explained a line the web page did not.
            // A lawn program's included services travel here.
            detail: typeof li.detail === "string" ? li.detail : "",
            // A library text block (lib/quotes/textBlocks.js) rather than a
            // priced line: `kind` and `priceMode` let the page leave the
            // amount column off an unpriced one, and `text` — the block's
            // body, which lives in `detail` — is what the proposal prints
            // under "Scope of work". Nothing else on the item is forwarded:
            // the work-order flag is a fact about the crew's document.
            kind: isTextLine(li) ? "text" : "line",
            ...(isTextLine(li) ? { priceMode: li.priceMode } : {}),
            text: isTextLine(li) && typeof li.detail === "string" ? li.detail : "",
          }),
        ),
      };
    }),
    // The vocabulary of the trade the client is actually deciding about,
    // once. Same reasoning, and the same dominant-group rule, as the steps.
    glossary: dominantGlossary(
      quote.scopeGroups.map((g) => ({
        categoryKey: g.category?.key,
        override: g.companySettings || null,
        subtotal: num(g.subtotal),
      })),
      // Told the language since 2026-09-25 — until then a French roofing
      // quote printed its glossary in English.
      docLanguage,
    ),
    // Shown once at the bottom, from the largest scope group — see
    // dominantProcessSteps for why this isn't per-service.
    processSteps: dominantProcessSteps(
      quote.scopeGroups.map((g) => ({
        categoryKey: g.category?.key || null,
        override: g.companySettings || null,
        subtotal: num(g.subtotal),
        intake: g.intakeValues,
      })),
      // The same resolved language as the prose above — the first deploy of
      // the French catalogue left "Measure and specify" under a French quote
      // because this call, alone, was not told.
      docLanguage,
    ),
    paymentTerms: quote.company?.paymentTerms || null,
    paymentSchedule: parsePaymentSchedule(quote.company?.paymentTerms),
    // How the deposit can be paid, under the schedule cards — the same
    // block the quote PDF prints (PaymentTermsSection), in the document's
    // language, with the quote number as the reference. Null when the terms
    // don't parse into a schedule: no deposit is asked for at approval.
    //
    // Null for a demo: its methods are the seed's fictional addresses, and
    // the demo's Pay step is what shows the payment experience.
    howToPay: demoSafeHowToPay(
      depositHowToPay({
        data: quote,
        company: quote.company || {},
        language: docLanguage,
        schedule: parsePaymentSchedule(quote.company?.paymentTerms),
      }),
      isDemo,
    ),
  };
}

export async function GET(request, { params }) {
  const { token } = await params;
  const quote = await loadQuote(token);

  // Same message whether the token is malformed, expired or simply wrong —
  // no signal that distinguishes "this quote exists" from "it doesn't".
  if (!quote) {
    return NextResponse.json(
      { error: "This link isn't valid. Ask for a new one." },
      { status: 404 },
    );
  }

  // ── A draft was never meant to leave the office ──────────────────────────
  //
  // If a link escapes before the quote is sent, don't show numbers that are
  // still being worked out — the world gets the same not-found a wrong token
  // gets. The gate is the STATUS and not the existence of a token: every saved
  // quote now has one (lib/quotes/shareToken.js), so "it has a link" stopped
  // meaning "it is ready to be read" and a token test here would publish every
  // draft in the product.
  //
  // The one exception is the office looking at its own work. A signed-in
  // member of the owning company gets the page as a PREVIEW, which is the
  // whole point of minting early: spot anything wrong on the client's copy
  // before the client has it. Nothing is recorded — no view, no timestamp on
  // the quote, no activity row, no email — this branch reads and returns, and
  // scripts/check-quote-preview.mjs asserts that it stays that way. The POST
  // below is NOT relaxed: a preview can look, never accept or decline.
  let preview = false;
  if (quote.status === "draft") {
    preview = await canPreviewCompanyDocument(request, quote.companyId);
    if (!preview) {
      return NextResponse.json(
        { error: "This quote isn't ready yet." },
        { status: 404 },
      );
    }
  }

  // The company's own client-facing wording — payment terms, the story —
  // in the document's resolved language when a translation of the current
  // text exists; the source text otherwise (lib/i18n/companyText.js). The
  // quote's own frozen words are not touched.
  quote.company = await localisedCompany(db, quote.company, {
    companyId: quote.companyId,
    language: resolveClientLanguage({ document: quote, client: quote.client, company: quote.company }),
  });
  // The financing note is a phrase of its own (drafted on save), in the same
  // resolved language.
  const financingTr = await loadPhrases(
    db,
    quote.companyId,
    resolveClientLanguage({ document: quote, client: quote.client, company: quote.company }),
    financingPhrases(quote.company?.financing),
  );
  const presented = present(quote, { financingTr });
  // Read by app/q/[token]/QuoteApproval.js, which drops Approve and Decline
  // for it — in a preview they would be two controls that cannot work, since
  // the POST refuses a draft outright.
  if (preview) presented.preview = true;

  // ── What changed after they signed ───────────────────────────────────────
  //
  // An approved quote's page shows the change orders beside it as an
  // ADDENDUM: approved ones (part of the contract), and ones waiting for the
  // client's signature, marked pending with their own review link. The
  // quote's own lines, totals and signature hash are not touched — this is
  // a separate key the page renders under the document. An allow-list
  // (lib/quotes/importOptions.js quoteChangeOrderAddendum): never a staff
  // name, the import a price came from, or a sub.
  if (quote.status === "accepted") {
    try {
      const changeOrders = await db.changeOrder.findMany({
        where: { job: { quoteId: quote.id, companyId: quote.companyId } },
        select: {
          id: true,
          seq: true,
          createdAt: true,
          description: true,
          priceDelta: true,
          status: true,
          decidedAt: true,
          shareToken: true,
          signature: true,
        },
      });
      presented.changeOrderAddendum = quoteChangeOrderAddendum({ quote, changeOrders });
    } catch (err) {
      // The quote is the thing the client came for; an addendum that failed
      // to load must not take it off the screen.
      console.error("[public quote] change orders load failed:", err?.message);
      presented.changeOrderAddendum = null;
    }
  }

  // ── The proposal beside the document ─────────────────────────────────────
  //
  // Every section is fed from company rows — the story, the one gallery, the
  // document library, published reviews, enabled services — and a section
  // with nothing behind it is not in `sections` and not rendered. The day
  // plan is derived from the takeoff's hours and a stated crew size, or is
  // null; nothing here is generated at request time. Waivers attached to
  // this quote travel with their public token so the page can sign them in
  // place. Best-effort as a whole: a proposal load failing must not take
  // the quote itself off the homeowner's screen.
  try {
    const [{ content, sections }, plan, waivers] = await Promise.all([
      loadProposalContent({
        companyId: quote.companyId,
        company: quote.company,
        language: presented.language,
        presentation: quote.presentation,
        // Each document opens through this quote's own token route — the
        // stored Cloudinary PDF URL answers 401 (lib/media/fileOpen.js).
        fileHref: (d) => clientFileHref({ scope: "quote", token, kind: "document", id: d.id }),
      }),
      loadWorkPlan({ quote, companyId: quote.companyId }),
      loadQuoteWaivers({ quoteId: quote.id, companyId: quote.companyId }),
    ]);
    presented.proposal = {
      // The same projection the instant-estimate presentation uses: only
      // rendered sections' content leaves the server.
      ...projectProposal({ content, sections }),
      plan: plan && (plan.days || plan.paint) ? { days: plan.days, crewSize: plan.days ? plan.crewSize : null, paint: plan.paint } : null,
      waivers,
    };
  } catch (err) {
    console.error("[public quote] proposal load failed:", err?.message);
    presented.proposal = { sections: [], about: null, gallery: [], documents: [], testimonials: [], services: [], plan: null, waivers: [] };
  }

  return NextResponse.json(presented);
}

// Accept or decline. The client is not authenticated beyond the token, so
// this is deliberately narrow: it sets status and nothing else.
export async function POST(request, { params }) {
  const { token } = await params;

  const body = await request.json().catch(() => ({}));
  const decision = body?.decision;

  if (!["accepted", "declined"].includes(decision)) {
    return NextResponse.json(
      { error: "Decision must be 'accepted' or 'declined'." },
      { status: 400 },
    );
  }

  const quote = await loadQuote(token);
  if (!quote || quote.status === "draft") {
    return NextResponse.json(
      { error: "This link isn't valid. Ask for a new one." },
      { status: 404 },
    );
  }

  // Already decided — return the current state rather than letting someone
  // flip an acceptance to a decline (or re-accept) by reloading the page.
  // Reversing a decision is a conversation, not a button.
  if (quote.status !== "sent") {
    return NextResponse.json(
      {
        error:
          quote.status === "accepted"
            ? "This quote has already been approved."
            : "This quote has already been declined.",
        status: quote.status,
      },
      { status: 409 },
    );
  }

  if (quote.validUntil && new Date(quote.validUntil) < new Date()) {
    return NextResponse.json(
      { error: "This quote has expired. Ask for an updated one." },
      { status: 410 },
    );
  }

  // A waiver attached to this quote and not yet signed blocks the approval.
  // The page keeps its Accept button disabled and prints why; this is the
  // rule, and the button is the courtesy. Only on acceptance — declining a
  // quote needs no release signed.
  if (decision === "accepted") {
    const pending = await pendingWaiversForQuote({ quoteId: quote.id, companyId: quote.companyId });
    if (pending.length) {
      return NextResponse.json(
        {
          // The client-facing word (lib/i18n/clientDocCopy.js); the page
          // prints its own localised copy, this is the fallback.
          error: "Please sign the project acknowledgement before approving this quote.",
          needsWaiver: true,
          waivers: pending.map((w) => ({ token: w.token, title: w.document?.title || "" })),
        },
        { status: 409 },
      );
    }
  }

  // Which extras they ticked. Ids only — deliberately not amounts, not a
  // total. Anything the client could edit in the page is discarded here and
  // re-derived from the database below.
  const requestedIds = Array.isArray(body?.addOnIds)
    ? body.addOnIds.filter((id) => typeof id === "string")
    : [];

  // Intersected with what's actually on this quote, so an id copied from
  // another quote (or invented) simply doesn't appear in `chosen` and costs
  // nothing. No error is raised: a stranger fiddling with the page shouldn't
  // get a message confirming which ids exist.
  const validIds = quote.addOns.map((a) => a.id);
  const selectedIds = requestedIds.filter((id) => validIds.includes(id));

  // Whether they chose to pay by e-transfer or cheque for the discount. A
  // boolean, priced server-side from the quote's own stored percentage.
  const priced = priceWithAddOns(quote, selectedIds, {
    payOffline: body?.payOffline === true,
  });

  const accepted = decision === "accepted";

  // Maintenance plans: every `included` one, plus the `optional` ones the
  // client ticked — ids only, intersected with THIS quote's own offers
  // (offersTaken), so an id from another quote or an invented one takes
  // nothing. No figure is read from the body: the plan's price, discount and
  // tax are the columns frozen on the offer. They do not touch `priced`
  // above — a plan is billed per visit, never added to the one-time total.
  const plansTaken = accepted ? offersTaken(quote.planOffers, body?.planOfferIds) : [];

  // The signature IS the approval. On acceptance, require it and capture a
  // tamper-evident audit record: the client supplies their name, drawn mark and
  // consent; the server adds IP, device, timestamp and a hash of the exact
  // priced quote (see lib/documents/signatureAudit.js). No valid signature → no
  // acceptance, so an approval can never be recorded without one.
  let signatureRecord = null;
  if (accepted) {
    const snapshot = {
      quoteNumber: quote.quoteNumber,
      companyId: quote.companyId,
      clientId: quote.clientId,
      currency: quote.currency,
      subtotal: priced.subtotal,
      tax: priced.tax,
      discount: quote.discount,
      offlineDiscount: priced.offlineAmount,
      // What the promotion took off, and the deadline it was taken before —
      // inside the hash, so a later edit to either cannot change what the
      // client signed for.
      promoDiscount: priced.promoAmount,
      promoEndsAt: quote.promoEndsAt,
      total: priced.total,
      lineItems: quote.lineItems,
      scopeGroups: quote.scopeGroups,
      addOns: quote.addOns.map((a) => ({
        id: a.id,
        price: a.price,
        selected: selectedIds.includes(a.id),
      })),
      // The plans signed for, with the terms they were signed on — so the
      // document hash covers the recurring commitment as well as the total.
      planOffers: plansTaken.map((o) => ({
        id: o.id,
        mode: o.mode,
        name: o.name,
        frequency: o.frequency,
        visitCount: o.visitCount ?? null,
        pricePerVisit: num(o.pricePerVisit),
        discountPct: num(o.discountPct),
        taxRatePct: o.taxRatePct === null ? null : num(o.taxRatePct),
      })),
    };
    signatureRecord = buildSignatureRecord({
      quote: snapshot,
      name: body?.signature?.name,
      signatureDataUrl: body?.signature?.dataUrl,
      consent: body?.signature?.consent === true,
      ip: clientIp(request),
      userAgent: request.headers.get("user-agent"),
    });
    if (!signatureRecord) {
      return NextResponse.json(
        {
          error:
            "A signature is required to approve. Add your name, sign in the box, and tick the agreement.",
          needsSignature: true,
        },
        { status: 400 },
      );
    }
  }

  const updated = await db.quote.update({
    where: { shareToken: token },
    data: {
      status: decision,
      ...(signatureRecord ? { signature: signatureRecord } : {}),
      // Reuse the existing timestamp field rather than adding a new one; the
      // internal approval screen reads this to show when the client acted.
      clientDesignAt: new Date(),
      // Only on acceptance. A declined quote has no agreed figure, and
      // writing one would make "declined" and "accepted at $0 of extras"
      // indistinguishable later.
      ...(accepted
        ? {
            acceptedSubtotal: priced.subtotal,
            acceptedTax: priced.tax,
            acceptedTotal: priced.total,
            // Recorded so the invoice raised from this quote carries the
            // discount and its "How to pay" leaves the card link off.
            offlineDiscountChosen: priced.offlineChosen,
            // Whether the promotion still stood when they approved, as the
            // SERVER judged it. The invoice folds the same saving into its
            // discount from this flag (lib/invoices/createInvoiceFromQuote.js)
            // — without it, subtotal − discount + tax on the invoice would
            // stop equalling the total the client signed.
            promoDiscountChosen: priced.promoChosen,
          }
        : {}),
    },
    select: { id: true, status: true, companyId: true, quoteNumber: true },
  });

  // Record which extras were taken, so the invoice can be built from them and
  // the company can see what the upsell actually earned.
  if (accepted && selectedIds.length) {
    await db.quoteAddOn.updateMany({
      where: { id: { in: selectedIds }, quoteId: quote.id },
      data: { selected: true, selectedAt: new Date() },
    });
  }

  // The optional plans they ticked, recorded BEFORE onQuoteAccepted below —
  // that is what turns each taken plan into the client's ServicePlan
  // (lib/servicePlans/fromQuote.js), and it reads this flag.
  const optionalTaken = plansTaken.filter((o) => o.mode === "optional").map((o) => o.id);
  if (accepted && optionalTaken.length) {
    await db.quotePlanOffer.updateMany({
      where: { id: { in: optionalTaken }, quoteId: quote.id },
      data: { selected: true, selectedAt: new Date() },
    });
  }

  // Tell the people who need to act on it, and — on acceptance — send the
  // signed quote PDF to the client too, so both sides keep the same document.
  // Best-effort: a mail failure must not make the client think their approval
  // didn't register.
  // The signed PDF comes back out so the job below can file the very
  // document that was emailed, without rendering it a second time.
  let signedPdf = null;
  try {
    signedPdf = await dispatchDecisionEmails(updated, quote, decision, priced, signatureRecord, plansTaken);
  } catch (err) {
    console.error("[public quote] notification failed:", err);
  }

  // On acceptance, turn the won work into a schedulable job and log it. Both
  // are best-effort and must never make the client's approval appear to fail —
  // the acceptance is already committed above.
  if (accepted) {
    try {
      // Turn the won work into a schedulable job, a draft invoice and a "put it
      // in the diary" task, and move the lead behind it to won. Shared with the
      // back-office path (PATCH /api/quotes/[id]) so the two can never drift —
      // they used to, and the back office was the one doing nothing.
      const { job, invoice } = await onQuoteAccepted(updated.id, { signedPdf });
      // A waiver signed on this quote before the job existed is filed on
      // the job now — the same Documents card the signed quote lands in.
      if (job?.id) {
        await fileSignedWaiversForJob({ quoteId: updated.id, jobId: job.id }).catch((err) =>
          console.error("[public quote] waiver filing failed:", err?.message),
        );
      }
      await recordActivity(
        { companyId: updated.companyId },
        {
          action: "quote.accepted",
          entityType: "quote",
          entityId: updated.id,
          actorName: "Client (approval link)",
          summary: `Quote ${updated.quoteNumber} accepted by the client${job ? " — job created, ready to schedule" : ""}${invoice ? `, invoice ${invoice.invoiceNumber} drafted` : ""}`,
          metadata: {
            total: priced.total,
            jobId: job?.id || null,
            invoiceId: invoice?.id || null,
          },
        },
      );

      // ── The feed entry, ALONGSIDE the email above — never instead of it ──
      //
      // dispatchDecisionEmails already emailed the team with the signed PDF
      // attached; this sends no approval email of its own, so an acceptance
      // still produces exactly one team email.
      //
      // What the feed adds is a copy that does not need a mail client open in
      // a driveway, and — because the audience comes from the catalog rather
      // than from another `role: { in: ["owner","admin"] }` query — one that
      // can reach an estimator the email never did. Since 2026-10-14 it also
      // carries the TEXT a person asked for in Settings › Notifications
      // ("send me a text when the client has approved a quote" —
      // lib/notifications/staffTexts.js), with the amount only for readers
      // who may see it.
      //
      // after(): the client's approval is already committed and its response
      // must not wait on a carrier — but a text must not be cut off when the
      // response is sent either, which a bare un-awaited promise risks on a
      // serverless function. Nothing here may make the approval look failed.
      const acceptedAlert = {
        companyId: updated.companyId,
        type: "quote.accepted",
        entityId: updated.id,
        params: {
          quoteNumber: updated.quoteNumber || "",
          clientName: quote.client?.name || "",
        },
        // Structural, and withheld from anyone without showPricing at BOTH
        // fan-out and render. The composed string carries no figure at all —
        // that is the whole reason params and amount are separate columns.
        amount: priced.total ?? null,
        // The homeowner approved it. There is no member, and null is a real
        // answer rather than a gap.
        actorUserId: null,
        actorName: "Client (approval link)",
      };
      after(() => notifyEvent(acceptedAlert).catch(() => {}));
    } catch (err) {
      console.error("[public quote] job/invoice/activity failed:", err);
    }
  } else {
    // A decline creates nothing, but it still closes the lead behind the quote.
    // A homeowner who bothers to type a reason is giving the contractor the
    // most valuable thing in this whole flow. Optional — declining must never
    // require an explanation.
    await onQuoteDeclined(updated.id, {
      reason: body?.declineReason || null,
    }).catch((err) =>
      console.error("[public quote] lead close failed:", err?.message),
    );
  }

  // The total is echoed back so the confirmation the client sees is the same
  // number the server committed — if the two ever disagreed, they'd find out
  // here rather than when the invoice arrived.
  return NextResponse.json({
    status: updated.status,
    total: accepted ? priced.total : null,
  });
}

// Everything the outcome sets in motion by email. On a decline this is what it
// always was: an internal note to the owners/admins — since 2026-10-13 on
// FieldQuo's team-notice layout (lib/notifications/teamEmails.js
// quoteDecisionNotice: a facts card, one button to the quote, a text part, in
// each reader's language). On an ACCEPTANCE it
// also renders the approved quote as a PDF and sends that same signed document
// to both sides — the client keeps a copy of what they agreed to, and the
// company's copy carries the attachment rather than just a link. Returns that
// PDF (or null) so the job's Documents get the same bytes the emails carried.
//
// The PDF engine (@react-pdf/renderer) is imported lazily here, never at module
// top: the far commoner path through this file is a stranger's GET, which has
// no business loading a rendering engine to format a percentage.
async function dispatchDecisionEmails(updated, quote, decision, priced, signatureRecord, plansTaken = []) {
  const { sendEmail, SENDER_SELECT } = await import("@/lib/email/resend");
  const { resolveSender } = await import("@/lib/email/companySender");
  const { memberReaders, READER_MEMBER_SELECT } = await import("@/lib/notifications/teamReaders");
  const { groupReaders } = await import("@/lib/email/teamNotice");
  const { quoteDecisionNotice } = await import("@/lib/notifications/teamEmails");

  const accepted = decision === "accepted";

  const [company, members] = await Promise.all([
    db.company.findUnique({
      where: { id: updated.companyId },
      // currency on top of the sender fields: the totals below are formatted
      // with it. It used to be hardcoded CAD, so a US or UK contractor read
      // their own approvals with the wrong symbol attached. The stationery
      // fields after it are for the client's approval email
      // (lib/email/quoteApprovedEmail.js): logo, brand colour and the
      // contact line the company's quote email already prints.
      select: {
        ...SENDER_SELECT,
        currency: true,
        logoUrl: true,
        brandColor: true,
        phone: true,
        website: true,
        taxIdName: true,
        taxIdNumber: true,
        // The team note's time and fallback language.
        timezone: true,
        defaultLanguage: true,
      },
    }),
    // An APPROVAL is a client alert since 2026-10-14
    // (lib/notifications/clientAlerts.js "quote.accepted"): the company can
    // switch it off, an owner or admin can switch their own copy off, and
    // anybody else the catalog admits for it (an estimator with prices) can
    // switch one on. Nobody having chosen anything is exactly the owners and
    // admins, as before. A DECLINE is not an alert and still goes to the
    // owners and admins unconditionally.
    accepted
      ? import("@/lib/notifications/alertPlan").then(({ emailMembersFor }) =>
          emailMembersFor(db, { companyId: updated.companyId, type: "quote.accepted", select: READER_MEMBER_SELECT }),
        )
      : db.member.findMany({
          where: {
            companyId: updated.companyId,
            active: true,
            role: { in: ["owner", "admin"] },
          },
          select: READER_MEMBER_SELECT,
          distinct: ["userId"],
        }),
  ]);

  const { from, replyTo } = await resolveSender(
    company || {},
    updated.companyId,
  );

  // The document's own language, resolved the same way the covering email and
  // the PDF were at send time — so the signed copy the client now receives is
  // in the language they read the quote in.
  const language = resolveClientLanguage({
    document: quote,
    client: quote.client,
    company: quote.company,
  });

  // Rendered once, on acceptance only, and shared by both emails. Best-effort:
  // a PDF hiccup must not stop either notification — an approval that lands
  // without an attachment still beats one that never lands.
  let pdfBuffer = null;
  if (accepted) {
    try {
      pdfBuffer = await renderApprovedQuotePdf(
        quote,
        updated.companyId,
        priced,
        language,
        signatureRecord,
      );
    } catch (err) {
      console.error("[public quote] approved PDF render failed:", err?.message);
    }
  }

  const attachments =
    accepted && pdfBuffer?.length
      ? [{ filename: `Quote-${updated.quoteNumber}.pdf`, content: pdfBuffer }]
      : undefined;

  const base = getAppOrigin();

  // ── The internal note (owners/admins) ──────────────────────────────────────
  //
  // Same words as ever, on FieldQuo's team-notice layout: the sentence, a
  // facts card (client, quote, approved total, who signed, when, then the
  // extras and the maintenance plans as rows), ONE button to the quote, a
  // text part. In each reader's language, amounts in the company's currency,
  // and an amount only for a reader who may see money — every reader is an
  // owner or admin today, so every reader does.
  //
  // Extras stay in the subject line, not buried in the body. Someone skimming
  // notifications on a phone should see that this approval is worth more than
  // the quote they sent — that's the whole return on offering them.
  //
  // One send per (language, money) group, so three owners who read English
  // still get one email between them, as before; the signed PDF rides with
  // each send.
  const readers = memberReaders(members, company || {});
  for (const group of groupReaders(readers)) {
    const mail = quoteDecisionNotice({
      language: group.language,
      company: company || {},
      quote: { id: updated.id, quoteNumber: updated.quoteNumber },
      clientName: quote.client?.name || null,
      decision,
      priced: accepted ? priced : null,
      plansTaken,
      signedBy: signatureRecord?.name || null,
      decidedAt: new Date(),
      reader: group.reader,
      origin: base,
    });
    await sendEmail({
      // updated.companyId, not a value carried in from the request: this route
      // is reached by a stranger holding a share token, and the tenant is
      // whatever the quote row says it is.
      companyId: updated.companyId,
      from,
      to: group.to,
      subject: mail.subject,
      attachments,
      html: mail.html,
      text: mail.text,
    });
  }

  // ── The client's copy of the signed quote ───────────────────────────────────
  // Only on acceptance, only if we have somewhere to send it and a rendered PDF.
  // Nothing FieldQuo-branded here: the From line, the covering note and the
  // attachment all read as the contractor's own. The note is the company's
  // stationery since 2026-10-11 — logo, brand colour, a button back to the
  // quote, the client's portal and what happens next
  // (lib/email/quoteApprovedEmail.js); it used to be four bare paragraphs.
  const clientTo = (quote.client?.email || quote.sentToEmail || "").trim();
  if (accepted && clientTo && pdfBuffer?.length) {
    const { buildQuoteApprovedEmail } = await import("@/lib/email/quoteApprovedEmail");

    // The client's own portal, minted the way the quote send mints it
    // (app/api/quotes/[id]/send): scoped to this quote's company, so a share
    // token can only ever reach its own client's portal, and never a reason
    // the confirmation fails — no client row or a mint that throws leaves
    // the line out.
    let clientPortalUrl = null;
    if (quote.clientId) {
      const { ensurePortalToken } = await import("@/lib/clientPortal");
      const portalToken = await ensurePortalToken(db, quote.clientId, updated.companyId).catch((err) => {
        console.error("[public quote] portal link:", err?.message);
        return null;
      });
      if (portalToken) clientPortalUrl = `${base}/portal/${portalToken}`;
    }

    const { subject: signedSubject, html, text } = buildQuoteApprovedEmail({
      quote: { quoteNumber: updated.quoteNumber },
      // The SENDING company's row for the stationery (logo, brand colour,
      // contact line, tax number) — the same fields the quote email's
      // footer prints — falling back to the share-token load's company.
      company: { ...(quote.company || {}), ...(company || {}) },
      client: quote.client || {},
      language,
      quoteUrl: quote.shareToken ? `${base}/q/${quote.shareToken}` : null,
      portalUrl: clientPortalUrl,
      total: priced?.total ?? null,
    });
    const signedResult = await sendEmail({
      companyId: updated.companyId,
      from,
      replyTo,
      to: clientTo,
      subject: signedSubject,
      html,
      text,
      attachments,
    });
    // The client's signed copy as it went, for the History tab
    // (lib/email/sentEmailHistory.js). Sent by the approval, not a person.
    const { recordSentEmail } = await import("@/lib/email/sentEmailHistory");
    await recordSentEmail(db, {
      companyId: updated.companyId,
      kind: "quote_signed_copy",
      clientId: quote.clientId || quote.client?.id || null,
      quoteId: updated.id,
      mail: { to: clientTo, from, replyTo, subject: signedSubject, html, text, attachments },
      result: signedResult,
      language,
    });
  }

  // Null on a decline, and null when the render failed — the caller's
  // filing step renders its own copy in that case (lib/jobs/documentAutofile.js).
  return pdfBuffer;
}

// Renders the approved quote to a PDF buffer, using the same engine, sections
// and client-aware language as the original send (app/api/quotes/[id]/send).
// The accepted subtotal/tax/total are threaded in so the signed copy shows the
// figure the client actually agreed to — extras included — not the pre-add-on
// quote total sitting on the row.
//
// `signatureRecord` is threaded in explicitly rather than read off `quote`:
// `quote` was loaded by loadQuote() BEFORE this same request wrote the
// signature to the database, so quote.signature is still the pre-signing
// value (usually undefined). Without this, SignatureSection's `data.signature
// ? renderSigned : renderBlank` branch always takes the blank path on the
// very PDF this endpoint exists to send — the signature is real and stored,
// it just never reached the renderer.
async function renderApprovedQuotePdf(quote, companyId, priced, language, signatureRecord) {
  const { renderDocumentPdfBuffer } =
    await import("@/app/admin/lib/pdf/renderDocumentPdf");
  const { getDefaultSections } =
    await import("@/app/admin/lib/pdf/defaultSections");

  const [fullCompany, template] = await Promise.all([
    db.company.findUnique({ where: { id: companyId } }),
    db.documentTemplate.findFirst({
      where: { companyId, type: "quote_pdf", isDefault: true },
    }),
  ]);

  const sections = usableSections(
    "quote_pdf",
    template?.sections || getDefaultSections("quote_pdf"),
  ).sections;
  // quote.scopeGroups already carry this company's customised service wording —
  // attachServiceSettings ran in loadQuote — so the PDF resolves the identical
  // content the client saw on the page.
  const buffer = await renderDocumentPdfBuffer({
    sections,
    language,
    data: {
      ...quote,
      client: quote.client,
      scopeGroups: quote.scopeGroups,
      // The extras in the document's language, the same lookup the page did.
      // No quote_pdf section renders them TODAY (the offer is a web control;
      // grep QuoteAddOn under lib/documentSections/ and only the work order
      // reads it) — resolved anyway, because `...quote` above hands the raw
      // rows to every section and a section added later should not have to
      // rediscover this. One line now against a mixed-language PDF later.
      addOns: resolveAddOnRows(quote.addOns, language),
      subtotal: priced.subtotal,
      tax: priced.tax,
      total: priced.total,
      // ── Why acceptedTotal is threaded in too ────────────────────────────
      //
      // `quote` was loaded BEFORE this request wrote the acceptance, so
      // quote.acceptedTotal is still null here — the same trap the signature
      // note below describes. TotalsSection only prints a conditional
      // discount as a ROW when the totals it is given ARE the accepted ones,
      // and it tests that by comparing total against acceptedTotal: with null
      // there, the e-transfer / cheque discount the client ticked printed on
      // neither the signed copy nor the filed one, and the promotion would
      // have inherited the same silence. These ARE the accepted figures.
      acceptedTotal: priced.total,
      // The signed PDF prints the discount the client took as a discount
      // row, not as an offer — TotalsSection reads this flag.
      offlineDiscountChosen: priced.offlineChosen,
      // Same for the promotion: a row on the signed copy when it was taken,
      // and nothing at all when it had already ended.
      promoDiscountChosen: priced.promoChosen,
      signature: signatureRecord || quote.signature || null,
    },
    company: fullCompany,
  });
  return buffer?.length ? buffer : null;
}
