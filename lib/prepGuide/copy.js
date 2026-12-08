// lib/prepGuide/copy.js
//
// The FRAME of the preparation guide — title, headings, the sentences that
// carry a name or a date — and the covering email, in every language the
// documents are offered in.
//
// The guide BODY (the checklists) is in content.*.js and exists in en/fr/es.
// The frame is here in all eleven because it is thirty short strings, the
// same rule documentLabels.js follows, and a Ukrainian client whose
// checklist is in English should at least read "Client preparation guide"
// and "We are scheduled to arrive on 12 October" in Ukrainian. Held key-for-
// key by scripts/check-language-completeness.mjs.
//
// Functions, not strings, where a value is interpolated: word order for a
// name and a date differs by language (see emailCopy.js).

import { nameThenStop } from "@/lib/i18n/companyName";

const COPY = {
  en: {
    title: "Client Preparation Guide",
    subtitle: "What to expect, and how to get ready",
    thankYou: (name, company) => `Thank you, ${name}, for choosing ${nameThenStop(company)}`,
    scheduled: (date) => `We are scheduled to arrive on ${date}.`,
    intro:
      "This guide explains how to prepare your home before we arrive and what will happen while we are there. Everything below is for the work on your quote; anything else is a separate line.",
    checklistHeading: "Your home preparation checklist",
    checklistLead: (date) => `Please complete these steps before our arrival on ${date}:`,
    importantLabel: "Important:",
    dayOfHeading: "On the day",
    processHeading: "How the work runs",
    notesHeading: (company) => `A note from ${company}`,
    afterHeading: "After the work",
    documentsHeading: "Technical documents",
    documentsLead: "The specification sheets for what we use on your job. They are attached to this email where they fit, and always available at the links below.",
    closing: "Questions before we arrive? Reply to this email or call us — we would rather answer now than on the morning.",
    // Email
    subject: (company, job, date) => `${company}: how to prepare for ${job} on ${date}`,
    emailIntro: (job, date) =>
      `We are scheduled to start ${job} on ${date}. Here is what to do before we arrive and what to expect while we are there — the full guide is attached as a PDF.`,
    emailChecklistLead: "Before we arrive:",
    emailMoreItems: (n) => `…and ${n} more in the attached guide.`,
    emailDocs: "Technical documents:",
    attachmentName: "Preparation-guide",
    documentLabel: "Preparation guide",
  },
  fr: {
    title: "Guide de préparation du client",
    subtitle: "À quoi s'attendre, et comment vous préparer",
    thankYou: (name, company) => `Merci, ${name}, d'avoir choisi ${nameThenStop(company)}`,
    scheduled: (date) => `Nous sommes prévus d'arriver le ${date}.`,
    intro:
      "Ce guide explique comment préparer votre maison avant notre arrivée et comment se déroulera notre présence. Tout ce qui suit concerne les travaux de votre soumission ; le reste est une ligne distincte.",
    checklistHeading: "Liste de préparation de votre maison",
    checklistLead: (date) => `Veuillez compléter ces étapes avant notre arrivée le ${date} :`,
    importantLabel: "Important :",
    dayOfHeading: "Le jour même",
    processHeading: "Déroulement des travaux",
    notesHeading: (company) => `Un mot de ${company}`,
    afterHeading: "Après les travaux",
    documentsHeading: "Documents techniques",
    documentsLead: "Les fiches techniques des produits utilisés sur votre chantier. Elles sont jointes à ce courriel lorsque leur taille le permet, et toujours disponibles aux liens ci-dessous.",
    closing: "Des questions avant notre arrivée ? Répondez à ce courriel ou appelez-nous — mieux vaut y répondre maintenant que le matin même.",
    subject: (company, job, date) => `${company} : comment vous préparer pour ${job} le ${date}`,
    emailIntro: (job, date) =>
      `Nous sommes prévus de commencer ${job} le ${date}. Voici quoi faire avant notre arrivée et à quoi vous attendre pendant notre présence — le guide complet est joint en PDF.`,
    emailChecklistLead: "Avant notre arrivée :",
    emailMoreItems: (n) => `… et ${n} de plus dans le guide joint.`,
    emailDocs: "Documents techniques :",
    attachmentName: "Guide-de-preparation",
    documentLabel: "Guide de préparation",
  },
  es: {
    title: "Guía de preparación para el cliente",
    subtitle: "Qué esperar y cómo prepararse",
    thankYou: (name, company) => `Gracias, ${name}, por elegir a ${nameThenStop(company)}`,
    scheduled: (date) => `Tenemos programado llegar el ${date}.`,
    intro:
      "Esta guía explica cómo preparar su casa antes de que lleguemos y qué pasará mientras estemos ahí. Todo lo que sigue es para el trabajo de su cotización; cualquier otra cosa es una línea aparte.",
    checklistHeading: "Lista de preparación de su casa",
    checklistLead: (date) => `Por favor complete estos pasos antes de nuestra llegada el ${date}:`,
    importantLabel: "Importante:",
    dayOfHeading: "El día del trabajo",
    processHeading: "Cómo se desarrolla el trabajo",
    notesHeading: (company) => `Una nota de ${company}`,
    afterHeading: "Después del trabajo",
    documentsHeading: "Documentos técnicos",
    documentsLead: "Las fichas técnicas de los productos que usamos en su trabajo. Van adjuntas a este correo cuando su tamaño lo permite, y siempre están disponibles en los enlaces de abajo.",
    closing: "¿Preguntas antes de que lleguemos? Responda a este correo o llámenos — preferimos contestar ahora que esa mañana.",
    subject: (company, job, date) => `${company}: cómo prepararse para ${job} el ${date}`,
    emailIntro: (job, date) =>
      `Tenemos programado empezar ${job} el ${date}. Esto es lo que hay que hacer antes de que lleguemos y qué esperar mientras estemos ahí — la guía completa va adjunta en PDF.`,
    emailChecklistLead: "Antes de que lleguemos:",
    emailMoreItems: (n) => `… y ${n} más en la guía adjunta.`,
    emailDocs: "Documentos técnicos:",
    attachmentName: "Guia-de-preparacion",
    documentLabel: "Guía de preparación",
  },
  uk: {
    title: "Посібник з підготовки для клієнта",
    subtitle: "Чого очікувати і як підготуватися",
    thankYou: (name, company) => `Дякуємо, ${name}, що обрали ${nameThenStop(company)}`,
    scheduled: (date) => `Ми плануємо прибути ${date}.`,
    intro:
      "Цей посібник пояснює, як підготувати ваш дім до нашого приїзду і що відбуватиметься під час робіт. Усе нижче стосується робіт із вашого кошторису; решта — окремий рядок.",
    checklistHeading: "Перелік підготовки вашого дому",
    checklistLead: (date) => `Будь ласка, виконайте ці кроки до нашого приїзду ${date}:`,
    importantLabel: "Важливо:",
    dayOfHeading: "У день робіт",
    processHeading: "Як проходять роботи",
    notesHeading: (company) => `Примітка від ${company}`,
    afterHeading: "Після робіт",
    documentsHeading: "Технічні документи",
    documentsLead: "Технічні характеристики продуктів, які ми використовуємо на вашому об'єкті. Вони додані до цього листа, якщо дозволяє розмір, і завжди доступні за посиланнями нижче.",
    closing: "Є запитання до нашого приїзду? Дайте відповідь на цей лист або зателефонуйте — краще відповісти зараз, ніж того ранку.",
    subject: (company, job, date) => `${company}: як підготуватися до ${job} ${date}`,
    emailIntro: (job, date) =>
      `Ми плануємо розпочати ${job} ${date}. Ось що зробити до нашого приїзду і чого очікувати під час робіт — повний посібник додано у PDF.`,
    emailChecklistLead: "До нашого приїзду:",
    emailMoreItems: (n) => `… і ще ${n} у доданому посібнику.`,
    emailDocs: "Технічні документи:",
    attachmentName: "Posibnyk-z-pidhotovky",
    documentLabel: "Посібник з підготовки",
  },
  ru: {
    title: "Памятка по подготовке для клиента",
    subtitle: "Что будет происходить и как подготовиться",
    thankYou: (name, company) => `Спасибо, ${name}, что выбрали ${nameThenStop(company)}`,
    scheduled: (date) => `Мы планируем приехать ${date}.`,
    intro:
      "Эта памятка объясняет, как подготовить дом до нашего приезда и что будет происходить во время работ. Всё перечисленное ниже относится к работам из вашей сметы; остальное — отдельная позиция.",
    checklistHeading: "Что подготовить в доме",
    checklistLead: (date) => `Пожалуйста, сделайте это до нашего приезда ${date}:`,
    importantLabel: "Важно:",
    dayOfHeading: "В день работ",
    processHeading: "Как идут работы",
    notesHeading: (company) => `Примечание от ${company}`,
    afterHeading: "После работ",
    documentsHeading: "Технические документы",
    documentsLead: "Технические характеристики материалов, которые мы используем на вашем объекте. Они приложены к этому письму, если позволяет размер, и всегда доступны по ссылкам ниже.",
    closing: "Остались вопросы до нашего приезда? Ответьте на это письмо или позвоните — лучше ответить сейчас, чем утром в день работ.",
    // Email
    subject: (company, job, date) => `${company}: как подготовиться к ${job} ${date}`,
    emailIntro: (job, date) =>
      `Мы планируем начать ${job} ${date}. Вот что сделать до нашего приезда и чего ожидать во время работ — полная памятка приложена в PDF.`,
    emailChecklistLead: "До нашего приезда:",
    // Postposed, so the numeral does not govern the noun: Russian needs four
    // forms after a count and this is a flat string. See lib/i18n/plurals.js.
    emailMoreItems: (n) => `…и ещё в приложенной памятке: ${n}.`,
    emailDocs: "Технические документы:",
    attachmentName: "Pamyatka-po-podgotovke",
    documentLabel: "Памятка по подготовке",
  },
  pa: {
    title: "ਗਾਹਕ ਤਿਆਰੀ ਗਾਈਡ",
    subtitle: "ਕੀ ਉਮੀਦ ਕਰਨੀ ਹੈ, ਅਤੇ ਤਿਆਰੀ ਕਿਵੇਂ ਕਰਨੀ ਹੈ",
    thankYou: (name, company) => `${name}, ${company} ਨੂੰ ਚੁਣਨ ਲਈ ਧੰਨਵਾਦ।`,
    scheduled: (date) => `ਅਸੀਂ ${date} ਨੂੰ ਪਹੁੰਚਣ ਦੀ ਯੋਜਨਾ ਬਣਾਈ ਹੈ।`,
    intro:
      "ਇਹ ਗਾਈਡ ਦੱਸਦੀ ਹੈ ਕਿ ਸਾਡੇ ਆਉਣ ਤੋਂ ਪਹਿਲਾਂ ਆਪਣੇ ਘਰ ਨੂੰ ਕਿਵੇਂ ਤਿਆਰ ਕਰਨਾ ਹੈ ਅਤੇ ਸਾਡੇ ਉੱਥੇ ਹੁੰਦਿਆਂ ਕੀ ਹੋਵੇਗਾ। ਹੇਠਾਂ ਸਭ ਕੁਝ ਤੁਹਾਡੇ ਕੋਟ ਦੇ ਕੰਮ ਲਈ ਹੈ; ਬਾਕੀ ਕੁਝ ਵੀ ਵੱਖਰੀ ਲਾਈਨ ਹੈ।",
    checklistHeading: "ਤੁਹਾਡੇ ਘਰ ਦੀ ਤਿਆਰੀ ਸੂਚੀ",
    checklistLead: (date) => `ਕਿਰਪਾ ਕਰਕੇ ${date} ਨੂੰ ਸਾਡੇ ਪਹੁੰਚਣ ਤੋਂ ਪਹਿਲਾਂ ਇਹ ਕਦਮ ਪੂਰੇ ਕਰੋ:`,
    importantLabel: "ਜ਼ਰੂਰੀ:",
    dayOfHeading: "ਕੰਮ ਵਾਲੇ ਦਿਨ",
    processHeading: "ਕੰਮ ਕਿਵੇਂ ਚੱਲਦਾ ਹੈ",
    notesHeading: (company) => `${company} ਵੱਲੋਂ ਇੱਕ ਨੋਟ`,
    afterHeading: "ਕੰਮ ਤੋਂ ਬਾਅਦ",
    documentsHeading: "ਤਕਨੀਕੀ ਦਸਤਾਵੇਜ਼",
    documentsLead: "ਤੁਹਾਡੇ ਕੰਮ ਵਿੱਚ ਵਰਤੇ ਜਾਣ ਵਾਲੇ ਉਤਪਾਦਾਂ ਦੀਆਂ ਸਪੈਸੀਫਿਕੇਸ਼ਨ ਸ਼ੀਟਾਂ। ਜਿੱਥੇ ਆਕਾਰ ਇਜਾਜ਼ਤ ਦਿੰਦਾ ਹੈ ਉਹ ਇਸ ਈਮੇਲ ਨਾਲ ਨੱਥੀ ਹਨ, ਅਤੇ ਹੇਠਾਂ ਦਿੱਤੇ ਲਿੰਕਾਂ 'ਤੇ ਹਮੇਸ਼ਾ ਉਪਲਬਧ ਹਨ।",
    closing: "ਸਾਡੇ ਆਉਣ ਤੋਂ ਪਹਿਲਾਂ ਕੋਈ ਸਵਾਲ? ਇਸ ਈਮੇਲ ਦਾ ਜਵਾਬ ਦਿਓ ਜਾਂ ਸਾਨੂੰ ਕਾਲ ਕਰੋ — ਅਸੀਂ ਉਸ ਸਵੇਰ ਦੀ ਬਜਾਏ ਹੁਣੇ ਜਵਾਬ ਦੇਣਾ ਪਸੰਦ ਕਰਾਂਗੇ।",
    subject: (company, job, date) => `${company}: ${date} ਨੂੰ ${job} ਲਈ ਤਿਆਰੀ ਕਿਵੇਂ ਕਰਨੀ ਹੈ`,
    emailIntro: (job, date) =>
      `ਅਸੀਂ ${date} ਨੂੰ ${job} ਸ਼ੁਰੂ ਕਰਨ ਦੀ ਯੋਜਨਾ ਬਣਾਈ ਹੈ। ਸਾਡੇ ਆਉਣ ਤੋਂ ਪਹਿਲਾਂ ਕੀ ਕਰਨਾ ਹੈ ਅਤੇ ਸਾਡੇ ਉੱਥੇ ਹੁੰਦਿਆਂ ਕੀ ਉਮੀਦ ਕਰਨੀ ਹੈ — ਪੂਰੀ ਗਾਈਡ PDF ਵਜੋਂ ਨੱਥੀ ਹੈ।`,
    emailChecklistLead: "ਸਾਡੇ ਆਉਣ ਤੋਂ ਪਹਿਲਾਂ:",
    emailMoreItems: (n) => `… ਅਤੇ ਨੱਥੀ ਗਾਈਡ ਵਿੱਚ ${n} ਹੋਰ।`,
    emailDocs: "ਤਕਨੀਕੀ ਦਸਤਾਵੇਜ਼:",
    attachmentName: "Tiyari-guide",
    documentLabel: "ਤਿਆਰੀ ਗਾਈਡ",
  },
  tl: {
    title: "Gabay sa Paghahanda para sa Kliyente",
    subtitle: "Ano ang aasahan, at paano maghanda",
    thankYou: (name, company) => `Salamat, ${name}, sa pagpili sa ${nameThenStop(company)}`,
    scheduled: (date) => `Nakatakda kaming dumating sa ${date}.`,
    intro:
      "Ipinapaliwanag ng gabay na ito kung paano ihanda ang inyong tahanan bago kami dumating at kung ano ang mangyayari habang nandoon kami. Lahat ng nasa ibaba ay para sa trabahong nasa inyong quote; ang iba pa ay hiwalay na linya.",
    checklistHeading: "Checklist ng paghahanda ng inyong tahanan",
    checklistLead: (date) => `Pakikumpleto ang mga hakbang na ito bago ang pagdating namin sa ${date}:`,
    importantLabel: "Mahalaga:",
    dayOfHeading: "Sa araw ng trabaho",
    processHeading: "Paano tumatakbo ang trabaho",
    notesHeading: (company) => `Paalala mula sa ${company}`,
    afterHeading: "Pagkatapos ng trabaho",
    documentsHeading: "Mga teknikal na dokumento",
    documentsLead: "Ang mga specification sheet ng mga produktong ginagamit namin sa inyong trabaho. Nakalakip ang mga ito sa email na ito kung kasya, at laging makukuha sa mga link sa ibaba.",
    closing: "May tanong bago kami dumating? Sumagot sa email na ito o tawagan kami — mas gusto naming sumagot ngayon kaysa sa umagang iyon.",
    subject: (company, job, date) => `${company}: paano maghanda para sa ${job} sa ${date}`,
    emailIntro: (job, date) =>
      `Nakatakda kaming simulan ang ${job} sa ${date}. Narito ang dapat gawin bago kami dumating at ang aasahan habang nandoon kami — nakalakip ang buong gabay bilang PDF.`,
    emailChecklistLead: "Bago kami dumating:",
    emailMoreItems: (n) => `… at ${n} pa sa nakalakip na gabay.`,
    emailDocs: "Mga teknikal na dokumento:",
    attachmentName: "Gabay-sa-paghahanda",
    documentLabel: "Gabay sa paghahanda",
  },
  de: {
    title: "Vorbereitungsleitfaden für Kunden",
    subtitle: "Was Sie erwartet und wie Sie sich vorbereiten",
    thankYou: (name, company) => `Vielen Dank, ${name}, dass Sie sich für ${company} entschieden haben.`,
    scheduled: (date) => `Wir kommen voraussichtlich am ${date}.`,
    intro:
      "Dieser Leitfaden erklärt, wie Sie Ihr Zuhause vor unserer Ankunft vorbereiten und was während unserer Arbeit geschieht. Alles Folgende gilt für die Arbeiten in Ihrem Angebot; alles andere ist eine eigene Position.",
    checklistHeading: "Ihre Vorbereitungs-Checkliste",
    checklistLead: (date) => `Bitte erledigen Sie diese Schritte vor unserer Ankunft am ${date}:`,
    importantLabel: "Wichtig:",
    dayOfHeading: "Am Arbeitstag",
    processHeading: "So läuft die Arbeit ab",
    notesHeading: (company) => `Ein Hinweis von ${company}`,
    afterHeading: "Nach der Arbeit",
    documentsHeading: "Technische Unterlagen",
    documentsLead: "Die Datenblätter der Produkte, die wir bei Ihnen verwenden. Sie sind dieser E-Mail beigefügt, soweit die Größe es zulässt, und stets über die Links unten abrufbar.",
    closing: "Fragen vor unserer Ankunft? Antworten Sie auf diese E-Mail oder rufen Sie uns an — lieber jetzt als am Morgen selbst.",
    subject: (company, job, date) => `${company}: So bereiten Sie sich auf ${job} am ${date} vor`,
    emailIntro: (job, date) =>
      `Wir beginnen voraussichtlich am ${date} mit ${job}. Hier steht, was vor unserer Ankunft zu tun ist und was Sie während der Arbeit erwartet — der vollständige Leitfaden ist als PDF beigefügt.`,
    emailChecklistLead: "Vor unserer Ankunft:",
    emailMoreItems: (n) => `… und ${n} weitere im beigefügten Leitfaden.`,
    emailDocs: "Technische Unterlagen:",
    attachmentName: "Vorbereitungsleitfaden",
    documentLabel: "Vorbereitungsleitfaden",
  },
  it: {
    title: "Guida alla preparazione per il cliente",
    subtitle: "Cosa aspettarsi e come prepararsi",
    thankYou: (name, company) => `Grazie, ${name}, per aver scelto ${nameThenStop(company)}`,
    scheduled: (date) => `Il nostro arrivo è previsto per il ${date}.`,
    intro:
      "Questa guida spiega come preparare la casa prima del nostro arrivo e cosa succederà mentre siamo da voi. Tutto ciò che segue riguarda i lavori del vostro preventivo; il resto è una voce separata.",
    checklistHeading: "La lista di preparazione della vostra casa",
    checklistLead: (date) => `Vi chiediamo di completare questi passaggi prima del nostro arrivo il ${date}:`,
    importantLabel: "Importante:",
    dayOfHeading: "Il giorno dei lavori",
    processHeading: "Come si svolgono i lavori",
    notesHeading: (company) => `Una nota da ${company}`,
    afterHeading: "Dopo i lavori",
    documentsHeading: "Documenti tecnici",
    documentsLead: "Le schede tecniche dei prodotti che usiamo per il vostro lavoro. Sono allegate a questa email quando le dimensioni lo consentono, e sempre disponibili ai link qui sotto.",
    closing: "Domande prima del nostro arrivo? Rispondete a questa email o chiamateci — meglio rispondere ora che quella mattina.",
    subject: (company, job, date) => `${company}: come prepararsi per ${job} il ${date}`,
    emailIntro: (job, date) =>
      `Il nostro inizio di ${job} è previsto per il ${date}. Ecco cosa fare prima del nostro arrivo e cosa aspettarsi mentre siamo da voi — la guida completa è allegata in PDF.`,
    emailChecklistLead: "Prima del nostro arrivo:",
    emailMoreItems: (n) => `… e altri ${n} nella guida allegata.`,
    emailDocs: "Documenti tecnici:",
    attachmentName: "Guida-alla-preparazione",
    documentLabel: "Guida alla preparazione",
  },
  // ── Simplified Chinese, added 2026-12-07 ────────────────────────────────
  //
  // At the end rather than beside `ru`: that pair sits together because both
  // are Cyrillic and a translator fixing one reads the other, which is not a
  // reason that applies here. End-of-table is also where `de` and `it` went,
  // and it keeps zh before ko exactly as app/i18n/languages.js orders them.
  //
  // This guide is PRINTED, so every Hanzi here is inside the bundled Noto
  // Sans SC cut (GB 2312 level 1); a character outside it is a blank box on a
  // homeowner's paper, not a fallback glyph. Checked with the same sweep
  // scripts/check-cjk-pdf-charset.mjs runs — note that this table is NOT on
  // that script's list, so nothing in CI holds it yet.
  //
  // `您` throughout: the reader is a homeowner, not a colleague.
  zh: {
    title: "客户准备指南",
    subtitle: "将会发生什么，以及如何做好准备",
    thankYou: (name, company) => `${name}，感谢您选择 ${nameThenStop(company)}`,
    scheduled: (date) => `我们计划于 ${date} 到场。`,
    intro:
      "本指南说明在我们到场之前应如何准备您的住宅，以及我们在场期间会发生什么。以下内容都针对您报价单上的工程；其他任何项目都是单独的一项。",
    checklistHeading: "您的住宅准备清单",
    checklistLead: (date) => `请在我们 ${date} 到场之前完成以下步骤：`,
    importantLabel: "重要：",
    dayOfHeading: "施工当天",
    processHeading: "工程如何进行",
    notesHeading: (company) => `${company} 的留言`,
    afterHeading: "施工之后",
    documentsHeading: "技术文件",
    documentsLead: "我们在您工程中使用的产品的技术规格表。尺寸允许时随本邮件附上，并始终可通过下方链接查看。",
    closing: "我们到场之前有问题吗？回复此邮件或致电我们——我们宁愿现在解答，而不是在当天早上。",
    // Email
    subject: (company, job, date) => `${company}：如何为 ${date} 的 ${job} 做好准备`,
    emailIntro: (job, date) =>
      `我们计划于 ${date} 开始 ${job}。以下是我们到场之前要做的事，以及我们在场期间会发生什么——完整指南以 PDF 附于此邮件。`,
    emailChecklistLead: "我们到场之前：",
    // One form, not two: Chinese marks no grammatical number, so there is no
    // one/many branch to collapse and no "s" to leave behind on 项.
    emailMoreItems: (n) => `……附带指南中还有 ${n} 项。`,
    emailDocs: "技术文件：",
    attachmentName: "Zhunbei-zhinan",
    documentLabel: "准备指南",
  },
  // ── Korean, added 2026-12-07 ────────────────────────────────────────────
  //
  // Korean postpositions inflect on the SOUND of the word before them (은/는,
  // 이/가, 을/를, 와/과, 으로/로), and the words before them here are a client
  // name, a company name, a job title and a date that this code cannot see.
  // So no particle is ever attached straight to an interpolation: the slots
  // take 님, 의 and 에, which never change, and where a case particle is
  // genuinely needed a fixed Korean noun carries it — `${job} 작업을`, not
  // `${job}을`. thankYou is the one that forced a rewording: "choosing
  // ${company}" needs 을/를, so it reads "${company}의 서비스를 선택해".
  //
  // Printed, like the Chinese above: every syllable is inside the bundled
  // Noto Sans KR cut (KS X 1001, 2,350 of 11,172), checked the same way.
  //
  // Polite -습니다/-세요 throughout — the reader is a homeowner.
  ko: {
    title: "고객 준비 안내서",
    subtitle: "무엇을 예상하고 어떻게 준비하는지",
    thankYou: (name, company) => `${name} 님, ${company}의 서비스를 선택해 주셔서 감사합니다.`,
    scheduled: (date) => `${date}에 방문할 예정입니다.`,
    intro:
      "이 안내서는 저희가 방문하기 전에 집을 어떻게 준비하는지와 저희가 작업하는 동안 무엇이 진행되는지를 설명합니다. 아래 내용은 모두 견적서에 있는 작업에 관한 것이며, 그 밖의 것은 별도 항목입니다.",
    checklistHeading: "집 준비 점검 목록",
    checklistLead: (date) => `${date}에 저희가 방문하기 전에 다음 단계를 완료해 주세요:`,
    importantLabel: "중요:",
    dayOfHeading: "작업 당일",
    processHeading: "작업이 진행되는 방식",
    notesHeading: (company) => `${company}의 한마디`,
    afterHeading: "작업 후",
    documentsHeading: "기술 문서",
    documentsLead: "고객님의 작업에 사용하는 제품의 규격서입니다. 크기가 허용되는 경우 이 이메일에 첨부되며, 아래 링크에서 항상 확인하실 수 있습니다.",
    closing: "방문 전에 질문이 있으십니까? 이 이메일에 답장하거나 전화해 주세요 — 당일 아침보다 지금 답변드리는 편이 좋습니다.",
    // Email
    subject: (company, job, date) => `${company}: ${date} ${job} 준비 방법`,
    emailIntro: (job, date) =>
      `${date}에 ${job} 작업을 시작할 예정입니다. 저희가 방문하기 전에 해야 할 일과 작업 중에 예상되는 사항은 아래와 같습니다 — 전체 안내서는 PDF로 첨부되어 있습니다.`,
    emailChecklistLead: "저희가 방문하기 전에:",
    // One form: Korean marks no grammatical number either, and 개 is the
    // counter, so the numeral needs nothing else after it.
    emailMoreItems: (n) => `… 첨부된 안내서에 ${n}개가 더 있습니다.`,
    emailDocs: "기술 문서:",
    attachmentName: "Junbi-annaeseo",
    documentLabel: "준비 안내서",
  },
};

export const PREP_GUIDE_COPY = COPY;
export const PREP_GUIDE_COPY_LANGUAGES = Object.keys(COPY);

/** The frame for one language, falling back to English per LANGUAGE. */
export function prepGuideCopy(language) {
  const base = String(language || "")
    .trim()
    .toLowerCase()
    .split(/[-_]/)[0];
  return COPY[base] || COPY.en;
}
