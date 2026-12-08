// lib/site/siteCopy.js
//
// The tenant website's own words — buttons, eyebrows, labels — in every language
// FieldQuo supports.
//
// ── Chrome vs content ──────────────────────────────────────────────────────
//
// Two different problems, deliberately solved differently.
//
// CHROME is the site's furniture: "Get a free quote", "What we do", "Drag the
// handle to compare", "Open · closes 5 PM". A fixed, countable set that never
// varies by company, so it lives here as a table. Translating it once is exact
// and free forever.
//
// CONTENT is the headline, the about copy, the service blurbs, the FAQ. That is
// written per company, so it cannot live in a table — it is GENERATED per
// language and stored (see CompanySite.translations). Machine-translating it at
// request time was the obvious alternative and is worse: it would translate a
// signed quote's wording differently on every render, and the same money-shaped
// text would read differently to two visitors.
//
// ── What was here before ───────────────────────────────────────────────────
//
// Every string below was hardcoded English in the renderer, so a Gatineau
// contractor whose company language is French got a French headline inside an
// English frame: "Get a free quote" under "Toiture et revêtement". Half-translated
// is arguably worse than not translated at all — it reads as a page nobody
// finished.
//
// ── Honesty about the translations ─────────────────────────────────────────
//
// en / fr are the ones I'd stake the product on: Canada's official languages and
// the ones the owner and the existing document/email catalogues already cover.
// es / uk / pa / tl match the existing lib/i18n catalogues.
//
// pa and tl were the last two to arrive here, and the reason is worth keeping.
// They were declared in app/i18n/languages.js while this file had no block for
// either, so a Punjabi contractor's site rendered generated Punjabi CONTENT
// inside English CHROME — the exact half-translated page the header above says
// this table exists to prevent. `isFullyTranslated()` reported that honestly and
// the picker declined to offer them, which was the right refusal but not a fix.
// The blocks below are the fix; the vocabulary in each is taken from that
// language's client-facing document copy rather than invented (see the notes on
// the blocks themselves).
//
// de / it are here AHEAD of the picker on purpose. app/i18n/languages.js is also
// the DOCUMENT language list, so a language must be complete in all four tables
// — here, documentLabels.js, clientDocCopy.js, emailCopy.js — before it can be
// offered at all, or a German contractor gets a German interface issuing an
// invoice whose "Zwischensumme" is still English. They are complete now.
// scripts/check-language-completeness.mjs holds the whole nine-step sequence.
//
// zh is the opposite case and worth knowing before editing its block: it was
// added to app/i18n/languages.js first (2026-12-07), so SITE_LANGUAGES picks
// it up the moment the table below has it, and the website picker offers it
// the same deploy. There is no isFullyTranslated() grace period to catch a
// half-written block — a missing key renders in English on a live site.

import { DEFAULT_LANGUAGE, LANGUAGE_CODES, isSupported } from "@/app/i18n/languages";

const COPY = {
  en: {
    // Header / nav
    // "Home" is the menu item every other one is measured against, and it was
    // the one page slug with no entry here — so a fully translated site still
    // showed one English word in its own nav. See NAV_KEY_BY_SLUG in
    // app/api/settings/website/languages/route.js.
    navHome: "Home",
    navServices: "Services",
    navWork: "Our Work",
    navAbout: "About",
    navQuote: "Get a Quote",
    navBook: "Book",
    navFaq: "FAQ",
    navContact: "Contact",
    ctaQuoteShort: "Quote",
    ctaQuote: "Get a quote",
    ctaFreeQuote: "Get a free quote",
    ctaBook: "Book a visit",
    call: "Call",
    openNow: "Open now",
    closedNow: "Closed now",
    openUntil: "Open · closes",
    closedOpens: "Closed · opens",
    closed: "Closed",
    localTrusted: "Local & trusted",
    // Section eyebrows
    eyebrowServices: "What we do",
    eyebrowWork: "Our work",
    eyebrowBeforeAfter: "Before & after",
    eyebrowAbout: "About us",
    eyebrowProcess: "How it works",
    eyebrowTestimonials: "Homeowners",
    fiveStars: "5 out of 5 stars",
    eyebrowCredentials: "Credentials",
    eyebrowNumbers: "By the numbers",
    eyebrowAreas: "Where we work",
    eyebrowQuote: "Free estimate",
    eyebrowBook: "Book a visit",
    eyebrowFaq: "Good to know",
    eyebrowContact: "Get in touch",
    // Section defaults
    headingServices: "What we do",
    headingWork: "Our work",
    headingBeforeAfter: "Before & after",
    headingAbout: "About us",
    headingProcess: "How it works",
    headingTestimonials: "What clients say",
    headingCredentials: "Why us",
    headingAreas: "Areas we serve",
    headingQuote: "Tell us about your project",
    headingBook: "Book a visit",
    headingFaq: "Frequently asked questions",
    headingContact: "Get in touch",
    // Bits and pieces
    dragToCompare: "Drag the handle to compare.",
    before: "Before",
    after: "After",
    openQuoteForm: "Open the quote form",
    openBookingCalendar: "Open the booking calendar",
    siteBy: "Site by",
    // "Client login" — the header/footer link and the /client page, shown
    // only when the company switched CompanySite.clientPortalEnabled on.
    // clientLoginSent is deliberately the same whether or not the address
    // belongs to a client (app/api/portal-login/route.js).
    clientLogin: "Client login",
    clientLoginHeading: "Your account",
    clientLoginIntro: "Enter the email address we have on file for you and we'll send you a link to your quotes, invoices, visits and plans.",
    clientLoginEmail: "Email address",
    clientLoginSend: "Email me my link",
    clientLoginSent: "If you're a client, a link is on its way. Check your inbox (and spam folder) in a minute or two.",
    clientLoginInvalid: "Enter a valid email address.",
    clientLoginBusy: "Too many tries. Please wait a few minutes and try again.",
    clientLoginFailed: "Something went wrong. Please try again.",
    clientLoginNoPassword: "No password needed: the link in the email is your key.",
    // Derived intros
    introQuote: "It takes about a minute, and there's no obligation.",
    introBook: "Pick a time that suits you and we'll confirm by email.",
    introContact: "Get in touch and we'll come and take a look.",
    ctaSub: "Tell us about the job and we'll come and take a look.",
    servingArea: "Serving {place} and the surrounding area.",
    basedIn: "Based in {place}. Get in touch and we'll come and take a look.",
    workingIn: "Working in {place}?",
    readyToStart: "Ready to get started?",
    // The language picker itself
    chooseLanguage: "Language",

    // The mobile navigation button's accessible name. `t.menu` was read here
    // before this key existed, so siteCopy's Proxy returned "" and the `|| "Menu"`
    // fallback in SiteBlocks.js announced the button in English on every page,
    // in every language.
    menu: "Menu",
  },

  fr: {
    navHome: "Accueil",
    navServices: "Services",
    navWork: "Réalisations",
    navAbout: "À propos",
    navQuote: "Devis",
    navBook: "Rendez-vous",
    navFaq: "FAQ",
    navContact: "Contact",
    ctaQuoteShort: "Devis",
    ctaQuote: "Obtenir un devis",
    ctaFreeQuote: "Devis gratuit",
    ctaBook: "Prendre rendez-vous",
    call: "Appeler",
    openNow: "Ouvert",
    closedNow: "Fermé",
    openUntil: "Ouvert · ferme à",
    closedOpens: "Fermé · ouvre",
    closed: "Fermé",
    localTrusted: "De confiance, près de chez vous",
    eyebrowServices: "Nos services",
    eyebrowWork: "Nos réalisations",
    eyebrowBeforeAfter: "Avant et après",
    eyebrowAbout: "À propos",
    eyebrowProcess: "Comment ça marche",
    eyebrowTestimonials: "Nos clients",
    fiveStars: "5 étoiles sur 5",
    eyebrowCredentials: "Accréditations",
    eyebrowNumbers: "En chiffres",
    eyebrowAreas: "Zones desservies",
    eyebrowQuote: "Estimation gratuite",
    eyebrowBook: "Prendre rendez-vous",
    eyebrowFaq: "Bon à savoir",
    eyebrowContact: "Nous joindre",
    headingServices: "Nos services",
    headingWork: "Nos réalisations",
    headingBeforeAfter: "Avant et après",
    headingAbout: "À propos de nous",
    headingProcess: "Comment ça marche",
    headingTestimonials: "Ce que disent nos clients",
    headingCredentials: "Pourquoi nous choisir",
    headingAreas: "Zones desservies",
    headingQuote: "Parlez-nous de votre projet",
    headingBook: "Prendre rendez-vous",
    headingFaq: "Questions fréquentes",
    headingContact: "Nous joindre",
    dragToCompare: "Faites glisser pour comparer.",
    before: "Avant",
    after: "Après",
    openQuoteForm: "Ouvrir le formulaire de devis",
    openBookingCalendar: "Ouvrir le calendrier",
    siteBy: "Site par",
    clientLogin: "Espace client",
    clientLoginHeading: "Votre compte",
    clientLoginIntro: "Entrez l'adresse courriel que nous avons à votre dossier et nous vous enverrons un lien vers vos soumissions, factures, visites et forfaits.",
    clientLoginEmail: "Adresse courriel",
    clientLoginSend: "M'envoyer mon lien",
    clientLoginSent: "Si vous êtes client, un lien est en route. Vérifiez votre boîte de réception (et vos indésirables) d'ici une minute ou deux.",
    clientLoginInvalid: "Entrez une adresse courriel valide.",
    clientLoginBusy: "Trop de tentatives. Veuillez patienter quelques minutes et réessayer.",
    clientLoginFailed: "Un problème est survenu. Veuillez réessayer.",
    clientLoginNoPassword: "Aucun mot de passe : le lien dans le courriel est votre clé.",
    introQuote: "Cela prend environ une minute, sans engagement.",
    introBook: "Choisissez un moment qui vous convient et nous confirmerons par courriel.",
    introContact: "Écrivez-nous et nous passerons jeter un coup d'œil.",
    ctaSub: "Parlez-nous du projet et nous passerons jeter un coup d'œil.",
    servingArea: "Nous desservons {place} et les environs.",
    basedIn: "Situés à {place}. Écrivez-nous et nous passerons jeter un coup d'œil.",
    workingIn: "Un projet à {place}?",
    readyToStart: "Prêt à commencer?",
    chooseLanguage: "Langue",
    menu: "Menu",
  },

  es: {
    navHome: "Inicio",
    navServices: "Servicios",
    navWork: "Trabajos",
    navAbout: "Nosotros",
    navQuote: "Presupuesto",
    navBook: "Reservar",
    navFaq: "Preguntas",
    navContact: "Contacto",
    ctaQuoteShort: "Presupuesto",
    ctaQuote: "Pedir presupuesto",
    ctaFreeQuote: "Presupuesto gratis",
    ctaBook: "Reservar una visita",
    call: "Llamar",
    openNow: "Abierto",
    closedNow: "Cerrado",
    openUntil: "Abierto · cierra a las",
    closedOpens: "Cerrado · abre",
    closed: "Cerrado",
    localTrusted: "Locales y de confianza",
    eyebrowServices: "Qué hacemos",
    eyebrowWork: "Nuestro trabajo",
    eyebrowBeforeAfter: "Antes y después",
    eyebrowAbout: "Sobre nosotros",
    eyebrowProcess: "Cómo funciona",
    eyebrowTestimonials: "Clientes",
    fiveStars: "5 estrellas de 5",
    eyebrowCredentials: "Certificaciones",
    eyebrowNumbers: "En números",
    eyebrowAreas: "Dónde trabajamos",
    eyebrowQuote: "Presupuesto gratuito",
    eyebrowBook: "Reservar una visita",
    eyebrowFaq: "Bueno saberlo",
    eyebrowContact: "Contáctenos",
    headingServices: "Qué hacemos",
    headingWork: "Nuestro trabajo",
    headingBeforeAfter: "Antes y después",
    headingAbout: "Sobre nosotros",
    headingProcess: "Cómo funciona",
    headingTestimonials: "Lo que dicen nuestros clientes",
    headingCredentials: "Por qué elegirnos",
    headingAreas: "Zonas que cubrimos",
    headingQuote: "Cuéntenos sobre su proyecto",
    headingBook: "Reservar una visita",
    headingFaq: "Preguntas frecuentes",
    headingContact: "Contáctenos",
    dragToCompare: "Arrastre para comparar.",
    before: "Antes",
    after: "Después",
    openQuoteForm: "Abrir el formulario",
    openBookingCalendar: "Abrir el calendario",
    siteBy: "Sitio por",
    clientLogin: "Acceso de clientes",
    clientLoginHeading: "Su cuenta",
    clientLoginIntro: "Escriba el correo electrónico que tenemos registrado y le enviaremos un enlace a sus presupuestos, facturas, visitas y planes.",
    clientLoginEmail: "Correo electrónico",
    clientLoginSend: "Enviarme mi enlace",
    clientLoginSent: "Si es cliente, le llegará un enlace. Revise su bandeja de entrada (y el correo no deseado) en un par de minutos.",
    clientLoginInvalid: "Escriba un correo electrónico válido.",
    clientLoginBusy: "Demasiados intentos. Espere unos minutos e inténtelo de nuevo.",
    clientLoginFailed: "Algo salió mal. Inténtelo de nuevo.",
    clientLoginNoPassword: "No necesita contraseña: el enlace del correo es su llave.",
    introQuote: "Toma alrededor de un minuto y no hay compromiso.",
    introBook: "Elija la hora que le convenga y lo confirmaremos por correo.",
    introContact: "Escríbanos y pasaremos a echar un vistazo.",
    ctaSub: "Cuéntenos del trabajo y pasaremos a echar un vistazo.",
    servingArea: "Damos servicio en {place} y alrededores.",
    basedIn: "Ubicados en {place}. Escríbanos y pasaremos a echar un vistazo.",
    workingIn: "¿Un proyecto en {place}?",
    readyToStart: "¿Listo para empezar?",
    chooseLanguage: "Idioma",
    menu: "Menú",
  },

  uk: {
    navHome: "Головна",
    navServices: "Послуги",
    navWork: "Наші роботи",
    navAbout: "Про нас",
    navQuote: "Кошторис",
    navBook: "Записатися",
    navFaq: "Питання",
    navContact: "Контакти",
    ctaQuoteShort: "Кошторис",
    ctaQuote: "Отримати кошторис",
    ctaFreeQuote: "Безкоштовний кошторис",
    ctaBook: "Записатися на візит",
    call: "Подзвонити",
    openNow: "Відчинено",
    closedNow: "Зачинено",
    openUntil: "Відчинено · зачиняється у",
    closedOpens: "Зачинено · відчиняється",
    closed: "Зачинено",
    localTrusted: "Місцеві та надійні",
    eyebrowServices: "Що ми робимо",
    eyebrowWork: "Наші роботи",
    eyebrowBeforeAfter: "До і після",
    eyebrowAbout: "Про нас",
    eyebrowProcess: "Як це працює",
    eyebrowTestimonials: "Клієнти",
    fiveStars: "5 зірок із 5",
    eyebrowCredentials: "Сертифікати",
    eyebrowNumbers: "У цифрах",
    eyebrowAreas: "Де ми працюємо",
    eyebrowQuote: "Безкоштовна оцінка",
    eyebrowBook: "Записатися на візит",
    eyebrowFaq: "Варто знати",
    eyebrowContact: "Звʼязатися",
    headingServices: "Що ми робимо",
    headingWork: "Наші роботи",
    headingBeforeAfter: "До і після",
    headingAbout: "Про нас",
    headingProcess: "Як це працює",
    headingTestimonials: "Відгуки клієнтів",
    headingCredentials: "Чому ми",
    headingAreas: "Райони обслуговування",
    headingQuote: "Розкажіть про ваш проєкт",
    headingBook: "Записатися на візит",
    headingFaq: "Часті питання",
    headingContact: "Звʼязатися з нами",
    dragToCompare: "Потягніть, щоб порівняти.",
    before: "До",
    after: "Після",
    openQuoteForm: "Відкрити форму",
    openBookingCalendar: "Відкрити календар",
    siteBy: "Сайт від",
    clientLogin: "Вхід для клієнтів",
    clientLoginHeading: "Ваш обліковий запис",
    clientLoginIntro: "Введіть адресу електронної пошти, яку ми маємо у вашій картці, і ми надішлемо посилання на ваші кошториси, рахунки, візити та плани.",
    clientLoginEmail: "Електронна пошта",
    clientLoginSend: "Надіслати мені посилання",
    clientLoginSent: "Якщо ви наш клієнт, посилання вже в дорозі. Перевірте вхідні (і спам) за хвилину-дві.",
    clientLoginInvalid: "Введіть дійсну адресу електронної пошти.",
    clientLoginBusy: "Забагато спроб. Зачекайте кілька хвилин і спробуйте ще раз.",
    clientLoginFailed: "Щось пішло не так. Спробуйте ще раз.",
    clientLoginNoPassword: "Пароль не потрібен: посилання в листі і є вашим ключем.",
    introQuote: "Це займає близько хвилини, без жодних зобовʼязань.",
    introBook: "Виберіть зручний час, і ми підтвердимо електронною поштою.",
    introContact: "Напишіть нам, і ми приїдемо подивитися.",
    ctaSub: "Розкажіть про роботу, і ми приїдемо подивитися.",
    servingArea: "Обслуговуємо {place} та околиці.",
    basedIn: "Ми в {place}. Напишіть нам, і ми приїдемо подивитися.",
    workingIn: "Проєкт у {place}?",
    readyToStart: "Готові почати?",
    chooseLanguage: "Мова",
    menu: "Меню",
  },

  // ── Punjabi ──────────────────────────────────────────────────────────────
  //
  // The vocabulary is taken from the CLIENT-facing tables — documentLabels.js,
  // clientDocCopy.js, emailCopy.js — and not from app/i18n/appMessages.js, and
  // the difference is deliberate. The app catalogue writes a quote as
  // "ਕੋਟੇਸ਼ਨ" and an invoice as "ਇਨਵੌਇਸ", the borrowed words a contractor uses
  // at a desk. Every document a homeowner receives says "ਹਵਾਲਾ" and "ਬਿੱਲ".
  // This page is the homeowner's, and it links straight to that quote form, so
  // it takes the homeowner's word — "ਹਵਾਲਾ ਮੰਗੋ" here is the same string as
  // clientDocCopy's selfQuote.eyebrow, and "ਵਿਜ਼ਿਟ ਬੁੱਕ ਕਰੋ" the same as its
  // bookVisitCta. One concept, one word, along the whole client path.
  pa: {
    navHome: "ਮੁੱਖ ਪੰਨਾ",
    navServices: "ਸੇਵਾਵਾਂ",
    navWork: "ਸਾਡੇ ਕੰਮ",
    navAbout: "ਸਾਡੇ ਬਾਰੇ",
    navQuote: "ਹਵਾਲਾ",
    navBook: "ਬੁਕਿੰਗ",
    navFaq: "ਸਵਾਲ-ਜਵਾਬ",
    navContact: "ਸੰਪਰਕ",
    ctaQuoteShort: "ਹਵਾਲਾ",
    ctaQuote: "ਹਵਾਲਾ ਮੰਗੋ",
    ctaFreeQuote: "ਮੁਫ਼ਤ ਹਵਾਲਾ ਲਓ",
    ctaBook: "ਵਿਜ਼ਿਟ ਬੁੱਕ ਕਰੋ",
    call: "ਫ਼ੋਨ ਕਰੋ",
    openNow: "ਖੁੱਲ੍ਹਾ ਹੈ",
    closedNow: "ਬੰਦ ਹੈ",
    // A time follows each of these, and Punjabi puts it before the verb — so
    // "ਬੰਦ ਹੋਵੇਗਾ" would read as "closes 5 PM" with the words the wrong way
    // round. Naming the time instead ("closing time 5 PM") is grammatical in
    // the order the renderer fixes; see SiteBlocks.js, which concatenates.
    openUntil: "ਖੁੱਲ੍ਹਾ · ਬੰਦ ਹੋਣ ਦਾ ਸਮਾਂ",
    closedOpens: "ਬੰਦ · ਖੁੱਲ੍ਹਣ ਦਾ ਸਮਾਂ",
    closed: "ਬੰਦ",
    localTrusted: "ਸਥਾਨਕ ਅਤੇ ਭਰੋਸੇਯੋਗ",
    eyebrowServices: "ਅਸੀਂ ਕੀ ਕਰਦੇ ਹਾਂ",
    eyebrowWork: "ਸਾਡੇ ਕੰਮ",
    eyebrowBeforeAfter: "ਪਹਿਲਾਂ ਅਤੇ ਬਾਅਦ",
    eyebrowAbout: "ਸਾਡੇ ਬਾਰੇ",
    eyebrowProcess: "ਇਹ ਕਿਵੇਂ ਚੱਲਦਾ ਹੈ",
    eyebrowTestimonials: "ਘਰ-ਮਾਲਕ",
    fiveStars: "5 ਵਿੱਚੋਂ 5 ਤਾਰੇ",
    eyebrowCredentials: "ਯੋਗਤਾਵਾਂ",
    eyebrowNumbers: "ਅੰਕੜਿਆਂ ਵਿੱਚ",
    eyebrowAreas: "ਅਸੀਂ ਕਿੱਥੇ ਕੰਮ ਕਰਦੇ ਹਾਂ",
    eyebrowQuote: "ਮੁਫ਼ਤ ਅੰਦਾਜ਼ਾ",
    eyebrowBook: "ਵਿਜ਼ਿਟ ਬੁੱਕ ਕਰੋ",
    eyebrowFaq: "ਜਾਣਨਯੋਗ ਗੱਲਾਂ",
    eyebrowContact: "ਸੰਪਰਕ ਕਰੋ",
    headingServices: "ਅਸੀਂ ਕੀ ਕਰਦੇ ਹਾਂ",
    headingWork: "ਸਾਡੇ ਕੰਮ",
    headingBeforeAfter: "ਪਹਿਲਾਂ ਅਤੇ ਬਾਅਦ",
    headingAbout: "ਸਾਡੇ ਬਾਰੇ",
    headingProcess: "ਇਹ ਕਿਵੇਂ ਚੱਲਦਾ ਹੈ",
    headingTestimonials: "ਗਾਹਕ ਕੀ ਕਹਿੰਦੇ ਹਨ",
    headingCredentials: "ਸਾਨੂੰ ਕਿਉਂ ਚੁਣੋ",
    headingAreas: "ਅਸੀਂ ਜਿਨ੍ਹਾਂ ਇਲਾਕਿਆਂ ਵਿੱਚ ਕੰਮ ਕਰਦੇ ਹਾਂ",
    headingQuote: "ਸਾਨੂੰ ਆਪਣੇ ਪ੍ਰੋਜੈਕਟ ਬਾਰੇ ਦੱਸੋ",
    headingBook: "ਵਿਜ਼ਿਟ ਬੁੱਕ ਕਰੋ",
    headingFaq: "ਆਮ ਸਵਾਲ",
    headingContact: "ਸੰਪਰਕ ਕਰੋ",
    dragToCompare: "ਤੁਲਨਾ ਕਰਨ ਲਈ ਹੈਂਡਲ ਖਿੱਚੋ।",
    before: "ਪਹਿਲਾਂ",
    after: "ਬਾਅਦ",
    openQuoteForm: "ਹਵਾਲਾ ਫਾਰਮ ਖੋਲ੍ਹੋ",
    openBookingCalendar: "ਬੁਕਿੰਗ ਕੈਲੰਡਰ ਖੋਲ੍ਹੋ",
    // "Site by" is rendered as this string followed by the name, and Punjabi
    // needs the name first ("FieldQuo ਵੱਲੋਂ ਸਾਈਟ"). A label plus a colon is
    // the honest way to keep it grammatical without touching the renderer.
    siteBy: "ਸਾਈਟ ਬਣਾਉਣ ਵਾਲੇ:",
    clientLogin: "ਗਾਹਕ ਲੌਗਇਨ",
    clientLoginHeading: "ਤੁਹਾਡਾ ਖਾਤਾ",
    clientLoginIntro: "ਸਾਡੇ ਕੋਲ ਦਰਜ ਆਪਣਾ ਈਮੇਲ ਪਤਾ ਲਿਖੋ ਅਤੇ ਅਸੀਂ ਤੁਹਾਨੂੰ ਤੁਹਾਡੇ ਹਵਾਲਿਆਂ, ਇਨਵੌਇਸਾਂ, ਫੇਰੀਆਂ ਅਤੇ ਪਲਾਨਾਂ ਦਾ ਲਿੰਕ ਭੇਜਾਂਗੇ।",
    clientLoginEmail: "ਈਮੇਲ ਪਤਾ",
    clientLoginSend: "ਮੈਨੂੰ ਮੇਰਾ ਲਿੰਕ ਈਮੇਲ ਕਰੋ",
    clientLoginSent: "ਜੇ ਤੁਸੀਂ ਸਾਡੇ ਗਾਹਕ ਹੋ, ਤਾਂ ਲਿੰਕ ਰਸਤੇ ਵਿੱਚ ਹੈ। ਇੱਕ-ਦੋ ਮਿੰਟਾਂ ਵਿੱਚ ਆਪਣਾ ਇਨਬਾਕਸ (ਅਤੇ ਸਪੈਮ) ਦੇਖੋ।",
    clientLoginInvalid: "ਇੱਕ ਸਹੀ ਈਮੇਲ ਪਤਾ ਲਿਖੋ।",
    clientLoginBusy: "ਬਹੁਤ ਵਾਰ ਕੋਸ਼ਿਸ਼ ਹੋਈ। ਕੁਝ ਮਿੰਟ ਉਡੀਕ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
    clientLoginFailed: "ਕੁਝ ਗਲਤ ਹੋ ਗਿਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
    clientLoginNoPassword: "ਪਾਸਵਰਡ ਦੀ ਲੋੜ ਨਹੀਂ: ਈਮੇਲ ਵਿਚਲਾ ਲਿੰਕ ਹੀ ਤੁਹਾਡੀ ਚਾਬੀ ਹੈ।",
    introQuote: "ਇਸ ਵਿੱਚ ਲਗਭਗ ਇੱਕ ਮਿੰਟ ਲੱਗਦਾ ਹੈ, ਅਤੇ ਕੋਈ ਪਾਬੰਦੀ ਨਹੀਂ।",
    introBook: "ਆਪਣੇ ਮੁਤਾਬਕ ਸਮਾਂ ਚੁਣੋ, ਅਸੀਂ ਈਮੇਲ ਰਾਹੀਂ ਪੁਸ਼ਟੀ ਕਰਾਂਗੇ।",
    introContact: "ਸਾਡੇ ਨਾਲ ਸੰਪਰਕ ਕਰੋ, ਅਸੀਂ ਆ ਕੇ ਦੇਖ ਲਵਾਂਗੇ।",
    ctaSub: "ਸਾਨੂੰ ਕੰਮ ਬਾਰੇ ਦੱਸੋ, ਅਸੀਂ ਆ ਕੇ ਦੇਖ ਲਵਾਂਗੇ।",
    servingArea: "ਅਸੀਂ {place} ਅਤੇ ਆਲੇ-ਦੁਆਲੇ ਦੇ ਇਲਾਕੇ ਵਿੱਚ ਸੇਵਾ ਦਿੰਦੇ ਹਾਂ।",
    basedIn: "ਅਸੀਂ {place} ਵਿੱਚ ਹਾਂ। ਸਾਡੇ ਨਾਲ ਸੰਪਰਕ ਕਰੋ, ਅਸੀਂ ਆ ਕੇ ਦੇਖ ਲਵਾਂਗੇ।",
    workingIn: "{place} ਵਿੱਚ ਕੋਈ ਪ੍ਰੋਜੈਕਟ?",
    readyToStart: "ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਤਿਆਰ ਹੋ?",
    chooseLanguage: "ਭਾਸ਼ਾ",
    menu: "ਮੀਨੂ",
  },

  // ── Tagalog ──────────────────────────────────────────────────────────────
  //
  // Polite register — `ninyo`, `po` where it falls naturally — matching
  // clientDocCopy.js and emailCopy.js rather than appMessages.js. The app
  // catalogue is deliberately informal (`mo`, `ka`): it talks to the
  // contractor, who is a colleague. This page talks to a stranger standing in
  // their own driveway, and the same product addressing them as `ka` after
  // their quote email said `kayo` reads as two different companies.
  tl: {
    navHome: "Home",
    navServices: "Mga Serbisyo",
    navWork: "Mga Trabaho",
    navAbout: "Tungkol sa Amin",
    navQuote: "Quote",
    navBook: "Mag-book",
    navFaq: "FAQ",
    navContact: "Kontak",
    ctaQuoteShort: "Quote",
    ctaQuote: "Humiling ng quote",
    ctaFreeQuote: "Kumuha ng libreng quote",
    ctaBook: "Mag-book ng pagbisita",
    call: "Tumawag",
    openNow: "Bukas ngayon",
    closedNow: "Sarado ngayon",
    openUntil: "Bukas · magsasara nang",
    closedOpens: "Sarado · magbubukas nang",
    closed: "Sarado",
    localTrusted: "Lokal at mapagkakatiwalaan",
    eyebrowServices: "Ano ang ginagawa namin",
    eyebrowWork: "Ang aming trabaho",
    eyebrowBeforeAfter: "Bago at pagkatapos",
    eyebrowAbout: "Tungkol sa amin",
    eyebrowProcess: "Paano ito gumagana",
    eyebrowTestimonials: "Mga may-ari ng bahay",
    fiveStars: "5 sa 5 na bituin",
    eyebrowCredentials: "Mga kredensyal",
    eyebrowNumbers: "Sa mga numero",
    eyebrowAreas: "Saan kami nagtatrabaho",
    eyebrowQuote: "Libreng tantiya",
    eyebrowBook: "Mag-book ng pagbisita",
    eyebrowFaq: "Mabuting malaman",
    eyebrowContact: "Makipag-ugnayan",
    headingServices: "Ano ang ginagawa namin",
    headingWork: "Ang aming trabaho",
    headingBeforeAfter: "Bago at pagkatapos",
    headingAbout: "Tungkol sa amin",
    headingProcess: "Paano ito gumagana",
    headingTestimonials: "Ang sinasabi ng mga kliyente",
    headingCredentials: "Bakit kami",
    headingAreas: "Mga lugar na sineserbisyuhan namin",
    headingQuote: "Ikuwento ninyo ang inyong proyekto",
    headingBook: "Mag-book ng pagbisita",
    headingFaq: "Mga madalas itanong",
    headingContact: "Makipag-ugnayan",
    dragToCompare: "I-drag ang handle para ihambing.",
    before: "Bago",
    after: "Pagkatapos",
    openQuoteForm: "Buksan ang quote form",
    openBookingCalendar: "Buksan ang booking calendar",
    siteBy: "Site ng",
    clientLogin: "Client login",
    clientLoginHeading: "Ang iyong account",
    clientLoginIntro: "Ilagay ang email address na nasa aming talaan at padadalhan ka namin ng link sa iyong mga quote, invoice, pagbisita at plan.",
    clientLoginEmail: "Email address",
    clientLoginSend: "I-email ang aking link",
    clientLoginSent: "Kung kliyente ka namin, papunta na ang link. Tingnan ang iyong inbox (at spam) sa loob ng isa o dalawang minuto.",
    clientLoginInvalid: "Maglagay ng wastong email address.",
    clientLoginBusy: "Masyadong maraming subok. Maghintay ng ilang minuto at subukan muli.",
    clientLoginFailed: "May nangyaring mali. Pakisubukan muli.",
    clientLoginNoPassword: "Walang kailangang password: ang link sa email ang iyong susi.",
    introQuote: "Mga isang minuto lang po ito, at walang obligasyon.",
    introBook:
      "Pumili po ng oras na bagay sa inyo at kukumpirmahin namin sa email.",
    introContact: "Makipag-ugnayan po kayo at pupuntahan namin ito.",
    ctaSub: "Ikuwento ninyo ang trabaho at pupuntahan namin ito.",
    servingArea: "Sineserbisyuhan namin ang {place} at ang mga karatig nito.",
    basedIn:
      "Nakabase sa {place}. Makipag-ugnayan po kayo at pupuntahan namin ito.",
    workingIn: "May proyekto sa {place}?",
    readyToStart: "Handa na po kayong magsimula?",
    chooseLanguage: "Wika",
    menu: "Menu",
  },

  // ── German, formal ───────────────────────────────────────────────────────
  //
  // `Sie`, and "Angebot" for a quote and "Termin" for a booking, both taken
  // from the German app catalogue and from the document tables so the website,
  // the quote and the covering email agree.
  de: {
    navHome: "Startseite",
    navServices: "Leistungen",
    navWork: "Referenzen",
    navAbout: "Über uns",
    navQuote: "Angebot",
    navBook: "Termin",
    navFaq: "FAQ",
    navContact: "Kontakt",
    ctaQuoteShort: "Angebot",
    ctaQuote: "Angebot anfordern",
    ctaFreeQuote: "Kostenloses Angebot",
    ctaBook: "Termin vereinbaren",
    call: "Anrufen",
    openNow: "Geöffnet",
    closedNow: "Geschlossen",
    openUntil: "Geöffnet · schließt um",
    closedOpens: "Geschlossen · öffnet",
    closed: "Geschlossen",
    localTrusted: "Aus der Region, zuverlässig",
    eyebrowServices: "Was wir machen",
    eyebrowWork: "Unsere Arbeiten",
    eyebrowBeforeAfter: "Vorher und nachher",
    eyebrowAbout: "Über uns",
    eyebrowProcess: "So läuft es ab",
    eyebrowTestimonials: "Hausbesitzer",
    fiveStars: "5 von 5 Sternen",
    eyebrowCredentials: "Qualifikationen",
    eyebrowNumbers: "In Zahlen",
    eyebrowAreas: "Wo wir arbeiten",
    eyebrowQuote: "Kostenlose Einschätzung",
    eyebrowBook: "Termin vereinbaren",
    eyebrowFaq: "Gut zu wissen",
    eyebrowContact: "Kontakt aufnehmen",
    headingServices: "Was wir machen",
    headingWork: "Unsere Arbeiten",
    headingBeforeAfter: "Vorher und nachher",
    headingAbout: "Über uns",
    headingProcess: "So läuft es ab",
    headingTestimonials: "Was unsere Kunden sagen",
    headingCredentials: "Warum wir",
    headingAreas: "Unser Einsatzgebiet",
    headingQuote: "Erzählen Sie uns von Ihrem Projekt",
    headingBook: "Termin vereinbaren",
    headingFaq: "Häufige Fragen",
    headingContact: "Kontakt aufnehmen",
    dragToCompare: "Zum Vergleichen den Regler ziehen.",
    before: "Vorher",
    after: "Nachher",
    openQuoteForm: "Angebotsformular öffnen",
    openBookingCalendar: "Terminkalender öffnen",
    siteBy: "Website von",
    clientLogin: "Kundenlogin",
    clientLoginHeading: "Ihr Konto",
    clientLoginIntro: "Geben Sie die E-Mail-Adresse ein, die wir von Ihnen haben, und wir senden Ihnen einen Link zu Ihren Angeboten, Rechnungen, Besuchen und Plänen.",
    clientLoginEmail: "E-Mail-Adresse",
    clientLoginSend: "Link per E-Mail senden",
    clientLoginSent: "Wenn Sie Kunde sind, ist ein Link unterwegs. Sehen Sie in ein bis zwei Minuten in Ihrem Posteingang (und Spam-Ordner) nach.",
    clientLoginInvalid: "Geben Sie eine gültige E-Mail-Adresse ein.",
    clientLoginBusy: "Zu viele Versuche. Bitte warten Sie ein paar Minuten und versuchen Sie es erneut.",
    clientLoginFailed: "Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut.",
    clientLoginNoPassword: "Kein Passwort nötig: Der Link in der E-Mail ist Ihr Schlüssel.",
    introQuote: "Das dauert etwa eine Minute und ist unverbindlich.",
    introBook:
      "Wählen Sie einen Zeitpunkt, der Ihnen passt — wir bestätigen per E-Mail.",
    introContact: "Melden Sie sich, und wir schauen es uns an.",
    ctaSub: "Erzählen Sie uns von der Arbeit, und wir schauen es uns an.",
    servingArea: "Wir sind in {place} und Umgebung tätig.",
    basedIn: "Ansässig in {place}. Melden Sie sich, und wir schauen es uns an.",
    workingIn: "Ein Projekt in {place}?",
    readyToStart: "Bereit loszulegen?",
    chooseLanguage: "Sprache",
    menu: "Menü",
  },

  // ── Chinese, Simplified (zh-Hans), formal ────────────────────────────────
  //
  // 您 throughout, not 你. The marketing pages address the CONTRACTOR and use
  // 你 (app/i18n/industries/zh.js); everything a homeowner reads uses 您 — the
  // zh blocks in clientAlertCopy.js and teamNoticeCopy.js already do, and this
  // is the same reader. Same decision as `Sie` above and `Lei` below.
  //
  // The trade words are lifted from app/i18n/industries/zh.js and the zh
  // document copy rather than translated fresh — 报价单 for a quote, 上门 for
  // a visit, 工程 for a completed job, 业主 for the homeowner — so the website,
  // the quote and the covering email call the same thing by the same name.
  //
  // Two keys are written for the renderer's concatenation, not for English
  // word order. `openUntil` / `closedOpens` have a time appended by
  // SiteBlocks.js ("营业中 · 营业至 17:00"), so they end where a time can
  // follow; `siteBy` is followed by the FieldQuo link, so it has to be a
  // prefix ("网站来自 FieldQuo") — the idiomatic 本网站由 FieldQuo 制作 wraps
  // the name and cannot be built from one side of it.
  zh: {
    navHome: "首页",
    navServices: "服务项目",
    navWork: "工程案例",
    navAbout: "关于我们",
    navQuote: "索取报价",
    navBook: "预约",
    navFaq: "常见问题",
    navContact: "联系我们",
    ctaQuoteShort: "报价",
    ctaQuote: "索取报价",
    ctaFreeQuote: "免费报价",
    ctaBook: "预约上门",
    // Sits immediately before the phone number, so it is a verb and nothing
    // else: "致电 613-555-0100".
    call: "致电",
    openNow: "营业中",
    closedNow: "休息中",
    openUntil: "营业中 · 营业至",
    closedOpens: "休息中 · 下次营业",
    closed: "休息",
    localTrusted: "本地口碑，值得信赖",
    eyebrowServices: "我们的服务",
    eyebrowWork: "我们的工程",
    eyebrowBeforeAfter: "施工前后",
    eyebrowAbout: "关于我们",
    eyebrowProcess: "施工流程",
    eyebrowTestimonials: "业主评价",
    fiveStars: "5 星，满分 5 星",
    eyebrowCredentials: "资质证照",
    eyebrowNumbers: "数字一览",
    eyebrowAreas: "服务范围",
    eyebrowQuote: "免费估价",
    eyebrowBook: "预约上门",
    eyebrowFaq: "提前了解",
    eyebrowContact: "联系我们",
    headingServices: "我们的服务",
    headingWork: "我们做过的工程",
    headingBeforeAfter: "施工前后对比",
    headingAbout: "关于我们",
    headingProcess: "施工流程",
    headingTestimonials: "客户怎么说",
    headingCredentials: "为什么选择我们",
    headingAreas: "服务区域",
    headingQuote: "说说您的项目",
    headingBook: "预约上门",
    headingFaq: "常见问题",
    headingContact: "联系我们",
    dragToCompare: "拖动滑块即可对比。",
    before: "施工前",
    after: "施工后",
    openQuoteForm: "打开报价表单",
    openBookingCalendar: "打开预约日历",
    siteBy: "网站来自",
    clientLogin: "客户登录",
    clientLoginHeading: "您的账户",
    clientLoginIntro: "请输入我们存档的邮箱地址，我们会把链接发给您，里面有您的报价单、账单、上门安排和保养计划。",
    clientLoginEmail: "邮箱地址",
    clientLoginSend: "把链接发到我的邮箱",
    clientLoginSent: "如果您是我们的客户，链接马上就到。请在一两分钟后查看收件箱（以及垃圾邮件）。",
    clientLoginInvalid: "请输入有效的邮箱地址。",
    clientLoginBusy: "尝试次数过多。请等几分钟后再试。",
    clientLoginFailed: "出了点问题，请再试一次。",
    clientLoginNoPassword: "无需密码：邮件里的那个链接就是您的钥匙。",
    introQuote: "大约一分钟就能填完，不需要您做任何承诺。",
    introBook: "选一个方便的时间，我们会用邮件确认。",
    introContact: "联系我们，我们上门看一看。",
    ctaSub: "说说这个活儿，我们上门看一看。",
    servingArea: "我们在 {place} 及周边地区提供服务。",
    basedIn: "我们位于 {place}。联系我们，上门看一看。",
    workingIn: "在 {place} 有活儿要做？",
    readyToStart: "准备开工了吗？",
    chooseLanguage: "语言",
    menu: "菜单",
  },

  // ── Korean, polite ───────────────────────────────────────────────────────
  //
  // -세요 / -습니다, the same reader as the ko block in lib/i18n/emailCopy.js
  // — a homeowner, often a stranger, on a phone in their own driveway. The
  // marketing site speaks to the CONTRACTOR (app/i18n/*/ko.js) and can be
  // brisker; nothing here borrows that register. The trade words come from
  // those same ko catalogues rather than being coined fresh — 견적서 for a
  // quote, 방문 for a visit, 공사 for finished work, 고객 for the client — so
  // the website, the quote and the covering email call one thing one thing.
  //
  // ── Three keys are written for the renderer, not for Korean word order ──
  //
  // Korean is verb-final, so every string the renderer finishes by appending
  // something had to be rebuilt as a noun phrase that can take a tail. This
  // bites harder than it did in zh, and the call sites are the only reason
  // these three read as labels:
  //
  //   `openUntil` / `closedOpens` have a time (and for the second, sometimes a
  //   weekday) appended by SiteBlocks.js. Korean would say "17:00에 마감" —
  //   time first, verb last — which cannot be built from the left half. So
  //   they end on a noun a time can simply follow: "영업 중 · 마감 시간 17:00",
  //   "영업 종료 · 다음 영업 월요일 오전 9:00".
  //
  //   `siteBy` is followed by the FieldQuo link, so it has to be a prefix.
  //   Idiomatic Korean is "FieldQuo 제작" — name FIRST — and that is exactly
  //   the half we do not get. A colon label is the honest way round it:
  //   "사이트 제작: FieldQuo", which is how Korean footers credit a builder.
  //
  //   `call` sits immediately before the phone number, so it is the bare noun
  //   전화 and not 전화하기 — "전화 613-555-0100" is a button; the verb form
  //   with a number stuck on the end is not Korean.
  //
  // `servingArea` / `basedIn` / `workingIn` keep {place} in front of 에 / 에서,
  // which are invariant particles — unlike 이/가, 을/를 and (으)로, whose form
  // depends on the sound of the word before them. A place name can end either
  // way, so no varying particle is ever attached to the hole. Same rule as the
  // ko blocks in lib/i18n/emailCopy.js and lib/i18n/teamNoticeCopy.js.
  //
  // Korean has no grammatical number, so nothing here needed a one/many branch
  // collapsed — this table carries no plural forms in any language.
  //
  // ko was added to app/i18n/languages.js first, like zh, so SITE_LANGUAGES
  // picks it up the moment this block lands and the picker offers it the same
  // deploy. There is no isFullyTranslated() grace period: a key missing from
  // the block below renders in English on a live contractor's site.
  //
  // Careful plain translation, not a native speaker's review.
  ko: {
    navHome: "홈",
    navServices: "서비스",
    navWork: "시공 사례",
    navAbout: "소개",
    navQuote: "견적 받기",
    navBook: "예약",
    navFaq: "자주 묻는 질문",
    navContact: "문의",
    ctaQuoteShort: "견적",
    ctaQuote: "견적 받기",
    ctaFreeQuote: "무료 견적 받기",
    ctaBook: "방문 예약",
    call: "전화",
    openNow: "영업 중",
    closedNow: "영업 종료",
    openUntil: "영업 중 · 마감 시간",
    closedOpens: "영업 종료 · 다음 영업",
    closed: "휴무",
    localTrusted: "믿을 수 있는 지역 업체",
    eyebrowServices: "저희가 하는 일",
    eyebrowWork: "시공 사례",
    eyebrowBeforeAfter: "시공 전후",
    eyebrowAbout: "업체 소개",
    eyebrowProcess: "진행 방식",
    eyebrowTestimonials: "고객 후기",
    fiveStars: "5점 만점에 5점",
    eyebrowCredentials: "자격 및 인증",
    eyebrowNumbers: "숫자로 보기",
    eyebrowAreas: "시공 지역",
    eyebrowQuote: "무료 견적",
    eyebrowBook: "방문 예약",
    eyebrowFaq: "미리 알아두기",
    eyebrowContact: "연락하기",
    headingServices: "저희가 하는 일",
    headingWork: "저희가 한 공사",
    headingBeforeAfter: "시공 전후 비교",
    headingAbout: "업체 소개",
    headingProcess: "진행 방식",
    headingTestimonials: "고객의 이야기",
    headingCredentials: "저희를 선택하는 이유",
    headingAreas: "서비스 지역",
    headingQuote: "어떤 공사인지 알려주세요",
    headingBook: "방문 예약",
    headingFaq: "자주 묻는 질문",
    headingContact: "연락하기",
    dragToCompare: "손잡이를 끌어 비교해 보세요.",
    before: "시공 전",
    after: "시공 후",
    openQuoteForm: "견적 요청서 열기",
    openBookingCalendar: "예약 달력 열기",
    siteBy: "사이트 제작:",
    clientLogin: "고객 로그인",
    clientLoginHeading: "내 계정",
    clientLoginIntro: "저희가 보관하고 있는 이메일 주소를 입력하시면 견적서, 청구서, 방문 일정, 관리 플랜으로 가는 링크를 보내드립니다.",
    clientLoginEmail: "이메일 주소",
    clientLoginSend: "링크를 메일로 받기",
    clientLoginSent: "고객이시라면 링크가 곧 도착합니다. 1~2분 뒤에 받은 편지함과 스팸함을 확인해 주세요.",
    clientLoginInvalid: "올바른 이메일 주소를 입력해 주세요.",
    clientLoginBusy: "시도가 너무 많습니다. 몇 분 뒤에 다시 시도해 주세요.",
    clientLoginFailed: "문제가 생겼습니다. 다시 시도해 주세요.",
    clientLoginNoPassword: "비밀번호는 필요 없습니다. 메일에 담긴 링크가 열쇠입니다.",
    introQuote: "1분쯤 걸리고, 아무런 의무도 없습니다.",
    introBook: "편하신 시간을 고르시면 이메일로 확정해 드립니다.",
    introContact: "연락 주시면 방문해서 살펴보겠습니다.",
    ctaSub: "어떤 공사인지 알려주시면 방문해서 살펴보겠습니다.",
    servingArea: "{place} 및 인근 지역에서 일하고 있습니다.",
    basedIn: "{place}에 있습니다. 연락 주시면 방문해서 살펴보겠습니다.",
    workingIn: "{place}에서 공사를 계획하고 계신가요?",
    readyToStart: "시작할 준비가 되셨나요?",
    chooseLanguage: "언어",
    menu: "메뉴",
  },

  // ── Italian, formal ──────────────────────────────────────────────────────
  //
  // `Lei` in the sentences; the buttons stay infinitives, the same choice
  // clientDocCopy.js and emailCopy.js make and for the same reason — a "Chiama
  // ora" to a stranger on their own driveway is over-familiar.
  it: {
    navHome: "Home",
    navServices: "Servizi",
    navWork: "Lavori",
    navAbout: "Chi siamo",
    navQuote: "Preventivo",
    navBook: "Appuntamento",
    navFaq: "FAQ",
    navContact: "Contatti",
    ctaQuoteShort: "Preventivo",
    ctaQuote: "Richiedere un preventivo",
    ctaFreeQuote: "Preventivo gratuito",
    ctaBook: "Prenotare un appuntamento",
    call: "Chiamare",
    openNow: "Aperto",
    closedNow: "Chiuso",
    openUntil: "Aperto · chiude alle",
    closedOpens: "Chiuso · apre",
    closed: "Chiuso",
    localTrusted: "Del posto e affidabili",
    eyebrowServices: "Che cosa facciamo",
    eyebrowWork: "I nostri lavori",
    eyebrowBeforeAfter: "Prima e dopo",
    eyebrowAbout: "Chi siamo",
    eyebrowProcess: "Come funziona",
    eyebrowTestimonials: "I clienti",
    fiveStars: "5 stelle su 5",
    eyebrowCredentials: "Qualifiche",
    eyebrowNumbers: "In cifre",
    eyebrowAreas: "Dove lavoriamo",
    eyebrowQuote: "Stima gratuita",
    eyebrowBook: "Prenotare un appuntamento",
    eyebrowFaq: "Buono a sapersi",
    eyebrowContact: "Mettersi in contatto",
    headingServices: "Che cosa facciamo",
    headingWork: "I nostri lavori",
    headingBeforeAfter: "Prima e dopo",
    headingAbout: "Chi siamo",
    headingProcess: "Come funziona",
    headingTestimonials: "Che cosa dicono i clienti",
    headingCredentials: "Perché sceglierci",
    headingAreas: "Zone servite",
    headingQuote: "Ci racconti il suo progetto",
    headingBook: "Prenotare un appuntamento",
    headingFaq: "Domande frequenti",
    headingContact: "Mettersi in contatto",
    dragToCompare: "Trascini il cursore per confrontare.",
    before: "Prima",
    after: "Dopo",
    openQuoteForm: "Aprire il modulo di preventivo",
    openBookingCalendar: "Aprire il calendario",
    siteBy: "Sito di",
    clientLogin: "Area clienti",
    clientLoginHeading: "Il suo account",
    clientLoginIntro: "Inserisca l'indirizzo email che abbiamo in archivio e le invieremo un link ai suoi preventivi, fatture, visite e piani.",
    clientLoginEmail: "Indirizzo email",
    clientLoginSend: "Inviami il mio link",
    clientLoginSent: "Se è nostro cliente, un link è in arrivo. Controlli la posta in arrivo (e lo spam) tra un paio di minuti.",
    clientLoginInvalid: "Inserisca un indirizzo email valido.",
    clientLoginBusy: "Troppi tentativi. Attenda qualche minuto e riprovi.",
    clientLoginFailed: "Qualcosa è andato storto. Riprovi.",
    clientLoginNoPassword: "Nessuna password: il link nell'email è la sua chiave.",
    introQuote: "Ci vuole circa un minuto e non impegna a nulla.",
    introBook: "Scelga l'orario che preferisce e le confermiamo via email.",
    introContact: "Ci scriva e passiamo a dare un'occhiata.",
    ctaSub: "Ci racconti il lavoro e passiamo a dare un'occhiata.",
    servingArea: "Serviamo {place} e dintorni.",
    basedIn: "Abbiamo sede a {place}. Ci scriva e passiamo a dare un'occhiata.",
    workingIn: "Un progetto a {place}?",
    readyToStart: "Pronto a iniziare?",
    chooseLanguage: "Lingua",
    menu: "Menu",
  },
  ru: {
    navHome: "Главная",
    navServices: "Услуги",
    navWork: "Наши работы",
    navAbout: "О нас",
    navQuote: "Смета",
    navBook: "Запись",
    navFaq: "Вопросы",
    navContact: "Контакты",
    ctaQuoteShort: "Смета",
    ctaQuote: "Получить смету",
    ctaFreeQuote: "Бесплатная смета",
    ctaBook: "Записаться на визит",
    call: "Позвонить",
    openNow: "Открыто",
    closedNow: "Закрыто",
    openUntil: "Открыто · закрывается в",
    closedOpens: "Закрыто · открывается",
    closed: "Закрыто",
    localTrusted: "Местные и надёжные",
    eyebrowServices: "Что мы делаем",
    eyebrowWork: "Наши работы",
    eyebrowBeforeAfter: "До и после",
    eyebrowAbout: "О нас",
    eyebrowProcess: "Как это работает",
    eyebrowTestimonials: "Собственники жилья",
    fiveStars: "5 звёзд из 5",
    eyebrowCredentials: "Сертификаты",
    eyebrowNumbers: "В цифрах",
    eyebrowAreas: "Где мы работаем",
    eyebrowQuote: "Бесплатная оценка",
    eyebrowBook: "Записаться на визит",
    eyebrowFaq: "Полезно знать",
    eyebrowContact: "Связаться",
    headingServices: "Что мы делаем",
    headingWork: "Наши работы",
    headingBeforeAfter: "До и после",
    headingAbout: "О нас",
    headingProcess: "Как это работает",
    headingTestimonials: "Отзывы клиентов",
    headingCredentials: "Почему мы",
    headingAreas: "Районы обслуживания",
    headingQuote: "Расскажите о вашем проекте",
    headingBook: "Записаться на визит",
    headingFaq: "Частые вопросы",
    headingContact: "Связаться с нами",
    dragToCompare: "Потяните ползунок, чтобы сравнить.",
    before: "До",
    after: "После",
    openQuoteForm: "Открыть форму",
    openBookingCalendar: "Открыть календарь",
    siteBy: "Сайт от",
    clientLogin: "Вход для клиентов",
    clientLoginHeading: "Ваш личный кабинет",
    clientLoginIntro: "Введите адрес электронной почты, который указан у нас в вашей карточке, и мы отправим ссылку на ваши сметы, счета, визиты и планы.",
    clientLoginEmail: "Адрес электронной почты",
    clientLoginSend: "Прислать мне ссылку",
    clientLoginSent: "Если вы наш клиент, ссылка уже в пути. Проверьте входящие (и спам) через минуту-две.",
    clientLoginInvalid: "Введите действующий адрес электронной почты.",
    clientLoginBusy: "Слишком много попыток. Подождите несколько минут и попробуйте снова.",
    clientLoginFailed: "Что-то пошло не так. Попробуйте снова.",
    clientLoginNoPassword: "Пароль не нужен: ссылка в письме и есть ваш ключ.",
    introQuote: "Это займёт около минуты и ни к чему не обязывает.",
    introBook: "Выберите удобное время, и мы подтвердим по электронной почте.",
    introContact: "Напишите нам, и мы приедем посмотреть.",
    ctaSub: "Расскажите о работе, и мы приедем посмотреть.",
    servingArea: "Работаем: {place} и окрестности.",
    basedIn: "Наше местонахождение: {place}. Напишите нам, и мы приедем посмотреть.",
    workingIn: "{place} — ваш район?",
    readyToStart: "Готовы начать?",
    chooseLanguage: "Язык",
    menu: "Меню",
  },
};

/**
 * Languages this file can actually deliver a whole site in.
 *
 * BOTH conditions, intersected, and the intersection is the point:
 *
 *   - a block exists in COPY above — otherwise the picker offers Punjabi and
 *     serves an English frame, which is the control this file exists to stop;
 *   - the code is in app/i18n/languages.js — otherwise a language that is
 *     merely READY shows up in the website language picker as if it were
 *     available, and turning a language on is one decision made in one place.
 *
 * That second half is why this is not just `Object.keys(COPY)`. de and it are
 * complete in COPY, ahead of the picker on purpose (see the header), and this
 * list is served straight to the settings UI as `availableLanguages` — so
 * without the intersection, filling the table would have switched them on as a
 * side effect. They appear here the moment LANGUAGES gains them, and not
 * before.
 */
export const SITE_LANGUAGES = Object.keys(COPY).filter((c) =>
  LANGUAGE_CODES.includes(c),
);

/** The raw table, for scripts/check-language-completeness.mjs. */
export const SITE_COPY = COPY;

export function isFullyTranslated(code) {
  return SITE_LANGUAGES.includes(String(code || "").toLowerCase());
}

/**
 * The copy table for a language, falling back key-by-key to English.
 *
 * Key-by-key rather than whole-object, so adding a string to `en` doesn't render
 * as `undefined` in every other language until someone translates it — it renders
 * in English, which is wrong but readable, and readable-but-wrong beats blank.
 */
export function siteCopy(language) {
  const code = isSupported(language) ? String(language).toLowerCase() : DEFAULT_LANGUAGE;
  const table = COPY[code] || COPY[DEFAULT_LANGUAGE];
  return new Proxy(table, {
    get(target, key) {
      const v = target[key];
      if (v !== undefined) return v;
      const fallback = COPY[DEFAULT_LANGUAGE][key];
      if (fallback === undefined && typeof key === "string" && key !== "then") {
        // Loud in development, silent in production. A missing key is a bug in
        // this file, not something a visitor should ever be shown.
        if (process.env.NODE_ENV !== "production") {
          console.warn(`[siteCopy] no such key: ${String(key)}`);
        }
        return "";
      }
      return fallback;
    },
  });
}

/** Interpolate {place}-style holes. */
export function fill(template, values = {}) {
  return String(template || "").replace(/\{(\w+)\}/g, (_, k) =>
    values[k] === undefined || values[k] === null ? "" : String(values[k]),
  );
}
