// lib/i18n/payOverTimeGuideCopy.js
//
// Every word of the client's "How to pay over time" guide
// (app/portal/[token]/pay-over-time), and the one line that links to it from
// the portal's pay page and the invoice email — in the nine client
// languages (app/i18n/languages.js).
//
// Written for a client who may be elderly, on a phone, in a driveway: four
// steps, one short sentence each, the button named exactly as the portal
// prints it (clientDocCopy's cardFee.payOverTimeWith — the guide reuses it
// rather than paraphrasing, so step 1 matches the button letter for letter).
//
// ── What it is allowed to claim ───────────────────────────────────────────
//
// Only what Stripe documents for the providers the pay link offers — the
// sources are cited in lib/payments/payOverTimeGuide.js. In short:
//
//   * the provider shows the plans and the client chooses one before
//     agreeing (Klarna: https://docs.stripe.com/payments/klarna — "displays
//     payment options … After the customer selects a payment option";
//     Affirm: https://docs.stripe.com/payments/affirm — "selects a payment
//     plan and accepts the terms of the repayment plan");
//   * the provider decides approval (https://docs.stripe.com/payments/klarna/compliance
//     — "Klarna decides if customers can use Klarna for purchases";
//     https://docs.stripe.com/payments/affirm — "Affirm confirms or denies
//     a loan");
//   * the client repays the provider directly, and the company receives the
//     payment (https://docs.stripe.com/payments/klarna — "you receive the
//     entire order amount (minus fees)", "who repays Klarna directly";
//     https://docs.stripe.com/payments/affirm — "who repays Affirm
//     directly").
//
// Never: an interest rate, "0%", "interest-free", "no credit check", approval
// odds, a monthly figure, or the company's own pay-over-time fee (internal —
// Settings › Payments). scripts/check-pay-over-time-guide.mjs reads every
// string here against that list in every language, and fails on "FieldQuo":
// the guide is the contractor's page.
//
// Provider names are brand names and are never translated. `list` below is
// the providers joined with the language's own "or".

import { clientDocCopy } from "@/lib/i18n/clientDocCopy";
import { companyDisplayName, nameThenStop } from "@/lib/i18n/companyName";

const COPY = {
  en: {
    or: " or ",
    title: "How to pay over time",
    intro: (company, list) => `${company} offers payment over time with ${list}. Here's how it works.`,
    steps: [
      { title: (button) => `Tap “${button}”`, body: () => "You'll find it on your invoice, under the Pay button." },
      { title: (button, list) => `Choose ${list}`, body: (list) => `On the secure payment page, pick ${list} as how you'd like to pay.` },
      { title: () => "See your plan", body: (list) => `${list} shows you the plans it can offer you and decides whether to approve you. You see the plan before you agree to anything.` },
      { title: () => "Agree, and you're done", body: (list, company) => `Once you accept a plan, ${company} is paid, and you repay ${list} directly.` },
    ],
    unavailable: (company) => `Paying over time isn't offered on this account right now. If you have a question, contact ${nameThenStop(company)}`,
    backToInvoice: "Back to your invoice",
    mock: { invoice: "Your invoice", pay: "Pay", paymentPage: "Secure payment page", method: "Payment method", card: "Card" },
    alt: (button, list) => `A drawing of the invoice's “${button}” button, then the payment page with ${list} chosen.`,
    linkPrompt: "Want to pay over time?",
    linkAction: "See how",
  },
  fr: {
    or: " ou ",
    title: "Comment payer en plusieurs versements",
    intro: (company, list) => `${company} vous permet de payer en plusieurs versements avec ${list}. Voici comment faire.`,
    steps: [
      { title: (button) => `Touchez « ${button} »`, body: () => "Le bouton se trouve sur votre facture, sous le bouton Payer." },
      { title: (button, list) => `Choisissez ${list}`, body: (list) => `Sur la page de paiement sécurisée, choisissez ${list} comme mode de paiement.` },
      { title: () => "Consultez votre plan", body: (list) => `${list} vous présente les plans qu'il peut vous offrir et décide de vous approuver ou non. Vous voyez le plan avant d'accepter quoi que ce soit.` },
      { title: () => "Acceptez, et c'est réglé", body: (list, company) => `Dès que vous acceptez un plan, ${company} est payé, et vous remboursez ${list} directement.` },
    ],
    unavailable: (company) => `Le paiement en plusieurs versements n'est pas offert sur ce compte pour le moment. Pour toute question, communiquez avec ${nameThenStop(company)}`,
    backToInvoice: "Retour à votre facture",
    mock: { invoice: "Votre facture", pay: "Payer", paymentPage: "Page de paiement sécurisée", method: "Mode de paiement", card: "Carte" },
    alt: (button, list) => `Illustration du bouton « ${button} » de la facture, puis de la page de paiement avec ${list} choisi.`,
    linkPrompt: "Vous voulez payer en plusieurs versements ?",
    linkAction: "Voyez comment",
  },
  es: {
    or: " o ",
    title: "Cómo pagar a plazos",
    intro: (company, list) => `${company} ofrece pagar a plazos con ${list}. Así funciona.`,
    steps: [
      { title: (button) => `Toque «${button}»`, body: () => "Está en su factura, debajo del botón Pagar." },
      { title: (button, list) => `Elija ${list}`, body: (list) => `En la página de pago segura, elija ${list} como forma de pago.` },
      { title: () => "Vea su plan", body: (list) => `${list} le muestra los planes que puede ofrecerle y decide si lo aprueba. Usted ve el plan antes de aceptar nada.` },
      { title: () => "Acepte y listo", body: (list, company) => `Cuando acepta un plan, ${company} recibe el pago y usted le paga a ${list} directamente.` },
    ],
    unavailable: (company) => `El pago a plazos no está disponible en esta cuenta por ahora. Si tiene preguntas, comuníquese con ${nameThenStop(company)}`,
    backToInvoice: "Volver a su factura",
    mock: { invoice: "Su factura", pay: "Pagar", paymentPage: "Página de pago segura", method: "Forma de pago", card: "Tarjeta" },
    alt: (button, list) => `Dibujo del botón «${button}» de la factura y, después, la página de pago con ${list} elegido.`,
    linkPrompt: "¿Quiere pagar a plazos?",
    linkAction: "Vea cómo",
  },
  uk: {
    or: " або ",
    title: "Як оплатити частинами",
    intro: (company, list) => `${company} пропонує оплату частинами через ${list}. Ось як це працює.`,
    steps: [
      { title: (button) => `Натисніть «${button}»`, body: () => "Ця кнопка є у вашому рахунку, під кнопкою «Оплатити»." },
      { title: (button, list) => `Виберіть ${list}`, body: (list) => `На захищеній сторінці оплати виберіть ${list} як спосіб оплати.` },
      { title: () => "Перегляньте свій план", body: (list) => `${list} показує плани, які може вам запропонувати, і вирішує, чи схвалити вас. Ви бачите план, перш ніж на щось погодитися.` },
      { title: () => "Погодьтеся — і готово", body: (list, company) => `Щойно ви приймаєте план, ${company} отримує оплату, а ви повертаєте кошти ${list} напряму.` },
    ],
    unavailable: (company) => `Зараз оплата частинами тут недоступна. Якщо маєте запитання, зверніться до ${nameThenStop(company)}`,
    backToInvoice: "Назад до рахунку",
    mock: { invoice: "Ваш рахунок", pay: "Оплатити", paymentPage: "Захищена сторінка оплати", method: "Спосіб оплати", card: "Картка" },
    alt: (button, list) => `Малюнок: кнопка «${button}» у рахунку, далі сторінка оплати з вибраним ${list}.`,
    linkPrompt: "Хочете оплатити частинами?",
    linkAction: "Дізнайтеся як",
  },
  pa: {
    or: " ਜਾਂ ",
    title: "ਕਿਸ਼ਤਾਂ ਵਿੱਚ ਭੁਗਤਾਨ ਕਿਵੇਂ ਕਰਨਾ ਹੈ",
    intro: (company, list) => `${company} ${list} ਰਾਹੀਂ ਕਿਸ਼ਤਾਂ ਵਿੱਚ ਭੁਗਤਾਨ ਦੀ ਸਹੂਲਤ ਦਿੰਦੀ ਹੈ। ਇਹ ਇਸ ਤਰ੍ਹਾਂ ਕੰਮ ਕਰਦਾ ਹੈ।`,
    steps: [
      { title: (button) => `“${button}” ਦਬਾਓ`, body: () => "ਇਹ ਤੁਹਾਡੇ ਇਨਵੌਇਸ 'ਤੇ, ਭੁਗਤਾਨ ਵਾਲੇ ਬਟਨ ਦੇ ਹੇਠਾਂ ਹੈ।" },
      { title: (button, list) => `${list} ਚੁਣੋ`, body: (list) => `ਸੁਰੱਖਿਅਤ ਭੁਗਤਾਨ ਪੰਨੇ 'ਤੇ, ਭੁਗਤਾਨ ਦੇ ਤਰੀਕੇ ਵਜੋਂ ${list} ਚੁਣੋ।` },
      { title: () => "ਆਪਣੀ ਯੋਜਨਾ ਦੇਖੋ", body: (list) => `${list} ਤੁਹਾਨੂੰ ਉਹ ਯੋਜਨਾਵਾਂ ਦਿਖਾਉਂਦਾ ਹੈ ਜੋ ਉਹ ਤੁਹਾਨੂੰ ਦੇ ਸਕਦਾ ਹੈ, ਅਤੇ ਫ਼ੈਸਲਾ ਕਰਦਾ ਹੈ ਕਿ ਤੁਹਾਨੂੰ ਮਨਜ਼ੂਰੀ ਦੇਣੀ ਹੈ ਜਾਂ ਨਹੀਂ। ਕਿਸੇ ਵੀ ਗੱਲ ਲਈ ਸਹਿਮਤ ਹੋਣ ਤੋਂ ਪਹਿਲਾਂ ਤੁਸੀਂ ਯੋਜਨਾ ਦੇਖਦੇ ਹੋ।` },
      { title: () => "ਸਹਿਮਤ ਹੋਵੋ, ਬੱਸ ਹੋ ਗਿਆ", body: (list, company) => `ਜਦੋਂ ਤੁਸੀਂ ਕੋਈ ਯੋਜਨਾ ਮਨਜ਼ੂਰ ਕਰ ਲੈਂਦੇ ਹੋ, ${company} ਨੂੰ ਭੁਗਤਾਨ ਮਿਲ ਜਾਂਦਾ ਹੈ, ਅਤੇ ਤੁਸੀਂ ${list} ਨੂੰ ਸਿੱਧਾ ਭੁਗਤਾਨ ਕਰਦੇ ਹੋ।` },
    ],
    unavailable: (company) => `ਇਸ ਵੇਲੇ ਇੱਥੇ ਕਿਸ਼ਤਾਂ ਵਿੱਚ ਭੁਗਤਾਨ ਉਪਲਬਧ ਨਹੀਂ ਹੈ। ਕੋਈ ਸਵਾਲ ਹੋਵੇ ਤਾਂ ${company} ਨਾਲ ਸੰਪਰਕ ਕਰੋ।`,
    backToInvoice: "ਆਪਣੇ ਇਨਵੌਇਸ 'ਤੇ ਵਾਪਸ",
    mock: { invoice: "ਤੁਹਾਡਾ ਇਨਵੌਇਸ", pay: "ਭੁਗਤਾਨ ਕਰੋ", paymentPage: "ਸੁਰੱਖਿਅਤ ਭੁਗਤਾਨ ਪੰਨਾ", method: "ਭੁਗਤਾਨ ਦਾ ਤਰੀਕਾ", card: "ਕਾਰਡ" },
    alt: (button, list) => `ਤਸਵੀਰ: ਇਨਵੌਇਸ ਦਾ “${button}” ਬਟਨ, ਫਿਰ ਭੁਗਤਾਨ ਪੰਨਾ ਜਿਸ 'ਤੇ ${list} ਚੁਣਿਆ ਹੋਇਆ ਹੈ।`,
    linkPrompt: "ਕਿਸ਼ਤਾਂ ਵਿੱਚ ਭੁਗਤਾਨ ਕਰਨਾ ਚਾਹੁੰਦੇ ਹੋ?",
    linkAction: "ਦੇਖੋ ਕਿਵੇਂ",
  },
  tl: {
    or: " o ",
    title: "Paano magbayad nang hulugan",
    intro: (company, list) => `Puwede kayong magbayad nang hulugan sa ${company} gamit ang ${list}. Ganito ito gumagana.`,
    steps: [
      { title: (button) => `I-tap ang “${button}”`, body: () => "Nasa invoice ninyo ito, sa ilalim ng button na Magbayad." },
      { title: (button, list) => `Piliin ang ${list}`, body: (list) => `Sa secure na pahina ng pagbabayad, piliin ang ${list} bilang paraan ng pagbabayad.` },
      { title: () => "Tingnan ang inyong plano", body: (list) => `Ipinapakita ng ${list} ang mga planong maiaalok nito sa inyo, at ito ang nagpapasya kung maaaprubahan kayo. Makikita ninyo ang plano bago kayo pumayag sa anumang bagay.` },
      { title: () => "Pumayag, at tapos na", body: (list, company) => `Kapag tinanggap ninyo ang isang plano, mababayaran ang ${company}, at direkta kayong magbabayad sa ${list}.` },
    ],
    unavailable: (company) => `Hindi available dito ang pagbabayad nang hulugan sa ngayon. Kung may tanong kayo, makipag-ugnayan sa ${nameThenStop(company)}`,
    backToInvoice: "Bumalik sa invoice ninyo",
    mock: { invoice: "Ang inyong invoice", pay: "Magbayad", paymentPage: "Secure na pahina ng pagbabayad", method: "Paraan ng pagbabayad", card: "Card" },
    alt: (button, list) => `Larawan ng button na “${button}” sa invoice, at ng pahina ng pagbabayad na napili ang ${list}.`,
    linkPrompt: "Gusto ba ninyong magbayad nang hulugan?",
    linkAction: "Tingnan kung paano",
  },
  de: {
    or: " oder ",
    title: "So zahlen Sie in Raten",
    intro: (company, list) => `${company} bietet Ratenzahlung mit ${list} an. So funktioniert es.`,
    steps: [
      { title: (button) => `Tippen Sie auf „${button}“`, body: () => "Sie finden die Schaltfläche auf Ihrer Rechnung, unter „Bezahlen“." },
      { title: (button, list) => `Wählen Sie ${list}`, body: (list) => `Wählen Sie auf der sicheren Zahlungsseite ${list} als Zahlungsart.` },
      { title: () => "Ihren Plan ansehen", body: (list) => `${list} zeigt Ihnen die Pläne, die es Ihnen anbieten kann, und entscheidet, ob Sie genehmigt werden. Sie sehen den Plan, bevor Sie irgendetwas zustimmen.` },
      { title: () => "Zustimmen – fertig", body: (list, company) => `Sobald Sie einen Plan annehmen, wird ${company} bezahlt, und Sie zahlen direkt an ${list} zurück.` },
    ],
    unavailable: (company) => `Ratenzahlung ist hier derzeit nicht verfügbar. Bei Fragen wenden Sie sich an ${nameThenStop(company)}`,
    backToInvoice: "Zurück zu Ihrer Rechnung",
    mock: { invoice: "Ihre Rechnung", pay: "Bezahlen", paymentPage: "Sichere Zahlungsseite", method: "Zahlungsart", card: "Karte" },
    alt: (button, list) => `Zeichnung: die Schaltfläche „${button}“ auf der Rechnung, dann die Zahlungsseite mit ${list} ausgewählt.`,
    linkPrompt: "Möchten Sie in Raten zahlen?",
    linkAction: "So geht's",
  },
  // ── Chinese, Simplified (zh-Hans) ────────────────────────────────────────
  //
  // 分期付款, not a fresh coinage: it is the wording inside the button the
  // portal actually prints (clientDocCopy's zh cardFee.payOverTimeWith —
  // “分期付款（Klarna 或 Affirm）”), and step 1 quotes that button through
  // `button` rather than naming it again, so the page and the button agree
  // letter for letter. `or` is “ 或 ” with the Latin spaces the same key in
  // clientDocCopy already uses, so the two join provider names identically.
  //
  // Step 1 says “支付” because that is the verb on the portal's real pay
  // button (clientDocCopy zh `pay`), not 付款, which reads as the noun.
  //
  // The company name sits mid-clause in `intro` and `unavailable`, so
  // nameThenStop is not called: it appends a Latin ".", and a Chinese sentence
  // closes on 。 — "Acme Inc." followed by 。 would print two stops in two
  // scripts. 请与 X 联系 takes the name mid-sentence the way the pa block
  // above does, and supplies its own 。.
  //
  // ── What it does not say ─────────────────────────────────────────────────
  //
  // Nothing was added to the English and nothing softened. Step 3 keeps both
  // halves of the only promise this guide makes — 由它决定是否批准您 (the
  // provider decides, not the contractor) and 先看到方案 (the plan is shown
  // before anything is agreed). No rate, no term, no monthly figure, and in
  // particular not 免息 / 无息: Stripe says Klarna financing "might include
  // interest", so an interest-free promise here would be a financial claim
  // invented on the contractor's behalf. scripts/check-pay-over-time-guide.mjs
  // reads both those words out of this block in every language.
  //
  // Careful plain translation, not a native speaker's review.
  zh: {
    or: " 或 ",
    title: "如何分期付款",
    intro: (company, list) => `${company} 支持通过 ${list} 分期付款。下面是具体步骤。`,
    steps: [
      { title: (button) => `点击“${button}”`, body: () => "这个按钮在您的账单上，“支付”按钮的下面。" },
      { title: (button, list) => `选择 ${list}`, body: (list) => `在安全付款页面上，把 ${list} 选为您的付款方式。` },
      { title: () => "查看您的方案", body: (list) => `${list} 会向您列出它能提供的方案，并由它决定是否批准您。在您同意任何事情之前，都会先看到方案。` },
      { title: () => "同意之后就办好了", body: (list, company) => `您一旦接受某个方案，${company} 就收到款项，之后由您直接向 ${list} 还款。` },
    ],
    unavailable: (company) => `这个账户目前不提供分期付款。如有疑问，请与 ${company} 联系。`,
    backToInvoice: "返回您的账单",
    mock: { invoice: "您的账单", pay: "支付", paymentPage: "安全付款页面", method: "付款方式", card: "银行卡" },
    alt: (button, list) => `示意图：账单上的“${button}”按钮，然后是已选择 ${list} 的付款页面。`,
    linkPrompt: "想分期付款吗？",
    linkAction: "看看怎么做",
  },
  // ── Korean, offered 2026-12-07 ───────────────────────────────────────────
  //
  // 분할 결제, not 할부 결제, and the difference matters more here than picking
  // a synonym. Client-facing Korean already uses BOTH words, for two different
  // features: clientDocCopy's ko block prints 분할 결제 on the pay-over-time
  // button itself (cardFee.payOverTimeWith / payOverTimeNote), and keeps 할부
  // for the QUOTE's own financing block (financingAvailable "할부 금융",
  // financingCta "할부 조건 보기") — which is the contractor's own
  // rate-and-term offer, the one thing this guide must never be mistaken for,
  // because that one names a rate and this one may not. So the guide follows
  // the button. (Marketing Korean on main — app/i18n/productPages/ko.js,
  // homePage/ko.js — says 할부 결제 for this. That divergence is the marketing
  // side's to settle; it is not a client-facing surface.)
  //
  // Step 1 quotes the real button through `button` rather than naming it
  // again, so the page and the button agree letter for letter —
  // check-pay-over-time-guide.mjs asserts steps[0].title.includes(copy.button).
  // `or` is " 또는 " with the Latin spaces, the same join clientDocCopy's ko
  // payOverTimeWith uses, so the two build the provider list identically.
  //
  // ── Word order: Korean is verb-final, so step 1's title inverts ──────────
  //
  // Every other language in this table opens step 1 with the verb — Tap, 点击,
  // Tippen Sie auf. Korean cannot: the verb has to follow its object, so the
  // title LEADS with the quoted button and ends on 누르기. That is the natural
  // Korean sentence, and it still contains `button` verbatim, which is all the
  // check requires. Step 1's body quotes “결제” because that is the verb on the
  // portal's real pay button (clientDocCopy ko `pay`, "<amount> 결제") and the
  // word mock.pay draws in the picture beside it.
  //
  // ── Only INVARIANT postpositions may touch the company or the provider ──
  //
  // Korean glues a postposition to the noun, and the common ones inflect on
  // whether the word before them ends in a consonant: 은/는, 이/가, 을/를.
  // Neither value here can be predicted — the company name is arbitrary, and
  // the provider list ends in "Klarna" (vowel) or "Affirm" (consonant)
  // depending on what Stripe enabled. So every interpolated name carries 에 or
  // 에서, which do not inflect; and where the English needed an object
  // particle on the provider, a fixed noun carries it instead — "<list> 항목을"
  // puts 을 on 항목, never on the brand name. 항목 is grammatical scaffolding,
  // not a claim.
  //
  // nameThenStop is not called, for the reason the zh block gives: it appends
  // a Latin ".", and a Korean sentence closes on 다. or 요..
  //
  // There is no one/many branch in the English to collapse — Korean has no
  // grammatical plural, and the provider list reads as one thing either way,
  // so one provider and two read the same here.
  //
  // ── What it does not say ─────────────────────────────────────────────────
  //
  // Nothing was added to the English and nothing softened. Step 3 keeps both
  // halves of the only promise the guide makes — 승인 여부를 결정합니다 (the
  // provider decides, not the contractor) and 플랜을 먼저 확인하실 수 있습니다
  // (the plan is shown before anything is agreed). No rate, no term, no
  // monthly figure, and in particular not 무이자 / 이자 없음: Stripe says
  // Klarna financing "might include interest", so an interest-free promise
  // here would be a financial claim invented on the contractor's behalf.
  // check-pay-over-time-guide.mjs reads 무이자 out of this block.
  //
  // Every syllable is inside the bundled Noto Sans KR subset (KS X 1001), so
  // these words can be reused on a PDF surface later without reworking.
  //
  // Careful plain translation, not a native speaker's review.
  ko: {
    or: " 또는 ",
    title: "분할 결제 방법",
    intro: (company, list) => `${company}에서는 ${list} 분할 결제를 제공합니다. 진행 방법은 다음과 같습니다.`,
    steps: [
      { title: (button) => `“${button}” 누르기`, body: () => "청구서에서 “결제” 버튼 아래에 있습니다." },
      { title: (button, list) => `${list} 선택하기`, body: (list) => `안전한 결제 페이지에서 결제 수단으로 ${list} 항목을 선택하세요.` },
      { title: () => "플랜 확인하기", body: (list) => `${list}에서 제공 가능한 플랜을 보여 주고 승인 여부를 결정합니다. 어떤 것에도 동의하기 전에 플랜을 먼저 확인하실 수 있습니다.` },
      { title: () => "동의하면 완료", body: (list, company) => `플랜을 수락하시면 ${company}에 대금이 지급되고, 이후 ${list}에 직접 상환하시게 됩니다.` },
    ],
    unavailable: (company) => `이 계정에서는 현재 분할 결제를 제공하지 않습니다. 문의 사항이 있으시면 ${company}에 연락해 주세요.`,
    backToInvoice: "청구서로 돌아가기",
    mock: { invoice: "고객님의 청구서", pay: "결제", paymentPage: "안전한 결제 페이지", method: "결제 수단", card: "카드" },
    alt: (button, list) => `그림: 청구서의 “${button}” 버튼, 그다음 ${list} 항목을 선택한 결제 페이지.`,
    linkPrompt: "분할 결제를 원하시나요?",
    linkAction: "방법 보기",
  },
  it: {
    or: " o ",
    title: "Come pagare a rate",
    intro: (company, list) => `${company} offre il pagamento a rate con ${list}. Ecco come funziona.`,
    steps: [
      { title: (button) => `Tocca «${button}»`, body: () => "Lo trovi nella tua fattura, sotto il pulsante Paga." },
      { title: (button, list) => `Scegli ${list}`, body: (list) => `Nella pagina di pagamento sicura, scegli ${list} come metodo di pagamento.` },
      { title: () => "Guarda il tuo piano", body: (list) => `${list} ti mostra i piani che può offrirti e decide se approvarti. Vedi il piano prima di accettare qualsiasi cosa.` },
      { title: () => "Accetta, ed è fatta", body: (list, company) => `Quando accetti un piano, ${company} riceve il pagamento e tu rimborsi ${list} direttamente.` },
    ],
    unavailable: (company) => `Il pagamento a rate qui non è disponibile al momento. Per domande, contatta ${nameThenStop(company)}`,
    backToInvoice: "Torna alla tua fattura",
    mock: { invoice: "La tua fattura", pay: "Paga", paymentPage: "Pagina di pagamento sicura", method: "Metodo di pagamento", card: "Carta" },
    alt: (button, list) => `Disegno del pulsante «${button}» della fattura, poi della pagina di pagamento con ${list} selezionato.`,
    linkPrompt: "Vuoi pagare a rate?",
    linkAction: "Ecco come",
  },
  ru: {
    or: " или ",
    title: "Как оплатить в рассрочку",
    intro: (company, list) => `${company} предлагает оплату в рассрочку через ${list}. Вот как это работает.`,
    steps: [
      { title: (button) => `Нажмите «${button}»`, body: () => "Эта кнопка есть в вашем счёте, под кнопкой «Оплатить»." },
      { title: (button, list) => `Выберите ${list}`, body: (list) => `На защищённой странице оплаты выберите ${list} как способ оплаты.` },
      { title: () => "Посмотрите свой план", body: (list) => `${list} показывает планы, которые может вам предложить, и решает, одобрить вас или нет. План вы видите до того, как на что-либо согласиться.` },
      { title: () => "Согласитесь — и готово", body: (list, company) => `Как только вы принимаете план, ${company} получает оплату, а вы возвращаете деньги напрямую ${list}.` },
    ],
    unavailable: (company) => `Сейчас оплата в рассрочку по этому аккаунту не предлагается. Если есть вопрос, свяжитесь с ${nameThenStop(company)}`,
    backToInvoice: "Назад к вашему счёту",
    mock: { invoice: "Ваш счёт", pay: "Оплатить", paymentPage: "Защищённая страница оплаты", method: "Способ оплаты", card: "Карта" },
    alt: (button, list) => `Рисунок: кнопка «${button}» в счёте, затем страница оплаты с выбранным ${list}.`,
    linkPrompt: "Хотите оплатить в рассрочку?",
    linkAction: "Узнайте как",
  },
};

/** The languages the guide is written in — the nine client languages. */
export const PAY_OVER_TIME_GUIDE_LANGUAGES = Object.freeze(Object.keys(COPY));

/** The raw table, for scripts/check-pay-over-time-guide.mjs. */
export const PAY_OVER_TIME_GUIDE_COPY = COPY;

/**
 * The guide's sentences for one language, with the providers and the
 * company's name already filled in. Unknown languages fall back to English.
 *
 * @param language   the client's language
 * @param names      provider brand names, e.g. ["Klarna"]
 * @param company    the company's display name
 */
export function payOverTimeGuideCopy(language, { names = [], company: rawCompany = "" } = {}) {
  // Trimmed once here: a stored "TrueFinish Cabinets Inc. " printed "contact
  // TrueFinish Cabinets Inc. ." (2026-10-10). The stored name is left as typed.
  const company = companyDisplayName(rawCompany);
  const code = Object.prototype.hasOwnProperty.call(COPY, language) ? language : "en";
  const c = COPY[code];
  const list = names.join(c.or);
  // The real button's label, from the catalogue the portal prints it with.
  const button = clientDocCopy(code).cardFee.payOverTimeWith(names);
  return {
    language: code,
    title: c.title,
    intro: c.intro(company, list),
    button,
    steps: c.steps.map((s) => ({ title: s.title(button, list), body: s.body(list, company) })),
    unavailable: c.unavailable(company),
    backToInvoice: c.backToInvoice,
    backToAccount: clientDocCopy(code).backToAccount,
    mock: c.mock,
    alt: c.alt(button, list),
    linkPrompt: c.linkPrompt,
    linkAction: c.linkAction,
  };
}

/** Just the link line, for the portal pay page and the invoice email. */
export function payOverTimeGuideLink(language) {
  const code = Object.prototype.hasOwnProperty.call(COPY, language) ? language : "en";
  return { prompt: COPY[code].linkPrompt, action: COPY[code].linkAction };
}
