// app/i18n/industries/index.js
//
// Industry page content per language, with English as the fallback.
//
// All ten languages are now written. Punjabi, Tagalog and Russian were drafted
// rather than natively authored — see the header notes in pa.js and tl.js, and
// the note beside APP_REVIEW_PENDING in app/i18n/appMessages.js for Russian.
// They're complete and idiomatic enough to ship, but they're the three worth
// putting in front of a native speaker before these pages become a primary
// acquisition channel for those communities.
//
// ru.js was on main for a month before this index imported it: the file was
// written, complete and reachable by nothing, which looks exactly like a
// language nobody had translated. If you add a module here, add its import in
// the same commit.

import en from "./en";
import fr from "./fr";
import es from "./es";
import uk from "./uk";
import pa from "./pa";
import tl from "./tl";
import de from "./de";
import zh from "./zh";
import ko from "./ko";
import it from "./it";
import ru from "./ru";

export const INDUSTRY_MESSAGES = { en, fr, es, uk, pa, tl, de, zh, ko, it, ru };

/**
 * Resolves industry page content for a language, falling back field by field
 * to English. Field-level (not file-level) fallback means a partially
 * translated trade still shows whatever HAS been translated.
 */
export function industryContentFor(slug, language = "en") {
  const dict = INDUSTRY_MESSAGES[language] || en;
  const trade = dict.trades?.[slug];
  const fallback = en.trades?.[slug];
  if (!trade && !fallback) return null;

  return {
    label: trade?.label || fallback?.label || slug,
    headline: trade?.headline || fallback?.headline || "",
    description: trade?.description || fallback?.description || "",
    pains: trade?.pains?.length ? trade.pains : fallback?.pains || [],
  };
}

export function industryChromeFor(language = "en") {
  const dict = INDUSTRY_MESSAGES[language] || en;
  return { ...en.chrome, ...(dict.chrome || {}) };
}

/**
 * The roofing walk-through's words (app/(marketing)/industries/[slug]/
 * showcase/), key by key over English like the chrome. The nested `how`
 * list and `materials` map are taken whole from one language, never mixed:
 * half a numbered list in French and half in English reads as broken.
 */
export function industryShowcaseFor(language = "en") {
  const dict = INDUSTRY_MESSAGES[language] || en;
  const own = dict.showcase || {};
  return {
    ...en.showcase,
    ...own,
    how: Array.isArray(own.how) && own.how.length === en.showcase.how.length ? own.how : en.showcase.how,
    materials: { ...en.showcase.materials, ...(own.materials || {}) },
  };
}
