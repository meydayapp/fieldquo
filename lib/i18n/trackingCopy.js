// lib/i18n/trackingCopy.js
//
// The two things a homeowner reads about tracking on a company's funnel or
// instant estimate, in the same client languages the documents and emails
// carry — lib/i18n/emailCopy.js SUPPORTED_EMAIL_LANGUAGES. Neither list is
// written as a number here: it was "the nine" through two languages being
// added in one week, and a count in a comment is the thing that goes stale
// while the table beside it is right. The two are:
//
//   saveNotice   beside the contact fields. The partial-lead capture
//                (lib/tracking/partial.js) only runs once this is on screen,
//                and it says exactly what happens: the company keeps what was
//                typed and may get back to them.
//   consent*     the ad-cookie notice, shown only when the company switched
//                "Ask before loading ad pixels" on. It names the platforms
//                because "cookies for marketing" is the sentence people have
//                learned to click past without reading.
//
// White-label: the company's name, never FieldQuo's. No import, so both
// public client components can use it without pulling anything else in.

const COPY = {
  en: {
    saveNotice: (c) => `We save what you type here so ${c} can get back to you, even if you don't finish.`,
    consentBody: (c) =>
      `${c} would like to use Meta, Google or TikTok ad cookies on this page to learn which of its ads bring people here. What you type is not sent to them.`,
    accept: "Accept",
    decline: "No thanks",
  },
  fr: {
    saveNotice: (c) => `Nous enregistrons ce que vous saisissez ici pour que ${c} puisse vous recontacter, même si vous ne terminez pas.`,
    consentBody: (c) =>
      `${c} aimerait utiliser des témoins publicitaires de Meta, Google ou TikTok sur cette page pour savoir quelles publicités amènent des visiteurs ici. Ce que vous saisissez ne leur est pas transmis.`,
    accept: "Accepter",
    decline: "Non merci",
  },
  es: {
    saveNotice: (c) => `Guardamos lo que escribe aquí para que ${c} pueda contactarle, aunque no termine.`,
    consentBody: (c) =>
      `${c} quiere usar cookies publicitarias de Meta, Google o TikTok en esta página para saber cuáles de sus anuncios traen visitantes. Lo que usted escribe no se les envía.`,
    accept: "Aceptar",
    decline: "No, gracias",
  },
  it: {
    saveNotice: (c) => `Salviamo ciò che scrivi qui perché ${c} possa ricontattarti, anche se non finisci.`,
    consentBody: (c) =>
      `${c} vorrebbe usare cookie pubblicitari di Meta, Google o TikTok su questa pagina per capire quali annunci portano visitatori qui. Ciò che scrivi non viene inviato a loro.`,
    accept: "Accetta",
    decline: "No, grazie",
  },
  de: {
    saveNotice: (c) => `Wir speichern, was Sie hier eingeben, damit ${c} sich bei Ihnen melden kann – auch wenn Sie nicht fertig werden.`,
    consentBody: (c) =>
      `${c} möchte auf dieser Seite Werbe-Cookies von Meta, Google oder TikTok verwenden, um zu erfahren, welche Anzeigen Besucher hierher bringen. Was Sie eingeben, wird nicht an sie gesendet.`,
    accept: "Akzeptieren",
    decline: "Nein, danke",
  },
  // ── Chinese, after German rather than before Italian ─────────────────────
  //
  // Everywhere else in the repo zh sits between de and it (teamNoticeCopy.js,
  // clientAlertCopy.js, emailCopy.js). This table happens to list it BEFORE de,
  // so "after de" is the closest the convention gets here; keeping zh beside de
  // is what makes the two newest blocks easy to diff against each other.
  //
  // 您 throughout, never 你 — the register documentLabels.js and emailCopy.js
  // set for a homeowner. Neither sentence ENDS on the company's name, and each
  // supplies its own 。, so a name stored as "Acme Inc." never collides with a
  // second stop (the reason emailCopy's zh block does not call nameThenStop).
  //
  // Cookie stays Latin: that is the word a Chinese consent notice uses, and the
  // three platforms are brand names. What is translated is the sentence around
  // them — including the clause that is the whole point of naming them, that
  // what the visitor types is not what gets sent.
  //
  // A careful plain translation, not a native speaker's review.
  zh: {
    saveNotice: (c) => `我们会保存您在这里填写的内容，方便 ${c} 与您联系，即使您没有填完。`,
    consentBody: (c) =>
      `${c} 希望在本页使用 Meta、Google 或 TikTok 的广告 Cookie，以了解是哪些广告把访客带到这里。您填写的内容不会发给他们。`,
    accept: "接受",
    decline: "不用了，谢谢",
  },
  // ── Korean, immediately after zh ─────────────────────────────────────────
  //
  // There is no "between de and it" to aim for in this table: it lists it
  // BEFORE de (see the note on zh above), so the convention the rest of the
  // repo follows cannot be applied here literally. ko goes immediately after
  // zh instead — the two newest blocks stay adjacent, which is what makes them
  // easy to diff against each other, and that is the same reason zh was put
  // beside de rather than where the other files keep it.
  //
  // 에서 and 에서는 are the two particles these sentences hang the company's
  // name on, chosen because they are INVARIANT: unlike 로/으로 or 가/이 they do
  // not change with the sound before them, so they can sit against a Latin
  // company name without the software having to guess how it is pronounced.
  // They are written with no space, which is how Korean attaches a particle to
  // a Latin word. Neither sentence ENDS on the name, so a company stored as
  // "Acme Inc." cannot collide with the sentence's own stop.
  //
  // 쿠키 is the Korean word for cookie and is used rather than the Latin one
  // zh keeps, because a Korean consent notice says 쿠키; Meta, Google and
  // TikTok stay as they are. What is translated is the sentence around them,
  // including the clause that is the point of naming them at all — that what
  // the visitor TYPES is not what gets sent.
  //
  // The decline button is 아니요, 괜찮습니다 rather than a bare 거부: this is a
  // homeowner being offered something, not an error being dismissed, and the
  // -습니다 register is the one every other client-facing surface uses.
  //
  // A careful plain translation, not a native speaker's review.
  ko: {
    saveNotice: (c) => `입력하신 내용은 저장되므로, 끝까지 작성하지 않으셔도 ${c}에서 연락드릴 수 있습니다.`,
    consentBody: (c) =>
      `${c}에서는 어떤 광고가 방문자를 이곳으로 데려오는지 알기 위해 이 페이지에서 Meta, Google 또는 TikTok의 광고 쿠키를 사용하고자 합니다. 입력하신 내용은 이들에게 전송되지 않습니다.`,
    accept: "동의",
    decline: "아니요, 괜찮습니다",
  },
  uk: {
    saveNotice: (c) => `Ми зберігаємо те, що ви тут вводите, щоб ${c} міг зв'язатися з вами, навіть якщо ви не завершите.`,
    consentBody: (c) =>
      `${c} хоче використовувати рекламні файли cookie Meta, Google або TikTok на цій сторінці, щоб дізнатися, яка реклама приводить сюди відвідувачів. Те, що ви вводите, їм не надсилається.`,
    accept: "Прийняти",
    decline: "Ні, дякую",
  },
  pa: {
    saveNotice: (c) => `ਤੁਸੀਂ ਇੱਥੇ ਜੋ ਲਿਖਦੇ ਹੋ ਅਸੀਂ ਉਸਨੂੰ ਸੰਭਾਲਦੇ ਹਾਂ ਤਾਂ ਜੋ ${c} ਤੁਹਾਡੇ ਨਾਲ ਸੰਪਰਕ ਕਰ ਸਕੇ, ਭਾਵੇਂ ਤੁਸੀਂ ਪੂਰਾ ਨਾ ਕਰੋ।`,
    consentBody: (c) =>
      `${c} ਇਸ ਪੰਨੇ 'ਤੇ Meta, Google ਜਾਂ TikTok ਦੀਆਂ ਇਸ਼ਤਿਹਾਰੀ ਕੂਕੀਜ਼ ਵਰਤਣਾ ਚਾਹੁੰਦਾ ਹੈ ਤਾਂ ਜੋ ਪਤਾ ਲੱਗੇ ਕਿ ਕਿਹੜੇ ਇਸ਼ਤਿਹਾਰ ਲੋਕਾਂ ਨੂੰ ਇੱਥੇ ਲਿਆਉਂਦੇ ਹਨ। ਤੁਸੀਂ ਜੋ ਲਿਖਦੇ ਹੋ ਉਹ ਉਹਨਾਂ ਨੂੰ ਨਹੀਂ ਭੇਜਿਆ ਜਾਂਦਾ।`,
    accept: "ਸਵੀਕਾਰ ਕਰੋ",
    decline: "ਨਹੀਂ, ਧੰਨਵਾਦ",
  },
  // ── Russian, after tl because that is where the table ends ───────────────
  //
  // Вы throughout, capitalised — the register documentLabels.js and emailCopy.js
  // set for a homeowner, and the one a consent notice is read in.
  //
  // «файлы cookie» rather than «куки»: cookie keeps its Latin spelling inside a
  // Russian noun phrase, which is how a Russian privacy notice writes it and
  // what makes the sentence searchable to someone who knows the word. Meta,
  // Google and TikTok stay as they are. What is translated is the sentence
  // around them — including the clause that is the whole point of naming them,
  // that what the visitor TYPES is not what gets sent.
  //
  // Neither sentence ENDS on the company's name, so a company stored as
  // "Acme Inc." cannot collide with the sentence's own stop. The company is the
  // subject of both, in the nominative, which is the one case a Latin name can
  // sit in without the software having to decline it.
  //
  // A careful plain translation, not a native speaker's review.
  ru: {
    saveNotice: (c) => `Мы сохраняем то, что вы здесь вводите, чтобы компания ${c} могла с вами связаться, даже если вы не закончите.`,
    consentBody: (c) =>
      `Компания ${c} хочет использовать на этой странице рекламные файлы cookie Meta, Google или TikTok, чтобы понять, какая реклама приводит сюда посетителей. То, что вы вводите, им не передаётся.`,
    accept: "Принять",
    decline: "Нет, спасибо",
  },
  tl: {
    saveNotice: (c) => `Sine-save namin ang tina-type mo rito para makabalik sa iyo ang ${c}, kahit hindi mo matapos.`,
    consentBody: (c) =>
      `Gustong gumamit ng ${c} ng ad cookies ng Meta, Google o TikTok sa pahinang ito para malaman kung aling mga ad nito ang nagdadala ng mga tao rito. Hindi ipinapadala sa kanila ang tina-type mo.`,
    accept: "Tanggapin",
    decline: "Huwag na, salamat",
  },
};

export const TRACKING_COPY_LANGUAGES = Object.freeze(Object.keys(COPY));

/** The table for a language, English for anything not in it. */
export function trackingCopy(language = "en") {
  const code = typeof language === "string" ? language.slice(0, 2).toLowerCase() : "en";
  return COPY[code] || COPY.en;
}
