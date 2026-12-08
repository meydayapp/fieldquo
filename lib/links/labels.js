// lib/links/labels.js
//
// Default button wording for the bio-link page, in the company's own language.
//
// ── Why this table is so short ──────────────────────────────────────────────
//
// Four of the labels this page needs — "Get a quote", "Book a visit", "Call",
// "Get in touch" — already exist, reviewed, in six languages in
// lib/site/siteCopy.js, because the tenant website needs the same words. They
// are read from there rather than restated here: a second copy of a translated
// string is the copy that rots, and it rots silently because nobody reads the
// language they don't speak.
//
// What follows is only the wording siteCopy has no key for.
//
// ── Honesty about the coverage ──────────────────────────────────────────────
//
// Every language siteCopy carries is filled in here, which is the only state
// that makes sense: this table exists BECAUSE siteCopy has no key for these
// strings, so a language covered there and blank here produces exactly the
// half-translated page both files were written to prevent — four buttons in
// Punjabi and "Leave a review" in English, on the same bio-link page.
//
// The three `group*` entries are section headings (see linkGroupLabels in
// ./candidates.js). Only three of the five headings live here: "Book" and
// "Contact" are siteCopy's navBook/navContact, for the reason at the top of
// this file.
//
// pa and tl used to fall back to English here, correctly, because they had no
// reviewed copy anywhere in the product. They do now; so do de and it, which
// are complete in the document tables and waiting on app/i18n/languages.js.
// `linkLabels` filters through isSupported(), so a language that is ready but
// not yet offered stays inert rather than appearing early.
//
// zh joined the offered languages on 2026-12-07 and siteCopy carries it, so
// leaving it blank here is exactly the half-translated page described above —
// four buttons in Chinese and "Leave a review" in English.

import { DEFAULT_LANGUAGE, isSupported } from "@/app/i18n/languages";

const EXTRA = {
  en: {
    instantEstimate: "Get an instant price",
    kitchenDesign: "Design your kitchen",
    website: "Visit our website",
    whatsapp: "Message on WhatsApp",
    email: "Email us",
    review: "Leave a review",
    groupPrice: "Get a price",
    groupFollow: "Follow us",
    groupMore: "More",
  },
  fr: {
    instantEstimate: "Obtenir un prix instantané",
    kitchenDesign: "Concevez votre cuisine",
    website: "Voir notre site web",
    whatsapp: "Écrire sur WhatsApp",
    email: "Nous écrire",
    review: "Laisser un avis",
    groupPrice: "Obtenir un prix",
    groupFollow: "Suivez-nous",
    groupMore: "Plus",
  },
  es: {
    instantEstimate: "Obtener un precio al instante",
    kitchenDesign: "Diseña tu cocina",
    website: "Visita nuestro sitio web",
    whatsapp: "Escríbenos por WhatsApp",
    email: "Envíanos un correo",
    review: "Deja una reseña",
    groupPrice: "Obtener un precio",
    groupFollow: "Síguenos",
    groupMore: "Más",
  },
  uk: {
    instantEstimate: "Дізнатися ціну одразу",
    kitchenDesign: "Спроєктуйте свою кухню",
    website: "Наш вебсайт",
    whatsapp: "Написати у WhatsApp",
    email: "Написати нам",
    review: "Залишити відгук",
    groupPrice: "Дізнатися ціну",
    groupFollow: "Підписуйтесь",
    groupMore: "Більше",
  },
  pa: {
    instantEstimate: "ਤੁਰੰਤ ਕੀਮਤ ਲਓ",
    kitchenDesign: "ਆਪਣੀ ਰਸੋਈ ਡਿਜ਼ਾਈਨ ਕਰੋ",
    website: "ਸਾਡੀ ਵੈੱਬਸਾਈਟ ਵੇਖੋ",
    whatsapp: "WhatsApp 'ਤੇ ਸੁਨੇਹਾ ਭੇਜੋ",
    email: "ਸਾਨੂੰ ਈਮੇਲ ਕਰੋ",
    review: "ਰਿਵਿਊ ਲਿਖੋ",
    groupPrice: "ਕੀਮਤ ਲਓ",
    groupFollow: "ਸਾਨੂੰ ਫਾਲੋ ਕਰੋ",
    groupMore: "ਹੋਰ",
  },
  tl: {
    instantEstimate: "Kumuha ng agarang presyo",
    kitchenDesign: "I-design ang iyong kusina",
    website: "Bisitahin ang aming website",
    whatsapp: "Mag-message sa WhatsApp",
    email: "Mag-email sa amin",
    review: "Mag-iwan ng review",
    groupPrice: "Kumuha ng presyo",
    groupFollow: "Sundan kami",
    groupMore: "Iba pa",
  },
  de: {
    instantEstimate: "Sofort einen Preis erhalten",
    kitchenDesign: "Gestalten Sie Ihre Küche",
    website: "Unsere Website ansehen",
    whatsapp: "Per WhatsApp schreiben",
    email: "Schreiben Sie uns",
    review: "Bewertung abgeben",
    groupPrice: "Preis erhalten",
    groupFollow: "Folgen Sie uns",
    groupMore: "Mehr",
  },
  // ── Chinese, Simplified (zh-Hans) ────────────────────────────────────────
  //
  // Every entry here stands alone. The six link labels are a row's whole
  // `label` in linkCandidates (lib/links/candidates.js) and the three
  // `group*` entries are a whole section heading, so nothing is concatenated
  // and nothing has to leave room for a value. The one place a label is built
  // around is `review`: lib/reviews/vcard.js writes it into a vCard NOTE as
  // "<label>: <url>", and a Chinese noun phrase takes a following colon and
  // URL exactly as the English one does, so it needs no reordering.
  //
  // 索取报价 / 预约 / 致电 / 联系我们 are NOT repeated here: they come from
  // lib/site/siteCopy.js's zh block, for the reason at the top of this file.
  // instantEstimate stands next to siteCopy's 免费报价 on the same page, so it
  // leads with 立即 to say what is different about it — speed, not price.
  //
  // Careful plain translation, not a native speaker's review.
  zh: {
    instantEstimate: "立即获取价格",
    kitchenDesign: "设计您的厨房",
    website: "访问我们的网站",
    whatsapp: "用 WhatsApp 给我们发消息",
    email: "给我们发邮件",
    review: "留下评价",
    groupPrice: "获取价格",
    groupFollow: "关注我们",
    groupMore: "更多",
  },
  // ── Korean, offered 2026-12-07 ───────────────────────────────────────────
  //
  // Every entry here stands alone, as in the zh block: the six link labels are
  // a row's whole `label` in lib/links/candidates.js and the three `group*`
  // entries are a whole section heading, so nothing is concatenated and
  // nothing has to leave room for a value. The exception is `review`, which
  // lib/reviews/vcard.js writes into a vCard NOTE as "<label>: <url>" — a
  // Korean nominalised phrase (리뷰 남기기) takes a following colon and URL
  // exactly as the English noun phrase does, so no reordering was needed.
  // That shape is also why every label here is nominalised (-기) rather than
  // imperative: these are buttons, not instructions.
  //
  // 즉시 leads instantEstimate for the reason the zh block gives: it stands
  // next to siteCopy's own "get a quote" button on the same page, so it has to
  // say what is different about it — speed, not price. groupPrice drops 즉시
  // because the heading covers both rows under it.
  //
  // WhatsApp keeps its Latin spelling with the Korean particle attached
  // directly (WhatsApp으로), which is how Korean writes a particle on a
  // foreign brand name. The brand itself is never transliterated.
  //
  // 견적 받기 / 예약 / 전화 / 문의 are NOT repeated here: they come from
  // lib/site/siteCopy.js's ko block, for the reason at the top of this file.
  // That block has to exist for this one to be worth anything — ko is already
  // in app/i18n/languages.js, so isSupported() lets this table through, and a
  // ko here without a ko there would be the inverted half-translated page this
  // header warns about: four buttons in English and 리뷰 남기기 in Korean.
  //
  // Careful plain translation, not a native speaker's review.
  ko: {
    instantEstimate: "즉시 가격 확인",
    kitchenDesign: "주방 디자인하기",
    website: "웹사이트 보기",
    whatsapp: "WhatsApp으로 메시지 보내기",
    email: "이메일 보내기",
    review: "리뷰 남기기",
    groupPrice: "가격 확인",
    groupFollow: "팔로우하기",
    groupMore: "더 보기",
  },
  // ── Russian, offered 2026-12-07, filled in here 2026-12-08 ──────────────
  //
  // siteCopy.js already carries ru, so leaving this blank was the exact
  // half-translated page the top of this file warns about: four buttons in
  // Russian from there and "Leave a review" in English from here, side by side
  // on one bio-link page.
  //
  // Every entry stands alone — the six link labels are a row's whole `label`
  // in lib/links/candidates.js and the three `group*` entries are a whole
  // section heading — so nothing is concatenated and nothing has to leave room
  // for a value. `review` is the exception: lib/reviews/vcard.js writes it into
  // a vCard NOTE as "<label>: <url>", and an imperative Russian phrase takes a
  // following colon and URL exactly as the English one does.
  //
  // Imperative rather than nominalised ("Оставить отзыв" over "Отзыв"), which
  // is how a Russian button is worded and matches siteCopy's own ru block
  // («Получить смету», «Записаться на визит»). Those four are NOT repeated
  // here — смета, запись, звонок and контакты come from siteCopy, for the
  // reason at the top of this file.
  //
  // instantEstimate leads with «сразу» for the reason the zh and ko blocks
  // give: it stands next to siteCopy's «Получить смету» on the same page, so it
  // has to say what is different about it — speed, not price. groupPrice drops
  // the word, because the heading covers both rows under it.
  //
  // Careful plain translation, not a native speaker's review.
  ru: {
    instantEstimate: "Узнать цену сразу",
    kitchenDesign: "Спроектировать свою кухню",
    website: "Наш сайт",
    whatsapp: "Написать в WhatsApp",
    email: "Написать нам",
    review: "Оставить отзыв",
    groupPrice: "Узнать цену",
    groupFollow: "Подписывайтесь",
    groupMore: "Ещё",
  },
  it: {
    instantEstimate: "Ottenere un prezzo immediato",
    kitchenDesign: "Progetta la tua cucina",
    website: "Visitare il nostro sito",
    whatsapp: "Scrivere su WhatsApp",
    email: "Scriverci",
    review: "Lasciare una recensione",
    groupPrice: "Ottenere un prezzo",
    groupFollow: "Seguici",
    groupMore: "Altro",
  },
};

/** The extra labels for a language, falling back to English key by key. */
export function linkLabels(language) {
  const code = isSupported(language) ? String(language).toLowerCase() : DEFAULT_LANGUAGE;
  return { ...EXTRA[DEFAULT_LANGUAGE], ...(EXTRA[code] || {}) };
}
