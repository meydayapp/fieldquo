// lib/quotes/offeredAddOns.js
//
// The optional extras a quote OFFERS the client — the rows they tick on their
// copy — pre-filled from the company's own Products & Services catalogue.
//
// ── What the "Offered" section is, and why it was empty ────────────────────
//
// QuoteAddOn rows are the extras printed at the bottom of a quote with a
// checkbox: the client ticks the ones they want on /q/<token>, the server
// reprices from its own rows (non-negotiable #5), and the ticked ones join
// the accepted total. Three things fed that list: an estimator typing one,
// the AI review's "often sold alongside" suggestions, and a painting
// takeoff's optional rooms (lib/quotes/takeoffAddOns.js). Nothing fed it
// for a cabinet quote — instant or hand-built — so the owner opened
// Q-2026-0003 to "Nothing offered yet" under a section he could not place:
// "there should be either some AI recommendations for that — I'm assuming
// some of the add-ons? I don't know if it's client-entered."
//
// The company already owns the answer. Settings > Products & Services holds
// the add-ons FieldQuo seeded for each trade (app/data/standardAddOns.js —
// soft-close hinges $35/door, a two-tone finish $600 flat) at the company's
// OWN prices, linked to the categories they belong to. This turns those into
// offered rows when a quote is created, priced from the company's rows and
// this quote's own counts, so both an instant draft and a hand-built quote
// open with the trade's extras already offered, each removable.
//
// ── Only what this quote can honestly price ────────────────────────────────
//
// A per-door product needs a door count. The cabinet group's intake carries
// one (doorCount / drawerCount), so "Soft-Close Hinges, 25 doors" is $875 —
// the number the client would be charged. A per-unit product whose unit this
// quote cannot count (per hole, per sq ft, per hour) is NOT offered at the
// unit price: a homeowner ticking "$12" and being charged $300 is the wrong
// surprise, and ticking "$12" and getting $12 of handles is the other. Flat
// products are offered as-is. The estimator adds anything else by hand,
// priced by hand — which is what the "Add another" button is for.
//
// ── A count is not the same as the count ───────────────────────────────────
//
// That rule had a hole, and the owner found it: "window add-on counting ALL
// the doors and drawers as a window". Having a door count is not the same as
// the add-on covering every door. Soft-close hinges do go on all of them;
// glass inserts go in the two feature doors beside the hood. Both are a
// per-door row at the company's own price, and both were multiplied by the
// intake count, so a twenty-nine-door kitchen was offered "Glass Inserts
// (29 × door) = $2,465" — the first of the two wrong surprises above, written
// by us and ticked by the homeowner.
//
// Which it is cannot be read off a Product row; it is a fact about the
// upgrade, so app/data/standardAddOns.js states it (`spans`) and
// standardAddOnUnitScope() answers by name. "every" prices across the intake
// count, byte for byte as before. "some" prices at the declared typical
// count, capped by what the job has, with the count in the description so the
// document says what is offered. A product the company wrote itself declares
// nothing, and an undeclared per-unit product takes the SAME path as an
// uncountable unit — not offered — because the number we would print is a
// guess about scope and the paragraph above is about exactly that.
//
// ── Seeded ONCE, at creation ───────────────────────────────────────────────
//
// Never on read, never on re-save: an estimator who removes the hinges and
// saves must not find them back on the next open. The PUT route replaces the
// non-takeoff rows wholesale (app/api/quotes/[id]/add-ons), so a removed
// catalogue row stays removed. The rows carry `source: "catalog"` so the
// panel can say where they came from.

// ── The words, in the language of the document ─────────────────────────────
//
// The owner, 2026-12: "In the add-ons I wrote it in English but if the quote
// is sent in a different language it should translate it." A catalogue row
// needs NO model call to answer that: the Product it comes from already
// carries the company's own reviewed wording per language
// (Product.translations), written at authoring time and read by a human —
// exactly the distinction lib/i18n/translateContent.js's header draws
// between what is allowed and what #6 forbids. So this resolves through
// resolveProductText and the row is written in the quote's language from the
// start. Nothing is translated at send time and nothing is translated at
// render time.
//
// `language` absent is not "English": it means the caller did not say, and
// resolveProductText treats a missing language as the source text — which is
// byte for byte what every row said before this existed.
import { resolveProductText } from "@/lib/i18n/translateContent";
import { standardAddOnUnitScope } from "@/app/data/standardAddOns";

const CAP = 8; // the editor's own cap — more than a handful is a second quote

export const CATALOGUE_ADD_ON_SOURCE = "catalog";

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

/** Which intake count a product's unit multiplies, if any. */
const COUNT_BY_UNIT = {
  door: "doorCount",
  doors: "doorCount",
  "per door": "doorCount",
  drawer: "drawerCount",
  drawers: "drawerCount",
  "per drawer": "drawerCount",
};
const FLAT_UNITS = new Set(["flat", "job", "each job", "per job", "lump sum", "fixed", ""]);

/**
 * The offered rows a quote's scope groups and the company's catalogue imply.
 *
 * Pure. `products` are Product rows with their categories inline
 * (`categories: [{ id }]`); `groups` are scope groups with `categoryId` and
 * `intakeValues`.
 *
 * @param {object} p
 * @param {Array<{categoryId:string, intakeValues?:object}>} p.groups
 * @param {Array<{id:string, name:string, description?:string, unit?:string, unitPrice?:number|string, active?:boolean, translations?:object, categories?:Array<{id:string}>}>} p.products
 * @param {number} [p.room]  how many rows may still be added (CAP minus what exists)
 * @param {string|null} [p.language]  the DOCUMENT's language — which of the
 *   product's reviewed wordings to print. Null/absent prints the source text.
 * @param {string} [p.defaultLanguage]  the company's own language, i.e. which
 *   language `product.name` is written in.
 * @returns {Array<{description:string, detail:string|null, amount:number, taxable:boolean, source:string, sortOrder:number}>}
 */
/**
 * The product NAME behind an offered catalogue row, recovered from the row's
 * own text.
 *
 * Not a guess and not fuzzy matching: the suffix is written four lines below
 * this file's own `description`, as `name (n × unit)`, so this parses OUR
 * format back. It exists because a stored QuoteAddOn carries no productId —
 * there is no column — and a row already on the quote still has to be
 * recognisable as the product it came from. A description nothing here wrote
 * (the estimator's own row) comes back unchanged, which matches no product
 * and is the right answer.
 */
// A decimal count never happens — quantity is floored — and the unit is the
// product's own free text, so anything but a digit run before the × is left
// alone rather than stripped on a guess.
//
// ONE regex, three readers (catalogueRowName, splitCatalogueRow and through
// it lib/quotes/relanguageAddOns.js). A second copy that drifted would mean
// the re-language step stripping a suffix the de-dupe still sees, or the
// reverse.
const ROW_SUFFIX = /\s*(\(\d+\s*×\s*[^()]{1,40}\))$/u;

export function catalogueRowName(description) {
  return splitCatalogueRow(description).name;
}

/**
 * An offered catalogue row's text, split into the product's name and the
 * `(n × unit)` tail this file wrote.
 *
 * Exported for re-languaging a row that is already on a quote: the NAME is
 * language and gets replaced, the tail is a count and a unit and is kept
 * verbatim. Rebuilding the tail from the intake instead would re-derive a
 * quantity, and a quantity is what `amount` was computed from — see
 * lib/quotes/relanguageAddOns.js on why the figures are never recomputed.
 *
 * @param {unknown} description
 * @returns {{name: string, suffix: string}} suffix is "" when there is none,
 *   and includes its own leading space when there is, so
 *   `name + suffix` reconstructs the original.
 */
export function splitCatalogueRow(description) {
  const text = String(description ?? "").trim();
  const hit = ROW_SUFFIX.exec(text);
  if (!hit) return { name: text, suffix: "" };
  return { name: text.slice(0, hit.index).trim(), suffix: ` ${hit[1]}` };
}

/**
 * The company's catalogue indexed by every name a row of ours could carry —
 * the source `name` and every translated one.
 *
 * A QuoteAddOn has no productId column (there is no column; see
 * catalogueRowName above), and since catalogue rows are written in the
 * DOCUMENT's language the text on a French quote is the French name. Indexed
 * by `p.name` alone, every lookup from a non-English quote missed.
 *
 * First writer wins on a collision: two products sharing one translated name
 * is a catalogue problem, and the second has no better claim than the first.
 *
 * Shared by offeredProductCategories (the de-dupe) and relanguageAddOns (the
 * rewrite) so the two cannot disagree about which product a row came from.
 */
export function productIndexByAnyName(products) {
  const byName = new Map();
  const key = (v) => String(v ?? "").trim().toLowerCase();
  for (const p of Array.isArray(products) ? products : []) {
    if (!p || !p.name) continue;
    if (!byName.has(key(p.name))) byName.set(key(p.name), p);
    const all = p.translations;
    if (!all || typeof all !== "object" || Array.isArray(all)) continue;
    for (const entry of Object.values(all)) {
      const name = entry && typeof entry === "object" ? key(entry.name) : "";
      if (name && !byName.has(name)) byName.set(name, p);
    }
  }
  return byName;
}

export function catalogueAddOnsFor({
  groups,
  products,
  room = CAP,
  language = null,
  defaultLanguage = "en",
}) {
  const rows = [];
  const seen = new Set();
  const list = Array.isArray(products) ? products : [];

  for (const g of Array.isArray(groups) ? groups : []) {
    if (!g?.categoryId) continue;
    const intake = g.intakeValues && typeof g.intakeValues === "object" ? g.intakeValues : {};
    for (const p of list) {
      if (!p || p.active === false) continue;
      const price = num(p.unitPrice);
      if (!(price > 0)) continue;
      const linked = (Array.isArray(p.categories) ? p.categories : []).some((c) => c?.id === g.categoryId);
      if (!linked) continue;
      // The SOURCE name throughout the decisions below, never the translated
      // one. Two reasons, and both of them bite:
      //
      //   * `seen` keyed on the source name means the SET of rows a quote
      //     offers is identical in every language. Keyed on the translated
      //     name, two products sharing one French name would collapse into
      //     one row on a French quote and stay two on an English one — the
      //     same job offering different extras depending on the language.
      //   * standardAddOnUnitScope() matches app/data/standardAddOns.js by
      //     its English seed name. Hand it "Charnières à fermeture douce" and
      //     it answers null, which sends a per-door product down the "unit
      //     this quote cannot count" path and the hinges stop being offered
      //     at all on every French quote.
      const name = String(p.name || "").trim();
      if (!name || seen.has(name.toLowerCase())) continue;

      const unit = String(p.unit || "").trim().toLowerCase();
      let quantity = null;
      if (FLAT_UNITS.has(unit)) quantity = 1;
      else if (COUNT_BY_UNIT[unit]) {
        const n = Math.floor(num(intake[COUNT_BY_UNIT[unit]]));
        const scope = standardAddOnUnitScope(name);
        if (n > 0 && scope?.spans === "every") quantity = n;
        // Capped by the job: a one-door vanity is not offered two glass doors.
        else if (n > 0 && scope?.spans === "some") quantity = Math.min(scope.typicalUnits, n);
      }
      // A unit this quote cannot count, or one it can count without knowing
      // how many of them this add-on is: not offered at a price that is not
      // the price — see the header.
      if (!quantity) continue;

      seen.add(name.toLowerCase());
      const amount = Math.round(price * quantity * 100) / 100;
      // The company's own reviewed wording for this language, or the source
      // text when there is none. `missing` is deliberately ignored here: the
      // quote builder's language bar already warns the author about gaps
      // before the save (QuoteLanguageBar), and refusing to offer an extra
      // because its French name has not been filled in would silence a
      // sellable upgrade over a wording gap.
      const resolved = resolveProductText(p, language, defaultLanguage);
      const shown = String(resolved.name || "").trim() || name;
      rows.push({
        // The unit is NOT translated, and that is the right answer rather
        // than an omission: `Product.unit` is the company's own free text
        // ("door", "porte", "sq ft", "ea") with no translation column and no
        // review screen, so the only honest thing to print is what they
        // typed. Translating it would mean guessing at a word on a document
        // a homeowner reads, and getting "per door" wrong is exactly the
        // wrong surprise this file's header is about.
        description:
          quantity > 1 ? `${shown} (${quantity} × ${String(p.unit).trim()})` : shown,
        detail: resolved.description ? String(resolved.description).trim().slice(0, 400) : null,
        amount,
        taxable: true,
        source: CATALOGUE_ADD_ON_SOURCE,
        sortOrder: 50 + rows.length,
      });
      if (rows.length >= room) return rows;
    }
  }
  return rows;
}

/**
 * Seed a NEW quote's offered extras from the catalogue. Returns how many rows
 * were written. Writes nothing when the quote already offers something the
 * estimator or the review put there — this is a starting point, never a
 * reset.
 *
 * Best-effort by contract, like syncTakeoffAddOns: the quote is committed by
 * the time this runs, and a failure here must not fail the save.
 *
 * @param {object} prisma
 * @param {{ companyId: string, quoteId: string, scopeGroups: Array, language?: string|null, defaultLanguage?: string }} p
 *   `language` is the quote's own — the rows are written in it, so the client
 *   reads the company's reviewed French wording and not its English source.
 *   Omitted, the rows are written in the source language exactly as before.
 */
export async function seedCatalogueAddOns(
  prisma,
  { companyId, quoteId, scopeGroups, language = null, defaultLanguage = "en" },
) {
  const groups = (Array.isArray(scopeGroups) ? scopeGroups : []).filter((g) => g?.categoryId);
  if (!groups.length) return 0;

  // ── "Has anyone decided yet?" is a question the row count cannot answer ──
  //
  // The count below was this function's only guard, and it reads an empty
  // list as "nobody has touched this" — which is the same mistake the review
  // panel made, and the one the owner hit: delete every extra, save, and the
  // catalogue is a careless caller away from writing them all back. Both
  // callers today are create paths (POST /api/quotes, lib/estimate/
  // createEstimateQuote.js) where nothing has been curated yet, so this is
  // not firing — it is the invariant being enforced rather than left to
  // depend on where the function happens to be called from.
  //
  // Checked BEFORE the count, and the count kept rather than replaced: a
  // quote whose list already has rows but was never saved by a human still
  // must not be topped up, which is exactly what the old guard was for.
  const quote = await prisma.quote.findUnique({
    where: { id: quoteId },
    select: { addOnsCuratedAt: true },
  });
  if (quote?.addOnsCuratedAt) return 0;

  const existing = await prisma.quoteAddOn.count({
    where: { quoteId, source: { not: "takeoff" } },
  });
  if (existing > 0) return 0;

  const products = await prisma.product.findMany({
    where: { companyId, active: true },
    // `translations` is load-bearing, not decoration: without it in the
    // select, resolveProductText finds no entry, reports `missing`, and
    // returns the English source — a French quote offering English extras
    // that LOOKS like the feature works. Every call site that prices a
    // catalogue row has to select it.
    select: { id: true, name: true, description: true, unit: true, unitPrice: true, active: true, translations: true, categories: { select: { id: true } } },
  });
  const rows = catalogueAddOnsFor({ groups, products, room: CAP, language, defaultLanguage }).map((r) => ({ ...r, quoteId }));
  if (!rows.length) return 0;
  await prisma.quoteAddOn.createMany({ data: rows });
  return rows.length;
}
