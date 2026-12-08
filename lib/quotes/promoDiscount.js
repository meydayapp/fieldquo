// lib/quotes/promoDiscount.js
//
// "Confirm by Friday and save $1,200." The time-limited promotion a quote may
// carry: what it takes off, when it ends, whether it still stands, and the
// sentences every surface prints for it.
//
// ── A conditional saving, never a lower price ───────────────────────────────
//
// Quote.total stays the FULL price for the life of the quote. The promotion is
// applied at APPROVAL, mirroring Quote.offlineDiscountPct /
// offlineDiscountChosen, and what the client actually pays lands in
// acceptedTotal / acceptedSubtotal / acceptedTax.
//
// The obvious alternative — bake the saving into `total` and put it back when
// the clock runs out — was rejected twice over. A sent document must keep
// saying what it said (non-negotiable #6), and Quote.signature.documentHash is
// a sha256 of the content at signing time, so a total that moves on its own
// invalidates the one piece of tamper-evidence a self-built electronic
// signature has. A quote whose promotion lapsed is still a live quote; it just
// costs the full price, and the page says so rather than quietly going back up.
//
// ── Why an amount and not a percentage ──────────────────────────────────────
//
// The same reasoning lib/quotes/totals.js rule 1 gives for the flat discount,
// plus one more that is specific to this: a fixed "save $1,200" keeps its
// promise when the client ticks $800 of add-ons, where 10% would silently have
// grown to a different number than the banner printed. Percent entry is a UI
// convenience, converted by discountAmountFromPercent before it is stored.
//
// ── The deadline may not outlive the quote ──────────────────────────────────
//
// promoEndsAt is distinct from validUntil on purpose — a quote good for 30
// days may carry a 7-day offer — but it may not END LATER than validUntil: an
// offer that survives the document's own validity is incoherent. readPromoInput
// REFUSES that rather than clamping it, because clamping changes a term the
// estimator typed without telling them (AGENTS.md: never pad absent or wrong
// data with a silent correction).
//
// Pure: no database, no React, no clock of its own — `now` is always passed in.
// The routes, the renderers, the cron and
// scripts/check-quote-promo.mjs all read this file.

import { LANGUAGE_CODES } from "@/app/i18n/languages";
// For the LOCALE only — the same map every client-facing date and money
// figure is formatted against, so "5:00 p.m." and "12 December" read the way
// the rest of the document does rather than against a second locale table.
import { documentFormatters } from "@/lib/i18n/documentLabels";

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

/** A money input from a column or a form field: "", null, "abc", NaN → 0. */
const cash = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

/** A Date from a column, an ISO string or a yyyy-mm-dd box; null if unusable. */
export function promoDate(value) {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Is this a bare date box value — "2026-12-12" — rather than an instant? */
const isDateBox = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v.trim());

/**
 * A deadline typed into a DATE box, as the instant it really means.
 *
 * ── Why the end of the day and not midnight ─────────────────────────────────
 *
 * "Confirm by 12 December to save $1,200" has to hold THROUGH the 12th. A date
 * box arrives as `2026-12-12`, which `new Date()` reads as midnight UTC — the
 * START of the 12th, which in North America is the evening of the 11th. The
 * banner would have counted down to zero while the client was still reading a
 * sentence that said they had until the 12th.
 *
 * So a date box becomes 23:59:59.999 UTC of that day. It is deliberately not
 * the end of the day in the COMPANY's zone: this function is pure and has no
 * company, and the error runs in the safe direction everywhere — a contractor
 * east of UTC gets an offer that lapses up to an hour into the next local day,
 * never one that lapses before the day they promised. The text states the real
 * local moment either way (promoDeadlineText), so nobody is guessing.
 */
function deadlineInstant(value) {
  const d = promoDate(value);
  if (!d) return null;
  if (!isDateBox(value)) return d;
  const out = new Date(d.getTime());
  out.setUTCHours(23, 59, 59, 999);
  return out;
}

/** The UTC calendar day of an instant — "2026-12-12". */
const dayKey = (d) => (d ? d.toISOString().slice(0, 10) : "");

/**
 * What this quote's promotion takes off, before clamping — 0 when it offers
 * none. Negative and unparseable amounts are 0, never NaN: a NaN reaching a
 * Decimal column is money that stops matching the document.
 */
export function promoAmount(quote) {
  return round2(Math.max(0, cash(quote?.promoDiscountAmount)));
}

/**
 * Is the promotion still standing at `now`?
 *
 * Both halves are required: an amount with no deadline is not time-limited,
 * and a deadline with no amount takes nothing off. A quote that carries
 * neither answers false, which is what every surface renders as "no offer".
 */
export function promoStands(quote, now = new Date()) {
  if (promoAmount(quote) <= 0) return false;
  const ends = promoDate(quote?.promoEndsAt);
  if (!ends) return false;
  return ends.getTime() > promoDate(now).getTime();
}

/**
 * The saving as it applies to a taxable base — clamped so it can never make a
 * negative total, a negative tax or a credit note dressed up as a quote. Rule
 * 3 of lib/quotes/totals.js, applied one slot later.
 *
 * `base` is what is left after the flat discount AND the e-transfer / cheque
 * discount: both may apply at once, and the promotion is the last thing taken
 * off before tax.
 */
export function promoSaving(quote, base) {
  const ceiling = Math.max(0, round2(cash(base)));
  return round2(Math.min(promoAmount(quote), ceiling));
}

// ── The copy ────────────────────────────────────────────────────────────────
//
// One table, every language in app/i18n/languages.js. The table in
// lib/payments/offlineDiscount.js stopped at `it` while that list grew, which
// is a silent English fallback on a client-facing surface; scripts/
// check-quote-promo.mjs asserts this one over LANGUAGE_CODES itself rather
// than over a count, so the NEXT language fails the check instead of shipping.
// That is not hypothetical: this table was written when the list was eight
// long, and zh, ko and ru landed on main before it was merged. The check is
// what turned that into a failing build rather than three English banners on
// Chinese, Korean and Russian quotes.
//
//   offer     the banner's and the document's headline: confirm by DATE, save X
//   row       the discount row once the client took it
//   ended     said out loud when the deadline passed. The offer is NOT hidden:
//             vanishing silently is the dishonest option, and the client may
//             have been reading it a minute earlier.
//   remaining the countdown, assembled from the three units below
//   whenX     "tomorrow at 5:00 p.m." / "today at ..." / "on 12 December at ..."
//   text      the 24-hour text, in the owner's approved words
//
// ── The text uses a plain hyphen, not an em dash ───────────────────────────
//
// Typography is free on a page and expensive in an SMS: one "\u2014" makes the
// whole message UCS-2, which halves the per-segment budget from 160 to 70 and
// took the English text from 2 segments to 4. The banner and the document keep
// the em dash; the text does not. It changes no words, and it halves what a
// company that brought its own number pays its carrier for this reminder
// (French, Spanish, German, Ukrainian, Punjabi, Chinese, Korean and Russian
// are UCS-2 on their own letters regardless, so there is no hyphen-for-em-dash
// saving to be had in any of them and contorting the wording to chase one
// would buy nothing.)
//
// Measured, by scripts/check-quote-promo.mjs, which prints the count for every
// language rather than letting a four-part text go out unremarked:
//
//   en 2  tl 2  it 2        pure ASCII, 160/153 per segment
//   zh 3  ko 3              UCS-2, but 137 and 162 characters — Han and
//                           Hangul say the same sentence in far fewer of them
//   fr 4  es 4  uk 4
//   pa 4  de 4  ru 4        UCS-2 at 223–256 characters
//
// Nothing is asserted at a ceiling here: the approved wording carries a quote
// number, a company name, two money figures, a deadline and a URL, and no
// language fits that in 160 characters. The number is reported so that a
// future edit that doubles it is noticed, not so that a translation gets
// trimmed below what the owner approved.
const COPY = {
  en: {
    offer: (date, amount) => `Confirm by ${date} to save ${amount}`,
    row: "Limited-time promotion",
    ended: (date) => `This promotion ended on ${date}. The price above is the full price.`,
    remaining: (parts) => `${parts} left`,
    days: (n) => (n === 1 ? "1 day" : `${n} days`),
    hours: (n) => (n === 1 ? "1 hour" : `${n} hours`),
    minutes: (n) => (n === 1 ? "1 minute" : `${n} minutes`),
    whenToday: (time) => `today at ${time}`,
    whenTomorrow: (time) => `tomorrow at ${time}`,
    whenOn: (date, time) => `on ${date} at ${time}`,
    text: ({ name, company, amount, quoteNumber, when, link }) =>
      `${name ? `Hi ${name} - your` : "Your"} quote ${quoteNumber} from ${company} still has the ${amount} early-confirmation saving on it, but it ends ${when}. Confirm now to save ${amount}: ${link}`,
  },
  fr: {
    offer: (date, amount) => `Confirmez avant le ${date} pour économiser ${amount}`,
    row: "Promotion à durée limitée",
    ended: (date) => `Cette promotion a pris fin le ${date}. Le prix ci-dessus est le prix complet.`,
    remaining: (parts) => `Il reste ${parts}`,
    days: (n) => (n === 1 ? "1 jour" : `${n} jours`),
    hours: (n) => (n === 1 ? "1 heure" : `${n} heures`),
    minutes: (n) => (n === 1 ? "1 minute" : `${n} minutes`),
    whenToday: (time) => `aujourd'hui à ${time}`,
    whenTomorrow: (time) => `demain à ${time}`,
    whenOn: (date, time) => `le ${date} à ${time}`,
    text: ({ name, company, amount, quoteNumber, when, link }) =>
      `${name ? `Bonjour ${name} - votre` : "Votre"} soumission ${quoteNumber} de ${company} comporte toujours le rabais de ${amount} pour confirmation rapide, mais il se termine ${when}. Confirmez maintenant pour économiser ${amount} : ${link}`,
  },
  es: {
    offer: (date, amount) => `Confirme antes del ${date} y ahorre ${amount}`,
    row: "Promoción por tiempo limitado",
    ended: (date) => `Esta promoción terminó el ${date}. El precio de arriba es el precio completo.`,
    remaining: (parts) => `Quedan ${parts}`,
    days: (n) => (n === 1 ? "1 día" : `${n} días`),
    hours: (n) => (n === 1 ? "1 hora" : `${n} horas`),
    minutes: (n) => (n === 1 ? "1 minuto" : `${n} minutos`),
    whenToday: (time) => `hoy a las ${time}`,
    whenTomorrow: (time) => `mañana a las ${time}`,
    whenOn: (date, time) => `el ${date} a las ${time}`,
    text: ({ name, company, amount, quoteNumber, when, link }) =>
      `${name ? `Hola ${name}: su` : "Su"} presupuesto ${quoteNumber} de ${company} mantiene el ahorro de ${amount} por confirmar pronto, pero termina ${when}. Confirme ahora y ahorre ${amount}: ${link}`,
  },
  uk: {
    offer: (date, amount) => `Підтвердьте до ${date}, щоб зекономити ${amount}`,
    row: "Акція на обмежений час",
    // Joined with a comma, not a full stop: uk-UA formats a date as
    // "8 грудня 2026 р." — it ENDS in an abbreviation period, so the obvious
    // `${date}.` rendered "8 грудня 2026 р.." on a homeowner's quote. Russian
    // does the same with "г.". Both are caught by the punctuation assertion
    // in scripts/check-quote-promo.mjs now.
    ended: (date) => `Ця акція завершилася ${date}, тож ціна вище — повна ціна.`,
    remaining: (parts) => `Залишилося ${parts}`,
    days: (n) => (n === 1 ? "1 день" : `${n} дн.`),
    hours: (n) => (n === 1 ? "1 година" : `${n} год.`),
    minutes: (n) => (n === 1 ? "1 хвилина" : `${n} хв.`),
    whenToday: (time) => `сьогодні о ${time}`,
    whenTomorrow: (time) => `завтра о ${time}`,
    whenOn: (date, time) => `${date} о ${time}`,
    text: ({ name, company, amount, quoteNumber, when, link }) =>
      `${name ? `Вітаємо, ${name}! Ваш` : "Ваш"} кошторис ${quoteNumber} від ${company} досі має знижку ${amount} за швидке підтвердження, але вона діє до ${when}. Підтвердьте зараз і зекономте ${amount}: ${link}`,
  },
  pa: {
    offer: (date, amount) => `${date} ਤੱਕ ਪੁਸ਼ਟੀ ਕਰੋ ਅਤੇ ${amount} ਬਚਾਓ`,
    row: "ਸੀਮਤ ਸਮੇਂ ਦੀ ਪੇਸ਼ਕਸ਼",
    ended: (date) => `ਇਹ ਪੇਸ਼ਕਸ਼ ${date} ਨੂੰ ਖਤਮ ਹੋ ਗਈ। ਉੱਪਰ ਦਿੱਤੀ ਕੀਮਤ ਪੂਰੀ ਕੀਮਤ ਹੈ।`,
    remaining: (parts) => `${parts} ਬਾਕੀ`,
    days: (n) => (n === 1 ? "1 ਦਿਨ" : `${n} ਦਿਨ`),
    hours: (n) => (n === 1 ? "1 ਘੰਟਾ" : `${n} ਘੰਟੇ`),
    minutes: (n) => (n === 1 ? "1 ਮਿੰਟ" : `${n} ਮਿੰਟ`),
    whenToday: (time) => `ਅੱਜ ${time} ਵਜੇ`,
    whenTomorrow: (time) => `ਕੱਲ੍ਹ ${time} ਵਜੇ`,
    whenOn: (date, time) => `${date} ਨੂੰ ${time} ਵਜੇ`,
    text: ({ name, company, amount, quoteNumber, when, link }) =>
      `${name ? `ਸਤ ਸ੍ਰੀ ਅਕਾਲ ${name} - ਤੁਹਾਡੇ` : "ਤੁਹਾਡੇ"} ${company} ਵਾਲੇ ਹਵਾਲੇ ${quoteNumber} 'ਤੇ ਜਲਦੀ ਪੁਸ਼ਟੀ ਦੀ ${amount} ਬਚਤ ਹਾਲੇ ਵੀ ਹੈ, ਪਰ ਇਹ ${when} ਖਤਮ ਹੋ ਜਾਂਦੀ ਹੈ। ਹੁਣੇ ਪੁਸ਼ਟੀ ਕਰੋ ਅਤੇ ${amount} ਬਚਾਓ: ${link}`,
  },
  tl: {
    offer: (date, amount) => `Kumpirmahin bago ${date} para makatipid ng ${amount}`,
    row: "Promo na may hangganan",
    ended: (date) => `Nagtapos ang promo na ito noong ${date}. Buong presyo na ang nasa itaas.`,
    remaining: (parts) => `${parts} na lang`,
    days: (n) => (n === 1 ? "1 araw" : `${n} araw`),
    hours: (n) => (n === 1 ? "1 oras" : `${n} oras`),
    minutes: (n) => (n === 1 ? "1 minuto" : `${n} minuto`),
    whenToday: (time) => `ngayon ng ${time}`,
    whenTomorrow: (time) => `bukas ng ${time}`,
    whenOn: (date, time) => `sa ${date} ng ${time}`,
    text: ({ name, company, amount, quoteNumber, when, link }) =>
      `${name ? `Hi ${name} - ang` : "Ang"} quote ${quoteNumber} mo mula sa ${company} ay may ${amount} na tipid pa para sa maagang kumpirmasyon, pero matatapos ito ${when}. Kumpirmahin na para makatipid ng ${amount}: ${link}`,
  },
  de: {
    offer: (date, amount) => `Bis ${date} bestätigen und ${amount} sparen`,
    row: "Zeitlich begrenzte Aktion",
    ended: (date) => `Diese Aktion endete am ${date}. Der Preis oben ist der volle Preis.`,
    remaining: (parts) => `Noch ${parts}`,
    days: (n) => (n === 1 ? "1 Tag" : `${n} Tage`),
    hours: (n) => (n === 1 ? "1 Stunde" : `${n} Stunden`),
    minutes: (n) => (n === 1 ? "1 Minute" : `${n} Minuten`),
    whenToday: (time) => `heute um ${time}`,
    whenTomorrow: (time) => `morgen um ${time}`,
    whenOn: (date, time) => `am ${date} um ${time}`,
    text: ({ name, company, amount, quoteNumber, when, link }) =>
      `${name ? `Hallo ${name} - Ihr` : "Ihr"} Angebot ${quoteNumber} von ${company} hat weiterhin den Frühbestätigungs-Rabatt von ${amount}, er endet aber ${when}. Jetzt bestätigen und ${amount} sparen: ${link}`,
  },
  it: {
    offer: (date, amount) => `Conferma entro il ${date} per risparmiare ${amount}`,
    row: "Promozione a tempo limitato",
    ended: (date) => `Questa promozione è terminata il ${date}. Il prezzo sopra è il prezzo intero.`,
    remaining: (parts) => `Mancano ${parts}`,
    days: (n) => (n === 1 ? "1 giorno" : `${n} giorni`),
    hours: (n) => (n === 1 ? "1 ora" : `${n} ore`),
    minutes: (n) => (n === 1 ? "1 minuto" : `${n} minuti`),
    whenToday: (time) => `oggi alle ${time}`,
    whenTomorrow: (time) => `domani alle ${time}`,
    whenOn: (date, time) => `il ${date} alle ${time}`,
    text: ({ name, company, amount, quoteNumber, when, link }) =>
      `${name ? `Ciao ${name} - il` : "Il"} tuo preventivo ${quoteNumber} di ${company} ha ancora il risparmio di ${amount} per conferma anticipata, ma termina ${when}. Conferma ora per risparmiare ${amount}: ${link}`,
  },
  // 报价单 / 折扣 are the words lib/i18n/documentLabels.js already prints on a
  // Chinese quote; the banner must not introduce a second vocabulary for the
  // same document the client is looking at.
  zh: {
    offer: (date, amount) => `${date}前确认，立省 ${amount}`,
    row: "限时优惠",
    ended: (date) => `此优惠已于 ${date}结束。上面显示的是全价。`,
    remaining: (parts) => `还剩 ${parts}`,
    days: (n) => `${n} 天`,
    hours: (n) => `${n} 小时`,
    minutes: (n) => `${n} 分钟`,
    whenToday: (time) => `今天 ${time}`,
    whenTomorrow: (time) => `明天 ${time}`,
    whenOn: (date, time) => `${date} ${time}`,
    text: ({ name, company, amount, quoteNumber, when, link }) =>
      `${name ? `${name}您好，您的` : "您的"}${company} 报价单 ${quoteNumber} 仍可享 ${amount} 的提前确认优惠，但 ${when} 就到期了。现在确认即可省 ${amount}：${link}`,
  },
  ko: {
    offer: (date, amount) => `${date}까지 확정하시면 ${amount} 절약`,
    row: "기간 한정 할인",
    ended: (date) => `이 할인은 ${date}에 종료되었습니다. 위 금액이 정가입니다.`,
    remaining: (parts) => `${parts} 남음`,
    days: (n) => `${n}일`,
    hours: (n) => `${n}시간`,
    minutes: (n) => `${n}분`,
    whenToday: (time) => `오늘 ${time}`,
    whenTomorrow: (time) => `내일 ${time}`,
    whenOn: (date, time) => `${date} ${time}`,
    text: ({ name, company, amount, quoteNumber, when, link }) =>
      `${name ? `${name}님, 안녕하세요. ` : ""}${company}의 견적서 ${quoteNumber}에는 아직 ${amount} 조기 확정 할인이 남아 있지만 ${when} 종료됩니다. 지금 확정하고 ${amount} 절약하세요: ${link}`,
  },
  // Russian declines the counted noun three ways, as Ukrainian does. The
  // countdown uses the standard abbreviations (дн., ч., мин.) past one for
  // the same reason the uk block above does: a banner that reads "2 дня" at
  // one width and "5 дней" at another is a layout bug waiting on the clock,
  // and the abbreviation is what a Russian reader expects on a timer anyway.
  ru: {
    offer: (date, amount) => `Подтвердите до ${date} и сэкономьте ${amount}`,
    row: "Акция на ограниченное время",
    // Comma, not a full stop — ru-RU ends a date in "г.". See the uk note.
    ended: (date) => `Эта акция завершилась ${date}, поэтому указанная выше цена — полная.`,
    remaining: (parts) => `Осталось ${parts}`,
    days: (n) => (n === 1 ? "1 день" : `${n} дн.`),
    hours: (n) => (n === 1 ? "1 час" : `${n} ч.`),
    minutes: (n) => (n === 1 ? "1 минута" : `${n} мин.`),
    whenToday: (time) => `сегодня в ${time}`,
    whenTomorrow: (time) => `завтра в ${time}`,
    whenOn: (date, time) => `${date} в ${time}`,
    text: ({ name, company, amount, quoteNumber, when, link }) =>
      `${name ? `Здравствуйте, ${name}! Ваша` : "Ваша"} смета ${quoteNumber} от ${company} всё ещё включает скидку ${amount} за быстрое подтверждение, но она действует до ${when}. Подтвердите сейчас и сэкономьте ${amount}: ${link}`,
  },
};

/** The raw table, for scripts/check-quote-promo.mjs and the language check. */
export const PROMO_COPY = COPY;
export const PROMO_LANGUAGES = Object.freeze(Object.keys(COPY));

function copyFor(language) {
  return COPY[language] || COPY.en;
}

/** Every offered language has copy here — asserted, not assumed. */
export function promoLanguagesComplete() {
  return LANGUAGE_CODES.every((code) => Object.hasOwn(COPY, code));
}

/**
 * How long is left, in whole days / hours / minutes.
 *
 * Minutes is the smallest unit on purpose. A seconds counter on a seven-day
 * offer is theatre, and it would make a screen reader announce a change every
 * second on the page a homeowner is trying to read.
 */
export function promoCountdown(endsAt, now = new Date()) {
  const ends = promoDate(endsAt);
  const from = promoDate(now);
  if (!ends || !from) return null;
  const ms = ends.getTime() - from.getTime();
  if (ms <= 0) return { days: 0, hours: 0, minutes: 0, ms: 0, expired: true };
  const minutes = Math.floor(ms / 60000);
  return {
    days: Math.floor(minutes / 1440),
    hours: Math.floor((minutes % 1440) / 60),
    minutes: minutes % 60,
    ms,
    expired: false,
  };
}

/**
 * The countdown as words — "2 days, 4 hours left".
 *
 * Minutes are dropped once there is more than a day left: "6 days, 3 hours,
 * 12 minutes" is a number nobody reads, and the minute figure is only
 * decision-relevant in the last hours.
 */
export function promoCountdownText(endsAt, { language = "en", now = new Date() } = {}) {
  const left = promoCountdown(endsAt, now);
  if (!left || left.expired) return "";
  const t = copyFor(language);
  const parts = [];
  if (left.days > 0) parts.push(t.days(left.days));
  if (left.hours > 0) parts.push(t.hours(left.hours));
  if (left.days === 0 && (left.minutes > 0 || parts.length === 0)) parts.push(t.minutes(left.minutes));
  return t.remaining(parts.join(", "));
}

/** The row label once the client has taken the promotion. */
export function promoRowLabel(language = "en") {
  return copyFor(language).row;
}

/** "Confirm by 12 December to save $1,200.00" — the headline, assembled. */
export function promoOfferLabel({ endsAt, amount, language = "en", date, money }) {
  const d = typeof date === "function" ? date(endsAt) : String(endsAt ?? "");
  const m = typeof money === "function" ? money(amount) : String(amount ?? "");
  return copyFor(language).offer(d, m);
}

/** "This promotion ended on 12 December. The price above is the full price." */
export function promoEndedLabel({ endsAt, language = "en", date }) {
  const d = typeof date === "function" ? date(endsAt) : String(endsAt ?? "");
  return copyFor(language).ended(d);
}

/**
 * When the offer ends, in words, in the COMPANY's timezone.
 *
 * ── Why the company's zone and not the server's or the reader's ─────────────
 *
 * This text names a TIME OF DAY, which is the one thing a timezone can make
 * into a lie. The deadline belongs to the contractor's working day — the
 * office they would ring to confirm — so it is stated in the company's zone,
 * the way formatWhen states an appointment (lib/sms/templates.js). The /app
 * side formats appointments in the DEVICE's zone and the owner's phone
 * therefore renders Gatineau five hours out; that bug is not repeated here.
 * An unparseable zone falls back to UTC rather than dropping the reminder: a
 * time an hour out beats no warning at all, and the check keeps the map
 * honest.
 *
 * ── Why "tomorrow" is not hardcoded ─────────────────────────────────────────
 *
 * The pass fires on the first hourly run inside the last 24 hours, which is
 * normally the day before — but a promotion created with six hours left fires
 * at once, and "it ends tomorrow" would then be false. So the phrase is
 * chosen from the calendar day IN THAT ZONE: today, tomorrow, or the date
 * itself. A deadline the text misstates is worse than no text.
 */
export function promoDeadlineText(endsAt, { language = "en", timezone = null, now = new Date() } = {}) {
  const ends = promoDate(endsAt);
  if (!ends) return "";
  const t = copyFor(language);
  const { locale } = documentFormatters(language);
  const zone = zoneOrUtc(timezone, ends, locale);

  const time = ends.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit", timeZone: zone });
  const dayOf = (d) => d.toLocaleDateString("en-CA", { timeZone: zone });
  const today = dayOf(promoDate(now) || new Date());
  const tomorrow = dayOf(new Date((promoDate(now) || new Date()).getTime() + 86400000));
  const target = dayOf(ends);

  if (target === today) return t.whenToday(time);
  if (target === tomorrow) return t.whenTomorrow(time);
  return t.whenOn(
    ends.toLocaleDateString(locale, { month: "long", day: "numeric", timeZone: zone }),
    time,
  );
}

/** The company's zone when Intl accepts it, else UTC. Never throws. */
function zoneOrUtc(timezone, probe, locale) {
  const zone = String(timezone || "").trim();
  if (!zone) return "UTC";
  try {
    probe.toLocaleDateString(locale, { timeZone: zone });
    return zone;
  } catch {
    return "UTC";
  }
}

/**
 * The 24-hour text, in the document's language, in the company's name.
 *
 * The owner's approved wording, and the saving appears TWICE in it on purpose
 * — once as the thing the client still has, once as the closing instruction
 * ("Confirm now to save $1,200.00"), which is the line he quoted as the point
 * of the whole message. Every language keeps both.
 *
 * The greeting is dropped when there is no usable first name, exactly as the
 * reminder templates drop theirs: "Hi  —" is worse than starting at "Your".
 */
export function promoReminderText({
  name = null,
  company,
  amount,
  quoteNumber,
  endsAt,
  link,
  language = "en",
  timezone = null,
  now = new Date(),
  money,
}) {
  const m = typeof money === "function" ? money(amount) : String(amount ?? "");
  return copyFor(language).text({
    name: name ? String(name).trim() : null,
    company: String(company || "").trim(),
    amount: m,
    quoteNumber: String(quoteNumber || "").trim(),
    when: promoDeadlineText(endsAt, { language, timezone, now }),
    link: String(link || "").trim(),
  });
}

// ── Segment counting lives elsewhere, deliberately ─────────────────────────
//
// scripts/check-quote-promo.mjs measures the reminder with the product's own
// counter — `smsSegments` from lib/i18n/clientAlertCopy.js, which re-exports
// lib/aiEmployee/onCall.js's rule (ASCII 160/153, anything else 70/67) — and
// not with a second copy of it. It is imported THERE and not re-exported from
// here on purpose: this module is imported by app/q/[token]/QuoteApproval.js,
// a client component, and re-exporting would pull the phone-usage pricing
// module into a homeowner's browser to answer a question only a script asks.
//
// What that counter says about the approved wording: it does not fit one
// segment in any language once the values are filled — a quote number, a
// company name, two money figures, a deadline and a URL. English, Tagalog and
// Italian are two segments; French, Spanish, German, Ukrainian and Punjabi are
// four, on their own accented letters and scripts (UCS-2, 70 characters). The
// check prints the figure per language rather than letting a four-part text go
// out unremarked. It costs FieldQuo nothing per segment — see the cron's
// header — and only a company that brought its own number pays its carrier.

/**
 * What a document says about the promotion, or null when it carries none.
 *
 * One shape for the page, the PDF and the covering email, so the three cannot
 * disagree about what the offer is:
 *
 *   kind "offer"  still standing — print the headline and (on screen) a clock
 *   kind "row"    taken at approval — a discount row, and the total reflects it
 *   kind "ended"  the deadline passed with no decision — say so, at full price
 *
 * `base` is subtotal − discount − any e-transfer / cheque discount: the figure
 * the saving comes off, which is what clamps it.
 */
export function promoLine(quote, { language = "en", now = new Date(), base = null } = {}) {
  const amount = promoAmount(quote);
  const ends = promoDate(quote?.promoEndsAt);
  if (amount <= 0 || !ends) return null;

  const b =
    base === null
      ? Math.max(0, cash(quote?.subtotal) - cash(quote?.discount))
      : cash(base);
  const saving = promoSaving(quote, b);

  if (quote?.promoDiscountChosen === true) {
    return { kind: "row", amount: saving, endsAt: ends, label: promoRowLabel(language) };
  }
  if (promoStands(quote, now)) {
    return { kind: "offer", amount: saving, endsAt: ends };
  }
  return { kind: "ended", amount: saving, endsAt: ends };
}

// ── What the save routes accept ─────────────────────────────────────────────
//
// Both quote routes read the request through here, so the builder and any
// other caller are held to one set of rules. Every refusal names what to fix:
// a half-filled offer is not silently dropped and a bad date is not silently
// moved.
export const PROMO_ERRORS = Object.freeze({
  NEEDS_DATE: "Set the date the promotion ends, or clear the amount — a saving with no deadline isn't time-limited.",
  NEEDS_AMOUNT: "Enter how much the promotion takes off, or clear the end date.",
  IN_PAST: "The promotion's end date is in the past. Pick a date in the future, or clear the promotion.",
  AFTER_VALID_UNTIL:
    "The promotion can't end after the quote itself expires. Move the promotion earlier, or extend the quote's expiry.",
});

/**
 * Reads `promoDiscountAmount` / `promoEndsAt` off a request body.
 *
 * @returns {{ok: true, data: object|null} | {ok: false, error: string}}
 *   `data` null means the request said NOTHING about the promotion and the
 *   stored values stay exactly as they are — the distinction a status-only
 *   PATCH depends on. An object is what to write (both keys, so clearing one
 *   clears the pair).
 *
 * `stored` is the row as it stands. A past deadline is only refused when it
 * CHANGES: an estimator editing the notes on a quote whose promotion ended
 * last month must not be blocked by a term they are not touching.
 */
export function readPromoInput({
  promoDiscountAmount,
  promoEndsAt,
  validUntil,
  now = new Date(),
  stored = null,
} = {}) {
  const amountGiven = promoDiscountAmount !== undefined;
  const endsGiven = promoEndsAt !== undefined;
  if (!amountGiven && !endsGiven) return { ok: true, data: null };

  const amount = amountGiven
    ? round2(Math.max(0, cash(promoDiscountAmount)))
    : round2(Math.max(0, cash(stored?.promoDiscountAmount)));
  const ends = endsGiven ? deadlineInstant(promoEndsAt) : promoDate(stored?.promoEndsAt);

  // Both empty is the one way to say "no promotion", and it clears the pair.
  //
  // promoDiscountChosen is deliberately NOT touched here. It is the record of
  // what happened at an approval, the approval route is its only writer (see
  // the schema comment), and clearing the offer on an accepted quote must not
  // rewrite the invoice's arithmetic behind it.
  if (amount <= 0 && !ends) {
    return { ok: true, data: { promoDiscountAmount: null, promoEndsAt: null } };
  }
  if (amount > 0 && !ends) return { ok: false, error: PROMO_ERRORS.NEEDS_DATE };
  if (amount <= 0 && ends) return { ok: false, error: PROMO_ERRORS.NEEDS_AMOUNT };

  // Compared by CALENDAR DAY, not by instant. The box can only express a day,
  // so a quote whose stored deadline is 17:00 on the 6th and a box re-posting
  // "2026-12-06" are the same statement — and treating them as a change would
  // refuse an estimator who is editing the notes on a quote whose promotion
  // lapsed last week, for a term they never touched.
  const storedEnds = promoDate(stored?.promoEndsAt);
  const changed = !storedEnds || dayKey(storedEnds) !== dayKey(ends);
  if (changed && ends.getTime() <= promoDate(now).getTime()) {
    return { ok: false, error: PROMO_ERRORS.IN_PAST };
  }

  // Refused, not clamped. End of day on the expiry date is still within it:
  // validUntil is a DATE box, so it arrives at midnight and an offer ending
  // at any time that same day has not outlived the quote.
  const expiry = promoDate(validUntil);
  if (expiry && endOfDay(expiry).getTime() < ends.getTime()) {
    return { ok: false, error: PROMO_ERRORS.AFTER_VALID_UNTIL };
  }

  return { ok: true, data: { promoDiscountAmount: amount, promoEndsAt: ends } };
}

/** 23:59:59.999 on the given date, in UTC — the zone a date box arrives in. */
function endOfDay(date) {
  const d = new Date(date.getTime());
  d.setUTCHours(23, 59, 59, 999);
  return d;
}

// ── The 24-hour reminder ────────────────────────────────────────────────────
//
// The window the hourly pass looks in, and the verdict for one row. Pure so
// the check can execute it; the cron does the database and the carrier.
export const PROMO_REMINDER_HOURS = 24;

/**
 * Promotions ending inside the next PROMO_REMINDER_HOURS, as a Prisma `where`
 * fragment. Bounded on BOTH sides: a promotion that ended an hour ago gets no
 * "24 hours left" text, and one ending next week is not this run's business.
 */
export function promoReminderWindow(now = new Date()) {
  const from = promoDate(now);
  const to = new Date(from.getTime() + PROMO_REMINDER_HOURS * 60 * 60 * 1000);
  return { promoEndsAt: { gt: from, lte: to } };
}

/**
 * Should this quote's client get the 24-hour text?
 *
 * Every reason to skip is named so the cron can count them and the check can
 * prove each one is honoured. The opt-out, the per-client auto-message gate
 * and the claim are the cron's own (they need the database); everything a row
 * can answer for itself is answered here.
 */
export function promoReminderVerdict(quote, now = new Date(), toE164 = (v) => v) {
  if (!quote) return { send: false, reason: "no_row" };
  if (quote.promoReminderSentAt) return { send: false, reason: "already_sent" };
  if (quote.status !== "sent") return { send: false, reason: "not_awaiting_decision" };
  if (quote.archivedAt) return { send: false, reason: "archived" };
  // Every automated contact skips a back-filled row: no FieldQuo message ever
  // went out for these, and one must not start now (AGENTS.md).
  if (quote.historicalImportedAt) return { send: false, reason: "historical_import" };
  if (!promoStands(quote, now)) return { send: false, reason: "promo_over" };
  const left = promoCountdown(quote.promoEndsAt, now);
  if (!left || left.ms > PROMO_REMINDER_HOURS * 60 * 60 * 1000) {
    return { send: false, reason: "too_early" };
  }
  const e164 = toE164(quote.client?.phone);
  if (!e164) return { send: false, reason: "no_mobile" };
  // The text's closing line is "Confirm now to save X: <link>". Without a
  // share token there is no link, and a call to action pointing nowhere is
  // worse than no reminder — so this row waits rather than going out broken.
  if (!quote.shareToken) return { send: false, reason: "no_link" };
  return { send: true, e164 };
}
