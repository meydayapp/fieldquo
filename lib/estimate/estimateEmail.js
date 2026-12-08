// lib/estimate/estimateEmail.js
//
// The estimate confirmation a homeowner receives after the instant-quote form.
//
// ══ It must look like it came from the contractor ══════════════════════════
//
// White-label is the product: this email carries the company's logo, colour and
// name, and says nothing about FieldQuo. A homeowner comparing three
// contractors must not be able to tell two of them run on the same software. So
// the brand comes from the same documentTheme every quote and invoice uses, and
// the button colour is the same MEASURED pair (fillPair) — a yellow-brand
// company gets a readable button, not white-on-yellow.
//
// ══ It obeys the same two rules the on-screen result did ═══════════════════
//
//   visibility  a gated trade shows NO figure here either — not in an email a
//               homeowner keeps. Only when the owner chose "range" does the
//               number appear, and always labelled an estimate, never a quote.
//   financing   the company's own words or a provider link. No monthly figure —
//               FieldQuo doesn't provide financing and won't imply a term.
//
// Pure. No database, no network — hand it the facts, it returns { subject, html }.
import { documentTheme, fillPair } from "@/lib/documents/theme";
import { escapeHtml, safeUrl } from "@/lib/email/emailTheme";
import { publicEstimate } from "./visibility";
import { financingOffer, financingCtaLabel } from "./financing";
import { estimateRange } from "./estimateMoney";
import { instantQuoteLanguage, instantQuoteLocale } from "@/lib/i18n/instantQuoteCopy";

const COPY = {
  en: {
    subject: (c) => `Your estimate from ${c}`,
    greeting: (n) => (n ? `Hi ${n},` : "Hi,"),
    thanksRange: (c) => `Thanks for the details. Here's your estimated range from ${c}:`,
    thanksGated: (c) => `Thanks for the details — ${c} is putting your quote together.`,
    rangeLabel: "Estimated range",
    beforeTax: "before tax",
    disclaimer: (c) =>
      `This is an estimate based on what you told us. ${c} will review it and confirm the exact price before anything is binding — no obligation.`,
    reference: "Your reference",
    next: "We'll be in touch shortly.",
    bookCta: "Book a visit",
    bookNote: "Prefer to get it settled? Pick a time that suits you and we'll come and confirm the price on site.",
  },
  fr: {
    subject: (c) => `Votre estimation de ${c}`,
    greeting: (n) => (n ? `Bonjour ${n},` : "Bonjour,"),
    thanksRange: (c) => `Merci pour les détails. Voici votre fourchette estimée de ${c} :`,
    thanksGated: (c) => `Merci pour les détails — ${c} prépare votre soumission.`,
    rangeLabel: "Fourchette estimée",
    beforeTax: "avant taxes",
    disclaimer: (c) =>
      `Ceci est une estimation basée sur vos réponses. ${c} la révisera et confirmera le prix exact avant tout engagement — sans obligation.`,
    reference: "Votre référence",
    next: "Nous vous contacterons sous peu.",
    bookCta: "Réserver une visite",
    bookNote: "Vous préférez fixer les choses ? Choisissez un moment qui vous convient et nous viendrons confirmer le prix sur place.",
  },
  es: {
    subject: (c) => `Su estimación de ${c}`,
    greeting: (n) => (n ? `Hola ${n},` : "Hola,"),
    thanksRange: (c) => `Gracias por los detalles. Este es su rango estimado de ${c}:`,
    thanksGated: (c) => `Gracias por los detalles — ${c} está preparando su presupuesto.`,
    rangeLabel: "Rango estimado",
    beforeTax: "antes de impuestos",
    disclaimer: (c) =>
      `Esta es una estimación basada en lo que nos indicó. ${c} la revisará y confirmará el precio exacto antes de que nada sea vinculante — sin compromiso.`,
    reference: "Su referencia",
    next: "Nos pondremos en contacto en breve.",
    bookCta: "Reservar una visita",
    bookNote: "¿Prefiere dejarlo resuelto? Elija un momento que le convenga y vendremos a confirmar el precio en el sitio.",
  },
  uk: {
    subject: (c) => `Ваша оцінка від ${c}`,
    greeting: (n) => (n ? `Вітаємо, ${n}!` : "Вітаємо!"),
    thanksRange: (c) => `Дякуємо за подробиці. Ось ваш орієнтовний діапазон від ${c}:`,
    thanksGated: (c) => `Дякуємо за подробиці — ${c} готує для вас кошторис.`,
    rangeLabel: "Орієнтовний діапазон",
    beforeTax: "без податків",
    disclaimer: (c) =>
      `Це оцінка на основі ваших відповідей. ${c} перегляне її та підтвердить точну ціну, перш ніж щось стане обов'язковим, — без жодних зобов'язань.`,
    reference: "Ваш номер",
    next: "Ми невдовзі з вами зв'яжемося.",
    bookCta: "Записатися на візит",
    bookNote: "Хочете все вирішити одразу? Оберіть зручний час, і ми приїдемо підтвердити ціну на місці.",
  },
  pa: {
    subject: (c) => `${c} ਵੱਲੋਂ ਤੁਹਾਡਾ ਅਨੁਮਾਨ`,
    greeting: (n) => (n ? `ਸਤ ਸ੍ਰੀ ਅਕਾਲ ${n},` : "ਸਤ ਸ੍ਰੀ ਅਕਾਲ,"),
    thanksRange: (c) => `ਵੇਰਵਿਆਂ ਲਈ ਧੰਨਵਾਦ। ${c} ਵੱਲੋਂ ਤੁਹਾਡੀ ਅਨੁਮਾਨਤ ਕੀਮਤ ਦੀ ਰੇਂਜ ਇਹ ਹੈ:`,
    thanksGated: (c) => `ਵੇਰਵਿਆਂ ਲਈ ਧੰਨਵਾਦ — ${c} ਤੁਹਾਡਾ ਕੋਟ ਤਿਆਰ ਕਰ ਰਹੀ ਹੈ।`,
    rangeLabel: "ਅਨੁਮਾਨਤ ਰੇਂਜ",
    beforeTax: "ਟੈਕਸ ਤੋਂ ਪਹਿਲਾਂ",
    disclaimer: (c) =>
      `ਇਹ ਤੁਹਾਡੇ ਦੱਸੇ ਵੇਰਵਿਆਂ ਉੱਤੇ ਅਧਾਰਿਤ ਅਨੁਮਾਨ ਹੈ। ਕੁਝ ਵੀ ਪੱਕਾ ਹੋਣ ਤੋਂ ਪਹਿਲਾਂ ${c} ਇਸ ਦੀ ਸਮੀਖਿਆ ਕਰਕੇ ਸਹੀ ਕੀਮਤ ਦੀ ਪੁਸ਼ਟੀ ਕਰੇਗੀ — ਕੋਈ ਜ਼ਿੰਮੇਵਾਰੀ ਨਹੀਂ।`,
    reference: "ਤੁਹਾਡਾ ਹਵਾਲਾ ਨੰਬਰ",
    next: "ਅਸੀਂ ਜਲਦੀ ਹੀ ਤੁਹਾਡੇ ਨਾਲ ਸੰਪਰਕ ਕਰਾਂਗੇ।",
    bookCta: "ਮੁਲਾਕਾਤ ਬੁੱਕ ਕਰੋ",
    bookNote: "ਗੱਲ ਪੱਕੀ ਕਰਨਾ ਚਾਹੁੰਦੇ ਹੋ? ਆਪਣੀ ਸਹੂਲਤ ਦਾ ਸਮਾਂ ਚੁਣੋ ਅਤੇ ਅਸੀਂ ਆ ਕੇ ਮੌਕੇ ਉੱਤੇ ਕੀਮਤ ਦੀ ਪੁਸ਼ਟੀ ਕਰਾਂਗੇ।",
  },
  tl: {
    subject: (c) => `Ang inyong estimate mula sa ${c}`,
    greeting: (n) => (n ? `Kumusta ${n},` : "Kumusta po,"),
    thanksRange: (c) => `Salamat po sa mga detalye. Narito ang inyong tantiyang saklaw ng presyo mula sa ${c}:`,
    thanksGated: (c) => `Salamat po sa mga detalye — inihahanda na ng ${c} ang inyong quote.`,
    rangeLabel: "Tantiyang saklaw ng presyo",
    beforeTax: "bago ang buwis",
    disclaimer: (c) =>
      `Estimate ito batay sa sinabi ninyo sa amin. Susuriin ito ng ${c} at kukumpirmahin ang eksaktong presyo bago maging pinal ang anuman — walang obligasyon.`,
    reference: "Ang inyong reference",
    next: "Makikipag-ugnayan kami sa inyo sa lalong madaling panahon.",
    bookCta: "Mag-book ng pagbisita",
    bookNote: "Gusto ninyong maayos na agad? Pumili ng oras na maginhawa sa inyo at pupunta kami para kumpirmahin ang presyo mismo sa lugar.",
  },
  de: {
    subject: (c) => `Ihre Schätzung von ${c}`,
    greeting: (n) => (n ? `Guten Tag ${n},` : "Guten Tag,"),
    thanksRange: (c) => `Danke für Ihre Angaben. Hier ist Ihre geschätzte Preisspanne von ${c}:`,
    thanksGated: (c) => `Danke für Ihre Angaben – ${c} erstellt gerade Ihr Angebot.`,
    rangeLabel: "Geschätzte Preisspanne",
    beforeTax: "zzgl. Steuern",
    disclaimer: (c) =>
      `Dies ist eine Schätzung auf Grundlage Ihrer Angaben. ${c} prüft sie und bestätigt den genauen Preis, bevor etwas verbindlich wird – ganz unverbindlich.`,
    reference: "Ihre Referenz",
    next: "Wir melden uns in Kürze bei Ihnen.",
    bookCta: "Termin buchen",
    bookNote: "Lieber gleich Klarheit? Wählen Sie einen passenden Termin, und wir bestätigen den Preis direkt vor Ort.",
  },
  ru: {
    subject: (c) => `Ваша оценка от ${c}`,
    greeting: (n) => (n ? `Здравствуйте, ${n}!` : "Здравствуйте!"),
    thanksRange: (c) => `Спасибо за подробности. Вот ваш ориентировочный диапазон от ${c}:`,
    thanksGated: (c) => `Спасибо за подробности — ${c} готовит для вас смету.`,
    rangeLabel: "Ориентировочный диапазон",
    beforeTax: "без налогов",
    disclaimer: (c) =>
      `Это оценка по вашим ответам. ${c} проверит её и подтвердит точную цену, прежде чем что-либо станет обязательным, — никаких обязательств.`,
    reference: "Ваш номер",
    next: "Мы скоро свяжемся с вами.",
    bookCta: "Записаться на визит",
    bookNote: "Хотите решить всё сразу? Выберите удобное время, и мы приедем подтвердить цену на месте.",
  },
  it: {
    subject: (c) => `La sua stima da ${c}`,
    greeting: (n) => (n ? `Buongiorno ${n},` : "Buongiorno,"),
    thanksRange: (c) => `Grazie per i dettagli. Ecco la sua fascia di prezzo stimata da ${c}:`,
    thanksGated: (c) => `Grazie per i dettagli: ${c} sta preparando il suo preventivo.`,
    rangeLabel: "Fascia di prezzo stimata",
    beforeTax: "imposte escluse",
    disclaimer: (c) =>
      `Questa è una stima basata su quanto ci ha indicato. ${c} la esaminerà e confermerà il prezzo esatto prima che qualcosa diventi vincolante, senza alcun impegno.`,
    reference: "Il suo riferimento",
    next: "La ricontatteremo a breve.",
    bookCta: "Prenota un sopralluogo",
    bookNote: "Preferisce definire tutto subito? Scelga l'orario che le è più comodo e verremo a confermare il prezzo sul posto.",
  },
  // ── Chinese, added 2026-12-07 with Korean ─────────────────────────────────
  //
  // At the end, after `it`. This table's order is NOT app/i18n/languages.js
  // LANGUAGE_CODES — ru sits between de and it here, which predates this
  // change — so there is no "their slot" to restore. Appending puts them
  // immediately after `it`, which is where LANGUAGE_CODES has them anyway, and
  // moves no existing block.
  //
  // An estimate is not a quote and this email says so twice, in Chinese as in
  // English: 估价 (an estimate) throughout, 报价单 only in thanksGated, where
  // the English likewise says the company is putting a QUOTE together. The
  // disclaimer keeps all three of the English's claims — it is based on what
  // the homeowner said, the company confirms the exact price, nothing binds
  // before that — and adds none.
  //
  // Chinese marks no number; greeting is the only branch and it is on whether
  // a name is known, which survives unchanged. Vocabulary is the repo's:
  // 估价区间 and 不含税 are lib/i18n/clientDocCopy.js's, 您 throughout.
  zh: {
    subject: (c) => `来自 ${c} 的估价`,
    greeting: (n) => (n ? `${n} 您好，` : "您好，"),
    thanksRange: (c) => `感谢您提供的信息。以下是 ${c} 给您的估价区间：`,
    thanksGated: (c) => `感谢您提供的信息——${c} 正在为您准备报价单。`,
    rangeLabel: "估价区间",
    beforeTax: "不含税",
    disclaimer: (c) =>
      `这是根据您提供的情况算出的估价。${c} 会复核并在任何内容具有约束力之前确认确切价格——没有任何义务。`,
    reference: "您的参考编号",
    next: "我们很快会与您联系。",
    bookCta: "预约上门",
    bookNote: "想把事情定下来？挑一个方便的时间，我们上门确认价格。",
  },
  // ── Korean, added 2026-12-07 with Chinese ─────────────────────────────────
  //
  // Same placement reasoning as the Chinese block above.
  //
  // Every interpolated value is a company name (${c}) or a homeowner's first
  // name (${n}), and neither can tell the code what sound it ends on. So the
  // only postpositions that touch them are the invariant ones: 에서 for the
  // company as the actor, 의 for possession, and 님 after the name. 은/는,
  // 이/가, 을/를 and 으로/로 appear nowhere near a placeholder.
  //
  // 예상 금액 is the estimate and 견적서 the quote, kept apart exactly as the
  // English keeps "estimate" and "quote" apart — thanksGated is the one line
  // that says a quote is being prepared, because that is what the English
  // says. The disclaimer keeps all three of its claims and softens none.
  // Vocabulary is lib/i18n/clientDocCopy.js's ko block; 고객님 and -습니다
  // throughout.
  ko: {
    subject: (c) => `${c}에서 보내드리는 예상 금액`,
    greeting: (n) => (n ? `${n} 고객님, 안녕하세요.` : "안녕하세요."),
    thanksRange: (c) => `자세히 알려 주셔서 감사합니다. ${c}에서 산출한 예상 금액 범위입니다:`,
    thanksGated: (c) => `자세히 알려 주셔서 감사합니다 — ${c}에서 견적서를 준비하고 있습니다.`,
    rangeLabel: "예상 금액 범위",
    beforeTax: "세금 별도",
    disclaimer: (c) =>
      `알려 주신 내용을 바탕으로 낸 예상 금액입니다. ${c}에서 내용을 검토하고, 어떤 것이든 확정되기 전에 정확한 금액을 확인해 드립니다 — 의무는 없습니다.`,
    reference: "고객님의 참조 번호",
    next: "곧 연락드리겠습니다.",
    bookCta: "방문 예약",
    bookNote: "바로 정리하고 싶으신가요? 편하신 시간을 고르시면 저희가 방문해 현장에서 금액을 확정해 드립니다.",
  },
};

// The table is reached through instantQuoteLanguage, so a row here is only
// live once the form offers that language — which is the right coupling, and
// not only for the words: rangeText below grasps its digit grouping from
// instantQuoteLocale on the SAME list, so a language the list does not know
// would have produced a translated email carrying en-CA grouping. zh and ko
// are on both now (zh-CN, ko-KR), so the two blocks below are live.
function copyFor(language) {
  return COPY[instantQuoteLanguage(language) || "en"];
}

// The figure in the COMPANY's currency, grouped for the reader's language —
// the same formatter the public form uses (lib/estimate/estimateMoney.js).
// This used to be `"$" + n.toLocaleString("en-CA")` under a hard-coded "CAD"
// caption, which mailed a Michigan contractor's homeowner a Canadian-dollar
// estimate. The currency is the company's; only the digit grouping follows
// the language.
const rangeText = (low, high, currency, language) =>
  estimateRange(low, high, currency || "CAD", instantQuoteLocale(language));

/**
 * Build the homeowner's estimate email.
 *
 * @param company      { name, logoUrl, brandColor, email, phone, ... }
 * @param contact      { name }
 * @param estimate     { low, high } computed server-side (or null)
 * @param visibility   "gated" | "range"
 * @param reference    the quote number to quote back
 * @param language     one of the instant form's eight (INSTANT_QUOTE_LANGUAGES)
 * @returns { subject, html }
 */
export function buildEstimateEmail({
  company = {},
  contact = {},
  estimate = null,
  visibility = "gated",
  reference = null,
  language = "en",
  budgetGap = false,
  bookingUrl = null,
  // Sentences the estimator wrote for the homeowner, already in `language`
  // — gutters: "measured from aerial imagery of your roofline · imagery date
  // …" and "an estimate from aerial measurements, not a contract". Rendered
  // under the range, only when there is a range to sit under.
  notes = [],
}) {
  const t = copyFor(language);
  const theme = documentTheme(company);
  const companyName = company.name || "us";

  // The button/accent pair, measured for contrast — same as every FieldQuo doc.
  const { bg: accent, fg: accentInk } = fillPair(theme);
  const logo = company.logoUrl ? safeUrl(company.logoUrl) : null;

  // The gate: a real figure only when the owner chose "range" AND it's valid.
  const pub = publicEstimate(estimate, visibility);
  const financing = financingOffer(company.financing, { language });

  const rangeBlock = pub.show
    ? `
    <div style="background:${accent}14;border:1px solid ${accent};border-radius:10px;padding:20px;text-align:center;margin:22px 0;">
      <div style="font-size:12px;letter-spacing:.05em;text-transform:uppercase;color:#6b7280;">${escapeHtml(t.rangeLabel)}</div>
      <div style="font-size:30px;font-weight:800;color:${accent};margin-top:4px;">${escapeHtml(rangeText(pub.low, pub.high, company.currency, language))}</div>
      <div style="font-size:12px;color:#6b7280;margin-top:4px;">${escapeHtml(company.currency || "CAD")} · ${escapeHtml(t.beforeTax)}</div>
    </div>${
      Array.isArray(notes) && notes.length
        ? notes
            .filter((n) => typeof n === "string" && n.trim())
            .map((n) => `<p style="margin:0 0 6px;font-size:13px;line-height:1.6;color:#6b7280;">${escapeHtml(n)}</p>`)
            .join("")
        : ""
    }`
    : "";

  // ── Where the financing block sits, and why that's the only thing that moves
  //
  // When the homeowner told us a budget and the estimate came in above its
  // ceiling, the one useful thing this email can say is "there's a way to
  // spread this" — and saying it below the disclaimer, four paragraphs down, is
  // saying it to someone who has already closed the tab. So it moves up, under
  // the number that caused the problem.
  //
  // POSITION IS ALL THAT CHANGES. No new sentence, no "we noticed this is over
  // your budget" (which tells a stranger we've been sizing them up), and above
  // all nothing when the company hasn't enabled financing — `financing` is null
  // then and this whole branch is dead. Inventing an offer because the budget
  // looked short would put a promise in the contractor's mouth that they never
  // made, which is the one thing lib/estimate/financing.js exists to prevent.
  const leadWithFinancing = Boolean(financing) && budgetGap && pub.show;

  const financingBlock = financing
    ? `
    <div style="background:#f6f7f9;border-radius:10px;padding:16px 18px;margin:18px 0;font-size:14px;color:#374151;line-height:1.6;">
      ${escapeHtml(financing.note)}
      ${
        financing.url
          ? `<div style="margin-top:12px;"><a href="${safeUrl(financing.url)}" style="display:inline-block;background:${accent};color:${accentInk};text-decoration:none;font-weight:700;padding:11px 20px;border-radius:8px;font-size:14px;">${escapeHtml(financingCtaLabel(language))}</a></div>`
          : ""
      }
    </div>`
    : "";

  // ── The one thing this email can DO ───────────────────────────────────────
  //
  // It is an acknowledgement, deliberately — nobody has priced this yet, so it
  // carries no approve button, no signature line and no PDF. But an
  // acknowledgement that ends at "we'll be in touch" leaves the next move to a
  // phone call that, often, neither side makes.
  //
  // Rendered ONLY when the caller passes a URL, and the caller only has one
  // when the company can actually take a booking (canBookVisit — an active
  // event type, and the mode still offered). No booking, no button: an email
  // is the worst possible place for a dead link, because it outlives the page
  // it was sent from and there is nobody there to explain it.
  //
  // Whatever modes the company offers — a home visit, a phone consultation, a
  // video call — the booking page presents them. So "book a call back" and
  // "book a visit" are the same door, and this does not need to guess which.
  const bookingBlock = bookingUrl
    ? `
    <div style="text-align:center;margin:22px 0 0;">
      <a href="${safeUrl(bookingUrl)}" style="display:inline-block;background:${accent};color:${accentInk};text-decoration:none;font-weight:700;padding:12px 22px;border-radius:8px;font-size:15px;">${escapeHtml(t.bookCta)}</a>
      <p style="font-size:12px;line-height:1.6;color:#6b7280;margin:10px 0 0;">${escapeHtml(t.bookNote)}</p>
    </div>`
    : "";

  const referenceBlock = reference
    ? `<p style="font-size:13px;color:#6b7280;margin:18px 0 0;">${escapeHtml(t.reference)}: <strong style="color:#111827;">${escapeHtml(reference)}</strong></p>`
    : "";

  const contactLine = [company.phone, company.email]
    .filter(Boolean)
    .map((x) => escapeHtml(x))
    .join("  ·  ");

  const html = `
<div style="margin:0;padding:24px 12px;background:#f6f7f9;font-family:${theme.font || "system-ui,-apple-system,Segoe UI,sans-serif"};">
  <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #eceff3;">
    <div style="background:${accent};padding:22px 28px;">
      ${
        logo
          ? `<img src="${logo}" alt="${escapeHtml(companyName)}" style="max-height:40px;max-width:180px;display:block;">`
          : `<div style="color:${accentInk};font-size:18px;font-weight:800;">${escapeHtml(companyName)}</div>`
      }
    </div>
    <div style="padding:28px;">
      <p style="margin:0 0 12px;font-size:15px;color:#111827;">${escapeHtml(t.greeting(firstName(contact.name)))}</p>
      <p style="margin:0 0 6px;font-size:15px;line-height:1.6;color:#374151;">${escapeHtml(pub.show ? t.thanksRange(companyName) : t.thanksGated(companyName))}</p>

      ${rangeBlock}
      ${leadWithFinancing ? financingBlock : ""}

      <p style="margin:16px 0 0;font-size:13px;line-height:1.6;color:#6b7280;">${escapeHtml(t.disclaimer(companyName))}</p>

      ${leadWithFinancing ? "" : financingBlock}
      ${bookingBlock}
      ${referenceBlock}

      <p style="margin:22px 0 0;font-size:14px;color:#111827;">${escapeHtml(t.next)}</p>
      ${contactLine ? `<p style="margin:16px 0 0;padding-top:16px;border-top:1px solid #eceff3;font-size:13px;color:#6b7280;">${contactLine}</p>` : ""}
    </div>
  </div>
</div>`.trim();

  return { subject: t.subject(companyName), html };
}

/** "Sam Rivera" → "Sam". Empty stays empty. */
function firstName(name) {
  const n = String(name || "").trim();
  return n ? n.split(/\s+/)[0] : "";
}
