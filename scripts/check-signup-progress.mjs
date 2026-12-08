#!/usr/bin/env node
//
// scripts/check-signup-progress.mjs
//
//   npm run check:signup-progress
//
// The live signup stepper on the rep's lead panel — executed, not read.
//
// ══ What this holds ═══════════════════════════════════════════════════════
//
//   1. Every step writes its stamp, once, against the db stub: the row is
//      minted with a token and no "link sent"; the carrier's acceptance
//      stamps it; the browser's "opened" and "company" reports stamp by
//      token and a second report does not move the first; the plan step
//      stamps "plan" + companyId and fills the two browser steps if a beacon
//      never arrived; checkout completion stamps "card" and "signed up".
//      A browser cannot report a later step; an unknown token is a zero.
//   2. Scope: the rep who sent the link reads it; another rep — even with
//      the same lead id — reads null, which the route answers with 404.
//   3. The view: "stuck at <step> for N min" after three minutes without
//      movement, never once complete; the current step is the last reached.
//   4. The wiring: the texted link carries the token and only the texted
//      one; the SMS path mints the row before the body and marks "sent"
//      only after the carrier accepted; the public endpoint takes two step
//      names and answers 204; the companies route and the billing sync stamp
//      the server-side steps; the signup page reads ?link=, beacons the two
//      steps and sends the token with the company; the rep route scopes by
//      leadWhere and 404s; the component reads once and lets the ANSWER arm
//      the next read — the pure rule in lib/sales/signupProgressPoll.js is
//      executed: a 404 stops it, a completed row stops it, a live row is
//      re-read no sooner than thirty seconds; SignupLinkSms announces a send
//      and the component listens; it prints the stuck sentence and the card
//      talking point; it is mounted on the lead panel and the console's card; the
//      keys exist in nine languages; the schema has the model; check:all
//      runs this.
//
// ══ Judged by exit code ═══════════════════════════════════════════════════
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  BROWSER_REPORTABLE_STEPS,
  LINK_TOKEN_PARAM,
  PROGRESS_POLL_MS,
  SIGNUP_STEPS,
  SIGNUP_STEP_KEYS,
  STUCK_AFTER_MS,
  ensureSignupProgress,
  isLinkToken,
  markLinkSent,
  newLinkToken,
  openedUnfinishedForRep,
  signupProgressForRep,
  signupProgressView,
  signupStepData,
  stampSignupCompletedByCompany,
  stampSignupPlanByToken,
  stampSignupStepByToken,
  stampSignupWelcomeDoneByCompany,
  WELCOME_SIGNUP_STEPS,
  signupFlowFor,
} from "@/lib/sales/signupProgress";
import { signupLinkFor } from "@/lib/sales/repStats";
import { MIN_PANEL_POLL_MS, SIGNUP_LINK_SENT_EVENT, nextSignupPollMs } from "@/lib/sales/signupProgressPoll";
import { APP_MESSAGES } from "@/app/i18n/appMessages";
import { db, resetDbStub, rows, writes } from "./fixtures/dbStub.mjs";
import { LANGUAGE_CODES } from "@/app/i18n/languages";

// The offered languages' own count. Every literal this replaced was correct on
// the day it was written and wrong on the day a language was added, and it
// failed as though a language were MISSING.
const LANG_COUNT = LANGUAGE_CODES.length;

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const decomment = (src) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");

let pass = 0;
const failures = [];
function ok(name, cond, got) {
  if (cond) {
    pass++;
    console.log(`  ok   ${name}`);
  } else {
    failures.push(name);
    console.log(`  FAIL ${name}${got !== undefined ? `  — got: ${JSON.stringify(got)}` : ""}`);
  }
}
const section = (t) => console.log(`\n${t}\n`);

const T0 = new Date("2026-09-13T15:00:00Z");
const plus = (ms) => new Date(T0.getTime() + ms);

// ═══════════════════════════════════════════════════════════════════════════
section("1. Every step writes its stamp, once (db stub)");

resetDbStub();
const row = await ensureSignupProgress({ client: db, leadId: "lead_1", salesRepId: "rep_a", now: T0 });
ok("the row is minted with a token and nothing stamped", row && isLinkToken(row.token) && row.leadId === "lead_1" && row.salesRepId === "rep_a" && !row.linkSentAt && !row.openedAt, row);
ok("…the token is URL-safe and long enough", /^[A-Za-z0-9_-]{20,}$/.test(row.token) && isLinkToken(newLinkToken()) && !isLinkToken("short") && !isLinkToken("has space in it..........") && !isLinkToken(null));
const again = await ensureSignupProgress({ client: db, leadId: "lead_1", salesRepId: "rep_a", now: plus(1000) });
ok("a second text to the same lead reuses the open row — same token, same panel", again.id === row.id && rows.salesSignupProgress.length === 1);
const other = await ensureSignupProgress({ client: db, leadId: "lead_1", salesRepId: "rep_b", now: T0 });
ok("another rep texting the same lead gets their OWN row", other.id !== row.id && other.salesRepId === "rep_b" && rows.salesSignupProgress.length === 2);

ok("link_sent: stamped once when the carrier accepted", (await markLinkSent({ client: db, id: row.id, now: plus(2000) })) === 1 && rows.salesSignupProgress[0].linkSentAt?.getTime() === plus(2000).getTime());
ok("…a second mark does not move it", (await markLinkSent({ client: db, id: row.id, now: plus(9000) })) === 0 && rows.salesSignupProgress[0].linkSentAt?.getTime() === plus(2000).getTime());

ok("opened: the browser's report stamps by token", (await stampSignupStepByToken({ client: db, token: row.token, step: "opened", now: plus(60_000) })) === 1 && rows.salesSignupProgress[0].openedAt?.getTime() === plus(60_000).getTime());
ok("…reported twice, the first report stands", (await stampSignupStepByToken({ client: db, token: row.token, step: "opened", now: plus(90_000) })) === 0 && rows.salesSignupProgress[0].openedAt?.getTime() === plus(60_000).getTime());
ok("company: the business form submitted", (await stampSignupStepByToken({ client: db, token: row.token, step: "company", now: plus(120_000) })) === 1 && rows.salesSignupProgress[0].companyAt?.getTime() === plus(120_000).getTime());
ok("a browser cannot report plan, card or completed", (await stampSignupStepByToken({ client: db, token: row.token, step: "plan", now: T0 })) === 0 && (await stampSignupStepByToken({ client: db, token: row.token, step: "card", now: T0 })) === 0 && (await stampSignupStepByToken({ client: db, token: row.token, step: "completed", now: T0 })) === 0 && !rows.salesSignupProgress[0].planAt && !rows.salesSignupProgress[0].cardAt);
ok("…nor with an unknown token, a malformed one, or an unknown step", (await stampSignupStepByToken({ client: db, token: newLinkToken(), step: "opened", now: T0 })) === 0 && (await stampSignupStepByToken({ client: db, token: "x", step: "opened", now: T0 })) === 0 && (await stampSignupStepByToken({ client: db, token: row.token, step: "made_up", now: T0 })) === 0);
ok("BROWSER_REPORTABLE_STEPS is exactly opened and company", BROWSER_REPORTABLE_STEPS.join() === "opened,company");

ok("plan: the server stamps plan + companyId by token", (await stampSignupPlanByToken({ client: db, token: row.token, companyId: "co_1", now: plus(300_000) })) === 1 && rows.salesSignupProgress[0].planAt?.getTime() === plus(300_000).getTime() && rows.salesSignupProgress[0].companyId === "co_1");
ok("…once: a second company cannot take the row", (await stampSignupPlanByToken({ client: db, token: row.token, companyId: "co_2", now: plus(400_000) })) === 0 && rows.salesSignupProgress[0].companyId === "co_1");
ok("…and the browser steps it filled were NOT moved (they were already stamped)", rows.salesSignupProgress[0].openedAt?.getTime() === plus(60_000).getTime() && rows.salesSignupProgress[0].companyAt?.getTime() === plus(120_000).getTime());
// A blocked beacon: the plan step proves "opened" and "company" and fills them.
ok("a row whose beacons never arrived gets opened + company filled at the plan step", (await stampSignupPlanByToken({ client: db, token: other.token, companyId: "co_9", now: plus(500_000) })) === 1 && rows.salesSignupProgress[1].openedAt?.getTime() === plus(500_000).getTime() && rows.salesSignupProgress[1].companyAt?.getTime() === plus(500_000).getTime() && rows.salesSignupProgress[1].planAt?.getTime() === plus(500_000).getTime());

ok("completed: checkout done stamps card + signed up on the company's open row", (await stampSignupCompletedByCompany({ client: db, companyId: "co_1", now: plus(600_000) })) === 1 && rows.salesSignupProgress[0].cardAt?.getTime() === plus(600_000).getTime() && rows.salesSignupProgress[0].completedAt?.getTime() === plus(600_000).getTime());
ok("…once", (await stampSignupCompletedByCompany({ client: db, companyId: "co_1", now: plus(700_000) })) === 0 && rows.salesSignupProgress[0].completedAt?.getTime() === plus(600_000).getTime());
ok("…and an unknown company stamps nothing", (await stampSignupCompletedByCompany({ client: db, companyId: "co_none", now: T0 })) === 0);
ok("every write was an updateMany guarded on the column being null, or the plan's guarded on planAt/companyId", writes.filter((w) => w.model === "salesSignupProgress" && w.action === "updateMany").every((w) => Object.values(w.where).some((v) => v === null)));
ok("a completed row is not reused: the next text mints a fresh one", (await ensureSignupProgress({ client: db, leadId: "lead_1", salesRepId: "rep_a", now: plus(800_000) })).id !== row.id);
ok("signupStepData maps every step to its column", SIGNUP_STEP_KEYS.every((k) => Object.keys(signupStepData(k, T0))[0] === SIGNUP_STEPS.find((s) => s.key === k).column) && signupStepData("nope") === null);
ok("a client without the table: every store function is a quiet no-op", (await ensureSignupProgress({ client: {}, leadId: "l", salesRepId: "r" })) === null && (await markLinkSent({ client: {}, id: "x" })) === 0 && (await stampSignupStepByToken({ client: {}, token: row.token, step: "opened" })) === 0 && (await signupProgressForRep({ client: {}, leadId: "l", salesRepId: "r" })) === null);

// ═══════════════════════════════════════════════════════════════════════════
section("2. Scope: the rep who sent the link, and nobody else");

{
  const mine = await signupProgressForRep({ client: db, leadId: "lead_1", salesRepId: "rep_a", now: plus(900_000) });
  ok("rep A reads their own link's progress", mine && mine.steps.length === 6);
  const theirs = await signupProgressForRep({ client: db, leadId: "lead_1", salesRepId: "rep_c", now: plus(900_000) });
  ok("rep C — no link of their own to this lead — reads null (the route answers 404)", theirs === null);
  const b = await signupProgressForRep({ client: db, leadId: "lead_1", salesRepId: "rep_b", now: plus(900_000) });
  ok("rep B reads THEIR row, not rep A's", b && b.currentKey === "plan" && b.companyId === "co_9");
  ok("the newest row wins for a rep with two", mine.currentKey === null || mine.currentKey === "link_sent" || mine.completed === false);
  const opened = await openedUnfinishedForRep({ client: db, salesRepId: "rep_b" });
  ok("openedUnfinishedForRep: rep B's opened-not-completed link, for the check-in drafts", opened.length === 1 && opened[0].id === other.id);
  ok("…and none for rep A, whose only opened link completed", (await openedUnfinishedForRep({ client: db, salesRepId: "rep_a" })).every((r) => r.openedAt && !r.completedAt) && (await openedUnfinishedForRep({ client: db, salesRepId: "rep_a" })).length === 0);
}

// ═══════════════════════════════════════════════════════════════════════════
section("3. The view: current step, stuck after three minutes, never once complete");

{
  const r = { linkSentAt: T0, openedAt: plus(60_000), companyAt: null, planAt: null, cardAt: null, completedAt: null, companyId: null };
  const fresh = signupProgressView(r, plus(120_000));
  ok("the current step is the last reached (opened)", fresh.currentKey === "opened" && fresh.steps.find((s) => s.key === "opened").current && fresh.steps.filter((s) => s.done).length === 2);
  ok("one minute on: not stuck", fresh.stuck === false && fresh.stuckAtKey === null && fresh.stuckForMs === 0);
  const stuck = signupProgressView(r, plus(60_000 + STUCK_AFTER_MS));
  ok("three minutes on the same step: stuck at 'opened', for three minutes", stuck.stuck === true && stuck.stuckAtKey === "opened" && stuck.stuckForMs === STUCK_AFTER_MS);
  ok("STUCK_AFTER_MS is the owner's three minutes; the poll is thirty seconds, and the panel's floor agrees", STUCK_AFTER_MS === 3 * 60 * 1000 && PROGRESS_POLL_MS === 30 * 1000 && MIN_PANEL_POLL_MS === 30 * 1000);

  // ── The panel's poll rule, executed ──────────────────────────────────
  // The live console 404ed this route ten times a minute for a lead nobody
  // had texted: the interval was armed on mount, not on the answer.
  const live = { completed: false, steps: [] };
  ok("a 404 stops the poll — no row, nothing to watch", nextSignupPollMs({ status: 404, progress: null, pollMs: 10_000 }) === null);
  ok("…even if a stale row is still held", nextSignupPollMs({ status: 404, progress: live, pollMs: 10_000 }) === null);
  ok("no row from any other answer stops it too (a 500, a body with no progress)", nextSignupPollMs({ status: 500, progress: null, pollMs: 10_000 }) === null && nextSignupPollMs({ status: 200, progress: null, pollMs: 10_000 }) === null);
  ok("a completed signup stops it", nextSignupPollMs({ status: 200, progress: { ...live, completed: true }, pollMs: 10_000 }) === null);
  ok("a live row polls at the server's cadence…", nextSignupPollMs({ status: 200, progress: live, pollMs: 45_000 }) === 45_000);
  ok("…floored at thirty seconds whatever the server says", nextSignupPollMs({ status: 200, progress: live, pollMs: 10_000 }) === MIN_PANEL_POLL_MS && nextSignupPollMs({ status: 200, progress: live, pollMs: 0 }) === MIN_PANEL_POLL_MS && nextSignupPollMs({ status: 200, progress: live, pollMs: "x" }) === MIN_PANEL_POLL_MS && nextSignupPollMs({ status: 200, progress: live }) === MIN_PANEL_POLL_MS);
  ok("a fetch that threw over a row it already knew keeps polling that row", nextSignupPollMs({ status: 0, progress: live, pollMs: null }) === MIN_PANEL_POLL_MS);
  ok("the send announcement has a namespaced name", /^fieldquo:/.test(SIGNUP_LINK_SENT_EVENT));
  const moved = signupProgressView({ ...r, companyAt: plus(200_000) }, plus(200_000 + 60_000));
  ok("a new stamp resets the clock: not stuck one minute after 'company'", moved.stuck === false && moved.currentKey === "company");
  const done = signupProgressView({ ...r, companyAt: plus(200_000), planAt: plus(300_000), cardAt: plus(400_000), completedAt: plus(400_000), companyId: "co_1" }, plus(400_000 + 24 * 3600 * 1000));
  ok("a completed signup is never stuck, a day later", done.completed === true && done.stuck === false && done.currentKey === "completed" && done.companyId === "co_1");
  ok("every step carries a labelKey and its English fallback", done.steps.every((s) => typeof s.labelKey === "string" && s.labelKey.startsWith("app.salesSignupProgress.step.") && typeof s.label === "string"));
  ok("no row: null", signupProgressView(null) === null);
  ok("a row with no stamps at all: nothing current, not stuck", signupProgressView({}, T0).currentKey === null && signupProgressView({}, T0).stuck === false);
  ok("hostile instants read as absent", signupProgressView({ openedAt: "yesterday?" }, T0).steps.find((s) => s.key === "opened").done === false);
}

// ═══════════════════════════════════════════════════════════════════════════
section("4. The wiring");

{
  ok("signupLinkFor carries the token only when asked", signupLinkFor("https://fieldquo.com", "dan") === "https://fieldquo.com/signup?sales=dan" && signupLinkFor("https://fieldquo.com/", "dan", { linkToken: "abc_DEF-123456789012" }) === `https://fieldquo.com/signup?sales=dan&${LINK_TOKEN_PARAM}=abc_DEF-123456789012`);
  const sms = decomment(read("lib/sales/salesSms.js"));
  ok("deliverSignupLinkSms mints the row BEFORE the body is built and puts the token on the link", /const progress = await ensureSignupProgress\(/.test(sms) && /linkToken: progress\?\.token \|\| null/.test(sms) && sms.indexOf("ensureSignupProgress(") < sms.indexOf("salesSmsStatus({ rep, lead, origin, now, linkToken"));
  ok("…and marks 'link sent' only AFTER the carrier accepted (after the message row)", /markLinkSent\(\{ client: db, id: progress\.id/.test(sms) && sms.indexOf("markLinkSent(") > sms.indexOf("db.salesSmsMessage.create("));
  // Built from the rep's opaque link token (lib/sales/repLink.js), never
  // SalesRep.code — the legacy code is the rep's real name slugged.
  ok("…the preview shows the bare link", /signupLinkFor\(origin, linkCode, \{ linkToken \}\)/.test(sms));
  const pub = decomment(read("app/api/signup/progress/route.js"));
  ok("the public endpoint takes a token and one of the browser steps, rate-limited, and answers 204 either way", /BROWSER_REPORTABLE_STEPS\.includes\(step\)/.test(pub) && /isLinkToken\(token\)/.test(pub) && /rateLimit\(request, "signup-progress"/.test(pub) && /status: 204/.test(pub) && !/findFirst|findMany/.test(pub));
  const companies = decomment(read("app/api/companies/route.js"));
  ok("the companies route stamps 'plan' with the token, best-effort, after the company exists", /stampSignupPlanByToken\(\{ client: db, token: signupLinkToken, companyId: company\.id/.test(companies) && companies.indexOf("stampSignupPlanByToken(") > companies.indexOf("captureSalesAttribution("));
  const billing = decomment(read("lib/platform/stripeBilling.js"));
  ok("the billing sync stamps completion where the Subscription row is written", /stampSignupCompletedByCompany\(\{ client: db, companyId/.test(billing) && billing.indexOf("stampSignupCompletedByCompany(") > billing.indexOf("db.subscription.upsert("));
  const page = decomment(read("app/signup/page.js"));
  // 2026-09-29: /signup is one screen with no business details on it, so
  // "Company details" is beaconed by the welcome business screen, with the
  // token /signup hands over in this tab's sessionStorage.
  ok("the signup page reads ?link=, keeps it in the draft, beacons opened, and sends the token with the company", /get\("link"\)/.test(page) && /signupLinkToken, nextPath \}/.test(page) && /reportSignupStep\(signupLinkToken, "opened"\)/.test(page) && /signupLinkToken: signupLinkToken \|\| undefined/.test(page));
  ok("...and hands it to the welcome screens, whose business answer beacons 'company'", /sessionStorage\.setItem\(WELCOME_LINK_KEY, signupLinkToken\)/.test(page) && /step: "company"/.test(decomment(read("app/welcome/WelcomeFlow.js"))) && !/reportSignupStep\(signupLinkToken, "company"\)/.test(page));
  ok("…the beacon never awaits and never throws into the page", /keepalive: true/.test(page) && /\.catch\(\(\) => \{\}\)/.test(page.slice(page.indexOf("function reportSignupStep"), page.indexOf("function reportSignupStep") + 600)));
  const route = decomment(read("app/api/sales/leads/[id]/signup-progress/route.js"));
  ok("the rep route scopes the lead by leadWhere and the row by the rep, and 404s both ways", /leadWhere\(rep\.id, id\)/.test(route) && /signupProgressForRep\(\{ client: db, leadId: lead\.id, salesRepId: rep\.id/.test(route) && (route.match(/status: 404/g) || []).length === 2 && /requireOutreachRep\(request\)/.test(route));
  ok("…and hands the panel its cadence from the server", /pollMs: PROGRESS_POLL_MS/.test(route) && /stuckAfterMs: STUCK_AFTER_MS/.test(route));
  const comp = decomment(read("app/components/sales/SignupProgress.js"));
  ok("the component has no interval: one read, and the answer arms the next through the pure rule", !/setInterval\(/.test(comp) && /const next = nextSignupPollMs\(\{ status, progress, pollMs \}\);/.test(comp) && /if \(next != null\) timer\.current = setTimeout\(read, next\);/.test(comp));
  ok("…and clears the pending read on unmount", /clearTimeout\(timer\.current\)/.test(comp) && /alive = false;\s*clear\(\);/.test(comp));
  ok("…listens for the send announcement for ITS lead and reads once more", /window\.addEventListener\(SIGNUP_LINK_SENT_EVENT, onSent\)/.test(comp) && /event\?\.detail\?\.leadId === leadId\) read\(\)/.test(comp) && /window\.removeEventListener\(SIGNUP_LINK_SENT_EVENT, onSent\)/.test(comp));
  ok("…renders nothing on 404 (no link texted, or not this rep's)", /status === 404/.test(comp) && /if \(missing \|\| !progress\) return null;/.test(comp));
  const smsPanel = decomment(read("app/sales/leads/SignupLinkSms.js"));
  ok("SignupLinkSms announces a send the server accepted, before its own re-read", /announceSignupLinkSent\(leadId\);/.test(smsPanel) && smsPanel.indexOf("announceSignupLinkSent(leadId);") > smsPanel.indexOf("setSent(result);") && smsPanel.indexOf("announceSignupLinkSent(leadId);") < smsPanel.indexOf("onSent?.(result);"));
  ok("…and never on a refusal", smsPanel.indexOf("announceSignupLinkSent(leadId);") < smsPanel.indexOf("} catch (err) {", smsPanel.indexOf("async function send(")));
  ok("…prints the stuck sentence with the step and the minutes from the server's clock", /app\.salesSignupProgress\.stuck/.test(comp) && /stuckForMs \/ 60000/.test(comp) && /data-testid="signup-progress-stuck"/.test(comp));
  ok("…and the card talking point inline once past 'opened'", /app\.salesSignupProgress\.cardPoint/.test(comp) && /reached >= 2/.test(comp));
  const lead = decomment(read("app/sales/leads/[id]/page.js"));
  ok("the lead panel mounts it beside the signup-link text", /<SignupProgress leadId=\{id\} \/>/.test(lead));
  const next = decomment(read("app/components/sales/NextSteps.js"));
  ok("the console's current card (NextSteps) mounts it with the call's lead", /<SignupProgress leadId=\{leadId\} \/>/.test(next));
  for (const key of ["app.salesSignupProgress.heading", "app.salesSignupProgress.stuck", "app.salesSignupProgress.cardPoint", "app.salesSignupProgress.cardPointLabel", "app.salesSignupProgress.done", "app.salesSignupProgress.unreachable", ...SIGNUP_STEPS.map((s) => s.labelKey)]) {
    for (const lang of Object.keys(APP_MESSAGES)) {
      ok(`${key} exists in ${lang}`, typeof APP_MESSAGES[lang][key] === "string" && APP_MESSAGES[lang][key].length > 0);
    }
    ok(`${key} keeps its placeholders in every language`, (() => {
      const en = APP_MESSAGES.en[key].match(/\{[a-z]+\}/g) || [];
      return Object.keys(APP_MESSAGES).every((lang) => en.every((ph) => APP_MESSAGES[lang][key].includes(ph)));
    })());
  }
  // Signup has taken no card since 2026-09-24 (TRIAL_CARD_REQUIRED = false):
  // the rep's answer to "do I need a card?" is no, in every language.
  ok("the English card point says there is no card", /Signup takes no card/.test(APP_MESSAGES.en["app.salesSignupProgress.cardPoint"]) && /14 days are free/.test(APP_MESSAGES.en["app.salesSignupProgress.cardPoint"]));
  ok("…and no language still promises to cancel a card-backed trial", Object.values(APP_MESSAGES).every((m) => !/cancel|annuler|cancelar|скасув|ਰੱਦ|mag-cancel|kündigen|取消|annullare/i.test(m["app.salesSignupProgress.cardPoint"] || "")));
  ok(`${LANG_COUNT} languages`, Object.keys(APP_MESSAGES).length === LANGUAGE_CODES.length);
  const schema = read("prisma/schema.prisma");
  const model = schema.slice(schema.indexOf("model SalesSignupProgress {"));
  for (const col of ["token", "leadId", "salesRepId", "linkSentAt", "openedAt", "companyAt", "planAt", "companyId", "cardAt", "completedAt"]) {
    ok(`SalesSignupProgress.${col} is in the schema`, new RegExp(`\\n  ${col}\\s+\\S+`).test(model));
  }
  ok("…the token is unique", /token String @unique/.test(model));
  const pkg = JSON.parse(read("package.json"));
  ok("package.json has check:signup-progress and check:all runs it", typeof pkg.scripts["check:signup-progress"] === "string" && /check:signup-progress/.test(pkg.scripts["check:all"]));
}

// ═══════════════════════════════════════════════════════════════════════════
// ── The one-screen signup (2026-09-29): tracked through the welcome flow ──
{
  const T0 = new Date("2026-09-29T15:00:00Z");
  const min = (n) => new Date(T0.getTime() + n * 60000);
  const row = { linkSentAt: T0, openedAt: min(1), planAt: min(2), companyAt: null, cardAt: null, completedAt: null, companyId: "co" };
  const onFlow = { onboardingStep: "business", personalizedAt: null, signupPriority: null, signupFocus: [], updatedAt: min(3) };
  ok("a card-free company on the welcome questions is drawn with the welcome steps", signupFlowFor(row, onFlow) === "welcome");
  const v = signupProgressView(row, min(4), onFlow);
  ok("…Link sent, Opened, Free trial started, Business details, Priorities picked, Account set up", v.steps.map((s) => s.key).join(",") === "link_sent,opened,account,company,priorities,setup", v.steps.map((s) => s.key).join(","));
  ok("…no Plan chosen or Card entered on it", !v.steps.some((s) => s.key === "plan" || s.key === "card"));
  ok("…the company's creation is 'Free trial started', and business details are NOT inferred from it", v.steps.find((s) => s.key === "account").done && !v.steps.find((s) => s.key === "company").done && v.currentKey === "account");
  ok("…not stuck one minute after the last answer (the company row moved)", !v.stuck);
  ok("…stuck once three minutes pass with nothing moving", signupProgressView(row, min(7), onFlow).stuck);
  const answered = signupProgressView({ ...row, companyAt: min(5) }, min(6), { ...onFlow, onboardingStep: "source", signupPriority: "control", signupFocus: ["scheduling"], updatedAt: min(6) });
  ok("priority and focus answered on the company → 'Priorities picked'", answered.steps.find((s) => s.key === "priorities").done && answered.currentKey === "priorities");
  const done = signupProgressView({ ...row, companyAt: min(5), completedAt: min(9) }, min(20), { ...onFlow, personalizedAt: min(9) });
  ok("personalizedAt → 'Account set up', completed, never stuck", done.completed && done.steps.find((s) => s.key === "setup").done && !done.stuck);
  ok("the view says which flow, so the panel drops the card talking point", done.flow === "welcome" && /progress\.flow !== "welcome"/.test(read("app/components/sales/SignupProgress.js")));
  ok("a company that DID go through checkout keeps the card steps", signupFlowFor({ ...row, cardAt: min(3) }, onFlow) === "checkout" && signupFlowFor(row, { onboardingStep: null }) === "checkout");
  ok("the welcome labels are in every language", WELCOME_SIGNUP_STEPS.every((s) => Object.keys(APP_MESSAGES).every((l) => typeof APP_MESSAGES[l][s.labelKey] === "string")));
  resetDbStub();
  rows.salesSignupProgress.push({ id: "sp-w", token: newLinkToken(), leadId: "l1", salesRepId: "r1", openedAt: null, companyAt: null, planAt: null, companyId: null, completedAt: null });
  await stampSignupPlanByToken({ client: db, token: rows.salesSignupProgress[0].token, companyId: "co", now: T0, welcome: true });
  ok("the one-screen press stamps 'Free trial started' without inventing 'Business details'", rows.salesSignupProgress[0].planAt && !rows.salesSignupProgress[0].companyAt);
  await stampSignupWelcomeDoneByCompany({ client: db, companyId: "co", now: min(9) });
  ok("finishing the welcome questions stamps completedAt, and no card", rows.salesSignupProgress[0].completedAt && !rows.salesSignupProgress[0].cardAt);
  ok("the companies route passes the flow; setup and 'carry on' stamp the finish", /welcome: welcomeFlow \}/.test(read("app/api/companies/route.js")) && /stampSignupWelcomeDoneByCompany\(/.test(read("app/api/signup/setup/route.js")) && /stampSignupWelcomeDoneByCompany\(/.test(read("app/api/signup/personalize/route.js")));
}

console.log(`\n${pass} passed, ${failures.length} failed`);
if (failures.length) {
  console.log(failures.map((f) => `  - ${f}`).join("\n"));
  process.exit(1);
}
