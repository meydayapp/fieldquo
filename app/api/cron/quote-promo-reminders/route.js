// app/api/cron/quote-promo-reminders/route.js
//
// "Confirm now to save $1,200" — the text that goes to a client when their
// quote's time-limited promotion has about 24 hours left on it.
//
// Hourly, the same CRON_SECRET pattern and the same shape as
// app/api/cron/appointment-reminders: a bounded window, a once-only stamp
// claimed before the carrier is called, the shared opt-out gate and the
// per-client auto-message gate.
//
// ── Not opt-in per company, and why that is not a contradiction ────────────
//
// The appointment reminder is opt-in (Company.appointmentReminderHours) because
// nothing about an appointment asks for a reminder: switching it on is the
// company deciding their clients should get one. A promotion is the opposite —
// an estimator typed a saving and a DEADLINE onto one quote, and a deadline
// nobody is told about is a deadline designed to be missed. The offer itself is
// the opt-in, per quote, by the person who made it. A company that wants no
// reminders offers no promotions.
//
// ── It costs FieldQuo nothing per text ─────────────────────────────────────
//
// lib/sms/twilioClient.js meters no credit for a client text, and Settings ›
// Notifications says so. The one exception is a company that brought its own
// number, where the send draws on that number's phone balance
// (lib/businessNumber/meter.js, via meterOutboundIfBrought inside sendSms) —
// which is the company's own arrangement, not a new charge invented here. So
// nothing in this file meters anything.
//
// ── Every reason it skips, and why each one is listed ──────────────────────
//
//   promoReminderSentAt  once-only. Claimed with a conditional UPDATE, below
//   status !== "sent"    a quote already accepted, declined or back in draft
//                        has no decision left to hurry
//   archivedAt           filed away; it leaves the lists and leaves this
//   historicalImportedAt a back-filled past job. No FieldQuo message ever went
//                        out for these rows and one must not start now
//   promo over           the deadline already passed — "24 hours left" would
//                        be false
//   too early            more than 24 hours left; a later run gets it
//   no mobile            nothing to text
//   no link              no share token, so the "Confirm now: <link>" the
//                        owner's wording ends on would point nowhere
//   maySms               a STOP always wins, whatever the offer is worth
//   autoMessageGate      "no automatic emails or texts" on the client, and
//                        Do not contact
//
// The first seven are pure and live in lib/quotes/promoDiscount.js
// (promoReminderVerdict), where scripts/check-quote-promo.mjs executes them
// against rows built to trip each one. The last two need the database and are
// asked here, per row, exactly as the appointment cron asks them.
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { requireCronSecret } from "@/lib/security/cronAuth";
import { db } from "@/lib/db";
import { sendSms, toE164 } from "@/lib/sms/twilioClient";
import { clientSmsFrom } from "@/lib/sms/clientLine";
import { maySms } from "@/lib/sms/optOut";
import { autoMessageGate } from "@/lib/clients/autoMessages";
import { getAppOrigin } from "@/lib/appUrl";
import { firstNameOf } from "@/lib/agency/leadRow";
import { resolveClientLanguage } from "@/lib/i18n/clientLanguage";
import { documentFormatters } from "@/lib/i18n/documentLabels";
import {
  promoReminderWindow,
  promoReminderVerdict,
  promoReminderText,
  promoSaving,
} from "@/lib/quotes/promoDiscount";

export async function GET(request) {
  const denied = requireCronSecret(request);
  if (denied) return denied;

  const now = new Date();

  const quotes = await db.quote.findMany({
    where: {
      // Bounded on both sides — see promoReminderWindow. A promotion that
      // ended an hour ago is not this pass's business and neither is one
      // ending next week.
      ...promoReminderWindow(now),
      status: "sent",
      archivedAt: null,
      historicalImportedAt: null,
      promoReminderSentAt: null,
      promoDiscountAmount: { gt: 0 },
    },
    select: {
      id: true,
      status: true,
      quoteNumber: true,
      // The quote's own frozen language leads, as it does for the covering
      // email: this text points AT that document, and a reminder in another
      // language than the page it links to is the mismatch non-negotiable #6
      // exists to prevent (lib/i18n/clientLanguage.js).
      language: true,
      archivedAt: true,
      historicalImportedAt: true,
      promoReminderSentAt: true,
      promoDiscountAmount: true,
      promoEndsAt: true,
      subtotal: true,
      discount: true,
      companyId: true,
      // The link the text sends them to — the client's own approval page, the
      // same one the covering email linked to. A quote with no token yet gets
      // no text: a reminder whose call to action has nowhere to go is worse
      // than silence (every saved quote mints one — lib/quotes/shareToken.js).
      shareToken: true,
      // `name` for the greeting (first name only, below) and `language` as the
      // fallback under the quote's own frozen language.
      client: { select: { id: true, name: true, phone: true, language: true } },
      company: {
        select: {
          id: true,
          name: true,
          smsFromNumber: true,
          defaultLanguage: true,
          // The saving is formatted in the company's billing currency, not in
          // dollars assumed — a US or UK contractor's client must not read the
          // wrong symbol on the one figure the text exists to state.
          currency: true,
          // The deadline's time of day is stated in the COMPANY's zone. See
          // promoDeadlineText for why that is not the server's or the phone's.
          timezone: true,
        },
      },
    },
  });

  let sent = 0;
  let skipped = 0;
  const reasons = {};
  const note = (reason) => {
    reasons[reason] = (reasons[reason] || 0) + 1;
    skipped++;
  };

  for (const quote of quotes) {
    const verdict = promoReminderVerdict(quote, now, toE164);
    if (!verdict.send) {
      note(verdict.reason);
      continue;
    }

    // A STOP always wins. Asked per row for the reason the appointment cron
    // gives: the volume is low, this is a cron, and the extra query is cheaper
    // than texting somebody who asked us to stop.
    const allowed = await maySms({ companyId: quote.companyId, phone: verdict.e164 });
    if (!allowed) {
      note("opted_out");
      continue;
    }

    // "No automatic emails or texts" on this client, and Do not contact — the
    // one shared gate, which also lists the held-back message on the client
    // page. Before the claim: nothing was sent, so nothing is stamped.
    const gate = await autoMessageGate(db, {
      companyId: quote.companyId,
      clientId: quote.client?.id || null,
      sender: "quote_promo_reminder",
      ref: { type: "quote", id: quote.id },
      refLabel: quote.quoteNumber || null,
    });
    if (!gate.allowed) {
      note("auto_messages_off");
      continue;
    }

    // ── Claim it BEFORE sending ───────────────────────────────────────────
    //
    // A conditional UPDATE, not a plain one: `promoReminderSentAt: null` in
    // the where clause means whichever of two overlapping runs gets there
    // first is the only one that matches, so a homeowner cannot be texted
    // twice by two invocations racing. If the send then fails we have traded a
    // possible missed reminder for never double-sending, which is the right
    // way round for something that costs goodwill — the same trade the
    // appointment cron makes.
    const claimed = await db.quote.updateMany({
      where: { id: quote.id, promoReminderSentAt: null },
      data: { promoReminderSentAt: now },
    });
    if (claimed.count === 0) {
      note("claimed_elsewhere");
      continue;
    }

    const language = resolveClientLanguage({
      document: quote,
      client: quote.client,
      company: quote.company,
    });
    const { money } = documentFormatters(language, quote.company?.currency);
    // The saving as the approval would price it: clamped against subtotal −
    // discount by the same pure helper, so the text cannot promise more than
    // the quote can take off.
    const saving = promoSaving(quote, Number(quote.subtotal || 0) - Number(quote.discount || 0));

    const result = await sendSms({
      to: verdict.e164,
      // The owner's own wording, in the client's language, from the COMPANY's
      // name — never FieldQuo's. There is deliberately no company-editable
      // template behind this: offering one would mean a settings screen this
      // change does not build, and a template nobody can edit is honest while
      // a box that saves nothing is not.
      body: promoReminderText({
        // First name only, and null rather than a phone number or an email
        // that happens to sit in the name field (firstNameOf). The greeting is
        // then dropped instead of greeting somebody "Hi 613-555-0134".
        name: firstNameOf(quote.client?.name),
        company: quote.company?.name,
        amount: saving,
        quoteNumber: quote.quoteNumber,
        endsAt: quote.promoEndsAt,
        link: `${getAppOrigin()}/q/${quote.shareToken}`,
        language,
        timezone: quote.company?.timezone || null,
        now,
        money,
      }),
      // The company's own number when they have one; the shared system number
      // (with the company name in the body) otherwise — lib/sms/clientLine.js.
      from: clientSmsFrom(quote.company),
      // A demo's seeded clients carry plausible NANP numbers, so this is what
      // keeps the pass from texting them for real (lib/sms/demoSms.js).
      companyId: quote.companyId,
      purpose: "quote_promo_reminder",
      ref: { type: "quote", id: quote.id },
      clientId: quote.client?.id || null,
    });

    if (result.success) sent++;
    else {
      note("send_failed");
      console.error(`[quote-promo-reminders] quote ${quote.id}: ${result.error}`);
    }
  }

  return NextResponse.json({ success: true, considered: quotes.length, sent, skipped, reasons });
}
