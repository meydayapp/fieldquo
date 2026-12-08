// app/i18n/messages.js
//
// The message catalog. One flat object per language, dot-namespaced keys.
//
// Flat rather than nested on purpose: `t("nav.pricing")` is a single lookup,
// keys grep cleanly (search the codebase for "nav.pricing" and you find both
// the use and every translation), and there's no merge logic to get wrong.
//
// English is the source of truth. Any key missing from another language falls
// back to English rather than rendering the raw key — a French visitor seeing
// one English sentence is a much smaller failure than seeing "nav.pricing".
//
// Interpolation uses {name} placeholders — see t() in useTranslation.js.

// Extension included on purpose. Webpack resolves either way, but
// scripts/check-translations.mjs runs this file under plain node, whose ESM
// resolver does not guess extensions — without it the coverage check dies at
// import time, which is exactly how it came to be silently broken before.
import { APP_MESSAGES, APP_MESSAGE_KEYS } from "./appMessages.js";
// Same reasoning about the extension. The /features catalogue is 981 keys in
// six languages — twice this file — and lives in its own directory for the
// reason its header gives. It is merged into the MARKETING blocks below, NOT
// alongside the app catalogue, because it is public copy and must be gated at
// the marketing bar: every language, or check:translations fails.
import { FEATURE_PAGE_MESSAGES } from "./featurePages/index.js";
// And the /compare catalogue, merged the same way and for the same reason. Its
// own header explains why 204 keys times nine languages live in a directory
// rather than in this file; what matters here is that it lands in MARKETING, so
// MESSAGE_KEYS picks it up and check:translations gates a deploy on it. These
// pages shipped English on a nine-language site for months because the copy sat
// in a data module no coverage check could see.
import { COMPARE_PAGE_MESSAGES } from "./comparePages/index.js";
// And the /savings catalogue. Same placement and same argument: 153 keys of
// financial copy that lived in a data module, invisible to every coverage
// check, and therefore English on a nine-language site until the owner read it
// in Ukrainian. See app/i18n/savingsPage/index.js.
import { SAVINGS_PAGE_MESSAGES } from "./savingsPage/index.js";
// And the homepage's own catalogue (rebuilt 2026-09-29) — same placement and
// same reason: public copy, gated at the marketing bar.
import { HOME_PAGE_MESSAGES } from "./homePage/index.js";
// ── Russian: the base catalogue, in its own file ───────────────────────────
//
// The nine languages below are written inline, one `const` per language, and
// that is why this file is five thousand lines. Russian is not, for a
// mechanical reason rather than a stylistic one: it was translated while two
// other sessions were editing this same file, and two agents cannot each
// append a 400-key block to it without overwriting one another. Extracting it
// is also the direction every catalogue above already went — featurePages,
// comparePages, savingsPage and homePage all left this file for the same size
// argument.
//
// It is merged into MARKETING exactly as the inline nine are, so MESSAGE_KEYS
// and check:translations treat it identically. The asymmetry is in where the
// text lives, never in what is gated.
import { MARKETING_BASE_RU } from "./marketingBase/ru.js";

const en = {
  // Navigation
  "nav.features": "Features",
  "nav.product": "Product",
  "nav.pricing": "Pricing",
  "pricing.group.winning": "Winning the work",
  "pricing.group.doing": "Doing the job",
  "pricing.group.paid": "Getting paid",
  "pricing.group.running": "Running the business",
  "pricing.includedTitle": "All of it is in every plan",
  "pricing.includedBody": "There is no tier that unlocks job costing, no upgrade for the AI, no add-on for taking payment. The plans differ by how many people work in them — nothing else.",
  "pricing.includedMore": "That is the short list. See everything FieldQuo does →",
  "nav.allFeatures": "All features",
  "nav.compare": "Compare",
  "nav.savings": "Savings",
  "nav.glossary": "Trade glossary",
  "product.allFeatures.label": "All features",
  "product.allFeatures.desc": "Every part of FieldQuo, and what it does for you",
  "product.compare.label": "Compare",
  "product.compare.desc": "FieldQuo against Jobber, Housecall Pro, ServiceTitan and Projul",
  "nav.industries": "Industries",
  "nav.resources": "Resources",
  "nav.contact": "Contact",
  "nav.login": "Log in",
  "nav.signup": "Start free trial",
  "nav.dashboard": "Go to dashboard",

  // Product menu
  "product.quoting.label": "Quotes & Invoicing",
  "product.quoting.description": "Build and send professional quotes in minutes",
  "product.scheduling.label": "Scheduling & Dispatch",
  "product.scheduling.description":
    "Calendly-style booking, appointments, and job assignment",
  "product.team.label": "Team & Payroll",
  "product.team.description":
    "Timesheets, contractor payouts, role-based access",
  "product.analytics.label": "Analytics & AI",
  "product.analytics.description":
    "Know your numbers — and what to do about them",

  // Hero
  "hero.title": "Quotes, invoices and scheduling for field service teams",
  "hero.subtitle":
    "Build a quote on site, send it before you leave the driveway, and get paid without chasing anyone.",
  "hero.cta": "Start free trial",
  // Deliberately not features.title, which opens with "Everything" — so does
  // the band above it, and two of those on one page is worse than none.
  // app/components/marketing/ClosingCTA.js argues why the section exists.
  "home.closing.title": "Ready to send your first quote?",
  "hero.ctaSecondary": "See how it works",
  "hero.emailPlaceholder": "you@yourcompany.com",
  "hero.requestDemo": "Request a demo",
  "hero.demo.title": "Book a 30-minute demo",
  "hero.demo.openCta": "Book a demo or a call back",
  "hero.demo.openHint": "30 minutes, live, no slides. Or leave your number and we'll ring you.",
  "hero.demo.close": "Close",
  "hero.demo.modeSlot": "Pick a time",
  "hero.demo.modeCallback": "Call me back",
  "hero.demo.phone": "Phone number",
  "hero.demo.whenBest": "Best time to reach you (optional)",
  "hero.demo.requestCallback": "Request a call back",
  "hero.demo.callbackSent": "Got it — we'll call you shortly.",
  "hero.demo.callbackBody": "We'll ring {phone}. If we miss you, we'll email {email}.",
  "hero.demo.subtitle": "Pick a time and we'll walk you through FieldQuo live.",
  "hero.demo.loading": "Loading times…",
  "hero.demo.noSlots": "No open times right now — email hello@fieldquo.com and we'll sort one out.",
  "hero.demo.name": "Your name",
  "hero.demo.email": "Work email",
  "hero.demo.company": "Company (optional)",
  "hero.demo.pickSlot": "Pick a time above",
  "hero.demo.confirmWithTime": "Confirm {time}",
  "hero.demo.confirmedTitle": "You're booked!",
  "hero.demo.confirmedBody": "Check {email} for your calendar invite. See you {when}.",
  "hero.demo.genericError": "Something went wrong — please try again.",
  "hero.sending": "Sending…",
  "hero.demoThanks": "Thanks — we'll be in touch shortly to set up your demo.",
  "hero.tabs.quotes.label": "Quotes",
  "hero.tabs.quotes.headline": "Send a professional quote in minutes, not hours",
  "hero.tabs.quotes.body":
    "Build quotes with your own pricing, service categories, and photos — client approves online, no back-and-forth.",
  "hero.tabs.quotes.alt": "A contractor building a quote on a tablet outside a client's home while she reviews it on her phone",
  "hero.tabs.scheduling.label": "Scheduling",
  "hero.tabs.scheduling.headline":
    "Let clients book you directly from your website",
  "hero.tabs.scheduling.body":
    "A booking page that shows your real availability, assigns the right person on your team, and confirms automatically.",
  "hero.tabs.scheduling.alt": "A client picking an appointment time on a contractor's booking page on her phone",
  "hero.tabs.invoicing.label": "Invoicing",
  "hero.tabs.invoicing.headline": "Get paid without chasing anyone down",
  "hero.tabs.invoicing.body":
    "Turn an accepted quote into an invoice with one click, and let clients pay online the moment it lands in their inbox.",
  "hero.tabs.invoicing.alt": "A client reading a quote on their phone, with an Approve button at the bottom",
  "hero.tabs.analytics.label": "Analytics",
  "hero.tabs.analytics.headline": "Know what to charge, before you're guessing",
  "hero.tabs.analytics.body":
    "See your real overhead, your minimum price per job, and how you compare to other shops in your trade.",
  "hero.tabs.analytics.alt": "A dashboard showing cost per job, minimum price and how your average prices compare to other shops in your trade",

  // Features
  "features.title": "Everything you need to run the job",
  "features.quotes.title": "Quotes in minutes",
  "features.quotes.body":
    "Price from your own catalogue, add photos, and send a quote your client can approve on their phone.",
  "features.invoices.title": "Invoices that get paid",
  "features.invoices.body":
    "Turn an approved quote into an invoice in one click, take card payments, and track what's outstanding.",
  "features.scheduling.title": "Scheduling that holds up",
  "features.scheduling.body":
    "Book jobs, assign crews, and let clients pick a slot from your real availability.",
  "features.followups.title": "Follow-ups on autopilot",
  "features.followups.body":
    "Quiet quotes and overdue invoices get chased automatically, in your words.",

  // Pricing
  "pricing.title": "Simple, transparent pricing",
  "pricing.subtitle":
    "Every plan includes quotes, invoicing, and scheduling. Pick the plan that matches the size of your team.",
  "pricing.month": "/month",
  "pricing.cta": "Start free trial",
  "pricing.empty":
    "Pricing plans are being finalized — check back shortly, or contact us for early access pricing.",

  // Contact
  "contact.title": "Talk to us",
  "contact.subtitle": "Questions about the product, pricing, or migrating your data.",
  "contact.name": "Your name",
  "contact.email": "Email",
  "contact.message": "Message",
  "contact.send": "Send message",
  "contact.sending": "Sending…",
  "contact.sent": "Thanks — we'll be in touch shortly.",
  "contact.error": "Something went wrong. Try again, or email us directly.",

  // ── The public booking page (/book/[companySlug]) ─────────────────────────
  //
  // Client-facing, so these are gated at the marketing bar — every language or
  // check:translations fails — rather than the app bar. A homeowner standing in
  // a driveway is exactly the reader who has no relationship with FieldQuo and
  // no way to guess at an English sentence.
  //
  // Worded to match the self-quote form's equivalent questions in
  // lib/i18n/clientDocCopy.js. The same person is being asked the same thing on
  // two different surfaces, and the two must not phrase it differently.
  "booking.work.serviceLabel": "What kind of work is it?",
  "booking.work.serviceUnsure": "Not sure yet",
  "booking.work.notesLabel": "Anything we should know?",
  "booking.work.notesPlaceholder":
    "What needs doing, roughly how big, anything unusual about getting to it…",
  "booking.work.notesHint": "Optional — it means we turn up prepared.",
  "booking.mode.howTitle": "How would you like to meet?",
  "booking.mode.whereTitle": "Where should we come?",
  "booking.mode.addressHint": "Needed for an on-site visit — and it lets us hide times we couldn't reach you on schedule.",
  // The line under the visit address once it has been sent. See travelNote in
  // app/book/[companySlug]/BookingFlow.js for which one shows when; only
  // travelNotFound asks the visitor to check what they typed.
  "booking.mode.addressHintPlain": "Needed for an on-site visit.",
  "booking.mode.travelChecking": "Checking which times we can reach this address…",
  "booking.mode.travelApplied": "Showing times we can reach {address} on schedule.",
  "booking.mode.travelNotFound": "We couldn't find that address on the map, so every time is shown. Check it before you book.",
  "booking.mode.timeUnreachable": "That time doesn't work for this address — we couldn't get there on schedule.",
  "booking.mode.pickAnotherTime": "Pick another time",
  "booking.mode.phoneToRing": "Phone number to call",
  "booking.mode.phoneHint": "We'll ring this number at the time you picked.",
  "booking.mode.feeWord": "booking fee",

  "features.everything": "Everything your business needs, in one place",
  "features.anyTrade": "Built for any trade",

  // FieldQuo AI section
  "ai.badge": "FieldQuo AI",
  "ai.title": "Ask your business a question, get a real answer",
  "ai.body":
    "FieldQuo AI reads your own quotes, invoices, and expenses — not generic advice. Ask how your quote conversion rate is doing this month, or whether materials were cheaper last month, and get an answer grounded in your actual numbers.",
  "ai.samples.pricing": "“Am I pricing too low compared to last quarter?”",
  "ai.samples.topClients":
    "“Which of my clients have paid the most this year?”",
  "ai.samples.materials":
    "“Should I stock up on any materials right now?”",
  "ai.chat.question": "How's my quote conversion rate this month?",
  "ai.chat.answer":
    "You've sent 14 quotes and 6 were accepted — a 43% conversion rate, up from 31% last month. Your painting quotes are converting best.",

  // Resources
  "resources.title": "Free resources",
  "resources.help.description":
    "Guides for getting set up and using FieldQuo",
  "resources.faq.description": "Quick answers to common questions",
  "resources.contact.description": "Talk to a real person",

  // Pricing card
  "pricing.popular": "Most popular",
  "pricing.selected": "Selected",
  "pricing.firstMonth": "First 14 days",
  "pricing.free": "Free",
  "pricing.then": "Then",
  "pricing.perMonthShort": "/mo",
  "pricing.seatsUnlimited": "Unlimited employee accounts",
  "pricing.seatsOne": "1 employee account",
  "pricing.seatsMany": "{count} employee accounts",
  "pricing.rbacSeats": "1 master account + {count} RBAC seats",
  "pricing.crewIncluded": "{count} crew members included — free",
  "pricing.custom.title": "Need more people? Build a custom plan.",
  "pricing.custom.body": "Past {baseSeats} seats, add as many as you need. Every seat you add brings a crew member with it, at {seatPrice} a seat a month — the same step as the ladder above.",
  "pricing.custom.seats": "Seats",
  "pricing.custom.quickPicks": "Quick picks",
  "pricing.custom.fewer": "One seat fewer",
  "pricing.custom.more": "One seat more",
  "pricing.custom.cap": "Up to {maxSeats} seats and {maxCrew} crew — {maxPeople} people in all. Bigger than that?",
  "pricing.custom.contact": "Contact us",
  "pricing.custom.annual": "or {amount} a year, billed yearly",
  "pricing.annualDeal.payMonths": "pay {paid} months, get 12 (saves {saves} vs monthly)",
  "pricing.annualDeal.payOneMonth": "pay 1 month, get 12 (saves {saves} vs monthly)",
  "pricing.annualDeal.saves": "saves {saves} ({percent}%) vs 12 × monthly",
  "pricing.annualDeal.noDiscount": "no annual discount — same as 12 × monthly",
  "pricing.annualDeal.costsMore": "no annual discount — costs {extra} more than 12 × monthly",
  "pricing.annualDeal.noMonthly": "annual only — no monthly price to compare",
  "pricing.annualDeal.none": "No annual option",
  "pricing.offer.perMonth": "{amount}/mo",
  "pricing.offer.regularPrice": "regular price",
  "pricing.offer.billedYearly": "Billed {amount} once a year",
  "pricing.offer.billedYearOne": "Billed {amount} for year one",
  "pricing.offer.youSaveYear": "You save {amount} a year",
  "pricing.offer.youSaveYearOne": "You save {amount} in year one",
  "pricing.offer.firstYearThen": "For the first 12 months, then {amount}/yr",
  "pricing.offer.firstMonthsThen": "For the first {months} months, then {amount}/mo",
  "pricing.offer.firstMonthThen": "For the first month, then {amount}/mo",
  "pricing.offer.endsOn": "Offer ends {date}",
  "pricing.offer.ribbon": "Save {percent}%",
  "pricing.offer.tabYear": "1-year commitment",
  "pricing.offer.tabSave": "save {percent}%",
  "pricing.offer.tabSaveUpTo": "save up to {percent}%",
  "pricing.offer.tabMonthly": "Monthly",
  "pricing.offer.withheld": "The {label} price applies to a new plan or a change that starts at your renewal — not to a yearly upgrade taken today.",
  "pricing.seatsOneIncluded": "1 seat — quoting, jobs and invoicing",
  "pricing.seatsManyIncluded": "{count} seats — quoting, jobs and invoicing",
  "pricingPage.currencyBasis": "One set of prices. Which money you're billed in comes from the business address you give when you sign up: Canadian companies are billed in Canadian dollars, Australian companies in Australian dollars, UK companies in British pounds, EU companies in euros, and companies everywhere else in US dollars — the same number either way, not a converted one.",
  "pricingPage.currencyPicker": "Show prices in",
  "pricingPage.vatNote": "Prices in pounds and euros are before VAT: where VAT applies, it is added at checkout at your country's rate, and none is charged if you give a valid VAT number.",
  "pricing.fullAccess":
    "Full access — quotes, invoicing, scheduling, analytics",
  "pricing.quoteLimit": "Up to {count} quotes per month",
  "pricing.aiIncluded": "AI copilot included",

  // FAQ
  "faq.title": "Frequently asked questions",
  "faq.items.install.q": "Do I need to install anything?",
  "faq.items.install.a":
    "No — FieldQuo runs entirely in your browser. You can also access it from your phone.",
  "faq.items.onlinePayment.q": "Can my clients pay their invoices online?",
  "faq.items.onlinePayment.a":
    "Yes. Connect your own Stripe account and clients can pay directly from the invoice email — the money goes straight to you.",
  // Rewritten 2026-10-09 to Stripe's confirmed facts: Klarna first, Affirm
  // only where Stripe approves the business (contractors are prohibited or
  // restricted — https://docs.stripe.com/payments/affirm); the provider
  // decides ("Klarna decides if customers can use Klarna" —
  // https://docs.stripe.com/payments/klarna/compliance); paid up front, minus
  // fees, on the normal payout schedule ("Standard payout timing applies" —
  // https://docs.stripe.com/payments/klarna) — never "immediately".
  "faq.items.financing.q": "Can my clients pay over time?",
  "faq.items.financing.a":
    "Yes, where Stripe enables it for your business. Turn on pay-over-time in Settings → Payments and clients can pay an invoice over time with Klarna at checkout — or Affirm, only where Stripe approves your business for it. The provider decides whether to approve your client, and you're paid the full amount up front, minus fees, on your normal payout schedule (Affirm can take up to two business days to settle).",
  "faq.items.permissions.q":
    "Can I control what my employees can see and do?",
  "faq.items.permissions.a":
    "Yes. Every team member has a role — employee, supervisor, or admin — that determines what they can create, assign, and access.",
  "faq.items.trade.q": "What if my trade isn't listed?",
  "faq.items.trade.a":
    "FieldQuo works for any contracting or home service business. You can enable or disable specific service categories and set your own pricing regardless of trade.",
  "faq.items.contract.q": "Is there a contract or long-term commitment?",
  "faq.items.contract.a": "No. Plans are month-to-month — cancel anytime.",

  // Footer
  "footer.product": "Product",
  "footer.company": "Company",
  "footer.legal": "Legal",
  "footer.privacy": "Privacy",
  "footer.terms": "Terms",
  "footer.security": "Security",
  "footer.rights": "All rights reserved.",
  "footer.tagline":
    "The all-in-one platform for contractors and home service pros — quotes, scheduling, invoicing, and payments in one place.",
  "footer.links.help": "Help Center",
  "footer.links.faq": "FAQ",
  "footer.links.blog": "Blog",
  "footer.links.contact": "Contact us",
  "footer.links.about": "About",
  "footer.links.careers": "Careers",
  "footer.links.privacy": "Privacy Policy",
  "footer.links.terms": "Terms of Service",
  "footer.links.security": "Security",

  // Theme switcher
  "theme.label": "Theme",
  "theme.light": "Light",
  "theme.dark": "Dark",
  "theme.system": "Match system",

  // Pricing page (/pricing) — the grid read live from the Plan table.
  //
  // Separate from the pricing.* card keys above: those describe ONE plan card
  // as it appears in the signup flow, these are the page around them.
  "pricingPage.title": "Simple, transparent pricing",
  "pricingPage.subtitle":
    "Every plan includes quotes, invoicing and scheduling. Pick the plan that matches the size of your team.",
  "pricingPage.perMonth": "/month",
  // A Plan row stores ONE number and Stripe charges it in the company's own
  // currency, so 700 means 700 CAD or 700 USD depending on where you are.
  // Naming the currency is the difference between a price and a guess — see
  // the header of lib/currency.js.
  "pricingPage.currencyNote":
    "All prices are in {currency}. Your billing currency is set by the country you choose when you sign up.",
  "pricingPage.taxNote": "Plus applicable taxes.",
  "pricingPage.processingFees": "Taking payments: card payments cost {card} per transaction and bank debit in Canada {debit}, deducted from each payment before it reaches your bank — never billed separately, and no monthly fee for payments.",
  "pricingPage.videoPosts": "Video posts: {included} a month are included on every plan. A video pack is {price}/month for up to {videos} more — each video up to {length}, and one video counts once across Instagram, Facebook and TikTok.",
  "pricingPage.emptyTitle":
    "Pricing plans are being finalised — check back shortly.",
  "pricingPage.emptyCta": "Ask us about early access pricing",

  // 404
  "notFound.title": "We can't find that page",
  "notFound.body":
    "The link may be broken, or the page may have moved. Long links get cut in half by text messages more often than you'd think — check you have the whole address.",
  "notFound.home": "Back to home",

  // Shared
  "common.loading": "Loading…",
  "common.learnMore": "Learn more",
  "common.getStarted": "Get started",
  "common.back": "Back",

  // ── Feature names, from lib/marketing/featureMatrix.js ──────────────────
  //
  // The Ukrainian /pricing page printed its group headings in Ukrainian and
  // every feature under them in English, because the headings come from here
  // and the names came from the matrix — an English data module, deliberately,
  // so check:translations does not gate a file whose job is to carry proof
  // paths rather than copy.
  //
  // lib/marketing/featureLabels.js is the seam. It asks t() for these keys and
  // falls back to the matrix's own English, so a language with no entry prints
  // the proved sentence rather than a raw key.
  //
  // This English block is a DUPLICATE of the matrix on purpose: the coverage
  // check compares every language against the keys of English, so a key present
  // in Ukrainian and absent here is reported as "not in English" and fails the
  // run. scripts/check-feature-labels.mjs pins every string below to be
  // character-identical to the matrix's, so the copy cannot rot into a second,
  // unproved wording.
  "feature.leads.name": "Lead tracking",
  "feature.leads.summary":
    "Every enquiry in one list, scored hot to cold, with a one-click turn into a quote.",
  "feature.lead_form.name": "Lead form for your website",
  "feature.lead_form.summary":
    "A form you can drop on any site; what comes back lands in your leads list, not an inbox.",
  "feature.quotes.name": "Quotes",
  "feature.quotes.summary":
    "Build a quote from your own rates, group it by room or scope, and add photos.",
  "feature.priced_options.name": "Good, better, best options",
  "feature.priced_options.summary":
    "Send one job at three prices and let the client pick the one they want.",
  "feature.quote_send.name": "Send a quote by email",
  "feature.quote_send.summary":
    "One button emails the quote from your address, with the PDF attached, in the client's language.",
  "feature.quote_pdf.name": "Quote PDF in your colours",
  "feature.quote_pdf.summary":
    "A PDF that carries your logo and brand colour — nothing on it says FieldQuo.",
  "feature.online_approval.name": "Client approves and signs online",
  "feature.online_approval.summary":
    "The client opens a link, picks any extras, signs, and the job is on — no printing, no phone tag.",
  "feature.ai_quote_review.name": "AI quote review",
  "feature.ai_quote_review.summary":
    "Before you send it: what you forgot, how the price sits against the ones you have won, and clearer wording.",
  "feature.add_on_upsell.name": "Suggested add-ons",
  "feature.add_on_upsell.summary":
    "Optional extras at the bottom of the quote, priced from your own history, that the client can tick.",
  "feature.follow_ups.name": "Automatic follow-ups",
  "feature.follow_ups.summary":
    "A quote that goes quiet gets chased on your schedule, in your words, without you remembering.",
  "feature.voice_receptionist.name": "AI receptionist",
  "feature.voice_receptionist.summary":
    "Answers your phone when you are on a ladder, takes the details, books the visit, and leaves you the recording.",
  "feature.voice_callbacks.name": "Confirmation calls",
  "feature.voice_callbacks.summary":
    "The assistant rings ahead to confirm tomorrow's appointments so you do not lose the morning to no-shows.",
  "feature.call_to_quote.name": "Quote drafted from the call",
  "feature.call_to_quote.summary":
    "What the caller described comes back as a draft quote you open, correct and send.",
  "feature.booking_page.name": "Online booking page",
  "feature.booking_page.summary":
    "Clients pick a slot from your real availability, with travel time and arrival windows built in.",
  "feature.booking_deposit.name": "Take a deposit to hold the slot",
  "feature.booking_deposit.summary":
    "Charge a visit fee at booking and credit it against the invoice when the work goes ahead.",
  "feature.website_builder.name": "Your own website",
  "feature.website_builder.summary":
    "A site written from what you already told us, on your own address, that you can edit block by block.",
  "feature.instant_quotes.name": "Instant online estimate",
  "feature.instant_quotes.summary":
    "A visitor answers a few questions and gets a price range on the spot, from rates you set.",
  "feature.self_quote.name": "Clients can price their own job",
  "feature.self_quote.summary":
    "A public form where a homeowner describes the work and uploads photos; it arrives as a started quote.",
  "feature.kitchen_designer.name": "Kitchen and cabinet designer",
  "feature.kitchen_designer.summary":
    "Draw the run, pick the finishes, and the cabinet prices and the floor plan go straight into the quote.",
  "feature.paint_takeoff.name": "Painting priced by production rate",
  "feature.paint_takeoff.summary":
    "Measure the room or the elevation, pick the substrate, and the quote works out the hours from your rates and the gallons from coverage.",
  "feature.aerial_measure.name": "Measure from the sky",
  "feature.aerial_measure.summary":
    "Type the address and get roof area and pitch, or trace a driveway or patio, without going out there.",
  "feature.funnels.name": "Lead funnels",
  "feature.funnels.summary":
    "Multi-step landing pages for an ad or a flyer, with numbers on where people drop out.",
  "feature.email_campaigns.name": "Email campaigns",
  "feature.email_campaigns.summary":
    "Write once, send to your client list from your own address, and see who it reached.",
  "feature.door_hanger_routes.name": "Door-hanger routes",
  "feature.door_hanger_routes.summary":
    "Plan the streets, assign them, and tick off the stops as your crew works the neighbourhood.",
  "feature.review_requests.name": "Review requests",
  "feature.review_requests.summary":
    "After the job is marked done, the client gets one polite ask for a review.",
  "feature.testimonials.name": "Testimonials on your site",
  "feature.testimonials.summary":
    "Collect what clients said and show it on your website and in your quotes.",
  "feature.referrals.name": "Refer another contractor",
  "feature.referrals.summary":
    "On a plan, send an invite; they get a free month when they choose a plan, and you get one when they start paying.",
  "feature.embeds.name": "Drop-in widgets",
  "feature.embeds.summary":
    "Paste one line into any website you already have to embed your booking, quote form or reviews.",
  "feature.bio_link.name": "One link for your profiles",
  "feature.bio_link.summary":
    "A single branded page for your Instagram or truck decal that points at everything you offer.",
  "feature.subcontractor_bids.name": "Subcontractors",
  "feature.subcontractor_bids.summary":
    "Keep the companies you hire on file, put one on a job at an agreed price, record what you pay them with a total for the year, and track their insurance and clearance dates.",
  "feature.jobs.name": "Jobs",
  "feature.jobs.summary":
    "An approved quote becomes a job with the scope, the address and the paperwork already on it.",
  "feature.scheduling.name": "Scheduling and dispatch",
  "feature.scheduling.summary":
    "Put visits on the calendar, assign the person going, and see the whole crew's week at once.",
  "feature.crew_shifts.name": "Crew shifts",
  "feature.crew_shifts.summary":
    "Build next week's rota, publish it, and everyone sees their own shifts.",
  "feature.hr_compliance.name": "Employee files and compliance",
  "feature.hr_compliance.summary":
    "A file per person: tickets and licences with expiry reminders, a new-hire checklist, policies signed by name, and a compliance view of who is missing what.",
  "feature.recurring_jobs.name": "Repeat jobs",
  "feature.recurring_jobs.summary":
    "Weekly, monthly or seasonal work that puts itself back on the calendar.",
  "feature.appointment_reminders.name": "Appointment reminders",
  "feature.appointment_reminders.summary":
    "The client gets a text before you arrive, so fewer doors are locked when you get there.",
  "feature.client_reschedule.name": "Clients reschedule themselves",
  "feature.client_reschedule.summary":
    "A link in the confirmation lets the client move the visit without ringing you.",
  "feature.job_costing.name": "Job costing",
  "feature.job_costing.summary":
    "Labour, materials and expenses against the price you quoted, so you know what you actually made.",
  "feature.materials.name": "Materials on the job",
  "feature.materials.summary":
    "What went on site, what it cost, and what is still to buy.",
  "feature.job_photos.name": "Before and after photos",
  "feature.job_photos.summary":
    "Photos filed against the job, ready to go into the quote, the invoice or your website.",
  "feature.checklists.name": "Job checklists",
  "feature.checklists.summary":
    "A list of what has to be done on site, ticked off by the person doing it.",
  "feature.suggested_tasks.name": "Suggested next steps",
  "feature.suggested_tasks.summary":
    "The job proposes the tasks a job like this usually needs, so nothing gets forgotten.",
  "feature.tasks.name": "To-do list",
  "feature.tasks.summary":
    "Everything that needs chasing, sorted by what will hurt most if you leave it.",
  "feature.work_areas.name": "Work areas",
  "feature.work_areas.summary":
    "Break a big job into rooms or zones and hand each one to a different person.",
  "feature.time_clock.name": "Clock in and out",
  "feature.time_clock.summary":
    "Crew clock on against the job they are on, from whatever phone they have.",
  "feature.timesheets.name": "Timesheets you approve",
  "feature.timesheets.summary":
    "Hours land tied to real jobs; you approve them before they can turn into pay.",
  "feature.crew_inbox.name": "Crew inbox",
  "feature.crew_inbox.summary":
    "Your crew text photos and updates to one number and they file themselves against the right job.",
  "feature.time_off.name": "Time off and holidays",
  "feature.time_off.summary":
    "Requests go to the right manager, balances build up on their own, and the calendar knows.",
  "feature.invoices.name": "Invoices",
  "feature.invoices.summary":
    "An approved quote turns into an invoice that looks like the quote, because it is built from it.",
  "feature.invoice_send.name": "Send an invoice",
  "feature.invoice_send.summary":
    "Emailed from your address with a link to the invoice and a pay-now button inside.",
  "feature.invoice_changes.name": "Changed invoices, tracked",
  "feature.invoice_changes.summary":
    "Amend an issued invoice and the old one is kept, so there is never a question about what was agreed.",
  "feature.card_payments.name": "Get paid by card",
  "feature.card_payments.summary":
    "The client pays from their phone and the money goes to your account, not ours.",
  "feature.offline_payment_methods.name": "Every other way to get paid",
  "feature.offline_payment_methods.summary":
    "E-transfer, cheque, cash — Zelle, Venmo, Cash App and check in the US — printed on the invoice with where to send it.",
  "feature.stripe_connect.name": "Your own payout account",
  "feature.stripe_connect.summary":
    "Connect your bank once; every client payment settles into it directly.",
  "feature.financing.name": "Let clients pay monthly",
  "feature.financing.summary":
    "Turn on pay-over-time at checkout for the big jobs homeowners put off.",
  "feature.service_plans.name": "Maintenance plans",
  "feature.service_plans.summary":
    "Sign a client up to a recurring plan and the card is charged on schedule without you asking.",
  "feature.client_portal.name": "Client portal",
  "feature.client_portal.summary":
    "One link where a client sees their quotes, invoices and what they still owe.",
  "feature.sales_tax.name": "Sales tax that matches the address",
  "feature.sales_tax.summary":
    "Set your rates once; the right one lands on the document for where the work is.",
  "feature.dashboard.name": "Dashboard",
  "feature.dashboard.summary":
    "What is quoted, won, scheduled and owed, on one screen, as of this morning.",
  "feature.break_even.name": "Your break-even price",
  "feature.break_even.summary":
    "What a day has to bring in before you make a cent, worked out from your real overhead.",
  "feature.benchmark.name": "How your prices compare",
  "feature.benchmark.summary":
    "Where your rates and your win rate sit against other shops in your trade — nobody named, including you.",
  "feature.monthly_digest.name": "Monthly write-up",
  "feature.monthly_digest.summary":
    "Once a month, your numbers explained in sentences instead of charts.",
  "feature.goals.name": "Revenue goal",
  "feature.goals.summary":
    "Set a target for the year and see how far ahead or behind you are.",
  "feature.expenses.name": "Expenses and overhead",
  "feature.expenses.summary":
    "Record what you spend, split what belongs to a job from what belongs to the business.",
  "feature.marketing_spend.name": "What your advertising is worth",
  "feature.marketing_spend.summary":
    "Log what you spend by channel — including an automatic import from Meta Ads — and see a blended cost per lead across everything you do to bring in work.",
  "feature.marketing_spend.limits":
    "Per-campaign cost per lead covers leads that arrived through a Meta lead form. Every other channel — and a homeowner who saw the ad and phoned — is still blended across everything, because nothing links that spend to that lead.",
  "feature.payroll.name": "Payroll",
  "feature.payroll.summary":
    "Approved hours become a pay run with a PDF payslip per person you can hand over.",
  "feature.contractor_payouts.name": "Pay contractors from the app",
  "feature.contractor_payouts.summary":
    "Approved hours for someone on your roster marked as a contractor go out as a real transfer to their bank.",
  "feature.price_book.name": "Your price book",
  "feature.price_book.summary":
    "Your services and rates in one place, imported from a spreadsheet instead of retyped.",
  "feature.material_costs.name": "Material costs and recipes",
  "feature.material_costs.summary":
    "What a litre of paint or a sheet of ply costs you, and how much of it a job of this size eats.",
  "feature.team_access.name": "Team roles and access",
  "feature.team_access.summary":
    "Decide, dial by dial, what each person can see and change — and it holds on the server, not just on screen.",
  "feature.white_label.name": "Everything carries your name",
  "feature.white_label.summary":
    "Your logo and your colour on every quote, invoice, page and email a homeowner sees.",
  "feature.own_email_domain.name": "Email from your own address",
  "feature.own_email_domain.summary":
    "Verify your domain once and everything goes out from you, not from a shared address.",
  "feature.quote_email_wording.name": "Write your own covering email",
  "feature.quote_email_wording.summary":
    "Change what the quote email says, section by section, and it stays in the language the quote was written in.",
  "feature.document_layouts.name": "Your own quote and invoice layout",
  "feature.document_layouts.summary":
    "Choose which sections appear on the printed document, and which one is the default.",
  "feature.contract_terms.name": "Your terms on every document",
  "feature.contract_terms.summary":
    "Payment terms and contract wording that attach themselves to what you send.",
  "feature.languages.name": "Your client's language",
  "feature.languages.summary":
    "Send a quote in the language your client speaks; a signed document keeps the words it was signed with.",
  "feature.ai_copilot.name": "Ask FieldQuo AI",
  "feature.ai_copilot.summary":
    "Ask a question about your own business in plain English and get the answer from your own numbers.",
  "feature.activity_log.name": "Who changed what",
  "feature.activity_log.summary":
    "A running record of every send, edit and approval, with a name and a time against it.",
  "feature.clients.name": "Client list",
  "feature.clients.summary":
    "Every client, their properties and their history, imported from wherever it lives now.",

  // ── A feature marked shipped that has no screen ──────────────────────
  //
  // featureMatrix advertised priced_options as readiness: "shipped" on
  // /features, /pricing, /compare AND the glossary. /api/quotes/tier-group is
  // real and works, and scripts/check-route-callers.mjs lists it under
  // NO_FRONT_DOOR — no screen creates or shows a trio. Four public surfaces
  // were selling a control nobody can press.
  //
  // The row is `partial` now, and this is the sentence that says what is
  // actually there. It names the gap rather than softening it: a contractor
  // buying FieldQuo for this feature would be building the three quotes by
  // hand, and needs to know that before the card is charged.
  "feature.priced_options.limits": "The pricing behind it is built and the three quotes can be produced behind the scenes, but there is no screen for it yet — so today you would be building all three yourself. Ask us before you buy on this one.",
  "footer.links.glossary": "Glossary",
  "resources.glossary.description": "Plain-English definitions of the terms that turn up on quotes, contracts and lien notices.",

  // The sign-in / sign-up side panel. It asked for these keys from the day it
  // was written and no catalogue ever defined them, so t() fell through to the
  // English fallback beside each one — a Spanish form with an English panel
  // next to it, which is the first thing a new contractor sees.
  "auth.aside.login.heading": "Everything your day runs on",
  "auth.aside.login.point1": "Build the quote on site and send it before you leave the driveway.",
  "auth.aside.login.point2": "Book the visit, track the hours and materials, and invoice from what the job actually took.",
  "auth.aside.login.point3": "Take payment online — with your logo on the invoice and your name in the From line.",
  "auth.aside.login.newHere": "New here? Starting a business takes a few minutes and the first 14 days are free.",
  "auth.aside.login.newHereCta": "Start your 14-day free trial",
  "auth.aside.signup.heading": "What you're setting up",
  "auth.aside.signup.point1": "Quotes and invoices in your logo and your brand colour. Nothing your client sees mentions us.",
  "auth.aside.signup.point2": "Jobs, visits, hours and materials costed against the quote, so you know what each one made.",
  "auth.aside.signup.point3": "A booking page, a website and online payment, all pointing at the same calendar.",
  "auth.aside.signup.billing": "{trial}. No card and no plan today — you pick a plan from inside the app before the 14 free days are up, and nothing is charged until you do.",
  "auth.aside.trades": "Built for {count} trades, from painting to roofing.",
};

const fr = {
  "nav.features": "Fonctionnalités",
  "nav.product": "Produit",
  "nav.pricing": "Tarifs",
  "pricing.group.winning": "Décrocher le contrat",
  "pricing.group.doing": "Réaliser le travail",
  "pricing.group.paid": "Se faire payer",
  "pricing.group.running": "Gérer l'entreprise",
  "pricing.includedTitle": "Tout est inclus dans chaque forfait",
  "pricing.includedBody": "Aucun palier ne débloque le calcul de rentabilité, aucune mise à niveau pour l'IA, aucun supplément pour encaisser. Les forfaits ne diffèrent que par le nombre de personnes — rien d'autre.",
  "pricing.includedMore": "Ceci est la liste courte. Voir tout ce que FieldQuo fait →",
  "nav.allFeatures": "Toutes les fonctions",
  "nav.compare": "Comparer",
  "nav.savings": "Économies",
  "nav.glossary": "Lexique du métier",
  "product.allFeatures.label": "Toutes les fonctions",
  "product.allFeatures.desc": "Chaque partie de FieldQuo, et ce qu'elle vous apporte",
  "product.compare.label": "Comparer",
  "product.compare.desc": "FieldQuo face à Jobber, Housecall Pro, ServiceTitan et Projul",
  "nav.industries": "Secteurs",
  "nav.resources": "Ressources",
  "nav.contact": "Contact",
  "nav.login": "Connexion",
  "nav.signup": "Essai gratuit",
  "nav.dashboard": "Aller au tableau de bord",

  "product.quoting.label": "Soumissions et facturation",
  "product.quoting.description":
    "Préparez et envoyez des soumissions professionnelles en quelques minutes",
  "product.scheduling.label": "Planification et répartition",
  "product.scheduling.description":
    "Réservation en ligne, rendez-vous et attribution des chantiers",
  "product.team.label": "Équipe et paie",
  "product.team.description":
    "Feuilles de temps, versements aux sous-traitants, accès par rôle",
  "product.analytics.label": "Analytique et IA",
  "product.analytics.description":
    "Connaissez vos chiffres — et quoi en faire",

  "hero.title":
    "Soumissions, factures et planification pour les équipes de terrain",
  "hero.subtitle":
    "Préparez une soumission sur place, envoyez-la avant de quitter le stationnement, et faites-vous payer sans relancer personne.",
  "hero.cta": "Essai gratuit",
  "home.closing.title": "Prêt à envoyer votre première soumission ?",
  "hero.ctaSecondary": "Voir comment ça marche",
  "hero.emailPlaceholder": "vous@votreentreprise.com",
  "hero.requestDemo": "Demander une démo",
  "hero.demo.title": "Réservez une démo de 30 minutes",
  "hero.demo.openCta": "Réserver une démo ou un rappel",
  "hero.demo.openHint": "30 minutes, en direct, sans diapositives. Ou laissez votre numéro et nous vous rappellerons.",
  "hero.demo.close": "Fermer",
  "hero.demo.modeSlot": "Choisir un créneau",
  "hero.demo.modeCallback": "Rappelez-moi",
  "hero.demo.phone": "Numéro de téléphone",
  "hero.demo.whenBest": "Meilleur moment pour vous joindre (facultatif)",
  "hero.demo.requestCallback": "Demander un rappel",
  "hero.demo.callbackSent": "C'est noté — nous vous appellerons sous peu.",
  "hero.demo.callbackBody": "Nous appellerons le {phone}. Si nous vous manquons, nous écrirons à {email}.",
  "hero.demo.subtitle": "Choisissez un créneau et nous vous ferons découvrir FieldQuo en direct.",
  "hero.demo.loading": "Chargement des créneaux…",
  "hero.demo.noSlots": "Aucun créneau libre pour le moment — écrivez à hello@fieldquo.com et nous en trouverons un.",
  "hero.demo.name": "Votre nom",
  "hero.demo.email": "Courriel professionnel",
  "hero.demo.company": "Entreprise (facultatif)",
  "hero.demo.pickSlot": "Choisissez un créneau ci-dessus",
  "hero.demo.confirmWithTime": "Confirmer {time}",
  "hero.demo.confirmedTitle": "C'est réservé !",
  "hero.demo.confirmedBody": "Consultez {email} pour votre invitation au calendrier. À bientôt, {when}.",
  "hero.demo.genericError": "Une erreur s'est produite — veuillez réessayer.",
  "hero.sending": "Envoi…",
  "hero.demoThanks":
    "Merci — nous vous contacterons sous peu pour organiser votre démo.",
  "hero.tabs.quotes.label": "Soumissions",
  "hero.tabs.quotes.headline":
    "Envoyez une soumission professionnelle en minutes, pas en heures",
  "hero.tabs.quotes.body":
    "Créez des soumissions avec vos propres prix, catégories de services et photos — le client approuve en ligne, sans échanges interminables.",
  "hero.tabs.quotes.alt": "Un entrepreneur prépare une soumission sur tablette devant la maison d'une cliente, qui la consulte sur son téléphone",
  "hero.tabs.scheduling.label": "Planification",
  "hero.tabs.scheduling.headline":
    "Laissez vos clients réserver directement depuis votre site",
  "hero.tabs.scheduling.body":
    "Une page de réservation qui affiche vos vraies disponibilités, assigne la bonne personne et confirme automatiquement.",
  "hero.tabs.scheduling.alt": "Une cliente choisit un créneau de rendez-vous sur la page de réservation d'un entrepreneur, depuis son téléphone",
  "hero.tabs.invoicing.label": "Facturation",
  "hero.tabs.invoicing.headline": "Faites-vous payer sans relancer personne",
  "hero.tabs.invoicing.body":
    "Transformez une soumission acceptée en facture en un clic, et laissez le client payer en ligne dès sa réception.",
  "hero.tabs.invoicing.alt": "Un client consulte une soumission sur son téléphone, avec un bouton d'approbation en bas",
  "hero.tabs.analytics.label": "Analytique",
  "hero.tabs.analytics.headline":
    "Sachez quoi facturer, au lieu de deviner",
  "hero.tabs.analytics.body":
    "Voyez vos vrais frais généraux, votre prix minimum par chantier, et votre position face aux autres entreprises de votre métier.",
  "hero.tabs.analytics.alt": "Un tableau de bord affichant le coût par chantier, le prix minimum et la comparaison de vos prix moyens avec ceux d'autres entreprises de votre métier",

  "features.title": "Tout ce qu'il faut pour gérer le chantier",
  "features.quotes.title": "Des soumissions en minutes",
  "features.quotes.body":
    "Tarifez à partir de votre propre catalogue, ajoutez des photos, et envoyez une soumission que votre client approuve depuis son téléphone.",
  "features.invoices.title": "Des factures qui se règlent",
  "features.invoices.body":
    "Convertissez une soumission approuvée en facture en un clic, acceptez les paiements par carte, et suivez les sommes dues.",
  "features.scheduling.title": "Une planification fiable",
  "features.scheduling.body":
    "Planifiez les chantiers, assignez les équipes, et laissez vos clients choisir une plage selon vos vraies disponibilités.",
  "features.followups.title": "Relances automatiques",
  "features.followups.body":
    "Les soumissions sans réponse et les factures en retard sont relancées automatiquement, dans vos mots.",

  "pricing.title": "Tarification simple et transparente",
  "pricing.subtitle":
    "Chaque forfait comprend les soumissions, la facturation et la planification. Choisissez celui qui correspond à la taille de votre équipe.",
  "pricing.month": "/mois",
  "pricing.cta": "Essai gratuit",
  "pricing.empty":
    "Les forfaits sont en cours de finalisation — revenez bientôt, ou contactez-nous pour un tarif d'accès anticipé.",

  "contact.title": "Parlez-nous",
  "contact.subtitle":
    "Questions sur le produit, les tarifs ou la migration de vos données.",
  "contact.name": "Votre nom",
  "contact.email": "Courriel",
  "contact.message": "Message",
  "contact.send": "Envoyer",
  "contact.sending": "Envoi…",
  "contact.sent": "Merci — nous vous répondrons sous peu.",
  "contact.error": "Une erreur est survenue. Réessayez ou écrivez-nous directement.",

  "booking.work.serviceLabel": "De quel type de travaux s'agit-il ?",
  "booking.work.serviceUnsure": "Je ne sais pas encore",
  "booking.work.notesLabel": "Autre chose à nous signaler ?",
  "booking.work.notesPlaceholder":
    "Ce qu'il y a à faire, l'ampleur approximative, tout ce qui sort de l'ordinaire…",
  "booking.work.notesHint": "Facultatif — cela nous permet d'arriver préparés.",
  "booking.mode.howTitle": "Comment souhaitez-vous nous rencontrer ?",
  "booking.mode.whereTitle": "Où devons-nous nous rendre ?",
  "booking.mode.addressHint": "Requise pour une visite sur place — et elle nous permet de masquer les heures où nous ne pourrions pas arriver à temps.",
  "booking.mode.addressHintPlain": "Requise pour une visite sur place.",
  "booking.mode.travelChecking": "Nous vérifions les heures où nous pouvons nous rendre à cette adresse…",
  "booking.mode.travelApplied": "Heures où nous pouvons arriver à temps à l'adresse {address}.",
  "booking.mode.travelNotFound": "Nous n'avons pas trouvé cette adresse sur la carte, alors toutes les heures sont affichées. Vérifiez-la avant de réserver.",
  "booking.mode.timeUnreachable": "Cette heure ne convient pas pour cette adresse — nous ne pourrions pas y arriver à temps.",
  "booking.mode.pickAnotherTime": "Choisir une autre heure",
  "booking.mode.phoneToRing": "Numéro de téléphone à appeler",
  "booking.mode.phoneHint": "Nous appellerons ce numéro à l'heure choisie.",
  "booking.mode.feeWord": "frais de réservation",

  "features.everything":
    "Tout ce dont votre entreprise a besoin, au même endroit",
  "features.anyTrade": "Conçu pour tous les métiers",

  "ai.badge": "IA FieldQuo",
  "ai.title": "Posez une question à votre entreprise, obtenez une vraie réponse",
  "ai.body":
    "Le copilote lit vos propres soumissions, factures et dépenses — pas des conseils génériques. Demandez où en est votre taux de conversion ce mois-ci, ou si les matériaux coûtaient moins cher le mois dernier, et obtenez une réponse fondée sur vos vrais chiffres.",
  "ai.samples.pricing":
    "« Est-ce que je facture trop peu par rapport au trimestre dernier? »",
  "ai.samples.topClients":
    "« Quels clients ont payé le plus cette année? »",
  "ai.samples.materials":
    "« Devrais-je faire des réserves de matériaux maintenant? »",
  "ai.chat.question": "Où en est mon taux de conversion ce mois-ci?",
  "ai.chat.answer":
    "Vous avez envoyé 14 soumissions et 6 ont été acceptées — un taux de conversion de 43 %, en hausse par rapport à 31 % le mois dernier. Vos soumissions de peinture convertissent le mieux.",

  "resources.title": "Ressources gratuites",
  "resources.help.description":
    "Guides pour configurer et utiliser FieldQuo",
  "resources.faq.description": "Réponses rapides aux questions courantes",
  "resources.contact.description": "Parlez à une vraie personne",

  "pricing.popular": "Le plus populaire",
  "pricing.selected": "Sélectionné",
  "pricing.firstMonth": "14 premiers jours",
  "pricing.free": "Gratuit",
  "pricing.then": "Ensuite",
  "pricing.perMonthShort": "/mois",
  "pricing.seatsUnlimited": "Comptes employés illimités",
  "pricing.seatsOne": "1 compte employé",
  "pricing.seatsMany": "{count} comptes employés",
  "pricing.rbacSeats": "1 compte principal + {count} accès par rôle",
  "pricing.crewIncluded": "{count} équipiers inclus — gratuitement",
  "pricing.custom.title": "Besoin de plus de monde ? Composez un forfait sur mesure.",
  "pricing.custom.body": "Au-delà de {baseSeats} sièges, ajoutez-en autant que nécessaire. Chaque siège ajouté vient avec un équipier, à {seatPrice} par siège et par mois — le même pas que l'échelle ci-dessus.",
  "pricing.custom.seats": "Sièges",
  "pricing.custom.quickPicks": "Choix rapides",
  "pricing.custom.fewer": "Un siège de moins",
  "pricing.custom.more": "Un siège de plus",
  "pricing.custom.cap": "Jusqu'à {maxSeats} sièges et {maxCrew} équipiers — {maxPeople} personnes en tout. Plus grand que ça ?",
  "pricing.custom.contact": "Contactez-nous",
  "pricing.custom.annual": "ou {amount} par an, facturé annuellement",
  "pricing.annualDeal.payMonths": "payez {paid} mois, obtenez-en 12 (économie de {saves} par rapport au mensuel)",
  "pricing.annualDeal.payOneMonth": "payez 1 mois, obtenez-en 12 (économie de {saves} par rapport au mensuel)",
  "pricing.annualDeal.saves": "économie de {saves} ({percent} %) par rapport à 12 × le mensuel",
  "pricing.annualDeal.noDiscount": "aucun rabais annuel — même prix que 12 × le mensuel",
  "pricing.annualDeal.costsMore": "aucun rabais annuel — coûte {extra} de plus que 12 × le mensuel",
  "pricing.annualDeal.noMonthly": "annuel seulement — aucun prix mensuel à comparer",
  "pricing.annualDeal.none": "Aucune option annuelle",
  "pricing.offer.perMonth": "{amount}/mois",
  "pricing.offer.regularPrice": "prix régulier",
  "pricing.offer.billedYearly": "Facturé {amount} une fois par année",
  "pricing.offer.billedYearOne": "Facturé {amount} pour la première année",
  "pricing.offer.youSaveYear": "Vous économisez {amount} par année",
  "pricing.offer.youSaveYearOne": "Vous économisez {amount} la première année",
  "pricing.offer.firstYearThen": "Pendant les 12 premiers mois, puis {amount}/an",
  "pricing.offer.firstMonthsThen": "Pendant les {months} premiers mois, puis {amount}/mois",
  "pricing.offer.firstMonthThen": "Pendant le premier mois, puis {amount}/mois",
  "pricing.offer.endsOn": "L'offre se termine le {date}",
  "pricing.offer.ribbon": "Économisez {percent} %",
  "pricing.offer.tabYear": "Engagement d'un an",
  "pricing.offer.tabSave": "économisez {percent} %",
  "pricing.offer.tabSaveUpTo": "économisez jusqu'à {percent} %",
  "pricing.offer.tabMonthly": "Mensuel",
  "pricing.offer.withheld": "Le prix « {label} » s'applique à un nouveau forfait ou à un changement qui commence à votre renouvellement — pas à une mise à niveau annuelle faite aujourd'hui.",
  "pricing.seatsOneIncluded": "1 siège — soumissions, contrats et facturation",
  "pricing.seatsManyIncluded": "{count} sièges — soumissions, contrats et facturation",
  "pricingPage.currencyBasis": "Un seul jeu de prix. La devise facturée découle de l'adresse d'entreprise fournie à l'inscription : les entreprises canadiennes sont facturées en dollars canadiens, les australiennes en dollars australiens, les britanniques en livres sterling, celles de l'UE en euros, et toutes les autres en dollars américains — le même montant, pas une conversion.",
  "pricingPage.currencyPicker": "Afficher les prix en",
  "pricingPage.vatNote": "Les prix en livres et en euros sont hors TVA : là où la TVA s'applique, elle est ajoutée au paiement au taux de votre pays, et aucune n'est facturée si vous indiquez un numéro de TVA valide.",
  "pricing.fullAccess":
    "Accès complet — soumissions, facturation, planification, analytique",
  "pricing.quoteLimit": "Jusqu'à {count} soumissions par mois",
  "pricing.aiIncluded": "IA FieldQuo incluse",

  "faq.title": "Questions fréquentes",
  "faq.items.install.q": "Dois-je installer quelque chose?",
  "faq.items.install.a":
    "Non — FieldQuo fonctionne entièrement dans votre navigateur. Vous pouvez aussi y accéder depuis votre téléphone.",
  "faq.items.onlinePayment.q":
    "Mes clients peuvent-ils payer leurs factures en ligne?",
  "faq.items.onlinePayment.a":
    "Oui. Connectez votre propre compte Stripe et vos clients paient directement depuis le courriel de facture — l'argent vous revient directement.",
  "faq.items.financing.q": "Mes clients peuvent-ils payer en plusieurs fois?",
  "faq.items.financing.a":
    "Oui, là où Stripe l'active pour votre entreprise. Activez le paiement échelonné dans Paramètres → Paiements et vos clients peuvent payer une facture en plusieurs versements avec Klarna au moment du paiement — ou avec Affirm, seulement là où Stripe approuve votre entreprise pour ce service. Le fournisseur décide d'approuver ou non votre client, et vous êtes payé le montant complet d'avance, moins les frais, selon votre calendrier de versements habituel (Affirm peut prendre jusqu'à deux jours ouvrables à régler le paiement).",
  "faq.items.permissions.q":
    "Puis-je contrôler ce que mes employés voient et font?",
  "faq.items.permissions.a":
    "Oui. Chaque membre de l'équipe a un rôle — employé, superviseur ou administrateur — qui détermine ce qu'il peut créer, assigner et consulter.",
  "faq.items.trade.q": "Et si mon métier n'est pas dans la liste?",
  "faq.items.trade.a":
    "FieldQuo convient à toute entreprise de construction ou de services à domicile. Vous pouvez activer ou désactiver des catégories de services et fixer vos propres prix, peu importe le métier.",
  "faq.items.contract.q": "Y a-t-il un contrat ou un engagement à long terme?",
  "faq.items.contract.a":
    "Non. Les forfaits sont mensuels — annulez quand vous voulez.",

  "footer.product": "Produit",
  "footer.company": "Entreprise",
  "footer.legal": "Légal",
  "footer.privacy": "Confidentialité",
  "footer.terms": "Conditions",
  "footer.security": "Sécurité",
  "footer.rights": "Tous droits réservés.",
  "footer.tagline":
    "La plateforme tout-en-un pour les entrepreneurs et les services à domicile — soumissions, planification, facturation et paiements au même endroit.",
  "footer.links.help": "Centre d'aide",
  "footer.links.faq": "FAQ",
  "footer.links.blog": "Blogue",
  "footer.links.contact": "Nous joindre",
  "footer.links.about": "À propos",
  "footer.links.careers": "Carrières",
  "footer.links.privacy": "Politique de confidentialité",
  "footer.links.terms": "Conditions d'utilisation",
  "footer.links.security": "Sécurité",

  "theme.label": "Thème",
  "theme.light": "Clair",
  "theme.dark": "Sombre",
  "theme.system": "Selon le système",

  "pricingPage.title": "Une tarification simple et transparente",
  "pricingPage.subtitle":
    "Chaque forfait comprend les soumissions, la facturation et la planification. Choisissez le forfait qui correspond à la taille de votre équipe.",
  "pricingPage.perMonth": "/mois",
  "pricingPage.currencyNote":
    "Tous les prix sont en {currency}. Votre devise de facturation est déterminée par le pays que vous choisissez à l'inscription.",
  "pricingPage.taxNote": "Taxes en sus.",
  "pricingPage.processingFees": "Encaissements : les paiements par carte coûtent {card} par transaction et le débit bancaire au Canada {debit}, déduits de chaque paiement avant qu'il n'atteigne votre compte — jamais facturés à part, sans frais mensuels pour les paiements.",
  "pricingPage.videoPosts": "Publications vidéo : {included} par mois sont incluses dans chaque forfait. Un pack vidéo coûte {price}/mois pour jusqu'à {videos} de plus — chaque vidéo jusqu'à {length}, et une vidéo compte une seule fois sur Instagram, Facebook et TikTok.",
  "pricingPage.emptyTitle":
    "Les forfaits sont en cours de finalisation — revenez bientôt.",
  "pricingPage.emptyCta": "Demandez-nous les tarifs d'accès anticipé",

  "notFound.title": "Page introuvable",
  "notFound.body":
    "Le lien est peut-être brisé, ou la page a été déplacée. Les messages texte coupent les longs liens en deux plus souvent qu'on ne le pense — vérifiez que vous avez l'adresse complète.",
  "notFound.home": "Retour à l'accueil",

  "common.loading": "Chargement…",
  "common.learnMore": "En savoir plus",
  "common.getStarted": "Commencer",
  "common.back": "Retour",

  // ── Feature names, from lib/marketing/featureMatrix.js ──────────────────
  //
  // Trade terms, not software words. Where the trade has its own word in this
  // language it is used in preference to a translation of the English one.
  // Where the trade genuinely says the English word, the loanword stays and
  // scripts/check-feature-labels.mjs carries the exemption with a reason, so
  // an untranslated line cannot hide behind that argument.
  "feature.leads.name": "Suivi des demandes",
  "feature.leads.summary":
    "Toutes les demandes dans une seule liste, classées de chaudes à froides, converties en soumission en un clic.",
  "feature.lead_form.name": "Formulaire de demande pour votre site",
  "feature.lead_form.summary":
    "Un formulaire à installer sur n'importe quel site; les réponses arrivent dans votre liste de demandes, pas dans un courriel.",
  "feature.quotes.name": "Soumissions",
  "feature.quotes.summary":
    "Bâtissez une soumission à partir de vos propres tarifs, regroupez-la par pièce ou par lot, et ajoutez des photos.",
  "feature.priced_options.name": "Options bon, meilleur, excellent",
  "feature.priced_options.summary":
    "Envoyez un même chantier à trois prix et laissez le client choisir celui qu'il veut.",
  "feature.quote_send.name": "Envoyer une soumission par courriel",
  "feature.quote_send.summary":
    "Un bouton envoie la soumission depuis votre adresse, PDF en pièce jointe, dans la langue du client.",
  "feature.quote_pdf.name": "Soumission PDF à vos couleurs",
  "feature.quote_pdf.summary":
    "Un PDF qui porte votre logo et votre couleur — rien dessus ne dit FieldQuo.",
  "feature.online_approval.name": "Le client approuve et signe en ligne",
  "feature.online_approval.summary":
    "Le client ouvre un lien, choisit ses extras, signe, et le chantier est parti — sans impression ni parties de téléphone.",
  "feature.ai_quote_review.name": "Révision de la soumission par l'IA",
  "feature.ai_quote_review.summary":
    "Avant l'envoi : ce que vous avez oublié, où se situe le prix par rapport à vos contrats gagnés, et une formulation plus claire.",
  "feature.add_on_upsell.name": "Extras suggérés",
  "feature.add_on_upsell.summary":
    "Des options au bas de la soumission, tarifées d'après votre historique, que le client peut cocher.",
  "feature.follow_ups.name": "Relances automatiques",
  "feature.follow_ups.summary":
    "Une soumission sans réponse est relancée selon votre calendrier, dans vos mots, sans que vous y pensiez.",
  "feature.voice_receptionist.name": "Réceptionniste IA",
  "feature.voice_receptionist.summary":
    "Répond au téléphone quand vous êtes dans l'échelle, prend les détails, fixe la visite et vous laisse l'enregistrement.",
  "feature.voice_callbacks.name": "Appels de confirmation",
  "feature.voice_callbacks.summary":
    "L'assistant appelle d'avance pour confirmer les rendez-vous du lendemain, pour ne pas perdre l'avant-midi sur des absents.",
  "feature.call_to_quote.name": "Soumission rédigée à partir de l'appel",
  "feature.call_to_quote.summary":
    "Ce que l'appelant a décrit revient en brouillon de soumission que vous ouvrez, corrigez et envoyez.",
  "feature.booking_page.name": "Page de réservation en ligne",
  "feature.booking_page.summary":
    "Les clients choisissent un créneau selon vos vraies disponibilités, temps de déplacement et plages d'arrivée compris.",
  "feature.booking_deposit.name": "Acompte pour réserver le créneau",
  "feature.booking_deposit.summary":
    "Facturez des frais de visite à la réservation et créditez-les sur la facture quand le travail se fait.",
  "feature.website_builder.name": "Votre propre site web",
  "feature.website_builder.summary":
    "Un site rédigé à partir de ce que vous nous avez déjà dit, à votre propre adresse, modifiable bloc par bloc.",
  "feature.instant_quotes.name": "Estimation en ligne instantanée",
  "feature.instant_quotes.summary":
    "Un visiteur répond à quelques questions et obtient une fourchette de prix sur-le-champ, selon vos tarifs.",
  "feature.self_quote.name": "Le client chiffre lui-même son projet",
  "feature.self_quote.summary":
    "Un formulaire public où le propriétaire décrit les travaux et téléverse des photos; ça arrive en soumission déjà commencée.",
  "feature.kitchen_designer.name": "Concepteur de cuisines et d'armoires",
  "feature.kitchen_designer.summary":
    "Dessinez la rangée, choisissez les finis, et le prix des armoires et le plan passent directement dans la soumission.",
  "feature.paint_takeoff.name": "Peinture chiffrée au taux de production",
  "feature.paint_takeoff.summary":
    "Mesurez la pièce ou l’élévation, choisissez le support, et la soumission calcule les heures à partir de vos taux et les gallons à partir du rendement.",
  "feature.aerial_measure.name": "Mesurer depuis le ciel",
  "feature.aerial_measure.summary":
    "Tapez l'adresse et obtenez la superficie et la pente du toit, ou tracez une entrée ou un patio, sans vous déplacer.",
  "feature.funnels.name": "Entonnoirs de demandes",
  "feature.funnels.summary":
    "Des pages en plusieurs étapes pour une annonce ou un dépliant, avec les chiffres sur les abandons.",
  "feature.email_campaigns.name": "Campagnes par courriel",
  "feature.email_campaigns.summary":
    "Écrivez une fois, envoyez à votre liste de clients depuis votre adresse, et voyez qui l'a reçu.",
  "feature.door_hanger_routes.name": "Tournées de porte-à-porte",
  "feature.door_hanger_routes.summary":
    "Planifiez les rues, assignez-les, et cochez les arrêts pendant que votre équipe fait le quartier.",
  "feature.review_requests.name": "Demandes d'avis",
  "feature.review_requests.summary":
    "Une fois le chantier marqué terminé, le client reçoit une seule demande d'avis, poliment.",
  "feature.testimonials.name": "Témoignages sur votre site",
  "feature.testimonials.summary":
    "Recueillez ce que vos clients ont dit et affichez-le sur votre site et dans vos soumissions.",
  "feature.referrals.name": "Référez un autre entrepreneur",
  "feature.referrals.summary":
    "Avec un forfait, envoyez une invitation; elle obtient un mois gratuit en choisissant un forfait, et vous en obtenez un quand elle commence à payer.",
  "feature.embeds.name": "Modules à intégrer",
  "feature.embeds.summary":
    "Collez une ligne dans le site que vous avez déjà pour y intégrer votre réservation, votre formulaire ou vos avis.",
  "feature.bio_link.name": "Un seul lien pour vos profils",
  "feature.bio_link.summary":
    "Une page à votre image, pour votre Instagram ou le lettrage du camion, qui mène à tout ce que vous offrez.",
  "feature.subcontractor_bids.name": "Sous-traitants",
  "feature.subcontractor_bids.summary":
    "Gardez les entreprises que vous engagez au dossier, mettez-en une sur un chantier à un prix convenu, inscrivez ce que vous leur payez avec le total de l'année, et suivez leurs dates d'assurance et d'attestation.",
  "feature.jobs.name": "Chantiers",
  "feature.jobs.summary":
    "Une soumission approuvée devient un chantier avec la description, l'adresse et les documents déjà dessus.",
  "feature.scheduling.name": "Planification et répartition",
  "feature.scheduling.summary":
    "Placez les visites au calendrier, assignez la personne qui y va, et voyez la semaine de toute l'équipe d'un coup.",
  "feature.crew_shifts.name": "Quarts de l'équipe",
  "feature.crew_shifts.summary":
    "Bâtissez l'horaire de la semaine prochaine, publiez-le, et chacun voit ses propres quarts.",
  "feature.hr_compliance.name": "Documents des employés, intégration et politiques",
  "feature.hr_compliance.summary":
    "Un dossier par personne : cartes et permis avec rappels d'expiration, liste d'intégration des nouveaux, politiques signées par nom, et une vue de conformité de ce qui manque à qui.",
  "feature.recurring_jobs.name": "Travaux récurrents",
  "feature.recurring_jobs.summary":
    "Des travaux hebdomadaires, mensuels ou saisonniers qui se replacent seuls au calendrier.",
  "feature.appointment_reminders.name": "Rappels de rendez-vous",
  "feature.appointment_reminders.summary":
    "Le client reçoit un texto avant votre arrivée, donc moins de portes barrées quand vous arrivez.",
  "feature.client_reschedule.name": "Le client se replanifie lui-même",
  "feature.client_reschedule.summary":
    "Un lien dans la confirmation permet au client de déplacer la visite sans vous appeler.",
  "feature.job_costing.name": "Coût de revient du chantier",
  "feature.job_costing.summary":
    "Main-d'oeuvre, matériaux et dépenses face au prix soumis, pour savoir ce que vous avez vraiment fait.",
  "feature.materials.name": "Matériaux sur le chantier",
  "feature.materials.summary":
    "Ce qui est allé sur le chantier, ce que ça a coûté, et ce qu'il reste à acheter.",
  "feature.job_photos.name": "Photos avant et après",
  "feature.job_photos.summary":
    "Des photos classées avec le chantier, prêtes pour la soumission, la facture ou votre site.",
  "feature.checklists.name": "Listes de vérification de chantier",
  "feature.checklists.summary":
    "La liste de ce qui doit être fait sur place, cochée par la personne qui le fait.",
  "feature.suggested_tasks.name": "Prochaines étapes suggérées",
  "feature.suggested_tasks.summary":
    "Le chantier propose les tâches qu'un chantier comme celui-là demande d'habitude, pour ne rien oublier.",
  "feature.tasks.name": "Liste de tâches",
  "feature.tasks.summary":
    "Tout ce qu'il faut relancer, trié selon ce qui fera le plus mal si vous le laissez traîner.",
  "feature.work_areas.name": "Zones de travail",
  "feature.work_areas.summary":
    "Découpez un gros chantier en pièces ou en zones et confiez chacune à une personne différente.",
  "feature.time_clock.name": "Pointage à l'arrivée et au départ",
  "feature.time_clock.summary":
    "L'équipe pointe sur le chantier où elle est, depuis le téléphone qu'elle a.",
  "feature.timesheets.name": "Feuilles de temps que vous approuvez",
  "feature.timesheets.summary":
    "Les heures arrivent rattachées à de vrais chantiers; vous les approuvez avant qu'elles deviennent de la paie.",
  "feature.crew_inbox.name": "Boîte de réception de l'équipe",
  "feature.crew_inbox.summary":
    "Votre équipe envoie photos et nouvelles par texto à un seul numéro, et ça se classe tout seul au bon chantier.",
  "feature.time_off.name": "Congés et vacances",
  "feature.time_off.summary":
    "Les demandes vont au bon responsable, les banques d'heures se remplissent seules, et le calendrier le sait.",
  "feature.invoices.name": "Factures",
  "feature.invoices.summary":
    "Une soumission approuvée devient une facture qui ressemble à la soumission, parce qu'elle en est faite.",
  "feature.invoice_send.name": "Envoyer une facture",
  "feature.invoice_send.summary":
    "Envoyée par courriel depuis votre adresse, avec un lien vers la facture et un bouton de paiement à l'intérieur.",
  "feature.invoice_changes.name": "Factures modifiées, avec l'historique",
  "feature.invoice_changes.summary":
    "Modifiez une facture émise et l'ancienne est conservée, pour qu'on ne discute jamais de ce qui a été convenu.",
  "feature.card_payments.name": "Encaissez par carte",
  "feature.card_payments.summary":
    "Le client paie depuis son téléphone et l'argent va dans votre compte, pas dans le nôtre.",
  "feature.offline_payment_methods.name": "Toutes les autres façons d'être payé",
  "feature.offline_payment_methods.summary":
    "Virement Interac, chèque, comptant — Zelle, Venmo, Cash App et chèque aux États-Unis — imprimés sur la facture avec l'adresse où envoyer l'argent.",
  "feature.stripe_connect.name": "Votre propre compte de versement",
  "feature.stripe_connect.summary":
    "Reliez votre banque une fois; chaque paiement client s'y dépose directement.",
  "feature.financing.name": "Laissez le client payer par mois",
  "feature.financing.summary":
    "Activez le paiement échelonné au moment de payer, pour les gros chantiers que les propriétaires reportent.",
  "feature.service_plans.name": "Forfaits d'entretien",
  "feature.service_plans.summary":
    "Inscrivez un client à un forfait récurrent et la carte est débitée à l'échéance sans que vous demandiez.",
  "feature.client_portal.name": "Portail client",
  "feature.client_portal.summary":
    "Un seul lien où le client voit ses soumissions, ses factures et ce qu'il doit encore.",
  "feature.sales_tax.name": "Taxes de vente selon l'adresse",
  "feature.sales_tax.summary":
    "Réglez vos taux une fois; le bon se retrouve sur le document selon l'endroit des travaux.",
  "feature.dashboard.name": "Tableau de bord",
  "feature.dashboard.summary":
    "Ce qui est soumissionné, gagné, planifié et dû, sur un seul écran, à ce matin.",
  "feature.break_even.name": "Votre seuil de rentabilité",
  "feature.break_even.summary":
    "Ce qu'une journée doit rapporter avant que vous fassiez un sou, calculé sur vos vrais frais fixes.",
  "feature.benchmark.name": "Où se situent vos prix",
  "feature.benchmark.summary":
    "Où vos tarifs et votre taux de succès se situent face aux autres entreprises de votre métier — personne n'est nommé, vous non plus.",
  "feature.monthly_digest.name": "Bilan mensuel",
  "feature.monthly_digest.summary":
    "Une fois par mois, vos chiffres expliqués en phrases plutôt qu'en graphiques.",
  "feature.goals.name": "Objectif de revenus",
  "feature.goals.summary":
    "Fixez une cible pour l'année et voyez de combien vous êtes en avance ou en retard.",
  "feature.expenses.name": "Dépenses et frais fixes",
  "feature.expenses.summary":
    "Notez ce que vous dépensez, en séparant ce qui appartient à un chantier de ce qui appartient à l'entreprise.",
  "feature.marketing_spend.name": "Ce que votre publicité vous rapporte",
  "feature.marketing_spend.summary":
    "Enregistrez vos dépenses par canal — avec une importation automatique depuis Meta Ads — et voyez un coût par prospect moyen sur tout ce que vous faites pour obtenir des contrats.",
  "feature.marketing_spend.limits":
    "Le coût par prospect par campagne couvre les prospects arrivés par un formulaire Meta. Tout autre canal — et le propriétaire qui a vu l'annonce et téléphoné — reste calculé en moyenne sur l'ensemble, parce que rien ne relie cette dépense à ce prospect.",
  "feature.payroll.name": "Paie",
  "feature.payroll.summary":
    "Les heures approuvées deviennent une paie avec un bulletin PDF par personne, prêt à remettre.",
  "feature.contractor_payouts.name": "Payer les sous-traitants dans l'appli",
  "feature.contractor_payouts.summary":
    "Les heures approuvées d'une personne de votre équipe marquée sous-traitant partent en virement réel vers sa banque.",
  "feature.price_book.name": "Votre grille de prix",
  "feature.price_book.summary":
    "Vos services et vos tarifs au même endroit, importés d'un tableur au lieu d'être retapés.",
  "feature.material_costs.name": "Coûts des matériaux et dosages",
  "feature.material_costs.summary":
    "Ce que vous coûte un litre de peinture ou une feuille de contreplaqué, et combien un chantier de cette taille en avale.",
  "feature.team_access.name": "Rôles et accès de l'équipe",
  "feature.team_access.summary":
    "Décidez, cran par cran, ce que chaque personne peut voir et modifier — et ça tient sur le serveur, pas seulement à l'écran.",
  "feature.white_label.name": "Tout porte votre nom",
  "feature.white_label.summary":
    "Votre logo et votre couleur sur chaque soumission, facture, page et courriel que le client voit.",
  "feature.own_email_domain.name": "Courriels depuis votre propre adresse",
  "feature.own_email_domain.summary":
    "Vérifiez votre domaine une fois et tout part de chez vous, pas d'une adresse partagée.",
  "feature.quote_email_wording.name": "Votre propre courriel d'accompagnement",
  "feature.quote_email_wording.summary":
    "Changez ce que dit le courriel de soumission, section par section; il reste dans la langue de la soumission.",
  "feature.document_layouts.name": "Vos gabarits de soumission et de facture",
  "feature.document_layouts.summary":
    "Choisissez les sections qui paraissent sur le document imprimé, et laquelle est celle par défaut.",
  "feature.contract_terms.name": "Vos conditions sur chaque document",
  "feature.contract_terms.summary":
    "Les conditions de paiement et le texte du contrat s'attachent d'eux-mêmes à ce que vous envoyez.",
  "feature.languages.name": "La langue de votre client",
  "feature.languages.summary":
    "Envoyez une soumission dans la langue de votre client; un document signé garde les mots avec lesquels il a été signé.",
  "feature.ai_copilot.name": "Demandez à FieldQuo AI",
  "feature.ai_copilot.summary":
    "Posez une question sur votre entreprise en langage courant et obtenez la réponse à partir de vos propres chiffres.",
  "feature.activity_log.name": "Qui a changé quoi",
  "feature.activity_log.summary":
    "Un registre continu de chaque envoi, modification et approbation, avec un nom et une heure.",
  "feature.clients.name": "Liste des clients",
  "feature.clients.summary":
    "Chaque client, ses propriétés et son historique, importés d'où qu'ils se trouvent aujourd'hui.",

  "feature.priced_options.limits": "La tarification est en place et les trois soumissions peuvent être produites en coulisses, mais il n'y a pas encore d'écran pour ça — aujourd'hui, vous les construiriez toutes les trois vous-même. Parlez-nous-en avant d'acheter pour cette fonction.",
  "footer.links.glossary": "Glossaire",
  "resources.glossary.description": "Définitions en langage clair des termes qui reviennent sur les soumissions, les contrats et les avis d'hypothèque légale.",

  // The sign-in / sign-up side panel. It asked for these keys from the day it
  // was written and no catalogue ever defined them, so t() fell through to the
  // English fallback beside each one — a Spanish form with an English panel
  // next to it, which is the first thing a new contractor sees.
  "auth.aside.login.heading": "Tout ce sur quoi votre journée repose",
  "auth.aside.login.point1": "Montez la soumission sur place et envoyez-la avant de quitter l'entrée.",
  "auth.aside.login.point2": "Planifiez la visite, suivez les heures et les matériaux, et facturez selon ce que le chantier a réellement pris.",
  "auth.aside.login.point3": "Encaissez en ligne — avec votre logo sur la facture et votre nom dans la ligne d'expéditeur.",
  "auth.aside.login.newHere": "Nouveau ici ? Créer une entreprise prend quelques minutes et les 14 premiers jours sont gratuits.",
  "auth.aside.login.newHereCta": "Commencez vos 14 jours gratuits",
  "auth.aside.signup.heading": "Ce que vous êtes en train de configurer",
  "auth.aside.signup.point1": "Des soumissions et des factures à votre logo et à votre couleur de marque. Rien de ce que votre client voit ne parle de nous.",
  "auth.aside.signup.point2": "Chantiers, visites, heures et matériaux comparés à la soumission, pour savoir ce que chacun vous a rapporté.",
  "auth.aside.signup.point3": "Une page de réservation, un site web et le paiement en ligne, tous branchés sur le même calendrier.",
  "auth.aside.signup.billing": "{trial}. Aucune carte ni forfait aujourd'hui — vous choisissez un forfait depuis l'application avant la fin des 14 jours gratuits, et rien n'est facturé avant.",
  "auth.aside.trades": "Conçu pour {count} métiers, de la peinture à la toiture.",
};

const es = {
  "nav.features": "Funciones",
  "nav.product": "Producto",
  "nav.pricing": "Precios",
  "pricing.group.winning": "Conseguir el trabajo",
  "pricing.group.doing": "Hacer el trabajo",
  "pricing.group.paid": "Cobrar",
  "pricing.group.running": "Dirigir el negocio",
  "pricing.includedTitle": "Todo está en todos los planes",
  "pricing.includedBody": "No hay un nivel que desbloquee el control de costes, ni una mejora para la IA, ni un extra para cobrar. Los planes solo se diferencian por cuánta gente trabaja en ellos.",
  "pricing.includedMore": "Esta es la lista corta. Mira todo lo que hace FieldQuo →",
  "nav.allFeatures": "Todas las funciones",
  "nav.compare": "Comparar",
  "nav.savings": "Ahorro",
  "nav.glossary": "Glosario del oficio",
  "product.allFeatures.label": "Todas las funciones",
  "product.allFeatures.desc": "Cada parte de FieldQuo y lo que hace por ti",
  "product.compare.label": "Comparar",
  "product.compare.desc": "FieldQuo frente a Jobber, Housecall Pro, ServiceTitan y Projul",
  "nav.industries": "Sectores",
  "nav.resources": "Recursos",
  "nav.contact": "Contacto",
  "nav.login": "Iniciar sesión",
  "nav.signup": "Prueba gratis",
  "nav.dashboard": "Ir al panel",

  "product.quoting.label": "Presupuestos y facturación",
  "product.quoting.description":
    "Arma y envía presupuestos profesionales en minutos",
  "product.scheduling.label": "Agenda y despacho",
  "product.scheduling.description":
    "Reservas en línea, citas y asignación de trabajos",
  "product.team.label": "Equipo y nómina",
  "product.team.description":
    "Hojas de horas, pagos a contratistas, accesos por rol",
  "product.analytics.label": "Analítica e IA",
  "product.analytics.description": "Conoce tus números — y qué hacer con ellos",

  "hero.title":
    "Presupuestos, facturas y agenda para equipos de servicio en campo",
  "hero.subtitle":
    "Arma el presupuesto en el sitio, envíalo antes de salir, y cobra sin tener que perseguir a nadie.",
  "hero.cta": "Prueba gratis",
  "home.closing.title": "¿Listo para enviar tu primer presupuesto?",
  "hero.ctaSecondary": "Ver cómo funciona",
  "hero.emailPlaceholder": "tu@tuempresa.com",
  "hero.requestDemo": "Solicitar una demo",
  "hero.demo.title": "Reserva una demo de 30 minutos",
  "hero.demo.openCta": "Reservar una demo o una llamada",
  "hero.demo.openHint": "30 minutos, en vivo, sin diapositivas. O deja tu número y te llamamos.",
  "hero.demo.close": "Cerrar",
  "hero.demo.modeSlot": "Elegir una hora",
  "hero.demo.modeCallback": "Llámame",
  "hero.demo.phone": "Número de teléfono",
  "hero.demo.whenBest": "Mejor momento para localizarte (opcional)",
  "hero.demo.requestCallback": "Solicitar una llamada",
  "hero.demo.callbackSent": "Listo — te llamaremos en breve.",
  "hero.demo.callbackBody": "Llamaremos al {phone}. Si no te encontramos, escribiremos a {email}.",
  "hero.demo.subtitle": "Elige una hora y te mostraremos FieldQuo en vivo.",
  "hero.demo.loading": "Cargando horarios…",
  "hero.demo.noSlots": "No hay horarios libres ahora mismo — escribe a hello@fieldquo.com y lo arreglamos.",
  "hero.demo.name": "Tu nombre",
  "hero.demo.email": "Correo de trabajo",
  "hero.demo.company": "Empresa (opcional)",
  "hero.demo.pickSlot": "Elige una hora arriba",
  "hero.demo.confirmWithTime": "Confirmar {time}",
  "hero.demo.confirmedTitle": "¡Reservado!",
  "hero.demo.confirmedBody": "Revisa {email} para tu invitación de calendario. Nos vemos {when}.",
  "hero.demo.genericError": "Algo salió mal — inténtalo de nuevo.",
  "hero.sending": "Enviando…",
  "hero.demoThanks":
    "Gracias — te contactaremos pronto para coordinar tu demo.",
  "hero.tabs.quotes.label": "Presupuestos",
  "hero.tabs.quotes.headline":
    "Envía un presupuesto profesional en minutos, no en horas",
  "hero.tabs.quotes.body":
    "Arma presupuestos con tus propios precios, categorías de servicio y fotos — el cliente aprueba en línea, sin idas y vueltas.",
  "hero.tabs.quotes.alt": "Un contratista prepara un presupuesto en una tableta frente a la casa de una clienta, que lo revisa en su teléfono",
  "hero.tabs.scheduling.label": "Agenda",
  "hero.tabs.scheduling.headline":
    "Deja que los clientes te reserven desde tu sitio web",
  "hero.tabs.scheduling.body":
    "Una página de reservas que muestra tu disponibilidad real, asigna a la persona correcta de tu equipo y confirma automáticamente.",
  "hero.tabs.scheduling.alt": "Una clienta elige la hora de una cita en la página de reservas de un contratista desde su teléfono",
  "hero.tabs.invoicing.label": "Facturación",
  "hero.tabs.invoicing.headline": "Cobra sin tener que perseguir a nadie",
  "hero.tabs.invoicing.body":
    "Convierte un presupuesto aprobado en factura con un clic, y deja que el cliente pague en línea apenas lo recibe.",
  "hero.tabs.invoicing.alt": "Un cliente lee un presupuesto en su teléfono, con un botón de aprobación abajo",
  "hero.tabs.analytics.label": "Analítica",
  "hero.tabs.analytics.headline": "Sabe cuánto cobrar, en vez de adivinar",
  "hero.tabs.analytics.body":
    "Ve tus gastos reales, tu precio mínimo por trabajo, y cómo te comparas con otros negocios de tu oficio.",
  "hero.tabs.analytics.alt": "Un panel que muestra el costo por trabajo, el precio mínimo y cómo se comparan sus precios medios con los de otras empresas de su oficio",

  "features.title": "Todo lo necesario para manejar el trabajo",
  "features.quotes.title": "Presupuestos en minutos",
  "features.quotes.body":
    "Cotiza desde tu propio catálogo, agrega fotos, y envía un presupuesto que tu cliente aprueba desde el teléfono.",
  "features.invoices.title": "Facturas que se cobran",
  "features.invoices.body":
    "Convierte un presupuesto aprobado en factura con un clic, acepta pagos con tarjeta, y controla lo pendiente.",
  "features.scheduling.title": "Agenda que se sostiene",
  "features.scheduling.body":
    "Programa trabajos, asigna cuadrillas, y deja que los clientes elijan un horario según tu disponibilidad real.",
  "features.followups.title": "Seguimientos automáticos",
  "features.followups.body":
    "Los presupuestos sin respuesta y las facturas vencidas se recuerdan solos, con tus palabras.",

  "pricing.title": "Precios simples y transparentes",
  "pricing.subtitle":
    "Todos los planes incluyen presupuestos, facturación y agenda. Elige el que se ajuste al tamaño de tu equipo.",
  "pricing.month": "/mes",
  "pricing.cta": "Prueba gratis",
  "pricing.empty":
    "Estamos finalizando los planes — vuelve pronto, o contáctanos para precios de acceso anticipado.",

  "contact.title": "Hablemos",
  "contact.subtitle":
    "Preguntas sobre el producto, precios o migración de tus datos.",
  "contact.name": "Tu nombre",
  "contact.email": "Correo",
  "contact.message": "Mensaje",
  "contact.send": "Enviar mensaje",
  "contact.sending": "Enviando…",
  "contact.sent": "Gracias — te contactaremos pronto.",
  "contact.error": "Algo salió mal. Inténtalo de nuevo o escríbenos directamente.",

  "booking.work.serviceLabel": "¿Qué tipo de trabajo es?",
  "booking.work.serviceUnsure": "Todavía no lo sé",
  "booking.work.notesLabel": "¿Algo más que debamos saber?",
  "booking.work.notesPlaceholder":
    "Qué hay que hacer, más o menos de qué tamaño, cualquier cosa fuera de lo común…",
  "booking.work.notesHint": "Opcional — nos permite llegar preparados.",
  "booking.mode.howTitle": "¿Cómo prefiere que nos reunamos?",
  "booking.mode.whereTitle": "¿A dónde debemos ir?",
  "booking.mode.addressHint": "Necesaria para una visita en sitio — y nos permite ocultar las horas en que no podríamos llegar a tiempo.",
  "booking.mode.addressHintPlain": "Necesaria para una visita en sitio.",
  "booking.mode.travelChecking": "Comprobando a qué horas podemos llegar a esta dirección…",
  "booking.mode.travelApplied": "Mostrando las horas en que podemos llegar a tiempo a {address}.",
  "booking.mode.travelNotFound": "No encontramos esa dirección en el mapa, así que se muestran todas las horas. Revísela antes de reservar.",
  "booking.mode.timeUnreachable": "Esa hora no sirve para esta dirección — no podríamos llegar a tiempo.",
  "booking.mode.pickAnotherTime": "Elegir otra hora",
  "booking.mode.phoneToRing": "Número de teléfono al que llamar",
  "booking.mode.phoneHint": "Llamaremos a este número a la hora que eligió.",
  "booking.mode.feeWord": "cargo por reserva",

  "features.everything": "Todo lo que tu negocio necesita, en un solo lugar",
  "features.anyTrade": "Hecho para cualquier oficio",

  "ai.badge": "IA de FieldQuo",
  "ai.title": "Hazle una pregunta a tu negocio y obtén una respuesta real",
  "ai.body":
    "El copiloto lee tus propios presupuestos, facturas y gastos — no consejos genéricos. Pregunta cómo va tu tasa de conversión este mes, o si los materiales estaban más baratos el mes pasado, y recibe una respuesta basada en tus números reales.",
  "ai.samples.pricing":
    "«¿Estoy cobrando muy poco comparado con el trimestre pasado?»",
  "ai.samples.topClients":
    "«¿Qué clientes han pagado más este año?»",
  "ai.samples.materials":
    "«¿Debería abastecerme de algún material ahora?»",
  "ai.chat.question": "¿Cómo va mi tasa de conversión este mes?",
  "ai.chat.answer":
    "Enviaste 14 presupuestos y 6 fueron aceptados — una tasa de conversión del 43 %, frente al 31 % del mes pasado. Tus presupuestos de pintura son los que mejor convierten.",

  "resources.title": "Recursos gratuitos",
  "resources.help.description": "Guías para configurar y usar FieldQuo",
  "resources.faq.description": "Respuestas rápidas a preguntas comunes",
  "resources.contact.description": "Habla con una persona real",

  "pricing.popular": "Más popular",
  "pricing.selected": "Seleccionado",
  "pricing.firstMonth": "Primeros 14 días",
  "pricing.free": "Gratis",
  "pricing.then": "Luego",
  "pricing.perMonthShort": "/mes",
  "pricing.seatsUnlimited": "Cuentas de empleado ilimitadas",
  "pricing.seatsOne": "1 cuenta de empleado",
  "pricing.seatsMany": "{count} cuentas de empleado",
  "pricing.rbacSeats": "1 cuenta principal + {count} accesos por rol",
  "pricing.crewIncluded": "{count} miembros de cuadrilla incluidos — gratis",
  "pricing.custom.title": "¿Necesita más gente? Arme un plan a medida.",
  "pricing.custom.body": "Más allá de {baseSeats} puestos, agregue tantos como necesite. Cada puesto trae consigo un miembro de cuadrilla, a {seatPrice} por puesto al mes — el mismo escalón que la escalera de arriba.",
  "pricing.custom.seats": "Puestos",
  "pricing.custom.quickPicks": "Opciones rápidas",
  "pricing.custom.fewer": "Un puesto menos",
  "pricing.custom.more": "Un puesto más",
  "pricing.custom.cap": "Hasta {maxSeats} puestos y {maxCrew} de cuadrilla — {maxPeople} personas en total. ¿Más grande que eso?",
  "pricing.custom.contact": "Contáctenos",
  "pricing.custom.annual": "o {amount} al año, facturado anualmente",
  "pricing.annualDeal.payMonths": "paga {paid} meses, recibe 12 (ahorras {saves} frente al pago mensual)",
  "pricing.annualDeal.payOneMonth": "paga 1 mes, recibe 12 (ahorras {saves} frente al pago mensual)",
  "pricing.annualDeal.saves": "ahorras {saves} ({percent} %) frente a 12 × el pago mensual",
  "pricing.annualDeal.noDiscount": "sin descuento anual — igual que 12 × el pago mensual",
  "pricing.annualDeal.costsMore": "sin descuento anual — cuesta {extra} más que 12 × el pago mensual",
  "pricing.annualDeal.noMonthly": "solo anual — no hay precio mensual para comparar",
  "pricing.annualDeal.none": "Sin opción anual",
  "pricing.offer.perMonth": "{amount}/mes",
  "pricing.offer.regularPrice": "precio normal",
  "pricing.offer.billedYearly": "Se factura {amount} una vez al año",
  "pricing.offer.billedYearOne": "Se factura {amount} el primer año",
  "pricing.offer.youSaveYear": "Ahorras {amount} al año",
  "pricing.offer.youSaveYearOne": "Ahorras {amount} el primer año",
  "pricing.offer.firstYearThen": "Durante los primeros 12 meses, luego {amount}/año",
  "pricing.offer.firstMonthsThen": "Durante los primeros {months} meses, luego {amount}/mes",
  "pricing.offer.firstMonthThen": "Durante el primer mes, luego {amount}/mes",
  "pricing.offer.endsOn": "La oferta termina el {date}",
  "pricing.offer.ribbon": "Ahorra {percent}%",
  "pricing.offer.tabYear": "Compromiso de 1 año",
  "pricing.offer.tabSave": "ahorra {percent}%",
  "pricing.offer.tabSaveUpTo": "ahorra hasta {percent}%",
  "pricing.offer.tabMonthly": "Mensual",
  "pricing.offer.withheld": "El precio «{label}» se aplica a un plan nuevo o a un cambio que empieza en tu renovación, no a una mejora anual hecha hoy.",
  "pricing.seatsOneIncluded": "1 puesto — presupuestos, trabajos y facturación",
  "pricing.seatsManyIncluded": "{count} puestos — presupuestos, trabajos y facturación",
  "pricingPage.currencyBasis": "Un solo conjunto de precios. La moneda que se te cobra depende de la dirección comercial que indiques al registrarte: a las empresas canadienses se les cobra en dólares canadienses, a las australianas en dólares australianos, a las del Reino Unido en libras esterlinas, a las de la UE en euros y a las de cualquier otro lugar en dólares estadounidenses — la misma cifra, no una conversión.",
  "pricingPage.currencyPicker": "Ver precios en",
  "pricingPage.vatNote": "Los precios en libras y euros son sin IVA: donde se aplica el IVA, se añade al pagar con el tipo de tu país, y no se cobra si indicas un número de IVA válido.",
  "pricing.fullAccess":
    "Acceso completo — presupuestos, facturación, agenda, analítica",
  "pricing.quoteLimit": "Hasta {count} presupuestos por mes",
  "pricing.aiIncluded": "IA de FieldQuo incluida",

  "faq.title": "Preguntas frecuentes",
  "faq.items.install.q": "¿Necesito instalar algo?",
  "faq.items.install.a":
    "No — FieldQuo funciona completamente en tu navegador. También puedes usarlo desde tu teléfono.",
  "faq.items.onlinePayment.q": "¿Mis clientes pueden pagar en línea?",
  "faq.items.onlinePayment.a":
    "Sí. Conecta tu propia cuenta de Stripe y tus clientes pagan directamente desde el correo de la factura — el dinero llega directo a ti.",
  "faq.items.financing.q": "¿Mis clientes pueden pagar a plazos?",
  "faq.items.financing.a":
    "Sí, donde Stripe lo habilita para tu negocio. Activa el pago a plazos en Configuración → Pagos y tus clientes pueden pagar una factura a plazos con Klarna al pagar — o con Affirm, solo donde Stripe aprueba tu negocio para ello. El proveedor decide si aprueba a tu cliente, y tú recibes el monto completo por adelantado, menos comisiones, según tu calendario de depósitos habitual (Affirm puede tardar hasta dos días hábiles en liquidarse).",
  "faq.items.permissions.q":
    "¿Puedo controlar lo que ven y hacen mis empleados?",
  "faq.items.permissions.a":
    "Sí. Cada miembro del equipo tiene un rol — empleado, supervisor o administrador — que determina lo que puede crear, asignar y consultar.",
  "faq.items.trade.q": "¿Y si mi oficio no aparece en la lista?",
  "faq.items.trade.a":
    "FieldQuo sirve para cualquier negocio de contratación o servicios a domicilio. Puedes activar o desactivar categorías de servicio y fijar tus propios precios, sea cual sea tu oficio.",
  "faq.items.contract.q": "¿Hay contrato o compromiso a largo plazo?",
  "faq.items.contract.a":
    "No. Los planes son mes a mes — cancela cuando quieras.",

  "footer.product": "Producto",
  "footer.company": "Empresa",
  "footer.legal": "Legal",
  "footer.privacy": "Privacidad",
  "footer.terms": "Términos",
  "footer.security": "Seguridad",
  "footer.rights": "Todos los derechos reservados.",
  "footer.tagline":
    "La plataforma todo en uno para contratistas y servicios a domicilio — presupuestos, agenda, facturación y pagos en un solo lugar.",
  "footer.links.help": "Centro de ayuda",
  "footer.links.faq": "Preguntas frecuentes",
  "footer.links.blog": "Blog",
  "footer.links.contact": "Contáctanos",
  "footer.links.about": "Acerca de",
  "footer.links.careers": "Empleo",
  "footer.links.privacy": "Política de privacidad",
  "footer.links.terms": "Términos del servicio",
  "footer.links.security": "Seguridad",

  "theme.label": "Tema",
  "theme.light": "Claro",
  "theme.dark": "Oscuro",
  "theme.system": "Según el sistema",

  "pricingPage.title": "Precios simples y transparentes",
  "pricingPage.subtitle":
    "Todos los planes incluyen presupuestos, facturación y programación. Elige el plan que se ajuste al tamaño de tu equipo.",
  "pricingPage.perMonth": "/mes",
  "pricingPage.currencyNote":
    "Todos los precios están en {currency}. Tu moneda de facturación la determina el país que elijas al registrarte.",
  "pricingPage.taxNote": "Más los impuestos aplicables.",
  "pricingPage.processingFees": "Cobros: los pagos con tarjeta cuestan {card} por transacción y el débito bancario en Canadá {debit}, descontados de cada pago antes de llegar a su banco; nunca se facturan aparte y no hay cuota mensual por cobrar.",
  "pricingPage.videoPosts": "Publicaciones de video: {included} al mes vienen incluidas en cada plan. Un paquete de videos cuesta {price}/mes por hasta {videos} más — cada video de hasta {length}, y un video cuenta una sola vez en Instagram, Facebook y TikTok.",
  "pricingPage.emptyTitle":
    "Estamos afinando los planes — vuelve a consultarlo pronto.",
  "pricingPage.emptyCta": "Pregúntanos por los precios de acceso anticipado",

  "notFound.title": "No encontramos esa página",
  "notFound.body":
    "Puede que el enlace esté roto o que la página se haya movido. Los mensajes de texto cortan los enlaces largos más de lo que crees — comprueba que tengas la dirección completa.",
  "notFound.home": "Volver al inicio",

  "common.loading": "Cargando…",
  "common.learnMore": "Saber más",
  "common.getStarted": "Comenzar",
  "common.back": "Atrás",

  // ── Feature names, from lib/marketing/featureMatrix.js ──────────────────
  //
  // Trade terms, not software words. Where the trade has its own word in this
  // language it is used in preference to a translation of the English one.
  // Where the trade genuinely says the English word, the loanword stays and
  // scripts/check-feature-labels.mjs carries the exemption with a reason, so
  // an untranslated line cannot hide behind that argument.
  "feature.leads.name": "Seguimiento de solicitudes",
  "feature.leads.summary":
    "Todas las solicitudes en una lista, clasificadas de calientes a frías, y en un clic se convierten en presupuesto.",
  "feature.lead_form.name": "Formulario de solicitud para tu web",
  "feature.lead_form.summary":
    "Un formulario que pones en cualquier sitio; lo que llega entra en tu lista de solicitudes, no en un correo.",
  "feature.quotes.name": "Presupuestos",
  "feature.quotes.summary":
    "Arma un presupuesto con tus propias tarifas, agrúpalo por habitación o por partida, y añade fotos.",
  "feature.priced_options.name": "Opciones buena, mejor y premium",
  "feature.priced_options.summary":
    "Envía el mismo trabajo con tres precios y deja que el cliente elija el que quiera.",
  "feature.quote_send.name": "Enviar el presupuesto por correo",
  "feature.quote_send.summary":
    "Un botón envía el presupuesto desde tu dirección, con el PDF adjunto y en el idioma del cliente.",
  "feature.quote_pdf.name": "Presupuesto en PDF con tus colores",
  "feature.quote_pdf.summary":
    "Un PDF con tu logo y tu color de marca — no dice FieldQuo por ninguna parte.",
  "feature.online_approval.name": "El cliente aprueba y firma en línea",
  "feature.online_approval.summary":
    "El cliente abre un enlace, elige los extras, firma, y el trabajo arranca — sin imprimir nada ni perseguirlo por teléfono.",
  "feature.ai_quote_review.name": "Revisión del presupuesto con IA",
  "feature.ai_quote_review.summary":
    "Antes de enviarlo: qué se te olvidó, cómo queda el precio frente a los que ya ganaste, y una redacción más clara.",
  "feature.add_on_upsell.name": "Extras sugeridos",
  "feature.add_on_upsell.summary":
    "Opciones al final del presupuesto, con precio sacado de tu historial, que el cliente puede marcar.",
  "feature.follow_ups.name": "Seguimientos automáticos",
  "feature.follow_ups.summary":
    "Un presupuesto que se queda callado se persigue según tu calendario, con tus palabras, sin que tengas que acordarte.",
  "feature.voice_receptionist.name": "Recepcionista con IA",
  "feature.voice_receptionist.summary":
    "Contesta el teléfono cuando estás en la escalera, toma los datos, agenda la visita y te deja la grabación.",
  "feature.voice_callbacks.name": "Llamadas de confirmación",
  "feature.voice_callbacks.summary":
    "El asistente llama antes para confirmar las citas de mañana y no perder la mañana con quien no aparece.",
  "feature.call_to_quote.name": "Presupuesto redactado desde la llamada",
  "feature.call_to_quote.summary":
    "Lo que describió quien llamó vuelve como borrador de presupuesto que abres, corriges y envías.",
  "feature.booking_page.name": "Página de reservas en línea",
  "feature.booking_page.summary":
    "Los clientes eligen un hueco según tu disponibilidad real, con tiempo de traslado y ventanas de llegada incluidos.",
  "feature.booking_deposit.name": "Cobra un anticipo para apartar la cita",
  "feature.booking_deposit.summary":
    "Cobra una tarifa de visita al reservar y descuéntala de la factura cuando el trabajo siga adelante.",
  "feature.website_builder.name": "Tu propio sitio web",
  "feature.website_builder.summary":
    "Un sitio escrito con lo que ya nos contaste, en tu propia dirección, que editas bloque por bloque.",
  "feature.instant_quotes.name": "Estimado en línea al instante",
  "feature.instant_quotes.summary":
    "Quien visita responde unas preguntas y recibe un rango de precio al momento, con las tarifas que tú fijas.",
  "feature.self_quote.name": "El cliente presupuesta su propio trabajo",
  "feature.self_quote.summary":
    "Un formulario público donde el dueño describe la obra y sube fotos; llega como presupuesto ya empezado.",
  "feature.kitchen_designer.name": "Diseñador de cocinas y gabinetes",
  "feature.kitchen_designer.summary":
    "Dibuja el tramo, elige los acabados, y el precio de los gabinetes y el plano pasan directo al presupuesto.",
  "feature.paint_takeoff.name": "Pintura cotizada por tasa de producción",
  "feature.paint_takeoff.summary":
    "Mide la habitación o la fachada, elige el sustrato, y el presupuesto calcula las horas a partir de tus tasas y los galones a partir del rendimiento.",
  "feature.aerial_measure.name": "Medir desde el cielo",
  "feature.aerial_measure.summary":
    "Escribe la dirección y obtén el área y la pendiente del techo, o traza una entrada o un patio, sin ir hasta allá.",
  "feature.funnels.name": "Embudos de captación",
  "feature.funnels.summary":
    "Páginas de varios pasos para un anuncio o un volante, con las cifras de dónde se cae la gente.",
  "feature.email_campaigns.name": "Campañas por correo",
  "feature.email_campaigns.summary":
    "Escribe una vez, envía a tu lista de clientes desde tu dirección, y mira a quién llegó.",
  "feature.door_hanger_routes.name": "Rutas de volanteo",
  "feature.door_hanger_routes.summary":
    "Planea las calles, asígnalas, y ve marcando las paradas mientras tu equipo recorre el barrio.",
  "feature.review_requests.name": "Solicitudes de reseña",
  "feature.review_requests.summary":
    "Cuando el trabajo se marca como terminado, el cliente recibe una sola petición amable de reseña.",
  "feature.testimonials.name": "Testimonios en tu sitio",
  "feature.testimonials.summary":
    "Recoge lo que dijeron tus clientes y muéstralo en tu sitio y en tus presupuestos.",
  "feature.referrals.name": "Recomienda a otro contratista",
  "feature.referrals.summary":
    "Con un plan, envía una invitación; recibe un mes gratis al elegir un plan, y tú recibes otro cuando empiece a pagar.",
  "feature.embeds.name": "Widgets para pegar",
  "feature.embeds.summary":
    "Pega una línea en el sitio que ya tienes para incrustar tu reserva, tu formulario o tus reseñas.",
  "feature.bio_link.name": "Un solo enlace para tus perfiles",
  "feature.bio_link.summary":
    "Una página con tu marca, para tu Instagram o la calcomanía de la camioneta, que lleva a todo lo que ofreces.",
  "feature.subcontractor_bids.name": "Subcontratistas",
  "feature.subcontractor_bids.summary":
    "Ten a las empresas que contratas en tu lista, pon una en un trabajo a un precio acordado, registra lo que les pagas con el total del año y sigue las fechas de sus seguros y constancias.",
  "feature.jobs.name": "Trabajos",
  "feature.jobs.summary":
    "Un presupuesto aprobado se convierte en un trabajo que ya trae el alcance, la dirección y los papeles.",
  "feature.scheduling.name": "Agenda y despacho",
  "feature.scheduling.summary":
    "Pon las visitas en el calendario, asigna quién va, y mira la semana entera del equipo de una vez.",
  "feature.crew_shifts.name": "Turnos del equipo",
  "feature.crew_shifts.summary":
    "Arma el rol de la próxima semana, publícalo, y cada quien ve sus propios turnos.",
  "feature.hr_compliance.name": "Documentos de empleados, incorporación y políticas",
  "feature.hr_compliance.summary":
    "Un expediente por persona: certificados y licencias con recordatorios de vencimiento, lista de incorporación, políticas firmadas con el nombre y una vista de cumplimiento de a quién le falta qué.",
  "feature.recurring_jobs.name": "Trabajos que se repiten",
  "feature.recurring_jobs.summary":
    "Trabajo semanal, mensual o de temporada que se vuelve a poner solo en el calendario.",
  "feature.appointment_reminders.name": "Recordatorios de cita",
  "feature.appointment_reminders.summary":
    "El cliente recibe un mensaje antes de que llegues, así encuentras menos puertas cerradas.",
  "feature.client_reschedule.name": "El cliente reprograma solo",
  "feature.client_reschedule.summary":
    "Un enlace en la confirmación deja que el cliente mueva la visita sin llamarte.",
  "feature.job_costing.name": "Control de costes por trabajo",
  "feature.job_costing.summary":
    "Mano de obra, materiales y gastos frente al precio que presupuestaste, para saber lo que de verdad ganaste.",
  "feature.materials.name": "Materiales en la obra",
  "feature.materials.summary":
    "Lo que se llevó a la obra, lo que costó, y lo que falta comprar.",
  "feature.job_photos.name": "Fotos de antes y después",
  "feature.job_photos.summary":
    "Fotos guardadas con el trabajo, listas para el presupuesto, la factura o tu sitio.",
  "feature.checklists.name": "Listas de verificación del trabajo",
  "feature.checklists.summary":
    "La lista de lo que hay que hacer en la obra, marcada por quien lo hace.",
  "feature.suggested_tasks.name": "Siguientes pasos sugeridos",
  "feature.suggested_tasks.summary":
    "El trabajo propone las tareas que suele pedir un trabajo así, para que no se olvide nada.",
  "feature.tasks.name": "Lista de pendientes",
  "feature.tasks.summary":
    "Todo lo que hay que perseguir, ordenado por lo que más duele si lo dejas.",
  "feature.work_areas.name": "Áreas de trabajo",
  "feature.work_areas.summary":
    "Divide un trabajo grande en habitaciones o zonas y dale cada una a una persona distinta.",
  "feature.time_clock.name": "Marcar entrada y salida",
  "feature.time_clock.summary":
    "El equipo marca contra el trabajo en el que está, desde el teléfono que tenga.",
  "feature.timesheets.name": "Hojas de horas que tú apruebas",
  "feature.timesheets.summary":
    "Las horas llegan atadas a trabajos reales; tú las apruebas antes de que se conviertan en pago.",
  "feature.crew_inbox.name": "Bandeja del equipo",
  "feature.crew_inbox.summary":
    "Tu equipo manda fotos y avisos por mensaje a un solo número y se archivan solos en el trabajo correcto.",
  "feature.time_off.name": "Días libres y vacaciones",
  "feature.time_off.summary":
    "Las solicitudes van al jefe correcto, los saldos se acumulan solos, y el calendario lo sabe.",
  "feature.invoices.name": "Facturas",
  "feature.invoices.summary":
    "Un presupuesto aprobado se vuelve una factura igual al presupuesto, porque está hecha de él.",
  "feature.invoice_send.name": "Enviar una factura",
  "feature.invoice_send.summary":
    "Sale por correo desde tu dirección, con un enlace a la factura y un botón para pagar dentro.",
  "feature.invoice_changes.name": "Facturas modificadas, con historial",
  "feature.invoice_changes.summary":
    "Corrige una factura emitida y la anterior se conserva, así nunca se discute lo acordado.",
  "feature.card_payments.name": "Cobra con tarjeta",
  "feature.card_payments.summary":
    "El cliente paga desde su teléfono y el dinero va a tu cuenta, no a la nuestra.",
  "feature.offline_payment_methods.name": "Todas las demás formas de cobrar",
  "feature.offline_payment_methods.summary":
    "Transferencia Interac, cheque, efectivo — Zelle, Venmo, Cash App y cheque en Estados Unidos — impresos en la factura con la dirección a la que enviar el dinero.",
  "feature.stripe_connect.name": "Tu propia cuenta de cobros",
  "feature.stripe_connect.summary":
    "Conecta tu banco una vez; cada pago de cliente cae ahí directo.",
  "feature.financing.name": "Deja que el cliente pague mensual",
  "feature.financing.summary":
    "Activa el pago a plazos al momento de cobrar, para los trabajos grandes que la gente aplaza.",
  "feature.service_plans.name": "Planes de mantenimiento",
  "feature.service_plans.summary":
    "Inscribe al cliente en un plan recurrente y la tarjeta se cobra en fecha sin que tengas que pedirlo.",
  "feature.client_portal.name": "Portal del cliente",
  "feature.client_portal.summary":
    "Un enlace donde el cliente ve sus presupuestos, sus facturas y lo que aún debe.",
  "feature.sales_tax.name": "Impuesto de ventas según la dirección",
  "feature.sales_tax.summary":
    "Configura tus tasas una vez; la correcta aparece en el documento según dónde está la obra.",
  "feature.dashboard.name": "Panel",
  "feature.dashboard.summary":
    "Lo presupuestado, lo ganado, lo agendado y lo pendiente de cobro, en una pantalla, a esta mañana.",
  "feature.break_even.name": "Tu punto de equilibrio",
  "feature.break_even.summary":
    "Lo que un día tiene que dejar antes de que ganes un centavo, calculado con tus gastos fijos reales.",
  "feature.benchmark.name": "Cómo se comparan tus precios",
  "feature.benchmark.summary":
    "Dónde quedan tus tarifas y tu tasa de cierre frente a otros talleres de tu oficio — sin nombrar a nadie, ni a ti.",
  "feature.monthly_digest.name": "Resumen mensual",
  "feature.monthly_digest.summary":
    "Una vez al mes, tus números explicados en frases en lugar de gráficas.",
  "feature.goals.name": "Meta de ingresos",
  "feature.goals.summary":
    "Fija un objetivo para el año y ve qué tan adelante o atrás vas.",
  "feature.expenses.name": "Gastos y costos fijos",
  "feature.expenses.summary":
    "Anota lo que gastas y separa lo que va a un trabajo de lo que va al negocio.",
  "feature.marketing_spend.name": "Cuánto vale tu publicidad",
  "feature.marketing_spend.summary":
    "Registra lo que gastas por canal — incluida una importación automática desde Meta Ads — y ve un costo por cliente potencial promedio en todo lo que haces para conseguir trabajo.",
  "feature.marketing_spend.limits":
    "El costo por cliente potencial por campaña cubre los clientes potenciales que llegaron por un formulario de Meta. Cualquier otro canal — y el propietario que vio el anuncio y llamó — sigue siendo un promedio combinado de todo, porque nada vincula ese gasto con ese cliente potencial.",
  "feature.payroll.name": "Nómina",
  "feature.payroll.summary":
    "Las horas aprobadas se vuelven una corrida de pago con un recibo en PDF por persona, listo para entregar.",
  "feature.contractor_payouts.name": "Paga a contratistas desde la app",
  "feature.contractor_payouts.summary":
    "Las horas aprobadas de alguien de tu plantilla marcado como contratista salen como transferencia real a su banco.",
  "feature.price_book.name": "Tu catálogo de precios",
  "feature.price_book.summary":
    "Tus servicios y tarifas en un solo lugar, importados desde una hoja de cálculo en vez de teclearlos de nuevo.",
  "feature.material_costs.name": "Costos de materiales y recetas",
  "feature.material_costs.summary":
    "Lo que te cuesta un litro de pintura o una hoja de triplay, y cuánto se traga un trabajo de este tamaño.",
  "feature.team_access.name": "Roles y accesos del equipo",
  "feature.team_access.summary":
    "Decide, perilla por perilla, qué ve y qué cambia cada persona — y se respeta en el servidor, no solo en la pantalla.",
  "feature.white_label.name": "Todo lleva tu nombre",
  "feature.white_label.summary":
    "Tu logo y tu color en cada presupuesto, factura, página y correo que ve el cliente.",
  "feature.own_email_domain.name": "Correo desde tu propia dirección",
  "feature.own_email_domain.summary":
    "Verifica tu dominio una vez y todo sale desde ti, no desde una dirección compartida.",
  "feature.quote_email_wording.name": "Escribe tu propio correo de envío",
  "feature.quote_email_wording.summary":
    "Cambia lo que dice el correo del presupuesto, sección por sección, y se queda en el idioma en que se escribió.",
  "feature.document_layouts.name": "Tu diseño de presupuesto y factura",
  "feature.document_layouts.summary":
    "Elige qué secciones aparecen en el documento impreso, y cuál es la predeterminada.",
  "feature.contract_terms.name": "Tus condiciones en cada documento",
  "feature.contract_terms.summary":
    "Las condiciones de pago y el texto del contrato se pegan solos a lo que envías.",
  "feature.languages.name": "El idioma de tu cliente",
  "feature.languages.summary":
    "Envía el presupuesto en el idioma de tu cliente; un documento firmado conserva las palabras con las que se firmó.",
  "feature.ai_copilot.name": "Pregúntale a FieldQuo AI",
  "feature.ai_copilot.summary":
    "Haz una pregunta sobre tu propio negocio en lenguaje corriente y recibe la respuesta desde tus propios números.",
  "feature.activity_log.name": "Quién cambió qué",
  "feature.activity_log.summary":
    "Un registro continuo de cada envío, cambio y aprobación, con un nombre y una hora al lado.",
  "feature.clients.name": "Lista de clientes",
  "feature.clients.summary":
    "Cada cliente, sus propiedades y su historial, importados de donde estén ahora.",

  "feature.priced_options.limits": "La lógica de precios está construida y los tres presupuestos pueden generarse por detrás, pero todavía no hay pantalla para ello — hoy tendrías que armar los tres tú mismo. Consúltanos antes de comprar por esta función.",
  "footer.links.glossary": "Glosario",
  "resources.glossary.description": "Definiciones en lenguaje sencillo de los términos que aparecen en presupuestos, contratos y avisos de gravamen.",

  // The sign-in / sign-up side panel. It asked for these keys from the day it
  // was written and no catalogue ever defined them, so t() fell through to the
  // English fallback beside each one — a Spanish form with an English panel
  // next to it, which is the first thing a new contractor sees.
  "auth.aside.login.heading": "Todo lo que sostiene su día",
  "auth.aside.login.point1": "Arme el presupuesto en la obra y envíelo antes de salir de la entrada.",
  "auth.aside.login.point2": "Agende la visita, lleve las horas y los materiales, y facture según lo que el trabajo realmente llevó.",
  "auth.aside.login.point3": "Cobre en línea — con su logo en la factura y su nombre en el remitente.",
  "auth.aside.login.newHere": "¿Nuevo por aquí? Dar de alta una empresa toma unos minutos y los primeros 14 días son gratis.",
  "auth.aside.login.newHereCta": "Empiece sus 14 días gratis",
  "auth.aside.signup.heading": "Lo que está configurando",
  "auth.aside.signup.point1": "Presupuestos y facturas con su logo y su color de marca. Nada de lo que ve su cliente nos menciona.",
  "auth.aside.signup.point2": "Trabajos, visitas, horas y materiales comparados contra el presupuesto, para que sepa cuánto dejó cada uno.",
  "auth.aside.signup.point3": "Una página de reservas, un sitio web y el pago en línea, todos apuntando al mismo calendario.",
  "auth.aside.signup.billing": "{trial}. Sin tarjeta ni plan hoy — elige un plan desde la app antes de que terminen los 14 días gratis, y no se cobra nada hasta entonces.",
  "auth.aside.trades": "Hecho para {count} oficios, de la pintura a la techumbre.",
};

const uk = {
  "nav.features": "Можливості",
  "nav.product": "Продукт",
  "nav.pricing": "Ціни",
  "pricing.group.winning": "Отримати замовлення",
  "pricing.group.doing": "Виконати роботу",
  "pricing.group.paid": "Отримати оплату",
  "pricing.group.running": "Керувати бізнесом",
  "pricing.includedTitle": "Усе це є в кожному тарифі",
  "pricing.includedBody": "Немає рівня, який відкриває облік витрат, немає доплати за ШІ, немає надбавки за приймання оплати. Тарифи різняться лише кількістю людей — і нічим більше.",
  "pricing.includedMore": "Це короткий перелік. Подивіться все, що вміє FieldQuo →",
  "nav.allFeatures": "Усі функції",
  "nav.compare": "Порівняти",
  "nav.savings": "Заощадження",
  "nav.glossary": "Словник ремесла",
  "product.allFeatures.label": "Усі функції",
  "product.allFeatures.desc": "Кожна частина FieldQuo і що вона вам дає",
  "product.compare.label": "Порівняти",
  "product.compare.desc": "FieldQuo проти Jobber, Housecall Pro, ServiceTitan і Projul",
  "nav.industries": "Галузі",
  "nav.resources": "Ресурси",
  "nav.contact": "Контакти",
  "nav.login": "Увійти",
  "nav.signup": "Безкоштовна пробна версія",
  "nav.dashboard": "До панелі керування",

  "product.quoting.label": "Кошториси та рахунки",
  "product.quoting.description":
    "Створюйте та надсилайте професійні кошториси за хвилини",
  "product.scheduling.label": "Планування та розподіл",
  "product.scheduling.description":
    "Онлайн-бронювання, зустрічі та призначення робіт",
  "product.team.label": "Команда та зарплата",
  "product.team.description":
    "Табелі, виплати підрядникам, доступ за ролями",
  "product.analytics.label": "Аналітика та ШІ",
  "product.analytics.description": "Знайте свої цифри — і що з ними робити",

  "hero.title":
    "Кошториси, рахунки та планування для виїзних бригад",
  "hero.subtitle":
    "Складіть кошторис на місці, надішліть його ще до від'їзду та отримайте оплату без нагадувань.",
  "hero.cta": "Почати безкоштовно",
  "home.closing.title": "Готові надіслати свій перший кошторис?",
  "hero.ctaSecondary": "Як це працює",
  "hero.emailPlaceholder": "ви@вашакомпанія.com",
  "hero.requestDemo": "Замовити демо",
  "hero.demo.title": "Забронюйте 30-хвилинну демонстрацію",
  "hero.demo.openCta": "Замовити демо або зворотний дзвінок",
  "hero.demo.openHint": "30 хвилин наживо, без презентацій. Або залиште номер — і ми передзвонимо.",
  "hero.demo.close": "Закрити",
  "hero.demo.modeSlot": "Обрати час",
  "hero.demo.modeCallback": "Передзвоніть мені",
  "hero.demo.phone": "Номер телефону",
  "hero.demo.whenBest": "Найкращий час для дзвінка (необов'язково)",
  "hero.demo.requestCallback": "Замовити дзвінок",
  "hero.demo.callbackSent": "Прийнято — ми зателефонуємо найближчим часом.",
  "hero.demo.callbackBody": "Ми зателефонуємо на {phone}. Якщо не додзвонимось, напишемо на {email}.",
  "hero.demo.subtitle": "Оберіть час, і ми проведемо для вас живу демонстрацію FieldQuo.",
  "hero.demo.loading": "Завантаження часу…",
  "hero.demo.noSlots": "Наразі немає вільного часу — напишіть на hello@fieldquo.com, і ми його підберемо.",
  "hero.demo.name": "Ваше ім'я",
  "hero.demo.email": "Робоча електронна пошта",
  "hero.demo.company": "Компанія (необов'язково)",
  "hero.demo.pickSlot": "Оберіть час вище",
  "hero.demo.confirmWithTime": "Підтвердити {time}",
  "hero.demo.confirmedTitle": "Заброньовано!",
  "hero.demo.confirmedBody": "Перевірте {email} — там запрошення в календар. До зустрічі, {when}.",
  "hero.demo.genericError": "Щось пішло не так — спробуйте ще раз.",
  "hero.sending": "Надсилання…",
  "hero.demoThanks":
    "Дякуємо — ми зв'яжемося з вами найближчим часом, щоб домовитися про демо.",
  "hero.tabs.quotes.label": "Кошториси",
  "hero.tabs.quotes.headline":
    "Надсилайте професійний кошторис за хвилини, а не години",
  "hero.tabs.quotes.body":
    "Складайте кошториси з власними цінами, категоріями послуг і фото — клієнт затверджує онлайн, без нескінченного листування.",
  "hero.tabs.quotes.alt": "Підрядник складає кошторис на планшеті біля будинку клієнтки, поки вона переглядає його на телефоні",
  "hero.tabs.scheduling.label": "Планування",
  "hero.tabs.scheduling.headline":
    "Дозвольте клієнтам бронювати вас прямо з вашого сайту",
  "hero.tabs.scheduling.body":
    "Сторінка бронювання показує вашу реальну доступність, призначає потрібного працівника та підтверджує автоматично.",
  "hero.tabs.scheduling.alt": "Клієнтка обирає час зустрічі на сторінці бронювання підрядника у своєму телефоні",
  "hero.tabs.invoicing.label": "Рахунки",
  "hero.tabs.invoicing.headline": "Отримуйте оплату без нагадувань",
  "hero.tabs.invoicing.body":
    "Перетворіть затверджений кошторис на рахунок одним кліком, а клієнт оплатить онлайн щойно отримає його.",
  "hero.tabs.invoicing.alt": "Клієнт читає кошторис на телефоні, з кнопкою підтвердження внизу",
  "hero.tabs.analytics.label": "Аналітика",
  "hero.tabs.analytics.headline": "Знайте, скільки брати, замість здогадок",
  "hero.tabs.analytics.body":
    "Побачте свої реальні накладні витрати, мінімальну ціну за роботу та як ви виглядаєте на тлі інших у вашій галузі.",
  "hero.tabs.analytics.alt": "Панель із собівартістю роботи, мінімальною ціною та порівнянням ваших середніх цін із цінами інших компаній вашого фаху",

  "features.everything": "Усе потрібне вашому бізнесу — в одному місці",
  "features.anyTrade": "Створено для будь-якої галузі",

  "ai.badge": "ШІ-помічник",
  "ai.title": "Запитайте свій бізнес — і отримайте справжню відповідь",
  "ai.body":
    "Помічник читає ваші власні кошториси, рахунки та витрати — а не дає загальних порад. Запитайте, який у вас відсоток прийнятих кошторисів цього місяця або чи були матеріали дешевшими минулого місяця, і отримайте відповідь на основі ваших реальних цифр.",
  "ai.samples.pricing":
    "«Чи не занадто низькі в мене ціни порівняно з минулим кварталом?»",
  "ai.samples.topClients":
    "«Які клієнти заплатили найбільше цього року?»",
  "ai.samples.materials":
    "«Чи варто зараз закупити якісь матеріали?»",
  "ai.chat.question": "Який у мене відсоток прийнятих кошторисів цього місяця?",
  "ai.chat.answer":
    "Ви надіслали 14 кошторисів, 6 було прийнято — 43 % проти 31 % минулого місяця. Найкраще конвертуються ваші малярні кошториси.",

  "resources.title": "Безкоштовні ресурси",
  "resources.help.description":
    "Посібники з налаштування та використання FieldQuo",
  "resources.faq.description": "Швидкі відповіді на поширені запитання",
  "resources.contact.description": "Поговоріть із живою людиною",

  "pricing.popular": "Найпопулярніший",
  "pricing.selected": "Обрано",
  "pricing.firstMonth": "Перші 14 днів",
  "pricing.free": "Безкоштовно",
  "pricing.then": "Потім",
  "pricing.perMonthShort": "/міс",
  "pricing.seatsUnlimited": "Необмежена кількість облікових записів",
  "pricing.seatsOne": "1 обліковий запис працівника",
  "pricing.seatsMany": "Облікових записів працівників: {count}",
  "pricing.rbacSeats": "1 головний обліковий запис + {count} доступів за ролями",
  "pricing.crewIncluded": "{count} членів бригади включено — безкоштовно",
  "pricing.custom.title": "Потрібно більше людей? Складіть власний план.",
  "pricing.custom.body": "Понад {baseSeats} місць додавайте стільки, скільки потрібно. Кожне додане місце приносить із собою робітника, по {seatPrice} за місце на місяць — той самий крок, що й у драбині вище.",
  "pricing.custom.seats": "Місця",
  "pricing.custom.quickPicks": "Швидкий вибір",
  "pricing.custom.fewer": "На одне місце менше",
  "pricing.custom.more": "На одне місце більше",
  "pricing.custom.cap": "До {maxSeats} місць і {maxCrew} робітників — {maxPeople} осіб загалом. Більше?",
  "pricing.custom.contact": "Зв'яжіться з нами",
  "pricing.custom.annual": "або {amount} на рік, з річною оплатою",
  "pricing.annualDeal.payMonths": "12 місяців за ціною {paid} (економія {saves} порівняно з помісячною оплатою)",
  "pricing.annualDeal.payOneMonth": "12 місяців за ціною 1 (економія {saves} порівняно з помісячною оплатою)",
  "pricing.annualDeal.saves": "економія {saves} ({percent}%) порівняно з 12 місячними платежами",
  "pricing.annualDeal.noDiscount": "без річної знижки — як 12 місячних платежів",
  "pricing.annualDeal.costsMore": "без річної знижки — на {extra} дорожче, ніж 12 місячних платежів",
  "pricing.annualDeal.noMonthly": "лише річна оплата — немає місячної ціни для порівняння",
  "pricing.annualDeal.none": "Річної оплати немає",
  "pricing.offer.perMonth": "{amount}/міс",
  "pricing.offer.regularPrice": "звичайна ціна",
  "pricing.offer.billedYearly": "Оплата {amount} раз на рік",
  "pricing.offer.billedYearOne": "Оплата {amount} за перший рік",
  "pricing.offer.youSaveYear": "Ви заощаджуєте {amount} на рік",
  "pricing.offer.youSaveYearOne": "Ви заощаджуєте {amount} за перший рік",
  "pricing.offer.firstYearThen": "Перші 12 місяців, потім {amount}/рік",
  "pricing.offer.firstMonthsThen": "Перші {months} міс., потім {amount}/міс",
  "pricing.offer.firstMonthThen": "Перший місяць, потім {amount}/міс",
  "pricing.offer.endsOn": "Пропозиція діє до {date}",
  "pricing.offer.ribbon": "Економія {percent}%",
  "pricing.offer.tabYear": "Зобов'язання на 1 рік",
  "pricing.offer.tabSave": "економія {percent}%",
  "pricing.offer.tabSaveUpTo": "економія до {percent}%",
  "pricing.offer.tabMonthly": "Щомісяця",
  "pricing.offer.withheld": "Ціна «{label}» діє для нового тарифу або зміни, що починається з вашого поновлення, — не для річного підвищення тарифу сьогодні.",
  "pricing.seatsOneIncluded": "1 місце — кошториси, роботи та рахунки",
  "pricing.seatsManyIncluded": "{count} місць — кошториси, роботи та рахунки",
  "pricingPage.currencyBasis": "Один набір цін. Валюта оплати визначається адресою бізнесу, яку ви вкажете під час реєстрації: канадські компанії оплачують у канадських доларах, австралійські — в австралійських доларах, британські — у фунтах стерлінгів, компанії з ЄС — у євро, а всі інші — у доларах США. Та сама сума, не конвертація.",
  "pricingPage.currencyPicker": "Показати ціни в",
  "pricingPage.vatNote": "Ціни у фунтах і євро вказано без ПДВ: там, де ПДВ застосовується, його додають під час оплати за ставкою вашої країни, і не стягують, якщо ви вкажете дійсний номер платника ПДВ.",
  "pricing.fullAccess":
    "Повний доступ — кошториси, рахунки, планування, аналітика",
  "pricing.quoteLimit": "До {count} кошторисів на місяць",
  "pricing.aiIncluded": "ШІ-помічник включено",

  "faq.title": "Часті запитання",
  "faq.items.install.q": "Чи потрібно щось встановлювати?",
  "faq.items.install.a":
    "Ні — FieldQuo працює повністю у вашому браузері. Ви також можете користуватися ним з телефона.",
  "faq.items.onlinePayment.q": "Чи можуть клієнти оплачувати рахунки онлайн?",
  "faq.items.onlinePayment.a":
    "Так. Підключіть власний обліковий запис Stripe, і клієнти зможуть платити прямо з листа з рахунком — гроші надходять безпосередньо вам.",
  "faq.items.financing.q": "Чи можуть мої клієнти платити частинами?",
  "faq.items.financing.a":
    "Так, там, де Stripe вмикає це для вашого бізнесу. Увімкніть оплату частинами в Налаштування → Платежі, і клієнти зможуть оплатити рахунок частинами через Klarna під час оплати — або через Affirm, лише там, де Stripe схвалює для цього ваш бізнес. Рішення про схвалення клієнта ухвалює провайдер, а ви отримуєте всю суму наперед, за вирахуванням комісій, за звичайним графіком виплат (розрахунок за Affirm може тривати до двох робочих днів).",
  "faq.items.permissions.q":
    "Чи можу я контролювати, що бачать і роблять мої працівники?",
  "faq.items.permissions.a":
    "Так. Кожен член команди має роль — працівник, керівник або адміністратор — яка визначає, що він може створювати, призначати та переглядати.",
  "faq.items.trade.q": "А якщо моєї галузі немає у списку?",
  "faq.items.trade.a":
    "FieldQuo підходить для будь-якого підрядного бізнесу або послуг для дому. Ви можете вмикати чи вимикати категорії послуг і встановлювати власні ціни незалежно від галузі.",
  "faq.items.contract.q": "Чи є контракт або довгострокові зобов'язання?",
  "faq.items.contract.a":
    "Ні. Тарифи помісячні — скасуйте будь-коли.",

  "features.title": "Усе необхідне для роботи",
  "features.quotes.title": "Кошториси за хвилини",
  "features.quotes.body":
    "Формуйте ціни з власного каталогу, додавайте фото та надсилайте кошторис, який клієнт затвердить із телефона.",
  "features.invoices.title": "Рахунки, які оплачують",
  "features.invoices.body":
    "Перетворіть затверджений кошторис на рахунок одним кліком, приймайте оплату карткою та відстежуйте заборгованість.",
  "features.scheduling.title": "Надійне планування",
  "features.scheduling.body":
    "Плануйте роботи, призначайте бригади та дозвольте клієнтам обирати час із вашої реальної доступності.",
  "features.followups.title": "Автоматичні нагадування",
  "features.followups.body":
    "Кошториси без відповіді та прострочені рахунки нагадують про себе самі — вашими словами.",

  "pricing.title": "Прості та прозорі ціни",
  "pricing.subtitle":
    "Кожен тариф включає кошториси, виставлення рахунків і планування. Оберіть той, що відповідає розміру вашої команди.",
  "pricing.month": "/місяць",
  "pricing.cta": "Почати безкоштовно",
  "pricing.empty":
    "Тарифи ще формуються — завітайте пізніше або зв'яжіться з нами щодо умов раннього доступу.",

  "contact.title": "Зв'яжіться з нами",
  "contact.subtitle":
    "Питання про продукт, ціни або перенесення даних.",
  "contact.name": "Ваше ім'я",
  "contact.email": "Електронна пошта",
  "contact.message": "Повідомлення",
  "contact.send": "Надіслати",
  "contact.sending": "Надсилання…",
  "contact.sent": "Дякуємо — ми скоро відповімо.",
  "contact.error": "Щось пішло не так. Спробуйте ще раз або напишіть нам напряму.",

  "booking.work.serviceLabel": "Який це вид робіт?",
  "booking.work.serviceUnsure": "Ще не знаю",
  "booking.work.notesLabel": "Що ще нам варто знати?",
  "booking.work.notesPlaceholder":
    "Що потрібно зробити, приблизний обсяг, будь-що незвичне…",
  "booking.work.notesHint": "Необов'язково — так ми приїдемо підготовленими.",
  "booking.mode.howTitle": "Як вам зручніше зустрітися?",
  "booking.mode.whereTitle": "Куди нам приїхати?",
  "booking.mode.addressHint": "Потрібна для виїзду на місце — і дозволяє приховати час, коли ми не встигли б приїхати.",
  "booking.mode.addressHintPlain": "Потрібна для виїзду на місце.",
  "booking.mode.travelChecking": "Перевіряємо, на який час ми встигнемо за цією адресою…",
  "booking.mode.travelApplied": "Показано час, коли ми встигнемо приїхати за адресою {address}.",
  "booking.mode.travelNotFound": "Ми не знайшли цю адресу на мапі, тому показано весь час. Перевірте її перед бронюванням.",
  "booking.mode.timeUnreachable": "Цей час не підходить для цієї адреси — ми не встигли б приїхати вчасно.",
  "booking.mode.pickAnotherTime": "Вибрати інший час",
  "booking.mode.phoneToRing": "Номер телефону для дзвінка",
  "booking.mode.phoneHint": "Ми зателефонуємо на цей номер у вибраний час.",
  "booking.mode.feeWord": "плата за бронювання",

  "footer.product": "Продукт",
  "footer.company": "Компанія",
  "footer.legal": "Правова інформація",
  "footer.privacy": "Конфіденційність",
  "footer.terms": "Умови",
  "footer.security": "Безпека",
  "footer.rights": "Усі права захищено.",
  "footer.tagline":
    "Універсальна платформа для підрядників і послуг для дому — кошториси, планування, рахунки та оплати в одному місці.",
  "footer.links.help": "Довідковий центр",
  "footer.links.faq": "Часті запитання",
  "footer.links.blog": "Блог",
  "footer.links.contact": "Зв'язатися з нами",
  "footer.links.about": "Про нас",
  "footer.links.careers": "Кар'єра",
  "footer.links.privacy": "Політика конфіденційності",
  "footer.links.terms": "Умови використання",
  "footer.links.security": "Безпека",

  "theme.label": "Тема",
  "theme.light": "Світла",
  "theme.dark": "Темна",
  "theme.system": "Як у системі",

  "pricingPage.title": "Прості та прозорі ціни",
  "pricingPage.subtitle":
    "Кожен тариф включає кошториси, виставлення рахунків і планування. Оберіть тариф за розміром вашої команди.",
  "pricingPage.perMonth": "/місяць",
  "pricingPage.currencyNote":
    "Усі ціни вказано в {currency}. Валюта оплати визначається країною, яку ви обираєте під час реєстрації.",
  "pricingPage.taxNote": "Плюс відповідні податки.",
  "pricingPage.processingFees": "Приймання платежів: оплата карткою коштує {card} за транзакцію, банківський дебет у Канаді — {debit}; утримується з кожного платежу до надходження на ваш рахунок, ніколи не виставляється окремо, без щомісячної плати за платежі.",
  "pricingPage.videoPosts": "Відеодописи: {included} на місяць входять у кожен тариф. Відеопакет коштує {price}/місяць і дає ще до {videos} — кожне відео до {length}, і одне відео рахується один раз в Instagram, Facebook і TikTok.",
  "pricingPage.emptyTitle":
    "Тарифи ще узгоджуються — завітайте трохи пізніше.",
  "pricingPage.emptyCta": "Запитайте нас про ціни раннього доступу",

  "notFound.title": "Ми не можемо знайти цю сторінку",
  "notFound.body":
    "Можливо, посилання пошкоджене або сторінку перенесено. SMS обрізають довгі посилання частіше, ніж здається — перевірте, чи маєте повну адресу.",
  "notFound.home": "На головну",

  "common.loading": "Завантаження…",
  "common.learnMore": "Дізнатися більше",
  "common.getStarted": "Почати",
  "common.back": "Назад",

  // ── Feature names, from lib/marketing/featureMatrix.js ──────────────────
  //
  // Trade terms, not software words. Where the trade has its own word in this
  // language it is used in preference to a translation of the English one.
  // Where the trade genuinely says the English word, the loanword stays and
  // scripts/check-feature-labels.mjs carries the exemption with a reason, so
  // an untranslated line cannot hide behind that argument.
  "feature.leads.name": "Облік запитів",
  "feature.leads.summary":
    "Усі звернення в одному списку, від гарячих до холодних, і в один клік перетворюються на кошторис.",
  "feature.lead_form.name": "Форма запиту для вашого сайту",
  "feature.lead_form.summary":
    "Форму можна поставити на будь-який сайт; відповіді потрапляють у ваш список запитів, а не на пошту.",
  "feature.quotes.name": "Кошториси",
  "feature.quotes.summary":
    "Складіть кошторис за власними розцінками, згрупуйте його за кімнатами чи розділами та додайте фото.",
  "feature.priced_options.name": "Варіанти: базовий, кращий, найкращий",
  "feature.priced_options.summary":
    "Надішліть одну роботу за трьома цінами й дайте клієнту обрати той, який він хоче.",
  "feature.quote_send.name": "Надсилання кошторису поштою",
  "feature.quote_send.summary":
    "Одна кнопка надсилає кошторис з вашої адреси, з PDF у вкладенні, мовою клієнта.",
  "feature.quote_pdf.name": "PDF кошторису у ваших кольорах",
  "feature.quote_pdf.summary":
    "PDF із вашим логотипом і фірмовим кольором — ніде не написано FieldQuo.",
  "feature.online_approval.name": "Клієнт погоджує й підписує онлайн",
  "feature.online_approval.summary":
    "Клієнт відкриває посилання, обирає додатки, підписує — і робота почалася, без друку й телефонних наздоганянь.",
  "feature.ai_quote_review.name": "Перевірка кошторису зі ШІ",
  "feature.ai_quote_review.summary":
    "Перед відправленням: що ви забули, як ціна виглядає поруч із виграними, і чіткіші формулювання.",
  "feature.add_on_upsell.name": "Пропоновані доповнення",
  "feature.add_on_upsell.summary":
    "Необов'язкові позиції внизу кошторису, з цінами з вашої історії, які клієнт може позначити.",
  "feature.follow_ups.name": "Автоматичні нагадування",
  "feature.follow_ups.summary":
    "Кошторис, на який мовчать, нагадує про себе за вашим графіком, вашими словами, без вашої участі.",
  "feature.voice_receptionist.name": "ШІ-адміністратор на телефоні",
  "feature.voice_receptionist.summary":
    "Відповідає на дзвінок, коли ви на драбині, записує деталі, бронює візит і залишає вам запис розмови.",
  "feature.voice_callbacks.name": "Дзвінки-підтвердження",
  "feature.voice_callbacks.summary":
    "Помічник телефонує наперед, щоб підтвердити завтрашні зустрічі, і ви не втрачаєте ранок на тих, хто не прийшов.",
  "feature.call_to_quote.name": "Кошторис із розмови",
  "feature.call_to_quote.summary":
    "Те, що описав той, хто дзвонив, повертається чернеткою кошторису — відкрийте, виправте, надішліть.",
  "feature.booking_page.name": "Сторінка онлайн-бронювання",
  "feature.booking_page.summary":
    "Клієнти обирають час із вашої реальної доступності, з урахуванням дороги та вікна прибуття.",
  "feature.booking_deposit.name": "Завдаток за бронювання часу",
  "feature.booking_deposit.summary":
    "Візьміть плату за виїзд під час бронювання і зарахуйте її в рахунок, коли робота піде.",
  "feature.website_builder.name": "Власний сайт",
  "feature.website_builder.summary":
    "Сайт, написаний з того, що ви вже розповіли, на вашій власній адресі, який можна редагувати блок за блоком.",
  "feature.instant_quotes.name": "Миттєвий онлайн-розрахунок",
  "feature.instant_quotes.summary":
    "Відвідувач відповідає на кілька запитань і одразу отримує діапазон ціни за вашими розцінками.",
  "feature.self_quote.name": "Клієнт сам оцінює свою роботу",
  "feature.self_quote.summary":
    "Публічна форма, де власник описує роботу й додає фото; вона приходить як уже розпочатий кошторис.",
  "feature.kitchen_designer.name": "Конструктор кухонь і шаф",
  "feature.kitchen_designer.summary":
    "Накресліть ряд, оберіть оздоблення — і ціни на шафи та план потрапляють просто в кошторис.",
  "feature.paint_takeoff.name": "Малярні роботи за нормою виробітку",
  "feature.paint_takeoff.summary":
    "Виміряйте кімнату або фасад, оберіть основу — і кошторис порахує години за вашими нормами та галони за витратою фарби.",
  "feature.aerial_measure.name": "Заміри з висоти",
  "feature.aerial_measure.summary":
    "Введіть адресу й отримайте площу та ухил даху або обведіть під'їзд чи терасу, не виїжджаючи на місце.",
  "feature.funnels.name": "Воронки запитів",
  "feature.funnels.summary":
    "Багатокрокові сторінки під оголошення чи флаєр, із цифрами про те, де люди відпадають.",
  "feature.email_campaigns.name": "Розсилки поштою",
  "feature.email_campaigns.summary":
    "Напишіть один раз, надішліть своєму списку клієнтів з власної адреси й побачте, до кого дійшло.",
  "feature.door_hanger_routes.name": "Маршрути роздачі листівок",
  "feature.door_hanger_routes.summary":
    "Сплануйте вулиці, розподіліть їх і відмічайте зупинки, поки бригада обходить район.",
  "feature.review_requests.name": "Запити на відгук",
  "feature.review_requests.summary":
    "Коли роботу позначено як завершену, клієнт отримує одне ввічливе прохання залишити відгук.",
  "feature.testimonials.name": "Відгуки на вашому сайті",
  "feature.testimonials.summary":
    "Збирайте те, що сказали клієнти, і показуйте це на сайті та в кошторисах.",
  "feature.referrals.name": "Порекомендуйте іншого підрядника",
  "feature.referrals.summary":
    "Маючи тариф, надішліть запрошення; він отримає безкоштовний місяць, коли обере тариф, а ви — коли він почне платити.",
  "feature.embeds.name": "Віджети для вставки",
  "feature.embeds.summary":
    "Вставте один рядок у вже наявний сайт, щоб додати бронювання, форму запиту або відгуки.",
  "feature.bio_link.name": "Одне посилання для всіх профілів",
  "feature.bio_link.summary":
    "Одна фірмова сторінка для Instagram чи наклейки на авто, що веде до всього, що ви пропонуєте.",
  "feature.subcontractor_bids.name": "Субпідрядники",
  "feature.subcontractor_bids.summary":
    "Тримайте компанії, які ви наймаєте, в обліку, ставте їх на роботу за погодженою ціною, записуйте, скільки ви їм платите, з підсумком за рік, і стежте за датами їхніх страховок і довідок.",
  "feature.jobs.name": "Роботи",
  "feature.jobs.summary":
    "Погоджений кошторис стає роботою, на якій уже є обсяг, адреса й документи.",
  "feature.scheduling.name": "Планування та розподіл",
  "feature.scheduling.summary":
    "Ставте візити в календар, призначайте, хто їде, і бачте тиждень усієї бригади одразу.",
  "feature.crew_shifts.name": "Зміни бригади",
  "feature.crew_shifts.summary":
    "Складіть графік на наступний тиждень, опублікуйте — і кожен бачить свої зміни.",
  "feature.hr_compliance.name": "Документи працівників, адаптація та політики",
  "feature.hr_compliance.summary":
    "Файл на кожну особу: посвідчення та ліцензії з нагадуванням про закінчення, чекліст для новачка, політики з підписом на ім'я та огляд відповідності — кому чого бракує.",
  "feature.recurring_jobs.name": "Повторювані роботи",
  "feature.recurring_jobs.summary":
    "Щотижнева, щомісячна або сезонна робота, яка сама повертається в календар.",
  "feature.appointment_reminders.name": "Нагадування про візит",
  "feature.appointment_reminders.summary":
    "Клієнт отримує повідомлення перед вашим приїздом, тож менше зачинених дверей.",
  "feature.client_reschedule.name": "Клієнт сам переносить візит",
  "feature.client_reschedule.summary":
    "Посилання в підтвердженні дозволяє клієнту перенести візит, не телефонуючи вам.",
  "feature.job_costing.name": "Облік витрат по роботі",
  "feature.job_costing.summary":
    "Праця, матеріали й витрати проти ціни в кошторисі — щоб знати, скільки ви справді заробили.",
  "feature.materials.name": "Матеріали на об'єкті",
  "feature.materials.summary":
    "Що пішло на об'єкт, скільки це коштувало і що ще треба купити.",
  "feature.job_photos.name": "Фото до і після",
  "feature.job_photos.summary":
    "Фото, підшиті до роботи, готові піти в кошторис, рахунок або на ваш сайт.",
  "feature.checklists.name": "Чек-листи по роботі",
  "feature.checklists.summary":
    "Список того, що треба зробити на об'єкті, який відмічає той, хто робить.",
  "feature.suggested_tasks.name": "Підказані наступні кроки",
  "feature.suggested_tasks.summary":
    "Робота сама пропонує завдання, які зазвичай потрібні такій роботі, щоб нічого не забулося.",
  "feature.tasks.name": "Список справ",
  "feature.tasks.summary":
    "Усе, що потребує уваги, відсортоване за тим, що болючіше вдарить, якщо це відкласти.",
  "feature.work_areas.name": "Ділянки робіт",
  "feature.work_areas.summary":
    "Розбийте велику роботу на кімнати чи зони й доручіть кожну окремій людині.",
  "feature.time_clock.name": "Відмітка приходу й відходу",
  "feature.time_clock.summary":
    "Бригада відмічається на тій роботі, де вона є, з будь-якого свого телефона.",
  "feature.timesheets.name": "Табелі, які ви затверджуєте",
  "feature.timesheets.summary":
    "Години надходять прив'язані до реальних робіт; ви їх затверджуєте, перш ніж вони стануть зарплатою.",
  "feature.crew_inbox.name": "Скринька бригади",
  "feature.crew_inbox.summary":
    "Бригада надсилає фото й новини на один номер, і вони самі підшиваються до потрібної роботи.",
  "feature.time_off.name": "Відгули та відпустки",
  "feature.time_off.summary":
    "Заявки йдуть потрібному керівнику, залишки накопичуються самі, і календар про це знає.",
  "feature.invoices.name": "Рахунки",
  "feature.invoices.summary":
    "Погоджений кошторис перетворюється на рахунок, схожий на кошторис, бо зроблений із нього.",
  "feature.invoice_send.name": "Надсилання рахунку",
  "feature.invoice_send.summary":
    "Іде поштою з вашої адреси, з посиланням на рахунок і кнопкою оплати всередині.",
  "feature.invoice_changes.name": "Зміни в рахунках зберігаються",
  "feature.invoice_changes.summary":
    "Виправте виставлений рахунок — старий залишається, тож питання про домовлене не виникає.",
  "feature.card_payments.name": "Оплата карткою",
  "feature.card_payments.summary":
    "Клієнт платить із телефона, і гроші йдуть на ваш рахунок, а не на наш.",
  "feature.offline_payment_methods.name": "Усі інші способи отримати оплату",
  "feature.offline_payment_methods.summary":
    "Переказ Interac, чек, готівка — Zelle, Venmo, Cash App і чек у США — надруковані в рахунку разом з адресою, куди надсилати.",
  "feature.stripe_connect.name": "Власний рахунок для виплат",
  "feature.stripe_connect.summary":
    "Підключіть банк один раз — і кожна оплата клієнта надходить прямо туди.",
  "feature.financing.name": "Клієнт може платити щомісяця",
  "feature.financing.summary":
    "Увімкніть оплату частинами на етапі оплати — для великих робіт, які власники відкладають.",
  "feature.service_plans.name": "Плани обслуговування",
  "feature.service_plans.summary":
    "Підпишіть клієнта на регулярний план — і картка списується за графіком без ваших нагадувань.",
  "feature.client_portal.name": "Кабінет клієнта",
  "feature.client_portal.summary":
    "Одне посилання, де клієнт бачить свої кошториси, рахунки й залишок боргу.",
  "feature.sales_tax.name": "Податок з продажу за адресою",
  "feature.sales_tax.summary":
    "Налаштуйте ставки один раз — і в документ потрапляє та, що діє за місцем роботи.",
  "feature.dashboard.name": "Панель керування",
  "feature.dashboard.summary":
    "Що виставлено, виграно, заплановано й не сплачено — на одному екрані, станом на цей ранок.",
  "feature.break_even.name": "Ваша точка беззбитковості",
  "feature.break_even.summary":
    "Скільки день має принести, перш ніж ви заробите хоч копійку — з ваших реальних накладних витрат.",
  "feature.benchmark.name": "Як виглядають ваші ціни",
  "feature.benchmark.summary":
    "Де ваші розцінки й відсоток виграних робіт стоять поруч з іншими у вашому ремеслі — без імен, зокрема й вашого.",
  "feature.monthly_digest.name": "Місячний огляд",
  "feature.monthly_digest.summary":
    "Раз на місяць ваші цифри пояснені реченнями, а не графіками.",
  "feature.goals.name": "Ціль по виручці",
  "feature.goals.summary":
    "Поставте ціль на рік і бачте, наскільки ви попереду чи позаду.",
  "feature.expenses.name": "Витрати й накладні",
  "feature.expenses.summary":
    "Записуйте, що витрачаєте, відділяючи те, що належить роботі, від того, що належить бізнесу.",
  "feature.marketing_spend.name": "Скільки варта ваша реклама",
  "feature.marketing_spend.summary":
    "Записуйте витрати по каналах — з автоматичним імпортом із Meta Ads — і бачте усереднену вартість ліда по всьому, що ви робите, щоб отримати роботу.",
  "feature.marketing_spend.limits":
    "Вартість ліда по кампаніях охоплює лідів, що прийшли через лід-форму Meta. Усі інші канали — і власник, який побачив рекламу й зателефонував, — і далі усереднюються по всьому, бо ніщо не пов'язує ті витрати з тим лідом.",
  "feature.payroll.name": "Зарплата",
  "feature.payroll.summary":
    "Затверджені години стають нарахуванням із розрахунковим листком у PDF на кожну людину, який можна віддати.",
  "feature.contractor_payouts.name": "Виплати підрядникам із застосунку",
  "feature.contractor_payouts.summary":
    "Затверджені години людини з вашого складу, позначеної підрядником, ідуть реальним переказом на її банківський рахунок.",
  "feature.price_book.name": "Ваш прайс-лист",
  "feature.price_book.summary":
    "Ваші послуги та розцінки в одному місці, імпортовані з таблиці замість повторного набору.",
  "feature.material_costs.name": "Вартість матеріалів і норми витрат",
  "feature.material_costs.summary":
    "Скільки вам коштує літр фарби чи лист фанери, і скільки з'їдає робота такого розміру.",
  "feature.team_access.name": "Ролі та доступи команди",
  "feature.team_access.summary":
    "Вирішуйте по кожному пункту, що кожна людина бачить і змінює — і це тримається на сервері, а не лише на екрані.",
  "feature.white_label.name": "Усе під вашим іменем",
  "feature.white_label.summary":
    "Ваш логотип і ваш колір на кожному кошторисі, рахунку, сторінці й листі, які бачить власник.",
  "feature.own_email_domain.name": "Листи з вашої власної адреси",
  "feature.own_email_domain.summary":
    "Підтвердіть домен один раз — і все йде від вас, а не зі спільної адреси.",
  "feature.quote_email_wording.name": "Власний супровідний лист",
  "feature.quote_email_wording.summary":
    "Змініть текст листа з кошторисом, розділ за розділом; він залишається мовою, якою написано кошторис.",
  "feature.document_layouts.name": "Власний вигляд кошторису й рахунку",
  "feature.document_layouts.summary":
    "Оберіть, які розділи з'являються на друкованому документі і який вигляд є типовим.",
  "feature.contract_terms.name": "Ваші умови на кожному документі",
  "feature.contract_terms.summary":
    "Умови оплати й текст договору самі додаються до того, що ви надсилаєте.",
  "feature.languages.name": "Мова вашого клієнта",
  "feature.languages.summary":
    "Надсилайте кошторис мовою, якою говорить клієнт; підписаний документ зберігає ті слова, з якими його підписали.",
  "feature.ai_copilot.name": "Запитайте FieldQuo AI",
  "feature.ai_copilot.summary":
    "Поставте запитання про власний бізнес звичайними словами й отримайте відповідь із ваших же цифр.",
  "feature.activity_log.name": "Хто що змінив",
  "feature.activity_log.summary":
    "Безперервний запис кожного надсилання, правки й погодження, з іменем і часом.",
  "feature.clients.name": "Список клієнтів",
  "feature.clients.summary":
    "Кожен клієнт, його об'єкти та історія, імпортовані звідти, де вони зараз.",

  "feature.priced_options.limits": "Логіку цін реалізовано, і три кошториси можна створити у фоновому режимі, але екрана для цього ще немає — сьогодні ви складали б усі три самотужки. Запитайте нас, перш ніж купувати заради цієї функції.",
  "footer.links.glossary": "Глосарій",
  "resources.glossary.description": "Прості пояснення термінів, які трапляються в кошторисах, договорах і повідомленнях про заставу.",

  // The sign-in / sign-up side panel. It asked for these keys from the day it
  // was written and no catalogue ever defined them, so t() fell through to the
  // English fallback beside each one — a Spanish form with an English panel
  // next to it, which is the first thing a new contractor sees.
  "auth.aside.login.heading": "Усе, на чому тримається ваш день",
  "auth.aside.login.point1": "Складіть кошторис прямо на об'єкті й надішліть його ще до того, як виїдете з подвір'я.",
  "auth.aside.login.point2": "Запишіть візит, ведіть години та матеріали й виставляйте рахунок за тим, скільки робота справді забрала.",
  "auth.aside.login.point3": "Приймайте оплату онлайн — з вашим логотипом на рахунку та вашим іменем у полі відправника.",
  "auth.aside.login.newHere": "Уперше тут? Створити компанію — це кілька хвилин, а перші 14 днів безкоштовні.",
  "auth.aside.login.newHereCta": "Почати 14 безкоштовних днів",
  "auth.aside.signup.heading": "Що ви зараз налаштовуєте",
  "auth.aside.signup.point1": "Кошториси та рахунки з вашим логотипом і вашим фірмовим кольором. Ніде, де бачить клієнт, нас не згадано.",
  "auth.aside.signup.point2": "Роботи, візити, години та матеріали, зіставлені з кошторисом, щоб ви знали, скільки заробила кожна.",
  "auth.aside.signup.point3": "Сторінка запису, вебсайт і оплата онлайн — усе вказує на той самий календар.",
  "auth.aside.signup.billing": "{trial}. Сьогодні без картки й без тарифу — ви обираєте тариф у застосунку до кінця 14 безкоштовних днів, і до того нічого не списується.",
  "auth.aside.trades": "Створено для {count} ремесел — від малярних робіт до покрівлі.",
};

const pa = {
  "nav.features": "ਵਿਸ਼ੇਸ਼ਤਾਵਾਂ",
  "nav.product": "ਉਤਪਾਦ",
  "nav.pricing": "ਕੀਮਤਾਂ",
  "pricing.group.winning": "ਕੰਮ ਜਿੱਤਣਾ",
  "pricing.group.doing": "ਕੰਮ ਕਰਨਾ",
  "pricing.group.paid": "ਭੁਗਤਾਨ ਲੈਣਾ",
  "pricing.group.running": "ਕਾਰੋਬਾਰ ਚਲਾਉਣਾ",
  "pricing.includedTitle": "ਇਹ ਸਭ ਹਰ ਪਲਾਨ ਵਿੱਚ ਹੈ",
  "pricing.includedBody": "ਕੋਈ ਪੱਧਰ ਨਹੀਂ ਜੋ ਜੌਬ ਕੌਸਟਿੰਗ ਖੋਲ੍ਹੇ, AI ਲਈ ਕੋਈ ਅੱਪਗ੍ਰੇਡ ਨਹੀਂ, ਭੁਗਤਾਨ ਲੈਣ ਲਈ ਕੋਈ ਵਾਧੂ ਨਹੀਂ। ਪਲਾਨ ਸਿਰਫ਼ ਇਸ ਗੱਲ ਵਿੱਚ ਵੱਖਰੇ ਹਨ ਕਿ ਕਿੰਨੇ ਲੋਕ ਕੰਮ ਕਰਦੇ ਹਨ।",
  "pricing.includedMore": "ਇਹ ਛੋਟੀ ਸੂਚੀ ਹੈ। FieldQuo ਜੋ ਕੁਝ ਕਰਦਾ ਹੈ ਸਭ ਵੇਖੋ →",
  "nav.allFeatures": "ਸਾਰੀਆਂ ਸਹੂਲਤਾਂ",
  "nav.compare": "ਤੁਲਨਾ ਕਰੋ",
  "nav.savings": "ਬੱਚਤ",
  "nav.glossary": "ਕਿੱਤੇ ਦਾ ਸ਼ਬਦਕੋਸ਼",
  "product.allFeatures.label": "ਸਾਰੀਆਂ ਸਹੂਲਤਾਂ",
  "product.allFeatures.desc": "FieldQuo ਦਾ ਹਰ ਹਿੱਸਾ, ਅਤੇ ਇਹ ਤੁਹਾਡੇ ਲਈ ਕੀ ਕਰਦਾ ਹੈ",
  "product.compare.label": "ਤੁਲਨਾ ਕਰੋ",
  "product.compare.desc": "Jobber, Housecall Pro, ServiceTitan ਅਤੇ Projul ਦੇ ਮੁਕਾਬਲੇ FieldQuo",
  "nav.industries": "ਉਦਯੋਗ",
  "nav.resources": "ਸਰੋਤ",
  "nav.contact": "ਸੰਪਰਕ",
  "nav.login": "ਲੌਗ ਇਨ",
  "nav.signup": "ਮੁਫ਼ਤ ਅਜ਼ਮਾਇਸ਼",
  "nav.dashboard": "ਡੈਸ਼ਬੋਰਡ 'ਤੇ ਜਾਓ",

  "product.quoting.label": "ਕੋਟ ਅਤੇ ਇਨਵੌਇਸਿੰਗ",
  "product.quoting.description":
    "ਮਿੰਟਾਂ ਵਿੱਚ ਪੇਸ਼ੇਵਰ ਕੋਟ ਬਣਾਓ ਅਤੇ ਭੇਜੋ",
  "product.scheduling.label": "ਸ਼ਡਿਊਲਿੰਗ ਅਤੇ ਡਿਸਪੈਚ",
  "product.scheduling.description":
    "ਆਨਲਾਈਨ ਬੁਕਿੰਗ, ਮੁਲਾਕਾਤਾਂ ਅਤੇ ਕੰਮ ਦੀ ਵੰਡ",
  "product.team.label": "ਟੀਮ ਅਤੇ ਪੇਰੋਲ",
  "product.team.description":
    "ਟਾਈਮਸ਼ੀਟਾਂ, ਠੇਕੇਦਾਰਾਂ ਦੀ ਅਦਾਇਗੀ, ਭੂਮਿਕਾ ਅਨੁਸਾਰ ਪਹੁੰਚ",
  "product.analytics.label": "ਵਿਸ਼ਲੇਸ਼ਣ ਅਤੇ AI",
  "product.analytics.description":
    "ਆਪਣੇ ਅੰਕੜੇ ਜਾਣੋ — ਅਤੇ ਉਨ੍ਹਾਂ ਨਾਲ ਕੀ ਕਰਨਾ ਹੈ",

  "hero.title": "ਫ਼ੀਲਡ ਸਰਵਿਸ ਟੀਮਾਂ ਲਈ ਕੋਟ, ਇਨਵੌਇਸ ਅਤੇ ਸ਼ਡਿਊਲਿੰਗ",
  "hero.subtitle":
    "ਮੌਕੇ 'ਤੇ ਕੋਟ ਬਣਾਓ, ਜਾਣ ਤੋਂ ਪਹਿਲਾਂ ਭੇਜੋ, ਅਤੇ ਕਿਸੇ ਦੇ ਪਿੱਛੇ ਪਏ ਬਿਨਾਂ ਭੁਗਤਾਨ ਲਵੋ।",
  "hero.cta": "ਮੁਫ਼ਤ ਅਜ਼ਮਾਇਸ਼ ਸ਼ੁਰੂ ਕਰੋ",
  "home.closing.title": "ਆਪਣਾ ਪਹਿਲਾ ਕੋਟ ਭੇਜਣ ਲਈ ਤਿਆਰ ਹੋ?",
  "hero.ctaSecondary": "ਇਹ ਕਿਵੇਂ ਕੰਮ ਕਰਦਾ ਹੈ",
  "hero.emailPlaceholder": "tuhada@tuhadikampani.com",
  "hero.requestDemo": "ਡੈਮੋ ਮੰਗੋ",
  "hero.demo.title": "30-ਮਿੰਟ ਦੀ ਡੈਮੋ ਬੁੱਕ ਕਰੋ",
  "hero.demo.openCta": "ਡੈਮੋ ਜਾਂ ਕਾਲ ਬੈਕ ਬੁੱਕ ਕਰੋ",
  "hero.demo.openHint": "30 ਮਿੰਟ, ਲਾਈਵ, ਬਿਨਾਂ ਸਲਾਈਡਾਂ ਦੇ। ਜਾਂ ਆਪਣਾ ਨੰਬਰ ਛੱਡੋ ਅਤੇ ਅਸੀਂ ਤੁਹਾਨੂੰ ਕਾਲ ਕਰਾਂਗੇ।",
  "hero.demo.close": "ਬੰਦ ਕਰੋ",
  "hero.demo.modeSlot": "ਸਮਾਂ ਚੁਣੋ",
  "hero.demo.modeCallback": "ਮੈਨੂੰ ਕਾਲ ਕਰੋ",
  "hero.demo.phone": "ਫ਼ੋਨ ਨੰਬਰ",
  "hero.demo.whenBest": "ਤੁਹਾਡੇ ਤੱਕ ਪਹੁੰਚਣ ਦਾ ਵਧੀਆ ਸਮਾਂ (ਵਿਕਲਪਿਕ)",
  "hero.demo.requestCallback": "ਕਾਲ ਬੈਕ ਦੀ ਬੇਨਤੀ ਕਰੋ",
  "hero.demo.callbackSent": "ਸਮਝ ਗਏ — ਅਸੀਂ ਜਲਦੀ ਹੀ ਕਾਲ ਕਰਾਂਗੇ।",
  "hero.demo.callbackBody": "ਅਸੀਂ {phone} 'ਤੇ ਕਾਲ ਕਰਾਂਗੇ। ਜੇ ਸੰਪਰਕ ਨਾ ਹੋਇਆ, ਅਸੀਂ {email} 'ਤੇ ਈਮੇਲ ਕਰਾਂਗੇ।",
  "hero.demo.subtitle": "ਇੱਕ ਸਮਾਂ ਚੁਣੋ ਅਤੇ ਅਸੀਂ ਤੁਹਾਨੂੰ FieldQuo ਲਾਈਵ ਦਿਖਾਵਾਂਗੇ।",
  "hero.demo.loading": "ਸਮੇਂ ਲੋਡ ਹੋ ਰਹੇ ਹਨ…",
  "hero.demo.noSlots": "ਇਸ ਵੇਲੇ ਕੋਈ ਖਾਲੀ ਸਮਾਂ ਨਹੀਂ — hello@fieldquo.com 'ਤੇ ਈਮੇਲ ਕਰੋ ਅਤੇ ਅਸੀਂ ਪ੍ਰਬੰਧ ਕਰਾਂਗੇ।",
  "hero.demo.name": "ਤੁਹਾਡਾ ਨਾਂ",
  "hero.demo.email": "ਕੰਮ ਦੀ ਈਮੇਲ",
  "hero.demo.company": "ਕੰਪਨੀ (ਵਿਕਲਪਿਕ)",
  "hero.demo.pickSlot": "ਉੱਪਰ ਇੱਕ ਸਮਾਂ ਚੁਣੋ",
  "hero.demo.confirmWithTime": "{time} ਪੱਕਾ ਕਰੋ",
  "hero.demo.confirmedTitle": "ਬੁੱਕ ਹੋ ਗਿਆ!",
  "hero.demo.confirmedBody": "ਆਪਣੇ ਕੈਲੰਡਰ ਸੱਦੇ ਲਈ {email} ਵੇਖੋ। {when} ਨੂੰ ਮਿਲਦੇ ਹਾਂ।",
  "hero.demo.genericError": "ਕੁਝ ਗਲਤ ਹੋ ਗਿਆ — ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
  "hero.sending": "ਭੇਜਿਆ ਜਾ ਰਿਹਾ ਹੈ…",
  "hero.demoThanks":
    "ਧੰਨਵਾਦ — ਅਸੀਂ ਤੁਹਾਡਾ ਡੈਮੋ ਤੈਅ ਕਰਨ ਲਈ ਜਲਦੀ ਸੰਪਰਕ ਕਰਾਂਗੇ।",
  "hero.tabs.quotes.label": "ਕੋਟ",
  "hero.tabs.quotes.headline":
    "ਘੰਟਿਆਂ ਵਿੱਚ ਨਹੀਂ, ਮਿੰਟਾਂ ਵਿੱਚ ਪੇਸ਼ੇਵਰ ਕੋਟ ਭੇਜੋ",
  "hero.tabs.quotes.body":
    "ਆਪਣੀਆਂ ਕੀਮਤਾਂ, ਸੇਵਾ ਸ਼੍ਰੇਣੀਆਂ ਅਤੇ ਫ਼ੋਟੋਆਂ ਨਾਲ ਕੋਟ ਬਣਾਓ — ਗਾਹਕ ਆਨਲਾਈਨ ਮਨਜ਼ੂਰੀ ਦਿੰਦਾ ਹੈ, ਵਾਰ-ਵਾਰ ਗੱਲਬਾਤ ਦੀ ਲੋੜ ਨਹੀਂ।",
  "hero.tabs.quotes.alt": "ਇੱਕ ਠੇਕੇਦਾਰ ਗਾਹਕ ਦੇ ਘਰ ਦੇ ਬਾਹਰ ਟੈਬਲੇਟ ਉੱਤੇ ਹਵਾਲਾ ਬਣਾ ਰਿਹਾ ਹੈ, ਜਦਕਿ ਉਹ ਇਸਨੂੰ ਆਪਣੇ ਫ਼ੋਨ ਉੱਤੇ ਦੇਖ ਰਹੀ ਹੈ",
  "hero.tabs.scheduling.label": "ਸ਼ਡਿਊਲਿੰਗ",
  "hero.tabs.scheduling.headline":
    "ਗਾਹਕਾਂ ਨੂੰ ਸਿੱਧਾ ਤੁਹਾਡੀ ਵੈੱਬਸਾਈਟ ਤੋਂ ਬੁਕਿੰਗ ਕਰਨ ਦਿਓ",
  "hero.tabs.scheduling.body":
    "ਇੱਕ ਬੁਕਿੰਗ ਪੰਨਾ ਜੋ ਤੁਹਾਡੀ ਅਸਲ ਉਪਲਬਧਤਾ ਦਿਖਾਉਂਦਾ ਹੈ, ਸਹੀ ਟੀਮ ਮੈਂਬਰ ਨੂੰ ਸੌਂਪਦਾ ਹੈ, ਅਤੇ ਆਪਣੇ-ਆਪ ਪੁਸ਼ਟੀ ਕਰਦਾ ਹੈ।",
  "hero.tabs.scheduling.alt": "ਇੱਕ ਗਾਹਕ ਆਪਣੇ ਫ਼ੋਨ ਉੱਤੇ ਠੇਕੇਦਾਰ ਦੇ ਬੁਕਿੰਗ ਪੰਨੇ ਤੋਂ ਮੁਲਾਕਾਤ ਦਾ ਸਮਾਂ ਚੁਣ ਰਹੀ ਹੈ",
  "hero.tabs.invoicing.label": "ਇਨਵੌਇਸਿੰਗ",
  "hero.tabs.invoicing.headline": "ਕਿਸੇ ਦੇ ਪਿੱਛੇ ਪਏ ਬਿਨਾਂ ਭੁਗਤਾਨ ਲਵੋ",
  "hero.tabs.invoicing.body":
    "ਮਨਜ਼ੂਰ ਕੋਟ ਨੂੰ ਇੱਕ ਕਲਿੱਕ ਵਿੱਚ ਇਨਵੌਇਸ ਬਣਾਓ, ਅਤੇ ਗਾਹਕ ਇਨਬਾਕਸ ਵਿੱਚ ਪਹੁੰਚਦੇ ਹੀ ਆਨਲਾਈਨ ਭੁਗਤਾਨ ਕਰ ਸਕਦਾ ਹੈ।",
  "hero.tabs.invoicing.alt": "ਇੱਕ ਗਾਹਕ ਆਪਣੇ ਫ਼ੋਨ ਉੱਤੇ ਹਵਾਲਾ ਪੜ੍ਹ ਰਿਹਾ ਹੈ, ਹੇਠਾਂ ਮਨਜ਼ੂਰੀ ਦਾ ਬਟਨ ਹੈ",
  "hero.tabs.analytics.label": "ਵਿਸ਼ਲੇਸ਼ਣ",
  "hero.tabs.analytics.headline": "ਅੰਦਾਜ਼ਾ ਲਗਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਜਾਣੋ ਕਿ ਕੀ ਵਸੂਲਣਾ ਹੈ",
  "hero.tabs.analytics.body":
    "ਆਪਣਾ ਅਸਲ ਖਰਚਾ, ਹਰ ਕੰਮ ਲਈ ਘੱਟੋ-ਘੱਟ ਕੀਮਤ, ਅਤੇ ਆਪਣੇ ਖੇਤਰ ਦੀਆਂ ਹੋਰ ਦੁਕਾਨਾਂ ਨਾਲ ਤੁਲਨਾ ਵੇਖੋ।",
  "hero.tabs.analytics.alt": "ਇੱਕ ਡੈਸ਼ਬੋਰਡ ਜੋ ਪ੍ਰਤੀ ਕੰਮ ਲਾਗਤ, ਘੱਟੋ-ਘੱਟ ਕੀਮਤ ਅਤੇ ਤੁਹਾਡੀਆਂ ਔਸਤ ਕੀਮਤਾਂ ਦੀ ਤੁਲਨਾ ਦਿਖਾਉਂਦਾ ਹੈ",

  "features.everything": "ਤੁਹਾਡੇ ਕਾਰੋਬਾਰ ਲਈ ਲੋੜੀਂਦਾ ਸਭ ਕੁਝ, ਇੱਕੋ ਥਾਂ",
  "features.anyTrade": "ਹਰ ਕਿੱਤੇ ਲਈ ਬਣਾਇਆ ਗਿਆ",

  "ai.badge": "AI ਸਹਾਇਕ",
  "ai.title": "ਆਪਣੇ ਕਾਰੋਬਾਰ ਤੋਂ ਸਵਾਲ ਪੁੱਛੋ, ਅਸਲ ਜਵਾਬ ਪਾਓ",
  "ai.body":
    "ਸਹਾਇਕ ਤੁਹਾਡੇ ਆਪਣੇ ਕੋਟ, ਇਨਵੌਇਸ ਅਤੇ ਖਰਚੇ ਪੜ੍ਹਦਾ ਹੈ — ਆਮ ਸਲਾਹ ਨਹੀਂ ਦਿੰਦਾ। ਪੁੱਛੋ ਕਿ ਇਸ ਮਹੀਨੇ ਕਿੰਨੇ ਕੋਟ ਮਨਜ਼ੂਰ ਹੋਏ, ਜਾਂ ਪਿਛਲੇ ਮਹੀਨੇ ਸਮੱਗਰੀ ਸਸਤੀ ਸੀ ਜਾਂ ਨਹੀਂ — ਅਤੇ ਆਪਣੇ ਅਸਲ ਅੰਕੜਿਆਂ 'ਤੇ ਆਧਾਰਿਤ ਜਵਾਬ ਪਾਓ।",
  "ai.samples.pricing":
    "\"ਕੀ ਮੈਂ ਪਿਛਲੀ ਤਿਮਾਹੀ ਦੇ ਮੁਕਾਬਲੇ ਬਹੁਤ ਘੱਟ ਕੀਮਤ ਲੈ ਰਿਹਾ ਹਾਂ?\"",
  "ai.samples.topClients":
    "\"ਇਸ ਸਾਲ ਕਿਹੜੇ ਗਾਹਕਾਂ ਨੇ ਸਭ ਤੋਂ ਵੱਧ ਭੁਗਤਾਨ ਕੀਤਾ?\"",
  "ai.samples.materials":
    "\"ਕੀ ਮੈਨੂੰ ਹੁਣ ਕੋਈ ਸਮੱਗਰੀ ਸਟਾਕ ਕਰਨੀ ਚਾਹੀਦੀ ਹੈ?\"",
  "ai.chat.question": "ਇਸ ਮਹੀਨੇ ਮੇਰੇ ਕਿੰਨੇ ਕੋਟ ਮਨਜ਼ੂਰ ਹੋਏ?",
  "ai.chat.answer":
    "ਤੁਸੀਂ 14 ਕੋਟ ਭੇਜੇ ਅਤੇ 6 ਮਨਜ਼ੂਰ ਹੋਏ — 43% ਦਰ, ਪਿਛਲੇ ਮਹੀਨੇ ਦੇ 31% ਤੋਂ ਵੱਧ। ਤੁਹਾਡੇ ਪੇਂਟਿੰਗ ਕੋਟ ਸਭ ਤੋਂ ਵਧੀਆ ਚੱਲ ਰਹੇ ਹਨ।",

  "resources.title": "ਮੁਫ਼ਤ ਸਰੋਤ",
  "resources.help.description":
    "FieldQuo ਸੈੱਟਅੱਪ ਅਤੇ ਵਰਤੋਂ ਲਈ ਗਾਈਡਾਂ",
  "resources.faq.description": "ਆਮ ਸਵਾਲਾਂ ਦੇ ਤੇਜ਼ ਜਵਾਬ",
  "resources.contact.description": "ਕਿਸੇ ਅਸਲ ਵਿਅਕਤੀ ਨਾਲ ਗੱਲ ਕਰੋ",

  "pricing.popular": "ਸਭ ਤੋਂ ਪ੍ਰਸਿੱਧ",
  "pricing.selected": "ਚੁਣਿਆ ਗਿਆ",
  "pricing.firstMonth": "ਪਹਿਲੇ 14 ਦਿਨ",
  "pricing.free": "ਮੁਫ਼ਤ",
  "pricing.then": "ਫਿਰ",
  "pricing.perMonthShort": "/ਮਹੀਨਾ",
  "pricing.seatsUnlimited": "ਅਸੀਮਤ ਕਰਮਚਾਰੀ ਖਾਤੇ",
  "pricing.seatsOne": "1 ਕਰਮਚਾਰੀ ਖਾਤਾ",
  "pricing.seatsMany": "{count} ਕਰਮਚਾਰੀ ਖਾਤੇ",
  "pricing.rbacSeats": "1 ਮੁੱਖ ਖਾਤਾ + {count} ਭੂਮਿਕਾ-ਆਧਾਰਿਤ ਪਹੁੰਚਾਂ",
  "pricing.crewIncluded": "{count} ਕਰੂ ਮੈਂਬਰ ਸ਼ਾਮਲ — ਮੁਫ਼ਤ",
  "pricing.custom.title": "ਹੋਰ ਲੋਕ ਚਾਹੀਦੇ ਹਨ? ਆਪਣਾ ਕਸਟਮ ਪਲਾਨ ਬਣਾਓ।",
  "pricing.custom.body": "{baseSeats} ਸੀਟਾਂ ਤੋਂ ਵੱਧ, ਜਿੰਨੀਆਂ ਚਾਹੀਦੀਆਂ ਹਨ ਜੋੜੋ। ਹਰ ਜੋੜੀ ਸੀਟ ਨਾਲ ਇੱਕ ਕਰੂ ਮੈਂਬਰ ਆਉਂਦਾ ਹੈ, {seatPrice} ਪ੍ਰਤੀ ਸੀਟ ਪ੍ਰਤੀ ਮਹੀਨਾ — ਉੱਪਰ ਵਾਲੀ ਪੌੜੀ ਵਾਂਗ ਹੀ ਕਦਮ।",
  "pricing.custom.seats": "ਸੀਟਾਂ",
  "pricing.custom.quickPicks": "ਤੇਜ਼ ਚੋਣ",
  "pricing.custom.fewer": "ਇੱਕ ਸੀਟ ਘੱਟ",
  "pricing.custom.more": "ਇੱਕ ਸੀਟ ਵੱਧ",
  "pricing.custom.cap": "{maxSeats} ਸੀਟਾਂ ਅਤੇ {maxCrew} ਕਰੂ ਤੱਕ — ਕੁੱਲ {maxPeople} ਲੋਕ। ਇਸ ਤੋਂ ਵੱਡੇ?",
  "pricing.custom.contact": "ਸਾਡੇ ਨਾਲ ਸੰਪਰਕ ਕਰੋ",
  "pricing.custom.annual": "ਜਾਂ {amount} ਪ੍ਰਤੀ ਸਾਲ, ਸਾਲਾਨਾ ਬਿਲ",
  "pricing.annualDeal.payMonths": "{paid} ਮਹੀਨਿਆਂ ਦੀ ਕੀਮਤ 'ਤੇ 12 ਮਹੀਨੇ (ਮਹੀਨਾਵਾਰ ਨਾਲੋਂ {saves} ਦੀ ਬੱਚਤ)",
  "pricing.annualDeal.payOneMonth": "1 ਮਹੀਨੇ ਦੀ ਕੀਮਤ 'ਤੇ 12 ਮਹੀਨੇ (ਮਹੀਨਾਵਾਰ ਨਾਲੋਂ {saves} ਦੀ ਬੱਚਤ)",
  "pricing.annualDeal.saves": "12 ਮਹੀਨਾਵਾਰ ਭੁਗਤਾਨਾਂ ਨਾਲੋਂ {saves} ({percent}%) ਦੀ ਬੱਚਤ",
  "pricing.annualDeal.noDiscount": "ਕੋਈ ਸਾਲਾਨਾ ਛੋਟ ਨਹੀਂ — 12 ਮਹੀਨਾਵਾਰ ਭੁਗਤਾਨਾਂ ਦੇ ਬਰਾਬਰ",
  "pricing.annualDeal.costsMore": "ਕੋਈ ਸਾਲਾਨਾ ਛੋਟ ਨਹੀਂ — 12 ਮਹੀਨਾਵਾਰ ਭੁਗਤਾਨਾਂ ਨਾਲੋਂ {extra} ਵੱਧ",
  "pricing.annualDeal.noMonthly": "ਸਿਰਫ਼ ਸਾਲਾਨਾ — ਤੁਲਨਾ ਲਈ ਕੋਈ ਮਹੀਨਾਵਾਰ ਕੀਮਤ ਨਹੀਂ",
  "pricing.annualDeal.none": "ਕੋਈ ਸਾਲਾਨਾ ਵਿਕਲਪ ਨਹੀਂ",
  "pricing.offer.perMonth": "{amount}/ਮਹੀਨਾ",
  "pricing.offer.regularPrice": "ਆਮ ਕੀਮਤ",
  "pricing.offer.billedYearly": "ਸਾਲ ਵਿੱਚ ਇੱਕ ਵਾਰ {amount} ਦਾ ਬਿਲ",
  "pricing.offer.billedYearOne": "ਪਹਿਲੇ ਸਾਲ ਲਈ {amount} ਦਾ ਬਿਲ",
  "pricing.offer.youSaveYear": "ਤੁਸੀਂ ਸਾਲ ਦੇ {amount} ਬਚਾਉਂਦੇ ਹੋ",
  "pricing.offer.youSaveYearOne": "ਤੁਸੀਂ ਪਹਿਲੇ ਸਾਲ ਵਿੱਚ {amount} ਬਚਾਉਂਦੇ ਹੋ",
  "pricing.offer.firstYearThen": "ਪਹਿਲੇ 12 ਮਹੀਨਿਆਂ ਲਈ, ਫਿਰ {amount}/ਸਾਲ",
  "pricing.offer.firstMonthsThen": "ਪਹਿਲੇ {months} ਮਹੀਨਿਆਂ ਲਈ, ਫਿਰ {amount}/ਮਹੀਨਾ",
  "pricing.offer.firstMonthThen": "ਪਹਿਲੇ ਮਹੀਨੇ ਲਈ, ਫਿਰ {amount}/ਮਹੀਨਾ",
  "pricing.offer.endsOn": "ਪੇਸ਼ਕਸ਼ {date} ਨੂੰ ਖਤਮ ਹੁੰਦੀ ਹੈ",
  "pricing.offer.ribbon": "{percent}% ਬਚਾਓ",
  "pricing.offer.tabYear": "1 ਸਾਲ ਦੀ ਵਚਨਬੱਧਤਾ",
  "pricing.offer.tabSave": "{percent}% ਬਚਾਓ",
  "pricing.offer.tabSaveUpTo": "{percent}% ਤੱਕ ਬਚਾਓ",
  "pricing.offer.tabMonthly": "ਮਹੀਨਾਵਾਰ",
  "pricing.offer.withheld": "{label} ਕੀਮਤ ਨਵੇਂ ਪਲਾਨ ਜਾਂ ਤੁਹਾਡੇ ਨਵੀਨੀਕਰਨ ਤੋਂ ਸ਼ੁਰੂ ਹੋਣ ਵਾਲੀ ਤਬਦੀਲੀ 'ਤੇ ਲਾਗੂ ਹੁੰਦੀ ਹੈ — ਅੱਜ ਕੀਤੇ ਸਾਲਾਨਾ ਅੱਪਗ੍ਰੇਡ 'ਤੇ ਨਹੀਂ।",
  "pricing.seatsOneIncluded": "1 ਸੀਟ — ਹਵਾਲੇ, ਕੰਮ ਅਤੇ ਬਿਲਿੰਗ",
  "pricing.seatsManyIncluded": "{count} ਸੀਟਾਂ — ਹਵਾਲੇ, ਕੰਮ ਅਤੇ ਬਿਲਿੰਗ",
  "pricingPage.currencyBasis": "ਕੀਮਤਾਂ ਦਾ ਇੱਕੋ ਸੈੱਟ। ਤੁਹਾਨੂੰ ਕਿਸ ਮੁਦਰਾ ਵਿੱਚ ਬਿੱਲ ਕੀਤਾ ਜਾਵੇਗਾ, ਇਹ ਸਾਈਨ ਅੱਪ ਵੇਲੇ ਦਿੱਤੇ ਕਾਰੋਬਾਰੀ ਪਤੇ ਤੋਂ ਤੈਅ ਹੁੰਦਾ ਹੈ: ਕੈਨੇਡੀਅਨ ਕੰਪਨੀਆਂ ਨੂੰ ਕੈਨੇਡੀਅਨ ਡਾਲਰ ਵਿੱਚ, ਆਸਟ੍ਰੇਲੀਅਨ ਕੰਪਨੀਆਂ ਨੂੰ ਆਸਟ੍ਰੇਲੀਅਨ ਡਾਲਰ ਵਿੱਚ, ਯੂਕੇ ਦੀਆਂ ਕੰਪਨੀਆਂ ਨੂੰ ਬ੍ਰਿਟਿਸ਼ ਪੌਂਡ ਵਿੱਚ, ਯੂਰਪੀ ਸੰਘ ਦੀਆਂ ਕੰਪਨੀਆਂ ਨੂੰ ਯੂਰੋ ਵਿੱਚ, ਅਤੇ ਬਾਕੀ ਹਰ ਥਾਂ ਦੀਆਂ ਕੰਪਨੀਆਂ ਨੂੰ ਅਮਰੀਕੀ ਡਾਲਰ ਵਿੱਚ — ਰਕਮ ਓਹੀ ਰਹਿੰਦੀ ਹੈ, ਕੋਈ ਬਦਲੀ ਨਹੀਂ।",
  "pricingPage.currencyPicker": "ਕੀਮਤਾਂ ਇਸ ਵਿੱਚ ਦਿਖਾਓ",
  "pricingPage.vatNote": "ਪੌਂਡ ਅਤੇ ਯੂਰੋ ਵਿੱਚ ਕੀਮਤਾਂ VAT ਤੋਂ ਪਹਿਲਾਂ ਦੀਆਂ ਹਨ: ਜਿੱਥੇ VAT ਲਾਗੂ ਹੁੰਦਾ ਹੈ, ਉਹ ਚੈੱਕਆਊਟ ਵੇਲੇ ਤੁਹਾਡੇ ਦੇਸ਼ ਦੀ ਦਰ ਨਾਲ ਜੋੜਿਆ ਜਾਂਦਾ ਹੈ, ਅਤੇ ਜੇ ਤੁਸੀਂ ਵੈਧ VAT ਨੰਬਰ ਦਿੰਦੇ ਹੋ ਤਾਂ ਕੋਈ VAT ਨਹੀਂ ਲੱਗਦਾ।",
  "pricing.fullAccess":
    "ਪੂਰੀ ਪਹੁੰਚ — ਕੋਟ, ਇਨਵੌਇਸਿੰਗ, ਸ਼ਡਿਊਲਿੰਗ, ਵਿਸ਼ਲੇਸ਼ਣ",
  "pricing.quoteLimit": "ਹਰ ਮਹੀਨੇ {count} ਕੋਟ ਤੱਕ",
  "pricing.aiIncluded": "AI ਸਹਾਇਕ ਸ਼ਾਮਲ",

  "faq.title": "ਅਕਸਰ ਪੁੱਛੇ ਜਾਂਦੇ ਸਵਾਲ",
  "faq.items.install.q": "ਕੀ ਮੈਨੂੰ ਕੁਝ ਇੰਸਟਾਲ ਕਰਨਾ ਪਵੇਗਾ?",
  "faq.items.install.a":
    "ਨਹੀਂ — FieldQuo ਪੂਰੀ ਤਰ੍ਹਾਂ ਤੁਹਾਡੇ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਚੱਲਦਾ ਹੈ। ਤੁਸੀਂ ਇਸਨੂੰ ਆਪਣੇ ਫ਼ੋਨ ਤੋਂ ਵੀ ਵਰਤ ਸਕਦੇ ਹੋ।",
  "faq.items.onlinePayment.q": "ਕੀ ਮੇਰੇ ਗਾਹਕ ਆਨਲਾਈਨ ਭੁਗਤਾਨ ਕਰ ਸਕਦੇ ਹਨ?",
  "faq.items.onlinePayment.a":
    "ਹਾਂ। ਆਪਣਾ Stripe ਖਾਤਾ ਜੋੜੋ ਅਤੇ ਗਾਹਕ ਸਿੱਧਾ ਇਨਵੌਇਸ ਈਮੇਲ ਤੋਂ ਭੁਗਤਾਨ ਕਰ ਸਕਦੇ ਹਨ — ਪੈਸੇ ਸਿੱਧੇ ਤੁਹਾਨੂੰ ਜਾਂਦੇ ਹਨ।",
  "faq.items.financing.q": "ਕੀ ਮੇਰੇ ਗਾਹਕ ਸਮੇਂ ਨਾਲ ਭੁਗਤਾਨ ਕਰ ਸਕਦੇ ਹਨ?",
  "faq.items.financing.a":
    "ਹਾਂ, ਜਿੱਥੇ Stripe ਇਸਨੂੰ ਤੁਹਾਡੇ ਕਾਰੋਬਾਰ ਲਈ ਚਾਲੂ ਕਰਦਾ ਹੈ। ਸੈਟਿੰਗਜ਼ → ਭੁਗਤਾਨ ਵਿੱਚ ਕਿਸ਼ਤਾਂ ਵਾਲਾ ਭੁਗਤਾਨ ਚਾਲੂ ਕਰੋ ਅਤੇ ਗਾਹਕ ਚੈੱਕਆਊਟ 'ਤੇ Klarna ਨਾਲ ਇਨਵੌਇਸ ਦਾ ਕਿਸ਼ਤਾਂ ਵਿੱਚ ਭੁਗਤਾਨ ਕਰ ਸਕਦੇ ਹਨ — ਜਾਂ Affirm ਨਾਲ, ਸਿਰਫ਼ ਉੱਥੇ ਜਿੱਥੇ Stripe ਤੁਹਾਡੇ ਕਾਰੋਬਾਰ ਨੂੰ ਇਸ ਲਈ ਮਨਜ਼ੂਰ ਕਰਦਾ ਹੈ। ਤੁਹਾਡੇ ਗਾਹਕ ਨੂੰ ਮਨਜ਼ੂਰੀ ਦੇਣ ਦਾ ਫ਼ੈਸਲਾ ਪ੍ਰੋਵਾਈਡਰ ਕਰਦਾ ਹੈ, ਅਤੇ ਤੁਹਾਨੂੰ ਪੂਰੀ ਰਕਮ ਪਹਿਲਾਂ ਹੀ ਮਿਲਦੀ ਹੈ, ਫ਼ੀਸਾਂ ਕੱਟ ਕੇ, ਤੁਹਾਡੇ ਆਮ ਪੇਆਊਟ ਸ਼ਡਿਊਲ ਮੁਤਾਬਕ (Affirm ਨੂੰ ਸੈਟਲ ਹੋਣ ਵਿੱਚ ਦੋ ਕੰਮਕਾਜੀ ਦਿਨਾਂ ਤੱਕ ਲੱਗ ਸਕਦੇ ਹਨ)।",
  "faq.items.permissions.q":
    "ਕੀ ਮੈਂ ਕੰਟਰੋਲ ਕਰ ਸਕਦਾ ਹਾਂ ਕਿ ਮੇਰੇ ਕਰਮਚਾਰੀ ਕੀ ਵੇਖਣ ਤੇ ਕਰਨ?",
  "faq.items.permissions.a":
    "ਹਾਂ। ਹਰ ਟੀਮ ਮੈਂਬਰ ਦੀ ਇੱਕ ਭੂਮਿਕਾ ਹੁੰਦੀ ਹੈ — ਕਰਮਚਾਰੀ, ਸੁਪਰਵਾਈਜ਼ਰ ਜਾਂ ਐਡਮਿਨ — ਜੋ ਤੈਅ ਕਰਦੀ ਹੈ ਕਿ ਉਹ ਕੀ ਬਣਾ, ਸੌਂਪ ਅਤੇ ਵੇਖ ਸਕਦਾ ਹੈ।",
  "faq.items.trade.q": "ਜੇ ਮੇਰਾ ਕੰਮ ਸੂਚੀ ਵਿੱਚ ਨਾ ਹੋਵੇ ਤਾਂ?",
  "faq.items.trade.a":
    "FieldQuo ਕਿਸੇ ਵੀ ਠੇਕੇਦਾਰੀ ਜਾਂ ਘਰੇਲੂ ਸੇਵਾ ਕਾਰੋਬਾਰ ਲਈ ਕੰਮ ਕਰਦਾ ਹੈ। ਤੁਸੀਂ ਸੇਵਾ ਸ਼੍ਰੇਣੀਆਂ ਚਾਲੂ ਜਾਂ ਬੰਦ ਕਰ ਸਕਦੇ ਹੋ ਅਤੇ ਆਪਣੀਆਂ ਕੀਮਤਾਂ ਤੈਅ ਕਰ ਸਕਦੇ ਹੋ।",
  "faq.items.contract.q": "ਕੀ ਕੋਈ ਇਕਰਾਰਨਾਮਾ ਜਾਂ ਲੰਮੀ ਵਚਨਬੱਧਤਾ ਹੈ?",
  "faq.items.contract.a":
    "ਨਹੀਂ। ਪਲਾਨ ਮਹੀਨਾਵਾਰ ਹਨ — ਕਿਸੇ ਵੀ ਵੇਲੇ ਰੱਦ ਕਰੋ।",

  "features.title": "ਕੰਮ ਚਲਾਉਣ ਲਈ ਸਭ ਕੁਝ",
  "features.quotes.title": "ਮਿੰਟਾਂ ਵਿੱਚ ਕੋਟ",
  "features.quotes.body":
    "ਆਪਣੇ ਕੈਟਾਲਾਗ ਤੋਂ ਕੀਮਤ ਲਗਾਓ, ਫ਼ੋਟੋਆਂ ਜੋੜੋ, ਅਤੇ ਅਜਿਹਾ ਕੋਟ ਭੇਜੋ ਜਿਸ ਨੂੰ ਗਾਹਕ ਫ਼ੋਨ ਤੋਂ ਮਨਜ਼ੂਰ ਕਰ ਸਕੇ।",
  "features.invoices.title": "ਇਨਵੌਇਸ ਜਿਨ੍ਹਾਂ ਦਾ ਭੁਗਤਾਨ ਹੁੰਦਾ ਹੈ",
  "features.invoices.body":
    "ਮਨਜ਼ੂਰ ਕੋਟ ਨੂੰ ਇੱਕ ਕਲਿੱਕ ਵਿੱਚ ਇਨਵੌਇਸ ਬਣਾਓ, ਕਾਰਡ ਭੁਗਤਾਨ ਲਵੋ, ਅਤੇ ਬਕਾਇਆ ਰਕਮ ਟਰੈਕ ਕਰੋ।",
  "features.scheduling.title": "ਭਰੋਸੇਯੋਗ ਸ਼ਡਿਊਲਿੰਗ",
  "features.scheduling.body":
    "ਕੰਮ ਬੁੱਕ ਕਰੋ, ਟੀਮਾਂ ਸੌਂਪੋ, ਅਤੇ ਗਾਹਕਾਂ ਨੂੰ ਤੁਹਾਡੀ ਅਸਲ ਉਪਲਬਧਤਾ ਵਿੱਚੋਂ ਸਮਾਂ ਚੁਣਨ ਦਿਓ।",
  "features.followups.title": "ਆਪਣੇ-ਆਪ ਫਾਲੋ-ਅੱਪ",
  "features.followups.body":
    "ਜਵਾਬ ਤੋਂ ਬਿਨਾਂ ਕੋਟ ਅਤੇ ਬਕਾਇਆ ਇਨਵੌਇਸ ਆਪਣੇ-ਆਪ ਯਾਦ ਕਰਵਾਏ ਜਾਂਦੇ ਹਨ, ਤੁਹਾਡੇ ਸ਼ਬਦਾਂ ਵਿੱਚ।",

  "pricing.title": "ਸਧਾਰਨ, ਪਾਰਦਰਸ਼ੀ ਕੀਮਤਾਂ",
  "pricing.subtitle":
    "ਹਰ ਪਲਾਨ ਵਿੱਚ ਕੋਟ, ਇਨਵੌਇਸਿੰਗ ਅਤੇ ਸ਼ਡਿਊਲਿੰਗ ਸ਼ਾਮਲ ਹੈ। ਆਪਣੀ ਟੀਮ ਦੇ ਆਕਾਰ ਮੁਤਾਬਕ ਚੁਣੋ।",
  "pricing.month": "/ਮਹੀਨਾ",
  "pricing.cta": "ਮੁਫ਼ਤ ਅਜ਼ਮਾਇਸ਼ ਸ਼ੁਰੂ ਕਰੋ",
  "pricing.empty":
    "ਪਲਾਨ ਤਿਆਰ ਕੀਤੇ ਜਾ ਰਹੇ ਹਨ — ਜਲਦੀ ਵਾਪਸ ਆਓ, ਜਾਂ ਸ਼ੁਰੂਆਤੀ ਕੀਮਤ ਲਈ ਸੰਪਰਕ ਕਰੋ।",

  "contact.title": "ਸਾਡੇ ਨਾਲ ਗੱਲ ਕਰੋ",
  "contact.subtitle": "ਉਤਪਾਦ, ਕੀਮਤ ਜਾਂ ਡਾਟਾ ਤਬਦੀਲੀ ਬਾਰੇ ਸਵਾਲ।",
  "contact.name": "ਤੁਹਾਡਾ ਨਾਮ",
  "contact.email": "ਈਮੇਲ",
  "contact.message": "ਸੁਨੇਹਾ",
  "contact.send": "ਸੁਨੇਹਾ ਭੇਜੋ",
  "contact.sending": "ਭੇਜਿਆ ਜਾ ਰਿਹਾ ਹੈ…",
  "contact.sent": "ਧੰਨਵਾਦ — ਅਸੀਂ ਜਲਦੀ ਸੰਪਰਕ ਕਰਾਂਗੇ।",
  "contact.error": "ਕੁਝ ਗ਼ਲਤ ਹੋ ਗਿਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ ਜਾਂ ਸਿੱਧਾ ਈਮੇਲ ਕਰੋ।",

  "booking.work.serviceLabel": "ਇਹ ਕਿਸ ਤਰ੍ਹਾਂ ਦਾ ਕੰਮ ਹੈ?",
  "booking.work.serviceUnsure": "ਹਾਲੇ ਪੱਕਾ ਨਹੀਂ",
  "booking.work.notesLabel": "ਹੋਰ ਕੁਝ ਜੋ ਸਾਨੂੰ ਪਤਾ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ?",
  "booking.work.notesPlaceholder":
    "ਕੀ ਕਰਨਾ ਹੈ, ਲਗਭਗ ਕਿੰਨਾ ਵੱਡਾ, ਪਹੁੰਚ ਬਾਰੇ ਕੋਈ ਖ਼ਾਸ ਗੱਲ…",
  "booking.work.notesHint": "ਚੋਣਵਾਂ — ਇਸ ਨਾਲ ਅਸੀਂ ਤਿਆਰ ਹੋ ਕੇ ਆਉਂਦੇ ਹਾਂ।",
  "booking.mode.howTitle": "ਤੁਸੀਂ ਕਿਵੇਂ ਮਿਲਣਾ ਚਾਹੋਗੇ?",
  "booking.mode.whereTitle": "ਸਾਨੂੰ ਕਿੱਥੇ ਆਉਣਾ ਚਾਹੀਦਾ ਹੈ?",
  "booking.mode.addressHint": "ਸਾਈਟ 'ਤੇ ਮੁਲਾਕਾਤ ਲਈ ਲਾਜ਼ਮੀ — ਇਸ ਨਾਲ ਅਸੀਂ ਉਹ ਸਮੇਂ ਲੁਕਾ ਸਕਦੇ ਹਾਂ ਜਦੋਂ ਅਸੀਂ ਸਮੇਂ ਸਿਰ ਨਹੀਂ ਪਹੁੰਚ ਸਕਦੇ।",
  "booking.mode.addressHintPlain": "ਸਾਈਟ 'ਤੇ ਮੁਲਾਕਾਤ ਲਈ ਲਾਜ਼ਮੀ।",
  "booking.mode.travelChecking": "ਜਾਂਚ ਕਰ ਰਹੇ ਹਾਂ ਕਿ ਅਸੀਂ ਇਸ ਪਤੇ 'ਤੇ ਕਿਹੜੇ ਸਮੇਂ ਪਹੁੰਚ ਸਕਦੇ ਹਾਂ…",
  "booking.mode.travelApplied": "ਉਹ ਸਮੇਂ ਦਿਖਾ ਰਹੇ ਹਾਂ ਜਦੋਂ ਅਸੀਂ {address} 'ਤੇ ਸਮੇਂ ਸਿਰ ਪਹੁੰਚ ਸਕਦੇ ਹਾਂ।",
  "booking.mode.travelNotFound": "ਸਾਨੂੰ ਇਹ ਪਤਾ ਨਕਸ਼ੇ 'ਤੇ ਨਹੀਂ ਮਿਲਿਆ, ਇਸ ਲਈ ਸਾਰੇ ਸਮੇਂ ਦਿਖਾਏ ਗਏ ਹਨ। ਬੁੱਕ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਇਸਦੀ ਜਾਂਚ ਕਰੋ।",
  "booking.mode.timeUnreachable": "ਇਹ ਸਮਾਂ ਇਸ ਪਤੇ ਲਈ ਠੀਕ ਨਹੀਂ — ਅਸੀਂ ਸਮੇਂ ਸਿਰ ਨਹੀਂ ਪਹੁੰਚ ਸਕਾਂਗੇ।",
  "booking.mode.pickAnotherTime": "ਕੋਈ ਹੋਰ ਸਮਾਂ ਚੁਣੋ",
  "booking.mode.phoneToRing": "ਕਾਲ ਕਰਨ ਲਈ ਫ਼ੋਨ ਨੰਬਰ",
  "booking.mode.phoneHint": "ਅਸੀਂ ਤੁਹਾਡੇ ਚੁਣੇ ਸਮੇਂ 'ਤੇ ਇਸ ਨੰਬਰ 'ਤੇ ਕਾਲ ਕਰਾਂਗੇ।",
  "booking.mode.feeWord": "ਬੁਕਿੰਗ ਫ਼ੀਸ",

  "footer.product": "ਉਤਪਾਦ",
  "footer.company": "ਕੰਪਨੀ",
  "footer.legal": "ਕਾਨੂੰਨੀ",
  "footer.privacy": "ਪਰਦੇਦਾਰੀ",
  "footer.terms": "ਸ਼ਰਤਾਂ",
  "footer.security": "ਸੁਰੱਖਿਆ",
  "footer.rights": "ਸਾਰੇ ਹੱਕ ਰਾਖਵੇਂ ਹਨ।",
  "footer.tagline":
    "ਠੇਕੇਦਾਰਾਂ ਅਤੇ ਘਰੇਲੂ ਸੇਵਾ ਪੇਸ਼ੇਵਰਾਂ ਲਈ ਸਭ-ਇੱਕ-ਥਾਂ ਪਲੇਟਫਾਰਮ — ਕੋਟ, ਸ਼ਡਿਊਲਿੰਗ, ਇਨਵੌਇਸਿੰਗ ਅਤੇ ਭੁਗਤਾਨ ਇੱਕੋ ਥਾਂ।",
  "footer.links.help": "ਮਦਦ ਕੇਂਦਰ",
  "footer.links.faq": "ਅਕਸਰ ਪੁੱਛੇ ਸਵਾਲ",
  "footer.links.blog": "ਬਲੌਗ",
  "footer.links.contact": "ਸਾਡੇ ਨਾਲ ਸੰਪਰਕ ਕਰੋ",
  "footer.links.about": "ਸਾਡੇ ਬਾਰੇ",
  "footer.links.careers": "ਨੌਕਰੀਆਂ",
  "footer.links.privacy": "ਪਰਦੇਦਾਰੀ ਨੀਤੀ",
  "footer.links.terms": "ਸੇਵਾ ਦੀਆਂ ਸ਼ਰਤਾਂ",
  "footer.links.security": "ਸੁਰੱਖਿਆ",

  "theme.label": "ਥੀਮ",
  "theme.light": "ਹਲਕਾ",
  "theme.dark": "ਗੂੜ੍ਹਾ",
  "theme.system": "ਸਿਸਟਮ ਮੁਤਾਬਕ",

  "pricingPage.title": "ਸਧਾਰਨ, ਪਾਰਦਰਸ਼ੀ ਕੀਮਤਾਂ",
  "pricingPage.subtitle":
    "ਹਰ ਪਲਾਨ ਵਿੱਚ ਕੋਟ, ਬਿਲਿੰਗ ਅਤੇ ਸ਼ਡਿਊਲਿੰਗ ਸ਼ਾਮਲ ਹਨ। ਆਪਣੀ ਟੀਮ ਦੇ ਆਕਾਰ ਮੁਤਾਬਕ ਪਲਾਨ ਚੁਣੋ।",
  "pricingPage.perMonth": "/ਮਹੀਨਾ",
  "pricingPage.currencyNote":
    "ਸਾਰੀਆਂ ਕੀਮਤਾਂ {currency} ਵਿੱਚ ਹਨ। ਤੁਹਾਡੀ ਬਿਲਿੰਗ ਕਰੰਸੀ ਉਸ ਦੇਸ਼ ਤੋਂ ਤੈਅ ਹੁੰਦੀ ਹੈ ਜੋ ਤੁਸੀਂ ਸਾਈਨ ਅੱਪ ਵੇਲੇ ਚੁਣਦੇ ਹੋ।",
  "pricingPage.taxNote": "ਲਾਗੂ ਟੈਕਸ ਵੱਖਰੇ।",
  "pricingPage.processingFees": "ਭੁਗਤਾਨ ਲੈਣਾ: ਕਾਰਡ ਭੁਗਤਾਨਾਂ 'ਤੇ ਪ੍ਰਤੀ ਲੈਣ-ਦੇਣ {card} ਅਤੇ ਕੈਨੇਡਾ ਵਿੱਚ ਬੈਂਕ ਡੈਬਿਟ 'ਤੇ {debit} ਲੱਗਦਾ ਹੈ, ਜੋ ਤੁਹਾਡੇ ਬੈਂਕ ਤੱਕ ਪਹੁੰਚਣ ਤੋਂ ਪਹਿਲਾਂ ਹਰ ਭੁਗਤਾਨ ਵਿੱਚੋਂ ਕੱਟਿਆ ਜਾਂਦਾ ਹੈ — ਕਦੇ ਵੱਖਰੇ ਬਿਲ ਨਹੀਂ, ਭੁਗਤਾਨਾਂ ਲਈ ਕੋਈ ਮਹੀਨਾਵਾਰ ਫੀਸ ਨਹੀਂ।",
  "pricingPage.videoPosts": "ਵੀਡੀਓ ਪੋਸਟਾਂ: ਹਰ ਪਲਾਨ ਵਿੱਚ ਹਰ ਮਹੀਨੇ {included} ਸ਼ਾਮਲ ਹਨ। ਵੀਡੀਓ ਪੈਕ {price}/ਮਹੀਨਾ ਵਿੱਚ {videos} ਤੱਕ ਹੋਰ ਦਿੰਦਾ ਹੈ — ਹਰ ਵੀਡੀਓ {length} ਤੱਕ, ਅਤੇ ਇੱਕ ਵੀਡੀਓ Instagram, Facebook ਅਤੇ TikTok 'ਤੇ ਇੱਕ ਵਾਰ ਹੀ ਗਿਣਿਆ ਜਾਂਦਾ ਹੈ।",
  "pricingPage.emptyTitle":
    "ਪਲਾਨ ਅਜੇ ਤੈਅ ਹੋ ਰਹੇ ਹਨ — ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਵੇਖੋ।",
  "pricingPage.emptyCta": "ਅਰਲੀ ਐਕਸੈਸ ਕੀਮਤਾਂ ਬਾਰੇ ਸਾਨੂੰ ਪੁੱਛੋ",

  "notFound.title": "ਸਾਨੂੰ ਉਹ ਪੰਨਾ ਨਹੀਂ ਮਿਲਿਆ",
  "notFound.body":
    "ਹੋ ਸਕਦਾ ਹੈ ਲਿੰਕ ਟੁੱਟਾ ਹੋਵੇ ਜਾਂ ਪੰਨਾ ਹਿਲਾ ਦਿੱਤਾ ਗਿਆ ਹੋਵੇ। ਲੰਮੇ ਲਿੰਕ ਟੈਕਸਟ ਸੁਨੇਹਿਆਂ ਵਿੱਚ ਅਕਸਰ ਅੱਧੇ ਕੱਟੇ ਜਾਂਦੇ ਹਨ — ਵੇਖੋ ਕਿ ਤੁਹਾਡੇ ਕੋਲ ਪੂਰਾ ਪਤਾ ਹੈ।",
  "notFound.home": "ਮੁੱਖ ਪੰਨੇ 'ਤੇ ਵਾਪਸ",

  "common.loading": "ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ…",
  "common.learnMore": "ਹੋਰ ਜਾਣੋ",
  "common.getStarted": "ਸ਼ੁਰੂ ਕਰੋ",
  "common.back": "ਵਾਪਸ",

  // ── Feature names, from lib/marketing/featureMatrix.js ──────────────────
  //
  // Trade terms, not software words. Where the trade has its own word in this
  // language it is used in preference to a translation of the English one.
  // Where the trade genuinely says the English word, the loanword stays and
  // scripts/check-feature-labels.mjs carries the exemption with a reason, so
  // an untranslated line cannot hide behind that argument.
  "feature.leads.name": "ਲੀਡਾਂ ਦੀ ਟਰੈਕਿੰਗ",
  "feature.leads.summary":
    "ਹਰ ਪੁੱਛ-ਗਿੱਛ ਇੱਕੋ ਸੂਚੀ ਵਿੱਚ, ਗਰਮ ਤੋਂ ਠੰਢੀ ਤੱਕ ਦਰਜਾਬੰਦੀ ਨਾਲ, ਅਤੇ ਇੱਕ ਕਲਿੱਕ ਵਿੱਚ ਕੋਟ ਬਣ ਜਾਂਦੀ ਹੈ।",
  "feature.lead_form.name": "ਤੁਹਾਡੀ ਵੈੱਬਸਾਈਟ ਲਈ ਲੀਡ ਫਾਰਮ",
  "feature.lead_form.summary":
    "ਕਿਸੇ ਵੀ ਸਾਈਟ 'ਤੇ ਲਾਉਣ ਵਾਲਾ ਫਾਰਮ; ਜੋ ਆਉਂਦਾ ਹੈ ਉਹ ਤੁਹਾਡੀ ਲੀਡ ਸੂਚੀ ਵਿੱਚ ਜਾਂਦਾ ਹੈ, ਈਮੇਲ ਵਿੱਚ ਨਹੀਂ।",
  "feature.quotes.name": "ਕੋਟ",
  "feature.quotes.summary":
    "ਆਪਣੇ ਰੇਟਾਂ ਨਾਲ ਕੋਟ ਬਣਾਓ, ਕਮਰੇ ਜਾਂ ਕੰਮ ਦੇ ਹਿਸਾਬ ਨਾਲ ਵੰਡੋ, ਅਤੇ ਫੋਟੋਆਂ ਲਾਓ।",
  "feature.priced_options.name": "ਵਧੀਆ, ਹੋਰ ਵਧੀਆ, ਸਭ ਤੋਂ ਵਧੀਆ ਵਿਕਲਪ",
  "feature.priced_options.summary":
    "ਇੱਕੋ ਕੰਮ ਤਿੰਨ ਕੀਮਤਾਂ 'ਤੇ ਭੇਜੋ ਅਤੇ ਗਾਹਕ ਨੂੰ ਆਪਣੀ ਮਰਜ਼ੀ ਦਾ ਚੁਣਨ ਦਿਓ।",
  "feature.quote_send.name": "ਈਮੇਲ ਰਾਹੀਂ ਕੋਟ ਭੇਜੋ",
  "feature.quote_send.summary":
    "ਇੱਕ ਬਟਨ ਤੁਹਾਡੇ ਪਤੇ ਤੋਂ ਕੋਟ ਭੇਜਦਾ ਹੈ, PDF ਨਾਲ, ਗਾਹਕ ਦੀ ਭਾਸ਼ਾ ਵਿੱਚ।",
  "feature.quote_pdf.name": "ਤੁਹਾਡੇ ਰੰਗਾਂ ਵਿੱਚ ਕੋਟ PDF",
  "feature.quote_pdf.summary":
    "ਤੁਹਾਡੇ ਲੋਗੋ ਅਤੇ ਰੰਗ ਵਾਲਾ PDF — ਇਸ 'ਤੇ ਕਿਤੇ ਵੀ FieldQuo ਨਹੀਂ ਲਿਖਿਆ।",
  "feature.online_approval.name": "ਗਾਹਕ ਆਨਲਾਈਨ ਮਨਜ਼ੂਰੀ ਦੇ ਕੇ ਦਸਤਖਤ ਕਰੇ",
  "feature.online_approval.summary":
    "ਗਾਹਕ ਲਿੰਕ ਖੋਲ੍ਹਦਾ ਹੈ, ਵਾਧੂ ਕੰਮ ਚੁਣਦਾ ਹੈ, ਦਸਤਖਤ ਕਰਦਾ ਹੈ — ਕੰਮ ਸ਼ੁਰੂ, ਨਾ ਛਪਾਈ ਨਾ ਫ਼ੋਨ ਦੇ ਚੱਕਰ।",
  "feature.ai_quote_review.name": "AI ਨਾਲ ਕੋਟ ਦੀ ਜਾਂਚ",
  "feature.ai_quote_review.summary":
    "ਭੇਜਣ ਤੋਂ ਪਹਿਲਾਂ: ਕੀ ਰਹਿ ਗਿਆ, ਜਿੱਤੇ ਕੰਮਾਂ ਦੇ ਮੁਕਾਬਲੇ ਕੀਮਤ ਕਿੱਥੇ ਖੜ੍ਹੀ ਹੈ, ਅਤੇ ਸਾਫ਼ ਸ਼ਬਦ।",
  "feature.add_on_upsell.name": "ਸੁਝਾਏ ਵਾਧੂ ਕੰਮ",
  "feature.add_on_upsell.summary":
    "ਕੋਟ ਦੇ ਹੇਠਾਂ ਮਰਜ਼ੀ ਦੇ ਵਾਧੂ ਕੰਮ, ਤੁਹਾਡੇ ਪੁਰਾਣੇ ਰੇਟਾਂ ਤੋਂ ਕੀਮਤ, ਜੋ ਗਾਹਕ ਚੁਣ ਸਕਦਾ ਹੈ।",
  "feature.follow_ups.name": "ਆਪਣੇ ਆਪ ਯਾਦ-ਦਹਾਨੀਆਂ",
  "feature.follow_ups.summary":
    "ਜਿਸ ਕੋਟ ਦਾ ਜਵਾਬ ਨਾ ਆਵੇ, ਉਸ ਦਾ ਪਿੱਛਾ ਤੁਹਾਡੇ ਸਮੇਂ ਮੁਤਾਬਕ, ਤੁਹਾਡੇ ਸ਼ਬਦਾਂ ਵਿੱਚ, ਬਿਨਾਂ ਯਾਦ ਰੱਖੇ ਹੁੰਦਾ ਹੈ।",
  "feature.voice_receptionist.name": "AI ਰਿਸੈਪਸ਼ਨਿਸਟ",
  "feature.voice_receptionist.summary":
    "ਜਦੋਂ ਤੁਸੀਂ ਪੌੜੀ 'ਤੇ ਹੋ, ਫ਼ੋਨ ਚੁੱਕਦਾ ਹੈ, ਵੇਰਵੇ ਲੈਂਦਾ ਹੈ, ਮੁਲਾਕਾਤ ਬੁੱਕ ਕਰਦਾ ਹੈ ਅਤੇ ਰਿਕਾਰਡਿੰਗ ਛੱਡ ਦਿੰਦਾ ਹੈ।",
  "feature.voice_callbacks.name": "ਪੁਸ਼ਟੀ ਵਾਲੀਆਂ ਕਾਲਾਂ",
  "feature.voice_callbacks.summary":
    "ਸਹਾਇਕ ਪਹਿਲਾਂ ਹੀ ਫ਼ੋਨ ਕਰਕੇ ਕੱਲ੍ਹ ਦੀਆਂ ਮੁਲਾਕਾਤਾਂ ਪੱਕੀਆਂ ਕਰਦਾ ਹੈ, ਤਾਂ ਜੋ ਸਵੇਰ ਖਰਾਬ ਨਾ ਹੋਵੇ।",
  "feature.call_to_quote.name": "ਕਾਲ ਤੋਂ ਬਣਿਆ ਕੋਟ",
  "feature.call_to_quote.summary":
    "ਕਾਲ ਕਰਨ ਵਾਲੇ ਨੇ ਜੋ ਦੱਸਿਆ, ਉਹ ਕੋਟ ਦੇ ਖਰੜੇ ਵਜੋਂ ਵਾਪਸ ਆਉਂਦਾ ਹੈ — ਖੋਲ੍ਹੋ, ਠੀਕ ਕਰੋ, ਭੇਜੋ।",
  "feature.booking_page.name": "ਆਨਲਾਈਨ ਬੁਕਿੰਗ ਪੰਨਾ",
  "feature.booking_page.summary":
    "ਗਾਹਕ ਤੁਹਾਡੀ ਅਸਲ ਵਿਹਲ ਵਿੱਚੋਂ ਸਮਾਂ ਚੁਣਦੇ ਹਨ, ਸਫ਼ਰ ਦਾ ਸਮਾਂ ਅਤੇ ਪਹੁੰਚਣ ਦੀ ਵਿੰਡੋ ਸਮੇਤ।",
  "feature.booking_deposit.name": "ਸਮਾਂ ਰੋਕਣ ਲਈ ਪੇਸ਼ਗੀ",
  "feature.booking_deposit.summary":
    "ਬੁਕਿੰਗ ਵੇਲੇ ਵਿਜ਼ਿਟ ਦੀ ਫ਼ੀਸ ਲਵੋ ਅਤੇ ਕੰਮ ਹੋਣ 'ਤੇ ਇਨਵੌਇਸ ਵਿੱਚੋਂ ਘਟਾ ਦਿਓ।",
  "feature.website_builder.name": "ਤੁਹਾਡੀ ਆਪਣੀ ਵੈੱਬਸਾਈਟ",
  "feature.website_builder.summary":
    "ਜੋ ਤੁਸੀਂ ਪਹਿਲਾਂ ਹੀ ਦੱਸਿਆ ਉਸ ਤੋਂ ਲਿਖੀ ਸਾਈਟ, ਤੁਹਾਡੇ ਆਪਣੇ ਪਤੇ 'ਤੇ, ਜਿਸ ਨੂੰ ਬਲਾਕ-ਦਰ-ਬਲਾਕ ਬਦਲ ਸਕਦੇ ਹੋ।",
  "feature.instant_quotes.name": "ਤੁਰੰਤ ਆਨਲਾਈਨ ਅੰਦਾਜ਼ਾ",
  "feature.instant_quotes.summary":
    "ਆਉਣ ਵਾਲਾ ਕੁਝ ਸਵਾਲਾਂ ਦੇ ਜਵਾਬ ਦਿੰਦਾ ਹੈ ਅਤੇ ਤੁਹਾਡੇ ਰੇਟਾਂ ਤੋਂ ਮੌਕੇ 'ਤੇ ਕੀਮਤ ਦਾ ਦਾਇਰਾ ਮਿਲਦਾ ਹੈ।",
  "feature.self_quote.name": "ਗਾਹਕ ਆਪ ਆਪਣੇ ਕੰਮ ਦੀ ਕੀਮਤ ਲਾਵੇ",
  "feature.self_quote.summary":
    "ਇੱਕ ਖੁੱਲ੍ਹਾ ਫਾਰਮ ਜਿੱਥੇ ਘਰ ਵਾਲਾ ਕੰਮ ਦੱਸਦਾ ਹੈ ਅਤੇ ਫੋਟੋਆਂ ਪਾਉਂਦਾ ਹੈ; ਇਹ ਸ਼ੁਰੂ ਹੋਏ ਕੋਟ ਵਜੋਂ ਆਉਂਦਾ ਹੈ।",
  "feature.kitchen_designer.name": "ਰਸੋਈ ਅਤੇ ਕੈਬਨਿਟ ਡਿਜ਼ਾਈਨਰ",
  "feature.kitchen_designer.summary":
    "ਲਾਈਨ ਵਾਹੋ, ਫਿਨਿਸ਼ ਚੁਣੋ, ਅਤੇ ਕੈਬਨਿਟ ਦੀਆਂ ਕੀਮਤਾਂ ਤੇ ਨਕਸ਼ਾ ਸਿੱਧਾ ਕੋਟ ਵਿੱਚ ਚਲੇ ਜਾਂਦੇ ਹਨ।",
  "feature.paint_takeoff.name": "ਉਤਪਾਦਨ ਦਰ ਨਾਲ ਪੇਂਟਿੰਗ ਦੀ ਕੀਮਤ",
  "feature.paint_takeoff.summary":
    "ਕਮਰਾ ਜਾਂ ਬਾਹਰੀ ਕੰਧ ਮਾਪੋ, ਸਤ੍ਹਾ ਚੁਣੋ, ਅਤੇ ਕੋਟੇਸ਼ਨ ਤੁਹਾਡੀਆਂ ਦਰਾਂ ਤੋਂ ਘੰਟੇ ਅਤੇ ਕਵਰੇਜ ਤੋਂ ਗੈਲਨ ਕੱਢ ਲੈਂਦੀ ਹੈ।",
  "feature.aerial_measure.name": "ਉੱਪਰੋਂ ਮਾਪ",
  "feature.aerial_measure.summary":
    "ਪਤਾ ਲਿਖੋ ਅਤੇ ਛੱਤ ਦਾ ਖੇਤਰ ਤੇ ਢਲਾਣ ਲਵੋ, ਜਾਂ ਡਰਾਈਵਵੇਅ ਜਾਂ ਵਿਹੜਾ ਖਿੱਚੋ — ਉੱਥੇ ਗਏ ਬਿਨਾਂ।",
  "feature.funnels.name": "ਲੀਡ ਫਨਲ",
  "feature.funnels.summary":
    "ਇਸ਼ਤਿਹਾਰ ਜਾਂ ਫਲਾਇਰ ਲਈ ਕਈ ਕਦਮਾਂ ਵਾਲੇ ਪੰਨੇ, ਨਾਲ ਇਹ ਅੰਕੜੇ ਕਿ ਲੋਕ ਕਿੱਥੇ ਛੱਡ ਜਾਂਦੇ ਹਨ।",
  "feature.email_campaigns.name": "ਈਮੇਲ ਮੁਹਿੰਮਾਂ",
  "feature.email_campaigns.summary":
    "ਇੱਕ ਵਾਰ ਲਿਖੋ, ਆਪਣੇ ਪਤੇ ਤੋਂ ਗਾਹਕਾਂ ਦੀ ਸੂਚੀ ਨੂੰ ਭੇਜੋ, ਅਤੇ ਵੇਖੋ ਕਿਸ ਤੱਕ ਪਹੁੰਚਿਆ।",
  "feature.door_hanger_routes.name": "ਡੋਰ-ਹੈਂਗਰ ਰੂਟ",
  "feature.door_hanger_routes.summary":
    "ਗਲੀਆਂ ਦੀ ਯੋਜਨਾ ਬਣਾਓ, ਵੰਡੋ, ਅਤੇ ਜਿਵੇਂ-ਜਿਵੇਂ ਤੁਹਾਡਾ ਕਰੂ ਮੁਹੱਲਾ ਕਰਦਾ ਹੈ, ਟਿੱਕ ਲਾਉਂਦੇ ਜਾਓ।",
  "feature.review_requests.name": "ਰਿਵਿਊ ਦੀ ਬੇਨਤੀ",
  "feature.review_requests.summary":
    "ਕੰਮ ਪੂਰਾ ਹੋਇਆ ਨਿਸ਼ਾਨਬੱਧ ਹੋਣ ਮਗਰੋਂ ਗਾਹਕ ਨੂੰ ਰਿਵਿਊ ਲਈ ਇੱਕ ਨਿਮਰ ਬੇਨਤੀ ਜਾਂਦੀ ਹੈ।",
  "feature.testimonials.name": "ਤੁਹਾਡੀ ਸਾਈਟ 'ਤੇ ਗਾਹਕਾਂ ਦੇ ਬੋਲ",
  "feature.testimonials.summary":
    "ਗਾਹਕਾਂ ਨੇ ਜੋ ਕਿਹਾ ਉਹ ਇਕੱਠਾ ਕਰੋ ਅਤੇ ਆਪਣੀ ਵੈੱਬਸਾਈਟ ਤੇ ਕੋਟਾਂ ਵਿੱਚ ਵਿਖਾਓ।",
  "feature.referrals.name": "ਕਿਸੇ ਹੋਰ ਠੇਕੇਦਾਰ ਨੂੰ ਸੱਦੋ",
  "feature.referrals.summary":
    "ਪਲਾਨ ਹੋਣ 'ਤੇ ਸੱਦਾ ਭੇਜੋ; ਪਲਾਨ ਚੁਣਨ 'ਤੇ ਉਹਨਾਂ ਨੂੰ ਇੱਕ ਮੁਫ਼ਤ ਮਹੀਨਾ ਮਿਲਦਾ ਹੈ, ਅਤੇ ਜਦੋਂ ਉਹ ਭੁਗਤਾਨ ਸ਼ੁਰੂ ਕਰਨ ਤਾਂ ਤੁਹਾਨੂੰ ਵੀ।",
  "feature.embeds.name": "ਲਾਉਣ ਵਾਲੇ ਵਿਜੇਟ",
  "feature.embeds.summary":
    "ਆਪਣੀ ਮੌਜੂਦਾ ਵੈੱਬਸਾਈਟ ਵਿੱਚ ਇੱਕ ਲਾਈਨ ਚਿਪਕਾਓ ਅਤੇ ਬੁਕਿੰਗ, ਕੋਟ ਫਾਰਮ ਜਾਂ ਰਿਵਿਊ ਲਾ ਲਵੋ।",
  "feature.bio_link.name": "ਸਾਰੇ ਪ੍ਰੋਫਾਈਲਾਂ ਲਈ ਇੱਕ ਲਿੰਕ",
  "feature.bio_link.summary":
    "ਤੁਹਾਡੇ Instagram ਜਾਂ ਟਰੱਕ ਦੇ ਸਟਿੱਕਰ ਲਈ ਇੱਕ ਹੀ ਪੰਨਾ, ਜੋ ਤੁਹਾਡੀਆਂ ਸਾਰੀਆਂ ਸੇਵਾਵਾਂ ਵੱਲ ਲੈ ਜਾਂਦਾ ਹੈ।",
  "feature.subcontractor_bids.name": "ਸਬ-ਠੇਕੇਦਾਰ",
  "feature.subcontractor_bids.summary":
    "ਜਿਹੜੀਆਂ ਕੰਪਨੀਆਂ ਤੁਸੀਂ ਰੱਖਦੇ ਹੋ ਉਨ੍ਹਾਂ ਦਾ ਰਿਕਾਰਡ ਰੱਖੋ, ਕਿਸੇ ਨੂੰ ਤੈਅ ਕੀਮਤ 'ਤੇ ਜੌਬ 'ਤੇ ਲਾਓ, ਜੋ ਤੁਸੀਂ ਉਨ੍ਹਾਂ ਨੂੰ ਦਿੰਦੇ ਹੋ ਉਹ ਸਾਲ ਦੇ ਜੋੜ ਸਮੇਤ ਦਰਜ ਕਰੋ, ਅਤੇ ਉਨ੍ਹਾਂ ਦੇ ਬੀਮੇ ਤੇ ਕਲੀਅਰੈਂਸ ਦੀਆਂ ਤਾਰੀਖ਼ਾਂ 'ਤੇ ਨਜ਼ਰ ਰੱਖੋ।",
  "feature.jobs.name": "ਜੌਬਾਂ",
  "feature.jobs.summary":
    "ਮਨਜ਼ੂਰ ਹੋਇਆ ਕੋਟ ਜੌਬ ਬਣ ਜਾਂਦਾ ਹੈ, ਜਿਸ 'ਤੇ ਕੰਮ ਦਾ ਵੇਰਵਾ, ਪਤਾ ਅਤੇ ਕਾਗਜ਼ ਪਹਿਲਾਂ ਹੀ ਹੁੰਦੇ ਹਨ।",
  "feature.scheduling.name": "ਸ਼ਡਿਊਲਿੰਗ ਅਤੇ ਡਿਸਪੈਚ",
  "feature.scheduling.summary":
    "ਕੈਲੰਡਰ ਵਿੱਚ ਵਿਜ਼ਿਟ ਪਾਓ, ਜਾਣ ਵਾਲਾ ਬੰਦਾ ਲਾਓ, ਅਤੇ ਸਾਰੇ ਕਰੂ ਦਾ ਹਫ਼ਤਾ ਇੱਕੋ ਵਾਰ ਵੇਖੋ।",
  "feature.crew_shifts.name": "ਕਰੂ ਦੀਆਂ ਸ਼ਿਫਟਾਂ",
  "feature.crew_shifts.summary":
    "ਅਗਲੇ ਹਫ਼ਤੇ ਦਾ ਸ਼ਡਿਊਲ ਬਣਾਓ, ਸਾਂਝਾ ਕਰੋ, ਅਤੇ ਹਰ ਕੋਈ ਆਪਣੀਆਂ ਸ਼ਿਫਟਾਂ ਵੇਖੇ।",
  "feature.hr_compliance.name": "ਕਰਮਚਾਰੀ ਦਸਤਾਵੇਜ਼, ਆਨਬੋਰਡਿੰਗ ਅਤੇ ਨੀਤੀਆਂ",
  "feature.hr_compliance.summary":
    "ਹਰ ਵਿਅਕਤੀ ਦੀ ਫਾਈਲ: ਮਿਆਦ ਦੀਆਂ ਯਾਦ-ਦਹਾਨੀਆਂ ਵਾਲੇ ਸਰਟੀਫਿਕੇਟ ਅਤੇ ਲਾਇਸੈਂਸ, ਨਵੇਂ ਕਰਮਚਾਰੀ ਦੀ ਚੈੱਕਲਿਸਟ, ਨਾਮ ਨਾਲ ਦਸਤਖ਼ਤ ਕੀਤੀਆਂ ਨੀਤੀਆਂ, ਅਤੇ ਕਿਸ ਕੋਲ ਕੀ ਘੱਟ ਹੈ ਦਾ ਪਾਲਣਾ ਦ੍ਰਿਸ਼।",
  "feature.recurring_jobs.name": "ਵਾਰ-ਵਾਰ ਹੋਣ ਵਾਲੇ ਕੰਮ",
  "feature.recurring_jobs.summary":
    "ਹਫ਼ਤਾਵਾਰੀ, ਮਹੀਨਾਵਾਰ ਜਾਂ ਮੌਸਮੀ ਕੰਮ ਜੋ ਆਪਣੇ ਆਪ ਕੈਲੰਡਰ ਵਿੱਚ ਮੁੜ ਆਉਂਦਾ ਹੈ।",
  "feature.appointment_reminders.name": "ਮੁਲਾਕਾਤ ਦੇ ਰਿਮਾਈਂਡਰ",
  "feature.appointment_reminders.summary":
    "ਤੁਹਾਡੇ ਪਹੁੰਚਣ ਤੋਂ ਪਹਿਲਾਂ ਗਾਹਕ ਨੂੰ ਸੁਨੇਹਾ ਜਾਂਦਾ ਹੈ, ਤਾਂ ਜੋ ਘੱਟ ਦਰਵਾਜ਼ੇ ਬੰਦ ਮਿਲਣ।",
  "feature.client_reschedule.name": "ਗਾਹਕ ਆਪ ਸਮਾਂ ਬਦਲੇ",
  "feature.client_reschedule.summary":
    "ਪੁਸ਼ਟੀ ਵਿੱਚ ਦਿੱਤਾ ਲਿੰਕ ਗਾਹਕ ਨੂੰ ਬਿਨਾਂ ਫ਼ੋਨ ਕੀਤੇ ਵਿਜ਼ਿਟ ਬਦਲਣ ਦਿੰਦਾ ਹੈ।",
  "feature.job_costing.name": "ਜੌਬ ਕੌਸਟਿੰਗ",
  "feature.job_costing.summary":
    "ਲੇਬਰ, ਮਟੀਰੀਅਲ ਅਤੇ ਖਰਚੇ ਉਸ ਕੀਮਤ ਦੇ ਸਾਹਮਣੇ ਜੋ ਤੁਸੀਂ ਦਿੱਤੀ ਸੀ — ਤਾਂ ਜੋ ਪਤਾ ਲੱਗੇ ਅਸਲ ਵਿੱਚ ਕੀ ਬਚਿਆ।",
  "feature.materials.name": "ਕੰਮ 'ਤੇ ਲੱਗਾ ਮਟੀਰੀਅਲ",
  "feature.materials.summary":
    "ਸਾਈਟ 'ਤੇ ਕੀ ਗਿਆ, ਕਿੰਨੇ ਦਾ ਪਿਆ, ਅਤੇ ਹਾਲੇ ਕੀ ਖਰੀਦਣਾ ਹੈ।",
  "feature.job_photos.name": "ਪਹਿਲਾਂ ਅਤੇ ਬਾਅਦ ਦੀਆਂ ਫੋਟੋਆਂ",
  "feature.job_photos.summary":
    "ਜੌਬ ਨਾਲ ਜੁੜੀਆਂ ਫੋਟੋਆਂ, ਕੋਟ, ਇਨਵੌਇਸ ਜਾਂ ਵੈੱਬਸਾਈਟ ਵਿੱਚ ਪਾਉਣ ਲਈ ਤਿਆਰ।",
  "feature.checklists.name": "ਜੌਬ ਚੈੱਕਲਿਸਟ",
  "feature.checklists.summary":
    "ਸਾਈਟ 'ਤੇ ਕੀ-ਕੀ ਕਰਨਾ ਹੈ ਦੀ ਸੂਚੀ, ਜਿਸ 'ਤੇ ਕਰਨ ਵਾਲਾ ਟਿੱਕ ਲਾਉਂਦਾ ਹੈ।",
  "feature.suggested_tasks.name": "ਸੁਝਾਏ ਅਗਲੇ ਕਦਮ",
  "feature.suggested_tasks.summary":
    "ਜੌਬ ਆਪ ਉਹ ਕੰਮ ਸੁਝਾਉਂਦੀ ਹੈ ਜੋ ਅਜਿਹੀ ਜੌਬ ਵਿੱਚ ਆਮ ਤੌਰ 'ਤੇ ਲੋੜੀਂਦੇ ਹਨ, ਤਾਂ ਜੋ ਕੁਝ ਨਾ ਭੁੱਲੇ।",
  "feature.tasks.name": "ਕਰਨ ਵਾਲੇ ਕੰਮਾਂ ਦੀ ਸੂਚੀ",
  "feature.tasks.summary":
    "ਹਰ ਉਹ ਗੱਲ ਜਿਸ ਦਾ ਪਿੱਛਾ ਕਰਨਾ ਹੈ, ਇਸ ਹਿਸਾਬ ਨਾਲ ਲੱਗੀ ਕਿ ਛੱਡਣ 'ਤੇ ਸਭ ਤੋਂ ਵੱਧ ਨੁਕਸਾਨ ਕੀ ਕਰੇਗੀ।",
  "feature.work_areas.name": "ਕੰਮ ਦੇ ਖੇਤਰ",
  "feature.work_areas.summary":
    "ਵੱਡੇ ਕੰਮ ਨੂੰ ਕਮਰਿਆਂ ਜਾਂ ਹਿੱਸਿਆਂ ਵਿੱਚ ਵੰਡੋ ਅਤੇ ਹਰ ਹਿੱਸਾ ਵੱਖਰੇ ਬੰਦੇ ਨੂੰ ਦਿਓ।",
  "feature.time_clock.name": "ਕਲਾਕ ਇਨ ਅਤੇ ਆਊਟ",
  "feature.time_clock.summary":
    "ਕਰੂ ਜਿਸ ਜੌਬ 'ਤੇ ਹੈ ਉਸੇ ਲਈ ਹਾਜ਼ਰੀ ਲਾਉਂਦਾ ਹੈ, ਜਿਹੜਾ ਵੀ ਫ਼ੋਨ ਹੋਵੇ।",
  "feature.timesheets.name": "ਟਾਈਮਸ਼ੀਟਾਂ ਜੋ ਤੁਸੀਂ ਮਨਜ਼ੂਰ ਕਰਦੇ ਹੋ",
  "feature.timesheets.summary":
    "ਘੰਟੇ ਅਸਲ ਜੌਬਾਂ ਨਾਲ ਜੁੜ ਕੇ ਆਉਂਦੇ ਹਨ; ਤਨਖਾਹ ਬਣਨ ਤੋਂ ਪਹਿਲਾਂ ਤੁਸੀਂ ਮਨਜ਼ੂਰੀ ਦਿੰਦੇ ਹੋ।",
  "feature.crew_inbox.name": "ਕਰੂ ਇਨਬਾਕਸ",
  "feature.crew_inbox.summary":
    "ਤੁਹਾਡਾ ਕਰੂ ਇੱਕੋ ਨੰਬਰ 'ਤੇ ਫੋਟੋਆਂ ਤੇ ਖ਼ਬਰਾਂ ਭੇਜਦਾ ਹੈ ਅਤੇ ਉਹ ਆਪੇ ਸਹੀ ਜੌਬ ਨਾਲ ਲੱਗ ਜਾਂਦੀਆਂ ਹਨ।",
  "feature.time_off.name": "ਛੁੱਟੀਆਂ ਅਤੇ ਛੁੱਟੀ ਦੇ ਦਿਨ",
  "feature.time_off.summary":
    "ਬੇਨਤੀਆਂ ਸਹੀ ਮੈਨੇਜਰ ਕੋਲ ਜਾਂਦੀਆਂ ਹਨ, ਬਕਾਇਆ ਆਪੇ ਜੁੜਦਾ ਹੈ, ਅਤੇ ਕੈਲੰਡਰ ਨੂੰ ਪਤਾ ਹੁੰਦਾ ਹੈ।",
  "feature.invoices.name": "ਇਨਵੌਇਸ",
  "feature.invoices.summary":
    "ਮਨਜ਼ੂਰ ਕੋਟ ਇਨਵੌਇਸ ਬਣ ਜਾਂਦਾ ਹੈ ਜੋ ਕੋਟ ਵਰਗਾ ਹੀ ਲੱਗਦਾ ਹੈ, ਕਿਉਂਕਿ ਉਸੇ ਤੋਂ ਬਣਿਆ ਹੈ।",
  "feature.invoice_send.name": "ਇਨਵੌਇਸ ਭੇਜੋ",
  "feature.invoice_send.summary":
    "ਤੁਹਾਡੇ ਪਤੇ ਤੋਂ ਈਮੇਲ, ਅੰਦਰ ਇਨਵੌਇਸ ਦਾ ਲਿੰਕ ਅਤੇ ਹੁਣੇ ਭੁਗਤਾਨ ਕਰਨ ਦਾ ਬਟਨ।",
  "feature.invoice_changes.name": "ਬਦਲੇ ਹੋਏ ਇਨਵੌਇਸ, ਰਿਕਾਰਡ ਸਮੇਤ",
  "feature.invoice_changes.summary":
    "ਜਾਰੀ ਹੋਏ ਇਨਵੌਇਸ ਵਿੱਚ ਸੋਧ ਕਰੋ ਤੇ ਪੁਰਾਣਾ ਸਾਂਭਿਆ ਰਹਿੰਦਾ ਹੈ, ਤਾਂ ਜੋ ਤੈਅ ਗੱਲ 'ਤੇ ਕਦੇ ਸਵਾਲ ਨਾ ਉੱਠੇ।",
  "feature.card_payments.name": "ਕਾਰਡ ਨਾਲ ਭੁਗਤਾਨ ਲਵੋ",
  "feature.card_payments.summary":
    "ਗਾਹਕ ਆਪਣੇ ਫ਼ੋਨ ਤੋਂ ਭੁਗਤਾਨ ਕਰਦਾ ਹੈ ਅਤੇ ਪੈਸਾ ਤੁਹਾਡੇ ਖਾਤੇ ਵਿੱਚ ਜਾਂਦਾ ਹੈ, ਸਾਡੇ ਨਹੀਂ।",
  "feature.offline_payment_methods.name": "ਭੁਗਤਾਨ ਲੈਣ ਦੇ ਬਾਕੀ ਸਾਰੇ ਤਰੀਕੇ",
  "feature.offline_payment_methods.summary":
    "Interac ਟ੍ਰਾਂਸਫਰ, ਚੈੱਕ, ਨਕਦ — ਅਮਰੀਕਾ ਵਿੱਚ Zelle, Venmo, Cash App ਅਤੇ ਚੈੱਕ — ਇਨਵੌਇਸ 'ਤੇ ਛਪੇ, ਨਾਲ ਹੀ ਕਿੱਥੇ ਭੇਜਣਾ ਹੈ।",
  "feature.stripe_connect.name": "ਤੁਹਾਡਾ ਆਪਣਾ ਪੇਆਊਟ ਖਾਤਾ",
  "feature.stripe_connect.summary":
    "ਬੈਂਕ ਇੱਕ ਵਾਰ ਜੋੜੋ; ਹਰ ਗਾਹਕ ਦਾ ਭੁਗਤਾਨ ਸਿੱਧਾ ਉੱਥੇ ਪਹੁੰਚਦਾ ਹੈ।",
  "feature.financing.name": "ਗਾਹਕ ਨੂੰ ਮਹੀਨਾਵਾਰ ਭਰਨ ਦਿਓ",
  "feature.financing.summary":
    "ਭੁਗਤਾਨ ਵੇਲੇ ਕਿਸ਼ਤਾਂ ਚਾਲੂ ਕਰੋ, ਉਹਨਾਂ ਵੱਡੇ ਕੰਮਾਂ ਲਈ ਜੋ ਘਰ ਵਾਲੇ ਟਾਲ ਦਿੰਦੇ ਹਨ।",
  "feature.service_plans.name": "ਮੇਨਟੇਨੈਂਸ ਪਲਾਨ",
  "feature.service_plans.summary":
    "ਗਾਹਕ ਨੂੰ ਲਗਾਤਾਰ ਚੱਲਣ ਵਾਲੇ ਪਲਾਨ 'ਤੇ ਪਾਓ ਅਤੇ ਕਾਰਡ ਸਮੇਂ ਸਿਰ ਆਪੇ ਕੱਟਿਆ ਜਾਂਦਾ ਹੈ।",
  "feature.client_portal.name": "ਗਾਹਕ ਪੋਰਟਲ",
  "feature.client_portal.summary":
    "ਇੱਕ ਲਿੰਕ ਜਿੱਥੇ ਗਾਹਕ ਆਪਣੇ ਕੋਟ, ਇਨਵੌਇਸ ਅਤੇ ਬਾਕੀ ਰਕਮ ਵੇਖਦਾ ਹੈ।",
  "feature.sales_tax.name": "ਪਤੇ ਮੁਤਾਬਕ ਸੇਲਜ਼ ਟੈਕਸ",
  "feature.sales_tax.summary":
    "ਰੇਟ ਇੱਕ ਵਾਰ ਸੈੱਟ ਕਰੋ; ਕੰਮ ਵਾਲੀ ਥਾਂ ਦਾ ਸਹੀ ਟੈਕਸ ਦਸਤਾਵੇਜ਼ 'ਤੇ ਆ ਜਾਂਦਾ ਹੈ।",
  "feature.dashboard.name": "ਡੈਸ਼ਬੋਰਡ",
  "feature.dashboard.summary":
    "ਕੀ ਕੋਟ ਹੋਇਆ, ਕੀ ਜਿੱਤਿਆ, ਕੀ ਸ਼ਡਿਊਲ ਹੈ ਅਤੇ ਕੀ ਬਕਾਇਆ — ਇੱਕੋ ਸਕਰੀਨ 'ਤੇ, ਅੱਜ ਸਵੇਰ ਤੱਕ।",
  "feature.break_even.name": "ਤੁਹਾਡੀ ਬਰੇਕ-ਈਵਨ ਕੀਮਤ",
  "feature.break_even.summary":
    "ਇੱਕ ਦਿਨ ਨੂੰ ਕਿੰਨਾ ਕਮਾਉਣਾ ਪੈਂਦਾ ਹੈ ਇਸ ਤੋਂ ਪਹਿਲਾਂ ਕਿ ਤੁਹਾਨੂੰ ਇੱਕ ਪੈਸਾ ਬਚੇ, ਤੁਹਾਡੇ ਅਸਲ ਖਰਚਿਆਂ ਤੋਂ ਕੱਢਿਆ।",
  "feature.benchmark.name": "ਤੁਹਾਡੀਆਂ ਕੀਮਤਾਂ ਦੀ ਤੁਲਨਾ",
  "feature.benchmark.summary":
    "ਤੁਹਾਡੇ ਰੇਟ ਅਤੇ ਜਿੱਤਣ ਦੀ ਦਰ ਤੁਹਾਡੇ ਕਿੱਤੇ ਦੀਆਂ ਹੋਰ ਦੁਕਾਨਾਂ ਦੇ ਮੁਕਾਬਲੇ ਕਿੱਥੇ ਹਨ — ਕਿਸੇ ਦਾ ਨਾਂ ਨਹੀਂ, ਤੁਹਾਡਾ ਵੀ ਨਹੀਂ।",
  "feature.monthly_digest.name": "ਮਹੀਨਾਵਾਰ ਲੇਖਾ-ਜੋਖਾ",
  "feature.monthly_digest.summary":
    "ਮਹੀਨੇ ਵਿੱਚ ਇੱਕ ਵਾਰ, ਤੁਹਾਡੇ ਅੰਕੜੇ ਗ੍ਰਾਫ਼ਾਂ ਦੀ ਥਾਂ ਵਾਕਾਂ ਵਿੱਚ ਸਮਝਾਏ ਜਾਂਦੇ ਹਨ।",
  "feature.goals.name": "ਆਮਦਨ ਦਾ ਟੀਚਾ",
  "feature.goals.summary":
    "ਸਾਲ ਲਈ ਟੀਚਾ ਰੱਖੋ ਅਤੇ ਵੇਖੋ ਤੁਸੀਂ ਕਿੰਨੇ ਅੱਗੇ ਜਾਂ ਪਿੱਛੇ ਹੋ।",
  "feature.expenses.name": "ਖਰਚੇ ਅਤੇ ਓਵਰਹੈੱਡ",
  "feature.expenses.summary":
    "ਜੋ ਖਰਚ ਕਰਦੇ ਹੋ ਲਿਖੋ, ਅਤੇ ਜੌਬ ਦਾ ਖਰਚ ਕਾਰੋਬਾਰ ਦੇ ਖਰਚ ਤੋਂ ਵੱਖ ਕਰੋ।",
  "feature.marketing_spend.name": "ਤੁਹਾਡੀ ਇਸ਼ਤਿਹਾਰਬਾਜ਼ੀ ਦੀ ਕੀਮਤ",
  "feature.marketing_spend.summary":
    "ਹਰ ਚੈਨਲ ਦਾ ਖਰਚ ਦਰਜ ਕਰੋ — Meta Ads ਤੋਂ ਆਟੋਮੈਟਿਕ ਇੰਪੋਰਟ ਸਮੇਤ — ਅਤੇ ਕੰਮ ਲਿਆਉਣ ਲਈ ਤੁਸੀਂ ਜੋ ਕੁਝ ਕਰਦੇ ਹੋ ਉਸ ਸਭ 'ਤੇ ਔਸਤ ਪ੍ਰਤੀ-ਲੀਡ ਲਾਗਤ ਵੇਖੋ।",
  "feature.marketing_spend.limits":
    "ਪ੍ਰਤੀ ਮੁਹਿੰਮ ਲੀਡ ਲਾਗਤ ਉਨ੍ਹਾਂ ਲੀਡਾਂ ਨੂੰ ਕਵਰ ਕਰਦੀ ਹੈ ਜੋ Meta ਲੀਡ-ਫਾਰਮ ਰਾਹੀਂ ਆਈਆਂ। ਹਰ ਹੋਰ ਚੈਨਲ — ਅਤੇ ਉਹ ਮਕਾਨ-ਮਾਲਕ ਜਿਸਨੇ ਇਸ਼ਤਿਹਾਰ ਦੇਖ ਕੇ ਫ਼ੋਨ ਕੀਤਾ — ਹਾਲੇ ਵੀ ਸਭ ਕੁਝ ਮਿਲਾ ਕੇ ਗਿਣਿਆ ਜਾਂਦਾ ਹੈ, ਕਿਉਂਕਿ ਕੁਝ ਵੀ ਉਸ ਖਰਚੇ ਨੂੰ ਉਸ ਲੀਡ ਨਾਲ ਨਹੀਂ ਜੋੜਦਾ।",
  "feature.payroll.name": "ਪੇਰੋਲ",
  "feature.payroll.summary":
    "ਮਨਜ਼ੂਰ ਘੰਟੇ ਤਨਖਾਹ ਦੀ ਰਨ ਬਣ ਜਾਂਦੇ ਹਨ, ਨਾਲ ਹਰ ਬੰਦੇ ਦੀ PDF ਪੇਅ-ਸਲਿੱਪ ਜੋ ਤੁਸੀਂ ਹੱਥ ਵਿੱਚ ਦੇ ਸਕਦੇ ਹੋ।",
  "feature.contractor_payouts.name": "ਐਪ ਤੋਂ ਠੇਕੇਦਾਰਾਂ ਨੂੰ ਭੁਗਤਾਨ",
  "feature.contractor_payouts.summary":
    "ਤੁਹਾਡੀ ਸੂਚੀ ਵਿੱਚ ਠੇਕੇਦਾਰ ਵਜੋਂ ਲੱਗੇ ਬੰਦੇ ਦੇ ਮਨਜ਼ੂਰ ਘੰਟੇ ਅਸਲ ਟ੍ਰਾਂਸਫਰ ਬਣ ਕੇ ਉਸ ਦੇ ਬੈਂਕ ਜਾਂਦੇ ਹਨ।",
  "feature.price_book.name": "ਤੁਹਾਡੀ ਪ੍ਰਾਈਸ ਬੁੱਕ",
  "feature.price_book.summary":
    "ਤੁਹਾਡੀਆਂ ਸੇਵਾਵਾਂ ਤੇ ਰੇਟ ਇੱਕੋ ਥਾਂ, ਸਪਰੈੱਡਸ਼ੀਟ ਤੋਂ ਲਿਆਏ ਹੋਏ, ਦੁਬਾਰਾ ਟਾਈਪ ਕੀਤੇ ਬਿਨਾਂ।",
  "feature.material_costs.name": "ਮਟੀਰੀਅਲ ਦੀ ਲਾਗਤ ਅਤੇ ਖਪਤ",
  "feature.material_costs.summary":
    "ਇੱਕ ਲੀਟਰ ਪੇਂਟ ਜਾਂ ਪਲਾਈ ਦੀ ਸ਼ੀਟ ਤੁਹਾਨੂੰ ਕਿੰਨੇ ਦੀ ਪੈਂਦੀ ਹੈ, ਅਤੇ ਇਸ ਆਕਾਰ ਦੀ ਜੌਬ ਕਿੰਨਾ ਖਾਂਦੀ ਹੈ।",
  "feature.team_access.name": "ਟੀਮ ਦੀਆਂ ਭੂਮਿਕਾਵਾਂ ਅਤੇ ਪਹੁੰਚ",
  "feature.team_access.summary":
    "ਇੱਕ-ਇੱਕ ਕਰਕੇ ਤੈਅ ਕਰੋ ਕਿ ਹਰ ਬੰਦਾ ਕੀ ਵੇਖ ਤੇ ਬਦਲ ਸਕਦਾ ਹੈ — ਅਤੇ ਇਹ ਸਰਵਰ 'ਤੇ ਲਾਗੂ ਹੁੰਦਾ ਹੈ, ਸਿਰਫ਼ ਸਕਰੀਨ 'ਤੇ ਨਹੀਂ।",
  "feature.white_label.name": "ਹਰ ਚੀਜ਼ 'ਤੇ ਤੁਹਾਡਾ ਨਾਂ",
  "feature.white_label.summary":
    "ਹਰ ਕੋਟ, ਇਨਵੌਇਸ, ਪੰਨੇ ਅਤੇ ਈਮੇਲ 'ਤੇ ਤੁਹਾਡਾ ਲੋਗੋ ਤੇ ਤੁਹਾਡਾ ਰੰਗ, ਜੋ ਘਰ ਵਾਲਾ ਵੇਖਦਾ ਹੈ।",
  "feature.own_email_domain.name": "ਤੁਹਾਡੇ ਆਪਣੇ ਪਤੇ ਤੋਂ ਈਮੇਲ",
  "feature.own_email_domain.summary":
    "ਡੋਮੇਨ ਇੱਕ ਵਾਰ ਤਸਦੀਕ ਕਰੋ ਅਤੇ ਸਭ ਕੁਝ ਤੁਹਾਡੇ ਵੱਲੋਂ ਜਾਂਦਾ ਹੈ, ਕਿਸੇ ਸਾਂਝੇ ਪਤੇ ਤੋਂ ਨਹੀਂ।",
  "feature.quote_email_wording.name": "ਆਪਣੀ ਨਾਲ ਭੇਜੀ ਜਾਣ ਵਾਲੀ ਈਮੇਲ ਲਿਖੋ",
  "feature.quote_email_wording.summary":
    "ਕੋਟ ਵਾਲੀ ਈਮੇਲ ਕੀ ਕਹਿੰਦੀ ਹੈ, ਹਿੱਸਾ-ਦਰ-ਹਿੱਸਾ ਬਦਲੋ; ਇਹ ਉਸੇ ਭਾਸ਼ਾ ਵਿੱਚ ਰਹਿੰਦੀ ਹੈ ਜਿਸ ਵਿੱਚ ਕੋਟ ਬਣਿਆ ਸੀ।",
  "feature.document_layouts.name": "ਤੁਹਾਡਾ ਆਪਣਾ ਕੋਟ ਤੇ ਇਨਵੌਇਸ ਲੇਆਊਟ",
  "feature.document_layouts.summary":
    "ਚੁਣੋ ਕਿ ਛਪੇ ਦਸਤਾਵੇਜ਼ 'ਤੇ ਕਿਹੜੇ ਹਿੱਸੇ ਆਉਣ, ਅਤੇ ਕਿਹੜਾ ਮੂਲ ਰੂਪ ਵਿੱਚ ਵਰਤਿਆ ਜਾਵੇ।",
  "feature.contract_terms.name": "ਹਰ ਦਸਤਾਵੇਜ਼ 'ਤੇ ਤੁਹਾਡੀਆਂ ਸ਼ਰਤਾਂ",
  "feature.contract_terms.summary":
    "ਭੁਗਤਾਨ ਦੀਆਂ ਸ਼ਰਤਾਂ ਅਤੇ ਠੇਕੇ ਦੀ ਇਬਾਰਤ ਆਪੇ ਉਸ ਨਾਲ ਲੱਗ ਜਾਂਦੀਆਂ ਹਨ ਜੋ ਤੁਸੀਂ ਭੇਜਦੇ ਹੋ।",
  "feature.languages.name": "ਤੁਹਾਡੇ ਗਾਹਕ ਦੀ ਬੋਲੀ",
  "feature.languages.summary":
    "ਗਾਹਕ ਦੀ ਬੋਲੀ ਵਿੱਚ ਕੋਟ ਭੇਜੋ; ਦਸਤਖਤ ਹੋਇਆ ਦਸਤਾਵੇਜ਼ ਉਹੀ ਸ਼ਬਦ ਰੱਖਦਾ ਹੈ ਜਿਨ੍ਹਾਂ ਨਾਲ ਦਸਤਖਤ ਹੋਏ ਸਨ।",
  "feature.ai_copilot.name": "FieldQuo AI ਤੋਂ ਪੁੱਛੋ",
  "feature.ai_copilot.summary":
    "ਆਪਣੇ ਕਾਰੋਬਾਰ ਬਾਰੇ ਸਿੱਧੇ ਸ਼ਬਦਾਂ ਵਿੱਚ ਸਵਾਲ ਪੁੱਛੋ ਅਤੇ ਜਵਾਬ ਤੁਹਾਡੇ ਆਪਣੇ ਅੰਕੜਿਆਂ ਤੋਂ ਮਿਲੇ।",
  "feature.activity_log.name": "ਕਿਸ ਨੇ ਕੀ ਬਦਲਿਆ",
  "feature.activity_log.summary":
    "ਹਰ ਭੇਜਣ, ਸੋਧ ਅਤੇ ਮਨਜ਼ੂਰੀ ਦਾ ਲਗਾਤਾਰ ਰਿਕਾਰਡ, ਨਾਲ ਨਾਂ ਅਤੇ ਸਮਾਂ।",
  "feature.clients.name": "ਗਾਹਕਾਂ ਦੀ ਸੂਚੀ",
  "feature.clients.summary":
    "ਹਰ ਗਾਹਕ, ਉਸ ਦੀਆਂ ਜਾਇਦਾਦਾਂ ਅਤੇ ਇਤਿਹਾਸ, ਜਿੱਥੇ ਵੀ ਹੁਣ ਪਏ ਹਨ ਉੱਥੋਂ ਲਿਆਂਦੇ।",

  "feature.priced_options.limits": "ਇਸ ਪਿੱਛੇ ਦੀ ਕੀਮਤ-ਪ੍ਰਣਾਲੀ ਬਣ ਚੁੱਕੀ ਹੈ ਅਤੇ ਤਿੰਨੇ ਕੋਟ ਪਿੱਛੇ ਹੀ ਤਿਆਰ ਹੋ ਸਕਦੇ ਹਨ, ਪਰ ਇਸ ਲਈ ਅਜੇ ਕੋਈ ਸਕ੍ਰੀਨ ਨਹੀਂ ਹੈ — ਸੋ ਅੱਜ ਤੁਹਾਨੂੰ ਤਿੰਨੇ ਆਪ ਬਣਾਉਣੇ ਪੈਣਗੇ। ਇਸ ਸਹੂਲਤ ਲਈ ਖਰੀਦਣ ਤੋਂ ਪਹਿਲਾਂ ਸਾਡੇ ਨਾਲ ਗੱਲ ਕਰੋ।",
  "footer.links.glossary": "ਸ਼ਬਦਾਵਲੀ",
  "resources.glossary.description": "ਉਹਨਾਂ ਸ਼ਬਦਾਂ ਦੇ ਸਿੱਧੇ-ਸਾਦੇ ਅਰਥ ਜੋ ਕੋਟਾਂ, ਇਕਰਾਰਨਾਮਿਆਂ ਅਤੇ ਲੀਨ ਨੋਟਿਸਾਂ ਵਿੱਚ ਆਉਂਦੇ ਹਨ।",

  // The sign-in / sign-up side panel. It asked for these keys from the day it
  // was written and no catalogue ever defined them, so t() fell through to the
  // English fallback beside each one — a Spanish form with an English panel
  // next to it, which is the first thing a new contractor sees.
  "auth.aside.login.heading": "ਹਰ ਉਹ ਚੀਜ਼ ਜਿਸ ਉੱਤੇ ਤੁਹਾਡਾ ਦਿਨ ਚੱਲਦਾ ਹੈ",
  "auth.aside.login.point1": "ਕੋਟ ਮੌਕੇ 'ਤੇ ਹੀ ਬਣਾਓ ਅਤੇ ਡਰਾਈਵਵੇਅ ਛੱਡਣ ਤੋਂ ਪਹਿਲਾਂ ਭੇਜ ਦਿਓ।",
  "auth.aside.login.point2": "ਵਿਜ਼ਿਟ ਬੁੱਕ ਕਰੋ, ਘੰਟੇ ਤੇ ਸਮਾਨ ਦਾ ਹਿਸਾਬ ਰੱਖੋ, ਅਤੇ ਜਿੰਨਾ ਕੰਮ ਅਸਲ ਵਿੱਚ ਲੱਗਿਆ ਉਸ ਹਿਸਾਬ ਨਾਲ ਇਨਵੌਇਸ ਕਰੋ।",
  "auth.aside.login.point3": "ਆਨਲਾਈਨ ਪੈਸੇ ਲਓ — ਇਨਵੌਇਸ ਉੱਤੇ ਤੁਹਾਡਾ ਲੋਗੋ ਅਤੇ ਭੇਜਣ ਵਾਲੀ ਲਾਈਨ ਵਿੱਚ ਤੁਹਾਡਾ ਨਾਂ।",
  "auth.aside.login.newHere": "ਨਵੇਂ ਹੋ? ਕਾਰੋਬਾਰ ਸ਼ੁਰੂ ਕਰਨ ਵਿੱਚ ਕੁਝ ਮਿੰਟ ਲੱਗਦੇ ਹਨ ਅਤੇ ਪਹਿਲੇ 14 ਦਿਨ ਮੁਫ਼ਤ ਹਨ।",
  "auth.aside.login.newHereCta": "ਆਪਣੇ 14 ਮੁਫ਼ਤ ਦਿਨ ਸ਼ੁਰੂ ਕਰੋ",
  "auth.aside.signup.heading": "ਤੁਸੀਂ ਕੀ ਸੈੱਟ ਕਰ ਰਹੇ ਹੋ",
  "auth.aside.signup.point1": "ਕੋਟ ਅਤੇ ਇਨਵੌਇਸ ਤੁਹਾਡੇ ਲੋਗੋ ਅਤੇ ਤੁਹਾਡੇ ਬ੍ਰਾਂਡ ਰੰਗ ਵਿੱਚ। ਜੋ ਕੁਝ ਤੁਹਾਡਾ ਗਾਹਕ ਵੇਖਦਾ ਹੈ, ਉਸ ਵਿੱਚ ਸਾਡਾ ਜ਼ਿਕਰ ਨਹੀਂ ਹੁੰਦਾ।",
  "auth.aside.signup.point2": "ਕੰਮ, ਵਿਜ਼ਿਟਾਂ, ਘੰਟੇ ਅਤੇ ਸਮਾਨ ਕੋਟ ਦੇ ਮੁਕਾਬਲੇ ਜੋੜੇ ਜਾਂਦੇ ਹਨ, ਤਾਂ ਜੋ ਤੁਹਾਨੂੰ ਪਤਾ ਲੱਗੇ ਕਿ ਹਰ ਕੰਮ ਨੇ ਕਿੰਨਾ ਕਮਾਇਆ।",
  "auth.aside.signup.point3": "ਇੱਕ ਬੁਕਿੰਗ ਪੰਨਾ, ਇੱਕ ਵੈੱਬਸਾਈਟ ਅਤੇ ਆਨਲਾਈਨ ਭੁਗਤਾਨ — ਸਾਰੇ ਇੱਕੋ ਕੈਲੰਡਰ ਵੱਲ ਇਸ਼ਾਰਾ ਕਰਦੇ ਹਨ।",
  "auth.aside.signup.billing": "{trial}। ਅੱਜ ਨਾ ਕਾਰਡ ਨਾ ਪਲਾਨ — 14 ਮੁਫ਼ਤ ਦਿਨ ਖ਼ਤਮ ਹੋਣ ਤੋਂ ਪਹਿਲਾਂ ਤੁਸੀਂ ਐਪ ਦੇ ਅੰਦਰੋਂ ਪਲਾਨ ਚੁਣਦੇ ਹੋ, ਅਤੇ ਉਦੋਂ ਤੱਕ ਕੋਈ ਚਾਰਜ ਨਹੀਂ ਲੱਗਦਾ।",
  "auth.aside.trades": "{count} ਕਿੱਤਿਆਂ ਲਈ ਬਣਾਇਆ ਗਿਆ, ਪੇਂਟਿੰਗ ਤੋਂ ਲੈ ਕੇ ਛੱਤਾਂ ਤੱਕ।",
};

const tl = {
  "nav.features": "Mga Feature",
  "nav.product": "Produkto",
  "nav.pricing": "Presyo",
  "pricing.group.winning": "Pagkuha ng trabaho",
  "pricing.group.doing": "Paggawa ng trabaho",
  "pricing.group.paid": "Pagsingil",
  "pricing.group.running": "Pagpapatakbo ng negosyo",
  "pricing.includedTitle": "Nasa bawat plano ang lahat",
  "pricing.includedBody": "Walang tier na nagbubukas ng job costing, walang upgrade para sa AI, walang add-on para makatanggap ng bayad. Sa dami lang ng tao nagkakaiba ang mga plano — wala nang iba.",
  "pricing.includedMore": "Maikling listahan lang iyan. Tingnan ang lahat ng ginagawa ng FieldQuo →",
  "nav.allFeatures": "Lahat ng feature",
  "nav.compare": "Ikumpara",
  "nav.savings": "Matitipid",
  "nav.glossary": "Glosaryo ng trabaho",
  "product.allFeatures.label": "Lahat ng feature",
  "product.allFeatures.desc": "Bawat bahagi ng FieldQuo, at ang silbi nito sa iyo",
  "product.compare.label": "Ikumpara",
  "product.compare.desc": "FieldQuo laban sa Jobber, Housecall Pro, ServiceTitan at Projul",
  "nav.industries": "Mga Industriya",
  "nav.resources": "Mga Resource",
  "nav.contact": "Kontak",
  "nav.login": "Mag-log in",
  "nav.signup": "Libreng subok",
  "nav.dashboard": "Pumunta sa dashboard",

  "product.quoting.label": "Quotes at Invoicing",
  "product.quoting.description":
    "Gumawa at magpadala ng propesyonal na quote sa loob ng ilang minuto",
  "product.scheduling.label": "Scheduling at Dispatch",
  "product.scheduling.description":
    "Online na booking, appointment, at pag-assign ng trabaho",
  "product.team.label": "Team at Payroll",
  "product.team.description":
    "Timesheet, bayad sa contractor, access ayon sa role",
  "product.analytics.label": "Analytics at AI",
  "product.analytics.description":
    "Alamin ang iyong mga numero — at kung ano ang gagawin dito",

  "hero.title":
    "Mga quote, invoice at scheduling para sa field service teams",
  "hero.subtitle":
    "Gumawa ng quote sa site, ipadala bago ka pa umalis, at mabayaran nang hindi na kailangang manghabol.",
  "hero.cta": "Simulan ang libreng subok",
  "home.closing.title": "Handa nang ipadala ang iyong unang quote?",
  "hero.ctaSecondary": "Tingnan kung paano ito gumagana",
  "hero.emailPlaceholder": "ikaw@iyongkompanya.com",
  "hero.requestDemo": "Humiling ng demo",
  "hero.demo.title": "Mag-book ng 30-minutong demo",
  "hero.demo.openCta": "Mag-book ng demo o tawag pabalik",
  "hero.demo.openHint": "30 minuto, live, walang slides. O iwan ang numero mo at kami ang tatawag.",
  "hero.demo.close": "Isara",
  "hero.demo.modeSlot": "Pumili ng oras",
  "hero.demo.modeCallback": "Tawagan ako",
  "hero.demo.phone": "Numero ng telepono",
  "hero.demo.whenBest": "Pinakamainam na oras para tawagan ka (opsyonal)",
  "hero.demo.requestCallback": "Humiling ng tawag pabalik",
  "hero.demo.callbackSent": "Tapos na — tatawagan ka namin agad.",
  "hero.demo.callbackBody": "Tatawagan namin ang {phone}. Kung hindi ka namin maabot, ie-email namin ang {email}.",
  "hero.demo.subtitle": "Pumili ng oras at ipapakita namin sa iyo ang FieldQuo nang live.",
  "hero.demo.loading": "Naglo-load ng mga oras…",
  "hero.demo.noSlots": "Walang bukas na oras ngayon — mag-email sa hello@fieldquo.com at aayusin namin.",
  "hero.demo.name": "Iyong pangalan",
  "hero.demo.email": "Work email",
  "hero.demo.company": "Kompanya (opsyonal)",
  "hero.demo.pickSlot": "Pumili ng oras sa itaas",
  "hero.demo.confirmWithTime": "Kumpirmahin ang {time}",
  "hero.demo.confirmedTitle": "Naka-book ka na!",
  "hero.demo.confirmedBody": "Tingnan ang {email} para sa iyong calendar invite. Kita tayo sa {when}.",
  "hero.demo.genericError": "May nangyaring mali — pakisubukan ulit.",
  "hero.sending": "Ipinapadala…",
  "hero.demoThanks":
    "Salamat — makikipag-ugnayan kami agad para ayusin ang iyong demo.",
  "hero.tabs.quotes.label": "Mga Quote",
  "hero.tabs.quotes.headline":
    "Magpadala ng propesyonal na quote sa minuto, hindi oras",
  "hero.tabs.quotes.body":
    "Gumawa ng quote gamit ang sarili mong presyo, kategorya ng serbisyo at litrato — inaaprubahan ito online ng kliyente, walang paulit-ulit na usapan.",
  "hero.tabs.quotes.alt": "Isang kontratista na gumagawa ng quote sa tablet sa labas ng bahay ng kliyente habang tinitingnan niya ito sa kanyang telepono",
  "hero.tabs.scheduling.label": "Scheduling",
  "hero.tabs.scheduling.headline":
    "Hayaang mag-book ang kliyente diretso mula sa iyong website",
  "hero.tabs.scheduling.body":
    "Isang booking page na nagpapakita ng totoo mong availability, nag-a-assign ng tamang tao sa team, at kusang nagkukumpirma.",
  "hero.tabs.scheduling.alt": "Isang kliyenteng pumipili ng oras ng appointment sa booking page ng kontratista gamit ang kanyang telepono",
  "hero.tabs.invoicing.label": "Invoicing",
  "hero.tabs.invoicing.headline": "Mabayaran nang hindi na manghahabol",
  "hero.tabs.invoicing.body":
    "Gawing invoice ang aprubadong quote sa isang click, at makakabayad online ang kliyente sa oras na dumating ito sa inbox nila.",
  "hero.tabs.invoicing.alt": "Isang kliyenteng nagbabasa ng quote sa kanyang telepono, may Approve na buton sa ibaba",
  "hero.tabs.analytics.label": "Analytics",
  "hero.tabs.analytics.headline":
    "Alamin kung magkano ang sisingilin, bago ka manghula",
  "hero.tabs.analytics.body":
    "Tingnan ang totoong gastos mo, ang pinakamababang presyo bawat trabaho, at kung paano ka kumpara sa ibang negosyo sa larangan mo.",
  "hero.tabs.analytics.alt": "Isang dashboard na nagpapakita ng gastos bawat trabaho, pinakamababang presyo, at kung paano nakukumpara ang iyong mga presyo sa ibang kumpanya sa iyong hanapbuhay",

  "features.everything":
    "Lahat ng kailangan ng negosyo mo, sa iisang lugar",
  "features.anyTrade": "Ginawa para sa anumang trabaho",

  "ai.badge": "FieldQuo AI",
  "ai.title": "Magtanong sa negosyo mo, makakuha ng totoong sagot",
  "ai.body":
    "Binabasa ng FieldQuo AI ang sarili mong mga quote, invoice at gastos — hindi generic na payo. Itanong kung kumusta ang conversion rate mo ngayong buwan, o kung mas mura ba ang materyales noong isang buwan, at makakuha ng sagot base sa totoo mong numero.",
  "ai.samples.pricing":
    "“Masyado ba akong mababa magpresyo kumpara noong nakaraang quarter?”",
  "ai.samples.topClients":
    "“Sinong mga kliyente ang pinakamalaki ang binayad ngayong taon?”",
  "ai.samples.materials":
    "“Dapat ba akong mag-stock ng materyales ngayon?”",
  "ai.chat.question": "Kumusta ang quote conversion rate ko ngayong buwan?",
  "ai.chat.answer":
    "Nakapagpadala ka ng 14 na quote at 6 ang naaprubahan — 43% conversion rate, mula 31% noong isang buwan. Ang mga quote mo sa pagpipinta ang pinakamataas ang conversion.",

  "resources.title": "Libreng resources",
  "resources.help.description":
    "Mga gabay sa pag-setup at paggamit ng FieldQuo",
  "resources.faq.description": "Mabilis na sagot sa madalas itanong",
  "resources.contact.description": "Makipag-usap sa totoong tao",

  "pricing.popular": "Pinakasikat",
  "pricing.selected": "Napili",
  "pricing.firstMonth": "Unang 14 na araw",
  "pricing.free": "Libre",
  "pricing.then": "Pagkatapos",
  "pricing.perMonthShort": "/buwan",
  "pricing.seatsUnlimited": "Walang limitasyong employee account",
  "pricing.seatsOne": "1 employee account",
  "pricing.seatsMany": "{count} na employee account",
  "pricing.rbacSeats": "1 master account + {count} na RBAC seat",
  "pricing.crewIncluded": "{count} miyembro ng crew kasama — libre",
  "pricing.custom.title": "Kailangan ng mas maraming tao? Gumawa ng custom na plan.",
  "pricing.custom.body": "Lampas sa {baseSeats} seats, magdagdag hangga't kailangan. Bawat seat na idadagdag ay may kasamang crew member, sa {seatPrice} bawat seat kada buwan — parehong hakbang ng hagdan sa itaas.",
  "pricing.custom.seats": "Seats",
  "pricing.custom.quickPicks": "Mabilis na pili",
  "pricing.custom.fewer": "Bawas isang seat",
  "pricing.custom.more": "Dagdag isang seat",
  "pricing.custom.cap": "Hanggang {maxSeats} seats at {maxCrew} crew — {maxPeople} tao lahat. Mas malaki pa?",
  "pricing.custom.contact": "Makipag-ugnayan sa amin",
  "pricing.custom.annual": "o {amount} kada taon, sinisingil taon-taon",
  "pricing.annualDeal.payMonths": "magbayad ng {paid} buwan, makakuha ng 12 (makatipid ng {saves} kumpara sa buwanan)",
  "pricing.annualDeal.payOneMonth": "magbayad ng 1 buwan, makakuha ng 12 (makatipid ng {saves} kumpara sa buwanan)",
  "pricing.annualDeal.saves": "makatipid ng {saves} ({percent}%) kumpara sa 12 × buwanan",
  "pricing.annualDeal.noDiscount": "walang diskwento sa taunan — kapareho ng 12 × buwanan",
  "pricing.annualDeal.costsMore": "walang diskwento sa taunan — mas mahal nang {extra} kaysa 12 × buwanan",
  "pricing.annualDeal.noMonthly": "taunan lamang — walang buwanang presyong maihahambing",
  "pricing.annualDeal.none": "Walang taunang opsyon",
  "pricing.offer.perMonth": "{amount}/buwan",
  "pricing.offer.regularPrice": "regular na presyo",
  "pricing.offer.billedYearly": "Sinisingil ng {amount} minsan sa isang taon",
  "pricing.offer.billedYearOne": "Sinisingil ng {amount} para sa unang taon",
  "pricing.offer.youSaveYear": "Makakatipid ka ng {amount} kada taon",
  "pricing.offer.youSaveYearOne": "Makakatipid ka ng {amount} sa unang taon",
  "pricing.offer.firstYearThen": "Sa unang 12 buwan, pagkatapos {amount}/taon",
  "pricing.offer.firstMonthsThen": "Sa unang {months} buwan, pagkatapos {amount}/buwan",
  "pricing.offer.firstMonthThen": "Sa unang buwan, pagkatapos {amount}/buwan",
  "pricing.offer.endsOn": "Matatapos ang alok sa {date}",
  "pricing.offer.ribbon": "Makatipid ng {percent}%",
  "pricing.offer.tabYear": "1 taong commitment",
  "pricing.offer.tabSave": "makatipid ng {percent}%",
  "pricing.offer.tabSaveUpTo": "makatipid ng hanggang {percent}%",
  "pricing.offer.tabMonthly": "Buwanan",
  "pricing.offer.withheld": "Ang presyong {label} ay para sa bagong plan o sa pagbabagong magsisimula sa iyong renewal — hindi sa taunang upgrade na ginawa ngayon.",
  "pricing.seatsOneIncluded": "1 seat — quoting, trabaho at invoicing",
  "pricing.seatsManyIncluded": "{count} seats — quoting, trabaho at invoicing",
  "pricingPage.currencyBasis": "Iisang set ng presyo. Ang pera na sisingilin sa iyo ay batay sa business address na ibibigay mo sa pag-sign up: ang mga kumpanyang Canadian ay sinisingil sa Canadian dollars, ang mga Australian sa Australian dollars, ang mga taga-UK sa British pounds, ang mga taga-EU sa euro, at ang mga kumpanya sa ibang lugar sa US dollars — parehong halaga, hindi kinonvert.",
  "pricingPage.currencyPicker": "Ipakita ang presyo sa",
  "pricingPage.vatNote": "Ang mga presyo sa pounds at euro ay bago ang VAT: kung saan may VAT, idinadagdag ito sa checkout ayon sa rate ng bansa mo, at walang sisingilin kung magbibigay ka ng valid na VAT number.",
  "pricing.fullAccess":
    "Buong access — quotes, invoicing, scheduling, analytics",
  "pricing.quoteLimit": "Hanggang {count} na quote bawat buwan",
  "pricing.aiIncluded": "Kasama ang AI copilot",

  "faq.title": "Mga madalas itanong",
  "faq.items.install.q": "Kailangan ko bang mag-install ng kahit ano?",
  "faq.items.install.a":
    "Hindi — gumagana ang FieldQuo nang buo sa iyong browser. Magagamit mo rin ito sa telepono.",
  "faq.items.onlinePayment.q":
    "Puwede bang magbayad online ang mga kliyente ko?",
  "faq.items.onlinePayment.a":
    "Oo. Ikonekta ang sarili mong Stripe account at makakabayad ang kliyente diretso mula sa invoice email — diretso sa iyo ang pera.",
  "faq.items.financing.q": "Puwede bang magbayad nang hulugan ang mga kliyente ko?",
  "faq.items.financing.a":
    "Oo, kung saan ini-enable ito ng Stripe para sa negosyo mo. I-on ang pay-over-time sa Settings → Payments at puwedeng bayaran ng mga kliyente ang invoice nang hulugan gamit ang Klarna sa checkout — o ang Affirm, kung saan lang ina-approve ng Stripe ang negosyo mo para dito. Ang provider ang nagpapasya kung maaaprubahan ang kliyente mo, at natatanggap mo nang buo ang halaga nang maaga, bawas ang fees, ayon sa karaniwan mong payout schedule (puwedeng umabot nang hanggang dalawang business day bago ma-settle ang Affirm).",
  "faq.items.permissions.q":
    "Makokontrol ko ba kung ano ang nakikita at ginagawa ng mga empleyado ko?",
  "faq.items.permissions.a":
    "Oo. May role ang bawat miyembro ng team — employee, supervisor o admin — na nagtatakda kung ano ang puwede nilang gawin, i-assign at makita.",
  "faq.items.trade.q": "Paano kung wala sa listahan ang trabaho ko?",
  "faq.items.trade.a":
    "Gumagana ang FieldQuo para sa anumang contracting o home service na negosyo. Puwede mong buksan o isara ang mga kategorya ng serbisyo at itakda ang sarili mong presyo.",
  "faq.items.contract.q": "May kontrata ba o pangmatagalang commitment?",
  "faq.items.contract.a":
    "Wala. Buwan-buwan ang mga plano — puwedeng kanselahin anumang oras.",

  "features.title": "Lahat ng kailangan para patakbuhin ang trabaho",
  "features.quotes.title": "Quote sa loob ng ilang minuto",
  "features.quotes.body":
    "Magpresyo mula sa sarili mong katalogo, magdagdag ng litrato, at magpadala ng quote na maaaring aprubahan ng kliyente sa telepono.",
  "features.invoices.title": "Mga invoice na nababayaran",
  "features.invoices.body":
    "Gawing invoice ang aprubadong quote sa isang click, tumanggap ng bayad sa card, at subaybayan ang natitirang balanse.",
  "features.scheduling.title": "Scheduling na maaasahan",
  "features.scheduling.body":
    "Mag-book ng trabaho, mag-assign ng crew, at hayaan ang kliyente na pumili ng oras mula sa totoo mong availability.",
  "features.followups.title": "Awtomatikong follow-up",
  "features.followups.body":
    "Ang mga quote na walang sagot at overdue na invoice ay awtomatikong pinapaalalahanan, sa sarili mong salita.",

  "pricing.title": "Simple at malinaw na presyo",
  "pricing.subtitle":
    "Kasama sa bawat plano ang quotes, invoicing at scheduling. Piliin ang akma sa laki ng inyong team.",
  "pricing.month": "/buwan",
  "pricing.cta": "Simulan ang libreng subok",
  "pricing.empty":
    "Tinatapos pa ang mga plano — bumalik mamaya, o makipag-ugnayan para sa early access na presyo.",

  "contact.title": "Kausapin kami",
  "contact.subtitle":
    "Mga tanong tungkol sa produkto, presyo, o paglipat ng inyong data.",
  "contact.name": "Pangalan mo",
  "contact.email": "Email",
  "contact.message": "Mensahe",
  "contact.send": "Ipadala ang mensahe",
  "contact.sending": "Ipinapadala…",
  "contact.sent": "Salamat — makikipag-ugnayan kami agad.",
  "contact.error": "May nagkamali. Subukan ulit, o mag-email sa amin nang diretso.",

  "booking.work.serviceLabel": "Anong klaseng trabaho ito?",
  "booking.work.serviceUnsure": "Hindi pa sigurado",
  "booking.work.notesLabel": "May iba pa bang dapat naming malaman?",
  "booking.work.notesPlaceholder":
    "Ano ang kailangang gawin, gaano kalaki, anumang hindi karaniwan…",
  "booking.work.notesHint": "Opsyonal — para handa kami pagdating.",
  "booking.mode.howTitle": "Paano mo gustong magkita tayo?",
  "booking.mode.whereTitle": "Saan kami pupunta?",
  "booking.mode.addressHint": "Kailangan para sa on-site na pagbisita — at nagagawa naming itago ang mga oras na hindi kami makakarating sa takdang oras.",
  "booking.mode.addressHintPlain": "Kailangan para sa on-site na pagbisita.",
  "booking.mode.travelChecking": "Tinitingnan kung anong mga oras kami makakarating sa address na ito…",
  "booking.mode.travelApplied": "Ipinapakita ang mga oras na makakarating kami sa {address} sa takdang oras.",
  "booking.mode.travelNotFound": "Hindi namin nahanap ang address na iyan sa mapa, kaya ipinapakita ang lahat ng oras. Suriin ito bago mag-book.",
  "booking.mode.timeUnreachable": "Hindi puwede ang oras na iyan para sa address na ito — hindi kami makakarating sa takdang oras.",
  "booking.mode.pickAnotherTime": "Pumili ng ibang oras",
  "booking.mode.phoneToRing": "Numero ng teleponong tatawagan",
  "booking.mode.phoneHint": "Tatawagan namin ang numerong ito sa oras na pinili mo.",
  "booking.mode.feeWord": "bayad sa booking",

  "footer.product": "Produkto",
  "footer.company": "Kompanya",
  "footer.legal": "Legal",
  "footer.privacy": "Privacy",
  "footer.terms": "Mga Tuntunin",
  "footer.security": "Seguridad",
  "footer.rights": "Nakalaan ang lahat ng karapatan.",
  "footer.tagline":
    "Ang all-in-one platform para sa mga contractor at home service pro — quotes, scheduling, invoicing at bayad sa iisang lugar.",
  "footer.links.help": "Help Center",
  "footer.links.faq": "Mga madalas itanong",
  "footer.links.blog": "Blog",
  "footer.links.contact": "Makipag-ugnayan",
  "footer.links.about": "Tungkol sa amin",
  "footer.links.careers": "Mga trabaho",
  "footer.links.privacy": "Patakaran sa privacy",
  "footer.links.terms": "Mga tuntunin ng serbisyo",
  "footer.links.security": "Seguridad",

  "theme.label": "Tema",
  "theme.light": "Maliwanag",
  "theme.dark": "Madilim",
  "theme.system": "Sundan ang system",

  "pricingPage.title": "Simple at malinaw na presyo",
  "pricingPage.subtitle":
    "Kasama sa bawat plano ang mga quote, invoicing at scheduling. Piliin ang planong bagay sa laki ng inyong team.",
  "pricingPage.perMonth": "/buwan",
  "pricingPage.currencyNote":
    "Lahat ng presyo ay nasa {currency}. Ang currency ng inyong billing ay nakabatay sa bansang pipiliin ninyo sa pag-sign up.",
  "pricingPage.taxNote": "Hindi pa kasama ang mga buwis.",
  "pricingPage.processingFees": "Pagtanggap ng bayad: {card} bawat transaksyon sa card at {debit} sa bank debit sa Canada, ibinabawas sa bawat bayad bago umabot sa bangko mo — hindi kailanman sinisingil nang hiwalay, at walang buwanang bayad para sa pagtanggap ng bayad.",
  "pricingPage.videoPosts": "Mga video post: {included} bawat buwan ang kasama sa bawat plan. Ang video pack ay {price}/buwan para sa hanggang {videos} pa — bawat video hanggang {length}, at isang beses lang binibilang ang isang video sa Instagram, Facebook at TikTok.",
  "pricingPage.emptyTitle":
    "Tinatapos pa ang mga plano — bumalik po kayo mamaya.",
  "pricingPage.emptyCta": "Tanungin kami tungkol sa early access pricing",

  "notFound.title": "Hindi namin makita ang page na iyon",
  "notFound.body":
    "Maaaring sira ang link o nailipat na ang page. Madalas naputol sa gitna ang mahahabang link sa text message — tingnan kung buo ang address na hawak ninyo.",
  "notFound.home": "Bumalik sa home",

  "common.loading": "Naglo-load…",
  "common.learnMore": "Alamin pa",
  "common.getStarted": "Magsimula",
  "common.back": "Bumalik",

  // ── Feature names, from lib/marketing/featureMatrix.js ──────────────────
  //
  // Trade terms, not software words. Where the trade has its own word in this
  // language it is used in preference to a translation of the English one.
  // Where the trade genuinely says the English word, the loanword stays and
  // scripts/check-feature-labels.mjs carries the exemption with a reason, so
  // an untranslated line cannot hide behind that argument.
  "feature.leads.name": "Pagsubaybay sa mga lead",
  "feature.leads.summary":
    "Lahat ng tanong sa isang listahan, nakaayos mula mainit hanggang malamig, at isang click para gawing quote.",
  "feature.lead_form.name": "Lead form para sa website mo",
  "feature.lead_form.summary":
    "Isang form na pwedeng ilagay sa kahit anong site; ang sagot ay dumadaan sa listahan ng lead mo, hindi sa inbox.",
  "feature.quotes.name": "Mga quote",
  "feature.quotes.summary":
    "Gumawa ng quote mula sa sarili mong presyo, hatiin ayon sa kuwarto o bahagi ng trabaho, at maglagay ng litrato.",
  "feature.priced_options.name": "Mabuti, mas mabuti, pinakamabuti",
  "feature.priced_options.summary":
    "Isang trabaho, tatlong presyo — ang kliyente ang pipili ng gusto niya.",
  "feature.quote_send.name": "Ipadala ang quote sa email",
  "feature.quote_send.summary":
    "Isang pindot at padala ang quote mula sa email mo, may kalakip na PDF, sa wika ng kliyente.",
  "feature.quote_pdf.name": "Quote PDF sa kulay mo",
  "feature.quote_pdf.summary":
    "PDF na may logo at kulay ng negosyo mo — walang nakasulat na FieldQuo.",
  "feature.online_approval.name": "Aprubado at pirmado online ng kliyente",
  "feature.online_approval.summary":
    "Bubuksan ng kliyente ang link, pipili ng dagdag, pipirma, at umaandar na ang trabaho — walang print, walang habulan sa telepono.",
  "feature.ai_quote_review.name": "Pagsusuri ng quote gamit ang AI",
  "feature.ai_quote_review.summary":
    "Bago mo ipadala: ano ang nakalimutan mo, saan tumatapat ang presyo sa mga napanalunan mo, at mas malinaw na pananalita.",
  "feature.add_on_upsell.name": "Mga mungkahing dagdag",
  "feature.add_on_upsell.summary":
    "Mga opsyonal na dagdag sa dulo ng quote, presyo mula sa dati mong trabaho, na pwedeng i-tsek ng kliyente.",
  "feature.follow_ups.name": "Awtomatikong follow-up",
  "feature.follow_ups.summary":
    "Ang quote na hindi sinasagot ay hinahabol ayon sa iskedyul mo, sa sarili mong salita, kahit hindi mo na maalala.",
  "feature.voice_receptionist.name": "AI na receptionist",
  "feature.voice_receptionist.summary":
    "Sumasagot sa telepono habang nasa hagdan ka, kinukuha ang detalye, nagbu-book ng bisita, at iniiwan sa iyo ang recording.",
  "feature.voice_callbacks.name": "Tawag ng kumpirmasyon",
  "feature.voice_callbacks.summary":
    "Tumatawag muna ang assistant para kumpirmahin ang mga appointment bukas, para hindi masayang ang umaga mo sa hindi dumating.",
  "feature.call_to_quote.name": "Quote na hango sa tawag",
  "feature.call_to_quote.summary":
    "Ang inilarawan ng tumawag ay bumabalik bilang draft na quote na bubuksan, itatama, at ipapadala mo.",
  "feature.booking_page.name": "Online na booking page",
  "feature.booking_page.summary":
    "Pumipili ang kliyente ng oras mula sa totoong bakante mo, kasama na ang biyahe at ang oras ng pagdating.",
  "feature.booking_deposit.name": "Deposito para mahawakan ang oras",
  "feature.booking_deposit.summary":
    "Singilin ang bayad sa pagbisita habang nagbu-book, at ibawas ito sa invoice kapag natuloy ang trabaho.",
  "feature.website_builder.name": "Sarili mong website",
  "feature.website_builder.summary":
    "Isang site na isinulat mula sa sinabi mo na sa amin, nasa sarili mong address, at maaari mong baguhin bawat bahagi.",
  "feature.instant_quotes.name": "Instant na online na tantiya",
  "feature.instant_quotes.summary":
    "Sumasagot ang bisita ng ilang tanong at agad na nakakakuha ng saklaw ng presyo, base sa presyong itinakda mo.",
  "feature.self_quote.name": "Ang kliyente mismo ang magpepresyo",
  "feature.self_quote.summary":
    "Isang pampublikong form kung saan inilalarawan ng may-bahay ang trabaho at naglalagay ng litrato; dumarating ito bilang simulang quote.",
  "feature.kitchen_designer.name": "Taga-disenyo ng kusina at cabinet",
  "feature.kitchen_designer.summary":
    "Iguhit ang hanay, pumili ng finish, at diretsong papasok sa quote ang presyo ng cabinet at ang floor plan.",
  "feature.paint_takeoff.name": "Pintura na pinepresyo ayon sa production rate",
  "feature.paint_takeoff.summary":
    "Sukatin ang kuwarto o ang harapan, piliin ang ibabaw, at kinukuwenta ng quote ang oras mula sa iyong mga rate at ang galon mula sa coverage.",
  "feature.aerial_measure.name": "Sukat mula sa himpapawid",
  "feature.aerial_measure.summary":
    "I-type ang address at makuha ang sukat at slope ng bubong, o bakasin ang daanan o patio, nang hindi pumupunta doon.",
  "feature.funnels.name": "Mga funnel ng lead",
  "feature.funnels.summary":
    "Mga landing page na paso-paso para sa isang ad o flyer, may bilang kung saan umaalis ang mga tao.",
  "feature.email_campaigns.name": "Mga kampanya sa email",
  "feature.email_campaigns.summary":
    "Isang sulat lang, ipadala sa listahan ng kliyente mula sa sarili mong email, at tingnan kung sino ang naabot.",
  "feature.door_hanger_routes.name": "Mga ruta ng door hanger",
  "feature.door_hanger_routes.summary":
    "Planuhin ang mga kalye, i-assign ang mga ito, at markahan ang bawat hinto habang nililibot ng crew mo ang lugar.",
  "feature.review_requests.name": "Paghingi ng review",
  "feature.review_requests.summary":
    "Kapag minarkahang tapos na ang trabaho, isang magalang na hiling ng review ang natatanggap ng kliyente.",
  "feature.testimonials.name": "Mga testimonial sa site mo",
  "feature.testimonials.summary":
    "Tipunin ang sinabi ng mga kliyente at ipakita ito sa website at sa mga quote mo.",
  "feature.referrals.name": "Mag-refer ng ibang kontratista",
  "feature.referrals.summary":
    "Kapag may plano ka, magpadala ng imbitasyon; makakakuha siya ng isang libreng buwan kapag pumili siya ng plano, at ikaw kapag nagsimula siyang magbayad.",
  "feature.embeds.name": "Mga widget na idinidikit",
  "feature.embeds.summary":
    "Idikit ang isang linya sa website na meron ka na para ilagay ang booking, quote form o mga review mo.",
  "feature.bio_link.name": "Isang link para sa lahat ng profile",
  "feature.bio_link.summary":
    "Isang pahinang may pangalan mo, para sa Instagram o sa sticker ng trak, na nagtuturo sa lahat ng alok mo.",
  "feature.subcontractor_bids.name": "Mga subcontractor",
  "feature.subcontractor_bids.summary":
    "Itago sa file ang mga kumpanyang kinukuha mo, ilagay ang isa sa isang trabaho sa napagkasunduang presyo, itala ang ibinabayad mo sa kanila kasama ang kabuuan para sa taon, at subaybayan ang mga petsa ng kanilang insurance at clearance.",
  "feature.jobs.name": "Mga trabaho",
  "feature.jobs.summary":
    "Ang aprubadong quote ay nagiging trabaho na may saklaw, address at papeles na kasama na.",
  "feature.scheduling.name": "Scheduling at dispatch",
  "feature.scheduling.summary":
    "Ilagay ang mga bisita sa kalendaryo, i-assign kung sino ang pupunta, at makita ang buong linggo ng crew nang sabay.",
  "feature.crew_shifts.name": "Mga shift ng crew",
  "feature.crew_shifts.summary":
    "Gawin ang rota para sa susunod na linggo, i-publish, at makikita ng bawat isa ang sarili niyang shift.",
  "feature.hr_compliance.name": "Mga dokumento ng empleyado, onboarding at mga patakaran",
  "feature.hr_compliance.summary":
    "Isang file bawat tao: mga sertipiko at lisensya na may paalala ng pag-expire, checklist ng bagong hire, mga patakarang nilagdaan sa pangalan, at compliance view kung sino ang kulang ng ano.",
  "feature.recurring_jobs.name": "Mga paulit-ulit na trabaho",
  "feature.recurring_jobs.summary":
    "Lingguhan, buwanan o pana-panahong trabaho na kusang bumabalik sa kalendaryo.",
  "feature.appointment_reminders.name": "Paalala sa appointment",
  "feature.appointment_reminders.summary":
    "Nakakatanggap ng text ang kliyente bago ka dumating, kaya mas kaunti ang saradong pintuan pagdating mo.",
  "feature.client_reschedule.name": "Ang kliyente na ang naglilipat ng oras",
  "feature.client_reschedule.summary":
    "May link sa kumpirmasyon para mailipat ng kliyente ang bisita nang hindi ka tinatawagan.",
  "feature.job_costing.name": "Costing ng trabaho",
  "feature.job_costing.summary":
    "Ang lakas-paggawa, materyales at gastos kumpara sa presyong ibinigay mo, para malaman mo ang totoong kinita.",
  "feature.materials.name": "Materyales sa trabaho",
  "feature.materials.summary":
    "Ano ang napunta sa site, magkano ang halaga, at ano pa ang bibilhin.",
  "feature.job_photos.name": "Litrato bago at pagkatapos",
  "feature.job_photos.summary":
    "Mga litratong nakatali sa trabaho, handang ilagay sa quote, invoice o website mo.",
  "feature.checklists.name": "Mga checklist sa trabaho",
  "feature.checklists.summary":
    "Listahan ng dapat gawin sa site, na minamarkahan ng mismong gumagawa.",
  "feature.suggested_tasks.name": "Mga mungkahing susunod na hakbang",
  "feature.suggested_tasks.summary":
    "Ang trabaho mismo ang nagmumungkahi ng mga gawaing karaniwang kailangan dito, para walang makalimutan.",
  "feature.tasks.name": "Listahan ng gagawin",
  "feature.tasks.summary":
    "Lahat ng dapat habulin, nakasunod sa kung alin ang pinakamasakit kapag hinayaan mo.",
  "feature.work_areas.name": "Mga lugar ng trabaho",
  "feature.work_areas.summary":
    "Hatiin ang malaking trabaho sa mga kuwarto o sona at ibigay ang bawat isa sa ibang tao.",
  "feature.time_clock.name": "Pag-clock in at clock out",
  "feature.time_clock.summary":
    "Nagcha-clock in ang crew sa mismong trabahong ginagawa nila, kahit anong telepono ang meron sila.",
  "feature.timesheets.name": "Timesheet na ikaw ang nag-a-aprub",
  "feature.timesheets.summary":
    "Ang oras ay nakatali sa totoong trabaho; ikaw ang nag-a-aprub bago ito maging sahod.",
  "feature.crew_inbox.name": "Inbox ng crew",
  "feature.crew_inbox.summary":
    "Nagte-text ang crew mo ng litrato at update sa isang numero, at kusang napupunta ang mga ito sa tamang trabaho.",
  "feature.time_off.name": "Mga day off at bakasyon",
  "feature.time_off.summary":
    "Ang hiling ay napupunta sa tamang manager, kusang naiipon ang balanse, at alam ito ng kalendaryo.",
  "feature.invoices.name": "Mga invoice",
  "feature.invoices.summary":
    "Ang aprubadong quote ay nagiging invoice na kamukha ng quote, dahil doon mismo galing.",
  "feature.invoice_send.name": "Magpadala ng invoice",
  "feature.invoice_send.summary":
    "Ipinapadala sa email mula sa address mo, may link sa invoice at button para makabayad agad.",
  "feature.invoice_changes.name": "Nababago ang invoice, may tala",
  "feature.invoice_changes.summary":
    "Baguhin ang naipadalang invoice at nananatili ang luma, kaya walang tanong sa napagkasunduan.",
  "feature.card_payments.name": "Mabayaran sa pamamagitan ng card",
  "feature.card_payments.summary":
    "Nagbabayad ang kliyente mula sa telepono niya at diretso sa account mo ang pera, hindi sa amin.",
  "feature.offline_payment_methods.name": "Lahat ng ibang paraan para mabayaran",
  "feature.offline_payment_methods.summary":
    "E-transfer, tseke, cash — Zelle, Venmo, Cash App at check sa US — nakalimbag sa invoice kasama kung saan ipadadala.",
  "feature.stripe_connect.name": "Sarili mong payout account",
  "feature.stripe_connect.summary":
    "Ikonekta ang bangko mo minsan lang; diretso doon ang bawat bayad ng kliyente.",
  "feature.financing.name": "Payagang magbayad buwan-buwan",
  "feature.financing.summary":
    "Buksan ang hulugang bayad sa checkout, para sa malalaking trabahong ipinagpapaliban ng may-bahay.",
  "feature.service_plans.name": "Mga plano sa maintenance",
  "feature.service_plans.summary":
    "Isali ang kliyente sa paulit-ulit na plano at kusang sinisingil ang card sa takdang araw.",
  "feature.client_portal.name": "Portal ng kliyente",
  "feature.client_portal.summary":
    "Isang link kung saan makikita ng kliyente ang kanyang quote, invoice at natitirang bayarin.",
  "feature.sales_tax.name": "Sales tax ayon sa address",
  "feature.sales_tax.summary":
    "Isang beses mong itakda ang mga rate; ang tama ay lalabas sa dokumento base sa lugar ng trabaho.",
  "feature.dashboard.name": "Dashboard",
  "feature.dashboard.summary":
    "Ang na-quote, napanalunan, naka-iskedyul at hindi pa bayad, nasa isang screen, hanggang ngayong umaga.",
  "feature.break_even.name": "Iyong break-even na presyo",
  "feature.break_even.summary":
    "Kung magkano ang dapat pumasok sa isang araw bago ka kumita ng kahit isang sentimo, base sa totoong gastos mo.",
  "feature.benchmark.name": "Kumusta ang presyo mo kumpara sa iba",
  "feature.benchmark.summary":
    "Kung saan nakatayo ang presyo at ang panalo mo kumpara sa ibang tindahan sa hanapbuhay mo — walang pinapangalanan, pati ikaw.",
  "feature.monthly_digest.name": "Buwanang pagsusulat",
  "feature.monthly_digest.summary":
    "Minsan sa isang buwan, ipinapaliwanag ang mga numero mo sa pangungusap sa halip na tsart.",
  "feature.goals.name": "Target na kita",
  "feature.goals.summary":
    "Magtakda ng target para sa taon at tingnan kung gaano ka nauuna o nahuhuli.",
  "feature.expenses.name": "Gastos at overhead",
  "feature.expenses.summary":
    "Itala ang ginagastos mo, at ihiwalay ang para sa trabaho sa para sa negosyo.",
  "feature.marketing_spend.name": "Kung magkano ang halaga ng ad mo",
  "feature.marketing_spend.summary":
    "Itala ang ginastos mo kada channel — kasama ang awtomatikong pag-import mula sa Meta Ads — at makita ang pinagsama-samang gastos kada lead sa lahat ng ginagawa mo para makakuha ng trabaho.",
  "feature.marketing_spend.limits":
    "Sakop ng gastos kada lead kada campaign ang mga lead na dumating sa pamamagitan ng Meta lead form. Ang bawat ibang channel — at ang may-ari ng bahay na nakakita ng ad at tumawag — ay pinagsama-sama pa rin sa lahat, dahil walang nag-uugnay sa gastos na iyon sa lead na iyon.",
  "feature.payroll.name": "Payroll",
  "feature.payroll.summary":
    "Ang aprubadong oras ay nagiging pay run na may PDF na payslip para sa bawat tao na pwede mong iabot.",
  "feature.contractor_payouts.name": "Bayaran ang contractor mula sa app",
  "feature.contractor_payouts.summary":
    "Ang aprubadong oras ng taong nasa roster mo na nakamarkang contractor ay lumalabas bilang tunay na transfer sa bangko niya.",
  "feature.price_book.name": "Iyong price book",
  "feature.price_book.summary":
    "Ang mga serbisyo at presyo mo sa isang lugar, na-import mula sa spreadsheet sa halip na tipain ulit.",
  "feature.material_costs.name": "Halaga ng materyales at rasyon",
  "feature.material_costs.summary":
    "Kung magkano sa iyo ang isang litrong pintura o isang playwud, at gaano karami ang nauubos sa ganitong laki ng trabaho.",
  "feature.team_access.name": "Mga role at access ng team",
  "feature.team_access.summary":
    "Ikaw ang magpapasya, isa-isa, kung ano ang makikita at mababago ng bawat tao — at iginagalang ito sa server, hindi lang sa screen.",
  "feature.white_label.name": "Pangalan mo ang nasa lahat",
  "feature.white_label.summary":
    "Ang logo at kulay mo sa bawat quote, invoice, pahina at email na nakikita ng may-bahay.",
  "feature.own_email_domain.name": "Email mula sa sarili mong address",
  "feature.own_email_domain.summary":
    "I-verify ang domain mo minsan lang at lahat ay galing na sa iyo, hindi sa address na hati-hati.",
  "feature.quote_email_wording.name": "Sarili mong sulat na pabalat",
  "feature.quote_email_wording.summary":
    "Baguhin ang laman ng email ng quote, bahagi bawat bahagi, at mananatili ito sa wikang ginamit sa quote.",
  "feature.document_layouts.name": "Sarili mong layout ng quote at invoice",
  "feature.document_layouts.summary":
    "Piliin kung anong bahagi ang lalabas sa nakalimbag na dokumento, at alin ang default.",
  "feature.contract_terms.name": "Mga tuntunin mo sa bawat dokumento",
  "feature.contract_terms.summary":
    "Ang mga tuntunin sa bayad at ang salita ng kontrata ay kusang nakakabit sa ipinapadala mo.",
  "feature.languages.name": "Ang wika ng kliyente mo",
  "feature.languages.summary":
    "Ipadala ang quote sa wikang sinasalita ng kliyente mo; ang napirmahang dokumento ay nananatili sa salitang pinirmahan.",
  "feature.ai_copilot.name": "Magtanong sa FieldQuo AI",
  "feature.ai_copilot.summary":
    "Magtanong tungkol sa sarili mong negosyo sa payak na salita at makuha ang sagot mula sa sarili mong mga numero.",
  "feature.activity_log.name": "Sino ang nagbago ng ano",
  "feature.activity_log.summary":
    "Tuloy-tuloy na talaan ng bawat padala, pagbabago at pag-apruba, may pangalan at oras.",
  "feature.clients.name": "Listahan ng kliyente",
  "feature.clients.summary":
    "Bawat kliyente, ang kanilang ari-arian at kasaysayan, na na-import mula saanman ito naroon ngayon.",

  "feature.priced_options.limits": "Nakabuo na ang presyuhan sa likod nito at kayang gawin ang tatlong quote sa likod ng eksena, pero wala pang screen para dito — kaya sa ngayon, ikaw mismo ang gagawa ng tatlo. Kausapin mo muna kami bago bumili para dito.",
  "footer.links.glossary": "Glosaryo",
  "resources.glossary.description": "Malinaw na paliwanag sa mga terminong lumalabas sa quote, kontrata at lien notice.",

  // The sign-in / sign-up side panel. It asked for these keys from the day it
  // was written and no catalogue ever defined them, so t() fell through to the
  // English fallback beside each one — a Spanish form with an English panel
  // next to it, which is the first thing a new contractor sees.
  "auth.aside.login.heading": "Lahat ng inaasahan ng araw ninyo",
  "auth.aside.login.point1": "Gawin ang quote sa mismong site at ipadala bago pa kayo umalis sa driveway.",
  "auth.aside.login.point2": "I-book ang visit, subaybayan ang oras at materyales, at mag-invoice base sa aktuwal na nagastos ng trabaho.",
  "auth.aside.login.point3": "Tumanggap ng bayad online — nakalagay ang logo ninyo sa invoice at ang pangalan ninyo sa From line.",
  "auth.aside.login.newHere": "Bago rito? Ilang minuto lang ang pagsisimula ng negosyo at libre ang unang 14 na araw.",
  "auth.aside.login.newHereCta": "Simulan ang 14 na libreng araw",
  "auth.aside.signup.heading": "Ito ang ise-set up ninyo",
  "auth.aside.signup.point1": "Mga quote at invoice na may logo ninyo at kulay ng brand ninyo. Walang nakikita ang kliyente na bumabanggit sa amin.",
  "auth.aside.signup.point2": "Mga trabaho, visit, oras at materyales na tinitimbang laban sa quote, para alam ninyo kung magkano ang kinita ng bawat isa.",
  "auth.aside.signup.point3": "Isang booking page, isang website at online na bayad, lahat nakaturo sa iisang kalendaryo.",
  "auth.aside.signup.billing": "{trial}. Walang card at walang plano ngayon — pipili kayo ng plano mula sa loob ng app bago matapos ang 14 na libreng araw, at walang sisingilin hangga't hindi kayo pumipili.",
  "auth.aside.trades": "Ginawa para sa {count} uri ng trabaho, mula pintura hanggang bubong.",
};

// The /app catalogue is merged in rather than pasted here — see the header of
// appMessages.js for why the two are separate files. Merging at this level
// means t(), the coverage script and every call site stay unchanged: there is
// still exactly one MESSAGES object and one flat lookup.
//
// App keys are namespaced "app.*", so a collision with a marketing key is
// impossible by construction rather than by discipline.
// The /features catalogue is merged into the MARKETING half rather than beside
// the app one. That placement is the whole point: MESSAGE_KEYS is taken from
// this object, and check:translations gates a deploy on full coverage of
// MESSAGE_KEYS in all six languages. A feature page is read by a stranger with
// no relationship to the product, which is the one surface where a missing
// string is a lost sale rather than an awkward moment.
const de = {
  "nav.features": "Funktionen",
  "nav.product": "Produkt",
  "nav.pricing": "Preise",
  "pricing.group.winning": "Aufträge gewinnen",
  "pricing.group.doing": "Aufträge ausführen",
  "pricing.group.paid": "Geld bekommen",
  "pricing.group.running": "Betrieb führen",
  "pricing.includedTitle": "Alles davon steckt in jedem Tarif",
  "pricing.includedBody": "Es gibt keine Stufe, die die Nachkalkulation freischaltet, kein Upgrade für die KI, kein Zusatzpaket fürs Kassieren. Die Tarife unterscheiden sich darin, wie viele Leute darin arbeiten — sonst nichts.",
  "pricing.includedMore": "Das ist die kurze Liste. Alles ansehen, was FieldQuo kann →",
  "nav.allFeatures": "Alle Funktionen",
  "nav.compare": "Vergleich",
  "nav.savings": "Ersparnis",
  "nav.glossary": "Handwerkslexikon",
  "product.allFeatures.label": "Alle Funktionen",
  "product.allFeatures.desc": "Jeder Teil von FieldQuo und was er für Sie tut",
  "product.compare.label": "Vergleich",
  "product.compare.desc": "FieldQuo gegen Jobber, Housecall Pro, ServiceTitan und Projul",
  "nav.industries": "Branchen",
  "nav.resources": "Ressourcen",
  "nav.contact": "Kontakt",
  "nav.login": "Anmelden",
  "nav.signup": "Kostenlos testen",
  "nav.dashboard": "Zum Dashboard",
  "product.quoting.label": "Angebote & Rechnungen",
  "product.quoting.description": "Professionelle Angebote in Minuten erstellen und senden",
  "product.scheduling.label": "Planung & Disposition",
  "product.scheduling.description": "Buchung wie bei Calendly, Termine und Auftragszuweisung",
  "product.team.label": "Team & Lohn",
  "product.team.description": "Stundenzettel, Auszahlungen an Subunternehmer, Rechte je Rolle",
  "product.analytics.label": "Auswertungen & KI",
  "product.analytics.description": "Kennen Sie Ihre Zahlen — und was daraus folgt",
  "hero.title": "Angebote, Rechnungen und Einsatzplanung für Handwerks- und Serviceteams",
  "hero.subtitle": "Erstellen Sie das Angebot vor Ort, senden Sie es, bevor Sie die Einfahrt verlassen, und bekommen Sie Ihr Geld, ohne jemandem hinterherzulaufen.",
  "hero.cta": "Kostenlos testen",
  "home.closing.title": "Bereit, Ihr erstes Angebot zu senden?",
  "hero.ctaSecondary": "So funktioniert es",
  "hero.emailPlaceholder": "sie@ihrbetrieb.de",
  "hero.requestDemo": "Demo anfragen",
  "hero.demo.title": "30-Minuten-Demo buchen",
  "hero.demo.openCta": "Demo oder Rückruf buchen",
  "hero.demo.openHint": "30 Minuten, live, ohne Folien. Oder hinterlassen Sie Ihre Nummer, dann rufen wir an.",
  "hero.demo.close": "Schließen",
  "hero.demo.modeSlot": "Zeit wählen",
  "hero.demo.modeCallback": "Rufen Sie mich zurück",
  "hero.demo.phone": "Telefonnummer",
  "hero.demo.whenBest": "Beste Zeit für einen Anruf (optional)",
  "hero.demo.requestCallback": "Rückruf anfragen",
  "hero.demo.callbackSent": "Alles klar — wir rufen Sie in Kürze an.",
  "hero.demo.callbackBody": "Wir rufen {phone} an. Wenn wir Sie nicht erreichen, schreiben wir an {email}.",
  "hero.demo.subtitle": "Wählen Sie eine Zeit, dann führen wir Sie live durch FieldQuo.",
  "hero.demo.loading": "Zeiten werden geladen…",
  "hero.demo.noSlots": "Gerade keine freien Zeiten — schreiben Sie an hello@fieldquo.com, dann finden wir eine.",
  "hero.demo.name": "Ihr Name",
  "hero.demo.email": "Geschäftliche E-Mail",
  "hero.demo.company": "Betrieb (optional)",
  "hero.demo.pickSlot": "Wählen Sie oben eine Zeit",
  "hero.demo.confirmWithTime": "{time} bestätigen",
  "hero.demo.confirmedTitle": "Ihr Termin steht!",
  "hero.demo.confirmedBody": "Die Kalendereinladung liegt in {email}. Bis {when}.",
  "hero.demo.genericError": "Etwas ist schiefgelaufen — bitte versuchen Sie es erneut.",
  "hero.sending": "Wird gesendet…",
  "hero.demoThanks": "Danke — wir melden uns in Kürze, um Ihre Demo einzurichten.",
  "hero.tabs.quotes.label": "Angebote",
  "hero.tabs.quotes.headline": "Ein professionelles Angebot in Minuten statt Stunden",
  "hero.tabs.quotes.body": "Angebote mit Ihren eigenen Preisen, Leistungsgruppen und Fotos — der Kunde nimmt online an, ohne Hin und Her.",
  "hero.tabs.quotes.alt": "Ein Handwerker erstellt vor dem Haus einer Kundin ein Angebot auf dem Tablet, während sie es auf ihrem Handy ansieht",
  "hero.tabs.scheduling.label": "Planung",
  "hero.tabs.scheduling.headline": "Lassen Sie Kunden direkt über Ihre Website buchen",
  "hero.tabs.scheduling.body": "Eine Buchungsseite, die Ihre echte Verfügbarkeit zeigt, die richtige Person aus Ihrem Team zuweist und automatisch bestätigt.",
  "hero.tabs.scheduling.alt": "Eine Kundin wählt auf dem Handy einen Termin auf der Buchungsseite eines Handwerksbetriebs",
  "hero.tabs.invoicing.label": "Rechnungen",
  "hero.tabs.invoicing.headline": "Geld bekommen, ohne jemandem hinterherzulaufen",
  "hero.tabs.invoicing.body": "Machen Sie aus einem angenommenen Angebot mit einem Klick eine Rechnung, die der Kunde online bezahlt, sobald sie in seinem Postfach liegt.",
  "hero.tabs.invoicing.alt": "Ein Kunde liest ein Angebot auf dem Handy, unten eine Schaltfläche zum Annehmen",
  "hero.tabs.analytics.label": "Auswertungen",
  "hero.tabs.analytics.headline": "Wissen, was Sie verlangen müssen, bevor Sie raten",
  "hero.tabs.analytics.body": "Sehen Sie Ihre echten Gemeinkosten, Ihren Mindestpreis je Auftrag und wie Sie im Vergleich zu anderen Betrieben Ihres Gewerks stehen.",
  "hero.tabs.analytics.alt": "Ein Dashboard mit Kosten je Auftrag, Mindestpreis und einem Vergleich Ihrer Durchschnittspreise mit anderen Betrieben Ihres Gewerks",
  "features.title": "Alles, was Sie brauchen, um den Auftrag zu fahren",
  "features.quotes.title": "Angebote in Minuten",
  "features.quotes.body": "Kalkulieren Sie aus Ihrer eigenen Preisliste, fügen Sie Fotos hinzu und senden Sie ein Angebot, das Ihr Kunde am Handy annehmen kann.",
  "features.invoices.title": "Rechnungen, die bezahlt werden",
  "features.invoices.body": "Machen Sie aus einem angenommenen Angebot mit einem Klick eine Rechnung, kassieren Sie per Karte und behalten Sie im Blick, was offen ist.",
  "features.scheduling.title": "Planung, die hält",
  "features.scheduling.body": "Aufträge einplanen, Teams zuweisen und Kunden aus Ihrer echten Verfügbarkeit einen Slot wählen lassen.",
  "features.followups.title": "Nachfassen von allein",
  "features.followups.body": "Bei stillen Angeboten und überfälligen Rechnungen wird automatisch nachgefasst — mit Ihren Worten.",
  "pricing.title": "Einfache, transparente Preise",
  "pricing.subtitle": "Jeder Tarif enthält Angebote, Rechnungen und Einsatzplanung. Wählen Sie den Tarif, der zur Größe Ihres Teams passt.",
  "pricing.month": "/Monat",
  "pricing.cta": "Kostenlos testen",
  "pricing.empty": "Die Tarife werden gerade finalisiert — schauen Sie bald wieder vorbei oder fragen Sie uns nach Preisen für den frühen Zugang.",
  "contact.title": "Sprechen Sie mit uns",
  "contact.subtitle": "Fragen zum Produkt, zu den Preisen oder zur Übernahme Ihrer Daten.",
  "contact.name": "Ihr Name",
  "contact.email": "E-Mail",
  "contact.message": "Nachricht",
  "contact.send": "Nachricht senden",
  "contact.sending": "Wird gesendet…",
  "contact.sent": "Danke — wir melden uns in Kürze.",
  "contact.error": "Etwas ist schiefgelaufen. Versuchen Sie es erneut oder schreiben Sie uns direkt.",
  "booking.work.serviceLabel": "Um welche Arbeit geht es?",
  "booking.work.serviceUnsure": "Noch unklar",
  "booking.work.notesLabel": "Sollten wir etwas wissen?",
  "booking.work.notesPlaceholder": "Was zu tun ist, ungefähr wie groß, alles Ungewöhnliche beim Zugang…",
  "booking.work.notesHint": "Optional — dann kommen wir vorbereitet.",
  "booking.mode.howTitle": "Wie möchten Sie sich mit uns treffen?",
  "booking.mode.whereTitle": "Wohin sollen wir kommen?",
  "booking.mode.addressHint": "Erforderlich für einen Vor-Ort-Termin — und wir können damit Zeiten ausblenden, zu denen wir nicht rechtzeitig bei Ihnen wären.",
  "booking.mode.addressHintPlain": "Erforderlich für einen Vor-Ort-Termin.",
  "booking.mode.travelChecking": "Wir prüfen, zu welchen Zeiten wir diese Adresse erreichen…",
  "booking.mode.travelApplied": "Angezeigt werden Zeiten, zu denen wir rechtzeitig bei {address} sein können.",
  "booking.mode.travelNotFound": "Wir haben diese Adresse nicht auf der Karte gefunden, daher werden alle Zeiten angezeigt. Bitte prüfen Sie sie vor der Buchung.",
  "booking.mode.timeUnreachable": "Diese Zeit passt nicht zu dieser Adresse — wir wären nicht rechtzeitig dort.",
  "booking.mode.pickAnotherTime": "Andere Zeit wählen",
  "booking.mode.phoneToRing": "Telefonnummer für den Anruf",
  "booking.mode.phoneHint": "Wir rufen diese Nummer zur gewählten Zeit an.",
  "booking.mode.feeWord": "Buchungsgebühr",
  "features.everything": "Alles, was Ihr Betrieb braucht, an einem Ort",
  "features.anyTrade": "Für jedes Gewerk gebaut",
  "ai.badge": "FieldQuo AI",
  "ai.title": "Stellen Sie Ihrem Betrieb eine Frage und bekommen Sie eine echte Antwort",
  "ai.body": "FieldQuo AI liest Ihre eigenen Angebote, Rechnungen und Ausgaben — keine allgemeinen Ratschläge. Fragen Sie, wie Ihre Abschlussquote diesen Monat läuft oder ob Material letzten Monat günstiger war, und Sie bekommen eine Antwort aus Ihren echten Zahlen.",
  "ai.samples.pricing": "„Kalkuliere ich zu niedrig im Vergleich zum letzten Quartal?“",
  "ai.samples.topClients": "„Welche meiner Kunden haben dieses Jahr am meisten gezahlt?“",
  "ai.samples.materials": "„Sollte ich gerade Material auf Lager legen?“",
  "ai.chat.question": "Wie ist meine Abschlussquote diesen Monat?",
  "ai.chat.answer": "Sie haben 14 Angebote gesendet, 6 wurden angenommen — eine Abschlussquote von 43 %, nach 31 % im Vormonat. Am besten laufen Ihre Malerangebote.",
  "resources.title": "Kostenlose Ressourcen",
  "resources.help.description": "Anleitungen zur Einrichtung und Nutzung von FieldQuo",
  "resources.faq.description": "Schnelle Antworten auf häufige Fragen",
  "resources.contact.description": "Sprechen Sie mit einem echten Menschen",
  "pricing.popular": "Am beliebtesten",
  "pricing.selected": "Ausgewählt",
  "pricing.firstMonth": "Erste 14 Tage",
  "pricing.free": "Gratis",
  "pricing.then": "Danach",
  "pricing.perMonthShort": "/Mon.",
  "pricing.seatsUnlimited": "Unbegrenzt viele Mitarbeiterkonten",
  "pricing.seatsOne": "1 Mitarbeiterkonto",
  "pricing.seatsMany": "{count} Mitarbeiterkonten",
  "pricing.rbacSeats": "1 Hauptkonto + {count} Plätze mit Rollenrechten",
  "pricing.crewIncluded": "{count} Teammitglieder enthalten — gratis",
  "pricing.custom.title": "Mehr Leute nötig? Stellen Sie einen eigenen Tarif zusammen.",
  "pricing.custom.body": "Über {baseSeats} Plätze hinaus fügen Sie so viele hinzu, wie Sie brauchen. Jeder zusätzliche Platz bringt einen Mitarbeiter mit, für {seatPrice} pro Platz und Monat — derselbe Schritt wie in der Leiter oben.",
  "pricing.custom.seats": "Plätze",
  "pricing.custom.quickPicks": "Schnellauswahl",
  "pricing.custom.fewer": "Ein Platz weniger",
  "pricing.custom.more": "Ein Platz mehr",
  "pricing.custom.cap": "Bis zu {maxSeats} Plätze und {maxCrew} Mitarbeiter — {maxPeople} Personen insgesamt. Noch größer?",
  "pricing.custom.contact": "Kontaktieren Sie uns",
  "pricing.custom.annual": "oder {amount} pro Jahr, jährlich abgerechnet",
  "pricing.annualDeal.payMonths": "{paid} Monate zahlen, 12 bekommen ({saves} gespart gegenüber monatlich)",
  "pricing.annualDeal.payOneMonth": "1 Monat zahlen, 12 bekommen ({saves} gespart gegenüber monatlich)",
  "pricing.annualDeal.saves": "{saves} gespart ({percent} %) gegenüber 12 × monatlich",
  "pricing.annualDeal.noDiscount": "kein Jahresrabatt — gleich viel wie 12 × monatlich",
  "pricing.annualDeal.costsMore": "kein Jahresrabatt — kostet {extra} mehr als 12 × monatlich",
  "pricing.annualDeal.noMonthly": "nur jährlich — kein Monatspreis zum Vergleich",
  "pricing.annualDeal.none": "Keine Jahresoption",
  "pricing.offer.perMonth": "{amount}/Mon.",
  "pricing.offer.regularPrice": "regulärer Preis",
  "pricing.offer.billedYearly": "Einmal jährlich {amount} abgerechnet",
  "pricing.offer.billedYearOne": "{amount} für das erste Jahr abgerechnet",
  "pricing.offer.youSaveYear": "Sie sparen {amount} pro Jahr",
  "pricing.offer.youSaveYearOne": "Sie sparen {amount} im ersten Jahr",
  "pricing.offer.firstYearThen": "Für die ersten 12 Monate, danach {amount}/Jahr",
  "pricing.offer.firstMonthsThen": "Für die ersten {months} Monate, danach {amount}/Mon.",
  "pricing.offer.firstMonthThen": "Für den ersten Monat, danach {amount}/Mon.",
  "pricing.offer.endsOn": "Angebot endet am {date}",
  "pricing.offer.ribbon": "{percent} % sparen",
  "pricing.offer.tabYear": "1 Jahr Bindung",
  "pricing.offer.tabSave": "{percent} % sparen",
  "pricing.offer.tabSaveUpTo": "bis zu {percent} % sparen",
  "pricing.offer.tabMonthly": "Monatlich",
  "pricing.offer.withheld": "Der Preis „{label}“ gilt für einen neuen Plan oder eine Änderung ab Ihrer Verlängerung — nicht für ein heutiges Jahres-Upgrade.",
  "pricing.seatsOneIncluded": "1 Platz — Angebote, Aufträge und Rechnungen",
  "pricing.seatsManyIncluded": "{count} Plätze — Angebote, Aufträge und Rechnungen",
  "pricingPage.currencyBasis": "Ein einziger Preissatz. In welcher Währung Ihnen berechnet wird, ergibt sich aus der Geschäftsadresse, die Sie bei der Anmeldung angeben: kanadische Betriebe zahlen in kanadischen Dollar, australische in australischen Dollar, britische in Pfund Sterling, Betriebe in der EU in Euro und alle anderen in US-Dollar — dieselbe Zahl, nicht umgerechnet.",
  "pricingPage.currencyPicker": "Preise anzeigen in",
  "pricingPage.vatNote": "Preise in Pfund und Euro verstehen sich zuzüglich MwSt.: Wo Mehrwertsteuer anfällt, wird sie an der Kasse zum Satz Ihres Landes hinzugefügt, und es wird keine berechnet, wenn Sie eine gültige USt-IdNr. angeben.",
  "pricing.fullAccess": "Voller Zugriff — Angebote, Rechnungen, Planung, Auswertungen",
  "pricing.quoteLimit": "Bis zu {count} Angebote pro Monat",
  "pricing.aiIncluded": "KI-Assistent enthalten",
  "faq.title": "Häufige Fragen",
  "faq.items.install.q": "Muss ich etwas installieren?",
  "faq.items.install.a": "Nein — FieldQuo läuft vollständig im Browser. Sie können es auch vom Handy aus nutzen.",
  "faq.items.onlinePayment.q": "Können meine Kunden ihre Rechnungen online bezahlen?",
  "faq.items.onlinePayment.a": "Ja. Verbinden Sie Ihr eigenes Stripe-Konto, dann zahlen Kunden direkt aus der Rechnungs-E-Mail — das Geld geht direkt an Sie.",
  "faq.items.financing.q": "Können meine Kunden in Raten zahlen?",
  "faq.items.financing.a": "Ja, wo Stripe es für Ihr Unternehmen freischaltet. Schalten Sie die Ratenzahlung unter Einstellungen → Zahlungen ein, dann können Kunden eine Rechnung beim Bezahlen mit Klarna in Raten zahlen — oder mit Affirm, nur wo Stripe Ihr Unternehmen dafür zulässt. Ob Ihr Kunde genehmigt wird, entscheidet der Anbieter, und Sie erhalten den vollen Betrag vorab, abzüglich Gebühren, nach Ihrem üblichen Auszahlungsplan (bei Affirm kann die Abwicklung bis zu zwei Werktage dauern).",
  "faq.items.permissions.q": "Kann ich steuern, was meine Mitarbeiter sehen und tun können?",
  "faq.items.permissions.a": "Ja. Jedes Teammitglied hat eine Rolle — Mitarbeiter, Vorgesetzter oder Administrator —, die bestimmt, was es anlegen, zuweisen und öffnen kann.",
  "faq.items.trade.q": "Was, wenn mein Gewerk nicht dabei ist?",
  "faq.items.trade.a": "FieldQuo funktioniert für jeden Handwerks- und Hausservicebetrieb. Sie können einzelne Leistungsgruppen aktivieren oder abschalten und Ihre eigenen Preise setzen, egal in welchem Gewerk.",
  "faq.items.contract.q": "Gibt es einen Vertrag oder eine lange Bindung?",
  "faq.items.contract.a": "Nein. Die Tarife laufen monatlich — jederzeit kündbar.",
  "footer.product": "Produkt",
  "footer.company": "Unternehmen",
  "footer.legal": "Rechtliches",
  "footer.privacy": "Datenschutz",
  "footer.terms": "AGB",
  "footer.security": "Sicherheit",
  "footer.rights": "Alle Rechte vorbehalten.",
  "footer.tagline": "Die Komplettlösung für Handwerks- und Hausservicebetriebe — Angebote, Planung, Rechnungen und Zahlungen an einem Ort.",
  "footer.links.help": "Hilfebereich",
  "footer.links.faq": "Häufige Fragen",
  "footer.links.blog": "Blog",
  "footer.links.contact": "Kontakt",
  "footer.links.about": "Über uns",
  "footer.links.careers": "Karriere",
  "footer.links.privacy": "Datenschutzerklärung",
  "footer.links.terms": "Nutzungsbedingungen",
  "footer.links.security": "Sicherheit",
  "theme.label": "Darstellung",
  "theme.light": "Hell",
  "theme.dark": "Dunkel",
  "theme.system": "Wie das System",
  "pricingPage.title": "Einfache, transparente Preise",
  "pricingPage.subtitle": "Jeder Tarif enthält Angebote, Rechnungen und Einsatzplanung. Wählen Sie den Tarif, der zur Größe Ihres Teams passt.",
  "pricingPage.perMonth": "/Monat",
  "pricingPage.currencyNote": "Alle Preise verstehen sich in {currency}. Ihre Abrechnungswährung ergibt sich aus dem Land, das Sie bei der Anmeldung wählen.",
  "pricingPage.taxNote": "Zuzüglich anfallender Steuern.",
  "pricingPage.processingFees": "Zahlungen annehmen: Kartenzahlungen kosten {card} pro Transaktion, Bankeinzug in Kanada {debit} — von jeder Zahlung abgezogen, bevor sie Ihr Konto erreicht, nie separat berechnet und ohne Monatsgebühr für Zahlungen.",
  "pricingPage.videoPosts": "Videobeiträge: {included} pro Monat sind in jedem Tarif enthalten. Ein Videopaket kostet {price}/Monat für bis zu {videos} weitere — jedes Video bis zu {length}, und ein Video zählt einmal auf Instagram, Facebook und TikTok.",
  "pricingPage.emptyTitle": "Die Tarife werden gerade finalisiert — schauen Sie bald wieder vorbei.",
  "pricingPage.emptyCta": "Fragen Sie uns nach Preisen für den frühen Zugang",
  "notFound.title": "Diese Seite finden wir nicht",
  "notFound.body": "Der Link ist womöglich kaputt, oder die Seite ist umgezogen. Lange Links werden von SMS häufiger in zwei Teile zerschnitten, als man denkt — prüfen Sie, ob Sie die vollständige Adresse haben.",
  "notFound.home": "Zurück zur Startseite",
  "common.loading": "Wird geladen…",
  "common.learnMore": "Mehr erfahren",
  "common.getStarted": "Loslegen",
  "common.back": "Zurück",
  "feature.leads.name": "Anfragen verfolgen",
  "feature.leads.summary": "Jede Anfrage in einer Liste, von heiß bis kalt bewertet, mit einem Klick in ein Angebot verwandelt.",
  "feature.lead_form.name": "Anfrageformular für Ihre Website",
  "feature.lead_form.summary": "Ein Formular für jede beliebige Website; was zurückkommt, landet in Ihrer Anfrageliste, nicht in einem Postfach.",
  "feature.quotes.name": "Angebote",
  "feature.quotes.summary": "Bauen Sie ein Angebot aus Ihren eigenen Sätzen, gruppieren Sie es nach Raum oder Gewerk und fügen Sie Fotos hinzu.",
  "feature.priced_options.name": "Gut, besser, am besten",
  "feature.priced_options.summary": "Schicken Sie einen Auftrag zu drei Preisen und lassen Sie den Kunden wählen.",
  "feature.quote_send.name": "Angebot per E-Mail senden",
  "feature.quote_send.summary": "Eine Schaltfläche schickt das Angebot von Ihrer Adresse, mit PDF im Anhang, in der Sprache des Kunden.",
  "feature.quote_pdf.name": "Angebots-PDF in Ihren Farben",
  "feature.quote_pdf.summary": "Ein PDF mit Ihrem Logo und Ihrer Markenfarbe — nichts darauf sagt FieldQuo.",
  "feature.online_approval.name": "Kunde nimmt online an und unterschreibt",
  "feature.online_approval.summary": "Der Kunde öffnet einen Link, wählt Zusätze, unterschreibt — und der Auftrag läuft. Kein Drucken, kein Telefonieren.",
  "feature.ai_quote_review.name": "KI-Prüfung des Angebots",
  "feature.ai_quote_review.summary": "Vor dem Senden: was fehlt, wie der Preis zu den Angeboten steht, die Sie gewonnen haben, und klarere Formulierungen.",
  "feature.add_on_upsell.name": "Vorgeschlagene Zusatzleistungen",
  "feature.add_on_upsell.summary": "Optionale Zusätze am Ende des Angebots, kalkuliert aus Ihrer eigenen Historie, die der Kunde ankreuzen kann.",
  "feature.follow_ups.name": "Automatisches Nachfassen",
  "feature.follow_ups.summary": "Bei einem Angebot, das still bleibt, wird nach Ihrem Zeitplan und mit Ihren Worten nachgefasst, ohne dass Sie daran denken.",
  "feature.voice_receptionist.name": "KI-Telefonassistent",
  "feature.voice_receptionist.summary": "Nimmt Ihr Telefon ab, wenn Sie auf der Leiter stehen, nimmt die Angaben auf, bucht den Einsatz und hinterlässt Ihnen die Aufnahme.",
  "feature.voice_callbacks.name": "Bestätigungsanrufe",
  "feature.voice_callbacks.summary": "Der Assistent ruft vorab an, um die Termine von morgen zu bestätigen, damit Sie den Vormittag nicht an Nichterscheinen verlieren.",
  "feature.call_to_quote.name": "Angebotsentwurf aus dem Anruf",
  "feature.call_to_quote.summary": "Was der Anrufer geschildert hat, kommt als Angebotsentwurf zurück, den Sie öffnen, korrigieren und senden.",
  "feature.booking_page.name": "Online-Buchungsseite",
  "feature.booking_page.summary": "Kunden wählen einen Slot aus Ihrer echten Verfügbarkeit, mit Fahrzeit und Ankunftsfenster eingerechnet.",
  "feature.booking_deposit.name": "Anzahlung, die den Termin sichert",
  "feature.booking_deposit.summary": "Berechnen Sie bei der Buchung eine Anfahrtspauschale und rechnen Sie sie auf die Rechnung an, wenn die Arbeit zustande kommt.",
  "feature.website_builder.name": "Ihre eigene Website",
  "feature.website_builder.summary": "Eine Website aus dem, was Sie uns ohnehin erzählt haben, unter Ihrer eigenen Adresse, die Sie Block für Block bearbeiten können.",
  "feature.instant_quotes.name": "Sofortpreis online",
  "feature.instant_quotes.summary": "Ein Besucher beantwortet ein paar Fragen und bekommt auf der Stelle eine Preisspanne, aus Sätzen, die Sie festlegen.",
  "feature.self_quote.name": "Kunden kalkulieren ihren Auftrag selbst",
  "feature.self_quote.summary": "Ein öffentliches Formular, in dem ein Hausbesitzer die Arbeit beschreibt und Fotos hochlädt; es kommt als begonnenes Angebot an.",
  "feature.kitchen_designer.name": "Küchen- und Möbelplaner",
  "feature.kitchen_designer.summary": "Zeile zeichnen, Oberflächen wählen — Möbelpreise und Grundriss gehen direkt ins Angebot.",
  "feature.paint_takeoff.name": "Malerarbeiten nach Leistungssatz kalkuliert",
  "feature.paint_takeoff.summary":
    "Raum oder Fassade aufmessen, Untergrund wählen, und das Angebot rechnet die Stunden aus Ihren Sätzen und die Gallonen aus der Ergiebigkeit.",
  "feature.aerial_measure.name": "Aufmaß aus der Luft",
  "feature.aerial_measure.summary": "Adresse eintippen und Dachfläche und Neigung bekommen, oder Einfahrt und Terrasse nachzeichnen, ohne hinzufahren.",
  "feature.funnels.name": "Anfrage-Funnels",
  "feature.funnels.summary": "Mehrstufige Landingpages für eine Anzeige oder einen Flyer, mit Zahlen dazu, wo Leute abspringen.",
  "feature.email_campaigns.name": "E-Mail-Kampagnen",
  "feature.email_campaigns.summary": "Einmal schreiben, von Ihrer eigenen Adresse an Ihre Kundenliste senden und sehen, wen es erreicht hat.",
  "feature.door_hanger_routes.name": "Verteilrouten für Türhänger",
  "feature.door_hanger_routes.summary": "Straßen planen, zuweisen und die Stopps abhaken, während Ihr Team durch das Viertel geht.",
  "feature.review_requests.name": "Bewertungen anfragen",
  "feature.review_requests.summary": "Wenn der Auftrag als erledigt markiert ist, bekommt der Kunde eine höfliche Bitte um eine Bewertung.",
  "feature.testimonials.name": "Kundenstimmen auf Ihrer Website",
  "feature.testimonials.summary": "Sammeln Sie, was Kunden gesagt haben, und zeigen Sie es auf Ihrer Website und in Ihren Angeboten.",
  "feature.referrals.name": "Einen anderen Betrieb empfehlen",
  "feature.referrals.summary": "Mit einem Tarif schicken Sie eine Einladung; der Betrieb bekommt einen Gratismonat, sobald er einen Tarif wählt, und Sie einen, sobald er zahlt.",
  "feature.embeds.name": "Widgets zum Einbinden",
  "feature.embeds.summary": "Eine Zeile in Ihre bestehende Website einfügen und Buchung, Angebotsformular oder Bewertungen einbetten.",
  "feature.bio_link.name": "Ein Link für Ihre Profile",
  "feature.bio_link.summary": "Eine einzige Seite in Ihrem Design für Instagram oder die Aufschrift am Transporter, die auf alles verweist, was Sie anbieten.",
  "feature.subcontractor_bids.name": "Nachunternehmer",
  "feature.subcontractor_bids.summary":
    "Führen Sie die Betriebe, die Sie beauftragen, in einer Liste, setzen Sie einen zum vereinbarten Preis auf einen Auftrag, erfassen Sie, was Sie ihm zahlen, samt Jahressumme, und behalten Sie Versicherungs- und Bescheinigungsdaten im Blick.",
  "feature.jobs.name": "Aufträge",
  "feature.jobs.summary": "Aus einem angenommenen Angebot wird ein Auftrag, an dem Leistungsumfang, Adresse und Papiere schon hängen.",
  "feature.scheduling.name": "Einsatzplanung und Disposition",
  "feature.scheduling.summary": "Einsätze in den Kalender setzen, die hinfahrende Person zuweisen und die ganze Woche des Teams auf einen Blick sehen.",
  "feature.crew_shifts.name": "Schichten des Teams",
  "feature.crew_shifts.summary": "Den Plan für nächste Woche bauen, veröffentlichen — und jeder sieht seine eigenen Schichten.",
  "feature.hr_compliance.name": "Mitarbeiterdokumente, Einarbeitung und Richtlinien",
  "feature.hr_compliance.summary":
    "Eine Akte pro Person: Nachweise und Führerscheine mit Ablauferinnerung, eine Checkliste für neue Mitarbeiter, namentlich unterschriebene Richtlinien und eine Compliance-Übersicht, wem was fehlt.",
  "feature.recurring_jobs.name": "Wiederkehrende Aufträge",
  "feature.recurring_jobs.summary": "Wöchentliche, monatliche oder saisonale Arbeit, die sich selbst wieder in den Kalender setzt.",
  "feature.appointment_reminders.name": "Terminerinnerungen",
  "feature.appointment_reminders.summary": "Der Kunde bekommt vor Ihrer Ankunft eine SMS, damit seltener eine Tür verschlossen ist, wenn Sie da sind.",
  "feature.client_reschedule.name": "Kunden verlegen selbst",
  "feature.client_reschedule.summary": "Ein Link in der Bestätigung lässt den Kunden den Einsatz verschieben, ohne bei Ihnen anzurufen.",
  "feature.job_costing.name": "Nachkalkulation",
  "feature.job_costing.summary": "Lohn, Material und Ausgaben gegen den angebotenen Preis, damit Sie wissen, was Sie wirklich verdient haben.",
  "feature.materials.name": "Material am Auftrag",
  "feature.materials.summary": "Was auf die Baustelle ging, was es gekostet hat und was noch zu kaufen ist.",
  "feature.job_photos.name": "Vorher-Nachher-Fotos",
  "feature.job_photos.summary": "Fotos am Auftrag abgelegt, bereit fürs Angebot, die Rechnung oder Ihre Website.",
  "feature.checklists.name": "Checklisten je Auftrag",
  "feature.checklists.summary": "Eine Liste dessen, was vor Ort zu tun ist, abgehakt von dem, der es tut.",
  "feature.suggested_tasks.name": "Vorgeschlagene nächste Schritte",
  "feature.suggested_tasks.summary": "Der Auftrag schlägt die Aufgaben vor, die ein solcher Auftrag üblicherweise braucht, damit nichts vergessen geht.",
  "feature.tasks.name": "Aufgabenliste",
  "feature.tasks.summary": "Alles, wo Sie dranbleiben müssen, sortiert danach, was am meisten wehtut, wenn Sie es liegen lassen.",
  "feature.work_areas.name": "Arbeitsbereiche",
  "feature.work_areas.summary": "Einen großen Auftrag in Räume oder Zonen teilen und jeden Teil einer anderen Person geben.",
  "feature.time_clock.name": "Ein- und ausstempeln",
  "feature.time_clock.summary": "Das Team stempelt auf den Auftrag, an dem es gerade ist — mit dem Handy, das es hat.",
  "feature.timesheets.name": "Stundenzettel, die Sie freigeben",
  "feature.timesheets.summary": "Stunden landen an echten Aufträgen; Sie geben sie frei, bevor daraus Lohn werden kann.",
  "feature.crew_inbox.name": "Team-Posteingang",
  "feature.crew_inbox.summary": "Ihr Team schickt Fotos und Updates per SMS an eine Nummer, und sie legen sich beim richtigen Auftrag ab.",
  "feature.time_off.name": "Abwesenheiten und Urlaub",
  "feature.time_off.summary": "Anträge gehen an die richtige Führungskraft, Ansprüche wachsen von selbst, und der Kalender weiß Bescheid.",
  "feature.invoices.name": "Rechnungen",
  "feature.invoices.summary": "Aus einem angenommenen Angebot wird eine Rechnung, die aussieht wie das Angebot — weil sie daraus gebaut ist.",
  "feature.invoice_send.name": "Rechnung senden",
  "feature.invoice_send.summary": "Von Ihrer Adresse verschickt, mit einem Link zur Rechnung und einem Sofort-bezahlen-Button darin.",
  "feature.invoice_changes.name": "Geänderte Rechnungen, nachvollziehbar",
  "feature.invoice_changes.summary": "Ändern Sie eine ausgestellte Rechnung, und die alte bleibt erhalten — es gibt nie eine Frage, was vereinbart war.",
  "feature.card_payments.name": "Per Karte bezahlt werden",
  "feature.card_payments.summary": "Der Kunde zahlt vom Handy, und das Geld geht auf Ihr Konto, nicht auf unseres.",
  "feature.offline_payment_methods.name": "Alle anderen Wege, bezahlt zu werden",
  "feature.offline_payment_methods.summary":
    "E-Transfer, Scheck, Bargeld — Zelle, Venmo, Cash App und Scheck in den USA — auf der Rechnung gedruckt, samt Empfängeradresse.",
  "feature.stripe_connect.name": "Ihr eigenes Auszahlungskonto",
  "feature.stripe_connect.summary": "Bankverbindung einmal verbinden; jede Kundenzahlung landet direkt darauf.",
  "feature.financing.name": "Kunden monatlich zahlen lassen",
  "feature.financing.summary": "Schalten Sie Ratenzahlung beim Bezahlen frei — für die großen Aufträge, die Hausbesitzer aufschieben.",
  "feature.service_plans.name": "Wartungsverträge",
  "feature.service_plans.summary": "Melden Sie einen Kunden für einen wiederkehrenden Plan an, und die Karte wird nach Plan belastet, ohne dass Sie fragen.",
  "feature.client_portal.name": "Kundenportal",
  "feature.client_portal.summary": "Ein Link, unter dem ein Kunde seine Angebote, Rechnungen und den offenen Betrag sieht.",
  "feature.sales_tax.name": "Umsatzsteuer passend zur Adresse",
  "feature.sales_tax.summary": "Sätze einmal hinterlegen; der richtige landet auf dem Dokument für den Ort der Leistung.",
  "feature.dashboard.name": "Dashboard",
  "feature.dashboard.summary": "Was angeboten, gewonnen, eingeplant und offen ist — auf einem Bildschirm, Stand heute Morgen.",
  "feature.break_even.name": "Ihr Break-even-Preis",
  "feature.break_even.summary": "Was ein Tag einbringen muss, bevor Sie einen Cent verdienen — errechnet aus Ihren echten Gemeinkosten.",
  "feature.benchmark.name": "Wie Ihre Preise dastehen",
  "feature.benchmark.summary": "Wo Ihre Sätze und Ihre Abschlussquote gegenüber anderen Betrieben Ihres Gewerks liegen — niemand wird genannt, Sie auch nicht.",
  "feature.monthly_digest.name": "Monatsbericht",
  "feature.monthly_digest.summary": "Einmal im Monat Ihre Zahlen in Sätzen erklärt statt in Diagrammen.",
  "feature.goals.name": "Umsatzziel",
  "feature.goals.summary": "Setzen Sie ein Jahresziel und sehen Sie, wie weit Sie vorn oder zurück liegen.",
  "feature.expenses.name": "Ausgaben und Gemeinkosten",
  "feature.expenses.summary": "Erfassen Sie, was Sie ausgeben, und trennen Sie, was zu einem Auftrag gehört, von dem, was zum Betrieb gehört.",
  "feature.marketing_spend.name": "Was Ihre Werbung wert ist",
  "feature.marketing_spend.summary": "Erfassen Sie Ihre Ausgaben je Kanal — samt automatischem Import aus Meta Ads — und sehen Sie gemischte Kosten je Anfrage über alles, was Sie tun, um Arbeit hereinzuholen.",
  "feature.marketing_spend.limits":
    "Die Kosten je Anfrage pro Kampagne erfassen Anfragen, die über ein Meta-Lead-Formular eingegangen sind. Jeder andere Kanal — und der Hausbesitzer, der die Anzeige gesehen und angerufen hat — bleibt über alles gemischt, weil nichts diese Ausgabe mit dieser Anfrage verknüpft.",
  "feature.payroll.name": "Lohnabrechnung",
  "feature.payroll.summary": "Freigegebene Stunden werden zu einem Lohnlauf mit einer PDF-Abrechnung je Person, die Sie aushändigen können.",
  "feature.contractor_payouts.name": "Nachunternehmer aus der App bezahlen",
  "feature.contractor_payouts.summary": "Freigegebene Stunden für jemanden auf Ihrer Liste, der als Nachunternehmer geführt wird, gehen als echte Überweisung auf dessen Bankkonto.",
  "feature.price_book.name": "Ihre Preisliste",
  "feature.price_book.summary": "Ihre Leistungen und Sätze an einem Ort, aus einer Tabelle importiert statt abgetippt.",
  "feature.material_costs.name": "Materialkosten und Verbrauchssätze",
  "feature.material_costs.summary": "Was Sie ein Liter Farbe oder eine Platte Sperrholz kostet und wie viel davon ein Auftrag dieser Größe frisst.",
  "feature.team_access.name": "Rollen und Zugriff im Team",
  "feature.team_access.summary": "Entscheiden Sie Schalter für Schalter, was jede Person sehen und ändern darf — und es gilt auf dem Server, nicht nur auf dem Bildschirm.",
  "feature.white_label.name": "Alles trägt Ihren Namen",
  "feature.white_label.summary": "Ihr Logo und Ihre Farbe auf jedem Angebot, jeder Rechnung, jeder Seite und jeder E-Mail, die ein Hausbesitzer sieht.",
  "feature.own_email_domain.name": "E-Mail von Ihrer eigenen Adresse",
  "feature.own_email_domain.summary": "Ihre Domain einmal bestätigen, dann geht alles von Ihnen raus, nicht von einer gemeinsamen Adresse.",
  "feature.quote_email_wording.name": "Ihr eigenes Anschreiben",
  "feature.quote_email_wording.summary": "Ändern Sie Abschnitt für Abschnitt, was die Angebots-E-Mail sagt — sie bleibt in der Sprache, in der das Angebot geschrieben wurde.",
  "feature.document_layouts.name": "Ihr eigenes Angebots- und Rechnungslayout",
  "feature.document_layouts.summary": "Wählen Sie, welche Abschnitte auf dem gedruckten Dokument erscheinen und welches Layout die Vorgabe ist.",
  "feature.contract_terms.name": "Ihre Bedingungen auf jedem Dokument",
  "feature.contract_terms.summary": "Zahlungsbedingungen und Vertragstext, die sich von selbst an das hängen, was Sie senden.",
  "feature.languages.name": "Die Sprache Ihres Kunden",
  "feature.languages.summary": "Senden Sie ein Angebot in der Sprache Ihres Kunden; ein unterschriebenes Dokument behält die Worte, mit denen es unterschrieben wurde.",
  "feature.ai_copilot.name": "FieldQuo AI fragen",
  "feature.ai_copilot.summary": "Stellen Sie eine Frage zu Ihrem eigenen Betrieb in normaler Sprache und bekommen Sie die Antwort aus Ihren eigenen Zahlen.",
  "feature.activity_log.name": "Wer hat was geändert",
  "feature.activity_log.summary": "Ein laufendes Protokoll jedes Versands, jeder Änderung und jeder Freigabe, mit Name und Uhrzeit dazu.",
  "feature.clients.name": "Kundenliste",
  "feature.clients.summary": "Jeder Kunde, seine Objekte und seine Historie, importiert von dort, wo das heute liegt.",

  "feature.priced_options.limits": "Die Preislogik dahinter ist gebaut und die drei Angebote lassen sich im Hintergrund erzeugen — aber es gibt noch keine Oberfläche dafür, Sie würden heute also alle drei selbst erstellen. Sprechen Sie uns an, bevor Sie deswegen kaufen.",
  "footer.links.glossary": "Glossar",
  "resources.glossary.description": "Verständliche Erklärungen der Begriffe, die auf Angeboten, Verträgen und Pfandanzeigen auftauchen.",

  // The sign-in / sign-up side panel. It asked for these keys from the day it
  // was written and no catalogue ever defined them, so t() fell through to the
  // English fallback beside each one — a Spanish form with an English panel
  // next to it, which is the first thing a new contractor sees.
  "auth.aside.login.heading": "Alles, worauf Ihr Tag läuft",
  "auth.aside.login.point1": "Erstellen Sie das Angebot vor Ort und schicken Sie es ab, bevor Sie aus der Einfahrt fahren.",
  "auth.aside.login.point2": "Termin buchen, Stunden und Material erfassen und danach abrechnen, was der Auftrag wirklich gebraucht hat.",
  "auth.aside.login.point3": "Online kassieren — mit Ihrem Logo auf der Rechnung und Ihrem Namen in der Absenderzeile.",
  "auth.aside.login.newHere": "Neu hier? Ein Unternehmen einzurichten dauert ein paar Minuten, und die ersten 14 Tage sind kostenlos.",
  "auth.aside.login.newHereCta": "14 kostenlose Tage starten",
  "auth.aside.signup.heading": "Was Sie hier einrichten",
  "auth.aside.signup.point1": "Angebote und Rechnungen mit Ihrem Logo und Ihrer Markenfarbe. Nichts, was Ihr Kunde sieht, erwähnt uns.",
  "auth.aside.signup.point2": "Aufträge, Termine, Stunden und Material gegen das Angebot gerechnet, damit Sie wissen, was jeder Auftrag gebracht hat.",
  "auth.aside.signup.point3": "Eine Buchungsseite, eine Website und Online-Zahlung, alle auf denselben Kalender.",
  "auth.aside.signup.billing": "{trial}. Heute weder Karte noch Tarif — Sie wählen den Tarif in der App, bevor die 14 Gratistage enden, und bis dahin wird nichts berechnet.",
  "auth.aside.trades": "Gebaut für {count} Gewerke, vom Malerbetrieb bis zur Dachdeckerei.",
};

const zh = {
  "nav.features": "功能",
  "nav.product": "产品",
  "nav.pricing": "价格",
  "pricing.group.winning": "接到活",
  "pricing.group.doing": "干好活",
  "pricing.group.paid": "拿到钱",
  "pricing.group.running": "把生意做下去",
  "pricing.includedTitle": "所有功能，每个套餐都有",
  "pricing.includedBody": "没有哪一档才解锁工程成本核算，AI 不用另外升级，收款也不是加购项。套餐之间只差能有多少人一起用——别的都一样。",
  "pricing.includedMore": "这只是简表。看看 FieldQuo 的全部功能 →",
  "nav.allFeatures": "全部功能",
  "nav.compare": "对比",
  "nav.savings": "省下多少",
  "nav.glossary": "行业词汇表",
  "product.allFeatures.label": "全部功能",
  "product.allFeatures.desc": "FieldQuo 的每一块，以及它能帮你做什么",
  "product.compare.label": "对比",
  "product.compare.desc": "FieldQuo 与 Jobber、Housecall Pro、ServiceTitan、Projul 的比较",
  "nav.industries": "行业",
  "nav.resources": "资源",
  "nav.contact": "联系我们",
  "nav.login": "登录",
  "nav.signup": "开始免费试用",
  "nav.dashboard": "进入工作台",
  "product.quoting.label": "报价与开账单",
  "product.quoting.description": "几分钟做出一份像样的报价单并发出去",
  "product.scheduling.label": "排期与派工",
  "product.scheduling.description": "Calendly 式的在线预约、约见和派活",
  "product.team.label": "团队与工资",
  "product.team.description": "工时表、承包工打款、按角色分权限",
  "product.analytics.label": "报表与 AI",
  "product.analytics.description": "看懂自己的数——以及该怎么办",
  "hero.title": "为上门服务团队做的报价、账单和排期",
  "hero.subtitle": "在现场做报价，车都没开出人家车道就发出去，收钱不用追着人跑。",
  "hero.cta": "开始免费试用",
  "home.closing.title": "准备好发出第一份报价了吗？",
  "hero.ctaSecondary": "看看怎么用",
  "hero.emailPlaceholder": "you@yourcompany.com",
  "hero.requestDemo": "预约演示",
  "hero.demo.title": "预约 30 分钟演示",
  "hero.demo.openCta": "预约演示，或让我们回电",
  "hero.demo.openHint": "30 分钟，真人实操，不放幻灯片。或者留个号码，我们打给你。",
  "hero.demo.close": "关闭",
  "hero.demo.modeSlot": "选个时间",
  "hero.demo.modeCallback": "回电给我",
  "hero.demo.phone": "电话号码",
  "hero.demo.whenBest": "什么时间方便接（选填）",
  "hero.demo.requestCallback": "请求回电",
  "hero.demo.callbackSent": "收到——我们很快打给你。",
  "hero.demo.callbackBody": "我们会拨 {phone}。如果没打通，会发邮件到 {email}。",
  "hero.demo.subtitle": "选个时间，我们带你实时走一遍 FieldQuo。",
  "hero.demo.loading": "正在加载可选时间…",
  "hero.demo.noSlots": "现在没有空档——发邮件到 hello@fieldquo.com，我们另外安排。",
  "hero.demo.name": "你的姓名",
  "hero.demo.email": "工作邮箱",
  "hero.demo.company": "公司（选填）",
  "hero.demo.pickSlot": "在上面选个时间",
  "hero.demo.confirmWithTime": "确认 {time}",
  "hero.demo.confirmedTitle": "约好了！",
  "hero.demo.confirmedBody": "日历邀请已发到 {email}，请查收。{when} 见。",
  "hero.demo.genericError": "出了点问题——请再试一次。",
  "hero.sending": "发送中…",
  "hero.demoThanks": "谢谢——我们很快联系你安排演示。",
  "hero.tabs.quotes.label": "报价单",
  "hero.tabs.quotes.headline": "几分钟发出一份像样的报价单，不用耗上几小时",
  "hero.tabs.quotes.body": "用你自己的价格、服务分类和照片做报价单——客户在线批准，不用来回扯皮。",
  "hero.tabs.quotes.alt": "一位师傅在客户家门外用平板做报价单，客户在手机上看",
  "hero.tabs.scheduling.label": "排期",
  "hero.tabs.scheduling.headline": "让客户直接从你的网站预约你",
  "hero.tabs.scheduling.body": "预约页显示你真实的空档，自动派给团队里合适的人，并自动确认。",
  "hero.tabs.scheduling.alt": "一位客户在手机上从师傅的预约页选时间",
  "hero.tabs.invoicing.label": "开账单",
  "hero.tabs.invoicing.headline": "收钱不用追着人跑",
  "hero.tabs.invoicing.body": "已接受的报价单一键变成账单，客户一收到就能在线付款。",
  "hero.tabs.invoicing.alt": "一位客户在手机上看报价单，底部有一个「批准」按钮",
  "hero.tabs.analytics.label": "报表",
  "hero.tabs.analytics.headline": "该收多少钱，别再靠猜",
  "hero.tabs.analytics.body": "看清你真实的经营开销、每个工程的最低价，以及你和同工种其他店铺的差距。",
  "hero.tabs.analytics.alt": "一个工作台，显示每个工程的成本、最低价，以及你的平均价与同工种其他店铺的对比",
  "features.title": "干活要用的，这里都有",
  "features.quotes.title": "几分钟出报价",
  "features.quotes.body": "从你自己的价目表取价，加上照片，发出去的报价单客户在手机上就能批准。",
  "features.invoices.title": "收得回钱的账单",
  "features.invoices.body": "已批准的报价单一键变成账单，可刷卡付款，还能盯住哪些钱没到。",
  "features.scheduling.title": "靠得住的排期",
  "features.scheduling.body": "安排工程、派班组，客户可以从你真实的空档里挑时间。",
  "features.followups.title": "自动跟进",
  "features.followups.body": "没回音的报价单和逾期的账单会自动跟进，用的是你自己的措辞。",
  "pricing.title": "价格简单，明明白白",
  "pricing.subtitle": "每个套餐都包含报价、开账单和排期。按你团队的人数选套餐。",
  "pricing.month": "/月",
  "pricing.cta": "开始免费试用",
  "pricing.empty": "价格方案正在敲定——过一会儿再来看，或联系我们了解早期价格。",
  "contact.title": "联系我们",
  "contact.subtitle": "产品、价格或数据迁移方面的问题。",
  "contact.name": "你的姓名",
  "contact.email": "邮箱",
  "contact.message": "留言",
  "contact.send": "发送留言",
  "contact.sending": "发送中…",
  "contact.sent": "谢谢——我们很快联系你。",
  "contact.error": "出了点问题。请再试一次，或直接发邮件给我们。",
  "booking.work.serviceLabel": "是什么类型的活？",
  "booking.work.serviceUnsure": "还不确定",
  "booking.work.notesLabel": "有什么我们该知道的吗？",
  "booking.work.notesPlaceholder": "要做什么，大概多大量，进场有没有什么特殊情况…",
  "booking.work.notesHint": "选填——写了我们上门时更有准备。",
  "booking.mode.howTitle": "您希望以哪种方式沟通？",
  "booking.mode.whereTitle": "我们应该去哪里？",
  "booking.mode.addressHint": "上门服务需要地址 — 它还能让我们隐藏无法准时到达的时间段。",
  "booking.mode.addressHintPlain": "上门服务需要地址。",
  "booking.mode.travelChecking": "正在查看我们哪些时间能到达这个地址…",
  "booking.mode.travelApplied": "显示我们能准时到达 {address} 的时间。",
  "booking.mode.travelNotFound": "我们在地图上找不到这个地址，所以显示了所有时间。预约前请核对地址。",
  "booking.mode.timeUnreachable": "这个时间不适合该地址 — 我们无法准时到达。",
  "booking.mode.pickAnotherTime": "选择其他时间",
  "booking.mode.phoneToRing": "我们应拨打的电话号码",
  "booking.mode.phoneHint": "我们会在您选择的时间拨打此号码。",
  "booking.mode.feeWord": "预约费",
  "features.everything": "生意要用的，都在一处",
  "features.anyTrade": "适合任何工种",
  "ai.badge": "FieldQuo AI",
  "ai.title": "向你的生意提个问题，拿到实在的答案",
  "ai.body": "FieldQuo AI 读的是你自己的报价单、账单和支出——不是泛泛的建议。问问这个月报价成交率如何，或者上个月材料是不是更便宜，答案都出自你真实的数字。",
  "ai.samples.pricing": "「跟上个季度比，我是不是报低了？」",
  "ai.samples.topClients": "「今年哪些客户给我的钱最多？」",
  "ai.samples.materials": "「现在有哪些材料该囤一点？」",
  "ai.chat.question": "这个月我的报价成交率怎么样？",
  "ai.chat.answer": "你发出了 14 份报价单，6 份被接受——成交率 43%，比上个月的 31% 有提升。其中油漆类报价成交得最好。",
  "resources.title": "免费资源",
  "resources.help.description": "上手设置和使用 FieldQuo 的指南",
  "resources.faq.description": "常见问题的快速解答",
  "resources.contact.description": "和真人聊聊",
  "pricing.popular": "最多人选",
  "pricing.selected": "已选",
  "pricing.firstMonth": "前 14 天",
  "pricing.free": "免费",
  "pricing.then": "之后",
  "pricing.perMonthShort": "/月",
  "pricing.seatsUnlimited": "员工账号不限数量",
  "pricing.seatsOne": "1 个员工账号",
  "pricing.seatsMany": "{count} 个员工账号",
  "pricing.rbacSeats": "1 个主账号 + {count} 个 RBAC 席位",
  "pricing.crewIncluded": "含 {count} 名班组成员——免费",
  "pricing.custom.title": "需要更多人手？定制您的方案。",
  "pricing.custom.body": "超过 {baseSeats} 个席位后，按需添加。每增加一个席位就附带一名工人，每席位每月 {seatPrice}——与上方阶梯的步长相同。",
  "pricing.custom.seats": "席位",
  "pricing.custom.quickPicks": "快速选择",
  "pricing.custom.fewer": "减少一个席位",
  "pricing.custom.more": "增加一个席位",
  "pricing.custom.cap": "最多 {maxSeats} 个席位和 {maxCrew} 名工人——共 {maxPeople} 人。规模更大？",
  "pricing.custom.contact": "联系我们",
  "pricing.custom.annual": "或每年 {amount}，按年计费",
  "pricing.annualDeal.payMonths": "付 {paid} 个月，得 12 个月（比按月付省 {saves}）",
  "pricing.annualDeal.payOneMonth": "付 1 个月，得 12 个月（比按月付省 {saves}）",
  "pricing.annualDeal.saves": "比 12 个月按月付省 {saves}（{percent}%）",
  "pricing.annualDeal.noDiscount": "无年付折扣——与 12 个月按月付相同",
  "pricing.annualDeal.costsMore": "无年付折扣——比 12 个月按月付贵 {extra}",
  "pricing.annualDeal.noMonthly": "仅限年付——没有可比较的月付价格",
  "pricing.annualDeal.none": "无年付选项",
  "pricing.offer.perMonth": "{amount}/月",
  "pricing.offer.regularPrice": "原价",
  "pricing.offer.billedYearly": "每年一次性收取 {amount}",
  "pricing.offer.billedYearOne": "第一年收取 {amount}",
  "pricing.offer.youSaveYear": "每年省 {amount}",
  "pricing.offer.youSaveYearOne": "第一年省 {amount}",
  "pricing.offer.firstYearThen": "前 12 个月，之后 {amount}/年",
  "pricing.offer.firstMonthsThen": "前 {months} 个月，之后 {amount}/月",
  "pricing.offer.firstMonthThen": "第一个月，之后 {amount}/月",
  "pricing.offer.endsOn": "优惠截止于 {date}",
  "pricing.offer.ribbon": "省 {percent}%",
  "pricing.offer.tabYear": "1 年合约",
  "pricing.offer.tabSave": "省 {percent}%",
  "pricing.offer.tabSaveUpTo": "最多省 {percent}%",
  "pricing.offer.tabMonthly": "按月",
  "pricing.offer.withheld": "「{label}」价格适用于新方案或从续订开始生效的变更，不适用于今天进行的年付升级。",
  "pricing.seatsOneIncluded": "1 个席位——报价、工程和开账单",
  "pricing.seatsManyIncluded": "{count} 个席位——报价、工程和开账单",
  "pricingPage.currencyBasis": "只有一套价格。用哪种货币结算，取决于你注册时填的营业地址：加拿大公司按加元结算，澳大利亚公司按澳元结算，英国公司按英镑结算，欧盟公司按欧元结算，其他地方的公司按美元结算——数字是同一个，不是换算过来的。",
  "pricingPage.currencyPicker": "价格显示为",
  "pricingPage.vatNote": "英镑和欧元价格不含增值税：在需要缴纳增值税的地方，结账时按你所在国家的税率加收；如果你提供有效的增值税号，则不收取。",
  "pricing.fullAccess": "完整功能——报价、开账单、排期、报表",
  "pricing.quoteLimit": "每月最多 {count} 份报价单",
  "pricing.aiIncluded": "含 AI 助手",
  "faq.title": "常见问题",
  "faq.items.install.q": "需要安装什么吗？",
  "faq.items.install.a": "不用——FieldQuo 完全在浏览器里运行。手机上也能打开。",
  "faq.items.onlinePayment.q": "客户可以在线付账单吗？",
  "faq.items.onlinePayment.a": "可以。连接你自己的 Stripe 账户，客户就能直接从账单邮件里付款——钱直接进你的账户。",
  "faq.items.financing.q": "客户可以分期付吗？",
  "faq.items.financing.a": "可以，只要 Stripe 为你的商家开通了它。在「设置 → 收款」里打开分期付款，客户在结账时就能用 Klarna 分期付一份账单——或者用 Affirm，但只限 Stripe 批准你的商家使用的情况。是否批准你的客户由服务商决定，你提前收到全款，扣除手续费，按你平常的打款周期到账（Affirm 最多可能需要两个工作日结算）。",
  "faq.items.permissions.q": "我能控制员工看到什么、能做什么吗？",
  "faq.items.permissions.a": "能。每位团队成员都有一个角色——员工、主管或管理员——决定他能创建、指派和查看什么。",
  "faq.items.trade.q": "如果没有我的工种怎么办？",
  "faq.items.trade.a": "FieldQuo 适用于任何承包或上门服务生意。不管什么工种，你都可以开关具体的服务分类，并设定自己的价格。",
  "faq.items.contract.q": "有合同或长期绑定吗？",
  "faq.items.contract.a": "没有。套餐按月计费——随时可以取消。",
  "footer.product": "产品",
  "footer.company": "公司",
  "footer.legal": "法律条款",
  "footer.privacy": "隐私",
  "footer.terms": "条款",
  "footer.security": "安全",
  "footer.rights": "保留所有权利。",
  "footer.tagline": "为承包商和上门服务师傅打造的一体化平台——报价、排期、开账单和收款，都在一处。",
  "footer.links.help": "帮助中心",
  "footer.links.faq": "常见问题",
  "footer.links.blog": "博客",
  "footer.links.contact": "联系我们",
  "footer.links.about": "关于我们",
  "footer.links.careers": "招聘",
  "footer.links.privacy": "隐私政策",
  "footer.links.terms": "服务条款",
  "footer.links.security": "安全",
  "theme.label": "主题",
  "theme.light": "浅色",
  "theme.dark": "深色",
  "theme.system": "跟随系统",
  "pricingPage.title": "价格简单，明明白白",
  "pricingPage.subtitle": "每个套餐都包含报价、开账单和排期。按你团队的人数选套餐。",
  "pricingPage.perMonth": "/月",
  "pricingPage.currencyNote": "所有价格均以 {currency} 计。结算货币由你注册时选择的国家决定。",
  "pricingPage.taxNote": "另加适用税费。",
  "pricingPage.processingFees": "收款：银行卡付款每笔 {card}，加拿大银行扣款 {debit}，在到达你的银行之前从每笔付款中扣除——从不单独计费，收款没有月费。",
  "pricingPage.videoPosts": "视频帖子：每个方案每月包含 {included} 个。视频包 {price}/月，最多再增加 {videos} 个——每个视频最长 {length}，同一个视频发布到 Instagram、Facebook 和 TikTok 只计一次。",
  "pricingPage.emptyTitle": "价格方案正在敲定——过一会儿再来看。",
  "pricingPage.emptyCta": "问问我们早期价格",
  "notFound.title": "找不到这个页面",
  "notFound.body": "链接可能已失效，或者页面已经挪走了。长链接被短信截成两半的情况比你想的常见——检查一下地址是不是完整的。",
  "notFound.home": "回到首页",
  "common.loading": "加载中…",
  "common.learnMore": "了解更多",
  "common.getStarted": "开始使用",
  "common.back": "返回",
  "feature.leads.name": "潜在客户跟踪",
  "feature.leads.summary": "所有询价都在一张表里，按热到冷排序，一键转成报价单。",
  "feature.lead_form.name": "放在你网站上的询价表单",
  "feature.lead_form.summary": "一个可以嵌到任何网站的表单；提交回来的内容进你的潜在客户列表，而不是收件箱。",
  "feature.quotes.name": "报价单",
  "feature.quotes.summary": "用你自己的单价做报价单，按房间或范围分组，还能加照片。",
  "feature.priced_options.name": "标准、进阶、顶配三档",
  "feature.priced_options.summary": "同一个工程给出三个价格，让客户自己挑。",
  "feature.quote_send.name": "用邮件发报价单",
  "feature.quote_send.summary": "一个按钮，从你自己的邮箱把报价单发出去，附上 PDF，用客户的语言。",
  "feature.quote_pdf.name": "带你自己配色的报价单 PDF",
  "feature.quote_pdf.summary": "PDF 上是你的 logo 和品牌色——上面没有一个字提到 FieldQuo。",
  "feature.online_approval.name": "客户在线批准并签字",
  "feature.online_approval.summary": "客户点开链接，勾选想加的项目，签字，活就定了——不用打印，也不用电话来回追。",
  "feature.ai_quote_review.name": "AI 报价复核",
  "feature.ai_quote_review.summary": "发出去之前先看看：漏了什么、这个价跟你谈成过的单子比如何、哪里可以说得更清楚。",
  "feature.add_on_upsell.name": "推荐加项",
  "feature.add_on_upsell.summary": "报价单底部的可选加项，价格出自你自己的历史记录，客户勾一下就行。",
  "feature.follow_ups.name": "自动跟进",
  "feature.follow_ups.summary": "没回音的报价单会按你设定的节奏自动跟进，用你自己的措辞，不用你记着。",
  "feature.voice_receptionist.name": "AI 接线员",
  "feature.voice_receptionist.summary": "你在梯子上时它替你接电话，问清情况，约好上门，并把录音留给你。",
  "feature.voice_callbacks.name": "确认来电",
  "feature.voice_callbacks.summary": "助手提前打电话确认明天的约见，免得一早上耗在放鸽子的客户身上。",
  "feature.call_to_quote.name": "从通话直接起草报价",
  "feature.call_to_quote.summary": "来电人描述的内容会变成一份报价草稿，你打开、改一改就能发。",
  "feature.booking_page.name": "在线预约页",
  "feature.booking_page.summary": "客户从你真实的空档里选时间，路上的时间和到场时间段都已经算进去了。",
  "feature.booking_deposit.name": "收定金锁住时段",
  "feature.booking_deposit.summary": "预约时先收一笔上门费，真接了活就在账单里抵扣掉。",
  "feature.website_builder.name": "你自己的网站",
  "feature.website_builder.summary": "用你已经告诉我们的信息写成的网站，挂在你自己的域名上，可以一个版块一个版块地改。",
  "feature.instant_quotes.name": "在线即时估价",
  "feature.instant_quotes.summary": "访客回答几个问题，当场拿到一个价格区间，用的是你设定的单价。",
  "feature.self_quote.name": "客户自己给活估价",
  "feature.self_quote.summary": "一个公开表单，业主描述要做的活并上传照片；提交后会变成一份已经开好头的报价单。",
  "feature.kitchen_designer.name": "厨房与橱柜设计器",
  "feature.kitchen_designer.summary": "画出柜体走向，选好饰面，橱柜价格和平面图直接进报价单。",
  "feature.paint_takeoff.name": "按施工效率报价的油漆工程",
  "feature.paint_takeoff.summary":
    "量好房间或外墙，选好基面，报价单就按你的效率算出工时、按涂布率算出用漆量。",
  "feature.aerial_measure.name": "从天上量尺寸",
  "feature.aerial_measure.summary": "输入地址就能拿到屋顶面积和坡度，或者描出车道、露台的轮廓，不用跑一趟。",
  "feature.funnels.name": "获客落地页",
  "feature.funnels.summary": "给广告或传单做的多步落地页，还能看到人在哪一步流失。",
  "feature.email_campaigns.name": "邮件群发",
  "feature.email_campaigns.summary": "写一次，用你自己的邮箱发给客户名单，还能看到送达情况。",
  "feature.door_hanger_routes.name": "挂门广告路线",
  "feature.door_hanger_routes.summary": "规划街道、分配给人，班组扫街时一站一站打勾。",
  "feature.review_requests.name": "邀请客户评价",
  "feature.review_requests.summary": "工单标记为完工之后，客气地请客户留一条评价。",
  "feature.testimonials.name": "网站上的客户评价",
  "feature.testimonials.summary": "把客户说的话收集起来，展示在你的网站和报价单上。",
  "feature.referrals.name": "推荐给同行",
  "feature.referrals.summary": "选好套餐后发一个邀请；对方选择套餐时得一个免费月，开始付费后你也得一个。",
  "feature.embeds.name": "即插即用的组件",
  "feature.embeds.summary": "在你现有的网站上粘一行代码，就能嵌入你的预约、报价表单或评价。",
  "feature.bio_link.name": "一个链接串起所有主页",
  "feature.bio_link.summary": "为你的 Instagram 或车身贴做的一张品牌页，指向你提供的全部服务。",
  "feature.subcontractor_bids.name": "分包商",
  "feature.subcontractor_bids.summary":
    "把你雇用的公司记录在案，按约定价格把它放到某个工程上，记录付给它的款项并汇总全年金额，并跟踪它的保险和清算证明日期。",
  "feature.jobs.name": "工程",
  "feature.jobs.summary": "报价单一被批准就变成工程，施工范围、地址和相关文件都已经带上了。",
  "feature.scheduling.name": "排期与派工",
  "feature.scheduling.summary": "把上门排进日历，指定谁去，一眼看到整个班组这一周。",
  "feature.crew_shifts.name": "班组排班",
  "feature.crew_shifts.summary": "排好下周的班表，发布出去，每个人都能看到自己的班。",
  "feature.hr_compliance.name": "员工文件、入职与政策",
  "feature.hr_compliance.summary":
    "每人一份档案：带到期提醒的证书和执照、新员工清单、署名签署的政策，以及谁缺什么的合规视图。",
  "feature.recurring_jobs.name": "重复工程",
  "feature.recurring_jobs.summary": "每周、每月或按季节的活，会自动排回日历。",
  "feature.appointment_reminders.name": "约见提醒",
  "feature.appointment_reminders.summary": "你到之前客户会收到一条短信，到了发现门锁着的情况就少了。",
  "feature.client_reschedule.name": "客户自己改时间",
  "feature.client_reschedule.summary": "确认信里的一个链接，客户不用打电话就能改上门时间。",
  "feature.job_costing.name": "工程成本核算",
  "feature.job_costing.summary": "人工、材料和支出对上你报的价，你就知道这单到底赚了多少。",
  "feature.materials.name": "工程上的材料",
  "feature.materials.summary": "现场用了什么、花了多少钱，还有什么要买。",
  "feature.job_photos.name": "施工前后照片",
  "feature.job_photos.summary": "照片归到对应的工程下，随时可以放进报价单、账单或你的网站。",
  "feature.checklists.name": "工程检查表",
  "feature.checklists.summary": "现场要做的事列成一张表，由干活的人自己打勾。",
  "feature.suggested_tasks.name": "推荐的下一步",
  "feature.suggested_tasks.summary": "工程会主动列出同类活通常需要的任务，免得漏掉什么。",
  "feature.tasks.name": "待办清单",
  "feature.tasks.summary": "所有要跟进的事，按拖着不办损失最大的排在前面。",
  "feature.work_areas.name": "施工区域",
  "feature.work_areas.summary": "把大工程拆成房间或区域，每块交给不同的人。",
  "feature.time_clock.name": "上下班打卡",
  "feature.time_clock.summary": "班组对着正在干的工程打卡，手上有什么手机都能用。",
  "feature.timesheets.name": "要你审批的工时表",
  "feature.timesheets.summary": "工时会挂到真实的工程上；你审批之后才能变成工资。",
  "feature.crew_inbox.name": "班组收件箱",
  "feature.crew_inbox.summary": "班组把照片和进度用短信发到一个号码，系统自动归到对应的工程下。",
  "feature.time_off.name": "请假与年假",
  "feature.time_off.summary": "申请自动转给对应的主管，假期余额自己累积，日历也知道。",
  "feature.invoices.name": "账单",
  "feature.invoices.summary": "被批准的报价单变成账单，长得跟报价单一样，因为本来就是从它生成的。",
  "feature.invoice_send.name": "发送账单",
  "feature.invoice_send.summary": "从你自己的邮箱发出，里面带一个账单链接和一个立即付款按钮。",
  "feature.invoice_changes.name": "改过的账单，有迹可循",
  "feature.invoice_changes.summary": "修改已开出的账单时，旧版本会保留，双方谈定的是什么永远不会说不清。",
  "feature.card_payments.name": "刷卡收款",
  "feature.card_payments.summary": "客户在手机上付款，钱进你的账户，不是我们的。",
  "feature.offline_payment_methods.name": "其他所有收款方式",
  "feature.offline_payment_methods.summary":
    "电子转账、支票、现金——美国还有 Zelle、Venmo、Cash App 和支票——都印在账单上，附上汇款地址。",
  "feature.stripe_connect.name": "你自己的收款账户",
  "feature.stripe_connect.summary": "银行账户连接一次，之后每一笔客户付款都直接结算到那里。",
  "feature.financing.name": "让客户按月付",
  "feature.financing.summary": "结账时打开分期付款，专门对付那些业主一直往后拖的大工程。",
  "feature.service_plans.name": "保养套餐",
  "feature.service_plans.summary": "让客户签一个周期性套餐，到期自动扣卡，不用你开口。",
  "feature.client_portal.name": "客户专区",
  "feature.client_portal.summary": "一个链接，客户能看到自己的报价单、账单和还欠多少。",
  "feature.sales_tax.name": "按地址匹配的销售税",
  "feature.sales_tax.summary": "税率设一次；文件上落的就是施工所在地该用的那一个。",
  "feature.dashboard.name": "工作台",
  "feature.dashboard.summary": "报了多少、谈成多少、排了多少、欠着多少，一屏看完，数据截至今早。",
  "feature.break_even.name": "你的保本价",
  "feature.break_even.summary": "一天要进多少钱你才开始赚，由你真实的经营开销算出来。",
  "feature.benchmark.name": "你的价格比起同行如何",
  "feature.benchmark.summary": "你的单价和成交率在同工种其他店铺中处于什么位置——不点名，也包括你自己。",
  "feature.monthly_digest.name": "月度小结",
  "feature.monthly_digest.summary": "每月一次，用句子而不是图表把你的数字讲清楚。",
  "feature.goals.name": "营收目标",
  "feature.goals.summary": "定下全年目标，看看自己超前还是落后多少。",
  "feature.expenses.name": "支出与经营开销",
  "feature.expenses.summary": "记下花的钱，把属于某个工程的和属于整个生意的分开。",
  "feature.marketing_spend.name": "你的广告值不值",
  "feature.marketing_spend.summary": "按渠道记录花了多少——包括从 Meta Ads 自动导入——看到你为接活所做的一切合起来平均每个潜在客户花了多少钱。",
  "feature.payroll.name": "工资发放",
  "feature.payroll.summary": "审批过的工时变成一个发薪批次，每人一张 PDF 工资单，可以直接交给本人。",
  "feature.contractor_payouts.name": "在应用里给承包工打款",
  "feature.contractor_payouts.summary": "人员名单里标记为承包工的人，审批过的工时会作为一笔真实的银行转账打出去。",
  "feature.price_book.name": "你的价目表",
  "feature.price_book.summary": "你的服务和单价集中在一处，从表格导入，不用重新敲。",
  "feature.material_costs.name": "材料成本与用量配比",
  "feature.material_costs.summary": "一升漆或一张夹板对你来说多少钱，这么大的活会吃掉多少。",
  "feature.team_access.name": "团队角色与权限",
  "feature.team_access.summary": "一项一项决定每个人能看什么、能改什么——而且是在服务器上把住，不只是界面上藏起来。",
  "feature.white_label.name": "处处都是你的名字",
  "feature.white_label.summary": "业主看到的每一份报价单、账单、页面和邮件，上面是你的 logo 和你的颜色。",
  "feature.own_email_domain.name": "用你自己的邮箱地址发信",
  "feature.own_email_domain.summary": "域名验证一次，之后所有信件都从你这里发出，而不是从一个共用地址。",
  "feature.quote_email_wording.name": "自己写随附邮件",
  "feature.quote_email_wording.summary": "一段一段改写报价邮件的内容，而且它会保持报价单当初写成的语言。",
  "feature.document_layouts.name": "你自己的报价单和账单版式",
  "feature.document_layouts.summary": "选择打印文件上出现哪些段落，以及哪一套是默认的。",
  "feature.contract_terms.name": "每份文件都带上你的条款",
  "feature.contract_terms.summary": "付款条款和合同措辞会自动附在你发出去的文件上。",
  "feature.languages.name": "客户的语言",
  "feature.languages.summary": "用客户说的语言发报价单；签过字的文件保持签字时的措辞。",
  "feature.ai_copilot.name": "问问 FieldQuo AI",
  "feature.ai_copilot.summary": "用大白话问自己生意上的问题，答案出自你自己的数字。",
  "feature.activity_log.name": "谁改了什么",
  "feature.activity_log.summary": "每一次发送、修改和批准都有一条连续记录，带着名字和时间。",
  "feature.clients.name": "客户名单",
  "feature.clients.summary": "每一位客户、他们的物业和往来记录，从现在存放它们的地方导进来。",
  "feature.marketing_spend.limits":
    "按广告系列算的每条线索成本只覆盖通过 Meta 线索表单进来的线索。其他所有渠道——以及看了广告后打电话来的业主——仍然是把所有渠道混在一起算的，因为没有任何东西能把那笔花费和那条线索对上。",

  "feature.priced_options.limits": "背后的定价逻辑已经做好，三份报价单也能在后台生成，但目前还没有对应的界面 — 也就是说今天这三份得你自己做。若为此功能购买，请先联系我们。",
  "footer.links.glossary": "术语表",
  "resources.glossary.description": "用大白话解释报价单、合同和留置权通知里出现的术语。",

  // The sign-in / sign-up side panel. It asked for these keys from the day it
  // was written and no catalogue ever defined them, so t() fell through to the
  // English fallback beside each one — a Spanish form with an English panel
  // next to it, which is the first thing a new contractor sees.
  "auth.aside.login.heading": "你一天要靠的东西，都在这里",
  "auth.aside.login.point1": "在现场就把报价做好，还没出车道就发出去。",
  "auth.aside.login.point2": "约上门时间，记工时和材料，按这活实际花的来开账单。",
  "auth.aside.login.point3": "在线收款——账单上是你的标志，发件人是你的名字。",
  "auth.aside.login.newHere": "第一次来？开个公司只要几分钟，前 14 天免费。",
  "auth.aside.login.newHereCta": "开始 14 天免费试用",
  "auth.aside.signup.heading": "你正在设置的东西",
  "auth.aside.signup.point1": "报价单和账单用你的标志和你的品牌色。客户看到的东西里没有一处提到我们。",
  "auth.aside.signup.point2": "活儿、上门、工时和材料都对着报价来算，你就知道每一单赚了多少。",
  "auth.aside.signup.point3": "一个预约页面、一个网站和在线付款，都指向同一个日历。",
  "auth.aside.signup.billing": "{trial}。今天不需要银行卡也不用选套餐——在 14 天免费试用结束前从应用内选择套餐，选择之前不会扣款。",
  "auth.aside.trades": "为 {count} 个工种打造，从油漆到屋顶。",
};

const ko = {
  // ── Korean, the marketing site's core catalogue ───────────────────────────
  //
  // Lifted from app/i18n/marketingBase/ko.js on the parked branch
  // wip/i18n-ko-pt-ru-20261103 (commit 7aea9b4), where it was written in
  // October 2026 and then stranded: that branch also refactored these base
  // blocks into a marketingBase/ directory, and the refactor never landed, so
  // the Korean sat in a file this file does not import. Reused rather than
  // rewritten — it covered 407 of the 408 English keys, and the one it missed
  // is marked below.
  //
  // Not reviewed by a native speaker; ko is in APP_REVIEW_PENDING for that
  // reason, the same standing es, uk, pa, tl, de, zh and it have.
  // Added after wip/i18n-ko-pt-ru-20261103 was parked, so it is the one key in
  // this block that did not come from that branch.
  "feature.marketing_spend.limits":
    "캠페인별 리드당 비용은 Meta 리드 양식을 통해 들어온 문의만 반영합니다. 그 외 모든 채널 — 그리고 광고를 보고 전화한 집주인 — 은 여전히 전체에 뭉뚱그려 집계됩니다. 그 지출과 그 문의를 연결해 주는 것이 없기 때문입니다.",

  "nav.features": "기능",
  "nav.product": "제품",
  "nav.pricing": "요금제",
  "pricing.group.winning": "작업 수주",
  "pricing.group.doing": "작업 수행",
  "pricing.group.paid": "결제 받기",
  "pricing.group.running": "비즈니스 운영",
  "pricing.includedTitle": "전부 모든 요금제에 들어 있습니다",
  "pricing.includedBody":
    "작업 원가 계산을 열어주는 등급도, AI를 쓰려고 올려야 하는 요금제도, 결제를 받기 위한 추가 상품도 없습니다. 요금제의 차이는 몇 명이 함께 쓰는지뿐이며, 그 외에는 없습니다.",
  "pricing.includedMore": "여기까지는 간단히 추린 목록입니다. FieldQuo가 하는 일 전체 보기 →",
  "nav.allFeatures": "전체 기능",
  "nav.compare": "비교",
  "nav.savings": "절감액",
  "nav.glossary": "업계 용어집",
  "product.allFeatures.label": "전체 기능",
  "product.allFeatures.desc": "FieldQuo의 모든 기능과 그것이 해주는 일",
  "product.compare.label": "비교",
  "product.compare.desc":
    "FieldQuo와 Jobber, Housecall Pro, ServiceTitan, Projul 비교",
  "nav.industries": "업종",
  "nav.resources": "자료",
  "nav.contact": "문의",
  "nav.login": "로그인",
  "nav.signup": "무료 체험 시작하기",
  "nav.dashboard": "대시보드로 이동",
  "product.quoting.label": "견적 및 청구",
  "product.quoting.description": "몇 분 안에 깔끔한 견적서를 만들어 보내세요",
  "product.scheduling.label": "일정 관리 및 배차",
  "product.scheduling.description": "Calendly 방식의 예약, 방문 일정, 작업 배정",
  "product.team.label": "팀 및 급여",
  "product.team.description": "근무 시간표, 외주 인력 지급, 역할별 권한",
  "product.analytics.label": "분석 및 AI",
  "product.analytics.description": "내 숫자를 알고, 그것으로 무엇을 할지 알아보세요",
  "hero.title": "현장 서비스 팀을 위한 견적, 청구서, 일정 관리",
  "hero.subtitle": "현장에서 견적을 만들어 집 앞을 떠나기 전에 보내고, 아무도 독촉하지 않고 결제를 받으세요.",
  "hero.cta": "무료 체험 시작하기",
  "home.closing.title": "첫 견적을 보낼 준비가 되셨나요?",
  "hero.ctaSecondary": "작동 방식 보기",
  "hero.emailPlaceholder": "you@yourcompany.com",
  "hero.requestDemo": "데모 요청하기",
  "hero.demo.title": "30분 데모 예약하기",
  "hero.demo.openCta": "데모 또는 전화 상담 예약하기",
  "hero.demo.openHint": "슬라이드 없이, 실제 화면으로 30분. 번호를 남겨주시면 전화드립니다.",
  "hero.demo.close": "닫기",
  "hero.demo.modeSlot": "시간 선택",
  "hero.demo.modeCallback": "전화 요청",
  "hero.demo.phone": "전화번호",
  "hero.demo.whenBest": "연락받기 편한 시간 (선택)",
  "hero.demo.requestCallback": "전화 요청하기",
  "hero.demo.callbackSent": "접수되었습니다 — 곧 전화드리겠습니다.",
  "hero.demo.callbackBody":
    "{phone}으로 전화드립니다. 연결이 되지 않으면 {email}로 이메일을 보내드립니다.",
  "hero.demo.subtitle": "시간을 선택하시면 FieldQuo를 실시간으로 함께 살펴보겠습니다.",
  "hero.demo.loading": "시간을 불러오는 중…",
  "hero.demo.noSlots":
    "지금은 열려 있는 시간이 없습니다 — hello@fieldquo.com으로 메일 주시면 시간을 맞춰 드리겠습니다.",
  "hero.demo.name": "성명",
  "hero.demo.email": "업무용 이메일",
  "hero.demo.company": "회사 (선택)",
  "hero.demo.pickSlot": "위에서 시간을 선택하세요",
  "hero.demo.confirmWithTime": "{time} 확정",
  "hero.demo.confirmedTitle": "예약이 완료되었습니다!",
  "hero.demo.confirmedBody": "{email}에서 캘린더 초대를 확인하세요. {when}에 뵙겠습니다.",
  "hero.demo.genericError": "문제가 발생했습니다 — 다시 시도해 주세요.",
  "hero.sending": "보내는 중…",
  "hero.demoThanks": "감사합니다 — 데모 일정을 잡기 위해 곧 연락드리겠습니다.",
  "hero.tabs.quotes.label": "견적",
  "hero.tabs.quotes.headline": "몇 시간이 아니라 몇 분 만에 깔끔한 견적서를 보내세요",
  "hero.tabs.quotes.body":
    "직접 정한 가격, 서비스 분류, 사진으로 견적을 만들면 고객이 온라인에서 승인합니다. 주고받을 일이 없습니다.",
  "hero.tabs.quotes.alt": "고객 집 앞에서 태블릿으로 견적을 만드는 시공업자와 그것을 자기 휴대폰으로 확인하는 고객",
  "hero.tabs.scheduling.label": "일정 관리",
  "hero.tabs.scheduling.headline": "고객이 내 웹사이트에서 바로 예약하게 하세요",
  "hero.tabs.scheduling.body":
    "실제 예약 가능 시간을 보여주고, 팀에서 적합한 사람을 배정하고, 자동으로 확정하는 예약 페이지입니다.",
  "hero.tabs.scheduling.alt": "시공업체의 예약 페이지에서 휴대폰으로 방문 시간을 고르는 고객",
  "hero.tabs.invoicing.label": "청구",
  "hero.tabs.invoicing.headline": "아무도 독촉하지 않고 결제를 받으세요",
  "hero.tabs.invoicing.body":
    "승인된 견적을 클릭 한 번으로 청구서로 바꾸고, 고객이 받은 메일함에 도착한 그 자리에서 온라인으로 결제하게 하세요.",
  "hero.tabs.invoicing.alt": "휴대폰으로 견적서를 읽는 고객, 화면 아래에 승인 버튼이 있다",
  "hero.tabs.analytics.label": "분석",
  "hero.tabs.analytics.headline": "감으로 매기기 전에 얼마를 받아야 하는지 아세요",
  "hero.tabs.analytics.body":
    "실제 간접비, 작업당 최저 가격, 같은 업종의 다른 업체와 비교한 내 위치를 확인하세요.",
  "hero.tabs.analytics.alt": "작업당 원가, 최저 가격, 같은 업종 다른 업체와 비교한 평균 가격을 보여주는 대시보드",
  "features.title": "작업을 해내는 데 필요한 모든 것",
  "features.quotes.title": "몇 분 만에 끝나는 견적",
  "features.quotes.body":
    "직접 만든 가격표로 가격을 매기고, 사진을 넣고, 고객이 휴대폰에서 승인할 수 있는 견적을 보내세요.",
  "features.invoices.title": "실제로 결제되는 청구서",
  "features.invoices.body": "승인된 견적을 클릭 한 번으로 청구서로 바꾸고, 카드 결제를 받고, 미수금을 확인하세요.",
  "features.scheduling.title": "흔들리지 않는 일정 관리",
  "features.scheduling.body":
    "작업을 예약하고, 팀을 배정하고, 고객이 실제 예약 가능 시간에서 시간을 고르게 하세요.",
  "features.followups.title": "알아서 돌아가는 후속 연락",
  "features.followups.body": "답이 없는 견적과 기한이 지난 청구서는 내가 쓴 문구로 자동으로 독촉됩니다.",
  "pricing.title": "간단하고 투명한 요금제",
  "pricing.subtitle": "모든 요금제에 견적, 청구, 일정 관리가 들어 있습니다. 팀 규모에 맞는 요금제를 선택하세요.",
  "pricing.month": "/월",
  "pricing.cta": "무료 체험 시작하기",
  "pricing.empty": "요금제를 확정하는 중입니다 — 잠시 후 다시 확인해 주시거나, 선공개 요금을 문의해 주세요.",
  "contact.title": "문의하기",
  "contact.subtitle": "제품, 요금, 데이터 이전에 관한 질문을 받습니다.",
  "contact.name": "성명",
  "contact.email": "이메일",
  "contact.message": "메시지",
  "contact.send": "메시지 보내기",
  "contact.sending": "보내는 중…",
  "contact.sent": "감사합니다 — 곧 연락드리겠습니다.",
  "contact.error": "문제가 발생했습니다. 다시 시도하시거나 저희에게 직접 이메일을 보내주세요.",
  "booking.work.serviceLabel": "어떤 작업인가요?",
  "booking.work.serviceUnsure": "아직 모르겠습니다",
  "booking.work.notesLabel": "미리 알아야 할 것이 있나요?",
  "booking.work.notesPlaceholder":
    "어떤 작업이 필요한지, 대략 규모가 어느 정도인지, 작업 장소까지 들어가는 데 특별한 점이 있는지…",
  "booking.work.notesHint": "선택 사항입니다 — 알려주시면 준비해서 방문합니다.",
  "booking.mode.howTitle": "어떤 방식으로 만나시겠어요?",
  "booking.mode.whereTitle": "어디로 가면 되나요?",
  "booking.mode.addressHint":
    "현장 방문에 필요합니다 — 그리고 시간 안에 도착할 수 없는 시간대는 보이지 않게 됩니다.",
  "booking.mode.addressHintPlain": "현장 방문에 필요합니다.",
  "booking.mode.travelChecking": "이 주소로 갈 수 있는 시간을 확인하는 중…",
  "booking.mode.travelApplied": "{address}에 시간 안에 도착할 수 있는 시간만 표시합니다.",
  "booking.mode.travelNotFound":
    "지도에서 그 주소를 찾지 못해 모든 시간을 표시했습니다. 예약하기 전에 주소를 확인해 주세요.",
  "booking.mode.timeUnreachable": "이 주소에는 그 시간이 맞지 않습니다 — 시간 안에 도착할 수 없습니다.",
  "booking.mode.pickAnotherTime": "다른 시간 선택",
  "booking.mode.phoneToRing": "전화드릴 번호",
  "booking.mode.phoneHint": "선택하신 시간에 이 번호로 전화드립니다.",
  "booking.mode.feeWord": "예약 수수료",
  "features.everything": "비즈니스에 필요한 모든 것을 한곳에",
  "features.anyTrade": "모든 업종을 위해 만들었습니다",
  "ai.badge": "FieldQuo AI",
  "ai.title": "내 비즈니스에 물어보고 제대로 된 답을 받으세요",
  "ai.body":
    "FieldQuo AI는 일반적인 조언이 아니라 내 견적, 청구서, 비용을 읽습니다. 이번 달 견적 수주율이 어떤지, 지난달 자재가 더 저렴했는지 물어보면 실제 숫자에 근거한 답이 돌아옵니다.",
  "ai.samples.pricing": "“지난 분기와 비교해 가격을 너무 낮게 매기고 있나요?”",
  "ai.samples.topClients": "“올해 가장 많이 결제한 고객은 누구인가요?”",
  "ai.samples.materials": "“지금 미리 사둘 자재가 있나요?”",
  "ai.chat.question": "이번 달 견적 수주율은 어떤가요?",
  "ai.chat.answer":
    "견적 14건을 보내 6건이 승인되었습니다 — 수주율 43%로, 지난달 31%에서 올랐습니다. 페인팅 견적의 수주율이 가장 높습니다.",
  "resources.title": "무료 자료",
  "resources.help.description": "설정과 사용을 돕는 FieldQuo 가이드",
  "resources.faq.description": "자주 받는 질문에 대한 간단한 답변",
  "resources.contact.description": "사람이 직접 답변해 드립니다",
  "pricing.popular": "가장 많이 선택",
  "pricing.selected": "선택됨",
  "pricing.firstMonth": "첫 14일",
  "pricing.free": "무료",
  "pricing.then": "이후",
  "pricing.perMonthShort": "/월",
  "pricing.seatsUnlimited": "직원 계정 무제한",
  "pricing.seatsOne": "직원 계정 1개",
  "pricing.seatsMany": "직원 계정 {count}개",
  "pricing.rbacSeats": "관리자 계정 1개 + 권한 설정 사용자 {count}명",
  "pricing.crewIncluded": "현장 인원 {count}명 포함 — 무료",
  "pricing.custom.title": "인원이 더 필요하신가요? 맞춤 요금제를 만들어 보세요.",
  "pricing.custom.body":
    "사용자 {baseSeats}명을 넘으면 필요한 만큼 추가할 수 있습니다. 사용자를 하나 추가하면 현장 인원도 하나 함께 늘어나며, 요금은 사용자당 월 {seatPrice}로 위 단계와 같습니다.",
  "pricing.custom.seats": "사용자",
  "pricing.custom.quickPicks": "빠른 선택",
  "pricing.custom.fewer": "한 명 줄이기",
  "pricing.custom.more": "한 명 늘리기",
  "pricing.custom.cap":
    "사용자 {maxSeats}명, 현장 인원 {maxCrew}명까지 — 합쳐서 {maxPeople}명입니다. 그보다 큰 회사인가요?",
  "pricing.custom.contact": "문의하기",
  "pricing.custom.annual": "또는 연 {amount}, 1년 단위 청구",
  "pricing.annualDeal.payMonths": "{paid}개월 치를 내고 12개월 사용 (월간 대비 {saves} 절약)",
  "pricing.annualDeal.payOneMonth": "1개월 치를 내고 12개월 사용 (월간 대비 {saves} 절약)",
  "pricing.annualDeal.saves": "월 요금 12개월분 대비 {saves}({percent}%) 절약",
  "pricing.annualDeal.noDiscount": "연간 할인 없음 — 월 요금 12개월분과 같습니다",
  "pricing.annualDeal.costsMore": "연간 할인 없음 — 월 요금 12개월분보다 {extra} 더 듭니다",
  "pricing.annualDeal.noMonthly": "연간 전용 — 비교할 월 요금이 없습니다",
  "pricing.annualDeal.none": "연간 옵션 없음",
  "pricing.offer.perMonth": "월 {amount}",
  "pricing.offer.regularPrice": "정가",
  "pricing.offer.billedYearly": "1년에 한 번 {amount} 청구",
  "pricing.offer.billedYearOne": "첫해에 {amount} 청구",
  "pricing.offer.youSaveYear": "1년에 {amount} 절약",
  "pricing.offer.youSaveYearOne": "첫해에 {amount} 절약",
  "pricing.offer.firstYearThen": "첫 12개월 동안이며, 이후 연 {amount}",
  "pricing.offer.firstMonthsThen": "첫 {months}개월 동안이며, 이후 월 {amount}",
  "pricing.offer.firstMonthThen": "첫 달 동안이며, 이후 월 {amount}",
  "pricing.offer.endsOn": "{date} 혜택 종료",
  "pricing.offer.ribbon": "{percent}% 할인",
  "pricing.offer.tabYear": "1년 약정",
  "pricing.offer.tabSave": "{percent}% 절약",
  "pricing.offer.tabSaveUpTo": "최대 {percent}% 절약",
  "pricing.offer.tabMonthly": "월간",
  "pricing.offer.withheld":
    "{label} 가격은 새 요금제, 또는 갱신 시점부터 시작되는 변경에 적용됩니다. 오늘 바로 1년 요금제로 올리는 경우에는 적용되지 않습니다.",
  "pricing.seatsOneIncluded": "사용자 1명 — 견적, 작업, 청구",
  "pricing.seatsManyIncluded": "사용자 {count}명 — 견적, 작업, 청구",
  "pricingPage.currencyBasis":
    "가격은 한 가지입니다. 어떤 돈으로 청구되는지는 가입할 때 적는 사업장 주소에 따릅니다. 캐나다 회사는 캐나다 달러, 호주 회사는 호주 달러, 영국 회사는 영국 파운드, EU 회사는 유로, 그 밖의 모든 나라는 미국 달러로 청구되며, 어느 쪽이든 환산한 금액이 아니라 같은 숫자입니다.",
  "pricingPage.currencyPicker": "가격 표시 통화",
  "pricingPage.vatNote":
    "파운드와 유로 가격은 VAT 전 금액입니다. VAT가 적용되는 곳에서는 결제 시 해당 국가의 세율로 더해지며, 유효한 VAT 번호를 입력하면 부과되지 않습니다.",
  "pricing.fullAccess": "전체 이용 — 견적, 청구, 일정 관리, 분석",
  "pricing.quoteLimit": "월 견적 최대 {count}건",
  "pricing.aiIncluded": "AI 코파일럿 포함",
  "faq.title": "자주 묻는 질문",
  "faq.items.install.q": "따로 설치해야 하는 것이 있나요?",
  "faq.items.install.a": "아니요 — FieldQuo는 브라우저에서 전부 돌아갑니다. 휴대폰에서도 접속할 수 있습니다.",
  "faq.items.onlinePayment.q": "고객이 청구서를 온라인으로 결제할 수 있나요?",
  "faq.items.onlinePayment.a":
    "네. 본인 Stripe 계정을 연결하면 고객이 청구서 이메일에서 바로 결제할 수 있고, 대금은 곧바로 본인에게 들어옵니다.",
  "faq.items.financing.q": "고객이 나눠서 결제할 수 있나요?",
  "faq.items.financing.a":
    "네, Stripe가 해당 사업자에게 이 기능을 열어주는 경우에 가능합니다. 설정 → 결제에서 할부 결제를 켜면 고객이 결제 단계에서 Klarna로 청구서를 나눠 낼 수 있고, Stripe가 해당 사업자를 승인한 곳에서만 Affirm도 가능합니다. 고객을 승인할지는 제공업체가 결정하며, 본인은 수수료를 뺀 전액을 평소 지급 일정에 따라 미리 받습니다(Affirm은 정산까지 영업일 기준 2일이 걸릴 수 있습니다).",
  "faq.items.permissions.q": "직원이 무엇을 보고 무엇을 할 수 있는지 정할 수 있나요?",
  "faq.items.permissions.a":
    "네. 팀원마다 역할(직원, 감독자, 관리자)이 있고, 그 역할이 무엇을 만들고 배정하고 열어볼 수 있는지를 정합니다.",
  "faq.items.trade.q": "제 업종이 목록에 없으면 어떻게 하나요?",
  "faq.items.trade.a":
    "FieldQuo는 시공이나 홈서비스 업종이라면 어디에나 쓸 수 있습니다. 업종과 상관없이 서비스 분류를 켜고 끄고, 가격은 직접 정할 수 있습니다.",
  "faq.items.contract.q": "계약이나 장기 약정이 있나요?",
  "faq.items.contract.a": "없습니다. 요금제는 월 단위이며 언제든 해지할 수 있습니다.",
  "footer.product": "제품",
  "footer.company": "회사",
  "footer.legal": "법적 고지",
  "footer.privacy": "개인정보",
  "footer.terms": "이용약관",
  "footer.security": "보안",
  "footer.rights": "모든 권리 보유.",
  "footer.tagline": "시공업체와 홈서비스 전문가를 위한 올인원 플랫폼 — 견적, 일정 관리, 청구, 결제를 한곳에서.",
  "footer.links.help": "도움말 센터",
  "footer.links.faq": "자주 묻는 질문",
  "footer.links.blog": "블로그",
  "footer.links.contact": "문의하기",
  "footer.links.about": "소개",
  "footer.links.careers": "채용",
  "footer.links.privacy": "개인정보 처리방침",
  "footer.links.terms": "서비스 이용약관",
  "footer.links.security": "보안",
  "theme.label": "테마",
  "theme.light": "라이트",
  "theme.dark": "다크",
  "theme.system": "시스템 설정 따르기",
  "pricingPage.title": "간단하고 투명한 요금제",
  "pricingPage.subtitle":
    "모든 요금제에 견적, 청구, 일정 관리가 들어 있습니다. 팀 규모에 맞는 요금제를 선택하세요.",
  "pricingPage.perMonth": "/월",
  "pricingPage.currencyNote":
    "모든 가격은 {currency} 기준입니다. 청구 통화는 가입할 때 선택한 국가에 따라 정해집니다.",
  "pricingPage.taxNote": "해당되는 세금은 별도입니다.",
  "pricingPage.processingFees":
    "결제 수납: 카드 결제는 건당 {card}, 캐나다 계좌 이체는 {debit}이며, 각 결제가 은행에 들어가기 전에 차감됩니다. 따로 청구되는 일은 없고, 결제 기능에 월 요금도 없습니다.",
  "pricingPage.videoPosts":
    "동영상 게시물: 모든 요금제에 월 {included}건이 포함됩니다. 동영상 팩은 월 {price}로 최대 {videos}건을 더 올릴 수 있고, 한 건당 길이는 {length}까지이며, 한 동영상을 Instagram, Facebook, TikTok에 올려도 한 건으로 계산됩니다.",
  "pricingPage.emptyTitle": "요금제를 확정하는 중입니다 — 잠시 후 다시 확인해 주세요.",
  "pricingPage.emptyCta": "선공개 요금 문의하기",
  "notFound.title": "해당 페이지를 찾을 수 없습니다",
  "notFound.body":
    "링크가 깨졌거나 페이지가 옮겨졌을 수 있습니다. 긴 링크는 생각보다 자주 문자 메시지에서 중간이 잘립니다 — 주소 전체가 맞는지 확인해 보세요.",
  "notFound.home": "홈으로 돌아가기",
  "common.loading": "불러오는 중…",
  "common.learnMore": "자세히 보기",
  "common.getStarted": "시작하기",
  "common.back": "뒤로",
  "feature.leads.name": "리드 관리",
  "feature.leads.summary":
    "모든 문의를 하나의 목록에 모아 관심도 순으로 정리하고, 클릭 한 번으로 견적으로 바꿉니다.",
  "feature.lead_form.name": "웹사이트용 문의 양식",
  "feature.lead_form.summary":
    "어떤 사이트에든 붙일 수 있는 양식입니다. 들어온 내용은 메일함이 아니라 리드 목록에 쌓입니다.",
  "feature.quotes.name": "견적",
  "feature.quotes.summary": "직접 정한 단가로 견적을 만들고, 방이나 공정별로 묶고, 사진을 넣습니다.",
  "feature.priced_options.name": "기본·추천·최상 옵션",
  "feature.priced_options.summary": "같은 작업을 세 가지 가격으로 보내고 고객이 원하는 것을 고르게 합니다.",
  "feature.quote_send.name": "이메일로 견적 보내기",
  "feature.quote_send.summary": "버튼 하나로 내 주소에서 PDF를 첨부해 고객의 언어로 견적을 메일로 보냅니다.",
  "feature.quote_pdf.name": "내 색상을 입힌 견적 PDF",
  "feature.quote_pdf.summary":
    "내 로고와 브랜드 색상이 들어간 PDF입니다. 어디에도 FieldQuo라고 적혀 있지 않습니다.",
  "feature.online_approval.name": "고객이 온라인에서 승인하고 서명",
  "feature.online_approval.summary":
    "고객이 링크를 열어 추가 항목을 고르고 서명하면 작업이 확정됩니다. 인쇄도, 전화를 주고받을 일도 없습니다.",
  "feature.ai_quote_review.name": "AI 견적 검토",
  "feature.ai_quote_review.summary":
    "보내기 전에 빠뜨린 것, 수주한 견적들과 비교해 가격이 어디쯤 있는지, 더 명확한 문장을 알려줍니다.",
  "feature.add_on_upsell.name": "추천 추가 항목",
  "feature.add_on_upsell.summary":
    "견적 맨 아래에 선택 항목을 내 지난 기록에서 뽑은 가격으로 붙여두면, 고객이 체크할 수 있습니다.",
  "feature.follow_ups.name": "자동 후속 연락",
  "feature.follow_ups.summary":
    "답이 없는 견적은 내가 따로 기억하지 않아도 내가 정한 일정에, 내 문구로 독촉됩니다.",
  "feature.voice_receptionist.name": "AI 전화 응대",
  "feature.voice_receptionist.summary":
    "사다리에 올라가 있을 때 전화를 받아 내용을 받아 적고, 방문 일정을 잡고, 녹음을 남겨둡니다.",
  "feature.voice_callbacks.name": "확인 전화",
  "feature.voice_callbacks.summary":
    "내일 방문 일정을 미리 전화로 확인해, 오전 시간을 노쇼로 날리지 않게 합니다.",
  "feature.call_to_quote.name": "통화 내용으로 작성된 견적",
  "feature.call_to_quote.summary":
    "전화한 사람이 설명한 내용이 견적 초안으로 돌아오고, 열어서 고쳐 보내면 됩니다.",
  "feature.booking_page.name": "온라인 예약 페이지",
  "feature.booking_page.summary":
    "고객이 실제 예약 가능 시간에서 시간을 고르고, 이동 시간과 도착 시간대가 함께 반영됩니다.",
  "feature.booking_deposit.name": "예약금을 받아 시간 확보",
  "feature.booking_deposit.summary": "예약할 때 방문비를 받고, 작업이 진행되면 청구서에서 차감합니다.",
  "feature.website_builder.name": "내 웹사이트",
  "feature.website_builder.summary":
    "이미 알려주신 내용으로 작성된 사이트를 본인 주소에 올리고, 블록 단위로 직접 고칠 수 있습니다.",
  "feature.instant_quotes.name": "즉시 온라인 견적",
  "feature.instant_quotes.summary":
    "방문자가 몇 가지 질문에 답하면, 내가 정한 단가로 그 자리에서 가격 범위를 받습니다.",
  "feature.self_quote.name": "고객이 직접 견적 내보기",
  "feature.self_quote.summary":
    "집주인이 작업을 설명하고 사진을 올리는 공개 양식입니다. 작성이 시작된 견적으로 들어옵니다.",
  "feature.kitchen_designer.name": "주방·캐비닛 디자이너",
  "feature.kitchen_designer.summary":
    "배치를 그리고 마감을 고르면 캐비닛 가격과 평면도가 그대로 견적에 들어갑니다.",
  "feature.paint_takeoff.name": "작업 능률로 계산하는 페인팅 가격",
  "feature.paint_takeoff.summary":
    "방이나 벽면을 재고 바탕재를 고르면, 견적이 내 단가로 작업 시간을 계산하고 도포량으로 페인트 양을 뽑습니다.",
  "feature.aerial_measure.name": "하늘에서 실측",
  "feature.aerial_measure.summary":
    "주소를 입력하면 지붕 면적과 경사가 나오고, 현장에 나가지 않고 진입로나 테라스를 따라 그릴 수 있습니다.",
  "feature.funnels.name": "리드 퍼널",
  "feature.funnels.summary": "광고나 전단용 여러 단계 랜딩 페이지와, 사람들이 어디서 이탈하는지에 대한 수치입니다.",
  "feature.email_campaigns.name": "이메일 캠페인",
  "feature.email_campaigns.summary":
    "한 번 써서 내 주소로 고객 명단에 보내고, 누구에게 닿았는지 확인합니다.",
  "feature.door_hanger_routes.name": "전단 배포 경로",
  "feature.door_hanger_routes.summary":
    "돌 거리를 계획하고 배정하고, 팀이 동네를 도는 동안 들른 곳을 체크합니다.",
  "feature.review_requests.name": "리뷰 요청",
  "feature.review_requests.summary": "작업이 완료 처리되면 고객에게 리뷰를 정중하게 한 번 부탁합니다.",
  "feature.testimonials.name": "내 사이트의 고객 후기",
  "feature.testimonials.summary": "고객이 남긴 말을 모아 웹사이트와 견적서에 보여줍니다.",
  "feature.referrals.name": "다른 시공업체 추천하기",
  "feature.referrals.summary":
    "요금제를 쓰는 중이라면 초대를 보낼 수 있습니다. 상대가 요금제를 선택하면 상대에게 한 달 무료가, 상대가 결제를 시작하면 본인에게 한 달 무료가 생깁니다.",
  "feature.embeds.name": "붙여 넣는 위젯",
  "feature.embeds.summary": "이미 쓰고 있는 웹사이트에 한 줄만 붙여 예약, 견적 양식, 리뷰를 넣습니다.",
  "feature.bio_link.name": "프로필용 링크 하나",
  "feature.bio_link.summary":
    "Instagram이나 차량 스티커에 쓸 브랜드 페이지 하나로, 제공하는 모든 것을 가리킵니다.",
  "feature.subcontractor_bids.name": "하도급 업체",
  "feature.subcontractor_bids.summary":
    "함께 일하는 업체를 등록해 두고, 합의한 금액으로 한 업체를 작업에 투입하고, 지급한 내역과 연간 합계를 기록하고, 보험과 보험료 완납 증명 만료일을 관리합니다.",
  "feature.jobs.name": "작업",
  "feature.jobs.summary": "승인된 견적이 작업 범위, 주소, 서류가 그대로 붙은 작업이 됩니다.",
  "feature.scheduling.name": "일정 관리와 배차",
  "feature.scheduling.summary": "방문을 캘린더에 넣고, 갈 사람을 배정하고, 팀 전체의 한 주를 한눈에 봅니다.",
  "feature.crew_shifts.name": "현장 교대 근무",
  "feature.crew_shifts.summary": "다음 주 근무표를 만들어 공개하면, 각자 자기 교대를 확인합니다.",
  "feature.hr_compliance.name": "직원 서류와 법규 준수",
  "feature.hr_compliance.summary":
    "사람마다 파일 하나. 자격증과 면허의 만료 알림, 신규 입사 체크리스트, 이름으로 서명한 사내 규정, 그리고 누가 무엇을 빠뜨렸는지 보는 화면입니다.",
  "feature.recurring_jobs.name": "반복 작업",
  "feature.recurring_jobs.summary": "주간, 월간, 계절 작업이 스스로 다시 캘린더에 올라갑니다.",
  "feature.appointment_reminders.name": "방문 알림",
  "feature.appointment_reminders.summary":
    "도착하기 전에 고객에게 문자가 가서, 가봤더니 문이 잠겨 있는 일이 줄어듭니다.",
  "feature.client_reschedule.name": "고객이 직접 일정 변경",
  "feature.client_reschedule.summary": "확정 안내에 담긴 링크로 고객이 전화하지 않고 방문 일정을 옮깁니다.",
  "feature.job_costing.name": "작업 원가 계산",
  "feature.job_costing.summary":
    "견적한 금액과 비교한 인건비, 자재비, 비용이라 실제로 얼마를 벌었는지 알 수 있습니다.",
  "feature.materials.name": "작업에 들어간 자재",
  "feature.materials.summary": "현장에 들어간 것, 든 비용, 아직 사야 할 것.",
  "feature.job_photos.name": "작업 전후 사진",
  "feature.job_photos.summary": "작업별로 정리된 사진을 견적서, 청구서, 웹사이트에 바로 넣을 수 있습니다.",
  "feature.checklists.name": "작업 체크리스트",
  "feature.checklists.summary": "현장에서 해야 할 일 목록을, 그 일을 하는 사람이 직접 체크합니다.",
  "feature.suggested_tasks.name": "다음 할 일 제안",
  "feature.suggested_tasks.summary":
    "이런 작업에 보통 필요한 일들을 작업이 먼저 제안해, 빠뜨리는 것이 없게 합니다.",
  "feature.tasks.name": "할 일 목록",
  "feature.tasks.summary": "챙겨야 할 모든 일을, 미뤘을 때 가장 아픈 순서로 정렬합니다.",
  "feature.work_areas.name": "작업 구역",
  "feature.work_areas.summary": "큰 작업을 방이나 구역으로 나눠 각각 다른 사람에게 맡깁니다.",
  "feature.time_clock.name": "출퇴근 기록",
  "feature.time_clock.summary": "팀원이 어떤 휴대폰에서든 지금 하고 있는 작업에 맞춰 출퇴근을 기록합니다.",
  "feature.timesheets.name": "직접 승인하는 근무 시간표",
  "feature.timesheets.summary": "근무 시간이 실제 작업에 묶여 올라오고, 급여로 넘어가기 전에 본인이 승인합니다.",
  "feature.crew_inbox.name": "현장 수신함",
  "feature.crew_inbox.summary": "팀원이 한 번호로 사진과 상황을 문자로 보내면, 알맞은 작업에 스스로 정리됩니다.",
  "feature.time_off.name": "휴가와 공휴일",
  "feature.time_off.summary": "신청은 알맞은 관리자에게 가고, 잔여 일수는 스스로 쌓이고, 캘린더도 그것을 압니다.",
  "feature.invoices.name": "청구서",
  "feature.invoices.summary":
    "승인된 견적이 견적서와 똑같이 보이는 청구서가 됩니다. 그 견적으로 만들었기 때문입니다.",
  "feature.invoice_send.name": "청구서 보내기",
  "feature.invoice_send.summary": "내 주소에서 청구서 링크와 바로 결제 버튼을 담아 메일로 보냅니다.",
  "feature.invoice_changes.name": "수정 내역이 남는 청구서",
  "feature.invoice_changes.summary":
    "발행한 청구서를 고쳐도 이전 것이 그대로 남아, 무엇을 합의했는지 다툴 일이 없습니다.",
  "feature.card_payments.name": "카드로 결제받기",
  "feature.card_payments.summary":
    "고객이 자기 휴대폰에서 결제하면, 대금은 저희가 아니라 본인 계좌로 들어갑니다.",
  "feature.offline_payment_methods.name": "그 밖의 모든 결제 방법",
  "feature.offline_payment_methods.summary":
    "계좌 이체, 수표, 현금 — 미국에서는 Zelle, Venmo, Cash App, 수표까지 — 보낼 곳과 함께 청구서에 인쇄됩니다.",
  "feature.stripe_connect.name": "내 정산 계좌",
  "feature.stripe_connect.summary": "은행을 한 번 연결하면, 모든 고객 결제가 바로 그 계좌로 정산됩니다.",
  "feature.financing.name": "고객이 매달 나눠 내게 하기",
  "feature.financing.summary": "집주인이 미뤄두던 큰 작업을 위해 결제 단계에서 할부 결제를 켭니다.",
  "feature.service_plans.name": "유지 관리 플랜",
  "feature.service_plans.summary":
    "고객을 정기 플랜에 가입시키면, 따로 말하지 않아도 카드가 일정에 맞춰 결제됩니다.",
  "feature.client_portal.name": "고객 포털",
  "feature.client_portal.summary": "고객이 자기 견적, 청구서, 아직 남은 금액을 보는 링크 하나.",
  "feature.sales_tax.name": "주소에 맞는 판매세",
  "feature.sales_tax.summary": "세율을 한 번 설정해 두면, 작업하는 지역에 맞는 세율이 문서에 들어갑니다.",
  "feature.dashboard.name": "대시보드",
  "feature.dashboard.summary": "견적한 것, 수주한 것, 예약된 것, 받을 것을 오늘 아침 기준으로 한 화면에.",
  "feature.break_even.name": "내 손익분기 가격",
  "feature.break_even.summary": "실제 간접비로 계산한, 하루에 얼마가 들어와야 비로소 한 푼이라도 남는지.",
  "feature.benchmark.name": "내 가격 비교",
  "feature.benchmark.summary":
    "같은 업종 다른 업체와 비교해 내 단가와 수주율이 어디에 있는지 — 본인을 포함해 누구의 이름도 나오지 않습니다.",
  "feature.monthly_digest.name": "월간 정리",
  "feature.monthly_digest.summary": "한 달에 한 번, 내 숫자를 차트가 아니라 문장으로 설명해 드립니다.",
  "feature.goals.name": "매출 목표",
  "feature.goals.summary": "한 해 목표를 정하고, 얼마나 앞서거나 뒤처져 있는지 봅니다.",
  "feature.expenses.name": "비용과 간접비",
  "feature.expenses.summary": "지출을 기록하고, 작업에 속한 것과 회사에 속한 것을 나눕니다.",
  "feature.marketing_spend.name": "내 광고가 가져다준 값",
  "feature.marketing_spend.summary":
    "채널별 지출을 기록하고 — Meta Ads는 자동으로 가져옵니다 — 일을 끌어오기 위해 하는 모든 활동을 합친 리드당 비용을 봅니다.",
  "feature.payroll.name": "급여",
  "feature.payroll.summary":
    "승인된 근무 시간이 급여 지급으로 이어지고, 사람마다 건네줄 수 있는 PDF 급여 명세서가 나옵니다.",
  "feature.contractor_payouts.name": "앱에서 외주 인력에게 지급",
  "feature.contractor_payouts.summary":
    "명단에서 외주로 표시된 사람의 승인된 근무 시간은 실제 이체로 그 사람 은행 계좌에 들어갑니다.",
  "feature.price_book.name": "내 가격표",
  "feature.price_book.summary": "내 서비스와 단가를 한곳에. 다시 입력하지 않고 스프레드시트에서 가져옵니다.",
  "feature.material_costs.name": "자재 원가와 소요량",
  "feature.material_costs.summary":
    "페인트 1리터나 합판 한 장이 내게 얼마인지, 이 정도 규모의 작업이 그것을 얼마나 먹는지.",
  "feature.team_access.name": "팀 역할과 권한",
  "feature.team_access.summary":
    "각자가 무엇을 보고 바꿀 수 있는지 항목별로 정하고, 화면에서만이 아니라 서버에서 지켜집니다.",
  "feature.white_label.name": "모든 것에 내 이름이 들어갑니다",
  "feature.white_label.summary":
    "집주인이 보는 모든 견적서, 청구서, 페이지, 이메일에 내 로고와 내 색상이 들어갑니다.",
  "feature.own_email_domain.name": "내 주소로 보내는 이메일",
  "feature.own_email_domain.summary":
    "도메인을 한 번 인증하면, 모든 메일이 공용 주소가 아니라 내 주소에서 나갑니다.",
  "feature.quote_email_wording.name": "직접 쓰는 안내 메일",
  "feature.quote_email_wording.summary":
    "견적 메일의 문구를 항목별로 바꿀 수 있고, 견적을 작성한 언어를 그대로 유지합니다.",
  "feature.document_layouts.name": "내 견적서·청구서 양식",
  "feature.document_layouts.summary": "인쇄 문서에 어떤 항목이 들어갈지, 어느 것을 기본으로 쓸지 고릅니다.",
  "feature.contract_terms.name": "모든 문서에 들어가는 내 약관",
  "feature.contract_terms.summary": "결제 조건과 계약 문구가 보내는 문서에 스스로 붙습니다.",
  "feature.languages.name": "고객의 언어",
  "feature.languages.summary":
    "고객이 쓰는 언어로 견적을 보내고, 서명된 문서는 서명할 때의 문장을 그대로 유지합니다.",
  "feature.ai_copilot.name": "FieldQuo AI에 물어보기",
  "feature.ai_copilot.summary": "내 비즈니스에 대한 질문을 평소 말로 물어보면, 내 숫자에서 답이 나옵니다.",
  "feature.activity_log.name": "누가 무엇을 바꿨는지",
  "feature.activity_log.summary": "모든 전송, 수정, 승인을 이름과 시간과 함께 남기는 기록.",
  "feature.clients.name": "고객 목록",
  "feature.clients.summary": "모든 고객과 그 현장, 거래 이력을 지금 어디에 있든 그대로 가져옵니다.",
  "feature.priced_options.limits":
    "가격 계산은 만들어져 있고 세 가지 견적도 내부적으로 만들어낼 수 있지만, 아직 이를 위한 화면이 없습니다. 그래서 지금은 세 가지를 직접 만드셔야 합니다. 이 기능 때문에 구매하실 거라면 먼저 문의해 주세요.",
  "footer.links.glossary": "용어집",
  "resources.glossary.description":
    "견적서, 계약서, 유치권 통지에 나오는 용어를 쉬운 말로 풀어 정리했습니다.",
  "auth.aside.login.heading": "하루가 돌아가는 데 필요한 모든 것",
  "auth.aside.login.point1": "현장에서 견적을 만들어 집 앞을 떠나기 전에 보내세요.",
  "auth.aside.login.point2":
    "방문을 예약하고, 근무 시간과 자재를 기록하고, 작업에 실제로 들어간 것으로 청구하세요.",
  "auth.aside.login.point3":
    "온라인으로 결제를 받으세요 — 청구서에는 내 로고가, 보낸 사람 자리에는 내 이름이 들어갑니다.",
  "auth.aside.login.newHere": "처음이신가요? 사업장을 만드는 데 몇 분이면 되고, 처음 14일은 무료입니다.",
  "auth.aside.login.newHereCta": "14일 무료 체험 시작하기",
  "auth.aside.signup.heading": "지금 설정하는 것",
  "auth.aside.signup.point1":
    "내 로고와 내 브랜드 색상이 들어간 견적서와 청구서. 고객이 보는 어디에도 저희 이름은 없습니다.",
  "auth.aside.signup.point2":
    "작업, 방문, 근무 시간, 자재를 견적과 비교해 원가로 잡아, 하나하나 얼마를 남겼는지 알 수 있습니다.",
  "auth.aside.signup.point3": "예약 페이지, 웹사이트, 온라인 결제가 모두 같은 캘린더를 가리킵니다.",
  "auth.aside.signup.billing":
    "{trial}. 오늘은 카드도, 요금제도 필요하지 않습니다 — 무료 14일이 끝나기 전에 앱 안에서 요금제를 선택하시고, 선택하기 전까지는 아무것도 청구되지 않습니다.",
  "auth.aside.trades": "페인팅부터 지붕 공사까지 {count}개 업종을 위해 만들었습니다.",
};

const it = {
  // Navigazione
  "nav.features": "Funzionalità",
  "nav.product": "Prodotto",
  "nav.pricing": "Prezzi",
  "pricing.group.winning": "Ottenere il lavoro",
  "pricing.group.doing": "Eseguire il lavoro",
  "pricing.group.paid": "Farsi pagare",
  "pricing.group.running": "Mandare avanti l'impresa",
  "pricing.includedTitle": "C'è tutto in ogni piano",
  "pricing.includedBody": "Non esiste un livello che sblocca il controllo costi, né un aggiornamento per l'AI, né un componente aggiuntivo per incassare. I piani si distinguono per quante persone ci lavorano dentro — nient'altro.",
  "pricing.includedMore": "Questo è l'elenco breve. Veda tutto quello che fa FieldQuo →",
  "nav.allFeatures": "Tutte le funzionalità",
  "nav.compare": "Confronta",
  "nav.savings": "Risparmi",
  "nav.glossary": "Glossario del mestiere",
  "product.allFeatures.label": "Tutte le funzionalità",
  "product.allFeatures.desc": "Ogni parte di FieldQuo, e che cosa fa per Lei",
  "product.compare.label": "Confronta",
  "product.compare.desc": "FieldQuo a confronto con Jobber, Housecall Pro, ServiceTitan e Projul",
  "nav.industries": "Settori",
  "nav.resources": "Risorse",
  "nav.contact": "Contatti",
  "nav.login": "Accedi",
  "nav.signup": "Inizia la prova gratuita",
  "nav.dashboard": "Vai alla dashboard",

  // Menu prodotto
  "product.quoting.label": "Preventivi e fatturazione",
  "product.quoting.description": "Crei e invii preventivi professionali in pochi minuti",
  "product.scheduling.label": "Pianificazione e assegnazione",
  "product.scheduling.description":
    "Prenotazioni in stile Calendly, appuntamenti e assegnazione dei lavori",
  "product.team.label": "Team e buste paga",
  "product.team.description":
    "Fogli ore, pagamenti ai collaboratori, accessi per ruolo",
  "product.analytics.label": "Analisi e AI",
  "product.analytics.description":
    "Conosca i suoi numeri — e sappia che cosa farci",

  // Hero
  "hero.title": "Preventivi, fatture e pianificazione per le squadre di servizi a domicilio",
  "hero.subtitle":
    "Prepari un preventivo in cantiere, lo invii prima di risalire in furgone e si faccia pagare senza rincorrere nessuno.",
  "hero.cta": "Inizia la prova gratuita",
  "home.closing.title": "Pronto a inviare il tuo primo preventivo?",
  "hero.ctaSecondary": "Guardi come funziona",
  "hero.emailPlaceholder": "tu@tuaimpresa.it",
  "hero.requestDemo": "Richiedi una demo",
  "hero.demo.title": "Prenoti una demo di 30 minuti",
  "hero.demo.openCta": "Prenoti una demo o una richiamata",
  "hero.demo.openHint": "30 minuti, dal vivo, senza slide. Oppure lasci il suo numero e la richiamiamo noi.",
  "hero.demo.close": "Chiudi",
  "hero.demo.modeSlot": "Scelga un orario",
  "hero.demo.modeCallback": "Richiamatemi",
  "hero.demo.phone": "Numero di telefono",
  "hero.demo.whenBest": "Momento migliore per raggiungerla (facoltativo)",
  "hero.demo.requestCallback": "Richiedi una richiamata",
  "hero.demo.callbackSent": "Ricevuto — la chiameremo a breve.",
  "hero.demo.callbackBody": "Chiameremo il {phone}. Se non la troviamo, le scriveremo a {email}.",
  "hero.demo.subtitle": "Scelga un orario e le mostreremo FieldQuo dal vivo.",
  "hero.demo.loading": "Caricamento degli orari…",
  "hero.demo.noSlots": "Al momento non ci sono orari disponibili — scriva a hello@fieldquo.com e ne troveremo uno.",
  "hero.demo.name": "Il suo nome",
  "hero.demo.email": "Email di lavoro",
  "hero.demo.company": "Impresa (facoltativo)",
  "hero.demo.pickSlot": "Scelga un orario qui sopra",
  "hero.demo.confirmWithTime": "Conferma {time}",
  "hero.demo.confirmedTitle": "Prenotazione confermata!",
  "hero.demo.confirmedBody": "Controlli {email} per l'invito nel calendario. Ci vediamo {when}.",
  "hero.demo.genericError": "Qualcosa è andato storto — riprovi.",
  "hero.sending": "Invio…",
  "hero.demoThanks": "Grazie — la contatteremo a breve per organizzare la sua demo.",
  "hero.tabs.quotes.label": "Preventivi",
  "hero.tabs.quotes.headline": "Invii un preventivo professionale in minuti, non in ore",
  "hero.tabs.quotes.body":
    "Prepari i preventivi con i suoi prezzi, le sue categorie di servizio e le sue foto — il cliente approva online, senza rimpalli.",
  "hero.tabs.quotes.alt": "Un artigiano prepara un preventivo su un tablet davanti alla casa di una cliente, mentre lei lo legge sul telefono",
  "hero.tabs.scheduling.label": "Pianificazione",
  "hero.tabs.scheduling.headline":
    "Lasci che i clienti la prenotino direttamente dal suo sito",
  "hero.tabs.scheduling.body":
    "Una pagina di prenotazione che mostra la sua disponibilità reale, assegna la persona giusta del suo team e conferma automaticamente.",
  "hero.tabs.scheduling.alt": "Una cliente sceglie l'orario di un appuntamento sulla pagina di prenotazione di un artigiano, dal telefono",
  "hero.tabs.invoicing.label": "Fatturazione",
  "hero.tabs.invoicing.headline": "Si faccia pagare senza rincorrere nessuno",
  "hero.tabs.invoicing.body":
    "Trasformi un preventivo accettato in fattura con un clic, e lasci che i clienti paghino online appena la ricevono.",
  "hero.tabs.invoicing.alt": "Un cliente legge un preventivo sul telefono, con un pulsante Approva in fondo",
  "hero.tabs.analytics.label": "Analisi",
  "hero.tabs.analytics.headline": "Sappia quanto far pagare, prima di tirare a indovinare",
  "hero.tabs.analytics.body":
    "Veda le sue spese generali reali, il suo prezzo minimo per lavoro e come si colloca rispetto ad altre imprese del suo mestiere.",
  "hero.tabs.analytics.alt": "Una dashboard che mostra il costo per lavoro, il prezzo minimo e il confronto tra i suoi prezzi medi e quelli di altre imprese del suo mestiere",

  // Funzionalità
  "features.title": "Tutto quello che serve per mandare avanti il lavoro",
  "features.quotes.title": "Preventivi in pochi minuti",
  "features.quotes.body":
    "Valorizzi dal suo listino, aggiunga foto e invii un preventivo che il cliente può approvare dal telefono.",
  "features.invoices.title": "Fatture che vengono pagate",
  "features.invoices.body":
    "Trasformi un preventivo approvato in fattura con un clic, incassi con carta e tenga sotto controllo l'insoluto.",
  "features.scheduling.title": "Una pianificazione che regge",
  "features.scheduling.body":
    "Prenoti i lavori, assegni le squadre e lasci che i clienti scelgano uno slot dalla sua disponibilità reale.",
  "features.followups.title": "Solleciti in automatico",
  "features.followups.body":
    "Preventivi rimasti senza risposta e fatture in ritardo vengono sollecitati da soli, con parole sue.",

  // Prezzi
  "pricing.title": "Prezzi semplici e trasparenti",
  "pricing.subtitle":
    "Ogni piano comprende preventivi, fatturazione e pianificazione. Scelga il piano adatto alla dimensione del suo team.",
  "pricing.month": "/mese",
  "pricing.cta": "Inizia la prova gratuita",
  "pricing.empty":
    "I piani tariffari sono in fase di definizione — ricontrolli tra poco, oppure ci contatti per i prezzi ad accesso anticipato.",

  // Contatti
  "contact.title": "Parli con noi",
  "contact.subtitle": "Domande sul prodotto, sui prezzi o sulla migrazione dei suoi dati.",
  "contact.name": "Il suo nome",
  "contact.email": "Email",
  "contact.message": "Messaggio",
  "contact.send": "Invia il messaggio",
  "contact.sending": "Invio…",
  "contact.sent": "Grazie — la contatteremo a breve.",
  "contact.error": "Qualcosa è andato storto. Riprovi, oppure ci scriva direttamente.",

  // Pagina pubblica di prenotazione
  "booking.work.serviceLabel": "Di che tipo di lavoro si tratta?",
  "booking.work.serviceUnsure": "Non ancora sicuro",
  "booking.work.notesLabel": "C'è qualcosa che dovremmo sapere?",
  "booking.work.notesPlaceholder":
    "Che cosa c'è da fare, all'incirca quanto è grande, qualsiasi difficoltà per arrivarci…",
  "booking.work.notesHint": "Facoltativo — ci permette di arrivare preparati.",
  "booking.mode.howTitle": "Come preferisce incontrarci?",
  "booking.mode.whereTitle": "Dove dobbiamo venire?",
  "booking.mode.addressHint": "Necessario per un sopralluogo — e ci permette di nascondere gli orari in cui non riusciremmo ad arrivare in tempo.",
  "booking.mode.addressHintPlain": "Necessario per un sopralluogo.",
  "booking.mode.travelChecking": "Stiamo verificando a che ora possiamo raggiungere questo indirizzo…",
  "booking.mode.travelApplied": "Orari in cui possiamo arrivare puntuali a {address}.",
  "booking.mode.travelNotFound": "Non abbiamo trovato questo indirizzo sulla mappa, quindi sono mostrati tutti gli orari. Controllalo prima di prenotare.",
  "booking.mode.timeUnreachable": "Quell'orario non va bene per questo indirizzo — non riusciremmo ad arrivare in tempo.",
  "booking.mode.pickAnotherTime": "Scegli un altro orario",
  "booking.mode.phoneToRing": "Numero di telefono da chiamare",
  "booking.mode.phoneHint": "Chiameremo questo numero all'orario scelto.",
  "booking.mode.feeWord": "costo di prenotazione",

  "features.everything": "Tutto quello che serve alla sua impresa, in un unico posto",
  "features.anyTrade": "Pensato per qualsiasi mestiere",

  // Sezione FieldQuo AI
  "ai.badge": "FieldQuo AI",
  "ai.title": "Faccia una domanda alla sua impresa e ottenga una risposta vera",
  "ai.body":
    "FieldQuo AI legge i suoi preventivi, le sue fatture e le sue spese — non consigli generici. Chieda come sta andando il suo tasso di conversione questo mese, o se i materiali costavano meno il mese scorso, e ottenga una risposta fondata sui suoi numeri reali.",
  "ai.samples.pricing": "«Sto facendo prezzi troppo bassi rispetto allo scorso trimestre?»",
  "ai.samples.topClients":
    "«Quali dei miei clienti mi hanno pagato di più quest'anno?»",
  "ai.samples.materials":
    "«Conviene fare scorta di qualche materiale in questo momento?»",
  "ai.chat.question": "Com'è il mio tasso di conversione dei preventivi questo mese?",
  "ai.chat.answer":
    "Ha inviato 14 preventivi e 6 sono stati accettati — un tasso di conversione del 43%, in crescita dal 31% del mese scorso. I preventivi di verniciatura sono quelli che convertono meglio.",

  // Risorse
  "resources.title": "Risorse gratuite",
  "resources.help.description":
    "Guide per la configurazione e l'uso di FieldQuo",
  "resources.faq.description": "Risposte rapide alle domande più comuni",
  "resources.contact.description": "Parli con una persona vera",

  // Scheda del piano
  "pricing.popular": "Il più scelto",
  "pricing.selected": "Selezionato",
  "pricing.firstMonth": "Primi 14 giorni",
  "pricing.free": "Gratuito",
  "pricing.then": "Poi",
  "pricing.perMonthShort": "/mese",
  "pricing.seatsUnlimited": "Account dipendenti illimitati",
  "pricing.seatsOne": "1 account dipendente",
  "pricing.seatsMany": "{count} account dipendenti",
  "pricing.rbacSeats": "1 account principale + {count} postazioni con permessi",
  "pricing.crewIncluded": "{count} membri della squadra inclusi — gratis",
  "pricing.custom.title": "Servono più persone? Componi un piano su misura.",
  "pricing.custom.body": "Oltre {baseSeats} postazioni, aggiungine quante ne servono. Ogni postazione aggiunta porta con sé un operativo, a {seatPrice} per postazione al mese — lo stesso gradino della scala qui sopra.",
  "pricing.custom.seats": "Postazioni",
  "pricing.custom.quickPicks": "Scelte rapide",
  "pricing.custom.fewer": "Una postazione in meno",
  "pricing.custom.more": "Una postazione in più",
  "pricing.custom.cap": "Fino a {maxSeats} postazioni e {maxCrew} operativi — {maxPeople} persone in tutto. Più grandi di così?",
  "pricing.custom.contact": "Contattaci",
  "pricing.custom.annual": "oppure {amount} all'anno, fatturato annualmente",
  "pricing.annualDeal.payMonths": "paghi {paid} mesi, ne ottieni 12 (risparmi {saves} rispetto al mensile)",
  "pricing.annualDeal.payOneMonth": "paghi 1 mese, ne ottieni 12 (risparmi {saves} rispetto al mensile)",
  "pricing.annualDeal.saves": "risparmi {saves} ({percent}%) rispetto a 12 × il mensile",
  "pricing.annualDeal.noDiscount": "nessuno sconto annuale — come 12 × il mensile",
  "pricing.annualDeal.costsMore": "nessuno sconto annuale — costa {extra} in più di 12 × il mensile",
  "pricing.annualDeal.noMonthly": "solo annuale — nessun prezzo mensile da confrontare",
  "pricing.annualDeal.none": "Nessuna opzione annuale",
  "pricing.offer.perMonth": "{amount}/mese",
  "pricing.offer.regularPrice": "prezzo normale",
  "pricing.offer.billedYearly": "Fatturati {amount} una volta all'anno",
  "pricing.offer.billedYearOne": "Fatturati {amount} per il primo anno",
  "pricing.offer.youSaveYear": "Risparmi {amount} all'anno",
  "pricing.offer.youSaveYearOne": "Risparmi {amount} il primo anno",
  "pricing.offer.firstYearThen": "Per i primi 12 mesi, poi {amount}/anno",
  "pricing.offer.firstMonthsThen": "Per i primi {months} mesi, poi {amount}/mese",
  "pricing.offer.firstMonthThen": "Per il primo mese, poi {amount}/mese",
  "pricing.offer.endsOn": "L'offerta termina il {date}",
  "pricing.offer.ribbon": "Risparmia il {percent}%",
  "pricing.offer.tabYear": "Vincolo di 1 anno",
  "pricing.offer.tabSave": "risparmia il {percent}%",
  "pricing.offer.tabSaveUpTo": "risparmia fino al {percent}%",
  "pricing.offer.tabMonthly": "Mensile",
  "pricing.offer.withheld": "Il prezzo «{label}» vale per un nuovo piano o per un cambio che parte dal tuo rinnovo, non per un upgrade annuale fatto oggi.",
  "pricing.seatsOneIncluded": "1 postazione — preventivi, lavori e fatturazione",
  "pricing.seatsManyIncluded": "{count} postazioni — preventivi, lavori e fatturazione",
  "pricingPage.currencyBasis": "Un solo listino. La valuta in cui le viene fatturato dipende dall'indirizzo dell'attività che indica alla registrazione: le imprese canadesi sono fatturate in dollari canadesi, quelle australiane in dollari australiani, quelle del Regno Unito in sterline, quelle dell'UE in euro e tutte le altre in dollari statunitensi — lo stesso numero in ogni caso, non un importo convertito.",
  "pricingPage.currencyPicker": "Mostra i prezzi in",
  "pricingPage.vatNote": "I prezzi in sterline ed euro sono IVA esclusa: dove l'IVA si applica, viene aggiunta al pagamento con l'aliquota del suo paese, e non viene addebitata se indica una partita IVA valida.",
  "pricing.fullAccess":
    "Accesso completo — preventivi, fatturazione, pianificazione, analisi",
  "pricing.quoteLimit": "Fino a {count} preventivi al mese",
  "pricing.aiIncluded": "Copilota AI incluso",

  // FAQ
  "faq.title": "Domande frequenti",
  "faq.items.install.q": "Devo installare qualcosa?",
  "faq.items.install.a":
    "No — FieldQuo funziona interamente nel browser. Può usarlo anche dal telefono.",
  "faq.items.onlinePayment.q": "I miei clienti possono pagare le fatture online?",
  "faq.items.onlinePayment.a":
    "Sì. Colleghi il suo account Stripe e i clienti potranno pagare direttamente dall'email della fattura — il denaro arriva a Lei.",
  "faq.items.financing.q": "I miei clienti possono pagare a rate?",
  "faq.items.financing.a":
    "Sì, dove Stripe lo attiva per la sua attività. Attivi il pagamento a rate in Impostazioni → Pagamenti e i clienti potranno pagare una fattura a rate con Klarna al momento del pagamento — o con Affirm, solo dove Stripe approva la sua attività per questo. È il fornitore a decidere se approvare il cliente, e lei riceve l'intero importo in anticipo, al netto delle commissioni, secondo il suo normale calendario di accrediti (Affirm può richiedere fino a due giorni lavorativi per il regolamento).",
  "faq.items.permissions.q":
    "Posso decidere che cosa i miei dipendenti vedono e possono fare?",
  "faq.items.permissions.a":
    "Sì. Ogni membro del team ha un ruolo — dipendente, responsabile o amministratore — che determina che cosa può creare, assegnare e consultare.",
  "faq.items.trade.q": "E se il mio mestiere non è in elenco?",
  "faq.items.trade.a":
    "FieldQuo funziona per qualsiasi impresa edile o di servizi a domicilio. Può attivare o disattivare singole categorie di servizio e impostare i suoi prezzi, qualunque sia il mestiere.",
  "faq.items.contract.q": "C'è un contratto o un vincolo di durata?",
  "faq.items.contract.a": "No. I piani sono mese per mese — può disdire quando vuole.",

  // Piè di pagina
  "footer.product": "Prodotto",
  "footer.company": "Azienda",
  "footer.legal": "Note legali",
  "footer.privacy": "Privacy",
  "footer.terms": "Condizioni",
  "footer.security": "Sicurezza",
  "footer.rights": "Tutti i diritti riservati.",
  "footer.tagline":
    "La piattaforma tutto-in-uno per artigiani e professionisti dei servizi a domicilio — preventivi, pianificazione, fatturazione e pagamenti in un unico posto.",
  "footer.links.help": "Centro assistenza",
  "footer.links.faq": "Domande frequenti",
  "footer.links.blog": "Blog",
  "footer.links.contact": "Contattaci",
  "footer.links.about": "Chi siamo",
  "footer.links.careers": "Lavora con noi",
  "footer.links.privacy": "Informativa sulla privacy",
  "footer.links.terms": "Condizioni di servizio",
  "footer.links.security": "Sicurezza",

  // Tema
  "theme.label": "Tema",
  "theme.light": "Chiaro",
  "theme.dark": "Scuro",
  "theme.system": "Come il sistema",

  // Pagina dei prezzi
  "pricingPage.title": "Prezzi semplici e trasparenti",
  "pricingPage.subtitle":
    "Ogni piano comprende preventivi, fatturazione e pianificazione. Scelga il piano adatto alla dimensione del suo team.",
  "pricingPage.perMonth": "/mese",
  "pricingPage.currencyNote":
    "Tutti i prezzi sono in {currency}. La sua valuta di fatturazione è determinata dal Paese che sceglie alla registrazione.",
  "pricingPage.taxNote": "Oltre alle imposte applicabili.",
  "pricingPage.processingFees": "Incassi: i pagamenti con carta costano {card} per transazione e l'addebito bancario in Canada {debit}, trattenuti da ogni pagamento prima che arrivi sul suo conto — mai fatturati a parte e senza canone mensile per gli incassi.",
  "pricingPage.videoPosts": "Post video: {included} al mese sono inclusi in ogni piano. Un pacchetto video costa {price}/mese per fino a {videos} in più — ogni video fino a {length}, e un video conta una sola volta su Instagram, Facebook e TikTok.",
  "pricingPage.emptyTitle":
    "I piani tariffari sono in fase di definizione — ricontrolli tra poco.",
  "pricingPage.emptyCta": "Ci chieda dei prezzi ad accesso anticipato",

  // 404
  "notFound.title": "Non troviamo questa pagina",
  "notFound.body":
    "Il link potrebbe essere interrotto, oppure la pagina potrebbe essere stata spostata. Gli SMS spezzano a metà i link lunghi più spesso di quanto si creda — controlli di avere l'indirizzo completo.",
  "notFound.home": "Torna alla home",

  // Comuni
  "common.loading": "Caricamento…",
  "common.learnMore": "Scopri di più",
  "common.getStarted": "Inizia",
  "common.back": "Indietro",

  // ── Nomi delle funzionalità (lib/marketing/featureMatrix.js) ────────────
  "feature.leads.name": "Gestione dei lead",
  "feature.leads.summary":
    "Ogni richiesta in un unico elenco, classificata da calda a fredda, con un clic per trasformarla in preventivo.",
  "feature.lead_form.name": "Modulo di contatto per il suo sito",
  "feature.lead_form.summary":
    "Un modulo da inserire in qualsiasi sito; le risposte finiscono nel suo elenco lead, non in una casella di posta.",
  "feature.quotes.name": "Preventivi",
  "feature.quotes.summary":
    "Costruisca un preventivo con le sue tariffe, lo raggruppi per ambiente o per ambito e ci aggiunga le foto.",
  "feature.priced_options.name": "Opzioni base, intermedia e premium",
  "feature.priced_options.summary":
    "Invii lo stesso lavoro a tre prezzi e lasci che sia il cliente a scegliere quello che vuole.",
  "feature.quote_send.name": "Invio del preventivo per email",
  "feature.quote_send.summary":
    "Un pulsante invia il preventivo dal suo indirizzo, con il PDF allegato, nella lingua del cliente.",
  "feature.quote_pdf.name": "PDF del preventivo nei suoi colori",
  "feature.quote_pdf.summary":
    "Un PDF che porta il suo logo e il suo colore aziendale — nulla al suo interno nomina FieldQuo.",
  "feature.online_approval.name": "Il cliente approva e firma online",
  "feature.online_approval.summary":
    "Il cliente apre un link, sceglie gli eventuali extra, firma e il lavoro è confermato — senza stampe e senza rincorrersi al telefono.",
  "feature.ai_quote_review.name": "Revisione AI del preventivo",
  "feature.ai_quote_review.summary":
    "Prima dell'invio: che cosa ha dimenticato, come si colloca il prezzo rispetto a quelli che ha vinto e come renderlo più chiaro.",
  "feature.add_on_upsell.name": "Extra suggeriti",
  "feature.add_on_upsell.summary":
    "Extra facoltativi in fondo al preventivo, valorizzati dal suo storico, che il cliente può spuntare.",
  "feature.follow_ups.name": "Solleciti automatici",
  "feature.follow_ups.summary":
    "Un preventivo rimasto senza risposta viene sollecitato secondo il suo calendario, con parole sue, senza che debba ricordarsene.",
  "feature.voice_receptionist.name": "Centralino AI",
  "feature.voice_receptionist.summary":
    "Risponde al telefono quando Lei è sulla scala, raccoglie i dati, prenota la visita e le lascia la registrazione.",
  "feature.voice_callbacks.name": "Chiamate di conferma",
  "feature.voice_callbacks.summary":
    "L'assistente chiama in anticipo per confermare gli appuntamenti del giorno dopo, così non perde la mattinata per chi non si presenta.",
  "feature.call_to_quote.name": "Preventivo abbozzato dalla telefonata",
  "feature.call_to_quote.summary":
    "Quanto descritto da chi ha chiamato torna come bozza di preventivo che Lei apre, corregge e invia.",
  "feature.booking_page.name": "Pagina di prenotazione online",
  "feature.booking_page.summary":
    "I clienti scelgono uno slot dalla sua disponibilità reale, con tempi di spostamento e finestre di arrivo già considerati.",
  "feature.booking_deposit.name": "Acconto per bloccare lo slot",
  "feature.booking_deposit.summary":
    "Incassi un costo di visita al momento della prenotazione e lo porti in detrazione sulla fattura quando il lavoro parte.",
  "feature.website_builder.name": "Il suo sito web",
  "feature.website_builder.summary":
    "Un sito scritto a partire da quello che ci ha già detto, sul suo indirizzo, che può modificare blocco per blocco.",
  "feature.instant_quotes.name": "Stima immediata online",
  "feature.instant_quotes.summary":
    "Un visitatore risponde a qualche domanda e ottiene subito una fascia di prezzo, calcolata sulle tariffe che imposta Lei.",
  "feature.self_quote.name": "I clienti possono valorizzare da soli il proprio lavoro",
  "feature.self_quote.summary":
    "Un modulo pubblico dove il proprietario descrive il lavoro e carica le foto; arriva come preventivo già avviato.",
  "feature.kitchen_designer.name": "Progettista di cucine e mobili",
  "feature.kitchen_designer.summary":
    "Disegni la composizione, scelga le finiture, e i prezzi dei mobili e la pianta finiscono direttamente nel preventivo.",
  "feature.paint_takeoff.name": "Tinteggiatura prezzata a tasso di produzione",
  "feature.paint_takeoff.summary":
    "Misura la stanza o il prospetto, scegli il supporto, e il preventivo calcola le ore dai tuoi tassi e i galloni dalla resa.",
  "feature.aerial_measure.name": "Misure dal cielo",
  "feature.aerial_measure.summary":
    "Digiti l'indirizzo e ottenga superficie e pendenza del tetto, oppure tracci un vialetto o un patio, senza andare sul posto.",
  "feature.funnels.name": "Funnel di acquisizione",
  "feature.funnels.summary":
    "Pagine a più passaggi per un annuncio o un volantino, con i numeri su dove le persone abbandonano.",
  "feature.email_campaigns.name": "Campagne email",
  "feature.email_campaigns.summary":
    "Scriva una volta, invii al suo elenco clienti dal suo indirizzo e veda a chi è arrivata.",
  "feature.door_hanger_routes.name": "Percorsi per i volantini porta a porta",
  "feature.door_hanger_routes.summary":
    "Pianifichi le vie, le assegni e spunti le tappe mentre la sua squadra gira il quartiere.",
  "feature.review_requests.name": "Richieste di recensione",
  "feature.review_requests.summary":
    "Quando il lavoro viene segnato come finito, al cliente arriva una sola richiesta garbata di lasciare una recensione.",
  "feature.testimonials.name": "Recensioni sul suo sito",
  "feature.testimonials.summary":
    "Raccolga quello che dicono i clienti e lo mostri sul suo sito e nei suoi preventivi.",
  "feature.referrals.name": "Segnali un altro artigiano",
  "feature.referrals.summary":
    "Con un piano, mandi un invito; ricevono un mese gratis quando scelgono un piano, e Lei ne riceve uno quando iniziano a pagare.",
  "feature.embeds.name": "Widget pronti all'uso",
  "feature.embeds.summary":
    "Incolli una riga in un sito che ha già per inserirci prenotazioni, modulo di preventivo o recensioni.",
  "feature.bio_link.name": "Un unico link per i suoi profili",
  "feature.bio_link.summary":
    "Una sola pagina personalizzata per il suo Instagram o per l'adesivo sul furgone, che rimanda a tutto ciò che offre.",
  "feature.subcontractor_bids.name": "Subappaltatori",
  "feature.subcontractor_bids.summary":
    "Tenga in archivio le imprese che ingaggia, ne metta una su un lavoro a un prezzo concordato, registri quanto le paga con il totale dell'anno e tenga d'occhio le scadenze di assicurazioni e certificati.",
  "feature.jobs.name": "Lavori",
  "feature.jobs.summary":
    "Un preventivo approvato diventa un lavoro che porta già con sé l'ambito, l'indirizzo e i documenti.",
  "feature.scheduling.name": "Pianificazione e assegnazione",
  "feature.scheduling.summary":
    "Metta le visite in calendario, assegni chi ci va e veda in un colpo d'occhio la settimana di tutta la squadra.",
  "feature.crew_shifts.name": "Turni della squadra",
  "feature.crew_shifts.summary":
    "Prepari i turni della settimana successiva, li pubblichi e ciascuno vedrà i propri.",
  "feature.hr_compliance.name": "Documenti dei dipendenti, inserimento e policy",
  "feature.hr_compliance.summary":
    "Un fascicolo per persona: attestati e patenti con promemoria di scadenza, una checklist per i nuovi assunti, policy firmate col nome e una vista di conformità su chi manca di cosa.",
  "feature.recurring_jobs.name": "Lavori ricorrenti",
  "feature.recurring_jobs.summary":
    "Lavori settimanali, mensili o stagionali che si rimettono da soli in calendario.",
  "feature.appointment_reminders.name": "Promemoria degli appuntamenti",
  "feature.appointment_reminders.summary":
    "Il cliente riceve un SMS prima del suo arrivo, così trova meno porte chiuse.",
  "feature.client_reschedule.name": "I clienti spostano da soli l'appuntamento",
  "feature.client_reschedule.summary":
    "Un link nella conferma permette al cliente di spostare la visita senza telefonarle.",
  "feature.job_costing.name": "Controllo costi per lavoro",
  "feature.job_costing.summary":
    "Manodopera, materiali e spese a confronto con il prezzo preventivato, così sa quanto ha guadagnato davvero.",
  "feature.materials.name": "Materiali sul lavoro",
  "feature.materials.summary":
    "Che cosa è andato in cantiere, quanto è costato e che cosa resta da comprare.",
  "feature.job_photos.name": "Foto prima e dopo",
  "feature.job_photos.summary":
    "Foto archiviate sul lavoro, pronte da inserire nel preventivo, nella fattura o nel suo sito.",
  "feature.checklists.name": "Liste di controllo dei lavori",
  "feature.checklists.summary":
    "L'elenco di ciò che va fatto in cantiere, spuntato da chi lo esegue.",
  "feature.suggested_tasks.name": "Passi successivi suggeriti",
  "feature.suggested_tasks.summary":
    "Il lavoro propone le attività che un lavoro come questo di solito richiede, così non si dimentica nulla.",
  "feature.tasks.name": "Elenco delle cose da fare",
  "feature.tasks.summary":
    "Tutto ciò che va seguito, ordinato in base a quanto costerebbe lasciarlo lì.",
  "feature.work_areas.name": "Zone di lavoro",
  "feature.work_areas.summary":
    "Divida un lavoro grande in ambienti o zone e ne affidi ciascuna a una persona diversa.",
  "feature.time_clock.name": "Timbratura di entrata e uscita",
  "feature.time_clock.summary":
    "La squadra timbra sul lavoro che sta seguendo, da qualsiasi telefono abbia in tasca.",
  "feature.timesheets.name": "Fogli ore che approva Lei",
  "feature.timesheets.summary":
    "Le ore arrivano legate a lavori reali; Lei le approva prima che possano diventare retribuzione.",
  "feature.crew_inbox.name": "Posta della squadra",
  "feature.crew_inbox.summary":
    "La sua squadra manda foto e aggiornamenti per SMS a un unico numero e si archiviano da soli sul lavoro giusto.",
  "feature.time_off.name": "Ferie e permessi",
  "feature.time_off.summary":
    "Le richieste arrivano al responsabile giusto, i saldi maturano da soli e il calendario ne tiene conto.",
  "feature.invoices.name": "Fatture",
  "feature.invoices.summary":
    "Un preventivo approvato diventa una fattura identica al preventivo, perché nasce da lui.",
  "feature.invoice_send.name": "Invio della fattura",
  "feature.invoice_send.summary":
    "Inviata dal suo indirizzo con un link alla fattura e un pulsante per pagare subito.",
  "feature.invoice_changes.name": "Fatture modificate, con storico",
  "feature.invoice_changes.summary":
    "Rettifichi una fattura già emessa e la precedente resta agli atti, così non ci sono mai dubbi su cosa era stato concordato.",
  "feature.card_payments.name": "Incassi con carta",
  "feature.card_payments.summary":
    "Il cliente paga dal telefono e il denaro va sul suo conto, non sul nostro.",
  "feature.offline_payment_methods.name": "Tutti gli altri modi per essere pagati",
  "feature.offline_payment_methods.summary":
    "E-transfer, assegno, contanti — Zelle, Venmo, Cash App e assegno negli USA — stampati sulla fattura con l'indirizzo a cui inviare.",
  "feature.stripe_connect.name": "Il suo conto di accredito",
  "feature.stripe_connect.summary":
    "Colleghi la sua banca una volta sola; ogni pagamento dei clienti vi confluisce direttamente.",
  "feature.financing.name": "Faccia pagare i clienti a rate",
  "feature.financing.summary":
    "Attivi il pagamento rateale al momento del pagamento per i lavori grossi che i clienti rimandano.",
  "feature.service_plans.name": "Piani di manutenzione",
  "feature.service_plans.summary":
    "Iscriva un cliente a un piano ricorrente e la carta viene addebitata secondo il calendario senza che Lei debba chiedere nulla.",
  "feature.client_portal.name": "Portale clienti",
  "feature.client_portal.summary":
    "Un unico link dove il cliente vede i suoi preventivi, le sue fatture e quanto deve ancora.",
  "feature.sales_tax.name": "Imposta corrispondente all'indirizzo",
  "feature.sales_tax.summary":
    "Imposti le sue aliquote una volta sola; sul documento finisce quella giusta per il luogo del lavoro.",
  "feature.dashboard.name": "Dashboard",
  "feature.dashboard.summary":
    "Che cosa è preventivato, vinto, pianificato e dovuto, su un'unica schermata, aggiornata a stamattina.",
  "feature.break_even.name": "Il suo prezzo di pareggio",
  "feature.break_even.summary":
    "Quanto deve incassare una giornata prima che Lei guadagni un centesimo, calcolato sulle sue spese generali reali.",
  "feature.benchmark.name": "Come si collocano i suoi prezzi",
  "feature.benchmark.summary":
    "Dove si collocano le sue tariffe e il suo tasso di successo rispetto ad altre imprese del suo mestiere — nessuno viene nominato, Lei compreso.",
  "feature.monthly_digest.name": "Resoconto mensile",
  "feature.monthly_digest.summary":
    "Una volta al mese, i suoi numeri spiegati a parole invece che con i grafici.",
  "feature.goals.name": "Obiettivo di fatturato",
  "feature.goals.summary":
    "Fissi un obiettivo per l'anno e veda quanto è avanti o indietro.",
  "feature.expenses.name": "Spese e costi generali",
  "feature.expenses.summary":
    "Registri quanto spende, distinguendo ciò che appartiene a un lavoro da ciò che appartiene all'impresa.",
  "feature.marketing_spend.name": "Quanto vale la sua pubblicità",
  "feature.marketing_spend.summary":
    "Registri quanto spende per canale — con importazione automatica da Meta Ads — e veda un costo medio per lead su tutto quello che fa per procurarsi lavoro.",
  "feature.marketing_spend.limits":
    "Il costo per lead per campagna copre i lead arrivati tramite un modulo Meta. Ogni altro canale — e il proprietario che ha visto l'annuncio e ha telefonato — resta aggregato su tutto, perché nulla collega quella spesa a quel lead.",
  "feature.payroll.name": "Buste paga",
  "feature.payroll.summary":
    "Le ore approvate diventano un'elaborazione paghe con una busta paga in PDF per persona, da consegnare.",
  "feature.contractor_payouts.name": "Paghi i collaboratori dall'applicazione",
  "feature.contractor_payouts.summary":
    "Le ore approvate di una persona in organico registrata come collaboratore autonomo partono come bonifico reale sul suo conto.",
  "feature.price_book.name": "Il suo listino prezzi",
  "feature.price_book.summary":
    "I suoi servizi e le sue tariffe in un unico posto, importati da un foglio di calcolo invece che ribattuti.",
  "feature.material_costs.name": "Costi dei materiali e ricette",
  "feature.material_costs.summary":
    "Quanto le costa un litro di vernice o un pannello di compensato, e quanto ne consuma un lavoro di queste dimensioni.",
  "feature.team_access.name": "Ruoli e accessi del team",
  "feature.team_access.summary":
    "Decida, voce per voce, che cosa ogni persona può vedere e modificare — e vale sul server, non solo a schermo.",
  "feature.white_label.name": "Tutto porta il suo nome",
  "feature.white_label.summary":
    "Il suo logo e il suo colore su ogni preventivo, fattura, pagina ed email che un cliente vede.",
  "feature.own_email_domain.name": "Email dal suo indirizzo",
  "feature.own_email_domain.summary":
    "Verifichi il suo dominio una volta sola e tutto partirà da Lei, non da un indirizzo condiviso.",
  "feature.quote_email_wording.name": "Scriva Lei l'email di accompagnamento",
  "feature.quote_email_wording.summary":
    "Cambi che cosa dice l'email del preventivo, sezione per sezione, e resterà nella lingua in cui il preventivo è stato redatto.",
  "feature.document_layouts.name": "Il layout dei suoi preventivi e delle sue fatture",
  "feature.document_layouts.summary":
    "Scelga quali sezioni compaiono sul documento stampato, e quale layout è quello predefinito.",
  "feature.contract_terms.name": "Le sue condizioni su ogni documento",
  "feature.contract_terms.summary":
    "Condizioni di pagamento e testo contrattuale che si allegano da soli a quello che invia.",
  "feature.languages.name": "La lingua del suo cliente",
  "feature.languages.summary":
    "Invii un preventivo nella lingua che il suo cliente parla; un documento firmato conserva le parole con cui è stato firmato.",
  "feature.ai_copilot.name": "Chieda a FieldQuo AI",
  "feature.ai_copilot.summary":
    "Faccia una domanda sulla sua impresa in parole semplici e ottenga la risposta dai suoi numeri.",
  "feature.activity_log.name": "Chi ha cambiato che cosa",
  "feature.activity_log.summary":
    "Un registro continuo di ogni invio, modifica e approvazione, con un nome e un orario accanto.",
  "feature.clients.name": "Anagrafica clienti",
  "feature.clients.summary":
    "Ogni cliente, i suoi immobili e il suo storico, importati da dove si trovano adesso.",

  "feature.priced_options.limits": "La logica dei prezzi è pronta e i tre preventivi si possono generare dietro le quinte, ma non c'è ancora una schermata — quindi oggi li costruirebbe tutti e tre lei. Ce ne parli prima di acquistare per questa funzione.",
  "footer.links.glossary": "Glossario",
  "resources.glossary.description": "Definizioni in parole semplici dei termini che compaiono su preventivi, contratti e avvisi di privilegio.",

  // The sign-in / sign-up side panel. It asked for these keys from the day it
  // was written and no catalogue ever defined them, so t() fell through to the
  // English fallback beside each one — a Spanish form with an English panel
  // next to it, which is the first thing a new contractor sees.
  "auth.aside.login.heading": "Tutto ciò su cui si regge la sua giornata",
  "auth.aside.login.point1": "Prepari il preventivo sul posto e lo invii prima di lasciare il vialetto.",
  "auth.aside.login.point2": "Fissi la visita, tenga il conto di ore e materiali e fatturi in base a quello che il lavoro ha richiesto davvero.",
  "auth.aside.login.point3": "Incassi online — con il suo logo sulla fattura e il suo nome nel mittente.",
  "auth.aside.login.newHere": "È nuovo? Avviare un'impresa richiede pochi minuti e i primi 14 giorni sono gratuiti.",
  "auth.aside.login.newHereCta": "Inizi i suoi 14 giorni gratuiti",
  "auth.aside.signup.heading": "Che cosa sta configurando",
  "auth.aside.signup.point1": "Preventivi e fatture con il suo logo e il suo colore aziendale. Niente di ciò che vede il cliente ci nomina.",
  "auth.aside.signup.point2": "Lavori, visite, ore e materiali confrontati con il preventivo, così sa quanto ha reso ognuno.",
  "auth.aside.signup.point3": "Una pagina di prenotazione, un sito e il pagamento online, tutti collegati allo stesso calendario.",
  "auth.aside.signup.billing": "{trial}. Oggi nessuna carta e nessun piano — sceglie il piano dall'app prima che finiscano i 14 giorni gratuiti, e fino ad allora non viene addebitato nulla.",
  "auth.aside.trades": "Fatto per {count} mestieri, dalla verniciatura alla copertura dei tetti.",
};

const MARKETING = Object.fromEntries(
  Object.entries({
    en,
    fr,
    es,
    uk,
    pa,
    tl,
    de,
    zh,
    ko,
    it,
    // Same shape as the nine above — a flat base dictionary — just imported
    // rather than written in this file. See the note on its import.
    ru: MARKETING_BASE_RU,
  }).map(([code, dict]) => [
    code,
    {
      ...dict,
      ...(FEATURE_PAGE_MESSAGES[code] || {}),
      ...(COMPARE_PAGE_MESSAGES[code] || {}),
      ...(SAVINGS_PAGE_MESSAGES[code] || {}),
      ...(HOME_PAGE_MESSAGES[code] || {}),
    },
  ]),
);

export const MESSAGES = Object.fromEntries(
  Object.keys(MARKETING).map((code) => [
    code,
    { ...MARKETING[code], ...(APP_MESSAGES[code] || {}) },
  ]),
);

// Every key that exists in English. Used by the coverage check in
// scripts/check-translations.mjs so a missing translation is a caught
// omission rather than something a customer discovers.
//
// Read off MARKETING.en, not the `en` literal above: the /features keys are
// merged in and have to be gated too. Reading the literal would have shipped
// 981 keys per language that no coverage check could see, which is exactly the
// shape of hole this catalogue exists to close.
export const MESSAGE_KEYS = Object.keys(MARKETING.en);

// English keys across BOTH catalogues. Kept separate from MESSAGE_KEYS because
// the coverage script gates a deploy on full marketing coverage in all six
// languages, and the app catalogue is deliberately English + French only — see
// appMessages.js. Holding them to the same bar would either block every deploy
// or force machine-translating 640 interface strings nobody has reviewed.
export const ALL_MESSAGE_KEYS = [...MESSAGE_KEYS, ...APP_MESSAGE_KEYS];
