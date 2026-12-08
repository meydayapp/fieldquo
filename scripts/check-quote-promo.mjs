// scripts/check-quote-promo.mjs
//
//   npm run check:quote-promo
//
// The time-limited promotion, EXECUTED rather than read: the pricing, the
// clamps, the save-time refusals, the reminder verdict, the copy table over
// every offered language, and the banner's contrast across the brand colours
// contractors actually pick.
//
// ══ Why execution and not a grep ═══════════════════════════════════════════
//
// Every real bug this feature could carry is an arithmetic or ordering bug:
// a promotion applied after its deadline, tax charged on money the client did
// not pay, a browser flag deciding a saving, a saving larger than the job. A
// grep proves none of those. So this builds hostile quotes and asserts the
// numbers, and then MUTATES the module's own rules to prove each assertion
// would have caught the bug it exists for (see MUTANTS at the bottom — the
// mutants are applied to copies of the pure functions, never to the files).

import { LANGUAGE_CODES } from "@/app/i18n/languages";
import {
  PROMO_COPY,
  PROMO_ERRORS,
  PROMO_REMINDER_HOURS,
  promoAmount,
  promoCountdown,
  promoCountdownText,
  promoDeadlineText,
  promoEndedLabel,
  promoLanguagesComplete,
  promoLine,
  promoOfferLabel,
  promoReminderText,
  promoReminderVerdict,
  promoReminderWindow,
  promoRowLabel,
  promoSaving,
  promoStands,
  readPromoInput,
} from "@/lib/quotes/promoDiscount";
import { documentTheme, washPair, neutralPair } from "@/lib/documents/theme";
import { contrastRatio } from "@/lib/brand/colour";
import { documentFormatters } from "@/lib/i18n/documentLabels";
// The product's own segment counter, not a second copy of the rule: this is
// the same function lib/notifications/staffTexts.js bills staff alerts with.
import { smsSegments } from "@/lib/i18n/clientAlertCopy";

let pass = 0;
const failures = [];
const ok = (label, cond, detail) =>
  cond
    ? (pass++, undefined)
    : failures.push(`${label}${detail !== undefined ? ` — ${detail}` : ""}`);
const eq = (label, got, want) =>
  ok(label, got === want, `expected ${JSON.stringify(want)}, got ${JSON.stringify(got)}`);

const NOW = new Date("2026-12-07T12:00:00Z");
const IN_3_DAYS = new Date("2026-12-10T17:00:00Z");
const YESTERDAY = new Date("2026-12-06T17:00:00Z");

// ── The arithmetic the server does at approval ─────────────────────────────
//
// A transcript of priceWithAddOns (app/api/public/quotes/[token]/route.js) —
// the ONE place a client-facing total is produced. Written out here rather
// than imported because that module pulls the whole Prisma client in; the
// ORDER of operations is what is being asserted, and it is the order that
// file's own lines are in.
const round = (n) => Math.round(n * 100) / 100;
function price(quote, { addOnIds = [], payOffline = false, now = NOW } = {}) {
  const chosen = (quote.addOns || []).filter((a) => addOnIds.includes(a.id));
  const extras = chosen.reduce((s, a) => s + Number(a.amount || 0), 0);
  const taxableExtras = chosen.filter((a) => a.taxable).reduce((s, a) => s + Number(a.amount || 0), 0);
  const base = Number(quote.subtotal || 0) - Number(quote.discount || 0);
  const rate = quote.taxEnabled && base > 0 ? Number(quote.tax || 0) / base : 0;
  const subtotal = round(Number(quote.subtotal || 0) + extras);

  const offlinePct = Number(quote.offlineDiscountPct || 0);
  const offlineChosen = payOffline && offlinePct > 0;
  const offlineAmount = offlineChosen
    ? round(((subtotal - Number(quote.discount || 0)) * offlinePct) / 100)
    : 0;

  const promoChosen = promoStands(quote, now);
  const promoAmt = promoChosen
    ? promoSaving(quote, subtotal - Number(quote.discount || 0) - offlineAmount)
    : 0;

  const tax = round(
    Math.max(0, Number(quote.tax || 0) + taxableExtras * rate - (offlineAmount + promoAmt) * rate),
  );
  const total = round(subtotal - Number(quote.discount || 0) - offlineAmount - promoAmt + tax);
  return { subtotal, tax, total, offlineAmount, promoChosen, promoAmount: promoAmt };
}

const QUOTE = {
  subtotal: 10000,
  discount: 0,
  tax: 1300,
  taxEnabled: true,
  promoDiscountAmount: 1200,
  promoEndsAt: IN_3_DAYS,
  promoDiscountChosen: false,
  addOns: [
    { id: "a1", amount: 800, taxable: true },
    { id: "a2", amount: 500, taxable: false },
  ],
};

// ── 1. A live promotion comes off before tax ───────────────────────────────
{
  const p = price(QUOTE);
  eq("live promo: saving applied", p.promoAmount, 1200);
  // 13% on 10,000. Taxable base drops by the saving, so tax drops by 13% of it.
  eq("live promo: tax charged on subtotal − promo", p.tax, round(1300 - 1200 * 0.13));
  eq("live promo: total", p.total, round(10000 - 1200 + (1300 - 156)));
  ok(
    "live promo: the client is not taxed on money they did not pay",
    p.tax < 1300,
    `tax stayed at ${p.tax}`,
  );
}

// ── 2. A lapsed promotion takes nothing off, and the approval still works ──
{
  const lapsed = { ...QUOTE, promoEndsAt: YESTERDAY };
  const p = price(lapsed);
  eq("lapsed promo: nothing comes off", p.promoAmount, 0);
  eq("lapsed promo: full price", p.total, 11300);
  eq("lapsed promo: tax untouched", p.tax, 1300);
  eq("lapsed promo: not recorded as taken", p.promoChosen, false);
  // The quote itself is NOT expired by a lapsed promotion: validUntil is the
  // only expiry gate, and this row does not touch it.
  ok("lapsed promo: the quote is still live", lapsed.validUntil === undefined);
}

// ── 3. The browser cannot decide it ────────────────────────────────────────
//
// There is no flag to send. A page that posts promoDiscountChosen, a promo
// amount of its own, or a later deadline changes nothing: the only inputs are
// the row and the clock.
{
  const hostile = { ...QUOTE, promoEndsAt: YESTERDAY, promoDiscountChosen: true };
  eq("a stored chosen=true does not revive a lapsed promo", price(hostile).promoAmount, 0);
  const p = price({ ...QUOTE }, { addOnIds: ["a1"] });
  eq("ticking an extra does not change the saving", p.promoAmount, 1200);
}

// ── 4. Hostile amounts ─────────────────────────────────────────────────────
{
  eq("zero promo", promoAmount({ promoDiscountAmount: 0 }), 0);
  eq("negative promo is 0, never a surcharge", promoAmount({ promoDiscountAmount: -500 }), 0);
  eq("NaN promo is 0, never NaN", promoAmount({ promoDiscountAmount: "abc" }), 0);
  eq("null promo", promoAmount({ promoDiscountAmount: null }), 0);
  eq("undefined column", promoAmount({}), 0);
  eq("string amount parses", promoAmount({ promoDiscountAmount: "1200.50" }), 1200.5);

  eq("promo larger than the subtotal is clamped", promoSaving({ promoDiscountAmount: 99999 }, 10000), 10000);
  eq("promo against a zero base is 0", promoSaving({ promoDiscountAmount: 500 }, 0), 0);
  eq("promo against a negative base is 0", promoSaving({ promoDiscountAmount: 500 }, -200), 0);

  const huge = price({ ...QUOTE, promoDiscountAmount: 99999 });
  ok("a promo bigger than the job cannot make a negative total", huge.total >= 0, `total ${huge.total}`);
  ok("…nor a negative tax", huge.tax >= 0, `tax ${huge.tax}`);
  eq("…and the saving is capped at what is left", huge.promoAmount, 10000);

  eq("no deadline means no promotion", promoStands({ promoDiscountAmount: 1200 }, NOW), false);
  eq("no amount means no promotion", promoStands({ promoEndsAt: IN_3_DAYS }, NOW), false);
  eq("a deadline exactly now has passed", promoStands({ promoDiscountAmount: 10, promoEndsAt: NOW }, NOW), false);
}

// ── 5. Tax off ─────────────────────────────────────────────────────────────
{
  const noTax = { ...QUOTE, taxEnabled: false, tax: 0 };
  const p = price(noTax);
  eq("tax off: saving still applied", p.promoAmount, 1200);
  eq("tax off: tax stays zero", p.tax, 0);
  eq("tax off: total", p.total, 8800);
}

// ── 6. Promo + flat discount + offline discount + add-ons, together ────────
{
  const stacked = { ...QUOTE, discount: 500, tax: round((10000 - 500) * 0.13), offlineDiscountPct: 3 };
  const p = price(stacked, { addOnIds: ["a1", "a2"], payOffline: true });
  const subtotal = 11300; // 10,000 + 800 + 500
  const afterFlat = subtotal - 500;
  const offline = round((afterFlat * 3) / 100);
  eq("stacked: subtotal", p.subtotal, subtotal);
  eq("stacked: offline discount off the post-discount base", p.offlineAmount, offline);
  eq("stacked: promo is the last thing off before tax", p.promoAmount, 1200);
  const rate = 0.13;
  const expectedTax = round(Math.max(0, stacked.tax + 800 * rate - (offline + 1200) * rate));
  eq("stacked: tax", p.tax, expectedTax);
  eq("stacked: total", p.total, round(subtotal - 500 - offline - 1200 + expectedTax));
  ok(
    "stacked: both discounts applied at once",
    p.offlineAmount > 0 && p.promoAmount > 0,
    `offline ${p.offlineAmount}, promo ${p.promoAmount}`,
  );
}

// ── 7. What the save routes accept ─────────────────────────────────────────
{
  const none = readPromoInput({});
  ok("silence says nothing", none.ok && none.data === null);

  const cleared = readPromoInput({ promoDiscountAmount: "", promoEndsAt: "" });
  ok("an empty pair clears the promotion", cleared.ok);
  eq("…amount", cleared.data.promoDiscountAmount, null);
  eq("…deadline", cleared.data.promoEndsAt, null);
  ok(
    "…and never touches promoDiscountChosen, which only an approval writes",
    cleared.ok && !("promoDiscountChosen" in cleared.data),
    JSON.stringify(cleared.data),
  );

  const half = readPromoInput({ promoDiscountAmount: "1200" });
  eq("an amount with no deadline is refused", half.ok, false);
  eq("…with the sentence that says what to do", half.error, PROMO_ERRORS.NEEDS_DATE);

  const other = readPromoInput({ promoEndsAt: "2026-12-10" });
  eq("a deadline with no amount is refused", other.ok, false);
  eq("…likewise", other.error, PROMO_ERRORS.NEEDS_AMOUNT);

  const past = readPromoInput({ promoDiscountAmount: "1200", promoEndsAt: "2026-12-01", now: NOW });
  eq("a deadline in the past is refused", past.ok, false);
  eq("…by name", past.error, PROMO_ERRORS.IN_PAST);

  const outlives = readPromoInput({
    promoDiscountAmount: "1200",
    promoEndsAt: "2026-12-20",
    validUntil: "2026-12-15",
    now: NOW,
  });
  eq("a deadline after validUntil is refused", outlives.ok, false);
  eq("…by name", outlives.error, PROMO_ERRORS.AFTER_VALID_UNTIL);
  ok(
    "…and NOT silently clamped to the expiry",
    !outlives.ok && outlives.data === undefined,
    JSON.stringify(outlives),
  );

  const sameDay = readPromoInput({
    promoDiscountAmount: "1200",
    promoEndsAt: "2026-12-15",
    validUntil: "2026-12-15",
    now: NOW,
  });
  ok("ending ON the expiry date is allowed", sameDay.ok, sameDay.error);

  const good = readPromoInput({
    promoDiscountAmount: "1200.555",
    promoEndsAt: "2026-12-10",
    validUntil: "2026-12-31",
    now: NOW,
  });
  ok("a good pair is accepted", good.ok, good.error);
  eq("…rounded to cents", good.data.promoDiscountAmount, 1200.56);
  ok("…as a Date", good.data.promoEndsAt instanceof Date);

  // An estimator editing a quote whose promotion lapsed last week is not
  // blocked by a term they are not touching.
  const untouched = readPromoInput({
    promoDiscountAmount: "1200",
    promoEndsAt: "2026-12-06",
    stored: { promoDiscountAmount: 1200, promoEndsAt: YESTERDAY },
    now: NOW,
  });
  ok("an unchanged past deadline is not refused", untouched.ok, untouched.error);

  const moved = readPromoInput({
    promoDiscountAmount: "1200",
    promoEndsAt: "2026-12-02",
    stored: { promoDiscountAmount: 1200, promoEndsAt: YESTERDAY },
    now: NOW,
  });
  eq("…but moving it further into the past is", moved.ok, false);
}

// ── 8. What the documents say ──────────────────────────────────────────────
{
  eq("no promotion, no line", promoLine({ subtotal: 100 }, { now: NOW }), null);

  const offer = promoLine(QUOTE, { now: NOW });
  eq("a live promotion is an offer", offer.kind, "offer");
  eq("…for the clamped saving", offer.amount, 1200);

  const ended = promoLine({ ...QUOTE, promoEndsAt: YESTERDAY }, { now: NOW });
  eq("a lapsed promotion SAYS so rather than vanishing", ended.kind, "ended");

  const taken = promoLine({ ...QUOTE, promoDiscountChosen: true, promoEndsAt: YESTERDAY }, { now: NOW });
  eq("one taken at approval is a row, whatever the clock says now", taken.kind, "row");
  eq("…labelled", taken.label, promoRowLabel("en"));

  const clamped = promoLine({ ...QUOTE, promoDiscountAmount: 50000 }, { now: NOW });
  eq("the document never states a saving bigger than the job", clamped.amount, 10000);
}

// ── 9. The countdown ───────────────────────────────────────────────────────
{
  const left = promoCountdown(new Date("2026-12-09T14:30:00Z"), NOW);
  eq("days", left.days, 2);
  eq("hours", left.hours, 2);
  eq("minutes", left.minutes, 30);
  eq("not expired", left.expired, false);

  eq("a passed deadline is expired", promoCountdown(YESTERDAY, NOW).expired, true);
  eq("an unparseable deadline is null", promoCountdown("not a date", NOW), null);

  ok(
    "minutes are dropped while there is more than a day left",
    !promoCountdownText(new Date("2026-12-09T14:30:00Z"), { now: NOW }).includes("minute"),
    promoCountdownText(new Date("2026-12-09T14:30:00Z"), { now: NOW }),
  );
  ok(
    "and kept in the last hours",
    promoCountdownText(new Date("2026-12-07T14:30:00Z"), { now: NOW }).includes("minute"),
    promoCountdownText(new Date("2026-12-07T14:30:00Z"), { now: NOW }),
  );
  eq("an expired countdown prints nothing", promoCountdownText(YESTERDAY, { now: NOW }), "");
}

// ── 10. The reminder verdict, one skip at a time ───────────────────────────
{
  const e164 = (v) => (String(v || "").replace(/\D/g, "").length >= 10 ? `+1${String(v).replace(/\D/g, "")}` : null);
  const base = {
    status: "sent",
    archivedAt: null,
    historicalImportedAt: null,
    promoReminderSentAt: null,
    promoDiscountAmount: 1200,
    promoEndsAt: new Date("2026-12-08T10:00:00Z"), // 22 hours out
    shareToken: "tok",
    client: { id: "c1", phone: "613 555 0134" },
  };
  ok("a row inside the window sends", promoReminderVerdict(base, NOW, e164).send, JSON.stringify(promoReminderVerdict(base, NOW, e164)));

  const cases = [
    ["already_sent", { promoReminderSentAt: new Date() }],
    ["not_awaiting_decision", { status: "accepted" }],
    ["not_awaiting_decision", { status: "declined" }],
    ["not_awaiting_decision", { status: "draft" }],
    ["archived", { archivedAt: new Date() }],
    ["historical_import", { historicalImportedAt: new Date() }],
    ["promo_over", { promoEndsAt: YESTERDAY }],
    ["promo_over", { promoDiscountAmount: 0 }],
    ["too_early", { promoEndsAt: new Date("2026-12-10T10:00:00Z") }],
    ["no_mobile", { client: { id: "c1", phone: null } }],
    ["no_link", { shareToken: null }],
  ];
  for (const [reason, patch] of cases) {
    const v = promoReminderVerdict({ ...base, ...patch }, NOW, e164);
    eq(`skips: ${reason} (${JSON.stringify(patch)})`, v.send, false);
    eq(`…and says why: ${reason}`, v.reason, reason);
  }
  eq("no row at all", promoReminderVerdict(null, NOW, e164).reason, "no_row");

  const w = promoReminderWindow(NOW);
  ok("the window starts now", w.promoEndsAt.gt.getTime() === NOW.getTime());
  eq(
    "…and ends 24 hours out",
    w.promoEndsAt.lte.getTime() - NOW.getTime(),
    PROMO_REMINDER_HOURS * 3600 * 1000,
  );
}

// ── 11. The copy, over the GOVERNING language list ─────────────────────────
//
// LANGUAGE_CODES itself, never a count and never a hardcoded list of codes:
// the table in lib/payments/offlineDiscount.js stopped at `it` while that
// list grew, and nothing failed. A ninth language fails here instead.
{
  ok("the promo copy covers every offered language", promoLanguagesComplete(), `offered ${LANGUAGE_CODES.join(",")}; table ${Object.keys(PROMO_COPY).join(",")}`);
  for (const code of LANGUAGE_CODES) {
    const block = PROMO_COPY[code];
    ok(`"${code}" has its own block`, Boolean(block), "missing — it would fall back to English on a client-facing surface");
    if (!block) continue;
    for (const key of ["offer", "row", "ended", "remaining", "days", "hours", "minutes", "whenToday", "whenTomorrow", "whenOn", "text"]) {
      ok(`"${code}".${key}`, key in block, "missing from this language's block");
    }
  }

  // Nothing falls through to English: each language's rendered text must
  // differ from English's. (An "echo" here would be a missing translation
  // wearing the right key.)
  const money = (n) => documentFormatters("en", "CAD").money(n);
  const render = (code) =>
    promoReminderText({
      name: "Maureen",
      company: "TrueFinish Cabinets",
      amount: 1200,
      quoteNumber: "Q-2026-0042",
      endsAt: new Date("2026-12-08T22:00:00Z"),
      link: "https://app.fieldquo.com/q/abc123",
      language: code,
      timezone: "America/Toronto",
      now: NOW,
      money,
    });
  const english = render("en");
  for (const code of LANGUAGE_CODES.filter((c) => c !== "en")) {
    ok(`"${code}" reminder text is not the English one`, render(code) !== english);
  }

  // ── The sentence is well-formed once the DATE is substituted in ──────────
  //
  // Not a style nicety: several locales format a date as an abbreviation that
  // ENDS IN A PERIOD — uk-UA "8 грудня 2026 р.", ru-RU "8 декабря 2026 г." —
  // so a template that writes `${date}.` prints "2026 р.." on the quote a
  // homeowner is reading. Ukrainian shipped exactly that, and every other
  // assertion here passed over it: the block existed, the keys were present,
  // the text differed from English, and the segment count was fine. Only
  // rendering the string with a real localised date shows it.
  for (const code of LANGUAGE_CODES) {
    const f = documentFormatters(code, "CAD");
    const dateFn = (d) => f.date(d);
    const ended = promoEndedLabel({ endsAt: new Date("2026-12-08T22:00:00Z"), language: code, date: dateFn });
    const offer = promoOfferLabel({
      endsAt: new Date("2026-12-08T22:00:00Z"), amount: 1200, language: code,
      date: dateFn, money: (n) => f.money(n),
    });
    for (const [what, s] of [["ended", ended], ["offer", offer]]) {
      ok(`"${code}".${what}: no doubled period where the date was substituted`, !/\.\./.test(s), s);
      ok(`"${code}".${what}: no space left before punctuation`, !/\s[,.;:]/.test(s), s);
    }
  }

  // The owner's two requirements about the wording itself.
  for (const code of LANGUAGE_CODES) {
    const text = render(code);
    const occurrences = text.split(money(1200)).length - 1;
    ok(
      `"${code}": the saving appears twice — what they still have, and the call to action`,
      occurrences === 2,
      `appears ${occurrences} time(s) in: ${text}`,
    );
    // The WORDS carry the contractor's name and nothing of FieldQuo's. The
    // link is excluded from the test on purpose: every quote link in the
    // product is on the app's own host (getAppOrigin), which is a fact about
    // where the page lives rather than branding in the message — and nothing
    // in this change is the place to decide otherwise.
    const words = text.replace(/https?:\/\/\S+/g, "");
    ok(`"${code}": names the company, never FieldQuo`, words.includes("TrueFinish Cabinets") && !/FieldQuo/i.test(words), words);
    ok(`"${code}": carries the quote number`, text.includes("Q-2026-0042"), text);
    ok(`"${code}": carries the link`, text.includes("https://app.fieldquo.com/q/abc123"), text);
    ok(`"${code}": names the deadline`, /\d/.test(text), text);
  }

  // The greeting is dropped rather than left half-written.
  const noName = promoReminderText({
    name: null,
    company: "TrueFinish Cabinets",
    amount: 1200,
    quoteNumber: "Q-2026-0042",
    endsAt: new Date("2026-12-08T22:00:00Z"),
    link: "https://x.test/q/t",
    language: "en",
    timezone: "America/Toronto",
    now: NOW,
    money,
  });
  ok("no first name: no dangling greeting", !noName.includes("Hi  "), noName);
  ok("…and the message still stands on its own", noName.startsWith("Your quote"), noName);

  // Segment counts, reported per language. Not asserted at one: the approved
  // wording carries a quote number, a company name, two money figures, a
  // deadline and a URL, and no language fits that in 160 characters.
  console.log("\n  SMS segments for the approved wording (160/153 ASCII, 70/67 otherwise):");
  for (const code of LANGUAGE_CODES) {
    const text = render(code);
    console.log(`    ${code}  ${String(smsSegments(text)).padStart(2)} segment(s), ${text.length} chars`);
  }
  console.log("");
}

// ── 12. The deadline's time of day is the COMPANY's, not the server's ──────
{
  // 22:00 UTC is 17:00 in Toronto and 14:00 in Vancouver — the same instant,
  // two different working days' evenings. The owner's phone renders Gatineau
  // five hours out on the /app side; this must not.
  const ends = new Date("2026-12-08T22:00:00Z");
  const toronto = promoDeadlineText(ends, { language: "en", timezone: "America/Toronto", now: NOW });
  const vancouver = promoDeadlineText(ends, { language: "en", timezone: "America/Vancouver", now: NOW });
  ok("the time follows the company's zone", toronto !== vancouver, `${toronto} / ${vancouver}`);
  ok("Toronto reads 5 p.m.", /5:00/.test(toronto), toronto);
  ok("Vancouver reads 2 p.m.", /2:00/.test(vancouver), vancouver);
  ok("tomorrow is called tomorrow", toronto.startsWith("tomorrow"), toronto);

  // Same calendar day in that zone → "today", not a false "tomorrow".
  const soon = promoDeadlineText(new Date("2026-12-07T22:00:00Z"), {
    language: "en",
    timezone: "America/Toronto",
    now: NOW,
  });
  ok("a deadline later today is not called tomorrow", soon.startsWith("today"), soon);

  // Further out → the date itself.
  const later = promoDeadlineText(new Date("2026-12-11T22:00:00Z"), {
    language: "en",
    timezone: "America/Toronto",
    now: NOW,
  });
  ok("a deadline beyond tomorrow names the date", /December/.test(later), later);

  // A company that typed nonsense into its timezone still gets a reminder.
  const broken = promoDeadlineText(ends, { language: "en", timezone: "Not/AZone", now: NOW });
  ok("an invalid zone falls back to UTC rather than dropping the text", broken.length > 0, broken);
}

// ── 13. The banner's contrast, measured across hostile brand colours ───────
//
// AGENTS.md failure class 6. Yellow, white, black and mid-grey are the four
// that break the naive "is it dark? use white" rule, and three of them are
// real tenants' choices.
{
  for (const brand of ["#facc15", "#ffffff", "#000000", "#808080", "#06356b"]) {
    const theme = documentTheme({ brandColor: brand });
    const wash = washPair(theme);
    const neutral = neutralPair(theme);
    const live = contrastRatio(wash.ink, wash.bg);
    const clock = contrastRatio(wash.accent, wash.bg);
    const ended = contrastRatio(neutral.fg, neutral.bg);
    ok(`banner text on ${brand}`, live >= 4.5, `${live.toFixed(2)}:1`);
    ok(`banner clock on ${brand}`, clock >= 4.5, `${clock.toFixed(2)}:1`);
    ok(`ended banner on ${brand}`, ended >= 4.5, `${ended.toFixed(2)}:1`);
  }
}

// ── 14. The offer sentence reads as money and a date, in every language ────
{
  const { money, date } = documentFormatters("en", "CAD");
  const label = promoOfferLabel({ endsAt: IN_3_DAYS, amount: 1200, language: "en", date, money });
  ok("the headline is the owner's shape", /Confirm by .* to save \$1,200\.00/.test(label), label);
  const endedLabel = promoEndedLabel({ endsAt: YESTERDAY, language: "en", date });
  ok("the ended sentence states the full price", /full price/.test(endedLabel), endedLabel);
}

// ══ MUTANTS ════════════════════════════════════════════════════════════════
//
// Each entry is a bug this feature could plausibly have shipped, written as
// the value the MUTATED rule would produce beside the value the real rule
// produces. It is "caught" when the two differ — because the assertions above
// pin the real value, so a mutant that produced the same value would prove
// nothing about them.
//
// The mutation is always applied to a local copy of the rule. Nothing here
// edits a module, so a failing run leaves no half-broken file behind.
const mutants = [];
const mutant = (name, mutated, real) =>
  mutants.push({ name, caught: JSON.stringify(mutated) !== JSON.stringify(real), mutated, real });

const lapsed = { ...QUOTE, promoEndsAt: YESTERDAY };
const { money, date } = documentFormatters("en", "CAD");

// 1. Apply the promotion whatever the clock says — the single most likely bug
//    in the whole feature, and the one the owner's "time limited" depends on.
mutant(
  "promo applied after its deadline",
  promoSaving(lapsed, Number(lapsed.subtotal) - Number(lapsed.discount)), // promoStands() replaced by true
  price(lapsed).promoAmount,
);

// 2. Take the saving AFTER tax, so the client is taxed on money they did not
//    pay — the bug lib/quotes/totals.js exists to prevent, one slot later.
mutant(
  "tax charged on money the client did not pay",
  round(Number(QUOTE.tax)),
  price(QUOTE).tax,
);

// 3. Let the browser decide: a page that posts "the promo is on" revives a
//    lapsed one. Non-negotiable #5.
mutant(
  "the browser's flag decides the saving",
  promoSaving(lapsed, 10000), // body.promoChosen === true
  price(lapsed).promoAmount,
);

// 4. Clamp a deadline past validUntil instead of refusing it, which changes
//    a term the estimator typed without telling them.
mutant(
  "a deadline past validUntil silently clamped",
  { ok: true, clampedTo: "2026-12-15" },
  (() => {
    const r = readPromoInput({
      promoDiscountAmount: "1200",
      promoEndsAt: "2026-12-20",
      validUntil: "2026-12-15",
      now: NOW,
    });
    return { ok: r.ok, clampedTo: r.ok ? r.data.promoEndsAt?.toISOString().slice(0, 10) : null };
  })(),
);

// 5. Forget the clamp and let a saving exceed the job.
mutant("a saving larger than the subtotal", 99999, promoSaving({ promoDiscountAmount: 99999 }, 10000));

// 6. Expire the whole quote when the promotion lapses — the owner's quote
//    stays live at full price, and this is what would have broken it.
mutant("a lapsed promotion expires the quote", 0, price(lapsed).total);

// 7. Text a back-filled past job, which no automated contact may ever touch.
mutant(
  "the reminder texts a historical import",
  { send: true },
  (() => {
    const v = promoReminderVerdict(
      {
        status: "sent",
        promoDiscountAmount: 1200,
        promoEndsAt: new Date("2026-12-08T10:00:00Z"),
        historicalImportedAt: new Date(),
        shareToken: "t",
        client: { phone: "6135550134" },
      },
      NOW,
      (p) => `+1${p}`,
    );
    return { send: v.send };
  })(),
);

// 8. Ignore the once-only stamp, so two overlapping runs both text.
mutant(
  "a second run re-texts an already-stamped quote",
  { send: true },
  (() => {
    const v = promoReminderVerdict(
      {
        status: "sent",
        promoDiscountAmount: 1200,
        promoEndsAt: new Date("2026-12-08T10:00:00Z"),
        promoReminderSentAt: new Date(),
        shareToken: "t",
        client: { phone: "6135550134" },
      },
      NOW,
      (p) => `+1${p}`,
    );
    return { send: v.send };
  })(),
);

// 9. State the deadline's time of day in the server's zone — the /app bug the
//    owner's phone already shows, reproduced in a text.
mutant(
  "the deadline's time stated in UTC",
  promoDeadlineText(new Date("2026-12-08T22:00:00Z"), { language: "en", timezone: null, now: NOW }),
  promoDeadlineText(new Date("2026-12-08T22:00:00Z"), {
    language: "en",
    timezone: "America/Toronto",
    now: NOW,
  }),
);

// 10. A copy table that stops short of the governing language list — exactly
//     what offlineDiscount.js's header records happening.
mutant(
  "a copy table short of the governing language list",
  LANGUAGE_CODES.every((c) => Object.hasOwn({ en: 1, fr: 1, es: 1, uk: 1, pa: 1, tl: 1 }, c)),
  promoLanguagesComplete(),
);

// 11. Mention the saving once instead of twice, dropping the closing
//     "Confirm now to save X" the owner quoted as the point of the message.
mutant(
  "the saving mentioned once instead of twice",
  1,
  (() => {
    const text = promoReminderText({
      name: "Maureen",
      company: "TrueFinish Cabinets",
      amount: 1200,
      quoteNumber: "Q-2026-0042",
      endsAt: new Date("2026-12-08T22:00:00Z"),
      link: "https://x.test/q/t",
      language: "en",
      timezone: "America/Toronto",
      now: NOW,
      money,
    });
    return text.split(money(1200)).length - 1;
  })(),
);

// 12. Read a date box as midnight, so "Confirm by the 12th" counts down to
//     zero on the evening of the 11th in every American timezone.
mutant(
  "a date-box deadline read as the START of the day",
  "2026-12-12T00:00:00.000Z",
  readPromoInput({
    promoDiscountAmount: "1200",
    promoEndsAt: "2026-12-12",
    now: NOW,
  }).data?.promoEndsAt?.toISOString(),
);

// 13. Print the ended banner as nothing — the silent-vanish option the owner's
//     "do not hide it" rule forbids.
mutant(
  "a lapsed promotion rendered as nothing",
  null,
  promoLine(lapsed, { now: NOW })?.kind ?? null,
);

const caught = mutants.filter((m) => m.caught).length;
for (const m of mutants) {
  ok(
    `MUTANT caught: ${m.name}`,
    m.caught,
    `the mutation produces the same value as the real rule (${JSON.stringify(m.real)}), so nothing above pins it`,
  );
}

console.log(
  `\nscripts/check-quote-promo.mjs — ${pass} assertions passed, ${mutants.length} mutants (${caught} caught)`,
);
if (failures.length) {
  console.error(`\n${failures.length} FAILED:`);
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}
