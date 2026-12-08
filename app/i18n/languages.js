// app/i18n/languages.js
//
// The languages FieldQuo supports, and why these eleven.
//
// English and French are Canada's official languages — non-negotiable.
// Spanish is the largest non-English language in the US by an enormous
// margin. The remaining three are chosen for TRADES specifically rather than
// from national speaker totals:
//
//   Punjabi — ~568k Canadian home speakers (2021 census) and heavily
//             represented in Canadian construction. Likelier to matter on a
//             job site than Mandarin, despite Mandarin's larger national count.
//   Tagalog — ~525k in Canada, ~1.7M in the US, similarly concentrated in
//             skilled trades and services.
//   Ukrainian — not a top-10 language nationally. Carried over because it
//             serves a real customer base (TrueFinish's clients). Business
//             reason, not a statistical one.
//
// Deliberately NOT included despite larger national numbers: Mandarin and
// Cantonese. Add them if the customer data justifies it — but every language
// here is an ongoing translation burden on every new string, so the list
// should stay short and evidence-driven.
//
// `dir` is here so adding Arabic later (rtl) doesn't require touching every
// consumer of this module.

export const LANGUAGES = [
  { code: "en", label: "EN", name: "English", nativeName: "English", dir: "ltr" },
  { code: "fr", label: "FR", name: "French", nativeName: "Français", dir: "ltr" },
  { code: "es", label: "ES", name: "Spanish", nativeName: "Español", dir: "ltr" },
  { code: "uk", label: "УК", name: "Ukrainian", nativeName: "Українська", dir: "ltr" },
  { code: "pa", label: "ਪਾ", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", dir: "ltr" },
  { code: "tl", label: "TL", name: "Tagalog", nativeName: "Tagalog", dir: "ltr" },
  { code: "de", label: "DE", name: "German", nativeName: "Deutsch", dir: "ltr" },
  { code: "it", label: "IT", name: "Italian", nativeName: "Italiano", dir: "ltr" },
  // ── Simplified Chinese, offered 2026-12-07 at the owner's request ────────
  //
  // The header above says Mandarin was deliberately left out. That was true
  // and the reason was never the speaker count: the DOCUMENT side could not
  // draw it. lib/documents/pdfFont.js bundled no Han face, so a Chinese quote
  // PDF would have reached a homeowner as blank boxes on their contractor's
  // own letterhead — the one failure mode AGENTS.md puts above all others.
  //
  // What unblocked it is a Noto Sans SC subset in the font chain, swept the
  // same way Korean was (21,950 renders, 0 crashes) and proved by rendering a
  // real quote and reading it back off the page, not by reasoning about it.
  //
  // Simplified only. `zh` throughout this repo is zh-Hans, the catalogues are
  // written in it, and the bundled face is the SC cut — a traditional form
  // renders as a blank box. Offering zh-Hant means another catalogue and
  // another 3 MB face, and nobody has asked for one.
  { code: "zh", label: "中", name: "Chinese", nativeName: "简体中文", dir: "ltr" },
  // ── Korean, offered 2026-12-07, the day after the Han face landed ────────
  //
  // Korean was the inverse of Chinese. The FONT was never the blocker — a Noto
  // Sans KR subset went into lib/documents/pdfFont.js weeks earlier and has
  // been drawing client names on English quotes ever since, because a homeowner
  // called 김민준 needs his name rendered whatever language the document is in.
  // What was missing was the words: there was no `ko` object in appMessages.js
  // at all, and no ko block in any of the document tables.
  //
  // Some of it existed and could not be reached. app/i18n/featurePages/ko.js,
  // industries/ko.js, comparePages/ko.js and homePage/ko.js had sat on main for
  // weeks with no index.js importing them, and productPages/ko.js was committed
  // EMPTY. Those are wired up now, and the marketing base came off the parked
  // branch wip/i18n-ko-pt-ru-20261103 rather than being rewritten.
  //
  // Like Chinese, the bundled face is a national-standard subset (KS X 1001,
  // 2,350 of Hangul's 11,172 syllables), so a rare syllable renders as a blank
  // box rather than mojibake. scripts/check-cjk-pdf-charset.mjs holds every
  // PDF-bound Korean string to it.
  { code: "ko", label: "한", name: "Korean", nativeName: "한국어", dir: "ltr" },
  // Russian — asked for by the owner (2026-12-07). Cyrillic, which the PDF
  // fonts already draw for Ukrainian, so there is no document-language
  // blocker the way there is for Han. Its interface catalogue is a draft; see
  // the note beside APP_REVIEW_PENDING in app/i18n/appMessages.js for what
  // that means and which screens a fluent speaker should read first.
  { code: "ru", label: "RU", name: "Russian", nativeName: "Русский", dir: "ltr" },
];

export const LANGUAGE_CODES = LANGUAGES.map((l) => l.code);

export const DEFAULT_LANGUAGE = "en";

export function isSupported(code) {
  return LANGUAGE_CODES.includes(String(code || "").toLowerCase());
}

export function languageMeta(code) {
  return (
    LANGUAGES.find((l) => l.code === String(code || "").toLowerCase()) ||
    LANGUAGES[0]
  );
}

// Maps a browser Accept-Language value ("fr-CA", "pa-IN") onto a supported
// code. Falls back to English rather than guessing at a near-match.
export function normalizeLanguage(value) {
  const raw = String(value || "").toLowerCase();
  if (!raw) return DEFAULT_LANGUAGE;
  const base = raw.split(/[-_]/)[0];
  return isSupported(base) ? base : DEFAULT_LANGUAGE;
}
