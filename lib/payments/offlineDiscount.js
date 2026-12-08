// lib/payments/offlineDiscount.js
//
// "Pay by e-transfer or cheque — 3% off": whether a company offers it, what
// it comes to, and the one sentence every surface prints for it.
//
// ── A discount, never a surcharge ───────────────────────────────────────────
//
// The money is the same either way — a 3% card fee not charged, or 3% off
// for not using a card — but the two framings are not equally legal. Quebec's
// Consumer Protection Act (s. 224(c) and the rules under it) bars a merchant
// from charging a consumer a higher price than the one advertised, which is
// exactly what "card payments carry a 3% + $0.30 fee" does at the till; a
// discount for another method is allowed everywhere. So this product offers
// the discount and never prints a card fee to a homeowner — the card fee is
// the contractor's, as an application fee on the Stripe charge
// (lib/stripe/processingFee.js), and stays off every client-facing document.
//
// ── Canada only ─────────────────────────────────────────────────────────────
//
// The wording names Interac and cheques. A US company has neither (Zelle and
// checks are the equivalents, and US card-surcharge law is state by state),
// so the offer is inert whatever Company.offlinePaymentDiscount says when
// the payment country is not CA: the settings switch does not render, the
// route writes false, and `offlineDiscountOffered` answers false. A US
// client therefore never sees the line — asserted by
// scripts/check-quote-text-blocks.mjs.
//
// ── Where the number is fixed ───────────────────────────────────────────────
//
// 3%, here, once. It mirrors the 3% card rate the contractor pays, which is
// the argument for it: the company gives away what the card would have cost
// them, no more. The rate is frozen onto each quote as Quote.offlineDiscountPct
// at draft time, so a change here re-prices no sent quote.
//
// Pure: no database, no React. The routes, the renderers and the check all
// read this file.

import { paymentCountry, enabledMethods } from "@/lib/payments/offlineMethods";

export const OFFLINE_PAYMENT_DISCOUNT_PCT = 3;

/** The methods the wording promises; one must be switched on for the offer to stand. */
const OFFER_METHODS = Object.freeze(["e_transfer", "cheque"]);

const round2 = (n) => Math.round(n * 100) / 100;

/** True when the switch may be SHOWN to this company at all. */
export function offlineDiscountAvailable(company) {
  return paymentCountry(company) === "CA";
}

/**
 * True when a quote written today would carry the offer: a Canadian
 * company, the switch on, and e-transfer or cheque actually accepted.
 */
export function offlineDiscountOffered(company) {
  if (!offlineDiscountAvailable(company)) return false;
  if (company?.offlinePaymentDiscount !== true) return false;
  const on = enabledMethods(company);
  return OFFER_METHODS.some((m) => on.includes(m));
}

/** The percentage to freeze onto a new draft, or null for "not offered". */
export function offlineDiscountPctFor(company) {
  return offlineDiscountOffered(company) ? OFFLINE_PAYMENT_DISCOUNT_PCT : null;
}

/**
 * What the discount comes to on a taxable base — the subtotal AFTER any
 * flat discount, since the client saves 3% of what they would otherwise
 * pay. Taken BEFORE tax: the mockup's Quebec example (1,167.31 − 35.02,
 * GST/QST on 1,132.29) is the arithmetic, and tax on money the client never
 * paid is the bug lib/quotes/totals.js exists to prevent.
 */
export function offlineDiscountAmount(base, pct) {
  const p = Number(pct);
  const b = Number(base);
  if (!Number.isFinite(p) || p <= 0 || !Number.isFinite(b) || b <= 0) return 0;
  return round2((b * p) / 100);
}

/** Format "3" or "2.5" without a trailing ".0". */
function pctText(pct) {
  const p = Number(pct);
  return Number.isInteger(p) ? String(p) : String(round2(p));
}

// One sentence per document language — the ten OFFLINE_METHOD_LANGUAGES.
// `offer` is the option line a client picks; `applied` is the discount row
// once they have; `invoiceNote` sits in "How to pay" on an invoice priced
// with it, in place of the card link.
const COPY = {
  en: {
    offer: (p) => `Pay by e-transfer or cheque — ${p}% off`,
    applied: (p) => `E-transfer / cheque discount (${p}%)`,
    invoiceNote: () => "This invoice includes the discount for paying by e-transfer or cheque. Please pay by one of the methods below.",
  },
  fr: {
    offer: (p) => `Payez par virement Interac ou par chèque — ${p} % de rabais`,
    applied: (p) => `Rabais virement / chèque (${p} %)`,
    invoiceNote: () => "Cette facture inclut le rabais pour paiement par virement Interac ou par chèque. Veuillez payer par l'un des modes ci-dessous.",
  },
  es: {
    offer: (p) => `Pague por transferencia electrónica o cheque — ${p}% de descuento`,
    applied: (p) => `Descuento por transferencia / cheque (${p}%)`,
    invoiceNote: () => "Esta factura incluye el descuento por pagar con transferencia electrónica o cheque. Pague con uno de los métodos indicados abajo.",
  },
  uk: {
    offer: (p) => `Оплата e-Transfer або чеком — знижка ${p}%`,
    applied: (p) => `Знижка за e-Transfer / чек (${p}%)`,
    invoiceNote: () => "Цей рахунок уже містить знижку за оплату e-Transfer або чеком. Будь ласка, оплатіть одним із наведених нижче способів.",
  },
  pa: {
    offer: (p) => `ਈ-ਟ੍ਰਾਂਸਫਰ ਜਾਂ ਚੈੱਕ ਨਾਲ ਭੁਗਤਾਨ ਕਰੋ — ${p}% ਛੋਟ`,
    applied: (p) => `ਈ-ਟ੍ਰਾਂਸਫਰ / ਚੈੱਕ ਛੋਟ (${p}%)`,
    invoiceNote: () => "ਇਸ ਇਨਵੌਇਸ ਵਿੱਚ ਈ-ਟ੍ਰਾਂਸਫਰ ਜਾਂ ਚੈੱਕ ਨਾਲ ਭੁਗਤਾਨ ਲਈ ਛੋਟ ਸ਼ਾਮਲ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਹੇਠਾਂ ਦਿੱਤੇ ਤਰੀਕਿਆਂ ਵਿੱਚੋਂ ਇੱਕ ਨਾਲ ਭੁਗਤਾਨ ਕਰੋ।",
  },
  tl: {
    offer: (p) => `Magbayad sa e-transfer o tseke — ${p}% diskwento`,
    applied: (p) => `Diskwento sa e-transfer / tseke (${p}%)`,
    invoiceNote: () => "Kasama na sa invoice na ito ang diskwento para sa pagbabayad sa e-transfer o tseke. Magbayad sa isa sa mga paraan sa ibaba.",
  },
  de: {
    offer: (p) => `Zahlung per E-Transfer oder Scheck — ${p} % Rabatt`,
    applied: (p) => `Rabatt E-Transfer / Scheck (${p} %)`,
    invoiceNote: () => "Diese Rechnung enthält den Rabatt für die Zahlung per E-Transfer oder Scheck. Bitte zahlen Sie mit einer der unten genannten Methoden.",
  },
  // ── Chinese: 可减, not 折扣, on the offer line ───────────────────────────
  //
  // 折 in Chinese pricing is a MULTIPLIER of the price, not a reduction from
  // it: 三折 is 30% OF the price, i.e. 70% off. "3% 折扣" is read correctly
  // by most people and backwards by some, and the one who reads it backwards
  // turns up expecting to pay 3% of the bill. So the line a client PICKS says
  // 可减 — "you may take off" — with no 折 in it, and only the discount ROW,
  // where the figure sits in a column beside 小计 and 合计 and can only be a
  // deduction, uses 折扣 as the noun documentLabels.js already prints there.
  //
  // 转账／支票 are the words documentLabels.zh offlineDiscountIncluded uses, so
  // the option line, the discount row and the PDF's own label name one thing
  // once. Interac is not named: the English does not name it either, and the
  // "How to pay" block says which transfer.
  //
  // These three strings are drawn on the PDF. Every character was checked
  // against the embedded Noto Sans SC cmap in both the regular and the bold
  // face — one outside the subset is a blank box on a signed quote, which
  // nothing else in this repo would notice.
  //
  // A careful plain translation, not a native speaker's review.
  zh: {
    offer: (p) => `转账或支票付款，可减 ${p}%`,
    applied: (p) => `转账／支票折扣（${p}%）`,
    invoiceNote: () => "本账单已包含转账或支票付款的折扣。请使用下列方式之一付款。",
  },
  // ── Korean: 할인 is safe where 折扣 was not ───────────────────────────────
  //
  // The trap zh had to work around does not exist here. 할인 is a REDUCTION
  // from the price, never a multiplier of it, so "3% 할인" cannot be read as
  // "pay 3% of the bill" the way 三折 can — the offer line and the discount row
  // can both use the one word, and there is no reason to split them as zh did.
  //
  // 이체 for the transfer, 수표 for the cheque, in that order and with that
  // spacing — the shape documentLabels.ko's own offlineDiscountIncluded uses
  // ("이체 / 수표 결제 할인 포함"), so the option line, the discount row and the
  // PDF's label name one thing once. Interac is not named: the English
  // does not name it either, and offlineMethods.ko's own block says which
  // transfer. 청구서 for the invoice, never 세금계산서 (the state tax invoice a
  // contractor cannot issue).
  //
  // The offer line stays a noun phrase ending in 할인 rather than a sentence,
  // because it is an option a client PICKS in a list beside a price, not
  // something said to them; the invoiceNote, which is a sentence addressed to
  // the client, is in -습니다 / -세요.
  //
  // These three strings are drawn on the PDF by HowToPaySection. Every
  // character was checked against the bundled Noto Sans KR subset — KS X 1001,
  // 2,350 of Hangul's 11,172 syllables — because one outside it is a blank box
  // on a signed quote, which nothing else in this repo would notice.
  //
  // A careful plain translation, not a native speaker's review.
  ko: {
    offer: (p) => `이체 또는 수표로 결제하시면 ${p}% 할인`,
    applied: (p) => `이체 / 수표 할인 (${p}%)`,
    invoiceNote: () => "이 청구서에는 이체 또는 수표 결제 할인이 적용되어 있습니다. 아래 방법 중 하나로 결제해 주세요.",
  },
  it: {
    offer: (p) => `Paga con e-transfer o assegno — ${p}% di sconto`,
    applied: (p) => `Sconto e-transfer / assegno (${p}%)`,
    invoiceNote: () => "Questa fattura include lo sconto per il pagamento con e-transfer o assegno. Si prega di pagare con uno dei metodi indicati sotto.",
  },
  ru: {
    offer: (p) => `Оплата переводом или чеком — скидка ${p}%`,
    applied: (p) => `Скидка за перевод / чек (${p}%)`,
    invoiceNote: () => "В этот счёт уже включена скидка за оплату переводом или чеком. Пожалуйста, оплатите одним из способов ниже.",
  },
};

export const OFFLINE_DISCOUNT_LANGUAGES = Object.freeze(Object.keys(COPY));

/**
 * The raw table, for scripts/check-cjk-pdf-charset.mjs.
 *
 * `invoiceNote` is drawn into the PDF by HowToPaySection, so its characters
 * have to be inside the bundled font subset or they print as blank boxes on a
 * homeowner's invoice. The check reads this table directly rather than calling
 * through the resolver, which would need a company row and a percentage.
 */
export const OFFLINE_DISCOUNT_COPY = COPY;

function copyFor(language) {
  return COPY[language] || COPY.en;
}

/** The option line the client picks. */
export function offlineDiscountOfferLabel(pct, language = "en") {
  return copyFor(language).offer(pctText(pct));
}

/** The discount row once chosen. */
export function offlineDiscountAppliedLabel(pct, language = "en") {
  return copyFor(language).applied(pctText(pct));
}

/**
 * The "How to pay" sentence on an invoice priced with the discount. No
 * percentage in it on purpose: the invoice stores the AMOUNT it folded into
 * its discount (Invoice.offlineDiscountAmount), and a sentence quoting a
 * rate would have to be right about a rate the invoice does not carry.
 */
export function offlineDiscountInvoiceNote(language = "en") {
  return copyFor(language).invoiceNote();
}

/**
 * What the document says about the offer, for a quote row: null when the
 * quote carries no offer, else { pct, amount, label, chosen }.
 *
 * `base` is subtotal − discount — the figure the discount applies to. On an
 * approved quote the amount comes from what was recorded, not recomputed;
 * before that it is the illustration the client is deciding on.
 */
export function offlineDiscountLine(quote, { language = "en", base = null } = {}) {
  const pct = Number(quote?.offlineDiscountPct);
  if (!Number.isFinite(pct) || pct <= 0) return null;
  const chosen = quote?.offlineDiscountChosen === true;
  const b = base ?? Math.max(0, Number(quote?.subtotal || 0) - Number(quote?.discount || 0));
  return {
    pct,
    amount: offlineDiscountAmount(b, pct),
    chosen,
    label: chosen ? offlineDiscountAppliedLabel(pct, language) : offlineDiscountOfferLabel(pct, language),
  };
}
