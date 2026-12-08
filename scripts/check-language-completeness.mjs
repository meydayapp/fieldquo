// scripts/check-language-completeness.mjs
//
//   npm run check:language-completeness
//
// Adding a language is ten edits, not one. This is the list.
//
// The count is not decoration. It went from nine to ten when
// app/i18n/productPages/ was added — a third per-language DIRECTORY, for the
// four /product/<slug> pages the header, the footer and the homepage feature
// cards all link to. The whole point of this file is that the list is
// complete, so a new per-language directory that does not appear in it turns
// this check into a reassuring lie. Add the step when you add the directory.
//
// ══ Why this exists ════════════════════════════════════════════════════════
//
// German, Italian and Mandarin were added to the four message catalogues and
// nothing else. The build stayed green, `check:translations` stayed green, and
// the language picker still showed six languages — because the picker reads
// `LANGUAGES` in app/i18n/languages.js, which nobody had touched. Four of the
// steps were done and the five that a customer would actually notice were
// not.
//
// docs/INTERCONNECTIONS.md could not have caught it. That map is GENERATED from
// prisma/schema.prisma, so it maps database relations — and a language is not a
// table. There is no `Language` model, so the map contains no language node at
// all, and the chain from "a catalogue gained a key" to "a picker offers it" is
// invisible to it. A generated entity map answers "what tables relate"; it does
// not answer "what must change together". This check answers the second
// question for the one chain that has already been got wrong.
//
// ══ The two tiers, and why a language may legitimately be in only one ══════
//
// A language can be CATALOGUE-ONLY on purpose. `LANGUAGES` is not just the
// picker — it is also the DOCUMENT language list, and putting a code there lets
// a contractor send a quote PDF in it. Mandarin cannot go there yet: the PDF
// fonts registered in lib/documents/pdfFont.js cover Latin, Cyrillic and
// Gurmukhi, and no CJK face is bundled, so a Chinese quote would render as
// mojibake on a homeowner's copy. That is a real reason, and it is recorded
// below rather than left as an omission that looks identical to a mistake.

import { readFileSync, existsSync } from "node:fs";
import { LANGUAGES } from "@/app/i18n/languages";
import { APP_MESSAGES } from "@/app/i18n/appMessages";
import { DOCUMENT_LABELS } from "@/lib/i18n/documentLabels";
import { CLIENT_DOC_COPY } from "@/lib/i18n/clientDocCopy";
import { EMAIL_COPY } from "@/lib/i18n/emailCopy";
import { RECEIPT_EMAIL_COPY } from "@/lib/i18n/receiptEmailCopy";
import { TEAM_NOTICE_COPY } from "@/lib/i18n/teamNoticeCopy";
import { CLIENT_ALERT_COPY } from "@/lib/i18n/clientAlertCopy";
import { SURVEY_COPY } from "@/lib/reviews/satisfaction";
import { SITE_COPY } from "@/lib/site/siteCopy";
import { PROMO_COPY } from "@/lib/quotes/promoDiscount";

let pass = 0;
const failures = [];
const ok = (label, cond, detail) =>
  cond
    ? (pass++, undefined)
    : failures.push(`${label}${detail !== undefined ? ` — ${detail}` : ""}`);

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

// Source read for a REGEX assertion has to lose its comments first. Every file
// this checks explains, in prose, the thing it must not do — pdfFont.js spends
// a paragraph on why no CJK face is registered — and a raw read cannot tell the
// explanation from the deed. Crude but sufficient here: these are .js files with
// no regex literals or template strings containing `//` on the lines that matter.
const stripComments = (src) =>
  src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

// Codes whose catalogue exists but which are deliberately NOT offered as a
// document language, each with the reason a human can check.
//
// `tablesComplete` is the difference between the two kinds of held-back, and it
// is a flag rather than prose because prose cannot be checked. A language that
// claims its document tables are done gets held to that claim below — all four
// tables, key-for-key with English — so deleting a German block can never leave
// a comment here quietly asserting it is still there.
// ── Emptied 2026-12-07, when Chinese was turned on ────────────────────────
//
// This held exactly one entry, `zh`, for two stated reasons: no Han face was
// bundled, so a Chinese quote PDF would have printed blank boxes; and the four
// document tables were unwritten. Both are now done — lib/documents/pdfFont.js
// carries a Noto Sans SC subset in the fallback chain, and documentLabels,
// clientDocCopy, emailCopy and receiptEmailCopy all have `zh` blocks — so the
// entry is deleted rather than reworded. A held-back language with no reason
// left to be held back is just a missing step.
//
// Kept as an empty object rather than removed, because the MECHANISM is the
// valuable part and the next language will need it: a catalogue that exists
// but is not offered must say why, in a form a human can check, so that it
// never looks identical to a forgotten step. `tablesComplete` is the flag that
// separates "waiting on a translator" from "waiting on something else"; see
// assertion 4, which holds any language claiming it to all eight tables.
const CATALOGUE_ONLY = {};

// Offered, plus anything held back that claims its tables are done.
const mustHaveTables = [
  ...LANGUAGES.map((l) => l.code),
  ...Object.entries(CATALOGUE_ONLY)
    .filter(([, v]) => v.tablesComplete)
    .map(([code]) => code),
];

const catalogueCodes = Object.keys(APP_MESSAGES);
const pickerCodes = LANGUAGES.map((l) => l.code);

// ── 1. Every catalogue language is either offered or explicitly held back ──
for (const code of catalogueCodes) {
  const offered = pickerCodes.includes(code);
  const held = Object.prototype.hasOwnProperty.call(CATALOGUE_ONLY, code);
  ok(
    `"${code}" is either in LANGUAGES or recorded as catalogue-only`,
    offered !== held,
    offered && held
      ? `it is in LANGUAGES AND listed as held back ("${CATALOGUE_ONLY[code].why}") — one of the two is wrong, and if it is now genuinely offered the CATALOGUE_ONLY entry is what to delete`
      : "it has a catalogue but is neither offered nor recorded as held back, which is indistinguishable from a forgotten step",
  );
}

// ── 2. Nothing is offered that has no catalogue ────────────────────────────
for (const code of pickerCodes) {
  ok(
    `"${code}" is offered and has a message catalogue`,
    catalogueCodes.includes(code),
    "the picker offers a language with no catalogue behind it",
  );
}

// ── 3. Every per-language FILE exists for every catalogue language ─────────
//
// These are directories of one module per language. A missing file is a hard
// import error at build time for featurePages/industries/productPages, which
// is why they were the steps that did get done — the ones below fail silently
// instead.
//
// productPages is the newest and the one most likely to be forgotten: it was
// added last, its four pages are small, and nothing in the app imports it
// except the page itself. scripts/check-product-pages.mjs holds its CONTENTS
// to all nine languages; this asserts the file is there at all, which is the
// question that fails first.
for (const dir of [
  "app/i18n/featurePages",
  "app/i18n/industries",
  "app/i18n/productPages",
  // Added with the directory itself, which is the step this file exists to stop
  // anybody skipping — /compare's 204 keys per language moved out of a plain
  // data module and into a per-language directory when those pages stopped
  // being English-only.
  "app/i18n/comparePages",
]) {
  for (const code of catalogueCodes) {
    ok(
      `${dir}/${code}.js exists`,
      existsSync(new URL(`../${dir}/${code}.js`, import.meta.url)),
    );
  }
}

// ── 4. Every per-language TABLE, complete, for every language that claims it ─
//
// The silent half. These are objects keyed by language code inside one file,
// so a missing key is not an import error — it is a fallback to English on a
// client-facing surface, discovered by a homeowner rather than by a build.
//
// Held to `mustHaveTables`, not to the catalogue set: a language nobody can
// select and which makes no claim to be ready does not need document furniture
// yet, and demanding it would block adding a catalogue at all.
//
// ── Why these are the real objects and not a regex over the source ────────
//
// This used to grep each file for `^\s*(de|"de"):`, which is one stray line
// away from a false pass and the false pass was already latent: adding German
// meant adding `de: "de-DE"` to the LOCALE map in documentLabels.js, a line
// that satisfies the regex from inside a completely different object. The
// check would have gone green on a language whose labels were still English —
// the precise failure it was written to prevent, in the file it watches most
// closely. Importing the table asks the question directly.
const TABLES = [
  ["lib/i18n/documentLabels.js", "quote and invoice furniture — subtotal, total, balance due", DOCUMENT_LABELS],
  ["lib/i18n/clientDocCopy.js", "the sentences on a client's copy of a document", CLIENT_DOC_COPY],
  ["lib/i18n/emailCopy.js", "the covering email that carries the document", EMAIL_COPY],
  ["lib/i18n/receiptEmailCopy.js", "the receipt a client gets for each payment", RECEIPT_EMAIL_COPY],
  // Staff read it, so it carries all nine app languages, zh included.
  ["lib/i18n/teamNoticeCopy.js", "the notices a company's own team is emailed", TEAM_NOTICE_COPY],
  // The client-activity alert TEXT a company's own staff get (2026-10-14).
  // Staff again, so all nine app languages.
  ["lib/i18n/clientAlertCopy.js", "the text a team member gets when a client opens or approves something", CLIENT_ALERT_COPY],
  // The satisfaction survey (2026-11-04). It carried six of the eight offered
  // languages and nothing said so: surveyCopy() falls back to English per
  // LANGUAGE, so a German homeowner opening /survey/<token> got an entirely
  // English page and every check in the repo stayed green. The same five tap
  // links are embedded in the review-request email, so the gap reached a
  // client twice. This row is why it cannot happen to the ninth language.
  ["lib/reviews/satisfaction.js", "the one-question satisfaction survey a client answers", SURVEY_COPY],
  ["lib/site/siteCopy.js", "the chrome around a contractor's public website", SITE_COPY],
  // The time-limited promotion (2026-12-07): the banner with the countdown on
  // /q/[token], the line the PDF and the covering email carry, and the
  // "24 hours left" text. Listed here rather than only in its own check
  // because the failure this file exists to stop is precisely the one the
  // offlineDiscount.js header records — a table that stopped at `it` while the
  // governing list grew — and this one is read by a homeowner being asked to
  // decide today.
  ["lib/quotes/promoDiscount.js", "the time-limited promotion's banner, document line and reminder text", PROMO_COPY],
];

// Dot-joined key paths, one entry per leaf. clientDocCopy nests `selfQuote` and
// `visit` two levels deep, and a flat Object.keys would call a language complete
// while every sentence on the visit page was missing.
const shape = (o, prefix = "") =>
  Object.entries(o).flatMap(([k, v]) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? shape(v, `${prefix}${k}.`)
      : [`${prefix}${k}`],
  );

for (const [file, what, table] of TABLES) {
  for (const code of mustHaveTables) {
    ok(
      `${file} has a "${code}" entry (${what})`,
      Object.prototype.hasOwnProperty.call(table, code),
      pickerCodes.includes(code)
        ? "an offered language falls back to English on a client-facing surface"
        : "a language recorded as tablesComplete has no block in this table — one of the two is wrong",
    );
  }

  // ── Key-for-key with English, for every block present ───────────────────
  //
  // Held to what is IN the table rather than to what is offered, deliberately:
  // a language waiting on the picker (de, it) is exactly the one nobody is
  // looking at, and "the block exists" is a much weaker claim than "the block
  // is complete". clientDocCopy falls back per LANGUAGE, not per key, so one
  // missing key there renders as nothing at all on a homeowner's screen.
  const base = shape(table.en);
  for (const code of Object.keys(table)) {
    const here = shape(table[code]);
    const missing = base.filter((k) => !here.includes(k));
    const extra = here.filter((k) => !base.includes(k));
    ok(
      `${file} "${code}" is key-for-key with English (${base.length} keys)`,
      missing.length === 0 && extra.length === 0,
      [...missing.map((k) => `missing ${k}`), ...extra.map((k) => `extra ${k}`)]
        .slice(0, 6)
        .join(", "),
    );
  }
}

// ── 5. Every offered language's SCRIPT is actually bundled, and in the chain ─
//
// This used to assert the opposite: "no CJK face is registered, so holding
// Mandarin back is still correct". That was the right guard while zh was held
// back — it would fail the day someone bundled a CJK face, and send them here
// to reconsider. It fired exactly as designed when the Han face landed.
//
// Turned around now that Chinese is offered. The risk is no longer that a face
// appears unnoticed; it is that one DISAPPEARS while the picker still offers
// the language — a face deleted to shrink a lambda, or a chain edited in a
// refactor — and a Chinese quote silently goes back to blank boxes on a
// homeowner's document.
//
// Registered is NOT enough, and this repo has the scar to prove it: the
// Gurmukhi faces are registered and deliberately held OUT of PDF_FONT because
// they crash fontkit while shaping, so Punjabi renders mojibake to this day.
// A grep for Font.register would call that language fixed. So both halves are
// asserted: the bytes are imported AND the family is in the fallback chain.
//
// scripts/check-pdf-fonts.mjs is the real evidence — it renders PDFs and reads
// the glyphs back. This is the cheap structural half that runs in every check
// sweep and names the language rather than the font.
const fontSrc = stripComments(read("lib/documents/pdfFont.js"));
const SCRIPT_FACES = {
  zh: { bytes: /NOTO_SANS_SC_(REGULAR|BOLD)/, chain: /PDF_FONT\s*=\s*\[[^\]]*CHINESE/, script: "Han" },
  ko: { bytes: /NOTO_SANS_KR_(REGULAR|BOLD)/, chain: /PDF_FONT\s*=\s*\[[^\]]*KOREAN/, script: "Hangul" },
};
for (const [code, { bytes, chain, script }] of Object.entries(SCRIPT_FACES)) {
  // Only a language the picker OFFERS can put that script on a document.
  // Korean is here ready for the day it is offered; until then it is skipped
  // rather than asserted, because the Korean face earns its place on free text
  // (a client named 김민준 on an English quote) and that is not this check's
  // question.
  if (!pickerCodes.includes(code)) continue;
  ok(
    `"${code}" is offered and a ${script} face is bundled`,
    bytes.test(fontSrc),
    "the picker offers this language but lib/documents/pdfFont.js imports no face for its script — every document in it would print blank boxes",
  );
  ok(
    `"${code}" is offered and its ${script} face is IN the fallback chain`,
    chain.test(fontSrc),
    "the face is imported but not in PDF_FONT, which is the Gurmukhi arrangement — registered and never drawn",
  );
}

// Punjabi is the standing exception and is asserted as such, so the gap stays
// visible instead of fading into the file. The Gurmukhi faces are registered
// and held out of the chain because they crash fontkit; a Punjabi quote still
// renders mojibake, no better and no worse than before the font work.
ok(
  '"pa" is offered while its Gurmukhi face is still held out of the chain',
  /PDF_FONT_GURMUKHI/.test(fontSrc) && !/PDF_FONT\s*=\s*\[[^\]]*GURMUKHI/.test(fontSrc),
  "the Gurmukhi arrangement has changed — if the shaping crash is fixed, say so here and in lib/documents/pdfFont.js",
);


// ── 6. No key is written twice inside one language block ───────────────────
//
// ══ Why an OBJECT check cannot find this ═══════════════════════════════════
//
// Every other assertion in this file imports APP_MESSAGES and asks the real
// objects. That is the right instrument for "is the key there" and the wrong
// one for "is it there twice": JavaScript resolves a duplicate literal key at
// parse time, the later one wins silently, and `Object.keys` reports one. The
// object cannot answer a question about the source that produced it, so this
// one assertion reads the source — the only place in this file that does.
//
// ══ What it caught, and why the harmless version is the warning ════════════
//
// app.setTeam.worksAlone, .worksAloneHint and .errWorksAlone were each written
// twice in en, fr and de. Both copies were IDENTICAL, so nothing rendered
// wrong and nothing failed; twelve dead lines sat in the file and the catalogue
// reported full coverage, correctly.
//
// They got there because two agents spliced keys into the same blocks in the
// same minute, through a shared .git/index, and neither splice conflicted with
// the other — git was never asked to merge anything.
//
// The harmless case is the one worth failing on, because the harmful case is
// indistinguishable from it until a customer reads it. When the two copies
// DISAGREE, the later literal wins, the earlier translation is gone, and every
// coverage measure in this repo still says 100% — check:app-catalogue counts
// what the object holds, and the object holds exactly one value. There is no
// second signal.
//
// The scan is deliberately literal: a `  "key":` line at block depth. Every
// entry in this catalogue is written that way, the parse is checked against the
// object below so a formatting change cannot make it silently vacuous, and a
// regex that tried to be clever about nesting would be the thing that breaks.
{
  const src = read("app/i18n/appMessages.js");
  const perBlock = new Map(); // code -> Map(key -> count)
  let current = null;

  for (const line of src.split("\n")) {
    const opens = line.match(/^const ([a-z]{2}) = \{$/);
    if (opens) {
      current = opens[1];
      perBlock.set(current, new Map());
      continue;
    }
    if (line === "};") {
      current = null;
      continue;
    }
    if (!current) continue;
    const entry = line.match(/^ {2}"([^"]+)":/);
    if (!entry) continue;
    const seen = perBlock.get(current);
    seen.set(entry[1], (seen.get(entry[1]) || 0) + 1);
  }

  // The parse has to be proved before anything is concluded from it. A regex
  // that stopped matching would report zero duplicates forever, which is the
  // shape of a check that passes because it looked at nothing.
  ok(
    "the source scan found every language block",
    perBlock.size === catalogueCodes.length,
    `scanned ${perBlock.size}, catalogue has ${catalogueCodes.length}`,
  );
  for (const code of catalogueCodes) {
    const scanned = perBlock.get(code)?.size ?? 0;
    const real = Object.keys(APP_MESSAGES[code] || {}).length;
    ok(
      `the "${code}" block parses to the same key set the object holds`,
      scanned === real,
      `source ${scanned} vs object ${real} — the line pattern has stopped matching`,
    );
  }

  for (const [code, seen] of perBlock) {
    const twice = [...seen.entries()].filter(([, n]) => n > 1).map(([k]) => k);
    ok(
      `"${code}" writes every key exactly once`,
      twice.length === 0,
      twice.length
        ? `${twice.length} written twice: ${twice.slice(0, 6).join(", ")} — the later literal wins and the earlier value is unreachable, while every coverage measure still reports it as present`
        : undefined,
    );
  }
}

if (failures.length) {
  console.error(
    `check:language-completeness FAILED — ${failures.length} problem(s).\n` +
      "Adding a language means every step below, not just the catalogues:\n",
  );
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}
console.log(
  `check:language-completeness passed — ${catalogueCodes.length} catalogues, ` +
    `${pickerCodes.length} offered, ${pass} assertions.`,
);
