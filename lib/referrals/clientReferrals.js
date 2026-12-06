// lib/referrals/clientReferrals.js
//
// WORD OF MOUTH between two of a contractor's own clients: "Maureen sent us
// her neighbour." Pure — no db, no clock. lib/referrals/clientReferralsData.js
// reads, this counts, and scripts/check-client-referrals.mjs executes it
// against hostile input.
//
// ══ This is NOT FieldQuo's referral programme ══════════════════════════════
//
// ReferralInvite and ReferralCredit are FieldQuo's OWN company-to-company
// scheme — a contractor who brings another contractor onto FieldQuo, rewarded
// with a free month, keyed on companyId + counterpartyCompanyId. That is
// FieldQuo's revenue. This is the contractor's: Client.referredByClientId,
// one homeowner naming another. The names collide and the concepts do not, so
// nothing here touches those models and nothing there is extended to carry
// this (a separate concept under a colliding name is how this codebase ends
// up with two rules for one question).
//
// ReferralLink is a third thing, and dead: it keys on clientId, carries a
// `code` and a `referredCount`, and NOTHING reads or writes it — there is no
// `db.referralLink` call in the codebase, which is why it holds no rows. An
// abandoned first attempt at roughly this. Not revived: a shareable code is a
// different mechanism from a recorded statement about where a client came
// from, and its stored `referredCount` would have to be kept in step with the
// rows this file counts.
//
// ══ One hop, and only what somebody said ═══════════════════════════════════
//
// A referrer's figures cover the clients they DIRECTLY referred. A referral
// of a referral is that second client's credit, not the first one's: the
// chain is somebody's memory of a conversation, and compounding it two deep
// turns a recollection into a ledger. The chain is still walked for one
// reason — refusing a cycle on write.
//
// A null referredByClientId means "nobody said", never "came in direct". The
// roll-up counts only clients somebody actually marked, so a company that has
// recorded nothing sees an empty panel that says so, not a table claiming
// every client arrived on their own (AGENTS.md failure class 5).
//
// ══ Money ══════════════════════════════════════════════════════════════════
//
// Three figures, each the one the rest of the product already means by that
// word, summed from rows the loader read through the shared job/invoice chain:
//
//   wonAmount        the accepted value of the referred clients' quotes —
//                    the same thing lib/agency/leadFacts.js calls wonAmount
//   invoicedAmount   the latest version of each non-draft invoice family
//                    (lib/export/accountingExport.js invoiceFamilies, which
//                    is what lib/analytics/campaignRollup.js's revenue is
//                    built from too)
//   collectedAmount  amountPaid on those same families
//
// Null, not 0, when there is nothing to sum from: a referred client with no
// quote yet has brought no PROVEN work, and printing $0.00 beside their name
// would read as "this referral was worthless" rather than "too early to say".

const num = (v) => {
  if (v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const round2 = (n) => (n === null ? null : Math.round(n * 100) / 100);
/** a + b where either may be null; null + null stays null. */
const add = (a, b) => (a === null || a === undefined ? (b ?? null) : b === null || b === undefined ? a : a + b);

/** An empty value row — every key present, every money figure null. */
export function emptyClientValue() {
  return { closedQuotes: 0, wonAmount: null, invoicedAmount: null, collectedAmount: null };
}

/**
 * Who may be named as `clientId`'s referrer, given every client of the
 * company. Itself and its own descendants are out — picking one of those is
 * the cycle the write below refuses, and a picker that offers a choice the
 * server will refuse is a control that appears to work.
 *
 * @param clients  [{ id, referredByClientId }] — this company's rows only
 * @returns Set of client ids that must not be offered
 */
export function ineligibleReferrers(clients = [], clientId = null) {
  const out = new Set();
  if (!clientId) return out;
  out.add(clientId);
  const children = new Map();
  for (const c of clients) {
    if (!c?.referredByClientId) continue;
    if (!children.has(c.referredByClientId)) children.set(c.referredByClientId, []);
    children.get(c.referredByClientId).push(c.id);
  }
  const queue = [clientId];
  while (queue.length) {
    const id = queue.shift();
    for (const kid of children.get(id) || []) {
      if (out.has(kid)) continue;
      out.add(kid);
      queue.push(kid);
    }
  }
  return out;
}

/**
 * Why this referral cannot be recorded, or null when it can.
 *
 * `clients` is every client of ONE company — the caller's tenant scope is
 * what makes "not in this list" mean "not yours", so a cross-tenant id is
 * refused by the same branch as a deleted one and never by a company check
 * bolted on afterwards.
 *
 * `clientId` is null for a client being CREATED: the row does not exist yet,
 * so nothing can point at it and neither the self nor the cycle check has
 * anything to say. Both still run for an edit.
 *
 * @returns {{ error: string, code: string }|null}
 */
export function referralRefusal({ clientId = null, referredByClientId, clients = [] } = {}) {
  // Nothing to say: clearing the field, or not touching it.
  if (referredByClientId === null || referredByClientId === undefined || referredByClientId === "") return null;
  if (typeof referredByClientId !== "string") {
    return { error: "Who referred this client has to be a client.", code: "referral_invalid" };
  }
  if (clientId !== null && typeof clientId !== "string") {
    return { error: "Who referred this client has to be a client.", code: "referral_invalid" };
  }
  if (clientId !== null && referredByClientId === clientId) {
    return { error: "A client can't have referred themselves.", code: "referral_self" };
  }
  const byId = new Map(clients.filter((c) => c?.id).map((c) => [c.id, c]));
  if (!byId.has(referredByClientId)) {
    return { error: "That client isn't on your client list.", code: "referral_unknown_client" };
  }
  if (clientId === null) return null;
  if (!byId.has(clientId)) {
    return { error: "That client isn't on your client list.", code: "referral_unknown_client" };
  }
  // Walk up from the proposed referrer. Reaching clientId means the two refer
  // each other, directly or around a longer loop, and a loop would make the
  // roll-up below count a client's own work as work they brought in.
  const seen = new Set([referredByClientId]);
  let cursor = byId.get(referredByClientId)?.referredByClientId || null;
  while (cursor) {
    if (cursor === clientId) {
      return { error: "Those two clients would end up referring each other.", code: "referral_cycle" };
    }
    if (seen.has(cursor)) break; // a loop already in the data — not this write's fault
    seen.add(cursor);
    cursor = byId.get(cursor)?.referredByClientId || null;
  }
  return null;
}

/**
 * The value of one set of clients' work, summed. Pure, and the ONE place the
 * three money figures are added together, so the panel, the campaign line and
 * the check script cannot disagree about what "the work a referral produced"
 * is.
 *
 * Ids are de-duplicated: the campaign line unions the referred clients of
 * several leads, and the same household reached twice is one household.
 *
 * @param includeMoney  false → every money figure null (the company does not
 *                      share job values), while the counts stay real
 */
export function sumClientValue(clientIds = [], valueByClientId = new Map(), { includeMoney = true } = {}) {
  const ids = [...new Set([...clientIds].filter(Boolean))];
  let closedClients = 0;
  let wonAmount = null;
  let invoicedAmount = null;
  let collectedAmount = null;
  for (const id of ids) {
    const v = valueByClientId.get(id);
    if (!v) continue;
    if (v.closedQuotes > 0) closedClients++;
    wonAmount = add(wonAmount, num(v.wonAmount));
    invoicedAmount = add(invoicedAmount, num(v.invoicedAmount));
    collectedAmount = add(collectedAmount, num(v.collectedAmount));
  }
  return {
    clients: ids.length,
    closedClients,
    wonAmount: includeMoney ? round2(wonAmount) : null,
    invoicedAmount: includeMoney ? round2(invoicedAmount) : null,
    collectedAmount: includeMoney ? round2(collectedAmount) : null,
  };
}

/**
 * "Which of my clients have brought me the most work?" — one row per client
 * who referred at least one other, ranked by the value of the referred
 * clients' work.
 *
 * Ranked on wonAmount (what was sold), not on invoiced or collected: the
 * question is which referral brought work in, and a job that is finished and
 * unpaid still came from that referral. Both other figures ride along so the
 * owner can see when "brought me work" has not yet become "brought me money".
 * A referrer whose referrals have sold nothing yet sorts below every one that
 * has — by referral count, not by a nulls-are-zero rule that would mix them.
 *
 * @param clients           [{ id, name, referredByClientId }] — one company's
 * @param valueByClientId   Map(clientId → emptyClientValue()-shaped row)
 * @param includeMoney      false → counts only, money null
 */
export function rankReferrers({ clients = [], valueByClientId = new Map(), includeMoney = true } = {}) {
  const byId = new Map(clients.filter((c) => c?.id).map((c) => [c.id, c]));
  const referredBy = new Map();
  for (const c of clients) {
    const by = c?.referredByClientId;
    // A referrer who is not on this company's list is not a referrer here:
    // the id is stale (the client was deleted), and crediting a name we
    // cannot show would print a blank row at the top of the table.
    if (!by || !byId.has(by) || by === c.id) continue;
    if (!referredBy.has(by)) referredBy.set(by, []);
    referredBy.get(by).push(c.id);
  }

  const rows = [...referredBy.entries()].map(([referrerId, referredIds]) => {
    const totals = sumClientValue(referredIds, valueByClientId, { includeMoney });
    const own = valueByClientId.get(referrerId) || emptyClientValue();
    return {
      clientId: referrerId,
      name: byId.get(referrerId)?.name || null,
      referredClients: totals.clients,
      closedClients: totals.closedClients,
      wonAmount: totals.wonAmount,
      invoicedAmount: totals.invoicedAmount,
      collectedAmount: totals.collectedAmount,
      // The referrer's own work, beside what they brought — "this client is
      // worth $6,080 to you and has brought in another $14,200" is the
      // sentence the owner asked for, and it needs both halves.
      ownWonAmount: includeMoney ? round2(num(own.wonAmount)) : null,
      referred: referredIds
        .map((id) => ({
          clientId: id,
          name: byId.get(id)?.name || null,
          wonAmount: includeMoney ? round2(num(valueByClientId.get(id)?.wonAmount)) : null,
        }))
        .sort((a, b) => (b.wonAmount ?? -1) - (a.wonAmount ?? -1) || String(a.name || "").localeCompare(String(b.name || ""))),
    };
  });

  return rows.sort(
    (a, b) =>
      (b.wonAmount ?? -1) - (a.wonAmount ?? -1) ||
      b.referredClients - a.referredClients ||
      String(a.name || "").localeCompare(String(b.name || "")),
  );
}

/**
 * Every client referred by one of `clientIds`, one hop. The campaign line's
 * input: the leads' own clients in, the clients their word of mouth produced
 * out, with a referrer's own id never in its own list.
 */
export function referredClientsOf(clients = [], clientIds = []) {
  const want = new Set([...clientIds].filter(Boolean));
  const out = new Set();
  for (const c of clients) {
    if (!c?.id || !c.referredByClientId) continue;
    if (c.referredByClientId === c.id) continue;
    if (want.has(c.referredByClientId)) out.add(c.id);
  }
  return [...out];
}
