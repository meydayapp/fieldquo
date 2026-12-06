// scripts/check-nav-audit.mjs
//
//   npm run check:nav-audit
//
// The regression guard for the nav-reorganisation audit (docs/NAV-AUDIT.md).
// check-sidebar.mjs already proves contrast, disclosure and translation
// coverage for the two /app sidebars. This file proves the five things THAT
// audit's brief asked for, none of which check-sidebar.mjs touches:
//
//   1. every nav href resolves to a page.js that actually exists on disk —
//      a renamed route with a stale nav row is a link to a 404.
//   2. every nav i18n key has BOTH an English and a French string — a key
//      that resolves in one and falls back to the key itself in the other
//      prints "app.nav.foo" on screen, which check-translations.mjs catches
//      globally but this pins down for nav specifically, per the brief.
//   3. the permission maps (NAV_REQUIREMENTS, SETTINGS_ROW_CAPABILITY) name
//      only keys that still exist in a sidebar. check-settings-access.mjs
//      already proves the forward direction (every visible row has a rule);
//      this is the reverse — a rule for a row that no longer exists is a gate
//      enforcing nothing, and nobody would notice because nothing renders it.
//   4. no declared group — in any of the three sidebars, PlatformSidebar
//      included — is empty. A header with nothing under it is the trace a
//      lost row leaves behind.
//   5. every page.js under app/app/ AND app/platform/ is reachable from a
//      sidebar row, or is named — WITH A REASON — in DRILL_INS or
//      EXCLUSIONS below. A page that stops being linked from anywhere and
//      isn't a declared exception fails the build instead of quietly
//      joining app/app/tasks's old company (see AGENTS.md: "reachable from
//      NOTHING" is a documented failure class here, not a hypothetical
//      one) — or /platform/voice-webhooks's old one: built, linked only
//      from a conditional alert banner on /platform's own dashboard, and
//      invisible the moment that alert wasn't firing. That is why platform
//      gets the same walk as app/app now, not a lighter one.
//
// Mutation-tested — see the session's final report for which break each
// assertion was confirmed to catch.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { APP_MESSAGES } from "../app/i18n/appMessages.js";
import { NAV_REQUIREMENTS } from "../lib/permissions/nav.js";
import { ME_TABS } from "../lib/me/tabs.js";
import {
  SETTINGS_ROW_CAPABILITY,
  SETTINGS_SIDEBAR_CHROME_KEYS,
} from "../lib/permissions/settingsAccess.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const exists = (p) => fs.existsSync(path.join(ROOT, p));

let failures = 0;
let checks = 0;
function ok(name, pass, detail = "") {
  checks++;
  if (!pass) failures++;
  console.log(`  ${pass ? "ok  " : "FAIL"} ${name}${detail ? `  ${detail}` : ""}`);
}

// ── Parsing helpers ──────────────────────────────────────────────────────
//
// Braces, not a JS parser: every item in all three sidebars is written as a
// single flat object literal with no nested braces (`{ key: "...", href:
// "...", icon: Foo }`), so a leaf-object regex finds exactly the items and
// never a group wrapper — a group's own object contains an `items: [ {...},
// {...} ]` array, which has braces inside it, so `[^{}]*` cannot match the
// wrapper as a whole. That's what makes this safe without a real parser.

function sliceArray(src, decl) {
  const start = src.indexOf(decl);
  if (start < 0) throw new Error(`missing ${decl} in ${decl}`);
  const i = src.indexOf("[", start);
  let depth = 0;
  for (let j = i; j < src.length; j++) {
    if (src[j] === "[") depth++;
    else if (src[j] === "]" && --depth === 0) return src.slice(i, j + 1);
  }
  throw new Error(`unterminated ${decl}`);
}

/** Every leaf `{ key|label: "...", href: "...", ... }` in a block. */
function leafItems(block) {
  const out = [];
  for (const m of block.matchAll(/\{[^{}]*\}/g)) {
    const text = m[0];
    const keyM = text.match(/(?:key|label):\s*"([^"]+)"/);
    const hrefM = text.match(/href:\s*"([^"]+)"/);
    if (keyM && hrefM) out.push({ key: keyM[1], href: hrefM[1] });
  }
  return out;
}

/**
 * Every `{ key|label: "...", ..., items: [ ... ] }` group, with its items.
 *
 * Between the name and `items` a group may carry `pinned: true` (the /app
 * rail) or, since 2026-09-19, a `description: "..."` (the platform console's
 * one-line "Money coming in" hover text). Either is skipped; a group written
 * with anything else between the two is NOT matched — its rows then drop out
 * of the linked set and section 6 names every one of its routes as
 * unreachable, rather than passing unseen. check-platform-console.mjs pins
 * the platform group list by name as well.
 */
function groups(block, prop = "key") {
  const headers = [
    ...block.matchAll(new RegExp(`${prop}:\\s*"([^"]+)"\\s*,\\s*(?:(?:pinned:\\s*true|description:\\s*"[^"]*")\\s*,\\s*)*items:\\s*\\[`, "g")),
  ];
  const out = [];
  for (let n = 0; n < headers.length; n++) {
    const from = headers[n].index + headers[n][0].length;
    const to = n + 1 < headers.length ? headers[n + 1].index : block.length;
    out.push({ key: headers[n][1], items: leafItems(block.slice(from, to)) });
  }
  return out;
}

// ── Read all three sidebars ─────────────────────────────────────────────

const adminSrc = read("app/components/layout/AdminSidebar.js");
const settingsSrc = read("app/components/layout/SettingsSidebar.js");
const platformSrc = read("app/components/platform/PlatformSidebar.js");

// The rail's seventeen and the More groups (2026-09-21): both are rail data,
// both are drawn (the rail and /app/more + the phone sheet), both count.
const adminGroups = [
  ...groups(sliceArray(adminSrc, "const NAV_GROUPS = [")),
  ...groups(sliceArray(adminSrc, "const MORE_GROUPS = [")),
];
const settingsGroups = groups(sliceArray(settingsSrc, "const GROUPS = ["));
const platformGroups = groups(sliceArray(platformSrc, "const GROUPS = ["), "label");

const adminExtra = [
  ...leafItems(sliceArray(adminSrc, "const QUICK_ADD_ITEMS = [")),
  ...leafItems(sliceArray(adminSrc, "const BOTTOM_ITEMS = [")),
  ...leafItems(`[${adminSrc.match(/const HOME_ITEM = (\{[^{}]*\});/)?.[1] ?? ""}]`),
  ...leafItems(`[${adminSrc.match(/const MORE_ITEM = (\{[^{}]*\});/)?.[1] ?? ""}]`),
];
// The AI row lives in NAV_GROUPS' AI group now; a parse that silently found
// no MORE_ITEM would drop /app/more out of the linked set and section 5
// would name it, so pin both here.
ok("parsed the More row and the AI row",
  adminExtra.some((i) => i.href === "/app/more") && adminItems_hasAi(),
  adminExtra.map((i) => i.href).join(", "));
function adminItems_hasAi() {
  return adminGroups.some((g) => g.items.some((i) => i.href === "/app/copilot"));
}
const platformHome = leafItems(`[${platformSrc.match(/const HOME_ITEM = (\{[^{}]*\});/)?.[1] ?? ""}]`);

const adminItems = [...adminGroups.flatMap((g) => g.items), ...adminExtra];
const settingsItems = settingsGroups.flatMap((g) => g.items);
const platformItems = [...platformGroups.flatMap((g) => g.items), ...platformHome];

console.log("Nav audit — docs/NAV-AUDIT.md's regression guard\n");

// ── 1. Every href resolves to a real page.js ────────────────────────────

console.log("Every nav href resolves to a page on disk\n");
for (const [name, items] of [
  ["rail", adminItems],
  ["settings panel", settingsItems],
  ["platform console", platformItems],
]) {
  // A query string ("/app/receipts?snap=1" — the Create menu's Snap receipt)
  // does not change which page.js renders, so it is not part of the path.
  // …nor does a #fragment (a row that opens a section of a page, e.g.
  // /app/settings/services#equipment-access): the page must still exist.
  const missing = items.filter((i) => !exists(`app${i.href.split(/[?#]/)[0]}/page.js`));
  ok(`${name}: every href has a page.js`, missing.length === 0,
    missing.map((i) => `${i.key} -> ${i.href}`).join(", "));
}

// ── 2. Every nav key has EN and FR ──────────────────────────────────────
//
// Platform is excluded on purpose: its rows are plain English strings, not
// i18n keys — the console is FieldQuo-staff-only and was never translated,
// same reasoning app/i18n/appMessages.js states for why the /app catalogue
// itself stops at English and French rather than all six languages.

console.log("\nEvery /app and /settings nav key is translated EN + FR\n");
for (const [name, items] of [
  ["rail", adminItems],
  ["settings panel", settingsItems],
]) {
  const missingEn = items.filter((i) => !(i.key in APP_MESSAGES.en));
  const missingFr = items.filter((i) => !(i.key in APP_MESSAGES.fr));
  ok(`${name}: every item has an English string`, missingEn.length === 0,
    missingEn.map((i) => i.key).join(", "));
  ok(`${name}: every item has a French string`, missingFr.length === 0,
    missingFr.map((i) => i.key).join(", "));
}
for (const [name, groupList] of [
  ["rail", adminGroups],
  ["settings panel", settingsGroups],
]) {
  const missingEn = groupList.filter((g) => !(g.key in APP_MESSAGES.en));
  const missingFr = groupList.filter((g) => !(g.key in APP_MESSAGES.fr));
  ok(`${name}: every group heading has an English string`, missingEn.length === 0,
    missingEn.map((g) => g.key).join(", "));
  ok(`${name}: every group heading has a French string`, missingFr.length === 0,
    missingFr.map((g) => g.key).join(", "));
}

// ── 3. Permission maps name only keys that still exist ──────────────────
//
// The reverse of what check-settings-access.mjs already proves. A stale
// entry here isn't a false positive that over-hides — it's a rule that
// silently enforces nothing, because the row it names was renamed or
// removed out from under it.

console.log("\nPermission maps reference only rows that still exist\n");
{
  const railKeys = new Set(adminItems.map((i) => i.key));
  const stale = Object.keys(NAV_REQUIREMENTS).filter((k) => !railKeys.has(k));
  ok("NAV_REQUIREMENTS: every key still names a real rail row", stale.length === 0,
    stale.join(", "));
}
{
  const settingsKeys = new Set(settingsItems.map((i) => i.key));
  const stale = Object.keys(SETTINGS_ROW_CAPABILITY).filter(
    (k) => !settingsKeys.has(k) && !SETTINGS_SIDEBAR_CHROME_KEYS.includes(k),
  );
  ok("SETTINGS_ROW_CAPABILITY: every key still names a real settings row",
    stale.length === 0, stale.join(", "));
}

// ── 4. No declared group is empty ───────────────────────────────────────

console.log("\nNo declared group is empty\n");
for (const [name, groupList] of [
  ["rail", adminGroups],
  ["settings panel", settingsGroups],
  ["platform console", platformGroups],
]) {
  const empty = groupList.filter((g) => g.items.length === 0);
  ok(`${name}: every group has at least one item`, empty.length === 0,
    empty.map((g) => g.key).join(", "));
}

// ── 5. Every app/app page is reachable, or excused with a reason ────────
//
// DRILL_INS are pages reached by a button on another page rather than by a
// sidebar row — a client's own detail view, an "Edit" or "New" workflow
// step, a hub page's own in-content links. Each entry's value is the reason,
// not decoration: it's what a reviewer reads to judge whether "unreachable
// from the nav" is actually true of a route with no sidebar row.
const DRILL_INS = {
  "/app/analytics/commissions": "the commissions report — opened from Settings → Commissions and from the pay run page, beside the rates and the payout it reports on; commissions are off until a company turns them on, so it is not a nav row everyone sees",
  "/app/callbacks": "the past-client callback list for whoever the rotation is assigned to — opened from the Clients list's own link and from Settings → Follow-ups → Past clients; not a nav row because most weeks it is one person's short list, not a place the company browses to",
  "/app/daily-sheets/week": "one person's week of daily sheets — opened from the This week link on their sheet",
  "/app/settings/follow-ups/past-clients": "the callback rotation rule and this week's list — opened from the Follow-ups settings page's own Past clients link, beside the rules it belongs with",
  "/app/clients/[id]": "client detail — opened from the clients list and from every other page that names a client",
  "/app/clients/import": "opened from the Clients list page's own Import button",
  "/app/clients/new": "opened from the Clients list page's own New client button",
  "/app/clients/referrals": "which clients bring you work — opened from the Clients list's own link, beside the client book it ranks; not a nav row because a company that has recorded no referral has nothing on it, and the screen that prompts the question is the client list",
  "/app/funnels/[id]": "funnel builder — opened from the Funnels list",
  "/app/invoices/[id]": "invoice document — opened from the invoices list, dashboard, clients, jobs",
  "/app/invoices/[id]/edit": "opened from the invoice detail page's own Edit button",
  "/app/jobs/[id]": "job detail — opened from clients, quotes, invoices, appointments",
  "/app/jobs/[id]/edit": "opened from the job detail page's own Edit button",
  "/app/jobs/[id]/visits/new": "opened from the job detail page's own Add visit button",
  "/app/jobs/[id]/work-order": "the crew's copy of the quote — opened from the job detail page's own Work order button, and the address 'Copy work order link' hands a crew member (lib/workOrder/url.js)",
  "/app/jobs/import": "past jobs, already done and paid, typed in for the year's overview — opened from the Jobs list page's own Past jobs button and from the dashboard's set-up steps. Deliberately not a nav row: it is a thing you do once to catch up, not a place you go, and it must stay reachable after that step is waved off",
  "/app/jobs/new": "opened from the Jobs list, a client's own page, and Quick Add",
  "/app/leads/import": "opened from the Leads list page's own Import button",
  "/app/timesheets": "an alias, not a page — the short address people type for Timesheets (live test 2026-10-04 got a 404). It replaces itself with /app/settings/team/timesheets, the rail's own Timesheets row, or the person's own Time log when they cannot approve hours (lib/nav/timesheetsAlias.js)",
  "/app/quotes/drawings/new": "start a quote from a drawing set — opened from the quote builder's own Start from drawings link and from a lead's page (?lead=)",
  "/app/quotes/drawings/[id]": "one drawing set's read and its draft quote — the new-drawings page replaces itself with it once the set is uploaded",
  "/app/leads/traffic": "visits, sources and the people who typed their details and stopped — opened from the Leads list page's own Traffic button beside Import, from Settings › Instant quotes › Ad tracking, and from a funnel's own page. A view OF the leads, not a second inbox, so not a nav row",
  "/app/settings/services/confirm": "\"Confirm what you quote\" — the target of that home-page set-up step (lib/setupSteps.js confirm_services), which also opens it in a dialog; applies only to a company whose trade FieldQuo has no full service list for, and is done once",
  "/app/messages/review": "the month-end read over Facebook/Instagram conversations — opened from the Messages inbox's own Monthly review button, and deliberately not a nav row: it is a thing you do once a month TO the inbox, not a second inbox to browse to, and a sidebar row for it would compete with the one row that leads to the conversations themselves",
  "/app/settings/verify-phone": "a card-free trial's one-time mobile verification (lib/trial/phoneGate.js) — opened from the prompt any refused spend opens (PhoneVerifyPrompt) and from the Account & Billing card; not a nav row because only an unverified trial ever needs it, once",
  "/app/settings/expense-tracking/import": "bank-statement CSV import — opened from the Expense Tracking page's own Import button, and deliberately not a nav row: it is a thing you do to expenses, not a place you go",
  "/app/marketing/[id]": "campaign detail — opened from the Marketing list",
  "/app/marketing/spend": "opened from the Marketing hub's own Marketing spend button — a manual entry screen and the blended cost-per-lead figure, not a place someone browses to from the sidebar",
  "/app/marketing/results": "opened from the Marketing hub's Marketing results button, beside Marketing spend — the agency-dashboard view of what the ads produced, a report reached from where the ads are managed",
  "/app/marketing/designer/[id]": "the canvas editor for one ad creative — opened from the Designer index, and never linked directly because a design has no meaning outside the campaign that owns it",
  "/app/marketing/designer/video/[id]": "one uploaded video post — opened from the Designer index (its Videos row, or straight after an upload finishes); a video has no meaning without the upload that created it, so it gets no sidebar row of its own",
  "/app/marketing/designer/calendar": "opened from the campaign editor's own Calendar button (CampaignEditor.js) — and only rendered there once socialVisible is true (docs/SOCIAL-SCHEDULING.md), so it deliberately has no sidebar row that could reach it before Meta's app is configured",
  "/app/marketing/subscribers": "opened from the Marketing list and from a campaign's own detail view",
  "/app/payroll/[id]": "one pay run — opened from the Payroll list",
  "/app/plans/[id]": "one plan — opened from the Plans list",
  "/app/plans/new": "opened from the Plans list page's own New button",
  "/app/tickets/[id]": "one client ticket — opened from the Client tickets list and from its notification",
  "/app/quote-approval/[id]": "opened from a quote's own detail page",
  "/app/urgent/[id]": "the link in an on-call text (lib/aiEmployee/urgentAlerts.js), and Recent urgent conversations on Settings › AI employee",
  "/app/quotes/[id]": "quote document — opened from the quotes list, clients, leads, dashboard",
  "/app/quotes/[id]/edit": "opened from the quote detail page's own Edit button",
  "/app/quotes/[id]/kitchen": "kitchen designer — opened from the quote detail page",
  "/app/settings/email-templates/[id]": "opened from the Email Templates list",
  // /app/settings/presentation was HERE, and the reason it was here is worth
  // keeping: "the client proposal's company content (story, one gallery,
  // document library, waivers, section defaults) — opened from Settings ›
  // Quote Email, from a quote's own Presentation panel and from the home
  // page's set-up steps (which open the same editors in a dialog).
  // Deliberately not a nav row: it is set up once and then reached from the
  // quote it decorates, and a fourth Documents row would compete with Quote
  // Email for the same reader."
  //
  // That was a deliberate choice, and the owner overturned it on 2026-11-04
  // ("Presentation is not in the menu list"). Seven ways in, none of them a
  // menu, turned out to mean nobody could find it when they went looking.
  // It is now a row in SettingsSidebar's Documents & templates group, under
  // Quote Email, so it has no business in an allow-list of pages the nav
  // does not reach — leaving the entry here would be a live exception for a
  // linked route, which is the stale-allow-list failure the section below
  // this map exists to catch in the other direction.

  "/app/settings/product-updates/[slug]": "opened from the Product Updates list",
  "/app/settings/team/new": "opened from the Manage Team page's own Invite button",
  "/app/settings/team/payroll": "a Manage Team tab — per-employee pay rates, not the company-wide payroll config at /app/settings/payroll",
  "/app/settings/team/workers": "a Manage Team tab — the roster view",
  "/app/settings/templates/[id]/edit": "opened from the PDF Templates list's own Edit button",
  "/app/analytics/digest": "linked from the Insights hub (/app/analytics/benchmark) — see the comment on that page and the Insights group rationale in AdminSidebar.js",
  "/app/analytics/statements": "linked from the Insights hub and the KPI dashboard's AR panel",
  "/app/analytics/win-loss": "linked from the Insights hub",
  "/app/analytics/estimate-accuracy": "linked from the Insights hub and the KPI dashboard",
  "/app/settings/team/people/[workerId]": "one person's HR file — opened from Manage Team's HR file link under each name and from every count on the compliance screen",
  "/app/settings/team/compliance": "the HR & compliance overview — a tab on Manage Team, beside Workers and Timesheets; not a sidebar row because it is one view OF the team, not a second team",
  "/app/settings/team/onboarding": "the onboarding checklist editor — a tab on Manage Team; opening it is what seeds the default checklist",
  "/app/me/documents": "the person's own documents — a row on the employee home's More tab (lib/me/moreLinks.js) and the target of an onboarding item",
  "/app/me/onboarding": "the person's own checklist — a row on the employee home's More tab and the target of the day-one notification",
  "/app/me/policies": "the policies to read and sign — a row on the employee home's More tab (lib/me/moreLinks.js) and the target of a policy notification. The \"home banner\" this line claimed until 2026-11-04 does not exist: WorkerHome.js links to no HR page.",
  "/app/me/notes": "notes from managers awaiting acknowledgement — a row on the employee home's More tab (lib/me/moreLinks.js, added 2026-11-04 because the notification was the ONLY way in and there is no home banner) and the target of the note notification",
  "/app/me/tax-forms": "the TD1 / W-4 form — opened from a checklist item, never browsed to: it is a thing you fill in once",
  "/app/me/requests": "the person's own shift and availability requests — a row on the employee home's More tab (app/app/me/more/page.js), with the pending count as its badge",
  "/app/me/availability": "when the person can work, or be booked — a row on the employee home's More tab",
  "/app/me/earnings": "the person's own timecard and pay — a row on the employee home's More tab for every tab set (app/app/me/more/page.js), and the Today card's \"View timecard\" link; it was the worker set's third tab until the time clock took that slot on 2026-10-03",
  "/app/me/supplies": "request a supply from the van — a row on the employee home's More tab, a link on the job's Materials card, and the target of the ordered/restocked notifications",
  "/app/subcontractors/[id]": "one subcontractor — opened from the Subcontractors list and from a job's own \"Subs on this job\" panel",
  "/app/subcontractors/new": "opened from the Subcontractors list page's own Add button",
  "/app/tenders/[id]": "one tender's bid record — opened from the Tenders list, from a tender notification (lib/notifications/render.js) and straight after New tender saves",
  "/app/tenders/new": "opened from the Tenders list page's own Add button and its Add your first tender link",
};

console.log("\nEvery app/app page is reachable from the nav, or excused with a reason\n");
function walkPages(dir, out = []) {
  for (const entry of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) walkPages(rel, out);
    else if (entry.name === "page.js") out.push(dir);
  }
  return out;
}
const allAppRoutes = walkPages("app/app").map((d) => d.replace(/^app/, ""));
// The employee home is its own surface with its own nav — the tab bar
// lib/me/tabs.js draws (Home, Clock / Schedule, Schedule / Team, Messages, More).
// A page a tab reaches is reached, the same as a sidebar row; the pages
// under More are named as drill-ins below, because More IS the row.
const meTabItems = Object.values(ME_TABS).flat();
const linkedRoutes = new Set([...adminItems, ...settingsItems, ...meTabItems].map((i) => i.href.split("?")[0]));
const unexplained = allAppRoutes.filter(
  (r) => !linkedRoutes.has(r) && !(r in DRILL_INS),
);
ok("every app/app route is either a direct nav href or a named DRILL_IN",
  unexplained.length === 0, unexplained.join(", "));

// Catches the OTHER mistake: a DRILL_INS entry for a route that no longer
// exists (renamed or deleted) is a stale exception nobody would notice,
// which is exactly the failure mode this whole check exists to prevent.
const goneDrillIns = Object.keys(DRILL_INS).filter((r) => !allAppRoutes.includes(r));
ok("every DRILL_INS entry still names a real route", goneDrillIns.length === 0,
  goneDrillIns.join(", "));

// And the THIRD way an exception goes stale: the route gained a nav row, so
// the entry now excuses something nobody needs excused. Written when
// /app/settings/presentation became a row on 2026-11-04 — the entry above it
// would have stayed, unread, describing a decision that had been reversed, and
// `unexplained` can never notice, because a linked route never reaches the
// `in DRILL_INS` test at all. A row every member is offered is the strongest
// possible answer to "how do you get here"; it does not need a paragraph too.
//
// Two kinds of href in `linkedRoutes` are NOT that answer, and both are
// excluded by name rather than by guess:
//
//   Quick Add    QUICK_ADD_ITEMS is a create menu — "new client", "new job".
//                An action, not a destination, and three entries above
//                deliberately name it alongside the list the page opens from.
//   agency rows  AGENCY_ONLY_NAV_ROWS is drawn for a marketing-agency member
//                and for nobody else (lib/permissions/nav.js refuses it to
//                everyone else before any other rule). Every other member
//                reaches /app/marketing/results from the Marketing hub, which
//                is exactly what its entry says, so the entry is still true.
const { AGENCY_ONLY_NAV_ROWS } = await import("../lib/permissions/marketingAgency.js");
const quickAddHrefs = new Set(
  leafItems(sliceArray(adminSrc, "const QUICK_ADD_ITEMS = [")).map((i) => i.href.split("?")[0]),
);
const destinationRoutes = new Set(
  [...adminItems, ...settingsItems, ...meTabItems]
    .filter((i) => !AGENCY_ONLY_NAV_ROWS.includes(i.key))
    .map((i) => i.href.split("?")[0])
    .filter((h) => !quickAddHrefs.has(h)),
);
const linkedDrillIns = Object.keys(DRILL_INS).filter((r) => destinationRoutes.has(r));
ok("no DRILL_INS entry excuses a route that now HAS a nav row of its own",
  linkedDrillIns.length === 0, linkedDrillIns.join(", "));

// ── 6. Every app/platform page, same walk ───────────────────────────────
//
// /platform/voice-webhooks is why this exists: built, then linked ONLY from
// a conditional alert banner on /platform/page.js (app/platform/page.js,
// the `voiceHealth.alerts.some(...)` block) — no sidebar row at all, so the
// one way in disappeared the moment that alert stopped firing. The app/app
// walk above would never have caught that, because it never looked at
// app/platform. Two categories, same as the brief: a PLATFORM_DRILL_IN is
// reached by a button on another page; a PLATFORM_EXCLUSION is a route that
// is deliberately not a nav destination at all (an auth screen, a redirect).
const PLATFORM_DRILL_INS = {
  "/platform/companies/[id]": "company detail — opened from the Companies list",
  "/platform/migrations/[id]": "one migration request — opened from the Migrations list, and the only screen that can quote it or write into the company's tenant",
  "/platform/sales/campaigns/[id]": "one discovery campaign — opened from the Discovery campaigns list, and the only screen carrying its funnel and its needs-review queue",
  "/platform/sales/playbooks/preview": "runs the real selection engine over a real prospect and prints the full trace — opened from a button on the Playbooks list, and deliberately not a nav row: it answers 'why did this playbook get chosen for THIS prospect', which is a question you arrive at from a playbook, never from a menu",
};
const PLATFORM_EXCLUSIONS = {
  "/platform/login": "sign-in screen — PlatformSidebar hides itself here on purpose (see its own early return), so there is no nav to reach it FROM; it's where an unauthenticated staffer lands",
};

console.log("\nEvery app/platform page is reachable from the nav, or excused with a reason\n");
const allPlatformRoutes = walkPages("app/platform").map((d) => d.replace(/^app/, ""));
const linkedPlatformRoutes = new Set(platformItems.map((i) => i.href));
const unexplainedPlatform = allPlatformRoutes.filter(
  (r) => !linkedPlatformRoutes.has(r) && !(r in PLATFORM_DRILL_INS) && !(r in PLATFORM_EXCLUSIONS),
);
ok("every app/platform route is a nav href, a named drill-in, or an excluded route",
  unexplainedPlatform.length === 0, unexplainedPlatform.join(", "));

// Same reverse check as DRILL_INS above: a stale exception for a route that
// no longer exists is invisible until you go looking for it, which is the
// whole reason this file mutation-tests its own assertions rather than
// trusting a comment to stay true.
const gonePlatformExceptions = [
  ...Object.keys(PLATFORM_DRILL_INS),
  ...Object.keys(PLATFORM_EXCLUSIONS),
].filter((r) => !allPlatformRoutes.includes(r));
ok("every PLATFORM_DRILL_INS/PLATFORM_EXCLUSIONS entry still names a real route",
  gonePlatformExceptions.length === 0, gonePlatformExceptions.join(", "));

// ── 6. A row says what it does for THIS member (2026-10-04) ──────────────
//
// Crew's More page offered "Assign shifts" for /app/scheduler, which for
// them is a read-only list of their own published shifts. navLabelKey keeps
// the key (gates, tours, help) and changes only what is printed.
{
  const { navLabelKey, labelNavItems } = await import("../lib/permissions/nav.js");
  const { PERMISSION_PRESETS, PRESET_TO_ROLE } = await import("../lib/permissions.js");
  const as = (k) => ({ role: PRESET_TO_ROLE[k], permissions: { ...PERMISSION_PRESETS[k].values } });
  ok("Crew: the scheduler row reads 'My shifts'", navLabelKey("app.nav.scheduler", as("worker")) === "app.nav.schedulerOwn");
  ok("Manager and Dispatcher (edit everyone's schedule): still 'Assign shifts'",
    navLabelKey("app.nav.scheduler", as("manager")) === "app.nav.scheduler" && navLabelKey("app.nav.scheduler", as("dispatcher")) === "app.nav.scheduler");
  ok("owner: 'Assign shifts'", navLabelKey("app.nav.scheduler", { role: "owner", permissions: null }) === "app.nav.scheduler");
  ok("a supervisor whose schedule is only their own reads the team's: 'Team shifts'",
    navLabelKey("app.nav.scheduler", { role: "supervisor", permissions: { schedule: "view_own" } }) === "app.nav.schedulerView");
  ok("unknown member keeps the row's own label; other rows untouched",
    navLabelKey("app.nav.scheduler", null) === "app.nav.scheduler" && navLabelKey("app.nav.jobs", as("worker")) === "app.nav.jobs");
  const labelled = labelNavItems([{ key: "app.nav.scheduler", href: "/app/scheduler" }, { key: "app.nav.jobs", href: "/app/jobs" }], as("worker"));
  ok("labelNavItems sets labelKey and keeps the key", labelled[0].key === "app.nav.scheduler" && labelled[0].labelKey === "app.nav.schedulerOwn" && labelled[1].labelKey === undefined);
  for (const k of ["app.nav.schedulerOwn", "app.nav.schedulerView"]) {
    ok(`${k}: English and French strings`, Boolean(APP_MESSAGES.en[k]) && Boolean(APP_MESSAGES.fr[k]));
  }
  const sidebar = read("app/components/layout/AdminSidebar.js");
  ok("the rail hooks label every row they return", /labelNavItems\(g\.items, caller\)/.test(sidebar) && /labelNavItems\(filterNavItemsByPermission/.test(sidebar) && /label=\{t\(item\.labelKey \|\| item\.key\)\}/.test(sidebar));
  ok("the crew More page, the phone menu and search print the labelKey",
    /t\(row\.labelKey \|\| row\.key\)/.test(read("app/app/me/more/page.js")) &&
      !/\{t\(item\.key\)\}/.test(read("app/components/layout/MoreMenu.js")) &&
      /key: i\.labelKey \|\| i\.key/.test(read("app/components/layout/GlobalSearch.js")));
}

// ── 7. /app/timesheets resolves (2026-10-04) ─────────────────────────────
//
// It was a 404; Timesheets lives under the Team tabs. The alias sends people
// who approve hours there and everyone else to their own Time log, and the
// menus where hours are approved link the real address.
{
  const { timesheetsAliasTarget, TIMESHEETS_HREF, OWN_HOURS_HREF } = await import("../lib/nav/timesheetsAlias.js");
  const { PERMISSION_PRESETS, PRESET_TO_ROLE } = await import("../lib/permissions.js");
  const as = (k) => ({ role: PRESET_TO_ROLE[k], permissions: { ...PERMISSION_PRESETS[k].values } });
  ok("/app/timesheets has a page", exists("app/app/timesheets/page.js"));
  ok("…which goes where the alias rule says", /router\.replace\(target\)/.test(read("app/app/timesheets/page.js")) && /timesheetsAliasTarget\(caller\)/.test(read("app/app/timesheets/page.js")));
  ok("the target page exists", exists("app/app/settings/team/timesheets/page.js"));
  ok("owner, Manager, Dispatcher → Timesheets",
    timesheetsAliasTarget({ role: "owner" }) === TIMESHEETS_HREF && timesheetsAliasTarget(as("manager")) === TIMESHEETS_HREF && timesheetsAliasTarget(as("dispatcher")) === TIMESHEETS_HREF);
  ok("Crew and Estimator → their own Time log, not a refusal", timesheetsAliasTarget(as("worker")) === OWN_HOURS_HREF && timesheetsAliasTarget(as("estimator")) === OWN_HOURS_HREF);
  ok("…and the clock opens on the log for ?tab=log", /get\("tab"\) === "log"/.test(read("app/app/clock/page.js")));
  ok("an unresolved caller goes to Timesheets (which answers for itself)", timesheetsAliasTarget(null) === TIMESHEETS_HREF);
  ok("the owner's rail links Timesheets (More › Crew)", /key: "app\.nav\.timesheets", href: "\/app\/settings\/team\/timesheets"/.test(read("app/components/layout/AdminSidebar.js")));
  ok("the manager's phone bar Team tab and home link it", /href: "\/app\/settings\/team\/timesheets"/.test(read("lib/nav/phoneBar.js")) && /href="\/app\/settings\/team\/timesheets"/.test(read("app/components/me/ManagerHome.js")));
  const { navRowAllowed } = await import("../lib/permissions/nav.js");
  ok("…and the rail row is drawn for owner, Manager and Dispatcher", navRowAllowed("app.nav.timesheets", { role: "owner" }) && navRowAllowed("app.nav.timesheets", as("manager")) && navRowAllowed("app.nav.timesheets", as("dispatcher")));
}

console.log(`\n${checks} checks, ${failures} failure(s).`);
process.exit(failures ? 1 : 0);
