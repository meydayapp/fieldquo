// lib/referrals/clientReferralsData.js
//
// The database half of lib/referrals/clientReferrals.js: who referred whom,
// and what the referred clients' work was worth.
//
// ══ It does not sum money of its own ═══════════════════════════════════════
//
// The money comes off the SAME chain the rest of the product already uses —
// `invoiceFamilies` (lib/export/accountingExport.js), which is what
// lib/analytics/campaignRollup.js's buildOutcomeIndex builds its revenue from
// and what the bookkeeping export files. A second revenue sum would be the
// copy that rots (AGENTS.md failure class 4), and the first number to drift
// would make this panel and the Marketing results page disagree about the
// same job.
//
// Invoices are read by CLIENT, not by following the quote → job → invoice
// link: a contractor who invoices a repeat client straight from the invoice
// builder never made a quote, and that work is still work the referral
// brought. The dedupe is the shared one either way — the latest version of
// each non-draft family, never the sum of its versions.
//
// Every query carries companyId. A db is passed in so a check script can run
// this against a store that refuses an unscoped query.

import { invoiceFamilies } from "@/lib/export/accountingExport";
import { emptyClientValue, rankReferrers, referredClientsOf, sumClientValue } from "@/lib/referrals/clientReferrals";

const num = (v) => {
  if (v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const round2 = (n) => (n === null ? null : Math.round(n * 100) / 100);

/** Every client of one company, as both halves of this file need them. */
export async function loadReferralClients({ db, companyId }) {
  if (!companyId) throw new Error("loadReferralClients: companyId is required");
  return db.client.findMany({
    where: { companyId },
    select: { id: true, name: true, referredByClientId: true, createdAt: true },
    orderBy: { name: "asc" },
  });
}

/**
 * What each of `clientIds`' work is worth: the accepted value of their
 * quotes, and the invoiced and collected totals of their invoice families.
 *
 * Null, never 0, for a figure with nothing behind it (see the module header
 * of clientReferrals.js) — `closedQuotes` is a count and so is a real 0.
 *
 * @returns Map(clientId → { closedQuotes, wonAmount, invoicedAmount, collectedAmount })
 */
export async function loadClientValues({ db, companyId, clientIds = [] }) {
  if (!companyId) throw new Error("loadClientValues: companyId is required");
  const ids = [...new Set(clientIds.filter(Boolean))];
  const out = new Map();
  if (!ids.length) return out;

  const [quotes, invoices] = await Promise.all([
    db.quote.findMany({
      where: { companyId, clientId: { in: ids }, status: "accepted" },
      select: { id: true, clientId: true, total: true, acceptedTotal: true },
    }),
    db.invoice.findMany({
      where: { companyId, clientId: { in: ids }, status: { notIn: ["draft"] } },
      // parentInvoiceId and version are what invoiceFamilies groups on; a
      // caller that forgot them would silently sum every revision of a
      // re-issued invoice.
      select: { id: true, clientId: true, parentInvoiceId: true, version: true, total: true, amountPaid: true },
    }),
  ]);

  for (const id of ids) out.set(id, emptyClientValue());

  for (const q of quotes) {
    const row = out.get(q.clientId);
    if (!row) continue;
    row.closedQuotes += 1;
    // acceptedTotal when the client accepted a different figure than the
    // quote's own total (add-ons, a tier) — the same reading
    // lib/agency/leadFacts.js makes of a won quote.
    const amount = num(q.acceptedTotal) ?? num(q.total);
    if (amount !== null) row.wonAmount = (row.wonAmount || 0) + amount;
  }

  for (const family of invoiceFamilies(invoices)) {
    const latest = family.latest;
    const row = latest?.clientId ? out.get(latest.clientId) : null;
    if (!row) continue;
    const total = num(latest.total);
    if (total !== null) row.invoicedAmount = (row.invoicedAmount || 0) + total;
    const paid = num(latest.amountPaid);
    if (paid !== null) row.collectedAmount = (row.collectedAmount || 0) + paid;
  }

  for (const row of out.values()) {
    row.wonAmount = round2(row.wonAmount);
    row.invoicedAmount = round2(row.invoicedAmount);
    row.collectedAmount = round2(row.collectedAmount);
  }
  return out;
}

/**
 * The "clients who bring you work" panel: every client who referred another,
 * ranked by what their referrals' work was worth.
 *
 * `recordedReferrals` is how many clients carry a referrer at all — the
 * number the empty state needs, so "nobody has been marked as referred yet"
 * is said as that and not as "no client has ever brought you work".
 */
export async function loadReferralRollUp({ db, companyId, includeMoney = true }) {
  const [clients, company] = await Promise.all([
    loadReferralClients({ db, companyId }),
    db.company.findUnique({ where: { id: companyId }, select: { currency: true } }),
  ]);
  const byId = new Set(clients.map((c) => c.id));
  const referredIds = clients.filter((c) => c.referredByClientId && byId.has(c.referredByClientId) && c.referredByClientId !== c.id).map((c) => c.id);
  const referrerIds = [...new Set(clients.map((c) => c.referredByClientId).filter((id) => id && byId.has(id)))];
  const values = await loadClientValues({ db, companyId, clientIds: [...new Set([...referredIds, ...referrerIds])] });
  const referrers = rankReferrers({ clients, valueByClientId: values, includeMoney });
  return {
    referrers,
    totals: sumClientValue(referredIds, values, { includeMoney }),
    recordedReferrals: referredIds.length,
    clients: clients.length,
    currency: includeMoney ? company?.currency || null : null,
  };
}

/**
 * DOWNSTREAM work for a cohort of leads: the clients those leads' own clients
 * went on to refer, and what that referred work was worth.
 *
 * ══ Why a lead's client is found through its quote ═══════════════════════
 *
 * lib/agency/leadFacts.js reaches a lead's client two ways — the quote's
 * client, and a certain email/phone match. This takes the first only, on ids
 * that loader already returned, because the second needs the lead's contact
 * details and this function is handed privacy-safe facts. The effect is
 * narrow and stated rather than papered over: a lead nobody ever quoted
 * contributes no downstream work, which is also true of a lead nobody ever
 * quoted.
 *
 * ══ Why ids, not sums ════════════════════════════════════════════════════
 *
 * It hands back the referred client IDS per lead, and the value per client
 * separately, so the caller unions before it adds. Two leads of one campaign
 * can be the same household; summing per lead would count that household's
 * referral twice and inflate exactly the figure the owner refused to have
 * flattered.
 *
 * @param facts  lib/agency/leadFacts.js facts (only `id` and `quote.id` read)
 * @returns {{ referredClientIdsByLeadId: Map<string,string[]>, valueByClientId: Map }}
 */
export async function loadDownstreamReferrals({ db, companyId, facts = [] }) {
  if (!companyId) throw new Error("loadDownstreamReferrals: companyId is required");
  const empty = { referredClientIdsByLeadId: new Map(), valueByClientId: new Map() };
  const quoteIds = [...new Set(facts.map((f) => f?.quote?.id).filter(Boolean))];
  if (!quoteIds.length) return empty;

  const [quotes, clients] = await Promise.all([
    db.quote.findMany({ where: { companyId, id: { in: quoteIds } }, select: { id: true, clientId: true } }),
    loadReferralClients({ db, companyId }),
  ]);
  // Nothing recorded: no query for value, and an empty map rather than a
  // table of zeros.
  if (!clients.some((c) => c.referredByClientId)) return empty;

  const clientOfQuote = new Map(quotes.map((q) => [q.id, q.clientId]));
  const referredClientIdsByLeadId = new Map();
  const all = new Set();
  for (const f of facts) {
    const clientId = f?.quote?.id ? clientOfQuote.get(f.quote.id) : null;
    if (!clientId) continue;
    const referred = referredClientsOf(clients, [clientId]);
    if (!referred.length) continue;
    referredClientIdsByLeadId.set(f.id, referred);
    for (const id of referred) all.add(id);
  }
  if (!all.size) return { referredClientIdsByLeadId, valueByClientId: new Map() };

  return {
    referredClientIdsByLeadId,
    valueByClientId: await loadClientValues({ db, companyId, clientIds: [...all] }),
  };
}
