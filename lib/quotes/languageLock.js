// lib/quotes/languageLock.js
//
// Can this quote's language still change?
//
// ── Why this is allowed at all ────────────────────────────────────────────
//
// AGENTS.md non-negotiable #6 says a document keeps the language it was
// created in, and states its reason: "a signed PDF must keep saying what it
// said". Nothing is machine-translated at send time, and that stays true.
//
// A draft that was never sent, never opened by the client and never signed has
// no such copy. Nobody outside the company has read a word of it, so there is
// no promise to keep — and changing its language is not translation at all.
// The save RE-DERIVES every catalogue-sourced line from the company's own
// price book in the quote's current language (scopeGroupPayload in
// lib/quotes/builderPayload.js), so re-languaging a never-seen draft is
// re-authoring from the book. The purpose of #6 is preserved, not relaxed.
//
// The obvious alternative — refuse every change after creation — is what the
// code did, and it is what the owner hit on 2026-12: he set a client to
// French, the quote he had just saved stayed English, and there was no control
// anywhere to put it right short of deleting the quote and starting again.
//
// The gate is deliberately all four conditions, not just `status === "draft"`.
// A draft CAN have been sent (a send that was later reopened leaves
// `sentAt` standing, and `viewedAt` records the client opening the link), and
// a signature can sit on a row whose status is still being worked out. Any one
// of those means a stranger has the old words.
//
// Callers: the server gate in app/api/quotes/[id]/route.js (re-read from the
// row on every PATCH, never trusted from the request), the builder's language
// bar, and the saved quote's detail screen. One predicate, three readers —
// three copies of this test is exactly the drift AGENTS.md failure class #4
// describes.

/**
 * @param {{status?: string|null, sentAt?: unknown, viewedAt?: unknown, signature?: unknown}|null|undefined} quote
 *   A quote row, or the JSON of one. Null/undefined → false: not knowing
 *   whether anyone has seen it is not the same as knowing nobody has.
 * @returns {boolean}
 */
export function quoteLanguageEditable(quote) {
  if (!quote || typeof quote !== "object") return false;
  return (
    quote.status === "draft" &&
    quote.sentAt == null &&
    quote.viewedAt == null &&
    quote.signature == null
  );
}
