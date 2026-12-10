// lib/quotes/addOnTranslations.js
//
// Drafts the wording for an offered extra the estimator TYPED, in the language
// the quote is written in.
//
// ── Which rows reach here, and why only those ──────────────────────────────
//
// The owner, 2026-12: "In the add-ons I wrote it in English but if the quote
// is sent in a different language it should translate it with the translating
// tool we use." Five things write a QuoteAddOn, and four of them already
// answer in the document's language:
//
//   catalog  → resolved from the Product's own reviewed translation when the
//              row is created (lib/quotes/offeredAddOns.js). Free.
//   history  → categoryLabelIn(), a stored trade-name lookup
//              (lib/ai/quoteSuggestions.js). Free.
//   ai       → the same rule-based suggestions, through the same lookup. Free.
//   takeoff  → regenerated from the takeoff on EVERY save
//              (lib/quotes/takeoffAddOns.js), so a draft written here would be
//              deleted by the next save. Deliberately left alone; see the
//              report note rather than pretending it is covered.
//
// That leaves `manual`: words a person typed into the extras editor, with no
// catalogue row behind them and nothing else that knows another language for
// them. Those are the ones the owner is describing, and the only ones that
// cost a model call.
//
// ── Why this is not "machine-translating a document" ───────────────────────
//
// AGENTS.md non-negotiable #6 forbids translating at SEND time, and
// lib/i18n/translateContent.js's header draws the line precisely: translating
// a stored value a company authored, once, and caching it, is authoring-time
// work; translating a document on its way out is not. This runs once, when
// the estimator saves the extras, and writes a stored value. Every later
// render — page, PDF, invoice, work order — reads that same stored value and
// says the same words. Nothing is translated at render time, which is both
// #6's rule and the reason a per-render model call would be a per-render bill.
//
// ── The target is the QUOTE's language, not Company.sendLanguages ──────────
//
// `sendLanguages` is the list a company says it sends in, and for the company
// this was reported on it is `[]` — nothing in the product ever writes it. It
// is the right source for a PRODUCT, which has no document to belong to and
// needs a wording per language the company might send in. An offered extra
// belongs to exactly one quote, which is written in exactly one language, and
// that language is the only one worth paying for. An empty `sendLanguages`
// must not be able to stop a French quote getting French extras.
//
// ── Best-effort, after the write, never blocking ───────────────────────────
//
// Same contract as the product routes beside it: the extras are already saved
// when this runs, a quota refusal or a failed call leaves the estimator's own
// words on the document (a visibly English line on a French quote, which is
// what shipped before this existed and is honest), and nothing here can turn
// a saved list into an error.

import { translateFields } from "@/lib/i18n/translateContent";
import { checkAiQuota, recordAiUsage } from "@/lib/ai/usage";
import { isSupported } from "@/app/i18n/languages";

/** The only `source` whose words nothing else knows another language for. */
export const DRAFTABLE_ADD_ON_SOURCE = "manual";

const text = (v) => (typeof v === "string" && v.trim() ? v.trim() : "");

/**
 * The entry a row already holds for `language`, if it is usable.
 *
 * Pure, and exported so the carry-forward in the PUT route and the "does this
 * still need drafting" test here cannot disagree about what counts as done.
 */
export function hasAddOnDraft(row, language) {
  const code = typeof language === "string" ? language.trim().toLowerCase() : "";
  const all = row?.translations;
  if (!code || !all || typeof all !== "object" || Array.isArray(all)) return false;
  const entry = all[code];
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) return false;
  return Boolean(text(entry.description));
}

/**
 * Carry a row's existing drafts forward when its SOURCE TEXT has not changed.
 *
 * The extras editor replaces the whole list on every save (delete-then-create
 * — see the PUT route's own note on why). Without this, every "Save extras"
 * press would throw away the drafts and pay for them again: a cost per save
 * rather than a cost per wording, on a panel an estimator opens repeatedly
 * while building a quote.
 *
 * Keyed on description+detail, not on id: the new rows have no ids yet. Two
 * rows with identical source text get the same draft, which is correct — the
 * draft is a function of the text.
 *
 * @param {Array} previous  rows as they were, with `translations`
 * @returns {(row: {description: string, detail: string|null}) => object|null}
 */
export function carryAddOnTranslations(previous) {
  const byText = new Map();
  for (const row of Array.isArray(previous) ? previous : []) {
    const all = row?.translations;
    if (!all || typeof all !== "object" || Array.isArray(all)) continue;
    const key = `${text(row.description).toLowerCase()}\u0000${text(row.detail).toLowerCase()}`;
    if (!byText.has(key)) byText.set(key, all);
  }
  return (row) => {
    const key = `${text(row?.description).toLowerCase()}\u0000${text(row?.detail).toLowerCase()}`;
    return byText.get(key) ?? null;
  };
}

/**
 * Draft the quote's language for every hand-typed extra that lacks it.
 *
 * @param {object} p
 * @param {object} p.db
 * @param {string} p.companyId
 * @param {string} p.quoteId
 * @param {string|null} p.language        the quote's own language
 * @param {string} p.sourceLanguage       the company's — what the typed text is in
 * @param {string|null} [p.userId]        for the usage row's attribution
 * @param {Function} [p.translate]        injectable for scripts/check-add-on-language.mjs
 * @param {Function} [p.quota]            injectable
 * @param {Function} [p.record]           injectable
 * @returns {Promise<{drafted: number, skipped: string|null}>}
 */
export async function draftAddOnTranslations({
  db,
  companyId,
  quoteId,
  language,
  sourceLanguage = "en",
  userId = null,
  translate = translateFields,
  quota = checkAiQuota,
  record = recordAiUsage,
}) {
  const target = typeof language === "string" ? language.trim().toLowerCase() : "";
  const from = typeof sourceLanguage === "string" && sourceLanguage.trim()
    ? sourceLanguage.trim().toLowerCase()
    : "en";

  // Writing in the language it was typed in is the common case and costs
  // nothing: the columns already say what the client reads.
  if (!target || target === from || !isSupported(target)) {
    return { drafted: 0, skipped: null };
  }
  if (!companyId || !quoteId || !db) return { drafted: 0, skipped: null };

  const rows = await db.quoteAddOn.findMany({
    where: { quoteId, source: DRAFTABLE_ADD_ON_SOURCE },
    select: { id: true, description: true, detail: true, translations: true },
  });
  const pending = rows.filter((r) => text(r.description) && !hasAddOnDraft(r, target));
  if (!pending.length) return { drafted: 0, skipped: null };

  // Checked ONCE for the batch, before any call — a quote offers at most
  // eight extras, so re-checking between them would be more database reads
  // than model calls. A company over its allowance keeps its typed words.
  const verdict = await quota(companyId).catch(() => ({ allowed: false, reason: "quota check failed" }));
  if (!verdict?.allowed) return { drafted: 0, skipped: verdict?.reason || "over allowance" };

  let drafted = 0;
  for (const row of pending) {
    const fields = { description: text(row.description) };
    const detail = text(row.detail);
    if (detail) fields.detail = detail;

    let out = {};
    try {
      out = await translate(fields, from, [target], {
        onUsage: (u) =>
          record({
            companyId,
            feature: "quote_add_on_translation",
            userId,
            ...u,
          }),
      });
    } catch (err) {
      // translateFields already swallows its own failures and returns {}; this
      // is the belt for a throw it does not catch. Never rethrown: the extras
      // are saved and this is the part that was allowed to fail.
      console.error("[addOnTranslations] draft failed:", err?.message);
      out = {};
    }

    const entry = out?.[target];
    const description = text(entry?.description);
    // No description, no entry. The resolver treats a blank description as
    // "still missing" (lib/quotes/addOnText.js says why), so writing a
    // half-row would only make the stored data lie about being done.
    if (!description) continue;

    const merged =
      row.translations && typeof row.translations === "object" && !Array.isArray(row.translations)
        ? { ...row.translations }
        : {};
    merged[target] = {
      description,
      // Only ever a detail when there was one to translate — inventing prose
      // the estimator never wrote would be AGENTS.md failure class 5, on a
      // line a homeowner reads.
      ...(detail ? { detail: text(entry?.detail) || detail } : {}),
      // Diagnostic: which language the source was taken to be in. The
      // resolver does not read it; a future re-draft after the company
      // changes its default language will want to know.
      from,
    };

    try {
      await db.quoteAddOn.update({ where: { id: row.id }, data: { translations: merged } });
      drafted += 1;
    } catch (err) {
      console.error("[addOnTranslations] write failed:", err?.message);
    }
  }

  return { drafted, skipped: null };
}
