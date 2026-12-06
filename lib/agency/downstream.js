// lib/agency/downstream.js
//
// The work a lead led to AFTER the one quote it produced — the further
// quotes, jobs and invoices that the same client went on to buy without
// clicking anything again.
//
// ══ Why this is kept apart from the lead's own money ══════════════════════
//
// The owner, 2026-12-06: an agency "might see that some of their leads do
// generate additional revenue but it is not directly linked to the cost per
// lead or other direct outcome from a lead that clicked".
//
// So there are two kinds of money on a lead row and they must never be added
// together by accident:
//
//   DIRECT      the lead's own quote and what became of it — quoteAmount,
//               wonAmount, invoicedAmount, collectedAmount on the row. Every
//               ratio an agency computes (cost per lead, cost per booking,
//               close rate) is built from these, and they do not move.
//   DOWNSTREAM  everything in this file. Reported in its own block, counted
//               in its own totals, and never folded into the figures above.
//
// Folding downstream revenue into cost-per-lead would make a campaign look
// cheaper every time an old customer came back, which is flattery, not
// measurement. Keeping it invisible instead would hide the thing a contractor
// most wants to know about an agency — whether its leads turn into customers
// who keep buying. So: visible, separate, and labelled.
//
// Referrals are the other half of downstream and are built elsewhere; they
// belong in this same block rather than in a shape of their own, so the two
// can be read as one idea.
//
// ══ What counts, and the bounds that keep it honest ═══════════════════════
//
//   * quotes for a client this lead is matched to — the same certain-match
//     clients leadFacts already resolved, never a name alone;
//   * created AFTER the lead's own quote (or after first contact when the
//     lead produced no quote). A quote that predates the lead is not work
//     the lead caused, and an unbounded client match would sweep a repeat
//     customer's whole history into every enquiry they ever made;
//   * never the lead's own quote, and never a tier-group sibling of it — a
//     good/better/best alternative is the SAME deal at another price, and
//     counting it as additional work would double the contract;
//   * never a historical import. `historicalImportedAt` marks a job loaded
//     from before the company used FieldQuo; it carries real old dates and
//     no agency caused it. TrueFinish's own books are mostly this, so the
//     filter is the difference between a true figure and a flattering one.
//
// Money runs through followQuotesToMoney — the same chain the campaign
// rollup and the lead's own money already use, so a downstream invoice is
// resolved to its job exactly the way a direct one is. Never a second sum.

import { followQuotesToMoney } from "@/lib/analytics/campaignRollupData";

/** The most downstream documents of each kind carried on one row. */
export const MAX_DOWNSTREAM = 25;

const time = (d) => (d ? new Date(d).getTime() : NaN);
const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
const round2 = (v) => Math.round(num(v) * 100) / 100;

/**
 * @param db              Prisma client, passed so a check script can drive
 *                        this against a scripted fake (leadFacts' own rule).
 * @param companyId       always the caller's own
 * @param leads           the lead rows loadLeadFacts is working through
 * @param clientIdsOf     Map<leadId, clientId[]> — leadFacts' certain matches
 * @param ownQuoteOf      (lead) => the lead's effective quote, or null
 * @returns Map<leadId, downstream>
 */
export async function loadDownstream({ db, companyId, leads, clientIdsOf, ownQuoteOf }) {
  const out = new Map();
  if (!db || !companyId || !Array.isArray(leads) || leads.length === 0) return out;

  const everyClientId = [...new Set([...(clientIdsOf?.values?.() || [])].flat().filter(Boolean))];
  if (everyClientId.length === 0) return out;

  // One query for every candidate quote, then split per lead in memory —
  // a query per lead would be 145 round trips on this company alone.
  const quotes = await db.quote.findMany({
    where: {
      companyId,
      clientId: { in: everyClientId },
      historicalImportedAt: null,
    },
    select: {
      id: true, clientId: true, status: true, createdAt: true, sentAt: true,
      acceptedAt: true, declinedAt: true, total: true, acceptedTotal: true,
      tierGroupId: true,
    },
    orderBy: { createdAt: "asc" },
  });
  if (quotes.length === 0) return out;

  // Which quotes are downstream of which lead, decided once per lead.
  const pickFor = (lead) => {
    const ids = new Set(clientIdsOf.get(lead.id) || []);
    if (!ids.size) return [];
    const own = ownQuoteOf ? ownQuoteOf(lead) : null;
    // ── A lead with no quote of its own gets NO downstream ────────────────
    //
    // "Downstream" claims something specific: this client came back and
    // bought again after the quote this lead produced. A lead that produced
    // no quote cannot support that claim. Measured on the live tenant: Larry
    // (L-VEH9) has no linked quote and one later quote for the matched
    // client, and the first cut of this file reported that quote as
    // downstream work. It is almost certainly the lead's OWN quote that
    // inferLeadQuotes declined to link — the direct path demands a confirmed
    // match (exact phone or email, or a name plus an agreeing address), and
    // a looser rule here would quietly contradict it on the same row.
    //
    // Two rules answering one question is how the marketing dashboard once
    // counted a visit the lead page said did not exist. So this defers: no
    // own quote, no downstream, and the lead reads as it did before.
    if (!own) return [];
    const floor = time(own.createdAt);
    if (!Number.isFinite(floor)) return [];
    const ownGroup = own?.tierGroupId || null;
    return quotes.filter((q) => {
      if (!ids.has(q.clientId)) return false;
      if (own && q.id === own.id) return false;
      // A tier sibling is the same deal priced another way, not more work.
      if (ownGroup && q.tierGroupId && q.tierGroupId === ownGroup) return false;
      return time(q.createdAt) > floor;
    });
  };

  const perLead = new Map();
  const wantedQuoteIds = new Set();
  for (const lead of leads) {
    const picked = pickFor(lead).slice(0, MAX_DOWNSTREAM);
    if (picked.length) {
      perLead.set(lead.id, picked);
      for (const q of picked) wantedQuoteIds.add(q.id);
    }
  }
  if (!wantedQuoteIds.size) return out;

  // The shared money chain, handed the downstream quotes in the shape it
  // reads (`quoteId` per row). Never a second revenue sum.
  const { jobs, invoices } = await followQuotesToMoney({
    db,
    companyId,
    leads: [...wantedQuoteIds].map((id) => ({ quoteId: id })),
  });
  const jobsByQuote = new Map();
  for (const j of jobs) {
    if (!jobsByQuote.has(j.quoteId)) jobsByQuote.set(j.quoteId, []);
    jobsByQuote.get(j.quoteId).push(j);
  }
  const jobIdSet = new Set(jobs.map((j) => j.id));
  const invoicesForQuote = (quoteId) => {
    const ids = new Set((jobsByQuote.get(quoteId) || []).map((j) => j.id));
    return invoices.filter((i) => (i.jobId ? ids.has(i.jobId) : i.quoteId === quoteId));
  };

  // completedAt and the invoice dates are not in followQuotesToMoney's
  // select — it exists to total money, not to date documents — so the few
  // extra columns are read here rather than widening a function three other
  // screens depend on.
  const jobDetail = jobIdSet.size
    ? await db.job.findMany({
        where: { companyId, id: { in: [...jobIdSet] } },
        select: { id: true, quoteId: true, status: true, createdAt: true, completedAt: true },
      })
    : [];
  const jobById = new Map(jobDetail.map((j) => [j.id, j]));
  const invoiceIds = [...new Set(invoices.map((i) => i.id))];
  const invoiceDetail = invoiceIds.length
    ? await db.invoice.findMany({
        where: { companyId, id: { in: invoiceIds } },
        select: { id: true, status: true, createdAt: true, sentAt: true, paidDate: true, total: true, amountPaid: true },
      })
    : [];
  const invoiceById = new Map(invoiceDetail.map((i) => [i.id, i]));

  for (const [leadId, picked] of perLead) {
    const qRows = [];
    const jRows = [];
    const iRows = [];
    let quoted = 0;
    let won = 0;
    let invoiced = 0;
    let collected = 0;
    let first = NaN;
    let last = NaN;

    for (const q of picked) {
      const amount = num(q.status === "accepted" ? (q.acceptedTotal ?? q.total) : q.total);
      quoted += amount;
      if (q.status === "accepted") won += amount;
      const t = time(q.createdAt);
      if (!Number.isFinite(first) || t < first) first = t;
      if (!Number.isFinite(last) || t > last) last = t;
      qRows.push({
        createdAt: q.createdAt,
        sentAt: q.sentAt,
        acceptedAt: q.acceptedAt,
        declinedAt: q.declinedAt,
        status: q.status,
        amount,
      });

      for (const j of jobsByQuote.get(q.id) || []) {
        const d = jobById.get(j.id);
        if (!d) continue;
        jRows.push({ createdAt: d.createdAt, completedAt: d.completedAt, status: d.status });
      }
      for (const inv of invoicesForQuote(q.id)) {
        const d = invoiceById.get(inv.id);
        if (!d) continue;
        invoiced += num(d.total);
        collected += num(d.amountPaid);
        iRows.push({
          issuedAt: d.sentAt || d.createdAt,
          paidAt: d.paidDate,
          status: d.status,
          amount: num(d.total),
          paidAmount: num(d.amountPaid),
        });
      }
    }

    out.set(leadId, {
      quoteCount: qRows.length,
      jobCount: jRows.length,
      invoiceCount: iRows.length,
      firstAt: Number.isFinite(first) ? new Date(first) : null,
      lastAt: Number.isFinite(last) ? new Date(last) : null,
      quotes: qRows,
      jobs: jRows,
      invoices: iRows,
      quotedAmount: round2(quoted),
      wonAmount: round2(won),
      invoicedAmount: round2(invoiced),
      collectedAmount: round2(collected),
    });
  }

  return out;
}
