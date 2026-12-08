// lib/sms/templates.js
//
// The built-in wording of every text a CLIENT receives, in the client's
// language.
//
// ══ Why these are catalogued and not just written ═════════════════════════
//
// Every one of these used to be one English sentence with a
// `toLocaleString("en-US")` date in it, sent to every client whatever language
// their record said. The quote PDF, the covering email and the portal all
// follow Client.language (lib/i18n/clientLanguage.js) — so a Spanish-speaking
// homeowner got a Spanish quote and then "Reminder — your appointment is Tue,
// Sep 15" the day before the visit. The text is the last thing they read
// before the crew arrives; it is not the place to switch languages.
//
// The catalogue covers the same nine languages as documentLabels.js, hand-
// written in the same register, and English is the fallback for a code it
// does not know — the SAME rule the documents use, not a new one.
//
// ══ The date was wrong as well as English ═════════════════════════════════
//
// `toLocaleString` with no `timeZone` formats in the process's zone, and on
// Vercel that is UTC. A 2 PM visit in Toronto was texted as "6:00 PM". So the
// time is now formatted in the COMPANY's zone (Company.timezone) — the
// appointment is where the company is — and in the reader's locale, taken
// from documentFormatters so the map of language → locale lives in one place.
//
// ══ The document texts joined the catalogue on 2026-11-02 ═════════════════
//
// quoteReadyText sat below the catalogue for months, English-only, with
// nothing calling it. The owner asked for the quote link to go by text as
// well as email, "in the languages from the client like the emails" — so the
// wording moved up here, into all eight, and the English-only stub is gone.
// The link in them is the covering email's own url, not a second one.
//
// ══ And the two follow-up texts, the same day ═════════════════════════════
//
// The follow-up cron gained a CHANNEL (FollowUpRule.channel), so the chase
// that had only ever gone by email can now go by text. Two wordings, in all
// eight: leadFollowUpText for an enquiry nobody answered, quoteFollowUpText
// for a quote nobody answered. Neither invites a reply — see the note on
// leadFollowUpText for why that matters here more than anywhere else.
//
// A third joined them on 2026-11-17: changeOrderFollowUpText, for a change
// order sent for signature and still unsigned. The owner asked for "a
// reminder text and email" on exactly that, and an unsigned change order
// parks the plan step it changes, so this is the one chase where silence
// costs a working day rather than a sale.
//
// ══ Chinese joined on 2026-12-07 ═══════════════════════════════════════════
//
// zh went into app/i18n/languages.js as a DOCUMENT and CLIENT language, so a
// contractor can now file a homeowner as Chinese — and until this block every
// text above went to them in English, which is the exact defect the top of
// this file records. The "all eight" counts in the sections above are left as
// written: each is a record of what the catalogue was on the day of that
// change, and the catalogue is nine now.
//
// Chinese costs more per character and needs fewer of them. A message with one
// Han character in it is UCS-2 for the carrier, so a segment is 70 characters
// rather than 160 — and unlike the Spanish and German wording below there is
// nothing to win by avoiding punctuation, since zh is UCS-2 whatever it
// carries (the same reason uk and pa are left alone). What is left is cutting
// WORDS, which is why the zh wording is shorter than a literal translation
// would be rather than a translation of the English sentence.
//
// Mirrors app/admin/lib/email/templates.js — one function per message type,
// plain text, kept short: past 160 characters an SMS splits into segments and
// the cost multiplies. The translations are checked against that ceiling in
// scripts/check-sms-template.mjs.
import { documentFormatters } from "@/lib/i18n/documentLabels";

/** The languages with hand-written wording. Anything else reads English. */
export const SMS_LANGUAGES = Object.freeze(["en", "fr", "es", "uk", "pa", "tl", "de", "zh", "ko", "ru", "it"]);

const pick = (language) => (SMS_LANGUAGES.includes(language) ? language : "en");

/**
 * The appointment time as the reader would write it, in the company's zone.
 *
 * Exported so the two callers that already pre-format a time (the settings
 * preview, the reminder cron) use the same shape as the built-in fallback.
 */
export function formatWhen(scheduledAt, { language = "en", timezone } = {}) {
  const d = scheduledAt instanceof Date ? scheduledAt : new Date(scheduledAt);
  if (Number.isNaN(d.getTime())) return "";
  const { locale } = documentFormatters(pick(language));
  try {
    return d.toLocaleString(locale, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      ...(timezone ? { timeZone: timezone } : {}),
    });
  } catch {
    // An invalid IANA zone throws RangeError. The company typed it; better a
    // UTC time than no reminder, and the check script keeps the map honest.
    return d.toLocaleString(locale, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }
}

// ── The wording ─────────────────────────────────────────────────────────────
//
// Each entry is a function of the values so a language can put the company
// name, the time and the place where its grammar wants them, rather than
// filling English word order with translated words.
//
// "Reply STOP to opt out" stays on the reminder in every language, because
// the inbound handler (app/api/sms/inbound/route.js) listens for the English
// keyword — carriers and Twilio treat STOP as universal, and a localised
// keyword would be one the handler does not hear.
//
// noDot: a locale that abbreviates the meridiem ("2:00 p.m.") ends the time
// with a full stop, and the sentence's own full stop then doubles it. Used
// by the moved / cancelled texts, which end their time with one; the older
// three are left exactly as they were. Not in Punjabi: its sentence ends in
// "।", so the abbreviation's own dot ("ਬਾ.ਦੁ.") is not doubled and stays.
// ── A hyphen, not an em-dash, and no "más" ─────────────────────────────────
//
// GSM-7 is the 7-bit alphabet a carrier bills 160 characters per segment in.
// One character outside it switches the WHOLE message to UCS-2, where a
// segment is 70 characters — so a single em-dash doubled the cost of every
// appointment reminder in all eight languages, and "más" tripled the Spanish
// booking confirmation. Measured: the reminder went 2 segments → 1 in en, fr,
// es, it, de and tl, and the Spanish confirmation 2 → 1.
//
// So the reminders use "-" and the Spanish opt-out line avoids its accent.
// Note which accents are safe: à ä å æ ç é è ì ñ ò ö ø ù ü ß ARE in GSM-7,
// which is why French "confirmé" and German "bestätigt" cost nothing extra —
// but á í ó ú, the em-dash, and curly quotes are NOT. Do not "tidy" these
// back to typographic punctuation; it is real money on every send.
//
// uk and pa are left exactly as their translators wrote them: Cyrillic and
// Gurmukhi are UCS-2 whatever the punctuation, so there is nothing to win.

const noDot = (s) => String(s ?? "").replace(/\.\s*$/, "");
const COPY = {
  en: {
    onMyWay: ({ company, worker, eta, phone }) =>
      `${company}: ${worker} is on the way${eta ? `, ETA ${eta}` : ""}.${phone ? ` To reschedule, call ${phone}.` : ""}`,
    reminder: ({ company, when, location }) =>
      `${company}: Reminder - your appointment is ${when}${location ? ` at ${location}` : ""}. Reply STOP to opt out.`,
    booking: ({ company, where, when, fee }) =>
      `${company}: You're booked. ${where}, ${when}.${fee ? ` ${fee}.` : ""} Reply STOP to opt out.`,
    moved: ({ company, where, when, link, phone }) =>
      `${company}: Your appointment has moved. ${where ? `${where}, ` : ""}${noDot(when)}.${link ? ` Change or cancel: ${link}` : phone ? ` Questions? Call ${phone}.` : ""} Reply STOP to opt out.`,
    cancelled: ({ company, where, when, phone }) =>
      `${company}: Your appointment is cancelled. ${where ? `${where}, ` : ""}${noDot(when)}.${phone ? ` To rebook, call ${phone}.` : ""} Reply STOP to opt out.`,
    quote: ({ company, name, link }) =>
      `${company}:${name ? ` Hi ${name}.` : ""} Your quote is ready. View & approve it online: ${link} Reply STOP to opt out.`,
    invoice: ({ company, name, link }) =>
      `${company}:${name ? ` Hi ${name}.` : ""} Your invoice is ready. View it and pay online: ${link} Reply STOP to opt out.`,
    leadFollowUp: ({ company, name, link, assignedTo, phone }) =>
      `${company}:${name ? ` Hi ${name}.` : ""} ${link ? `Book your estimate online: ${link}` : "We'd still like to quote your project."}${assignedTo ? ` ${assignedTo} will be in touch.` : ""}${phone ? ` Call ${phone} any time.` : ""} Reply STOP to opt out.`,
    quoteFollowUp: ({ company, name, number, link }) =>
      `${company}:${name ? ` Hi ${name}.` : ""} Your quote${number ? ` ${number}` : ""} is still open. View & approve it online: ${link} Reply STOP to opt out.`,
    changeOrderFollowUp: ({ company, name, number, link }) =>
      `${company}:${name ? ` Hi ${name}.` : ""} Change${number ? ` ${number}` : ""} to your job is waiting for your OK. Review & sign: ${link} Reply STOP to opt out.`,
  },
  fr: {
    onMyWay: ({ company, worker, eta, phone }) =>
      `${company} : ${worker} est en route${eta ? `, arrivée dans ${eta}` : ""}.${phone ? ` Pour reporter, appelez le ${phone}.` : ""}`,
    reminder: ({ company, when, location }) =>
      `${company} : Rappel - votre rendez-vous est ${when}${location ? ` au ${location}` : ""}. Répondez STOP pour ne plus recevoir.`,
    booking: ({ company, where, when, fee }) =>
      `${company} : Rendez-vous confirmé. ${where}, ${when}.${fee ? ` ${fee}.` : ""} Répondez STOP pour ne plus recevoir.`,
    moved: ({ company, where, when, link, phone }) =>
      `${company} : Votre rendez-vous a été déplacé. ${where ? `${where}, ` : ""}${noDot(when)}.${link ? ` Modifier ou annuler : ${link}` : phone ? ` Des questions ? Appelez le ${phone}.` : ""} Répondez STOP pour ne plus recevoir.`,
    cancelled: ({ company, where, when, phone }) =>
      `${company} : Votre rendez-vous est annulé. ${where ? `${where}, ` : ""}${noDot(when)}.${phone ? ` Pour reprendre rendez-vous, appelez le ${phone}.` : ""} Répondez STOP pour ne plus recevoir.`,
    quote: ({ company, name, link }) =>
      `${company} :${name ? ` Bonjour ${name}.` : ""} Votre soumission est prête. Consultez-la et approuvez-la en ligne : ${link} Répondez STOP pour ne plus recevoir.`,
    invoice: ({ company, name, link }) =>
      `${company} :${name ? ` Bonjour ${name}.` : ""} Votre facture est prête. Consultez-la et payez en ligne : ${link} Répondez STOP pour ne plus recevoir.`,
    leadFollowUp: ({ company, name, link, assignedTo, phone }) =>
      `${company} :${name ? ` Bonjour ${name}.` : ""} ${link ? `Prenez rendez-vous en ligne : ${link}` : "Nous aimerions toujours vous donner un prix."}${assignedTo ? ` ${assignedTo} vous contactera.` : ""}${phone ? ` Appelez le ${phone} quand vous voulez.` : ""} Répondez STOP pour ne plus recevoir.`,
    quoteFollowUp: ({ company, name, number, link }) =>
      `${company} :${name ? ` Bonjour ${name}.` : ""} Votre soumission${number ? ` ${number}` : ""} est toujours valide. Consultez-la et approuvez-la en ligne : ${link} Répondez STOP pour ne plus recevoir.`,
    changeOrderFollowUp: ({ company, name, number, link }) =>
      `${company} :${name ? ` Bonjour ${name}.` : ""} L'avenant${number ? ` ${number}` : ""} à vos travaux attend votre accord. À consulter et signer : ${link} Répondez STOP pour ne plus recevoir.`,
  },
  es: {
    onMyWay: ({ company, worker, eta, phone }) =>
      `${company}: ${worker} va en camino${eta ? `, llega en ${eta}` : ""}.${phone ? ` Para cambiar la hora, llame al ${phone}.` : ""}`,
    reminder: ({ company, when, location }) =>
      `${company}: Recordatorio - su cita es ${when}${location ? ` en ${location}` : ""}. Responda STOP para cancelar.`,
    booking: ({ company, where, when, fee }) =>
      `${company}: Cita confirmada. ${where}, ${when}.${fee ? ` ${fee}.` : ""} Responda STOP para cancelar.`,
    moved: ({ company, where, when, link, phone }) =>
      `${company}: Su cita ha cambiado. ${where ? `${where}, ` : ""}${noDot(when)}.${link ? ` Cambiar o cancelar: ${link}` : phone ? ` ¿Preguntas? Llame al ${phone}.` : ""} Responda STOP para cancelar.`,
    cancelled: ({ company, where, when, phone }) =>
      `${company}: Su cita ha sido cancelada. ${where ? `${where}, ` : ""}${noDot(when)}.${phone ? ` Para reservar de nuevo, llame al ${phone}.` : ""} Responda STOP para cancelar.`,
    quote: ({ company, name, link }) =>
      `${company}:${name ? ` Hola ${name}.` : ""} Su presupuesto está listo. Véalo y apruébelo en línea: ${link} Responda STOP para cancelar.`,
    invoice: ({ company, name, link }) =>
      `${company}:${name ? ` Hola ${name}.` : ""} Su factura está lista. Véala y pague en línea: ${link} Responda STOP para cancelar.`,
    leadFollowUp: ({ company, name, link, assignedTo, phone }) =>
      `${company}:${name ? ` Hola ${name}.` : ""} ${link ? `Agende su presupuesto en línea: ${link}` : "Seguimos interesados en darle un precio."}${assignedTo ? ` ${assignedTo} le contactará.` : ""}${phone ? ` Llame al ${phone} cuando quiera.` : ""} Responda STOP para cancelar.`,
    quoteFollowUp: ({ company, name, number, link }) =>
      `${company}:${name ? ` Hola ${name}.` : ""} Su presupuesto${number ? ` ${number}` : ""} sigue abierto. Véalo y apruébelo en línea: ${link} Responda STOP para cancelar.`,
    changeOrderFollowUp: ({ company, name, number, link }) =>
      `${company}:${name ? ` Hola ${name}.` : ""} El cambio${number ? ` ${number}` : ""} en su obra espera su visto bueno. Véalo y fírmelo: ${link} Responda STOP para cancelar.`,
  },
  uk: {
    onMyWay: ({ company, worker, eta, phone }) =>
      `${company}: ${worker} вже в дорозі${eta ? `, прибуття через ${eta}` : ""}.${phone ? ` Щоб перенести, телефонуйте ${phone}.` : ""}`,
    reminder: ({ company, when, location }) =>
      `${company}: Нагадування — ваш візит ${when}${location ? `, ${location}` : ""}. Відповідь STOP — щоб відписатися.`,
    booking: ({ company, where, when, fee }) =>
      `${company}: Запис підтверджено. ${where}, ${when}.${fee ? ` ${fee}.` : ""} Відповідь STOP — щоб відписатися.`,
    moved: ({ company, where, when, link, phone }) =>
      `${company}: Ваш запис перенесено. ${where ? `${where}, ` : ""}${noDot(when)}.${link ? ` Змінити або скасувати: ${link}` : phone ? ` Питання? Телефонуйте ${phone}.` : ""} Відповідь STOP — щоб відписатися.`,
    cancelled: ({ company, where, when, phone }) =>
      `${company}: Ваш запис скасовано. ${where ? `${where}, ` : ""}${noDot(when)}.${phone ? ` Щоб записатися знову, телефонуйте ${phone}.` : ""} Відповідь STOP — щоб відписатися.`,
    quote: ({ company, name, link }) =>
      `${company}:${name ? ` Вітаємо, ${name}.` : ""} Ваш кошторис готовий. Переглянути та підтвердити онлайн: ${link} Відповідь STOP — щоб відписатися.`,
    invoice: ({ company, name, link }) =>
      `${company}:${name ? ` Вітаємо, ${name}.` : ""} Ваш рахунок готовий. Переглянути та сплатити онлайн: ${link} Відповідь STOP — щоб відписатися.`,
    leadFollowUp: ({ company, name, link, assignedTo, phone }) =>
      `${company}:${name ? ` Вітаємо, ${name}.` : ""} ${link ? `Запишіться на оцінку онлайн: ${link}` : "Ми й далі готові назвати вам ціну."}${assignedTo ? ` ${assignedTo} зв'яжеться з вами.` : ""}${phone ? ` Телефонуйте ${phone} у будь-який час.` : ""} Відповідь STOP — щоб відписатися.`,
    quoteFollowUp: ({ company, name, number, link }) =>
      `${company}:${name ? ` Вітаємо, ${name}.` : ""} Ваш кошторис${number ? ` ${number}` : ""} ще чинний. Переглянути та підтвердити онлайн: ${link} Відповідь STOP — щоб відписатися.`,
    changeOrderFollowUp: ({ company, name, number, link }) =>
      `${company}:${name ? ` Вітаємо, ${name}.` : ""} Зміна${number ? ` ${number}` : ""} у ваших роботах чекає на вашу згоду. Переглянути й підписати: ${link} Відповідь STOP — щоб відписатися.`,
  },
  pa: {
    onMyWay: ({ company, worker, eta, phone }) =>
      `${company}: ${worker} ਰਾਹ ਵਿੱਚ ਹੈ${eta ? `, ${eta} ਵਿੱਚ ਪਹੁੰਚੇਗਾ` : ""}।${phone ? ` ਸਮਾਂ ਬਦਲਣ ਲਈ ${phone} 'ਤੇ ਕਾਲ ਕਰੋ।` : ""}`,
    reminder: ({ company, when, location }) =>
      `${company}: ਯਾਦ-ਦਹਾਨੀ — ਤੁਹਾਡੀ ਮੁਲਾਕਾਤ ${when}${location ? `, ${location}` : ""}। ਬੰਦ ਕਰਨ ਲਈ STOP ਲਿਖੋ।`,
    booking: ({ company, where, when, fee }) =>
      `${company}: ਬੁਕਿੰਗ ਪੱਕੀ। ${where}, ${when}।${fee ? ` ${fee}।` : ""} ਬੰਦ ਕਰਨ ਲਈ STOP ਲਿਖੋ।`,
    moved: ({ company, where, when, link, phone }) =>
      `${company}: ਤੁਹਾਡੀ ਮੁਲਾਕਾਤ ਦਾ ਸਮਾਂ ਬਦਲ ਗਿਆ ਹੈ। ${where ? `${where}, ` : ""}${when}।${link ? ` ਬਦਲਣ ਜਾਂ ਰੱਦ ਕਰਨ ਲਈ: ${link}` : phone ? ` ਸਵਾਲ ਹੈ? ${phone} 'ਤੇ ਕਾਲ ਕਰੋ।` : ""} ਬੰਦ ਕਰਨ ਲਈ STOP ਲਿਖੋ।`,
    cancelled: ({ company, where, when, phone }) =>
      `${company}: ਤੁਹਾਡੀ ਮੁਲਾਕਾਤ ਰੱਦ ਹੋ ਗਈ ਹੈ। ${where ? `${where}, ` : ""}${when}।${phone ? ` ਦੁਬਾਰਾ ਬੁੱਕ ਕਰਨ ਲਈ ${phone} 'ਤੇ ਕਾਲ ਕਰੋ।` : ""} ਬੰਦ ਕਰਨ ਲਈ STOP ਲਿਖੋ।`,
    quote: ({ company, name, link }) =>
      `${company}:${name ? ` ਸਤ ਸ੍ਰੀ ਅਕਾਲ ${name}।` : ""} ਤੁਹਾਡਾ ਹਵਾਲਾ ਤਿਆਰ ਹੈ। ਇਸਨੂੰ ਆਨਲਾਈਨ ਵੇਖੋ ਅਤੇ ਮਨਜ਼ੂਰ ਕਰੋ: ${link} ਬੰਦ ਕਰਨ ਲਈ STOP ਲਿਖੋ।`,
    invoice: ({ company, name, link }) =>
      `${company}:${name ? ` ਸਤ ਸ੍ਰੀ ਅਕਾਲ ${name}।` : ""} ਤੁਹਾਡਾ ਬਿੱਲ ਤਿਆਰ ਹੈ। ਇਸਨੂੰ ਵੇਖੋ ਅਤੇ ਆਨਲਾਈਨ ਭੁਗਤਾਨ ਕਰੋ: ${link} ਬੰਦ ਕਰਨ ਲਈ STOP ਲਿਖੋ।`,
    leadFollowUp: ({ company, name, link, assignedTo, phone }) =>
      `${company}:${name ? ` ਸਤ ਸ੍ਰੀ ਅਕਾਲ ${name}।` : ""} ${link ? `ਆਨਲਾਈਨ ਅਨੁਮਾਨ ਦਾ ਸਮਾਂ ਲਓ: ${link}` : "ਅਸੀਂ ਹਾਲੇ ਵੀ ਤੁਹਾਨੂੰ ਕੀਮਤ ਦੱਸਣਾ ਚਾਹੁੰਦੇ ਹਾਂ।"}${assignedTo ? ` ${assignedTo} ਤੁਹਾਡੇ ਨਾਲ ਸੰਪਰਕ ਕਰੇਗਾ।` : ""}${phone ? ` ਕਿਸੇ ਵੀ ਸਮੇਂ ${phone} 'ਤੇ ਕਾਲ ਕਰੋ।` : ""} ਬੰਦ ਕਰਨ ਲਈ STOP ਲਿਖੋ।`,
    quoteFollowUp: ({ company, name, number, link }) =>
      `${company}:${name ? ` ਸਤ ਸ੍ਰੀ ਅਕਾਲ ${name}।` : ""} ਤੁਹਾਡਾ ਹਵਾਲਾ${number ? ` ${number}` : ""} ਹਾਲੇ ਵੀ ਖੁੱਲ੍ਹਾ ਹੈ। ਇਸਨੂੰ ਆਨਲਾਈਨ ਵੇਖੋ ਅਤੇ ਮਨਜ਼ੂਰ ਕਰੋ: ${link} ਬੰਦ ਕਰਨ ਲਈ STOP ਲਿਖੋ।`,
    changeOrderFollowUp: ({ company, name, number, link }) =>
      `${company}:${name ? ` ਸਤ ਸ੍ਰੀ ਅਕਾਲ ${name}।` : ""} ਤੁਹਾਡੇ ਕੰਮ ਵਿੱਚ ਤਬਦੀਲੀ${number ? ` ${number}` : ""} ਤੁਹਾਡੀ ਮਨਜ਼ੂਰੀ ਦੀ ਉਡੀਕ ਵਿੱਚ ਹੈ। ਵੇਖੋ ਅਤੇ ਦਸਤਖਤ ਕਰੋ: ${link} ਬੰਦ ਕਰਨ ਲਈ STOP ਲਿਖੋ।`,
  },
  tl: {
    onMyWay: ({ company, worker, eta, phone }) =>
      `${company}: Papunta na si ${worker}${eta ? `, darating sa loob ng ${eta}` : ""}.${phone ? ` Para ilipat ang oras, tumawag sa ${phone}.` : ""}`,
    reminder: ({ company, when, location }) =>
      `${company}: Paalala - ang appointment mo ay ${when}${location ? ` sa ${location}` : ""}. Mag-reply ng STOP para huminto.`,
    booking: ({ company, where, when, fee }) =>
      `${company}: Naka-book ka. ${where}, ${when}.${fee ? ` ${fee}.` : ""} Mag-reply ng STOP para huminto.`,
    moved: ({ company, where, when, link, phone }) =>
      `${company}: Nailipat ang appointment mo. ${where ? `${where}, ` : ""}${noDot(when)}.${link ? ` Baguhin o kanselahin: ${link}` : phone ? ` May tanong? Tumawag sa ${phone}.` : ""} Mag-reply ng STOP para huminto.`,
    cancelled: ({ company, where, when, phone }) =>
      `${company}: Kinansela ang appointment mo. ${where ? `${where}, ` : ""}${noDot(when)}.${phone ? ` Para mag-book ulit, tumawag sa ${phone}.` : ""} Mag-reply ng STOP para huminto.`,
    quote: ({ company, name, link }) =>
      `${company}:${name ? ` Kumusta ${name}.` : ""} Ready na ang quote mo. Tingnan at aprubahan online: ${link} Mag-reply ng STOP para huminto.`,
    invoice: ({ company, name, link }) =>
      `${company}:${name ? ` Kumusta ${name}.` : ""} Ready na ang invoice mo. Tingnan at magbayad online: ${link} Mag-reply ng STOP para huminto.`,
    leadFollowUp: ({ company, name, link, assignedTo, phone }) =>
      `${company}:${name ? ` Kumusta ${name}.` : ""} ${link ? `Mag-book ng estimate online: ${link}` : "Gusto pa rin naming bigyan kayo ng presyo."}${assignedTo ? ` Makikipag-ugnayan si ${assignedTo}.` : ""}${phone ? ` Tumawag sa ${phone} anumang oras.` : ""} Mag-reply ng STOP para huminto.`,
    quoteFollowUp: ({ company, name, number, link }) =>
      `${company}:${name ? ` Kumusta ${name}.` : ""} Bukas pa ang quote mo${number ? ` (${number})` : ""}. Tingnan at aprubahan online: ${link} Mag-reply ng STOP para huminto.`,
    changeOrderFollowUp: ({ company, name, number, link }) =>
      `${company}:${name ? ` Kumusta ${name}.` : ""} Hinihintay ang pag-OK mo sa pagbabago${number ? ` (${number})` : ""} sa trabaho mo. Tingnan at pirmahan: ${link} Mag-reply ng STOP para huminto.`,
  },
  de: {
    onMyWay: ({ company, worker, eta, phone }) =>
      `${company}: ${worker} ist unterwegs${eta ? `, Ankunft in ${eta}` : ""}.${phone ? ` Zum Umbuchen rufen Sie ${phone} an.` : ""}`,
    reminder: ({ company, when, location }) =>
      `${company}: Erinnerung - Ihr Termin ist ${when}${location ? ` in ${location}` : ""}. Antworten Sie STOP zum Abmelden.`,
    booking: ({ company, where, when, fee }) =>
      `${company}: Termin bestätigt. ${where}, ${when}.${fee ? ` ${fee}.` : ""} Antworten Sie STOP zum Abmelden.`,
    moved: ({ company, where, when, link, phone }) =>
      `${company}: Ihr Termin wurde verschoben. ${where ? `${where}, ` : ""}${noDot(when)}.${link ? ` Ändern oder absagen: ${link}` : phone ? ` Fragen? Rufen Sie ${phone} an.` : ""} Antworten Sie STOP zum Abmelden.`,
    cancelled: ({ company, where, when, phone }) =>
      `${company}: Ihr Termin wurde abgesagt. ${where ? `${where}, ` : ""}${noDot(when)}.${phone ? ` Für einen neuen Termin rufen Sie ${phone} an.` : ""} Antworten Sie STOP zum Abmelden.`,
    quote: ({ company, name, link }) =>
      `${company}:${name ? ` Hallo ${name}.` : ""} Ihr Angebot ist fertig. Online ansehen und annehmen: ${link} Antworten Sie STOP zum Abmelden.`,
    invoice: ({ company, name, link }) =>
      `${company}:${name ? ` Hallo ${name}.` : ""} Ihre Rechnung ist fertig. Online ansehen und bezahlen: ${link} Antworten Sie STOP zum Abmelden.`,
    leadFollowUp: ({ company, name, link, assignedTo, phone }) =>
      `${company}:${name ? ` Hallo ${name}.` : ""} ${link ? `Termin online buchen: ${link}` : "Wir würden Ihnen gerne noch einen Preis nennen."}${assignedTo ? ` ${assignedTo} meldet sich bei Ihnen.` : ""}${phone ? ` Rufen Sie jederzeit ${phone} an.` : ""} Antworten Sie STOP zum Abmelden.`,
    quoteFollowUp: ({ company, name, number, link }) =>
      `${company}:${name ? ` Hallo ${name}.` : ""} Ihr Angebot${number ? ` ${number}` : ""} ist noch offen. Online ansehen und annehmen: ${link} Antworten Sie STOP zum Abmelden.`,
    changeOrderFollowUp: ({ company, name, number, link }) =>
      `${company}:${name ? ` Hallo ${name}.` : ""} Die Änderung${number ? ` ${number}` : ""} an Ihrem Auftrag wartet auf Ihre Freigabe. Ansehen und unterschreiben: ${link} Antworten Sie STOP zum Abmelden.`,
  },
  // ── Chinese, cut on words ────────────────────────────────────────────────
  //
  // 您 throughout, never 你 — the register lib/i18n/emailCopy.js and
  // lib/i18n/documentLabels.js set for a homeowner. 报价单, 账单 (never 发票,
  // the fapiao a contractor cannot issue), 变更单, 批准 — so the office reads
  // the same word in its alert that the client read in the text.
  //
  // STOP stays the Latin keyword in every language, for the reason above: the
  // inbound handler listens for that word and a localised one is a word it
  // cannot hear. 回复 STOP 退订。is the wording lib/i18n/clientAlertCopy.js
  // already uses, so the opt-out instruction reads identically everywhere.
  //
  // 。and ， carry their own trailing space inside the glyph, so no clause here
  // opens with a real space — "。 回复" would be a visible gap. The one space
  // that IS deliberate follows a url, keeping the link from running into the
  // next character where a phone's autolinker might swallow it.
  //
  // Verbs with an aspect marker carry the length budget: 已出发 for "is on the
  // way", 已出 for "is ready", 已取消 for "is cancelled" — two or three
  // characters where English needs three or four words. Measured against the
  // other eight: the reminder is 61 characters in zh against 98 in Punjabi and
  // 100 in Ukrainian, the two other UCS-2 languages, and the five client texts
  // together cost 11 segments against their 17.
  //
  // A careful plain translation, not a native speaker's review.
  zh: {
    onMyWay: ({ company, worker, eta, phone }) =>
      `${company}：${worker} 已出发${eta ? `，约 ${eta} 后到达` : ""}。${phone ? `如需改约请致电 ${phone}。` : ""}`,
    reminder: ({ company, when, location }) =>
      `${company}：提醒您，您的预约时间为 ${when}${location ? `，地点 ${location}` : ""}。回复 STOP 退订。`,
    booking: ({ company, where, when, fee }) =>
      `${company}：预约已确认。${where}，${when}。${fee ? `${fee}。` : ""}回复 STOP 退订。`,
    moved: ({ company, where, when, link, phone }) =>
      `${company}：您的预约已改时间。${where ? `${where}，` : ""}${noDot(when)}。${link ? `更改或取消：${link} ` : phone ? `有问题请致电 ${phone}。` : ""}回复 STOP 退订。`,
    cancelled: ({ company, where, when, phone }) =>
      `${company}：您的预约已取消。${where ? `${where}，` : ""}${noDot(when)}。${phone ? `如需重约请致电 ${phone}。` : ""}回复 STOP 退订。`,
    quote: ({ company, name, link }) =>
      `${company}：${name ? `${name}，您好。` : ""}您的报价单已出。在线查看并批准：${link} 回复 STOP 退订。`,
    invoice: ({ company, name, link }) =>
      `${company}：${name ? `${name}，您好。` : ""}您的账单已出。在线查看并付款：${link} 回复 STOP 退订。`,
    leadFollowUp: ({ company, name, link, assignedTo, phone }) =>
      `${company}：${name ? `${name}，您好。` : ""}${link ? `在线预约上门估价：${link} ` : "我们仍很乐意为您报价。"}${assignedTo ? `${assignedTo} 会与您联系。` : ""}${phone ? `也可随时致电 ${phone}。` : ""}回复 STOP 退订。`,
    quoteFollowUp: ({ company, name, number, link }) =>
      `${company}：${name ? `${name}，您好。` : ""}您的报价单${number ? ` ${number} ` : ""}仍然有效。在线查看并批准：${link} 回复 STOP 退订。`,
    changeOrderFollowUp: ({ company, name, number, link }) =>
      `${company}：${name ? `${name}，您好。` : ""}您工程的变更单${number ? ` ${number} ` : ""}正在等待您确认。查看并签名：${link} 回复 STOP 退订。`,
  },
  // ── Korean, cut on words and on particles ────────────────────────────────
  //
  // Hangul is UCS-2 for the carrier, so a segment is 70 characters rather than
  // 160 and there is nothing to win by avoiding punctuation — zh's reasoning,
  // and uk's and pa's. What is left is cutting WORDS, so these are shorter
  // than a literal translation: 출발했습니다 for "is on the way", 준비되었습니다
  // for "is ready", 취소되었습니다 for "is cancelled", and the subject particle
  // dropped wherever a Korean text message would drop it.
  //
  // The second cut is particles, and it is not only length. Korean 로/으로 and
  // 가/이 pick their form from the sound before them, and the values here are
  // phone numbers, quote numbers and urls whose last sound nothing can know —
  // "${phone}로" is wrong whenever the last digit is 1, 7 or 8. So every tail
  // that would need one is a labelled fragment instead: 「일정 변경 문의: 819…」
  // rather than 「819…로 연락 주세요」. Shorter as well, which is the whole
  // budget argument, and the same decision lib/payments/offlineMethods.js's ko
  // block makes for the invoice.
  //
  // 님 after a name is the exception that always works: it attaches to any
  // sound, Latin names included, so the greeting keeps a polite form the other
  // languages get from a fixed word.
  //
  // 견적서, 청구서 (never 세금계산서, the state tax invoice a contractor cannot
  // issue), 변경 주문서, 승인 — the words the office reads in its own alert, so
  // the client and the staff name the same thing.
  //
  // STOP stays the Latin keyword, for the reason at the top of the file: the
  // inbound handler listens for that word and a Korean one is a word it cannot
  // hear. 「수신 거부는 STOP 회신.」 is the shortest opt-out that still says
  // which word to send.
  //
  // A careful plain translation, not a native speaker's review.
  ko: {
    onMyWay: ({ company, worker, eta, phone }) =>
      `${company}: ${worker} 출발했습니다${eta ? `, ${eta} 후 도착 예정` : ""}.${phone ? ` 일정 변경 문의: ${phone}` : ""}`,
    reminder: ({ company, when, location }) =>
      `${company}: 예약 안내 - ${when}${location ? `, ${location}` : ""}. 수신 거부는 STOP 회신.`,
    booking: ({ company, where, when, fee }) =>
      `${company}: 예약 확정. ${where}, ${when}.${fee ? ` ${fee}.` : ""} 수신 거부는 STOP 회신.`,
    moved: ({ company, where, when, link, phone }) =>
      `${company}: 예약 시간이 변경되었습니다. ${where ? `${where}, ` : ""}${noDot(when)}.${link ? ` 변경 또는 취소: ${link}` : phone ? ` 문의: ${phone}` : ""} 수신 거부는 STOP 회신.`,
    cancelled: ({ company, where, when, phone }) =>
      `${company}: 예약이 취소되었습니다. ${where ? `${where}, ` : ""}${noDot(when)}.${phone ? ` 재예약 문의: ${phone}` : ""} 수신 거부는 STOP 회신.`,
    quote: ({ company, name, link }) =>
      `${company}:${name ? ` ${name}님, 안녕하세요.` : ""} 견적서가 준비되었습니다. 온라인 확인 및 승인: ${link} 수신 거부는 STOP 회신.`,
    invoice: ({ company, name, link }) =>
      `${company}:${name ? ` ${name}님, 안녕하세요.` : ""} 청구서가 준비되었습니다. 온라인 확인 및 결제: ${link} 수신 거부는 STOP 회신.`,
    leadFollowUp: ({ company, name, link, assignedTo, phone }) =>
      `${company}:${name ? ` ${name}님, 안녕하세요.` : ""} ${link ? `방문 견적 온라인 예약: ${link}` : "아직 견적을 드릴 수 있습니다."}${assignedTo ? ` ${assignedTo}님이 연락드립니다.` : ""}${phone ? ` 문의: ${phone}` : ""} 수신 거부는 STOP 회신.`,
    quoteFollowUp: ({ company, name, number, link }) =>
      `${company}:${name ? ` ${name}님, 안녕하세요.` : ""} 견적서${number ? ` ${number}` : ""} 아직 유효합니다. 온라인 확인 및 승인: ${link} 수신 거부는 STOP 회신.`,
    changeOrderFollowUp: ({ company, name, number, link }) =>
      `${company}:${name ? ` ${name}님, 안녕하세요.` : ""} 변경 주문서${number ? ` ${number}` : ""} 서명을 기다리고 있습니다. 확인 및 서명: ${link} 수신 거부는 STOP 회신.`,
  },
  // ── Russian ───────────────────────────────────────────────────────────────
  //
  // Cyrillic is UCS-2 whatever the punctuation, so there is nothing to win by
  // avoiding an em-dash or an accent here — the same reason the header gives
  // for leaving uk and pa alone. What there IS to win is WORDS: a UCS-2
  // segment is 70 characters, so every one of these is shorter than a literal
  // translation of the English would be, and the two long ones (leadFollowUp,
  // changeOrderFollowUp) were cut until they fit the check's 320-character
  // budget with a real share link in them.
  //
  // Вы throughout, the register every other client-facing Russian surface uses.
  // Terms match the document catalogue so one client reads one vocabulary:
  // смета for the quote, счёт for the invoice, визит for the appointment,
  // заказ for the job. «Ответьте STOP» keeps the English keyword, because the
  // inbound handler listens for STOP and a Russian word would be one it does
  // not hear — see the note above this table.
  //
  // The name is vocative-less: Russian greets with «Здравствуйте, Иван.» and
  // the client's name goes in the nominative exactly as it is stored, so no
  // declension is required of a name the software cannot decline.
  ru: {
    onMyWay: ({ company, worker, eta, phone }) =>
      `${company}: ${worker} уже в пути${eta ? `, будет через ${eta}` : ""}.${phone ? ` Чтобы перенести, позвоните ${phone}.` : ""}`,
    reminder: ({ company, when, location }) =>
      `${company}: Напоминание — ваш визит ${when}${location ? `, ${location}` : ""}. Ответьте STOP, чтобы отписаться.`,
    booking: ({ company, where, when, fee }) =>
      `${company}: Запись подтверждена. ${where}, ${when}.${fee ? ` ${fee}.` : ""} Ответьте STOP, чтобы отписаться.`,
    moved: ({ company, where, when, link, phone }) =>
      `${company}: Ваш визит перенесён. ${where ? `${where}, ` : ""}${noDot(when)}.${link ? ` Изменить или отменить: ${link}` : phone ? ` Вопросы? Позвоните ${phone}.` : ""} Ответьте STOP, чтобы отписаться.`,
    cancelled: ({ company, where, when, phone }) =>
      `${company}: Ваш визит отменён. ${where ? `${where}, ` : ""}${noDot(when)}.${phone ? ` Чтобы записаться снова, позвоните ${phone}.` : ""} Ответьте STOP, чтобы отписаться.`,
    quote: ({ company, name, link }) =>
      `${company}:${name ? ` Здравствуйте, ${name}.` : ""} Ваша смета готова. Посмотреть и подтвердить онлайн: ${link} Ответьте STOP, чтобы отписаться.`,
    invoice: ({ company, name, link }) =>
      `${company}:${name ? ` Здравствуйте, ${name}.` : ""} Ваш счёт готов. Посмотреть и оплатить онлайн: ${link} Ответьте STOP, чтобы отписаться.`,
    leadFollowUp: ({ company, name, link, assignedTo, phone }) =>
      `${company}:${name ? ` Здравствуйте, ${name}.` : ""} ${link ? `Запишитесь на оценку онлайн: ${link}` : "Мы по-прежнему готовы назвать вам цену."}${assignedTo ? ` ${assignedTo} свяжется с вами.` : ""}${phone ? ` Звоните ${phone} в любое время.` : ""} Ответьте STOP, чтобы отписаться.`,
    quoteFollowUp: ({ company, name, number, link }) =>
      `${company}:${name ? ` Здравствуйте, ${name}.` : ""} Ваша смета${number ? ` ${number}` : ""} ещё в силе. Посмотреть и подтвердить онлайн: ${link} Ответьте STOP, чтобы отписаться.`,
    changeOrderFollowUp: ({ company, name, number, link }) =>
      `${company}:${name ? ` Здравствуйте, ${name}.` : ""} Изменение${number ? ` ${number}` : ""} по вашему заказу ждёт согласия. Посмотреть и подписать: ${link} Ответьте STOP, чтобы отписаться.`,
  },
  it: {
    onMyWay: ({ company, worker, eta, phone }) =>
      `${company}: ${worker} sta arrivando${eta ? `, tra ${eta}` : ""}.${phone ? ` Per spostare l'appuntamento, chiami il ${phone}.` : ""}`,
    reminder: ({ company, when, location }) =>
      `${company}: Promemoria - il suo appuntamento è ${when}${location ? ` in ${location}` : ""}. Risponda STOP per non ricevere più.`,
    booking: ({ company, where, when, fee }) =>
      `${company}: Appuntamento confermato. ${where}, ${when}.${fee ? ` ${fee}.` : ""} Risponda STOP per non ricevere più.`,
    moved: ({ company, where, when, link, phone }) =>
      `${company}: Il suo appuntamento è stato spostato. ${where ? `${where}, ` : ""}${noDot(when)}.${link ? ` Per modificarlo o annullarlo: ${link}` : phone ? ` Domande? Chiami il ${phone}.` : ""} Risponda STOP per non ricevere più.`,
    cancelled: ({ company, where, when, phone }) =>
      `${company}: Il suo appuntamento è stato annullato. ${where ? `${where}, ` : ""}${noDot(when)}.${phone ? ` Per fissarne un altro, chiami il ${phone}.` : ""} Risponda STOP per non ricevere più.`,
    quote: ({ company, name, link }) =>
      `${company}:${name ? ` Salve ${name}.` : ""} Il suo preventivo è pronto. Lo visualizzi e lo approvi online: ${link} Risponda STOP per non ricevere più.`,
    invoice: ({ company, name, link }) =>
      `${company}:${name ? ` Salve ${name}.` : ""} La sua fattura è pronta. La visualizzi e la paghi online: ${link} Risponda STOP per non ricevere più.`,
    leadFollowUp: ({ company, name, link, assignedTo, phone }) =>
      `${company}:${name ? ` Salve ${name}.` : ""} ${link ? `Prenoti il preventivo online: ${link}` : "Saremmo ancora felici di darle un prezzo."}${assignedTo ? ` ${assignedTo} la contatterà.` : ""}${phone ? ` Chiami il ${phone} quando vuole.` : ""} Risponda STOP per non ricevere più.`,
    quoteFollowUp: ({ company, name, number, link }) =>
      `${company}:${name ? ` Salve ${name}.` : ""} Il suo preventivo${number ? ` ${number}` : ""} è ancora valido. Lo visualizzi e lo approvi online: ${link} Risponda STOP per non ricevere più.`,
    changeOrderFollowUp: ({ company, name, number, link }) =>
      `${company}:${name ? ` Salve ${name}.` : ""} La variante${number ? ` ${number}` : ""} al suo lavoro attende la sua conferma. La veda e la firmi: ${link} Risponda STOP per non ricevere più.`,
  },
};

/** The catalogue, read-only, for the check script to walk every language. */
export const SMS_COPY = Object.freeze(COPY);

/**
 * ── Why the tail names a phone number and not "reply" ────────────────────
 *
 * This ended "Reply if you need to reschedule" in every language, and no
 * reply is ever read: app/api/sms/inbound listens for STOP/START keywords and
 * acknowledges everything else with an empty 200. A homeowner who replied
 * "can we do 3 instead?" was talking to nobody. The sentence now points at
 * the company's phone — a person who will answer — and is dropped entirely
 * when the company has none on file, rather than inventing a channel.
 * (A job visit has no self-serve link to point at: manage tokens belong to
 * bookings made through the booking page, not to crew visits on a job.)
 */
export function onMyWayText({ companyName, workerName, eta, phone, language = "en" }) {
  return COPY[pick(language)].onMyWay({ company: companyName, worker: workerName, eta, phone });
}

/**
 * @param when         the time already formatted (the settings preview passes a
 *                     sample); otherwise it is built from scheduledAt.
 */
export function appointmentReminderText({
  companyName,
  scheduledAt,
  when,
  location,
  language = "en",
  timezone,
}) {
  const at = when || formatWhen(scheduledAt, { language, timezone });
  return COPY[pick(language)].reminder({ company: companyName, when: at, location });
}

/**
 * The text a client gets the moment they book, when the company has switched
 * it on (Company.bookingSmsConfirmation) and they gave a phone.
 *
 * @param where  what was booked and where, in the reader's language — the
 *               same line the letter carries, from lib/booking/bookingModes.js
 *               bookingModeLine(): "On-site visit at 12 Elm St", "Phone call —
 *               we'll ring 819-238-7263". The service name deliberately isn't
 *               in the built-in wording: "Consultation with Daniel" told the
 *               owner nothing about which kind, and the segment budget is
 *               better spent on the line that does. It stays available as a
 *               token for a company that wants it.
 */
export function bookingConfirmationText({
  companyName,
  where,
  startTime,
  when,
  // "$49 paid" / "No charge" (lib/booking/bookingModes.js bookingFeeLine);
  // omitted, the sentence is dropped rather than left as a hole.
  fee = null,
  language = "en",
  timezone,
}) {
  const at = when || formatWhen(startTime, { language, timezone });
  return COPY[pick(language)].booking({ company: companyName, where, when: at, fee: fee || null });
}

/**
 * The text a client gets when their appointment or visit is MOVED — by the
 * office (EntryActions → the appointment or job-visit PATCH) or by the
 * client through their own manage link. Sent through lib/schedule/
 * changeText.js behind the same switch, phone and opt-out gates as the
 * confirmation.
 *
 * @param where  the same mode line the confirmation carries, or null for a
 *               row with no booking and no address — the clause is dropped
 *               rather than padded with an invented "address to be
 *               confirmed" (a hand-booked appointment with no location said
 *               nothing about one).
 * @param link   the client's manage link, only when the row has one (a
 *               booking made on the booking page). Without it the tail
 *               points at the company's phone, and without that it is
 *               dropped: replies to these texts are never read (see
 *               onMyWayText), so "reply to change" would be a dead channel.
 */
export function bookingMovedText({ companyName, where = null, startTime, when, link = null, phone = null, language = "en", timezone }) {
  const at = when || formatWhen(startTime, { language, timezone });
  return COPY[pick(language)].moved({ company: companyName, where: where || null, when: at, link: link || null, phone: phone || null });
}

/**
 * The text a client gets when their appointment or visit is CANCELLED. `when`
 * is the time that was called off, so the client can tell which one. No
 * refund sentence: whether a fee comes back is decided on the payment and
 * said in the letter, where there is room to say it honestly.
 */
export function bookingCancelledText({ companyName, where = null, startTime, when, phone = null, language = "en", timezone }) {
  const at = when || formatWhen(startTime, { language, timezone });
  return COPY[pick(language)].cancelled({ company: companyName, where: where || null, when: at, phone: phone || null });
}

/**
 * The text that carries the QUOTE's own link — sent beside the covering
 * email by app/api/quotes/[id]/send (through lib/sms/documentText.js) when
 * the client gave a phone.
 *
 * The owner, 2026-11-02: "send right now it sends only an email but it should
 * also send the quote link via text... something short, like Hi __, here is
 * your free quote from ... you can open it via the link... review and approve
 * online... in the languages from the client like the emails."
 *
 * "Free" is deliberately NOT in the built-in wording: whether an estimate is
 * free is the company's claim to make, not FieldQuo's to assert on their
 * behalf, and a flooring installer who charges for measuring would be made to
 * promise otherwise. It is one edit away on Settings › Messages, where the
 * {name}, {number} and {link} tokens are offered.
 *
 * `link` is the SAME url the covering email's button carries — /q/<token>,
 * the page that takes the approval. A second link to the same document is a
 * second thing to keep working.
 *
 * @param name  the client's first name, or null — the greeting is dropped
 *              rather than left as "Hi ." for a client filed under a company
 *              name with no person on it.
 */
export function quoteLinkText({ companyName, name = null, quoteUrl, language = "en" }) {
  return COPY[pick(language)].quote({ company: companyName, name: name || null, link: quoteUrl });
}

/**
 * The same for an INVOICE — "the invoice should be the same" (owner, same
 * message). `invoiceUrl` is the email's own deep link, stage query and all,
 * so the Pay button asks for the figure the email asked for.
 *
 * No amount in the built-in wording. A text goes to a phone that may be
 * read by somebody else, or kept after the number changes hands, and the
 * figure is one tap away behind the link; {amount} is available as a token
 * for a company that decides otherwise.
 */
export function invoiceLinkText({ companyName, name = null, invoiceUrl, language = "en" }) {
  return COPY[pick(language)].invoice({ company: companyName, name: name || null, link: invoiceUrl });
}

/**
 * The text that chases an ENQUIRY nobody has answered — the lead_no_response
 * trigger, sent by app/api/cron/follow-ups through lib/sms/followUpText.js
 * when the rule's channel is "sms" and the company switched follow-up texts on.
 *
 * ── What it does NOT say ─────────────────────────────────────────────────
 *
 * It does not invite a reply. app/api/sms/inbound is not a client inbox —
 * it reads STOP and START and acknowledges everything else with an empty 200
 * — so "reply and we'll book you in" would be a homeowner talking to nobody,
 * the exact defect onMyWayText's own comment records.
 *
 * It does not promise a price, a date or a free estimate. Whether measuring
 * is free is the company's claim to make — the same reasoning quoteLinkText
 * gives for leaving "free" out — and all of it is one edit away on
 * Settings › Messages.
 *
 * ── Rewritten 2026-11-03, link first ────────────────────────────────────
 *
 * The owner: "if the company has the self booking page enabled they should
 * have a link to create their own appointment if needed.. something that
 * makes it easy for them but also to let them know that someone from the
 * company (include the company's phone number) and the name of the person
 * that was assigned to that lead should be contacting them."
 *
 * So the ACTION leads and the reassurance follows: book yourself, then who
 * will ring you, then the number to ring. The first version of this opened
 * with "we haven't been able to reach you", which is a complaint about the
 * homeowner where the point is to make one thing easy.
 *
 * ── What is NOT in it, and the reason it is NOT cost ────────────────────
 *
 * The SERVICE and the pre-quote VIDEO are both still tokens, and neither is
 * in the built-in wording. The first draft of this comment said they were
 * dropped to protect the segment budget. That was a guess, and measuring it
 * (scripts/check-lead-chase.mjs, which prints the table) showed it was
 * false: appending the video url costs ZERO extra segments in all eight
 * languages, because the message already sits mid-segment with headroom.
 *
 * The real reason is that a text has one thing to tap. "Book your estimate"
 * and "watch this first" in the same 4-segment Punjabi message is a choice
 * put to somebody standing in a driveway, and the one FieldQuo wants them to
 * make is the booking. So the video is the button on the enquiry EMAIL,
 * which has room to offer both in order, and a token here for a company that
 * decides otherwise — at no extra cost, which the check prints so that
 * decision can be made on the number.
 *
 * @param link       the company's /book/<slug> page (lib/booking/
 *                   selfBookingLink.js), or null. Null is the only shape
 *                   where this text has no action in it, which is why the
 *                   send path refuses it rather than sending the short
 *                   version — see LEAD_TEXT_REQUIRES_BOOKING.
 * @param assignedTo the first name of the person the lead is assigned to
 *                   (LeadRequest.assignedToId), or null. Null drops the
 *                   sentence ENTIRELY: 28 of 99 leads on the live tenant have
 *                   no assignee, and "someone will be in touch" on an
 *                   unassigned lead is a promise nothing in the software
 *                   keeps. Padding absent data is the fifth failure class in
 *                   AGENTS.md and this is the expensive version of it.
 * @param phone      the company's own number, dropped when blank rather than
 *                   inviting a reply: app/api/sms/inbound is not a client
 *                   inbox, so "reply to us" is a dead channel.
 */
export function leadFollowUpText({ companyName, name = null, link = null, assignedTo = null, phone = null, language = "en" }) {
  return COPY[pick(language)].leadFollowUp({
    company: companyName,
    name: name || null,
    link: link || null,
    assignedTo: assignedTo || null,
    phone: phone || null,
  });
}

/**
 * The same for a QUOTE nobody has answered — the quote_no_response trigger.
 *
 * `link` is the quote's own /q/<token> page, the one the covering email's
 * button carries and the one that takes the approval. Not a second link: one
 * per document, or there are two things to keep working.
 *
 * No amount, for the reason invoiceLinkText gives — a phone is read by
 * whoever holds it — and no "last chance" or expiry claim: the quote's
 * validUntil is on the quote, and a text asserting a deadline the document
 * does not carry is a text the company would have to honour.
 */
export function quoteFollowUpText({ companyName, name = null, number = null, quoteUrl, language = "en" }) {
  return COPY[pick(language)].quoteFollowUp({
    company: companyName,
    name: name || null,
    number: number || null,
    link: quoteUrl,
  });
}

/**
 * The same for a CHANGE ORDER sent for signature and still unsigned — the
 * change_order_no_response trigger.
 *
 * `link` is the change order's own /co/<token> addendum page, built by
 * changeOrderPublicUrl (lib/jobs/changeOrderAddendum.js) — the SAME
 * expression the first send texts and the covering email's button carries.
 * Not the quote's /q/ page: the thing being asked for is a signature on the
 * change, and a text that opens the original quote would be asking the
 * homeowner to approve something they already approved.
 *
 * `number` is "CO-1", from changeOrderLabel, so the text names the same
 * reference as the addendum and the job page.
 *
 * No amount, for the reason quoteFollowUpText gives above: a phone is read
 * by whoever holds it, and the figure is one tap behind the link. It also
 * keeps every language inside two segments' worth with a 43-character share
 * token in the url.
 */
export function changeOrderFollowUpText({ companyName, name = null, number = null, changeOrderUrl, language = "en" }) {
  return COPY[pick(language)].changeOrderFollowUp({
    company: companyName,
    name: name || null,
    number: number || null,
    link: changeOrderUrl,
  });
}

// ── Not wired to send ───────────────────────────────────────────────────────
//
// Nothing calls these two. They are kept in English and out of the
// catalogue on purpose: translating a message nobody sends is work that rots,
// and adding them to the catalogue would make the check script assert
// wording for a path that does not exist. When a send path is built, move
// them up — as quoteReadyText was on 2026-11-02, becoming quoteLinkText
// above when the quote send grew a text.
export function invoiceOverdueText({ companyName, invoiceNumber, amount, payUrl }) {
  return `${companyName}: Invoice ${invoiceNumber} ($${amount}) is overdue. Pay online: ${payUrl}`;
}

export function jobCompleteText({ companyName, invoiceUrl }) {
  return `${companyName}: Your job is complete! Your invoice is ready — ${invoiceUrl}`;
}
