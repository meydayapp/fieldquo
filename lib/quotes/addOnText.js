// lib/quotes/addOnText.js
//
// What an offered extra SAYS, in the language of the document it appears on.
//
// ── Why a QuoteAddOn needs this and a Product already had it ───────────────
//
// The owner, 2026-12: "In the add-ons I wrote it in English but if the quote
// is sent in a different language it should translate it with the translating
// tool we use." Two different rows were behind that one sentence, and they
// get two different answers:
//
//   CATALOGUE-SOURCED (`source: "catalog"`) — the words come from a Product
//     the company already had translated and reviewed. Those rows are now
//     written in the quote's own language at creation
//     (lib/quotes/offeredAddOns.js resolves through resolveProductText), so
//     `description`/`detail` ALREADY say what the client reads and
//     `translations` stays null. Free, no model call.
//
//   HAND-TYPED (`source: "manual"`, and the review's own rows) — there is no
//     catalogue entry to resolve, so lib/quotes/addOnTranslations.js drafts
//     one into `translations` after the save and this reads it back.
//
// This function cannot tell the two apart and does not need to: prefer the
// stored entry for the document's language, fall back to the columns. A
// catalogue row has no entry and falls back to text that is already right; a
// hand-typed row has one and uses it.
//
// ── Fallback is the source text, never a blank and never a guess ───────────
//
// A missing or failed draft leaves the estimator's own words on the document.
// That is a visibly English line on a French quote, which is honest and is
// what shipped before this existed. The alternative — printing nothing, or
// translating at render time — is either a hole in the offer or a per-render
// bill on a document that must render identically every time. See
// AGENTS.md non-negotiable #6 and lib/i18n/translateContent.js's header.

const text = (v) => (typeof v === "string" && v.trim() ? v.trim() : null);

/**
 * The description and detail a QuoteAddOn row should print in `language`.
 *
 * Pure, and total: every input shape returns usable strings. Executed against
 * hostile rows by scripts/check-add-on-language.mjs.
 *
 * @param {{description?: unknown, detail?: unknown, translations?: unknown}|null|undefined} addOn
 * @param {string|null|undefined} language  the DOCUMENT's language
 * @returns {{description: string, detail: string|null, translated: boolean}}
 */
export function resolveAddOnText(addOn, language) {
  const sourceDescription = text(addOn?.description) || "";
  const sourceDetail = text(addOn?.detail);

  const code = typeof language === "string" ? language.trim().toLowerCase() : "";
  const all = addOn?.translations;
  // A Json column holds whatever was put in it: an array, a string, null. Only
  // a plain object can carry a per-language entry.
  const entry =
    code && all && typeof all === "object" && !Array.isArray(all) ? all[code] : null;
  const entryDescription =
    entry && typeof entry === "object" && !Array.isArray(entry) ? text(entry.description) : null;
  const entryDetail =
    entry && typeof entry === "object" && !Array.isArray(entry) ? text(entry.detail) : null;

  // A drafted detail with no drafted description is half an answer, and
  // printing one translated and one not reads worse than printing neither —
  // the same rule applyDraftBatch applies to a product (a blank name means
  // "still missing"). So the description decides.
  if (!entryDescription) {
    return { description: sourceDescription, detail: sourceDetail, translated: false };
  }

  return {
    description: entryDescription,
    // A detail the estimator never wrote has nothing to fall back TO, and a
    // drafted detail for an absent source would be invented prose on a
    // document a homeowner reads (AGENTS.md failure class 5).
    detail: sourceDetail ? entryDetail || sourceDetail : null,
    translated: true,
  };
}

/**
 * The same, applied to a list, keeping every other field.
 *
 * @param {Array} rows
 * @param {string|null|undefined} language
 */
export function resolveAddOnRows(rows, language) {
  return (Array.isArray(rows) ? rows : []).map((row) => {
    const { description, detail } = resolveAddOnText(row, language);
    return { ...row, description, detail };
  });
}
