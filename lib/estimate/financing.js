// lib/estimate/financing.js
//
// Whether, and how, a company offers financing to a homeowner.
//
// ══ FieldQuo never invents a monthly payment ═══════════════════════════════
//
// This is the whole point of the file, and it's why `financingOffer` returns
// mode/note/url and nothing else. FieldQuo does not provide financing. So a
// "$182/month" figure FieldQuo invents — the way the original cabinet site did
// it, at a hardcoded 15% APR — is a term the CONTRACTOR would be held to that
// nobody at the contractor ever agreed. It is the same failure as the phone
// agent quoting a price the business hasn't seen, and it's refused the same
// way: `financingOffer` has no APR, no term and no payment in its return shape.
//
// What a company CAN do is one of three honest things:
//
//   contact   "We offer financing — ask us." Their own wording, their own
//             terms, arranged directly with them. No number from us.
//   provider  A hand-off to a real financing provider (Shop Pay, Affirm, a
//             bank). The PROVIDER quotes the terms on their own page; we only
//             send the homeowner there. Still no number from us.
//   stated    The company types its OWN APR and term below, and a monthly
//             illustration is computed from them. That was always the missing
//             third option: the objection above is about whose terms they are,
//             not about arithmetic, and terms the company typed are the
//             company's. The maths lives in lib/financing/monthlyEstimate.js,
//             which enforces the rule that makes this safe — no terms stated,
//             no figure shown, with no default APR and no default term to fall
//             back on. `normaliseTerms` is imported from there rather than
//             re-implemented here so the write path and the display path can
//             never disagree about what counts as a stated term.
//
// Off by default, because most contractors don't finance and a financing
// mention they didn't ask for reads as a promise.
//
// Pure. Give it the company's saved setting; it returns what's safe to show.

import { normaliseTerms } from "@/lib/financing/monthlyEstimate";

/** http(s) only — a `javascript:`/`data:` URL under a contractor's brand is their reputation. */
function safeHttpUrl(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const u = new URL(value.trim());
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

/** The note as stored — trimmed and clamped exactly as normaliseFinancing saves it — or null. */
function ownFinancingNote(financing) {
  return typeof financing?.note === "string" && financing.note.trim()
    ? financing.note.trim().slice(0, 400)
    : null;
}

/**
 * The phrase entries a reader loads before calling financingOffer:
 * `await loadPhrases(db, companyId, language, financingPhrases(financing))`.
 * Empty when financing is off or the company wrote no note (the built-in
 * sentence below is already in every language), so those cost no query.
 */
export function financingPhrases(financing) {
  if (!financing || typeof financing !== "object" || !financing.enabled) return [];
  const note = ownFinancingNote(financing);
  return note ? [{ ns: "financingNote", text: note }] : [];
}

/**
 * What to show a homeowner about financing, or null.
 *
 * @param financing  the company's saved setting:
 *                   { enabled, note, url }  — url present means "provider"
 * @param {object} opts { language, tr }
 *                   `tr` is loadPhrases()'s lookup (lib/i18n/phrases.js),
 *                   loaded by the caller for financingPhrases(financing) in
 *                   the reader's language. The company's note is drafted into
 *                   the other languages when it is saved; passing the lookup
 *                   in, rather than reading it here, keeps this function pure
 *                   and synchronous for the check scripts. Absent → the note
 *                   exactly as the company wrote it.
 * @returns null when off, else:
 *   { mode: "contact"|"provider", note: string|null, url: string|null }
 *
 * Note that there is NO monthly figure, APR or term in the return shape. There
 * is nowhere for one to come from, by design.
 */
export function financingOffer(financing, { language = "en", tr = null } = {}) {
  if (!financing || typeof financing !== "object" || !financing.enabled) return null;

  const url = safeHttpUrl(financing.url);
  const own = ownFinancingNote(financing);
  // The drafted translation when there is one, else the company's own words
  // — tr never returns an empty string, and a non-string from a broken
  // lookup falls back rather than printing "undefined" to a homeowner.
  const translated = own && typeof tr === "function" ? tr("financingNote", own) : own;
  const note =
    typeof translated === "string" && translated.trim()
      ? translated.trim().slice(0, 400)
      : own;

  // A provider hand-off needs a working link; without one it's really the
  // "ask us" case, so it degrades to contact rather than showing a dead button.
  const mode = url ? "provider" : "contact";

  // Never blank: if the company enabled financing but wrote no note, fall back
  // to a plain, true sentence — "available, ask us" — that promises no terms.
  //
  // In every document language it has, because this sentence renders on the
  // quote approval page and the instant estimate — an English line in the
  // middle of an otherwise Punjabi document is the failure the whole i18n
  // layer exists to prevent. Chinese and Korean were added 2026-12-07.
  // Russian is still missing and falls through to the English below; that gap
  // predates the CJK work and wants its own fix, not a guess made in passing.
  const fallbackNote =
    {
      en: "Financing is available — ask us for details.",
      fr: "Du financement est disponible — demandez-nous les détails.",
      es: "Hay financiación disponible: pregúntenos por los detalles.",
      uk: "Доступне фінансування — запитайте нас про деталі.",
      pa: "ਵਿੱਤ ਸਹੂਲਤ ਉਪਲਬਧ ਹੈ — ਵੇਰਵਿਆਂ ਲਈ ਸਾਨੂੰ ਪੁੱਛੋ।",
      tl: "May available na financing — tanungin ninyo kami sa mga detalye.",
      de: "Eine Finanzierung ist möglich – fragen Sie uns nach den Einzelheiten.",
      it: "È disponibile un finanziamento: ci chieda i dettagli.",
      // ── Chinese and Korean, added 2026-12-07 ──────────────────────────────
      //
      // After `it`, which is where app/i18n/languages.js LANGUAGE_CODES puts
      // them; this table's order is that list, minus the two and minus ru,
      // whose absence here is older than this change and not ours to invent.
      //
      // This sentence is the one place FieldQuo speaks for a contractor about
      // CREDIT, so it says only what the English says: financing exists, ask
      // them. No rate, no term, no monthly figure, no approval, and in
      // particular no 无息 / 무이자 — an interest-free claim nobody made.
      // 分期付款 and 할부 금융 are the words lib/i18n/clientDocCopy.js already
      // prints for `financingAvailable` on the quote, so the estimate and the
      // quote name the same thing the same way.
      //
      // Neither language marks number; there is no one/many branch here to
      // collapse. Korean carries 을 on 금융, a Korean noun, so no inflecting
      // postposition lands on anything interpolated — nothing is, in this one.
      zh: "可以分期付款——详情请向我们咨询。",
      ko: "할부 금융을 이용하실 수 있습니다 — 자세한 내용은 문의해 주세요.",
    }[language] || "Financing is available — ask us for details.";

  return { mode, note: note || fallbackNote, url };
}

/** The call-to-action label for a provider hand-off, per language. */
export function financingCtaLabel(language = "en") {
  return (
    {
      fr: "Voir les options de financement",
      es: "Ver opciones de financiación",
      uk: "Переглянути варіанти фінансування",
      pa: "ਫ਼ਾਇਨੈਂਸਿੰਗ ਦੇ ਵਿਕਲਪ ਵੇਖੋ",
      tl: "Tingnan ang mga opsiyon sa financing",
      de: "Finanzierungsmöglichkeiten ansehen",
      it: "Vedi le opzioni di finanziamento",
      // Between `it` and `ru`, the LANGUAGE_CODES slot. These are the labels
      // lib/i18n/clientDocCopy.js already draws for `financingCta`, reused
      // rather than re-coined: it is the same button, and a homeowner who sees
      // one wording on the quote and another in the estimate email reads two
      // offers. Both open the PROVIDER's page, which is where any rate or term
      // is stated — this label promises nothing by itself.
      zh: "查看分期方案",
      ko: "할부 조건 보기",
      ru: "Посмотреть варианты финансирования",
    }[String(language || "en").slice(0, 2)] || "See financing options"
  );
}

/**
 * Normalise a submitted financing setting for storage.
 *
 * Clamps the note, validates the URL (dropped if not http(s)), and coerces
 * enabled to a real boolean — so a malformed save can't store a
 * `javascript:` URL or a novel-length note.
 *
 * The APR/term pair goes through normaliseTerms, which is all-or-nothing and
 * has no defaults: anything it can't read as a real stated rate AND a real
 * stated term is stored as two nulls, and two nulls mean no monthly figure is
 * ever shown. A garbled save therefore degrades to the "ask us" offer, never to
 * a made-up instalment.
 */
export function normaliseFinancing(input) {
  if (!input || typeof input !== "object") {
    return { enabled: false, aprPct: null, termMonths: null };
  }
  const { aprPct, termMonths } = normaliseTerms(input);
  return {
    enabled: Boolean(input.enabled),
    note:
      typeof input.note === "string" && input.note.trim()
        ? input.note.trim().slice(0, 400)
        : null,
    url: safeHttpUrl(input.url),
    aprPct,
    termMonths,
  };
}
