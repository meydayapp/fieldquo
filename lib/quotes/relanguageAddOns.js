// lib/quotes/relanguageAddOns.js
//
// When a quote's language changes, the extras already offered on it change
// with it.
//
// ── The hole this closes, and how it was opened ────────────────────────────
//
// Two things landed together in 804249b4c and between them they left a dead
// control:
//
//   * a catalogue-sourced extra is written in the quote's language AT
//     CREATION, from the Product's own reviewed wording, and keeps
//     `translations: null` — so resolveAddOnText falls through to the
//     `description`/`detail` columns, which is correct for a quote whose
//     language never moves;
//   * the language became movable on any unsigned quote (see
//     lib/quotes/languageLock.js — the boundary is signing, not sending).
//
// Put together: Q-2026-0078 was created in English, its three extras are
// `source: "catalog"` rows written in English, the owner switches it to
// Français and saves, scopeGroupPayload re-derives every book-priced scope
// line into French exactly as designed — and the extras underneath stay in
// English. A control that appears to work and doesn't, which is the first
// thing AGENTS.md names. Hand-typed rows had the same hole from the other
// side: draftAddOnTranslations runs off the extras PUT, so a language change
// made through the quote PATCH never triggered a draft.
//
// ── THE FIGURES ARE NEVER RECOMPUTED ───────────────────────────────────────
//
// This rewrites WORDS. Every row is updated by id with `description`,
// `detail` and `translations` and nothing else, so `amount`, `taxable`,
// `selected`, `selectedAt` and `sortOrder` survive untouched — and that is
// not a detail. A sent quote may already have extras the client TICKED;
// re-languaging must not drop a selection or move a price, and an accepted
// one is unreachable anyway because the language cannot change at all once
// there is a signature or an accepted status.
//
// The `(n × unit)` tail is kept VERBATIM for the same reason. Rebuilding it
// from the intake would re-derive a quantity, and the quantity is what
// `amount` was computed from at creation — a product repriced or an intake
// count edited since would silently put a new number beside an old price.
// splitCatalogueRow keeps the count and the unit and replaces only the name.
//
// ── Row by row ─────────────────────────────────────────────────────────────
//
//   catalog          recovered by name through productIndexByAnyName (the
//                    same index the de-dupe uses) and rewritten through
//                    resolveProductText. Free, no model call.
//   history / ai     the description is a ServiceCategory label — both
//                    sources write categoryLabelIn() (lib/ai/
//                    quoteSuggestions.js), so both are recovered by matching
//                    that label in any language and rewritten the same way.
//                    Free, no model call.
//   manual           nothing knows another wording for text somebody typed,
//                    so draftAddOnTranslations drafts the new language.
//                    Costs AI, metered, best-effort.
//   takeoff          left alone. syncTakeoffAddOns rewrites those rows from
//                    the takeoff on every save, so anything written here
//                    would be deleted by the next one; translating the
//                    takeoff's own wording is a separate job.
//
// A row that matches no product and no category is LEFT EXACTLY AS IT IS.
// Never blanked, never guessed at: a company that renamed a product after
// the quote went out should see the words the client saw, not an empty line.

import {
  CATALOGUE_ADD_ON_SOURCE,
  splitCatalogueRow,
  productIndexByAnyName,
} from "@/lib/quotes/offeredAddOns";
import { resolveProductText } from "@/lib/i18n/translateContent";
import { categoryLabelIn } from "@/lib/ai/quoteSuggestions";
import { draftAddOnTranslations } from "@/lib/quotes/addOnTranslations";

/** The sources whose description is a ServiceCategory label. */
export const CATEGORY_LABEL_SOURCES = ["history", "ai"];

const text = (v) => (typeof v === "string" && v.trim() ? v.trim() : "");
const key = (v) => String(v ?? "").trim().toLowerCase();

/**
 * The new `description` / `detail` for one catalogue row, or null to leave it.
 *
 * Pure. `byName` is productIndexByAnyName's map.
 *
 * @param {{description?: unknown, detail?: unknown}} row
 * @param {Map<string, object>} byName
 * @param {string} language         the quote's NEW language
 * @param {string} defaultLanguage  the company's own
 */
export function relanguagedCatalogueRow(row, byName, language, defaultLanguage) {
  const { name, suffix } = splitCatalogueRow(row?.description);
  if (!name) return null;
  const product = byName instanceof Map ? byName.get(key(name)) : null;
  if (!product) return null;

  const resolved = resolveProductText(product, language, defaultLanguage);
  // Falling back to the product's SOURCE name is right and is not a no-op:
  // switching a French quote back to the company's English means the French
  // row has to become the English one again.
  const shown = text(resolved.name) || text(product.name);
  if (!shown) return null;

  const description = `${shown}${suffix}`;
  const detail = text(resolved.description) ? text(resolved.description).slice(0, 400) : null;
  // A detail the product never had must not become one, and a row whose
  // detail the estimator overwrote by hand is not ours to replace — but we
  // cannot tell those apart, and the row IS a view of the product, which is
  // the same contract the creation seed has. So the product's detail wins,
  // and `null` when it has none.
  if (description === text(row?.description) && detail === (text(row?.detail) || null)) return null;
  return { description: description.slice(0, 200), detail };
}

/**
 * The new `description` for one history/ai row, or null to leave it.
 *
 * Pure. `categories` are ServiceCategory rows with `label` and
 * `labelTranslations`.
 */
export function relanguagedCategoryRow(row, categories, language) {
  const stored = text(row?.description);
  if (!stored) return null;
  const list = Array.isArray(categories) ? categories : [];
  // Matched on the label in ANY language, because the row was written in
  // whatever language the quote had when it was offered.
  const hit = list.find((c) => {
    if (!c) return false;
    if (key(c.label) === key(stored)) return true;
    const t = c.labelTranslations;
    if (!t || typeof t !== "object" || Array.isArray(t)) return false;
    return Object.values(t).some((v) => key(v) === key(stored));
  });
  if (!hit) return null;
  const label = categoryLabelIn(hit, language);
  if (!label || label === stored) return null;
  return { description: label.slice(0, 200) };
}

/**
 * Rewrite a quote's offered extras into its new language.
 *
 * Best-effort by contract and called OUTSIDE the transaction: the language
 * and the scope lines have already committed by the time this runs, and a
 * failure here must never report the save as failed. Returns a tally rather
 * than nothing, so a caller can say what happened instead of being silent.
 *
 * @param {object} p
 * @param {object} p.db
 * @param {string} p.companyId
 * @param {string} p.quoteId
 * @param {string} p.language         the language the quote now has
 * @param {string} p.defaultLanguage  the company's own
 * @param {string|null} [p.userId]
 * @param {Function} [p.draft]        injectable (scripts/check-add-on-language.mjs)
 * @returns {Promise<{rewritten: number, drafted: number, untouched: number}>}
 */
export async function relanguageAddOns({
  db,
  companyId,
  quoteId,
  language,
  defaultLanguage = "en",
  userId = null,
  draft = draftAddOnTranslations,
}) {
  const target = key(language);
  if (!db || !companyId || !quoteId || !target) {
    return { rewritten: 0, drafted: 0, untouched: 0 };
  }

  const rows = await db.quoteAddOn.findMany({
    where: { quoteId },
    // WORDS ONLY. The update below names these three columns and no others,
    // so there is no path from here to a figure.
    select: { id: true, description: true, detail: true, source: true, translations: true },
  });

  const catalogue = rows.filter((r) => r?.source === CATALOGUE_ADD_ON_SOURCE);
  const labelled = rows.filter((r) => CATEGORY_LABEL_SOURCES.includes(r?.source));

  const [products, categories] = await Promise.all([
    catalogue.length
      ? db.product.findMany({
          where: { companyId, active: true },
          select: { id: true, name: true, description: true, translations: true },
        })
      : [],
    labelled.length
      ? db.serviceCategory.findMany({
          // A system trade or one of THIS company's own — never another
          // tenant's custom quote type, the same scope createOfferedAddOns
          // reads them under.
          where: { OR: [{ companyId: null }, { companyId }] },
          select: { id: true, label: true, labelTranslations: true },
        })
      : [],
  ]);
  const byName = productIndexByAnyName(products);

  let rewritten = 0;
  let untouched = 0;

  for (const row of catalogue) {
    const next = relanguagedCatalogueRow(row, byName, target, defaultLanguage);
    if (!next) {
      untouched += 1;
      continue;
    }
    try {
      await db.quoteAddOn.update({
        where: { id: row.id },
        data: { description: next.description, detail: next.detail },
      });
      rewritten += 1;
    } catch (err) {
      console.error("[relanguageAddOns] catalogue row:", err?.message);
      untouched += 1;
    }
  }

  for (const row of labelled) {
    const next = relanguagedCategoryRow(row, categories, target);
    if (!next) {
      untouched += 1;
      continue;
    }
    try {
      await db.quoteAddOn.update({
        where: { id: row.id },
        data: { description: next.description },
      });
      rewritten += 1;
    } catch (err) {
      console.error("[relanguageAddOns] history row:", err?.message);
      untouched += 1;
    }
  }

  // The typed rows. draftAddOnTranslations already skips a row that holds the
  // target language, and skips entirely when the target IS the source — so a
  // quote switched back to the company's own language pays nothing, and
  // switching to a language it has been in before pays nothing either,
  // because the draft from last time is still on the row.
  const { drafted } = await draft({
    db,
    companyId,
    quoteId,
    language: target,
    sourceLanguage: defaultLanguage,
    userId,
  }).catch((err) => {
    console.error("[relanguageAddOns] drafts:", err?.message);
    return { drafted: 0 };
  });

  return { rewritten, drafted, untouched };
}
