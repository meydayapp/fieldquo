// lib/quotes/builderRequest.js
//
// The body QuoteBuilder posts — POST /api/quotes on a create, PATCH
// /api/quotes/[id] on an edit — as one pure function of the screen's state.
//
// ── Why it left the component ───────────────────────────────────────────────
//
// The builder now has two layouts over one state (lib/quotes/builderLayout.js).
// The promise that makes the second layout safe is that it changes nothing
// about what reaches the API, and a promise about bytes is checked with
// bytes: scripts/check-doc-builder.mjs runs a fixture quote through this
// function and through a transcript of the assembly this replaced (commit
// f74a2d13's inline literal in runSave) and requires the two md5s to match.
// Neither layout builds a request of its own; both call runSave, and runSave
// calls this.
//
// Key ORDER is part of the shape — it is what the hash measures — so the
// object is written in exactly the order the inline literal wrote it.
//
// Non-negotiable #5 holds here as it did there: every money figure in the
// body is the clamped, server-recomputed-anyway total the screen showed
// (`discount` is the CLAMPED figure quoteTotals worked with), the scope
// groups carry their line items and the server reprices from its own rows,
// and the cost block is inputs only.

/**
 * @param {object} p
 * @param {boolean} p.isEdit
 * @param {Array}   p.groupsPayload   scopeGroupPayload() per group
 * @param {object=} p.costing         costingPayload(), or undefined to say
 *                                    nothing about costing at all
 * @param {boolean} p.canEditScope    false on a decided quote — PATCH refuses
 *                                    scopeGroups there, so they are omitted
 * @param {boolean} p.assignedToTouched
 * @param {string}  p.assignedToId
 * @param {string=} p.version         the updatedAt this screen loaded
 * @param {string=} p.againstVersion  a stale-write retry's target
 * @param {string=} p.clientId        create only
 * @param {number=} p.composeSeconds  create only
 * @param {string=} p.language        create only — the document's language
 * @param {string=} p.relanguage      edit only, and only while the gate in
 *                                    lib/quotes/languageLock.js is open
 */
export function quoteRequestBody({
  isEdit,
  subtotal,
  appliedDiscount,
  tax,
  taxEnabled,
  total,
  notes,
  reviewNotes,
  processNotes,
  validUntil,
  clientPhotos,
  siteAddress,
  costing,
  groupsPayload,
  canEditScope,
  assignedToTouched,
  assignedToId,
  version,
  againstVersion,
  clientId,
  composeSeconds,
  language,
  // The "Often added with this" clicks — references, never amounts (see
  // lib/quotes/builderOffers.js). Appended LAST and only when there is at
  // least one, so a request that clicked none is byte-identical to the
  // request before this existed — the md5s in scripts/check-doc-builder.mjs
  // and scripts/check-custom-factors.mjs hold it to that.
  offerAddOns = null,
  // The drawing read a create was drafted from (lib/planRead/). Appended LAST
  // and only when present, for the reason offerAddOns gives.
  sourcePlanReadId = null,
  // The client's PO (lib/documents/clientPo.js). `undefined` — the screen
  // neither had one nor touched the box — adds NO key, so every request that
  // never involved a PO is byte-identical to the request before the field
  // existed (the md5s in scripts/check-doc-builder.mjs hold it to that).
  // Appended last, after the offers and the plan read, for the same reason.
  clientPoNumber = undefined,
  // EDIT only: a different client picked for this draft ("Use a different
  // client for this quote") — PATCH repoints this one quote's clientId and
  // touches no client record (app/api/quotes/[id]/route.js, "Who the quote
  // is for"). Null when the client is the one the screen loaded, and then no
  // key is added, so every edit that never changed the client is
  // byte-identical to the request before this existed.
  changedClientId = null,
  // CREATE only: Quote.presentation as the Presentation tab left it — the
  // proposal's section switches and document selection (lib/proposal/
  // sections.js). Null until the estimator states something, and while it is
  // null NO key is added, so every save that never opened that tab is
  // byte-identical to the request before this existed (the md5s in
  // scripts/check-doc-builder.mjs hold it to that). Appended last, after the
  // PO, for the same reason.
  //
  // Not on an edit: there the panel PATCHes /api/quotes/[id]/presentation
  // itself, immediately, and re-posting the same three fields through the
  // quote's own PATCH would be two writers for one column.
  presentation = null,
  // The time-limited promotion — the saving and its deadline
  // (lib/quotes/promoDiscount.js). `undefined` on both means the screen
  // neither carried one nor touched the boxes, and then NO key is added, so
  // every save that never involved a promotion is byte-identical to the
  // request before this existed (the md5s in scripts/check-doc-builder.mjs
  // and scripts/check-custom-factors.mjs hold it to that). Appended last,
  // after the presentation, for the same reason.
  //
  // Sent as a PAIR whenever either is stated, including as two empty strings:
  // that is how clearing a promotion reaches the route, and half a pair is
  // refused there rather than half-written.
  promoDiscount = undefined,
  promoEndsAt = undefined,
  // EDIT only: a new language for a draft nobody outside the company has seen
  // (lib/quotes/languageLock.js). Null — which is every other save, and every
  // save made before this existed — adds NO key, so those requests are
  // byte-identical to what they were; the md5s in scripts/check-doc-builder.mjs
  // hold it to that. Appended last, after the promotion, for the same reason.
  //
  // A separate parameter rather than reusing `language`: the caller passes
  // `language` on every save, create and edit alike, and the edit branch has
  // always ignored it. Letting it through now would re-language every draft
  // edit silently, including one whose estimator never touched the control.
  // The route re-reads the row and re-runs the gate regardless — this is a
  // request, not a permission.
  relanguage = null,
}) {
  const offers =
    Array.isArray(offerAddOns) && offerAddOns.length ? { offerAddOns } : {};
  const po = clientPoNumber === undefined ? {} : { clientPoNumber: String(clientPoNumber ?? "") };
  const promo =
    promoDiscount === undefined && promoEndsAt === undefined
      ? {}
      : {
          promoDiscountAmount: String(promoDiscount ?? ""),
          promoEndsAt: String(promoEndsAt ?? ""),
        };
  const shared = {
    subtotal,
    // The CLAMPED figure quoteTotals worked with, not the raw box. If someone
    // typed 50000 off a 4850 quote, the screen already showed 4850 off and a
    // total of 0; saving the 50000 would put a number on the document that
    // contradicts the total beside it.
    discount: appliedDiscount,
    tax,
    taxEnabled,
    total,
    notes,
    reviewNotes,
    processNotes,
    validUntil: validUntil || null,
    clientPhotos,
    siteAddress: String(siteAddress || "").trim() || null,
    ...(costing !== undefined ? { costing } : {}),
  };

  if (isEdit) {
    return {
      ...shared,
      // Omitted once the client has decided: the API refuses line-item
      // changes on a decided quote, and sending them would fail the whole
      // save including the notes and the expiry that are still legitimately
      // editable.
      ...(canEditScope ? { scopeGroups: groupsPayload } : {}),
      // Only when the picker was actually touched — a routine save (a note,
      // an expiry date) must not silently re-post the assignee and trip
      // quote:assign for someone who never meant to reassign anything.
      ...(assignedToTouched && { assignedToId: assignedToId || null }),
      // The version this screen is editing FROM. Omitted entirely when there
      // isn't one — the route reads a missing field as "unguarded".
      ...((againstVersion ?? version)
        ? { expectedUpdatedAt: againstVersion ?? version }
        : {}),
      // Not on a decided quote: the offer is settled there, and the route
      // would decline it anyway.
      ...(canEditScope ? offers : {}),
      // The caller decides: it passes `undefined` once the PO is locked (a
      // decided quote that already carries one — the route refuses a change
      // there), and a value when a decided quote that never had one is
      // given one (app/api/quotes/[id]/route.js).
      ...po,
      ...(typeof changedClientId === "string" && changedClientId ? { clientId: changedClientId } : {}),
      ...promo,
      ...(typeof relanguage === "string" && relanguage ? { language: relanguage } : {}),
    };
  }

  return {
    ...shared,
    clientId,
    composeSeconds,
    scopeGroups: groupsPayload,
    // Always created as a draft. Only a confirmed send promotes it, in
    // app/api/quotes/[id]/send.
    status: "draft",
    language,
    // Omitted on the default "(unassigned)" pick — POST /api/quotes resolves
    // that to whoever is saving.
    ...(assignedToId && { assignedToId }),
    ...offers,
    ...(typeof sourcePlanReadId === "string" && sourcePlanReadId ? { sourcePlanReadId } : {}),
    ...po,
    ...(presentation ? { presentation } : {}),
    ...promo,
  };
}
