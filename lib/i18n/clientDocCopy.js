// lib/i18n/clientDocCopy.js
//
// The page-specific sentences on the two interactive client surfaces — the
// public quote-approval page (/q/[token]) and the client portal (/portal) —
// in every language FieldQuo has document copy for. That is a superset of the
// picker: de and it are complete here and in the other three document tables,
// waiting on app/i18n/languages.js. See check-language-completeness.mjs.
//
// ── Why this is separate from everything else ───────────────────────────────
//
// documentLabels.js already covers the fixed furniture a quote and an invoice
// share (Subtotal, Tax, Total, Prepared for…), and those get reused here. What
// documentLabels does NOT cover is the interactive chrome that only exists on
// these two React pages: "Approve this quote", the signature consent line, the
// portal's "Balance owing". Those aren't part of a printed document, so they
// don't belong in documentLabels; but they're read by a homeowner, not staff,
// so they don't belong in app/i18n/appMessages.js either. This is their home.
//
// ── Hand-written, like documentLabels ───────────────────────────────────────
//
// A closed set of short transactional strings, translated by hand rather than
// drafted by a model. The signature-consent line is legally operative — it is
// the sentence a client ticks to turn a drawn mark into a binding approval —
// so it is translated faithfully and kept plain, never abbreviated.
//
// Functions where a name, amount or date is interpolated: word order around a
// value differs by language, and "Approve this quote for $X?" cannot be built
// by concatenation that survives translation.
//
// A sentence that ENDS on the company's name uses nameThenStop(company), not
// `${company}.` — "TrueFinish Cabinets Inc." must not become "Inc. ." or
// "Inc.." (lib/i18n/companyName.js).

import { companyDisplayName, nameThenStop } from "@/lib/i18n/companyName";
// The "N other files went up" tail of uploadSkipped needs a plural rule, and
// several of these languages disagree with "n === 1 ? one : many" — Ukrainian
// and Russian both have three forms (1/21 → файл, 2–4 → файла, 0 and 5–20 →
// файлов), while Chinese and Korean have ONE and take a plain template, the
// way Tagalog does. The CLDR categories come from Intl, per lib/i18n/plurals.js.
import { pluralForm } from "@/lib/i18n/plurals";

// The credit-card fee's rate ("2.4") in the decimal mark each language
// writes: a comma in French, Spanish, Ukrainian, German and Italian.
const pctComma = (p) => String(p).replace(".", ",");

const COPY = {
  en: {
    // "See the property" on /q/[token] — app/components/StreetViewPeek.js.
    streetView: { see: "See the property", hide: "Hide", openInMaps: "Open in Google Maps", frameTitle: "Street View of the property" },
    portalDocumentsHeading: "Documents",

    // ── /q/[token] — the proposal beside the quote ─────────────────────────
    proposal: {
      contents: "Contents",
      yourProject: "Your project",
      aboutUs: "About us",
      beforeAfter: "Before & after",
      importantDocuments: "Important documents",
      testimonials: "Testimonials",
      services: "Services",
      scopeOfWork: "Scope of work",
      priceByArea: "Price by area",
      quoteTotal: "Quote total",
      acceptQuote: "Accept quote",
      day: (n) => `Day ${n}`,
      crewOf: (n) => `Crew of ${n}`,
      halfDay: "Half day",
      paintLine: (products, coats) =>
        products && coats ? `Paint: ${products} · ${coats}` : products ? `Paint: ${products}` : coats,
      coats: (n) => (n === 1 ? "1 coat" : `${n} coats`),
      viewDocument: "View document →",
      before: "Before",
      after: "After",
      recentWork: "Recent work",
      // The before/after slider's hint and its screen-reader name
      // (ProposalGallery) — the website's own wording, lib/site/siteCopy.js
      // dragToCompare, so one company's two surfaces say the same thing.
      compareHint: "Drag the handle to compare.",
      documentsHeading: "Certificates and documents",
      whatClientsSaid: "What clients said",
      whatElseWeDo: "What else we do",
      watchVideo: "Watch our intro video",
      teamPhotoAlt: "Our team",
    },
    // ── /estimate-report/[token] — the instant estimate as a proposal ─────
    // The same presentation as the quote, with the RANGE where the prices
    // would be (app/estimate-report/[token]/ReportView.js).
    rangeProposal: {
      yourEstimate: "Your estimate",
      estimateWord: "Estimate",
      estimatedRange: "Estimated range",
      subjectToVisit: "Estimate — subject to a site visit",
      rangeFor: (option) => `For: ${option}`,
      rangeNote: (company) => `Based on the details you gave us. ${company} confirms the final price after seeing the job in person — nothing is binding until you approve a quote.`,
      noRange: (company) => `${company} will confirm your price after a site visit.`,
      whatHappensNext: "What happens next",
      bookVisit: "Book your site visit",
      talkToUs: "Talk to us",
    },
    // ── Waivers (/w/[token] and inside the proposal) ───────────────────────
    //
    // "Waiver" is the staff name; the client reads "Project acknowledgement"
    // (owner, 2026-10-05). A homeowner shown "Waiver" / "Release of
    // liability" next to an Approve button reads it as a warning and some
    // stop there. These strings are only OUR chrome around the document —
    // the title and text are the company's own words and are printed as
    // written. Every locale uses its natural word for acknowledging, not
    // its word for a legal release (décharge, exención, Haftungsverzicht,
    // liberatoria all read as "you give up a right").
    waiverKicker: "Project acknowledgement",
    waiverAttachedTo: (ref) => `Attached to ${ref}`,
    waiverIntro: "Please read each section and tick that you understand it. Signing is at the end.",
    waiverAcknowledgements: "Acknowledgements",
    waiverSign: "Sign",
    waiverAcknowledged: (n, total) => `${n} of ${total} acknowledged`,
    signWaiver: "Sign acknowledgement",
    waiverTickRemaining: (n) =>
      n === 1 ? "Tick the remaining acknowledgement to unlock signing." : `Tick the remaining ${n} acknowledgements to unlock signing.`,
    waiverConsent: "I agree that signing here is my electronic signature and that I have read and agree to this project acknowledgement.",
    waiverSignedTitle: "Acknowledgement signed — thank you",
    waiverSignedBody: (company) => `A copy has been sent to you and filed with ${nameThenStop(company)}`,
    waiverSignedOn: (date) => `Signed ${date}`,
    waiverSignedBy: (name, date) => `Signed by ${name} on ${date}`,
    waiverAfterNote: "Once signed, a copy with the date, your name and each acknowledgement is sent to you and filed on this job. The quote itself is signed separately.",
    waiverRequiredBeforeApprove: "Please sign the project acknowledgement before approving this quote.",
    waiverCopyIntro: (company) => `Your signed copy of the project acknowledgement for ${company} is attached.`,
    waiverLinkIntro: (company, title) => `${company} has a document for you to read and sign: "${title}". It takes a minute.`,
    waiverOpen: "Read and acknowledge",
    // /q/[token] — quote approval
    approveThisQuote: "Approve this quote",
    decline: "Decline",
    whatsIncluded: "What's included",
    whatCouldChange: "What could change this price",
    termsExplained: "The terms on this quote, explained",
    optionalExtras: "Optional extras",
    extrasTickHint:
      "Tick anything you'd like added. The total updates as you go — nothing is charged until you approve.",
    extrasChosen: "Chosen when this quote was approved.",
    includesOptionalExtras: "Includes optional extras",
    payOfflineHint: "You will pay by e-transfer or cheque instead of by card.",
    howTheWorkRuns: "How the work runs",
    paymentTerms: "Payment terms",
    yourFullName: "Your full name",
    typeYourName: "Type your name",
    signature: "Signature",
    signatureConsent: (total) =>
      `I agree that signing here is my electronic signature and approves this quote for ${total}.`,
    approveConfirm: (total) => `Approve this quote for ${total}?`,
    declineConfirm: "Decline this quote?",
    approveSubExtras: (extras) =>
      `Including ${extras} of optional extras. This tells them to go ahead.`,
    approveSubPlain: "This tells them to go ahead.",
    declineSub: "You can always ask for a revised quote.",
    yesApprove: "Yes, approve",
    yesDecline: "Yes, decline",
    goBack: "Go back",
    approvedTitle: "Approved — thank you",
    approvedBody: (company) =>
      `${company} has been notified and will be in touch about next steps.`,
    declinedTitle: "Quote declined",
    declinedBody: (company) =>
      `${company} has been notified. If this was a mistake, give them a call.`,
    expiredTitle: "This quote has expired",
    expiredBody: (company) => `Contact ${company} for an updated price.`,
    // Covering note on the signed-quote PDF emailed to the client after they
    // approve. Short: the PDF is the document, this note just says why it landed.
    approvedCopyIntro: (company) =>
      `Thank you for approving your quote with ${nameThenStop(company)} A copy is attached for your records.`,
    // The approval confirmation email (lib/email/quoteApprovedEmail.js): what
    // happens next, and the button back to the quote they signed. Without a
    // company name the sentence still stands, in the contractor's own voice.
    approvedScheduling: (company) =>
      company ? `${company} will be in touch about scheduling the work.` : "We'll be in touch about scheduling the work.",
    approvedViewQuote: "View your approved quote",
    // Under the satellite still on a quote: where the measurement was taken,
    // which is the job site and often not the billing address on the header.
    // Interpolated because the address goes at the END in every language here
    // but a translator may need it elsewhere.
    measuredAt: (address) => `Measured at ${address}`,
    genericError: "Something went wrong. Try again.",

    // ── The two ways this page can fail to load ─────────────────────────
    //
    // A refused request has a sentence from the server worth showing; a
    // dropped one has nothing but a browser exception, and this page's
    // audience is a homeowner on a phone in a driveway, so the dropped
    // request is the likelier of the two. It gets its own words and a way
    // back — see QuoteApproval's load effect.
    connectionLost: "We couldn't load your quote.",
    connectionLostHint:
      "You may have lost signal. Check your connection and try again — nothing has been sent.",
    tryAgain: "Try again",
    linkInvalidHint:
      "Get in touch with the company that sent it and they can send a fresh link.",

    // ── Financing ────────────────────────────────────────────────────────────
    //
    // The monthly figure only ever appears when the COMPANY has stated an APR
    // and a term (lib/financing/monthlyEstimate.js). Which is why the note is
    // worded the way it is and must not be shortened: it names whose terms
    // these are, says the figure is an estimate, and hands the real quoting job
    // to the provider. Drop any one of those three and it reads as a promise
    // the contractor never made.
    financingAvailable: "Financing",
    financingHeading: "Pay monthly",
    financingMonthly: (monthly) => `About ${monthly} a month`,
    financingTermsLine: (months, apr) =>
      `Estimated over ${months} months at ${apr} APR.`,
    financingEstimateNote: (company) =>
      `An estimate only, on the terms ${company} has stated, based on the total above. Your finance provider quotes the actual rate, payment and approval when you apply.`,
    financingCta: "See financing options",
    quoteQuestions: (company, phone) =>
      phone
        ? `Questions? Reply to the email, or call ${company} at ${phone}.`
        : `Questions? Reply to the email, or call ${nameThenStop(company)}`,

    // /portal/[token] — account overview
    accountFor: (name) => `Account for ${name}`,
    balanceOwing: "Balance owing",
    nothingOutstanding: "Nothing outstanding. Thank you.",
    acrossInvoices: (n) => `Across ${n} invoice${n === 1 ? "" : "s"}.`,
    invoicesHeading: "Invoices",
    quotesHeading: "Quotes",
    paidNote: (amount) => `${amount} paid`,
    dueNote: (date) => `due ${date}`,
    pay: (amount) => `Pay ${amount}`,
    paid: "Paid",
    review: "Review",
    // "Add this price to your own quote →" — the approved confirmation and
    // the portal, business clients only (lib/quotes/addToQuoteLink.js).
    // The same words as the email's line (lib/i18n/emailCopy.js).
    addToOwnQuote: "Add this price to your own quote →",
    // ── The quote pill, in words a homeowner uses ──────────────────────────
    //
    // The portal printed `Quote.status` straight through with a `capitalize`
    // class on it, so a French client's account listed "Accepted" under
    // "Soumissions" — the raw database enum, in English, on the one screen the
    // whole portal is translated for.
    //
    // Written from the CLIENT's side, not the office's. `sent` is a fact about
    // what the contractor did; what it means to the person reading is that the
    // next move is theirs, and that is what the pill says. Keyed by the enum so
    // scripts/check-tenant-surfaces.mjs can hold this map against
    // prisma/schema.prisma — `draft` is here for that completeness alone, since
    // app/api/portal/[token]/route.js filters drafts out before they can be
    // listed.
    quoteStatus: {
      draft: "Draft",
      sent: "Awaiting your reply",
      accepted: "Approved",
      declined: "Declined",
    },
    paymentReceived:
      "Payment received — thank you. It can take a minute to show below.",
    // The demo pay screen (app/portal/[token]/demo-pay) — a demo company's
    // Pay button walks here instead of Stripe; no card is ever taken.
    demoPayBadge: "Demo — no card is charged",
    demoPayBody:
      "This is a demonstration account. The button below shows exactly what a customer sees after paying — no card is asked for, nothing is charged and no money moves.",
    demoPayButton: (amount) => "Complete demo payment of " + amount,
    demoPayNothingOwed: "Nothing is owed on this invoice.",
    // ── Paying from a bank account (pre-authorized debit / ACH) ─────────
    //
    // Offered beside the card button only when the company's Stripe account
    // has the capability active (lib/stripe/bankDebit.js). A bank debit is
    // not "received" on return — it clears in 3–5 business days — so the
    // portal has its own sentences for pending and failed, never the card
    // one.
    payCard: (amount) => `Pay ${amount} by card`,
    // The client's choice on a link that asks for part of the bill — the
    // figure asked for, or everything owed (PortalInvoice.js). Two
    // server-computed amounts; never a box to type in.
    payChoice: {
      title: "How much would you like to pay?",
      requested: "Amount requested",
      balance: "The full balance",
    },
    payBank: (amount) => `Pay ${amount} from bank account`,
    bankNote: "Bank payments take 3–5 business days to clear. Until then the invoice shows as pending.",
    bankPendingBanner: "Bank payment received — it takes 3–5 business days to clear. The invoice will show as paid once it has.",
    bankPending: "Bank payment pending",
    bankFailed: (reason) => `Bank payment failed${reason ? ` — ${reason}` : ""}. You can try again or pay by card.`,
    // Stripe caps one pre-authorized debit at $3,000 CAD (measured —
    // lib/stripe/bankDebit.js). Above it the bank button is absent and this
    // says why, so the missing option reads as a rule, not a fault.
    bankOverCap: (max, amount) => `Bank debit is available up to ${max} per payment — this invoice is ${amount}, so it's card only.`,
    // Stripe refused to open the payment page. Their wording never reaches
    // the homeowner; the office gets the detail on /platform/errors.
    // ── The company's credit-card fee (Company.clientCardSurcharge) ──────
    //
    // Only on the portal's own card form (app/portal/[token]/CardPayPanel.js)
    // and the receipt lines on the invoice page, and only for a client who
    // may be charged it (lib/stripe/clientCardSurcharge.js). Said BEFORE the
    // card is entered — credit cards only, how not to pay it — and the fee
    // is its own line, never folded into the invoice amount.
    cardFee: {
      notice: (pct) => `A ${pct}% credit card fee applies when you pay by credit card. Debit and prepaid cards have no fee.`,
      avoidDebit: "Paying with a debit or prepaid card? No fee is added — you'll see the total before you pay.",
      avoidAll: "No fee for debit or prepaid cards, or for the other ways to pay on this page. You'll see the total before you pay.",
      formUnavailable: "The card form couldn't load. Please refresh the page, or use another way to pay.",
      continue: "Continue",
      reenterCard: "Please check your card details and try again.",
      declined: "This card payment didn't go through. Nothing was charged — try another card or another way to pay.",
      changed: "The amount on this invoice has changed. Please review the payment again.",
      invoiceAmount: "Invoice amount",
      line: (pct) => `Credit card fee ${pct}%`,
      noFeeThisCard: "This is a debit or prepaid card, so no card fee is added.",
      noFeeThisPayment: "No card fee is added to this payment.",
      total: "Total to pay",
      cardEnding: (brand, last4) => `${brand ? `${String(brand).toUpperCase()} ` : ""}card ending ${last4}`,
      noTax: "The credit card fee is shown separately and no GST/HST applies to it.",
      differentCard: "Use a different card",
      receiptLine: (pct, date) => `Credit card fee ${pct}%${date ? ` · ${date}` : ""}`,
      receiptReturned: (pct, date) => `Credit card fee ${pct}% returned${date ? ` · ${date}` : ""}`,
      // The card-fee path's door to the hosted page, named for the
      // providers the server says cover this figure (brand names, never
      // translated). Klarna's rules forbid a fee on a Klarna purchase, and
      // the hosted page adds none — said here, before the client goes.
      payOverTimeWith: (names) => `Pay over time (${names.join(" or ")})`,
      payOverTimeNote: "No credit card fee when you pay over time. You'll choose a plan on the next page.",
    },
    paymentNotStarted: (company) => `This payment couldn't be started — please try by card, or contact ${nameThenStop(company)}`,
    portalQuestions: (company, phone, email) =>
      `Questions about any of this? Contact ${nameThenStop(company, phone ? ` at ${phone}` : "", email ? ` · ${email}` : "")}`,

    // /portal/[token]/invoices/[id]
    backToAccount: "Back to your account",
    due: "Due",
    wasDue: "Was due",
    noItemisedBreakdown: "No itemised breakdown on this invoice.",
    paidInFull: "Paid in full",
    paidInFullThanks: "Paid in full — thank you",
    invoiceNotFound: "That invoice isn't on your account.",
    // Shown INSTEAD of the Pay button when the company hasn't finished
    // connecting Stripe. Same two sentences the invoice email already sends in
    // that case (emailCopy.arrangePayment / accepted), so a client who reads the
    // email and then opens the portal is told the same thing twice, not two
    // different things.
    arrangePayment: "Please get in touch to arrange payment.",
    acceptedMethods: (methods) => `Accepted: ${methods}.`,

    // /quote/[companySlug] — the public self-quote form and its confirmation.
    //
    // The form used to hold these inline in English, which is why a homeowner
    // offered a language choice would have switched the confirmation and left
    // the three steps before it untranslated. A document is written in ONE
    // language (AGENTS.md non-negotiable 6), and the form that creates it is
    // part of that document's making.
    //
    // "Request", not "Quote", on the masthead: nobody has priced anything yet,
    // and a confirmation headed QUOTE implies a figure exists.
    // /portal — the job progress card (app/portal/[token]/JobProgressCard.js).
    //
    // The client hears from a job: what is done, what the crew is on, what is
    // waiting and on whom. Never a price per step, never an internal note —
    // the route allow-lists the fields (app/api/portal/[token]/route.js).
    // The portal's plans and visits (app/portal/[token]/PlansAndVisits.js),
    // the reschedule / skip request, and the "Client login" email
    // (lib/portal/loginEmail.js).
    portal: {
      nextVisitKicker: "Next visit",
      planKicker: "Your plan",
      upcomingHeading: "Upcoming visits",
      pastHeading: "Past visits",
      between: (from, to) => `between ${from} and ${to}`,
      at: (time) => `at ${time}`,
      withCrew: (name) => `with ${name}`,
      typeVisit: "Visit",
      typeReturn: "Return visit",
      typeAppointment: "Appointment",
      typeCall: "Phone call",
      typeVideo: "Video call",
      frequency: {
        weekly: "Every week",
        monthly: "Every month",
        quarterly: "Every 3 months",
        semiannual: "Twice a year",
        annual: "Once a year",
      },
      perVisit: (amount) => `${amount} per visit`,
      taxIncluded: "tax included",
      memberDiscount: (pct) => `Includes your ${pct}% plan discount`,
      included: "What's included",
      nextDates: "Next dates",
      endsOn: (date) => `Plan runs until ${date}`,
      visitsSold: (n) => (n === 1 ? "1 visit in this plan" : `${n} visits in this plan`),
      reschedule: "Request to reschedule",
      skip: "Skip this visit",
      rescheduleQuestion: "What would work better for you?",
      skipQuestion: "Anything we should know? (optional)",
      requestPlaceholder: "For example: any weekday after the 20th",
      requestExplain: (company) => `${company} will get back to you. Nothing changes until they confirm.`,
      requestSend: "Send request",
      cancel: "Cancel",
      requested: "Request sent",
      requestTooLate: "This visit is too close to change here. Please call instead.",
      requestFailed: "Your request couldn't be sent. Please try again, or call.",
      callToChange: "Less than a day away. Call to change it.",
      photoAlt: "Photo from this visit",
      loginEmailSubject: (company) => `Your account with ${company}`,
      loginEmailLabel: "Your account",
      loginEmailGreeting: (first) => (first ? `Hi ${first},` : "Hello,"),
      loginEmailIntro: (company) => `Here is the link to your account with ${company}: your quotes, invoices, visits and plans in one place.`,
      loginEmailButton: "Open your account",
      loginEmailKeep: "This link is personal to you. Keep it to yourself, and bookmark it to come back any time.",
      loginEmailIgnore: "If you didn't ask for this link, you can ignore this email. Nothing on your account has changed.",
      // Server-built wording for requests the client files (lib/portal/
      // changeRequest.js, the portal tickets route) and the reply email.
      rescheduleSubject: (what, date) => `Move ${what} on ${date}`,
      skipSubject: (what, date) => `Skip ${what} on ${date}`,
      requestNoMessage: "No message — please suggest another date.",
      maintenanceSubject: (plan) => `Book my next visit — ${plan}`,
      preferredLine: (when) => `When suits me: ${when}`,
      maintenanceNoNote: "Please suggest a date for my next included visit.",
      ticketReplySubject: (subject) => `Re: ${subject}`,
      ticketReplyIntro: (who, subject) => `${who} replied about “${subject}”:`,
      ticketReplyButton: "View and reply",
      ticketEmailLabel: "Your request",
      tickets: {
        heading: "Your requests",
        reportIssue: "Report an issue",
        requestWork: "Request work",
        reportOnVisit: "Report an issue",
        reportTitle: "Report an issue",
        aboutVisit: (date) => `About the visit on ${date}`,
        typeLabel: "What is it about?",
        types: {
          repair: "Something needs fixing",
          warranty: "Warranty claim",
          question: "A question",
          billing: "Billing",
          reschedule: "Change a date",
          maintenance: "Maintenance visit",
        },
        subjectLabel: "Short summary",
        bodyLabel: "Tell us what's happening",
        photosLabel: "Photos (optional)",
        addPhoto: "Add a photo",
        uploading: "Uploading…",
        uploadFailed: "That photo couldn't be uploaded.",
        send: "Send",
        cancel: "Cancel",
        sent: (company) => `Sent. ${company} will reply here and by email.`,
        failed: "That couldn't be sent. Please try again.",
        status: {
          open: "Received",
          in_progress: "In progress",
          waiting_on_client: "Waiting on you",
          resolved: "Resolved",
          closed: "Closed",
        },
        you: "You",
        replyPlaceholder: "Write a reply…",
        sendReply: "Send reply",
        closedNote: "This request is closed. Report a new issue if something else comes up.",
        workTitle: "Request work",
        workNewJob: "A new job or quote",
        workMaintenance: "A maintenance visit",
        workService: "Which service?",
        workServiceOther: "Something else",
        workDescribe: "Describe the work",
        workDates: "Preferred dates (optional)",
        workDatesPlaceholder: "For example: any weekday in early November",
        workSent: (company) => `Sent. ${company} will get back to you to confirm. Nothing is booked or charged until they do.`,
        workPlan: "Which plan?",
        workRemaining: (n) => (n === 1 ? "1 included visit left" : `${n} included visits left`),
        workUntilCancelled: "Visits continue until the plan ends",
        workWindow: "When suits you?",
        workWindowPlaceholder: "For example: mornings, the week of the 10th",
        workNote: "Anything else? (optional)",
        workSetupIntro: (company) => `You don't have a maintenance plan yet. Tell ${company} what you'd like looked after regularly and how often, and they'll come back with options.`,
        workSetupDescribe: "What should be looked after, and how often?",
        workConfirmNote: (company) => `${company} confirms everything before it is booked. Nothing is scheduled or charged from here.`,
      },
    },

    job: {
      kicker: "Your job",
      dayOf: (day, total) => `Day ${day} of ${total}`,
      onSchedule: "on schedule",
      runningLate: "running behind",
      finished: "Finished",
      started: (date) => `Started ${date}`,
      finishPlanned: (date) => `Finish planned ${date}`,
      datesToConfirm: "Dates to be confirmed",
      done: "Done",
      inProgress: "In progress",
      waitingOn: "Waiting on",
      upNext: "Up next",
      photos: (n) => (n === 1 ? "1 photo" : `${n} photos`),
      onSiteSince: (names, time) => `${names} on site since ${time}`,
      photoAdded: (time) => `Photo added ${time}`,
      today: "Today",
      waitingOnStep: (title) => `Waiting on ${title}`,
      waitingOnExternal: (reason) => `Waiting on ${reason}`,
      waitingOnApproval: (label) => `Waiting on your approval of change order ${label}`,
      waitingOnYou: "Waiting on you",
      reviewAndSign: "Review and sign",
      datesNote: "Dates are the crew's plan and can move.",
      changesHeading: "Changes awaiting your approval",
      approvedChange: (label, date) => `${label} approved ${date}`,
      stepsDone: (done, total) => `${done} of ${total} steps done`,
    },

    // /co/[token] — the change-order addendum, its email and its text.
    changeOrder: {
      kicker: "Change order",
      toQuote: (number) => `to quote ${number}`,
      forClient: (name) => `For ${name}`,
      originalLine: "Original line",
      theChange: "The change",
      photo: (when) => `Photo · ${when}`,
      quoteTotalAsApproved: (date) => (date ? `Quote total as approved ${date}` : "Quote total as approved"),
      priorChanges: "Changes already approved",
      thisChange: "This change",
      taxOnChange: (rate) => `${rate} tax on the change`,
      taxUnknown: "Tax on this change is not shown here; your invoice will state it at the quote's rate.",
      newTotal: "New total",
      schedule: "Schedule",
      finishMoves: (from, to, days) => `Finish moves from ${from} to ${to} (${days})`,
      finishMovesBy: (days) => `Finish moves by ${days}`,
      days: (n) => (n === 1 || n === -1 ? `${n > 0 ? "+" : "−"}1 day` : `${n > 0 ? "+" : "−"}${Math.abs(n)} days`),
      scheduleUnchanged: "No change to the schedule",
      consent: (amount, total) => `I approve this change for ${amount} including tax, making the new total ${total}.`,
      consentSchedule: (days) => ` I also approve the schedule change (${days}).`,
      approveAndSign: "Approve & sign",
      askQuestion: "Ask a question",
      footer: (company, phone) => `The original quote you signed is unchanged; this addendum is added to it. Questions? Reply to the text, or call ${nameThenStop(company, phone ? ` at ${phone}` : "")}`,
      approvedTitle: "Approved — thank you",
      approvedBody: (company) => `${company} has your signed approval and will carry on with the change.`,
      approvedOn: (date) => `Approved ${date}.`,
      withdrawnTitle: "This change was withdrawn",
      withdrawnBody: (company) => `${company} withdrew this change order. Nothing changes on your quote.`,
      notFound: "This link isn't valid.",
      notFoundBody: "Get in touch with the company you're working with and they can send a fresh one.",
      signFailed: "Couldn't record your approval just now. Try again in a moment.",
      // The covering email and the text message.
      emailSubject: (label, company) => `${label} from ${company} — please review and sign`,
      emailIntro: (name, label, number) => `Hi ${name}, there's a change to your job (${label}${number ? `, to quote ${number}` : ""}) that needs your approval before the work carries on.`,
      emailButton: "Review and sign",
      emailFooter: "Nothing changes on your quote or invoice until you sign.",
      smsText: (company, label, url) => `${company}: change order ${label} for your job needs your approval — review and sign here: ${url}`,
      payNow: (amount) => `Pay ${amount} now`,
      payNowHint: "Opens your invoice for this change, where you can pay online.",
      payFailed: "Couldn't open the payment page just now. Try again in a moment.",
      paidNote: "This change has been paid. Thank you.",
      onInvoiceNote: (number) => `This change is on your invoice ${number}.`,
      viewInvoice: (number) => `View invoice ${number}`,
    },

    // ── /f/[companySlug]/[funnelSlug] — the public lead funnel ────────────
    // Only what the funnel says and the self-quote form does not: the contact
    // placeholders, the upload control and the validation are read from
    // selfQuote below (lib/i18n/funnelCopy.js), so the two lead forms never
    // drift apart. Everything else on a funnel is the company's own copy.
    funnel: {
      unavailable: "This page isn't available right now.",
      progress: (n, total) => `Step ${n} of ${total}`,
      getStarted: "Get started",
      submit: "Submit",
      thanks: "Thanks!",
      estimateFailed: "Couldn't work that out just now.",
      // Says a minimum exists, never what it is — the floor is a rate.
      minimumApplied: "This job comes in under our minimum charge, so the minimum applies.",
      estimateNote: (company) =>
        `This is an estimate from the details you gave us, not a final quote. ${company} will confirm it before anything is binding.`,
      perVisit: "per visit",
      // The submit route's refusal for an address that cannot be delivered to
      // (lib/validation.js emailRefusal, code "invalid_email"). Its own sentence
      // is English, so the runner branches on the code and says this instead.
      errEmail: "That email address doesn't look right. Check it and try again.",
    },

    selfQuote: {
      documentWord: "Request",
      eyebrow: "Request a quote",
      languageLabel: "Language",

      step1Title: "What can we help with?",
      step1Hint: "Pick the closest match — we'll sort out the detail.",
      noServices: (phone) =>
        `This company hasn't set up their services yet. Get in touch with them directly${phone ? ` on ${phone}` : ""}.`,

      step2Hint: "Rough numbers are fine — nothing here is binding.",
      designKitchen: "Prefer to draw it? Design your kitchen yourself and send us the layout →",
      timelineLabel: "When are you hoping to start?",
      timelineAsap: "As soon as possible",
      timeline2Weeks: "Within 2 weeks",
      timeline1To3Months: "In the next 1–3 months",
      timelineExploring: "Just exploring for now",
      budgetLabel: "Rough budget?",
      optional: "(optional)",
      budgetUnder: (s) => `Under ${s}1,000`,
      budgetLow: (s) => `${s}1,000 – ${s}5,000`,
      budgetMid: (s) => `${s}5,000 – ${s}15,000`,
      budgetHigh: (s) => `${s}15,000+`,
      budgetUnsure: "Not sure yet",
      notesLabel: "Anything else we should know?",
      notesPlaceholder: "Photos, timing, access, anything unusual…",
      continueCta: "Continue",

      step3Title: "Where should we send it?",
      step3Hint: "One of email or phone is enough.",
      namePlaceholder: "Your name",
      emailPlaceholder: "Email",
      phonePlaceholder: "Phone",
      addressPlaceholder: "Where's the job?",
      errAddress: "Please tell us the job address.",

      // The upload control on step 3. Named PDF-first for the trade that asked
      // for it: a cabinet client almost always has an IKEA planner PDF and,
      // until the form said so, no idea they could send it.
      uploadLabel: "Add photos, a video or a PDF plan",
      uploadHint:
        "A picture, short clip or your PDF plan helps us quote accurately.",
      uploadDocumentFallback: "PDF plan",
      // The rest of MediaUploader's own strings. They used to be hardcoded
      // English inside the shared component, so a homeowner on a French form
      // got 'Uploading…' and an English connection error — on the one surface
      // where a bad connection is the likeliest thing to happen.
      uploadBusy: "Uploading…",
      uploadLimit: (n) => `You can attach up to ${n} files.`,
      uploadFailed:
        "Upload failed — check your connection and try again.",
      uploadRejected: "That file couldn't be uploaded.",
      // The refusal the server never gets to explain: Vercel answers 413 at
      // the edge for a body over the request cap and puts no JSON in it, so
      // this sentence is composed in the browser. Both numbers, because "too
      // large" alone leaves somebody guessing how much to shrink it by.
      uploadTooLarge: (size, limit) => `That file is ${size} — the most that can be sent in one upload is ${limit}. Take the photo at a smaller size, or resize it and try again.`,
      // ── The refusals the BROWSER now makes, before any upload starts ──────
      //
      // Owner report, 2026-12-07: videos and photos on an iPhone "just stay in
      // the selection page". Three of the four causes are said here instead of
      // after a wasted round trip, and the fourth — an upload that goes
      // silent — can now end at all (lib/media/uploadClient.js).
      //
      // iCloud is the owner's actual case: with Optimise Storage on, iOS hands
      // the page a ZERO-BYTE file for a photo whose original is still in the
      // cloud. It used to read as "that file appears to be empty", which is
      // true and useless.
      uploadInICloud:
        "That one is still in iCloud, so the phone had nothing to hand over. Open it in Photos first and let it download, then add it again.",
      uploadWrongType:
        "That file isn't a photo, video or PDF we can accept. Add a JPEG, PNG, HEIC, MP4, MOV or PDF.",
      uploadStalled:
        "That upload stopped moving — the signal may have dropped. Try it again, and if it stops again move to where you have more bars.",
      // A clip, not a photo: uploadTooLarge's advice ("take the photo at a
      // smaller size") is the wrong instruction for a video.
      uploadClipTooLong: (size, limit) =>
        `That clip is ${size} — the most that can be sent is ${limit}. Send a shorter clip, or trim it on the phone first.`,
      // One bad file in a selection of twenty no longer costs the other
      // nineteen, so the sentence has to say what went and what did not.
      // `details` arrives composed and named ("clip3.mov — that clip is 180
      // MB…"); only the tail is per-language, because it needs a plural rule.
      uploadSkipped: (details, uploaded) =>
        uploaded > 0
          ? `${details} The other ${uploaded} ${pluralForm("en", uploaded, { one: "file went", other: "files went" })} up.`
          : details,
      // Said before the picker opens. A web page cannot filter the OS photo
      // picker by size, duration or count — `accept` is MIME-only — so saying
      // what fits is the honest version of hiding what doesn't. The sizes are
      // passed in from the enforced constants; the seconds are an estimate of
      // what 100 MB buys on an iPhone.
      uploadLimits: (photoLimit, clipLimit, count) =>
        `Photos up to ${photoLimit}, clips up to ${clipLimit} (about 90 seconds at 1080p, 15 at 4K), ${count} at a time.`,
      uploadRemove: "Remove",
      back: "Back",
      sendCta: "Send my request",
      noObligation: (company) =>
        `No obligation. ${company} will get back to you with a price.`,

      errName: "Please tell us your name.",
      errContact: "Add an email or a phone number so we can reply.",
      errSend: "Couldn't send your request.",
      linkInvalid: "This link isn't valid.",
      linkInvalidHint:
        "Check the link, or get in touch with the company directly.",

      confirmTitle: "Request received",
      confirmIntro: (company) =>
        `${company} has everything below and will be in touch with a price.`,
      requestedHeading: "What you asked for",
      nextHeading: "What happens next",
      next1Title: "They read it",
      next1Body:
        "Your answers land with the company straight away, along with anything you attached.",
      next2Title: "They price it",
      next2Body:
        "A person works out the real cost for your job — nothing here was priced automatically.",
      next3Title: "You get a quote",
      next3Body:
        "It arrives as a document you can read, question and approve. Nothing is agreed until you do.",
      estimateLabel: "Estimated range",
      beforeTax: "before tax",
      gatedNote:
        "No price is shown yet — this request hasn't been priced. That's deliberate: the figure you get will be one a person stands behind.",
      submittedLabel: "Submitted",
      copySentTo: (email) => `A copy is on its way to ${email}.`,
      callInstead: "Need it sooner?",
      // The in-person visit offered under the confirmation. Only rendered when
      // the company can actually take a booking — see lib/booking/canBookVisit.js.
      bookVisitTitle: "Would you like us to come and see it?",
      bookVisitBody:
        "Book an in-person visit and we'll confirm your price on site.",
      bookVisitCta: "Book a visit",

      emailSubject: (company) => `Your request to ${company}`,
      emailIntro: (company) =>
        `Thanks — ${company} has your request. Here's what you sent, for your records.`,
    },

    // /visit/[token] — the visit a homeowner already has booked.
    //
    // Two sentences on this screen do real work and the rest is furniture:
    //
    //   cannotTooLate  — a refusal that states the notice the company asked
    //                    for. "You can't change this" with no number reads as
    //                    a broken button; "they need 24 hours' notice" reads
    //                    as a policy, and tells them what to do instead.
    //   refundYes/No   — what happens to money already taken. These are worded
    //                    apart on purpose and neither is a default: refundNo
    //                    never says "non-refundable" (the contractor may well
    //                    refund it by hand) and refundYes is only ever shown
    //                    when the policy will actually make the refund.
    //
    // noticeHours is its own function because the plural rule is per-language
    // and Ukrainian has three forms — a template with "hours" baked in cannot
    // be translated correctly, only translated badly.
    visit: {
      eyebrow: "Your visit",
      loadFailed: "We couldn't load your visit.",
      loadFailedHint:
        "Check the link in your email, or get in touch with the company directly.",

      aboutEstimate: (number) => `About your estimate ${number}`,

      whenLabel: "When",
      whereLabel: "Where",
      modeVisit: "We're coming to you",
      modeCall: "Phone call — we'll ring you",
      modeVideo: "Video call — we'll email a link",
      addressUnknown: "Address to be confirmed",
      depositPaid: (amount) => `${amount} deposit paid`,

      changeHeading: "Need to change something?",
      rescheduleCta: "Change the time",
      cancelCta: "Cancel this visit",

      cannotCancelled: "This visit has already been cancelled.",
      cannotHappened: "This visit has already taken place.",
      cannotAwaitingPayment:
        "This visit isn't confirmed yet — the payment hasn't come through.",
      cannotNotFound: "This link doesn't match a visit.",
      cannotTooLate: (notice, company) =>
        `${company} asks for at least ${notice} notice, so this visit can't be changed here any more.`,
      cannotTooLateNoNotice: (company) =>
        `It's now too close to your appointment for ${company} to take a change here.`,
      noticeHours: (n) => (n === 1 ? "1 hour's" : `${n} hours'`),
      callInstead: (company, phone) =>
        phone
          ? `Call ${company} on ${phone} — they can still move it for you.`
          : `Get in touch with ${company} — they can still move it for you.`,

      refundYes: (amount) =>
        `Your ${amount} deposit will be returned to the card you paid with.`,
      refundNo: (amount) =>
        `Your ${amount} deposit is not automatically returned — get in touch with them about it.`,
      refundAlready: (amount) =>
        `Your ${amount} deposit has already been returned.`,

      cancelConfirmTitle: "Cancel this visit?",
      cancelConfirmBody: (company) =>
        `${company} will be told straight away, and your time goes back on their calendar.`,
      yesCancel: "Yes, cancel it",
      keepIt: "Keep my visit",
      cancelledTitle: "Visit cancelled",
      cancelledBody: (company) =>
        `${company} has been told. If this was a mistake, get in touch and they'll find you another time.`,
      cancelledRefunded: (amount) =>
        `Your ${amount} deposit is on its way back. It can take a few days to show on your statement.`,

      rescheduleTitle: "Pick a new time",
      rescheduleKeep: "Keep my current time",
      findingTimes: "Finding times…",
      // Shown instead of the raw HTTP failure. "Request failed (405)" is true and
      // useless to a homeowner; the real error goes to the console, and the line
      // under the calendar already tells them to ring.
      timesFailed: "We couldn't load the available times just now.",
      pickADay: "Pick a day to see the times.",
      morning: "Morning",
      afternoon: "Afternoon",
      evening: "Evening",
      nothingThisMonth: "Nothing free this month.",
      tryNextMonth: "Try next month",
      prevMonth: "Previous month",
      nextMonth: "Next month",
      confirmNewTime: "Move my visit here",
      movedTitle: "Your visit has been moved",
      movedBody: (company) =>
        `${company} has been told, and a new confirmation is on its way to you.`,

      questions: (company, phone) =>
        phone
          ? `Questions? Call ${company} on ${phone}.`
          : `Questions? Get in touch with ${nameThenStop(company)}`,

      // Failures the server can hand back mid-action. Rendered from its stable
      // `reason` key rather than from its `error` string, which is English —
      // an English sentence in the middle of a Ukrainian page is the failure
      // this whole catalogue exists to prevent. Anything unrecognised falls
      // back to the server's own wording, which is at least accurate.
      slotTaken: "That time has just been taken. Pick another one.",
      travelNext: "The crew can't get there in time for that slot from the visit before or after it. The next time they can make is selected below — confirm it if it suits you.",
      travelNone: "The crew can't get there in time for that slot from the visit before or after it. Pick another time.",
      tooSoon: "That time doesn't give them enough notice. Pick a later one.",
      refundFailed:
        "We couldn't return your deposit just now, so nothing has been cancelled. Try again in a moment, or get in touch.",
    },
  },

  fr: {
    // "See the property" on /q/[token] — app/components/StreetViewPeek.js.
    streetView: { see: "Voir la propriété", hide: "Masquer", openInMaps: "Ouvrir dans Google Maps", frameTitle: "Vue Street View de la propriété" },
    portalDocumentsHeading: "Documents",

    proposal: {
      contents: "Sommaire",
      yourProject: "Votre projet",
      aboutUs: "À propos de nous",
      beforeAfter: "Avant / après",
      importantDocuments: "Documents importants",
      testimonials: "Témoignages",
      services: "Services",
      scopeOfWork: "Portée des travaux",
      priceByArea: "Prix par zone",
      quoteTotal: "Total de la soumission",
      acceptQuote: "Accepter la soumission",
      day: (n) => `Jour ${n}`,
      crewOf: (n) => `Équipe de ${n}`,
      halfDay: "Demi-journée",
      paintLine: (products, coats) =>
        products && coats ? `Peinture : ${products} · ${coats}` : products ? `Peinture : ${products}` : coats,
      coats: (n) => (n === 1 ? "1 couche" : `${n} couches`),
      viewDocument: "Voir le document →",
      before: "Avant",
      after: "Après",
      recentWork: "Travaux récents",
      compareHint: "Faites glisser pour comparer.",
      documentsHeading: "Certificats et documents",
      whatClientsSaid: "Ce que disent nos clients",
      whatElseWeDo: "Nos autres services",
      watchVideo: "Regarder notre vidéo de présentation",
      teamPhotoAlt: "Notre équipe",
    },
    // ── /estimate-report/[token] — the instant estimate as a proposal ─────
    // The same presentation as the quote, with the RANGE where the prices
    // would be (app/estimate-report/[token]/ReportView.js).
    rangeProposal: {
      yourEstimate: "Votre estimation",
      estimateWord: "Estimation",
      estimatedRange: "Fourchette estimée",
      subjectToVisit: "Estimation — sous réserve d'une visite sur place",
      rangeFor: (option) => `Pour : ${option}`,
      rangeNote: (company) => `Selon les renseignements que vous avez fournis. ${company} confirme le prix final après avoir vu les travaux sur place — rien n'est ferme tant que vous n'avez pas approuvé une soumission.`,
      noRange: (company) => `${company} confirmera votre prix après une visite sur place.`,
      whatHappensNext: "La suite",
      bookVisit: "Réserver votre visite sur place",
      talkToUs: "Nous joindre",
    },
    waiverKicker: "Prise de connaissance du projet",
    waiverAttachedTo: (ref) => `Jointe à ${ref}`,
    waiverIntro: "Veuillez lire chaque section et cocher que vous l'avez comprise. La signature est à la fin.",
    waiverAcknowledgements: "Reconnaissances",
    waiverSign: "Signer",
    waiverAcknowledged: (n, total) => `${n} sur ${total} reconnues`,
    signWaiver: "Signer la prise de connaissance",
    waiverTickRemaining: (n) =>
      n === 1 ? "Cochez la reconnaissance restante pour pouvoir signer." : `Cochez les ${n} reconnaissances restantes pour pouvoir signer.`,
    waiverConsent: "J'accepte que ma signature ici constitue ma signature électronique et que j'ai lu et accepté cette prise de connaissance du projet.",
    waiverSignedTitle: "Prise de connaissance signée — merci",
    waiverSignedBody: (company) => `Une copie vous a été envoyée et classée chez ${nameThenStop(company)}`,
    waiverSignedOn: (date) => `Signée le ${date}`,
    waiverSignedBy: (name, date) => `Signée par ${name} le ${date}`,
    waiverAfterNote: "Une fois signée, une copie avec la date, votre nom et chaque reconnaissance vous est envoyée et classée au dossier des travaux. La soumission se signe séparément.",
    waiverRequiredBeforeApprove: "Veuillez signer la prise de connaissance du projet avant d'approuver cette soumission.",
    waiverCopyIntro: (company) => `Votre copie signée de la prise de connaissance du projet pour ${company} est ci-jointe.`,
    waiverLinkIntro: (company, title) => `${company} a un document à vous faire lire et signer : « ${title} ». Cela prend une minute.`,
    waiverOpen: "Lire et confirmer",
    approveThisQuote: "Approuver cette soumission",
    decline: "Refuser",
    whatsIncluded: "Ce qui est inclus",
    whatCouldChange: "Ce qui pourrait modifier ce prix",
    termsExplained: "Les termes de cette soumission, expliqués",
    optionalExtras: "Options supplémentaires",
    extrasTickHint:
      "Cochez ce que vous souhaitez ajouter. Le total se met à jour au fur et à mesure — rien n'est facturé avant votre approbation.",
    extrasChosen: "Choisi lors de l'approbation de cette soumission.",
    includesOptionalExtras: "Comprend les options supplémentaires",
    payOfflineHint: "Vous paierez par virement Interac ou par chèque plutôt que par carte.",
    howTheWorkRuns: "Déroulement des travaux",
    paymentTerms: "Modalités de paiement",
    yourFullName: "Votre nom complet",
    typeYourName: "Saisissez votre nom",
    signature: "Signature",
    signatureConsent: (total) =>
      `J'accepte que ma signature ici constitue ma signature électronique et approuve cette soumission pour ${total}.`,
    approveConfirm: (total) => `Approuver cette soumission pour ${total} ?`,
    declineConfirm: "Refuser cette soumission ?",
    approveSubExtras: (extras) =>
      `Comprend ${extras} d'options supplémentaires. Cela leur indique d'aller de l'avant.`,
    approveSubPlain: "Cela leur indique d'aller de l'avant.",
    declineSub: "Vous pouvez toujours demander une soumission révisée.",
    yesApprove: "Oui, approuver",
    yesDecline: "Oui, refuser",
    goBack: "Retour",
    approvedTitle: "Approuvée — merci",
    approvedBody: (company) =>
      `${company} a été avisé et vous contactera au sujet des prochaines étapes.`,
    declinedTitle: "Soumission refusée",
    declinedBody: (company) =>
      `${company} a été avisé. S'il s'agit d'une erreur, appelez-les.`,
    expiredTitle: "Cette soumission est expirée",
    expiredBody: (company) =>
      `Contactez ${company} pour obtenir un prix à jour.`,
    approvedCopyIntro: (company) =>
      `Merci d'avoir approuvé votre soumission avec ${nameThenStop(company)} Une copie est jointe pour vos dossiers.`,
    approvedScheduling: (company) =>
      company ? `${company} communiquera avec vous pour planifier les travaux.` : "Nous communiquerons avec vous pour planifier les travaux.",
    approvedViewQuote: "Voir votre soumission approuvée",
    measuredAt: (address) => `Mesuré à l'adresse : ${address}`,
    genericError: "Une erreur s'est produite. Réessayez.",
    connectionLost: "Impossible de charger votre soumission.",
    connectionLostHint:
      "Vous avez peut-être perdu le signal. Vérifiez votre connexion et réessayez — rien n'a été envoyé.",
    tryAgain: "Réessayer",
    linkInvalidHint:
      "Communiquez avec l'entreprise qui vous l'a envoyée : elle peut vous transmettre un nouveau lien.",

    financingAvailable: "Financement",
    financingHeading: "Payer mensuellement",
    financingMonthly: (monthly) => `Environ ${monthly} par mois`,
    financingTermsLine: (months, apr) =>
      `Estimation sur ${months} mois à un TAEG de ${apr}.`,
    financingEstimateNote: (company) =>
      `Estimation seulement, selon les conditions annoncées par ${company} et le total ci-dessus. Votre organisme de financement confirme le taux, la mensualité et l'approbation réels au moment de la demande.`,
    financingCta: "Voir les options de financement",
    quoteQuestions: (company, phone) =>
      phone
        ? `Des questions ? Répondez au courriel ou appelez ${company} au ${phone}.`
        : `Des questions ? Répondez au courriel ou appelez ${nameThenStop(company)}`,

    accountFor: (name) => `Compte de ${name}`,
    balanceOwing: "Solde dû",
    nothingOutstanding: "Rien en souffrance. Merci.",
    acrossInvoices: (n) => `Réparti sur ${n} facture${n === 1 ? "" : "s"}.`,
    invoicesHeading: "Factures",
    quotesHeading: "Soumissions",
    paidNote: (amount) => `${amount} payé`,
    dueNote: (date) => `échéance ${date}`,
    pay: (amount) => `Payer ${amount}`,
    paid: "Payé",
    review: "Consulter",
    addToOwnQuote: "Ajouter ce prix à votre propre soumission →",
    // Keyed by the QuoteStatus enum — see the note in the `en` block.
    quoteStatus: {
      draft: "Brouillon",
      sent: "En attente de votre réponse",
      accepted: "Approuvée",
      declined: "Refusée",
    },
    paymentReceived:
      "Paiement reçu — merci. Son affichage ci-dessous peut prendre une minute.",
    // The demo pay screen (app/portal/[token]/demo-pay) — a demo company's
    // Pay button walks here instead of Stripe; no card is ever taken.
    demoPayBadge: "Démo — aucune carte n'est débitée",
    demoPayBody:
      "Ceci est un compte de démonstration. Le bouton ci-dessous montre exactement ce que voit un client après avoir payé — aucune carte n'est demandée, rien n'est débité et aucun argent ne circule.",
    demoPayButton: (amount) => "Terminer le paiement de démonstration de " + amount,
    demoPayNothingOwed: "Rien n'est dû sur cette facture.",
    payCard: (amount) => `Payer ${amount} par carte`,
    payChoice: {
      title: "Combien souhaitez-vous payer ?",
      requested: "Montant demandé",
      balance: "Le solde complet",
    },
    payBank: (amount) => `Payer ${amount} depuis un compte bancaire`,
    bankNote: "Un paiement bancaire prend de 3 à 5 jours ouvrables pour être compensé. D'ici là, la facture apparaît en attente.",
    bankPendingBanner: "Paiement bancaire reçu — il faut de 3 à 5 jours ouvrables pour qu'il soit compensé. La facture apparaîtra comme payée ensuite.",
    bankPending: "Paiement bancaire en attente",
    bankFailed: (reason) => `Le paiement bancaire a échoué${reason ? ` — ${reason}` : ""}. Vous pouvez réessayer ou payer par carte.`,
    bankOverCap: (max, amount) => `Le prélèvement bancaire est offert jusqu'à ${max} par paiement — cette facture est de ${amount}, donc par carte seulement.`,
    cardFee: {
      notice: (pct) => `Des frais de ${pctComma(pct)} % s'appliquent aux paiements par carte de crédit. Aucuns frais pour les cartes de débit ou prépayées.`,
      avoidDebit: "Vous payez avec une carte de débit ou prépayée? Aucuns frais ne sont ajoutés — vous verrez le total avant de payer.",
      avoidAll: "Aucuns frais pour les cartes de débit ou prépayées, ni pour les autres modes de paiement de cette page. Vous verrez le total avant de payer.",
      formUnavailable: "Le formulaire de carte n'a pas pu se charger. Actualisez la page ou utilisez un autre mode de paiement.",
      continue: "Continuer",
      reenterCard: "Vérifiez les renseignements de votre carte et réessayez.",
      declined: "Ce paiement par carte n'a pas abouti. Rien n'a été débité — essayez une autre carte ou un autre mode de paiement.",
      changed: "Le montant de cette facture a changé. Veuillez revoir le paiement.",
      invoiceAmount: "Montant de la facture",
      line: (pct) => `Frais de carte de crédit ${pctComma(pct)} %`,
      noFeeThisCard: "Il s'agit d'une carte de débit ou prépayée : aucuns frais de carte ne sont ajoutés.",
      noFeeThisPayment: "Aucuns frais de carte ne sont ajoutés à ce paiement.",
      total: "Total à payer",
      cardEnding: (brand, last4) => `Carte ${brand ? `${String(brand).toUpperCase()} ` : ""}se terminant par ${last4}`,
      noTax: "Les frais de carte de crédit sont indiqués séparément; aucune TPS/TVH ne s'y applique.",
      differentCard: "Utiliser une autre carte",
      receiptLine: (pct, date) => `Frais de carte de crédit ${pctComma(pct)} %${date ? ` · ${date}` : ""}`,
      receiptReturned: (pct, date) => `Frais de carte de crédit ${pctComma(pct)} % remboursés${date ? ` · ${date}` : ""}`,
      payOverTimeWith: (names) => `Payer en plusieurs versements (${names.join(" ou ")})`,
      payOverTimeNote: "Aucuns frais de carte de crédit si vous payez en plusieurs versements. Vous choisirez votre formule à la page suivante.",
    },
    paymentNotStarted: (company) => `Ce paiement n'a pas pu démarrer — veuillez essayer par carte ou contacter ${nameThenStop(company)}`,
    portalQuestions: (company, phone, email) =>
      `Des questions à ce sujet ? Contactez ${nameThenStop(company, phone ? ` au ${phone}` : "", email ? ` · ${email}` : "")}`,

    backToAccount: "Retour à votre compte",
    due: "Échéance",
    wasDue: "Était dû",
    noItemisedBreakdown: "Aucun détail sur cette facture.",
    paidInFull: "Payée en totalité",
    paidInFullThanks: "Payée en totalité — merci",
    invoiceNotFound: "Cette facture n'est pas dans votre compte.",
    arrangePayment: "Veuillez nous contacter pour organiser le paiement.",
    acceptedMethods: (methods) => `Modes de paiement acceptés : ${methods}.`,

    portal: {
      nextVisitKicker: "Prochaine visite",
      planKicker: "Votre forfait",
      upcomingHeading: "Visites à venir",
      pastHeading: "Visites passées",
      between: (from, to) => `entre ${from} et ${to}`,
      at: (time) => `à ${time}`,
      withCrew: (name) => `avec ${name}`,
      typeVisit: "Visite",
      typeReturn: "Visite de retour",
      typeAppointment: "Rendez-vous",
      typeCall: "Appel téléphonique",
      typeVideo: "Appel vidéo",
      frequency: {
        weekly: "Chaque semaine",
        monthly: "Chaque mois",
        quarterly: "Tous les 3 mois",
        semiannual: "Deux fois par an",
        annual: "Une fois par an",
      },
      perVisit: (amount) => `${amount} par visite`,
      taxIncluded: "taxes incluses",
      memberDiscount: (pct) => `Comprend votre rabais de forfait de ${pct} %`,
      included: "Ce qui est inclus",
      nextDates: "Prochaines dates",
      endsOn: (date) => `Forfait valide jusqu'au ${date}`,
      visitsSold: (n) => (n === 1 ? "1 visite dans ce forfait" : `${n} visites dans ce forfait`),
      reschedule: "Demander un autre moment",
      skip: "Sauter cette visite",
      rescheduleQuestion: "Qu'est-ce qui vous conviendrait mieux ?",
      skipQuestion: "Quelque chose à nous dire ? (facultatif)",
      requestPlaceholder: "Par exemple : n'importe quel jour de semaine après le 20",
      requestExplain: (company) => `${company} vous répondra. Rien ne change tant qu'ils n'ont pas confirmé.`,
      requestSend: "Envoyer la demande",
      cancel: "Annuler",
      requested: "Demande envoyée",
      requestTooLate: "Cette visite est trop proche pour être modifiée ici. Veuillez plutôt appeler.",
      requestFailed: "Votre demande n'a pas pu être envoyée. Réessayez ou appelez.",
      callToChange: "Dans moins d'un jour. Appelez pour la modifier.",
      photoAlt: "Photo de cette visite",
      loginEmailSubject: (company) => `Votre compte chez ${company}`,
      loginEmailLabel: "Votre compte",
      loginEmailGreeting: (first) => (first ? `Bonjour ${first},` : "Bonjour,"),
      loginEmailIntro: (company) => `Voici le lien vers votre compte chez ${company} : vos soumissions, factures, visites et forfaits au même endroit.`,
      loginEmailButton: "Ouvrir votre compte",
      loginEmailKeep: "Ce lien vous est personnel. Gardez-le pour vous et ajoutez-le à vos favoris pour y revenir quand vous voulez.",
      loginEmailIgnore: "Si vous n'avez pas demandé ce lien, vous pouvez ignorer ce courriel. Rien n'a changé dans votre compte.",
      rescheduleSubject: (what, date) => `Déplacer ${what} du ${date}`,
      skipSubject: (what, date) => `Sauter ${what} du ${date}`,
      requestNoMessage: "Aucun message — merci de proposer une autre date.",
      maintenanceSubject: (plan) => `Réserver ma prochaine visite — ${plan}`,
      preferredLine: (when) => `Ce qui me convient : ${when}`,
      maintenanceNoNote: "Merci de proposer une date pour ma prochaine visite incluse.",
      ticketReplySubject: (subject) => `Re : ${subject}`,
      ticketReplyIntro: (who, subject) => `${who} a répondu au sujet de « ${subject} » :`,
      ticketReplyButton: "Voir et répondre",
      ticketEmailLabel: "Votre demande",
      tickets: {
        heading: "Vos demandes",
        reportIssue: "Signaler un problème",
        requestWork: "Demander des travaux",
        reportOnVisit: "Signaler un problème",
        reportTitle: "Signaler un problème",
        aboutVisit: (date) => `Au sujet de la visite du ${date}`,
        typeLabel: "De quoi s'agit-il ?",
        types: {
          repair: "Quelque chose à réparer",
          warranty: "Réclamation sous garantie",
          question: "Une question",
          billing: "Facturation",
          reschedule: "Changer une date",
          maintenance: "Visite d'entretien",
        },
        subjectLabel: "Résumé court",
        bodyLabel: "Dites-nous ce qui se passe",
        photosLabel: "Photos (facultatif)",
        addPhoto: "Ajouter une photo",
        uploading: "Téléversement…",
        uploadFailed: "Cette photo n'a pas pu être téléversée.",
        send: "Envoyer",
        cancel: "Annuler",
        sent: (company) => `Envoyé. ${company} vous répondra ici et par courriel.`,
        failed: "L'envoi a échoué. Veuillez réessayer.",
        status: {
          open: "Reçue",
          in_progress: "En cours",
          waiting_on_client: "En attente de vous",
          resolved: "Résolue",
          closed: "Fermée",
        },
        you: "Vous",
        replyPlaceholder: "Écrire une réponse…",
        sendReply: "Envoyer la réponse",
        closedNote: "Cette demande est fermée. Signalez un nouveau problème si autre chose survient.",
        workTitle: "Demander des travaux",
        workNewJob: "Un nouveau chantier ou une soumission",
        workMaintenance: "Une visite d'entretien",
        workService: "Quel service ?",
        workServiceOther: "Autre chose",
        workDescribe: "Décrivez les travaux",
        workDates: "Dates souhaitées (facultatif)",
        workDatesPlaceholder: "Par exemple : un jour de semaine début novembre",
        workSent: (company) => `Envoyé. ${company} vous recontactera pour confirmer. Rien n'est réservé ni facturé avant.`,
        workPlan: "Quel forfait ?",
        workRemaining: (n) => (n === 1 ? "1 visite incluse restante" : `${n} visites incluses restantes`),
        workUntilCancelled: "Les visites continuent jusqu'à la fin du forfait",
        workWindow: "Quand cela vous convient-il ?",
        workWindowPlaceholder: "Par exemple : le matin, la semaine du 10",
        workNote: "Autre chose ? (facultatif)",
        workSetupIntro: (company) => `Vous n'avez pas encore de forfait d'entretien. Dites à ${company} ce que vous aimeriez faire entretenir régulièrement et à quelle fréquence, et on vous proposera des options.`,
        workSetupDescribe: "Qu'est-ce qui doit être entretenu, et à quelle fréquence ?",
        workConfirmNote: (company) => `${company} confirme tout avant de réserver. Rien n'est planifié ni facturé d'ici.`,
      },
    },

    job: {
      kicker: "Vos travaux",
      dayOf: (day, total) => `Jour ${day} sur ${total}`,
      onSchedule: "dans les temps",
      runningLate: "en retard",
      finished: "Terminé",
      started: (date) => `Commencé le ${date}`,
      finishPlanned: (date) => `Fin prévue le ${date}`,
      datesToConfirm: "Dates à confirmer",
      done: "Terminé",
      inProgress: "En cours",
      waitingOn: "En attente de",
      upNext: "À suivre",
      photos: (n) => (n === 1 ? "1 photo" : `${n} photos`),
      onSiteSince: (names, time) => `${names} sur place depuis ${time}`,
      photoAdded: (time) => `Photo ajoutée à ${time}`,
      today: "Aujourd'hui",
      waitingOnStep: (title) => `En attente de : ${title}`,
      waitingOnExternal: (reason) => `En attente de : ${reason}`,
      waitingOnApproval: (label) => `En attente de votre approbation de l'avenant ${label}`,
      waitingOnYou: "À vous de jouer",
      reviewAndSign: "Consulter et signer",
      datesNote: "Les dates sont le plan de l'équipe et peuvent changer.",
      changesHeading: "Changements en attente de votre approbation",
      approvedChange: (label, date) => `${label} approuvé le ${date}`,
      stepsDone: (done, total) => `${done} étape(s) sur ${total} terminée(s)`,
    },

    changeOrder: {
      kicker: "Avenant",
      toQuote: (number) => `à la soumission ${number}`,
      forClient: (name) => `Pour ${name}`,
      originalLine: "Ligne d'origine",
      theChange: "Le changement",
      photo: (when) => `Photo · ${when}`,
      quoteTotalAsApproved: (date) => (date ? `Total de la soumission approuvée le ${date}` : "Total de la soumission approuvée"),
      priorChanges: "Changements déjà approuvés",
      thisChange: "Ce changement",
      taxOnChange: (rate) => `Taxes de ${rate} sur le changement`,
      taxUnknown: "Les taxes sur ce changement ne sont pas indiquées ici ; votre facture les précisera au taux de la soumission.",
      newTotal: "Nouveau total",
      schedule: "Calendrier",
      finishMoves: (from, to, days) => `La fin passe du ${from} au ${to} (${days})`,
      finishMovesBy: (days) => `La fin est décalée de ${days}`,
      days: (n) => (n === 1 || n === -1 ? `${n > 0 ? "+" : "−"}1 jour` : `${n > 0 ? "+" : "−"}${Math.abs(n)} jours`),
      scheduleUnchanged: "Aucun changement au calendrier",
      consent: (amount, total) => `J'approuve ce changement de ${amount} taxes incluses, ce qui porte le nouveau total à ${total}.`,
      consentSchedule: (days) => ` J'approuve aussi le changement de calendrier (${days}).`,
      approveAndSign: "Approuver et signer",
      askQuestion: "Poser une question",
      footer: (company, phone) => `La soumission que vous avez signée reste inchangée ; cet avenant s'y ajoute. Des questions ? Répondez au texto ou appelez ${nameThenStop(company, phone ? ` au ${phone}` : "")}`,
      approvedTitle: "Approuvé — merci",
      approvedBody: (company) => `${company} a reçu votre approbation signée et poursuivra le changement.`,
      approvedOn: (date) => `Approuvé le ${date}.`,
      withdrawnTitle: "Ce changement a été retiré",
      withdrawnBody: (company) => `${company} a retiré cet avenant. Rien ne change sur votre soumission.`,
      notFound: "Ce lien n'est pas valide.",
      notFoundBody: "Contactez l'entreprise avec laquelle vous travaillez pour en obtenir un nouveau.",
      signFailed: "Impossible d'enregistrer votre approbation pour le moment. Réessayez dans un instant.",
      emailSubject: (label, company) => `${label} de ${company} — à consulter et signer`,
      emailIntro: (name, label, number) => `Bonjour ${name}, un changement à vos travaux (${label}${number ? `, soumission ${number}` : ""}) doit être approuvé avant que le travail se poursuive.`,
      emailButton: "Consulter et signer",
      emailFooter: "Rien ne change sur votre soumission ou votre facture tant que vous n'avez pas signé.",
      smsText: (company, label, url) => `${company} : l'avenant ${label} pour vos travaux doit être approuvé — consultez et signez ici : ${url}`,
      payNow: (amount) => `Payer ${amount} maintenant`,
      payNowHint: "Ouvre votre facture pour cette modification, que vous pouvez payer en ligne.",
      payFailed: "Impossible d'ouvrir la page de paiement pour le moment. Réessayez dans un instant.",
      paidNote: "Cette modification a été payée. Merci.",
      onInvoiceNote: (number) => `Cette modification figure sur votre facture ${number}.`,
      viewInvoice: (number) => `Voir la facture ${number}`,
    },

    funnel: {
      unavailable: "Cette page n'est pas disponible pour le moment.",
      progress: (n, total) => `Étape ${n} sur ${total}`,
      getStarted: "Commencer",
      submit: "Envoyer",
      thanks: "Merci !",
      estimateFailed: "Impossible de faire ce calcul pour le moment.",
      minimumApplied: "Ce travail est sous notre montant minimum, c'est donc le minimum qui s'applique.",
      estimateNote: (company) =>
        `Ceci est une estimation fondée sur les renseignements que vous nous avez donnés, et non une soumission finale. ${company} la confirmera avant tout engagement.`,
      perVisit: "par visite",
      errEmail: "Cette adresse courriel semble incorrecte. Vérifiez-la et réessayez.",
    },

    selfQuote: {
      documentWord: "Demande",
      eyebrow: "Demander une soumission",
      languageLabel: "Langue",

      step1Title: "Comment pouvons-nous vous aider ?",
      step1Hint:
        "Choisissez ce qui s'en rapproche le plus — nous préciserons les détails.",
      noServices: (phone) =>
        `Cette entreprise n'a pas encore configuré ses services. Communiquez directement avec elle${phone ? ` au ${phone}` : ""}.`,

      step2Hint:
        "Des chiffres approximatifs suffisent — rien ici n'est engageant.",
      designKitchen: "Vous préférez le dessiner? Concevez votre cuisine vous-même et envoyez-nous le plan →",
      timelineLabel: "Quand souhaitez-vous commencer ?",
      timelineAsap: "Dès que possible",
      timeline2Weeks: "D'ici 2 semaines",
      timeline1To3Months: "Dans 1 à 3 mois",
      timelineExploring: "Je me renseigne seulement",
      budgetLabel: "Budget approximatif ?",
      optional: "(facultatif)",
      budgetUnder: (s) => `Moins de ${s}1 000`,
      budgetLow: (s) => `${s}1 000 – ${s}5 000`,
      budgetMid: (s) => `${s}5 000 – ${s}15 000`,
      budgetHigh: (s) => `${s}15 000 et plus`,
      budgetUnsure: "Je ne sais pas encore",
      notesLabel: "Autre chose à nous signaler ?",
      notesPlaceholder:
        "Photos, échéancier, accès, tout ce qui sort de l'ordinaire…",
      continueCta: "Continuer",

      step3Title: "Où devons-nous vous répondre ?",
      step3Hint: "Un courriel ou un téléphone suffit.",
      namePlaceholder: "Votre nom",
      emailPlaceholder: "Courriel",
      phonePlaceholder: "Téléphone",
      addressPlaceholder: "Où sont les travaux ?",
      errAddress: "Veuillez indiquer l’adresse des travaux.",

      uploadLabel: "Ajouter des photos, une vidéo ou un plan PDF",
      uploadHint:
        "Une photo, un court clip ou votre plan PDF nous aide à chiffrer avec précision.",
      uploadDocumentFallback: "Plan PDF",
      uploadBusy: "Téléversement…",
      uploadLimit: (n) => `Vous pouvez joindre jusqu'à ${n} fichiers.`,
      uploadFailed:
        "Échec du téléversement — vérifiez votre connexion et réessayez.",
      uploadRejected: "Ce fichier n'a pas pu être téléversé.",
      uploadTooLarge: (size, limit) => `Ce fichier fait ${size} — la taille maximale par envoi est de ${limit}. Prenez la photo en plus petit format, ou redimensionnez-la et réessayez.`,
      uploadInICloud:
        "Cette photo est encore dans iCloud : le téléphone n'avait rien à transmettre. Ouvrez-la d'abord dans Photos pour qu'elle se télécharge, puis ajoutez-la de nouveau.",
      uploadWrongType:
        "Ce fichier n'est ni une photo, ni une vidéo, ni un PDF que nous pouvons accepter. Ajoutez un JPEG, un PNG, un HEIC, un MP4, un MOV ou un PDF.",
      uploadStalled:
        "Le téléversement s'est arrêté — le signal a peut-être été coupé. Réessayez, et s'il s'arrête encore, placez-vous là où le réseau est meilleur.",
      uploadClipTooLong: (size, limit) =>
        `Cette vidéo fait ${size} — la taille maximale par envoi est de ${limit}. Envoyez une vidéo plus courte, ou raccourcissez-la sur le téléphone.`,
      uploadSkipped: (details, uploaded) =>
        uploaded > 0
          ? `${details} ${pluralForm("fr", uploaded, {
              one: "L'autre fichier a été téléversé.",
              other: `Les ${uploaded} autres fichiers ont été téléversés.`,
            })}`
          : details,
      uploadLimits: (photoLimit, clipLimit, count) =>
        `Photos jusqu'à ${photoLimit}, vidéos jusqu'à ${clipLimit} (environ 90 secondes en 1080p, 15 en 4K), ${count} à la fois.`,
      uploadRemove: "Retirer",
      back: "Retour",
      sendCta: "Envoyer ma demande",
      noObligation: (company) =>
        `Sans obligation. ${company} vous reviendra avec un prix.`,

      errName: "Veuillez nous indiquer votre nom.",
      errContact:
        "Ajoutez un courriel ou un numéro de téléphone pour que nous puissions répondre.",
      errSend: "Impossible d'envoyer votre demande.",
      linkInvalid: "Ce lien n'est pas valide.",
      linkInvalidHint:
        "Vérifiez le lien ou communiquez directement avec l'entreprise.",

      confirmTitle: "Demande reçue",
      confirmIntro: (company) =>
        `${company} a tout ce qui suit et vous reviendra avec un prix.`,
      requestedHeading: "Ce que vous avez demandé",
      nextHeading: "Les prochaines étapes",
      next1Title: "Ils la lisent",
      next1Body:
        "Vos réponses parviennent immédiatement à l'entreprise, avec tout ce que vous avez joint.",
      next2Title: "Ils établissent le prix",
      next2Body:
        "Une personne calcule le coût réel de vos travaux — rien ici n'a été chiffré automatiquement.",
      next3Title: "Vous recevez une soumission",
      next3Body:
        "Elle arrive sous forme de document que vous pouvez lire, questionner et approuver. Rien n'est conclu avant cela.",
      estimateLabel: "Fourchette estimée",
      beforeTax: "avant taxes",
      gatedNote:
        "Aucun prix n'est affiché pour l'instant — cette demande n'a pas été chiffrée. C'est voulu : le montant que vous recevrez sera assumé par une personne.",
      submittedLabel: "Envoyée le",
      copySentTo: (email) => `Une copie est en route vers ${email}.`,
      callInstead: "Besoin plus rapidement ?",
      // The in-person visit offered under the confirmation. Only rendered when
      // the company can actually take a booking — see lib/booking/canBookVisit.js.
      bookVisitTitle: "Souhaitez-vous que nous venions voir ?",
      bookVisitBody:
        "Réservez une visite sur place et nous confirmerons votre prix chez vous.",
      bookVisitCta: "Réserver une visite",

      emailSubject: (company) => `Votre demande à ${company}`,
      emailIntro: (company) =>
        `Merci — ${company} a bien reçu votre demande. Voici ce que vous avez envoyé, pour vos dossiers.`,
    },

    visit: {
      eyebrow: "Votre rendez-vous",
      loadFailed: "Nous n'avons pas pu charger votre rendez-vous.",
      loadFailedHint:
        "Vérifiez le lien reçu par courriel, ou communiquez directement avec l'entreprise.",

      aboutEstimate: (number) => `Au sujet de votre soumission ${number}`,

      whenLabel: "Quand",
      whereLabel: "Où",
      modeVisit: "Nous nous déplaçons chez vous",
      modeCall: "Appel téléphonique — nous vous appellerons",
      modeVideo: "Appel vidéo — nous vous enverrons un lien par courriel",
      addressUnknown: "Adresse à confirmer",
      depositPaid: (amount) => `Dépôt de ${amount} payé`,

      changeHeading: "Besoin de changer quelque chose ?",
      rescheduleCta: "Changer l'heure",
      cancelCta: "Annuler ce rendez-vous",

      cannotCancelled: "Ce rendez-vous a déjà été annulé.",
      cannotHappened: "Ce rendez-vous a déjà eu lieu.",
      cannotAwaitingPayment:
        "Ce rendez-vous n'est pas encore confirmé — le paiement n'est pas passé.",
      cannotNotFound: "Ce lien ne correspond à aucun rendez-vous.",
      cannotTooLate: (notice, company) =>
        `${company} demande un préavis d'au moins ${notice}; ce rendez-vous ne peut donc plus être modifié ici.`,
      cannotTooLateNoNotice: (company) =>
        `Il est maintenant trop tard pour que ${company} accepte un changement ici.`,
      noticeHours: (n) => (n === 1 ? "1 heure" : `${n} heures`),
      callInstead: (company, phone) =>
        phone
          ? `Appelez ${company} au ${phone} — ils peuvent encore le déplacer pour vous.`
          : `Communiquez avec ${company} — ils peuvent encore le déplacer pour vous.`,

      refundYes: (amount) =>
        `Votre dépôt de ${amount} sera remboursé sur la carte utilisée.`,
      refundNo: (amount) =>
        `Votre dépôt de ${amount} n'est pas remboursé automatiquement — communiquez avec eux à ce sujet.`,
      refundAlready: (amount) =>
        `Votre dépôt de ${amount} a déjà été remboursé.`,

      cancelConfirmTitle: "Annuler ce rendez-vous ?",
      cancelConfirmBody: (company) =>
        `${company} en sera avisé immédiatement, et votre plage horaire sera libérée.`,
      yesCancel: "Oui, annuler",
      keepIt: "Garder mon rendez-vous",
      cancelledTitle: "Rendez-vous annulé",
      cancelledBody: (company) =>
        `${company} a été avisé. S'il s'agit d'une erreur, communiquez avec eux et ils vous trouveront un autre moment.`,
      cancelledRefunded: (amount) =>
        `Votre dépôt de ${amount} est en route. Quelques jours peuvent s'écouler avant qu'il paraisse sur votre relevé.`,

      rescheduleTitle: "Choisissez une nouvelle heure",
      rescheduleKeep: "Garder mon heure actuelle",
      findingTimes: "Recherche des disponibilités…",
      timesFailed:
        "Nous n'avons pas pu charger les disponibilités pour l'instant.",
      pickADay: "Choisissez une journée pour voir les heures.",
      morning: "Matin",
      afternoon: "Après-midi",
      evening: "Soir",
      nothingThisMonth: "Rien de libre ce mois-ci.",
      tryNextMonth: "Essayer le mois prochain",
      prevMonth: "Mois précédent",
      nextMonth: "Mois suivant",
      confirmNewTime: "Déplacer mon rendez-vous ici",
      movedTitle: "Votre rendez-vous a été déplacé",
      movedBody: (company) =>
        `${company} a été avisé, et une nouvelle confirmation vous sera envoyée.`,

      questions: (company, phone) =>
        phone
          ? `Des questions ? Appelez ${company} au ${phone}.`
          : `Des questions ? Communiquez avec ${nameThenStop(company)}`,

      slotTaken: "Cette heure vient d'être prise. Choisissez-en une autre.",
      travelNext: "L'équipe ne peut pas arriver à temps pour ce créneau depuis la visite d'avant ou d'après. Le prochain moment possible est sélectionné ci-dessous — confirmez-le s'il vous convient.",
      travelNone: "L'équipe ne peut pas arriver à temps pour ce créneau depuis la visite d'avant ou d'après. Choisissez un autre moment.",
      tooSoon:
        "Cette heure ne leur laisse pas assez de préavis. Choisissez-en une plus tardive.",
      refundFailed:
        "Nous n'avons pas pu rembourser votre dépôt pour l'instant, donc rien n'a été annulé. Réessayez dans un moment, ou communiquez avec eux.",
    },
  },

  es: {
    // "See the property" on /q/[token] — app/components/StreetViewPeek.js.
    streetView: { see: "Ver la propiedad", hide: "Ocultar", openInMaps: "Abrir en Google Maps", frameTitle: "Vista de Street View de la propiedad" },
    portalDocumentsHeading: "Documentos",

    proposal: {
      contents: "Contenido",
      yourProject: "Su proyecto",
      aboutUs: "Sobre nosotros",
      beforeAfter: "Antes y después",
      importantDocuments: "Documentos importantes",
      testimonials: "Testimonios",
      services: "Servicios",
      scopeOfWork: "Alcance del trabajo",
      priceByArea: "Precio por área",
      quoteTotal: "Total del presupuesto",
      acceptQuote: "Aceptar presupuesto",
      day: (n) => `Día ${n}`,
      crewOf: (n) => `Equipo de ${n}`,
      halfDay: "Medio día",
      paintLine: (products, coats) =>
        products && coats ? `Pintura: ${products} · ${coats}` : products ? `Pintura: ${products}` : coats,
      coats: (n) => (n === 1 ? "1 mano" : `${n} manos`),
      viewDocument: "Ver documento →",
      before: "Antes",
      after: "Después",
      recentWork: "Trabajos recientes",
      compareHint: "Arrastre para comparar.",
      documentsHeading: "Certificados y documentos",
      whatClientsSaid: "Lo que dicen nuestros clientes",
      whatElseWeDo: "Qué más hacemos",
      watchVideo: "Ver nuestro video de presentación",
      teamPhotoAlt: "Nuestro equipo",
    },
    // ── /estimate-report/[token] — the instant estimate as a proposal ─────
    // The same presentation as the quote, with the RANGE where the prices
    // would be (app/estimate-report/[token]/ReportView.js).
    rangeProposal: {
      yourEstimate: "Su estimación",
      estimateWord: "Estimación",
      estimatedRange: "Rango estimado",
      subjectToVisit: "Estimación — sujeta a una visita al sitio",
      rangeFor: (option) => `Para: ${option}`,
      rangeNote: (company) => `Según los datos que nos dio. ${company} confirma el precio final después de ver el trabajo en persona — nada es definitivo hasta que usted apruebe una cotización.`,
      noRange: (company) => `${company} confirmará su precio después de una visita al sitio.`,
      whatHappensNext: "Qué sigue",
      bookVisit: "Reserve su visita al sitio",
      talkToUs: "Hable con nosotros",
    },
    waiverKicker: "Conformidad del proyecto",
    waiverAttachedTo: (ref) => `Adjunta a ${ref}`,
    waiverIntro: "Lea cada sección y marque que la entiende. La firma está al final.",
    waiverAcknowledgements: "Reconocimientos",
    waiverSign: "Firmar",
    waiverAcknowledged: (n, total) => `${n} de ${total} reconocidos`,
    signWaiver: "Firmar la conformidad",
    waiverTickRemaining: (n) =>
      n === 1 ? "Marque el reconocimiento restante para poder firmar." : `Marque los ${n} reconocimientos restantes para poder firmar.`,
    waiverConsent: "Acepto que firmar aquí constituye mi firma electrónica y que he leído este documento y doy mi conformidad.",
    waiverSignedTitle: "Conformidad firmada — gracias",
    waiverSignedBody: (company) => `Se le ha enviado una copia y se ha archivado en ${nameThenStop(company)}`,
    waiverSignedOn: (date) => `Firmada el ${date}`,
    waiverSignedBy: (name, date) => `Firmada por ${name} el ${date}`,
    waiverAfterNote: "Una vez firmada, se le envía una copia con la fecha, su nombre y cada reconocimiento, y se archiva en este trabajo. El presupuesto se firma por separado.",
    waiverRequiredBeforeApprove: "Por favor, firme la conformidad del proyecto antes de aprobar este presupuesto.",
    waiverCopyIntro: (company) => `Adjuntamos su copia firmada de la conformidad del proyecto para ${nameThenStop(company)}`,
    waiverLinkIntro: (company, title) => `${company} tiene un documento para que lo lea y firme: «${title}». Toma un minuto.`,
    waiverOpen: "Leer y confirmar",
    approveThisQuote: "Aprobar este presupuesto",
    decline: "Rechazar",
    whatsIncluded: "Qué incluye",
    whatCouldChange: "Qué podría cambiar este precio",
    termsExplained: "Los términos de este presupuesto, explicados",
    optionalExtras: "Extras opcionales",
    extrasTickHint:
      "Marque lo que desee añadir. El total se actualiza sobre la marcha — no se cobra nada hasta que usted apruebe.",
    extrasChosen: "Elegido al aprobar este presupuesto.",
    includesOptionalExtras: "Incluye extras opcionales",
    payOfflineHint: "Pagará por transferencia electrónica o cheque en lugar de con tarjeta.",
    howTheWorkRuns: "Cómo se realiza el trabajo",
    paymentTerms: "Condiciones de pago",
    yourFullName: "Su nombre completo",
    typeYourName: "Escriba su nombre",
    signature: "Firma",
    signatureConsent: (total) =>
      `Acepto que firmar aquí es mi firma electrónica y aprueba este presupuesto por ${total}.`,
    approveConfirm: (total) => `¿Aprobar este presupuesto por ${total}?`,
    declineConfirm: "¿Rechazar este presupuesto?",
    approveSubExtras: (extras) =>
      `Incluye ${extras} en extras opcionales. Esto les indica que sigan adelante.`,
    approveSubPlain: "Esto les indica que sigan adelante.",
    declineSub: "Siempre puede pedir un presupuesto revisado.",
    yesApprove: "Sí, aprobar",
    yesDecline: "Sí, rechazar",
    goBack: "Volver",
    approvedTitle: "Aprobado — gracias",
    approvedBody: (company) =>
      `Se ha notificado a ${company} y se pondrán en contacto sobre los próximos pasos.`,
    declinedTitle: "Presupuesto rechazado",
    declinedBody: (company) =>
      `Se ha notificado a ${nameThenStop(company)} Si fue un error, llámelos.`,
    expiredTitle: "Este presupuesto ha vencido",
    expiredBody: (company) =>
      `Comuníquese con ${company} para un precio actualizado.`,
    approvedCopyIntro: (company) =>
      `Gracias por aprobar su presupuesto con ${nameThenStop(company)} Se adjunta una copia para sus registros.`,
    approvedScheduling: (company) =>
      company ? `${company} se comunicará con usted para programar el trabajo.` : "Nos comunicaremos con usted para programar el trabajo.",
    approvedViewQuote: "Ver su presupuesto aprobado",
    measuredAt: (address) => `Medido en: ${address}`,
    genericError: "Algo salió mal. Inténtelo de nuevo.",
    connectionLost: "No pudimos cargar su presupuesto.",
    connectionLostHint:
      "Puede que haya perdido la señal. Compruebe su conexión y vuelva a intentarlo: no se ha enviado nada.",
    tryAgain: "Reintentar",
    linkInvalidHint:
      "Póngase en contacto con la empresa que se lo envió y le enviarán un enlace nuevo.",

    financingAvailable: "Financiación",
    financingHeading: "Pagar a plazos",
    financingMonthly: (monthly) => `Alrededor de ${monthly} al mes`,
    financingTermsLine: (months, apr) =>
      `Estimado a ${months} meses con una TAE del ${apr}.`,
    financingEstimateNote: (company) =>
      `Solo es una estimación, según las condiciones indicadas por ${company} y el total anterior. Su entidad financiera confirma el tipo de interés, la cuota y la aprobación reales cuando usted lo solicita.`,
    financingCta: "Ver opciones de financiación",
    quoteQuestions: (company, phone) =>
      phone
        ? `¿Preguntas? Responda al correo o llame a ${company} al ${phone}.`
        : `¿Preguntas? Responda al correo o llame a ${nameThenStop(company)}`,

    accountFor: (name) => `Cuenta de ${name}`,
    balanceOwing: "Saldo pendiente",
    nothingOutstanding: "Nada pendiente. Gracias.",
    acrossInvoices: (n) => `En ${n} factura${n === 1 ? "" : "s"}.`,
    invoicesHeading: "Facturas",
    quotesHeading: "Presupuestos",
    paidNote: (amount) => `${amount} pagado`,
    dueNote: (date) => `vence ${date}`,
    pay: (amount) => `Pagar ${amount}`,
    paid: "Pagado",
    review: "Revisar",
    addToOwnQuote: "Añadir este precio a su propio presupuesto →",
    // Keyed by the QuoteStatus enum — see the note in the `en` block.
    quoteStatus: {
      draft: "Borrador",
      sent: "Pendiente de su respuesta",
      accepted: "Aprobado",
      declined: "Rechazado",
    },
    paymentReceived:
      "Pago recibido — gracias. Puede tardar un minuto en aparecer abajo.",
    // The demo pay screen (app/portal/[token]/demo-pay) — a demo company's
    // Pay button walks here instead of Stripe; no card is ever taken.
    demoPayBadge: "Demo — no se cobra ninguna tarjeta",
    demoPayBody:
      "Esta es una cuenta de demostración. El botón de abajo muestra exactamente lo que ve un cliente después de pagar: no se pide ninguna tarjeta, no se cobra nada y no se mueve dinero.",
    demoPayButton: (amount) => "Completar el pago de demostración de " + amount,
    demoPayNothingOwed: "No se debe nada en esta factura.",
    payCard: (amount) => `Pagar ${amount} con tarjeta`,
    payChoice: {
      title: "¿Cuánto desea pagar?",
      requested: "Importe solicitado",
      balance: "El saldo completo",
    },
    payBank: (amount) => `Pagar ${amount} desde una cuenta bancaria`,
    bankNote: "Un pago bancario tarda de 3 a 5 días hábiles en compensarse. Hasta entonces la factura aparece como pendiente.",
    bankPendingBanner: "Pago bancario recibido: tarda de 3 a 5 días hábiles en compensarse. La factura aparecerá como pagada cuando se complete.",
    bankPending: "Pago bancario pendiente",
    bankFailed: (reason) => `El pago bancario falló${reason ? `: ${reason}` : ""}. Puede intentarlo de nuevo o pagar con tarjeta.`,
    bankOverCap: (max, amount) => `El débito bancario está disponible hasta ${max} por pago; esta factura es de ${amount}, así que solo con tarjeta.`,
    cardFee: {
      notice: (pct) => `Se aplica un cargo del ${pctComma(pct)} % al pagar con tarjeta de crédito. Las tarjetas de débito y prepago no tienen cargo.`,
      avoidDebit: "¿Paga con tarjeta de débito o prepago? No se añade ningún cargo; verá el total antes de pagar.",
      avoidAll: "Sin cargo para tarjetas de débito o prepago, ni para las otras formas de pago de esta página. Verá el total antes de pagar.",
      formUnavailable: "No se pudo cargar el formulario de tarjeta. Actualice la página o use otra forma de pago.",
      continue: "Continuar",
      reenterCard: "Revise los datos de su tarjeta e inténtelo de nuevo.",
      declined: "Este pago con tarjeta no se completó. No se cobró nada: pruebe con otra tarjeta u otra forma de pago.",
      changed: "El importe de esta factura cambió. Revise el pago de nuevo.",
      invoiceAmount: "Importe de la factura",
      line: (pct) => `Cargo por tarjeta de crédito ${pctComma(pct)} %`,
      noFeeThisCard: "Es una tarjeta de débito o prepago, así que no se añade ningún cargo.",
      noFeeThisPayment: "No se añade ningún cargo por tarjeta a este pago.",
      total: "Total a pagar",
      cardEnding: (brand, last4) => `Tarjeta ${brand ? `${String(brand).toUpperCase()} ` : ""}terminada en ${last4}`,
      noTax: "El cargo por tarjeta de crédito se muestra por separado y no lleva GST/HST.",
      differentCard: "Usar otra tarjeta",
      receiptLine: (pct, date) => `Cargo por tarjeta de crédito ${pctComma(pct)} %${date ? ` · ${date}` : ""}`,
      receiptReturned: (pct, date) => `Cargo por tarjeta de crédito ${pctComma(pct)} % devuelto${date ? ` · ${date}` : ""}`,
      payOverTimeWith: (names) => `Pagar a plazos (${names.join(" o ")})`,
      payOverTimeNote: "Sin cargo por tarjeta de crédito al pagar a plazos. Elegirá su plan en la página siguiente.",
    },
    paymentNotStarted: (company) => `No se pudo iniciar este pago. Intente con tarjeta o comuníquese con ${nameThenStop(company)}`,
    portalQuestions: (company, phone, email) =>
      `¿Preguntas sobre esto? Comuníquese con ${nameThenStop(company, phone ? ` al ${phone}` : "", email ? ` · ${email}` : "")}`,

    backToAccount: "Volver a su cuenta",
    due: "Vence",
    wasDue: "Venció",
    noItemisedBreakdown: "Sin desglose en esta factura.",
    paidInFull: "Pagada por completo",
    paidInFullThanks: "Pagada por completo — gracias",
    invoiceNotFound: "Esa factura no está en su cuenta.",
    arrangePayment:
      "Por favor comuníquese con nosotros para coordinar el pago.",
    acceptedMethods: (methods) => `Formas de pago aceptadas: ${methods}.`,

    portal: {
      nextVisitKicker: "Próxima visita",
      planKicker: "Su plan",
      upcomingHeading: "Próximas visitas",
      pastHeading: "Visitas anteriores",
      between: (from, to) => `entre ${from} y ${to}`,
      at: (time) => `a las ${time}`,
      withCrew: (name) => `con ${name}`,
      typeVisit: "Visita",
      typeReturn: "Visita de regreso",
      typeAppointment: "Cita",
      typeCall: "Llamada telefónica",
      typeVideo: "Videollamada",
      frequency: {
        weekly: "Cada semana",
        monthly: "Cada mes",
        quarterly: "Cada 3 meses",
        semiannual: "Dos veces al año",
        annual: "Una vez al año",
      },
      perVisit: (amount) => `${amount} por visita`,
      taxIncluded: "impuestos incluidos",
      memberDiscount: (pct) => `Incluye su descuento del plan del ${pct} %`,
      included: "Qué incluye",
      nextDates: "Próximas fechas",
      endsOn: (date) => `El plan dura hasta el ${date}`,
      visitsSold: (n) => (n === 1 ? "1 visita en este plan" : `${n} visitas en este plan`),
      reschedule: "Pedir otra fecha",
      skip: "Saltar esta visita",
      rescheduleQuestion: "¿Qué le vendría mejor?",
      skipQuestion: "¿Algo que debamos saber? (opcional)",
      requestPlaceholder: "Por ejemplo: cualquier día entre semana después del 20",
      requestExplain: (company) => `${company} le responderá. Nada cambia hasta que lo confirmen.`,
      requestSend: "Enviar solicitud",
      cancel: "Cancelar",
      requested: "Solicitud enviada",
      requestTooLate: "Esta visita está demasiado cerca para cambiarla aquí. Por favor, llame.",
      requestFailed: "No se pudo enviar su solicitud. Inténtelo de nuevo o llame.",
      callToChange: "Falta menos de un día. Llame para cambiarla.",
      photoAlt: "Foto de esta visita",
      loginEmailSubject: (company) => `Su cuenta con ${company}`,
      loginEmailLabel: "Su cuenta",
      loginEmailGreeting: (first) => (first ? `Hola, ${first}:` : "Hola:"),
      loginEmailIntro: (company) => `Este es el enlace a su cuenta con ${company}: sus presupuestos, facturas, visitas y planes en un solo lugar.`,
      loginEmailButton: "Abrir su cuenta",
      loginEmailKeep: "Este enlace es personal. No lo comparta y guárdelo en favoritos para volver cuando quiera.",
      loginEmailIgnore: "Si no pidió este enlace, puede ignorar este correo. Nada ha cambiado en su cuenta.",
      rescheduleSubject: (what, date) => `Cambiar ${what} del ${date}`,
      skipSubject: (what, date) => `Saltar ${what} del ${date}`,
      requestNoMessage: "Sin mensaje — por favor propongan otra fecha.",
      maintenanceSubject: (plan) => `Reservar mi próxima visita — ${plan}`,
      preferredLine: (when) => `Me viene bien: ${when}`,
      maintenanceNoNote: "Por favor propongan una fecha para mi próxima visita incluida.",
      ticketReplySubject: (subject) => `Re: ${subject}`,
      ticketReplyIntro: (who, subject) => `${who} respondió sobre «${subject}»:`,
      ticketReplyButton: "Ver y responder",
      ticketEmailLabel: "Su solicitud",
      tickets: {
        heading: "Sus solicitudes",
        reportIssue: "Informar un problema",
        requestWork: "Solicitar trabajo",
        reportOnVisit: "Informar un problema",
        reportTitle: "Informar un problema",
        aboutVisit: (date) => `Sobre la visita del ${date}`,
        typeLabel: "¿De qué se trata?",
        types: {
          repair: "Algo que reparar",
          warranty: "Reclamo de garantía",
          question: "Una pregunta",
          billing: "Facturación",
          reschedule: "Cambiar una fecha",
          maintenance: "Visita de mantenimiento",
        },
        subjectLabel: "Resumen breve",
        bodyLabel: "Cuéntenos qué pasa",
        photosLabel: "Fotos (opcional)",
        addPhoto: "Añadir una foto",
        uploading: "Subiendo…",
        uploadFailed: "No se pudo subir esa foto.",
        send: "Enviar",
        cancel: "Cancelar",
        sent: (company) => `Enviado. ${company} le responderá aquí y por correo.`,
        failed: "No se pudo enviar. Inténtelo de nuevo.",
        status: {
          open: "Recibida",
          in_progress: "En curso",
          waiting_on_client: "Esperando su respuesta",
          resolved: "Resuelta",
          closed: "Cerrada",
        },
        you: "Usted",
        replyPlaceholder: "Escriba una respuesta…",
        sendReply: "Enviar respuesta",
        closedNote: "Esta solicitud está cerrada. Informe un nuevo problema si surge algo más.",
        workTitle: "Solicitar trabajo",
        workNewJob: "Un trabajo nuevo o presupuesto",
        workMaintenance: "Una visita de mantenimiento",
        workService: "¿Qué servicio?",
        workServiceOther: "Otra cosa",
        workDescribe: "Describa el trabajo",
        workDates: "Fechas preferidas (opcional)",
        workDatesPlaceholder: "Por ejemplo: cualquier día entre semana a principios de noviembre",
        workSent: (company) => `Enviado. ${company} se pondrá en contacto para confirmar. Nada se reserva ni se cobra hasta entonces.`,
        workPlan: "¿Qué plan?",
        workRemaining: (n) => (n === 1 ? "Queda 1 visita incluida" : `Quedan ${n} visitas incluidas`),
        workUntilCancelled: "Las visitas continúan hasta que termine el plan",
        workWindow: "¿Cuándo le viene bien?",
        workWindowPlaceholder: "Por ejemplo: por la mañana, la semana del 10",
        workNote: "¿Algo más? (opcional)",
        workSetupIntro: (company) => `Aún no tiene un plan de mantenimiento. Dígale a ${company} qué le gustaría que se revise regularmente y con qué frecuencia, y le propondrán opciones.`,
        workSetupDescribe: "¿Qué hay que mantener y con qué frecuencia?",
        workConfirmNote: (company) => `${company} confirma todo antes de reservar. Desde aquí no se agenda ni se cobra nada.`,
      },
    },

    job: {
      kicker: "Su trabajo",
      dayOf: (day, total) => `Día ${day} de ${total}`,
      onSchedule: "a tiempo",
      runningLate: "con retraso",
      finished: "Terminado",
      started: (date) => `Comenzó el ${date}`,
      finishPlanned: (date) => `Fin previsto el ${date}`,
      datesToConfirm: "Fechas por confirmar",
      done: "Hecho",
      inProgress: "En curso",
      waitingOn: "En espera de",
      upNext: "A continuación",
      photos: (n) => (n === 1 ? "1 foto" : `${n} fotos`),
      onSiteSince: (names, time) => `${names} en la obra desde las ${time}`,
      photoAdded: (time) => `Foto añadida a las ${time}`,
      today: "Hoy",
      waitingOnStep: (title) => `En espera de: ${title}`,
      waitingOnExternal: (reason) => `En espera de: ${reason}`,
      waitingOnApproval: (label) => `En espera de su aprobación de la orden de cambio ${label}`,
      waitingOnYou: "Pendiente de usted",
      reviewAndSign: "Revisar y firmar",
      datesNote: "Las fechas son el plan del equipo y pueden cambiar.",
      changesHeading: "Cambios pendientes de su aprobación",
      approvedChange: (label, date) => `${label} aprobada el ${date}`,
      stepsDone: (done, total) => `${done} de ${total} pasos hechos`,
    },

    changeOrder: {
      kicker: "Orden de cambio",
      toQuote: (number) => `al presupuesto ${number}`,
      forClient: (name) => `Para ${name}`,
      originalLine: "Línea original",
      theChange: "El cambio",
      photo: (when) => `Foto · ${when}`,
      quoteTotalAsApproved: (date) => (date ? `Total del presupuesto aprobado el ${date}` : "Total del presupuesto aprobado"),
      priorChanges: "Cambios ya aprobados",
      thisChange: "Este cambio",
      taxOnChange: (rate) => `Impuesto del ${rate} sobre el cambio`,
      taxUnknown: "El impuesto de este cambio no se muestra aquí; su factura lo indicará a la tasa del presupuesto.",
      newTotal: "Nuevo total",
      schedule: "Calendario",
      finishMoves: (from, to, days) => `El fin pasa del ${from} al ${to} (${days})`,
      finishMovesBy: (days) => `El fin se mueve ${days}`,
      days: (n) => (n === 1 || n === -1 ? `${n > 0 ? "+" : "−"}1 día` : `${n > 0 ? "+" : "−"}${Math.abs(n)} días`),
      scheduleUnchanged: "Sin cambios en el calendario",
      consent: (amount, total) => `Apruebo este cambio por ${amount} con impuestos incluidos, con lo que el nuevo total es ${total}.`,
      consentSchedule: (days) => ` También apruebo el cambio de calendario (${days}).`,
      approveAndSign: "Aprobar y firmar",
      askQuestion: "Hacer una pregunta",
      footer: (company, phone) => `El presupuesto original que firmó no cambia; este anexo se añade a él. ¿Preguntas? Responda al mensaje o llame a ${nameThenStop(company, phone ? ` al ${phone}` : "")}`,
      approvedTitle: "Aprobado — gracias",
      approvedBody: (company) => `${company} tiene su aprobación firmada y seguirá adelante con el cambio.`,
      approvedOn: (date) => `Aprobado el ${date}.`,
      withdrawnTitle: "Este cambio fue retirado",
      withdrawnBody: (company) => `${company} retiró esta orden de cambio. Nada cambia en su presupuesto.`,
      notFound: "Este enlace no es válido.",
      notFoundBody: "Póngase en contacto con la empresa con la que trabaja y le enviarán uno nuevo.",
      signFailed: "No se pudo registrar su aprobación ahora mismo. Inténtelo de nuevo en un momento.",
      emailSubject: (label, company) => `${label} de ${company} — revise y firme`,
      emailIntro: (name, label, number) => `Hola ${name}, hay un cambio en su trabajo (${label}${number ? `, presupuesto ${number}` : ""}) que necesita su aprobación antes de continuar.`,
      emailButton: "Revisar y firmar",
      emailFooter: "Nada cambia en su presupuesto ni en su factura hasta que firme.",
      smsText: (company, label, url) => `${company}: la orden de cambio ${label} de su trabajo necesita su aprobación — revise y firme aquí: ${url}`,
      payNow: (amount) => `Pagar ${amount} ahora`,
      payNowHint: "Abre su factura de este cambio, donde puede pagar en línea.",
      payFailed: "No se pudo abrir la página de pago en este momento. Inténtelo de nuevo en un momento.",
      paidNote: "Este cambio ya está pagado. Gracias.",
      onInvoiceNote: (number) => `Este cambio está en su factura ${number}.`,
      viewInvoice: (number) => `Ver la factura ${number}`,
    },

    funnel: {
      unavailable: "Esta página no está disponible en este momento.",
      progress: (n, total) => `Paso ${n} de ${total}`,
      getStarted: "Empezar",
      submit: "Enviar",
      thanks: "¡Gracias!",
      estimateFailed: "No pudimos calcularlo en este momento.",
      minimumApplied: "Este trabajo queda por debajo de nuestro cargo mínimo, así que se aplica el mínimo.",
      estimateNote: (company) =>
        `Esta es una estimación basada en los datos que nos dio, no un presupuesto final. ${company} la confirmará antes de que nada sea vinculante.`,
      perVisit: "por visita",
      errEmail: "Esa dirección de correo no parece correcta. Revísela e inténtelo de nuevo.",
    },

    selfQuote: {
      documentWord: "Solicitud",
      eyebrow: "Solicitar un presupuesto",
      languageLabel: "Idioma",

      step1Title: "¿En qué podemos ayudarle?",
      step1Hint:
        "Elija lo más parecido — los detalles los concretamos nosotros.",
      noServices: (phone) =>
        `Esta empresa aún no ha configurado sus servicios. Comuníquese directamente con ella${phone ? ` al ${phone}` : ""}.`,

      step2Hint: "Cifras aproximadas bastan — nada de esto es vinculante.",
      designKitchen: "¿Prefiere dibujarla? Diseñe su cocina usted mismo y envíenos el plano →",
      timelineLabel: "¿Cuándo espera empezar?",
      timelineAsap: "Lo antes posible",
      timeline2Weeks: "En 2 semanas",
      timeline1To3Months: "En los próximos 1 a 3 meses",
      timelineExploring: "Solo estoy consultando",
      budgetLabel: "¿Presupuesto aproximado?",
      optional: "(opcional)",
      budgetUnder: (s) => `Menos de ${s}1.000`,
      budgetLow: (s) => `${s}1.000 – ${s}5.000`,
      budgetMid: (s) => `${s}5.000 – ${s}15.000`,
      budgetHigh: (s) => `${s}15.000 o más`,
      budgetUnsure: "Todavía no lo sé",
      notesLabel: "¿Algo más que debamos saber?",
      notesPlaceholder:
        "Fotos, fechas, acceso, cualquier cosa fuera de lo común…",
      continueCta: "Continuar",

      step3Title: "¿Adónde se lo enviamos?",
      step3Hint: "Con un correo o un teléfono es suficiente.",
      namePlaceholder: "Su nombre",
      emailPlaceholder: "Correo electrónico",
      phonePlaceholder: "Teléfono",
      addressPlaceholder: "¿Dónde es el trabajo?",
      errAddress: "Indícanos la dirección del trabajo.",

      uploadLabel: "Añadir fotos, un video o un plano PDF",
      uploadHint:
        "Una foto, un clip corto o su plano PDF nos ayuda a cotizar con precisión.",
      uploadDocumentFallback: "Plano PDF",
      uploadBusy: "Subiendo…",
      uploadLimit: (n) => `Puede adjuntar hasta ${n} archivos.`,
      uploadFailed:
        "Error al subir: compruebe su conexión y vuelva a intentarlo.",
      uploadRejected: "No se pudo subir ese archivo.",
      uploadTooLarge: (size, limit) => `Ese archivo pesa ${size}; el máximo por envío es ${limit}. Tome la foto en un tamaño menor, o redimensiónela y vuelva a intentarlo.`,
      uploadInICloud:
        "Esa foto todavía está en iCloud, así que el teléfono no tenía nada que entregar. Ábrala primero en Fotos para que se descargue y vuelva a añadirla.",
      uploadWrongType:
        "Ese archivo no es una foto, un video ni un PDF que podamos aceptar. Añada un JPEG, PNG, HEIC, MP4, MOV o PDF.",
      uploadStalled:
        "La subida se detuvo: puede que se haya cortado la señal. Vuelva a intentarlo y, si se detiene otra vez, muévase a donde haya mejor cobertura.",
      uploadClipTooLong: (size, limit) =>
        `Ese video pesa ${size}; el máximo por envío es ${limit}. Envíe un video más corto, o recórtelo antes en el teléfono.`,
      uploadSkipped: (details, uploaded) =>
        uploaded > 0
          ? `${details} ${pluralForm("es", uploaded, {
              one: "El otro archivo se subió.",
              other: `Los otros ${uploaded} archivos se subieron.`,
            })}`
          : details,
      uploadLimits: (photoLimit, clipLimit, count) =>
        `Fotos de hasta ${photoLimit}, videos de hasta ${clipLimit} (unos 90 segundos en 1080p, 15 en 4K), ${count} a la vez.`,
      uploadRemove: "Quitar",
      back: "Atrás",
      sendCta: "Enviar mi solicitud",
      noObligation: (company) =>
        `Sin compromiso. ${company} le responderá con un precio.`,

      errName: "Díganos su nombre, por favor.",
      errContact:
        "Añada un correo electrónico o un teléfono para que podamos responderle.",
      errSend: "No se pudo enviar su solicitud.",
      linkInvalid: "Este enlace no es válido.",
      linkInvalidHint:
        "Revise el enlace o comuníquese directamente con la empresa.",

      confirmTitle: "Solicitud recibida",
      confirmIntro: (company) =>
        `${company} tiene todo lo siguiente y le responderá con un precio.`,
      requestedHeading: "Lo que solicitó",
      nextHeading: "Qué pasa ahora",
      next1Title: "La leen",
      next1Body:
        "Sus respuestas llegan a la empresa de inmediato, junto con lo que haya adjuntado.",
      next2Title: "Calculan el precio",
      next2Body:
        "Una persona calcula el costo real de su trabajo — aquí nada se ha presupuestado automáticamente.",
      next3Title: "Recibe un presupuesto",
      next3Body:
        "Llega como un documento que puede leer, cuestionar y aprobar. Nada se acuerda hasta entonces.",
      estimateLabel: "Rango estimado",
      beforeTax: "antes de impuestos",
      gatedNote:
        "Todavía no se muestra ningún precio — esta solicitud no se ha presupuestado. Es a propósito: la cifra que reciba será una que una persona respalda.",
      submittedLabel: "Enviada el",
      copySentTo: (email) => `Una copia va en camino a ${email}.`,
      callInstead: "¿Lo necesita antes?",
      // The in-person visit offered under the confirmation. Only rendered when
      // the company can actually take a booking — see lib/booking/canBookVisit.js.
      bookVisitTitle: "¿Quiere que vayamos a verlo?",
      bookVisitBody: "Reserve una visita y confirmamos su precio en el lugar.",
      bookVisitCta: "Reservar una visita",

      emailSubject: (company) => `Su solicitud a ${company}`,
      emailIntro: (company) =>
        `Gracias — ${company} ha recibido su solicitud. Esto es lo que envió, para sus registros.`,
    },

    visit: {
      eyebrow: "Su visita",
      loadFailed: "No pudimos cargar su visita.",
      loadFailedHint:
        "Revise el enlace de su correo, o póngase en contacto directamente con la empresa.",

      aboutEstimate: (number) => `Sobre su presupuesto ${number}`,

      whenLabel: "Cuándo",
      whereLabel: "Dónde",
      modeVisit: "Vamos a su domicilio",
      modeCall: "Llamada telefónica — le llamaremos",
      modeVideo: "Videollamada — le enviaremos un enlace por correo",
      addressUnknown: "Dirección por confirmar",
      depositPaid: (amount) => `Depósito de ${amount} pagado`,

      changeHeading: "¿Necesita cambiar algo?",
      rescheduleCta: "Cambiar la hora",
      cancelCta: "Cancelar esta visita",

      cannotCancelled: "Esta visita ya fue cancelada.",
      cannotHappened: "Esta visita ya tuvo lugar.",
      cannotAwaitingPayment:
        "Esta visita aún no está confirmada — el pago no se ha completado.",
      cannotNotFound: "Este enlace no corresponde a ninguna visita.",
      cannotTooLate: (notice, company) =>
        `${company} pide un aviso de al menos ${notice}, así que esta visita ya no se puede cambiar aquí.`,
      cannotTooLateNoNotice: (company) =>
        `Ya falta muy poco para su cita como para que ${company} acepte un cambio aquí.`,
      noticeHours: (n) => (n === 1 ? "1 hora" : `${n} horas`),
      callInstead: (company, phone) =>
        phone
          ? `Llame a ${company} al ${phone} — todavía pueden moverla por usted.`
          : `Póngase en contacto con ${company} — todavía pueden moverla por usted.`,

      refundYes: (amount) =>
        `Su depósito de ${amount} se devolverá a la tarjeta con la que pagó.`,
      refundNo: (amount) =>
        `Su depósito de ${amount} no se devuelve automáticamente — póngase en contacto con ellos al respecto.`,
      refundAlready: (amount) => `Su depósito de ${amount} ya fue devuelto.`,

      cancelConfirmTitle: "¿Cancelar esta visita?",
      cancelConfirmBody: (company) =>
        `Se avisará a ${company} de inmediato y su hora volverá a quedar libre.`,
      yesCancel: "Sí, cancelar",
      keepIt: "Mantener mi visita",
      cancelledTitle: "Visita cancelada",
      cancelledBody: (company) =>
        `Se ha avisado a ${nameThenStop(company)} Si fue un error, póngase en contacto y le buscarán otra hora.`,
      cancelledRefunded: (amount) =>
        `Su depósito de ${amount} está en camino de vuelta. Puede tardar unos días en aparecer en su extracto.`,

      rescheduleTitle: "Elija una nueva hora",
      rescheduleKeep: "Mantener mi hora actual",
      findingTimes: "Buscando horas…",
      timesFailed: "No pudimos cargar las horas disponibles en este momento.",
      pickADay: "Elija un día para ver las horas.",
      morning: "Mañana",
      afternoon: "Tarde",
      evening: "Noche",
      nothingThisMonth: "No hay nada libre este mes.",
      tryNextMonth: "Probar el mes que viene",
      prevMonth: "Mes anterior",
      nextMonth: "Mes siguiente",
      confirmNewTime: "Mover mi visita aquí",
      movedTitle: "Su visita se ha movido",
      movedBody: (company) =>
        `Se ha avisado a ${company}, y le llegará una nueva confirmación.`,

      questions: (company, phone) =>
        phone
          ? `¿Preguntas? Llame a ${company} al ${phone}.`
          : `¿Preguntas? Póngase en contacto con ${nameThenStop(company)}`,

      slotTaken: "Esa hora acaba de ocuparse. Elija otra.",
      travelNext: "El equipo no puede llegar a tiempo para ese horario desde la visita anterior o posterior. El siguiente horario posible está seleccionado abajo — confírmelo si le conviene.",
      travelNone: "El equipo no puede llegar a tiempo para ese horario desde la visita anterior o posterior. Elija otro horario.",
      tooSoon: "Esa hora no les da aviso suficiente. Elija una más tarde.",
      refundFailed:
        "No pudimos devolver su depósito en este momento, así que no se ha cancelado nada. Inténtelo de nuevo en un momento, o póngase en contacto con ellos.",
    },
  },

  uk: {
    // "See the property" on /q/[token] — app/components/StreetViewPeek.js.
    streetView: { see: "Переглянути об'єкт", hide: "Сховати", openInMaps: "Відкрити в Google Картах", frameTitle: "Street View об'єкта" },
    portalDocumentsHeading: "Документи",

    proposal: {
      contents: "Зміст",
      yourProject: "Ваш проєкт",
      aboutUs: "Про нас",
      beforeAfter: "До і після",
      importantDocuments: "Важливі документи",
      testimonials: "Відгуки",
      services: "Послуги",
      scopeOfWork: "Обсяг робіт",
      priceByArea: "Ціна за зонами",
      quoteTotal: "Сума кошторису",
      acceptQuote: "Прийняти кошторис",
      day: (n) => `День ${n}`,
      crewOf: (n) => `Бригада з ${n}`,
      halfDay: "Півдня",
      paintLine: (products, coats) =>
        products && coats ? `Фарба: ${products} · ${coats}` : products ? `Фарба: ${products}` : coats,
      coats: (n) => (n === 1 ? "1 шар" : `${n} шари(ів)`),
      viewDocument: "Переглянути документ →",
      before: "До",
      after: "Після",
      recentWork: "Нещодавні роботи",
      compareHint: "Потягніть, щоб порівняти.",
      documentsHeading: "Сертифікати та документи",
      whatClientsSaid: "Що кажуть клієнти",
      whatElseWeDo: "Що ще ми робимо",
      watchVideo: "Подивитися наше відео",
      teamPhotoAlt: "Наша команда",
    },
    // ── /estimate-report/[token] — the instant estimate as a proposal ─────
    // The same presentation as the quote, with the RANGE where the prices
    // would be (app/estimate-report/[token]/ReportView.js).
    rangeProposal: {
      yourEstimate: "Ваш кошторис",
      estimateWord: "Кошторис",
      estimatedRange: "Орієнтовний діапазон",
      subjectToVisit: "Кошторис — остаточно після огляду на місці",
      rangeFor: (option) => `Для: ${option}`,
      rangeNote: (company) => `На основі наданих вами даних. ${company} підтверджує остаточну ціну після огляду робіт на місці — нічого не є обов'язковим, доки ви не схвалите пропозицію.`,
      noRange: (company) => `${company} підтвердить вашу ціну після огляду на місці.`,
      whatHappensNext: "Що далі",
      bookVisit: "Записатися на огляд",
      talkToUs: "Зв'язатися з нами",
    },
    waiverKicker: "Підтвердження щодо проєкту",
    waiverAttachedTo: (ref) => `Додано до ${ref}`,
    waiverIntro: "Прочитайте кожен розділ і поставте позначку, що ви його зрозуміли. Підпис — наприкінці.",
    waiverAcknowledgements: "Підтвердження",
    waiverSign: "Підписати",
    waiverAcknowledged: (n, total) => `Підтверджено ${n} з ${total}`,
    signWaiver: "Підписати підтвердження",
    waiverTickRemaining: (n) =>
      n === 1 ? "Поставте позначку в останньому пункті, щоб підписати." : `Поставте позначки в ${n} пунктах, що залишилися, щоб підписати.`,
    waiverConsent: "Я погоджуюся, що підпис тут є моїм електронним підписом і що я прочитав(ла) це підтвердження щодо проєкту й погоджуюся з ним.",
    waiverSignedTitle: "Підтвердження підписано — дякуємо",
    waiverSignedBody: (company) => `Копію надіслано вам і збережено у ${nameThenStop(company)}`,
    waiverSignedOn: (date) => `Підписано ${date}`,
    waiverSignedBy: (name, date) => `Підписав(ла) ${name}, ${date}`,
    waiverAfterNote: "Після підписання копію з датою, вашим ім'ям і кожним підтвердженням буде надіслано вам і збережено в цьому замовленні. Кошторис підписується окремо.",
    waiverRequiredBeforeApprove: "Будь ласка, підпишіть підтвердження щодо проєкту, перш ніж схвалити кошторис.",
    waiverCopyIntro: (company) => `Ваша підписана копія підтвердження щодо проєкту для ${company} у вкладенні.`,
    waiverLinkIntro: (company, title) => `${company} має документ, який потрібно прочитати й підписати: «${title}». Це займе хвилину.`,
    waiverOpen: "Прочитати й підтвердити",
    approveThisQuote: "Підтвердити цей кошторис",
    decline: "Відхилити",
    whatsIncluded: "Що входить",
    whatCouldChange: "Що може змінити цю ціну",
    termsExplained: "Терміни в цій пропозиції, пояснені",
    optionalExtras: "Додаткові опції",
    extrasTickHint:
      "Позначте те, що бажаєте додати. Підсумок оновлюється відразу — нічого не стягується до вашого підтвердження.",
    extrasChosen: "Обрано під час підтвердження цього кошторису.",
    includesOptionalExtras: "Містить додаткові опції",
    payOfflineHint: "Ви оплатите e-Transfer або чеком замість картки.",
    howTheWorkRuns: "Як виконуються роботи",
    paymentTerms: "Умови оплати",
    yourFullName: "Ваше повне ім'я",
    typeYourName: "Введіть ваше ім'я",
    signature: "Підпис",
    signatureConsent: (total) =>
      `Я погоджуюся, що підпис тут є моїм електронним підписом і підтверджує цей кошторис на суму ${total}.`,
    approveConfirm: (total) => `Підтвердити цей кошторис на ${total}?`,
    declineConfirm: "Відхилити цей кошторис?",
    approveSubExtras: (extras) =>
      `Включно з ${extras} додаткових опцій. Це дає їм сигнал розпочинати.`,
    approveSubPlain: "Це дає їм сигнал розпочинати.",
    declineSub: "Ви завжди можете попросити оновлений кошторис.",
    yesApprove: "Так, підтвердити",
    yesDecline: "Так, відхилити",
    goBack: "Назад",
    approvedTitle: "Підтверджено — дякуємо",
    approvedBody: (company) =>
      `${company} сповіщено, і з вами зв'яжуться щодо наступних кроків.`,
    declinedTitle: "Кошторис відхилено",
    declinedBody: (company) =>
      `${company} сповіщено. Якщо це помилка, зателефонуйте їм.`,
    expiredTitle: "Термін дії цього кошторису минув",
    expiredBody: (company) =>
      `Зв'яжіться з ${company}, щоб отримати оновлену ціну.`,
    approvedCopyIntro: (company) =>
      `Дякуємо за підтвердження кошторису з ${nameThenStop(company)} Копію додано для ваших записів.`,
    approvedScheduling: (company) =>
      company ? `${company} зв'яжеться з вами, щоб запланувати роботи.` : "Ми зв'яжемося з вами, щоб запланувати роботи.",
    approvedViewQuote: "Переглянути підтверджений кошторис",
    measuredAt: (address) => `Виміряно за адресою: ${address}`,
    genericError: "Щось пішло не так. Спробуйте ще раз.",
    connectionLost: "Не вдалося завантажити вашу пропозицію.",
    connectionLostHint:
      "Можливо, зник сигнал. Перевірте з'єднання та спробуйте ще раз — нічого не надіслано.",
    tryAgain: "Спробувати ще раз",
    linkInvalidHint:
      "Зв'яжіться з компанією, яка її надіслала, і вам нададуть нове посилання.",

    financingAvailable: "Фінансування",
    financingHeading: "Оплата щомісяця",
    financingMonthly: (monthly) => `Приблизно ${monthly} на місяць`,
    financingTermsLine: (months, apr) =>
      `Орієнтовно на ${months} міс. за річною ставкою ${apr}.`,
    financingEstimateNote: (company) =>
      `Це лише орієнтовний розрахунок за умовами, які вказала компанія ${company}, і за сумою вище. Фактичну ставку, платіж і схвалення підтверджує кредитна установа під час подання заявки.`,
    financingCta: "Переглянути варіанти фінансування",
    quoteQuestions: (company, phone) =>
      phone
        ? `Питання? Відповідайте на лист або телефонуйте ${company}: ${phone}.`
        : `Питання? Відповідайте на лист або телефонуйте ${nameThenStop(company)}`,

    accountFor: (name) => `Рахунок для ${name}`,
    balanceOwing: "Залишок до сплати",
    nothingOutstanding: "Немає заборгованості. Дякуємо.",
    acrossInvoices: (n) => `За ${n} рахунками.`,
    invoicesHeading: "Рахунки",
    quotesHeading: "Кошториси",
    paidNote: (amount) => `сплачено ${amount}`,
    dueNote: (date) => `термін ${date}`,
    pay: (amount) => `Сплатити ${amount}`,
    paid: "Сплачено",
    review: "Переглянути",
    addToOwnQuote: "Додати цю ціну до власного кошторису →",
    // Keyed by the QuoteStatus enum — see the note in the `en` block.
    quoteStatus: {
      draft: "Чернетка",
      sent: "Очікує вашої відповіді",
      accepted: "Підтверджено",
      declined: "Відхилено",
    },
    paymentReceived:
      "Платіж отримано — дякуємо. Його відображення нижче може зайняти хвилину.",
    // The demo pay screen (app/portal/[token]/demo-pay) — a demo company's
    // Pay button walks here instead of Stripe; no card is ever taken.
    demoPayBadge: "Демо — з картки нічого не списується",
    demoPayBody:
      "Це демонстраційний обліковий запис. Кнопка нижче показує саме те, що бачить клієнт після оплати, — картку не запитують, нічого не списують і гроші нікуди не переказуються.",
    demoPayButton: (amount) => "Завершити демонстраційну оплату " + amount,
    demoPayNothingOwed: "За цим рахунком нічого не належить до сплати.",
    payCard: (amount) => `Сплатити ${amount} карткою`,
    payChoice: {
      title: "Скільки ви бажаєте сплатити?",
      requested: "Запитана сума",
      balance: "Увесь залишок",
    },
    payBank: (amount) => `Сплатити ${amount} з банківського рахунку`,
    bankNote: "Банківський платіж проходить 3–5 робочих днів. До того часу рахунок показується як очікуваний.",
    bankPendingBanner: "Банківський платіж отримано — він проходить 3–5 робочих днів. Після цього рахунок показуватиметься як оплачений.",
    bankPending: "Банківський платіж очікується",
    bankFailed: (reason) => `Банківський платіж не пройшов${reason ? ` — ${reason}` : ""}. Спробуйте ще раз або сплатіть карткою.`,
    bankOverCap: (max, amount) => `Банківське списання доступне до ${max} за один платіж — цей рахунок на ${amount}, тож лише карткою.`,
    cardFee: {
      notice: (pct) => `Під час оплати кредитною карткою стягується комісія ${pctComma(pct)}%. Для дебетових і передплачених карток комісії немає.`,
      avoidDebit: "Платите дебетовою або передплаченою карткою? Комісія не додається — ви побачите суму перед оплатою.",
      avoidAll: "Без комісії для дебетових і передплачених карток, а також для інших способів оплати на цій сторінці. Ви побачите суму перед оплатою.",
      formUnavailable: "Не вдалося завантажити форму картки. Оновіть сторінку або скористайтеся іншим способом оплати.",
      continue: "Продовжити",
      reenterCard: "Перевірте дані картки та спробуйте ще раз.",
      declined: "Оплата карткою не пройшла. Нічого не списано — спробуйте іншу картку або інший спосіб оплати.",
      changed: "Сума цього рахунку змінилася. Перегляньте оплату ще раз.",
      invoiceAmount: "Сума рахунку",
      line: (pct) => `Комісія за кредитну картку ${pctComma(pct)}%`,
      noFeeThisCard: "Це дебетова або передплачена картка, тому комісія не додається.",
      noFeeThisPayment: "До цього платежу комісія за картку не додається.",
      total: "Разом до сплати",
      cardEnding: (brand, last4) => `Картка ${brand ? `${String(brand).toUpperCase()} ` : ""}із закінченням ${last4}`,
      noTax: "Комісія за кредитну картку показана окремо, GST/HST на неї не нараховується.",
      differentCard: "Використати іншу картку",
      receiptLine: (pct, date) => `Комісія за кредитну картку ${pctComma(pct)}%${date ? ` · ${date}` : ""}`,
      receiptReturned: (pct, date) => `Комісію за кредитну картку ${pctComma(pct)}% повернено${date ? ` · ${date}` : ""}`,
      payOverTimeWith: (names) => `Оплатити частинами (${names.join(" або ")})`,
      payOverTimeNote: "Без комісії за кредитну картку, якщо ви платите частинами. План ви оберете на наступній сторінці.",
    },
    paymentNotStarted: (company) => `Не вдалося розпочати цей платіж — спробуйте карткою або зверніться до ${nameThenStop(company)}`,
    portalQuestions: (company, phone, email) =>
      `Питання щодо цього? Зв'яжіться з ${nameThenStop(company, phone ? `: ${phone}` : "", email ? ` · ${email}` : "")}`,

    backToAccount: "Назад до вашого рахунку",
    due: "Термін оплати",
    wasDue: "Термін минув",
    noItemisedBreakdown: "У цьому рахунку немає деталізації.",
    paidInFull: "Сплачено повністю",
    paidInFullThanks: "Сплачено повністю — дякуємо",
    invoiceNotFound: "Цього рахунку немає у вашому обліковому записі.",
    arrangePayment: "Будь ласка, зв’яжіться з нами, щоб домовитися про оплату.",
    acceptedMethods: (methods) => `Приймаємо: ${methods}.`,

    portal: {
      nextVisitKicker: "Наступний візит",
      planKicker: "Ваш план",
      upcomingHeading: "Майбутні візити",
      pastHeading: "Минулі візити",
      between: (from, to) => `між ${from} і ${to}`,
      at: (time) => `о ${time}`,
      withCrew: (name) => `Виконавець: ${name}`,
      typeVisit: "Візит",
      typeReturn: "Повторний візит",
      typeAppointment: "Зустріч",
      typeCall: "Телефонний дзвінок",
      typeVideo: "Відеодзвінок",
      frequency: {
        weekly: "Щотижня",
        monthly: "Щомісяця",
        quarterly: "Кожні 3 місяці",
        semiannual: "Двічі на рік",
        annual: "Раз на рік",
      },
      perVisit: (amount) => `${amount} за візит`,
      taxIncluded: "з податком",
      memberDiscount: (pct) => `Включає вашу знижку за планом ${pct}%`,
      included: "Що входить",
      nextDates: "Наступні дати",
      endsOn: (date) => `План діє до ${date}`,
      visitsSold: (n) => `Візитів у цьому плані: ${n}`,
      reschedule: "Попросити перенести",
      skip: "Пропустити цей візит",
      rescheduleQuestion: "Який час вам зручніший?",
      skipQuestion: "Щось, що нам варто знати? (необов'язково)",
      requestPlaceholder: "Наприклад: будь-який будній день після 20-го",
      requestExplain: (company) => `${company} зв'яжеться з вами. Нічого не зміниться, доки вони не підтвердять.`,
      requestSend: "Надіслати запит",
      cancel: "Скасувати",
      requested: "Запит надіслано",
      requestTooLate: "Цей візит надто близько, щоб змінити його тут. Будь ласка, зателефонуйте.",
      requestFailed: "Не вдалося надіслати запит. Спробуйте ще раз або зателефонуйте.",
      callToChange: "Менше ніж за добу. Зателефонуйте, щоб змінити.",
      photoAlt: "Фото з цього візиту",
      loginEmailSubject: (company) => `Ваш обліковий запис у ${company}`,
      loginEmailLabel: "Ваш обліковий запис",
      loginEmailGreeting: (first) => (first ? `Вітаємо, ${first}!` : "Вітаємо!"),
      loginEmailIntro: (company) => `Ось посилання на ваш обліковий запис у ${company}: кошториси, рахунки, візити та плани в одному місці.`,
      loginEmailButton: "Відкрити обліковий запис",
      loginEmailKeep: "Це посилання особисте. Не передавайте його іншим і додайте в закладки, щоб повертатися будь-коли.",
      loginEmailIgnore: "Якщо ви не просили це посилання, просто проігноруйте цей лист. У вашому обліковому записі нічого не змінилося.",
      rescheduleSubject: (what, date) => `Перенести: ${what}, ${date}`,
      skipSubject: (what, date) => `Пропустити: ${what}, ${date}`,
      requestNoMessage: "Без повідомлення — будь ласка, запропонуйте іншу дату.",
      maintenanceSubject: (plan) => `Записатися на наступний візит — ${plan}`,
      preferredLine: (when) => `Мені зручно: ${when}`,
      maintenanceNoNote: "Будь ласка, запропонуйте дату мого наступного включеного візиту.",
      ticketReplySubject: (subject) => `Re: ${subject}`,
      ticketReplyIntro: (who, subject) => `${who} відповідає щодо «${subject}»:`,
      ticketReplyButton: "Переглянути й відповісти",
      ticketEmailLabel: "Ваш запит",
      tickets: {
        heading: "Ваші запити",
        reportIssue: "Повідомити про проблему",
        requestWork: "Замовити роботу",
        reportOnVisit: "Повідомити про проблему",
        reportTitle: "Повідомити про проблему",
        aboutVisit: (date) => `Щодо візиту ${date}`,
        typeLabel: "Про що йдеться?",
        types: {
          repair: "Щось треба полагодити",
          warranty: "Гарантійна претензія",
          question: "Запитання",
          billing: "Оплата",
          reschedule: "Змінити дату",
          maintenance: "Візит з обслуговування",
        },
        subjectLabel: "Короткий опис",
        bodyLabel: "Розкажіть, що сталося",
        photosLabel: "Фото (необов'язково)",
        addPhoto: "Додати фото",
        uploading: "Завантаження…",
        uploadFailed: "Не вдалося завантажити це фото.",
        send: "Надіслати",
        cancel: "Скасувати",
        sent: (company) => `Надіслано. ${company} відповість тут і електронною поштою.`,
        failed: "Не вдалося надіслати. Спробуйте ще раз.",
        status: {
          open: "Отримано",
          in_progress: "У роботі",
          waiting_on_client: "Чекаємо на вас",
          resolved: "Вирішено",
          closed: "Закрито",
        },
        you: "Ви",
        replyPlaceholder: "Напишіть відповідь…",
        sendReply: "Надіслати відповідь",
        closedNote: "Цей запит закрито. Якщо з'явиться щось інше, повідомте про нову проблему.",
        workTitle: "Замовити роботу",
        workNewJob: "Нова робота або кошторис",
        workMaintenance: "Візит з обслуговування",
        workService: "Яка послуга?",
        workServiceOther: "Щось інше",
        workDescribe: "Опишіть роботу",
        workDates: "Бажані дати (необов'язково)",
        workDatesPlaceholder: "Наприклад: будь-який будній день на початку листопада",
        workSent: (company) => `Надіслано. ${company} зв'яжеться з вами для підтвердження. До того нічого не записано й не оплачено.`,
        workPlan: "Який план?",
        workRemaining: (n) => `Залишилось включених візитів: ${n}`,
        workUntilCancelled: "Візити тривають до завершення плану",
        workWindow: "Коли вам зручно?",
        workWindowPlaceholder: "Наприклад: зранку, тиждень 10-го",
        workNote: "Ще щось? (необов'язково)",
        workSetupIntro: (company) => `У вас ще немає плану обслуговування. Напишіть ${company}, що ви хочете регулярно обслуговувати і як часто, — вам запропонують варіанти.`,
        workSetupDescribe: "Що треба обслуговувати і як часто?",
        workConfirmNote: (company) => `${company} підтверджує все перед записом. Звідси нічого не планується й не оплачується.`,
      },
    },

    job: {
      kicker: "Ваша робота",
      dayOf: (day, total) => `День ${day} з ${total}`,
      onSchedule: "за графіком",
      runningLate: "із затримкою",
      finished: "Завершено",
      started: (date) => `Розпочато ${date}`,
      finishPlanned: (date) => `Завершення заплановано на ${date}`,
      datesToConfirm: "Дати уточнюються",
      done: "Виконано",
      inProgress: "Виконується",
      waitingOn: "Очікує на",
      upNext: "Далі",
      photos: (n) => (n === 1 ? "1 фото" : `${n} фото`),
      onSiteSince: (names, time) => `${names} на об'єкті з ${time}`,
      photoAdded: (time) => `Фото додано о ${time}`,
      today: "Сьогодні",
      waitingOnStep: (title) => `Очікує на: ${title}`,
      waitingOnExternal: (reason) => `Очікує на: ${reason}`,
      waitingOnApproval: (label) => `Очікує на ваше погодження зміни ${label}`,
      waitingOnYou: "Очікує на вас",
      reviewAndSign: "Переглянути й підписати",
      datesNote: "Дати — це план бригади, і вони можуть змінюватися.",
      changesHeading: "Зміни, що очікують на ваше погодження",
      approvedChange: (label, date) => `${label} погоджено ${date}`,
      stepsDone: (done, total) => `Виконано ${done} з ${total} кроків`,
    },

    changeOrder: {
      kicker: "Зміна до замовлення",
      toQuote: (number) => `до кошторису ${number}`,
      forClient: (name) => `Для ${name}`,
      originalLine: "Початкова позиція",
      theChange: "Зміна",
      photo: (when) => `Фото · ${when}`,
      quoteTotalAsApproved: (date) => (date ? `Сума кошторису, погодженого ${date}` : "Сума погодженого кошторису"),
      priorChanges: "Уже погоджені зміни",
      thisChange: "Ця зміна",
      taxOnChange: (rate) => `Податок ${rate} на зміну`,
      taxUnknown: "Податок на цю зміну тут не показано; рахунок укаже його за ставкою кошторису.",
      newTotal: "Нова сума",
      schedule: "Графік",
      finishMoves: (from, to, days) => `Завершення переноситься з ${from} на ${to} (${days})`,
      finishMovesBy: (days) => `Завершення переноситься на ${days}`,
      days: (n) => `${n > 0 ? "+" : "−"}${Math.abs(n)} дн.`,
      scheduleUnchanged: "Графік не змінюється",
      consent: (amount, total) => `Я погоджую цю зміну на ${amount} з податком, після чого нова сума становить ${total}.`,
      consentSchedule: (days) => ` Я також погоджую зміну графіка (${days}).`,
      approveAndSign: "Погодити й підписати",
      askQuestion: "Поставити запитання",
      footer: (company, phone) => `Підписаний вами кошторис не змінюється; цей додаток долучається до нього. Є запитання? Дайте відповідь на повідомлення або зателефонуйте ${nameThenStop(company, phone ? ` за номером ${phone}` : "")}`,
      approvedTitle: "Погоджено — дякуємо",
      approvedBody: (company) => `${company} отримала ваше підписане погодження і продовжить роботу над зміною.`,
      approvedOn: (date) => `Погоджено ${date}.`,
      withdrawnTitle: "Цю зміну відкликано",
      withdrawnBody: (company) => `${company} відкликала цю зміну. Ваш кошторис залишається без змін.`,
      notFound: "Це посилання недійсне.",
      notFoundBody: "Зв'яжіться з компанією, з якою ви працюєте, і вона надішле нове.",
      signFailed: "Не вдалося зберегти ваше погодження. Спробуйте ще раз за хвилину.",
      emailSubject: (label, company) => `${label} від ${company} — перегляньте й підпишіть`,
      emailIntro: (name, label, number) => `Вітаємо, ${name}! У вашій роботі є зміна (${label}${number ? `, кошторис ${number}` : ""}), яку потрібно погодити, перш ніж роботи продовжаться.`,
      emailButton: "Переглянути й підписати",
      emailFooter: "Ваш кошторис і рахунок не змінюються, доки ви не підпишете.",
      smsText: (company, label, url) => `${company}: зміна ${label} до вашої роботи потребує погодження — перегляньте й підпишіть тут: ${url}`,
      payNow: (amount) => `Сплатити ${amount} зараз`,
      payNowHint: "Відкриває ваш рахунок за цю зміну, який можна сплатити онлайн.",
      payFailed: "Не вдалося відкрити сторінку оплати. Спробуйте ще раз за мить.",
      paidNote: "Цю зміну сплачено. Дякуємо.",
      onInvoiceNote: (number) => `Ця зміна є у вашому рахунку ${number}.`,
      viewInvoice: (number) => `Переглянути рахунок ${number}`,
    },

    funnel: {
      unavailable: "Ця сторінка зараз недоступна.",
      progress: (n, total) => `Крок ${n} з ${total}`,
      getStarted: "Почати",
      submit: "Надіслати",
      thanks: "Дякуємо!",
      estimateFailed: "Зараз не вдалося це розрахувати.",
      minimumApplied: "Ця робота менша за нашу мінімальну вартість, тому застосовується мінімум.",
      estimateNote: (company) =>
        `Це попередня оцінка на основі наданих вами даних, а не остаточний кошторис. ${company} підтвердить її, перш ніж щось стане обов'язковим.`,
      perVisit: "за візит",
      errEmail: "Ця адреса електронної пошти виглядає неправильно. Перевірте її та спробуйте ще раз.",
    },

    selfQuote: {
      documentWord: "Запит",
      eyebrow: "Запросити кошторис",
      languageLabel: "Мова",

      step1Title: "Чим ми можемо допомогти?",
      step1Hint: "Оберіть найближче — деталі ми уточнимо.",
      noServices: (phone) =>
        `Ця компанія ще не налаштувала свої послуги. Зверніться до неї безпосередньо${phone ? ` за номером ${phone}` : ""}.`,

      step2Hint: "Приблизних цифр достатньо — ніщо тут не є зобов'язанням.",
      designKitchen: "Хочете накреслити самі? Спроєктуйте свою кухню й надішліть нам план →",
      timelineLabel: "Коли плануєте почати?",
      timelineAsap: "Якнайшвидше",
      timeline2Weeks: "Протягом 2 тижнів",
      timeline1To3Months: "Через 1–3 місяці",
      timelineExploring: "Поки що просто дізнаюся",
      budgetLabel: "Орієнтовний бюджет?",
      optional: "(необов'язково)",
      budgetUnder: (s) => `Менше ${s}1 000`,
      budgetLow: (s) => `${s}1 000 – ${s}5 000`,
      budgetMid: (s) => `${s}5 000 – ${s}15 000`,
      budgetHigh: (s) => `${s}15 000 і більше`,
      budgetUnsure: "Ще не знаю",
      notesLabel: "Що ще нам варто знати?",
      notesPlaceholder: "Фото, терміни, доступ, будь-що незвичне…",
      continueCta: "Далі",

      step3Title: "Куди надіслати відповідь?",
      step3Hint: "Достатньо електронної пошти або телефону.",
      namePlaceholder: "Ваше ім'я",
      emailPlaceholder: "Електронна пошта",
      phonePlaceholder: "Телефон",
      addressPlaceholder: "Де виконувати роботу?",
      errAddress: "Вкажіть, будь ласка, адресу об’єкта.",

      uploadLabel: "Додати фото, відео або PDF-план",
      uploadHint:
        "Фото, короткий ролик або ваш PDF-план допоможе нам оцінити точніше.",
      uploadDocumentFallback: "PDF-план",
      uploadBusy: "Завантаження…",
      uploadLimit: (n) => `Можна долучити до ${n} файлів.`,
      uploadFailed:
        "Не вдалося завантажити — перевірте з'єднання та спробуйте ще раз.",
      uploadRejected: "Цей файл не вдалося завантажити.",
      uploadTooLarge: (size, limit) => `Цей файл має розмір ${size} — максимум за одне завантаження — ${limit}. Зробіть фото меншого розміру або змініть його розмір і спробуйте ще раз.`,
      uploadInICloud:
        "Це фото ще в iCloud, тому телефон не мав що передати. Спершу відкрийте його у «Фото», щоб воно завантажилося, і додайте знову.",
      uploadWrongType:
        "Цей файл не є фото, відео чи PDF, який ми можемо прийняти. Додайте JPEG, PNG, HEIC, MP4, MOV або PDF.",
      uploadStalled:
        "Завантаження зупинилося — можливо, зник сигнал. Спробуйте ще раз, а якщо знову зупиниться, перейдіть туди, де кращий зв'язок.",
      uploadClipTooLong: (size, limit) =>
        `Це відео має розмір ${size} — максимум за одне завантаження — ${limit}. Надішліть коротше відео або обріжте його на телефоні.`,
      uploadSkipped: (details, uploaded) =>
        uploaded > 0
          ? `${details} ${pluralForm("uk", uploaded, {
              one: `Ще ${uploaded} файл завантажено.`,
              few: `Ще ${uploaded} файли завантажено.`,
              many: `Ще ${uploaded} файлів завантажено.`,
              other: `Ще ${uploaded} файлів завантажено.`,
            })}`
          : details,
      uploadLimits: (photoLimit, clipLimit, count) =>
        `Фото до ${photoLimit}, відео до ${clipLimit} (приблизно 90 секунд у 1080p, 15 у 4K), ${count} за раз.`,
      uploadRemove: "Прибрати",
      back: "Назад",
      sendCta: "Надіслати запит",
      noObligation: (company) =>
        `Без зобов'язань. ${company} повернеться до вас із ціною.`,

      errName: "Будь ласка, вкажіть своє ім'я.",
      errContact:
        "Додайте електронну пошту або номер телефону, щоб ми могли відповісти.",
      errSend: "Не вдалося надіслати ваш запит.",
      linkInvalid: "Це посилання недійсне.",
      linkInvalidHint:
        "Перевірте посилання або зверніться до компанії безпосередньо.",

      confirmTitle: "Запит отримано",
      confirmIntro: (company) =>
        `${company} має все наведене нижче і зв'яжеться з вами щодо ціни.`,
      requestedHeading: "Що ви запитали",
      nextHeading: "Що буде далі",
      next1Title: "Вони це прочитають",
      next1Body:
        "Ваші відповіді одразу надходять до компанії разом із усім, що ви долучили.",
      next2Title: "Вони визначать ціну",
      next2Body:
        "Людина розрахує реальну вартість вашої роботи — тут ніщо не оцінювалося автоматично.",
      next3Title: "Ви отримаєте кошторис",
      next3Body:
        "Він надійде як документ, який можна прочитати, обговорити та затвердити. До того нічого не узгоджено.",
      estimateLabel: "Орієнтовний діапазон",
      beforeTax: "без податків",
      gatedNote:
        "Ціна поки не показана — цей запит ще не оцінено. Це навмисно: сума, яку ви отримаєте, буде тією, за яку відповідає людина.",
      submittedLabel: "Надіслано",
      copySentTo: (email) => `Копія вже прямує на ${email}.`,
      callInstead: "Потрібно швидше?",
      // The in-person visit offered under the confirmation. Only rendered when
      // the company can actually take a booking — see lib/booking/canBookVisit.js.
      bookVisitTitle: "Хочете, щоб ми приїхали подивитися?",
      bookVisitBody: "Забронюйте візит, і ми підтвердимо вашу ціну на місці.",
      bookVisitCta: "Забронювати візит",

      emailSubject: (company) => `Ваш запит до ${company}`,
      emailIntro: (company) =>
        `Дякуємо — ${company} отримала ваш запит. Ось що ви надіслали, для ваших записів.`,
    },

    visit: {
      eyebrow: "Ваш візит",
      loadFailed: "Не вдалося завантажити ваш візит.",
      loadFailedHint:
        "Перевірте посилання з листа або зв'яжіться з компанією напряму.",

      aboutEstimate: (number) => `Щодо вашого кошторису ${number}`,

      whenLabel: "Коли",
      whereLabel: "Де",
      modeVisit: "Ми приїдемо до вас",
      modeCall: "Телефонний дзвінок — ми вам зателефонуємо",
      modeVideo: "Відеодзвінок — ми надішлемо посилання електронною поштою",
      addressUnknown: "Адресу буде підтверджено",
      depositPaid: (amount) => `Завдаток ${amount} сплачено`,

      changeHeading: "Потрібно щось змінити?",
      rescheduleCta: "Змінити час",
      cancelCta: "Скасувати цей візит",

      cannotCancelled: "Цей візит уже скасовано.",
      cannotHappened: "Цей візит уже відбувся.",
      cannotAwaitingPayment:
        "Цей візит ще не підтверджено — оплата не пройшла.",
      cannotNotFound: "Це посилання не відповідає жодному візиту.",
      cannotTooLate: (notice, company) =>
        `${company} просить попередити щонайменше за ${notice}, тому цей візит уже не можна змінити тут.`,
      cannotTooLateNoNotice: (company) =>
        `До вашого візиту залишилося замало часу, щоб ${company} прийняла зміну тут.`,
      // Three plural forms, which is the whole reason this is a function and
      // not "${n} годин" in a template. Accusative after «за».
      noticeHours: (n) => {
        const ten = n % 10;
        const hundred = n % 100;
        if (ten === 1 && hundred !== 11) return `${n} годину`;
        if (ten >= 2 && ten <= 4 && (hundred < 12 || hundred > 14))
          return `${n} години`;
        return `${n} годин`;
      },
      callInstead: (company, phone) =>
        phone
          ? `Зателефонуйте ${company} за номером ${phone} — вони ще можуть перенести візит.`
          : `Зв'яжіться з ${company} — вони ще можуть перенести візит.`,

      refundYes: (amount) =>
        `Ваш завдаток ${amount} буде повернено на картку, якою ви платили.`,
      refundNo: (amount) =>
        `Ваш завдаток ${amount} не повертається автоматично — зв'яжіться з ними щодо цього.`,
      refundAlready: (amount) => `Ваш завдаток ${amount} уже повернено.`,

      cancelConfirmTitle: "Скасувати цей візит?",
      cancelConfirmBody: (company) =>
        `${company} буде сповіщено одразу, а ваш час звільниться.`,
      yesCancel: "Так, скасувати",
      keepIt: "Залишити мій візит",
      cancelledTitle: "Візит скасовано",
      cancelledBody: (company) =>
        `${company} сповіщено. Якщо це помилка, зв'яжіться з ними — вони підберуть інший час.`,
      cancelledRefunded: (amount) =>
        `Ваш завдаток ${amount} уже в дорозі назад. Кошти можуть з'явитися у виписці за кілька днів.`,

      rescheduleTitle: "Оберіть новий час",
      rescheduleKeep: "Залишити поточний час",
      findingTimes: "Шукаємо вільний час…",
      timesFailed: "Наразі не вдалося завантажити вільний час.",
      pickADay: "Оберіть день, щоб побачити години.",
      morning: "Ранок",
      afternoon: "День",
      evening: "Вечір",
      nothingThisMonth: "Цього місяця вільного часу немає.",
      tryNextMonth: "Спробувати наступний місяць",
      prevMonth: "Попередній місяць",
      nextMonth: "Наступний місяць",
      confirmNewTime: "Перенести мій візит сюди",
      movedTitle: "Ваш візит перенесено",
      movedBody: (company) =>
        `${company} сповіщено, і нове підтвердження вже прямує до вас.`,

      questions: (company, phone) =>
        phone
          ? `Питання? Зателефонуйте ${company} за номером ${phone}.`
          : `Питання? Зв'яжіться з ${nameThenStop(company)}`,

      slotTaken: "Цей час щойно зайняли. Оберіть інший.",
      travelNext: "Бригада не встигне доїхати на цей час від попереднього чи наступного візиту. Найближчий можливий час вибрано нижче — підтвердьте його, якщо він вам підходить.",
      travelNone: "Бригада не встигне доїхати на цей час від попереднього чи наступного візиту. Оберіть інший час.",
      tooSoon: "Цей час не дає їм достатньо попередження. Оберіть пізніший.",
      refundFailed:
        "Наразі не вдалося повернути ваш завдаток, тому нічого не скасовано. Спробуйте ще раз за хвилину або зв'яжіться з ними.",
    },
  },

  pa: {
    // "See the property" on /q/[token] — app/components/StreetViewPeek.js.
    streetView: { see: "ਜਾਇਦਾਦ ਵੇਖੋ", hide: "ਲੁਕਾਓ", openInMaps: "Google Maps ਵਿੱਚ ਖੋਲ੍ਹੋ", frameTitle: "ਜਾਇਦਾਦ ਦਾ Street View" },
    portalDocumentsHeading: "ਦਸਤਾਵੇਜ਼",

    proposal: {
      contents: "ਸਮੱਗਰੀ",
      yourProject: "ਤੁਹਾਡਾ ਪ੍ਰੋਜੈਕਟ",
      aboutUs: "ਸਾਡੇ ਬਾਰੇ",
      beforeAfter: "ਪਹਿਲਾਂ ਅਤੇ ਬਾਅਦ",
      importantDocuments: "ਜ਼ਰੂਰੀ ਦਸਤਾਵੇਜ਼",
      testimonials: "ਗਾਹਕਾਂ ਦੀ ਰਾਏ",
      services: "ਸੇਵਾਵਾਂ",
      scopeOfWork: "ਕੰਮ ਦਾ ਦਾਇਰਾ",
      priceByArea: "ਖੇਤਰ ਅਨੁਸਾਰ ਕੀਮਤ",
      quoteTotal: "ਕੋਟ ਦਾ ਕੁੱਲ",
      acceptQuote: "ਕੋਟ ਸਵੀਕਾਰ ਕਰੋ",
      day: (n) => `ਦਿਨ ${n}`,
      crewOf: (n) => `${n} ਦੀ ਟੀਮ`,
      halfDay: "ਅੱਧਾ ਦਿਨ",
      paintLine: (products, coats) =>
        products && coats ? `ਪੇਂਟ: ${products} · ${coats}` : products ? `ਪੇਂਟ: ${products}` : coats,
      coats: (n) => (n === 1 ? "1 ਕੋਟ" : `${n} ਕੋਟ`),
      viewDocument: "ਦਸਤਾਵੇਜ਼ ਵੇਖੋ →",
      before: "ਪਹਿਲਾਂ",
      after: "ਬਾਅਦ",
      recentWork: "ਹਾਲੀਆ ਕੰਮ",
      compareHint: "ਤੁਲਨਾ ਕਰਨ ਲਈ ਹੈਂਡਲ ਖਿੱਚੋ।",
      documentsHeading: "ਸਰਟੀਫਿਕੇਟ ਅਤੇ ਦਸਤਾਵੇਜ਼",
      whatClientsSaid: "ਗਾਹਕਾਂ ਨੇ ਕੀ ਕਿਹਾ",
      whatElseWeDo: "ਅਸੀਂ ਹੋਰ ਕੀ ਕਰਦੇ ਹਾਂ",
      watchVideo: "ਸਾਡੀ ਜਾਣ-ਪਛਾਣ ਵੀਡੀਓ ਵੇਖੋ",
      teamPhotoAlt: "ਸਾਡੀ ਟੀਮ",
    },
    // ── /estimate-report/[token] — the instant estimate as a proposal ─────
    // The same presentation as the quote, with the RANGE where the prices
    // would be (app/estimate-report/[token]/ReportView.js).
    rangeProposal: {
      yourEstimate: "ਤੁਹਾਡਾ ਅਨੁਮਾਨ",
      estimateWord: "ਅਨੁਮਾਨ",
      estimatedRange: "ਅਨੁਮਾਨਿਤ ਰੇਂਜ",
      subjectToVisit: "ਅਨੁਮਾਨ — ਸਾਈਟ ਦੌਰੇ ਦੇ ਅਧੀਨ",
      rangeFor: (option) => `ਇਸ ਲਈ: ${option}`,
      rangeNote: (company) => `ਤੁਹਾਡੇ ਦਿੱਤੇ ਵੇਰਵਿਆਂ ਦੇ ਆਧਾਰ 'ਤੇ। ${company} ਕੰਮ ਨੂੰ ਮੌਕੇ 'ਤੇ ਦੇਖਣ ਤੋਂ ਬਾਅਦ ਅੰਤਿਮ ਕੀਮਤ ਦੀ ਪੁਸ਼ਟੀ ਕਰਦਾ ਹੈ — ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਕੋਟ ਮਨਜ਼ੂਰ ਨਹੀਂ ਕਰਦੇ, ਕੁਝ ਵੀ ਪੱਕਾ ਨਹੀਂ ਹੈ।`,
      noRange: (company) => `${company} ਸਾਈਟ ਦੌਰੇ ਤੋਂ ਬਾਅਦ ਤੁਹਾਡੀ ਕੀਮਤ ਦੀ ਪੁਸ਼ਟੀ ਕਰੇਗਾ।`,
      whatHappensNext: "ਅੱਗੇ ਕੀ ਹੁੰਦਾ ਹੈ",
      bookVisit: "ਆਪਣਾ ਸਾਈਟ ਦੌਰਾ ਬੁੱਕ ਕਰੋ",
      talkToUs: "ਸਾਡੇ ਨਾਲ ਗੱਲ ਕਰੋ",
    },
    waiverKicker: "ਪ੍ਰੋਜੈਕਟ ਸੰਬੰਧੀ ਸਵੀਕ੍ਰਿਤੀ",
    waiverAttachedTo: (ref) => `${ref} ਨਾਲ ਜੁੜੀ`,
    waiverIntro: "ਕਿਰਪਾ ਕਰਕੇ ਹਰ ਭਾਗ ਪੜ੍ਹੋ ਅਤੇ ਟਿੱਕ ਕਰੋ ਕਿ ਤੁਸੀਂ ਇਸਨੂੰ ਸਮਝ ਲਿਆ ਹੈ। ਦਸਤਖ਼ਤ ਅੰਤ ਵਿੱਚ ਹਨ।",
    waiverAcknowledgements: "ਸਵੀਕ੍ਰਿਤੀਆਂ",
    waiverSign: "ਦਸਤਖ਼ਤ ਕਰੋ",
    waiverAcknowledged: (n, total) => `${total} ਵਿੱਚੋਂ ${n} ਸਵੀਕਾਰ ਕੀਤੇ`,
    signWaiver: "ਸਵੀਕ੍ਰਿਤੀ 'ਤੇ ਦਸਤਖ਼ਤ ਕਰੋ",
    waiverTickRemaining: (n) =>
      n === 1 ? "ਦਸਤਖ਼ਤ ਕਰਨ ਲਈ ਬਾਕੀ ਸਵੀਕ੍ਰਿਤੀ 'ਤੇ ਟਿੱਕ ਕਰੋ।" : `ਦਸਤਖ਼ਤ ਕਰਨ ਲਈ ਬਾਕੀ ${n} ਸਵੀਕ੍ਰਿਤੀਆਂ 'ਤੇ ਟਿੱਕ ਕਰੋ।`,
    waiverConsent: "ਮੈਂ ਸਹਿਮਤ ਹਾਂ ਕਿ ਇੱਥੇ ਦਸਤਖ਼ਤ ਕਰਨਾ ਮੇਰਾ ਇਲੈਕਟ੍ਰਾਨਿਕ ਦਸਤਖ਼ਤ ਹੈ ਅਤੇ ਮੈਂ ਇਹ ਪ੍ਰੋਜੈਕਟ ਸਵੀਕ੍ਰਿਤੀ ਪੜ੍ਹ ਲਈ ਹੈ ਅਤੇ ਇਸ ਨਾਲ ਸਹਿਮਤ ਹਾਂ।",
    waiverSignedTitle: "ਸਵੀਕ੍ਰਿਤੀ 'ਤੇ ਦਸਤਖ਼ਤ ਹੋ ਗਏ — ਧੰਨਵਾਦ",
    waiverSignedBody: (company) => `ਇੱਕ ਕਾਪੀ ਤੁਹਾਨੂੰ ਭੇਜ ਦਿੱਤੀ ਗਈ ਹੈ ਅਤੇ ${company} ਕੋਲ ਦਰਜ ਕਰ ਲਈ ਗਈ ਹੈ।`,
    waiverSignedOn: (date) => `ਦਸਤਖ਼ਤ ${date}`,
    waiverSignedBy: (name, date) => `${name} ਵੱਲੋਂ ${date} ਨੂੰ ਦਸਤਖ਼ਤ`,
    waiverAfterNote: "ਦਸਤਖ਼ਤ ਹੋਣ 'ਤੇ ਤਾਰੀਖ਼, ਤੁਹਾਡੇ ਨਾਮ ਅਤੇ ਹਰ ਸਵੀਕ੍ਰਿਤੀ ਵਾਲੀ ਕਾਪੀ ਤੁਹਾਨੂੰ ਭੇਜੀ ਜਾਂਦੀ ਹੈ ਅਤੇ ਇਸ ਕੰਮ ਵਿੱਚ ਦਰਜ ਹੁੰਦੀ ਹੈ। ਕੋਟ 'ਤੇ ਵੱਖਰੇ ਦਸਤਖ਼ਤ ਹੁੰਦੇ ਹਨ।",
    waiverRequiredBeforeApprove: "ਕਿਰਪਾ ਕਰਕੇ ਇਸ ਕੋਟ ਨੂੰ ਮਨਜ਼ੂਰ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਪ੍ਰੋਜੈਕਟ ਸਵੀਕ੍ਰਿਤੀ 'ਤੇ ਦਸਤਖ਼ਤ ਕਰੋ।",
    waiverCopyIntro: (company) => `${company} ਲਈ ਪ੍ਰੋਜੈਕਟ ਸਵੀਕ੍ਰਿਤੀ ਦੀ ਤੁਹਾਡੀ ਦਸਤਖ਼ਤ ਕੀਤੀ ਕਾਪੀ ਨੱਥੀ ਹੈ।`,
    waiverLinkIntro: (company, title) => `${company} ਕੋਲ ਤੁਹਾਡੇ ਪੜ੍ਹਨ ਅਤੇ ਦਸਤਖ਼ਤ ਕਰਨ ਲਈ ਇੱਕ ਦਸਤਾਵੇਜ਼ ਹੈ: "${title}"। ਇਸ ਵਿੱਚ ਇੱਕ ਮਿੰਟ ਲੱਗਦਾ ਹੈ।`,
    waiverOpen: "ਪੜ੍ਹੋ ਅਤੇ ਪੁਸ਼ਟੀ ਕਰੋ",
    approveThisQuote: "ਇਹ ਹਵਾਲਾ ਮਨਜ਼ੂਰ ਕਰੋ",
    decline: "ਇਨਕਾਰ ਕਰੋ",
    whatsIncluded: "ਕੀ ਸ਼ਾਮਲ ਹੈ",
    whatCouldChange: "ਇਸ ਕੀਮਤ ਨੂੰ ਕੀ ਬਦਲ ਸਕਦਾ ਹੈ",
    termsExplained: "ਇਸ ਹਵਾਲੇ ਦੀਆਂ ਸ਼ਰਤਾਂ, ਸਮਝਾਈਆਂ ਗਈਆਂ",
    optionalExtras: "ਵਿਕਲਪਿਕ ਵਾਧੂ",
    extrasTickHint:
      "ਜੋ ਵੀ ਤੁਸੀਂ ਜੋੜਨਾ ਚਾਹੁੰਦੇ ਹੋ, ਉਸ 'ਤੇ ਨਿਸ਼ਾਨ ਲਗਾਓ। ਕੁੱਲ ਨਾਲੋ-ਨਾਲ ਬਦਲਦਾ ਹੈ — ਤੁਹਾਡੀ ਮਨਜ਼ੂਰੀ ਤੋਂ ਬਿਨਾਂ ਕੁਝ ਵੀ ਨਹੀਂ ਲਿਆ ਜਾਂਦਾ।",
    extrasChosen: "ਇਸ ਹਵਾਲੇ ਦੀ ਮਨਜ਼ੂਰੀ ਵੇਲੇ ਚੁਣਿਆ ਗਿਆ।",
    includesOptionalExtras: "ਵਿਕਲਪਿਕ ਵਾਧੂ ਸ਼ਾਮਲ ਹਨ",
    payOfflineHint: "ਤੁਸੀਂ ਕਾਰਡ ਦੀ ਬਜਾਏ ਈ-ਟ੍ਰਾਂਸਫਰ ਜਾਂ ਚੈੱਕ ਨਾਲ ਭੁਗਤਾਨ ਕਰੋਗੇ।",
    howTheWorkRuns: "ਕੰਮ ਕਿਵੇਂ ਚੱਲਦਾ ਹੈ",
    paymentTerms: "ਭੁਗਤਾਨ ਦੀਆਂ ਸ਼ਰਤਾਂ",
    yourFullName: "ਤੁਹਾਡਾ ਪੂਰਾ ਨਾਮ",
    typeYourName: "ਆਪਣਾ ਨਾਮ ਲਿਖੋ",
    signature: "ਦਸਤਖ਼ਤ",
    signatureConsent: (total) =>
      `ਮੈਂ ਸਹਿਮਤ ਹਾਂ ਕਿ ਇੱਥੇ ਦਸਤਖ਼ਤ ਕਰਨਾ ਮੇਰਾ ਇਲੈਕਟ੍ਰਾਨਿਕ ਦਸਤਖ਼ਤ ਹੈ ਅਤੇ ਇਹ ਹਵਾਲਾ ${total} ਲਈ ਮਨਜ਼ੂਰ ਕਰਦਾ ਹੈ।`,
    approveConfirm: (total) => `ਇਹ ਹਵਾਲਾ ${total} ਲਈ ਮਨਜ਼ੂਰ ਕਰਨਾ ਹੈ?`,
    declineConfirm: "ਇਹ ਹਵਾਲਾ ਇਨਕਾਰ ਕਰਨਾ ਹੈ?",
    approveSubExtras: (extras) =>
      `${extras} ਦੇ ਵਿਕਲਪਿਕ ਵਾਧੂ ਸਮੇਤ। ਇਹ ਉਨ੍ਹਾਂ ਨੂੰ ਅੱਗੇ ਵਧਣ ਲਈ ਕਹਿੰਦਾ ਹੈ।`,
    approveSubPlain: "ਇਹ ਉਨ੍ਹਾਂ ਨੂੰ ਅੱਗੇ ਵਧਣ ਲਈ ਕਹਿੰਦਾ ਹੈ।",
    declineSub: "ਤੁਸੀਂ ਹਮੇਸ਼ਾ ਸੋਧਿਆ ਹਵਾਲਾ ਮੰਗ ਸਕਦੇ ਹੋ।",
    yesApprove: "ਹਾਂ, ਮਨਜ਼ੂਰ ਕਰੋ",
    yesDecline: "ਹਾਂ, ਇਨਕਾਰ ਕਰੋ",
    goBack: "ਵਾਪਸ ਜਾਓ",
    approvedTitle: "ਮਨਜ਼ੂਰ — ਧੰਨਵਾਦ",
    approvedBody: (company) =>
      `${company} ਨੂੰ ਸੂਚਿਤ ਕਰ ਦਿੱਤਾ ਗਿਆ ਹੈ ਅਤੇ ਉਹ ਅਗਲੇ ਕਦਮਾਂ ਬਾਰੇ ਸੰਪਰਕ ਕਰਨਗੇ।`,
    declinedTitle: "ਹਵਾਲਾ ਇਨਕਾਰ ਕੀਤਾ",
    declinedBody: (company) =>
      `${company} ਨੂੰ ਸੂਚਿਤ ਕਰ ਦਿੱਤਾ ਗਿਆ ਹੈ। ਜੇ ਇਹ ਗਲਤੀ ਸੀ, ਤਾਂ ਉਨ੍ਹਾਂ ਨੂੰ ਫ਼ੋਨ ਕਰੋ।`,
    expiredTitle: "ਇਸ ਹਵਾਲੇ ਦੀ ਮਿਆਦ ਲੰਘ ਗਈ ਹੈ",
    expiredBody: (company) => `ਅੱਪਡੇਟ ਕੀਤੀ ਕੀਮਤ ਲਈ ${company} ਨਾਲ ਸੰਪਰਕ ਕਰੋ।`,
    approvedCopyIntro: (company) =>
      `${company} ਨਾਲ ਆਪਣਾ ਹਵਾਲਾ ਮਨਜ਼ੂਰ ਕਰਨ ਲਈ ਧੰਨਵਾਦ। ਤੁਹਾਡੇ ਰਿਕਾਰਡ ਲਈ ਇੱਕ ਕਾਪੀ ਨੱਥੀ ਹੈ।`,
    approvedScheduling: (company) =>
      company ? `${company} ਕੰਮ ਦਾ ਸਮਾਂ ਤੈਅ ਕਰਨ ਲਈ ਤੁਹਾਡੇ ਨਾਲ ਸੰਪਰਕ ਕਰੇਗਾ।` : "ਅਸੀਂ ਕੰਮ ਦਾ ਸਮਾਂ ਤੈਅ ਕਰਨ ਲਈ ਤੁਹਾਡੇ ਨਾਲ ਸੰਪਰਕ ਕਰਾਂਗੇ।",
    approvedViewQuote: "ਆਪਣਾ ਮਨਜ਼ੂਰ ਕੀਤਾ ਹਵਾਲਾ ਦੇਖੋ",
    measuredAt: (address) => `ਮਾਪਿਆ ਗਿਆ: ${address}`,
    genericError: "ਕੁਝ ਗਲਤ ਹੋ ਗਿਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
    connectionLost: "ਅਸੀਂ ਤੁਹਾਡਾ ਹਵਾਲਾ ਲੋਡ ਨਹੀਂ ਕਰ ਸਕੇ।",
    connectionLostHint:
      "ਸ਼ਾਇਦ ਸਿਗਨਲ ਚਲਾ ਗਿਆ ਹੈ। ਆਪਣਾ ਕੁਨੈਕਸ਼ਨ ਜਾਂਚੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ — ਕੁਝ ਵੀ ਭੇਜਿਆ ਨਹੀਂ ਗਿਆ।",
    tryAgain: "ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ",
    linkInvalidHint:
      "ਜਿਸ ਕੰਪਨੀ ਨੇ ਇਹ ਭੇਜਿਆ ਸੀ ਉਸ ਨਾਲ ਸੰਪਰਕ ਕਰੋ, ਉਹ ਨਵਾਂ ਲਿੰਕ ਭੇਜ ਸਕਦੇ ਹਨ।",

    financingAvailable: "ਵਿੱਤ ਸਹੂਲਤ",
    financingHeading: "ਮਹੀਨਾਵਾਰ ਭੁਗਤਾਨ",
    financingMonthly: (monthly) => `ਲਗਭਗ ${monthly} ਪ੍ਰਤੀ ਮਹੀਨਾ`,
    financingTermsLine: (months, apr) =>
      `${months} ਮਹੀਨਿਆਂ ਲਈ, ${apr} ਸਾਲਾਨਾ ਵਿਆਜ ਦਰ ਦੇ ਆਧਾਰ 'ਤੇ ਅੰਦਾਜ਼ਾ।`,
    financingEstimateNote: (company) =>
      `ਇਹ ਸਿਰਫ਼ ਇੱਕ ਅੰਦਾਜ਼ਾ ਹੈ, ${company} ਵੱਲੋਂ ਦੱਸੀਆਂ ਸ਼ਰਤਾਂ ਅਤੇ ਉੱਪਰਲੇ ਕੁੱਲ ਦੇ ਆਧਾਰ 'ਤੇ। ਅਸਲ ਵਿਆਜ ਦਰ, ਕਿਸ਼ਤ ਅਤੇ ਮਨਜ਼ੂਰੀ ਦੀ ਪੁਸ਼ਟੀ ਤੁਹਾਡੀ ਵਿੱਤ ਕੰਪਨੀ ਅਰਜ਼ੀ ਵੇਲੇ ਕਰਦੀ ਹੈ।`,
    financingCta: "ਵਿੱਤ ਵਿਕਲਪ ਵੇਖੋ",
    quoteQuestions: (company, phone) =>
      phone
        ? `ਸਵਾਲ? ਈਮੇਲ ਦਾ ਜਵਾਬ ਦਿਓ, ਜਾਂ ${company} ਨੂੰ ${phone} 'ਤੇ ਫ਼ੋਨ ਕਰੋ।`
        : `ਸਵਾਲ? ਈਮੇਲ ਦਾ ਜਵਾਬ ਦਿਓ, ਜਾਂ ${company} ਨੂੰ ਫ਼ੋਨ ਕਰੋ।`,

    accountFor: (name) => `${name} ਲਈ ਖਾਤਾ`,
    balanceOwing: "ਬਕਾਇਆ ਰਕਮ",
    nothingOutstanding: "ਕੁਝ ਵੀ ਬਕਾਇਆ ਨਹੀਂ। ਧੰਨਵਾਦ।",
    acrossInvoices: (n) => `${n} ਬਿੱਲਾਂ ਵਿੱਚ।`,
    invoicesHeading: "ਬਿੱਲ",
    quotesHeading: "ਹਵਾਲੇ",
    paidNote: (amount) => `${amount} ਅਦਾ ਕੀਤਾ`,
    dueNote: (date) => `${date} ਤੱਕ`,
    pay: (amount) => `${amount} ਭੁਗਤਾਨ ਕਰੋ`,
    paid: "ਅਦਾ ਕੀਤਾ",
    review: "ਵੇਖੋ",
    addToOwnQuote: "ਇਹ ਕੀਮਤ ਆਪਣੇ ਖੁਦ ਦੇ ਹਵਾਲੇ ਵਿੱਚ ਜੋੜੋ →",
    // Keyed by the QuoteStatus enum — see the note in the `en` block.
    quoteStatus: {
      draft: "ਡਰਾਫਟ",
      sent: "ਤੁਹਾਡੇ ਜਵਾਬ ਦੀ ਉਡੀਕ",
      accepted: "ਮਨਜ਼ੂਰ",
      declined: "ਇਨਕਾਰ ਕੀਤਾ",
    },
    paymentReceived:
      "ਭੁਗਤਾਨ ਮਿਲ ਗਿਆ — ਧੰਨਵਾਦ। ਹੇਠਾਂ ਦਿਖਣ ਵਿੱਚ ਇੱਕ ਮਿੰਟ ਲੱਗ ਸਕਦਾ ਹੈ।",
    // The demo pay screen (app/portal/[token]/demo-pay) — a demo company's
    // Pay button walks here instead of Stripe; no card is ever taken.
    demoPayBadge: "ਡੈਮੋ — ਕਿਸੇ ਕਾਰਡ ਤੋਂ ਪੈਸੇ ਨਹੀਂ ਕੱਟੇ ਜਾਂਦੇ",
    demoPayBody:
      "ਇਹ ਇੱਕ ਡੈਮੋ ਖਾਤਾ ਹੈ। ਹੇਠਾਂ ਵਾਲਾ ਬਟਨ ਬਿਲਕੁਲ ਉਹੀ ਦਿਖਾਉਂਦਾ ਹੈ ਜੋ ਗਾਹਕ ਭੁਗਤਾਨ ਤੋਂ ਬਾਅਦ ਵੇਖਦਾ ਹੈ — ਕੋਈ ਕਾਰਡ ਨਹੀਂ ਮੰਗਿਆ ਜਾਂਦਾ, ਕੁਝ ਨਹੀਂ ਕੱਟਿਆ ਜਾਂਦਾ ਅਤੇ ਕੋਈ ਪੈਸਾ ਨਹੀਂ ਜਾਂਦਾ।",
    demoPayButton: (amount) => amount + " ਦਾ ਡੈਮੋ ਭੁਗਤਾਨ ਪੂਰਾ ਕਰੋ",
    demoPayNothingOwed: "ਇਸ ਇਨਵੌਇਸ 'ਤੇ ਕੁਝ ਵੀ ਬਕਾਇਆ ਨਹੀਂ ਹੈ।",
    payCard: (amount) => `${amount} ਕਾਰਡ ਨਾਲ ਭਰੋ`,
    payChoice: {
      title: "ਤੁਸੀਂ ਕਿੰਨਾ ਭੁਗਤਾਨ ਕਰਨਾ ਚਾਹੁੰਦੇ ਹੋ?",
      requested: "ਮੰਗੀ ਗਈ ਰਕਮ",
      balance: "ਪੂਰਾ ਬਕਾਇਆ",
    },
    payBank: (amount) => `${amount} ਬੈਂਕ ਖਾਤੇ ਤੋਂ ਭਰੋ`,
    bankNote: "ਬੈਂਕ ਭੁਗਤਾਨ ਨੂੰ ਕਲੀਅਰ ਹੋਣ ਵਿੱਚ 3–5 ਕਾਰੋਬਾਰੀ ਦਿਨ ਲੱਗਦੇ ਹਨ। ਉਦੋਂ ਤੱਕ ਇਨਵੌਇਸ ਲੰਬਿਤ ਦਿਖਦਾ ਹੈ।",
    bankPendingBanner: "ਬੈਂਕ ਭੁਗਤਾਨ ਮਿਲ ਗਿਆ — ਇਸਨੂੰ ਕਲੀਅਰ ਹੋਣ ਵਿੱਚ 3–5 ਕਾਰੋਬਾਰੀ ਦਿਨ ਲੱਗਦੇ ਹਨ। ਉਸ ਤੋਂ ਬਾਅਦ ਇਨਵੌਇਸ ਭਰਿਆ ਹੋਇਆ ਦਿਖੇਗਾ।",
    bankPending: "ਬੈਂਕ ਭੁਗਤਾਨ ਲੰਬਿਤ",
    bankFailed: (reason) => `ਬੈਂਕ ਭੁਗਤਾਨ ਅਸਫਲ ਰਿਹਾ${reason ? ` — ${reason}` : ""}। ਤੁਸੀਂ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰ ਸਕਦੇ ਹੋ ਜਾਂ ਕਾਰਡ ਨਾਲ ਭਰ ਸਕਦੇ ਹੋ।`,
    bankOverCap: (max, amount) => `ਬੈਂਕ ਡੈਬਿਟ ਇੱਕ ਭੁਗਤਾਨ ਵਿੱਚ ${max} ਤੱਕ ਉਪਲਬਧ ਹੈ — ਇਹ ਇਨਵੌਇਸ ${amount} ਦਾ ਹੈ, ਇਸ ਲਈ ਸਿਰਫ਼ ਕਾਰਡ ਨਾਲ।`,
    cardFee: {
      notice: (pct) => `ਕ੍ਰੈਡਿਟ ਕਾਰਡ ਨਾਲ ਭੁਗਤਾਨ ਕਰਨ 'ਤੇ ${pct}% ਫੀਸ ਲੱਗਦੀ ਹੈ। ਡੈਬਿਟ ਅਤੇ ਪ੍ਰੀਪੇਡ ਕਾਰਡਾਂ 'ਤੇ ਕੋਈ ਫੀਸ ਨਹੀਂ।`,
      avoidDebit: "ਡੈਬਿਟ ਜਾਂ ਪ੍ਰੀਪੇਡ ਕਾਰਡ ਨਾਲ ਭੁਗਤਾਨ ਕਰ ਰਹੇ ਹੋ? ਕੋਈ ਫੀਸ ਨਹੀਂ ਜੁੜਦੀ — ਭੁਗਤਾਨ ਤੋਂ ਪਹਿਲਾਂ ਤੁਸੀਂ ਕੁੱਲ ਰਕਮ ਵੇਖੋਗੇ।",
      avoidAll: "ਡੈਬਿਟ ਜਾਂ ਪ੍ਰੀਪੇਡ ਕਾਰਡਾਂ ਲਈ, ਅਤੇ ਇਸ ਪੰਨੇ ਦੇ ਹੋਰ ਭੁਗਤਾਨ ਤਰੀਕਿਆਂ ਲਈ ਕੋਈ ਫੀਸ ਨਹੀਂ। ਭੁਗਤਾਨ ਤੋਂ ਪਹਿਲਾਂ ਤੁਸੀਂ ਕੁੱਲ ਰਕਮ ਵੇਖੋਗੇ।",
      formUnavailable: "ਕਾਰਡ ਫਾਰਮ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਪੰਨਾ ਰੀਫ੍ਰੈਸ਼ ਕਰੋ, ਜਾਂ ਭੁਗਤਾਨ ਦਾ ਕੋਈ ਹੋਰ ਤਰੀਕਾ ਵਰਤੋ।",
      continue: "ਜਾਰੀ ਰੱਖੋ",
      reenterCard: "ਆਪਣੇ ਕਾਰਡ ਦੇ ਵੇਰਵੇ ਜਾਂਚੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
      declined: "ਇਹ ਕਾਰਡ ਭੁਗਤਾਨ ਨਹੀਂ ਹੋਇਆ। ਕੁਝ ਵੀ ਨਹੀਂ ਕੱਟਿਆ ਗਿਆ — ਕੋਈ ਹੋਰ ਕਾਰਡ ਜਾਂ ਭੁਗਤਾਨ ਦਾ ਹੋਰ ਤਰੀਕਾ ਅਜ਼ਮਾਓ।",
      changed: "ਇਸ ਇਨਵੌਇਸ ਦੀ ਰਕਮ ਬਦਲ ਗਈ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਭੁਗਤਾਨ ਦੁਬਾਰਾ ਵੇਖੋ।",
      invoiceAmount: "ਇਨਵੌਇਸ ਦੀ ਰਕਮ",
      line: (pct) => `ਕ੍ਰੈਡਿਟ ਕਾਰਡ ਫੀਸ ${pct}%`,
      noFeeThisCard: "ਇਹ ਡੈਬਿਟ ਜਾਂ ਪ੍ਰੀਪੇਡ ਕਾਰਡ ਹੈ, ਇਸ ਲਈ ਕੋਈ ਕਾਰਡ ਫੀਸ ਨਹੀਂ ਜੁੜਦੀ।",
      noFeeThisPayment: "ਇਸ ਭੁਗਤਾਨ 'ਤੇ ਕੋਈ ਕਾਰਡ ਫੀਸ ਨਹੀਂ ਜੁੜਦੀ।",
      total: "ਕੁੱਲ ਭੁਗਤਾਨ",
      cardEnding: (brand, last4) => `${brand ? `${String(brand).toUpperCase()} ` : ""}ਕਾਰਡ, ਆਖ਼ਰੀ ਅੰਕ ${last4}`,
      noTax: "ਕ੍ਰੈਡਿਟ ਕਾਰਡ ਫੀਸ ਵੱਖਰੀ ਦਿਖਾਈ ਗਈ ਹੈ ਅਤੇ ਇਸ 'ਤੇ ਕੋਈ GST/HST ਨਹੀਂ ਲੱਗਦਾ।",
      differentCard: "ਕੋਈ ਹੋਰ ਕਾਰਡ ਵਰਤੋ",
      receiptLine: (pct, date) => `ਕ੍ਰੈਡਿਟ ਕਾਰਡ ਫੀਸ ${pct}%${date ? ` · ${date}` : ""}`,
      receiptReturned: (pct, date) => `ਕ੍ਰੈਡਿਟ ਕਾਰਡ ਫੀਸ ${pct}% ਵਾਪਸ ਕੀਤੀ${date ? ` · ${date}` : ""}`,
      payOverTimeWith: (names) => `ਕਿਸ਼ਤਾਂ ਵਿੱਚ ਭੁਗਤਾਨ ਕਰੋ (${names.join(" ਜਾਂ ")})`,
      payOverTimeNote: "ਕਿਸ਼ਤਾਂ ਵਿੱਚ ਭੁਗਤਾਨ ਕਰਨ 'ਤੇ ਕੋਈ ਕ੍ਰੈਡਿਟ ਕਾਰਡ ਫੀਸ ਨਹੀਂ। ਤੁਸੀਂ ਅਗਲੇ ਪੰਨੇ 'ਤੇ ਆਪਣੀ ਯੋਜਨਾ ਚੁਣੋਗੇ।",
    },
    paymentNotStarted: (company) => `ਇਹ ਭੁਗਤਾਨ ਸ਼ੁਰੂ ਨਹੀਂ ਹੋ ਸਕਿਆ — ਕਿਰਪਾ ਕਰਕੇ ਕਾਰਡ ਨਾਲ ਕੋਸ਼ਿਸ਼ ਕਰੋ ਜਾਂ ${company} ਨਾਲ ਸੰਪਰਕ ਕਰੋ।`,
    portalQuestions: (company, phone, email) =>
      `ਇਸ ਬਾਰੇ ਸਵਾਲ? ${company}${phone ? ` ਨੂੰ ${phone} 'ਤੇ` : ""}${email ? ` · ${email}` : ""} ਸੰਪਰਕ ਕਰੋ।`,

    backToAccount: "ਆਪਣੇ ਖਾਤੇ 'ਤੇ ਵਾਪਸ",
    due: "ਭੁਗਤਾਨ",
    wasDue: "ਭੁਗਤਾਨ ਸੀ",
    noItemisedBreakdown: "ਇਸ ਬਿੱਲ 'ਤੇ ਕੋਈ ਵੇਰਵਾ ਨਹੀਂ।",
    paidInFull: "ਪੂਰਾ ਅਦਾ ਕੀਤਾ",
    paidInFullThanks: "ਪੂਰਾ ਅਦਾ ਕੀਤਾ — ਧੰਨਵਾਦ",
    invoiceNotFound: "ਉਹ ਬਿੱਲ ਤੁਹਾਡੇ ਖਾਤੇ ਵਿੱਚ ਨਹੀਂ ਹੈ।",
    arrangePayment: "ਭੁਗਤਾਨ ਦਾ ਪ੍ਰਬੰਧ ਕਰਨ ਲਈ ਕਿਰਪਾ ਕਰਕੇ ਸਾਡੇ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।",
    acceptedMethods: (methods) => `ਸਵੀਕਾਰ: ${methods}।`,

    portal: {
      nextVisitKicker: "ਅਗਲੀ ਫੇਰੀ",
      planKicker: "ਤੁਹਾਡਾ ਪਲਾਨ",
      upcomingHeading: "ਆਉਣ ਵਾਲੀਆਂ ਫੇਰੀਆਂ",
      pastHeading: "ਪਿਛਲੀਆਂ ਫੇਰੀਆਂ",
      between: (from, to) => `${from} ਅਤੇ ${to} ਦੇ ਵਿਚਕਾਰ`,
      at: (time) => `${time} ਵਜੇ`,
      withCrew: (name) => `${name} ਨਾਲ`,
      typeVisit: "ਫੇਰੀ",
      typeReturn: "ਵਾਪਸੀ ਫੇਰੀ",
      typeAppointment: "ਮੁਲਾਕਾਤ",
      typeCall: "ਫ਼ੋਨ ਕਾਲ",
      typeVideo: "ਵੀਡੀਓ ਕਾਲ",
      frequency: {
        weekly: "ਹਰ ਹਫ਼ਤੇ",
        monthly: "ਹਰ ਮਹੀਨੇ",
        quarterly: "ਹਰ 3 ਮਹੀਨੇ",
        semiannual: "ਸਾਲ ਵਿੱਚ ਦੋ ਵਾਰ",
        annual: "ਸਾਲ ਵਿੱਚ ਇੱਕ ਵਾਰ",
      },
      perVisit: (amount) => `${amount} ਪ੍ਰਤੀ ਫੇਰੀ`,
      taxIncluded: "ਟੈਕਸ ਸਮੇਤ",
      memberDiscount: (pct) => `ਤੁਹਾਡੀ ${pct}% ਪਲਾਨ ਛੋਟ ਸ਼ਾਮਲ ਹੈ`,
      included: "ਕੀ ਸ਼ਾਮਲ ਹੈ",
      nextDates: "ਅਗਲੀਆਂ ਤਾਰੀਖਾਂ",
      endsOn: (date) => `ਪਲਾਨ ${date} ਤੱਕ ਚੱਲਦਾ ਹੈ`,
      visitsSold: (n) => `ਇਸ ਪਲਾਨ ਵਿੱਚ ${n} ਫੇਰੀਆਂ`,
      reschedule: "ਸਮਾਂ ਬਦਲਣ ਦੀ ਬੇਨਤੀ ਕਰੋ",
      skip: "ਇਹ ਫੇਰੀ ਛੱਡੋ",
      rescheduleQuestion: "ਤੁਹਾਡੇ ਲਈ ਕਿਹੜਾ ਸਮਾਂ ਬਿਹਤਰ ਹੈ?",
      skipQuestion: "ਕੁਝ ਅਜਿਹਾ ਜੋ ਸਾਨੂੰ ਪਤਾ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ? (ਵਿਕਲਪਿਕ)",
      requestPlaceholder: "ਉਦਾਹਰਨ ਲਈ: 20 ਤਾਰੀਖ ਤੋਂ ਬਾਅਦ ਕੋਈ ਵੀ ਹਫ਼ਤੇ ਦਾ ਦਿਨ",
      requestExplain: (company) => `${company} ਤੁਹਾਡੇ ਨਾਲ ਸੰਪਰਕ ਕਰੇਗਾ। ਉਨ੍ਹਾਂ ਦੀ ਪੁਸ਼ਟੀ ਤੱਕ ਕੁਝ ਨਹੀਂ ਬਦਲਦਾ।`,
      requestSend: "ਬੇਨਤੀ ਭੇਜੋ",
      cancel: "ਰੱਦ ਕਰੋ",
      requested: "ਬੇਨਤੀ ਭੇਜੀ ਗਈ",
      requestTooLate: "ਇਹ ਫੇਰੀ ਇੱਥੇ ਬਦਲਣ ਲਈ ਬਹੁਤ ਨੇੜੇ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਫ਼ੋਨ ਕਰੋ।",
      requestFailed: "ਤੁਹਾਡੀ ਬੇਨਤੀ ਨਹੀਂ ਭੇਜੀ ਜਾ ਸਕੀ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ ਜਾਂ ਫ਼ੋਨ ਕਰੋ।",
      callToChange: "ਇੱਕ ਦਿਨ ਤੋਂ ਘੱਟ ਬਾਕੀ। ਬਦਲਣ ਲਈ ਫ਼ੋਨ ਕਰੋ।",
      photoAlt: "ਇਸ ਫੇਰੀ ਦੀ ਫ਼ੋਟੋ",
      loginEmailSubject: (company) => `${company} ਨਾਲ ਤੁਹਾਡਾ ਖਾਤਾ`,
      loginEmailLabel: "ਤੁਹਾਡਾ ਖਾਤਾ",
      loginEmailGreeting: (first) => (first ? `ਸਤ ਸ੍ਰੀ ਅਕਾਲ ${first},` : "ਸਤ ਸ੍ਰੀ ਅਕਾਲ,"),
      loginEmailIntro: (company) => `ਇਹ ${company} ਨਾਲ ਤੁਹਾਡੇ ਖਾਤੇ ਦਾ ਲਿੰਕ ਹੈ: ਤੁਹਾਡੇ ਹਵਾਲੇ, ਇਨਵੌਇਸ, ਫੇਰੀਆਂ ਅਤੇ ਪਲਾਨ ਇੱਕ ਥਾਂ।`,
      loginEmailButton: "ਆਪਣਾ ਖਾਤਾ ਖੋਲ੍ਹੋ",
      loginEmailKeep: "ਇਹ ਲਿੰਕ ਸਿਰਫ਼ ਤੁਹਾਡੇ ਲਈ ਹੈ। ਇਸਨੂੰ ਕਿਸੇ ਨਾਲ ਸਾਂਝਾ ਨਾ ਕਰੋ, ਅਤੇ ਕਦੇ ਵੀ ਵਾਪਸ ਆਉਣ ਲਈ ਬੁੱਕਮਾਰਕ ਕਰ ਲਓ।",
      loginEmailIgnore: "ਜੇ ਤੁਸੀਂ ਇਹ ਲਿੰਕ ਨਹੀਂ ਮੰਗਿਆ, ਤਾਂ ਇਸ ਈਮੇਲ ਨੂੰ ਨਜ਼ਰਅੰਦਾਜ਼ ਕਰ ਸਕਦੇ ਹੋ। ਤੁਹਾਡੇ ਖਾਤੇ ਵਿੱਚ ਕੁਝ ਨਹੀਂ ਬਦਲਿਆ।",
      rescheduleSubject: (what, date) => `${date} ਵਾਲੀ ${what} ਬਦਲੋ`,
      skipSubject: (what, date) => `${date} ਵਾਲੀ ${what} ਛੱਡੋ`,
      requestNoMessage: "ਕੋਈ ਸੁਨੇਹਾ ਨਹੀਂ — ਕਿਰਪਾ ਕਰਕੇ ਕੋਈ ਹੋਰ ਤਾਰੀਖ ਸੁਝਾਓ।",
      maintenanceSubject: (plan) => `ਮੇਰੀ ਅਗਲੀ ਫੇਰੀ ਬੁੱਕ ਕਰੋ — ${plan}`,
      preferredLine: (when) => `ਮੇਰੇ ਲਈ ਠੀਕ ਸਮਾਂ: ${when}`,
      maintenanceNoNote: "ਕਿਰਪਾ ਕਰਕੇ ਮੇਰੀ ਅਗਲੀ ਸ਼ਾਮਲ ਫੇਰੀ ਲਈ ਤਾਰੀਖ ਸੁਝਾਓ।",
      ticketReplySubject: (subject) => `Re: ${subject}`,
      ticketReplyIntro: (who, subject) => `${who} ਨੇ “${subject}” ਬਾਰੇ ਜਵਾਬ ਦਿੱਤਾ:`,
      ticketReplyButton: "ਦੇਖੋ ਅਤੇ ਜਵਾਬ ਦਿਓ",
      ticketEmailLabel: "ਤੁਹਾਡੀ ਬੇਨਤੀ",
      tickets: {
        heading: "ਤੁਹਾਡੀਆਂ ਬੇਨਤੀਆਂ",
        reportIssue: "ਸਮੱਸਿਆ ਦੱਸੋ",
        requestWork: "ਕੰਮ ਦੀ ਬੇਨਤੀ ਕਰੋ",
        reportOnVisit: "ਸਮੱਸਿਆ ਦੱਸੋ",
        reportTitle: "ਸਮੱਸਿਆ ਦੱਸੋ",
        aboutVisit: (date) => `${date} ਦੀ ਫੇਰੀ ਬਾਰੇ`,
        typeLabel: "ਇਹ ਕਿਸ ਬਾਰੇ ਹੈ?",
        types: {
          repair: "ਕੁਝ ਠੀਕ ਕਰਨ ਵਾਲਾ ਹੈ",
          warranty: "ਵਾਰੰਟੀ ਦਾਅਵਾ",
          question: "ਇੱਕ ਸਵਾਲ",
          billing: "ਬਿਲਿੰਗ",
          reschedule: "ਤਾਰੀਖ ਬਦਲੋ",
          maintenance: "ਮੇਨਟੇਨੈਂਸ ਫੇਰੀ",
        },
        subjectLabel: "ਛੋਟਾ ਸਾਰ",
        bodyLabel: "ਸਾਨੂੰ ਦੱਸੋ ਕੀ ਹੋ ਰਿਹਾ ਹੈ",
        photosLabel: "ਫ਼ੋਟੋਆਂ (ਵਿਕਲਪਿਕ)",
        addPhoto: "ਫ਼ੋਟੋ ਜੋੜੋ",
        uploading: "ਅੱਪਲੋਡ ਹੋ ਰਿਹਾ ਹੈ…",
        uploadFailed: "ਉਹ ਫ਼ੋਟੋ ਅੱਪਲੋਡ ਨਹੀਂ ਹੋ ਸਕੀ।",
        send: "ਭੇਜੋ",
        cancel: "ਰੱਦ ਕਰੋ",
        sent: (company) => `ਭੇਜ ਦਿੱਤਾ। ${company} ਇੱਥੇ ਅਤੇ ਈਮੇਲ ਰਾਹੀਂ ਜਵਾਬ ਦੇਵੇਗਾ।`,
        failed: "ਭੇਜਿਆ ਨਹੀਂ ਜਾ ਸਕਿਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
        status: {
          open: "ਮਿਲ ਗਈ",
          in_progress: "ਜਾਰੀ ਹੈ",
          waiting_on_client: "ਤੁਹਾਡੀ ਉਡੀਕ ਹੈ",
          resolved: "ਹੱਲ ਹੋ ਗਈ",
          closed: "ਬੰਦ",
        },
        you: "ਤੁਸੀਂ",
        replyPlaceholder: "ਜਵਾਬ ਲਿਖੋ…",
        sendReply: "ਜਵਾਬ ਭੇਜੋ",
        closedNote: "ਇਹ ਬੇਨਤੀ ਬੰਦ ਹੈ। ਜੇ ਕੁਝ ਹੋਰ ਹੋਵੇ ਤਾਂ ਨਵੀਂ ਸਮੱਸਿਆ ਦੱਸੋ।",
        workTitle: "ਕੰਮ ਦੀ ਬੇਨਤੀ ਕਰੋ",
        workNewJob: "ਨਵਾਂ ਕੰਮ ਜਾਂ ਹਵਾਲਾ",
        workMaintenance: "ਮੇਨਟੇਨੈਂਸ ਫੇਰੀ",
        workService: "ਕਿਹੜੀ ਸੇਵਾ?",
        workServiceOther: "ਕੁਝ ਹੋਰ",
        workDescribe: "ਕੰਮ ਦਾ ਵੇਰਵਾ ਦਿਓ",
        workDates: "ਪਸੰਦੀਦਾ ਤਾਰੀਖਾਂ (ਵਿਕਲਪਿਕ)",
        workDatesPlaceholder: "ਉਦਾਹਰਨ ਲਈ: ਨਵੰਬਰ ਦੇ ਸ਼ੁਰੂ ਵਿੱਚ ਕੋਈ ਵੀ ਹਫ਼ਤੇ ਦਾ ਦਿਨ",
        workSent: (company) => `ਭੇਜ ਦਿੱਤਾ। ${company} ਪੁਸ਼ਟੀ ਲਈ ਤੁਹਾਡੇ ਨਾਲ ਸੰਪਰਕ ਕਰੇਗਾ। ਉਦੋਂ ਤੱਕ ਕੁਝ ਵੀ ਬੁੱਕ ਜਾਂ ਚਾਰਜ ਨਹੀਂ ਹੁੰਦਾ।`,
        workPlan: "ਕਿਹੜਾ ਪਲਾਨ?",
        workRemaining: (n) => `ਬਾਕੀ ਸ਼ਾਮਲ ਫੇਰੀਆਂ: ${n}`,
        workUntilCancelled: "ਫੇਰੀਆਂ ਪਲਾਨ ਖ਼ਤਮ ਹੋਣ ਤੱਕ ਜਾਰੀ ਰਹਿੰਦੀਆਂ ਹਨ",
        workWindow: "ਤੁਹਾਡੇ ਲਈ ਕਦੋਂ ਠੀਕ ਹੈ?",
        workWindowPlaceholder: "ਉਦਾਹਰਨ ਲਈ: ਸਵੇਰੇ, 10 ਤਾਰੀਖ ਵਾਲਾ ਹਫ਼ਤਾ",
        workNote: "ਕੁਝ ਹੋਰ? (ਵਿਕਲਪਿਕ)",
        workSetupIntro: (company) => `ਤੁਹਾਡੇ ਕੋਲ ਅਜੇ ਕੋਈ ਮੇਨਟੇਨੈਂਸ ਪਲਾਨ ਨਹੀਂ ਹੈ। ${company} ਨੂੰ ਦੱਸੋ ਕਿ ਤੁਸੀਂ ਕਿਸ ਚੀਜ਼ ਦੀ ਨਿਯਮਤ ਦੇਖਭਾਲ ਚਾਹੁੰਦੇ ਹੋ ਅਤੇ ਕਿੰਨੀ ਵਾਰ, ਉਹ ਵਿਕਲਪਾਂ ਨਾਲ ਜਵਾਬ ਦੇਣਗੇ।`,
        workSetupDescribe: "ਕਿਸ ਚੀਜ਼ ਦੀ ਦੇਖਭਾਲ ਕਰਨੀ ਹੈ, ਅਤੇ ਕਿੰਨੀ ਵਾਰ?",
        workConfirmNote: (company) => `${company} ਬੁੱਕ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਸਭ ਕੁਝ ਪੱਕਾ ਕਰਦਾ ਹੈ। ਇੱਥੋਂ ਕੁਝ ਵੀ ਤੈਅ ਜਾਂ ਚਾਰਜ ਨਹੀਂ ਹੁੰਦਾ।`,
      },
    },

    job: {
      kicker: "ਤੁਹਾਡਾ ਕੰਮ",
      dayOf: (day, total) => `ਦਿਨ ${day} / ${total}`,
      onSchedule: "ਸਮੇਂ ਸਿਰ",
      runningLate: "ਦੇਰੀ ਨਾਲ",
      finished: "ਪੂਰਾ ਹੋਇਆ",
      started: (date) => `${date} ਨੂੰ ਸ਼ੁਰੂ ਹੋਇਆ`,
      finishPlanned: (date) => `${date} ਨੂੰ ਪੂਰਾ ਹੋਣ ਦੀ ਯੋਜਨਾ`,
      datesToConfirm: "ਤਾਰੀਖਾਂ ਦੀ ਪੁਸ਼ਟੀ ਬਾਕੀ",
      done: "ਹੋ ਗਿਆ",
      inProgress: "ਚੱਲ ਰਿਹਾ",
      waitingOn: "ਇੰਤਜ਼ਾਰ ਵਿੱਚ",
      upNext: "ਅੱਗੇ",
      photos: (n) => (n === 1 ? "1 ਫੋਟੋ" : `${n} ਫੋਟੋਆਂ`),
      onSiteSince: (names, time) => `${names} ${time} ਤੋਂ ਸਾਈਟ 'ਤੇ`,
      photoAdded: (time) => `${time} ਨੂੰ ਫੋਟੋ ਜੋੜੀ ਗਈ`,
      today: "ਅੱਜ",
      waitingOnStep: (title) => `ਇੰਤਜ਼ਾਰ: ${title}`,
      waitingOnExternal: (reason) => `ਇੰਤਜ਼ਾਰ: ${reason}`,
      waitingOnApproval: (label) => `ਤਬਦੀਲੀ ਆਰਡਰ ${label} ਦੀ ਤੁਹਾਡੀ ਮਨਜ਼ੂਰੀ ਦਾ ਇੰਤਜ਼ਾਰ`,
      waitingOnYou: "ਤੁਹਾਡੀ ਉਡੀਕ",
      reviewAndSign: "ਵੇਖੋ ਅਤੇ ਦਸਤਖਤ ਕਰੋ",
      datesNote: "ਤਾਰੀਖਾਂ ਟੀਮ ਦੀ ਯੋਜਨਾ ਹਨ ਅਤੇ ਬਦਲ ਸਕਦੀਆਂ ਹਨ।",
      changesHeading: "ਤੁਹਾਡੀ ਮਨਜ਼ੂਰੀ ਦੀ ਉਡੀਕ ਵਿੱਚ ਤਬਦੀਲੀਆਂ",
      approvedChange: (label, date) => `${label} ${date} ਨੂੰ ਮਨਜ਼ੂਰ`,
      stepsDone: (done, total) => `${total} ਵਿੱਚੋਂ ${done} ਕਦਮ ਪੂਰੇ`,
    },

    changeOrder: {
      kicker: "ਤਬਦੀਲੀ ਆਰਡਰ",
      toQuote: (number) => `ਕੋਟ ${number} ਲਈ`,
      forClient: (name) => `${name} ਲਈ`,
      originalLine: "ਅਸਲ ਲਾਈਨ",
      theChange: "ਤਬਦੀਲੀ",
      photo: (when) => `ਫੋਟੋ · ${when}`,
      quoteTotalAsApproved: (date) => (date ? `${date} ਨੂੰ ਮਨਜ਼ੂਰ ਕੋਟ ਦਾ ਕੁੱਲ` : "ਮਨਜ਼ੂਰ ਕੋਟ ਦਾ ਕੁੱਲ"),
      priorChanges: "ਪਹਿਲਾਂ ਮਨਜ਼ੂਰ ਤਬਦੀਲੀਆਂ",
      thisChange: "ਇਹ ਤਬਦੀਲੀ",
      taxOnChange: (rate) => `ਤਬਦੀਲੀ 'ਤੇ ${rate} ਟੈਕਸ`,
      taxUnknown: "ਇਸ ਤਬਦੀਲੀ 'ਤੇ ਟੈਕਸ ਇੱਥੇ ਨਹੀਂ ਦਿਖਾਇਆ ਗਿਆ; ਤੁਹਾਡਾ ਇਨਵੌਇਸ ਇਸਨੂੰ ਕੋਟ ਦੀ ਦਰ 'ਤੇ ਦੱਸੇਗਾ।",
      newTotal: "ਨਵਾਂ ਕੁੱਲ",
      schedule: "ਸਮਾਂ-ਸਾਰਣੀ",
      finishMoves: (from, to, days) => `ਪੂਰਾ ਹੋਣ ਦੀ ਤਾਰੀਖ ${from} ਤੋਂ ${to} ਹੋ ਜਾਂਦੀ ਹੈ (${days})`,
      finishMovesBy: (days) => `ਪੂਰਾ ਹੋਣ ਦੀ ਤਾਰੀਖ ${days} ਅੱਗੇ ਜਾਂਦੀ ਹੈ`,
      days: (n) => `${n > 0 ? "+" : "−"}${Math.abs(n)} ਦਿਨ`,
      scheduleUnchanged: "ਸਮਾਂ-ਸਾਰਣੀ ਵਿੱਚ ਕੋਈ ਤਬਦੀਲੀ ਨਹੀਂ",
      consent: (amount, total) => `ਮੈਂ ਟੈਕਸ ਸਮੇਤ ${amount} ਦੀ ਇਸ ਤਬਦੀਲੀ ਨੂੰ ਮਨਜ਼ੂਰੀ ਦਿੰਦਾ/ਦਿੰਦੀ ਹਾਂ, ਜਿਸ ਨਾਲ ਨਵਾਂ ਕੁੱਲ ${total} ਬਣਦਾ ਹੈ।`,
      consentSchedule: (days) => ` ਮੈਂ ਸਮਾਂ-ਸਾਰਣੀ ਦੀ ਤਬਦੀਲੀ (${days}) ਨੂੰ ਵੀ ਮਨਜ਼ੂਰੀ ਦਿੰਦਾ/ਦਿੰਦੀ ਹਾਂ।`,
      approveAndSign: "ਮਨਜ਼ੂਰ ਕਰੋ ਅਤੇ ਦਸਤਖਤ ਕਰੋ",
      askQuestion: "ਸਵਾਲ ਪੁੱਛੋ",
      footer: (company, phone) => `ਤੁਹਾਡੇ ਵੱਲੋਂ ਦਸਤਖਤ ਕੀਤਾ ਅਸਲ ਕੋਟ ਨਹੀਂ ਬਦਲਦਾ; ਇਹ ਜੋੜ ਉਸ ਵਿੱਚ ਸ਼ਾਮਲ ਹੁੰਦਾ ਹੈ। ਸਵਾਲ? ਸੁਨੇਹੇ ਦਾ ਜਵਾਬ ਦਿਓ ਜਾਂ ${company} ਨੂੰ${phone ? ` ${phone} 'ਤੇ` : ""} ਕਾਲ ਕਰੋ।`,
      approvedTitle: "ਮਨਜ਼ੂਰ — ਧੰਨਵਾਦ",
      approvedBody: (company) => `${company} ਕੋਲ ਤੁਹਾਡੀ ਦਸਤਖਤ ਕੀਤੀ ਮਨਜ਼ੂਰੀ ਹੈ ਅਤੇ ਉਹ ਤਬਦੀਲੀ 'ਤੇ ਕੰਮ ਜਾਰੀ ਰੱਖਣਗੇ।`,
      approvedOn: (date) => `${date} ਨੂੰ ਮਨਜ਼ੂਰ।`,
      withdrawnTitle: "ਇਹ ਤਬਦੀਲੀ ਵਾਪਸ ਲੈ ਲਈ ਗਈ",
      withdrawnBody: (company) => `${company} ਨੇ ਇਹ ਤਬਦੀਲੀ ਆਰਡਰ ਵਾਪਸ ਲੈ ਲਿਆ। ਤੁਹਾਡੇ ਕੋਟ ਵਿੱਚ ਕੁਝ ਨਹੀਂ ਬਦਲਦਾ।`,
      notFound: "ਇਹ ਲਿੰਕ ਸਹੀ ਨਹੀਂ ਹੈ।",
      notFoundBody: "ਜਿਸ ਕੰਪਨੀ ਨਾਲ ਤੁਸੀਂ ਕੰਮ ਕਰ ਰਹੇ ਹੋ ਉਸ ਨਾਲ ਸੰਪਰਕ ਕਰੋ, ਉਹ ਨਵਾਂ ਭੇਜ ਸਕਦੇ ਹਨ।",
      signFailed: "ਤੁਹਾਡੀ ਮਨਜ਼ੂਰੀ ਹੁਣੇ ਦਰਜ ਨਹੀਂ ਹੋ ਸਕੀ। ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
      emailSubject: (label, company) => `${company} ਵੱਲੋਂ ${label} — ਕਿਰਪਾ ਕਰਕੇ ਵੇਖੋ ਅਤੇ ਦਸਤਖਤ ਕਰੋ`,
      emailIntro: (name, label, number) => `ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ${name}, ਤੁਹਾਡੇ ਕੰਮ ਵਿੱਚ ਇੱਕ ਤਬਦੀਲੀ (${label}${number ? `, ਕੋਟ ${number}` : ""}) ਹੈ ਜਿਸ ਲਈ ਕੰਮ ਜਾਰੀ ਰੱਖਣ ਤੋਂ ਪਹਿਲਾਂ ਤੁਹਾਡੀ ਮਨਜ਼ੂਰੀ ਚਾਹੀਦੀ ਹੈ।`,
      emailButton: "ਵੇਖੋ ਅਤੇ ਦਸਤਖਤ ਕਰੋ",
      emailFooter: "ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਦਸਤਖਤ ਨਹੀਂ ਕਰਦੇ, ਤੁਹਾਡੇ ਕੋਟ ਜਾਂ ਇਨਵੌਇਸ ਵਿੱਚ ਕੁਝ ਨਹੀਂ ਬਦਲਦਾ।",
      smsText: (company, label, url) => `${company}: ਤੁਹਾਡੇ ਕੰਮ ਲਈ ਤਬਦੀਲੀ ਆਰਡਰ ${label} ਨੂੰ ਤੁਹਾਡੀ ਮਨਜ਼ੂਰੀ ਚਾਹੀਦੀ ਹੈ — ਇੱਥੇ ਵੇਖੋ ਅਤੇ ਦਸਤਖਤ ਕਰੋ: ${url}`,
      payNow: (amount) => `ਹੁਣੇ ${amount} ਦਾ ਭੁਗਤਾਨ ਕਰੋ`,
      payNowHint: "ਇਸ ਤਬਦੀਲੀ ਦਾ ਤੁਹਾਡਾ ਇਨਵੌਇਸ ਖੋਲ੍ਹਦਾ ਹੈ, ਜਿੱਥੇ ਤੁਸੀਂ ਔਨਲਾਈਨ ਭੁਗਤਾਨ ਕਰ ਸਕਦੇ ਹੋ।",
      payFailed: "ਇਸ ਵੇਲੇ ਭੁਗਤਾਨ ਪੰਨਾ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕਿਆ। ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
      paidNote: "ਇਸ ਤਬਦੀਲੀ ਦਾ ਭੁਗਤਾਨ ਹੋ ਚੁੱਕਾ ਹੈ। ਧੰਨਵਾਦ।",
      onInvoiceNote: (number) => `ਇਹ ਤਬਦੀਲੀ ਤੁਹਾਡੇ ਇਨਵੌਇਸ ${number} ਵਿੱਚ ਹੈ।`,
      viewInvoice: (number) => `ਇਨਵੌਇਸ ${number} ਦੇਖੋ`,
    },

    funnel: {
      unavailable: "ਇਹ ਪੰਨਾ ਇਸ ਵੇਲੇ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।",
      progress: (n, total) => `${total} ਵਿੱਚੋਂ ਕਦਮ ${n}`,
      getStarted: "ਸ਼ੁਰੂ ਕਰੋ",
      submit: "ਭੇਜੋ",
      thanks: "ਧੰਨਵਾਦ!",
      estimateFailed: "ਇਸ ਵੇਲੇ ਇਸਦਾ ਹਿਸਾਬ ਨਹੀਂ ਲਗਾਇਆ ਜਾ ਸਕਿਆ।",
      minimumApplied: "ਇਹ ਕੰਮ ਸਾਡੀ ਘੱਟੋ-ਘੱਟ ਕੀਮਤ ਤੋਂ ਘੱਟ ਹੈ, ਇਸ ਲਈ ਘੱਟੋ-ਘੱਟ ਕੀਮਤ ਲਾਗੂ ਹੁੰਦੀ ਹੈ।",
      estimateNote: (company) =>
        `ਇਹ ਤੁਹਾਡੇ ਦਿੱਤੇ ਵੇਰਵਿਆਂ ਤੋਂ ਬਣਿਆ ਅਨੁਮਾਨ ਹੈ, ਅੰਤਿਮ ਕੋਟ ਨਹੀਂ। ਕੁਝ ਵੀ ਪੱਕਾ ਹੋਣ ਤੋਂ ਪਹਿਲਾਂ ${company} ਇਸਦੀ ਪੁਸ਼ਟੀ ਕਰੇਗਾ।`,
      perVisit: "ਪ੍ਰਤੀ ਫੇਰੀ",
      errEmail: "ਇਹ ਈਮੇਲ ਪਤਾ ਠੀਕ ਨਹੀਂ ਲੱਗਦਾ। ਇਸਨੂੰ ਜਾਂਚੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
    },

    selfQuote: {
      documentWord: "ਬੇਨਤੀ",
      eyebrow: "ਹਵਾਲਾ ਮੰਗੋ",
      languageLabel: "ਭਾਸ਼ਾ",

      step1Title: "ਅਸੀਂ ਕਿਸ ਵਿੱਚ ਮਦਦ ਕਰ ਸਕਦੇ ਹਾਂ?",
      step1Hint: "ਸਭ ਤੋਂ ਨੇੜੇ ਦਾ ਚੁਣੋ — ਵੇਰਵੇ ਅਸੀਂ ਸੰਭਾਲ ਲਵਾਂਗੇ।",
      noServices: (phone) =>
        `ਇਸ ਕੰਪਨੀ ਨੇ ਹਾਲੇ ਆਪਣੀਆਂ ਸੇਵਾਵਾਂ ਸੈੱਟ ਨਹੀਂ ਕੀਤੀਆਂ। ਸਿੱਧਾ ਉਨ੍ਹਾਂ ਨਾਲ ਸੰਪਰਕ ਕਰੋ${phone ? ` ${phone} ਉੱਤੇ` : ""}।`,

      step2Hint: "ਲਗਭਗ ਅੰਕੜੇ ਵੀ ਠੀਕ ਹਨ — ਇੱਥੇ ਕੁਝ ਵੀ ਪੱਕਾ ਨਹੀਂ ਹੈ।",
      designKitchen: "ਖੁਦ ਬਣਾਉਣਾ ਚਾਹੁੰਦੇ ਹੋ? ਆਪਣੀ ਰਸੋਈ ਖੁਦ ਡਿਜ਼ਾਈਨ ਕਰੋ ਤੇ ਸਾਨੂੰ ਲੇਆਉਟ ਭੇਜੋ →",
      timelineLabel: "ਤੁਸੀਂ ਕਦੋਂ ਸ਼ੁਰੂ ਕਰਨਾ ਚਾਹੁੰਦੇ ਹੋ?",
      timelineAsap: "ਜਿੰਨੀ ਛੇਤੀ ਹੋ ਸਕੇ",
      timeline2Weeks: "2 ਹਫ਼ਤਿਆਂ ਦੇ ਅੰਦਰ",
      timeline1To3Months: "ਅਗਲੇ 1–3 ਮਹੀਨਿਆਂ ਵਿੱਚ",
      timelineExploring: "ਹਾਲੇ ਸਿਰਫ਼ ਪਤਾ ਕਰ ਰਿਹਾ/ਰਹੀ ਹਾਂ",
      budgetLabel: "ਲਗਭਗ ਬਜਟ?",
      optional: "(ਚੋਣਵਾਂ)",
      budgetUnder: (s) => `${s}1,000 ਤੋਂ ਘੱਟ`,
      budgetLow: (s) => `${s}1,000 – ${s}5,000`,
      budgetMid: (s) => `${s}5,000 – ${s}15,000`,
      budgetHigh: (s) => `${s}15,000 ਤੋਂ ਵੱਧ`,
      budgetUnsure: "ਹਾਲੇ ਪੱਕਾ ਨਹੀਂ",
      notesLabel: "ਹੋਰ ਕੁਝ ਜੋ ਸਾਨੂੰ ਪਤਾ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ?",
      notesPlaceholder: "ਫ਼ੋਟੋਆਂ, ਸਮਾਂ, ਪਹੁੰਚ, ਕੋਈ ਵੀ ਖ਼ਾਸ ਗੱਲ…",
      continueCta: "ਅੱਗੇ",

      step3Title: "ਅਸੀਂ ਇਹ ਕਿੱਥੇ ਭੇਜੀਏ?",
      step3Hint: "ਈਮੇਲ ਜਾਂ ਫ਼ੋਨ ਵਿੱਚੋਂ ਇੱਕ ਹੀ ਕਾਫ਼ੀ ਹੈ।",
      namePlaceholder: "ਤੁਹਾਡਾ ਨਾਮ",
      emailPlaceholder: "ਈਮੇਲ",
      phonePlaceholder: "ਫ਼ੋਨ",
      addressPlaceholder: "ਕੰਮ ਕਿੱਥੇ ਹੈ?",
      errAddress: "ਕਿਰਪਾ ਕਰਕੇ ਕੰਮ ਦਾ ਪਤਾ ਦੱਸੋ।",

      uploadLabel: "ਫ਼ੋਟੋਆਂ, ਵੀਡੀਓ ਜਾਂ PDF ਪਲਾਨ ਜੋੜੋ",
      uploadHint:
        "ਇੱਕ ਫ਼ੋਟੋ, ਛੋਟਾ ਕਲਿੱਪ ਜਾਂ ਤੁਹਾਡਾ PDF ਪਲਾਨ ਸਾਨੂੰ ਸਹੀ ਕੀਮਤ ਦੱਸਣ ਵਿੱਚ ਮਦਦ ਕਰਦਾ ਹੈ।",
      uploadDocumentFallback: "PDF ਪਲਾਨ",
      uploadBusy: "ਅੱਪਲੋਡ ਹੋ ਰਿਹਾ ਹੈ…",
      uploadLimit: (n) => `ਤੁਸੀਂ ${n} ਤੱਕ ਫਾਈਲਾਂ ਨੱਥੀ ਕਰ ਸਕਦੇ ਹੋ।`,
      uploadFailed:
        "ਅੱਪਲੋਡ ਅਸਫਲ — ਆਪਣਾ ਕੁਨੈਕਸ਼ਨ ਜਾਂਚੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
      uploadRejected: "ਉਹ ਫਾਈਲ ਅੱਪਲੋਡ ਨਹੀਂ ਹੋ ਸਕੀ।",
      uploadTooLarge: (size, limit) => `ਉਹ ਫਾਈਲ ${size} ਦੀ ਹੈ — ਇੱਕ ਵਾਰ ਵਿੱਚ ਵੱਧ ਤੋਂ ਵੱਧ ${limit} ਭੇਜੀ ਜਾ ਸਕਦੀ ਹੈ। ਫੋਟੋ ਛੋਟੇ ਆਕਾਰ ਵਿੱਚ ਲਓ, ਜਾਂ ਇਸਦਾ ਆਕਾਰ ਘਟਾ ਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।`,
      uploadInICloud:
        "ਉਹ ਫ਼ੋਟੋ ਹਾਲੇ iCloud ਵਿੱਚ ਹੈ, ਇਸ ਲਈ ਫ਼ੋਨ ਕੋਲ ਦੇਣ ਲਈ ਕੁਝ ਨਹੀਂ ਸੀ। ਪਹਿਲਾਂ ਇਸਨੂੰ Photos ਵਿੱਚ ਖੋਲ੍ਹੋ ਤਾਂ ਜੋ ਇਹ ਡਾਊਨਲੋਡ ਹੋ ਜਾਵੇ, ਫੇਰ ਦੁਬਾਰਾ ਜੋੜੋ।",
      uploadWrongType:
        "ਉਹ ਫਾਈਲ ਨਾ ਫ਼ੋਟੋ ਹੈ, ਨਾ ਵੀਡੀਓ ਅਤੇ ਨਾ ਹੀ PDF ਜੋ ਅਸੀਂ ਲੈ ਸਕਦੇ ਹਾਂ। JPEG, PNG, HEIC, MP4, MOV ਜਾਂ PDF ਜੋੜੋ।",
      uploadStalled:
        "ਅੱਪਲੋਡ ਰੁਕ ਗਿਆ — ਸ਼ਾਇਦ ਸਿਗਨਲ ਟੁੱਟ ਗਿਆ ਹੈ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ, ਅਤੇ ਜੇ ਫੇਰ ਰੁਕੇ ਤਾਂ ਜਿੱਥੇ ਸਿਗਨਲ ਵੱਧ ਹੈ ਉੱਥੇ ਜਾਓ।",
      uploadClipTooLong: (size, limit) =>
        `ਉਹ ਵੀਡੀਓ ${size} ਦੀ ਹੈ — ਇੱਕ ਵਾਰ ਵਿੱਚ ਵੱਧ ਤੋਂ ਵੱਧ ${limit} ਭੇਜੀ ਜਾ ਸਕਦੀ ਹੈ। ਛੋਟੀ ਵੀਡੀਓ ਭੇਜੋ, ਜਾਂ ਪਹਿਲਾਂ ਫ਼ੋਨ 'ਤੇ ਇਸਨੂੰ ਕੱਟੋ।`,
      uploadSkipped: (details, uploaded) =>
        uploaded > 0
          ? `${details} ${pluralForm("pa", uploaded, {
              one: `ਬਾਕੀ ${uploaded} ਫਾਈਲ ਅੱਪਲੋਡ ਹੋ ਗਈ।`,
              other: `ਬਾਕੀ ${uploaded} ਫਾਈਲਾਂ ਅੱਪਲੋਡ ਹੋ ਗਈਆਂ।`,
            })}`
          : details,
      uploadLimits: (photoLimit, clipLimit, count) =>
        `ਫ਼ੋਟੋਆਂ ${photoLimit} ਤੱਕ, ਵੀਡੀਓ ${clipLimit} ਤੱਕ (1080p ਵਿੱਚ ਲਗਭਗ 90 ਸਕਿੰਟ, 4K ਵਿੱਚ 15), ਇੱਕ ਵਾਰ ਵਿੱਚ ${count}।`,
      uploadRemove: "ਹਟਾਓ",
      back: "ਪਿੱਛੇ",
      sendCta: "ਮੇਰੀ ਬੇਨਤੀ ਭੇਜੋ",
      noObligation: (company) =>
        `ਕੋਈ ਪਾਬੰਦੀ ਨਹੀਂ। ${company} ਕੀਮਤ ਨਾਲ ਤੁਹਾਡੇ ਕੋਲ ਵਾਪਸ ਆਵੇਗੀ।`,

      errName: "ਕਿਰਪਾ ਕਰਕੇ ਸਾਨੂੰ ਆਪਣਾ ਨਾਮ ਦੱਸੋ।",
      errContact: "ਜਵਾਬ ਦੇਣ ਲਈ ਇੱਕ ਈਮੇਲ ਜਾਂ ਫ਼ੋਨ ਨੰਬਰ ਸ਼ਾਮਲ ਕਰੋ।",
      errSend: "ਤੁਹਾਡੀ ਬੇਨਤੀ ਭੇਜੀ ਨਹੀਂ ਜਾ ਸਕੀ।",
      linkInvalid: "ਇਹ ਲਿੰਕ ਵੈਧ ਨਹੀਂ ਹੈ।",
      linkInvalidHint: "ਲਿੰਕ ਦੀ ਜਾਂਚ ਕਰੋ, ਜਾਂ ਸਿੱਧਾ ਕੰਪਨੀ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।",

      confirmTitle: "ਬੇਨਤੀ ਮਿਲ ਗਈ",
      confirmIntro: (company) =>
        `${company} ਕੋਲ ਹੇਠਾਂ ਦਿੱਤਾ ਸਭ ਕੁਝ ਹੈ ਅਤੇ ਉਹ ਕੀਮਤ ਨਾਲ ਸੰਪਰਕ ਕਰਨਗੇ।`,
      requestedHeading: "ਤੁਸੀਂ ਕੀ ਮੰਗਿਆ",
      nextHeading: "ਅੱਗੇ ਕੀ ਹੋਵੇਗਾ",
      next1Title: "ਉਹ ਇਸਨੂੰ ਪੜ੍ਹਨਗੇ",
      next1Body:
        "ਤੁਹਾਡੇ ਜਵਾਬ ਤੁਰੰਤ ਕੰਪਨੀ ਕੋਲ ਪਹੁੰਚ ਜਾਂਦੇ ਹਨ, ਨਾਲ ਹੀ ਜੋ ਕੁਝ ਤੁਸੀਂ ਨੱਥੀ ਕੀਤਾ।",
      next2Title: "ਉਹ ਕੀਮਤ ਲਾਉਣਗੇ",
      next2Body:
        "ਇੱਕ ਵਿਅਕਤੀ ਤੁਹਾਡੇ ਕੰਮ ਦੀ ਅਸਲ ਲਾਗਤ ਕੱਢਦਾ ਹੈ — ਇੱਥੇ ਕੁਝ ਵੀ ਆਪਣੇ ਆਪ ਕੀਮਤ ਨਹੀਂ ਲਾਈ ਗਈ।",
      next3Title: "ਤੁਹਾਨੂੰ ਹਵਾਲਾ ਮਿਲੇਗਾ",
      next3Body:
        "ਇਹ ਇੱਕ ਦਸਤਾਵੇਜ਼ ਵਜੋਂ ਆਉਂਦਾ ਹੈ ਜਿਸਨੂੰ ਤੁਸੀਂ ਪੜ੍ਹ, ਪੁੱਛ ਅਤੇ ਮਨਜ਼ੂਰ ਕਰ ਸਕਦੇ ਹੋ। ਉਸ ਤੋਂ ਪਹਿਲਾਂ ਕੁਝ ਤੈਅ ਨਹੀਂ ਹੁੰਦਾ।",
      estimateLabel: "ਅਨੁਮਾਨਿਤ ਦਾਇਰਾ",
      beforeTax: "ਟੈਕਸ ਤੋਂ ਪਹਿਲਾਂ",
      gatedNote:
        "ਹਾਲੇ ਕੋਈ ਕੀਮਤ ਨਹੀਂ ਦਿਖਾਈ ਗਈ — ਇਸ ਬੇਨਤੀ ਦੀ ਕੀਮਤ ਨਹੀਂ ਲਾਈ ਗਈ। ਇਹ ਜਾਣ-ਬੁੱਝ ਕੇ ਹੈ: ਜੋ ਅੰਕੜਾ ਤੁਹਾਨੂੰ ਮਿਲੇਗਾ, ਉਸ ਪਿੱਛੇ ਇੱਕ ਵਿਅਕਤੀ ਖੜ੍ਹਾ ਹੋਵੇਗਾ।",
      submittedLabel: "ਭੇਜੀ ਗਈ",
      copySentTo: (email) => `ਇੱਕ ਕਾਪੀ ${email} ਉੱਤੇ ਭੇਜੀ ਜਾ ਰਹੀ ਹੈ।`,
      callInstead: "ਹੋਰ ਛੇਤੀ ਚਾਹੀਦਾ ਹੈ?",
      // The in-person visit offered under the confirmation. Only rendered when
      // the company can actually take a booking — see lib/booking/canBookVisit.js.
      bookVisitTitle: "ਕੀ ਤੁਸੀਂ ਚਾਹੁੰਦੇ ਹੋ ਕਿ ਅਸੀਂ ਆ ਕੇ ਦੇਖੀਏ?",
      bookVisitBody:
        "ਘਰ ਆ ਕੇ ਦੇਖਣ ਦਾ ਸਮਾਂ ਬੁੱਕ ਕਰੋ — ਅਸੀਂ ਮੌਕੇ 'ਤੇ ਕੀਮਤ ਪੱਕੀ ਕਰਾਂਗੇ।",
      bookVisitCta: "ਵਿਜ਼ਿਟ ਬੁੱਕ ਕਰੋ",

      emailSubject: (company) => `${company} ਨੂੰ ਤੁਹਾਡੀ ਬੇਨਤੀ`,
      emailIntro: (company) =>
        `ਧੰਨਵਾਦ — ${company} ਕੋਲ ਤੁਹਾਡੀ ਬੇਨਤੀ ਪਹੁੰਚ ਗਈ ਹੈ। ਤੁਹਾਡੇ ਰਿਕਾਰਡ ਲਈ, ਤੁਸੀਂ ਜੋ ਭੇਜਿਆ ਉਹ ਇਹ ਹੈ।`,
    },

    visit: {
      eyebrow: "ਤੁਹਾਡੀ ਮੁਲਾਕਾਤ",
      loadFailed: "ਅਸੀਂ ਤੁਹਾਡੀ ਮੁਲਾਕਾਤ ਲੋਡ ਨਹੀਂ ਕਰ ਸਕੇ।",
      loadFailedHint:
        "ਆਪਣੀ ਈਮੇਲ ਵਿੱਚ ਦਿੱਤਾ ਲਿੰਕ ਦੁਬਾਰਾ ਵੇਖੋ, ਜਾਂ ਕੰਪਨੀ ਨਾਲ ਸਿੱਧਾ ਸੰਪਰਕ ਕਰੋ।",

      aboutEstimate: (number) => `ਤੁਹਾਡੇ ਹਵਾਲੇ ${number} ਬਾਰੇ`,

      whenLabel: "ਕਦੋਂ",
      whereLabel: "ਕਿੱਥੇ",
      modeVisit: "ਅਸੀਂ ਤੁਹਾਡੇ ਕੋਲ ਆ ਰਹੇ ਹਾਂ",
      modeCall: "ਫ਼ੋਨ ਕਾਲ — ਅਸੀਂ ਤੁਹਾਨੂੰ ਫ਼ੋਨ ਕਰਾਂਗੇ",
      modeVideo: "ਵੀਡੀਓ ਕਾਲ — ਅਸੀਂ ਈਮੇਲ ਰਾਹੀਂ ਲਿੰਕ ਭੇਜਾਂਗੇ",
      addressUnknown: "ਪਤਾ ਬਾਅਦ ਵਿੱਚ ਪੱਕਾ ਕੀਤਾ ਜਾਵੇਗਾ",
      depositPaid: (amount) => `${amount} ਪੇਸ਼ਗੀ ਅਦਾ ਕੀਤੀ ਗਈ`,

      changeHeading: "ਕੁਝ ਬਦਲਣਾ ਹੈ?",
      rescheduleCta: "ਸਮਾਂ ਬਦਲੋ",
      cancelCta: "ਇਹ ਮੁਲਾਕਾਤ ਰੱਦ ਕਰੋ",

      cannotCancelled: "ਇਹ ਮੁਲਾਕਾਤ ਪਹਿਲਾਂ ਹੀ ਰੱਦ ਹੋ ਚੁੱਕੀ ਹੈ।",
      cannotHappened: "ਇਹ ਮੁਲਾਕਾਤ ਪਹਿਲਾਂ ਹੀ ਹੋ ਚੁੱਕੀ ਹੈ।",
      cannotAwaitingPayment:
        "ਇਹ ਮੁਲਾਕਾਤ ਹਾਲੇ ਪੱਕੀ ਨਹੀਂ ਹੋਈ — ਭੁਗਤਾਨ ਪੂਰਾ ਨਹੀਂ ਹੋਇਆ।",
      cannotNotFound: "ਇਹ ਲਿੰਕ ਕਿਸੇ ਮੁਲਾਕਾਤ ਨਾਲ ਮੇਲ ਨਹੀਂ ਖਾਂਦਾ।",
      cannotTooLate: (notice, company) =>
        `${company} ਘੱਟੋ-ਘੱਟ ${notice} ਪਹਿਲਾਂ ਦੱਸਣ ਲਈ ਕਹਿੰਦੇ ਹਨ, ਇਸ ਲਈ ਇਹ ਮੁਲਾਕਾਤ ਹੁਣ ਇੱਥੋਂ ਨਹੀਂ ਬਦਲੀ ਜਾ ਸਕਦੀ।`,
      cannotTooLateNoNotice: (company) =>
        `ਹੁਣ ਤੁਹਾਡੀ ਮੁਲਾਕਾਤ ਇੰਨੀ ਨੇੜੇ ਹੈ ਕਿ ${company} ਇੱਥੋਂ ਤਬਦੀਲੀ ਨਹੀਂ ਲੈ ਸਕਦੇ।`,
      noticeHours: (n) => (n === 1 ? "1 ਘੰਟਾ" : `${n} ਘੰਟੇ`),
      callInstead: (company, phone) =>
        phone
          ? `${company} ਨੂੰ ${phone} 'ਤੇ ਫ਼ੋਨ ਕਰੋ — ਉਹ ਹਾਲੇ ਵੀ ਤੁਹਾਡੇ ਲਈ ਸਮਾਂ ਬਦਲ ਸਕਦੇ ਹਨ।`
          : `${company} ਨਾਲ ਸੰਪਰਕ ਕਰੋ — ਉਹ ਹਾਲੇ ਵੀ ਤੁਹਾਡੇ ਲਈ ਸਮਾਂ ਬਦਲ ਸਕਦੇ ਹਨ।`,

      refundYes: (amount) =>
        `ਤੁਹਾਡੀ ${amount} ਪੇਸ਼ਗੀ ਉਸੇ ਕਾਰਡ 'ਤੇ ਵਾਪਸ ਕੀਤੀ ਜਾਵੇਗੀ ਜਿਸ ਨਾਲ ਤੁਸੀਂ ਭੁਗਤਾਨ ਕੀਤਾ ਸੀ।`,
      refundNo: (amount) =>
        `ਤੁਹਾਡੀ ${amount} ਪੇਸ਼ਗੀ ਆਪਣੇ ਆਪ ਵਾਪਸ ਨਹੀਂ ਹੁੰਦੀ — ਇਸ ਬਾਰੇ ਉਨ੍ਹਾਂ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।`,
      refundAlready: (amount) =>
        `ਤੁਹਾਡੀ ${amount} ਪੇਸ਼ਗੀ ਪਹਿਲਾਂ ਹੀ ਵਾਪਸ ਕਰ ਦਿੱਤੀ ਗਈ ਹੈ।`,

      cancelConfirmTitle: "ਇਹ ਮੁਲਾਕਾਤ ਰੱਦ ਕਰਨੀ ਹੈ?",
      cancelConfirmBody: (company) =>
        `${company} ਨੂੰ ਤੁਰੰਤ ਦੱਸ ਦਿੱਤਾ ਜਾਵੇਗਾ ਅਤੇ ਤੁਹਾਡਾ ਸਮਾਂ ਖਾਲੀ ਹੋ ਜਾਵੇਗਾ।`,
      yesCancel: "ਹਾਂ, ਰੱਦ ਕਰੋ",
      keepIt: "ਮੇਰੀ ਮੁਲਾਕਾਤ ਰਹਿਣ ਦਿਓ",
      cancelledTitle: "ਮੁਲਾਕਾਤ ਰੱਦ ਕੀਤੀ ਗਈ",
      cancelledBody: (company) =>
        `${company} ਨੂੰ ਦੱਸ ਦਿੱਤਾ ਗਿਆ ਹੈ। ਜੇ ਇਹ ਗਲਤੀ ਸੀ, ਤਾਂ ਉਨ੍ਹਾਂ ਨਾਲ ਸੰਪਰਕ ਕਰੋ ਅਤੇ ਉਹ ਤੁਹਾਨੂੰ ਹੋਰ ਸਮਾਂ ਦੇ ਦੇਣਗੇ।`,
      cancelledRefunded: (amount) =>
        `ਤੁਹਾਡੀ ${amount} ਪੇਸ਼ਗੀ ਵਾਪਸ ਆ ਰਹੀ ਹੈ। ਸਟੇਟਮੈਂਟ 'ਤੇ ਦਿਸਣ ਵਿੱਚ ਕੁਝ ਦਿਨ ਲੱਗ ਸਕਦੇ ਹਨ।`,

      rescheduleTitle: "ਨਵਾਂ ਸਮਾਂ ਚੁਣੋ",
      rescheduleKeep: "ਮੌਜੂਦਾ ਸਮਾਂ ਹੀ ਰੱਖੋ",
      findingTimes: "ਸਮਾਂ ਲੱਭ ਰਹੇ ਹਾਂ…",
      timesFailed: "ਅਸੀਂ ਇਸ ਵੇਲੇ ਉਪਲਬਧ ਸਮੇਂ ਲੋਡ ਨਹੀਂ ਕਰ ਸਕੇ।",
      pickADay: "ਸਮੇਂ ਵੇਖਣ ਲਈ ਇੱਕ ਦਿਨ ਚੁਣੋ।",
      morning: "ਸਵੇਰ",
      afternoon: "ਦੁਪਹਿਰ",
      evening: "ਸ਼ਾਮ",
      nothingThisMonth: "ਇਸ ਮਹੀਨੇ ਕੁਝ ਵੀ ਖਾਲੀ ਨਹੀਂ।",
      tryNextMonth: "ਅਗਲਾ ਮਹੀਨਾ ਵੇਖੋ",
      prevMonth: "ਪਿਛਲਾ ਮਹੀਨਾ",
      nextMonth: "ਅਗਲਾ ਮਹੀਨਾ",
      confirmNewTime: "ਮੇਰੀ ਮੁਲਾਕਾਤ ਇੱਥੇ ਕਰੋ",
      movedTitle: "ਤੁਹਾਡੀ ਮੁਲਾਕਾਤ ਬਦਲ ਦਿੱਤੀ ਗਈ",
      movedBody: (company) =>
        `${company} ਨੂੰ ਦੱਸ ਦਿੱਤਾ ਗਿਆ ਹੈ, ਅਤੇ ਨਵੀਂ ਪੁਸ਼ਟੀ ਤੁਹਾਨੂੰ ਭੇਜੀ ਜਾ ਰਹੀ ਹੈ।`,

      questions: (company, phone) =>
        phone
          ? `ਸਵਾਲ? ${company} ਨੂੰ ${phone} 'ਤੇ ਫ਼ੋਨ ਕਰੋ।`
          : `ਸਵਾਲ? ${company} ਨਾਲ ਸੰਪਰਕ ਕਰੋ।`,

      slotTaken: "ਇਹ ਸਮਾਂ ਹੁਣੇ ਕਿਸੇ ਹੋਰ ਨੇ ਲੈ ਲਿਆ ਹੈ। ਕੋਈ ਹੋਰ ਚੁਣੋ।",
      travelNext: "ਟੀਮ ਪਿਛਲੀ ਜਾਂ ਅਗਲੀ ਮੁਲਾਕਾਤ ਤੋਂ ਉਸ ਸਮੇਂ ਤੱਕ ਨਹੀਂ ਪਹੁੰਚ ਸਕਦੀ। ਅਗਲਾ ਸੰਭਵ ਸਮਾਂ ਹੇਠਾਂ ਚੁਣਿਆ ਗਿਆ ਹੈ — ਜੇ ਠੀਕ ਲੱਗੇ ਤਾਂ ਇਸਦੀ ਪੁਸ਼ਟੀ ਕਰੋ।",
      travelNone: "ਟੀਮ ਪਿਛਲੀ ਜਾਂ ਅਗਲੀ ਮੁਲਾਕਾਤ ਤੋਂ ਉਸ ਸਮੇਂ ਤੱਕ ਨਹੀਂ ਪਹੁੰਚ ਸਕਦੀ। ਕੋਈ ਹੋਰ ਸਮਾਂ ਚੁਣੋ।",
      tooSoon:
        "ਇਹ ਸਮਾਂ ਉਨ੍ਹਾਂ ਨੂੰ ਕਾਫ਼ੀ ਪਹਿਲਾਂ ਨਹੀਂ ਦੱਸਦਾ। ਕੋਈ ਬਾਅਦ ਵਾਲਾ ਸਮਾਂ ਚੁਣੋ।",
      refundFailed:
        "ਅਸੀਂ ਇਸ ਵੇਲੇ ਤੁਹਾਡੀ ਪੇਸ਼ਗੀ ਵਾਪਸ ਨਹੀਂ ਕਰ ਸਕੇ, ਇਸ ਲਈ ਕੁਝ ਵੀ ਰੱਦ ਨਹੀਂ ਕੀਤਾ ਗਿਆ। ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ, ਜਾਂ ਉਨ੍ਹਾਂ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।",
    },
  },

  tl: {
    // "See the property" on /q/[token] — app/components/StreetViewPeek.js.
    streetView: { see: "Tingnan ang property", hide: "Itago", openInMaps: "Buksan sa Google Maps", frameTitle: "Street View ng property" },
    portalDocumentsHeading: "Mga dokumento",

    proposal: {
      contents: "Nilalaman",
      yourProject: "Ang iyong proyekto",
      aboutUs: "Tungkol sa amin",
      beforeAfter: "Bago at pagkatapos",
      importantDocuments: "Mahahalagang dokumento",
      testimonials: "Mga testimonya",
      services: "Mga serbisyo",
      scopeOfWork: "Saklaw ng trabaho",
      priceByArea: "Presyo bawat bahagi",
      quoteTotal: "Kabuuan ng quote",
      acceptQuote: "Tanggapin ang quote",
      day: (n) => `Araw ${n}`,
      crewOf: (n) => `Crew na ${n}`,
      halfDay: "Kalahating araw",
      paintLine: (products, coats) =>
        products && coats ? `Pintura: ${products} · ${coats}` : products ? `Pintura: ${products}` : coats,
      coats: (n) => (n === 1 ? "1 patong" : `${n} patong`),
      viewDocument: "Tingnan ang dokumento →",
      before: "Bago",
      after: "Pagkatapos",
      recentWork: "Kamakailang trabaho",
      compareHint: "I-drag ang handle para ihambing.",
      documentsHeading: "Mga sertipiko at dokumento",
      whatClientsSaid: "Ang sinabi ng mga kliyente",
      whatElseWeDo: "Ano pa ang ginagawa namin",
      watchVideo: "Panoorin ang aming intro video",
      teamPhotoAlt: "Ang aming team",
    },
    // ── /estimate-report/[token] — the instant estimate as a proposal ─────
    // The same presentation as the quote, with the RANGE where the prices
    // would be (app/estimate-report/[token]/ReportView.js).
    rangeProposal: {
      yourEstimate: "Ang iyong estimate",
      estimateWord: "Estimate",
      estimatedRange: "Tinatayang saklaw",
      subjectToVisit: "Estimate — depende sa pagbisita sa lugar",
      rangeFor: (option) => `Para sa: ${option}`,
      rangeNote: (company) => `Batay sa mga detalyeng ibinigay mo. Kinukumpirma ng ${company} ang huling presyo matapos makita ang trabaho nang personal — walang pinal hangga't hindi mo inaaprubahan ang isang quote.`,
      noRange: (company) => `Kukumpirmahin ng ${company} ang iyong presyo matapos ang pagbisita sa lugar.`,
      whatHappensNext: "Ano ang susunod",
      bookVisit: "I-book ang pagbisita sa lugar",
      talkToUs: "Kausapin kami",
    },
    waiverKicker: "Pagkilala sa proyekto",
    waiverAttachedTo: (ref) => `Nakakabit sa ${ref}`,
    waiverIntro: "Basahin ang bawat seksyon at lagyan ng tsek na naiintindihan mo ito. Ang paglagda ay nasa dulo.",
    waiverAcknowledgements: "Mga pagkilala",
    waiverSign: "Lumagda",
    waiverAcknowledged: (n, total) => `${n} sa ${total} ang kinilala`,
    signWaiver: "Lagdaan ang pagkilala",
    waiverTickRemaining: (n) =>
      n === 1 ? "Lagyan ng tsek ang natitirang pagkilala para makalagda." : `Lagyan ng tsek ang natitirang ${n} pagkilala para makalagda.`,
    waiverConsent: "Sumasang-ayon ako na ang paglagda dito ay ang aking elektronikong lagda at nabasa ko at sinasang-ayunan ang pagkilalang ito sa proyekto.",
    waiverSignedTitle: "Nalagdaan ang pagkilala — salamat",
    waiverSignedBody: (company) => `Ipinadala sa iyo ang kopya at naitala sa ${nameThenStop(company)}`,
    waiverSignedOn: (date) => `Nilagdaan ${date}`,
    waiverSignedBy: (name, date) => `Nilagdaan ni ${name} noong ${date}`,
    waiverAfterNote: "Kapag nalagdaan, ipapadala sa iyo ang kopya na may petsa, iyong pangalan at bawat pagkilala, at itatala sa trabahong ito. Hiwalay na nilalagdaan ang quote.",
    waiverRequiredBeforeApprove: "Pakilagdaan muna ang pagkilala sa proyekto bago aprubahan ang quote na ito.",
    waiverCopyIntro: (company) => `Nakakabit ang iyong nilagdaang kopya ng pagkilala sa proyekto para sa ${nameThenStop(company)}`,
    waiverLinkIntro: (company, title) => `May dokumento ang ${company} na babasahin at lalagdaan mo: "${title}". Isang minuto lang.`,
    waiverOpen: "Basahin at kumpirmahin",
    approveThisQuote: "Aprubahan ang quote na ito",
    decline: "Tanggihan",
    whatsIncluded: "Ano ang kasama",
    whatCouldChange: "Ano ang maaaring magbago sa presyong ito",
    termsExplained: "Ang mga termino sa quote na ito, ipinaliwanag",
    optionalExtras: "Mga opsyonal na dagdag",
    extrasTickHint:
      "Lagyan ng tsek ang gusto ninyong idagdag. Nag-a-update ang kabuuan habang pinipili — walang sisingilin hangga't hindi ninyo ito inaaprubahan.",
    extrasChosen: "Napili nang aprubahan ang quote na ito.",
    includesOptionalExtras: "Kasama ang mga opsyonal na dagdag",
    payOfflineHint: "Magbabayad ka sa e-transfer o tseke sa halip na card.",
    howTheWorkRuns: "Paano isasagawa ang trabaho",
    paymentTerms: "Mga tuntunin ng pagbabayad",
    yourFullName: "Buong pangalan ninyo",
    typeYourName: "I-type ang pangalan ninyo",
    signature: "Lagda",
    signatureConsent: (total) =>
      `Sang-ayon ako na ang paglagda dito ay aking elektronikong lagda at nag-aapruba sa quote na ito para sa ${total}.`,
    approveConfirm: (total) => `Aprubahan ang quote na ito para sa ${total}?`,
    declineConfirm: "Tanggihan ang quote na ito?",
    approveSubExtras: (extras) =>
      `Kasama ang ${extras} na opsyonal na dagdag. Ito ang senyales para magpatuloy sila.`,
    approveSubPlain: "Ito ang senyales para magpatuloy sila.",
    declineSub: "Maaari kayong humingi ng binagong quote anumang oras.",
    yesApprove: "Oo, aprubahan",
    yesDecline: "Oo, tanggihan",
    goBack: "Bumalik",
    approvedTitle: "Naaprubahan — salamat",
    approvedBody: (company) =>
      `Naabisuhan na ang ${company} at makikipag-ugnayan sila tungkol sa mga susunod na hakbang.`,
    declinedTitle: "Tinanggihan ang quote",
    declinedBody: (company) =>
      `Naabisuhan na ang ${nameThenStop(company)} Kung nagkamali, tawagan sila.`,
    expiredTitle: "Nag-expire na ang quote na ito",
    expiredBody: (company) =>
      `Makipag-ugnayan sa ${company} para sa napapanahong presyo.`,
    approvedCopyIntro: (company) =>
      `Salamat sa pag-apruba ng inyong quote sa ${nameThenStop(company)} May nakalakip na kopya para sa inyong tala.`,
    approvedScheduling: (company) =>
      company ? `Makikipag-ugnayan sa inyo ang ${company} para iiskedyul ang trabaho.` : "Makikipag-ugnayan kami sa inyo para iiskedyul ang trabaho.",
    approvedViewQuote: "Tingnan ang inyong naaprubahang quote",
    measuredAt: (address) => `Sinukat sa: ${address}`,
    genericError: "May nangyaring mali. Subukan muli.",
    connectionLost: "Hindi namin ma-load ang iyong quote.",
    connectionLostHint:
      "Maaaring nawalan ka ng signal. Suriin ang iyong koneksyon at subukan muli — walang naipadala.",
    tryAgain: "Subukan muli",
    linkInvalidHint:
      "Makipag-ugnayan sa kompanyang nagpadala nito at makakapagpadala sila ng bagong link.",

    financingAvailable: "Financing",
    financingHeading: "Buwanang bayad",
    financingMonthly: (monthly) => `Humigit-kumulang ${monthly} kada buwan`,
    financingTermsLine: (months, apr) =>
      `Tantiya sa loob ng ${months} buwan sa ${apr} na APR.`,
    financingEstimateNote: (company) =>
      `Tantiya lamang ito, batay sa mga tuntuning ibinigay ng ${company} at sa kabuuang nasa itaas. Ang aktwal na rate, hulog at pag-apruba ay kinukumpirma ng inyong financing provider kapag nag-apply kayo.`,
    financingCta: "Tingnan ang mga opsyon sa financing",
    quoteQuestions: (company, phone) =>
      phone
        ? `May tanong? I-reply ang email, o tawagan ang ${company} sa ${phone}.`
        : `May tanong? I-reply ang email, o tawagan ang ${nameThenStop(company)}`,

    accountFor: (name) => `Account ni ${name}`,
    balanceOwing: "Natitirang babayaran",
    nothingOutstanding: "Walang natitira. Salamat.",
    acrossInvoices: (n) => `Sa ${n} na invoice.`,
    invoicesHeading: "Mga invoice",
    quotesHeading: "Mga quote",
    paidNote: (amount) => `${amount} bayad na`,
    dueNote: (date) => `dapat bayaran ${date}`,
    pay: (amount) => `Magbayad ng ${amount}`,
    paid: "Bayad na",
    review: "Tingnan",
    addToOwnQuote: "Idagdag ang presyong ito sa sarili ninyong quote →",
    // Keyed by the QuoteStatus enum — see the note in the `en` block.
    quoteStatus: {
      draft: "Draft",
      sent: "Hinihintay ang sagot ninyo",
      accepted: "Naaprubahan",
      declined: "Tinanggihan",
    },
    paymentReceived:
      "Natanggap ang bayad — salamat. Maaaring tumagal ng isang minuto bago lumabas sa ibaba.",
    // The demo pay screen (app/portal/[token]/demo-pay) — a demo company's
    // Pay button walks here instead of Stripe; no card is ever taken.
    demoPayBadge: "Demo — walang card na sisingilin",
    demoPayBody:
      "Isa itong demo account. Ipinapakita ng button sa ibaba kung ano mismo ang nakikita ng customer pagkatapos magbayad — walang hinihinging card, walang sinisingil at walang perang gumagalaw.",
    demoPayButton: (amount) => "Tapusin ang demo na bayad na " + amount,
    demoPayNothingOwed: "Walang dapat bayaran sa invoice na ito.",
    payCard: (amount) => `Magbayad ng ${amount} gamit ang card`,
    payChoice: {
      title: "Magkano ang gusto mong bayaran?",
      requested: "Halagang hiniling",
      balance: "Ang buong balanse",
    },
    payBank: (amount) => `Magbayad ng ${amount} mula sa bank account`,
    bankNote: "Ang bayad mula sa bangko ay tumatagal ng 3–5 araw ng negosyo bago ma-clear. Hanggang doon, lalabas na pending ang invoice.",
    bankPendingBanner: "Natanggap ang bayad mula sa bangko — tumatagal ito ng 3–5 araw ng negosyo bago ma-clear. Lalabas na bayad na ang invoice pagkatapos.",
    bankPending: "Pending ang bayad mula sa bangko",
    bankFailed: (reason) => `Hindi natuloy ang bayad mula sa bangko${reason ? ` — ${reason}` : ""}. Maaari mong subukan muli o magbayad gamit ang card.`,
    bankOverCap: (max, amount) => `Ang bank debit ay hanggang ${max} lang bawat bayad — ${amount} ang invoice na ito, kaya card lang.`,
    cardFee: {
      notice: (pct) => `May ${pct}% na bayad kapag nagbayad gamit ang credit card. Walang bayad ang debit at prepaid card.`,
      avoidDebit: "Magbabayad gamit ang debit o prepaid card? Walang idadagdag na bayad — makikita mo ang kabuuan bago magbayad.",
      avoidAll: "Walang bayad para sa debit o prepaid card, o sa iba pang paraan ng pagbabayad sa pahinang ito. Makikita mo ang kabuuan bago magbayad.",
      formUnavailable: "Hindi ma-load ang form ng card. I-refresh ang pahina, o gumamit ng ibang paraan ng pagbabayad.",
      continue: "Magpatuloy",
      reenterCard: "Pakisuri ang mga detalye ng iyong card at subukang muli.",
      declined: "Hindi natuloy ang bayad gamit ang card na ito. Walang siningil — subukan ang ibang card o ibang paraan ng pagbabayad.",
      changed: "Nagbago ang halaga ng invoice na ito. Pakisuring muli ang bayad.",
      invoiceAmount: "Halaga ng invoice",
      line: (pct) => `Bayad sa credit card ${pct}%`,
      noFeeThisCard: "Debit o prepaid card ito, kaya walang idinagdag na bayad sa card.",
      noFeeThisPayment: "Walang idinagdag na bayad sa card sa pagbabayad na ito.",
      total: "Kabuuang babayaran",
      cardEnding: (brand, last4) => `${brand ? `${String(brand).toUpperCase()} ` : ""}card na nagtatapos sa ${last4}`,
      noTax: "Hiwalay na ipinapakita ang bayad sa credit card at walang GST/HST dito.",
      differentCard: "Gumamit ng ibang card",
      receiptLine: (pct, date) => `Bayad sa credit card ${pct}%${date ? ` · ${date}` : ""}`,
      receiptReturned: (pct, date) => `Ibinalik ang bayad sa credit card ${pct}%${date ? ` · ${date}` : ""}`,
      payOverTimeWith: (names) => `Magbayad nang hulugan (${names.join(" o ")})`,
      payOverTimeNote: "Walang bayarin sa credit card kapag nagbayad ka nang hulugan. Pipili ka ng plano sa susunod na pahina.",
    },
    paymentNotStarted: (company) => `Hindi masimulan ang bayad na ito — subukan gamit ang card, o makipag-ugnayan sa ${nameThenStop(company)}`,
    portalQuestions: (company, phone, email) =>
      `May tanong tungkol dito? Makipag-ugnayan sa ${nameThenStop(company, phone ? ` sa ${phone}` : "", email ? ` · ${email}` : "")}`,

    backToAccount: "Bumalik sa account ninyo",
    due: "Dapat bayaran",
    wasDue: "Dapat sana",
    noItemisedBreakdown: "Walang detalyadong breakdown sa invoice na ito.",
    paidInFull: "Bayad nang buo",
    paidInFullThanks: "Bayad nang buo — salamat",
    invoiceNotFound: "Wala ang invoice na iyon sa account ninyo.",
    arrangePayment: "Makipag-ugnayan po sa amin para maayos ang bayad.",
    acceptedMethods: (methods) => `Tinatanggap: ${methods}.`,

    portal: {
      nextVisitKicker: "Susunod na pagbisita",
      planKicker: "Ang iyong plan",
      upcomingHeading: "Mga paparating na pagbisita",
      pastHeading: "Mga nakaraang pagbisita",
      between: (from, to) => `sa pagitan ng ${from} at ${to}`,
      at: (time) => `nang ${time}`,
      withCrew: (name) => `kasama si ${name}`,
      typeVisit: "Pagbisita",
      typeReturn: "Balik-pagbisita",
      typeAppointment: "Appointment",
      typeCall: "Tawag sa telepono",
      typeVideo: "Video call",
      frequency: {
        weekly: "Bawat linggo",
        monthly: "Bawat buwan",
        quarterly: "Bawat 3 buwan",
        semiannual: "Dalawang beses sa isang taon",
        annual: "Isang beses sa isang taon",
      },
      perVisit: (amount) => `${amount} bawat pagbisita`,
      taxIncluded: "kasama ang buwis",
      memberDiscount: (pct) => `Kasama ang iyong ${pct}% na diskwento sa plan`,
      included: "Ano ang kasama",
      nextDates: "Mga susunod na petsa",
      endsOn: (date) => `Tatagal ang plan hanggang ${date}`,
      visitsSold: (n) => (n === 1 ? "1 pagbisita sa plan na ito" : `${n} pagbisita sa plan na ito`),
      reschedule: "Humiling na ilipat ang petsa",
      skip: "Laktawan ang pagbisitang ito",
      rescheduleQuestion: "Ano ang mas angkop para sa iyo?",
      skipQuestion: "May dapat ba kaming malaman? (opsyonal)",
      requestPlaceholder: "Halimbawa: kahit anong araw ng linggo pagkatapos ng ika-20",
      requestExplain: (company) => `Babalikan ka ng ${nameThenStop(company)} Walang magbabago hangga't hindi nila kinukumpirma.`,
      requestSend: "Ipadala ang kahilingan",
      cancel: "Kanselahin",
      requested: "Naipadala ang kahilingan",
      requestTooLate: "Masyadong malapit na ang pagbisitang ito para baguhin dito. Pakitawagan na lang.",
      requestFailed: "Hindi naipadala ang iyong kahilingan. Subukan muli, o tumawag.",
      callToChange: "Wala nang isang araw. Tumawag para baguhin ito.",
      photoAlt: "Litrato mula sa pagbisitang ito",
      loginEmailSubject: (company) => `Ang iyong account sa ${company}`,
      loginEmailLabel: "Ang iyong account",
      loginEmailGreeting: (first) => (first ? `Hi ${first},` : "Hello,"),
      loginEmailIntro: (company) => `Narito ang link sa iyong account sa ${company}: ang iyong mga quote, invoice, pagbisita at plan sa iisang lugar.`,
      loginEmailButton: "Buksan ang iyong account",
      loginEmailKeep: "Personal sa iyo ang link na ito. Huwag itong ibahagi, at i-bookmark ito para makabalik anumang oras.",
      loginEmailIgnore: "Kung hindi mo hiniling ang link na ito, maaari mong balewalain ang email na ito. Walang nagbago sa iyong account.",
      rescheduleSubject: (what, date) => `Ilipat ang ${what} sa ${date}`,
      skipSubject: (what, date) => `Laktawan ang ${what} sa ${date}`,
      requestNoMessage: "Walang mensahe — pakimungkahi ng ibang petsa.",
      maintenanceSubject: (plan) => `I-book ang susunod kong pagbisita — ${plan}`,
      preferredLine: (when) => `Angkop sa akin: ${when}`,
      maintenanceNoNote: "Pakimungkahi ng petsa para sa susunod kong kasamang pagbisita.",
      ticketReplySubject: (subject) => `Re: ${subject}`,
      ticketReplyIntro: (who, subject) => `Sumagot si ${who} tungkol sa “${subject}”:`,
      ticketReplyButton: "Tingnan at sumagot",
      ticketEmailLabel: "Ang iyong kahilingan",
      tickets: {
        heading: "Ang iyong mga kahilingan",
        reportIssue: "Mag-ulat ng problema",
        requestWork: "Humiling ng trabaho",
        reportOnVisit: "Mag-ulat ng problema",
        reportTitle: "Mag-ulat ng problema",
        aboutVisit: (date) => `Tungkol sa pagbisita noong ${date}`,
        typeLabel: "Tungkol saan ito?",
        types: {
          repair: "May kailangang ayusin",
          warranty: "Claim sa warranty",
          question: "Isang tanong",
          billing: "Singil",
          reschedule: "Baguhin ang petsa",
          maintenance: "Pagbisita sa maintenance",
        },
        subjectLabel: "Maikling buod",
        bodyLabel: "Sabihin sa amin ang nangyayari",
        photosLabel: "Mga litrato (opsyonal)",
        addPhoto: "Magdagdag ng litrato",
        uploading: "Ina-upload…",
        uploadFailed: "Hindi ma-upload ang litratong iyon.",
        send: "Ipadala",
        cancel: "Kanselahin",
        sent: (company) => `Naipadala. Sasagot ang ${company} dito at sa email.`,
        failed: "Hindi naipadala. Pakisubukan muli.",
        status: {
          open: "Natanggap",
          in_progress: "Ginagawa na",
          waiting_on_client: "Hinihintay ka",
          resolved: "Nalutas",
          closed: "Sarado",
        },
        you: "Ikaw",
        replyPlaceholder: "Sumulat ng sagot…",
        sendReply: "Ipadala ang sagot",
        closedNote: "Sarado na ang kahilingang ito. Mag-ulat ng bagong problema kung may iba pang lumitaw.",
        workTitle: "Humiling ng trabaho",
        workNewJob: "Bagong trabaho o quote",
        workMaintenance: "Pagbisita sa maintenance",
        workService: "Aling serbisyo?",
        workServiceOther: "Iba pa",
        workDescribe: "Ilarawan ang trabaho",
        workDates: "Gustong petsa (opsyonal)",
        workDatesPlaceholder: "Halimbawa: kahit anong araw ng linggo sa unang bahagi ng Nobyembre",
        workSent: (company) => `Naipadala. Babalikan ka ng ${company} para kumpirmahin. Walang naka-book o nasisingil hangga't hindi nila ginagawa.`,
        workPlan: "Aling plan?",
        workRemaining: (n) => (n === 1 ? "1 kasamang pagbisita ang natitira" : `${n} kasamang pagbisita ang natitira`),
        workUntilCancelled: "Tuloy ang mga pagbisita hanggang matapos ang plan",
        workWindow: "Kailan angkop sa iyo?",
        workWindowPlaceholder: "Halimbawa: umaga, sa linggo ng ika-10",
        workNote: "May iba pa? (opsyonal)",
        workSetupIntro: (company) => `Wala ka pang maintenance plan. Sabihin sa ${company} kung ano ang gusto mong regular na alagaan at gaano kadalas, at babalikan ka nila ng mga opsyon.`,
        workSetupDescribe: "Ano ang dapat alagaan, at gaano kadalas?",
        workConfirmNote: (company) => `Kinukumpirma ng ${company} ang lahat bago mag-book. Walang naiiskedyul o nasisingil mula rito.`,
      },
    },

    job: {
      kicker: "Ang trabaho mo",
      dayOf: (day, total) => `Araw ${day} ng ${total}`,
      onSchedule: "nasa iskedyul",
      runningLate: "nahuhuli",
      finished: "Tapos na",
      started: (date) => `Nagsimula ${date}`,
      finishPlanned: (date) => `Planong matapos ${date}`,
      datesToConfirm: "Kukumpirmahin pa ang mga petsa",
      done: "Tapos",
      inProgress: "Ginagawa",
      waitingOn: "Naghihintay sa",
      upNext: "Susunod",
      photos: (n) => (n === 1 ? "1 larawan" : `${n} larawan`),
      onSiteSince: (names, time) => `${names} nasa site mula ${time}`,
      photoAdded: (time) => `Nagdagdag ng larawan ${time}`,
      today: "Ngayon",
      waitingOnStep: (title) => `Naghihintay sa: ${title}`,
      waitingOnExternal: (reason) => `Naghihintay sa: ${reason}`,
      waitingOnApproval: (label) => `Naghihintay sa pag-apruba mo ng change order ${label}`,
      waitingOnYou: "Naghihintay sa iyo",
      reviewAndSign: "Suriin at pirmahan",
      datesNote: "Ang mga petsa ay plano ng crew at maaaring magbago.",
      changesHeading: "Mga pagbabagong naghihintay ng pag-apruba mo",
      approvedChange: (label, date) => `${label} inaprubahan ${date}`,
      stepsDone: (done, total) => `${done} sa ${total} hakbang ang tapos`,
    },

    changeOrder: {
      kicker: "Change order",
      toQuote: (number) => `sa quote ${number}`,
      forClient: (name) => `Para kay ${name}`,
      originalLine: "Orihinal na linya",
      theChange: "Ang pagbabago",
      photo: (when) => `Larawan · ${when}`,
      quoteTotalAsApproved: (date) => (date ? `Kabuuan ng quote na inaprubahan ${date}` : "Kabuuan ng inaprubahang quote"),
      priorChanges: "Mga pagbabagong naaprubahan na",
      thisChange: "Ang pagbabagong ito",
      taxOnChange: (rate) => `${rate} buwis sa pagbabago`,
      taxUnknown: "Hindi ipinapakita rito ang buwis sa pagbabagong ito; isasaad ito ng invoice mo sa rate ng quote.",
      newTotal: "Bagong kabuuan",
      schedule: "Iskedyul",
      finishMoves: (from, to, days) => `Lilipat ang pagtatapos mula ${from} papuntang ${to} (${days})`,
      finishMovesBy: (days) => `Lilipat ang pagtatapos nang ${days}`,
      days: (n) => (n === 1 || n === -1 ? `${n > 0 ? "+" : "−"}1 araw` : `${n > 0 ? "+" : "−"}${Math.abs(n)} araw`),
      scheduleUnchanged: "Walang pagbabago sa iskedyul",
      consent: (amount, total) => `Inaaprubahan ko ang pagbabagong ito sa halagang ${amount} kasama ang buwis, kaya ang bagong kabuuan ay ${total}.`,
      consentSchedule: (days) => ` Inaaprubahan ko rin ang pagbabago sa iskedyul (${days}).`,
      approveAndSign: "Aprubahan at pirmahan",
      askQuestion: "Magtanong",
      footer: (company, phone) => `Hindi nagbabago ang orihinal na quote na pinirmahan mo; idinaragdag dito ang addendum na ito. May tanong? Sumagot sa text, o tumawag sa ${nameThenStop(company, phone ? ` sa ${phone}` : "")}`,
      approvedTitle: "Naaprubahan — salamat",
      approvedBody: (company) => `Natanggap ng ${company} ang pirmado mong pag-apruba at itutuloy ang pagbabago.`,
      approvedOn: (date) => `Naaprubahan ${date}.`,
      withdrawnTitle: "Binawi ang pagbabagong ito",
      withdrawnBody: (company) => `Binawi ng ${company} ang change order na ito. Walang nagbabago sa quote mo.`,
      notFound: "Hindi wasto ang link na ito.",
      notFoundBody: "Makipag-ugnayan sa kumpanyang katrabaho mo at makakapagpadala sila ng bago.",
      signFailed: "Hindi naitala ang pag-apruba mo ngayon. Subukan ulit maya-maya.",
      emailSubject: (label, company) => `${label} mula sa ${company} — pakisuri at pirmahan`,
      emailIntro: (name, label, number) => `Hi ${name}, may pagbabago sa trabaho mo (${label}${number ? `, quote ${number}` : ""}) na kailangan ng pag-apruba mo bago ituloy ang gawain.`,
      emailButton: "Suriin at pirmahan",
      emailFooter: "Walang nagbabago sa quote o invoice mo hangga't hindi ka pumipirma.",
      smsText: (company, label, url) => `${company}: kailangan ng pag-apruba mo ang change order ${label} para sa trabaho mo — suriin at pirmahan dito: ${url}`,
      payNow: (amount) => `Magbayad ng ${amount} ngayon`,
      payNowHint: "Bubuksan ang iyong invoice para sa pagbabagong ito, kung saan maaari kang magbayad online.",
      payFailed: "Hindi mabuksan ang pahina ng pagbabayad ngayon. Subukang muli maya-maya.",
      paidNote: "Bayad na ang pagbabagong ito. Salamat.",
      onInvoiceNote: (number) => `Nasa iyong invoice ${number} ang pagbabagong ito.`,
      viewInvoice: (number) => `Tingnan ang invoice ${number}`,
    },

    funnel: {
      unavailable: "Hindi available ang pahinang ito sa ngayon.",
      progress: (n, total) => `Hakbang ${n} ng ${total}`,
      getStarted: "Magsimula",
      submit: "Ipadala",
      thanks: "Salamat po!",
      estimateFailed: "Hindi po namin ito makalkula sa ngayon.",
      minimumApplied: "Mas mababa ang trabahong ito sa aming minimum na singil, kaya ang minimum ang ilalapat.",
      estimateNote: (company) =>
        `Estimate ito batay sa mga detalyeng ibinigay ninyo, hindi pinal na quote. Kukumpirmahin ito ng ${company} bago maging pinal ang anuman.`,
      perVisit: "bawat pagbisita",
      errEmail: "Mukhang mali po ang email address na ito. Pakisuri at subukang muli.",
    },

    selfQuote: {
      documentWord: "Kahilingan",
      eyebrow: "Humiling ng quote",
      languageLabel: "Wika",

      step1Title: "Ano ang maitutulong namin?",
      step1Hint: "Piliin ang pinakamalapit — kami na ang bahala sa detalye.",
      noServices: (phone) =>
        `Hindi pa naisaayos ng kumpanyang ito ang kanilang mga serbisyo. Makipag-ugnayan nang diretso sa kanila${phone ? ` sa ${phone}` : ""}.`,

      step2Hint: "Tantiya lang ay sapat na — walang binding dito.",
      designKitchen: "Mas gusto mong iguhit? I-design mo mismo ang iyong kusina at ipadala sa amin ang layout →",
      timelineLabel: "Kailan ninyo balak magsimula?",
      timelineAsap: "Sa lalong madaling panahon",
      timeline2Weeks: "Sa loob ng 2 linggo",
      timeline1To3Months: "Sa susunod na 1–3 buwan",
      timelineExploring: "Nagtatanong pa lang sa ngayon",
      budgetLabel: "Tantiyang budget?",
      optional: "(opsyonal)",
      budgetUnder: (s) => `Mababa sa ${s}1,000`,
      budgetLow: (s) => `${s}1,000 – ${s}5,000`,
      budgetMid: (s) => `${s}5,000 – ${s}15,000`,
      budgetHigh: (s) => `${s}15,000 pataas`,
      budgetUnsure: "Hindi pa sigurado",
      notesLabel: "May iba pa bang dapat naming malaman?",
      notesPlaceholder: "Mga larawan, oras, daanan, anumang hindi karaniwan…",
      continueCta: "Magpatuloy",

      step3Title: "Saan namin ipapadala?",
      step3Hint: "Sapat na ang email o telepono.",
      namePlaceholder: "Pangalan ninyo",
      emailPlaceholder: "Email",
      phonePlaceholder: "Telepono",
      addressPlaceholder: "Saan ang trabaho?",
      errAddress: "Pakisabi ang address ng trabaho.",

      uploadLabel: "Magdagdag ng mga larawan, video o PDF na plano",
      uploadHint:
        "Nakakatulong ang larawan, maikling clip o ang PDF mong plano para tumpak ang aming presyo.",
      uploadDocumentFallback: "PDF na plano",
      uploadBusy: "Ina-upload…",
      uploadLimit: (n) => `Puwede kang maglakip ng hanggang ${n} na file.`,
      uploadFailed:
        "Nabigo ang pag-upload — suriin ang iyong koneksyon at subukan muli.",
      uploadRejected: "Hindi na-upload ang file na iyon.",
      uploadTooLarge: (size, limit) => `${size} ang file na iyon — ${limit} lang ang kayang ipadala sa isang upload. Kunan ng mas maliit na laki ang larawan, o i-resize ito at subukan ulit.`,
      uploadInICloud:
        "Nasa iCloud pa ang larawang iyon, kaya wala pang maibibigay ang telepono. Buksan muna ito sa Photos para ma-download, pagkatapos idagdag ulit.",
      uploadWrongType:
        "Hindi larawan, video, o PDF na matatanggap namin ang file na iyon. Magdagdag ng JPEG, PNG, HEIC, MP4, MOV o PDF.",
      uploadStalled:
        "Tumigil ang pag-upload — baka nawala ang signal. Subukan ulit, at kung titigil pa rin, lumipat kung saan mas malakas ang signal.",
      uploadClipTooLong: (size, limit) =>
        `${size} ang video na iyon — ${limit} lang ang kayang ipadala sa isang upload. Magpadala ng mas maikling video, o i-trim muna ito sa telepono.`,
      // No counted noun in the tail on purpose: Filipino's two CLDR categories
      // split on whether the number ends in 4, 6 or 9 — a linker rule, not a
      // count — so "N file" needs "na" or nothing depending on the numeral.
      // Saying the count alone sidesteps a distinction that is not about
      // plurality at all. See the Tagalog note in lib/i18n/plurals.js.
      uploadSkipped: (details, uploaded) =>
        uploaded > 0 ? `${details} Na-upload ang iba pang ${uploaded}.` : details,
      uploadLimits: (photoLimit, clipLimit, count) =>
        `Mga larawan hanggang ${photoLimit}, video hanggang ${clipLimit} (mga 90 segundo sa 1080p, 15 sa 4K), ${count} sa bawat pagkakataon.`,
      uploadRemove: "Alisin",
      back: "Bumalik",
      sendCta: "Ipadala ang kahilingan ko",
      noObligation: (company) =>
        `Walang obligasyon. Babalikan kayo ng ${company} na may presyo.`,

      errName: "Pakisabi po ang pangalan ninyo.",
      errContact:
        "Magdagdag ng email o numero ng telepono para makasagot kami.",
      errSend: "Hindi naipadala ang kahilingan ninyo.",
      linkInvalid: "Hindi wasto ang link na ito.",
      linkInvalidHint:
        "Suriin ang link, o makipag-ugnayan nang diretso sa kumpanya.",

      confirmTitle: "Natanggap ang kahilingan",
      confirmIntro: (company) =>
        `Nasa ${company} na ang lahat ng nasa ibaba at babalikan kayo nila na may presyo.`,
      requestedHeading: "Ang hiniling ninyo",
      nextHeading: "Ano ang susunod",
      next1Title: "Babasahin nila ito",
      next1Body:
        "Diretsong dumarating sa kumpanya ang mga sagot ninyo, kasama ang anumang inilakip ninyo.",
      next2Title: "Pipresyuhan nila ito",
      next2Body:
        "May taong kumakalkula ng tunay na halaga ng trabaho ninyo — walang awtomatikong pagpepresyo dito.",
      next3Title: "Makakatanggap kayo ng quote",
      next3Body:
        "Darating ito bilang dokumento na mababasa, matatanong at maaaprubahan ninyo. Walang napagkakasunduan hangga't hindi ninyo ginagawa iyon.",
      estimateLabel: "Tantiyang saklaw",
      beforeTax: "bago ang buwis",
      gatedNote:
        "Wala pang presyong ipinapakita — hindi pa napepresyuhan ang kahilingang ito. Sinadya iyon: ang halagang matatanggap ninyo ay isang panindigan ng tao.",
      submittedLabel: "Ipinadala noong",
      copySentTo: (email) => `Papadala na ang kopya sa ${email}.`,
      callInstead: "Kailangan ninyo agad?",
      // The in-person visit offered under the confirmation. Only rendered when
      // the company can actually take a booking — see lib/booking/canBookVisit.js.
      bookVisitTitle: "Gusto ninyo bang puntahan namin?",
      bookVisitBody:
        "Mag-book ng personal na pagbisita at kumpirmahin namin ang presyo ninyo doon mismo.",
      bookVisitCta: "Mag-book ng pagbisita",

      emailSubject: (company) => `Ang kahilingan ninyo sa ${company}`,
      emailIntro: (company) =>
        `Salamat — natanggap na ng ${company} ang kahilingan ninyo. Narito ang ipinadala ninyo, para sa talaan ninyo.`,
    },

    visit: {
      eyebrow: "Ang inyong pagbisita",
      loadFailed: "Hindi namin ma-load ang inyong pagbisita.",
      loadFailedHint:
        "Tingnan ulit ang link sa email ninyo, o direktang makipag-ugnayan sa kumpanya.",

      aboutEstimate: (number) => `Tungkol sa inyong quote ${number}`,

      whenLabel: "Kailan",
      whereLabel: "Saan",
      modeVisit: "Pupunta kami sa inyo",
      modeCall: "Tawag sa telepono — tatawagan namin kayo",
      modeVideo: "Video call — magpapadala kami ng link sa email",
      addressUnknown: "Kukumpirmahin pa ang address",
      depositPaid: (amount) => `Bayad na ang ${amount} na deposito`,

      changeHeading: "May gusto kayong baguhin?",
      rescheduleCta: "Palitan ang oras",
      cancelCta: "Kanselahin ang pagbisitang ito",

      cannotCancelled: "Nakansela na ang pagbisitang ito.",
      cannotHappened: "Naganap na ang pagbisitang ito.",
      cannotAwaitingPayment:
        "Hindi pa kumpirmado ang pagbisitang ito — hindi pa natatapos ang bayad.",
      cannotNotFound: "Walang pagbisitang tumutugma sa link na ito.",
      cannotTooLate: (notice, company) =>
        `Humihingi ang ${company} ng abiso nang hindi bababa sa ${notice}, kaya hindi na ito mababago rito.`,
      cannotTooLateNoNotice: (company) =>
        `Masyado nang malapit ang inyong appointment para tanggapin dito ng ${company} ang pagbabago.`,
      noticeHours: (n) => (n === 1 ? "1 oras" : `${n} oras`),
      callInstead: (company, phone) =>
        phone
          ? `Tawagan ang ${company} sa ${phone} — maaari pa rin nilang ilipat ito para sa inyo.`
          : `Makipag-ugnayan sa ${company} — maaari pa rin nilang ilipat ito para sa inyo.`,

      refundYes: (amount) =>
        `Ibabalik ang inyong ${amount} na deposito sa card na ginamit ninyong pambayad.`,
      refundNo: (amount) =>
        `Hindi awtomatikong naibabalik ang inyong ${amount} na deposito — makipag-ugnayan sa kanila tungkol dito.`,
      refundAlready: (amount) =>
        `Naibalik na ang inyong ${amount} na deposito.`,

      cancelConfirmTitle: "Kanselahin ang pagbisitang ito?",
      cancelConfirmBody: (company) =>
        `Agad na maaabisuhan ang ${company}, at mababakante ang oras ninyo.`,
      yesCancel: "Oo, kanselahin",
      keepIt: "Panatilihin ang pagbisita ko",
      cancelledTitle: "Nakansela ang pagbisita",
      cancelledBody: (company) =>
        `Naabisuhan na ang ${nameThenStop(company)} Kung nagkamali kayo, makipag-ugnayan sa kanila at ihahanap nila kayo ng ibang oras.`,
      cancelledRefunded: (amount) =>
        `Pabalik na ang inyong ${amount} na deposito. Maaaring tumagal ng ilang araw bago ito lumabas sa statement ninyo.`,

      rescheduleTitle: "Pumili ng bagong oras",
      rescheduleKeep: "Panatilihin ang kasalukuyang oras",
      findingTimes: "Naghahanap ng oras…",
      timesFailed: "Hindi namin ma-load ang mga available na oras ngayon.",
      pickADay: "Pumili ng araw para makita ang mga oras.",
      morning: "Umaga",
      afternoon: "Hapon",
      evening: "Gabi",
      nothingThisMonth: "Walang bakante ngayong buwan.",
      tryNextMonth: "Subukan ang susunod na buwan",
      prevMonth: "Nakaraang buwan",
      nextMonth: "Susunod na buwan",
      confirmNewTime: "Ilipat dito ang pagbisita ko",
      movedTitle: "Nailipat na ang inyong pagbisita",
      movedBody: (company) =>
        `Naabisuhan na ang ${company}, at padating na ang bagong kumpirmasyon ninyo.`,

      questions: (company, phone) =>
        phone
          ? `May tanong? Tawagan ang ${company} sa ${phone}.`
          : `May tanong? Makipag-ugnayan sa ${nameThenStop(company)}`,

      slotTaken: "Kakakuha lang sa oras na iyon. Pumili ng iba.",
      travelNext: "Hindi makakarating ang crew sa oras na iyon mula sa naunang o susunod na pagbisita. Napili na sa ibaba ang susunod na posibleng oras — kumpirmahin ito kung babagay sa iyo.",
      travelNone: "Hindi makakarating ang crew sa oras na iyon mula sa naunang o susunod na pagbisita. Pumili ng ibang oras.",
      tooSoon:
        "Masyadong maikli ang abiso sa oras na iyon. Pumili ng mas huli.",
      refundFailed:
        "Hindi namin naibalik ang deposito ninyo ngayon, kaya walang nakanselang anuman. Subukan ulit maya-maya, o makipag-ugnayan sa kanila.",
    },
  },

  // ── German, formal ────────────────────────────────────────────────────────
  //
  // `Sie` throughout, matching the German app catalogue and marketing copy.
  //
  // Two vocabulary decisions worth stating, because both could reasonably have
  // gone the other way and a later editor should not "fix" them:
  //
  //   annehmen, not freigeben — the app catalogue uses "Freigabe" for the
  //     INTERNAL step where a colleague releases a price, and "angenommen" for
  //     what a client does to a quote. Every button here is the client's act.
  //   Termin, not Besuch — the same record covers a site visit, a phone call
  //     and a video call (modeVisit/modeCall/modeVideo below). "Besuch" is only
  //     true for one of the three; "Termin" is true for all of them, which is
  //     what French already does with "rendez-vous".
  de: {
    // "See the property" on /q/[token] — app/components/StreetViewPeek.js.
    streetView: { see: "Immobilie ansehen", hide: "Ausblenden", openInMaps: "In Google Maps öffnen", frameTitle: "Street View der Immobilie" },
    portalDocumentsHeading: "Dokumente",

    proposal: {
      contents: "Inhalt",
      yourProject: "Ihr Projekt",
      aboutUs: "Über uns",
      beforeAfter: "Vorher / Nachher",
      importantDocuments: "Wichtige Dokumente",
      testimonials: "Kundenstimmen",
      services: "Leistungen",
      scopeOfWork: "Leistungsumfang",
      priceByArea: "Preis nach Bereich",
      quoteTotal: "Angebotssumme",
      acceptQuote: "Angebot annehmen",
      day: (n) => `Tag ${n}`,
      crewOf: (n) => `Team von ${n}`,
      halfDay: "Halber Tag",
      paintLine: (products, coats) =>
        products && coats ? `Farbe: ${products} · ${coats}` : products ? `Farbe: ${products}` : coats,
      coats: (n) => (n === 1 ? "1 Anstrich" : `${n} Anstriche`),
      viewDocument: "Dokument ansehen →",
      before: "Vorher",
      after: "Nachher",
      recentWork: "Aktuelle Arbeiten",
      compareHint: "Zum Vergleichen den Regler ziehen.",
      documentsHeading: "Nachweise und Dokumente",
      whatClientsSaid: "Das sagen unsere Kunden",
      whatElseWeDo: "Was wir sonst noch tun",
      watchVideo: "Unser Vorstellungsvideo ansehen",
      teamPhotoAlt: "Unser Team",
    },
    // ── /estimate-report/[token] — the instant estimate as a proposal ─────
    // The same presentation as the quote, with the RANGE where the prices
    // would be (app/estimate-report/[token]/ReportView.js).
    rangeProposal: {
      yourEstimate: "Ihre Schätzung",
      estimateWord: "Schätzung",
      estimatedRange: "Geschätzte Spanne",
      subjectToVisit: "Schätzung — vorbehaltlich einer Besichtigung vor Ort",
      rangeFor: (option) => `Für: ${option}`,
      rangeNote: (company) => `Auf Grundlage Ihrer Angaben. ${company} bestätigt den endgültigen Preis nach einer Besichtigung vor Ort — verbindlich wird erst ein Angebot, das Sie annehmen.`,
      noRange: (company) => `${company} bestätigt Ihren Preis nach einer Besichtigung vor Ort.`,
      whatHappensNext: "Wie es weitergeht",
      bookVisit: "Besichtigung buchen",
      talkToUs: "Sprechen Sie mit uns",
    },
    waiverKicker: "Projektbestätigung",
    waiverAttachedTo: (ref) => `Beigefügt zu ${ref}`,
    waiverIntro: "Bitte lesen Sie jeden Abschnitt und bestätigen Sie per Häkchen, dass Sie ihn verstanden haben. Die Unterschrift folgt am Ende.",
    waiverAcknowledgements: "Bestätigungen",
    waiverSign: "Unterschreiben",
    waiverAcknowledged: (n, total) => `${n} von ${total} bestätigt`,
    signWaiver: "Bestätigung unterschreiben",
    waiverTickRemaining: (n) =>
      n === 1 ? "Setzen Sie das letzte Häkchen, um unterschreiben zu können." : `Setzen Sie die restlichen ${n} Häkchen, um unterschreiben zu können.`,
    waiverConsent: "Ich stimme zu, dass meine Unterschrift hier meine elektronische Unterschrift ist und dass ich diese Projektbestätigung gelesen habe und ihr zustimme.",
    waiverSignedTitle: "Bestätigung unterschrieben — vielen Dank",
    waiverSignedBody: (company) => `Eine Kopie wurde Ihnen zugesandt und bei ${company} abgelegt.`,
    waiverSignedOn: (date) => `Unterschrieben am ${date}`,
    waiverSignedBy: (name, date) => `Unterschrieben von ${name} am ${date}`,
    waiverAfterNote: "Nach der Unterschrift erhalten Sie eine Kopie mit Datum, Ihrem Namen und jeder Bestätigung; sie wird zu diesem Auftrag abgelegt. Das Angebot wird separat unterschrieben.",
    waiverRequiredBeforeApprove: "Bitte unterschreiben Sie die Projektbestätigung, bevor Sie dieses Angebot annehmen.",
    waiverCopyIntro: (company) => `Ihre unterschriebene Kopie der Projektbestätigung für ${company} ist beigefügt.`,
    waiverLinkIntro: (company, title) => `${company} hat ein Dokument zum Lesen und Unterschreiben für Sie: „${title}“. Es dauert eine Minute.`,
    waiverOpen: "Lesen und bestätigen",
    approveThisQuote: "Dieses Angebot annehmen",
    decline: "Ablehnen",
    whatsIncluded: "Was enthalten ist",
    whatCouldChange: "Was diesen Preis ändern könnte",
    termsExplained: "Die Bedingungen dieses Angebots, erklärt",
    optionalExtras: "Optionale Zusatzleistungen",
    extrasTickHint:
      "Haken Sie an, was Sie zusätzlich möchten. Die Gesamtsumme aktualisiert sich dabei laufend — berechnet wird nichts, bevor Sie annehmen.",
    extrasChosen: "Bei der Annahme dieses Angebots ausgewählt.",
    includesOptionalExtras: "Enthält optionale Zusatzleistungen",
    payOfflineHint: "Sie zahlen per E-Transfer oder Scheck statt mit Karte.",
    howTheWorkRuns: "Wie die Arbeiten ablaufen",
    paymentTerms: "Zahlungsbedingungen",
    yourFullName: "Ihr vollständiger Name",
    typeYourName: "Geben Sie Ihren Namen ein",
    signature: "Unterschrift",
    signatureConsent: (total) =>
      `Ich stimme zu, dass meine Unterschrift hier meine elektronische Unterschrift ist und dieses Angebot über ${total} annimmt.`,
    approveConfirm: (total) => `Dieses Angebot über ${total} annehmen?`,
    declineConfirm: "Dieses Angebot ablehnen?",
    approveSubExtras: (extras) =>
      `Einschließlich ${extras} an optionalen Zusatzleistungen. Damit sagen Sie, dass losgelegt werden kann.`,
    approveSubPlain: "Damit sagen Sie, dass losgelegt werden kann.",
    declineSub: "Sie können jederzeit ein überarbeitetes Angebot anfragen.",
    yesApprove: "Ja, annehmen",
    yesDecline: "Ja, ablehnen",
    goBack: "Zurück",
    approvedTitle: "Angenommen — vielen Dank",
    approvedBody: (company) =>
      `${company} wurde benachrichtigt und meldet sich zu den nächsten Schritten.`,
    declinedTitle: "Angebot abgelehnt",
    declinedBody: (company) =>
      `${company} wurde benachrichtigt. Falls das ein Versehen war, rufen Sie dort an.`,
    expiredTitle: "Dieses Angebot ist abgelaufen",
    expiredBody: (company) =>
      `Wenden Sie sich an ${company} für einen aktuellen Preis.`,
    approvedCopyIntro: (company) =>
      `Vielen Dank, dass Sie Ihr Angebot mit ${company} angenommen haben. Eine Kopie liegt für Ihre Unterlagen bei.`,
    approvedScheduling: (company) =>
      company ? `${company} meldet sich bei Ihnen, um die Arbeiten einzuplanen.` : "Wir melden uns bei Ihnen, um die Arbeiten einzuplanen.",
    approvedViewQuote: "Ihr angenommenes Angebot ansehen",
    measuredAt: (address) => `Vermessen an: ${address}`,
    genericError: "Etwas ist schiefgelaufen. Versuchen Sie es erneut.",
    connectionLost: "Ihr Angebot konnte nicht geladen werden.",
    connectionLostHint:
      "Möglicherweise ist die Verbindung abgebrochen. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut — es wurde nichts gesendet.",
    tryAgain: "Erneut versuchen",
    linkInvalidHint:
      "Wenden Sie sich an das Unternehmen, das es Ihnen geschickt hat; es kann Ihnen einen neuen Link senden.",

    financingAvailable: "Finanzierung",
    financingHeading: "Monatlich zahlen",
    financingMonthly: (monthly) => `Etwa ${monthly} im Monat`,
    financingTermsLine: (months, apr) =>
      `Geschätzt über ${months} Monate bei ${apr} effektivem Jahreszins.`,
    financingEstimateNote: (company) =>
      `Nur eine Schätzung, zu den von ${company} genannten Konditionen und auf Basis der Gesamtsumme oben. Den tatsächlichen Zinssatz, die Rate und die Zusage nennt Ihnen Ihr Finanzierungspartner bei der Antragstellung.`,
    financingCta: "Finanzierungsoptionen ansehen",
    quoteQuestions: (company, phone) =>
      phone
        ? `Fragen? Antworten Sie auf die E-Mail oder rufen Sie ${company} unter ${phone} an.`
        : `Fragen? Antworten Sie auf die E-Mail oder rufen Sie ${company} an.`,

    accountFor: (name) => `Konto von ${name}`,
    balanceOwing: "Offener Saldo",
    nothingOutstanding: "Nichts offen. Vielen Dank.",
    acrossInvoices: (n) => `Verteilt auf ${n} Rechnung${n === 1 ? "" : "en"}.`,
    invoicesHeading: "Rechnungen",
    quotesHeading: "Angebote",
    paidNote: (amount) => `${amount} bezahlt`,
    dueNote: (date) => `fällig ${date}`,
    pay: (amount) => `${amount} bezahlen`,
    paid: "Bezahlt",
    review: "Ansehen",
    addToOwnQuote: "Diesen Preis in Ihr eigenes Angebot übernehmen →",
    // Keyed by the QuoteStatus enum — see the note in the `en` block.
    quoteStatus: {
      draft: "Entwurf",
      sent: "Wartet auf Ihre Antwort",
      accepted: "Angenommen",
      declined: "Abgelehnt",
    },
    paymentReceived:
      "Zahlung erhalten — vielen Dank. Es kann eine Minute dauern, bis sie unten erscheint.",
    // The demo pay screen (app/portal/[token]/demo-pay) — a demo company's
    // Pay button walks here instead of Stripe; no card is ever taken.
    demoPayBadge: "Demo — es wird keine Karte belastet",
    demoPayBody:
      "Dies ist ein Demokonto. Die Schaltfläche unten zeigt genau, was ein Kunde nach dem Bezahlen sieht — es wird keine Karte abgefragt, nichts belastet und kein Geld bewegt.",
    demoPayButton: (amount) => "Demo-Zahlung über " + amount + " abschließen",
    demoPayNothingOwed: "Auf dieser Rechnung ist nichts offen.",
    payCard: (amount) => `${amount} per Karte zahlen`,
    payChoice: {
      title: "Wie viel möchten Sie zahlen?",
      requested: "Angeforderter Betrag",
      balance: "Den gesamten Restbetrag",
    },
    payBank: (amount) => `${amount} vom Bankkonto zahlen`,
    bankNote: "Eine Bankzahlung braucht 3–5 Werktage bis zur Gutschrift. Bis dahin wird die Rechnung als ausstehend angezeigt.",
    bankPendingBanner: "Bankzahlung eingegangen — die Gutschrift dauert 3–5 Werktage. Danach wird die Rechnung als bezahlt angezeigt.",
    bankPending: "Bankzahlung ausstehend",
    bankFailed: (reason) => `Die Bankzahlung ist fehlgeschlagen${reason ? ` — ${reason}` : ""}. Sie können es erneut versuchen oder per Karte zahlen.`,
    bankOverCap: (max, amount) => `Bankeinzug ist bis ${max} pro Zahlung möglich — diese Rechnung beträgt ${amount}, daher nur per Karte.`,
    cardFee: {
      notice: (pct) => `Bei Zahlung mit Kreditkarte fällt eine Gebühr von ${pctComma(pct)} % an. Debit- und Prepaidkarten sind gebührenfrei.`,
      avoidDebit: "Sie zahlen mit Debit- oder Prepaidkarte? Es wird keine Gebühr aufgeschlagen – Sie sehen den Gesamtbetrag vor der Zahlung.",
      avoidAll: "Keine Gebühr für Debit- oder Prepaidkarten und für die anderen Zahlungswege auf dieser Seite. Sie sehen den Gesamtbetrag vor der Zahlung.",
      formUnavailable: "Das Kartenformular konnte nicht geladen werden. Bitte laden Sie die Seite neu oder wählen Sie einen anderen Zahlungsweg.",
      continue: "Weiter",
      reenterCard: "Bitte prüfen Sie Ihre Kartendaten und versuchen Sie es erneut.",
      declined: "Diese Kartenzahlung ist nicht durchgegangen. Es wurde nichts belastet – versuchen Sie eine andere Karte oder einen anderen Zahlungsweg.",
      changed: "Der Betrag dieser Rechnung hat sich geändert. Bitte prüfen Sie die Zahlung erneut.",
      invoiceAmount: "Rechnungsbetrag",
      line: (pct) => `Kreditkartengebühr ${pctComma(pct)} %`,
      noFeeThisCard: "Dies ist eine Debit- oder Prepaidkarte, daher wird keine Kartengebühr aufgeschlagen.",
      noFeeThisPayment: "Auf diese Zahlung wird keine Kartengebühr aufgeschlagen.",
      total: "Zu zahlender Gesamtbetrag",
      cardEnding: (brand, last4) => `${brand ? `${String(brand).toUpperCase()}-` : ""}Karte mit Endziffern ${last4}`,
      noTax: "Die Kreditkartengebühr wird separat ausgewiesen; darauf fällt keine GST/HST an.",
      differentCard: "Andere Karte verwenden",
      receiptLine: (pct, date) => `Kreditkartengebühr ${pctComma(pct)} %${date ? ` · ${date}` : ""}`,
      receiptReturned: (pct, date) => `Kreditkartengebühr ${pctComma(pct)} % erstattet${date ? ` · ${date}` : ""}`,
      payOverTimeWith: (names) => `In Raten zahlen (${names.join(" oder ")})`,
      payOverTimeNote: "Keine Kreditkartengebühr bei Ratenzahlung. Den Plan wählen Sie auf der nächsten Seite.",
    },
    paymentNotStarted: (company) => `Diese Zahlung konnte nicht gestartet werden — bitte versuchen Sie es per Karte oder wenden Sie sich an ${nameThenStop(company)}`,
    portalQuestions: (company, phone, email) =>
      `Fragen dazu? Wenden Sie sich an ${nameThenStop(company, phone ? ` unter ${phone}` : "", email ? ` · ${email}` : "")}`,

    backToAccount: "Zurück zu Ihrem Konto",
    due: "Fällig",
    wasDue: "War fällig",
    noItemisedBreakdown:
      "Auf dieser Rechnung gibt es keine Einzelaufstellung.",
    paidInFull: "Vollständig bezahlt",
    paidInFullThanks: "Vollständig bezahlt — vielen Dank",
    invoiceNotFound: "Diese Rechnung gehört nicht zu Ihrem Konto.",
    arrangePayment:
      "Bitte melden Sie sich bei uns, um die Zahlung zu vereinbaren.",
    acceptedMethods: (methods) => `Akzeptierte Zahlungsmethoden: ${methods}.`,

    portal: {
      nextVisitKicker: "Nächster Besuch",
      planKicker: "Ihr Plan",
      upcomingHeading: "Kommende Besuche",
      pastHeading: "Vergangene Besuche",
      between: (from, to) => `zwischen ${from} und ${to}`,
      at: (time) => `um ${time}`,
      withCrew: (name) => `mit ${name}`,
      typeVisit: "Besuch",
      typeReturn: "Nachbesuch",
      typeAppointment: "Termin",
      typeCall: "Telefonat",
      typeVideo: "Videoanruf",
      frequency: {
        weekly: "Jede Woche",
        monthly: "Jeden Monat",
        quarterly: "Alle 3 Monate",
        semiannual: "Zweimal im Jahr",
        annual: "Einmal im Jahr",
      },
      perVisit: (amount) => `${amount} pro Besuch`,
      taxIncluded: "inkl. Steuern",
      memberDiscount: (pct) => `Enthält Ihren Planrabatt von ${pct} %`,
      included: "Was enthalten ist",
      nextDates: "Nächste Termine",
      endsOn: (date) => `Der Plan läuft bis ${date}`,
      visitsSold: (n) => (n === 1 ? "1 Besuch in diesem Plan" : `${n} Besuche in diesem Plan`),
      reschedule: "Verschiebung anfragen",
      skip: "Diesen Besuch auslassen",
      rescheduleQuestion: "Was würde Ihnen besser passen?",
      skipQuestion: "Sollen wir etwas wissen? (optional)",
      requestPlaceholder: "Zum Beispiel: jeder Wochentag nach dem 20.",
      requestExplain: (company) => `${company} meldet sich bei Ihnen. Bis zur Bestätigung ändert sich nichts.`,
      requestSend: "Anfrage senden",
      cancel: "Abbrechen",
      requested: "Anfrage gesendet",
      requestTooLate: "Dieser Besuch ist zu nah, um ihn hier zu ändern. Bitte rufen Sie an.",
      requestFailed: "Ihre Anfrage konnte nicht gesendet werden. Bitte erneut versuchen oder anrufen.",
      callToChange: "Weniger als ein Tag entfernt. Zum Ändern bitte anrufen.",
      photoAlt: "Foto von diesem Besuch",
      loginEmailSubject: (company) => `Ihr Konto bei ${company}`,
      loginEmailLabel: "Ihr Konto",
      loginEmailGreeting: (first) => (first ? `Hallo ${first},` : "Hallo,"),
      loginEmailIntro: (company) => `Hier ist der Link zu Ihrem Konto bei ${company}: Ihre Angebote, Rechnungen, Besuche und Pläne an einem Ort.`,
      loginEmailButton: "Ihr Konto öffnen",
      loginEmailKeep: "Dieser Link ist persönlich. Geben Sie ihn nicht weiter und setzen Sie ein Lesezeichen, um jederzeit zurückzukehren.",
      loginEmailIgnore: "Wenn Sie diesen Link nicht angefordert haben, können Sie diese E-Mail ignorieren. An Ihrem Konto hat sich nichts geändert.",
      rescheduleSubject: (what, date) => `${what} am ${date} verschieben`,
      skipSubject: (what, date) => `${what} am ${date} auslassen`,
      requestNoMessage: "Keine Nachricht — bitte schlagen Sie einen anderen Termin vor.",
      maintenanceSubject: (plan) => `Nächsten Besuch buchen — ${plan}`,
      preferredLine: (when) => `Passt mir: ${when}`,
      maintenanceNoNote: "Bitte schlagen Sie einen Termin für meinen nächsten enthaltenen Besuch vor.",
      ticketReplySubject: (subject) => `Re: ${subject}`,
      ticketReplyIntro: (who, subject) => `${who} hat zu „${subject}“ geantwortet:`,
      ticketReplyButton: "Ansehen und antworten",
      ticketEmailLabel: "Ihre Anfrage",
      tickets: {
        heading: "Ihre Anfragen",
        reportIssue: "Problem melden",
        requestWork: "Arbeit anfragen",
        reportOnVisit: "Problem melden",
        reportTitle: "Problem melden",
        aboutVisit: (date) => `Zum Besuch am ${date}`,
        typeLabel: "Worum geht es?",
        types: {
          repair: "Etwas muss repariert werden",
          warranty: "Garantiefall",
          question: "Eine Frage",
          billing: "Abrechnung",
          reschedule: "Termin ändern",
          maintenance: "Wartungsbesuch",
        },
        subjectLabel: "Kurze Zusammenfassung",
        bodyLabel: "Erzählen Sie uns, was los ist",
        photosLabel: "Fotos (optional)",
        addPhoto: "Foto hinzufügen",
        uploading: "Wird hochgeladen…",
        uploadFailed: "Dieses Foto konnte nicht hochgeladen werden.",
        send: "Senden",
        cancel: "Abbrechen",
        sent: (company) => `Gesendet. ${company} antwortet hier und per E-Mail.`,
        failed: "Konnte nicht gesendet werden. Bitte erneut versuchen.",
        status: {
          open: "Eingegangen",
          in_progress: "In Bearbeitung",
          waiting_on_client: "Wartet auf Sie",
          resolved: "Gelöst",
          closed: "Geschlossen",
        },
        you: "Sie",
        replyPlaceholder: "Antwort schreiben…",
        sendReply: "Antwort senden",
        closedNote: "Diese Anfrage ist geschlossen. Melden Sie ein neues Problem, wenn etwas anderes auftritt.",
        workTitle: "Arbeit anfragen",
        workNewJob: "Ein neuer Auftrag oder ein Angebot",
        workMaintenance: "Ein Wartungsbesuch",
        workService: "Welche Leistung?",
        workServiceOther: "Etwas anderes",
        workDescribe: "Beschreiben Sie die Arbeit",
        workDates: "Wunschtermine (optional)",
        workDatesPlaceholder: "Zum Beispiel: ein Wochentag Anfang November",
        workSent: (company) => `Gesendet. ${company} meldet sich zur Bestätigung. Bis dahin wird nichts gebucht oder berechnet.`,
        workPlan: "Welcher Plan?",
        workRemaining: (n) => (n === 1 ? "Noch 1 enthaltener Besuch" : `Noch ${n} enthaltene Besuche`),
        workUntilCancelled: "Besuche laufen bis zum Ende des Plans weiter",
        workWindow: "Wann passt es Ihnen?",
        workWindowPlaceholder: "Zum Beispiel: vormittags, die Woche ab dem 10.",
        workNote: "Sonst noch etwas? (optional)",
        workSetupIntro: (company) => `Sie haben noch keinen Wartungsplan. Sagen Sie ${company}, was regelmäßig betreut werden soll und wie oft, dann erhalten Sie Vorschläge.`,
        workSetupDescribe: "Was soll betreut werden, und wie oft?",
        workConfirmNote: (company) => `${company} bestätigt alles, bevor gebucht wird. Von hier aus wird nichts geplant oder berechnet.`,
      },
    },

    job: {
      kicker: "Ihr Auftrag",
      dayOf: (day, total) => `Tag ${day} von ${total}`,
      onSchedule: "im Zeitplan",
      runningLate: "im Verzug",
      finished: "Abgeschlossen",
      started: (date) => `Begonnen am ${date}`,
      finishPlanned: (date) => `Fertigstellung geplant am ${date}`,
      datesToConfirm: "Termine werden noch bestätigt",
      done: "Erledigt",
      inProgress: "In Arbeit",
      waitingOn: "Wartet auf",
      upNext: "Als Nächstes",
      photos: (n) => (n === 1 ? "1 Foto" : `${n} Fotos`),
      onSiteSince: (names, time) => `${names} seit ${time} vor Ort`,
      photoAdded: (time) => `Foto hinzugefügt um ${time}`,
      today: "Heute",
      waitingOnStep: (title) => `Wartet auf: ${title}`,
      waitingOnExternal: (reason) => `Wartet auf: ${reason}`,
      waitingOnApproval: (label) => `Wartet auf Ihre Freigabe des Nachtrags ${label}`,
      waitingOnYou: "Wartet auf Sie",
      reviewAndSign: "Prüfen und unterschreiben",
      datesNote: "Die Termine sind der Plan des Teams und können sich verschieben.",
      changesHeading: "Änderungen, die auf Ihre Freigabe warten",
      approvedChange: (label, date) => `${label} freigegeben am ${date}`,
      stepsDone: (done, total) => `${done} von ${total} Schritten erledigt`,
    },

    changeOrder: {
      kicker: "Nachtrag",
      toQuote: (number) => `zum Angebot ${number}`,
      forClient: (name) => `Für ${name}`,
      originalLine: "Ursprüngliche Position",
      theChange: "Die Änderung",
      photo: (when) => `Foto · ${when}`,
      quoteTotalAsApproved: (date) => (date ? `Angebotssumme, freigegeben am ${date}` : "Freigegebene Angebotssumme"),
      priorChanges: "Bereits freigegebene Änderungen",
      thisChange: "Diese Änderung",
      taxOnChange: (rate) => `${rate} Steuer auf die Änderung`,
      taxUnknown: "Die Steuer auf diese Änderung wird hier nicht gezeigt; Ihre Rechnung weist sie zum Satz des Angebots aus.",
      newTotal: "Neue Summe",
      schedule: "Zeitplan",
      finishMoves: (from, to, days) => `Die Fertigstellung verschiebt sich vom ${from} auf den ${to} (${days})`,
      finishMovesBy: (days) => `Die Fertigstellung verschiebt sich um ${days}`,
      days: (n) => (n === 1 || n === -1 ? `${n > 0 ? "+" : "−"}1 Tag` : `${n > 0 ? "+" : "−"}${Math.abs(n)} Tage`),
      scheduleUnchanged: "Keine Änderung am Zeitplan",
      consent: (amount, total) => `Ich gebe diese Änderung über ${amount} inklusive Steuer frei; die neue Summe beträgt damit ${total}.`,
      consentSchedule: (days) => ` Ich stimme auch der Änderung des Zeitplans zu (${days}).`,
      approveAndSign: "Freigeben und unterschreiben",
      askQuestion: "Eine Frage stellen",
      footer: (company, phone) => `Das von Ihnen unterschriebene Angebot bleibt unverändert; dieser Nachtrag wird ihm hinzugefügt. Fragen? Antworten Sie auf die SMS oder rufen Sie ${company}${phone ? ` unter ${phone}` : ""} an.`,
      approvedTitle: "Freigegeben — vielen Dank",
      approvedBody: (company) => `${company} hat Ihre unterschriebene Freigabe und setzt die Änderung um.`,
      approvedOn: (date) => `Freigegeben am ${date}.`,
      withdrawnTitle: "Diese Änderung wurde zurückgezogen",
      withdrawnBody: (company) => `${company} hat diesen Nachtrag zurückgezogen. An Ihrem Angebot ändert sich nichts.`,
      notFound: "Dieser Link ist ungültig.",
      notFoundBody: "Wenden Sie sich an das Unternehmen, mit dem Sie arbeiten; es kann Ihnen einen neuen schicken.",
      signFailed: "Ihre Freigabe konnte gerade nicht gespeichert werden. Versuchen Sie es gleich noch einmal.",
      emailSubject: (label, company) => `${label} von ${company} — bitte prüfen und unterschreiben`,
      emailIntro: (name, label, number) => `Hallo ${name}, es gibt eine Änderung an Ihrem Auftrag (${label}${number ? `, Angebot ${number}` : ""}), die Ihre Freigabe braucht, bevor die Arbeit weitergeht.`,
      emailButton: "Prüfen und unterschreiben",
      emailFooter: "An Ihrem Angebot und Ihrer Rechnung ändert sich nichts, bis Sie unterschreiben.",
      smsText: (company, label, url) => `${company}: Der Nachtrag ${label} zu Ihrem Auftrag braucht Ihre Freigabe — hier prüfen und unterschreiben: ${url}`,
      payNow: (amount) => `Jetzt ${amount} bezahlen`,
      payNowHint: "Öffnet Ihre Rechnung für diese Änderung, die Sie online bezahlen können.",
      payFailed: "Die Zahlungsseite konnte gerade nicht geöffnet werden. Bitte versuchen Sie es gleich noch einmal.",
      paidNote: "Diese Änderung ist bezahlt. Vielen Dank.",
      onInvoiceNote: (number) => `Diese Änderung steht auf Ihrer Rechnung ${number}.`,
      viewInvoice: (number) => `Rechnung ${number} ansehen`,
    },

    funnel: {
      unavailable: "Diese Seite ist derzeit nicht verfügbar.",
      progress: (n, total) => `Schritt ${n} von ${total}`,
      getStarted: "Los geht's",
      submit: "Absenden",
      thanks: "Danke!",
      estimateFailed: "Das konnten wir gerade nicht berechnen.",
      minimumApplied: "Dieser Auftrag liegt unter unserem Mindestbetrag, daher gilt der Mindestbetrag.",
      estimateNote: (company) =>
        `Dies ist eine Schätzung auf Grundlage Ihrer Angaben, kein endgültiges Angebot. ${company} bestätigt sie, bevor etwas verbindlich wird.`,
      perVisit: "pro Besuch",
      errEmail: "Diese E-Mail-Adresse scheint nicht zu stimmen. Bitte prüfen Sie sie und versuchen Sie es erneut.",
    },

    selfQuote: {
      documentWord: "Anfrage",
      eyebrow: "Angebot anfragen",
      languageLabel: "Sprache",

      step1Title: "Womit können wir helfen?",
      step1Hint:
        "Wählen Sie, was am ehesten passt — die Einzelheiten klären wir.",
      noServices: (phone) =>
        `Dieses Unternehmen hat seine Leistungen noch nicht eingerichtet. Wenden Sie sich direkt an das Unternehmen${phone ? ` unter ${phone}` : ""}.`,

      step2Hint: "Ungefähre Zahlen genügen — nichts hiervon ist verbindlich.",
      designKitchen: "Lieber selbst zeichnen? Gestalten Sie Ihre Küche selbst und schicken Sie uns den Grundriss →",
      timelineLabel: "Wann möchten Sie beginnen?",
      timelineAsap: "So bald wie möglich",
      timeline2Weeks: "Innerhalb von 2 Wochen",
      timeline1To3Months: "In den nächsten 1–3 Monaten",
      timelineExploring: "Ich informiere mich vorerst nur",
      budgetLabel: "Ungefähres Budget?",
      optional: "(optional)",
      budgetUnder: (s) => `Unter ${s}1.000`,
      budgetLow: (s) => `${s}1.000 – ${s}5.000`,
      budgetMid: (s) => `${s}5.000 – ${s}15.000`,
      budgetHigh: (s) => `${s}15.000 und mehr`,
      budgetUnsure: "Noch nicht sicher",
      notesLabel: "Sollten wir sonst noch etwas wissen?",
      notesPlaceholder: "Fotos, Termine, Zugang, alles Ungewöhnliche…",
      continueCta: "Weiter",

      step3Title: "Wohin sollen wir es schicken?",
      step3Hint: "E-Mail oder Telefon genügt.",
      namePlaceholder: "Ihr Name",
      emailPlaceholder: "E-Mail",
      phonePlaceholder: "Telefon",
      addressPlaceholder: "Wo sind die Arbeiten?",
      errAddress: "Bitte nennen Sie die Adresse der Arbeiten.",

      uploadLabel: "Fotos, ein Video oder einen PDF-Plan hinzufügen",
      uploadHint:
        "Ein Foto, ein kurzes Video oder Ihr PDF-Plan hilft uns, genau zu kalkulieren.",
      uploadDocumentFallback: "PDF-Plan",
      uploadBusy: "Wird hochgeladen…",
      uploadLimit: (n) => `Sie können bis zu ${n} Dateien anhängen.`,
      uploadFailed:
        "Hochladen fehlgeschlagen — prüfen Sie Ihre Verbindung und versuchen Sie es erneut.",
      uploadRejected: "Diese Datei konnte nicht hochgeladen werden.",
      uploadTooLarge: (size, limit) => `Diese Datei ist ${size} groß — pro Upload sind höchstens ${limit} möglich. Machen Sie das Foto in kleinerer Größe, oder verkleinern Sie es und versuchen Sie es erneut.`,
      uploadInICloud:
        "Dieses Foto liegt noch in iCloud, das Telefon hatte also nichts zu übergeben. Öffnen Sie es zuerst in „Fotos“, damit es heruntergeladen wird, und fügen Sie es dann erneut hinzu.",
      uploadWrongType:
        "Diese Datei ist kein Foto, Video oder PDF, das wir annehmen können. Fügen Sie ein JPEG, PNG, HEIC, MP4, MOV oder PDF hinzu.",
      uploadStalled:
        "Der Upload steht still — möglicherweise ist die Verbindung abgebrochen. Versuchen Sie es erneut, und wenn er wieder stehen bleibt, gehen Sie dorthin, wo der Empfang besser ist.",
      uploadClipTooLong: (size, limit) =>
        `Dieses Video ist ${size} groß — pro Upload sind höchstens ${limit} möglich. Senden Sie ein kürzeres Video, oder kürzen Sie es zuerst auf dem Telefon.`,
      uploadSkipped: (details, uploaded) =>
        uploaded > 0
          ? `${details} ${pluralForm("de", uploaded, {
              one: "Die andere Datei wurde hochgeladen.",
              other: `Die anderen ${uploaded} Dateien wurden hochgeladen.`,
            })}`
          : details,
      uploadLimits: (photoLimit, clipLimit, count) =>
        `Fotos bis ${photoLimit}, Videos bis ${clipLimit} (etwa 90 Sekunden in 1080p, 15 in 4K), ${count} auf einmal.`,
      uploadRemove: "Entfernen",
      back: "Zurück",
      sendCta: "Meine Anfrage senden",
      noObligation: (company) =>
        `Unverbindlich. ${company} meldet sich mit einem Preis bei Ihnen.`,

      errName: "Bitte nennen Sie uns Ihren Namen.",
      errContact:
        "Geben Sie eine E-Mail-Adresse oder eine Telefonnummer an, damit wir antworten können.",
      errSend: "Ihre Anfrage konnte nicht gesendet werden.",
      linkInvalid: "Dieser Link ist nicht gültig.",
      linkInvalidHint:
        "Prüfen Sie den Link oder wenden Sie sich direkt an das Unternehmen.",

      confirmTitle: "Anfrage erhalten",
      confirmIntro: (company) =>
        `${company} hat alles Untenstehende und meldet sich mit einem Preis.`,
      requestedHeading: "Wonach Sie gefragt haben",
      nextHeading: "Wie es weitergeht",
      next1Title: "Sie lesen es",
      next1Body:
        "Ihre Antworten gehen sofort beim Unternehmen ein, zusammen mit allem, was Sie angehängt haben.",
      next2Title: "Sie kalkulieren den Preis",
      next2Body:
        "Ein Mensch ermittelt die tatsächlichen Kosten für Ihren Auftrag — hier wurde nichts automatisch berechnet.",
      next3Title: "Sie erhalten ein Angebot",
      next3Body:
        "Es kommt als Dokument, das Sie lesen, hinterfragen und annehmen können. Bis dahin ist nichts vereinbart.",
      estimateLabel: "Geschätzter Rahmen",
      beforeTax: "vor Steuern",
      gatedNote:
        "Es wird noch kein Preis angezeigt — diese Anfrage wurde noch nicht kalkuliert. Das ist Absicht: Die Zahl, die Sie bekommen, ist eine, für die ein Mensch geradesteht.",
      submittedLabel: "Gesendet",
      copySentTo: (email) => `Eine Kopie ist auf dem Weg an ${email}.`,
      callInstead: "Brauchen Sie es schneller?",
      // The in-person visit offered under the confirmation. Only rendered when
      // the company can actually take a booking — see lib/booking/canBookVisit.js.
      bookVisitTitle: "Sollen wir vorbeikommen und es uns ansehen?",
      bookVisitBody:
        "Vereinbaren Sie einen Termin vor Ort, und wir bestätigen Ihren Preis direkt bei Ihnen.",
      bookVisitCta: "Termin vereinbaren",

      emailSubject: (company) => `Ihre Anfrage an ${company}`,
      emailIntro: (company) =>
        `Vielen Dank — ${company} hat Ihre Anfrage. Hier ist, was Sie gesendet haben, für Ihre Unterlagen.`,
    },

    visit: {
      eyebrow: "Ihr Termin",
      loadFailed: "Wir konnten Ihren Termin nicht laden.",
      loadFailedHint:
        "Prüfen Sie den Link in Ihrer E-Mail oder wenden Sie sich direkt an das Unternehmen.",

      aboutEstimate: (number) => `Zu Ihrem Angebot ${number}`,

      whenLabel: "Wann",
      whereLabel: "Wo",
      modeVisit: "Wir kommen zu Ihnen",
      modeCall: "Telefonat — wir rufen Sie an",
      modeVideo: "Videocall — wir schicken Ihnen einen Link per E-Mail",
      addressUnknown: "Adresse wird noch bestätigt",
      depositPaid: (amount) => `Anzahlung von ${amount} bezahlt`,

      changeHeading: "Möchten Sie etwas ändern?",
      rescheduleCta: "Zeit ändern",
      cancelCta: "Diesen Termin absagen",

      cannotCancelled: "Dieser Termin wurde bereits abgesagt.",
      cannotHappened: "Dieser Termin hat bereits stattgefunden.",
      cannotAwaitingPayment:
        "Dieser Termin ist noch nicht bestätigt — die Zahlung ist nicht eingegangen.",
      cannotNotFound: "Zu diesem Link gibt es keinen Termin.",
      cannotTooLate: (notice, company) =>
        `${company} bittet um mindestens ${notice} Vorlauf, deshalb lässt sich dieser Termin hier nicht mehr ändern.`,
      cannotTooLateNoNotice: (company) =>
        `Ihr Termin ist jetzt zu nah, als dass ${company} eine Änderung hier noch annehmen könnte.`,
      noticeHours: (n) => (n === 1 ? "1 Stunde" : `${n} Stunden`),
      callInstead: (company, phone) =>
        phone
          ? `Rufen Sie ${company} unter ${phone} an — dort kann man ihn noch für Sie verschieben.`
          : `Wenden Sie sich an ${company} — dort kann man ihn noch für Sie verschieben.`,

      refundYes: (amount) =>
        `Ihre Anzahlung von ${amount} wird auf die verwendete Karte zurückgebucht.`,
      refundNo: (amount) =>
        `Ihre Anzahlung von ${amount} wird nicht automatisch erstattet — wenden Sie sich deswegen an das Unternehmen.`,
      refundAlready: (amount) =>
        `Ihre Anzahlung von ${amount} wurde bereits erstattet.`,

      cancelConfirmTitle: "Diesen Termin absagen?",
      cancelConfirmBody: (company) =>
        `${company} wird sofort informiert, und Ihre Zeit wird im Kalender wieder frei.`,
      yesCancel: "Ja, absagen",
      keepIt: "Termin behalten",
      cancelledTitle: "Termin abgesagt",
      cancelledBody: (company) =>
        `${company} wurde informiert. Falls das ein Versehen war, melden Sie sich — man findet dort einen neuen Termin für Sie.`,
      cancelledRefunded: (amount) =>
        `Ihre Anzahlung von ${amount} ist auf dem Rückweg. Es kann einige Tage dauern, bis sie auf Ihrem Kontoauszug erscheint.`,

      rescheduleTitle: "Neue Zeit wählen",
      rescheduleKeep: "Meine bisherige Zeit behalten",
      findingTimes: "Termine werden gesucht…",
      timesFailed: "Wir konnten die freien Zeiten gerade nicht laden.",
      pickADay: "Wählen Sie einen Tag, um die Zeiten zu sehen.",
      morning: "Vormittag",
      afternoon: "Nachmittag",
      evening: "Abend",
      nothingThisMonth: "Diesen Monat ist nichts frei.",
      tryNextMonth: "Nächsten Monat versuchen",
      prevMonth: "Voriger Monat",
      nextMonth: "Nächster Monat",
      confirmNewTime: "Meinen Termin hierher verschieben",
      movedTitle: "Ihr Termin wurde verschoben",
      movedBody: (company) =>
        `${company} wurde informiert, und eine neue Bestätigung ist auf dem Weg zu Ihnen.`,

      questions: (company, phone) =>
        phone
          ? `Fragen? Rufen Sie ${company} unter ${phone} an.`
          : `Fragen? Wenden Sie sich an ${nameThenStop(company)}`,

      slotTaken: "Diese Zeit wurde gerade vergeben. Wählen Sie eine andere.",
      travelNext: "Das Team schafft es von dem Termin davor oder danach nicht rechtzeitig zu diesem Zeitpunkt. Der nächste mögliche Termin ist unten ausgewählt — bestätigen Sie ihn, wenn er passt.",
      travelNone: "Das Team schafft es von dem Termin davor oder danach nicht rechtzeitig zu diesem Zeitpunkt. Wählen Sie eine andere Zeit.",
      tooSoon: "Diese Zeit lässt zu wenig Vorlauf. Wählen Sie eine spätere.",
      refundFailed:
        "Wir konnten Ihre Anzahlung gerade nicht erstatten, deshalb wurde nichts abgesagt. Versuchen Sie es gleich noch einmal oder melden Sie sich.",
    },
  },

  // ── Chinese (Simplified), 您 throughout ───────────────────────────────────
  //
  // Mainland zh-Hans. Four decisions worth writing down, because each could
  // reasonably have gone the other way and a later editor should not "fix"
  // them back.
  //
  //   您, and then dropped. Chinese has no tu/vous switch to make, but it does
  //     have the option of leaving the pronoun out, and English puts "your"
  //     in slots where it is only grammar ("Your full name" → 姓名, not
  //     您的姓名). 您 is kept wherever the sentence turns on WHOSE act it is —
  //     等您回复, 等您批准, 在您批准之前 — which is where a homeowner needs to
  //     see themselves in it. 你 is never used: this document carries the
  //     contractor's name and goes to a stranger.
  //   账单, never 发票. 发票 is the state-issued tax receipt, printed through
  //     China's own invoicing system; a contractor's bill is not one. A client
  //     told their 发票 was ready would be waiting for a document that never
  //     arrives. 账单 is also what the staff notices already say
  //     (lib/i18n/teamNoticeCopy.js), so the two surfaces agree.
  //   项目确认书 for the waiver, which is what the English note above asks
  //     for: 确认 is the ordinary word for acknowledging that you have read
  //     something. 免责声明 and 责任免除 are the Chinese for a release of
  //     liability and read exactly as that note warns — you are giving up a
  //     right — and some homeowners stop at it.
  //   定金, not 押金, for the deposit. 押金 is a security deposit you get back
  //     when nothing goes wrong, so refundNo ("not automatically returned")
  //     would contradict the word itself. 定金 is money down against a job.
  //
  // No pctComma: Chinese writes the decimal mark as a point, so the card-fee
  // rate is interpolated raw.
  //
  // › where English has →. The bundled PDF faces carry no U+2192 (checked
  // against their cmaps, not assumed), and a Chinese block is swept for
  // drawability key by key — scripts/check-cjk-pdf-charset.mjs — so an arrow
  // here would be a blank box on a quote. The chevron is in the font, reads
  // the same way at the end of a link, and is what Chinese interfaces use.
  //
  // Chinese does not mark number, so every one/many pair in the English
  // (coats, photos, visitsSold, acrossInvoices, noticeHours…) collapses to a
  // single form. The ternaries are dropped rather than written twice with the
  // same text on both sides.
  zh: {
    // "See the property" on /q/[token] — app/components/StreetViewPeek.js.
    streetView: { see: "查看房屋", hide: "收起", openInMaps: "在 Google 地图中打开", frameTitle: "房屋的街景" },
    portalDocumentsHeading: "文件",

    proposal: {
      contents: "目录",
      yourProject: "您的项目",
      aboutUs: "关于我们",
      beforeAfter: "施工前后",
      importantDocuments: "重要文件",
      testimonials: "客户评价",
      services: "服务项目",
      scopeOfWork: "工作范围",
      priceByArea: "各区域价格",
      quoteTotal: "报价总额",
      acceptQuote: "接受报价",
      day: (n) => `第 ${n} 天`,
      crewOf: (n) => `${n} 人班组`,
      halfDay: "半天",
      paintLine: (products, coats) =>
        products && coats ? `涂料：${products} · ${coats}` : products ? `涂料：${products}` : coats,
      coats: (n) => `${n} 遍`,
      viewDocument: "查看文件 ›",
      before: "施工前",
      after: "施工后",
      recentWork: "近期工程",
      compareHint: "拖动滑块进行对比。",
      documentsHeading: "证书与文件",
      whatClientsSaid: "客户怎么说",
      whatElseWeDo: "我们还做什么",
      watchVideo: "观看我们的介绍视频",
      teamPhotoAlt: "我们的团队",
    },
    // ── /estimate-report/[token] — the instant estimate as a proposal ─────
    rangeProposal: {
      yourEstimate: "您的估价",
      estimateWord: "估价",
      estimatedRange: "估价区间",
      subjectToVisit: "估价 — 需现场看过后确认",
      rangeFor: (option) => `项目：${option}`,
      rangeNote: (company) => `这是根据您提供的情况算出来的。${company} 会在现场看过之后确认最终价格 — 在您批准报价单之前，一切都不具约束力。`,
      noRange: (company) => `${company} 会在现场看过之后确认您的价格。`,
      whatHappensNext: "接下来会怎样",
      bookVisit: "预约现场查看",
      talkToUs: "和我们聊聊",
    },
    // ── Waivers (/w/[token] and inside the proposal) ───────────────────────
    waiverKicker: "项目确认书",
    waiverAttachedTo: (ref) => `附于 ${ref}`,
    waiverIntro: "请逐条阅读，并勾选表示您已了解。签名在最后一步。",
    waiverAcknowledgements: "确认事项",
    waiverSign: "签名",
    waiverAcknowledged: (n, total) => `已确认 ${n} / ${total} 条`,
    signWaiver: "签署确认书",
    waiverTickRemaining: (n) => `还有 ${n} 条确认事项没有勾选，全部勾选后才能签名。`,
    waiverConsent: "我同意在此签名即为我的电子签名，并确认我已阅读并同意本项目确认书。",
    waiverSignedTitle: "确认书已签署 — 谢谢",
    waiverSignedBody: (company) => `副本已发给您，并已归入 ${nameThenStop(company)}`,
    waiverSignedOn: (date) => `签署于 ${date}`,
    waiverSignedBy: (name, date) => `由 ${name} 于 ${date} 签署`,
    waiverAfterNote: "签署后，带有日期、您的姓名和每一条确认事项的副本会发给您，并归入这项工程的档案。报价单本身另行签署。",
    waiverRequiredBeforeApprove: "批准这份报价单之前，请先签署项目确认书。",
    waiverCopyIntro: (company) => `这是您签署的 ${company} 项目确认书副本，见附件。`,
    waiverLinkIntro: (company, title) => `${company} 有一份文件请您阅读并签署：“${title}”。只要一分钟。`,
    waiverOpen: "阅读并确认",
    // /q/[token] — quote approval
    approveThisQuote: "批准这份报价单",
    decline: "拒绝",
    whatsIncluded: "包含哪些内容",
    whatCouldChange: "哪些情况会让这个价格变动",
    termsExplained: "这份报价单上的条款说明",
    optionalExtras: "可选附加项目",
    extrasTickHint:
      "勾选您想加的项目。总额会跟着更新 — 在您批准之前不会收取任何费用。",
    extrasChosen: "批准这份报价单时所选。",
    includesOptionalExtras: "含可选附加项目",
    payOfflineHint: "您将用电子转账或支票付款，而不是刷卡。",
    howTheWorkRuns: "工程怎么进行",
    paymentTerms: "付款条款",
    yourFullName: "姓名全称",
    typeYourName: "输入您的姓名",
    signature: "签名",
    signatureConsent: (total) =>
      `我同意在此签名即为我的电子签名，并表示批准这份 ${total} 的报价单。`,
    approveConfirm: (total) => `批准这份 ${total} 的报价单？`,
    declineConfirm: "拒绝这份报价单？",
    approveSubExtras: (extras) =>
      `含 ${extras} 的可选附加项目。这会告诉他们可以开工了。`,
    approveSubPlain: "这会告诉他们可以开工了。",
    declineSub: "您随时可以请他们重新报价。",
    yesApprove: "是，批准",
    yesDecline: "是，拒绝",
    goBack: "返回",
    approvedTitle: "已批准 — 谢谢",
    approvedBody: (company) =>
      `${company} 已收到通知，会就下一步跟您联系。`,
    declinedTitle: "报价单已拒绝",
    declinedBody: (company) =>
      `${company} 已收到通知。如果是点错了，给他们打个电话就好。`,
    expiredTitle: "这份报价单已过期",
    expiredBody: (company) => `请联系 ${company} 获取最新价格。`,
    approvedCopyIntro: (company) =>
      `感谢您批准 ${company} 的报价单。副本见附件，供您留存。`,
    approvedScheduling: (company) =>
      company ? `${company} 会就工程排期跟您联系。` : "我们会就工程排期跟您联系。",
    approvedViewQuote: "查看您已批准的报价单",
    measuredAt: (address) => `测量地点：${address}`,
    genericError: "出了点问题。请再试一次。",

    connectionLost: "我们没能打开您的报价单。",
    connectionLostHint:
      "可能是信号断了。请检查网络后再试一次 — 没有任何内容发送出去。",
    tryAgain: "再试一次",
    linkInvalidHint:
      "请联系发出这个链接的公司，他们可以给您发一个新的。",

    // ── Financing ────────────────────────────────────────────────────────────
    financingAvailable: "分期付款",
    financingHeading: "按月付款",
    financingMonthly: (monthly) => `每月约 ${monthly}`,
    financingTermsLine: (months, apr) =>
      `按 ${months} 个月、年利率 ${apr} 估算。`,
    financingEstimateNote: (company) =>
      `这只是按 ${company} 所说的条件、以上面的总额为基础做的估算。实际利率、每月还款额和是否通过，由您的贷款机构在您申请时给出。`,
    financingCta: "查看分期方案",
    quoteQuestions: (company, phone) =>
      phone
        ? `有问题？回复这封邮件，或致电 ${company}：${phone}。`
        : `有问题？回复这封邮件，或联系 ${nameThenStop(company)}`,

    // /portal/[token] — account overview
    accountFor: (name) => `${name} 的账户`,
    balanceOwing: "待付金额",
    nothingOutstanding: "没有未付款项。谢谢。",
    acrossInvoices: (n) => `分在 ${n} 份账单上。`,
    invoicesHeading: "账单",
    quotesHeading: "报价单",
    paidNote: (amount) => `已付 ${amount}`,
    dueNote: (date) => `${date} 到期`,
    pay: (amount) => `支付 ${amount}`,
    paid: "已付",
    review: "查看",
    addToOwnQuote: "把这个价格加进您自己的报价单 ›",
    // ── The quote pill, in words a homeowner uses ──────────────────────────
    quoteStatus: {
      draft: "草稿",
      sent: "等您回复",
      accepted: "已批准",
      declined: "已拒绝",
    },
    paymentReceived:
      "已收到付款 — 谢谢。下面可能要过一会儿才显示。",
    demoPayBadge: "演示 — 不会扣卡",
    demoPayBody:
      "这是一个演示账户。下面的按钮展示的，正是客户付款后看到的样子 — 不会要银行卡，不会扣款，也不会有钱转出去。",
    demoPayButton: (amount) => "完成 " + amount + " 的演示付款",
    demoPayNothingOwed: "这份账单没有欠款。",
    payCard: (amount) => `用银行卡支付 ${amount}`,
    payChoice: {
      title: "您想付多少？",
      requested: "本次要付的金额",
      balance: "全部待付金额",
    },
    payBank: (amount) => `从银行账户支付 ${amount}`,
    bankNote: "银行付款要 3–5 个工作日到账。在那之前，账单显示为处理中。",
    bankPendingBanner: "已收到银行付款 — 要 3–5 个工作日到账。到账后账单就会显示为已付。",
    bankPending: "银行付款处理中",
    bankFailed: (reason) => `银行付款失败${reason ? ` — ${reason}` : ""}。您可以再试一次，或改用银行卡支付。`,
    bankOverCap: (max, amount) => `银行扣款每笔最多 ${max} — 这份账单是 ${amount}，所以只能用银行卡支付。`,
    // ── The company's credit-card fee (Company.clientCardSurcharge) ──────
    cardFee: {
      notice: (pct) => `用信用卡付款会收 ${pct}% 的信用卡手续费。借记卡和预付卡不收手续费。`,
      avoidDebit: "用借记卡或预付卡付款？不加手续费 — 付款前您会看到总额。",
      avoidAll: "借记卡、预付卡，以及本页上其他的付款方式，都不收手续费。付款前您会看到总额。",
      formUnavailable: "银行卡表单没能打开。请刷新页面，或换一种付款方式。",
      continue: "继续",
      reenterCard: "请检查您的银行卡信息，然后再试一次。",
      declined: "这笔银行卡付款没有成功。没有扣款 — 请换一张卡，或换一种付款方式。",
      changed: "这份账单的金额变了。请重新确认一次付款。",
      invoiceAmount: "账单金额",
      line: (pct) => `信用卡手续费 ${pct}%`,
      noFeeThisCard: "这是借记卡或预付卡，所以不加手续费。",
      noFeeThisPayment: "这笔付款不加手续费。",
      total: "应付总额",
      cardEnding: (brand, last4) => `${brand ? `${String(brand).toUpperCase()} ` : ""}尾号 ${last4} 的银行卡`,
      noTax: "信用卡手续费单独列出，不对它征收 GST/HST。",
      differentCard: "换一张卡",
      receiptLine: (pct, date) => `信用卡手续费 ${pct}%${date ? ` · ${date}` : ""}`,
      receiptReturned: (pct, date) => `信用卡手续费 ${pct}% 已退回${date ? ` · ${date}` : ""}`,
      payOverTimeWith: (names) => `分期付款（${names.join(" 或 ")}）`,
      payOverTimeNote: "分期付款不收信用卡手续费。方案在下一页选。",
    },
    paymentNotStarted: (company) => `这笔付款没能开始 — 请改用银行卡，或联系 ${nameThenStop(company)}`,
    portalQuestions: (company, phone, email) =>
      `对这些有疑问？请联系 ${nameThenStop(company, phone ? `，电话 ${phone}` : "", email ? ` · ${email}` : "")}`,

    // /portal/[token]/invoices/[id]
    backToAccount: "返回您的账户",
    due: "到期",
    wasDue: "原到期日",
    noItemisedBreakdown: "这份账单没有逐项明细。",
    paidInFull: "已全额付清",
    paidInFullThanks: "已全额付清 — 谢谢",
    invoiceNotFound: "您的账户上没有这份账单。",
    arrangePayment: "请跟我们联系，安排付款。",
    acceptedMethods: (methods) => `可用：${methods}。`,

    portal: {
      nextVisitKicker: "下次上门",
      planKicker: "您的计划",
      upcomingHeading: "即将上门",
      pastHeading: "过往上门",
      between: (from, to) => `${from} 到 ${to} 之间`,
      // Chinese puts no preposition before a clock time — the time itself is
      // the whole phrase, so this slot has nothing to add to it.
      at: (time) => `${time}`,
      withCrew: (name) => `由 ${name} 来做`,
      typeVisit: "上门",
      typeReturn: "回访",
      typeAppointment: "预约",
      typeCall: "电话沟通",
      typeVideo: "视频沟通",
      frequency: {
        weekly: "每周一次",
        monthly: "每月一次",
        quarterly: "每 3 个月一次",
        semiannual: "每年两次",
        annual: "每年一次",
      },
      perVisit: (amount) => `每次 ${amount}`,
      taxIncluded: "含税",
      memberDiscount: (pct) => `已含您的计划 ${pct}% 折扣`,
      included: "包含哪些内容",
      nextDates: "接下来的日期",
      endsOn: (date) => `计划到 ${date} 为止`,
      visitsSold: (n) => `这个计划包含 ${n} 次上门`,
      reschedule: "申请改时间",
      skip: "跳过这次上门",
      rescheduleQuestion: "什么时候对您更方便？",
      skipQuestion: "有什么要我们知道的吗？（可不填）",
      requestPlaceholder: "例如：20 号以后的工作日都行",
      requestExplain: (company) => `${company} 会回复您。在他们确认之前，什么都不变。`,
      requestSend: "发送申请",
      cancel: "取消",
      requested: "申请已发送",
      requestTooLate: "这次上门离得太近了，在这里改不了。请打电话说。",
      requestFailed: "您的申请没能发出去。请再试一次，或打电话。",
      callToChange: "不到一天就要上门了。要改请打电话。",
      photoAlt: "这次上门拍的照片",
      loginEmailSubject: (company) => `您在 ${company} 的账户`,
      loginEmailLabel: "您的账户",
      loginEmailGreeting: (first) => (first ? `${first} 您好，` : "您好，"),
      loginEmailIntro: (company) => `这是您在 ${company} 的账户链接：报价单、账单、上门安排和计划都在一处。`,
      loginEmailButton: "打开您的账户",
      loginEmailKeep: "这个链接只属于您。请不要转给别人，可以存成书签，随时回来看。",
      loginEmailIgnore: "如果这个链接不是您要的，这封邮件可以不管。您账户上的东西一点没变。",
      rescheduleSubject: (what, date) => `改时间：${date} 的${what}`,
      skipSubject: (what, date) => `跳过：${date} 的${what}`,
      requestNoMessage: "没有留言 — 请另外给个日期。",
      maintenanceSubject: (plan) => `安排我的下次上门 — ${plan}`,
      preferredLine: (when) => `我方便的时间：${when}`,
      maintenanceNoNote: "请给我下一次计划内的上门安排一个日期。",
      ticketReplySubject: (subject) => `回复：${subject}`,
      ticketReplyIntro: (who, subject) => `${who} 就“${subject}”回复了：`,
      ticketReplyButton: "查看并回复",
      ticketEmailLabel: "您的请求",
      tickets: {
        heading: "您的请求",
        reportIssue: "反映问题",
        requestWork: "申请施工",
        reportOnVisit: "反映问题",
        reportTitle: "反映问题",
        aboutVisit: (date) => `关于 ${date} 那次上门`,
        typeLabel: "是关于什么的？",
        types: {
          repair: "有东西要修",
          warranty: "保修",
          question: "有个问题",
          billing: "账单",
          reschedule: "改日期",
          maintenance: "保养上门",
        },
        subjectLabel: "简单说一句",
        bodyLabel: "跟我们说说是什么情况",
        photosLabel: "照片（可不填）",
        addPhoto: "添加照片",
        uploading: "正在上传…",
        uploadFailed: "那张照片没能上传。",
        send: "发送",
        cancel: "取消",
        sent: (company) => `已发送。${company} 会在这里和邮件里回复您。`,
        failed: "没能发出去。请再试一次。",
        status: {
          open: "已收到",
          in_progress: "处理中",
          waiting_on_client: "等您回复",
          resolved: "已解决",
          closed: "已关闭",
        },
        you: "您",
        replyPlaceholder: "写回复…",
        sendReply: "发送回复",
        closedNote: "这个请求已关闭。如果还有别的情况，再反映一次就好。",
        workTitle: "申请施工",
        workNewJob: "新的工程或报价",
        workMaintenance: "一次保养上门",
        workService: "哪项服务？",
        workServiceOther: "别的",
        workDescribe: "说说要做的活",
        workDates: "希望的日期（可不填）",
        workDatesPlaceholder: "例如：11 月上旬的工作日都行",
        workSent: (company) => `已发送。${company} 会跟您联系确认。在他们确认之前，不会安排，也不会收费。`,
        workPlan: "哪个计划？",
        workRemaining: (n) => `还剩 ${n} 次计划内上门`,
        workUntilCancelled: "上门会一直做到计划结束",
        workWindow: "您什么时候方便？",
        workWindowPlaceholder: "例如：上午，10 号那一周",
        workNote: "还有别的吗？（可不填）",
        workSetupIntro: (company) => `您还没有保养计划。告诉 ${company} 您想定期照看什么、多久一次，他们会带方案回来。`,
        workSetupDescribe: "要定期照看什么，多久一次？",
        workConfirmNote: (company) => `${company} 会把每一项都确认好，才会定下来。这里不会安排日程，也不会收费。`,
      },
    },

    job: {
      kicker: "您的工程",
      dayOf: (day, total) => `第 ${day} 天，共 ${total} 天`,
      onSchedule: "按计划进行",
      runningLate: "有点落后",
      finished: "已完工",
      started: (date) => `${date} 开工`,
      finishPlanned: (date) => `计划 ${date} 完工`,
      datesToConfirm: "日期待定",
      done: "已完成",
      inProgress: "进行中",
      waitingOn: "等待中",
      upNext: "下一步",
      photos: (n) => `${n} 张照片`,
      onSiteSince: (names, time) => `${names} 从 ${time} 起在现场`,
      photoAdded: (time) => `${time} 加了照片`,
      today: "今天",
      waitingOnStep: (title) => `等${title}`,
      waitingOnExternal: (reason) => `等${reason}`,
      waitingOnApproval: (label) => `等您批准变更单 ${label}`,
      waitingOnYou: "等您",
      reviewAndSign: "查看并签署",
      datesNote: "日期是班组的计划，可能会变。",
      changesHeading: "等您批准的变更",
      approvedChange: (label, date) => `${label} 已于 ${date} 批准`,
      stepsDone: (done, total) => `已完成 ${done} / ${total} 个步骤`,
    },

    // /co/[token] — the change-order addendum, its email and its text.
    changeOrder: {
      kicker: "变更单",
      toQuote: (number) => `附于报价单 ${number}`,
      forClient: (name) => `致 ${name}`,
      originalLine: "原来的项目",
      theChange: "这次的变更",
      photo: (when) => `照片 · ${when}`,
      quoteTotalAsApproved: (date) => (date ? `批准时的报价总额（${date}）` : "批准时的报价总额"),
      priorChanges: "此前已批准的变更",
      thisChange: "本次变更",
      taxOnChange: (rate) => `变更部分的税费 ${rate}`,
      taxUnknown: "本次变更的税费不在这里列出；您的账单会按报价单上的税率写明。",
      newTotal: "新的总额",
      schedule: "工期",
      finishMoves: (from, to, days) => `完工日从 ${from} 改到 ${to}（${days}）`,
      finishMovesBy: (days) => `完工日变动 ${days}`,
      days: (n) => `${n > 0 ? "+" : "−"}${Math.abs(n)} 天`,
      scheduleUnchanged: "工期不变",
      consent: (amount, total) => `我批准这项变更，含税 ${amount}，新的总额为 ${total}。`,
      consentSchedule: (days) => ` 我同时批准工期的变动（${days}）。`,
      approveAndSign: "批准并签署",
      askQuestion: "问个问题",
      footer: (company, phone) => `您签的那份原报价单不变；这份附录是加在它上面的。有问题？回复这条短信，或联系 ${nameThenStop(company, phone ? `，电话 ${phone}` : "")}`,
      approvedTitle: "已批准 — 谢谢",
      approvedBody: (company) => `${company} 已收到您签署的批准，会按变更接着做。`,
      approvedOn: (date) => `${date} 已批准。`,
      withdrawnTitle: "这项变更已撤回",
      withdrawnBody: (company) => `${company} 撤回了这份变更单。您的报价单没有变化。`,
      notFound: "这个链接无效。",
      notFoundBody: "请联系跟您合作的那家公司，他们可以发一个新的给您。",
      signFailed: "这会儿没能记下您的批准。过一会儿再试一次。",
      emailSubject: (label, company) => `来自 ${company} 的${label} — 请查看并签署`,
      emailIntro: (name, label, number) => `${name} 您好，您的工程有一项变更（${label}${number ? `，附于报价单 ${number}` : ""}），要您批准之后才能接着做。`,
      emailButton: "查看并签署",
      emailFooter: "在您签署之前，您的报价单和账单都不会变。",
      smsText: (company, label, url) => `${company}：您工程的变更单 ${label} 要您批准 — 请在这里查看并签署：${url}`,
      payNow: (amount) => `现在支付 ${amount}`,
      payNowHint: "会打开这项变更的账单，您可以在线付款。",
      payFailed: "这会儿没能打开付款页面。过一会儿再试一次。",
      paidNote: "这项变更已经付过了。谢谢。",
      onInvoiceNote: (number) => `这项变更在您的账单 ${number} 上。`,
      viewInvoice: (number) => `查看账单 ${number}`,
    },

    // ── /f/[companySlug]/[funnelSlug] — the public lead funnel ────────────
    funnel: {
      unavailable: "这个页面现在打不开。",
      progress: (n, total) => `第 ${n} 步，共 ${total} 步`,
      getStarted: "开始",
      submit: "提交",
      thanks: "谢谢！",
      estimateFailed: "这会儿算不出来。",
      // Says a minimum exists, never what it is — the floor is a rate.
      minimumApplied: "这项活低于我们的最低收费，所以按最低收费算。",
      estimateNote: (company) =>
        `这是按您提供的情况做的估算，不是最终报价。${company} 会先确认，之后才算定下来。`,
      perVisit: "每次",
      errEmail: "这个邮箱地址看着不对。请检查后再试一次。",
    },

    selfQuote: {
      documentWord: "请求",
      eyebrow: "索取报价",
      languageLabel: "语言",

      step1Title: "我们能帮您做什么？",
      step1Hint: "挑最接近的一项 — 细节我们来理。",
      noServices: (phone) =>
        `这家公司还没有设好自己的服务项目。请直接跟他们联系${phone ? `，电话 ${phone}` : ""}。`,

      step2Hint: "大概的数字就行 — 这里填的都不具约束力。",
      designKitchen: "想自己画？自己设计厨房，把图发给我们 ›",
      timelineLabel: "您想什么时候开工？",
      timelineAsap: "越快越好",
      timeline2Weeks: "2 周之内",
      timeline1To3Months: "接下来 1–3 个月",
      timelineExploring: "先了解一下",
      budgetLabel: "大概的预算？",
      optional: "（可不填）",
      budgetUnder: (s) => `${s}1,000 以下`,
      budgetLow: (s) => `${s}1,000 – ${s}5,000`,
      budgetMid: (s) => `${s}5,000 – ${s}15,000`,
      budgetHigh: (s) => `${s}15,000 以上`,
      budgetUnsure: "还不确定",
      notesLabel: "还有什么要我们知道的？",
      notesPlaceholder: "照片、时间、进出是否方便，任何特别的情况…",
      continueCta: "继续",

      step3Title: "报价发到哪里？",
      step3Hint: "邮箱或电话，留一个就够了。",
      namePlaceholder: "您的姓名",
      emailPlaceholder: "邮箱",
      phonePlaceholder: "电话",
      addressPlaceholder: "活在哪里？",
      errAddress: "请告诉我们施工地址。",

      uploadLabel: "加照片、视频或 PDF 图纸",
      uploadHint:
        "一张照片、一段短视频或您的 PDF 图纸，能帮我们报得更准。",
      uploadDocumentFallback: "PDF 图纸",
      uploadBusy: "正在上传…",
      uploadLimit: (n) => `最多可以附 ${n} 个文件。`,
      uploadFailed:
        "上传失败 — 请检查网络后再试一次。",
      uploadRejected: "这个文件没能上传。",
      uploadTooLarge: (size, limit) => `这个文件有 ${size} — 一次最多只能传 ${limit}。请把照片拍小一点，或把它缩小后再试一次。`,
      uploadInICloud:
        "这张照片还在 iCloud 里，手机没有可以交出来的文件。请先在照片应用里打开它，等它下载完，再添加一次。",
      uploadWrongType:
        "这个文件不是我们能接收的照片、视频或 PDF。请添加 JPEG、PNG、HEIC、MP4、MOV 或 PDF。",
      uploadStalled:
        "这个上传卡住不动了 — 可能是信号断了。请再试一次；如果又卡住，请换到信号更好的地方。",
      uploadClipTooLong: (size, limit) =>
        `这段视频有 ${size} — 一次最多只能发 ${limit}。请发一段更短的视频，或者先在手机上把它剪短。`,
      uploadSkipped: (details, uploaded) =>
        uploaded > 0 ? `${details} 另外 ${uploaded} 个文件已经传好了。` : details,
      uploadLimits: (photoLimit, clipLimit, count) =>
        `照片不超过 ${photoLimit}，视频不超过 ${clipLimit}（1080p 约 90 秒，4K 约 15 秒），一次 ${count} 个。`,
      uploadRemove: "移除",
      back: "返回",
      sendCta: "发送我的请求",
      noObligation: (company) =>
        `没有任何义务。${company} 会带着价格跟您联系。`,

      errName: "请告诉我们您的姓名。",
      errContact: "留个邮箱或电话，我们好回复您。",
      errSend: "没能发出您的请求。",
      linkInvalid: "这个链接无效。",
      linkInvalidHint:
        "请检查链接，或直接跟这家公司联系。",

      confirmTitle: "请求已收到",
      confirmIntro: (company) =>
        `下面这些 ${company} 都收到了，他们会带着价格跟您联系。`,
      requestedHeading: "您提的要求",
      nextHeading: "接下来会怎样",
      next1Title: "他们看",
      next1Body:
        "您填的内容连同您附的东西，会马上到这家公司那里。",
      next2Title: "他们定价",
      next2Body:
        "由人来算您这项活的真实成本 — 这里没有一个数字是自动定出来的。",
      next3Title: "您收到报价单",
      next3Body:
        "它会以一份文件送到，您可以读、可以问、可以批准。在您批准之前，什么都没定下来。",
      estimateLabel: "估价区间",
      beforeTax: "不含税",
      gatedNote:
        "现在还不显示价格 — 这个请求还没有定价。这是有意这么做的：您拿到的数字，会是有人愿意为它负责的数字。",
      submittedLabel: "提交时间",
      copySentTo: (email) => `副本正在发往 ${email}。`,
      callInstead: "要得更急？",
      bookVisitTitle: "要我们过去看看吗？",
      bookVisitBody:
        "约我们上门，我们在现场给您确认价格。",
      bookVisitCta: "预约上门",

      emailSubject: (company) => `您发给 ${company} 的请求`,
      emailIntro: (company) =>
        `谢谢 — ${company} 已收到您的请求。以下是您发过来的内容，供您留存。`,
    },

    // /visit/[token] — the visit a homeowner already has booked.
    visit: {
      eyebrow: "您的预约",
      loadFailed: "我们没能打开您的预约。",
      loadFailedHint:
        "请检查邮件里的链接，或直接跟这家公司联系。",

      aboutEstimate: (number) => `关于您的估价 ${number}`,

      whenLabel: "时间",
      whereLabel: "地点",
      modeVisit: "我们上门找您",
      modeCall: "电话沟通 — 我们打给您",
      modeVideo: "视频沟通 — 我们把链接发到邮箱",
      addressUnknown: "地址待确认",
      depositPaid: (amount) => `已付定金 ${amount}`,

      changeHeading: "要改点什么吗？",
      rescheduleCta: "改时间",
      cancelCta: "取消这次预约",

      cannotCancelled: "这次预约已经取消了。",
      cannotHappened: "这次预约已经进行过了。",
      cannotAwaitingPayment:
        "这次预约还没确认 — 付款还没到。",
      cannotNotFound: "这个链接找不到对应的预约。",
      cannotTooLate: (notice, company) =>
        `${company} 要求至少提前 ${notice} 通知，所以这次预约已经不能在这里改了。`,
      cannotTooLateNoNotice: (company) =>
        `现在离您的预约太近了，${company} 没法在这里受理改动。`,
      noticeHours: (n) => `${n} 小时`,
      callInstead: (company, phone) =>
        phone
          ? `致电 ${company}：${phone} — 他们还是可以帮您改的。`
          : `联系 ${company} — 他们还是可以帮您改的。`,

      refundYes: (amount) =>
        `您的 ${amount} 定金会退回到您付款的那张卡上。`,
      refundNo: (amount) =>
        `您的 ${amount} 定金不会自动退回 — 请跟他们联系说一下。`,
      refundAlready: (amount) =>
        `您的 ${amount} 定金已经退回了。`,

      cancelConfirmTitle: "取消这次预约？",
      cancelConfirmBody: (company) =>
        `${company} 会马上收到通知，您的这个时段也回到他们的日程上。`,
      yesCancel: "是，取消",
      keepIt: "保留我的预约",
      cancelledTitle: "预约已取消",
      cancelledBody: (company) =>
        `${company} 已收到通知。如果是点错了，跟他们说一声，他们会给您另找一个时间。`,
      cancelledRefunded: (amount) =>
        `您的 ${amount} 定金正在退回。可能要过几天才会在您的账单上看到。`,

      rescheduleTitle: "挑一个新时间",
      rescheduleKeep: "保留现在的时间",
      findingTimes: "正在找时间…",
      timesFailed: "我们这会儿没能打开可预约的时间。",
      pickADay: "先挑一天，再看那天的时间。",
      morning: "上午",
      afternoon: "下午",
      evening: "晚上",
      nothingThisMonth: "这个月没有空的。",
      tryNextMonth: "看看下个月",
      prevMonth: "上个月",
      nextMonth: "下个月",
      confirmNewTime: "把我的预约改到这里",
      movedTitle: "您的预约已经改了",
      movedBody: (company) =>
        `${company} 已收到通知，新的确认正在发给您。`,

      questions: (company, phone) =>
        phone
          ? `有问题？致电 ${company}：${phone}。`
          : `有问题？请联系 ${nameThenStop(company)}`,

      slotTaken: "这个时间刚刚被人占了。请另挑一个。",
      travelNext: "从前一次或后一次上门赶过来，班组来不及在那个时间到。下面已经挑好了他们能到的下一个时间 — 合适的话请确认。",
      travelNone: "从前一次或后一次上门赶过来，班组来不及在那个时间到。请另挑一个时间。",
      tooSoon:
        "那个时间留给他们的余地太少了。请挑晚一些的。",
      refundFailed:
        "我们这会儿没能退回您的定金，所以什么都没有取消。过一会儿再试一次，或跟他们联系。",
    },
  },

  // ── Korean, 고객님 and -습니다 throughout ─────────────────────────────────
  //
  // Standard (South) Korean. Five decisions worth writing down, because each
  // could reasonably have gone the other way and a later editor should not
  // "fix" them back.
  //
  //   청구서, never 세금계산서. 세금계산서 is the tax invoice issued through
  //     the National Tax Service's own system, and a field-service contractor
  //     billing a homeowner is not issuing one. A client told their
  //     세금계산서 was ready would be waiting for a document that never
  //     arrives. 영수증 is kept for the receipt, 견적서 for the quote.
  //   공사 확인서 for the waiver, which is what the English note above asks
  //     for: 확인 is the ordinary word for acknowledging that you have read
  //     something. 면책 동의서 and 책임 면제 각서 are the Korean for a release
  //     of liability and read exactly as that note warns — you are signing a
  //     right away — and some homeowners stop at it.
  //   계약금, not 보증금 or 예약금, for the deposit. 보증금 is a security
  //     deposit you get back when nothing goes wrong, so refundNo ("not
  //     automatically returned") would contradict the word itself. 계약금 is
  //     money down against a job.
  //   companyDisplayName, not nameThenStop, for the company's name. Korean is
  //     verb-final, so no sentence a homeowner reads can END on the name — it
  //     always carries a particle and a verb after it. nameThenStop would
  //     print "TrueFinish Cabinets Inc.에서", a full stop stranded mid-
  //     sentence. companyDisplayName still trims the stored trailing space,
  //     which is the half of lib/i18n/companyName.js that applies here.
  //   Only particles that do not alternate on the preceding sound go after an
  //     interpolated value: 에, 에서, 의, 입니다, 만큼, 전액이. A Latin company
  //     name, a formatted amount or a localised date can end in any sound, so
  //     은/는, 이/가, 을/를 and 로/으로 after a {placeholder} would be wrong
  //     half the time. Where the English wanted one, the sentence is recast —
  //     "the new total is {total}" ends 입니다, and a phone number is followed
  //     by 번으로, which is fixed because 번 supplies the consonant.
  //     finishMoves keeps the written "(으)로" hedge that Korean forms use
  //     when the following noun is variable.
  //
  // No pctComma: Korean writes the decimal mark as a point, so the card-fee
  // rate is interpolated raw.
  //
  // › where English has →, as in zh: the bundled PDF faces carry no U+2192
  // (read out of their cmaps), so an arrow here would be a blank box on a
  // quote. The Korean face is Hangul-only — every other character on a Korean
  // PDF is drawn from Noto Sans — and every syllable below is inside the
  // KS X 1001 subset the face was cut to (scripts/check-cjk-pdf-charset.mjs).
  //
  // Korean does not mark number, so every one/many pair in the English
  // (coats, photos, visitsSold, acrossInvoices, noticeHours, days,
  // waiverTickRemaining, workRemaining) collapses to a single form. The
  // ternaries are dropped rather than written twice with the same text on both
  // sides. Counters do the work instead: 회 for visits and coats, 장 for
  // photos, 건 for invoices, 개 for acknowledgements and steps.
  ko: {
    // "See the property" on /q/[token] — app/components/StreetViewPeek.js.
    streetView: { see: "주택 보기", hide: "접기", openInMaps: "Google 지도에서 열기", frameTitle: "주택 스트리트 뷰" },
    portalDocumentsHeading: "문서",

    proposal: {
      contents: "목차",
      yourProject: "고객님의 공사",
      aboutUs: "회사 소개",
      beforeAfter: "시공 전후",
      importantDocuments: "주요 서류",
      testimonials: "고객 후기",
      services: "서비스 항목",
      scopeOfWork: "작업 범위",
      priceByArea: "공간별 금액",
      quoteTotal: "견적 합계",
      acceptQuote: "견적서 수락",
      day: (n) => `${n}일차`,
      crewOf: (n) => `작업자 ${n}명`,
      halfDay: "반나절",
      paintLine: (products, coats) =>
        products && coats ? `도료: ${products} · ${coats}` : products ? `도료: ${products}` : coats,
      coats: (n) => `${n}회 도장`,
      viewDocument: "서류 보기 ›",
      before: "시공 전",
      after: "시공 후",
      recentWork: "최근 시공 사례",
      compareHint: "손잡이를 좌우로 끌어 비교해 보세요.",
      documentsHeading: "증명서 및 서류",
      whatClientsSaid: "고객이 남긴 말",
      whatElseWeDo: "그 외에 하는 일",
      watchVideo: "소개 영상 보기",
      teamPhotoAlt: "저희 팀",
    },
    // ── /estimate-report/[token] — the instant estimate as a proposal ─────
    rangeProposal: {
      yourEstimate: "고객님의 예상 금액",
      estimateWord: "예상 금액",
      estimatedRange: "예상 금액 범위",
      subjectToVisit: "예상 금액 — 현장 방문 후 확정",
      rangeFor: (option) => `대상: ${option}`,
      rangeNote: (company) => `알려 주신 내용을 바탕으로 산출한 금액입니다. ${companyDisplayName(company)}에서 현장을 직접 확인한 뒤 최종 금액을 확정해 드립니다. 고객님이 견적서를 승인하시기 전까지는 어떤 것도 확정되지 않습니다.`,
      noRange: (company) => `${companyDisplayName(company)}에서 현장 방문 후 금액을 확정해 드립니다.`,
      whatHappensNext: "다음 절차",
      bookVisit: "현장 방문 예약",
      talkToUs: "문의하기",
    },
    // ── Waivers (/w/[token] and inside the proposal) ───────────────────────
    waiverKicker: "공사 확인서",
    waiverAttachedTo: (ref) => `${ref}에 첨부됨`,
    waiverIntro: "각 항목을 읽으신 뒤 이해하셨다는 표시에 체크해 주세요. 서명은 마지막 단계입니다.",
    waiverAcknowledgements: "확인 항목",
    waiverSign: "서명",
    waiverAcknowledged: (n, total) => `${total}개 중 ${n}개 확인`,
    signWaiver: "확인서 서명",
    waiverTickRemaining: (n) => `남은 확인 항목 ${n}개에 체크하시면 서명할 수 있습니다.`,
    waiverConsent: "여기에 서명하는 것이 본인의 전자 서명이며, 이 공사 확인서를 읽고 그 내용에 동의함을 확인합니다.",
    waiverSignedTitle: "확인서 서명 완료 — 감사합니다",
    waiverSignedBody: (company) => `사본을 보내 드렸으며, ${companyDisplayName(company)}에 함께 보관됩니다.`,
    waiverSignedOn: (date) => `${date} 서명`,
    waiverSignedBy: (name, date) => `${name}님이 ${date}에 서명`,
    waiverAfterNote: "서명하시면 날짜와 성명, 각 확인 항목이 담긴 사본이 고객님께 전송되고 이 공사에 함께 보관됩니다. 견적서 자체는 따로 서명합니다.",
    waiverRequiredBeforeApprove: "이 견적서를 승인하시기 전에 공사 확인서에 서명해 주세요.",
    waiverCopyIntro: (company) => `${companyDisplayName(company)}의 공사 확인서 서명 사본을 첨부했습니다.`,
    waiverLinkIntro: (company, title) => `${companyDisplayName(company)}에서 읽고 서명하실 문서를 보냈습니다: "${title}". 1분이면 됩니다.`,
    waiverOpen: "읽고 확인하기",
    // /q/[token] — quote approval
    approveThisQuote: "이 견적서 승인",
    decline: "거절",
    whatsIncluded: "포함 내용",
    whatCouldChange: "이 금액이 달라질 수 있는 경우",
    termsExplained: "이 견적서의 조건 설명",
    optionalExtras: "선택 추가 항목",
    extrasTickHint:
      "추가하고 싶은 항목에 체크해 주세요. 합계는 바로 반영되며, 승인하시기 전까지는 청구되지 않습니다.",
    extrasChosen: "이 견적서를 승인하실 때 선택하신 항목입니다.",
    includesOptionalExtras: "선택 추가 항목 포함",
    payOfflineHint: "카드 대신 계좌 이체나 수표로 결제하시게 됩니다.",
    howTheWorkRuns: "작업 진행 방식",
    paymentTerms: "결제 조건",
    yourFullName: "성명",
    typeYourName: "성명을 입력해 주세요",
    signature: "서명",
    signatureConsent: (total) =>
      `여기에 서명하는 것이 본인의 전자 서명이며, 이 견적서를 ${total}에 승인함을 확인합니다.`,
    approveConfirm: (total) => `이 견적서를 ${total}에 승인하시겠습니까?`,
    declineConfirm: "이 견적서를 거절하시겠습니까?",
    approveSubExtras: (extras) =>
      `선택 추가 항목 ${extras}만큼 포함됩니다. 승인하시면 작업을 진행하라는 뜻이 됩니다.`,
    approveSubPlain: "승인하시면 작업을 진행하라는 뜻이 됩니다.",
    declineSub: "언제든 수정된 견적서를 요청하실 수 있습니다.",
    yesApprove: "네, 승인합니다",
    yesDecline: "네, 거절합니다",
    goBack: "뒤로",
    approvedTitle: "승인 완료 — 감사합니다",
    approvedBody: (company) =>
      `${companyDisplayName(company)}에 알림이 전달되었으며, 다음 절차에 대해 연락드립니다.`,
    declinedTitle: "견적서 거절됨",
    declinedBody: (company) =>
      `${companyDisplayName(company)}에 알림이 전달되었습니다. 착오였다면 전화로 알려 주세요.`,
    expiredTitle: "이 견적서는 유효 기간이 지났습니다",
    expiredBody: (company) => `최신 금액은 ${companyDisplayName(company)}에 문의해 주세요.`,
    approvedCopyIntro: (company) =>
      `${companyDisplayName(company)}의 견적서를 승인해 주셔서 감사합니다. 기록용 사본을 첨부했습니다.`,
    approvedScheduling: (company) =>
      company ? `${companyDisplayName(company)}에서 작업 일정에 대해 연락드립니다.` : "작업 일정에 대해 연락드리겠습니다.",
    approvedViewQuote: "승인하신 견적서 보기",
    measuredAt: (address) => `측정 위치: ${address}`,
    genericError: "문제가 발생했습니다. 다시 시도해 주세요.",

    connectionLost: "견적서를 불러오지 못했습니다.",
    connectionLostHint:
      "통신이 끊겼을 수 있습니다. 연결을 확인하고 다시 시도해 주세요. 전송된 내용은 없습니다.",
    tryAgain: "다시 시도",
    linkInvalidHint:
      "링크를 보낸 업체에 연락하시면 새 링크를 보내 드립니다.",

    // ── Financing ────────────────────────────────────────────────────────────
    financingAvailable: "할부 금융",
    financingHeading: "월 분할 납부",
    financingMonthly: (monthly) => `월 약 ${monthly}`,
    financingTermsLine: (months, apr) =>
      `${months}개월, 연이율 ${apr} 기준 예상 금액입니다.`,
    financingEstimateNote: (company) =>
      `${companyDisplayName(company)}에서 안내한 조건과 위 합계를 기준으로 한 예상치일 뿐입니다. 실제 이율과 납입액, 승인 여부는 신청하실 때 금융사가 제시합니다.`,
    financingCta: "할부 조건 보기",
    quoteQuestions: (company, phone) =>
      phone
        ? `문의 사항이 있으시면 이메일에 답장하시거나 ${companyDisplayName(company)} ${phone}번으로 전화해 주세요.`
        : `문의 사항이 있으시면 이메일에 답장하시거나 ${companyDisplayName(company)}에 연락해 주세요.`,

    // /portal/[token] — account overview
    accountFor: (name) => `${name} 고객 계정`,
    balanceOwing: "미결제 잔액",
    nothingOutstanding: "미결제 금액이 없습니다. 감사합니다.",
    acrossInvoices: (n) => `청구서 ${n}건에 대한 금액입니다.`,
    invoicesHeading: "청구서",
    quotesHeading: "견적서",
    paidNote: (amount) => `${amount} 결제 완료`,
    dueNote: (date) => `납기 ${date}`,
    pay: (amount) => `${amount} 결제`,
    paid: "결제 완료",
    review: "검토",
    addToOwnQuote: "이 금액을 내 견적서에 추가 ›",
    quoteStatus: {
      draft: "임시 저장",
      sent: "고객님의 회신 대기",
      accepted: "승인됨",
      declined: "거절됨",
    },
    paymentReceived:
      "결제가 완료되었습니다. 감사합니다. 아래에 표시되기까지 잠시 걸릴 수 있습니다.",
    demoPayBadge: "시연용 — 카드에 청구되지 않습니다",
    demoPayBody:
      "이 계정은 시연용입니다. 아래 버튼은 고객이 결제한 뒤 보게 되는 화면을 그대로 보여 줍니다. 카드 정보를 받지도, 청구하지도 않으며 돈이 움직이지도 않습니다.",
    demoPayButton: (amount) => `${amount} 시연 결제 완료`,
    demoPayNothingOwed: "이 청구서에는 미결제 금액이 없습니다.",
    payCard: (amount) => `카드로 ${amount} 결제`,
    payChoice: {
      title: "얼마를 결제하시겠습니까?",
      requested: "요청 금액",
      balance: "미결제 잔액 전액",
    },
    payBank: (amount) => `계좌에서 ${amount} 결제`,
    bankNote: "계좌 결제는 영업일 기준 3~5일이 걸립니다. 그때까지 청구서는 처리 중으로 표시됩니다.",
    bankPendingBanner: "계좌 결제가 접수되었습니다. 영업일 기준 3~5일이 걸리며, 완료되면 청구서가 결제 완료로 표시됩니다.",
    bankPending: "계좌 결제 처리 중",
    bankFailed: (reason) => `계좌 결제가 실패했습니다${reason ? ` — ${reason}` : ""}. 다시 시도하시거나 카드로 결제해 주세요.`,
    bankOverCap: (max, amount) => `계좌 자동이체는 1회 ${max}까지 가능합니다. 이 청구서 금액은 ${amount}입니다. 한도를 넘으므로 카드로만 결제하실 수 있습니다.`,
    cardFee: {
      notice: (pct) => `신용카드로 결제하시면 ${pct}%의 수수료가 부과됩니다. 체크카드와 선불카드에는 수수료가 없습니다.`,
      avoidDebit: "체크카드나 선불카드로 결제하시나요? 수수료는 붙지 않으며, 결제 전에 합계를 확인하실 수 있습니다.",
      avoidAll: "체크카드와 선불카드, 그리고 이 페이지의 다른 결제 수단에는 수수료가 없습니다. 결제 전에 합계를 확인하실 수 있습니다.",
      formUnavailable: "카드 입력란을 불러오지 못했습니다. 페이지를 새로 고치시거나 다른 결제 수단을 이용해 주세요.",
      continue: "계속",
      reenterCard: "카드 정보를 다시 확인하고 시도해 주세요.",
      declined: "이 카드 결제가 처리되지 않았습니다. 청구된 금액은 없습니다. 다른 카드나 다른 결제 수단을 이용해 주세요.",
      changed: "이 청구서의 금액이 변경되었습니다. 결제 내용을 다시 확인해 주세요.",
      invoiceAmount: "청구 금액",
      line: (pct) => `신용카드 수수료 ${pct}%`,
      noFeeThisCard: "체크카드 또는 선불카드이므로 카드 수수료가 붙지 않습니다.",
      noFeeThisPayment: "이 결제에는 카드 수수료가 붙지 않습니다.",
      total: "결제 합계",
      cardEnding: (brand, last4) => `${brand ? `${String(brand).toUpperCase()} ` : ""}카드 끝번호 ${last4}`,
      noTax: "신용카드 수수료는 따로 표시되며, 부가가치세가 적용되지 않습니다.",
      differentCard: "다른 카드 사용",
      receiptLine: (pct, date) => `신용카드 수수료 ${pct}%${date ? ` · ${date}` : ""}`,
      receiptReturned: (pct, date) => `신용카드 수수료 ${pct}% 환불${date ? ` · ${date}` : ""}`,
      payOverTimeWith: (names) => `분할 결제 (${names.join(" 또는 ")})`,
      payOverTimeNote: "분할 결제에는 신용카드 수수료가 붙지 않습니다. 다음 페이지에서 납부 방식을 선택하시게 됩니다.",
    },
    paymentNotStarted: (company) => `이 결제를 시작하지 못했습니다. 카드로 시도해 보시거나 ${companyDisplayName(company)}에 연락해 주세요.`,
    portalQuestions: (company, phone, email) =>
      `이 내용에 대해 문의 사항이 있으시면 ${companyDisplayName(company)}에 연락해 주세요.${phone ? ` 전화 ${phone}` : ""}${email ? ` · ${email}` : ""}`,

    // /portal/[token]/invoices/[id]
    backToAccount: "내 계정으로 돌아가기",
    due: "납기일",
    wasDue: "지난 납기일",
    noItemisedBreakdown: "이 청구서에는 항목별 내역이 없습니다.",
    paidInFull: "전액 결제 완료",
    paidInFullThanks: "전액 결제 완료 — 감사합니다",
    invoiceNotFound: "그 청구서는 고객님 계정에 없습니다.",
    arrangePayment: "결제 방법을 정하기 위해 연락 주세요.",
    acceptedMethods: (methods) => `가능한 결제 수단: ${methods}.`,

    portal: {
      nextVisitKicker: "다음 방문",
      planKicker: "고객님의 관리 계획",
      upcomingHeading: "예정된 방문",
      pastHeading: "지난 방문",
      between: (from, to) => `${from}에서 ${to} 사이`,
      at: (time) => `${time}에`,
      withCrew: (name) => `담당: ${name}`,
      typeVisit: "방문",
      typeReturn: "재방문",
      typeAppointment: "예약",
      typeCall: "전화 통화",
      typeVideo: "영상 통화",
      frequency: {
        weekly: "매주",
        monthly: "매월",
        quarterly: "3개월마다",
        semiannual: "연 2회",
        annual: "연 1회",
      },
      perVisit: (amount) => `회당 ${amount}`,
      taxIncluded: "세금 포함",
      memberDiscount: (pct) => `회원 할인 ${pct}% 적용`,
      included: "포함 내용",
      nextDates: "다음 일정",
      endsOn: (date) => `관리 계획은 ${date}까지입니다`,
      visitsSold: (n) => `이 계획에는 방문 ${n}회가 포함됩니다`,
      reschedule: "일정 변경 요청",
      skip: "이번 방문 건너뛰기",
      rescheduleQuestion: "언제가 더 편하신가요?",
      skipQuestion: "알려 주실 내용이 있나요? (선택)",
      requestPlaceholder: "예: 20일 이후 평일 아무 때나",
      requestExplain: (company) => `${companyDisplayName(company)}에서 답변해 드립니다. 확인 전까지는 아무것도 변경되지 않습니다.`,
      requestSend: "요청 보내기",
      cancel: "취소",
      requested: "요청이 전송되었습니다",
      requestTooLate: "이 방문은 날짜가 너무 가까워 여기서는 변경할 수 없습니다. 전화로 문의해 주세요.",
      requestFailed: "요청을 보내지 못했습니다. 다시 시도하시거나 전화해 주세요.",
      callToChange: "하루도 남지 않았습니다. 변경은 전화로 부탁드립니다.",
      photoAlt: "이번 방문에서 찍은 사진",
      loginEmailSubject: (company) => `${companyDisplayName(company)}의 고객 계정`,
      loginEmailLabel: "고객 계정",
      loginEmailGreeting: (first) => (first ? `${first}님, 안녕하세요.` : "안녕하세요."),
      loginEmailIntro: (company) => `${companyDisplayName(company)}의 고객 계정 링크입니다. 견적서와 청구서, 방문 일정, 관리 계획을 한곳에서 보실 수 있습니다.`,
      loginEmailButton: "내 계정 열기",
      loginEmailKeep: "이 링크는 고객님 전용입니다. 다른 사람과 공유하지 마시고, 즐겨찾기에 추가해 언제든 다시 보세요.",
      loginEmailIgnore: "이 링크를 요청하지 않으셨다면 이 메일은 무시하셔도 됩니다. 계정에 변경된 내용은 없습니다.",
      rescheduleSubject: (what, date) => `${date} ${what} 일정 변경`,
      skipSubject: (what, date) => `${date} ${what} 건너뛰기`,
      requestNoMessage: "메시지 없음 — 다른 날짜를 제안해 주세요.",
      maintenanceSubject: (plan) => `다음 방문 예약 — ${plan}`,
      preferredLine: (when) => `편한 시기: ${when}`,
      maintenanceNoNote: "다음 포함 방문 날짜를 제안해 주세요.",
      ticketReplySubject: (subject) => `Re: ${subject}`,
      ticketReplyIntro: (who, subject) => `${who}님이 “${subject}”에 답변했습니다:`,
      ticketReplyButton: "확인 후 답변",
      ticketEmailLabel: "고객님의 요청",
      tickets: {
        heading: "고객님의 요청",
        reportIssue: "문제 신고",
        requestWork: "작업 요청",
        reportOnVisit: "문제 신고",
        reportTitle: "문제 신고",
        aboutVisit: (date) => `${date} 방문 관련`,
        typeLabel: "어떤 내용인가요?",
        types: {
          repair: "고쳐야 할 것이 있습니다",
          warranty: "하자 보수 요청",
          question: "문의 사항",
          billing: "청구 관련",
          reschedule: "날짜 변경",
          maintenance: "정기 관리 방문",
        },
        subjectLabel: "간단한 제목",
        bodyLabel: "어떤 상황인지 알려 주세요",
        photosLabel: "사진 (선택)",
        addPhoto: "사진 추가",
        uploading: "업로드 중…",
        uploadFailed: "이 사진은 업로드할 수 없습니다.",
        send: "보내기",
        cancel: "취소",
        sent: (company) => `전송되었습니다. ${companyDisplayName(company)}에서 이곳과 이메일로 답변해 드립니다.`,
        failed: "전송하지 못했습니다. 다시 시도해 주세요.",
        status: {
          open: "접수됨",
          in_progress: "처리 중",
          waiting_on_client: "고객님 회신 대기",
          resolved: "처리 완료",
          closed: "종료",
        },
        you: "고객님",
        replyPlaceholder: "답변을 입력해 주세요…",
        sendReply: "답변 보내기",
        closedNote: "이 요청은 종료되었습니다. 다른 일이 생기면 새로 신고해 주세요.",
        workTitle: "작업 요청",
        workNewJob: "새 공사 또는 견적",
        workMaintenance: "정기 관리 방문",
        workService: "어떤 서비스인가요?",
        workServiceOther: "그 외",
        workDescribe: "작업 내용을 알려 주세요",
        workDates: "희망 날짜 (선택)",
        workDatesPlaceholder: "예: 11월 초 평일 아무 때나",
        workSent: (company) => `전송되었습니다. ${companyDisplayName(company)}에서 확인 후 연락드립니다. 확인 전까지는 예약이나 청구가 이루어지지 않습니다.`,
        workPlan: "어떤 계획인가요?",
        workRemaining: (n) => `포함 방문 ${n}회 남음`,
        workUntilCancelled: "계획이 끝날 때까지 방문이 계속됩니다",
        workWindow: "언제가 편하신가요?",
        workWindowPlaceholder: "예: 오전, 10일이 있는 주",
        workNote: "그 밖에 알려 주실 내용이 있나요? (선택)",
        workSetupIntro: (company) => `아직 정기 관리 계획이 없으십니다. 정기적으로 관리받고 싶은 부분과 주기를 ${companyDisplayName(company)}에 알려 주시면 가능한 방안을 안내해 드립니다.`,
        workSetupDescribe: "무엇을, 얼마나 자주 관리하면 좋을까요?",
        workConfirmNote: (company) => `${companyDisplayName(company)}에서 예약 전에 모든 내용을 확인합니다. 이 페이지에서 일정이 잡히거나 비용이 청구되지는 않습니다.`,
      },
    },

    job: {
      kicker: "고객님의 공사",
      dayOf: (day, total) => `${total}일 중 ${day}일차`,
      onSchedule: "일정대로 진행 중",
      runningLate: "일정보다 늦어지고 있음",
      finished: "완료",
      started: (date) => `${date} 착공`,
      finishPlanned: (date) => `완료 예정 ${date}`,
      datesToConfirm: "날짜 추후 확정",
      done: "완료",
      inProgress: "진행 중",
      waitingOn: "대기 중",
      upNext: "다음 작업",
      photos: (n) => `사진 ${n}장`,
      onSiteSince: (names, time) => `${names} ${time}부터 현장 작업 중`,
      photoAdded: (time) => `${time}에 사진 추가`,
      today: "오늘",
      waitingOnStep: (title) => `${title} 대기 중`,
      waitingOnExternal: (reason) => `${reason} 대기 중`,
      waitingOnApproval: (label) => `변경 지시서 ${label}에 대한 고객님의 승인 대기 중`,
      waitingOnYou: "고객님 확인 대기",
      reviewAndSign: "검토 후 서명",
      datesNote: "날짜는 작업자의 계획이며 변경될 수 있습니다.",
      changesHeading: "승인을 기다리는 변경 사항",
      approvedChange: (label, date) => `${label} ${date} 승인됨`,
      stepsDone: (done, total) => `${total}개 단계 중 ${done}개 완료`,
    },

    // /co/[token] — the change-order addendum, its email and its text.
    changeOrder: {
      kicker: "변경 지시서",
      toQuote: (number) => `견적서 ${number}에 대한 변경`,
      forClient: (name) => `고객: ${name}`,
      originalLine: "원래 항목",
      theChange: "변경 내용",
      photo: (when) => `사진 · ${when}`,
      quoteTotalAsApproved: (date) => (date ? `승인 당시 견적 합계 (${date})` : "승인 당시 견적 합계"),
      priorChanges: "이미 승인된 변경",
      thisChange: "이번 변경",
      taxOnChange: (rate) => `변경분 세금 ${rate}`,
      taxUnknown: "이번 변경에 대한 세금은 여기에 표시되지 않습니다. 청구서에 견적서의 세율로 기재됩니다.",
      newTotal: "새 합계",
      schedule: "일정",
      finishMoves: (from, to, days) => `완료 예정일이 ${from}에서 ${to}(으)로 바뀝니다 (${days})`,
      finishMovesBy: (days) => `완료 예정일이 ${days} 조정됩니다`,
      days: (n) => `${n > 0 ? "+" : "−"}${Math.abs(n)}일`,
      scheduleUnchanged: "일정 변경 없음",
      consent: (amount, total) => `본인은 세금 포함 ${amount}의 이 변경을 승인합니다. 이에 따라 새 합계는 ${total}입니다.`,
      consentSchedule: (days) => ` 일정 변경(${days})에도 동의합니다.`,
      approveAndSign: "승인 및 서명",
      askQuestion: "문의하기",
      footer: (company, phone) => `서명하신 원래 견적서는 그대로이며, 이 부속 문서가 더해집니다. 문의 사항이 있으시면 문자에 답장하시거나 ${companyDisplayName(company)}${phone ? ` ${phone}번으로 전화해 주세요.` : "에 연락해 주세요."}`,
      approvedTitle: "승인 완료 — 감사합니다",
      approvedBody: (company) => `${companyDisplayName(company)}에서 서명된 승인을 받았으며, 변경 작업을 이어서 진행합니다.`,
      approvedOn: (date) => `${date}에 승인되었습니다.`,
      withdrawnTitle: "이 변경은 철회되었습니다",
      withdrawnBody: (company) => `${companyDisplayName(company)}에서 이 변경 지시서를 철회했습니다. 고객님의 견적서는 그대로입니다.`,
      notFound: "이 링크는 유효하지 않습니다.",
      notFoundBody: "거래하고 계신 업체에 연락하시면 새 링크를 보내 드립니다.",
      signFailed: "지금은 승인을 기록할 수 없습니다. 잠시 후 다시 시도해 주세요.",
      emailSubject: (label, company) => `${companyDisplayName(company)}의 ${label} — 검토 후 서명해 주세요`,
      emailIntro: (name, label, number) => `${name}님, 공사에 변경 사항(${label}${number ? `, 견적서 ${number}` : ""})이 생겨 작업을 이어가기 전에 고객님의 승인이 필요합니다.`,
      emailButton: "검토 후 서명",
      emailFooter: "서명하시기 전까지는 견적서와 청구서에 아무 변경도 없습니다.",
      smsText: (company, label, url) => `${companyDisplayName(company)}: 공사 변경 지시서 ${label}에 고객님의 승인이 필요합니다. 여기에서 검토 후 서명해 주세요: ${url}`,
      payNow: (amount) => `${amount} 지금 결제`,
      payNowHint: "이 변경에 대한 청구서가 열리며, 온라인으로 결제하실 수 있습니다.",
      payFailed: "지금은 결제 페이지를 열 수 없습니다. 잠시 후 다시 시도해 주세요.",
      paidNote: "이 변경은 결제되었습니다. 감사합니다.",
      onInvoiceNote: (number) => `이 변경은 청구서 ${number}에 포함되어 있습니다.`,
      viewInvoice: (number) => `청구서 ${number} 보기`,
    },

    // ── /f/[companySlug]/[funnelSlug] — the public lead funnel ────────────
    funnel: {
      unavailable: "이 페이지는 지금 이용할 수 없습니다.",
      progress: (n, total) => `${total}단계 중 ${n}단계`,
      getStarted: "시작하기",
      submit: "제출",
      thanks: "감사합니다!",
      estimateFailed: "지금은 계산할 수 없습니다.",
      minimumApplied: "이 공사는 최소 시공 금액에 못 미쳐 최소 금액이 적용됩니다.",
      estimateNote: (company) =>
        `알려 주신 내용을 바탕으로 한 예상 금액이며, 최종 견적서가 아닙니다. ${companyDisplayName(company)}에서 확인하기 전까지는 어떤 것도 확정되지 않습니다.`,
      perVisit: "회당",
      errEmail: "이메일 주소가 올바르지 않은 것 같습니다. 확인하고 다시 시도해 주세요.",
    },

    selfQuote: {
      documentWord: "요청서",
      eyebrow: "견적 요청",
      languageLabel: "언어",

      step1Title: "어떤 일을 도와드릴까요?",
      step1Hint: "가장 가까운 항목을 골라 주세요. 자세한 내용은 함께 정리하겠습니다.",
      noServices: (phone) =>
        `이 업체는 아직 서비스를 등록하지 않았습니다.${phone ? ` ${phone}번으로 직접 연락해 주세요.` : " 업체에 직접 연락해 주세요."}`,

      step2Hint: "대략적인 숫자도 괜찮습니다. 여기 적으시는 내용은 구속력이 없습니다.",
      designKitchen: "직접 그려 보시겠어요? 주방을 직접 설계해서 도면을 보내 주세요 ›",
      timelineLabel: "언제 시작하고 싶으신가요?",
      timelineAsap: "가능한 한 빨리",
      timeline2Weeks: "2주 안에",
      timeline1To3Months: "1~3개월 안에",
      timelineExploring: "지금은 알아보는 중",
      budgetLabel: "대략적인 예산은 어느 정도인가요?",
      optional: "(선택)",
      budgetUnder: (s) => `${s}1,000 미만`,
      budgetLow: (s) => `${s}1,000 ~ ${s}5,000`,
      budgetMid: (s) => `${s}5,000 ~ ${s}15,000`,
      budgetHigh: (s) => `${s}15,000 이상`,
      budgetUnsure: "아직 모르겠습니다",
      notesLabel: "그 밖에 알아야 할 내용이 있나요?",
      notesPlaceholder: "사진, 시기, 출입, 특이 사항 등…",
      continueCta: "계속",

      step3Title: "어디로 보내 드릴까요?",
      step3Hint: "이메일이나 전화번호 하나만 있으면 됩니다.",
      namePlaceholder: "성명",
      emailPlaceholder: "이메일",
      phonePlaceholder: "전화번호",
      addressPlaceholder: "공사 장소는 어디인가요?",
      errAddress: "공사 장소를 알려 주세요.",

      uploadLabel: "사진이나 동영상, PDF 도면 추가",
      uploadHint:
        "사진이나 짧은 영상, PDF 도면이 있으면 더 정확하게 견적을 낼 수 있습니다.",
      uploadDocumentFallback: "PDF 도면",
      uploadBusy: "업로드 중…",
      uploadLimit: (n) => `파일은 최대 ${n}개까지 첨부할 수 있습니다.`,
      uploadFailed:
        "업로드에 실패했습니다. 연결을 확인하고 다시 시도해 주세요.",
      uploadRejected: "이 파일은 업로드할 수 없습니다.",
      uploadTooLarge: (size, limit) => `이 파일은 ${size}입니다. 한 번에 보낼 수 있는 최대 용량은 ${limit}입니다. 사진을 더 작은 크기로 찍으시거나 크기를 줄여서 다시 시도해 주세요.`,
      uploadInICloud:
        "이 사진은 아직 iCloud에 있어서 휴대폰이 넘겨줄 파일이 없었습니다. 먼저 사진 앱에서 열어 내려받은 뒤 다시 추가해 주세요.",
      uploadWrongType:
        "이 파일은 저희가 받을 수 있는 사진이나 동영상, PDF가 아닙니다. JPEG, PNG, HEIC, MP4, MOV 또는 PDF를 추가해 주세요.",
      uploadStalled:
        "업로드가 멈췄습니다 — 신호가 끊겼을 수 있습니다. 다시 시도해 보시고, 또 멈추면 신호가 더 잘 잡히는 곳으로 옮겨 주세요.",
      uploadClipTooLong: (size, limit) =>
        `이 영상은 ${size}입니다. 한 번에 보낼 수 있는 최대 용량은 ${limit}입니다. 더 짧은 영상을 보내시거나 휴대폰에서 먼저 잘라 주세요.`,
      uploadSkipped: (details, uploaded) =>
        uploaded > 0 ? `${details} 나머지 ${uploaded}개 파일은 올라갔습니다.` : details,
      uploadLimits: (photoLimit, clipLimit, count) =>
        `사진은 ${photoLimit}까지, 영상은 ${clipLimit}까지(1080p로 약 90초, 4K로 15초), 한 번에 ${count}개까지.`,
      uploadRemove: "삭제",
      back: "뒤로",
      sendCta: "요청 보내기",
      noObligation: (company) =>
        `부담 없이 신청하세요. ${companyDisplayName(company)}에서 금액을 안내해 드립니다.`,

      errName: "성명을 알려 주세요.",
      errContact: "답변드릴 수 있도록 이메일이나 전화번호를 적어 주세요.",
      errSend: "요청을 보내지 못했습니다.",
      linkInvalid: "이 링크는 유효하지 않습니다.",
      linkInvalidHint:
        "링크를 확인하시거나 업체에 직접 연락해 주세요.",

      confirmTitle: "요청이 접수되었습니다",
      confirmIntro: (company) =>
        `${companyDisplayName(company)}에서 아래 내용을 모두 받았으며, 금액을 안내해 드리기 위해 연락드립니다.`,
      requestedHeading: "요청하신 내용",
      nextHeading: "다음 절차",
      next1Title: "내용 확인",
      next1Body:
        "보내 주신 답변과 첨부하신 자료가 업체에 바로 전달됩니다.",
      next2Title: "금액 산정",
      next2Body:
        "담당자가 고객님의 공사에 맞는 실제 비용을 계산합니다. 여기 있는 어떤 것도 자동으로 가격이 책정되지 않았습니다.",
      next3Title: "견적서 수신",
      next3Body:
        "읽고 문의하고 승인하실 수 있는 문서로 전달됩니다. 승인하시기 전까지는 어떤 것도 확정되지 않습니다.",
      estimateLabel: "예상 금액 범위",
      beforeTax: "세금 별도",
      gatedNote:
        "아직 금액이 표시되지 않습니다. 이 요청은 아직 가격이 책정되지 않았기 때문이며, 이는 의도된 것입니다. 받으시게 될 금액은 담당자가 책임지고 제시하는 금액입니다.",
      submittedLabel: "제출 일시",
      copySentTo: (email) => `${email} 주소로 사본을 보내 드렸습니다.`,
      callInstead: "더 빨리 필요하신가요?",
      bookVisitTitle: "저희가 현장에 방문해서 확인해 드릴까요?",
      bookVisitBody:
        "현장 방문을 예약하시면 현장에서 금액을 확정해 드립니다.",
      bookVisitCta: "방문 예약",

      emailSubject: (company) => `${companyDisplayName(company)}에 보내신 요청`,
      emailIntro: (company) =>
        `감사합니다. ${companyDisplayName(company)}에서 고객님의 요청을 받았습니다. 보내 주신 내용을 기록용으로 아래에 정리했습니다.`,
    },

    // /visit/[token] — the visit a homeowner already has booked.
    visit: {
      eyebrow: "고객님의 방문 예약",
      loadFailed: "방문 예약을 불러오지 못했습니다.",
      loadFailedHint:
        "이메일의 링크를 확인하시거나 업체에 직접 연락해 주세요.",

      aboutEstimate: (number) => `예상 금액 ${number} 관련`,

      whenLabel: "일시",
      whereLabel: "장소",
      modeVisit: "저희가 방문합니다",
      modeCall: "전화 통화 — 저희가 전화드립니다",
      modeVideo: "영상 통화 — 링크를 이메일로 보내 드립니다",
      addressUnknown: "주소는 추후 확정",
      depositPaid: (amount) => `계약금 ${amount} 결제 완료`,

      changeHeading: "변경이 필요하신가요?",
      rescheduleCta: "시간 변경",
      cancelCta: "이 방문 취소",

      cannotCancelled: "이 방문은 이미 취소되었습니다.",
      cannotHappened: "이 방문은 이미 진행되었습니다.",
      cannotAwaitingPayment:
        "이 방문은 아직 확정되지 않았습니다. 결제가 완료되지 않았습니다.",
      cannotNotFound: "이 링크에 해당하는 방문이 없습니다.",
      cannotTooLate: (notice, company) =>
        `${companyDisplayName(company)}에서는 최소 ${notice} 전에 알려 주실 것을 요청하고 있어, 이 방문은 더 이상 여기서 변경할 수 없습니다.`,
      cannotTooLateNoNotice: (company) =>
        `약속 시간이 너무 가까워 ${companyDisplayName(company)}에서 여기서는 변경을 받을 수 없습니다.`,
      noticeHours: (n) => `${n}시간`,
      callInstead: (company, phone) =>
        phone
          ? `${companyDisplayName(company)} ${phone}번으로 전화하시면 아직 일정을 옮겨 드릴 수 있습니다.`
          : `${companyDisplayName(company)}에 연락하시면 아직 일정을 옮겨 드릴 수 있습니다.`,

      refundYes: (amount) =>
        `계약금 ${amount} 전액을 결제하신 카드로 돌려 드립니다.`,
      refundNo: (amount) =>
        `계약금 ${amount} 전액이 자동으로 환불되지는 않습니다. 환불은 업체에 문의해 주세요.`,
      refundAlready: (amount) =>
        `계약금 ${amount} 전액이 이미 환불되었습니다.`,

      cancelConfirmTitle: "이 방문을 취소하시겠습니까?",
      cancelConfirmBody: (company) =>
        `${companyDisplayName(company)}에 바로 전달되고, 그 시간은 업체 일정표로 돌아갑니다.`,
      yesCancel: "네, 취소합니다",
      keepIt: "방문 유지",
      cancelledTitle: "방문이 취소되었습니다",
      cancelledBody: (company) =>
        `${companyDisplayName(company)}에 알렸습니다. 착오였다면 연락하시면 다른 시간을 찾아 드립니다.`,
      cancelledRefunded: (amount) =>
        `계약금 ${amount} 전액이 환불 처리 중입니다. 명세서에 표시되기까지 며칠 걸릴 수 있습니다.`,

      rescheduleTitle: "새 시간을 선택해 주세요",
      rescheduleKeep: "현재 시간 유지",
      findingTimes: "가능한 시간을 찾고 있습니다…",
      timesFailed: "지금은 예약 가능한 시간을 불러올 수 없습니다.",
      pickADay: "날짜를 선택하시면 시간이 표시됩니다.",
      morning: "오전",
      afternoon: "오후",
      evening: "저녁",
      nothingThisMonth: "이번 달에는 빈 시간이 없습니다.",
      tryNextMonth: "다음 달 보기",
      prevMonth: "지난달",
      nextMonth: "다음 달",
      confirmNewTime: "이 시간으로 옮기기",
      movedTitle: "방문 일정이 변경되었습니다",
      movedBody: (company) =>
        `${companyDisplayName(company)}에 알렸으며, 새 확인 안내가 곧 전달됩니다.`,

      questions: (company, phone) =>
        phone
          ? `문의 사항이 있으시면 ${companyDisplayName(company)} ${phone}번으로 전화해 주세요.`
          : `문의 사항이 있으시면 ${companyDisplayName(company)}에 연락해 주세요.`,

      slotTaken: "그 시간은 방금 다른 분이 예약했습니다. 다른 시간을 선택해 주세요.",
      travelNext: "앞뒤 방문 일정 때문에 작업자가 그 시간에 맞춰 도착할 수 없습니다. 가능한 가장 이른 시간이 아래에 선택되어 있으니, 괜찮으시면 확정해 주세요.",
      travelNone: "앞뒤 방문 일정 때문에 작업자가 그 시간에 맞춰 도착할 수 없습니다. 다른 시간을 선택해 주세요.",
      tooSoon: "그 시간은 업체가 준비할 시간이 충분하지 않습니다. 더 늦은 시간을 선택해 주세요.",
      refundFailed:
        "지금은 계약금을 돌려 드릴 수 없어 취소가 진행되지 않았습니다. 잠시 후 다시 시도하시거나 연락해 주세요.",
    },
  },

  // ── Italian, formal ───────────────────────────────────────────────────────
  //
  // `Lei` throughout in the prose, matching the Italian app catalogue.
  //
  // Buttons and confirmations are INFINITIVES ("Approvare questo preventivo",
  // "Sì, annullare"), which is what fr and es already do above. Italian could
  // use an imperative instead, but that forces a tu/Lei choice on every button
  // and a "Paga ora" to a stranger reads as over-familiar on a document that
  // carries the contractor's name. The infinitive is register-neutral.
  //
  // "Appuntamento", not "visita", for the same reason German says "Termin":
  // the record also covers a phone call and a video call.
  it: {
    // "See the property" on /q/[token] — app/components/StreetViewPeek.js.
    streetView: { see: "Vedi la proprietà", hide: "Nascondi", openInMaps: "Apri in Google Maps", frameTitle: "Street View della proprietà" },
    portalDocumentsHeading: "Documenti",

    proposal: {
      contents: "Contenuti",
      yourProject: "Il tuo progetto",
      aboutUs: "Chi siamo",
      beforeAfter: "Prima e dopo",
      importantDocuments: "Documenti importanti",
      testimonials: "Testimonianze",
      services: "Servizi",
      scopeOfWork: "Ambito dei lavori",
      priceByArea: "Prezzo per area",
      quoteTotal: "Totale del preventivo",
      acceptQuote: "Accetta il preventivo",
      day: (n) => `Giorno ${n}`,
      crewOf: (n) => `Squadra di ${n}`,
      halfDay: "Mezza giornata",
      paintLine: (products, coats) =>
        products && coats ? `Pittura: ${products} · ${coats}` : products ? `Pittura: ${products}` : coats,
      coats: (n) => (n === 1 ? "1 mano" : `${n} mani`),
      viewDocument: "Vedi il documento →",
      before: "Prima",
      after: "Dopo",
      recentWork: "Lavori recenti",
      compareHint: "Trascini il cursore per confrontare.",
      documentsHeading: "Certificati e documenti",
      whatClientsSaid: "Cosa dicono i clienti",
      whatElseWeDo: "Cos'altro facciamo",
      watchVideo: "Guarda il nostro video di presentazione",
      teamPhotoAlt: "Il nostro team",
    },
    // ── /estimate-report/[token] — the instant estimate as a proposal ─────
    // The same presentation as the quote, with the RANGE where the prices
    // would be (app/estimate-report/[token]/ReportView.js).
    rangeProposal: {
      yourEstimate: "La tua stima",
      estimateWord: "Stima",
      estimatedRange: "Fascia stimata",
      subjectToVisit: "Stima — soggetta a sopralluogo",
      rangeFor: (option) => `Per: ${option}`,
      rangeNote: (company) => `In base ai dati che ci hai fornito. ${company} conferma il prezzo finale dopo aver visto il lavoro di persona — nulla è vincolante finché non approvi un preventivo.`,
      noRange: (company) => `${company} confermerà il tuo prezzo dopo un sopralluogo.`,
      whatHappensNext: "Cosa succede ora",
      bookVisit: "Prenota il sopralluogo",
      talkToUs: "Parla con noi",
    },
    waiverKicker: "Presa d'atto del progetto",
    waiverAttachedTo: (ref) => `Allegata a ${ref}`,
    waiverIntro: "Leggi ogni sezione e spunta di averla compresa. La firma è alla fine.",
    waiverAcknowledgements: "Dichiarazioni",
    waiverSign: "Firma",
    waiverAcknowledged: (n, total) => `${n} di ${total} confermate`,
    signWaiver: "Firma la presa d'atto",
    waiverTickRemaining: (n) =>
      n === 1 ? "Spunta la dichiarazione rimanente per poter firmare." : `Spunta le ${n} dichiarazioni rimanenti per poter firmare.`,
    waiverConsent: "Accetto che la firma qui costituisca la mia firma elettronica e di aver letto e accettato questa presa d'atto del progetto.",
    waiverSignedTitle: "Presa d'atto firmata — grazie",
    waiverSignedBody: (company) => `Una copia ti è stata inviata e archiviata presso ${nameThenStop(company)}`,
    waiverSignedOn: (date) => `Firmata il ${date}`,
    waiverSignedBy: (name, date) => `Firmata da ${name} il ${date}`,
    waiverAfterNote: "Una volta firmata, una copia con la data, il tuo nome e ogni dichiarazione ti viene inviata e archiviata in questo lavoro. Il preventivo si firma separatamente.",
    waiverRequiredBeforeApprove: "Per favore, firma la presa d'atto del progetto prima di approvare questo preventivo.",
    waiverCopyIntro: (company) => `In allegato la tua copia firmata della presa d'atto del progetto per ${nameThenStop(company)}`,
    waiverLinkIntro: (company, title) => `${company} ha un documento da leggere e firmare: «${title}». Ci vuole un minuto.`,
    waiverOpen: "Leggi e conferma",
    approveThisQuote: "Approvare questo preventivo",
    decline: "Rifiutare",
    whatsIncluded: "Che cosa è compreso",
    whatCouldChange: "Che cosa potrebbe cambiare questo prezzo",
    termsExplained: "Le condizioni di questo preventivo, spiegate",
    optionalExtras: "Extra facoltativi",
    extrasTickHint:
      "Spunti quello che desidera aggiungere. Il totale si aggiorna man mano — non viene addebitato nulla finché non approva.",
    extrasChosen: "Scelto al momento dell'approvazione di questo preventivo.",
    includesOptionalExtras: "Comprende extra facoltativi",
    payOfflineHint: "Pagherai con e-transfer o assegno invece che con carta.",
    howTheWorkRuns: "Come si svolgono i lavori",
    paymentTerms: "Condizioni di pagamento",
    yourFullName: "Il suo nome e cognome",
    typeYourName: "Scriva il suo nome",
    signature: "Firma",
    signatureConsent: (total) =>
      `Accetto che la firma apposta qui sia la mia firma elettronica e approvi questo preventivo per ${total}.`,
    approveConfirm: (total) => `Approvare questo preventivo per ${total}?`,
    declineConfirm: "Rifiutare questo preventivo?",
    approveSubExtras: (extras) =>
      `Compresi ${extras} di extra facoltativi. Così sanno che possono procedere.`,
    approveSubPlain: "Così sanno che possono procedere.",
    declineSub: "Può sempre chiedere un preventivo rivisto.",
    yesApprove: "Sì, approvare",
    yesDecline: "Sì, rifiutare",
    goBack: "Indietro",
    approvedTitle: "Approvato — grazie",
    approvedBody: (company) =>
      `${company} è stata avvisata e la contatterà per i passi successivi.`,
    declinedTitle: "Preventivo rifiutato",
    declinedBody: (company) =>
      `${company} è stata avvisata. Se è stato un errore, li chiami.`,
    expiredTitle: "Questo preventivo è scaduto",
    expiredBody: (company) =>
      `Contatti ${company} per un prezzo aggiornato.`,
    approvedCopyIntro: (company) =>
      `Grazie per aver approvato il suo preventivo con ${nameThenStop(company)} In allegato una copia per i suoi archivi.`,
    approvedScheduling: (company) =>
      company ? `${company} la contatterà per programmare i lavori.` : "La contatteremo per programmare i lavori.",
    approvedViewQuote: "Vedi il suo preventivo approvato",
    measuredAt: (address) => `Misurato all'indirizzo: ${address}`,
    genericError: "Qualcosa è andato storto. Riprovi.",
    connectionLost: "Non è stato possibile caricare il suo preventivo.",
    connectionLostHint:
      "Potrebbe aver perso il segnale. Controlli la connessione e riprovi — non è stato inviato nulla.",
    tryAgain: "Riprova",
    linkInvalidHint:
      "Contatti l'azienda che glielo ha inviato: potrà mandarle un nuovo link.",

    financingAvailable: "Finanziamento",
    financingHeading: "Pagare a rate",
    financingMonthly: (monthly) => `Circa ${monthly} al mese`,
    financingTermsLine: (months, apr) =>
      `Stimato su ${months} mesi con un TAEG del ${apr}.`,
    financingEstimateNote: (company) =>
      `È solo una stima, alle condizioni indicate da ${company} e sul totale qui sopra. Il tasso, la rata e l'approvazione effettivi glieli conferma il suo istituto di finanziamento al momento della domanda.`,
    financingCta: "Vedere le opzioni di finanziamento",
    quoteQuestions: (company, phone) =>
      phone
        ? `Domande? Risponda all'email, oppure chiami ${company} al ${phone}.`
        : `Domande? Risponda all'email, oppure chiami ${nameThenStop(company)}`,

    accountFor: (name) => `Conto di ${name}`,
    balanceOwing: "Saldo da pagare",
    nothingOutstanding: "Nulla in sospeso. Grazie.",
    acrossInvoices: (n) => `Su ${n} ${n === 1 ? "fattura" : "fatture"}.`,
    invoicesHeading: "Fatture",
    quotesHeading: "Preventivi",
    paidNote: (amount) => `${amount} pagati`,
    dueNote: (date) => `scadenza ${date}`,
    pay: (amount) => `Pagare ${amount}`,
    paid: "Pagata",
    review: "Consultare",
    addToOwnQuote: "Aggiungere questo prezzo al proprio preventivo →",
    // Keyed by the QuoteStatus enum — see the note in the `en` block.
    quoteStatus: {
      draft: "Bozza",
      sent: "In attesa della sua risposta",
      accepted: "Approvato",
      declined: "Rifiutato",
    },
    paymentReceived:
      "Pagamento ricevuto — grazie. Può volerci un minuto prima che compaia qui sotto.",
    // The demo pay screen (app/portal/[token]/demo-pay) — a demo company's
    // Pay button walks here instead of Stripe; no card is ever taken.
    demoPayBadge: "Demo — nessuna carta viene addebitata",
    demoPayBody:
      "Questo è un account dimostrativo. Il pulsante qui sotto mostra esattamente ciò che vede un cliente dopo aver pagato: nessuna carta viene richiesta, nulla viene addebitato e nessun denaro si muove.",
    demoPayButton: (amount) => "Completa il pagamento dimostrativo di " + amount,
    demoPayNothingOwed: "Non c'è nulla da pagare su questa fattura.",
    payCard: (amount) => `Paga ${amount} con carta`,
    payChoice: {
      title: "Quanto desidera pagare?",
      requested: "Importo richiesto",
      balance: "Il saldo completo",
    },
    payBank: (amount) => `Paga ${amount} dal conto bancario`,
    bankNote: "Un pagamento bancario richiede 3–5 giorni lavorativi per essere accreditato. Fino ad allora la fattura risulta in attesa.",
    bankPendingBanner: "Pagamento bancario ricevuto — servono 3–5 giorni lavorativi per l'accredito. Poi la fattura risulterà pagata.",
    bankPending: "Pagamento bancario in attesa",
    bankFailed: (reason) => `Il pagamento bancario non è riuscito${reason ? ` — ${reason}` : ""}. Può riprovare o pagare con carta.`,
    bankOverCap: (max, amount) => `L'addebito bancario è disponibile fino a ${max} per pagamento — questa fattura è di ${amount}, quindi solo con carta.`,
    cardFee: {
      notice: (pct) => `Per i pagamenti con carta di credito si applica una commissione del ${pctComma(pct)}%. Nessuna commissione per carte di debito e prepagate.`,
      avoidDebit: "Paga con una carta di debito o prepagata? Non viene aggiunta alcuna commissione: vedrà il totale prima di pagare.",
      avoidAll: "Nessuna commissione per carte di debito o prepagate, né per gli altri metodi di pagamento in questa pagina. Vedrà il totale prima di pagare.",
      formUnavailable: "Impossibile caricare il modulo della carta. Aggiorni la pagina o usi un altro metodo di pagamento.",
      continue: "Continua",
      reenterCard: "Controlli i dati della carta e riprovi.",
      declined: "Questo pagamento con carta non è andato a buon fine. Non è stato addebitato nulla: provi un'altra carta o un altro metodo di pagamento.",
      changed: "L'importo di questa fattura è cambiato. Riveda il pagamento.",
      invoiceAmount: "Importo della fattura",
      line: (pct) => `Commissione carta di credito ${pctComma(pct)}%`,
      noFeeThisCard: "È una carta di debito o prepagata, quindi non viene aggiunta alcuna commissione.",
      noFeeThisPayment: "Nessuna commissione sulla carta per questo pagamento.",
      total: "Totale da pagare",
      cardEnding: (brand, last4) => `Carta ${brand ? `${String(brand).toUpperCase()} ` : ""}che termina con ${last4}`,
      noTax: "La commissione sulla carta di credito è indicata a parte e non è soggetta a GST/HST.",
      differentCard: "Usa un'altra carta",
      receiptLine: (pct, date) => `Commissione carta di credito ${pctComma(pct)}%${date ? ` · ${date}` : ""}`,
      receiptReturned: (pct, date) => `Commissione carta di credito ${pctComma(pct)}% rimborsata${date ? ` · ${date}` : ""}`,
      payOverTimeWith: (names) => `Paga a rate (${names.join(" o ")})`,
      payOverTimeNote: "Nessuna commissione sulla carta di credito se paghi a rate. Sceglierai il piano nella pagina successiva.",
    },
    paymentNotStarted: (company) => `Non è stato possibile avviare questo pagamento — provi con la carta o contatti ${nameThenStop(company)}`,
    portalQuestions: (company, phone, email) =>
      `Domande su tutto questo? Contatti ${nameThenStop(company, phone ? ` al ${phone}` : "", email ? ` · ${email}` : "")}`,

    backToAccount: "Tornare al suo conto",
    due: "Scadenza",
    wasDue: "Scaduta il",
    noItemisedBreakdown: "Nessun dettaglio delle voci su questa fattura.",
    paidInFull: "Saldata per intero",
    paidInFullThanks: "Saldata per intero — grazie",
    invoiceNotFound: "Quella fattura non è nel suo conto.",
    arrangePayment: "La preghiamo di contattarci per concordare il pagamento.",
    acceptedMethods: (methods) => `Metodi di pagamento accettati: ${methods}.`,

    portal: {
      nextVisitKicker: "Prossima visita",
      planKicker: "Il suo piano",
      upcomingHeading: "Visite in programma",
      pastHeading: "Visite passate",
      between: (from, to) => `tra le ${from} e le ${to}`,
      at: (time) => `alle ${time}`,
      withCrew: (name) => `con ${name}`,
      typeVisit: "Visita",
      typeReturn: "Visita di ritorno",
      typeAppointment: "Appuntamento",
      typeCall: "Telefonata",
      typeVideo: "Videochiamata",
      frequency: {
        weekly: "Ogni settimana",
        monthly: "Ogni mese",
        quarterly: "Ogni 3 mesi",
        semiannual: "Due volte l'anno",
        annual: "Una volta l'anno",
      },
      perVisit: (amount) => `${amount} a visita`,
      taxIncluded: "tasse incluse",
      memberDiscount: (pct) => `Include il suo sconto del piano del ${pct}%`,
      included: "Cosa è incluso",
      nextDates: "Prossime date",
      endsOn: (date) => `Il piano dura fino al ${date}`,
      visitsSold: (n) => (n === 1 ? "1 visita in questo piano" : `${n} visite in questo piano`),
      reschedule: "Chiedi di spostare",
      skip: "Salta questa visita",
      rescheduleQuestion: "Cosa le andrebbe meglio?",
      skipQuestion: "C'è qualcosa che dovremmo sapere? (facoltativo)",
      requestPlaceholder: "Per esempio: qualsiasi giorno feriale dopo il 20",
      requestExplain: (company) => `${company} le risponderà. Nulla cambia finché non confermano.`,
      requestSend: "Invia richiesta",
      cancel: "Annulla",
      requested: "Richiesta inviata",
      requestTooLate: "Questa visita è troppo vicina per modificarla qui. La preghiamo di telefonare.",
      requestFailed: "Non è stato possibile inviare la richiesta. Riprovi o telefoni.",
      callToChange: "Manca meno di un giorno. Telefoni per modificarla.",
      photoAlt: "Foto di questa visita",
      loginEmailSubject: (company) => `Il suo account con ${company}`,
      loginEmailLabel: "Il suo account",
      loginEmailGreeting: (first) => (first ? `Buongiorno ${first},` : "Buongiorno,"),
      loginEmailIntro: (company) => `Ecco il link al suo account con ${company}: preventivi, fatture, visite e piani in un unico posto.`,
      loginEmailButton: "Apri il suo account",
      loginEmailKeep: "Questo link è personale. Non lo condivida e lo salvi nei preferiti per tornare quando vuole.",
      loginEmailIgnore: "Se non ha richiesto questo link, può ignorare questa email. Nel suo account non è cambiato nulla.",
      rescheduleSubject: (what, date) => `Spostare ${what} del ${date}`,
      skipSubject: (what, date) => `Saltare ${what} del ${date}`,
      requestNoMessage: "Nessun messaggio — per favore proponete un'altra data.",
      maintenanceSubject: (plan) => `Prenotare la prossima visita — ${plan}`,
      preferredLine: (when) => `Mi va bene: ${when}`,
      maintenanceNoNote: "Per favore proponete una data per la mia prossima visita inclusa.",
      ticketReplySubject: (subject) => `Re: ${subject}`,
      ticketReplyIntro: (who, subject) => `${who} ha risposto su «${subject}»:`,
      ticketReplyButton: "Vedi e rispondi",
      ticketEmailLabel: "La sua richiesta",
      tickets: {
        heading: "Le sue richieste",
        reportIssue: "Segnala un problema",
        requestWork: "Richiedi un lavoro",
        reportOnVisit: "Segnala un problema",
        reportTitle: "Segnala un problema",
        aboutVisit: (date) => `Sulla visita del ${date}`,
        typeLabel: "Di cosa si tratta?",
        types: {
          repair: "Qualcosa da riparare",
          warranty: "Richiesta in garanzia",
          question: "Una domanda",
          billing: "Fatturazione",
          reschedule: "Cambiare una data",
          maintenance: "Visita di manutenzione",
        },
        subjectLabel: "Breve riepilogo",
        bodyLabel: "Ci racconti cosa succede",
        photosLabel: "Foto (facoltative)",
        addPhoto: "Aggiungi una foto",
        uploading: "Caricamento…",
        uploadFailed: "Non è stato possibile caricare quella foto.",
        send: "Invia",
        cancel: "Annulla",
        sent: (company) => `Inviato. ${company} risponderà qui e via email.`,
        failed: "Invio non riuscito. Riprovi.",
        status: {
          open: "Ricevuta",
          in_progress: "In corso",
          waiting_on_client: "In attesa di lei",
          resolved: "Risolta",
          closed: "Chiusa",
        },
        you: "Lei",
        replyPlaceholder: "Scriva una risposta…",
        sendReply: "Invia risposta",
        closedNote: "Questa richiesta è chiusa. Segnali un nuovo problema se succede altro.",
        workTitle: "Richiedi un lavoro",
        workNewJob: "Un nuovo lavoro o preventivo",
        workMaintenance: "Una visita di manutenzione",
        workService: "Quale servizio?",
        workServiceOther: "Altro",
        workDescribe: "Descriva il lavoro",
        workDates: "Date preferite (facoltative)",
        workDatesPlaceholder: "Per esempio: un giorno feriale a inizio novembre",
        workSent: (company) => `Inviato. ${company} la ricontatterà per confermare. Nulla viene prenotato o addebitato prima.`,
        workPlan: "Quale piano?",
        workRemaining: (n) => (n === 1 ? "Resta 1 visita inclusa" : `Restano ${n} visite incluse`),
        workUntilCancelled: "Le visite continuano fino alla fine del piano",
        workWindow: "Quando le va bene?",
        workWindowPlaceholder: "Per esempio: la mattina, la settimana del 10",
        workNote: "Altro? (facoltativo)",
        workSetupIntro: (company) => `Non ha ancora un piano di manutenzione. Dica a ${company} cosa vorrebbe far curare regolarmente e con che frequenza, e le proporranno delle opzioni.`,
        workSetupDescribe: "Cosa va curato, e con che frequenza?",
        workConfirmNote: (company) => `${company} conferma tutto prima di prenotare. Da qui non viene programmato né addebitato nulla.`,
      },
    },

    job: {
      kicker: "Il tuo lavoro",
      dayOf: (day, total) => `Giorno ${day} di ${total}`,
      onSchedule: "nei tempi",
      runningLate: "in ritardo",
      finished: "Terminato",
      started: (date) => `Iniziato il ${date}`,
      finishPlanned: (date) => `Fine prevista il ${date}`,
      datesToConfirm: "Date da confermare",
      done: "Fatto",
      inProgress: "In corso",
      waitingOn: "In attesa di",
      upNext: "A seguire",
      photos: (n) => (n === 1 ? "1 foto" : `${n} foto`),
      onSiteSince: (names, time) => `${names} in cantiere dalle ${time}`,
      photoAdded: (time) => `Foto aggiunta alle ${time}`,
      today: "Oggi",
      waitingOnStep: (title) => `In attesa di: ${title}`,
      waitingOnExternal: (reason) => `In attesa di: ${reason}`,
      waitingOnApproval: (label) => `In attesa della tua approvazione della variante ${label}`,
      waitingOnYou: "Tocca a te",
      reviewAndSign: "Rivedi e firma",
      datesNote: "Le date sono il piano della squadra e possono cambiare.",
      changesHeading: "Modifiche in attesa della tua approvazione",
      approvedChange: (label, date) => `${label} approvata il ${date}`,
      stepsDone: (done, total) => `${done} passaggi su ${total} completati`,
    },

    changeOrder: {
      kicker: "Variante",
      toQuote: (number) => `al preventivo ${number}`,
      forClient: (name) => `Per ${name}`,
      originalLine: "Voce originale",
      theChange: "La modifica",
      photo: (when) => `Foto · ${when}`,
      quoteTotalAsApproved: (date) => (date ? `Totale del preventivo approvato il ${date}` : "Totale del preventivo approvato"),
      priorChanges: "Modifiche già approvate",
      thisChange: "Questa modifica",
      taxOnChange: (rate) => `Imposta del ${rate} sulla modifica`,
      taxUnknown: "L'imposta su questa modifica non è mostrata qui; la fattura la indicherà all'aliquota del preventivo.",
      newTotal: "Nuovo totale",
      schedule: "Tempistica",
      finishMoves: (from, to, days) => `La fine passa dal ${from} al ${to} (${days})`,
      finishMovesBy: (days) => `La fine si sposta di ${days}`,
      days: (n) => (n === 1 || n === -1 ? `${n > 0 ? "+" : "−"}1 giorno` : `${n > 0 ? "+" : "−"}${Math.abs(n)} giorni`),
      scheduleUnchanged: "Nessuna modifica alla tempistica",
      consent: (amount, total) => `Approvo questa modifica per ${amount} imposte incluse, portando il nuovo totale a ${total}.`,
      consentSchedule: (days) => ` Approvo anche la modifica della tempistica (${days}).`,
      approveAndSign: "Approva e firma",
      askQuestion: "Fai una domanda",
      footer: (company, phone) => `Il preventivo originale che hai firmato non cambia; questa appendice vi si aggiunge. Domande? Rispondi al messaggio o chiama ${nameThenStop(company, phone ? ` al ${phone}` : "")}`,
      approvedTitle: "Approvato — grazie",
      approvedBody: (company) => `${company} ha la tua approvazione firmata e procederà con la modifica.`,
      approvedOn: (date) => `Approvato il ${date}.`,
      withdrawnTitle: "Questa modifica è stata ritirata",
      withdrawnBody: (company) => `${company} ha ritirato questa variante. Nulla cambia nel tuo preventivo.`,
      notFound: "Questo link non è valido.",
      notFoundBody: "Contatta l'azienda con cui stai lavorando: potrà inviartene uno nuovo.",
      signFailed: "Non è stato possibile registrare la tua approvazione. Riprova tra un momento.",
      emailSubject: (label, company) => `${label} da ${company} — da rivedere e firmare`,
      emailIntro: (name, label, number) => `Ciao ${name}, c'è una modifica al tuo lavoro (${label}${number ? `, preventivo ${number}` : ""}) che richiede la tua approvazione prima di proseguire.`,
      emailButton: "Rivedi e firma",
      emailFooter: "Nulla cambia nel tuo preventivo o nella tua fattura finché non firmi.",
      smsText: (company, label, url) => `${company}: la variante ${label} per il tuo lavoro richiede la tua approvazione — rivedi e firma qui: ${url}`,
      payNow: (amount) => `Paga ${amount} ora`,
      payNowHint: "Apre la tua fattura per questa modifica, che puoi pagare online.",
      payFailed: "Non è stato possibile aprire la pagina di pagamento. Riprova tra un momento.",
      paidNote: "Questa modifica è stata pagata. Grazie.",
      onInvoiceNote: (number) => `Questa modifica è nella tua fattura ${number}.`,
      viewInvoice: (number) => `Vedi la fattura ${number}`,
    },

    funnel: {
      unavailable: "Questa pagina non è disponibile al momento.",
      progress: (n, total) => `Passaggio ${n} di ${total}`,
      getStarted: "Inizia",
      submit: "Invia",
      thanks: "Grazie!",
      estimateFailed: "Non è stato possibile calcolarlo in questo momento.",
      minimumApplied: "Questo lavoro è al di sotto del nostro importo minimo, quindi si applica il minimo.",
      estimateNote: (company) =>
        `Questa è una stima basata sui dati che ci ha fornito, non un preventivo definitivo. ${company} la confermerà prima che qualcosa diventi vincolante.`,
      perVisit: "a visita",
      errEmail: "Questo indirizzo email non sembra corretto. Lo controlli e riprovi.",
    },

    selfQuote: {
      documentWord: "Richiesta",
      eyebrow: "Richiedere un preventivo",
      languageLabel: "Lingua",

      step1Title: "Come possiamo aiutarla?",
      step1Hint: "Scelga l'opzione più vicina — ai dettagli pensiamo noi.",
      noServices: (phone) =>
        `Questa impresa non ha ancora configurato i suoi servizi. La contatti direttamente${phone ? ` al ${phone}` : ""}.`,

      step2Hint: "Bastano cifre approssimative — qui nulla è vincolante.",
      designKitchen: "Preferisci disegnarla? Progetta la tua cucina e inviaci la planimetria →",
      timelineLabel: "Quando spera di iniziare?",
      timelineAsap: "Il prima possibile",
      timeline2Weeks: "Entro 2 settimane",
      timeline1To3Months: "Nei prossimi 1–3 mesi",
      timelineExploring: "Per ora mi sto solo informando",
      budgetLabel: "Budget indicativo?",
      optional: "(facoltativo)",
      budgetUnder: (s) => `Meno di ${s}1.000`,
      budgetLow: (s) => `${s}1.000 – ${s}5.000`,
      budgetMid: (s) => `${s}5.000 – ${s}15.000`,
      budgetHigh: (s) => `${s}15.000 e oltre`,
      budgetUnsure: "Non lo so ancora",
      notesLabel: "C'è altro che dovremmo sapere?",
      notesPlaceholder: "Foto, tempi, accesso, qualunque cosa insolita…",
      continueCta: "Continuare",

      step3Title: "Dove dobbiamo inviarlo?",
      step3Hint: "Basta un'email o un telefono.",
      namePlaceholder: "Il suo nome",
      emailPlaceholder: "Email",
      phonePlaceholder: "Telefono",
      addressPlaceholder: "Dove sono i lavori?",
      errAddress: "Indicaci l’indirizzo dei lavori.",

      uploadLabel: "Aggiungere foto, un video o un progetto in PDF",
      uploadHint:
        "Una foto, un breve video o il suo progetto in PDF ci aiuta a preventivare con precisione.",
      uploadDocumentFallback: "Progetto in PDF",
      uploadBusy: "Caricamento…",
      uploadLimit: (n) => `Può allegare fino a ${n} file.`,
      uploadFailed:
        "Caricamento non riuscito — controlli la connessione e riprovi.",
      uploadRejected: "Non è stato possibile caricare quel file.",
      uploadTooLarge: (size, limit) => `Quel file è di ${size}: il massimo per singolo caricamento è ${limit}. Scatta la foto a dimensioni minori, oppure ridimensionala e riprova.`,
      uploadInICloud:
        "Quella foto è ancora su iCloud, quindi il telefono non aveva nulla da consegnare. Aprila prima in Foto perché venga scaricata, poi aggiungila di nuovo.",
      uploadWrongType:
        "Quel file non è una foto, un video o un PDF che possiamo accettare. Aggiungi un JPEG, PNG, HEIC, MP4, MOV o PDF.",
      uploadStalled:
        "Il caricamento si è fermato: forse è caduto il segnale. Riprova e, se si ferma di nuovo, spostati dove la copertura è migliore.",
      uploadClipTooLong: (size, limit) =>
        `Quel video è di ${size}: il massimo per singolo caricamento è ${limit}. Invia un video più corto, oppure accorcialo prima sul telefono.`,
      uploadSkipped: (details, uploaded) =>
        uploaded > 0
          ? `${details} ${pluralForm("it", uploaded, {
              one: "L'altro file è stato caricato.",
              other: `Gli altri ${uploaded} file sono stati caricati.`,
            })}`
          : details,
      uploadLimits: (photoLimit, clipLimit, count) =>
        `Foto fino a ${photoLimit}, video fino a ${clipLimit} (circa 90 secondi in 1080p, 15 in 4K), ${count} alla volta.`,
      uploadRemove: "Rimuovi",
      back: "Indietro",
      sendCta: "Inviare la mia richiesta",
      noObligation: (company) =>
        `Senza impegno. ${company} le risponderà con un prezzo.`,

      errName: "Ci dica il suo nome, per favore.",
      errContact:
        "Aggiunga un'email o un numero di telefono per poterle rispondere.",
      errSend: "Non è stato possibile inviare la sua richiesta.",
      linkInvalid: "Questo link non è valido.",
      linkInvalidHint:
        "Controlli il link, oppure contatti direttamente l'impresa.",

      confirmTitle: "Richiesta ricevuta",
      confirmIntro: (company) =>
        `${company} ha tutto quello che segue e le risponderà con un prezzo.`,
      requestedHeading: "Che cosa ha chiesto",
      nextHeading: "Che cosa succede adesso",
      next1Title: "La leggono",
      next1Body:
        "Le sue risposte arrivano subito all'impresa, insieme a tutto ciò che ha allegato.",
      next2Title: "Ne calcolano il prezzo",
      next2Body:
        "Una persona calcola il costo reale del suo lavoro — qui nulla è stato preventivato automaticamente.",
      next3Title: "Riceve un preventivo",
      next3Body:
        "Arriva come un documento che può leggere, discutere e approvare. Fino ad allora non c'è nulla di concordato.",
      estimateLabel: "Fascia stimata",
      beforeTax: "imposte escluse",
      gatedNote:
        "Non è ancora mostrato alcun prezzo — questa richiesta non è stata preventivata. È voluto: la cifra che riceverà sarà una cifra di cui una persona risponde.",
      submittedLabel: "Inviata il",
      copySentTo: (email) => `Una copia è in arrivo a ${email}.`,
      callInstead: "Le serve prima?",
      // The in-person visit offered under the confirmation. Only rendered when
      // the company can actually take a booking — see lib/booking/canBookVisit.js.
      bookVisitTitle: "Vuole che veniamo a vedere?",
      bookVisitBody:
        "Prenoti un appuntamento sul posto e le confermiamo il prezzo a casa sua.",
      bookVisitCta: "Prenotare un appuntamento",

      emailSubject: (company) => `La sua richiesta a ${company}`,
      emailIntro: (company) =>
        `Grazie — ${company} ha ricevuto la sua richiesta. Ecco che cosa ha inviato, per i suoi archivi.`,
    },

    visit: {
      eyebrow: "Il suo appuntamento",
      loadFailed: "Non siamo riusciti a caricare il suo appuntamento.",
      loadFailedHint:
        "Controlli il link nella sua email, oppure contatti direttamente l'impresa.",

      aboutEstimate: (number) => `A proposito del suo preventivo ${number}`,

      whenLabel: "Quando",
      whereLabel: "Dove",
      modeVisit: "Veniamo da lei",
      modeCall: "Telefonata — la chiamiamo noi",
      modeVideo: "Videochiamata — le inviamo un link via email",
      addressUnknown: "Indirizzo da confermare",
      depositPaid: (amount) => `Acconto di ${amount} pagato`,

      changeHeading: "Deve cambiare qualcosa?",
      rescheduleCta: "Cambiare l'orario",
      cancelCta: "Annullare questo appuntamento",

      cannotCancelled: "Questo appuntamento è già stato annullato.",
      cannotHappened: "Questo appuntamento ha già avuto luogo.",
      cannotAwaitingPayment:
        "Questo appuntamento non è ancora confermato — il pagamento non è andato a buon fine.",
      cannotNotFound: "Questo link non corrisponde ad alcun appuntamento.",
      cannotTooLate: (notice, company) =>
        `${company} chiede un preavviso di almeno ${notice}, quindi questo appuntamento non si può più cambiare da qui.`,
      cannotTooLateNoNotice: (company) =>
        `Ormai manca troppo poco al suo appuntamento perché ${company} possa accettare una modifica da qui.`,
      noticeHours: (n) => (n === 1 ? "1 ora" : `${n} ore`),
      callInstead: (company, phone) =>
        phone
          ? `Chiami ${company} al ${phone} — possono ancora spostarlo per lei.`
          : `Contatti ${company} — possono ancora spostarlo per lei.`,

      refundYes: (amount) =>
        `Il suo acconto di ${amount} sarà restituito sulla carta con cui ha pagato.`,
      refundNo: (amount) =>
        `Il suo acconto di ${amount} non viene restituito automaticamente — li contatti a questo proposito.`,
      refundAlready: (amount) =>
        `Il suo acconto di ${amount} è già stato restituito.`,

      cancelConfirmTitle: "Annullare questo appuntamento?",
      cancelConfirmBody: (company) =>
        `${company} sarà avvisata subito e il suo orario tornerà libero in calendario.`,
      yesCancel: "Sì, annullare",
      keepIt: "Tenere il mio appuntamento",
      cancelledTitle: "Appuntamento annullato",
      cancelledBody: (company) =>
        `${company} è stata avvisata. Se è stato un errore, li contatti e le troveranno un altro orario.`,
      cancelledRefunded: (amount) =>
        `Il suo acconto di ${amount} è in viaggio di ritorno. Possono volerci alcuni giorni prima che compaia sull'estratto conto.`,

      rescheduleTitle: "Scelga un nuovo orario",
      rescheduleKeep: "Tenere l'orario attuale",
      findingTimes: "Ricerca degli orari…",
      timesFailed:
        "Non siamo riusciti a caricare gli orari disponibili in questo momento.",
      pickADay: "Scelga un giorno per vedere gli orari.",
      morning: "Mattina",
      afternoon: "Pomeriggio",
      evening: "Sera",
      nothingThisMonth: "Questo mese non c'è nulla di libero.",
      tryNextMonth: "Provare il mese prossimo",
      prevMonth: "Mese precedente",
      nextMonth: "Mese successivo",
      confirmNewTime: "Spostare qui il mio appuntamento",
      movedTitle: "Il suo appuntamento è stato spostato",
      movedBody: (company) =>
        `${company} è stata avvisata e una nuova conferma è in arrivo.`,

      questions: (company, phone) =>
        phone
          ? `Domande? Chiami ${company} al ${phone}.`
          : `Domande? Contatti ${nameThenStop(company)}`,

      slotTaken: "Quell'orario è appena stato preso. Ne scelga un altro.",
      travelNext: "La squadra non riesce ad arrivare in tempo per quell'orario dalla visita precedente o successiva. Il prossimo orario possibile è selezionato qui sotto — confermalo se ti va bene.",
      travelNone: "La squadra non riesce ad arrivare in tempo per quell'orario dalla visita precedente o successiva. Scegli un altro orario.",
      tooSoon:
        "Quell'orario non lascia loro preavviso sufficiente. Ne scelga uno più avanti.",
      refundFailed:
        "Non siamo riusciti a restituire il suo acconto in questo momento, quindi non è stato annullato nulla. Riprovi tra poco, oppure li contatti.",
    },
  },
  ru: {
    // "See the property" on /q/[token] — app/components/StreetViewPeek.js.
    streetView: { see: "Посмотреть объект", hide: "Скрыть", openInMaps: "Открыть в Google Картах", frameTitle: "Street View объекта" },
    portalDocumentsHeading: "Документы",

    proposal: {
      contents: "Содержание",
      yourProject: "Ваш проект",
      aboutUs: "О нас",
      beforeAfter: "До и после",
      importantDocuments: "Важные документы",
      testimonials: "Отзывы",
      services: "Услуги",
      scopeOfWork: "Объём работ",
      priceByArea: "Цена по зонам",
      quoteTotal: "Сумма сметы",
      acceptQuote: "Принять смету",
      day: (n) => `День ${n}`,
      crewOf: (n) => `Бригада из ${n} чел.`,
      halfDay: "Полдня",
      paintLine: (products, coats) =>
        products && coats ? `Краска: ${products} · ${coats}` : products ? `Краска: ${products}` : coats,
      // Three plural forms: 1 слой, 2–4 слоя, 5+ слоёв.
      coats: (n) => {
        const ten = n % 10;
        const hundred = n % 100;
        if (ten === 1 && hundred !== 11) return `${n} слой`;
        if (ten >= 2 && ten <= 4 && (hundred < 12 || hundred > 14)) return `${n} слоя`;
        return `${n} слоёв`;
      },
      viewDocument: "Посмотреть документ →",
      before: "До",
      after: "После",
      recentWork: "Недавние работы",
      compareHint: "Потяните ползунок, чтобы сравнить.",
      documentsHeading: "Сертификаты и документы",
      whatClientsSaid: "Что говорят клиенты",
      whatElseWeDo: "Что мы ещё делаем",
      watchVideo: "Посмотреть наше видео",
      teamPhotoAlt: "Наша команда",
    },
    // ── /estimate-report/[token] — the instant estimate as a proposal ─────
    // The same presentation as the quote, with the RANGE where the prices
    // would be (app/estimate-report/[token]/ReportView.js).
    rangeProposal: {
      yourEstimate: "Ваш расчёт",
      estimateWord: "Расчёт",
      estimatedRange: "Ориентировочный диапазон",
      subjectToVisit: "Расчёт — окончательно после осмотра на месте",
      rangeFor: (option) => `Для: ${option}`,
      rangeNote: (company) => `На основе данных, которые вы предоставили. ${company} подтверждает окончательную цену после осмотра работ на месте — ничто не имеет обязательной силы, пока вы не утвердите смету.`,
      noRange: (company) => `${company} подтвердит вашу цену после осмотра на месте.`,
      whatHappensNext: "Что дальше",
      bookVisit: "Записаться на осмотр",
      talkToUs: "Связаться с нами",
    },
    // ── Waivers (/w/[token] and inside the proposal) ───────────────────────
    // The client reads «Подтверждение по проекту», never «отказ от
    // претензий» — see the note in the `en` block: every locale uses its
    // natural word for acknowledging, not its word for giving up a right.
    waiverKicker: "Подтверждение по проекту",
    waiverAttachedTo: (ref) => `Приложено к ${ref}`,
    waiverIntro: "Прочитайте каждый раздел и отметьте, что он вам понятен. Подпись — в конце.",
    waiverAcknowledgements: "Подтверждения",
    waiverSign: "Подписать",
    waiverAcknowledged: (n, total) => `Подтверждено ${n} из ${total}`,
    signWaiver: "Подписать подтверждение",
    waiverTickRemaining: (n) =>
      n === 1 ? "Отметьте последний пункт, чтобы можно было подписать." : `Отметьте оставшиеся пункты (${n}), чтобы можно было подписать.`,
    waiverConsent: "Я соглашаюсь, что подпись здесь является моей электронной подписью, и подтверждаю, что прочитал(а) это подтверждение по проекту и согласен(на) с ним.",
    waiverSignedTitle: "Подтверждение подписано — спасибо",
    waiverSignedBody: (company) => `Копия отправлена вам и сохранена в ${nameThenStop(company)}`,
    waiverSignedOn: (date) => `Подписано ${date}`,
    waiverSignedBy: (name, date) => `Подписал(а) ${name}, ${date}`,
    waiverAfterNote: "После подписания копия с датой, вашим именем и каждым подтверждением будет отправлена вам и сохранена в этом заказе. Смета подписывается отдельно.",
    waiverRequiredBeforeApprove: "Пожалуйста, подпишите подтверждение по проекту, прежде чем утвердить эту смету.",
    waiverCopyIntro: (company) => `Ваша подписанная копия подтверждения по проекту для ${company} во вложении.`,
    waiverLinkIntro: (company, title) => `${company} просит вас прочитать и подписать документ: «${title}». Это займёт минуту.`,
    waiverOpen: "Прочитать и подтвердить",
    // /q/[token] — quote approval
    approveThisQuote: "Утвердить эту смету",
    decline: "Отклонить",
    whatsIncluded: "Что входит",
    whatCouldChange: "Что может изменить эту цену",
    termsExplained: "Условия этой сметы, с пояснениями",
    optionalExtras: "Дополнительные опции",
    extrasTickHint:
      "Отметьте то, что хотите добавить. Итог обновляется сразу — ничего не списывается, пока вы не утвердите смету.",
    extrasChosen: "Выбрано при утверждении этой сметы.",
    includesOptionalExtras: "Включает дополнительные опции",
    payOfflineHint: "Вы оплатите переводом или чеком, а не картой.",
    howTheWorkRuns: "Как идут работы",
    paymentTerms: "Условия оплаты",
    yourFullName: "Ваше полное имя",
    typeYourName: "Введите ваше имя",
    signature: "Подпись",
    signatureConsent: (total) =>
      `Я соглашаюсь, что подпись здесь является моей электронной подписью и утверждает эту смету на сумму ${total}.`,
    approveConfirm: (total) => `Утвердить эту смету на ${total}?`,
    declineConfirm: "Отклонить эту смету?",
    approveSubExtras: (extras) =>
      `Включая дополнительные опции на ${extras}. Это означает, что они могут начинать.`,
    approveSubPlain: "Это означает, что они могут начинать.",
    declineSub: "Вы всегда можете попросить пересмотренную смету.",
    yesApprove: "Да, утвердить",
    yesDecline: "Да, отклонить",
    goBack: "Назад",
    approvedTitle: "Утверждено — спасибо",
    approvedBody: (company) =>
      `${company} уведомлена и свяжется с вами по следующим шагам.`,
    declinedTitle: "Смета отклонена",
    declinedBody: (company) =>
      `${company} уведомлена. Если это ошибка, позвоните им.`,
    expiredTitle: "Срок действия этой сметы истёк",
    expiredBody: (company) => `Свяжитесь с ${company}, чтобы получить актуальную цену.`,
    // Covering note on the signed-quote PDF emailed to the client after they
    // approve. Short: the PDF is the document, this note just says why it landed.
    approvedCopyIntro: (company) =>
      `Спасибо за утверждение вашей сметы в ${nameThenStop(company)} Копия приложена для ваших записей.`,
    approvedScheduling: (company) =>
      company ? `${company} свяжется с вами, чтобы согласовать сроки работ.` : "Мы свяжемся с вами, чтобы согласовать сроки работ.",
    approvedViewQuote: "Посмотреть утверждённую смету",
    measuredAt: (address) => `Замер по адресу: ${address}`,
    genericError: "Что-то пошло не так. Попробуйте снова.",

    connectionLost: "Не удалось загрузить вашу смету.",
    connectionLostHint:
      "Возможно, пропал сигнал. Проверьте соединение и попробуйте снова — ничего не отправлено.",
    tryAgain: "Попробовать снова",
    linkInvalidHint:
      "Свяжитесь с компанией, которая его отправила, и они пришлют новую ссылку.",

    // ── Financing ────────────────────────────────────────────────────────────
    // The note names whose terms these are, says the figure is an estimate,
    // and hands the real quoting job to the provider — see the `en` block.
    financingAvailable: "Финансирование",
    financingHeading: "Оплата по месяцам",
    financingMonthly: (monthly) => `Около ${monthly} в месяц`,
    financingTermsLine: (months, apr) =>
      `Ориентировочно на ${months} мес. под ${apr} годовых.`,
    financingEstimateNote: (company) =>
      `Это только оценка — на условиях, которые указала ${company}, и исходя из суммы выше. Фактическую ставку, платёж и решение по одобрению сообщает ваша финансовая организация, когда вы подаёте заявку.`,
    financingCta: "Посмотреть варианты финансирования",
    quoteQuestions: (company, phone) =>
      phone
        ? `Вопросы? Ответьте на письмо или позвоните в ${company} по номеру ${phone}.`
        : `Вопросы? Ответьте на письмо или позвоните в ${nameThenStop(company)}`,

    // /portal/[token] — account overview
    accountFor: (name) => `Аккаунт: ${name}`,
    balanceOwing: "Остаток к оплате",
    nothingOutstanding: "Задолженности нет. Спасибо.",
    acrossInvoices: (n) => `По ${n} ${n % 10 === 1 && n % 100 !== 11 ? "счёту" : "счетам"}.`,
    invoicesHeading: "Счета",
    quotesHeading: "Сметы",
    paidNote: (amount) => `Оплачено ${amount}`,
    dueNote: (date) => `срок ${date}`,
    pay: (amount) => `Оплатить ${amount}`,
    paid: "Оплачен",
    review: "Посмотреть",
    addToOwnQuote: "Добавить эту цену в свою смету →",
    // Keyed by the QuoteStatus enum — see the note in the `en` block.
    quoteStatus: {
      draft: "Черновик",
      sent: "Ждём вашего ответа",
      accepted: "Утверждена",
      declined: "Отклонена",
    },
    paymentReceived:
      "Платёж получен — спасибо. Он может появиться ниже через минуту.",
    // The demo pay screen (app/portal/[token]/demo-pay) — a demo company's
    // Pay button walks here instead of Stripe; no card is ever taken.
    demoPayBadge: "Демо — с карты ничего не списывается",
    demoPayBody:
      "Это демонстрационный аккаунт. Кнопка ниже показывает в точности то, что видит клиент после оплаты: карта не запрашивается, ничего не списывается и деньги не двигаются.",
    demoPayButton: (amount) => `Завершить демонстрационную оплату на ${amount}`,
    demoPayNothingOwed: "По этому счёту платить нечего.",
    payCard: (amount) => `Оплатить ${amount} картой`,
    payChoice: {
      title: "Какую сумму вы хотите оплатить?",
      requested: "Запрошенная сумма",
      balance: "Весь остаток",
    },
    payBank: (amount) => `Оплатить ${amount} с банковского счёта`,
    bankNote: "Платёж с банковского счёта зачисляется за 3–5 рабочих дней. До этого счёт отображается как ожидающий оплаты.",
    bankPendingBanner: "Платёж с банковского счёта получен — зачисление занимает 3–5 рабочих дней. После этого счёт будет отмечен как оплаченный.",
    bankPending: "Платёж с банковского счёта в обработке",
    bankFailed: (reason) => `Платёж с банковского счёта не прошёл${reason ? ` — ${reason}` : ""}. Вы можете попробовать снова или оплатить картой.`,
    bankOverCap: (max, amount) => `Списание с банковского счёта возможно на сумму до ${max} за один платёж — этот счёт на ${amount}, поэтому оплата только картой.`,
    // ── The company's credit-card fee (Company.clientCardSurcharge) ──────
    // Said BEFORE the card is entered, and the fee is its own line — see the
    // note in the `en` block.
    cardFee: {
      notice: (pct) => `При оплате кредитной картой взимается комиссия ${pctComma(pct)}%. За дебетовые и предоплаченные карты комиссии нет.`,
      avoidDebit: "Платите дебетовой или предоплаченной картой? Комиссия не добавляется — вы увидите итоговую сумму до оплаты.",
      avoidAll: "Комиссии нет ни за дебетовые и предоплаченные карты, ни за другие способы оплаты на этой странице. Вы увидите итоговую сумму до оплаты.",
      formUnavailable: "Не удалось загрузить форму карты. Обновите страницу или выберите другой способ оплаты.",
      continue: "Продолжить",
      reenterCard: "Проверьте данные карты и попробуйте снова.",
      declined: "Этот платёж картой не прошёл. Ничего не списано — попробуйте другую карту или другой способ оплаты.",
      changed: "Сумма по этому счёту изменилась. Пожалуйста, проверьте платёж снова.",
      invoiceAmount: "Сумма счёта",
      line: (pct) => `Комиссия за кредитную карту ${pctComma(pct)}%`,
      noFeeThisCard: "Это дебетовая или предоплаченная карта, поэтому комиссия за карту не добавляется.",
      noFeeThisPayment: "К этому платежу комиссия за карту не добавляется.",
      total: "Итого к оплате",
      cardEnding: (brand, last4) => `Карта ${brand ? `${String(brand).toUpperCase()} ` : ""}с окончанием ${last4}`,
      noTax: "Комиссия за кредитную карту показана отдельно, и GST/HST на неё не начисляется.",
      differentCard: "Использовать другую карту",
      receiptLine: (pct, date) => `Комиссия за кредитную карту ${pctComma(pct)}%${date ? ` · ${date}` : ""}`,
      receiptReturned: (pct, date) => `Комиссия за кредитную карту ${pctComma(pct)}% возвращена${date ? ` · ${date}` : ""}`,
      payOverTimeWith: (names) => `Оплата в рассрочку (${names.join(" или ")})`,
      payOverTimeNote: "При оплате в рассрочку комиссии за кредитную карту нет. План вы выберете на следующей странице.",
    },
    paymentNotStarted: (company) => `Не удалось начать этот платёж — попробуйте оплатить картой или свяжитесь с ${nameThenStop(company)}`,
    portalQuestions: (company, phone, email) =>
      `Есть вопросы по чему-либо из этого? Свяжитесь с ${nameThenStop(company, phone ? ` по номеру ${phone}` : "", email ? ` · ${email}` : "")}`,

    // /portal/[token]/invoices/[id]
    backToAccount: "Назад в ваш аккаунт",
    due: "Срок оплаты",
    wasDue: "Срок оплаты был",
    noItemisedBreakdown: "По этому счёту нет постатейной расшифровки.",
    paidInFull: "Оплачен полностью",
    paidInFullThanks: "Оплачен полностью — спасибо",
    invoiceNotFound: "Этого счёта нет в вашем аккаунте.",
    arrangePayment: "Пожалуйста, свяжитесь с нами, чтобы договориться об оплате.",
    acceptedMethods: (methods) => `Принимаем: ${methods}.`,

    portal: {
      nextVisitKicker: "Следующий визит",
      planKicker: "Ваш план",
      upcomingHeading: "Предстоящие визиты",
      pastHeading: "Прошедшие визиты",
      between: (from, to) => `между ${from} и ${to}`,
      at: (time) => `в ${time}`,
      withCrew: (name) => `с ${name}`,
      typeVisit: "Визит",
      typeReturn: "Повторный визит",
      typeAppointment: "Встреча",
      typeCall: "Телефонный звонок",
      typeVideo: "Видеозвонок",
      frequency: {
        weekly: "Каждую неделю",
        monthly: "Каждый месяц",
        quarterly: "Каждые 3 месяца",
        semiannual: "Два раза в год",
        annual: "Один раз в год",
      },
      perVisit: (amount) => `${amount} за визит`,
      taxIncluded: "с налогом",
      memberDiscount: (pct) => `Включает вашу скидку по плану ${pct}%`,
      included: "Что входит",
      nextDates: "Ближайшие даты",
      endsOn: (date) => `План действует до ${date}`,
      visitsSold: (n) => `Визитов в этом плане: ${n}`,
      reschedule: "Попросить перенести",
      skip: "Пропустить этот визит",
      rescheduleQuestion: "Когда вам было бы удобнее?",
      skipQuestion: "Есть что-то, что нам стоит знать? (необязательно)",
      requestPlaceholder: "Например: любой рабочий день после 20-го",
      requestExplain: (company) => `${company} ответит вам. Ничего не меняется, пока они не подтвердят.`,
      requestSend: "Отправить запрос",
      cancel: "Отмена",
      requested: "Запрос отправлен",
      requestTooLate: "До этого визита осталось слишком мало времени, чтобы изменить его здесь. Пожалуйста, позвоните.",
      requestFailed: "Не удалось отправить ваш запрос. Попробуйте снова или позвоните.",
      callToChange: "Осталось меньше суток. Позвоните, чтобы изменить.",
      photoAlt: "Фото с этого визита",
      loginEmailSubject: (company) => `Ваш аккаунт в ${company}`,
      loginEmailLabel: "Ваш аккаунт",
      loginEmailGreeting: (first) => (first ? `Здравствуйте, ${first}!` : "Здравствуйте!"),
      loginEmailIntro: (company) => `Вот ссылка на ваш аккаунт в ${company}: ваши сметы, счета, визиты и планы в одном месте.`,
      loginEmailButton: "Открыть ваш аккаунт",
      loginEmailKeep: "Эта ссылка личная. Не передавайте её другим и добавьте в закладки, чтобы вернуться в любое время.",
      loginEmailIgnore: "Если вы не запрашивали эту ссылку, просто проигнорируйте письмо. В вашем аккаунте ничего не изменилось.",
      rescheduleSubject: (what, date) => `Перенести ${what} ${date}`,
      skipSubject: (what, date) => `Пропустить ${what} ${date}`,
      requestNoMessage: "Без сообщения — пожалуйста, предложите другую дату.",
      maintenanceSubject: (plan) => `Записать меня на следующий визит — ${plan}`,
      preferredLine: (when) => `Когда мне удобно: ${when}`,
      maintenanceNoNote: "Пожалуйста, предложите дату для моего следующего включённого визита.",
      ticketReplySubject: (subject) => `Re: ${subject}`,
      ticketReplyIntro: (who, subject) => `${who} ответил(а) по теме «${subject}»:`,
      ticketReplyButton: "Посмотреть и ответить",
      ticketEmailLabel: "Ваш запрос",
      tickets: {
        heading: "Ваши запросы",
        reportIssue: "Сообщить о проблеме",
        requestWork: "Заказать работы",
        reportOnVisit: "Сообщить о проблеме",
        reportTitle: "Сообщить о проблеме",
        aboutVisit: (date) => `О визите ${date}`,
        typeLabel: "О чём речь?",
        types: {
          repair: "Нужно что-то исправить",
          warranty: "Обращение по гарантии",
          question: "Вопрос",
          billing: "Счета и оплата",
          reschedule: "Изменить дату",
          maintenance: "Плановое обслуживание",
        },
        subjectLabel: "Краткое описание",
        bodyLabel: "Расскажите, что происходит",
        photosLabel: "Фото (необязательно)",
        addPhoto: "Добавить фото",
        uploading: "Загрузка…",
        uploadFailed: "Это фото не удалось загрузить.",
        send: "Отправить",
        cancel: "Отмена",
        sent: (company) => `Отправлено. ${company} ответит здесь и по электронной почте.`,
        failed: "Отправить не удалось. Попробуйте снова.",
        status: {
          open: "Получено",
          in_progress: "В работе",
          waiting_on_client: "Ждём вас",
          resolved: "Решено",
          closed: "Закрыто",
        },
        you: "Вы",
        replyPlaceholder: "Напишите ответ…",
        sendReply: "Отправить ответ",
        closedNote: "Этот запрос закрыт. Если появится что-то ещё, сообщите о новой проблеме.",
        workTitle: "Заказать работы",
        workNewJob: "Новые работы или смета",
        workMaintenance: "Плановое обслуживание",
        workService: "Какая услуга?",
        workServiceOther: "Что-то другое",
        workDescribe: "Опишите работы",
        workDates: "Предпочтительные даты (необязательно)",
        workDatesPlaceholder: "Например: любой рабочий день в начале ноября",
        workSent: (company) => `Отправлено. ${company} свяжется с вами для подтверждения. До этого ничего не записывается и не списывается.`,
        workPlan: "Какой план?",
        workRemaining: (n) => `Осталось включённых визитов: ${n}`,
        workUntilCancelled: "Визиты продолжаются до окончания плана",
        workWindow: "Когда вам удобно?",
        workWindowPlaceholder: "Например: по утрам, на неделе с 10-го",
        workNote: "Что-то ещё? (необязательно)",
        workSetupIntro: (company) => `У вас ещё нет плана обслуживания. Расскажите ${company}, что и как часто вы хотели бы обслуживать, и вам предложат варианты.`,
        workSetupDescribe: "Что обслуживать и как часто?",
        workConfirmNote: (company) => `${company} подтверждает всё до записи. Отсюда ничего не планируется и не списывается.`,
      },
    },

    job: {
      kicker: "Ваш заказ",
      dayOf: (day, total) => `День ${day} из ${total}`,
      onSchedule: "по графику",
      runningLate: "с отставанием",
      finished: "Завершено",
      started: (date) => `Начато ${date}`,
      finishPlanned: (date) => `Завершение планируется ${date}`,
      datesToConfirm: "Даты уточняются",
      done: "Готово",
      inProgress: "В работе",
      waitingOn: "Ожидает",
      upNext: "Далее",
      photos: (n) => `${n} фото`,
      onSiteSince: (names, time) => `${names} на объекте с ${time}`,
      photoAdded: (time) => `Фото добавлено в ${time}`,
      today: "Сегодня",
      waitingOnStep: (title) => `Ожидает: ${title}`,
      waitingOnExternal: (reason) => `Ожидает: ${reason}`,
      waitingOnApproval: (label) => `Ожидает вашего утверждения изменения ${label}`,
      waitingOnYou: "Ожидает вас",
      reviewAndSign: "Проверить и подписать",
      datesNote: "Даты — это план бригады, они могут сдвинуться.",
      changesHeading: "Изменения, ожидающие вашего утверждения",
      approvedChange: (label, date) => `${label} утверждено ${date}`,
      stepsDone: (done, total) => `Выполнено ${done} из ${total} шагов`,
    },

    // /co/[token] — the change-order addendum, its email and its text.
    changeOrder: {
      kicker: "Изменение к смете",
      toQuote: (number) => `к смете ${number}`,
      forClient: (name) => `Для ${name}`,
      originalLine: "Исходная позиция",
      theChange: "Изменение",
      photo: (when) => `Фото · ${when}`,
      quoteTotalAsApproved: (date) => (date ? `Сумма сметы на момент утверждения ${date}` : "Сумма сметы на момент утверждения"),
      priorChanges: "Уже утверждённые изменения",
      thisChange: "Это изменение",
      taxOnChange: (rate) => `Налог ${rate} на изменение`,
      taxUnknown: "Налог на это изменение здесь не показан; он будет указан в вашем счёте по ставке из сметы.",
      newTotal: "Новая сумма",
      schedule: "Сроки",
      finishMoves: (from, to, days) => `Завершение переносится с ${from} на ${to} (${days})`,
      finishMovesBy: (days) => `Завершение сдвигается на ${days}`,
      days: (n) => `${n > 0 ? "+" : "−"}${Math.abs(n)} дн.`,
      scheduleUnchanged: "Сроки не меняются",
      consent: (amount, total) => `Я утверждаю это изменение на сумму ${amount} с налогом, в результате чего новая сумма составляет ${total}.`,
      consentSchedule: (days) => ` Я также утверждаю изменение сроков (${days}).`,
      approveAndSign: "Утвердить и подписать",
      askQuestion: "Задать вопрос",
      footer: (company, phone) => `Исходная смета, которую вы подписали, не меняется; это дополнение добавляется к ней. Вопросы? Ответьте на сообщение или позвоните в ${nameThenStop(company, phone ? ` по номеру ${phone}` : "")}`,
      approvedTitle: "Утверждено — спасибо",
      approvedBody: (company) => `${company} получила ваше подписанное утверждение и продолжит работу с учётом изменения.`,
      approvedOn: (date) => `Утверждено ${date}.`,
      withdrawnTitle: "Это изменение отозвано",
      withdrawnBody: (company) => `${company} отозвала это изменение. В вашей смете ничего не меняется.`,
      notFound: "Эта ссылка недействительна.",
      notFoundBody: "Свяжитесь с компанией, с которой вы работаете, и они пришлют новую.",
      signFailed: "Сейчас не удалось записать ваше утверждение. Попробуйте через минуту.",
      emailSubject: (label, company) => `${label} от ${company} — проверьте и подпишите`,
      emailIntro: (name, label, number) => `Здравствуйте, ${name}! В вашем заказе есть изменение (${label}${number ? `, к смете ${number}` : ""}), которое нужно утвердить, прежде чем работы продолжатся.`,
      emailButton: "Проверить и подписать",
      emailFooter: "Пока вы не подпишете, в вашей смете и счёте ничего не меняется.",
      smsText: (company, label, url) => `${company}: изменение ${label} по вашему заказу требует вашего утверждения — проверьте и подпишите здесь: ${url}`,
      payNow: (amount) => `Оплатить ${amount} сейчас`,
      payNowHint: "Откроет ваш счёт по этому изменению, где можно оплатить онлайн.",
      payFailed: "Сейчас не удалось открыть страницу оплаты. Попробуйте через минуту.",
      paidNote: "Это изменение оплачено. Спасибо.",
      onInvoiceNote: (number) => `Это изменение включено в ваш счёт ${number}.`,
      viewInvoice: (number) => `Посмотреть счёт ${number}`,
    },

    funnel: {
      unavailable: "Эта страница сейчас недоступна.",
      progress: (n, total) => `Шаг ${n} из ${total}`,
      getStarted: "Начать",
      submit: "Отправить",
      thanks: "Спасибо!",
      estimateFailed: "Сейчас не удалось это рассчитать.",
      // Says a minimum exists, never what it is — the floor is a rate.
      minimumApplied: "Этот заказ не достигает нашей минимальной стоимости, поэтому применяется минимум.",
      estimateNote: (company) =>
        `Это оценка по данным, которые вы предоставили, а не окончательная смета. ${company} подтвердит её, прежде чем что-либо станет обязательным.`,
      perVisit: "за визит",
      errEmail: "Этот адрес электронной почты выглядит неверно. Проверьте его и попробуйте снова.",
    },

    selfQuote: {
      documentWord: "Заявка",
      eyebrow: "Запросить смету",
      languageLabel: "Язык",

      step1Title: "Чем мы можем помочь?",
      step1Hint: "Выберите самый близкий вариант — с деталями разберёмся мы.",
      noServices: (phone) =>
        `Эта компания ещё не настроила свои услуги. Свяжитесь с ней напрямую${phone ? ` по номеру ${phone}` : ""}.`,

      step2Hint: "Достаточно примерных цифр — ничто здесь не является обязательным.",
      designKitchen: "Хотите нарисовать сами? Спроектируйте свою кухню и пришлите нам планировку →",
      timelineLabel: "Когда вы хотели бы начать?",
      timelineAsap: "Как можно скорее",
      timeline2Weeks: "В течение 2 недель",
      timeline1To3Months: "В следующие 1–3 месяца",
      timelineExploring: "Пока только присматриваюсь",
      budgetLabel: "Примерный бюджет?",
      optional: "(необязательно)",
      budgetUnder: (s) => `Менее ${s}1 000`,
      budgetLow: (s) => `${s}1 000 – ${s}5 000`,
      budgetMid: (s) => `${s}5 000 – ${s}15 000`,
      budgetHigh: (s) => `${s}15 000 и больше`,
      budgetUnsure: "Пока не знаю",
      notesLabel: "Есть что-то ещё, что нам стоит знать?",
      notesPlaceholder: "Фото, сроки, доступ, любые особенности…",
      continueCta: "Продолжить",

      step3Title: "Куда её отправить?",
      step3Hint: "Достаточно электронной почты или телефона.",
      namePlaceholder: "Ваше имя",
      emailPlaceholder: "Электронная почта",
      phonePlaceholder: "Телефон",
      addressPlaceholder: "Где находится объект?",
      errAddress: "Пожалуйста, укажите адрес объекта.",

      uploadLabel: "Добавьте фото, видео или план в PDF",
      uploadHint:
        "Фото, короткое видео или ваш план в PDF помогут нам рассчитать точнее.",
      uploadDocumentFallback: "План в PDF",
      uploadBusy: "Загрузка…",
      uploadLimit: (n) => `Файлов можно прикрепить не более: ${n}.`,
      uploadFailed:
        "Загрузить не удалось — проверьте соединение и попробуйте снова.",
      uploadRejected: "Этот файл не удалось загрузить.",
      uploadTooLarge: (size, limit) => `Этот файл весит ${size} — за одну загрузку можно отправить не больше ${limit}. Сделайте фото меньшего размера или уменьшите его и попробуйте снова.`,
      uploadInICloud:
        "Это фото ещё в iCloud, поэтому телефону нечего было передать. Сначала откройте его в «Фото», дайте ему загрузиться и добавьте снова.",
      uploadWrongType:
        "Этот файл не фото, не видео и не PDF, который мы можем принять. Добавьте JPEG, PNG, HEIC, MP4, MOV или PDF.",
      uploadStalled:
        "Загрузка остановилась — возможно, пропал сигнал. Попробуйте ещё раз, а если остановится снова, перейдите туда, где связь лучше.",
      uploadClipTooLong: (size, limit) =>
        `Это видео весит ${size} — за одну загрузку можно отправить не больше ${limit}. Отправьте более короткое видео или обрежьте его на телефоне.`,
      uploadSkipped: (details, uploaded) =>
        uploaded > 0
          ? `${details} ${pluralForm("ru", uploaded, {
              one: `Ещё ${uploaded} файл загружен.`,
              few: `Ещё ${uploaded} файла загружено.`,
              many: `Ещё ${uploaded} файлов загружено.`,
              other: `Ещё ${uploaded} файлов загружено.`,
            })}`
          : details,
      uploadLimits: (photoLimit, clipLimit, count) =>
        `Фото до ${photoLimit}, видео до ${clipLimit} (примерно 90 секунд в 1080p, 15 в 4K), ${count} за раз.`,
      uploadRemove: "Удалить",
      back: "Назад",
      sendCta: "Отправить заявку",
      noObligation: (company) =>
        `Без обязательств. ${company} свяжется с вами и назовёт цену.`,

      errName: "Пожалуйста, укажите ваше имя.",
      errContact: "Добавьте электронную почту или номер телефона, чтобы мы могли ответить.",
      errSend: "Не удалось отправить вашу заявку.",
      linkInvalid: "Эта ссылка недействительна.",
      linkInvalidHint:
        "Проверьте ссылку или свяжитесь с компанией напрямую.",

      confirmTitle: "Заявка получена",
      confirmIntro: (company) =>
        `У ${company} есть всё, что ниже, и они свяжутся с вами и назовут цену.`,
      requestedHeading: "Что вы запросили",
      nextHeading: "Что будет дальше",
      next1Title: "Её прочитают",
      next1Body:
        "Ваши ответы сразу поступают в компанию вместе со всем, что вы приложили.",
      next2Title: "Её рассчитают",
      next2Body:
        "Человек рассчитает реальную стоимость вашего заказа — здесь ничего не рассчитывалось автоматически.",
      next3Title: "Вы получите смету",
      next3Body:
        "Она придёт как документ, который можно прочитать, обсудить и утвердить. Пока вы этого не сделаете, ни о чём не договорились.",
      estimateLabel: "Ориентировочный диапазон",
      beforeTax: "без налога",
      gatedNote:
        "Цена пока не показана — по этой заявке расчёт ещё не сделан. Это сделано намеренно: сумму, которую вы получите, назовёт человек, который за неё отвечает.",
      submittedLabel: "Отправлено",
      copySentTo: (email) => `Копия уже в пути на ${email}.`,
      callInstead: "Нужно быстрее?",
      // The in-person visit offered under the confirmation. Only rendered when
      // the company can actually take a booking — see lib/booking/canBookVisit.js.
      bookVisitTitle: "Хотите, чтобы мы приехали посмотреть?",
      bookVisitBody:
        "Запишитесь на визит, и мы подтвердим вашу цену на месте.",
      bookVisitCta: "Записаться на визит",

      emailSubject: (company) => `Ваша заявка в ${company}`,
      emailIntro: (company) =>
        `Спасибо — ${company} получила вашу заявку. Вот что вы отправили, для ваших записей.`,
    },

    // /visit/[token] — the visit a homeowner already has booked.
    // cannotTooLate states the notice the company asked for; refundYes/No are
    // worded apart on purpose and neither is a default — see the `en` block.
    visit: {
      eyebrow: "Ваш визит",
      loadFailed: "Не удалось загрузить ваш визит.",
      loadFailedHint:
        "Проверьте ссылку в письме или свяжитесь с компанией напрямую.",

      aboutEstimate: (number) => `По вашему расчёту ${number}`,

      whenLabel: "Когда",
      whereLabel: "Где",
      modeVisit: "Мы приедем к вам",
      modeCall: "Телефонный звонок — мы позвоним вам",
      modeVideo: "Видеозвонок — пришлём ссылку по почте",
      addressUnknown: "Адрес уточняется",
      depositPaid: (amount) => `Предоплата ${amount} внесена`,

      changeHeading: "Нужно что-то изменить?",
      rescheduleCta: "Изменить время",
      cancelCta: "Отменить этот визит",

      cannotCancelled: "Этот визит уже отменён.",
      cannotHappened: "Этот визит уже состоялся.",
      cannotAwaitingPayment:
        "Этот визит пока не подтверждён — платёж не прошёл.",
      cannotNotFound: "Эта ссылка не соответствует ни одному визиту.",
      cannotTooLate: (notice, company) =>
        `${company} просит предупреждать не менее чем за ${notice}, поэтому этот визит здесь больше изменить нельзя.`,
      cannotTooLateNoNotice: (company) =>
        `До вашей встречи осталось слишком мало времени, чтобы ${company} приняла изменение здесь.`,
      // Three plural forms, which is the whole reason this is a function and
      // not "${n} часов" in a template. Accusative after «за».
      noticeHours: (n) => {
        const ten = n % 10;
        const hundred = n % 100;
        if (ten === 1 && hundred !== 11) return `${n} час`;
        if (ten >= 2 && ten <= 4 && (hundred < 12 || hundred > 14)) return `${n} часа`;
        return `${n} часов`;
      },
      callInstead: (company, phone) =>
        phone
          ? `Позвоните в ${company} по номеру ${phone} — они ещё могут перенести визит.`
          : `Свяжитесь с ${company} — они ещё могут перенести визит.`,

      refundYes: (amount) =>
        `Ваша предоплата ${amount} будет возвращена на карту, которой вы платили.`,
      refundNo: (amount) =>
        `Ваша предоплата ${amount} не возвращается автоматически — свяжитесь с ними по этому вопросу.`,
      refundAlready: (amount) =>
        `Ваша предоплата ${amount} уже возвращена.`,

      cancelConfirmTitle: "Отменить этот визит?",
      cancelConfirmBody: (company) =>
        `${company} сразу получит уведомление, и ваше время вернётся в их календарь.`,
      yesCancel: "Да, отменить",
      keepIt: "Оставить мой визит",
      cancelledTitle: "Визит отменён",
      cancelledBody: (company) =>
        `${company} уведомлена. Если это ошибка, свяжитесь с ними, и они подберут вам другое время.`,
      cancelledRefunded: (amount) =>
        `Ваша предоплата ${amount} уже в пути обратно. На выписке она может появиться через несколько дней.`,

      rescheduleTitle: "Выберите новое время",
      rescheduleKeep: "Оставить текущее время",
      findingTimes: "Ищем свободное время…",
      timesFailed: "Сейчас не удалось загрузить свободное время.",
      pickADay: "Выберите день, чтобы увидеть доступное время.",
      morning: "Утро",
      afternoon: "День",
      evening: "Вечер",
      nothingThisMonth: "В этом месяце свободного времени нет.",
      tryNextMonth: "Посмотреть следующий месяц",
      prevMonth: "Предыдущий месяц",
      nextMonth: "Следующий месяц",
      confirmNewTime: "Перенести мой визит сюда",
      movedTitle: "Ваш визит перенесён",
      movedBody: (company) =>
        `${company} уведомлена, и новое подтверждение уже в пути.`,

      questions: (company, phone) =>
        phone
          ? `Вопросы? Позвоните в ${company} по номеру ${phone}.`
          : `Вопросы? Свяжитесь с ${nameThenStop(company)}`,

      slotTaken: "Это время только что заняли. Выберите другое.",
      travelNext: "Бригада не успевает добраться к этому времени от предыдущего или следующего визита. Ближайшее возможное время выбрано ниже — подтвердите его, если оно вам подходит.",
      travelNone: "Бригада не успевает добраться к этому времени от предыдущего или следующего визита. Выберите другое время.",
      tooSoon: "Это время не даёт им достаточного запаса. Выберите время позже.",
      refundFailed:
        "Сейчас не удалось вернуть вашу предоплату, поэтому ничего не отменено. Попробуйте через минуту или свяжитесь с ними.",
    },
  },
};

/**
 * Page copy for one language, falling back per-language to English.
 *
 * Falls back whole rather than per-key: these entries are added in complete
 * language sets, not one string at a time, so a missing language means the
 * translation hasn't been done yet and English is the safe render — never a
 * page with three English lines and one blank.
 */
export function clientDocCopy(language = "en") {
  return COPY[language] || COPY.en;
}

/**
 * The raw table, for scripts/check-language-completeness.mjs.
 *
 * The check needs to ask whether a language HAS a block, and `clientDocCopy()`
 * cannot answer that — it falls back to English, so a missing language and a
 * present one are indistinguishable through the accessor. Mirrors
 * DOCUMENT_LABELS in documentLabels.js, which exists for the same reason.
 */
export const CLIENT_DOC_COPY = COPY;
