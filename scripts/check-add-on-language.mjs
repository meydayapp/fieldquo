// scripts/check-add-on-language.mjs
//
// The language an offered extra comes out in, executed rather than read.
//
// ── The owner's report (2026-12-09) ────────────────────────────────────────
//
// "In the add-ons I wrote it in English but if the quote is sent in a
// different language it should translate it with the translating tool we
// use." TrueFinish's quote Q-2026-0078 goes to Carole, who is set to French,
// and every extra on it came out in English — the catalogue rows because
// catalogueAddOnsFor never looked at Product.translations, and the typed rows
// because nothing anywhere knew a second wording for them.
//
// Two mechanisms, and the split is the point:
//
//   1. A CATALOGUE row resolves the company's own reviewed Product wording.
//      No model call, no cost, and the row is written in the quote's language
//      at creation (lib/quotes/offeredAddOns.js).
//   2. A HAND-TYPED row is drafted once, after the save, cached on the row
//      (lib/quotes/addOnTranslations.js), and read back at every render
//      (lib/quotes/addOnText.js). Never translated at render time.
//
// ── And the second report, the same day ────────────────────────────────────
//
// "In the edit mode I should also be able to change the language, I don't see
// that." Q-2026-0078 is `sent` and unsigned, and the gate required `draft`
// with no sentAt. Section 6 holds the new boundary — signing, not sending —
// across the whole QuoteStatus family.
//
// Every language assertion walks LANGUAGE_CODES, derived from the export. The
// list has grown from eight to eleven mid-build before; a pinned count would
// pass while a new language went untranslated.
//
// Run: npm run check:add-on-language

import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { LANGUAGE_CODES, DEFAULT_LANGUAGE } from "@/app/i18n/languages";
import { APP_MESSAGES } from "@/app/i18n/appMessages";
import { catalogueAddOnsFor, catalogueRowName } from "@/lib/quotes/offeredAddOns";
import { catalogueOfferFor, builderOfferRows, offeredProductCategories } from "@/lib/quotes/builderOffers";
import { resolveAddOnText, resolveAddOnRows } from "@/lib/quotes/addOnText";
import {
  carryAddOnTranslations,
  draftAddOnTranslations,
  hasAddOnDraft,
  DRAFTABLE_ADD_ON_SOURCE,
} from "@/lib/quotes/addOnTranslations";
import { quoteLanguageEditable, quoteLanguageSeen } from "@/lib/quotes/languageLock";
import { QUOTE_STATUSES } from "@/lib/quotes/statusLabels";

let fail = 0;
let pass = 0;
const ok = (name, cond, detail = "") => {
  if (cond) pass += 1;
  else fail += 1;
  console.log(`${cond ? "  ok  " : "  FAIL"} ${name}${cond ? "" : `  ${detail}`}`);
};
const eq = (name, got, want) =>
  ok(name, JSON.stringify(got) === JSON.stringify(want), `got=${JSON.stringify(got)} want=${JSON.stringify(want)}`);
const section = (s) => console.log(`\n${s}\n`);
const md5 = (o) => createHash("md5").update(JSON.stringify(o)).digest("hex");
const read = (p) => readFileSync(p, "utf8");

// The other languages — every supported code that is not the source. Derived,
// never a literal: en/fr/es became eleven codes in four months.
const OTHERS = LANGUAGE_CODES.filter((c) => c !== DEFAULT_LANGUAGE);

const CAB = "cat_cab";

// TrueFinish's own shape: an English catalogue with reviewed French wording.
const HINGES = {
  id: "p_hinge",
  name: "Soft-Close Hinges",
  description: "Doors close themselves, quietly.",
  unit: "door",
  unitPrice: "35.00",
  active: true,
  translations: {
    fr: { name: "Charnières à fermeture douce", description: "Les portes se ferment seules, sans bruit." },
  },
  categories: [{ id: CAB }],
};
const TWO_TONE = {
  id: "p_two",
  name: "Two-Tone Finish",
  description: null,
  unit: "flat",
  unitPrice: 600,
  active: true,
  translations: { fr: { name: "Fini deux tons" } },
  categories: [{ id: CAB }],
};
const GROUP = { tempId: "t1", categoryId: CAB, intakeValues: { doorCount: 29, drawerCount: 14 } };
const priced = (opts) =>
  catalogueAddOnsFor({ groups: [GROUP], products: [HINGES, TWO_TONE], room: 8, ...opts }).map((r) => [
    r.description,
    r.detail,
    r.amount,
  ]);

// ───────────────────────────────────────────────────────────────────────────
section("1. A catalogue row is written in the document's language");
// ───────────────────────────────────────────────────────────────────────────

eq("no language asked for is the source text, byte for byte as before", priced({}), [
  ["Soft-Close Hinges (29 × door)", "Doors close themselves, quietly.", 1015],
  ["Two-Tone Finish", null, 600],
]);
eq("the company's own language is the source text too", priced({ language: "en", defaultLanguage: "en" }), [
  ["Soft-Close Hinges (29 × door)", "Doors close themselves, quietly.", 1015],
  ["Two-Tone Finish", null, 600],
]);
eq(
  "French reads the company's own reviewed wording — the owner's report, answered",
  priced({ language: "fr", defaultLanguage: "en" }),
  [
    ["Charnières à fermeture douce (29 × door)", "Les portes se ferment seules, sans bruit.", 1015],
    ["Fini deux tons", null, 600],
  ],
);
// `unit` is the company's free text with no translation and no review screen.
// Leaving it as typed is the only honest answer; see the comment in
// lib/quotes/offeredAddOns.js.
ok(
  "the unit stays as the company typed it, deliberately",
  priced({ language: "fr", defaultLanguage: "en" })[0][0].endsWith("(29 × door)"),
);
eq(
  "a product with a translated name but no translated description keeps the source description",
  catalogueAddOnsFor({
    groups: [GROUP],
    products: [{ ...HINGES, translations: { fr: { name: "Charnières" } } }],
    language: "fr",
    defaultLanguage: "en",
  }).map((r) => [r.description, r.detail]),
  [["Charnières (29 × door)", "Doors close themselves, quietly."]],
);

// ───────────────────────────────────────────────────────────────────────────
section("2. Hostile translations, over the whole governing family");
// ───────────────────────────────────────────────────────────────────────────

const BROKEN = [
  ["absent", undefined],
  ["null", null],
  ["an empty object", {}],
  ["an array", [{ name: "nope" }]],
  ["a string", "fr"],
  ["a number", 7],
  ["a null entry", { fr: null }],
  ["an entry that is an array", { fr: ["Charnières"] }],
  ["an entry with no name", { fr: { description: "Seulement la description" } }],
  ["an entry whose name is an empty string", { fr: { name: "   " } }],
  ["an entry whose name is a number", { fr: { name: 3 } }],
  ["an entry for a language nobody asked for", { de: { name: "Sanft schließende Scharniere" } }],
];

for (const [label, translations] of BROKEN) {
  const product = { ...HINGES, translations };
  let broke = null;
  for (const code of LANGUAGE_CODES) {
    let rows;
    try {
      rows = catalogueAddOnsFor({ groups: [GROUP], products: [product], language: code, defaultLanguage: "en" });
    } catch (err) {
      broke = `${code}: threw ${err?.message}`;
      break;
    }
    // One row, priced the same, with a non-empty description, in every
    // language. The WORDS may be the source or the translation; what must
    // never happen is a row vanishing, doubling, or coming back blank.
    if (rows.length !== 1 || rows[0].amount !== 1015 || !String(rows[0].description || "").trim()) {
      broke = `${code}: ${JSON.stringify(rows)}`;
      break;
    }
  }
  ok(`translations ${label}: one priced, non-blank row in every supported language`, broke === null, broke || "");
}

// A translated name that is only whitespace must fall back rather than
// produce "  (29 × door)" — a row whose text is a suffix and nothing else.
eq(
  "a blank translated name falls back to the source name, never to a bare suffix",
  catalogueAddOnsFor({
    groups: [GROUP],
    products: [{ ...HINGES, translations: { fr: { name: "" } } }],
    language: "fr",
    defaultLanguage: "en",
  }).map((r) => r.description),
  ["Soft-Close Hinges (29 × door)"],
);

// ───────────────────────────────────────────────────────────────────────────
section("3. The same extras, in every language — never a different set");
// ───────────────────────────────────────────────────────────────────────────

// A per-door product's quantity comes from standardAddOnUnitScope(), which
// matches app/data/standardAddOns.js by its ENGLISH seed name. Resolve the
// name before that lookup and a French quote stops offering the hinges
// altogether — the feature "working" by removing the upgrade.
const BASE = priced({});
let setDiffers = null;
for (const code of LANGUAGE_CODES) {
  const rows = catalogueAddOnsFor({
    groups: [GROUP],
    products: [HINGES, TWO_TONE],
    room: 8,
    language: code,
    defaultLanguage: "en",
  });
  if (rows.length !== BASE.length) {
    setDiffers = `${code}: ${rows.length} rows, expected ${BASE.length}`;
    break;
  }
  if (md5(rows.map((r) => [r.amount, r.taxable, r.source, r.sortOrder])) !== md5(BASE.map((r) => [r[2], true, "catalog", null]).map((_, i) => [BASE[i][2], true, "catalog", 50 + i]))) {
    setDiffers = `${code}: money or ordering moved`;
    break;
  }
}
ok("every supported language offers the same rows, at the same prices, in the same order", setDiffers === null, setDiffers || "");

// Two products sharing one French name must still be two rows: the de-dupe
// reads p.name, so a catalogue collision in one language cannot silently
// remove an upgrade in it.
eq(
  "two products with one translated name are still two offers",
  catalogueAddOnsFor({
    groups: [GROUP],
    products: [
      { ...TWO_TONE, id: "a", name: "Two-Tone Finish", translations: { fr: { name: "Fini spécial" } } },
      { ...TWO_TONE, id: "b", name: "Glazed Finish", translations: { fr: { name: "Fini spécial" } } },
    ],
    language: "fr",
    defaultLanguage: "en",
  }).length,
  2,
);

// ───────────────────────────────────────────────────────────────────────────
section("4. The suffix parser, and the de-dupe that reads it");
// ───────────────────────────────────────────────────────────────────────────

eq(
  "catalogueRowName strips our own suffix off a translated name",
  ["Charnières à fermeture douce (29 × door)", "Fini deux tons", "软关闭铰链 (29 × door)", "경첩 (3 × porte)"].map(
    catalogueRowName,
  ),
  ["Charnières à fermeture douce", "Fini deux tons", "软关闭铰链", "경첩"],
);
eq(
  "…and leaves a name that merely contains brackets alone",
  ["Réparer le tiroir (cassé)", "Charnières (plusieurs × porte)", "", null, 42].map(catalogueRowName),
  ["Réparer le tiroir (cassé)", "Charnières (plusieurs × porte)", "", "", "42"],
);
// A product whose own NAME carries our suffix shape. Flat-priced, because a
// per-unit product whose name standardAddOnUnitScope() does not recognise is
// not offered at all — by design, and the paragraph in offeredAddOns.js about
// guessing at scope says why.
const SUFFIXED = { ...TWO_TONE, name: "Door swap (2 × door)", translations: { fr: { name: "Échange de portes (2 × porte)" } } };
ok(
  "a product whose own name looks like our suffix still prices and still has words",
  LANGUAGE_CODES.every((code) => {
    const [row] = catalogueAddOnsFor({ groups: [GROUP], products: [SUFFIXED], language: code, defaultLanguage: "en" });
    return row && row.amount === 600 && String(row.description).trim().length > 0;
  }),
);
// …and the de-dupe does NOT recognise it — catalogueRowName strips the tail
// it cannot tell apart from our own, so the name no longer matches the
// product. That is pre-existing and acknowledged in offeredAddOns.js's own
// header ("a decimal count never happens… anything but a digit run before
// the × is left alone"); pinned here, equal in both languages, so the
// translated path is not blamed for it later.
eq(
  "…and the de-dupe misses it equally in the source language and in French, as it always did",
  [
    [...offeredProductCategories({ products: [SUFFIXED], descriptions: ["Door swap (2 × door)"] })],
    [...offeredProductCategories({ products: [SUFFIXED], descriptions: ["Échange de portes (2 × porte)"] })],
  ],
  [[], []],
);
// A per-unit product whose name the catalogue does not declare is not offered
// — unchanged by this commit, and asserted because "the hinges stopped being
// offered in French" would look exactly like this if the scope lookup were
// handed a translated name.
eq(
  "an undeclared per-unit product is offered in no language, as before",
  LANGUAGE_CODES.map((code) =>
    catalogueAddOnsFor({
      groups: [GROUP],
      products: [{ ...HINGES, name: "Hinges (2 × door)" }],
      language: code,
      defaultLanguage: "en",
    }).length,
  ),
  LANGUAGE_CODES.map(() => 0),
);

// The structural de-dupe: a history suggestion for a category a catalogue
// product on the quote belongs to is the same upgrade. Indexed by the source
// name ALONE this matched nothing on a French quote, and the hinges went out
// twice at two prices.
eq(
  "offeredProductCategories matches a row stored in French",
  [...offeredProductCategories({ products: [HINGES, TWO_TONE], descriptions: ["Charnières à fermeture douce (29 × door)"] })],
  [CAB],
);
eq(
  "…and one stored in the source language, as it always did",
  [...offeredProductCategories({ products: [HINGES, TWO_TONE], descriptions: ["Soft-Close Hinges (29 × door)"] })],
  [CAB],
);
eq(
  "…and matches nothing for a row no product wrote",
  [
    offeredProductCategories({ products: [HINGES], descriptions: ["Dust barrier — by hand"] }).size,
    offeredProductCategories({ products: null, descriptions: null }).size,
    offeredProductCategories({ products: [HINGES], descriptions: [null, 7, ""] }).size,
    offeredProductCategories({ products: [{ ...HINGES, translations: "nope" }], descriptions: ["Soft-Close Hinges"] }).size,
  ],
  [0, 0, 0, 1],
);

// The builder's chip and the seed have to produce the same words, or a
// clicked offer lands beside the seeded copy of itself.
ok(
  "the builder's chip says exactly what the seed writes, in every language",
  LANGUAGE_CODES.every((code) => {
    const chip = catalogueOfferFor({ product: HINGES, group: GROUP, language: code, defaultLanguage: "en" });
    const [seeded] = catalogueAddOnsFor({ groups: [GROUP], products: [HINGES], language: code, defaultLanguage: "en" });
    return chip && seeded && chip.description === seeded.description && chip.detail === seeded.detail;
  }),
);
eq("catalogueOfferFor junk is still null", catalogueOfferFor({ product: null, group: null }), null);
// An edit suppresses a chip whose words the quote already carries. On a
// French quote those words are French, so the saved-row comparison has to be
// against the resolved text.
eq(
  "an extra already offered in French is not offered again as a chip",
  builderOfferRows({
    groups: [{ ...GROUP, lineItems: [] }],
    products: [HINGES],
    history: {},
    existing: [{ description: "Charnières à fermeture douce (29 × door)", source: "catalog" }],
    isEdit: true,
    language: "fr",
    defaultLanguage: "en",
  }).byGroup.t1.offers.length,
  0,
);

// ───────────────────────────────────────────────────────────────────────────
section("5. A hand-typed row: the stored draft, read back");
// ───────────────────────────────────────────────────────────────────────────

const TYPED = {
  id: "ao_1",
  description: "Remove the old valance",
  detail: "The strip above the sink comes out and the gap is finished.",
  source: DRAFTABLE_ADD_ON_SOURCE,
  translations: {
    fr: {
      description: "Retirer l'ancienne cantonnière",
      detail: "La bande au-dessus de l'évier est enlevée et le trou est fini.",
      from: "en",
    },
  },
};

eq("the document's language reads the drafted wording", resolveAddOnText(TYPED, "fr"), {
  description: "Retirer l'ancienne cantonnière",
  detail: "La bande au-dessus de l'évier est enlevée et le trou est fini.",
  translated: true,
});
ok(
  "every language with no draft falls back to the typed words, never to a blank",
  OTHERS.filter((c) => c !== "fr").every((code) => {
    const got = resolveAddOnText(TYPED, code);
    return got.description === TYPED.description && got.detail === TYPED.detail && got.translated === false;
  }),
);
eq("an upper-case or padded code still resolves", resolveAddOnText(TYPED, " FR ").translated, true);

const HOSTILE_ROWS = [
  ["null", null],
  ["undefined", undefined],
  ["an empty object", {}],
  ["translations as a string", { description: "x", translations: "fr" }],
  ["translations as an array", { description: "x", translations: [{ description: "y" }] }],
  ["a null entry", { description: "x", translations: { fr: null } }],
  ["an entry that is an array", { description: "x", translations: { fr: ["y"] }}],
  ["an entry with a detail but no description", { description: "x", detail: "d", translations: { fr: { detail: "le d" } } }],
  ["an entry whose description is a number", { description: "x", translations: { fr: { description: 9 } } }],
  ["an entry whose description is blank", { description: "x", translations: { fr: { description: "  " } } }],
  ["a description that is a number", { description: 42 }],
];
for (const [label, row] of HOSTILE_ROWS) {
  let broke = null;
  for (const code of [...LANGUAGE_CODES, "", null, undefined, "xx"]) {
    let got;
    try {
      got = resolveAddOnText(row, code);
    } catch (err) {
      broke = `${String(code)}: threw ${err?.message}`;
      break;
    }
    if (typeof got.description !== "string" || (got.detail !== null && typeof got.detail !== "string")) {
      broke = `${String(code)}: ${JSON.stringify(got)}`;
      break;
    }
  }
  ok(`a row with ${label} resolves to strings in every language`, broke === null, broke || "");
}
// A drafted detail the estimator never wrote would be invented prose on a
// document a homeowner reads — AGENTS.md failure class 5.
eq(
  "no detail in the source means no detail out, whatever the draft says",
  resolveAddOnText(
    { description: "x", detail: null, translations: { fr: { description: "le x", detail: "prose personne n'a écrit" } } },
    "fr",
  ).detail,
  null,
);
eq(
  "a half-drafted entry prints the source, not one translated field and one not",
  resolveAddOnText({ description: "x", detail: "d", translations: { fr: { detail: "le d" } } }, "fr"),
  { description: "x", detail: "d", translated: false },
);

// ── Money ────────────────────────────────────────────────────────────────
//
// Non-negotiable #5: the browser posts addOnIds and the server reprices from
// its own rows. Translation changes WORDS. This hashes the money projection
// of the rows before and after resolution; the two must be identical.
const MONEY_ROWS = [
  { id: "a1", description: "Remove the old valance", detail: "x", amount: "240.00", taxable: true, selected: false, translations: { fr: { description: "Retirer la cantonnière" } } },
  { id: "a2", description: "Soft-Close Hinges (29 × door)", detail: null, amount: 1015, taxable: false, selected: true, translations: null },
];
const moneyOf = (rows) => rows.map((r) => [r.id, r.amount, r.taxable, r.selected]);
const before = md5(moneyOf(MONEY_ROWS));
let moneyMoved = null;
for (const code of [...LANGUAGE_CODES, null, "xx"]) {
  const after = md5(moneyOf(resolveAddOnRows(MONEY_ROWS, code)));
  if (after !== before) {
    moneyMoved = `${String(code)}: ${after} !== ${before}`;
    break;
  }
}
ok(`resolving words moves no money field — md5 ${before} in every language`, moneyMoved === null, moneyMoved || "");
eq("…and resolveAddOnRows keeps every other field", Object.keys(resolveAddOnRows(MONEY_ROWS, "fr")[0]).sort(), [
  "amount",
  "description",
  "detail",
  "id",
  "selected",
  "taxable",
  "translations",
]);
eq("junk in, empty list out", resolveAddOnRows(null, "fr"), []);

// ── The carry-forward, and the drafting itself ───────────────────────────

const carry = carryAddOnTranslations([TYPED, { description: "No draft", detail: null, translations: null }]);
eq("unchanged source text keeps its draft, so a re-save costs nothing", carry({ description: TYPED.description, detail: TYPED.detail }), TYPED.translations);
eq("edited text carries nothing — a draft of wording nobody wrote is stale", carry({ description: "Remove the valance and the trim", detail: TYPED.detail }), null);
eq("an edited DETAIL also invalidates the draft", carry({ description: TYPED.description, detail: "different" }), null);
eq("a row that never had one carries nothing", carry({ description: "No draft", detail: null }), null);
eq("hostile previous rows do not throw", [carryAddOnTranslations(null)({ description: "x" }), carryAddOnTranslations([null, 7, { translations: "no" }])({ description: "x" })], [null, null]);

ok("hasAddOnDraft agrees with the resolver in every language", LANGUAGE_CODES.every((code) => hasAddOnDraft(TYPED, code) === resolveAddOnText(TYPED, code).translated));
eq("hasAddOnDraft on junk", [hasAddOnDraft(null, "fr"), hasAddOnDraft({ translations: "fr" }, "fr"), hasAddOnDraft(TYPED, null)], [false, false, false]);

function fakeDb(rows) {
  const updates = [];
  return {
    updates,
    rows,
    quoteAddOn: {
      findMany: async ({ where, select: _select }) => rows.filter((r) => r.quoteId === where.quoteId && r.source === where.source),
      update: async ({ where, data }) => {
        updates.push({ id: where.id, translations: data.translations });
        const row = rows.find((r) => r.id === where.id);
        if (row) row.translations = data.translations;
        return row;
      },
    },
  };
}
const allowed = async () => ({ allowed: true });
const metered = [];
const record = async (u) => {
  metered.push(u);
};

{
  const db = fakeDb([
    { id: "r1", quoteId: "q", source: "manual", description: "Remove the old valance", detail: "Above the sink.", translations: null },
    { id: "r2", quoteId: "q", source: "manual", description: "Haul away the old doors", detail: null, translations: null },
  ]);
  const calls = [];
  const translate = async (fields, from, targets, { onUsage }) => {
    calls.push({ fields, from, targets });
    onUsage({ model: "gpt-5-mini", promptTokens: 340, completionTokens: 90 });
    return { [targets[0]]: { description: `[${targets[0]}] ${fields.description}`, ...(fields.detail ? { detail: `[${targets[0]}] ${fields.detail}` } : {}) } };
  };
  const res = await draftAddOnTranslations({
    db,
    companyId: "co",
    quoteId: "q",
    language: "fr",
    sourceLanguage: "en",
    userId: "u1",
    translate,
    quota: allowed,
    record,
  });
  eq("both typed rows get the quote's language", [res.drafted, res.skipped], [2, null]);
  eq("…targeting the QUOTE's language, never Company.sendLanguages", calls.map((c) => c.targets), [["fr"], ["fr"]]);
  eq("…from the company's own language", [...new Set(calls.map((c) => c.from))], ["en"]);
  eq("…sending description and detail, and only a detail that exists", calls.map((c) => Object.keys(c.fields).sort()), [["description", "detail"], ["description"]]);
  eq("…stored in Product.translations' shape, with the source language recorded", db.rows[0].translations, {
    fr: { description: "[fr] Remove the old valance", detail: "[fr] Above the sink.", from: "en" },
  });
  eq("…and no invented detail on the row that had none", db.rows[1].translations, { fr: { description: "[fr] Haul away the old doors", from: "en" } });
  eq("every call is metered", metered.map((m) => [m.companyId, m.feature, m.userId, m.promptTokens]), [
    ["co", "quote_add_on_translation", "u1", 340],
    ["co", "quote_add_on_translation", "u1", 340],
  ]);
  // Run again: nothing left to do, nothing paid for.
  metered.length = 0;
  const again = await draftAddOnTranslations({ db, companyId: "co", quoteId: "q", language: "fr", sourceLanguage: "en", translate, quota: allowed, record });
  eq("a second run drafts nothing and spends nothing", [again.drafted, metered.length], [0, 0]);
}

{
  const db = fakeDb([{ id: "r1", quoteId: "q", source: "manual", description: "x", detail: null, translations: null }]);
  const refused = await draftAddOnTranslations({
    db,
    companyId: "co",
    quoteId: "q",
    language: "fr",
    sourceLanguage: "en",
    translate: async () => {
      throw new Error("should not be called");
    },
    quota: async () => ({ allowed: false, reason: "You've used this month's AI allowance." }),
    record,
  });
  eq("over the allowance: no call, the typed words stand, and the reason is reported", [refused.drafted, refused.skipped], [0, "You've used this month's AI allowance."]);
  eq("…and the row is untouched", db.rows[0].translations, null);
}

{
  const db = fakeDb([{ id: "r1", quoteId: "q", source: "manual", description: "x", detail: null, translations: null }]);
  const junk = [{}, { fr: null }, { fr: { description: "" } }, { fr: { description: 7 } }, { de: { description: "y" } }, null];
  let broke = null;
  for (const reply of junk) {
    const res = await draftAddOnTranslations({
      db,
      companyId: "co",
      quoteId: "q",
      language: "fr",
      sourceLanguage: "en",
      translate: async () => reply,
      quota: allowed,
      record,
    });
    if (res.drafted !== 0 || db.rows[0].translations !== null) {
      broke = `${JSON.stringify(reply)} → drafted=${res.drafted} stored=${JSON.stringify(db.rows[0].translations)}`;
      break;
    }
  }
  ok("an unusable reply writes nothing rather than a row that lies about being done", broke === null, broke || "");

  const threw = await draftAddOnTranslations({
    db,
    companyId: "co",
    quoteId: "q",
    language: "fr",
    sourceLanguage: "en",
    translate: async () => {
      throw new Error("network");
    },
    quota: allowed,
    record,
  });
  eq("a throwing translator is swallowed — the extras are already saved", [threw.drafted, threw.skipped], [0, null]);
}

{
  // Only `manual`. Every other source is already produced in the document's
  // language: catalog from the Product's reviewed wording, history and ai
  // from categoryLabelIn, takeoff regenerated on every save.
  const db = fakeDb([
    { id: "c1", quoteId: "q", source: "catalog", description: "Charnières à fermeture douce (29 × door)", detail: null, translations: null },
    { id: "h1", quoteId: "q", source: "history", description: "Nettoyage de gouttières", detail: null, translations: null },
    { id: "t1", quoteId: "q", source: "takeoff", description: "Couloir — 2 couches", detail: null, translations: null },
  ]);
  const res = await draftAddOnTranslations({
    db,
    companyId: "co",
    quoteId: "q",
    language: "fr",
    sourceLanguage: "en",
    translate: async () => {
      throw new Error("should not be called");
    },
    quota: allowed,
    record,
  });
  eq("a catalogue, history, ai or takeoff row is never sent to a model", [res.drafted, db.updates.length], [0, 0]);
}

{
  const db = fakeDb([{ id: "r1", quoteId: "q", source: "manual", description: "x", detail: null, translations: null }]);
  const never = async () => {
    throw new Error("should not be called");
  };
  const cases = [
    ["the quote's language is the company's own", "en"],
    ["no language at all", null],
    ["an empty language", ""],
    ["a language the product does not support", "xx"],
  ];
  let broke = null;
  for (const [label, language] of cases) {
    const res = await draftAddOnTranslations({ db, companyId: "co", quoteId: "q", language, sourceLanguage: "en", translate: never, quota: allowed, record });
    if (res.drafted !== 0) {
      broke = label;
      break;
    }
  }
  ok("no model call when there is nothing to translate into", broke === null, broke || "");
  // And every supported language other than the source DOES reach the model.
  let missed = null;
  for (const code of OTHERS) {
    const fresh = fakeDb([{ id: "r1", quoteId: "q", source: "manual", description: "x", detail: null, translations: null }]);
    const res = await draftAddOnTranslations({
      db: fresh,
      companyId: "co",
      quoteId: "q",
      language: code,
      sourceLanguage: "en",
      translate: async (_f, _from, targets) => ({ [targets[0]]: { description: `[${targets[0]}] x` } }),
      quota: allowed,
      record,
    });
    if (res.drafted !== 1 || !fresh.rows[0].translations?.[code]?.description) {
      missed = code;
      break;
    }
  }
  ok("every supported language other than the source is drafted", missed === null, missed || "");
}

// ───────────────────────────────────────────────────────────────────────────
section("6. Signing is the line, not sending");
// ───────────────────────────────────────────────────────────────────────────

// Q-2026-0078 itself: sent, unsigned, a French client. This is the assertion
// the owner's second report comes down to.
ok("a SENT, unsigned quote may be re-languaged — the owner's own case", quoteLanguageEditable({ status: "sent", sentAt: new Date(), viewedAt: null, signature: null }));
ok("…and one the client has OPENED", quoteLanguageEditable({ status: "sent", sentAt: new Date(), viewedAt: new Date(), signature: null }));
ok("a signed quote never may — the documentHash stands behind it", !quoteLanguageEditable({ status: "sent", signature: { documentHash: "abc" } }));
ok("…nor an accepted one, signature or not", !quoteLanguageEditable({ status: "accepted", signature: null }));
ok("null is not 'changeable'", !quoteLanguageEditable(null) && !quoteLanguageEditable(undefined) && !quoteLanguageEditable("draft"));

// The whole status family, so a fifth QuoteStatus cannot be added without
// this file having an opinion about it.
eq(
  "every QuoteStatus, unsigned",
  QUOTE_STATUSES.map((s) => [s, quoteLanguageEditable({ status: s, signature: null })]),
  QUOTE_STATUSES.map((s) => [s, s !== "accepted"]),
);
eq(
  "…and every QuoteStatus with a signature on it",
  QUOTE_STATUSES.map((s) => quoteLanguageEditable({ status: s, signature: { documentHash: "h" } })),
  QUOTE_STATUSES.map(() => false),
);
// sentAt and viewedAt are no longer part of the GATE.
ok(
  "a timestamp alone never locks a quote",
  [{ sentAt: new Date() }, { viewedAt: new Date() }, { sentAt: new Date(), viewedAt: new Date() }].every((q) =>
    quoteLanguageEditable({ status: "draft", ...q }),
  ),
);

eq(
  "quoteLanguageSeen reads the timestamps, and only them",
  [
    quoteLanguageSeen({ status: "sent", sentAt: new Date(), viewedAt: null }),
    quoteLanguageSeen({ status: "draft", sentAt: null, viewedAt: new Date() }),
    quoteLanguageSeen({ status: "draft", sentAt: null, viewedAt: null }),
    quoteLanguageSeen({ status: "accepted" }),
    quoteLanguageSeen(null),
  ],
  [true, true, false, false, false],
);

// ───────────────────────────────────────────────────────────────────────────
section("7. The copy, and the wiring");
// ───────────────────────────────────────────────────────────────────────────

// Counted from APP_MESSAGES, never typed: the governing list grew from eight
// to eleven mid-build, and a pinned number passes while a language is blank.
const BLOCKS = Object.keys(APP_MESSAGES);
for (const key of ["app.quoteLanguage.locked", "app.quoteLanguage.changeAfterSent", "app.quoteLanguage.rewriteOnSaveSent"]) {
  const missing = BLOCKS.filter((code) => !String(APP_MESSAGES[code]?.[key] || "").trim());
  eq(`${key} is written in all ${BLOCKS.length} interface languages`, missing, []);
  // Untranslated: the same string in two blocks means somebody copied English in.
  const english = APP_MESSAGES.en?.[key];
  const copies = BLOCKS.filter((code) => code !== "en" && APP_MESSAGES[code]?.[key] === english);
  eq(`…and none of them is the English copied over`, copies, []);
}
// Ukrainian and Russian: a sentence ending after an abbreviation's own period
// reads as "р..". None of these end that way, and none should start to.
for (const key of ["app.quoteLanguage.locked", "app.quoteLanguage.changeAfterSent", "app.quoteLanguage.rewriteOnSaveSent"]) {
  for (const code of ["uk", "ru"]) {
    ok(`${code} ${key} carries no doubled full stop`, !/\.\./.test(APP_MESSAGES[code][key]));
  }
}
// The locked sentence now has to give the SIGNING reason, not the sending one.
ok("the English locked sentence says accepted, not merely seen", /accepted/i.test(APP_MESSAGES.en["app.quoteLanguage.locked"]) && !/already seen/i.test(APP_MESSAGES.en["app.quoteLanguage.locked"]));
// And the sent warning has to name a control that exists. It does: the edit
// builder's bottom bar renders app.quoteNew.saveAndSend and that button sends.
ok("the sent warning names the re-send control by its real label", APP_MESSAGES.en["app.quoteLanguage.changeAfterSent"].includes(APP_MESSAGES.en["app.quoteNew.saveAndSend"]));
ok("…and the builder really renders that button", /app\.quoteNew\.saveAndSend/.test(read("app/components/quotes/builder/QuoteTotalsBar.js")));

{
  const bar = read("app/components/quotes/QuoteLanguageBar.js");
  ok("the bar renders the sent warning behind its own prop", /alreadySent && \(/.test(bar) && /app\.quoteLanguage\.changeAfterSent/.test(bar));
  ok("…and picks the rewrite wording that is not a lie on a sent quote", /alreadySent \? "app\.quoteLanguage\.rewriteOnSaveSent" : "app\.quoteLanguage\.rewriteOnSave"/.test(bar));
  ok("…and the client mismatch still renders when locked", /\{mismatch && \(/.test(bar) && !/locked && mismatch/.test(bar));

  // ONE predicate, three readers. A second copy of the test is the drift
  // AGENTS.md failure class 4 describes.
  for (const file of [
    "app/api/quotes/[id]/route.js",
    "app/components/quotes/builder/QuoteBuilder.js",
    "app/app/quotes/[id]/page.js",
  ]) {
    ok(`${file} asks the one predicate`, /quoteLanguageEditable\(/.test(read(file)));
  }
  const route = read("app/api/quotes/[id]/route.js");
  ok("the PATCH re-reads the row and re-runs it there", /quoteLanguageEditable\(existing\)/.test(route));
  ok("…and nothing re-implements the test", !/status === "draft" &&[\s\S]{0,80}sentAt == null/.test(route));
}

{
  // A translations column nothing reads is AGENTS.md failure class 1.
  for (const file of [
    "app/api/public/quotes/[token]/route.js",
    "lib/workOrder/load.js",
    "lib/invoices/createInvoiceFromQuote.js",
    "app/app/quotes/[id]/page.js",
    "app/components/quotes/builder/DocumentBuilder.js",
  ]) {
    ok(`${file} resolves the words before a client reads them`, /resolveAddOn(Rows|Text)\(/.test(read(file)));
  }
  ok("the work order selects the column it resolves from", /translations: true/.test(read("lib/workOrder/load.js")));
  ok("a duplicated quote carries the draft with the words", /translations: a\.translations/.test(read("lib/quotes/duplicateQuote.js")));
  const put = read("app/api/quotes/[id]/add-ons/route.js");
  ok("the extras editor carries drafts forward on a re-save", /carryAddOnTranslations\(/.test(put));
  ok("…and drafts after the transaction, never inside it", put.indexOf("db.$transaction") < put.indexOf("draftAddOnTranslations("));
  ok("…and reports what it drafted rather than saying nothing", /translationsDrafted/.test(put));
  const drafts = read("lib/quotes/addOnTranslations.js");
  ok("the drafting module meters before and after", /checkAiQuota/.test(drafts) && /recordAiUsage/.test(drafts));
  ok("…and goes through lib/i18n/translateContent.js, never a vendor client", /translateFields/.test(drafts) && !/openai|OpenAI/i.test(drafts));
  ok("…and nothing translates at render time", !/translateFields|complete\(/.test(read("lib/quotes/addOnText.js")));
}

console.log(`\n${fail === 0 ? "✓" : "✗"} add-on language: ${pass} passed, ${fail} failed\n`);
process.exit(fail === 0 ? 0 : 1);
