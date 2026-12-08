// lib/subRequests/email.js
//
// The email a sub receives when a GC asks for their price — and the one
// reminder. From the GC's company (resolveSender: their verified domain, or
// the platform sender wearing their NAME), on the GC's own stationery
// (documentTheme / documentEmailHtml), so to the sub it is a message from the
// contractor they work with.
//
// What it says is the owner's list (2026-10-06): the trade, the area of the
// job, the scope, that there are photos, the wanted-by date, and three ways
// to answer — log in to FieldQuo, create a free account (prefilled from what
// the GC holds about them), or reply with a price without an account. Plus a
// decline.
//
// What it never says: anything about the homeowner. It is built from
// model.js subFacingRequest — the allow-list — and nothing else; the full
// address is on the request page behind the token, the email carries the
// AREA only (an email gets forwarded).
//
// FieldQuo is named, on purpose: the owner asked for the sub to be invited
// to FieldQuo, and the sub is not the GC's client — the white-label rule is
// about the homeowner. The GC's brand still carries the message.
//
// Pure: no I/O. Exactly the languages lib/i18n/emailCopy.js has — no count
// is written here, because a typed one goes stale the next time a language is
// added (scripts/check-sub-price-requests.mjs fails if the two sets differ).

import { documentTheme, fillPair } from "@/lib/documents/theme";
import { documentEmailHtml, emailButton, escapeHtml, EMAIL_FONT } from "@/lib/email/documentEmailLayout";
import { TRIAL_DAYS } from "@/lib/pricing";

const COPY = {
  en: {
    word: "Price request",
    subject: (gc, trade) => `${gc} is asking for your price — ${trade}`,
    reminderSubject: (gc, trade) => `Reminder: ${gc} is waiting for your price — ${trade}`,
    greeting: (name) => (name ? `Hi ${name},` : "Hello,"),
    intro: (gc, trade) => `${gc} would like your price for ${trade} work.`,
    reminderIntro: (gc, trade) => `A quick reminder: ${gc} would still like your price for ${trade} work.`,
    trade: "Trade",
    area: "Area",
    wantedBy: "Wanted by",
    scope: "What they need",
    photos: (n) => (n === 1 ? "1 photo is on the request page." : `${n} photos are on the request page.`),
    login: "Log in to FieldQuo to price it",
    signup: "Create your free account",
    signupNote: (gc, days) => `${days} days free, no card. We fill in what ${gc} has on file for you — choose a password and press Next.`,
    reply: "Reply with a price without an account",
    why: (gc) => `Pricing it in FieldQuo links your two companies: your quote goes straight into ${gc}'s comparison, with nothing to attach or paste.`,
    decline: "Can't take it on? You can decline from the same page.",
    questions: (gc) => `Questions about the job? Reply to this email to reach ${gc}.`,
  },
  fr: {
    word: "Demande de prix",
    subject: (gc, trade) => `${gc} vous demande un prix — ${trade}`,
    reminderSubject: (gc, trade) => `Rappel : ${gc} attend votre prix — ${trade}`,
    greeting: (name) => (name ? `Bonjour ${name},` : "Bonjour,"),
    intro: (gc, trade) => `${gc} aimerait obtenir votre prix pour des travaux de ${trade}.`,
    reminderIntro: (gc, trade) => `Petit rappel : ${gc} aimerait toujours obtenir votre prix pour des travaux de ${trade}.`,
    trade: "Métier",
    area: "Secteur",
    wantedBy: "Souhaité pour le",
    scope: "Ce qu'il faut faire",
    photos: (n) => (n === 1 ? "1 photo se trouve sur la page de la demande." : `${n} photos se trouvent sur la page de la demande.`),
    login: "Se connecter à FieldQuo pour chiffrer",
    signup: "Créer votre compte gratuit",
    signupNote: (gc, days) => `${days} jours gratuits, sans carte. Nous remplissons ce que ${gc} a à votre dossier — choisissez un mot de passe et appuyez sur Suivant.`,
    reply: "Répondre avec un prix sans compte",
    why: (gc) => `Chiffrer dans FieldQuo relie vos deux entreprises : votre soumission arrive directement dans la comparaison de ${gc}, sans pièce jointe ni lien à coller.`,
    decline: "Vous ne pouvez pas le prendre? Vous pouvez refuser depuis la même page.",
    questions: (gc) => `Des questions sur les travaux? Répondez à ce courriel pour joindre ${gc}.`,
  },
  es: {
    word: "Solicitud de precio",
    subject: (gc, trade) => `${gc} le pide un precio — ${trade}`,
    reminderSubject: (gc, trade) => `Recordatorio: ${gc} espera su precio — ${trade}`,
    greeting: (name) => (name ? `Hola ${name}:` : "Hola:"),
    intro: (gc, trade) => `${gc} quisiera su precio para un trabajo de ${trade}.`,
    reminderIntro: (gc, trade) => `Un breve recordatorio: ${gc} todavía quisiera su precio para un trabajo de ${trade}.`,
    trade: "Oficio",
    area: "Zona",
    wantedBy: "Para el",
    scope: "Lo que se necesita",
    photos: (n) => (n === 1 ? "Hay 1 foto en la página de la solicitud." : `Hay ${n} fotos en la página de la solicitud.`),
    login: "Inicie sesión en FieldQuo para cotizar",
    signup: "Cree su cuenta gratuita",
    signupNote: (gc, days) => `${days} días gratis, sin tarjeta. Completamos lo que ${gc} tiene registrado sobre usted: elija una contraseña y pulse Siguiente.`,
    reply: "Responder con un precio sin cuenta",
    why: (gc) => `Cotizar en FieldQuo vincula sus dos empresas: su cotización llega directamente a la comparación de ${gc}, sin adjuntos ni enlaces que pegar.`,
    decline: "¿No puede aceptarlo? Puede rechazarlo desde la misma página.",
    questions: (gc) => `¿Preguntas sobre el trabajo? Responda a este correo para contactar a ${gc}.`,
  },
  uk: {
    word: "Запит ціни",
    subject: (gc, trade) => `${gc} просить вашу ціну — ${trade}`,
    reminderSubject: (gc, trade) => `Нагадування: ${gc} чекає на вашу ціну — ${trade}`,
    greeting: (name) => (name ? `Вітаємо, ${name}!` : "Вітаємо!"),
    intro: (gc, trade) => `${gc} хоче отримати вашу ціну на роботи: ${trade}.`,
    reminderIntro: (gc, trade) => `Коротке нагадування: ${gc} досі чекає вашу ціну на роботи: ${trade}.`,
    trade: "Спеціальність",
    area: "Район",
    wantedBy: "Потрібно до",
    scope: "Що потрібно зробити",
    photos: (n) => `Фото на сторінці запиту: ${n}.`,
    login: "Увійти у FieldQuo, щоб оцінити",
    signup: "Створити безкоштовний обліковий запис",
    signupNote: (gc, days) => `${days} днів безкоштовно, без картки. Ми заповнимо те, що ${gc} має про вас, — оберіть пароль і натисніть «Далі».`,
    reply: "Відповісти з ціною без облікового запису",
    why: (gc) => `Оцінка у FieldQuo поєднує ваші компанії: ваша пропозиція одразу потрапляє в порівняння ${gc} — нічого не треба вкладати чи вставляти.`,
    decline: "Не можете взятися? Відмовитися можна на тій самій сторінці.",
    questions: (gc) => `Питання щодо робіт? Дайте відповідь на цей лист, щоб зв'язатися з ${gc}.`,
  },
  pa: {
    word: "ਕੀਮਤ ਦੀ ਬੇਨਤੀ",
    subject: (gc, trade) => `${gc} ਤੁਹਾਡੀ ਕੀਮਤ ਮੰਗ ਰਿਹਾ ਹੈ — ${trade}`,
    reminderSubject: (gc, trade) => `ਯਾਦ ਦਿਵਾਉਣਾ: ${gc} ਤੁਹਾਡੀ ਕੀਮਤ ਦੀ ਉਡੀਕ ਕਰ ਰਿਹਾ ਹੈ — ${trade}`,
    greeting: (name) => (name ? `ਸਤ ਸ੍ਰੀ ਅਕਾਲ ${name},` : "ਸਤ ਸ੍ਰੀ ਅਕਾਲ,"),
    intro: (gc, trade) => `${gc} ${trade} ਦੇ ਕੰਮ ਲਈ ਤੁਹਾਡੀ ਕੀਮਤ ਚਾਹੁੰਦਾ ਹੈ।`,
    reminderIntro: (gc, trade) => `ਇੱਕ ਛੋਟੀ ਯਾਦ: ${gc} ਹਾਲੇ ਵੀ ${trade} ਦੇ ਕੰਮ ਲਈ ਤੁਹਾਡੀ ਕੀਮਤ ਚਾਹੁੰਦਾ ਹੈ।`,
    trade: "ਕਿੱਤਾ",
    area: "ਇਲਾਕਾ",
    wantedBy: "ਇਸ ਤਾਰੀਖ ਤੱਕ",
    scope: "ਕੀ ਚਾਹੀਦਾ ਹੈ",
    photos: (n) => `ਬੇਨਤੀ ਵਾਲੇ ਪੰਨੇ 'ਤੇ ${n} ਫੋਟੋਆਂ ਹਨ।`,
    login: "ਕੀਮਤ ਲਗਾਉਣ ਲਈ FieldQuo ਵਿੱਚ ਲੌਗ ਇਨ ਕਰੋ",
    signup: "ਆਪਣਾ ਮੁਫ਼ਤ ਖਾਤਾ ਬਣਾਓ",
    signupNote: (gc, days) => `${days} ਦਿਨ ਮੁਫ਼ਤ, ਕੋਈ ਕਾਰਡ ਨਹੀਂ। ਅਸੀਂ ਉਹ ਭਰ ਦਿੰਦੇ ਹਾਂ ਜੋ ${gc} ਕੋਲ ਤੁਹਾਡੇ ਬਾਰੇ ਦਰਜ ਹੈ — ਪਾਸਵਰਡ ਚੁਣੋ ਅਤੇ ਅੱਗੇ ਦਬਾਓ।`,
    reply: "ਖਾਤੇ ਤੋਂ ਬਿਨਾਂ ਕੀਮਤ ਨਾਲ ਜਵਾਬ ਦਿਓ",
    why: (gc) => `FieldQuo ਵਿੱਚ ਕੀਮਤ ਲਗਾਉਣ ਨਾਲ ਤੁਹਾਡੀਆਂ ਦੋਵੇਂ ਕੰਪਨੀਆਂ ਜੁੜ ਜਾਂਦੀਆਂ ਹਨ: ਤੁਹਾਡਾ ਕੋਟ ਸਿੱਧਾ ${gc} ਦੀ ਤੁਲਨਾ ਵਿੱਚ ਜਾਂਦਾ ਹੈ, ਕੁਝ ਵੀ ਨੱਥੀ ਕਰਨ ਜਾਂ ਚਿਪਕਾਉਣ ਦੀ ਲੋੜ ਨਹੀਂ।`,
    decline: "ਨਹੀਂ ਲੈ ਸਕਦੇ? ਤੁਸੀਂ ਉਸੇ ਪੰਨੇ ਤੋਂ ਇਨਕਾਰ ਕਰ ਸਕਦੇ ਹੋ।",
    questions: (gc) => `ਕੰਮ ਬਾਰੇ ਸਵਾਲ? ${gc} ਨਾਲ ਸੰਪਰਕ ਕਰਨ ਲਈ ਇਸ ਈਮੇਲ ਦਾ ਜਵਾਬ ਦਿਓ।`,
  },
  tl: {
    word: "Hiling na presyo",
    subject: (gc, trade) => `Hinihingi ng ${gc} ang inyong presyo — ${trade}`,
    reminderSubject: (gc, trade) => `Paalala: hinihintay ng ${gc} ang inyong presyo — ${trade}`,
    greeting: (name) => (name ? `Kumusta ${name},` : "Kumusta,"),
    intro: (gc, trade) => `Gusto ng ${gc} ang inyong presyo para sa trabahong ${trade}.`,
    reminderIntro: (gc, trade) => `Maikling paalala: gusto pa rin ng ${gc} ang inyong presyo para sa trabahong ${trade}.`,
    trade: "Trabaho",
    area: "Lugar",
    wantedBy: "Kailangan bago ang",
    scope: "Ang kailangan",
    photos: (n) => (n === 1 ? "May 1 larawan sa pahina ng hiling." : `May ${n} larawan sa pahina ng hiling.`),
    login: "Mag-log in sa FieldQuo para magpresyo",
    signup: "Gumawa ng libreng account",
    signupNote: (gc, days) => `${days} araw na libre, walang card. Pupunan namin ang nakatala ng ${gc} tungkol sa inyo — pumili ng password at pindutin ang Susunod.`,
    reply: "Sumagot ng presyo nang walang account",
    why: (gc) => `Ang pagpepresyo sa FieldQuo ay nag-uugnay sa inyong dalawang kumpanya: diretso ang inyong quote sa paghahambing ng ${gc}, walang kailangang i-attach o i-paste.`,
    decline: "Hindi ninyo kaya? Maaari kayong tumanggi sa parehong pahina.",
    questions: (gc) => `May tanong tungkol sa trabaho? Sumagot sa email na ito para maabot ang ${gc}.`,
  },
  de: {
    word: "Preisanfrage",
    subject: (gc, trade) => `${gc} bittet um Ihren Preis — ${trade}`,
    reminderSubject: (gc, trade) => `Erinnerung: ${gc} wartet auf Ihren Preis — ${trade}`,
    greeting: (name) => (name ? `Hallo ${name},` : "Hallo,"),
    intro: (gc, trade) => `${gc} möchte Ihren Preis für ${trade}-Arbeiten.`,
    reminderIntro: (gc, trade) => `Eine kurze Erinnerung: ${gc} möchte weiterhin Ihren Preis für ${trade}-Arbeiten.`,
    trade: "Gewerk",
    area: "Gegend",
    wantedBy: "Gewünscht bis",
    scope: "Was gebraucht wird",
    photos: (n) => (n === 1 ? "1 Foto liegt auf der Anfrageseite." : `${n} Fotos liegen auf der Anfrageseite.`),
    login: "In FieldQuo anmelden und kalkulieren",
    signup: "Kostenloses Konto erstellen",
    signupNote: (gc, days) => `${days} Tage kostenlos, ohne Karte. Wir füllen aus, was ${gc} über Sie gespeichert hat — Passwort wählen und auf Weiter tippen.`,
    reply: "Ohne Konto mit einem Preis antworten",
    why: (gc) => `Kalkulieren in FieldQuo verbindet Ihre beiden Firmen: Ihr Angebot landet direkt im Vergleich von ${gc}, ohne Anhang oder eingefügten Link.`,
    decline: "Können Sie es nicht übernehmen? Sie können auf derselben Seite absagen.",
    questions: (gc) => `Fragen zum Auftrag? Antworten Sie auf diese E-Mail, um ${gc} zu erreichen.`,
  },
  it: {
    word: "Richiesta di prezzo",
    subject: (gc, trade) => `${gc} le chiede un prezzo — ${trade}`,
    reminderSubject: (gc, trade) => `Promemoria: ${gc} attende il suo prezzo — ${trade}`,
    greeting: (name) => (name ? `Buongiorno ${name},` : "Buongiorno,"),
    intro: (gc, trade) => `${gc} vorrebbe il suo prezzo per lavori di ${trade}.`,
    reminderIntro: (gc, trade) => `Un breve promemoria: ${gc} vorrebbe ancora il suo prezzo per lavori di ${trade}.`,
    trade: "Mestiere",
    area: "Zona",
    wantedBy: "Entro il",
    scope: "Cosa serve",
    photos: (n) => (n === 1 ? "C'è 1 foto nella pagina della richiesta." : `Ci sono ${n} foto nella pagina della richiesta.`),
    login: "Acceda a FieldQuo per fare il prezzo",
    signup: "Crei il suo account gratuito",
    signupNote: (gc, days) => `${days} giorni gratis, senza carta. Compiliamo ciò che ${gc} ha registrato su di lei: scelga una password e prema Avanti.`,
    reply: "Rispondere con un prezzo senza account",
    why: (gc) => `Fare il prezzo in FieldQuo collega le vostre due aziende: il suo preventivo arriva direttamente nel confronto di ${gc}, senza allegati né link da incollare.`,
    decline: "Non può accettarlo? Può rifiutare dalla stessa pagina.",
    questions: (gc) => `Domande sul lavoro? Risponda a questa email per contattare ${gc}.`,
  },
  // ── Chinese, between it and ru because that is app/i18n/languages.js's
  // order; PRICE_REQUEST_EMAIL_LANGUAGES derives from Object.keys(COPY), so
  // the position is for a reader, not for the export. ───────────────────────
  //
  // The words are app.priceRequest.*'s zh (app/i18n/appMessages.js), not new
  // ones: this email's only job is to get the sub onto that page, and an
  // email that said 工程类别 where the page says 工种 would read as two
  // companies writing. 您 throughout, 报价单 for a quote, 比价 for the GC's
  // comparison — the page's own words.
  //
  // photos() is ONE form. Chinese marks no plural, so an n === 1 branch would
  // be the same sentence twice; the English's bare "photos" has no suffix to
  // carry over either, and a {s}-style placeholder would print a Latin "s" in
  // the middle of a Chinese line.
  //
  // Every character here is inside the GB 2312 level 1 cut of Noto Sans SC
  // that lib/documents/pdfFont.js bundles, checked against the shipped face's
  // own cmap. Nothing in this table reaches a PDF today, but the words are
  // shared with the quote surfaces that do, so it is held to the same bar.
  zh: {
    word: "报价请求",
    subject: (gc, trade) => `${gc} 想请您报价 — ${trade}`,
    reminderSubject: (gc, trade) => `提醒：${gc} 还在等您的报价 — ${trade}`,
    greeting: (name) => (name ? `${name}，您好：` : "您好："),
    intro: (gc, trade) => `${gc} 想请您为 ${trade} 的工程报个价。`,
    reminderIntro: (gc, trade) => `简单提醒一下：${gc} 仍在等您为 ${trade} 的工程报价。`,
    trade: "工种",
    area: "区域",
    wantedBy: "希望完成日期",
    scope: "需要做什么",
    photos: (n) => `请求页面上有 ${n} 张照片。`,
    login: "登录 FieldQuo 报价",
    signup: "创建免费账户",
    signupNote: (gc, days) => `免费 ${days} 天，无需银行卡。我们会填入 ${gc} 记录的您的信息 — 请设置密码并点击「下一步」。`,
    reply: "无需账户，直接回复价格",
    why: (gc) => `在 FieldQuo 中报价会把两家公司关联起来：您的报价单直接进入 ${gc} 的比价，无需附件，也无需粘贴链接。`,
    decline: "无法承接？在同一个页面上就可以拒绝。",
    questions: (gc) => `对这项工程有疑问？请回复此邮件联系 ${gc}。`,
  },
  // ── Korean, beside Chinese for the same reason ────────────────────────────
  //
  // ── The particle rule, which is why some sentences are shaped oddly ──
  //
  // Korean postpositions inflect on the SOUND of the word before them: 은/는,
  // 이/가, 을/를, 으로/로 each pick a form by whether that word ends in a
  // consonant. Every variable here — the GC's company name, the trade, the
  // contact name, a photo count — is a string this code cannot sound out, and
  // app/i18n/appMessages.js already carries the bug ("{gc}가 귀사의 금액을",
  // which is wrong for a name ending in a consonant). So no particle touches a
  // placeholder in this table. Only the invariant ones follow one — 에, 에서,
  // 의 after the company, 님 after the contact name — or a Korean noun carries
  // the particle instead: `${trade} 작업의`, `${n}장이`, `${days}일`.
  //
  // photos() is ONE form, for Chinese's reason: Korean marks no grammatical
  // number, so an n === 1 branch would be two identical strings. The counter
  // 장 is what 이 attaches to, so the number itself is never the stem.
  //
  // Register is app.priceRequest.*'s ko: 귀사 for the sub (the reader is a
  // company, not a homeowner), 공종 for the trade, 견적서 for a quote, polite
  // -습니다 / -세요. Every syllable is inside the KS X 1001 cut of Noto Sans
  // KR, checked against the shipped face's cmap.
  ko: {
    word: "견적 요청",
    subject: (gc, trade) => `${gc}에서 귀사의 금액을 요청했습니다 — ${trade}`,
    reminderSubject: (gc, trade) => `알림: ${gc}에서 귀사의 금액을 기다리고 있습니다 — ${trade}`,
    greeting: (name) => (name ? `${name}님, 안녕하세요.` : "안녕하세요."),
    intro: (gc, trade) => `${gc}에서 ${trade} 작업의 금액을 요청했습니다.`,
    reminderIntro: (gc, trade) => `간단히 알려 드립니다: ${gc}에서 아직 ${trade} 작업의 금액을 기다리고 있습니다.`,
    trade: "공종",
    area: "지역",
    wantedBy: "희망 기한",
    scope: "필요한 작업",
    photos: (n) => `요청 페이지에 사진 ${n}장이 있습니다.`,
    login: "FieldQuo에 로그인해 견적 작성",
    signup: "무료 계정 만들기",
    signupNote: (gc, days) => `${days}일 무료, 카드 불필요. ${gc}에 등록된 귀사 정보를 채워 드립니다 — 비밀번호를 정하고 다음을 누르세요.`,
    reply: "계정 없이 금액만 회신",
    why: (gc) => `FieldQuo에서 견적을 작성하면 두 회사가 연결됩니다. 귀사의 견적서가 ${gc}의 비교 화면으로 바로 들어가므로 첨부하거나 붙여넣을 것이 없습니다.`,
    decline: "맡기 어려우신가요? 같은 페이지에서 거절하실 수 있습니다.",
    questions: (gc) => `작업에 관한 문의는 이 이메일에 회신하여 ${gc}에 보내 주세요.`,
  },
  ru: {
    word: "Запрос цены",
    subject: (gc, trade) => `${gc} просит вашу цену — ${trade}`,
    reminderSubject: (gc, trade) => `Напоминание: ${gc} ждёт вашу цену — ${trade}`,
    greeting: (name) => (name ? `Здравствуйте, ${name}!` : "Здравствуйте!"),
    intro: (gc, trade) => `${gc} хотели бы получить вашу цену на работы: ${trade}.`,
    reminderIntro: (gc, trade) => `Короткое напоминание: ${gc} по-прежнему ждут вашу цену на работы: ${trade}.`,
    trade: "Специальность",
    area: "Район",
    wantedBy: "Нужно до",
    scope: "Что нужно сделать",
    photos: (n) => `Фото на странице запроса: ${n}.`,
    login: "Войти в FieldQuo и посчитать",
    signup: "Создать бесплатный аккаунт",
    signupNote: (gc, days) => `${days} дней бесплатно, без карты. Мы заполним то, что ${gc} о вас хранят, — выберите пароль и нажмите «Далее».`,
    reply: "Ответить ценой без аккаунта",
    why: (gc) => `Расчёт в FieldQuo связывает ваши компании: ваше предложение сразу попадает в сравнение ${gc} — ничего не нужно прилагать или вставлять.`,
    decline: "Не сможете взяться? Отказаться можно на той же странице.",
    questions: (gc) => `Вопросы по работам? Ответьте на это письмо, чтобы связаться с ${gc}.`,
  },
};

/** The languages this email is written in — must equal lib/i18n/emailCopy.js's set. */
export const PRICE_REQUEST_EMAIL_LANGUAGES = Object.freeze(Object.keys(COPY));

/** Exported for the check: every language has every key. */
export const PRICE_REQUEST_EMAIL_COPY = COPY;

const copyFor = (language) => COPY[language] || COPY.en;

/** "Trade" / "Wanted by" for the lead message in the SUB's FieldQuo. */
export function requestLabels(language) {
  const c = copyFor(language);
  return { trade: c.trade, wantedBy: c.wantedBy };
}

/**
 * @param view      model.js subFacingRequest() — the allow-list, and ONLY it
 * @param gcCompany the GC's company row, for the stationery (name, logo,
 *                  brand colour, contact line)
 * @param subName   the contact name the GC holds for the sub, for the greeting
 * @param urls      { page, login, signup, reply }
 * @param formatDate (iso) => string, in the email's language
 */
export function buildPriceRequestEmail({ view, gcCompany, subName = "", urls, language = "en", reminder = false, formatDate = (d) => d }) {
  const c = copyFor(language);
  const gc = view.gc.name || "";
  const trade = view.trade || "";
  const t = documentTheme(gcCompany || {});
  const fill = fillPair(t);

  const rows = [
    [c.trade, trade],
    view.area ? [c.area, view.area] : null,
    view.wantedBy ? [c.wantedBy, formatDate(view.wantedBy)] : null,
  ]
    .filter(Boolean)
    .map(
      ([label, value]) => `
              <tr>
                <td style="padding:2px 0;font-size:13px;line-height:1.5;color:${t.inkMutedOnWash};">${escapeHtml(label)}</td>
                <td style="padding:2px 0;font-size:13px;line-height:1.5;font-weight:700;text-align:right;color:${t.inkOnWash};">${escapeHtml(value)}</td>
              </tr>`,
    )
    .join("");

  const scopeHtml = escapeHtml(view.scope || "").replace(/\n/g, "<br />");
  const photoLine = view.photos.length ? c.photos(view.photos.length) : "";
  const link = (url, label) =>
    `<a href="${escapeHtml(url)}" style="color:${t.ink};font-weight:700;text-decoration:underline;">${escapeHtml(label)}</a>`;

  const body = `
        <p style="font-family:${EMAIL_FONT};font-size:15px;line-height:1.6;margin:0 0 14px;color:${t.ink};">${escapeHtml(c.greeting(subName))}</p>
        <p style="font-family:${EMAIL_FONT};font-size:15px;line-height:1.6;margin:0 0 18px;color:${t.inkMuted};">${escapeHtml(reminder ? c.reminderIntro(gc, trade) : c.intro(gc, trade))}</p>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;margin:0 0 18px;">
          <tr>
            <td bgcolor="${t.accentWash}" style="background:${t.accentWash};border-radius:8px;padding:12px 14px;font-family:${EMAIL_FONT};">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;">${rows}</table>
              <div style="font-size:10px;font-weight:700;letter-spacing:1px;color:${t.inkMutedOnWash};padding:10px 0 4px;">${escapeHtml(c.scope.toUpperCase())}</div>
              <div style="font-size:13px;line-height:1.6;color:${t.inkOnWash};">${scopeHtml}</div>
              ${photoLine ? `<div style="font-size:12px;line-height:1.6;color:${t.inkMutedOnWash};padding-top:8px;">${escapeHtml(photoLine)}</div>` : ""}
            </td>
          </tr>
        </table>
        ${emailButton({ url: urls.login, label: c.login, fill })}
        <p style="font-family:${EMAIL_FONT};font-size:13px;line-height:1.6;margin:14px 0 4px;color:${t.inkMuted};">${link(urls.signup, c.signup)}</p>
        <p style="font-family:${EMAIL_FONT};font-size:12px;line-height:1.6;margin:0 0 14px;color:${t.inkMuted};">${escapeHtml(c.signupNote(gc, TRIAL_DAYS))}</p>
        <p style="font-family:${EMAIL_FONT};font-size:13px;line-height:1.6;margin:0 0 14px;color:${t.inkMuted};">${link(urls.reply, c.reply)}</p>
        <p style="font-family:${EMAIL_FONT};font-size:12px;line-height:1.6;margin:0 0 8px;color:${t.inkMuted};">${escapeHtml(c.why(gc))}</p>
        <p style="font-family:${EMAIL_FONT};font-size:12px;line-height:1.6;margin:0;color:${t.inkMuted};">${escapeHtml(c.decline)}</p>`;

  const html = documentEmailHtml({
    company: gcCompany || {},
    theme: t,
    fill,
    label: c.word,
    reference: trade,
    body,
    footerNote: escapeHtml(c.questions(gc)),
  });

  const text = [
    c.greeting(subName),
    "",
    reminder ? c.reminderIntro(gc, trade) : c.intro(gc, trade),
    "",
    `${c.trade}: ${trade}`,
    view.area ? `${c.area}: ${view.area}` : "",
    view.wantedBy ? `${c.wantedBy}: ${formatDate(view.wantedBy)}` : "",
    "",
    `${c.scope}:`,
    view.scope || "",
    photoLine,
    "",
    `${c.login}: ${urls.login}`,
    `${c.signup}: ${urls.signup}`,
    c.signupNote(gc, TRIAL_DAYS),
    `${c.reply}: ${urls.reply}`,
    "",
    c.why(gc),
    c.decline,
    "",
    c.questions(gc),
    gc,
  ]
    .filter((l, i, a) => !(l === "" && a[i - 1] === ""))
    .join("\n");

  return {
    subject: reminder ? c.reminderSubject(gc, trade) : c.subject(gc, trade),
    html,
    text,
  };
}
