// lib/quotes/languageLock.js
//
// Can this quote's language still change?
//
// ── Where the line is, and why it moved ───────────────────────────────────
//
// SIGNING is the line, not sending. Moved here on the owner's instruction,
// 2026-12-09: "In the edit mode I should also be able to change the language,
// I don't see that." He was on Q-2026-0078 — `sent`, unsigned, a French
// client — and the language block rendered as a padlock.
//
// ── Why that honours non-negotiable #6 rather than relaxing it ─────────────
//
// AGENTS.md #6 says a document keeps the language it was created in, and it
// states its own reason: "a signed PDF must keep saying what it said."
// The thing with a commitment behind it is the SIGNED copy. `Quote.signature`
// holds `documentHash`, a sha256 of the exact priced content at the moment of
// signing (lib/documents/signatureAudit.js), and re-languaging a signed quote
// would invalidate that hash — the audit record would no longer describe the
// document it is the audit of. That is the case #6 exists for, and it is still
// absolutely closed.
//
// A quote that was merely SENT and not signed carries no such commitment.
// Nobody has agreed to anything; an email went out. The realistic case is
// exactly the owner's — "I sent it in the wrong language, let me fix it and
// send it again" — and the old rule's answer to that was to delete the quote
// and build it over. That is not protecting the client, it is losing the work.
//
// And this still is not translation. The save RE-DERIVES every
// catalogue-sourced line from the company's own price book in the quote's new
// language (scopeGroupPayload in lib/quotes/builderPayload.js), so switching
// is re-authoring from the book, not machine-translating a document. Lines and
// notes somebody typed keep the words they were typed in. Nothing is
// translated at send time and nothing is translated at render time; #6's
// purpose is preserved.
//
// ── What changing it does NOT do ───────────────────────────────────────────
//
// It does not reach the copy already in the client's inbox. There is no
// unsend. The quote has to be sent again — the builder's own "Save & send"
// does that, and the language bar says so in exactly those words
// (app.quoteLanguage.changeAfterSent) rather than implying a re-send that
// does not happen by itself.
//
// ── The two states, exactly ────────────────────────────────────────────────
//
//   HARD LOCKED, never changeable:
//     * `signature != null` — somebody signed; a documentHash stands behind it.
//     * `status === "accepted"` — the offer was taken. Accepted-by-hand rows
//       carry no signature, so testing the signature alone would leave an
//       agreed quote re-languageable.
//
//   CHANGEABLE: everything else — `draft`, `sent`, `viewed`, `declined`,
//     `expired` — whatever `sentAt` and `viewedAt` say. Those two timestamps
//     are no longer part of the test; they now only decide which WARNING the
//     builder shows (quoteLanguageSeen below), because "the client has a copy
//     in the other language" is a true and useful thing to say and is not a
//     reason to refuse.
//
// `declined` is deliberately changeable: a declined quote is often re-worked
// and re-sent, and nothing was committed to. `expired` likewise.
//
// Callers: the server gate in app/api/quotes/[id]/route.js (re-read from the
// row on every PATCH, never trusted from the request), the builder's language
// bar, and the saved quote's detail screen. ONE predicate, three readers —
// three copies of this test is exactly the drift AGENTS.md failure class #4
// describes.

/** The statuses that put a quote's language beyond changing. */
const DECIDED_STATUSES = new Set(["accepted"]);

/**
 * @param {{status?: string|null, signature?: unknown}|null|undefined} quote
 *   A quote row, or the JSON of one. Null/undefined → false: not knowing
 *   whether anything was committed to is not the same as knowing nothing was.
 * @returns {boolean}
 */
export function quoteLanguageEditable(quote) {
  if (!quote || typeof quote !== "object") return false;
  if (quote.signature != null) return false;
  return !DECIDED_STATUSES.has(quote.status);
}

/**
 * Has anyone outside the company already got a copy in the current language?
 *
 * Separate from the predicate above ON PURPOSE. This does not gate anything;
 * it decides what the language bar SAYS. A changeable quote that has already
 * gone out must not be described with the draft wording ("Nobody outside the
 * company has seen this draft…"), which would be plainly false — and the
 * estimator needs telling that changing it here does not reach the copy the
 * client already has.
 *
 * @param {{sentAt?: unknown, viewedAt?: unknown}|null|undefined} quote
 * @returns {boolean}
 */
export function quoteLanguageSeen(quote) {
  if (!quote || typeof quote !== "object") return false;
  return quote.sentAt != null || quote.viewedAt != null;
}
