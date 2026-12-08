// scripts/check-setup-steps.mjs
//
//   npm run check:setup-steps
//
// The dashboard's "Additional set-up steps" card (lib/setupSteps.js).
//
// ══ What is EXECUTED ═══════════════════════════════════════════════════════
//
//   1. stepsFor() against fixtures. A snapshot with nothing in it leaves all
//      eleven steps undone; each signal, set on its own, flips exactly ITS
//      step and no other; a dismissed key hides its step and an unknown key
//      is dropped; a done step is removed from what the card shows; an absent
//      or null signal (the import column before `prisma generate`) is NOT
//      done; a signal that throws is not done. The owner's rule — removed when
//      measured, never ticked — lives in these assertions.
//      The team row (moved here from onboarding on 2026-09-18) adds a third
//      way off the card, `applies`: "it's just me" while the owner is the only
//      person on the roster, or a plan with no seat left. An absent signal
//      APPLIES — a row must never vanish because a read did not run.
//   2. withSetupParam(): the query lands BEFORE the fragment, or both halves
//      of every link die at once (see the function's comment).
//
// ══ What is read from source, and why that is enough here ════════════════
//
//   3. Every href's `#anchor` names an id that exists in the target page —
//      the difference between "takes them to that section" and "opens the
//      page". A link to /app/jobs/import with no page behind it fails too.
//   4. Every target page imports AND renders <BackToHome />.
//   5. The routes are gated (`user:manage`, the same rule the settings screens
//      they lead to enforce) and write only to the caller's own company. The
//      handlers use the shared helpers whose refusals are executed elsewhere
//      (scripts/check-ungated-routes.mjs, check-tenant-scope.mjs); what this
//      file asserts is that THESE two files go through them.
//   6. The dashboard draws the card behind the same gate, under the
//      onboarding card — and hosts the Add Employee popup on the team row,
//      re-reading the list from the server when the popup reports an
//      addition rather than striking the row off itself. The onboarding card
//      no longer carries the row or the popup.
//   7. Every app.setup.* key the card, the link and the step titles ask for
//      exists in all nine language blocks.
//
// Run: node --import ./scripts/alias-loader.mjs scripts/check-setup-steps.mjs

import { readFileSync, existsSync } from "node:fs";
import {
  SETUP_STEPS,
  SETUP_STEP_KEYS,
  stepsFor,
  remainingSteps,
  normaliseDismissed,
  withSetupParam,
  isUntouchedStandardAddOn,
  setupProgress,
  QUOTE_COVERAGE_MIN,
} from "@/lib/setupSteps";
import { APP_MESSAGES } from "@/app/i18n/appMessages";

import { LANGUAGE_CODES } from "@/app/i18n/languages";
// The offered languages' own count. Every literal this replaced was correct on
// the day it was written and wrong on the day a language was added, and it
// failed as though a language were MISSING.
const LANG_COUNT = LANGUAGE_CODES.length;

let pass = 0;
const failures = [];
const ok = (label, condition, detail) => {
  if (condition) {
    pass += 1;
    console.log(`  ok   ${label}`);
  } else {
    failures.push(`${label}${detail !== undefined ? ` — got ${detail}` : ""}`);
    console.log(`  FAIL ${label}${detail !== undefined ? ` — got ${detail}` : ""}`);
  }
};
const source = (p) => readFileSync(p, "utf8");
const stripComments = (s) =>
  s.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/^\s*\/\/.*$/gm, " ");

// ═══════════════════════════════════════════════════════════════════════════
console.log("\n1. stepsFor(), executed\n");

const EXPECTED_KEYS = [
  "team",
  // 2026-09-24: "Confirm what you quote", for a company whose trade FieldQuo
  // has no full service list for — second, because every quote is built from
  // its answer.
  "confirm_services",
  "overhead",
  // 2026-09-29: the owner's "ask the company" — the job count every quote's
  // overhead divides by, and the pay rates its labour is costed at.
  "job_capacity",
  "pay_rates",
  // 2026-10-05: the painting quote's access equipment — the company's rental
  // rates, "we own this", or a yes to FieldQuo's defaults. Painting only.
  "access_rates",
  "payment_schedule",
  // The client proposal's four (2026-09-21, client mockup §2), in the
  // mockup's position: after the payment schedule.
  "story",
  "gallery",
  "documents",
  "google_reviews",
  "quote_process",
  "ai_credits",
  "instant_quotes",
  "availability",
  "materials",
  "add_ons",
  "import_jobs",
  // 2026-09-24: the signup asks "Do you have a website?" — a no (or no
  // answer) puts this row on the card until the builder's site is published.
  "website",
];
ok(
  "the team row, confirm-services, the ten in the owner's order, the proposal's four after the payment schedule, and the website last",
  JSON.stringify(SETUP_STEP_KEYS) === JSON.stringify(EXPECTED_KEYS),
  SETUP_STEP_KEYS.join(","),
);

const EMPTY = {
  dismissed: null,
  overheadFixedCosts: 0,
  overheadSalaries: 0,
  overheadDebts: 0,
  overheadAssets: 0,
  paymentScheduleStages: 0,
  enabledCategories: [],
  aiCreditCents: 0,
  aiCreditBundle: false,
  instantQuotesEnabled: 0,
  bookableScheduleRows: 0,
  materialRecipeSettings: 0,
  products: [],
  historicalImports: 0,
  // The owner alone on the roster, nothing pending, an ordinary plan, no
  // "it's just me" claim: the team row is undone and applies.
  activeMembers: 1,
  pendingInvites: 0,
  seatLimit: 6,
  worksAlone: false,
  // The proposal's four signals, all "nothing yet".
  storySet: false,
  galleryPairs: 0,
  clientDocuments: 0,
  googleReviewsConnected: false,
  approvedTestimonials: 0,
  // The website row: no site of their own on record, nothing published.
  hasOwnWebsite: false,
  sitePublished: false,
  // "Confirm what you quote": no catalogue trade switched on (so nothing
  // seeded to quote from — the row applies), and never confirmed.
  quoteCoverage: [],
  servicesConfirmed: false,
  // No job count, nobody on the payroll.
  jobCapacitySet: false,
  workersActive: 0,
  workersUnrated: 0,
};
const TOTAL = EXPECTED_KEYS.length;

// ── "Create your website" — the one row the signup's answer decides ────────
{
  const row = (snap) => stepsFor({ ...EMPTY, ...snap }).find((s) => s.key === "website");
  ok("website: said No (or never answered) → on the card", row({}).applies === true && row({}).done === false);
  ok("website: said Yes / an address on file → the row does not apply", row({ hasOwnWebsite: true }).applies === false);
  ok("website: published through the builder → done", row({ sitePublished: true }).done === true);
  ok("website: only a real true publishes — 'true', 1, null do not", ["true", 1, null, undefined].every((v) => row({ sitePublished: v }).done === false));
  ok("website: an absent or malformed answer APPLIES (never removes the row)", [undefined, null, "yes", 1].every((v) => row({ hasOwnWebsite: v }).applies === true));
  const snap = source("lib/setupStepsSnapshot.js");
  ok("website: the snapshot reads the signup's answer, the address and the builder's published flag",
    /hasWebsite: true/.test(snap) && /website: true/.test(snap) && /site: \{ select: \{ published: true \} \}/.test(snap) &&
      /hasOwnWebsite: company\.hasWebsite === true \|\| Boolean/.test(snap) && /sitePublished: company\.site\?\.published === true/.test(snap));
}

// ── "Confirm what you quote" — applies to a thin trade, done when confirmed ─
{
  const row = (snap) => stepsFor({ ...EMPTY, ...snap }).find((s) => s.key === "confirm_services");
  const rich = { key: "plumbing", ownSeed: true, installed: 101 };
  ok("confirm: QUOTE_COVERAGE_MIN is ten (the smallest hand-authored seed, snow_removal)", QUOTE_COVERAGE_MIN === 10);
  ok("confirm: a trade fully seeded → the row does not apply", row({ quoteCoverage: [rich] }).applies === false);
  ok("confirm: exactly QUOTE_COVERAGE_MIN installed is enough", row({ quoteCoverage: [{ key: "snow_removal", ownSeed: true, installed: 10 }] }).applies === false);
  ok("confirm: one short of it applies (a seeded trade whose seeding half-failed)", row({ quoteCoverage: [{ key: "snow_removal", ownSeed: true, installed: 9 }] }).applies === true);
  ok("confirm: a trade with NO seed file applies however many tagged rows it holds", row({ quoteCoverage: [{ key: "commercial_cleaning", ownSeed: false, installed: 25 }] }).applies === true);
  ok("confirm: one thin trade among rich ones applies", row({ quoteCoverage: [rich, { key: "well_water", ownSeed: false, installed: 0 }] }).applies === true);
  ok("confirm: no catalogue trade at all (the 'Other' signup) applies", row({ quoteCoverage: [] }).applies === true);
  ok("confirm: an absent or malformed coverage APPLIES (never removes the row)", [undefined, null, "lots", 3, {}].every((v) => row({ quoteCoverage: v }).applies === true));
  ok("confirm: garbage inside the list applies", row({ quoteCoverage: [null] }).applies === true && row({ quoteCoverage: [{ key: "plumbing", ownSeed: "yes", installed: 101 }] }).applies === true && row({ quoteCoverage: [{ key: "plumbing", ownSeed: true, installed: "many" }] }).applies === true);
  ok("confirm: done only on a real true", row({ servicesConfirmed: true }).done === true && ["true", 1, null, undefined, new Date()].every((v) => row({ servicesConfirmed: v }).done === false));
  ok("confirm: a confirmed company is off the card even while its trade stays thin", !remainingSteps(stepsFor({ ...EMPTY, servicesConfirmed: true })).some((x) => x.key === "confirm_services"));
  ok("confirm: a rich company is off the card without confirming, and out of the progress total", !remainingSteps(stepsFor({ ...EMPTY, quoteCoverage: [rich] })).some((x) => x.key === "confirm_services") && setupProgress(stepsFor({ ...EMPTY, quoteCoverage: [rich] })).total === TOTAL - 1);
  const snap = stripComments(source("lib/setupStepsSnapshot.js"));
  ok("confirm: the snapshot reads the stamp, the enabled trades and the held seed keys",
    /servicesConfirmedAt: true/.test(snap) && /servicesConfirmed: company\.servicesConfirmedAt instanceof Date/.test(snap) &&
      /seedKey: true/.test(snap) && /tradeCoverage\(key, products\.map\(\(p\) => p\.seedKey\)/.test(snap) && /tradeEntry\(k\)/.test(snap));
  const route = stripComments(source("app/api/settings/products/confirm-services/route.js"));
  ok("confirm: the route stamps the column once (only where it is still null)", /servicesConfirmedAt: null \}, data: \{ servicesConfirmedAt: new Date\(\) \}/.test(route.replace(/\s+/g, " ")));
  ok("confirm: the route writes through the seeder's own createSeededServices", /createSeededServices\(\{/.test(route) && !/db\.product\.create/.test(route));
  ok("confirm: POST requires user:manage unconditionally; GET lets impersonation look", (route.match(/requirePermission\(member\.role, "user:manage"\)/g) || []).length === 2 && (route.match(/if \(!member\.impersonation\)/g) || []).length === 1);
  ok("confirm: POST refuses unknown keys BEFORE writing (restore, create or archive)", route.indexOf("plan.unknown.length") > 0 && ["createSeededServices({", "data: { active: true }", "data: { active: false }"].every((w) => route.indexOf(w) > route.indexOf("plan.unknown.length")));
  ok("confirm: the browser sends keys, never a price", !/unitPrice|price:/.test(stripComments(source("app/app/settings/services/ConfirmServices.js")).match(/body: \{[^}]*\}/)?.[0] || "x") && /body: \{ seedKeys: add, removeSeedKeys: remove \}/.test(stripComments(source("app/app/settings/services/ConfirmServices.js"))));
  // "Review the services we added for you (N)" — the owner, 2026-09-25: "they
  // might not do it — it is loaded by default, so if it is loaded by default
  // it should say so." Every company signup seeded, full list or not.
  {
    const plumber = { quoteCoverage: [rich], signupSeededServices: 101 };
    const r = row(plumber);
    ok("confirm: a seeded plumber (101 services, full list) now sees the step", r.applies === true && r.done === false &&
      remainingSteps(stepsFor({ ...EMPTY, ...plumber })).some((x) => x.key === "confirm_services"));
    ok("confirm: …titled 'Review the services we added for you (101)'",
      r.titleKey === "app.setup.step.confirm_services_seeded" && r.titleParams?.n === 101 && r.title === "Review the services we added for you ({n})");
    ok("confirm: …and counted in the progress total", setupProgress(stepsFor({ ...EMPTY, ...plumber })).total === TOTAL);
    ok("confirm: the seeded plumber, confirmed → done and off the card", row({ ...plumber, servicesConfirmed: true }).done === true &&
      !remainingSteps(stepsFor({ ...EMPTY, ...plumber, servicesConfirmed: true })).some((x) => x.key === "confirm_services"));
    ok("confirm: the seeded plumber, 'Done, hide' → off the card, not counted done",
      !remainingSteps(stepsFor({ ...EMPTY, ...plumber, dismissed: ["confirm_services"] })).some((x) => x.key === "confirm_services") &&
      row({ ...plumber, dismissed: ["confirm_services"] }).done === false);
    ok("confirm: a full list with NO seeded rows → the step does not apply",
      [0, undefined, null, -3, 2.5, "42", {}].every((v) => row({ quoteCoverage: [rich], signupSeededServices: v }).applies === false));
    ok("confirm: a thin or missing list keeps 'Confirm what you quote', seeded rows or not",
      [0, 1, 40, undefined].every((v) => {
        const t = row({ quoteCoverage: [{ key: "caulking_sealants", ownSeed: false, installed: 1 }], signupSeededServices: v });
        return t.applies === true && t.titleKey === "app.setup.step.confirm_services" && t.titleParams === null;
      }) && row({ signupSeededServices: 12 }).titleKey === "app.setup.step.confirm_services");
  }
  ok("confirm: every other step has no title params", stepsFor({ ...EMPTY, signupSeededServices: 9 }).filter((s) => s.key !== "confirm_services").every((s) => s.titleParams === null));
  ok("confirm: the snapshot counts signup's rows from the company's and the rows' creation times",
    /createdAt: true,\s*\},/.test(snap) && /seedKey: true, createdAt: true/.test(snap) && /signupSeededServices: signupSeededRows\(products, company\.createdAt\)\.length/.test(snap));
  // Three since the 2026-09-29 checklist redesign: the dialog title, the
  // link's label, and one `labelled()` that names every drawn row (the
  // highlighted next step and the rest alike). What matters is that no title
  // is drawn WITHOUT its figures, so the bare two-argument form must be absent.
  ok("confirm: the card, the dialog title and the email pass the figures", (source("app/components/dashboard/SetupSteps.js").match(/t\(step\.titleKey, step\.title, step\.titleParams \|\| undefined\)/g) || []).length === 3 &&
    !/t\(step\.titleKey, step\.title\)/.test(source("app/components/dashboard/SetupSteps.js")) &&
    /fill\(t\(step\.titleKey \|\| `app\.setup\.step\.\$\{step\.key\}`, step\.title \|\| step\.key\), step\.titleParams \|\| \{\}\)/.test(source("lib/email/onboardingNextStepsEmail.js")));
  {
    const langs = Object.keys(APP_MESSAGES);
    const bad = langs.filter((code) => !String(APP_MESSAGES[code]?.["app.setup.step.confirm_services_seeded"] || "").includes("{n}"));
    ok("confirm: the reworded title is in all nine languages with its {n}", bad.length === 0, bad.join(","));
    ok("confirm: its English matches the step's fallback", APP_MESSAGES.en["app.setup.step.confirm_services_seeded"] === "Review the services we added for you ({n})");
  }
  ok("confirm: the dialog renders the page's own screen", /confirm_services: \{[\s\S]{0,200}<ConfirmServices compact onChanged=\{onChanged\} \/>/.test(source("app/components/dashboard/stepPanels.js")));
  ok("confirm: 'Add my own service' is the catalogue's own form", /import ProductFormModal from "@\/app\/app\/settings\/products\/ProductFormModal"/.test(source("app/app/settings/services/ConfirmServices.js")) && /<ProductFormModal/.test(source("app/app/settings/products/ProductCatalogue.js")));
  const schema = source("prisma/schema.prisma");
  ok("confirm: Company.servicesConfirmedAt DateTime? exists in the schema", /^\s*servicesConfirmedAt\s+DateTime\?/m.test(schema));
}

{
  const steps = stepsFor(EMPTY);
  ok("an empty company has every step undone", steps.every((s) => !s.done && !s.dismissed && s.applies === true));
  ok("…and every one on the card", remainingSteps(steps).length === TOTAL);
  ok("a snapshot with NOTHING in it (every signal absent) is also all-undone", stepsFor({}).every((s) => !s.done));
  ok("…and every step APPLIES — absence never removes a row", stepsFor({}).every((s) => s.applies === true));
  ok("a null snapshot does not throw", (() => { try { return stepsFor(undefined).length === TOTAL && stepsFor(null).length === TOTAL; } catch { return false; } })());
}

// Each signal on its own flips exactly one step. The table is the contract:
// a new signal that flips two steps, or none, fails here.
const FLIPS = [
  ["overheadFixedCosts", 1, "overhead"],
  ["overheadSalaries", 1, "overhead"],
  ["overheadDebts", 1, "overhead"],
  ["overheadAssets", 1, "overhead"],
  ["paymentScheduleStages", 1, "payment_schedule"],
  ["enabledCategories", [{ processSteps: [{ title: "Prep", body: "Mask and sand" }] }], "quote_process"],
  ["enabledCategories", [{ includedItems: ["Two coats"] }], "quote_process"],
  ["enabledCategories", [{ scopeDescription: "Full refinish" }], "quote_process"],
  ["aiCreditCents", 500, "ai_credits"],
  ["aiCreditBundle", true, "ai_credits"],
  ["instantQuotesEnabled", 1, "instant_quotes"],
  ["bookableScheduleRows", 1, "availability"],
  ["materialRecipeSettings", 1, "materials"],
  ["enabledCategories", [{ rates: { perDoor: 120 } }], "materials"],
  ["products", [{ name: "Site clean-up", unitPrice: 150, active: true }], "add_ons"],
  ["historicalImports", 3, "import_jobs"],
  ["activeMembers", 2, "team"],
  ["pendingInvites", 1, "team"],
  ["storySet", true, "story"],
  ["galleryPairs", 1, "gallery"],
  ["clientDocuments", 1, "documents"],
  ["googleReviewsConnected", true, "google_reviews"],
  ["approvedTestimonials", 2, "google_reviews"],
  ["servicesConfirmed", true, "confirm_services"],
  ["jobCapacitySet", true, "job_capacity"],
  ["workersActive", 2, "pay_rates"],
];
for (const [field, value, expectKey] of FLIPS) {
  const steps = stepsFor({ ...EMPTY, [field]: value });
  const done = steps.filter((s) => s.done).map((s) => s.key);
  ok(
    `${field}=${JSON.stringify(value).slice(0, 40)} flips only "${expectKey}"`,
    done.length === 1 && done[0] === expectKey,
    done.join(",") || "nothing",
  );
}

// The two costing rows (2026-09-29): a half-answer is not an answer.
{
  const row = (snap, key) => stepsFor({ ...EMPTY, ...snap }).find((s) => s.key === key);
  ok("job_capacity: only a real true is done — 'true', 1, null are not", ["true", 1, null, undefined].every((v) => row({ jobCapacitySet: v }, "job_capacity").done === false));
  ok("pay_rates: two on the payroll, one with no rate → not done", row({ workersActive: 2, workersUnrated: 1 }, "pay_rates").done === false);
  ok("pay_rates: nobody on the payroll → not done (nobody a quote could be assigned to)", row({ workersActive: 0, workersUnrated: 0 }, "pay_rates").done === false);
  ok("pay_rates: an unmeasured unrated count is not 'none unrated'", row({ workersActive: 2, workersUnrated: null }, "pay_rates").done === false);
  const snap = stripComments(source("lib/setupStepsSnapshot.js"));
  ok("snapshot: both capacity columns, and the Workers page's own missing-rate test",
    /jobsPerWeekCapacity: true, jobsPerMonthCapacity: true/.test(snap) &&
      /db\.worker\.count\(\{ where: \{ companyId, active: true, hourlyRate: null \} \}\)/.test(snap));
}

// The signals that must NOT count, each for a stated reason.
{
  // The proposal rows: a string "true" is not a story set (the snapshot
  // trims and tests the column itself); an expired document is already
  // excluded by the snapshot's count, so 0 here is the only honest answer.
  ok("storySet=\"true\" (a string) is not done", !stepsFor({ ...EMPTY, storySet: "true" }).find((x) => x.key === "story").done);
  ok("galleryPairs=\"3\" counts, galleryPairs=\"lots\" does not", stepsFor({ ...EMPTY, galleryPairs: "3" }).find((x) => x.key === "gallery").done && !stepsFor({ ...EMPTY, galleryPairs: "lots" }).find((x) => x.key === "gallery").done);
  ok("clientDocuments=0 (every document expired) is not done", !stepsFor({ ...EMPTY, clientDocuments: 0 }).find((x) => x.key === "documents").done);
  let s = stepsFor({ ...EMPTY, enabledCategories: [{ processSteps: [], includedItems: [], scopeDescription: "  ", rates: null }] });
  ok("empty wording overrides are not a review", !s.find((x) => x.key === "quote_process").done);
  ok("a null rate card is not a saved override", !s.find((x) => x.key === "materials").done);

  s = stepsFor({ ...EMPTY, products: [{ name: "Soft-Close Hinges", unitPrice: 35, active: true }] });
  ok("a seeded standard add-on, untouched, does not count as reviewed", !s.find((x) => x.key === "add_ons").done);
  s = stepsFor({ ...EMPTY, products: [{ name: "Soft-Close Hinges", unitPrice: 40, active: true }] });
  ok("…the same add-on REPRICED does", s.find((x) => x.key === "add_ons").done);
  s = stepsFor({ ...EMPTY, products: [{ name: "Soft-Close Hinges", unitPrice: 35, active: false }] });
  ok("…and switched off does", s.find((x) => x.key === "add_ons").done);
  ok("isUntouchedStandardAddOn is false for a name not in the catalogue", !isUntouchedStandardAddOn({ name: "Nothing like this", unitPrice: 35 }));

  s = stepsFor({ ...EMPTY, historicalImports: null });
  ok("historicalImports=null (column not generated yet) is NOT done — absence is not a statement", !s.find((x) => x.key === "import_jobs").done);

  s = stepsFor({ ...EMPTY, aiCreditCents: -200 });
  ok("a negative AI balance is not credit", !s.find((x) => x.key === "ai_credits").done);

  s = stepsFor({ ...EMPTY, aiCreditCents: "lots" });
  ok("a non-numeric signal is not done", !s.find((x) => x.key === "ai_credits").done);

  // The team row: the owner alone is not a team, however many seats the
  // plan has; a deactivated member is counted by the snapshot's own query
  // (active: true), so here it simply is not in activeMembers.
  s = stepsFor({ ...EMPTY, activeMembers: 1, pendingInvites: 0, seatLimit: 20 });
  ok("one member and no invites is not a team, whatever the plan allows", !s.find((x) => x.key === "team").done);
  s = stepsFor({ ...EMPTY, activeMembers: 0, pendingInvites: 0 });
  ok("no members at all (a read that returned nothing) is not done", !s.find((x) => x.key === "team").done);

  // A signal that throws inside doneWhen must land as "not done", not crash
  // the route. Simulated with a getter that throws.
  const hostile = { ...EMPTY };
  Object.defineProperty(hostile, "paymentScheduleStages", { get() { throw new Error("boom"); } });
  let threw = false;
  let hostileSteps = [];
  try { hostileSteps = stepsFor(hostile); } catch { threw = true; }
  ok("a throwing signal does not take the card down", !threw && hostileSteps.length === TOTAL);
  ok("…and its step is not done", !hostileSteps.find((x) => x.key === "payment_schedule")?.done);
}

// Dismissed hides; done removes; both are reported.
{
  const steps = stepsFor({ ...EMPTY, dismissed: ["import_jobs", "bogus", "import_jobs"], overheadAssets: 2 });
  const importJobs = steps.find((s) => s.key === "import_jobs");
  const overhead = steps.find((s) => s.key === "overhead");
  ok("a dismissed step is still returned, flagged dismissed", importJobs && importJobs.dismissed === true && importJobs.done === false);
  ok("a done step is still returned, flagged done", overhead && overhead.done === true);
  const shown = remainingSteps(steps).map((s) => s.key);
  ok("the card shows neither the dismissed nor the done step", !shown.includes("import_jobs") && !shown.includes("overhead"));
  ok("…and shows all the others", shown.length === TOTAL - 2, shown.length);
  ok("normaliseDismissed drops unknown keys and duplicates", JSON.stringify(normaliseDismissed(["import_jobs", "bogus", "import_jobs", 7, null])) === JSON.stringify(["import_jobs"]));
  ok("normaliseDismissed of garbage is []", normaliseDismissed("import_jobs").length === 0 && normaliseDismissed(null).length === 0);
  ok("done beats dismissed: a step both done and dismissed is simply gone", remainingSteps(stepsFor({ ...EMPTY, dismissed: ["overhead"], overheadDebts: 1 })).length === TOTAL - 1);
  ok("…and \"team\" is a key the dismiss route accepts", normaliseDismissed(["team"]).length === 1);
}

// ═══════════════════════════════════════════════════════════════════════════
console.log("\n1b. The team row: applies, or does not — the onboarding step's own rules\n");

// The third way off the card. Executed, because every one of these used to be
// a branch in lib/onboarding.js that a one-person shop depended on, and a
// regex over the source passes on the version that forgets the claim.
{
  const team = (snap) => stepsFor({ ...EMPTY, ...snap }).find((x) => x.key === "team");
  const shown = (snap) => remainingSteps(stepsFor({ ...EMPTY, ...snap })).some((x) => x.key === "team");

  // "It's just me — no crew right now", ticked in Team Settings.
  let t = team({ worksAlone: true, activeMembers: 1 });
  ok("worksAlone with only the owner on the roster: the row does not apply", t.applies === false && t.done === false && t.dismissed === false);
  ok("…and is off the card", !shown({ worksAlone: true, activeMembers: 1 }));
  ok("…without taking any other row with it", remainingSteps(stepsFor({ ...EMPTY, worksAlone: true })).length === TOTAL - 1);
  // The roster is the fact, the checkbox is the claim: an invite makes the
  // claim stop applying, and the row is then simply done.
  t = team({ worksAlone: true, activeMembers: 2 });
  ok("worksAlone but a second member: the row applies, and is done", t.applies === true && t.done === true);
  t = team({ worksAlone: true, activeMembers: 1, pendingInvites: 1 });
  ok("worksAlone but a pending invitation: the seat is spoken for, so the same", t.applies === true && t.done === true);
  ok("…off the card either way", !shown({ worksAlone: true, activeMembers: 2 }) && !shown({ worksAlone: true, pendingInvites: 1 }));

  // No seat left to put anybody in.
  t = team({ seatLimit: 1, activeMembers: 1 });
  ok("a one-seat plan with the owner in it: nowhere to put anybody, does not apply", t.applies === false && !shown({ seatLimit: 1, activeMembers: 1 }));
  t = team({ seatLimit: 6, activeMembers: 1 });
  ok("a six-headcount plan with one used: applies", t.applies === true && shown({ seatLimit: 6, activeMembers: 1 }));
  t = team({ seatLimit: null, activeMembers: 1 });
  ok("no cap (legacy unlimited plan): applies", t.applies === true);
  t = team({ seatLimit: 2, activeMembers: 2 });
  ok("a full plan with two people in it is DONE, not merely inapplicable", t.done === true);

  // Absence is not a statement, in either direction.
  t = team({ worksAlone: undefined, seatLimit: undefined, activeMembers: undefined, pendingInvites: undefined });
  ok("every team signal absent: not done, and applies", t.done === false && t.applies === true);
  t = team({ worksAlone: "yes", seatLimit: "many" });
  ok("garbage signals: not done, and applies", t.done === false && t.applies === true);
  const hostile = { ...EMPTY };
  Object.defineProperty(hostile, "worksAlone", { get() { throw new Error("boom"); } });
  let threw = false;
  let hs = null;
  try { hs = stepsFor(hostile).find((x) => x.key === "team"); } catch { threw = true; }
  ok("a throwing applies-signal does not take the card down, and the row applies", !threw && hs?.applies === true);

  // A hand-hidden team row stays hidden — the hide button is the honest
  // answer for "I have a crew but they are not going to use FieldQuo".
  ok("dismissed applies to the team row like any other", !shown({ dismissed: ["team"] }));
}

// ═══════════════════════════════════════════════════════════════════════════
console.log("\n2. The link carries ?from=setup before the #anchor\n");

ok("path#hash → path?from=setup#hash", withSetupParam("/app/settings/overhead#fixed-costs") === "/app/settings/overhead?from=setup#fixed-costs");
ok("path → path?from=setup", withSetupParam("/app/jobs/import") === "/app/jobs/import?from=setup");
ok("path?x=1#h → path?x=1&from=setup#h", withSetupParam("/app/x?x=1#h") === "/app/x?x=1&from=setup#h");
for (const s of stepsFor(EMPTY)) {
  ok(`${s.key}: href is ${s.href}`, /\?(?:[^#]*&)?from=setup(?:#|$)/.test(s.href) && !/#.*\?/.test(s.href), s.href);
}

// ═══════════════════════════════════════════════════════════════════════════
console.log("\n3. Every anchor names an id in the target page\n");

// Six of the targets are a frame around an editor that lives beside the
// page, because the home page's set-up dialogs render the same editor
// (2026-09-21, the owner: "a pop window instead of redirecting"). The anchor
// ids and the "Back to home" link are in the editor, so that is the file
// these sections read for them.
const PAGE_BODY = {
  "app/app/settings/services/page.js": "app/app/settings/services/ServicesEditor.js",
  // The Google Business Profile card carries the #google-business anchor;
  // the Reviews page is the frame around it.
  "app/app/settings/reviews/page.js": "app/app/settings/reviews/GoogleBusiness.js",
  "app/app/settings/material-costs/page.js": "app/app/settings/material-costs/MaterialCostsEditor.js",
  "app/app/settings/products/page.js": "app/app/settings/products/ProductCatalogue.js",
  "app/app/settings/availability/page.js": "app/app/settings/availability/AvailabilityEditor.js",
  "app/app/settings/email-templates/page.js": "app/app/settings/email-templates/EmailTemplatesManager.js",
  "app/app/jobs/import/page.js": "app/app/jobs/import/PastJobsEntry.js",
  "app/app/settings/ai-credit/page.js": "app/app/settings/ai-credit/AiCreditCard.js",
  // "Confirm what you quote" — the screen beside the page frame.
  "app/app/settings/services/confirm/page.js": "app/app/settings/services/ConfirmServices.js",
};

// Anchors drawn by a component the page body mounts, not by the body itself.
const ANCHOR_BODY = {
  "equipment-access": "app/app/settings/services/PaintHeightPrepSettings.js",
};

function pageFileFor(href) {
  const path = href.split(/[?#]/)[0];
  const page = `app${path}/page.js`;
  return PAGE_BODY[page] || page;
}

const TARGET_PAGES = new Map();
for (const step of SETUP_STEPS) {
  const file = pageFileFor(step.href);
  TARGET_PAGES.set(file, step.key);
  const exists = existsSync(file);
  ok(`${step.key}: ${file} exists`, exists);
  if (!exists) continue;
  const src = stripComments(source(file));
  const anchor = step.href.includes("#") ? step.href.split("#")[1] : null;
  if (!anchor) {
    ok(`${step.key}: no anchor — the page IS the section`, true);
    continue;
  }
  // id="anchor", or id={cond ? "anchor" : undefined} — the id must be the
  // thing being assigned, not a string that merely appears somewhere.
  const re = new RegExp(`\\bid=(?:"${anchor}"|\\{[^}]{0,80}"${anchor}"[^}]*\\})`);
  // A section a component on the page draws (the painting card's Equipment &
  // access, PaintHeightPrepSettings) carries its own id; the page body must
  // then mount that component.
  const sectionFile = ANCHOR_BODY[anchor];
  if (sectionFile) {
    const mounted = new RegExp(`<${sectionFile.split("/").pop().replace(/\.js$/, "")}\\b`).test(src);
    // Its Section helper renders <div id={id}>, so the anchor is the id prop it is handed.
    const sectionSrc = stripComments(source(sectionFile));
    ok(`${step.key}: #${anchor} is an id in ${sectionFile}, which ${file} mounts`, mounted && new RegExp(`\\bid="${anchor}"`).test(sectionSrc) && /<div id=\{id\}/.test(sectionSrc));
    continue;
  }
  ok(`${step.key}: #${anchor} is an id in ${file}`, re.test(src));
}

// The services page: the wording panel is collapsed by default, so the anchor
// alone would land on a closed heading. The fragment has to open it.
{
  // The editor lives in ServicesEditor.js (the home page's set-up dialogs
  // render the same one); page.js is the frame around it.
  const src = stripComments(source("app/app/settings/services/ServicesEditor.js"));
  ok("services: #quote-wording opens the wording panel (defaultOpen from the hash)", /window\.location\.hash === "#quote-wording"/.test(src) && /defaultOpen=\{openWording\}/.test(src));
  ok("services: the id is on ONE category, not every card", /id=\{c\.id === firstEnabledId \? "quote-wording" : undefined\}/.test(src));
}

// ═══════════════════════════════════════════════════════════════════════════
console.log("\n4. Every target page renders <BackToHome />\n");

// The link may sit in the page frame or in the editor beside it — either is
// the screen the reader lands on — so both files are read.
for (const [file, key] of TARGET_PAGES) {
  if (!existsSync(file)) {
    ok(`${key}: ${file} imports BackToHome`, false, "file missing");
    continue;
  }
  const page = Object.entries(PAGE_BODY).find(([, body]) => body === file)?.[0];
  const src = stripComments(source(file)) + (page && existsSync(page) ? stripComments(source(page)) : "");
  ok(`${key}: ${file} imports BackToHome`, /import BackToHome from "@\/app\/components\/BackToHome"/.test(src));
  ok(`${key}: …and renders it`, /<BackToHome\s*\/>/.test(src));
}

{
  const src = stripComments(source("app/components/BackToHome.js"));
  ok("BackToHome reads ?from=setup itself", /useSearchParams\(\)/.test(src) && /get\(BACK_TO_HOME_PARAM\) === BACK_TO_HOME_VALUE/.test(src) && /BACK_TO_HOME_PARAM = "from"/.test(src) && /BACK_TO_HOME_VALUE = "setup"/.test(src));
  ok("…renders null otherwise", /if \(!fromSetup\) return null;/.test(src));
  ok("…links to /app", /href="\/app"/.test(src));
  ok("…wraps useSearchParams in Suspense", /<Suspense fallback=\{null\}>/.test(src));
  ok("…scrolls to the fragment once the card exists (pages fetch before they render their sections)", /getElementById\(id\)/.test(src) && /scrollIntoView/.test(src));
  ok("…takes no props (the shared contract)", /export default function BackToHome\(\)/.test(src));
}

// ═══════════════════════════════════════════════════════════════════════════
console.log("\n5. The routes: gated, tenant-scoped, additive\n");

{
  const get = stripComments(source("app/api/setup-steps/route.js"));
  ok("GET goes through memberOrRefusal", /const \{ member, response \} = await memberOrRefusal\(request\);\s*if \(response\) return response;/.test(get));
  ok("GET requires user:manage (impersonation may look)", /requirePermission\(member\.role, "user:manage"\)/.test(get) && /if \(!member\.impersonation\)/.test(get));
  ok("GET reads the caller's company only", /loadSetupSnapshot\(member\.companyId[,)]/.test(get) && !/companyId\s*=\s*body|searchParams\.get\("companyId"\)/.test(get));

  const post = stripComments(source("app/api/setup-steps/dismiss/route.js"));
  ok("POST goes through memberOrRefusal", /const \{ member, response \} = await memberOrRefusal\(request\);\s*if \(response\) return response;/.test(post));
  ok("POST requires user:manage, unconditionally", /requirePermission\(member\.role, "user:manage"\)/.test(post) && !/if \(!member\.impersonation\)/.test(post));
  ok("POST writes only where id = member.companyId", (post.match(/where: \{ id: member\.companyId \}/g) || []).length === 2 && !/body\.companyId|body\?\.companyId/.test(post));
  ok("POST refuses a key outside the catalogue", /SETUP_STEP_KEYS\.includes\(key\)/.test(post) && /status: 400/.test(post));
  ok("POST merges inside a transaction (read + write, never a blind overwrite)", /\$transaction\(async \(tx\)/.test(post) && /normaliseDismissed\(\[\.\.\.\(company\.setupStepsDismissed \|\| \[\]\), key\]\)/.test(post));
  ok("POST never removes a key (additive only)", !/filter\(/.test(post) && !/setupStepsDismissed: \[\]/.test(post) && !/setupStepsDismissed: null/.test(post));

  const snap = stripComments(source("lib/setupStepsSnapshot.js"));
  const scoped = (snap.match(/where: \{ companyId/g) || []).length + (snap.match(/some: \{ companyId, active: true \}/g) || []).length + (snap.match(/where: \{ id: companyId \}/g) || []).length;
  ok("every read in the snapshot is tenant-scoped", scoped >= 15, scoped);
  ok("the snapshot reads the team signals the onboarding step used to (active members, pending invites, plan cap, the works-alone claim)",
    /db\.member\.count\(\{ where: \{ companyId, active: true \} \}\)/.test(snap) &&
      /db\.pendingTeamProfile\.count\(\{ where: \{ companyId \} \}\)/.test(snap) &&
      /seatLimit: subscription\?\.plan\?\.maxUsers \?\? null/.test(snap) &&
      /worksAloneAt: true/.test(snap) && /worksAlone: Boolean\(company\.worksAloneAt\)/.test(snap));
  ok("the import column is read on its own, under try/catch, and reports null (not 0) when absent", /historicalImportedAt: \{ not: null \}/.test(snap) && /return null;/.test(snap));
  ok("the pure file never imports the database", !/@\/lib\/db/.test(source("lib/setupSteps.js")));

  const schema = source("prisma/schema.prisma");
  ok("Company.setupStepsDismissed Json? exists in the schema", /^\s*setupStepsDismissed\s+Json\?/m.test(schema));
}

// ═══════════════════════════════════════════════════════════════════════════
console.log("\n6. The dashboard draws the card behind the same gate\n");

{
  const page = stripComments(source("app/app/page.js"));
  ok("the dashboard imports SetupSteps", /import SetupSteps from "@\/app\/components\/dashboard\/SetupSteps"/.test(page));
  ok("…and gates it on can(role, \"user:manage\")", /const canManageSetup = can\(role, "user:manage"\);/.test(page) && /\{canManageSetup && \(?\s*<SetupSteps[\s/>]/.test(page));
  // (Props allowed since 2026-09-24 — the card carries the "Take the tour"
  // footer once onboarding is done. The gate, not the props, is the claim.)
  const onboardingAt = page.indexOf("<OnboardingProgress");
  const setupAt = page.indexOf("<SetupSteps");
  ok("…under the onboarding card", onboardingAt >= 0 && setupAt >= 0 && onboardingAt < setupAt, `${onboardingAt} then ${setupAt}`);

  const card = stripComments(source("app/components/dashboard/SetupSteps.js"));
  ok("the card shows only what remainingSteps() returns — no tick state", /remainingSteps\(data\?\.steps\)/.test(card) && !/CheckCircle|line-through/.test(card));
  const hideFn = card.slice(card.indexOf("async function hide("), card.indexOf("if (error) {"));
  ok("a row is removed locally only after the server confirmed the dismissal", /if \(!res\.ok\) \{[\s\S]*?return;[\s\S]*?\}\s*setSteps\(\(prev\)/.test(hideFn));

  // The team row's popup. The owner's ask was that this step be finishable
  // without leaving the window; the card must actually offer that, and must
  // let the server — not a local splice — take the row away afterwards.
  ok("the card imports the same Add Employee popup the onboarding card used to", /import AddEmployeeModal from "@\/app\/components\/team\/AddEmployeeModal"/.test(card));
  ok("…and opens it from the team row only", /step\.key === INLINE_ADD_EMPLOYEE_KEY && \(/.test(card) && /INLINE_ADD_EMPLOYEE_KEY = "team"/.test(card) && /onClick=\{\(\) => setShowAddEmployee\(true\)\}/.test(card));
  ok("…the row keeps its link to the Team page beside the button", /href=\{step\.href\}/.test(card));
  const onAdded = card.slice(card.indexOf("onAdded={() => {"), card.indexOf("/>", card.indexOf("onAdded={() => {")));
  ok("when the popup reports an addition the list is RE-READ from the server, not spliced", /load\(\);/.test(onAdded) && !/setSteps\(/.test(onAdded));
  ok("…with cache: no-store, the same as the first load", /fetch\("\/api\/setup-steps", \{ cache: "no-store" \}\)/.test(card));

  const onboardingCard = stripComments(source("app/components/dashboard/OnboardingProgress.js"));
  ok("the onboarding card no longer hosts the popup", !/AddEmployeeModal/.test(onboardingCard) && !/onEmployeeAdded/.test(onboardingCard));
  ok("…nor a team row", !/"team"/.test(onboardingCard));
  ok("…and the dashboard no longer wires an onEmployeeAdded refetch into it", !/onEmployeeAdded/.test(page));
  ok("lib/onboarding.js does not emit a team step", !/key: "team"/.test(stripComments(source("lib/onboarding.js"))));
  ok("the card renders nothing when nothing is left", /if \(!steps \|\| steps\.length === 0\) return null;/.test(card));
  ok("collapsed by default under three", /COLLAPSE_BELOW = 3/.test(card) && /remaining\.length >= COLLAPSE_BELOW/.test(card));
  ok("no typed currency symbol on the card", !/\$\{?\s*[a-z]/.test(card.replace(/\$\{/g, "")) && !card.includes("\"$\""));
  ok("touch targets are at least 36px (min-h-9 on the link and the hide button)", (card.match(/min-h-9/g) || []).length >= 2);
}

// ═══════════════════════════════════════════════════════════════════════════
console.log("\n7. Every app.setup.* key exists in all nine languages\n");

{
  const wanted = new Set(SETUP_STEPS.map((s) => s.titleKey));
  // The link's key is the shared component's own (app.backToHome), so the scan
  // takes every app.* literal these two files ask for, not one prefix.
  for (const file of ["app/components/dashboard/SetupSteps.js", "app/components/BackToHome.js"]) {
    for (const m of source(file).matchAll(/t\(\s*"(app\.[A-Za-z0-9_.]+)"/g)) wanted.add(m[1]);
  }
  ok("the card and link ask for at least eighteen catalogue keys", wanted.size >= 18, wanted.size);
  const langs = Object.keys(APP_MESSAGES);
  ok("ten language blocks", langs.length === LANG_COUNT, langs.join(","));
  for (const key of wanted) {
    const missing = langs.filter((code) => typeof APP_MESSAGES[code]?.[key] !== "string" || !APP_MESSAGES[code][key].trim());
    ok(`${key} in all nine`, missing.length === 0, `missing: ${missing.join(",")}`);
  }
  // Each step's titleKey resolves to the English the step carries as fallback.
  for (const s of SETUP_STEPS) {
    ok(`${s.key}: English catalogue entry matches the fallback`, APP_MESSAGES.en[s.titleKey] === s.title, APP_MESSAGES.en[s.titleKey]);
  }
  ok("{n} survives translation of app.setup.left", langs.every((code) => APP_MESSAGES[code]["app.setup.left"].includes("{n}")));
  // The estimate and progress templates carry their placeholders in every
  // language — a translator who wrote "1–3 min" literally would print the
  // same figure on every row.
  const PLACEHOLDERS = {
    "app.setup.estimate": ["{min}", "{max}"],
    "app.setup.estimateOne": ["{n}"],
    "app.setup.progress": ["{done}", "{total}"],
    "app.onboarding.progress": ["{done}", "{total}"],
    "app.setup.hiddenCount": ["{n}"],
  };
  for (const [key, ph] of Object.entries(PLACEHOLDERS)) {
    const bad = langs.filter((code) => !ph.every((p) => String(APP_MESSAGES[code]?.[key] || "").includes(p)));
    ok(`${key} keeps ${ph.join(" ")} in all nine`, bad.length === 0, `bad: ${bad.join(",")}`);
  }
}

// ═══════════════════════════════════════════════════════════════════════════
console.log("\n8. Time estimates and the progress line (2026-09-24)\n");

{
  // One place for the figure: the step. Every row has one, low <= high, in
  // whole minutes, and stepsFor carries it to the card untouched.
  for (const s of SETUP_STEPS) {
    const m = s.minutes;
    ok(
      `${s.key}: minutes is [low, high] with 0 < low <= high <= 60`,
      Array.isArray(m) && m.length === 2 && m.every(Number.isInteger) && m[0] > 0 && m[0] <= m[1] && m[1] <= 60,
      JSON.stringify(m),
    );
  }
  const carried = stepsFor({});
  ok("stepsFor carries each step's minutes", carried.every((row, i) => row.minutes === SETUP_STEPS[i].minutes));

  // Every onboarding step literal carries one too. lib/onboarding.js reads the
  // database, so it is read as source: each `key: "…"` inside the steps must be
  // followed by a `minutes: [a, b]` before the next key.
  const onboarding = source("lib/onboarding.js");
  const keys = [...onboarding.matchAll(/key: "([a-z_]+)",\n(?:\s*\/\/[^\n]*\n)*\s+labelKey:/g)].map((m) => m[1]);
  ok("parsed the six onboarding steps", keys.length === 6, keys.join(","));
  for (let i = 0; i < keys.length; i++) {
    const from = onboarding.indexOf(`key: "${keys[i]}"`);
    const to = i + 1 < keys.length ? onboarding.indexOf(`key: "${keys[i + 1]}"`) : onboarding.length;
    const m = /minutes: \[(\d+), (\d+)\]/.exec(onboarding.slice(from, to));
    ok(`onboarding ${keys[i]}: carries minutes`, m && Number(m[1]) > 0 && Number(m[1]) <= Number(m[2]), m?.[0]);
  }

  // Progress: done over APPLICABLE steps; hidden counted apart and never as done.
  const rows = [
    { key: "a", done: true, dismissed: false, applies: true },
    { key: "b", done: false, dismissed: true, applies: true },
    { key: "c", done: true, dismissed: true, applies: true },
    { key: "d", done: false, dismissed: false, applies: false },
    { key: "e", done: false, dismissed: false, applies: true },
  ];
  const p = setupProgress(rows);
  ok("a hidden step is not counted as done", p.done === 2, JSON.stringify(p));
  ok("hidden counts only the not-done hidden rows", p.hidden === 1, JSON.stringify(p));
  ok("a step that does not apply is out of the total", p.total === 4, JSON.stringify(p));
  ok("garbage in, zeros out", JSON.stringify(setupProgress(null)) === JSON.stringify({ done: 0, hidden: 0, total: 0 }));
  // Against the real catalogue: nothing measured, one hidden.
  const real = setupProgress(stepsFor({ dismissed: ["overhead"] }));
  ok("fresh company: 0 done, 1 hidden, every step that applies in the total",
    real.done === 0 && real.hidden === 1 && real.total === SETUP_STEPS.length, JSON.stringify(real));

  const card = stripComments(source("app/components/dashboard/SetupSteps.js"));
  ok("the card renders the estimate from the step, not a literal", /<StepEstimate minutes=\{step\.minutes\}/.test(card));
  ok("the card reads setupProgress", /setupProgress\(data\?\.steps\)/.test(card));
}

// ═══════════════════════════════════════════════════════════════════════════
console.log("\n9. \"Connect Google reviews\" waits for Google's approval (2026-09-28)\n");

// The owner: "because we cannot integrate Google reviews yet we should remove
// it from the additional set-ups." One helper decides —
// googleBusinessAvailable() in lib/reviews/googleBusiness/availability.js —
// and the snapshot hands its answer to the step as googleReviewsAvailable.
{
  const gr = (snap) => stepsFor({ ...EMPTY, ...snap }).find((x) => x.key === "google_reviews");
  const shown = (snap) => remainingSteps(stepsFor({ ...EMPTY, ...snap })).some((x) => x.key === "google_reviews");

  // Flag OFF: absent from the card, and out of "N of M done".
  ok("google: not available → the row does not apply", gr({ googleReviewsAvailable: false }).applies === false);
  ok("…and is not on the card", !shown({ googleReviewsAvailable: false }));
  ok("…without taking any other row with it", remainingSteps(stepsFor({ ...EMPTY, googleReviewsAvailable: false })).length === TOTAL - 1);
  {
    const p = setupProgress(stepsFor({ ...EMPTY, googleReviewsAvailable: false }));
    ok("…and is out of the progress total", p.total === TOTAL - 1 && p.done === 0, JSON.stringify(p));
    // Approved testimonials would mark it done — a row that does not apply
    // must not be counted as done either, or the owner reads "1 of 16 done"
    // for a row they were never shown.
    const d = setupProgress(stepsFor({ ...EMPTY, googleReviewsAvailable: false, approvedTestimonials: 3 }));
    ok("…and not counted as done when testimonials would have finished it", d.done === 0 && d.total === TOTAL - 1, JSON.stringify(d));
    const h = setupProgress(stepsFor({ ...EMPTY, googleReviewsAvailable: false, dismissed: ["google_reviews"] }));
    ok("…nor as hidden when it had been hidden by hand", h.hidden === 0 && h.total === TOTAL - 1, JSON.stringify(h));
  }
  // Flag ON: back on the card and in the total, with no code change.
  ok("google: available → the row applies", gr({ googleReviewsAvailable: true }).applies === true);
  ok("…is on the card", shown({ googleReviewsAvailable: true }));
  ok("…and in the progress total", setupProgress(stepsFor({ ...EMPTY, googleReviewsAvailable: true })).total === TOTAL);
  ok("…and still leaves when connected or a testimonial is approved",
    !shown({ googleReviewsAvailable: true, googleReviewsConnected: true }) && !shown({ googleReviewsAvailable: true, approvedTestimonials: 1 }));
  // The file's rule: only an explicit false removes a row.
  ok("google: an absent signal APPLIES (the snapshot always sets it)", gr({}).applies === true && stepsFor({}).find((x) => x.key === "google_reviews").applies === true);
  ok("google: a non-boolean is not false", gr({ googleReviewsAvailable: "no" }).applies === true);

  // Settings › Presentation linked "Connect Google reviews" unconditionally
  // while this row was off the card. It now reads the same helper through its
  // own route and offers the link only on an explicit true.
  const presRoute = stripComments(source("app/api/settings/presentation/route.js"));
  const presPage = stripComments(source("app/app/settings/presentation/page.js"));
  ok("presentation: the route reports googleReviewsAvailable from googleBusinessAvailable()",
    /googleReviewsAvailable: googleBusinessAvailable\(\),/.test(presRoute));
  ok("presentation: the Connect Google reviews link is drawn only when available",
    /\{googleReviewsAvailable && \(/.test(presPage) &&
      (presPage.match(/settings\/reviews#google-business/g) || []).length === 1 &&
      presPage.indexOf("{googleReviewsAvailable && (") < presPage.indexOf("settings/reviews#google-business"));
  ok("presentation: unknown is not available (only an explicit true shows it)",
    /setGoogleReviewsAvailable\(d\?\.googleReviewsAvailable === true\)/.test(presPage) && /useState\(null\)/.test(presPage));

  // The producer: the snapshot sets it from the ONE helper, every time.
  const snap = stripComments(source("lib/setupStepsSnapshot.js"));
  ok("the snapshot reports googleReviewsAvailable from googleBusinessAvailable()",
    /import \{ googleBusinessAvailable \} from "@\/lib\/reviews\/googleBusiness\/availability";/.test(snap) &&
      /googleReviewsAvailable: googleBusinessAvailable\(\),/.test(snap));
  const stepsSrc = stripComments(source("lib/setupSteps.js"));
  ok("the step reads the snapshot field, never the environment",
    /appliesWhen: \(s\) => s\.googleReviewsAvailable !== false/.test(stepsSrc) && !/process\.env/.test(stepsSrc));
}

// The helper itself, executed against the environment it reads.
{
  const { googleBusinessApiApproved, googleBusinessAvailable } = await import("@/lib/reviews/googleBusiness/availability");
  const KEYS = ["GOOGLE_BUSINESS_API_APPROVED", "GOOGLE_OAUTH_CLIENT_ID", "GOOGLE_OAUTH_CLIENT_SECRET", "META_TOKEN_ENCRYPTION_KEY"];
  const saved = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]));
  const setEnv = (vals) => {
    for (const k of KEYS) {
      if (vals[k] === undefined) delete process.env[k];
      else process.env[k] = vals[k];
    }
  };
  const OAUTH = {
    GOOGLE_OAUTH_CLIENT_ID: "client-id.apps.googleusercontent.com",
    GOOGLE_OAUTH_CLIENT_SECRET: "secret",
    META_TOKEN_ENCRYPTION_KEY: Buffer.alloc(32, 7).toString("base64"),
  };
  try {
    setEnv({ ...OAUTH });
    ok("helper: OAuth configured, flag unset → not available (production today)", googleBusinessApiApproved() === false && googleBusinessAvailable() === false);
    for (const junk of ["true", "yes", "0", "", "11", "on"]) {
      setEnv({ ...OAUTH, GOOGLE_BUSINESS_API_APPROVED: junk });
      ok(`helper: GOOGLE_BUSINESS_API_APPROVED=${JSON.stringify(junk)} → not available`, googleBusinessAvailable() === false);
    }
    setEnv({ ...OAUTH, GOOGLE_BUSINESS_API_APPROVED: "1" });
    ok("helper: flag \"1\" + OAuth configured → available", googleBusinessApiApproved() === true && googleBusinessAvailable() === true);
    setEnv({ ...OAUTH, GOOGLE_BUSINESS_API_APPROVED: " 1 " });
    ok("helper: surrounding whitespace is trimmed", googleBusinessAvailable() === true);
    setEnv({ GOOGLE_BUSINESS_API_APPROVED: "1" });
    ok("helper: approved but no OAuth client → not available", googleBusinessApiApproved() === true && googleBusinessAvailable() === false);
  } finally {
    setEnv(saved);
  }

  // One reader of the flag in the running code.
  const { readdirSync, statSync } = await import("node:fs");
  const walk = (dir, out = []) => {
    for (const name of readdirSync(dir)) {
      if (name === "node_modules" || name.startsWith(".")) continue;
      const full = `${dir}/${name}`;
      if (statSync(full).isDirectory()) walk(full, out);
      else if (/\.(js|jsx|mjs|ts|tsx)$/.test(name)) out.push(full);
    }
    return out;
  };
  const readers = [...walk("app"), ...walk("lib")].filter((f) => /process\.env\.GOOGLE_BUSINESS_API_APPROVED/.test(source(f)));
  ok("the flag is read in exactly one file", readers.length === 1 && readers[0] === "lib/reviews/googleBusiness/availability.js", readers.join(","));
  ok("docs/VERCEL.md has a row for GOOGLE_BUSINESS_API_APPROVED", /^\| `GOOGLE_BUSINESS_API_APPROVED` \|/m.test(source("docs/VERCEL.md")));
}

// Settings › Reviews (and the home dialog around the same card): a plain
// sentence instead of a live button, from the same helper.
{
  const route = stripComments(source("app/api/settings/reviews/route.js"));
  ok("GET /api/settings/reviews sends available: googleBusinessAvailable()", /available: googleBusinessAvailable\(\),/.test(route));
  const card = stripComments(source("app/app/settings/reviews/GoogleBusiness.js"));
  const awaiting = /!connection && !available \? \(\s*<p[^>]*data-gbp-awaiting-approval>([\s\S]*?)<\/p>/.exec(card);
  ok("the card has an awaiting-approval branch, before the Connect button",
    Boolean(awaiting) && card.indexOf("data-gbp-awaiting-approval") < card.indexOf('href="/api/reviews/google/connect"'));
  ok("…which says the sentence and draws no link or button",
    Boolean(awaiting) && /app\.setReviews\.gbpAwaitingApproval/.test(awaiting[1]) && !/<a|<button|href=/.test(awaiting[1]));
  ok("…and reads `available` from the server, never a literal", /const available = Boolean\(googleBusiness\?\.available\);/.test(card));
  const connect = stripComments(source("app/api/reviews/google/connect/route.js"));
  ok("the connect route refuses with not_approved before the consent redirect",
    /if \(!googleBusinessAvailable\(\)\) return settings\(\{ google: "not_approved" \}\);/.test(connect) &&
      connect.indexOf("googleBusinessAvailable()") < connect.indexOf("buildBusinessAuthorizeUrl({"));
  ok("…and the Reviews page has a sentence for that word", /not_approved: "app\.setReviews\.gbpAwaitingApproval"/.test(source("app/app/settings/reviews/page.js")));
  const langs = Object.keys(APP_MESSAGES);
  const missing = langs.filter((code) => !String(APP_MESSAGES[code]?.["app.setReviews.gbpAwaitingApproval"] || "").trim());
  ok(`the sentence is in all ${LANG_COUNT} languages`, missing.length === 0 && langs.length === LANG_COUNT, missing.join(","));
  ok("…and the English is the owner's", APP_MESSAGES.en["app.setReviews.gbpAwaitingApproval"] === "Google review import is waiting on Google's approval.");
}

// ═══════════════════════════════════════════════════════════════════════════
console.log(`\n${pass} passed, ${failures.length} failed\n`);
if (failures.length) {
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
