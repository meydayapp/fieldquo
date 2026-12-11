// app/api/settings/business-info/route.js
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { normaliseWebsiteUrl } from "@/lib/signup/website";
import { emailProblem, emailProblemMessage } from "@/lib/validation";
import { db } from "@/lib/db";
import { memberOrRefusal } from "@/lib/apiMember";
import { requirePermission } from "@/lib/permissions";
import { recordActivity } from "@/lib/activity/log";
import { normaliseHours } from "@/lib/company/businessHours";
import { clampWindow } from "@/lib/booking/arrivalWindow";
import { BOOKING_MODES } from "@/lib/booking/bookingModes";
import { currencyForCountry } from "@/lib/currency";
import { containsMarkupCharacters } from "@/lib/security/rejectMarkupCharacters";
import { sanitiseMethods, validateAllDetails, paymentCountry, enabledMethods } from "@/lib/payments/offlineMethods";
import { cleanRadiusKm, normalisePostalPrefixes } from "@/lib/company/serviceArea";
import { usRatesTableStatus } from "@/lib/tax/usRates";
import { effectiveTaxMode, parseTaxMode } from "@/lib/tax/taxMode";
import { normaliseUsOverrides, parseUsOverridesInput } from "@/lib/tax/usOverrides";
// The geocode-if-missing rule moved to lib/company/coordinates.js so the day
// map could centre on the same address without a second copy of it.
import { ensureCompanyCoordinates } from "@/lib/company/coordinates";
// Payment terms and "what happens next" are printed to clients in the
// document's language: a save drafts the other languages after the response
// (lib/i18n/autoTranslate.js). The browser shows the banner off the summary.
import { scheduleAutoTranslate } from "@/lib/i18n/autoTranslateSchedule";

export async function GET(request) {
  const { member, response } = await memberOrRefusal(request);
  if (response) return response;

  const company = await db.company.findUnique({
    where: { id: member.companyId },
    select: {
      name: true,
      email: true,
      phone: true,
      address: true,
      city: true,
      province: true,
      // New — read-only display of what was picked at signup, see
      // app/app/settings/company/page.js
      industries: true,
      // New — Company Settings page (address autocomplete + mini map)
      postalCode: true,
      country: true,
      servesAbroad: true,
      latitude: true,
      longitude: true,
      // The service area — Settings › Company's "Service area" card writes
      // both (see the PATCH) and lib/company/serviceArea.js reads them for
      // the two public flows. The radius only means something once the base
      // above has coordinates, which is why the card shows the geocode note.
      serviceRadiusKm: true,
      servicePostalPrefixes: true,
      website: true,
      logoUrl: true,
      logoPublicId: true,
      brandColor: true,
      brandColors: true,
      paymentTerms: true,
      defaultProcessNotes: true,
      taxRate: true,
      // The offline methods and where each one goes — Settings → Payments
      // writes both through the PATCH below; every invoice surface reads
      // them through lib/payments/offlineMethods.js.
      paymentMethods: true,
      paymentMethodDetails: true,
      // "Offer 3% off for e-transfer or cheque" — Canada only; see the
      // column and lib/payments/offlineDiscount.js.
      offlinePaymentDiscount: true,
      // Which quote builder the estimators open (document / classic). Read
      // here by QuoteBuilder's bootstrap; never written here — the platform
      // console flips it, see the column.
      quoteBuilderLayout: true,
      shareAnonymizedPricing: true,
      bookingSlug: true,
      // New — read-only identity used for the {slug}.fieldquo.com preview
      slug: true,
      // New — "Help clients find my business" toggle
      discoverable: true,
      // New — Tax settings
      taxIdName: true,
      taxIdNumber: true,
      taxRegistrationDismissedAt: true,
      autoApplyLocalTax: true,
      // auto | manual | null — lib/tax/taxMode.js. The response carries the
      // EFFECTIVE mode (below) so the settings screen never shows a blank.
      taxMode: true,
      // "It's just me — no crew right now". Written from here (see the PATCH)
      // and read by Settings > Team, which renders the checkbox, and by
      // lib/onboarding.js, which drops the "Invite your team" step while it
      // holds. Company Settings does not render it — the statement belongs
      // beside the roster it is about, not beside the tax fields.
      worksAloneAt: true,
      // Three-state; see the schema comment. Null must survive the round trip
      // to the settings form, because "not answered" is what the control has
      // to be able to show.
      vatRegistered: true,
      // Per-state US overrides — lib/tax/usOverrides.js.
      usTaxOverrides: true,
      taxRates: {
        select: { id: true, name: true, rate: true, isDefault: true },
        orderBy: { createdAt: "asc" },
      },
      // New — Regional settings
      timezone: true,
      dateFormat: true,
      weekStartsOn: true,
      currency: true,
      // When the business is open. Feeds the website's hours block, the
      // "Open now" pill, and openingHoursSpecification in the LocalBusiness
      // JSON-LD — which is what puts opening hours in a Google result.
      businessHours: true,
      defaultVisitMinutes: true,
      // The other two lengths, one per mode — lib/booking/bookingModes.js.
      callMinutes: true,
      videoMinutes: true,
      // …and each one's booking fee (lib/booking/fee.js). The visit's fee
      // stays on the event type.
      callFeeCents: true,
      videoFeeCents: true,
      bookingModes: true,
      travelCheckEnabled: true,
      travelBufferMinutes: true,
      arrivalWindowMinutes: true,
      // Changes & cancellations. Read by lib/booking/changePolicy.js on the
      // public side and edited on Settings > Booking page — both ends of the
      // same three columns, so neither can be written and never read.
      bookingChangeNoticeHours: true,
      refundVisitFeeOnCancel: true,
      refundCutoffHours: true,
      // New — website/subdomain publish stub
      sitePublished: true,

      stripeAccountId: true,
      stripeOnboarded: true,
      stripeChargesEnabled: true,
      // Offer Affirm pay-over-time alongside card on the invoice pay page.
      // Opt-in: switching it on is what makes the status poll request the
      // affirm_payments capability on the connected account
      // (lib/stripe/affirm.js); the pay link names Affirm only once Stripe
      // reports it active.
      offerFinancing: true,
      // "Email clients a receipt automatically" — Settings → Payments writes
      // it (PATCH below); the invoice page reads it to tick the Record
      // payment box by default. See lib/payments/sendReceipt.js.
      emailPaymentReceipts: true,
    },
  });

  // One-time geocode so the map works for an address that came from signup.
  // Not for a read-only support session: the geocode writes the company row.
  const withCoords = member.impersonationMode === "read_only" ? company : await ensureCompanyCoordinates(db, member.companyId, company);

  // Whether Settings → Tax shows the US card at all: a company in the US, or
  // with a US client on file, or that has already said something per state.
  // A Canadian company that has never quoted a US address sees nothing new.
  // The rates-table month is what the card prints as "rates as of".
  const [usClients, usRatesTable] = await Promise.all([
    company?.country === "US"
      ? Promise.resolve(1)
      : db.client.count({ where: { companyId: member.companyId, country: "US" } }),
    usRatesTableStatus().catch(() => null),
  ]);
  const usOverrides = normaliseUsOverrides(company?.usTaxOverrides);

  return NextResponse.json({
    ...withCoords,
    // Never null on the wire: a company that has not chosen is on the mode
    // its old setting implies, and the screen shows that one.
    taxMode: effectiveTaxMode(company),
    usTaxOverrides: usOverrides,
    usTaxRelevant: usClients > 0 || Object.keys(usOverrides).length > 0,
    usRatesTable: usRatesTable
      ? { fetchedAt: usRatesTable.fetchedAt, rows: usRatesTable.rows, states: usRatesTable.states.length }
      : null,
  });
}

// A year. Not a real policy, just the point past which a number is a typo:
// "8760" hours of notice is already absurd, and anything larger is certainly a
// slipped keypress rather than a contractor's intent.
const MAX_NOTICE_HOURS = 8760;

/**
 * Hours of notice, as typed by a human.
 *
 * REJECTED rather than clamped, and rejected here rather than only in the
 * browser. These two numbers decide whether a stranger may cancel a booked
 * visit and whether money goes back to them (lib/booking/changePolicy.js), so a
 * value nobody can read must not be quietly rewritten into one this file
 * invented — the owner would see it save and never learn it saved something
 * else.
 *
 * `allowNull` covers refundCutoffHours only, where "unset" is a real answer:
 * changePolicy falls it back to the change window rather than to zero.
 *
 * Number(null) is 0 and Number("") is 0 and Number(true) is 1 — all finite, all
 * the most permissive value there is — so the type is checked BEFORE Number(),
 * the same trap changeNoticeHours() guards against on the read side.
 */
function parseNoticeHours(value, { allowNull = false } = {}) {
  const bad = { ok: false, error: "Enter a whole number of hours, 0 or more." };

  if (typeof value !== "number" && typeof value !== "string" && value !== null) {
    return bad;
  }
  // Trimmed first: Number(" ") is 0, so a field containing a space would
  // otherwise save as "cancellable until the van pulls up" — the single most
  // permissive setting there is, arrived at by accident.
  const raw = typeof value === "string" ? value.trim() : value;
  if (raw === null || raw === "") {
    return allowNull ? { ok: true, value: null } : bad;
  }
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 0) return bad;
  if (n > MAX_NOTICE_HOURS) {
    return { ok: false, error: "That's more than a year of notice — check the number." };
  }
  return { ok: true, value: n };
}

export async function PATCH(request) {
  const { member, response } = await memberOrRefusal(request);
  if (response) return response;

  try {
    requirePermission(member.role, "user:manage");
  } catch {
    return NextResponse.json(
      { error: "Only owners/admins can edit business info" },
      { status: 403 },
    );
  }

  const body = await request.json();
  const {
    name,
    email,
    phone,
    address,
    city,
    province,
    postalCode,
    country,
    latitude,
    longitude,
    website,
    logoUrl,
    logoPublicId,
    brandColor,
    brandColors,
    paymentTerms,
    defaultProcessNotes,
    taxRate,
    paymentMethods,
    paymentMethodDetails,
    offlinePaymentDiscount,
    shareAnonymizedPricing,
    discoverable,
    taxIdName,
    taxIdNumber,
    taxRegistrationDismissed,
    worksAlone,
    autoApplyLocalTax,
    taxMode,
    vatRegistered,
    usTaxOverrides,
    currency,
    servesAbroad,
    timezone,
    dateFormat,
    weekStartsOn,
    businessHours,
    defaultVisitMinutes,
    callMinutes,
    videoMinutes,
    callFeeCents,
    videoFeeCents,
    bookingModes,
    travelCheckEnabled,
    travelBufferMinutes,
    arrivalWindowMinutes,
    bookingChangeNoticeHours,
    refundVisitFeeOnCancel,
    refundCutoffHours,
    sitePublished,
    offerFinancing,
    emailPaymentReceipts,
    serviceRadiusKm,
    servicePostalPrefixes,
  } = body;

  // This field reaches a `<script type="application/ld+json">` on the
  // company's public site (app/site/[subdomain]/page.js). The sink escapes
  // it (lib/security/scriptSafeJson.js) so this isn't the fix — it's a second
  // layer that stops a NEW `<`/`>` from being typed in; see
  // lib/security/rejectMarkupCharacters.js.
  if (name !== undefined && containsMarkupCharacters(name)) {
    return NextResponse.json(
      { error: "Company name can't contain < or >" },
      { status: 400 },
    );
  }

  // ── Company.email is the Reply-To on every client email ────────────────
  //
  // senderFor() in lib/email/resend.js puts it on quotes, invoices and
  // booking letters, and this route is its one writer: Settings › Company,
  // the "Replies go to" row on Settings › Email domain and ReplyToPromptModal
  // all PATCH here (lib/email/companyReplyTo.js). It was stored as typed, so a
  // stray "a@b.com, c@d.com" became a two-inbox Reply-To. Now it is trimmed
  // and held to lib/validation.js's emailProblem(). Blank still clears it
  // (resolveSender then falls back to the owner's login, and the email domain
  // page says so). A stored value the rule refuses, sent back unchanged with
  // an unrelated save, is let through as it is — the profile form posts every
  // field, and a legacy address must not start blocking a logo change (the
  // same reasoning as `website` below).
  let cleanEmail;
  if (email !== undefined && email !== null) {
    if (typeof email !== "string") {
      return NextResponse.json({ error: "Company email must be text." }, { status: 400 });
    }
    const trimmed = email.trim();
    const problem = trimmed ? emailProblem(trimmed) : null;
    if (problem) {
      const current = await db.company.findUnique({
        where: { id: member.companyId },
        select: { email: true },
      });
      if (current?.email !== email) {
        return NextResponse.json(
          { error: emailProblemMessage(problem, { subject: "That company email" }), code: "invalid_company_email", problem },
          { status: 400 },
        );
      }
      cleanEmail = email;
    } else {
      cleanEmail = trimmed;
    }
  }

  // Per-state US overrides, validated to the closed shape or refused whole —
  // a bad state code or a 400% rate must not half-save.
  let cleanUsOverrides;
  // "auto" / "manual" only; anything else is refused rather than stored as
  // a third state the resolver would have to invent a meaning for.
  const cleanTaxMode = taxMode === undefined ? null : parseTaxMode(taxMode);
  if (taxMode !== undefined && !cleanTaxMode) {
    return NextResponse.json({ error: "taxMode must be \"auto\" or \"manual\"." }, { status: 400 });
  }

  if (usTaxOverrides !== undefined) {
    try {
      cleanUsOverrides = parseUsOverridesInput(usTaxOverrides);
    } catch (err) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
  }

  // ── Offline payment methods, by country ───────────────────────────────
  //
  // Filtered to the catalogue for the company's COUNTRY, never stored raw:
  // whatever lands in these columns is printed on the invoice email, the
  // portal and the PDF under the company's name, and a US company must
  // never be able to switch on Interac (lib/payments/offlineMethods.js). A
  // body that sends something other than an array is refused rather than
  // quietly clearing the list — "cleared" and "malformed" must not look
  // the same.
  //
  // Each method that is ON must carry the detail the client needs to use
  // it (an e-transfer address, a Zelle number); validateAllDetails refuses
  // the whole save with a sentence otherwise, so the settings never say
  // "E-transfer" to a homeowner with nowhere to send it. The details are
  // validated against the list being saved in this request, or the stored
  // list when only the details changed. The country is re-read here rather
  // than trusted from the body: `country` may be changing in this same
  // PATCH, and the list must be judged against the country it will have.
  let cleanPaymentMethods;
  let cleanPaymentDetails;
  if (paymentMethods !== undefined || paymentMethodDetails !== undefined) {
    const stored = await db.company.findUnique({
      where: { id: member.companyId },
      select: { country: true, address: true, province: true, paymentMethods: true, paymentMethodDetails: true },
    });
    const forCountry = paymentCountry({ ...stored, ...(country !== undefined ? { country } : {}) });
    if (paymentMethods !== undefined) {
      cleanPaymentMethods = sanitiseMethods(paymentMethods, forCountry);
      if (cleanPaymentMethods === null) {
        return NextResponse.json(
          { error: "paymentMethods must be a list of payment methods." },
          { status: 400 },
        );
      }
    }
    const enabled =
      cleanPaymentMethods !== undefined
        ? cleanPaymentMethods
        : enabledMethods({ ...stored, country: forCountry });
    // Details not sent → the stored ones are re-validated against the new
    // list, so switching e-transfer on without ever typing an address is
    // refused even when the details object was left out of the body.
    const r = validateAllDetails(
      paymentMethodDetails !== undefined ? paymentMethodDetails : stored?.paymentMethodDetails,
      { country: forCountry, enabled },
    );
    if (r.error) return NextResponse.json({ error: r.error }, { status: 400 });
    cleanPaymentDetails = r.details;
  }

  // ── The e-transfer / cheque discount switch ─────────────────────────────
  //
  // Canada only, judged against the country the company WILL have after this
  // PATCH — the same rule the methods above use. A US company that sends
  // `true` (a stale tab, a scripted client) stores false: the offer names
  // Interac and cheques, neither of which a US client can use, and the
  // wording is a Quebec-safe framing of a card fee the US does not need.
  // Never "as sent" — the value written is the one the documents will act on.
  let cleanOfflineDiscount;
  if (offlinePaymentDiscount !== undefined) {
    const stored = await db.company.findUnique({
      where: { id: member.companyId },
      select: { country: true, address: true, province: true },
    });
    const forCountry = paymentCountry({ ...stored, ...(country !== undefined ? { country } : {}) });
    cleanOfflineDiscount = forCountry === "CA" && offlinePaymentDiscount === true;
  }

  // The service area. The radius is cleaned by the same helper the public
  // rule reads with (whole km, 1–2000), so what is stored is what will be
  // evaluated; "" and null both CLEAR it, because a field the owner emptied
  // has to save as "no radius" — a control that appears to clear and does
  // not is the failure AGENTS.md is about. The prefixes are normalised on the
  // way in ("k1a, K1A 0B1" → ["K1A", "K1A0B1"]) and the normalised list is
  // what the response carries back, so the form shows what was kept. A body
  // that sends something other than a list or a string is refused rather
  // than quietly clearing the list — "cleared" and "malformed" must not look
  // the same.
  let cleanPrefixes;
  if (servicePostalPrefixes !== undefined) {
    if (
      servicePostalPrefixes !== null &&
      !Array.isArray(servicePostalPrefixes) &&
      typeof servicePostalPrefixes !== "string"
    ) {
      return NextResponse.json(
        { error: "servicePostalPrefixes must be a list of postal-code prefixes." },
        { status: 400 },
      );
    }
    cleanPrefixes = normalisePostalPrefixes(servicePostalPrefixes);
  }
  let cleanRadius;
  if (serviceRadiusKm !== undefined) {
    // A radius that is not a positive number is a typo, not "no area": refused
    // so the owner sees it, rather than cleaned to null and silently dropped.
    if (serviceRadiusKm !== null && serviceRadiusKm !== "" && cleanRadiusKm(serviceRadiusKm) === null) {
      return NextResponse.json(
        { error: "Enter the service radius as a whole number of kilometres, 1 or more." },
        { status: 400 },
      );
    }
    cleanRadius = { value: cleanRadiusKm(serviceRadiusKm) }; // boxed: null clears
  }

  // Validated before anything is written, so a bad cancellation window can't
  // land alongside a good logo change and leave the settings half-saved.
  let noticeHours;
  if (bookingChangeNoticeHours !== undefined) {
    const parsed = parseNoticeHours(bookingChangeNoticeHours);
    if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
    noticeHours = parsed.value;
  }
  let cutoffHours;
  if (refundCutoffHours !== undefined) {
    // null is meaningful here and distinct from 0: it means "same notice as the
    // change window", while 0 means "refund right up to the start time".
    const parsed = parseNoticeHours(refundCutoffHours, { allowNull: true });
    if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
    cutoffHours = { value: parsed.value }; // boxed, because null is a value here
  }

  // Replacing a logo used to leave the old file on Cloudinary forever. On a
  // shared account that's storage nobody is using and everybody is paying for,
  // and it compounds — a company fiddling with its branding for an afternoon
  // leaves a dozen dead images behind.
  //
  // Deliberately fired before the update and NOT awaited into the response
  // path: if Cloudinary is down or the asset is already gone, the company's
  // branding still saves. A failed cleanup is a housekeeping problem; a failed
  // save is the user's problem.
  if (logoPublicId !== undefined) {
    const current = await db.company.findUnique({
      where: { id: member.companyId },
      select: { logoPublicId: true },
    });

    if (current?.logoPublicId && current.logoPublicId !== logoPublicId) {
      const stale = current.logoPublicId;
      import("@/lib/cloudinary")
        .then(({ deleteAsset }) => deleteAsset(stale))
        .catch((err) =>
          console.error("[branding] couldn't remove old logo:", err?.message),
        );
    }
  }

  // An address typed by hand (rather than picked from the autocomplete) arrives
  // with no coordinates, and stale coordinates from a PREVIOUS address would put
  // the map on the wrong house. So: if the address changed and the caller didn't
  // supply coordinates, look them up.
  let coords = null;
  if (address !== undefined && latitude === undefined && longitude === undefined) {
    const before = await db.company.findUnique({
      where: { id: member.companyId },
      select: { address: true },
    });
    if ((before?.address || "") !== (address || "")) {
      try {
        const { geocodeAddress } = await import("@/lib/measure/roofMeasurement");
        const full = [address, city, province, postalCode].filter(Boolean).join(", ");
        const hit = full ? await geocodeAddress(full) : null;
        // null when it fails, which CLEARS the old coordinates rather than
        // leaving the map pointing at the previous address.
        coords = { latitude: hit?.lat ?? null, longitude: hit?.lng ?? null };
      } catch (err) {
        console.error("[business-info] geocode on save failed:", err?.message);
        coords = { latitude: null, longitude: null };
      }
    }
  }

  // Currency follows the country unless the company bills abroad. Enforced
  // server-side (not just hidden in the UI) so a company that only serves its
  // home country can't end up with a mismatched stored currency. Loads the
  // current country/servesAbroad so a partial PATCH still resolves correctly.
  let enforcedCurrency = currency; // used only when servesAbroad is on
  if (servesAbroad !== undefined || country !== undefined || currency !== undefined) {
    const cur = await db.company.findUnique({
      where: { id: member.companyId },
      select: { country: true, servesAbroad: true },
    });
    const nextServesAbroad =
      servesAbroad !== undefined ? Boolean(servesAbroad) : Boolean(cur?.servesAbroad);
    const nextCountry = country !== undefined ? country : cur?.country;
    if (!nextServesAbroad) enforcedCurrency = currencyForCountry(nextCountry);
  }

  const updated = await db.company.update({
    where: { id: member.companyId },
    data: {
      ...(coords || {}),
      ...(name !== undefined && { name }),
      ...(email !== undefined && { email: email === null ? null : cleanEmail }),
      ...(phone !== undefined && { phone }),
      ...(address !== undefined && { address }),
      ...(city !== undefined && { city }),
      ...(province !== undefined && { province }),
      ...(postalCode !== undefined && { postalCode }),
      ...(country !== undefined && { country }),
      ...(latitude !== undefined && { latitude }),
      ...(longitude !== undefined && { longitude }),
      // A bare "www.x.com" is stored as the https:// address the signup
      // stores (lib/signup/website.js), so the column holds one shape
      // whichever form wrote it — a scheme-less value renders as a relative
      // link wherever Company.website is an href. Anything the reader
      // refuses is kept as typed, as before: a legacy value must not start
      // blocking saves of unrelated fields on this form.
      ...(website !== undefined && {
        website: typeof website === "string" && website.trim() ? normaliseWebsiteUrl(website) || website : website,
      }),
      ...(logoUrl !== undefined && { logoUrl }),
      ...(logoPublicId !== undefined && { logoPublicId }),
      ...(brandColor !== undefined && { brandColor }),
      ...(brandColors !== undefined && { brandColors }),
      ...(paymentTerms !== undefined && { paymentTerms }),
      ...(defaultProcessNotes !== undefined && { defaultProcessNotes }),
      ...(taxRate !== undefined && { taxRate }),
      ...(cleanPaymentMethods !== undefined && { paymentMethods: cleanPaymentMethods }),
      ...(cleanPaymentDetails !== undefined && { paymentMethodDetails: cleanPaymentDetails }),
      ...(cleanOfflineDiscount !== undefined && { offlinePaymentDiscount: cleanOfflineDiscount }),
      ...(shareAnonymizedPricing !== undefined && { shareAnonymizedPricing }),
      ...(discoverable !== undefined && { discoverable }),
      ...(taxIdName !== undefined && { taxIdName }),
      ...(taxIdNumber !== undefined && { taxIdNumber }),
      // "I don't have one", from the checkbox beside the field. Stored as a
      // timestamp rather than a boolean so the record says WHEN they said it —
      // useful the day someone asks why the reminder stopped.
      //
      // Entering a number clears the flag on the same save: the two answers
      // contradict each other, and leaving a stale "not registered" beside a
      // real registration number is the kind of quiet inconsistency that
      // outlives whoever created it.
      ...(String(taxIdNumber ?? "").trim()
        ? { taxRegistrationDismissedAt: null }
        : taxRegistrationDismissed !== undefined && {
            taxRegistrationDismissedAt: taxRegistrationDismissed ? new Date() : null,
          }),
      // "It's just me — no crew right now", from the checkbox on Settings >
      // Team. Same shape as the tax answer above and for the same reason: a
      // timestamp rather than a boolean, so the record says WHEN they said it.
      //
      // No counterpart to the "entering a number clears the flag" clause
      // above, because nothing this route writes can contradict it — hiring
      // happens through the members routes, not here. That contradiction is
      // settled at READ time instead: lib/onboarding.js only honours the claim
      // while the roster still says one person, so an owner who hires and
      // never comes back to untick this gets the team step back anyway.
      ...(worksAlone !== undefined && {
        worksAloneAt: worksAlone ? new Date() : null,
      }),
      // Only true and false are written; anything else (including the string
      // "" the radio group sends for "not answered") stores null. That is what
      // keeps the third state reachable — a company that answered and then
      // changed its mind can get back to "we haven't said", and the tax lookup
      // goes back to refusing rather than asserting.
      ...(vatRegistered !== undefined && {
        vatRegistered: vatRegistered === true || vatRegistered === false ? vatRegistered : null,
      }),
      // The mode, and the older boolean kept in step with it: taxMode is
      // what every resolver reads (lib/tax/taxMode.js); autoApplyLocalTax
      // only feeds the migration rule for rows that never chose. Writing
      // both means a row that has chosen reads the same either way.
      ...(cleanTaxMode && { taxMode: cleanTaxMode, autoApplyLocalTax: cleanTaxMode === "auto" }),
      ...(cleanTaxMode == null && autoApplyLocalTax !== undefined && { autoApplyLocalTax }),
      ...(cleanUsOverrides !== undefined && { usTaxOverrides: cleanUsOverrides }),
      ...(timezone !== undefined && { timezone }),
      ...(dateFormat !== undefined && { dateFormat }),
      ...(weekStartsOn !== undefined && { weekStartsOn }),
      // Clamped to a sane range rather than trusted: a 0-minute visit makes
      // computeAvailability emit infinite slots, and a 10-hour one emits none.
      ...(defaultVisitMinutes !== undefined && {
        defaultVisitMinutes: Math.min(480, Math.max(10, Number(defaultVisitMinutes) || 60)),
      }),
      // The same clamp, per mode. Null clears the company's answer and the
      // booking page falls back to the plain default (20 / 30) — see
      // lib/booking/bookingModes.js bookingDurationMinutes.
      ...(callMinutes !== undefined && {
        callMinutes: callMinutes === null ? null : Math.min(480, Math.max(5, Number(callMinutes) || 20)),
      }),
      ...(videoMinutes !== undefined && {
        videoMinutes: videoMinutes === null ? null : Math.min(480, Math.max(5, Number(videoMinutes) || 30)),
      }),
      // The call and video booking fees, in cents. Null or 0 is free. Whole
      // cents, never negative, capped where the event-type fee is capped so a
      // typo cannot post a $50,000 hold to a homeowner.
      ...(callFeeCents !== undefined && {
        callFeeCents: callFeeCents === null ? null : Math.min(500000, Math.max(0, Math.round(Number(callFeeCents) || 0))),
      }),
      ...(videoFeeCents !== undefined && {
        videoFeeCents: videoFeeCents === null ? null : Math.min(500000, Math.max(0, Math.round(Number(videoFeeCents) || 0))),
      }),
      // Filtered to the known set, and never allowed to be empty: a company with
      // no bookable modes has a booking page that cannot be completed. Falls back
      // to a site visit, which is the default for a field trade.
      ...(Array.isArray(bookingModes) && {
        bookingModes: (() => {
          // BOOKING_MODES, not a literal. This is the route that decides what
          // gets STORED, so a fourth mode added to the list would be stripped
          // here on save and nowhere else — the picker would offer it, the
          // save would appear to work, and the column would come back without
          // it.
          const clean = bookingModes.filter((m) => BOOKING_MODES.includes(m));
          return clean.length ? clean : ["visit"];
        })(),
      }),
      ...(travelCheckEnabled !== undefined && {
        travelCheckEnabled: Boolean(travelCheckEnabled),
      }),
      // Clamped, not trusted. This number ADDS to the drive between jobs, so a
      // fat-fingered 600 would quietly empty the booking page — every slot
      // ten hours from the last one. Two hours is already generous for
      // parking, unloading and writing up the previous job.
      ...(travelBufferMinutes !== undefined && {
        travelBufferMinutes: Math.min(120, Math.max(0, Math.round(Number(travelBufferMinutes) || 0))),
      }),
      // Clamped by the same helper the renderer uses, so what's stored and
      // what's shown can't disagree.
      ...(arrivalWindowMinutes !== undefined && {
        arrivalWindowMinutes: clampWindow(arrivalWindowMinutes),
      }),
      // The three columns lib/booking/changePolicy.js reads. Validated above,
      // never clamped — see parseNoticeHours.
      ...(noticeHours !== undefined && { bookingChangeNoticeHours: noticeHours }),
      ...(refundVisitFeeOnCancel !== undefined && {
        refundVisitFeeOnCancel: Boolean(refundVisitFeeOnCancel),
      }),
      ...(cutoffHours !== undefined && { refundCutoffHours: cutoffHours.value }),
      // enforcedCurrency, not the raw body value: when the company doesn't serve
      // abroad this is the country-derived currency regardless of what was sent.
      ...(enforcedCurrency !== undefined && { currency: enforcedCurrency }),
      ...(servesAbroad !== undefined && { servesAbroad: Boolean(servesAbroad) }),
      // Normalised on the way in, not trusted. This column is read by the
      // public website and by the structured data a search engine indexes, so
      // a close time earlier than the open time would become a Google listing
      // that says "Closes 8 AM". normaliseHours treats that as closed rather
      // than guessing which of the two numbers was the typo.
      //
      // `null` is meaningful and distinct from an empty array: it means "never
      // told us", which renders as nothing. Seven closed days means "shut all
      // week", which renders as a table of closures.
      ...(businessHours !== undefined && {
        businessHours:
          businessHours === null ? null : normaliseHours(businessHours),
      }),
      ...(sitePublished !== undefined && { sitePublished }),
      ...(offerFinancing !== undefined && {
        offerFinancing: Boolean(offerFinancing),
      }),
      // Only a real boolean is a statement; anything else leaves it as it was.
      ...(typeof emailPaymentReceipts === "boolean" && { emailPaymentReceipts }),
      ...(cleanRadius !== undefined && { serviceRadiusKm: cleanRadius.value }),
      ...(cleanPrefixes !== undefined && { servicePostalPrefixes: cleanPrefixes }),
    },
  });

  // A radius is a circle around the base, and a base with no coordinates is
  // no circle: serviceAreaConfigured() says "not configured" until the
  // address has been geocoded. Saving a radius therefore geocodes the address
  // when nothing else on this request did — the same one-time backfill the
  // GET runs — so the owner's next look at the card says "We serve within
  // 25 km of Ottawa" and not "geocode your address first" for an address
  // that is right there on the page. Silent on failure, like the GET: the
  // card then shows the honest note, which is what it should.
  const withCoords =
    cleanRadius?.value && (updated.latitude == null || updated.longitude == null)
      ? await ensureCompanyCoordinates(db, member.companyId, updated)
      : updated;

  // Record which fields changed — enough for support to answer "who changed
  // the tax rate / branding / hours", without dumping full before/after values.
  const changed = Object.keys(body).filter((k) => body[k] !== undefined);
  await recordActivity(member, {
    action: "settings.business_info_updated",
    entityType: "settings",
    summary: `Updated business settings: ${changed.join(", ") || "—"}`,
    metadata: { fields: changed },
  });

  // Only the two client-facing texts, only when this request carried them:
  // an unchanged value costs nothing (the drafter hashes it), a cleared one
  // simply stops its old translations applying.
  const autoTranslate =
    paymentTerms !== undefined || defaultProcessNotes !== undefined
      ? scheduleAutoTranslate({
          companyId: member.companyId,
          model: "company",
          fields: {
            ...(paymentTerms !== undefined && { paymentTerms: updated.paymentTerms || "" }),
            ...(defaultProcessNotes !== undefined && { defaultProcessNotes: updated.defaultProcessNotes || "" }),
          },
          sourceLanguage: updated.defaultLanguage || "en",
        })
      : null;

  return NextResponse.json({ ...withCoords, autoTranslate });
}
