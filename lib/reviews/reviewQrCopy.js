// lib/reviews/reviewQrCopy.js
//
// The sentences printed beside the review QR — on the sticker sheet, under
// the email button, in the invoice footer, on the portal's paid state, on the
// wallet pass. Nine document languages, written out rather than translated
// at render time, for the same reason every other client-facing string in
// lib/i18n is: the contractor should be able to read exactly what the
// customer sees, and a signed PDF must keep saying what it said.
//
// Nothing here names FieldQuo. The QR is the contractor's ask.
//
// No imports, so scripts/check-reviews-google.mjs can read every language
// back and confirm each key exists in all nine.

const COPY = {
  en: {
    scan: "Scan to leave us a review",
    scanGoogle: "Scan to leave us a Google review",
    enjoyed: "Enjoyed the work? Scan to review us",
    orVisit: "or visit",
    leaveReview: "Leave us a review",
    passTitle: "Leave us a review",
    passHint: "Point your camera at the code",
    thanks: "Thank you — it means a lot to a small business.",
  },
  fr: {
    scan: "Scannez pour nous laisser un avis",
    scanGoogle: "Scannez pour nous laisser un avis Google",
    enjoyed: "Satisfait du travail? Scannez pour nous évaluer",
    orVisit: "ou visitez",
    leaveReview: "Laissez-nous un avis",
    passTitle: "Laissez-nous un avis",
    passHint: "Pointez votre caméra vers le code",
    thanks: "Merci — ça compte beaucoup pour une petite entreprise.",
  },
  es: {
    scan: "Escanea para dejarnos una reseña",
    scanGoogle: "Escanea para dejarnos una reseña en Google",
    enjoyed: "¿Contento con el trabajo? Escanea para valorarnos",
    orVisit: "o visita",
    leaveReview: "Déjanos una reseña",
    passTitle: "Déjanos una reseña",
    passHint: "Apunta la cámara al código",
    thanks: "Gracias — significa mucho para un pequeño negocio.",
  },
  uk: {
    scan: "Скануйте, щоб залишити нам відгук",
    scanGoogle: "Скануйте, щоб залишити нам відгук у Google",
    enjoyed: "Сподобалась робота? Скануйте, щоб оцінити нас",
    orVisit: "або відвідайте",
    leaveReview: "Залишити відгук",
    passTitle: "Залишити відгук",
    passHint: "Наведіть камеру на код",
    thanks: "Дякуємо — для малого бізнесу це дуже важливо.",
  },
  pa: {
    scan: "ਸਾਨੂੰ ਰਿਵਿਊ ਦੇਣ ਲਈ ਸਕੈਨ ਕਰੋ",
    scanGoogle: "ਸਾਨੂੰ Google ਰਿਵਿਊ ਦੇਣ ਲਈ ਸਕੈਨ ਕਰੋ",
    enjoyed: "ਕੰਮ ਪਸੰਦ ਆਇਆ? ਸਾਡਾ ਰਿਵਿਊ ਦੇਣ ਲਈ ਸਕੈਨ ਕਰੋ",
    orVisit: "ਜਾਂ ਵੇਖੋ",
    leaveReview: "ਸਾਨੂੰ ਰਿਵਿਊ ਦਿਓ",
    passTitle: "ਸਾਨੂੰ ਰਿਵਿਊ ਦਿਓ",
    passHint: "ਆਪਣਾ ਕੈਮਰਾ ਕੋਡ ਵੱਲ ਕਰੋ",
    thanks: "ਧੰਨਵਾਦ — ਇੱਕ ਛੋਟੇ ਕਾਰੋਬਾਰ ਲਈ ਇਹ ਬਹੁਤ ਮਾਅਨੇ ਰੱਖਦਾ ਹੈ।",
  },
  tl: {
    scan: "I-scan para mag-iwan ng review",
    scanGoogle: "I-scan para mag-iwan ng Google review",
    enjoyed: "Nasiyahan sa trabaho? I-scan para i-review kami",
    orVisit: "o bisitahin ang",
    leaveReview: "Mag-iwan ng review",
    passTitle: "Mag-iwan ng review",
    passHint: "Itutok ang camera sa code",
    thanks: "Salamat — malaking bagay ito sa isang maliit na negosyo.",
  },
  de: {
    scan: "Scannen und eine Bewertung hinterlassen",
    scanGoogle: "Scannen und eine Google-Bewertung hinterlassen",
    enjoyed: "Zufrieden mit der Arbeit? Scannen und bewerten",
    orVisit: "oder besuchen Sie",
    leaveReview: "Bewerten Sie uns",
    passTitle: "Bewerten Sie uns",
    passHint: "Kamera auf den Code richten",
    thanks: "Danke — für einen kleinen Betrieb bedeutet das viel.",
  },
  // ── Chinese, Simplified (zh-Hans) ────────────────────────────────────────
  //
  // 评价 for a review — the word the rest of the product already uses for one
  // (app/i18n/messages.js's feature.review_requests, lib/site/siteCopy.js's
  // 业主评价) and not 评论, which this repo keeps for a comment on a job photo
  // (lib/i18n/teamNoticeCopy.js). 您, never 你: the reader is the homeowner.
  //
  // 扫码 already means "scan the QR", so only passHint names the code — there
  // the code is what the sentence is about.
  //
  // `enjoyed` is the one string in this file that a PDF draws: 9pt in a 220pt
  // box in the invoice footer (lib/documentSections/FooterSection.js), where
  // the email puts it before an em dash and the leaveReview link. Held to
  // common Hanzi for that reason — the bundled Noto Sans SC subset is GB 2312
  // level 1, and a rarer character prints as an empty box on a homeowner's
  // invoice. Every character here was read against the shipped cmaps rather
  // than assumed.
  //
  // Careful plain translation, not a native speaker's review.
  zh: {
    scan: "扫码给我们留下评价",
    scanGoogle: "扫码在 Google 上给我们留下评价",
    enjoyed: "工程还满意吗？扫码给我们写个评价",
    orVisit: "或访问",
    leaveReview: "留下评价",
    passTitle: "留下评价",
    passHint: "把手机摄像头对准二维码",
    thanks: "谢谢您——这对我们这样的小生意意义很大。",
  },
  // ── Korean, offered 2026-12-07 ───────────────────────────────────────────
  //
  // 리뷰 for a review — the word the Korean already on main uses for one
  // (app/i18n/featurePages/ko.js, homePage/ko.js), and not 평가, which reads
  // as an assessment someone marks you on. 후기 is left alone: client-facing
  // Korean uses it for a testimonial on the company's own page
  // (clientDocCopy's ko 고객 후기), which is a different thing from the review
  // a homeowner is being asked to post. Homeowner-facing, so -주세요
  // throughout; the reader is never addressed with a pronoun, because Korean
  // drops it and naming them would be the stiffer sentence.
  //
  // ── orVisit has to work as a PREFIX, and Korean is verb-final ────────────
  //
  // Both its call sites put the URL AFTER it: the print sheet writes
  // "<orVisit> <url>" on the large card (lib/reviews/printSheet.js) and the
  // wallet pass uses it as the header over a textModule whose body is the URL
  // (lib/reviews/wallet/googlePass.js). "방문하세요" cannot lead a Korean
  // sentence whose object follows it, so this is a noun phrase and a colon —
  // which reads correctly inline on the sheet and as a label on the pass,
  // where a verb would have read as an instruction with nothing to act on.
  //
  // ── enjoyed is drawn into a PDF, and used two ways ──────────────────────
  //
  // 9pt beside the QR in a 220pt box in the invoice footer
  // (lib/documentSections/FooterSection.js), and in that same file's email
  // footer before an em dash and the leaveReview link. One sentence for both:
  // it stands alone next to the printed QR, and it still reads as the first
  // half of "… — 리뷰 남기기". Because it reaches a PDF, every syllable in
  // this block was read against the bundled Noto Sans KR subset (KS X 1001,
  // 2,350 of Hangul's 11,172) rather than assumed — a syllable outside it
  // prints as a blank box on a homeowner's invoice. The whole block is in
  // range, not only `enjoyed`; scripts/check-cjk-pdf-charset.mjs sweeps it.
  //
  // Nothing here branches on one/many, so Korean's lack of a grammatical
  // plural cost nothing to collapse.
  //
  // Careful plain translation, not a native speaker's review.
  ko: {
    scan: "스캔해서 리뷰를 남겨 주세요",
    scanGoogle: "스캔해서 Google 리뷰를 남겨 주세요",
    enjoyed: "작업이 만족스러우셨나요? 스캔해서 리뷰를 남겨 주세요",
    orVisit: "또는 다음 주소:",
    leaveReview: "리뷰 남기기",
    passTitle: "리뷰 남기기",
    passHint: "카메라로 코드를 비춰 주세요",
    thanks: "감사합니다 — 작은 사업체에는 큰 힘이 됩니다.",
  },
  it: {
    scan: "Scansiona per lasciarci una recensione",
    scanGoogle: "Scansiona per lasciarci una recensione su Google",
    enjoyed: "Soddisfatto del lavoro? Scansiona per recensirci",
    orVisit: "oppure visita",
    leaveReview: "Lasciaci una recensione",
    passTitle: "Lasciaci una recensione",
    passHint: "Inquadra il codice con la fotocamera",
    thanks: "Grazie — per una piccola impresa conta molto.",
  },
  ru: {
    scan: "Отсканируйте, чтобы оставить отзыв",
    scanGoogle: "Отсканируйте, чтобы оставить отзыв в Google",
    enjoyed: "Понравилась работа? Отсканируйте и оставьте отзыв",
    orVisit: "или перейдите на",
    leaveReview: "Оставить отзыв",
    passTitle: "Оставить отзыв",
    passHint: "Наведите камеру на код",
    thanks: "Спасибо — для небольшой компании это очень важно.",
  },
};

export const REVIEW_QR_LANGUAGES = Object.keys(COPY);
export const REVIEW_QR_COPY = COPY;

export function reviewQrCopy(language) {
  return COPY[language] || COPY.en;
}

/**
 * "Scan to leave us a Google review" when the link is a Google one, the
 * site-neutral sentence otherwise — a company sending people to HomeStars
 * must not print "Google" on its van.
 */
export function isGoogleReviewUrl(url) {
  if (typeof url !== "string") return false;
  try {
    const host = new URL(url.trim()).hostname.toLowerCase();
    return host === "g.page" || host === "search.google.com" || host === "maps.google.com" || host.endsWith(".google.com") || host === "google.com";
  } catch {
    return false;
  }
}

export function scanSentence(language, url) {
  const t = reviewQrCopy(language);
  return isGoogleReviewUrl(url) ? t.scanGoogle : t.scan;
}
