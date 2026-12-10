// app/api/quotes/[id]/add-ons/route.js
//
// The optional extras offered at the bottom of a quote.
//
// GET — list them.  PUT — replace the whole list.
//
// Replace-the-list rather than per-row create/update/delete because that's
// what the editor actually is: a small array the user reorders and edits in
// place, saved in one go. Diffing it on the client to produce three kinds of
// request would be more code and more ways to end up out of sync.
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { memberOrRefusal } from "@/lib/apiMember";
import { levelOrRefusal } from "@/lib/permissions/apiGate";
import { requirePermission } from "@/lib/permissions";
import { canSeeMoney } from "@/lib/permissions/enforce";
import { TAKEOFF_ADD_ON_SOURCE } from "@/lib/quotes/takeoffAddOns";
import { CATALOGUE_ADD_ON_SOURCE } from "@/lib/quotes/offeredAddOns";
import {
  carryAddOnTranslations,
  draftAddOnTranslations,
} from "@/lib/quotes/addOnTranslations";

const money = (v) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0;
};

export async function GET(request, { params }) {
  const _params = await params;
  const { member, response } = await memberOrRefusal(request);
  if (response) return response;

  const { full, response: denied } = await levelOrRefusal(
    member,
    "quotes",
    "view_only",
    "see quotes",
  );
  if (denied) return denied;

  const quote = await db.quote.findFirst({
    where: { id: _params.id, companyId: member.companyId },
    select: { id: true, addOnsCuratedAt: true },
  });
  if (!quote) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const addOns = await db.quoteAddOn.findMany({
    where: { quoteId: _params.id },
    orderBy: { sortOrder: "asc" },
  });

  // An add-on's amount is the price of the upsell — the whole point of the
  // row. GET /api/quotes/[id] strips it (stripDocumentMoney) for a reader
  // without showPricing; this list handed it straight back.
  const mayPrice = canSeeMoney(full);
  return NextResponse.json({
    addOns: addOns.map((a) => {
      if (mayPrice) return { ...a, amount: Number(a.amount) };
      const { amount: _a, ...rest } = a;
      return { ...rest, pricingHidden: true };
    }),
    // Threaded through the list the panel already fetches, rather than a
    // second request for one timestamp — the panel needs both in the same
    // breath to know whether a review may append to this list. Shape changed
    // from a bare array to an object for this: there is exactly one caller
    // (app/components/quotes/SuggestAddOns.js), and a wrapper it has to
    // unwrap is better than a timestamp smuggled as a property on an array,
    // which JSON.stringify silently drops.
    addOnsCuratedAt: quote.addOnsCuratedAt,
  });
}

export async function PUT(request, { params }) {
  const _params = await params;
  const { member, response } = await memberOrRefusal(request);
  if (response) return response;

  try {
    requirePermission(member.role, "quote:create");
  } catch (err) {
    return NextResponse.json(
      { error: err.message },
      { status: err.status || 403 },
    );
  }

  // The coarse role is the floor, not the answer: every employee carries
  // "quote:create", so this write was open to a member whose grid said view
  // only. An add-on is a priced row on the offer the client ticks.
  const { response: denied } = await levelOrRefusal(
    member,
    "quotes",
    "view_create_edit",
    "edit quotes",
  );
  if (denied) return denied;

  const quote = await db.quote.findFirst({
    where: { id: _params.id, companyId: member.companyId },
    // `language` so a hand-typed extra can be drafted into the language the
    // document is written in — see the draft call at the foot of this handler.
    select: { id: true, status: true, language: true },
  });
  if (!quote) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Once the client has decided, the offer is settled. Editing the extras on
  // an accepted quote would rewrite the thing they agreed to — and because
  // the invoice is built from the selected rows, it would also silently
  // change what they get billed. Revise by issuing a new quote.
  if (quote.status === "accepted" || quote.status === "declined") {
    return NextResponse.json(
      {
        error: `This quote has already been ${quote.status}. Create a new quote to change what's on offer.`,
      },
      { status: 409 },
    );
  }

  const body = await request.json().catch(() => ({}));
  const incoming = Array.isArray(body?.addOns) ? body.addOns : [];

  // The drafts this quote already holds, read BEFORE the delete below so the
  // rows that come back unchanged keep theirs. This handler is replace-the-
  // list, so without it every "Save extras" press would discard the drafted
  // French wording and pay the model for it again — a cost per save instead
  // of a cost per wording, on a panel an estimator opens repeatedly.
  const priorRows = await db.quoteAddOn.findMany({
    where: { quoteId: _params.id },
    select: { description: true, detail: true, translations: true },
  });
  const carry = carryAddOnTranslations(priorRows);

  // Rows a takeoff owns are not editable here. They are derived from the scope
  // group's own takeoff every time the quote is saved (see
  // lib/quotes/takeoffAddOns.js), so an edit accepted here would be silently
  // overwritten by the next save — which is worse than refusing it. They are
  // dropped from the incoming list and excluded from the delete below, so this
  // handler replaces exactly the rows it is allowed to own.
  const rows = incoming
    .filter((a) => a?.source !== TAKEOFF_ADD_ON_SOURCE)
    .filter((a) => String(a?.description || "").trim())
    .slice(0, 8) // more than a handful of extras is a second quote, not an upsell
    .map((a, i) => {
      const description = String(a.description).trim().slice(0, 200);
      const detail = a.detail ? String(a.detail).trim().slice(0, 400) : null;
      // Carried from the row this replaces when the SOURCE TEXT is identical
      // — matched on the normalised strings above, which is what was stored.
      // Edited text carries nothing, and is re-drafted below: a draft of
      // wording nobody wrote any more is the stale half of a row.
      const translations = carry({ description, detail });
      return {
        quoteId: _params.id,
        description,
        detail,
        ...(translations ? { translations } : {}),
        amount: money(a.amount),
        taxable: a.taxable !== false,
        // Offset past the takeoff-derived rows, which number themselves from 0.
        // Without this the two sets interleave arbitrarily on `orderBy sortOrder`
        // and the client's list reshuffles every time the quote is re-saved.
        sortOrder: 100 + i,
        // "catalog" survives a re-save so the panel keeps saying where the
        // row came from; anything unrecognised is the estimator's own.
        source: ["manual", "history", "ai", CATALOGUE_ADD_ON_SOURCE].includes(a.source)
          ? a.source
          : "manual",
      };
    });

  // An extra with no price can't be ticked — the client would be approving an
  // unknown amount. Caught here rather than in the browser because the browser
  // isn't the thing that has to be right.
  const unpriced = rows.filter((r) => r.amount <= 0);
  if (unpriced.length) {
    return NextResponse.json(
      {
        error: `Give every optional extra a price before saving: ${unpriced
          .map((r) => r.description)
          .join(", ")}.`,
      },
      { status: 400 },
    );
  }

  // Wholesale replace in a transaction, so a failure halfway can't leave the
  // quote showing no extras at all.
  //
  // The curation marker is written in the SAME transaction, not after it.
  // This handler is the only thing behind the "Save extras" button, so
  // reaching here means a human decided what this quote offers — including
  // deciding it offers nothing. A marker written outside the transaction
  // could be lost while the rows landed, and a saved empty list that still
  // looks un-curated is the exact bug this column exists to close
  // (Quote.addOnsCuratedAt says why at length).
  const curatedAt = new Date();
  await db.$transaction([
    db.quoteAddOn.deleteMany({
      where: { quoteId: _params.id, source: { not: TAKEOFF_ADD_ON_SOURCE } },
    }),
    ...(rows.length ? [db.quoteAddOn.createMany({ data: rows })] : []),
    db.quote.update({
      where: { id: _params.id },
      data: { addOnsCuratedAt: curatedAt },
    }),
  ]);

  // ── The extra the estimator typed, in the language the client reads ──────
  //
  // The owner's report: he typed the extras in English on a quote going out
  // in French. A catalogue-sourced row already answers that for free (it is
  // written from the Product's own reviewed translation — lib/quotes/
  // offeredAddOns.js); a row somebody typed has nothing to resolve, so it is
  // drafted here and CACHED on the row.
  //
  // After the transaction and awaited rather than fired off, the same shape
  // POST /api/products uses: the response carries the drafted wording, so the
  // panel can show what the client will see instead of the estimator having
  // to reload to find out. Best-effort by contract — draftAddOnTranslations
  // never throws, a quota refusal leaves the typed words standing, and the
  // extras are already saved by the time this runs.
  //
  // The target is the QUOTE's language, deliberately NOT Company.sendLanguages
  // — which is `[]` for the company this was reported on, and which nothing in
  // the product writes. An extra belongs to one document in one language;
  // that language is the only one worth paying for, and an empty list must not
  // be able to stop a French quote getting French extras.
  const company = await db.company.findUnique({
    where: { id: member.companyId },
    select: { defaultLanguage: true },
  });
  const drafting = await draftAddOnTranslations({
    db,
    companyId: member.companyId,
    quoteId: _params.id,
    language: quote.language,
    sourceLanguage: company?.defaultLanguage || "en",
    userId: member.userId,
  }).catch((err) => {
    console.error("[quote add-ons PUT] translations:", err?.message);
    return { drafted: 0, skipped: null };
  });

  const saved = await db.quoteAddOn.findMany({
    where: { quoteId: _params.id },
    orderBy: { sortOrder: "asc" },
  });

  return NextResponse.json({
    addOns: saved.map((a) => ({ ...a, amount: Number(a.amount) })),
    addOnsCuratedAt: curatedAt,
    // How many hand-typed rows got wording in the quote's language, and why
    // none did when none did. Reported rather than silent: "it translated
    // nothing and said nothing" is the shape of every dead control AGENTS.md
    // warns about.
    translationsDrafted: drafting.drafted,
    translationsSkipped: drafting.skipped,
  });
}
