// scripts/check-marketing-metrics.mjs
//
//   npm run check:marketing-metrics
//
// The agency dashboard's arithmetic (lib/agency/metrics.js), executed against
// a fixture month and the month before it — CPL, cost per appointment, close
// rate, the ADJUSTED close rate with upcoming visits left out, ROAS, average
// job size, the conversion-timing medians — and then the same numbers through
// the real loader (lib/agency/metricsData.js + leadFacts.js) over an
// in-memory store, so the joins that decide "which appointment is this
// lead's" are executed, not assumed:
//
//   * an appointment is counted ONCE per lead, however many the client has;
//   * a visit booked before the lead, a video call, and the job's own visit
//     after the win are not the sales appointment;
//   * a won quote with no visit is a close, reported apart;
//   * every funnel stage is <= the one before it (monotonic per lead).
//
// Periods: lib/agency/periods.js, today through custom, and the previous
// EQUAL period. Ends with a mutation pass (cp backups only).

import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { LANGUAGE_CODES } from "@/app/i18n/languages";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
// A mutant run (the pass at the bottom re-runs this file against a changed
// copy of the code) prints nothing and only exits.
const MUTANT = process.argv.includes("--mutant");

const { computeMetrics, compareMetrics, buildFunnel, median, DEFINITIONS, METRIC_KEYS, splitByChannel } = await import("@/lib/agency/metrics");
const { resolvePeriod, previousPeriod, PERIOD_KEYS } = await import("@/lib/agency/periods");
const { loadMarketingResults, parseFilters } = await import("@/lib/agency/metricsData");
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
const near = (a, b, eps = 0.005) => a !== null && b !== null && Math.abs(a - b) < eps;
const d = (s) => new Date(s);
const NOW = d("2026-10-05T15:00:00Z");

// ── 1. Periods ──────────────────────────────────────────────────────────────
if (!MUTANT) console.log("\nPeriods and the previous equal period");
{
  const r = (period, extra = {}) => resolvePeriod({ period, now: NOW, ...extra });
  ok("today is one day", r("today").days === 1 && r("today").fromDay === "2026-10-05");
  ok("yesterday is 4 October", r("yesterday").fromDay === "2026-10-04" && r("yesterday").toDay === "2026-10-04");
  ok("this week starts Monday 5 October", r("thisWeek").fromDay === "2026-10-05");
  ok("last week is 28 Sep – 4 Oct", r("lastWeek").fromDay === "2026-09-28" && r("lastWeek").toDay === "2026-10-04", r("lastWeek"));
  ok("this month runs to today, not month end", r("thisMonth").toDay === "2026-10-05" && r("thisMonth").days === 5);
  ok("last month is all of September", r("lastMonth").fromDay === "2026-09-01" && r("lastMonth").toDay === "2026-09-30");
  ok("last quarter is Q3", r("lastQuarter").fromDay === "2026-07-01" && r("lastQuarter").toDay === "2026-09-30");
  ok("this year from 1 Jan", r("thisYear").fromDay === "2026-01-01");
  ok("last year is 2025", r("lastYear").fromDay === "2025-01-01" && r("lastYear").toDay === "2025-12-31");
  const prev = previousPeriod(r("thisMonth"));
  ok("this month (5 days) is compared with the 5 days before", prev.fromDay === "2026-09-26" && prev.toDay === "2026-09-30", prev);
  const prevSep = previousPeriod(r("lastMonth"));
  ok("September (30 days) is compared with the 30 days before", prevSep.fromDay === "2026-08-02" && prevSep.toDay === "2026-08-31", prevSep);
  ok("custom needs both ends", !r("custom", { from: "2026-09-01" }).ok);
  ok("custom refuses a backwards range", !r("custom", { from: "2026-09-30", to: "2026-09-01" }).ok);
  ok("custom refuses a non-date", !r("custom", { from: "2026-02-30", to: "2026-03-01" }).ok);
  ok("an unknown period is refused, not defaulted", !r("fortnight").ok);
  ok("every key resolves", PERIOD_KEYS.filter((k) => k !== "custom").every((k) => r(k).ok));
}

// ── 2. The arithmetic, on a fixture month ──────────────────────────────────
if (!MUTANT) console.log("\nA fixture September against the August before it");
function fact(i, over = {}) {
  return {
    id: `l${i}`,
    ref: `lr_${String(i).padStart(16, "0")}`,
    createdAt: d("2026-09-02T10:00:00Z"),
    status: "new",
    channel: "facebook_ad",
    temperature: "cold",
    attribution: {},
    appointment: null,
    quote: null,
    won: false,
    ...over,
  };
}
const appt = (id, scheduledAt, status = "scheduled") => ({ id, bookedAt: d("2026-09-03T10:00:00Z"), scheduledAt: d(scheduledAt), status, type: "estimate" });
const sept = [
  // 1–2: held visits that closed, with sent quotes
  fact(1, { temperature: "hot", appointment: appt("a1", "2026-09-06T10:00:00Z", "completed"), quote: { id: "q1", sentAt: d("2026-09-08T10:00:00Z"), status: "accepted", amount: 5000 }, won: true, wonAt: d("2026-09-12T10:00:00Z"), wonAmount: 5000, collectedAmount: 2500, firstContactAt: d("2026-09-02T10:00:00Z"), firstResponseAt: d("2026-09-02T10:04:00Z") }),
  fact(2, { temperature: "warm", channel: "google_ads", appointment: appt("a2", "2026-09-10T10:00:00Z", "completed"), quote: { id: "q2", sentAt: d("2026-09-11T10:00:00Z"), status: "accepted", amount: 3000 }, won: true, wonAt: d("2026-09-15T10:00:00Z"), wonAmount: 3000, collectedAmount: 3500, firstContactAt: d("2026-09-02T10:00:00Z"), firstResponseAt: d("2026-09-02T10:20:00Z") }),
  // 3: closed with NO visit
  fact(3, { temperature: "warm", channel: "website", quote: { id: "q3", sentAt: d("2026-09-04T10:00:00Z"), status: "accepted", amount: 2000 }, won: true, wonAt: d("2026-09-06T10:00:00Z"), wonAmount: 2000, collectedAmount: 0 }),
  // 4: cancelled visit
  fact(4, { temperature: "warm", appointment: appt("a4", "2026-09-20T10:00:00Z", "cancelled") }),
  // 5: upcoming visit (after NOW)
  fact(5, { temperature: "cold", appointment: appt("a5", "2026-10-10T10:00:00Z") }),
  // 6: visit date passed, nobody marked it — occurred, unmarked
  fact(6, { temperature: "hot", appointment: appt("a6", "2026-09-25T10:00:00Z"), quote: { id: "q6", sentAt: d("2026-09-26T10:00:00Z"), status: "sent", amount: 7000 } }),
  // 7–10: leads that went nowhere (one warm)
  fact(7, { temperature: "warm", firstContactAt: d("2026-09-02T10:00:00Z"), firstResponseAt: d("2026-09-02T11:00:00Z") }),
  fact(8, { channel: "google_ads" }),
  fact(9, { channel: "website" }),
  fact(10, { channel: "organic" }),
];
const aug = [
  fact(101, { createdAt: d("2026-08-10T10:00:00Z"), temperature: "hot", appointment: appt("a101", "2026-08-12T10:00:00Z", "completed"), quote: { id: "q101", sentAt: d("2026-08-13T10:00:00Z"), status: "accepted", amount: 4000 }, won: true, wonAt: d("2026-08-20T10:00:00Z"), wonAmount: 4000, collectedAmount: 4000 }),
  fact(102, { createdAt: d("2026-08-11T10:00:00Z") }),
  fact(103, { createdAt: d("2026-08-12T10:00:00Z") }),
  fact(104, { createdAt: d("2026-08-13T10:00:00Z") }),
  fact(105, { createdAt: d("2026-08-14T10:00:00Z"), temperature: "warm" }),
];
const cur = computeMetrics({ facts: sept, spend: { amount: 1000, connected: true }, adMessages: { threads: 40, realConversations: 25 }, now: NOW });
const prv = computeMetrics({ facts: aug, spend: { amount: 500, connected: true }, adMessages: { threads: 20, realConversations: 10 }, now: NOW });
const v = cur.values;
ok("ad spend", v.adSpend === 1000);
ok("leads = 10, cold ones included", v.leads === 10);
ok("cost per lead = 1000 / 10", v.costPerLead === 100, v.costPerLead);
ok("qualified = warm/hot plus the cold lead that booked (monotonic)", v.qualifiedLeads === 7, v.qualifiedLeads);
ok("appointments = 5 (cancelled one booked too)", v.appointments === 5, v.appointments);
ok("appointment set rate = 5 / 10", v.appointmentSetRate === 0.5, v.appointmentSetRate);
ok("cost per appointment = 1000 / 5", v.costPerAppointment === 200, v.costPerAppointment);
ok("quotes sent = 4", v.quotesSent === 4, v.quotesSent);
ok("closes = 3, the visit-less one included", v.closes === 3, v.closes);
ok("closes without a visit = 1, reported apart", v.closesWithoutVisit === 1);
ok("close rate = closes after a visit (2) / appointments (5)", v.closeRate === 0.4, v.closeRate);
ok("cost per close = 1000 / 3", v.costPerClose === 333.33, v.costPerClose);
ok("revenue = 5000 + 3000 + 2000", v.revenue === 10000, v.revenue);
ok("collected shown apart = 6000", v.collected === 6000, v.collected);
ok("ROAS = 10000 / 1000", v.roas === 10, v.roas);
ok("average job size = 10000 / 3", v.averageJobSize === 3333.33, v.averageJobSize);
ok("upcoming appointments = 1", v.upcomingAppointments === 1);
ok("adjusted close rate = 2 / (5 − 1 upcoming − 1 cancelled) = 2/3", near(v.adjustedCloseRate, 0.6667), v.adjustedCloseRate);
ok("messages from ads come from the Meta funnel", v.messagesFromAds === 40 && v.realConversations === 25);
ok("ad leads = Meta + Google leads (5 + 2)", v.adLeads === 7, v.adLeads);
ok("message → lead rate = Meta leads (5) / ad conversations (40)", v.messageToLeadRate === 0.125, v.messageToLeadRate);
ok("speed to lead = median of 4, 20, 60 minutes", v.speedToLeadMinutes === 20, v.speedToLeadMinutes);
// lead→appointment for the non-cancelled visits: 4, 8, 38(upcoming, 10 Oct), 23 days
ok("median days lead → appointment", v.medianDaysLeadToAppointment === median([4, 8, 38, 23]), v.medianDaysLeadToAppointment);
// appointment → quote (non-cancelled, quote sent): 2, 1, 1
ok("median days appointment → quote", v.medianDaysAppointmentToQuote === 1, v.medianDaysAppointmentToQuote);
// quote → close: 4, 4, 2
ok("median days quote → close", v.medianDaysQuoteToClose === 4, v.medianDaysQuoteToClose);
// lead → close: 10, 13, 4
ok("median days lead → close", v.medianDaysLeadToClose === 10, v.medianDaysLeadToClose);

const cmp = compareMetrics(cur, prv);
ok("previous CPL = 500 / 5", cmp.costPerLead.previous === 100);
ok("CPL flat against August", cmp.costPerLead.change?.direction === "flat");
ok("leads up 100% on the previous period", cmp.leads.change?.direction === "up" && near(cmp.leads.change.deltaPct, 1));
ok("ROAS 10 against 8", cmp.roas.previous === 8 && cmp.roas.change.direction === "up");
ok("every figure has a definition", METRIC_KEYS.every((k) => cmp[k].definition && cmp[k].definitionKey && DEFINITIONS[k].en));
ok("every definition key is translatable (app.agencyMetrics.def.*)", METRIC_KEYS.every((k) => DEFINITIONS[k].key === `app.agencyMetrics.def.${k}`));

// Nulls, never 0 and never Infinity.
const noSpend = computeMetrics({ facts: sept, spend: { amount: null, connected: false }, now: NOW });
ok("spend not connected → spend null, said so", noSpend.values.adSpend === null && noSpend.reasons.adSpend === "spend_not_connected");
ok("… and every cost and ROAS null", ["costPerLead", "costPerAppointment", "costPerClose", "roas"].every((k) => noSpend.values[k] === null));
ok("… while the counts stand", noSpend.values.leads === 10 && noSpend.values.closes === 3);
const empty = computeMetrics({ facts: [], spend: { amount: 300, connected: true }, now: NOW });
ok("no leads → CPL null, not Infinity", empty.values.costPerLead === null);
ok("no leads → close rate null", empty.values.closeRate === null && empty.values.adjustedCloseRate === null);
ok("no closes → revenue a real 0", empty.values.revenue === 0);
const hidden = computeMetrics({ facts: sept, spend: { amount: 1000, connected: true }, includeMoney: false, now: NOW });
ok("job values not shared → revenue, ROAS, average job null with the reason", ["revenue", "collected", "roas", "averageJobSize"].every((k) => hidden.values[k] === null && hidden.reasons[k] === "money_not_shared"));
ok("… but cost per lead (spend) still shown", hidden.values.costPerLead === 100);

// The definition the API returns and the tooltip the page shows are one
// sentence: the English catalogue entry IS DEFINITIONS[k].en, and every
// label and definition exists in all nine languages.
{
  const { APP_MESSAGES } = await import("../app/i18n/appMessages.js");
  ok("the English tooltip is the API's definition, word for word", METRIC_KEYS.every((k) => APP_MESSAGES.en[DEFINITIONS[k].key] === DEFINITIONS[k].en), METRIC_KEYS.filter((k) => APP_MESSAGES.en[DEFINITIONS[k].key] !== DEFINITIONS[k].en));
  const langs = Object.keys(APP_MESSAGES);
  // Derived, not typed: this read "ten" while the catalogue grew to eleven,
  // so a language missing from APP_MESSAGES would have passed as a count.
  ok(`all ${LANGUAGE_CODES.length} app languages`, langs.length === LANGUAGE_CODES.length, langs);
  const missing = [];
  for (const l of langs) for (const k of METRIC_KEYS) for (const key of [DEFINITIONS[k].key, `app.agencyMetrics.label.${k}`]) if (!APP_MESSAGES[l][key]) missing.push(`${l}:${key}`);
  ok("every label and definition in every language", missing.length === 0, missing.slice(0, 5));
}

// ── 2b. No-shows (2026-10-05) ──────────────────────────────────────────────
// The calendar now records what happened at a past visit: held (completed),
// no-show, rescheduled or cancelled (lib/appointments/outcome.js). A no-show
// and a reschedule did not happen, so neither divides the adjusted close
// rate; the no-show rate divides only by visits someone marked.
if (!MUTANT) console.log("\nNo-shows and the adjusted close rate");
{
  const outcomes = [
    fact(201, { appointment: appt("b1", "2026-09-06T10:00:00Z", "completed"), quote: { id: "qb1", sentAt: d("2026-09-07T10:00:00Z"), status: "accepted", amount: 1000 }, won: true, wonAt: d("2026-09-09T10:00:00Z"), wonAmount: 1000 }),
    fact(202, { appointment: appt("b2", "2026-09-07T10:00:00Z", "completed") }),
    fact(203, { appointment: appt("b3", "2026-09-08T10:00:00Z", "no_show") }),
    fact(204, { appointment: appt("b4", "2026-09-09T10:00:00Z", "rescheduled") }),
    fact(205, { appointment: appt("b5", "2026-09-10T10:00:00Z") }),
    fact(206, { appointment: appt("b6", "2026-10-12T10:00:00Z") }),
    fact(207, { appointment: appt("b7", "2026-09-11T10:00:00Z", "cancelled") }),
  ];
  const r = computeMetrics({ facts: outcomes, spend: { amount: null, connected: false }, now: NOW });
  ok("no-shows = the one marked no-show", r.values.noShows === 1, r.values.noShows);
  ok("no-show rate = no-shows (1) ÷ marked held or no-show (2 + 1) — the unmarked visit is not counted either way", near(r.values.noShowRate, 0.3333), r.values.noShowRate);
  ok("adjusted close rate = closes after a visit (1) ÷ happened (2 held + 1 unmarked) — no-show, rescheduled, upcoming and cancelled left out", near(r.values.adjustedCloseRate, 0.3333), r.values.adjustedCloseRate);
  ok("the counts say which is which", r.counts.heldAppointments === 2 && r.counts.noShowAppointments === 1 && r.counts.rescheduledAppointments === 1 && r.counts.unmarkedAppointments === 1 && r.counts.occurredAppointments === 3 && r.counts.cancelledAppointments === 1, r.counts);
  ok("appointments booked still counts all seven (each was booked)", r.values.appointments === 7);
  const none = computeMetrics({ facts: [fact(208, { appointment: appt("b8", "2026-09-10T10:00:00Z") })], spend: null, now: NOW });
  ok("nothing marked → no-show rate null (nothing to divide), never 0%", none.values.noShowRate === null && none.reasons.noShowRate === "nothing_to_divide" && none.values.noShows === 0);
  ok("the Marketing results page shows the no-shows beside the adjusted close rate", /const STRIP = \[[^\]]*"adjustedCloseRate", "noShows", "noShowRate"/.test(readFileSync(join(ROOT, "app/app/marketing/results/page.js"), "utf8")));
}

// ── 3. The funnel is monotonic ─────────────────────────────────────────────
if (!MUTANT) console.log("\nThe funnel");
const funnel = buildFunnel({ facts: sept, adMessages: { threads: 40, realConversations: 25 } });
const counts = funnel.stages.map((s) => s.count);
ok("stages: messages → real conversations → leads → qualified → appointments → quotes → closes", funnel.stages.map((s) => s.key).join(",") === "messagesFromAds,realConversations,leads,qualifiedLeads,appointments,quotesSent,closes");
ok("every stage from leads down is ≤ the one above", counts.slice(2).every((c, i, a) => i === 0 || c <= a[i - 1]), counts);
ok("closes without a visit beside the funnel", funnel.closesWithoutVisit === 1);
ok("funnel closes + closes without a visit = the metrics' closes", counts[6] + funnel.closesWithoutVisit === v.closes, [counts[6], funnel.closesWithoutVisit, v.closes]);
ok("quotes sent without a visit beside it too", funnel.quotesSentWithoutVisit === 1);
ok("by channel covers every channel, zeros included", splitByChannel(sept).length === 8 && splitByChannel(sept).find((r) => r.channel === "agency_funnel").leads === 0);

// ── 4. The same, through the real loader ───────────────────────────────────
if (!MUTANT) console.log("\nThe loader: which appointment is the lead's");
const db = fakeDb();
const CO = "co_A";
await db.company.create({ data: { id: CO, name: "Acme Painting", currency: "CAD", country: "CA", agencyShareContacts: false, agencyShareMoney: true } });
await db.company.create({ data: { id: "co_B", name: "Other Co", currency: "CAD", country: "CA" } });
const client = await db.client.create({ data: { companyId: CO, name: "Ana Lopez", email: "ana@example.com", phone: "+16135550142", postalCode: "K1A 0B1", createdAt: d("2026-08-01T00:00:00Z") } });
const lead = await db.leadRequest.create({ data: { companyId: CO, name: "Ana Lopez", email: "ana@example.com", phone: "613-555-0142", source: "meta_lead_form", metaLeadId: "ml1", temperature: "cold", createdAt: d("2026-09-02T10:00:00Z"), updatedAt: d("2026-09-02T10:00:00Z") } });
// A visit booked BEFORE the lead (an older relationship): not this lead's.
await db.appointment.create({ data: { companyId: CO, clientId: client.id, scheduledAt: d("2026-08-05T10:00:00Z"), status: "completed", createdAt: d("2026-08-01T10:00:00Z") } });
// A video call after the lead: not in person.
const video = await db.appointment.create({ data: { companyId: CO, clientId: client.id, scheduledAt: d("2026-09-03T10:00:00Z"), status: "scheduled", createdAt: d("2026-09-02T12:00:00Z") } });
await db.booking.create({ data: { appointmentId: video.id, mode: "video", clientName: "Ana", clientEmail: "ana@example.com" } });
// The real sales visit, and a second visit for the same client: counted once.
await db.appointment.create({ data: { companyId: CO, clientId: client.id, scheduledAt: d("2026-09-06T10:00:00Z"), status: "completed", createdAt: d("2026-09-03T10:00:00Z") } });
await db.appointment.create({ data: { companyId: CO, clientId: client.id, scheduledAt: d("2026-09-07T10:00:00Z"), status: "scheduled", createdAt: d("2026-09-04T10:00:00Z") } });
const q = await db.quote.create({ data: { companyId: CO, clientId: client.id, quoteNumber: "Q-1", status: "accepted", total: 4200, acceptedTotal: 4000, sentAt: d("2026-09-08T10:00:00Z"), acceptedAt: d("2026-09-10T10:00:00Z"), createdAt: d("2026-09-07T10:00:00Z") } });
await db.leadRequest.update({ where: { id: lead.id }, data: { quoteId: q.id, status: "converted" } });
// The job's own visit, after the win: the work, not the sales appointment.
await db.appointment.create({ data: { companyId: CO, clientId: client.id, scheduledAt: d("2026-09-20T10:00:00Z"), status: "scheduled", createdAt: d("2026-09-11T10:00:00Z") } });
// A second lead, won with no visit at all.
const c2 = await db.client.create({ data: { companyId: CO, name: "Bo Chen", email: "bo@example.com", createdAt: d("2026-09-01T00:00:00Z") } });
const q2 = await db.quote.create({ data: { companyId: CO, clientId: c2.id, quoteNumber: "Q-2", status: "accepted", total: 1500, sentAt: d("2026-09-05T10:00:00Z"), acceptedAt: d("2026-09-06T10:00:00Z"), createdAt: d("2026-09-05T09:00:00Z") } });
await db.leadRequest.create({ data: { companyId: CO, name: "Bo Chen", email: "bo@example.com", source: "self_quote", temperature: "warm", quoteId: q2.id, status: "converted", createdAt: d("2026-09-04T10:00:00Z"), updatedAt: d("2026-09-04T10:00:00Z") } });
// Another company's lead and spend: never counted here.
await db.leadRequest.create({ data: { companyId: "co_B", name: "Zed", email: "zed@example.com", source: "meta_lead_form", temperature: "hot", createdAt: d("2026-09-05T10:00:00Z") } });
await db.marketingSpend.create({ data: { companyId: CO, platform: "facebook", amount: 600, date: d("2026-09-10T00:00:00Z"), source: "meta_api", campaignId: "120200000000000001", campaignName: "Fall kitchens" } });
await db.marketingSpend.create({ data: { companyId: "co_B", platform: "facebook", amount: 9999, date: d("2026-09-10T00:00:00Z"), source: "meta_api" } });

const range = resolvePeriod({ period: "custom", from: "2026-09-01", to: "2026-09-30", now: NOW });
const deps = { rates: [], loadAdFunnel: async () => ({ sources: [{ source: "facebook_ads", threads: 9, realConversations: 6 }], allAds: { threads: 9, realConversations: 6 } }) };
const res = await loadMarketingResults({ db, companyId: CO, range, filters: parseFilters({}), now: NOW, deps });
const m = res.metrics;
ok("two leads in September, the other company's excluded", m.leads.value === 2, m.leads.value);
ok("spend is this company's 600 only", m.adSpend.value === 600, m.adSpend.value);
ok("one appointment — counted once, before-the-lead, video and post-win visits excluded", m.appointments.value === 1, m.appointments.value);
ok("two closes, one without a visit", m.closes.value === 2 && m.closesWithoutVisit.value === 1, [m.closes.value, m.closesWithoutVisit.value]);
ok("close rate = 1 / 1", m.closeRate.value === 1);
ok("revenue is the accepted value (4000), not the quote total (4200), plus 1500", m.revenue.value === 5500, m.revenue.value);
ok("the cold lead that booked counts as qualified", m.qualifiedLeads.value === 2);
const st = res.funnel.stages.filter((s) => s.count !== null).map((s) => s.count);
ok("loader funnel is monotonic from leads down", st.slice(2).every((c, i, a) => i === 0 || c <= a[i - 1]), st);
ok("previous period carried (no leads → 0)", m.leads.previous === 0);
ok("by campaign: the spend's campaign appears with its spend", res.byCampaign.some((c) => c.campaignId === "120200000000000001" && c.spend === 600));
const metaOnly = await loadMarketingResults({ db, companyId: CO, range, filters: parseFilters({ source: "meta" }), now: NOW, deps });
ok("source=meta: only the Meta lead", metaOnly.metrics.leads.value === 1);
const organic = await loadMarketingResults({ db, companyId: CO, range, filters: parseFilters({ source: "website" }), now: NOW, deps });
ok("source=website: no paid channel, so no spend to divide", organic.metrics.adSpend.value === null && organic.metrics.costPerLead.value === null);
ok("an unknown source is refused", !parseFilters({ source: "tv" }).ok);

// A rescheduled visit is replaced by its new time; a booking that names its
// lead (Booking.leadRequestId, lib/booking/bookingLead.js) is that lead's
// appointment even when the contact details would not match a client.
{
  const c3 = await db.client.create({ data: { companyId: CO, name: "Cy Dube", email: "cy@example.com", createdAt: d("2026-09-01T00:00:00Z") } });
  const l3 = await db.leadRequest.create({ data: { companyId: CO, name: "Cy Dube", email: "cy@example.com", source: "self_quote", temperature: "warm", createdAt: d("2026-09-12T10:00:00Z"), updatedAt: d("2026-09-12T10:00:00Z") } });
  await db.appointment.create({ data: { companyId: CO, clientId: c3.id, scheduledAt: d("2026-09-14T10:00:00Z"), status: "rescheduled", createdAt: d("2026-09-12T11:00:00Z") } });
  await db.appointment.create({ data: { companyId: CO, clientId: c3.id, scheduledAt: d("2026-09-16T10:00:00Z"), status: "no_show", createdAt: d("2026-09-14T11:00:00Z") } });
  // Booked on the page under a different email than the client record holds:
  // only the booking's own link says whose it is.
  const c4 = await db.client.create({ data: { companyId: CO, name: "Di Roy", email: "di.work@example.com", createdAt: d("2026-09-01T00:00:00Z") } });
  const l4 = await db.leadRequest.create({ data: { companyId: CO, name: "Di Roy", email: "di@example.com", source: "booking_page", temperature: "cold", createdAt: d("2026-09-15T10:00:01Z"), updatedAt: d("2026-09-15T10:00:01Z") } });
  const a4 = await db.appointment.create({ data: { companyId: CO, clientId: c4.id, scheduledAt: d("2026-09-18T10:00:00Z"), status: "completed", createdAt: d("2026-09-15T10:00:00Z") } });
  await db.booking.create({ data: { appointmentId: a4.id, mode: "visit", clientName: "Di Roy", clientEmail: "di@example.com", leadRequestId: l4.id } });
  const res2 = await loadMarketingResults({ db, companyId: CO, range, filters: parseFilters({}), now: NOW, deps });
  const { loadLeadFacts } = await import("@/lib/agency/leadFacts");
  const { facts } = await loadLeadFacts({ db, companyId: CO, where: { id: { in: [l3.id, l4.id] } }, now: NOW, assignRefs: false });
  const f3 = facts.find((f) => f.id === l3.id);
  const f4 = facts.find((f) => f.id === l4.id);
  ok("a rescheduled visit gives way to its new time (here a no-show)", f3?.appointment?.status === "no_show", f3?.appointment);
  ok("a booking's own lead link makes its appointment the lead's, though the client's email differs", f4?.appointment?.id === a4.id && f4?.appointment?.status === "completed", f4?.appointment);
  ok("…so the loader counts both new visits beside the first lead's, and the no-show", res2.metrics.appointments.value === 3 && res2.metrics.noShows.value === 1 && near(res2.metrics.noShowRate.value, 0.3333), [res2.metrics.appointments.value, res2.metrics.noShows.value, res2.metrics.noShowRate.value]);
}

// ── 4b. The agency's own funnel: a campaign NAME and no campaign id ────────
//
// TrueFinish's ads run through Forward Media, whose ad drives to the AGENCY's
// landing page; the agency then POSTs the lead to /api/v1/marketing/leads with
// the campaign name it typed into Ads Manager and no id. campaignKeyOf keyed
// the spend row "id:120…" and the lead "name:tfc / fmm / …", so the same
// campaign sat in the per-campaign split twice: one row with all the money and
// no leads, one with all the leads and no money. Resolved through the ONE
// shared resolver (lib/analytics/campaignAliases.js), executed here all the
// way through the real loader.
if (!MUTANT) console.log("\nThe agency's funnel: a campaign name resolved onto its id");
{
  const AGENCY_ID = "120249142978690135";
  const AGENCY_NAME = "TFC / FMM / DA / PKG 1 / LEADS / 20.10.2026";
  const spend = (campaignId, campaignName, amount, currency = null) =>
    db.marketingSpend.create({ data: { companyId: CO, platform: "facebook", amount, currency, date: d("2026-09-12T00:00:00Z"), source: "meta_api", campaignId, campaignName } });
  await spend(AGENCY_ID, AGENCY_NAME, 2248.36);
  // One name, two ids in the same period: ambiguous, so it must resolve to
  // nothing rather than to whichever row came first.
  await spend("120200000000000011", "Spring promo", 10);
  await spend("120200000000000012", "spring promo", 11);
  // A campaign billed in a currency nothing can price (there is no GBP→CAD
  // rate, so spendCurrency.js refuses the row with reasonCode "no_rate"): its
  // money cannot be shown, but the pairing its row proves still stands —
  // losing the money must not also lose the campaign's identity.
  await spend("120200000000000013", "Winter cabinets", 500, "GBP");
  const agencyLead = (i, name, over = {}) =>
    db.leadRequest.create({
      data: {
        companyId: CO,
        name,
        email: `agency${i}@example.com`,
        source: "agency_funnel",
        temperature: "warm",
        createdAt: d(`2026-09-${String(20 + i).padStart(2, "0")}T10:00:00Z`),
        updatedAt: d(`2026-09-${String(20 + i).padStart(2, "0")}T10:00:00Z`),
        ...over,
      },
    });
  const ad = (cn) => ({ ad: { cn, us: "FMM" }, source: "agency_funnel", landedAt: "2026-09-20T10:00:00.000Z", utmSource: "FMM" });
  await agencyLead(1, "Pat Agency", { attribution: ad(AGENCY_NAME) });
  // Re-cased and padded: the fold is trim + lower-case, so this is the same
  // campaign — the owner's agency does not retype the name identically.
  await agencyLead(2, "Rae Agency", { attribution: ad(`  ${AGENCY_NAME.toUpperCase()}  `) });
  await agencyLead(3, "Sam Ambiguous", { attribution: ad("Spring promo") });
  await agencyLead(4, "Tam Unknown", { attribution: ad("A campaign nobody bought") });
  await agencyLead(6, "Vic Winter", { attribution: ad("winter cabinets") });
  // A lead-form lead with Meta's own campaign id: the strong evidence, and the
  // control for "every campaign that counted right before still does".
  await agencyLead(5, "Uma Metaform", { source: "meta_lead_form", metaLeadId: "ml-u", metaCampaignId: "120200000000000001", metaCampaignName: "Fall kitchens", attribution: null });

  const res3 = await loadMarketingResults({ db, companyId: CO, range, filters: parseFilters({}), now: NOW, deps });
  const row = (id) => res3.byCampaign.find((c) => c.campaignId === id);
  const agency = row(AGENCY_ID);
  // If this fails, the agency's campaign is two rows again — money on one,
  // leads on the other — and its cost per lead is blank beside real spend.
  ok("the agency's spend and its name-posted leads are ONE row", Boolean(agency) && agency.leads === 2 && agency.spend === 2248.36, agency);
  // If this fails, a reader cannot tell a lead the agency merely named from
  // one Meta resolved itself.
  ok("…and the row says both of them got there by campaign name", agency.nameMatchedLeads === 2, agency.nameMatchedLeads);
  ok("…so cost per lead is spend ÷ those leads, not blank", agency.costPerLead === 1124.18, agency.costPerLead);
  // If this fails the split still carries a second, money-less row for the
  // same campaign and the table double-counts the campaign.
  ok("no name-keyed row survives for a name that resolved to an id", !res3.byCampaign.some((c) => c.campaignKey === `name:${AGENCY_NAME.toLowerCase()}`), res3.byCampaign.map((c) => c.campaignKey));
  // If this fails a name two campaigns share is credited to one of them.
  ok("an ambiguous name resolves to nothing: both Spring promo campaigns stay at 0 leads", row("120200000000000011").leads === 0 && row("120200000000000012").leads === 0, [row("120200000000000011"), row("120200000000000012")]);
  ok("…and the ambiguous lead keeps its own name-keyed row, with no spend", (() => {
    const r = res3.byCampaign.find((c) => c.campaignKey === "name:spring promo");
    return Boolean(r) && r.leads === 1 && r.spend === null && r.nameMatchedLeads === 0;
  })(), res3.byCampaign.find((c) => c.campaignKey === "name:spring promo"));
  // If this fails the split invents a campaign from a lead's own words —
  // AGENTS.md failure class 5.
  ok("a name no spend row claims gets no campaign id and no money", (() => {
    const r = res3.byCampaign.find((c) => c.campaignKey === "name:a campaign nobody bought");
    return Boolean(r) && r.campaignId === null && r.spend === null && r.nameMatchedLeads === 0;
  })(), res3.byCampaign.map((c) => [c.campaignKey, c.campaignId]));
  // If this fails, landing the name match moved a number on a campaign that
  // was already counting correctly.
  ok("the id-matched campaign counts exactly its one id-matched lead, none by name", row("120200000000000001").leads === 1 && row("120200000000000001").nameMatchedLeads === 0 && row("120200000000000001").spend === 600, row("120200000000000001"));
  // If this fails, a row keyed "id:120…" claims it has no campaign id, because
  // it was seeded from the lead's own (absent) id instead of the resolved one.
  ok("a campaign whose currency has no rate still claims its name-matched lead, with null money and its real id", (() => {
    const r = res3.byCampaign.find((c) => c.campaignKey === "id:120200000000000013");
    return Boolean(r) && r.campaignId === "120200000000000013" && r.leads === 1 && r.nameMatchedLeads === 1 && r.spend === null && r.costPerLead === null;
  })(), res3.byCampaign.find((c) => c.campaignKey === "id:120200000000000013"));
  ok("every row carries a nameMatchedLeads count, never undefined", res3.byCampaign.every((c) => Number.isInteger(c.nameMatchedLeads)), res3.byCampaign.map((c) => c.nameMatchedLeads));
  ok("the Marketing results page renders it", /c\.nameMatchedLeads > 0/.test(readFileSync(join(ROOT, "app/app/marketing/results/page.js"), "utf8")));
}

// ── 4c. DOWNSTREAM referred work: reported on the campaign, never divided ──
//
// The owner's rule (2026-12-06): a word-of-mouth referral does NOT inherit the
// referrer's campaign. It is counted as a referral in its own right, and it
// appears on the campaign's line as DOWNSTREAM work — "revenue this campaign
// led to without another click" — reported separately and never folded into
// cost per lead, cost per booking or ROAS, because folding it in would flatter
// the ads.
//
// Executed through the real loader, so the chain lead → quote → client →
// referred client → that client's money is joined, not assumed.
if (!MUTANT) console.log("\nDownstream referred work on the campaign line");
{
  const CAMPAIGN = "120200000000000021";
  await db.marketingSpend.create({ data: { companyId: CO, platform: "facebook", amount: 300, date: d("2026-09-14T00:00:00Z"), source: "meta_api", campaignId: CAMPAIGN, campaignName: "Referral test" } });
  // The campaign's own client, their quote, and the lead that names both.
  const refr = await db.client.create({ data: { companyId: CO, name: "Rita Referrer", email: "rita@example.com", createdAt: d("2026-09-01T00:00:00Z") } });
  const qRefr = await db.quote.create({ data: { companyId: CO, clientId: refr.id, status: "accepted", total: 1000, acceptedTotal: 1000, createdAt: d("2026-09-16T10:00:00Z"), sentAt: d("2026-09-16T11:00:00Z"), acceptedAt: d("2026-09-17T10:00:00Z"), updatedAt: d("2026-09-17T10:00:00Z") } });
  await db.leadRequest.create({ data: { companyId: CO, name: "Rita Referrer", email: "rita@example.com", source: "meta_lead_form", metaLeadId: "ml-rita", metaCampaignId: CAMPAIGN, metaCampaignName: "Referral test", temperature: "hot", quoteId: qRefr.id, createdAt: d("2026-09-16T09:00:00Z"), updatedAt: d("2026-09-17T10:00:00Z") } });
  // A SECOND lead for the same household in the same campaign — the shape
  // that double-counts if downstream is summed per lead instead of unioned.
  // Its own quote (LeadRequest.quoteId is unique: one lead, at most one
  // quote), unaccepted, so the campaign's direct closes stay at one.
  const qRefr2 = await db.quote.create({ data: { companyId: CO, clientId: refr.id, status: "sent", total: 500, createdAt: d("2026-09-18T10:00:00Z"), sentAt: d("2026-09-18T11:00:00Z"), updatedAt: d("2026-09-18T11:00:00Z") } });
  await db.leadRequest.create({ data: { companyId: CO, name: "Rita Referrer", email: "rita@example.com", source: "meta_lead_form", metaLeadId: "ml-rita-2", metaCampaignId: CAMPAIGN, metaCampaignName: "Referral test", temperature: "warm", quoteId: qRefr2.id, createdAt: d("2026-09-18T09:00:00Z"), updatedAt: d("2026-09-18T11:00:00Z") } });
  // Rita's neighbour, whom she sent. No lead, no click, no campaign of their
  // own — which is exactly the work nothing could see before.
  const nbr = await db.client.create({ data: { companyId: CO, name: "Neil Neighbour", email: "neil@example.com", referredByClientId: refr.id, createdAt: d("2026-09-20T00:00:00Z") } });
  await db.quote.create({ data: { companyId: CO, clientId: nbr.id, status: "accepted", total: 2600, acceptedTotal: 2500, createdAt: d("2026-09-21T10:00:00Z"), acceptedAt: d("2026-09-22T10:00:00Z"), updatedAt: d("2026-09-22T10:00:00Z") } });
  // Two versions of one invoice family: the latest is the invoice, never the
  // sum of its versions (lib/export/accountingExport.js invoiceFamilies).
  const inv1 = await db.invoice.create({ data: { companyId: CO, clientId: nbr.id, status: "sent", version: 1, total: 2000, amountPaid: 0, createdAt: d("2026-09-23T10:00:00Z") } });
  await db.invoice.create({ data: { companyId: CO, clientId: nbr.id, status: "paid", parentInvoiceId: inv1.id, version: 2, total: 2500, amountPaid: 900, createdAt: d("2026-09-24T10:00:00Z") } });
  // A draft invoice is not billed work.
  await db.invoice.create({ data: { companyId: CO, clientId: nbr.id, status: "draft", version: 1, total: 777, amountPaid: 0, createdAt: d("2026-09-25T10:00:00Z") } });

  const res4 = await loadMarketingResults({ db, companyId: CO, range, filters: parseFilters({}), now: NOW, deps });
  const r = res4.byCampaign.find((c) => c.campaignId === CAMPAIGN);
  ok("the campaign's own direct numbers: 2 leads, 1 close, $1,000", Boolean(r) && r.leads === 2 && r.closes === 1 && r.revenue === 1000, r);
  // If this fails, the referral is invisible again — the thing the owner asked
  // for, which no column recorded before 2026-12-06.
  ok("…and the referred household shows as downstream: 1 client, $2,500 sold", r.downstream.referrals.clients === 1 && r.downstream.referrals.wonAmount === 2500, r.downstream);
  ok("…invoiced is the LATEST version of the family (2500), not 2000 + 2500, and the draft is out", r.downstream.referrals.invoicedAmount === 2500, r.downstream.referrals);
  ok("…collected is what was paid on it", r.downstream.referrals.collectedAmount === 900, r.downstream.referrals);
  // If either of these fails, downstream work has been folded into a direct
  // ratio and the ads look cheaper than they are.
  ok("cost per lead is spend ÷ the campaign's OWN leads (300 / 2)", r.costPerLead === 150, r.costPerLead);
  ok("cost per close is spend ÷ the campaign's OWN closes (300 / 1)", r.costPerClose === 300, r.costPerClose);
  ok("ROAS is the campaign's own revenue ÷ spend, downstream excluded", near(r.roas, 3.33, 0.01), r.roas);
  // The shape is the same on every row, present and empty rather than absent,
  // so a reader mapped against it does not break on a campaign with none.
  ok("every campaign row carries a downstream.referrals block with every key", res4.byCampaign.every((c) => c.downstream && c.downstream.referrals && ["clients", "closedClients", "wonAmount", "invoicedAmount", "collectedAmount"].every((k) => k in c.downstream.referrals)), res4.byCampaign.map((c) => c.downstream));
  ok("a campaign with no referred work reports 0 clients and null money, never 0 money", (() => {
    const other = res4.byCampaign.find((c) => c.campaignId === "120200000000000001");
    return other.downstream.referrals.clients === 0 && other.downstream.referrals.wonAmount === null;
  })(), res4.byCampaign.find((c) => c.campaignId === "120200000000000001")?.downstream);
  ok("the period total is there too, unioned across every lead", res4.downstream.referrals.clients === 1 && res4.downstream.referrals.wonAmount === 2500, res4.downstream);

  // Money not shared with the agency: counts stand, every amount is null.
  const noMoney = await loadMarketingResults({ db, companyId: CO, range, filters: parseFilters({}), includeMoney: false, now: NOW, deps });
  const rNo = noMoney.byCampaign.find((c) => c.campaignId === CAMPAIGN);
  ok("job values not shared: downstream counts stay, downstream money is null", rNo.downstream.referrals.clients === 1 && rNo.downstream.referrals.wonAmount === null && rNo.downstream.referrals.collectedAmount === null, rNo.downstream);

  // And the screen draws it, apart from the direct figures, with the reason.
  const page = readFileSync(join(ROOT, "app/app/marketing/results/page.js"), "utf8");
  ok("the Marketing results page renders the downstream column", page.includes("downstream?.referrals?.wonAmount"));
  ok("…and says it is not part of cost per lead", page.includes("app.agencyMetrics.downstreamNote"));
}

// ── 5. Mutations (cp backups only — never git checkout) ────────────────────
// A mutation pass over a check that already fails proves nothing — every
// mutant would "fail" for the baseline's reason.
if (!MUTANT && fails.length) console.log("\nMutation pass skipped: the baseline fails.");
if (!MUTANT && !fails.length) {
  console.log("\nMutation pass — each change to lib/agency/metrics.js (or the loader that wires the campaign aliases) must fail this check");
  const LIB = join(ROOT, "lib/agency/metrics.js");
  // The loader is the second target: it is where the alias map is BUILT, and a
  // resolver nobody hands the map to is the dead wiring AGENTS.md warns about.
  const DATA = join(ROOT, "lib/agency/metricsData.js");
  const backupDir = join(ROOT, ".mutation-backup-marketing-metrics");
  mkdirSync(backupDir, { recursive: true });
  copyFileSync(LIB, join(backupDir, "metrics.js"));
  copyFileSync(DATA, join(backupDir, "metricsData.js"));
  const ORIGINAL = readFileSync(LIB, "utf8");
  const SOURCES = new Map([
    [LIB, ORIGINAL],
    [DATA, readFileSync(DATA, "utf8")],
  ]);
  // [label, from, to, file] — `file` defaults to lib/agency/metrics.js.
  const MUTATIONS = [
    ["close rate over all closes", "closeRate: ratio(closesWithVisit, appointments, round4)", "closeRate: ratio(closes, appointments, round4)"],
    ["adjusted close rate keeps upcoming", "adjustedCloseRate: ratio(closesWithVisit, occurred, round4)", "adjustedCloseRate: ratio(closesWithVisit, appointments, round4)"],
    ["cancelled counted as occurred", 'else if (outcome === "cancelled") cancelled++;', ""],
    ["ROAS inverted", "roas: spendKnown && revenue !== null ? ratio(revenue, spendAmount) : null", "roas: spendKnown && revenue !== null ? ratio(spendAmount, revenue) : null"],
    ["spend missing becomes 0", "const spendKnown = spendAmount !== null;", "const spendKnown = true;"],
    ["average job over leads", "averageJobSize: revenue !== null ? ratio(revenue, closes) : null", "averageJobSize: revenue !== null ? ratio(revenue, leads) : null"],
    ["money switch ignored", "  if (!includeMoney) {", "  if (false) {"],
    ["no-show counted as happened", 'else if (outcome === "no_show") noShows++;', ""],
    ["rescheduled counted as happened", 'else if (outcome === "rescheduled") rescheduled++;', ""],
    ["no-show rate over every appointment", "noShowRate: ratio(noShows, held + noShows, round4)", "noShowRate: ratio(noShows, appointments, round4)"],
    // ── The campaign name → id join ──────────────────────────────────────────
    ["the split ignores the alias map (the agency's campaign splits in two again)", "campaignGroupOf(f.attribution, aliases)", "campaignGroupOf(f.attribution)"],
    ["a name-matched lead is folded into `leads` with nothing saying so", 'if (matchedBy === "name") r.nameMatchedLeads++;', ""],
    ["a name-matched row is seeded with the lead's own (absent) campaign id", "const r = row(key, { campaignId: campaignId || null,", "const r = row(key, { campaignId: f.attribution.campaignId || null,"],
    ["the loader never builds the alias map", "const aliases = buildCampaignAliases(inRange);", "const aliases = null;", DATA],
    ["the loader builds the map but never hands it to the split", "splitByCampaign(curFacts, curSpend.byCampaign, { includeMoney, aliases: curSpend.aliases, downstream })", "splitByCampaign(curFacts, curSpend.byCampaign, { includeMoney, downstream })", DATA],
    // ── DOWNSTREAM: reported, never divided ────────────────────────────────
    ["downstream referred work is folded into the campaign's own revenue", "if (Number.isFinite(Number(f.wonAmount)) && f.wonAmount !== null) r.revenue = round2(r.revenue + Number(f.wonAmount));\n    }\n    for (const id of referredBy.get(f.id) || []) r.referredClientIds.add(id);", "if (Number.isFinite(Number(f.wonAmount)) && f.wonAmount !== null) r.revenue = round2(r.revenue + Number(f.wonAmount));\n    }\n    for (const id of referredBy.get(f.id) || []) { r.referredClientIds.add(id); r.revenue = round2(r.revenue + Number(valueByClientId.get(id)?.wonAmount || 0)); }"],
    ["downstream is keyed per lead, so one household counts twice", "for (const id of referredBy.get(f.id) || []) r.referredClientIds.add(id);", 'for (const id of referredBy.get(f.id) || []) r.referredClientIds.add(`${id}:${f.id}`);'],
    ["the loader never loads the downstream work", "const downstreamReferredIds = [...new Set([...downstream.referredClientIdsByLeadId.values()].flat())];", "const downstreamReferredIds = []; downstream.referredClientIdsByLeadId = new Map();", DATA],
    ["the alias map is built from the priced rows, losing a refused currency's campaign", "const aliases = buildCampaignAliases(inRange);", "const aliases = buildCampaignAliases(inRange.filter((r) => !r.currency || r.currency === companyCurrency));", DATA],
  ];
  const escaped = [];
  let caught = 0;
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
        execFileSync(process.execPath, ["--import", "./scripts/alias-loader.mjs", "--import", "./scripts/db-stub-loader.mjs", "scripts/check-marketing-metrics.mjs", "--mutant"], { cwd: ROOT, stdio: "pipe" });
        survived = true;
      } catch {
        survived = false;
      }
      writeFileSync(file, original);
      if (survived) escaped.push(`${label} — NOT caught`);
      else {
        caught++;
        console.log(`  ✓ caught: ${label}`);
      }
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
