// scripts/check-client-referrals.mjs
//
//   npm run check:client-referrals
//
// WORD OF MOUTH between a contractor's own clients — "which of my clients has
// brought me the most work" (Client.referredByClientId,
// lib/referrals/clientReferrals.js and its loader), executed:
//
//   1. the write is refused where it must be: itself, a client that is not
//      this company's, a cycle direct or round a longer loop
//   2. the picker offers only what the write will accept
//   3. the roll-up's money comes off the SHARED invoice-family chain — the
//      latest version of a family, never the sum of its versions, drafts out
//   4. null, never 0, for a referral that has brought no proven work yet
//   5. two companies: neither reaches the other's clients (the store refuses
//      an unscoped query, as Postgres would refuse nothing and answer)
//   6. the chain is ONE hop: a referral of a referral belongs to the client
//      who made it
//   7. the column is written AND read, and the control and the view that do
//      it exist and are reachable
//
// Ends with a mutation pass (cp backups only — never git checkout).

import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

import { LANGUAGE_CODES } from "@/app/i18n/languages";
// The offered languages' own count. Every literal this replaced was correct on
// the day it was written and wrong on the day a language was added, and it
// failed as though a language were MISSING.
const LANG_COUNT = LANGUAGE_CODES.length;

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MUTANT = process.argv.includes("--mutant");

const { referralRefusal, ineligibleReferrers, rankReferrers, sumClientValue, referredClientsOf, emptyClientValue } =
  await import("@/lib/referrals/clientReferrals");
const { loadReferralRollUp, loadClientValues, loadDownstreamReferrals } = await import("@/lib/referrals/clientReferralsData");
const { fakeDb } = await import("./fixtures/memoryPrisma.mjs");

let pass = 0;
const fails = [];
const ok = (name, cond, got) => {
  if (cond) {
    pass++;
    if (!MUTANT) console.log(`  ✓ ${name}`);
  } else {
    fails.push(`${name}${got !== undefined ? `  got: ${JSON.stringify(got)}` : ""}`);
    if (!MUTANT) console.log(`  ✗ ${name}${got !== undefined ? `  got: ${JSON.stringify(got)}` : ""}`);
  }
};
const section = (s) => !MUTANT && console.log(`\n${s}`);
const d = (s) => new Date(s);

// ── The store, with the same tenant guard check-agency-api.mjs uses ────────
//
// Every read on a tenant table must name the company, or be keyed on an id a
// scoped read already returned. The guard THROWS rather than answering, so a
// loader that forgot companyId fails here instead of quietly reading another
// contractor's client book.
const TENANT_TABLES = new Set(["client", "quote", "invoice", "job", "leadRequest"]);
const SCOPED_READS = new Set(["findMany", "findFirst", "count", "updateMany", "deleteMany"]);
const unscoped = [];
function namesTenant(where) {
  if (!where || typeof where !== "object") return false;
  if ("companyId" in where) return true;
  if (typeof where.id === "string") return true;
  return (Array.isArray(where.AND) ? where.AND : where.AND ? [where.AND] : []).some(namesTenant);
}
function guarded(inner) {
  return new Proxy(inner, {
    get(target, model) {
      const delegate = target[model];
      if (typeof model !== "string" || !TENANT_TABLES.has(model) || !delegate) return delegate;
      return new Proxy(delegate, {
        get(dd, method) {
          const fn = dd[method];
          if (!SCOPED_READS.has(method) || typeof fn !== "function") return fn;
          return (args = {}) => {
            if (!namesTenant(args.where)) {
              unscoped.push(`${model}.${method}`);
              throw new Error(`unscoped ${model}.${method}: ${JSON.stringify(args.where)}`);
            }
            return fn(args);
          };
        },
      });
    },
  });
}

const db = guarded(fakeDb());
const A = "co_A";
const B = "co_B";
await db.company.create({ data: { id: A, name: "Acme Painting", currency: "CAD" } });
await db.company.create({ data: { id: B, name: "Beta Floors", currency: "USD" } });

// Acme: Maureen sent Nadia and Omar; Nadia sent Pete (one hop further).
const maureen = await db.client.create({ data: { companyId: A, name: "Maureen", createdAt: d("2026-01-02T00:00:00Z") } });
const nadia = await db.client.create({ data: { companyId: A, name: "Nadia", referredByClientId: maureen.id, createdAt: d("2026-02-02T00:00:00Z") } });
const omar = await db.client.create({ data: { companyId: A, name: "Omar", referredByClientId: maureen.id, createdAt: d("2026-03-02T00:00:00Z") } });
const pete = await db.client.create({ data: { companyId: A, name: "Pete", referredByClientId: nadia.id, createdAt: d("2026-04-02T00:00:00Z") } });
// Nobody said where Quinn came from. That is NOT "came in direct".
const quinn = await db.client.create({ data: { companyId: A, name: "Quinn", createdAt: d("2026-05-02T00:00:00Z") } });
// Beta's own client, which Acme must never reach.
const zara = await db.client.create({ data: { companyId: B, name: "Zara", createdAt: d("2026-01-02T00:00:00Z") } });

// Nadia: a $6,080 cabinet job, invoiced twice (one family, two versions) and
// part paid. Omar: an accepted quote and nothing invoiced yet. Pete: a job of
// his own, which belongs to NADIA's credit, not Maureen's.
await db.quote.create({ data: { companyId: A, clientId: nadia.id, status: "accepted", total: 6200, acceptedTotal: 6080, createdAt: d("2026-02-10T00:00:00Z") } });
const nInv = await db.invoice.create({ data: { companyId: A, clientId: nadia.id, status: "sent", version: 1, total: 5000, amountPaid: 0, createdAt: d("2026-02-20T00:00:00Z") } });
await db.invoice.create({ data: { companyId: A, clientId: nadia.id, status: "paid", parentInvoiceId: nInv.id, version: 2, total: 6080, amountPaid: 3000, createdAt: d("2026-02-25T00:00:00Z") } });
await db.invoice.create({ data: { companyId: A, clientId: nadia.id, status: "draft", version: 1, total: 999, amountPaid: 0, createdAt: d("2026-02-26T00:00:00Z") } });
await db.quote.create({ data: { companyId: A, clientId: omar.id, status: "accepted", total: 1200, createdAt: d("2026-03-10T00:00:00Z") } });
// A declined quote is not work sold.
await db.quote.create({ data: { companyId: A, clientId: omar.id, status: "declined", total: 9999, createdAt: d("2026-03-11T00:00:00Z") } });
await db.quote.create({ data: { companyId: A, clientId: pete.id, status: "accepted", total: 4000, acceptedTotal: 4000, createdAt: d("2026-04-10T00:00:00Z") } });

// ── 1. The write: what must be refused ─────────────────────────────────────
section("1. Recording who referred whom — what the write refuses");
{
  const clients = [maureen, nadia, omar, pete, quinn].map((c) => ({ id: c.id, referredByClientId: c.referredByClientId || null }));
  const refuse = (over) => referralRefusal({ clients, ...over });

  ok("nothing said is not a refusal", refuse({ clientId: quinn.id, referredByClientId: null }) === null && refuse({ clientId: quinn.id, referredByClientId: "" }) === null && refuse({ clientId: quinn.id, referredByClientId: undefined }) === null);
  // Hostile input: anything that is not a client id is not an answer.
  for (const bad of [7, {}, [], true, { id: maureen.id }, ["x"]]) {
    ok(`refused: referrer given as ${JSON.stringify(bad)}`, refuse({ clientId: quinn.id, referredByClientId: bad })?.code === "referral_invalid", refuse({ clientId: quinn.id, referredByClientId: bad }));
  }
  ok("refused: a client referring themselves", refuse({ clientId: maureen.id, referredByClientId: maureen.id })?.code === "referral_self");
  ok("refused: an id nothing on this company's list claims", refuse({ clientId: quinn.id, referredByClientId: "cl_nope" })?.code === "referral_unknown_client");
  // If this fails, one contractor can name another contractor's client as a
  // referrer — and the roll-up would then print that client's name.
  ok("refused: ANOTHER company's client (the list is the tenant scope)", refuse({ clientId: quinn.id, referredByClientId: zara.id })?.code === "referral_unknown_client");
  ok("refused: a direct cycle (Maureen referred Nadia, so Nadia cannot refer Maureen)", refuse({ clientId: maureen.id, referredByClientId: nadia.id })?.code === "referral_cycle");
  ok("refused: a cycle round a longer loop (Pete → Nadia → Maureen)", refuse({ clientId: maureen.id, referredByClientId: pete.id })?.code === "referral_cycle");
  ok("allowed: Quinn was sent by Maureen", refuse({ clientId: quinn.id, referredByClientId: maureen.id }) === null);
  ok("allowed: a client being CREATED has no id yet, so there is no cycle to find", refuse({ clientId: null, referredByClientId: maureen.id }) === null);
  ok("…and a created client's referrer is still checked against the list", refuse({ clientId: null, referredByClientId: zara.id })?.code === "referral_unknown_client");
  // A loop already in the data is not this write's fault, and must not block
  // an unrelated edit for ever.
  const looped = [
    { id: "l1", referredByClientId: "l2" },
    { id: "l2", referredByClientId: "l1" },
    { id: "l3", referredByClientId: null },
  ];
  ok("a loop already in the data does not refuse an unrelated write", referralRefusal({ clientId: "l3", referredByClientId: "l1", clients: looped }) === null);
}

// ── 2. The picker offers only what the write accepts ───────────────────────
section("2. The picker's options");
{
  const clients = [maureen, nadia, omar, pete, quinn].map((c) => ({ id: c.id, name: c.name, referredByClientId: c.referredByClientId || null }));
  const out = ineligibleReferrers(clients, maureen.id);
  // If this fails, the dropdown offers a choice the server refuses — the dead
  // control AGENTS.md forbids.
  ok("Maureen cannot be her own referrer", out.has(maureen.id));
  ok("…nor can anyone she referred, however deep (Nadia, Omar, Pete)", out.has(nadia.id) && out.has(omar.id) && out.has(pete.id), [...out]);
  ok("…while an unrelated client is offered", !out.has(quinn.id));
  ok("a client being created rules nobody out", ineligibleReferrers(clients, null).size === 0);
  // Every id the picker would offer is a write the server accepts.
  const offered = clients.filter((c) => !out.has(c.id)).map((c) => c.id);
  ok("every offered option is a write that is accepted", offered.every((id) => referralRefusal({ clientId: maureen.id, referredByClientId: id, clients }) === null), offered);
}

// ── 3. The value of the work a referral produced ───────────────────────────
section("3. The money, off the shared invoice-family chain");
{
  const values = await loadClientValues({ db, companyId: A, clientIds: [nadia.id, omar.id, pete.id, quinn.id] });
  const n = values.get(nadia.id);
  ok("Nadia's work sold is the ACCEPTED total (6080), not the quote's own (6200)", n.wonAmount === 6080, n);
  // If this fails, a re-issued invoice is counted twice — the bug
  // invoiceFamilies exists to prevent.
  ok("…invoiced is the latest version of the family (6080), not 5000 + 6080", n.invoicedAmount === 6080, n);
  ok("…the draft invoice is not billed work", n.invoicedAmount === 6080 && n.invoicedAmount !== 7079, n);
  ok("…collected is what was actually paid", n.collectedAmount === 3000, n);
  const o = values.get(omar.id);
  ok("Omar sold $1,200 (the declined quote is not work sold)", o.wonAmount === 1200, o);
  // If this fails, "nothing invoiced yet" is printed as $0.00, which reads as
  // "this referral was worthless" rather than "too early to say".
  ok("…and with nothing invoiced his invoiced and collected are NULL, not 0", o.invoicedAmount === null && o.collectedAmount === null, o);
  const quinnValue = values.get(quinn.id);
  ok("a client with no quote and no invoice is all nulls with a real 0 count", quinnValue.closedQuotes === 0 && quinnValue.wonAmount === null, quinnValue);
  ok("an empty value row names every key", ["closedQuotes", "wonAmount", "invoicedAmount", "collectedAmount"].every((k) => k in emptyClientValue()));

  // Summing, and the de-duplication the campaign line depends on.
  const summed = sumClientValue([nadia.id, omar.id, nadia.id], values);
  ok("summing de-duplicates a household reached twice", summed.clients === 2 && summed.wonAmount === 7280, summed);
  ok("…counts the ones that closed", summed.closedClients === 2, summed);
  ok("…and with money not shared the counts stay and the amounts are null", (() => {
    const s = sumClientValue([nadia.id, omar.id], values, { includeMoney: false });
    return s.clients === 2 && s.closedClients === 2 && s.wonAmount === null && s.invoicedAmount === null && s.collectedAmount === null;
  })(), sumClientValue([nadia.id, omar.id], values, { includeMoney: false }));
  ok("summing nothing is 0 clients and null money, never 0 money", (() => {
    const s = sumClientValue([], values);
    return s.clients === 0 && s.wonAmount === null;
  })());
}

// ── 4. "Which clients bring you work" ──────────────────────────────────────
section("4. The roll-up, ranked");
{
  const roll = await loadReferralRollUp({ db, companyId: A, includeMoney: true });
  const rows = roll.referrers;
  ok("only clients who referred somebody have a row (Maureen and Nadia)", rows.length === 2 && rows.every((r) => [maureen.id, nadia.id].includes(r.clientId)), rows.map((r) => r.name));
  const m = rows.find((r) => r.clientId === maureen.id);
  const na = rows.find((r) => r.clientId === nadia.id);
  ok("Maureen referred two clients", m.referredClients === 2, m);
  // ONE hop: Pete's $4,000 is Nadia's credit, not Maureen's. If this fails,
  // somebody's recollection of a conversation has been compounded two deep.
  ok("Maureen's work sold is Nadia + Omar (7280) — Pete's 4000 is NADIA's credit", m.wonAmount === 7280 && na.wonAmount === 4000, [m.wonAmount, na.wonAmount]);
  ok("…so Maureen ranks above Nadia", rows[0].clientId === maureen.id, rows.map((r) => r.name));
  ok("…and the referred clients are named on the row", m.referred.map((c) => c.name).sort().join(",") === "Nadia,Omar", m.referred);
  ok("the row carries the referrer's OWN work beside what they brought", m.ownWonAmount === null, m.ownWonAmount);
  ok("the company total counts every recorded referral once", roll.recordedReferrals === 3 && roll.totals.clients === 3, [roll.recordedReferrals, roll.totals]);
  ok("…and its money is the three referred clients' (7280 + 4000)", roll.totals.wonAmount === 11280, roll.totals);
  ok("the currency is the company's", roll.currency === "CAD", roll.currency);

  const noMoney = await loadReferralRollUp({ db, companyId: A, includeMoney: false });
  ok("prices hidden: the counts stand and every amount is null, with no currency", (() => {
    const r = noMoney.referrers.find((x) => x.clientId === maureen.id);
    return r.referredClients === 2 && r.wonAmount === null && r.invoicedAmount === null && noMoney.currency === null;
  })(), noMoney.referrers.find((x) => x.clientId === maureen.id));

  // Tenancy, both ways.
  const rollB = await loadReferralRollUp({ db, companyId: B, includeMoney: true });
  ok("Beta has recorded no referrals and is told so, not shown Acme's", rollB.referrers.length === 0 && rollB.recordedReferrals === 0 && rollB.clients === 1, rollB);
  ok("no query ran without a company", unscoped.length === 0, unscoped);

  // A referrer id nothing claims any more (the client was deleted — the column
  // carries no foreign key, deliberately).
  {
    const d2 = guarded(fakeDb());
    await d2.company.create({ data: { id: "co_C", name: "Ghost", currency: "CAD" } });
    await d2.client.create({ data: { companyId: "co_C", name: "Left behind", referredByClientId: "cl_deleted" } });
    const ghost = await loadReferralRollUp({ db: d2, companyId: "co_C", includeMoney: true });
    // If this fails, the table's top row is a blank name with somebody's money
    // beside it.
    ok("a stale referrer id gets no row (a name we cannot show is not a referrer)", ghost.referrers.length === 0, ghost.referrers);
  }
  // A row pointing at itself, which a hand-written SQL fix could create.
  {
    const d3 = guarded(fakeDb());
    await d3.company.create({ data: { id: "co_D", name: "Loop", currency: "CAD" } });
    const self = await d3.client.create({ data: { companyId: "co_D", name: "Self" } });
    await d3.client.update({ where: { id: self.id }, data: { referredByClientId: self.id } });
    const looped = await loadReferralRollUp({ db: d3, companyId: "co_D", includeMoney: true });
    ok("a self-referring row is nobody's credit", looped.referrers.length === 0 && looped.recordedReferrals === 0, looped);
  }
}

// ── 5. One hop, as a pure statement ───────────────────────────────────────
section("5. referredClientsOf is one hop");
{
  const clients = [maureen, nadia, omar, pete, quinn].map((c) => ({ id: c.id, referredByClientId: c.referredByClientId || null }));
  ok("Maureen's referrals are Nadia and Omar, not Pete", referredClientsOf(clients, [maureen.id]).sort().join(",") === [nadia.id, omar.id].sort().join(","), referredClientsOf(clients, [maureen.id]));
  ok("Quinn referred nobody", referredClientsOf(clients, [quinn.id]).length === 0);
  ok("an empty ask is an empty answer", referredClientsOf(clients, []).length === 0);
}

// ── 6. Downstream per lead: only through a quote, and never a guess ───────
section("6. Downstream work for a cohort of leads");
{
  // A lead whose quote names Maureen → her referrals are downstream of it.
  const qM = await db.quote.create({ data: { companyId: A, clientId: maureen.id, status: "accepted", total: 800, createdAt: d("2026-06-01T00:00:00Z") } });
  const facts = [
    { id: "lead_with_quote", quote: { id: qM.id } },
    // A lead nobody ever quoted: no client, so no downstream work. Stated,
    // not papered over — see the loader's header.
    { id: "lead_no_quote", quote: null },
  ];
  const down = await loadDownstreamReferrals({ db, companyId: A, facts });
  ok("the quoted lead's household carries its two referrals", (down.referredClientIdsByLeadId.get("lead_with_quote") || []).length === 2, [...down.referredClientIdsByLeadId]);
  ok("a lead with no quote contributes nothing (and is not invented)", !down.referredClientIdsByLeadId.has("lead_no_quote"));
  ok("…and the value of those referrals is loaded, by client", down.valueByClientId.get(nadia.id)?.wonAmount === 6080, [...down.valueByClientId]);
  const none = await loadDownstreamReferrals({ db, companyId: B, facts: [] });
  ok("no facts, no work: an empty pair of maps", none.referredClientIdsByLeadId.size === 0 && none.valueByClientId.size === 0);
  // Beta has a client and a quote and has recorded no referral at all: empty
  // maps, and no value query at all — not a table of zeros.
  const betaQuote = await db.quote.create({ data: { companyId: B, clientId: zara.id, status: "accepted", total: 100, createdAt: d("2026-06-01T00:00:00Z") } });
  const betaDown = await loadDownstreamReferrals({ db, companyId: B, facts: [{ id: "b_lead", quote: { id: betaQuote.id } }] });
  ok("a company with clients but no recorded referral gets empty maps", betaDown.referredClientIdsByLeadId.size === 0 && betaDown.valueByClientId.size === 0, [...betaDown.referredClientIdsByLeadId]);
}

// ── 7. Written AND read; the control and the view exist ───────────────────
section("7. The column is written and read, and the screens are reachable");
{
  const read = (p) => readFileSync(join(ROOT, p), "utf8");
  const schema = read("prisma/schema.prisma");
  ok("Client.referredByClientId is in the schema", /referredByClientId\s+String\?/.test(schema));

  // WRITTEN: the two routes a person's edit goes through.
  const patch = read("app/api/clients/[id]/route.js");
  ok("PATCH /api/clients/[id] validates the referral before writing", patch.includes("referralRefusal(") && patch.includes("referredByClientId: referredByClientId || null"));
  ok("…and refuses with a 400 rather than writing anyway", /referralRefusal\([\s\S]{0,200}?\n\s*if \(refusal\) return NextResponse\.json\(refusal, \{ status: 400 \}\);/.test(patch), patch.slice(patch.indexOf("referralRefusal("), patch.indexOf("referralRefusal(") + 300));
  ok("…and the change is in the activity trail", patch.includes('["referredByClientId"'));
  const post = read("app/api/clients/route.js");
  ok("POST /api/clients takes it on creation, validated the same way", post.includes("referralRefusal(") && post.includes("referralData"));

  // READ: the roll-up, the API route, and the campaign line.
  ok("the roll-up reads the column", read("lib/referrals/clientReferralsData.js").includes("referredByClientId"));
  ok("GET /api/clients/referrals exists and answers from the roll-up", existsSync(join(ROOT, "app/api/clients/referrals/route.js")) && read("app/api/clients/referrals/route.js").includes("loadReferralRollUp"));
  ok("…gated on the client book, with money following showPricing", (() => {
    const r = read("app/api/clients/referrals/route.js");
    return r.includes('requireLevel(full, "clientsProperties", "full_view"') && r.includes("canSeeMoney(full)");
  })());
  ok("the campaign line reports downstream referred work", read("lib/agency/metrics.js").includes("downstream: { referrals: sumClientValue("));

  // REACHABLE: a route with no caller is a feature nobody can use.
  const page = read("app/app/clients/referrals/page.js");
  ok("the view calls that route", page.includes("/api/clients/referrals"));
  ok("…and the clients list links to the view", read("app/app/clients/page.js").includes("/app/clients/referrals"));
  const picker = read("app/components/clients/ReferredByPicker.js");
  ok("the picker exists and narrows its options with ineligibleReferrers", picker.includes("ineligibleReferrers"));
  ok("…and both client forms draw it", read("app/app/clients/[id]/page.js").includes("<ReferredByPicker") && read("app/app/clients/new/page.js").includes("<ReferredByPicker"));
  ok("…and the client's own page shows who referred them", read("app/app/clients/[id]/page.js").includes("client.referredByClient") && patch.includes("referredByClient"));

  // Every new string is a key, in all nine catalogues.
  const { APP_MESSAGES } = await import("@/app/i18n/appMessages");
  const langs = Object.keys(APP_MESSAGES);
  const newKeys = Object.keys(APP_MESSAGES.en).filter((k) => k.startsWith("app.clientReferral.") || k.startsWith("app.agencyMetrics.downstream") || k === "app.agencyMetrics.label.downstreamReferrals");
  ok("ten catalogues", langs.length === LANG_COUNT, langs);
  ok(`${newKeys.length} referral strings, in every catalogue`, newKeys.length >= 25 && langs.every((l) => newKeys.every((k) => typeof APP_MESSAGES[l][k] === "string" && APP_MESSAGES[l][k].length > 0)), langs.filter((l) => !newKeys.every((k) => APP_MESSAGES[l][k])));
  // FieldQuo's own company-to-company programme is a DIFFERENT thing with a
  // colliding name. If this fails, the two have been joined up.
  for (const f of ["lib/referrals/clientReferrals.js", "lib/referrals/clientReferralsData.js", "app/api/clients/referrals/route.js"]) {
    ok(`${f} touches none of ReferralLink / ReferralInvite / ReferralCredit`, !/referralLink|referralInvite|referralCredit/i.test(read(f).replace(/^\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "")), f);
  }
  // The claim this file's header and the column's comment both make: nothing
  // reads or writes ReferralLink. If somebody revives it, this fails — which
  // is the prompt to fix the two comments rather than leave them lying.
  {
    // The trailing dot is what makes this a CALL and not this file's own
    // comment saying there are none. `git grep` exits 1 on no match, which is
    // the passing case, so the throw is the answer and not a failure.
    let hits = "";
    try {
      hits = execFileSync("git", ["grep", "-lE", String.raw`(db|prisma)\.referralLink\.`, "--", "app", "lib", "scripts"], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    } catch {
      hits = "";
    }
    ok("nothing reads or writes ReferralLink (the comments say so)", hits === "", hits);
  }
}

// ── 8. Mutations (cp backups only — never git checkout) ───────────────────
if (!MUTANT && fails.length) console.log("\nMutation pass skipped: the baseline fails.");
if (!MUTANT && !fails.length) {
  console.log("\nMutation pass — each change must fail this check");
  const LIB = join(ROOT, "lib/referrals/clientReferrals.js");
  const DATA = join(ROOT, "lib/referrals/clientReferralsData.js");
  const backupDir = join(ROOT, ".mutation-backup-client-referrals");
  mkdirSync(backupDir, { recursive: true });
  copyFileSync(LIB, join(backupDir, "clientReferrals.js"));
  copyFileSync(DATA, join(backupDir, "clientReferralsData.js"));
  const SOURCES = new Map([
    [LIB, readFileSync(LIB, "utf8")],
    [DATA, readFileSync(DATA, "utf8")],
  ]);
  const MUTATIONS = [
    ["a client may refer themselves", "if (clientId !== null && referredByClientId === clientId) {", "if (false) {"],
    ["the referrer is not checked against this company's list", "if (!byId.has(referredByClientId)) {", "if (false) {"],
    ["the cycle walk never finds one", "if (cursor === clientId) {", "if (false) {"],
    ["the picker offers the clients this one referred", "const queue = [clientId];", "const queue = [];"],
    ["money is shown whatever the switch says", "wonAmount: includeMoney ? round2(wonAmount) : null", "wonAmount: round2(wonAmount)"],
    ["a household reached twice is summed twice", "const ids = [...new Set([...clientIds].filter(Boolean))];", "const ids = [...clientIds].filter(Boolean);"],
    ["a stale referrer id gets a nameless row", "if (!by || !byId.has(by) || by === c.id) continue;", "if (!by) continue;"],
    // Compounding the chain two deep turns somebody's recollection of a
    // conversation into a ledger — once for the downstream path, once for
    // the roll-up, because each walks the graph itself.
    ["downstream compounds the chain past one hop", "if (want.has(c.referredByClientId)) out.add(c.id);", "if (want.has(c.referredByClientId) || clients.some((p) => p.id === c.referredByClientId && want.has(p.referredByClientId))) out.add(c.id);"],
    ["the roll-up credits a referrer with their referral's referrals", "referredBy.get(by).push(c.id);", "referredBy.get(by).push(c.id);\n    const up = byId.get(by)?.referredByClientId;\n    if (up && byId.has(up)) {\n      if (!referredBy.has(up)) referredBy.set(up, []);\n      referredBy.get(up).push(c.id);\n    }"],
    ["nothing invoiced is padded to zero", "return { closedQuotes: 0, wonAmount: null, invoicedAmount: null, collectedAmount: null };", "return { closedQuotes: 0, wonAmount: 0, invoicedAmount: 0, collectedAmount: 0 };"],
    ["every version of a re-issued invoice is summed", "for (const family of invoiceFamilies(invoices)) {", "for (const family of invoices.map((i) => ({ latest: i }))) {", DATA],
    ["draft invoices are counted as billed work", 'status: { notIn: ["draft"] }', "", DATA],
    ["an unaccepted quote counts as work sold", 'status: "accepted"', "", DATA],
    ["the accepted total is ignored for the quote's own", "const amount = num(q.acceptedTotal) ?? num(q.total);", "const amount = num(q.total);", DATA],
    ["the client read is not tenant-scoped", "where: { companyId },\n    select: { id: true, name: true, referredByClientId: true, createdAt: true },", "where: {},\n    select: { id: true, name: true, referredByClientId: true, createdAt: true },", DATA],
    ["a lead with no quote is given the whole client book's referrals", "const clientId = f?.quote?.id ? clientOfQuote.get(f.quote.id) : null;", "const clientId = f?.quote?.id ? clientOfQuote.get(f.quote.id) : clients[0]?.id || null;", DATA],
  ];
  const escaped = [];
  try {
    for (const [label, from, to, file = LIB] of MUTATIONS) {
      const original = SOURCES.get(file);
      if (!original.includes(from)) {
        escaped.push(`${label} — mutation target not found`);
        continue;
      }
      writeFileSync(file, original.replace(from, to));
      let survived = false;
      try {
        execFileSync(process.execPath, ["--import", "./scripts/alias-loader.mjs", "--import", "./scripts/db-stub-loader.mjs", "scripts/check-client-referrals.mjs", "--mutant"], { cwd: ROOT, stdio: "pipe" });
        survived = true;
      } catch {
        survived = false;
      }
      writeFileSync(file, original);
      if (survived) escaped.push(`${label} — NOT caught`);
      else console.log(`  ✓ caught: ${label}`);
    }
  } finally {
    for (const [file, original] of SOURCES) writeFileSync(file, original);
    rmSync(backupDir, { recursive: true, force: true });
  }
  ok(`all ${MUTATIONS.length} mutants caught`, escaped.length === 0, escaped.join(" | "));
}

if (!MUTANT) {
  console.log(
    fails.length
      ? `\nFAILED — ${fails.length} of ${pass + fails.length}\n${fails.map((f) => `  ✗ ${f}`).join("\n")}`
      : `\nPASSED — ${pass}/${pass} assertions`,
  );
}
process.exit(fails.length ? 1 : 0);
