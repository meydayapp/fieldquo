// app/i18n/comparePages/index.js
//
// The /compare catalogue, one module per language.
//
// ══ Why its own directory rather than more keys in messages.js ═════════════
//
// Same reason app/i18n/featurePages/ and app/i18n/industries/ have one: 204
// keys times ten languages is 2,040 strings, and dropping them into the middle
// of messages.js would make that file unreadable and every future diff to it
// unreviewable. The merge happens in messages.js, into the MARKETING half —
// which is the part that matters. MESSAGE_KEYS is read off MARKETING.en, and
// check:translations gates a deploy on full coverage of MESSAGE_KEYS in every
// offered language. So a /compare key added without its nine translations
// fails the build rather than shipping an English sentence to a Spanish reader,
// which is exactly the failure this whole directory was created to fix.
//
// ══ On the two languages nobody on the team reads ══════════════════════════
//
// Punjabi and Tagalog were drafted rather than natively authored, as
// industries/index.js already records for its own. They are complete and
// idiomatic enough to ship and they are the two worth putting in front of a
// native speaker before these pages become an acquisition channel for those
// communities. The sentences to check first are the ones that CONCEDE — the
// "What FieldQuo does not do" block and the entry-price panel. A concession
// that has drifted narrower in translation reads as a promise in the reader's
// own language, which is worse than the English it replaced.
//
// Mandarin was here before the picker offered it: the catalogue carried zh
// while app/i18n/languages.js deliberately did not, because no Han face was
// bundled for the PDF renderer. That held-back state ended on 2026-12-07 —
// the face is bundled and zh is offered — so this file is now an ordinary
// language catalogue rather than one written ahead of its picker.
//
// What has NOT changed is the reason it needs watching: /compare is not gated
// by check:translations, so this is still the one catalogue that can fall
// behind English quietly, in any language.

// Extensions included on purpose, exactly as featurePages/index.js carries
// them. Webpack resolves either way, but scripts/check-translations.mjs and
// scripts/check-marketing-i18n.mjs run under plain node, whose ESM resolver
// does not guess extensions — without them both checks die at import time,
// which is precisely how the coverage gate came to be silently broken before.
import en from "./en.js";
import fr from "./fr.js";
import es from "./es.js";
import uk from "./uk.js";
import pa from "./pa.js";
import tl from "./tl.js";
import de from "./de.js";
import zh from "./zh.js";
import ko from "./ko.js";
import it from "./it.js";
import ru from "./ru.js";

export const COMPARE_PAGE_MESSAGES = { en, fr, es, uk, pa, tl, de, zh, ko, it, ru };

/** Every key the English source defines — what the coverage check measures. */
export const COMPARE_PAGE_KEYS = Object.keys(en);
