// lib/i18n/emailStarterCopy.js
//
// The words of FieldQuo's starter email templates, in every document language.
//
// ══ Why a catalogue, and not the model ═════════════════════════════════════
//
// A starter template is FieldQuo's text, handed to a company to edit — the
// same kind of string as every other catalogue in lib/i18n. Until 2026-10-03
// it was English for every company (app/data/emailTemplateBlocks.js held the
// sentences inline), so a francophone contractor in Gatineau opened "Your
// quote is ready" and had to translate FieldQuo's own starter by hand before
// it could go anywhere. These are hand-written, reviewed like the rest of the
// catalogues, and cost nothing at runtime. The model only ever translates a
// company's OWN wording (lib/email/templateTranslation.js) — never this file.
//
// ══ Which language a starter is created in ═════════════════════════════════
//
// The COMPANY's (Company.defaultLanguage), when the company creates a template
// from a starter or seeds the defaults. A template is authored in the
// company's language; the version a client in another language receives is a
// reviewed translation of THAT (lib/email/templateTranslation.js), and the
// template row records which language it was written in
// (DocumentTemplate.language).
//
// ══ Merge tokens are not words ═════════════════════════════════════════════
//
// Every {{token}} in an English string appears, unchanged and the same number
// of times, in every translation. scripts/check-email-template-translation.mjs
// holds that with the same verifier the AI translations are held to — a
// starter that dropped {{clientName}} in Punjabi would greet nobody.
//
// The progress block's stage names are NOT here: they are stored in English
// (LIFECYCLE_STAGES) and translated at RENDER time into the reader's language
// by lib/email/renderTemplateSections.js's stageLabel, which is better than a
// stored translation — a French company's quote email to an English client
// says "Quote", not "Devis".

export const STARTER_COPY = {
  en: {
    subjects: {
      quote_email: "Your quote from {{companyName}} is ready",
      instructions_email: "You're booked in — what to expect on {{projectStartDate}}",
      receipt_email: "Payment received — thank you, {{clientName}}",
      follow_up_email: "Still thinking it over, {{clientName}}?",
      marketing_email: "A note from {{companyName}}",
      custom_email: "A message from {{companyName}}",
    },
    quote: {
      heading: "Your quote is ready",
      intro:
        "Hi {{clientName}},\n\nThank you for the opportunity to earn your business. We've put together a detailed quote for {{jobTitle}} — everything is broken out below so you can see exactly what's included.\n\nJob address: {{clientAddress}}",
      lineItemsTitle: "Your quote",
      button: "View & approve your quote",
      includes:
        "Every job includes:\n• Full preparation and protection of the surrounding area\n• Premium materials and professional application\n• Complete cleanup and a final walkthrough with you\n• Our workmanship guarantee",
      closing:
        "Questions, or want to adjust anything? Just reply to this email or give us a call — we're happy to talk it through.",
    },
    instructions: {
      heading: "You're all set",
      intro:
        "Hi {{clientName}},\n\nGreat news — {{jobTitle}} is confirmed and on the schedule. Here's everything you need to know before we arrive.",
      booking:
        "Your booking:\n• Address — {{clientAddress}}\n• Start date — {{projectStartDate}}\n• Estimated completion — {{projectEndDate}}",
      prepare:
        "How to prepare:\n• Clear the work area of personal items and furniture where possible\n• Make sure we have clear access to the job site on the start date\n• Keep pets in a separate area during work hours\n• We'll walk you through the finished work before we call the job complete",
      closing: "Something come up? Let us know as early as you can and we'll find another slot.",
    },
    receipt: {
      heading: "Payment received — thank you",
      intro:
        "Hi {{clientName}},\n\nThis confirms we've received your payment of {{amountPaid}}. Here's your receipt.",
      lineItemsTitle: "Receipt",
      balance: "Balance remaining: {{balanceDue}}",
      button: "View your invoice",
      closing: "Thank you for your business — we genuinely appreciate it.",
    },
    followUp: {
      heading: "Still thinking it over?",
      intro:
        "Hi {{clientName}},\n\nWe wanted to check in on quote #{{quoteNumber}} for {{jobTitle}}. It's still available at {{quoteTotal}}, and we'd love to get you on the schedule.\n\nIf anything's holding you up — timing, budget, scope — just reply and tell us. We can usually work something out.",
      button: "View your quote",
      closing: "No longer need it? Reply and let us know, and we'll stop following up.",
    },
    marketing: {
      heading: "A quick note from {{companyName}}",
      intro:
        "Hi {{clientName}},\n\nWrite your message here — an offer, a seasonal reminder, or an update about your business.",
      imageAlt: "Add a photo of your work",
      button: "Get a free quote",
      footer: "You're receiving this because you're a customer of {{companyName}}.",
    },
    custom: {
      heading: "Hello {{clientName}}",
    },
    // What a block says the moment it is added in the editor.
    blockDefaults: {
      heading: "Heading text",
      text: "Write a paragraph here…",
      button: "Click here",
    },
  },

  fr: {
    subjects: {
      quote_email: "Votre soumission de {{companyName}} est prête",
      instructions_email: "Votre réservation est confirmée — à quoi vous attendre le {{projectStartDate}}",
      receipt_email: "Paiement reçu — merci, {{clientName}}",
      follow_up_email: "Vous y pensez encore, {{clientName}} ?",
      marketing_email: "Un mot de {{companyName}}",
      custom_email: "Un message de {{companyName}}",
    },
    quote: {
      heading: "Votre soumission est prête",
      intro:
        "Bonjour {{clientName}},\n\nMerci de nous donner l'occasion de travailler pour vous. Nous avons préparé une soumission détaillée pour {{jobTitle}} — tout est ventilé ci-dessous pour que vous voyiez exactement ce qui est inclus.\n\nAdresse des travaux : {{clientAddress}}",
      lineItemsTitle: "Votre soumission",
      button: "Consulter et approuver votre soumission",
      includes:
        "Chaque projet comprend :\n• La préparation complète et la protection des surfaces environnantes\n• Des matériaux haut de gamme et une application professionnelle\n• Un nettoyage complet et une visite finale avec vous\n• Notre garantie sur la main-d'œuvre",
      closing:
        "Des questions, ou envie de modifier quelque chose ? Répondez simplement à ce courriel ou appelez-nous — nous en discuterons volontiers.",
    },
    instructions: {
      heading: "Tout est prêt",
      intro:
        "Bonjour {{clientName}},\n\nBonne nouvelle — {{jobTitle}} est confirmé et inscrit à notre calendrier. Voici tout ce que vous devez savoir avant notre arrivée.",
      booking:
        "Votre réservation :\n• Adresse — {{clientAddress}}\n• Date de début — {{projectStartDate}}\n• Fin prévue — {{projectEndDate}}",
      prepare:
        "Comment vous préparer :\n• Dans la mesure du possible, dégagez la zone de travail des objets personnels et des meubles\n• Assurez-nous un accès libre au chantier à la date de début\n• Gardez vos animaux dans une autre pièce pendant les heures de travail\n• Nous ferons le tour des travaux terminés avec vous avant de considérer le projet comme achevé",
      closing: "Un imprévu ? Prévenez-nous le plus tôt possible et nous trouverons une autre plage horaire.",
    },
    receipt: {
      heading: "Paiement reçu — merci",
      intro:
        "Bonjour {{clientName}},\n\nNous confirmons la réception de votre paiement de {{amountPaid}}. Voici votre reçu.",
      lineItemsTitle: "Reçu",
      balance: "Solde restant : {{balanceDue}}",
      button: "Voir votre facture",
      closing: "Merci de votre confiance — nous l'apprécions sincèrement.",
    },
    followUp: {
      heading: "Vous y pensez encore ?",
      intro:
        "Bonjour {{clientName}},\n\nNous voulions faire le point sur la soumission n° {{quoteNumber}} pour {{jobTitle}}. Elle est toujours offerte au prix de {{quoteTotal}}, et nous serions ravis de vous inscrire à notre calendrier.\n\nSi quelque chose vous retient — le moment, le budget, l'étendue des travaux — répondez-nous simplement. Nous trouvons généralement une solution.",
      button: "Voir votre soumission",
      closing: "Vous n'en avez plus besoin ? Répondez-nous pour nous le dire et nous cesserons nos relances.",
    },
    marketing: {
      heading: "Un petit mot de {{companyName}}",
      intro:
        "Bonjour {{clientName}},\n\nÉcrivez votre message ici — une offre, un rappel saisonnier ou des nouvelles de votre entreprise.",
      imageAlt: "Ajoutez une photo de vos réalisations",
      button: "Obtenir une soumission gratuite",
      footer: "Vous recevez ce courriel parce que vous êtes client de {{companyName}}.",
    },
    custom: {
      heading: "Bonjour {{clientName}}",
    },
    blockDefaults: {
      heading: "Texte du titre",
      text: "Écrivez un paragraphe ici…",
      button: "Cliquez ici",
    },
  },

  es: {
    subjects: {
      quote_email: "Su presupuesto de {{companyName}} está listo",
      instructions_email: "Su reserva está confirmada — qué esperar el {{projectStartDate}}",
      receipt_email: "Pago recibido — gracias, {{clientName}}",
      follow_up_email: "¿Todavía lo está pensando, {{clientName}}?",
      marketing_email: "Una nota de {{companyName}}",
      custom_email: "Un mensaje de {{companyName}}",
    },
    quote: {
      heading: "Su presupuesto está listo",
      intro:
        "Hola {{clientName}}:\n\nGracias por la oportunidad de trabajar con usted. Hemos preparado un presupuesto detallado para {{jobTitle}}; todo está desglosado a continuación para que vea exactamente qué incluye.\n\nDirección del trabajo: {{clientAddress}}",
      lineItemsTitle: "Su presupuesto",
      button: "Ver y aprobar su presupuesto",
      includes:
        "Todos nuestros trabajos incluyen:\n• Preparación completa y protección del área circundante\n• Materiales de primera calidad y aplicación profesional\n• Limpieza completa y una revisión final con usted\n• Nuestra garantía de mano de obra",
      closing:
        "¿Tiene preguntas o quiere ajustar algo? Simplemente responda a este correo o llámenos; con gusto lo conversamos.",
    },
    instructions: {
      heading: "Todo está listo",
      intro:
        "Hola {{clientName}}:\n\nBuenas noticias: {{jobTitle}} está confirmado y en nuestro calendario. Esto es todo lo que necesita saber antes de que lleguemos.",
      booking:
        "Su reserva:\n• Dirección — {{clientAddress}}\n• Fecha de inicio — {{projectStartDate}}\n• Finalización estimada — {{projectEndDate}}",
      prepare:
        "Cómo prepararse:\n• En la medida de lo posible, despeje el área de trabajo de objetos personales y muebles\n• Asegúrese de que tengamos acceso libre al lugar de trabajo en la fecha de inicio\n• Mantenga a sus mascotas en un área separada durante el horario de trabajo\n• Revisaremos con usted el trabajo terminado antes de darlo por concluido",
      closing: "¿Surgió algún imprevisto? Avísenos lo antes posible y buscaremos otra fecha.",
    },
    receipt: {
      heading: "Pago recibido — gracias",
      intro:
        "Hola {{clientName}}:\n\nLe confirmamos que hemos recibido su pago de {{amountPaid}}. Aquí tiene su recibo.",
      lineItemsTitle: "Recibo",
      balance: "Saldo pendiente: {{balanceDue}}",
      button: "Ver su factura",
      closing: "Gracias por su confianza; de verdad lo apreciamos.",
    },
    followUp: {
      heading: "¿Todavía lo está pensando?",
      intro:
        "Hola {{clientName}}:\n\nQueríamos darle seguimiento al presupuesto n.º {{quoteNumber}} para {{jobTitle}}. Sigue disponible por {{quoteTotal}} y nos encantaría incluirlo en nuestro calendario.\n\nSi algo lo detiene —los tiempos, el presupuesto, el alcance—, simplemente responda y cuéntenos. Por lo general encontramos una solución.",
      button: "Ver su presupuesto",
      closing: "¿Ya no lo necesita? Responda y avísenos, y dejaremos de darle seguimiento.",
    },
    marketing: {
      heading: "Una breve nota de {{companyName}}",
      intro:
        "Hola {{clientName}}:\n\nEscriba aquí su mensaje: una oferta, un recordatorio de temporada o una novedad sobre su empresa.",
      imageAlt: "Agregue una foto de su trabajo",
      button: "Pida un presupuesto gratis",
      footer: "Recibe este correo porque es cliente de {{companyName}}.",
    },
    custom: {
      heading: "Hola {{clientName}}",
    },
    blockDefaults: {
      heading: "Texto del título",
      text: "Escriba un párrafo aquí…",
      button: "Haga clic aquí",
    },
  },

  uk: {
    subjects: {
      quote_email: "Ваш кошторис від {{companyName}} готовий",
      instructions_email: "Ваш запис підтверджено — чого очікувати {{projectStartDate}}",
      receipt_email: "Оплату отримано — дякуємо, {{clientName}}",
      follow_up_email: "Ще обмірковуєте, {{clientName}}?",
      marketing_email: "Повідомлення від {{companyName}}",
      custom_email: "Лист від {{companyName}}",
    },
    quote: {
      heading: "Ваш кошторис готовий",
      intro:
        "Вітаємо, {{clientName}}!\n\nДякуємо за можливість попрацювати для вас. Ми підготували детальний кошторис для {{jobTitle}} — нижче все розписано, щоб ви точно бачили, що входить у вартість.\n\nАдреса робіт: {{clientAddress}}",
      lineItemsTitle: "Ваш кошторис",
      button: "Переглянути й затвердити кошторис",
      includes:
        "Кожна робота включає:\n• Повну підготовку та захист прилеглої площі\n• Матеріали преміум-класу та професійне виконання\n• Повне прибирання та фінальний огляд разом із вами\n• Нашу гарантію на роботу",
      closing:
        "Є запитання або хочете щось змінити? Просто дайте відповідь на цей лист або зателефонуйте нам — ми охоче все обговоримо.",
    },
    instructions: {
      heading: "Усе готово",
      intro:
        "Вітаємо, {{clientName}}!\n\nЧудова новина — {{jobTitle}} підтверджено й внесено до графіка. Ось усе, що потрібно знати до нашого приїзду.",
      booking:
        "Ваш запис:\n• Адреса — {{clientAddress}}\n• Дата початку — {{projectStartDate}}\n• Орієнтовне завершення — {{projectEndDate}}",
      prepare:
        "Як підготуватися:\n• За можливості звільніть робочу зону від особистих речей і меблів\n• Забезпечте нам вільний доступ до об'єкта в день початку робіт\n• Тримайте домашніх тварин в окремому приміщенні в робочі години\n• Перед завершенням робіт ми разом із вами оглянемо результат",
      closing: "Щось змінилося? Повідомте нас якомога раніше, і ми знайдемо інший час.",
    },
    receipt: {
      heading: "Оплату отримано — дякуємо",
      intro:
        "Вітаємо, {{clientName}}!\n\nПідтверджуємо, що ми отримали ваш платіж на суму {{amountPaid}}. Ось ваша квитанція.",
      lineItemsTitle: "Квитанція",
      balance: "Залишок до сплати: {{balanceDue}}",
      button: "Переглянути рахунок",
      closing: "Дякуємо, що обрали нас, — ми щиро це цінуємо.",
    },
    followUp: {
      heading: "Ще обмірковуєте?",
      intro:
        "Вітаємо, {{clientName}}!\n\nХотіли нагадати про кошторис № {{quoteNumber}} для {{jobTitle}}. Він досі дійсний за ціною {{quoteTotal}}, і ми будемо раді внести вас до графіка.\n\nЯкщо вас щось стримує — терміни, бюджет, обсяг робіт — просто напишіть нам у відповідь. Зазвичай ми знаходимо рішення.",
      button: "Переглянути кошторис",
      closing: "Більше не актуально? Напишіть нам у відповідь, і ми перестанемо нагадувати.",
    },
    marketing: {
      heading: "Коротке повідомлення від {{companyName}}",
      intro:
        "Вітаємо, {{clientName}}!\n\nНапишіть тут своє повідомлення — пропозицію, сезонне нагадування чи новину про вашу компанію.",
      imageAlt: "Додайте фото вашої роботи",
      button: "Отримати безкоштовний кошторис",
      footer: "Ви отримали цей лист, тому що є клієнтом {{companyName}}.",
    },
    custom: {
      heading: "Вітаємо, {{clientName}}",
    },
    blockDefaults: {
      heading: "Текст заголовка",
      text: "Напишіть тут абзац…",
      button: "Натисніть тут",
    },
  },

  pa: {
    subjects: {
      quote_email: "{{companyName}} ਵੱਲੋਂ ਤੁਹਾਡਾ ਹਵਾਲਾ ਤਿਆਰ ਹੈ",
      instructions_email: "ਤੁਹਾਡੀ ਬੁਕਿੰਗ ਪੱਕੀ ਹੈ — {{projectStartDate}} ਨੂੰ ਕੀ ਉਮੀਦ ਰੱਖਣੀ ਹੈ",
      receipt_email: "ਭੁਗਤਾਨ ਮਿਲ ਗਿਆ — ਧੰਨਵਾਦ, {{clientName}}",
      follow_up_email: "ਕੀ ਤੁਸੀਂ ਅਜੇ ਵੀ ਸੋਚ ਰਹੇ ਹੋ, {{clientName}}?",
      marketing_email: "{{companyName}} ਵੱਲੋਂ ਇੱਕ ਸੁਨੇਹਾ",
      custom_email: "{{companyName}} ਵੱਲੋਂ ਸੁਨੇਹਾ",
    },
    quote: {
      heading: "ਤੁਹਾਡਾ ਹਵਾਲਾ ਤਿਆਰ ਹੈ",
      intro:
        "ਸਤ ਸ੍ਰੀ ਅਕਾਲ {{clientName}},\n\nਸਾਨੂੰ ਤੁਹਾਡਾ ਕੰਮ ਕਰਨ ਦਾ ਮੌਕਾ ਦੇਣ ਲਈ ਧੰਨਵਾਦ। ਅਸੀਂ {{jobTitle}} ਲਈ ਇੱਕ ਵਿਸਥਾਰਪੂਰਵਕ ਹਵਾਲਾ ਤਿਆਰ ਕੀਤਾ ਹੈ — ਹੇਠਾਂ ਸਭ ਕੁਝ ਵੱਖ-ਵੱਖ ਦੱਸਿਆ ਗਿਆ ਹੈ ਤਾਂ ਜੋ ਤੁਸੀਂ ਵੇਖ ਸਕੋ ਕਿ ਇਸ ਵਿੱਚ ਕੀ-ਕੀ ਸ਼ਾਮਲ ਹੈ।\n\nਕੰਮ ਦਾ ਪਤਾ: {{clientAddress}}",
      lineItemsTitle: "ਤੁਹਾਡਾ ਹਵਾਲਾ",
      button: "ਆਪਣਾ ਹਵਾਲਾ ਵੇਖੋ ਅਤੇ ਮਨਜ਼ੂਰ ਕਰੋ",
      includes:
        "ਹਰ ਕੰਮ ਵਿੱਚ ਸ਼ਾਮਲ ਹੈ:\n• ਆਲੇ-ਦੁਆਲੇ ਦੀ ਥਾਂ ਦੀ ਪੂਰੀ ਤਿਆਰੀ ਅਤੇ ਸੁਰੱਖਿਆ\n• ਵਧੀਆ ਸਮਾਨ ਅਤੇ ਪੇਸ਼ੇਵਰ ਕਾਰੀਗਰੀ\n• ਪੂਰੀ ਸਫ਼ਾਈ ਅਤੇ ਤੁਹਾਡੇ ਨਾਲ ਆਖਰੀ ਜਾਂਚ\n• ਸਾਡੇ ਕੰਮ ਦੀ ਗਰੰਟੀ",
      closing:
        "ਕੋਈ ਸਵਾਲ ਹੈ, ਜਾਂ ਕੁਝ ਬਦਲਣਾ ਚਾਹੁੰਦੇ ਹੋ? ਬੱਸ ਇਸ ਈਮੇਲ ਦਾ ਜਵਾਬ ਦਿਓ ਜਾਂ ਸਾਨੂੰ ਫ਼ੋਨ ਕਰੋ — ਅਸੀਂ ਖੁਸ਼ੀ ਨਾਲ ਗੱਲ ਕਰਾਂਗੇ।",
    },
    instructions: {
      heading: "ਸਭ ਕੁਝ ਤਿਆਰ ਹੈ",
      intro:
        "ਸਤ ਸ੍ਰੀ ਅਕਾਲ {{clientName}},\n\nਖੁਸ਼ਖਬਰੀ — {{jobTitle}} ਪੱਕਾ ਹੋ ਗਿਆ ਹੈ ਅਤੇ ਸਮਾਂ-ਸਾਰਣੀ ਵਿੱਚ ਹੈ। ਸਾਡੇ ਆਉਣ ਤੋਂ ਪਹਿਲਾਂ ਤੁਹਾਨੂੰ ਜੋ ਕੁਝ ਜਾਣਨ ਦੀ ਲੋੜ ਹੈ, ਉਹ ਇੱਥੇ ਹੈ।",
      booking:
        "ਤੁਹਾਡੀ ਬੁਕਿੰਗ:\n• ਪਤਾ — {{clientAddress}}\n• ਸ਼ੁਰੂ ਹੋਣ ਦੀ ਮਿਤੀ — {{projectStartDate}}\n• ਅੰਦਾਜ਼ਨ ਪੂਰਾ ਹੋਣਾ — {{projectEndDate}}",
      prepare:
        "ਤਿਆਰੀ ਕਿਵੇਂ ਕਰੀਏ:\n• ਜਿੱਥੋਂ ਤੱਕ ਹੋ ਸਕੇ ਕੰਮ ਵਾਲੀ ਥਾਂ ਤੋਂ ਨਿੱਜੀ ਸਮਾਨ ਅਤੇ ਫ਼ਰਨੀਚਰ ਹਟਾ ਦਿਓ\n• ਯਕੀਨੀ ਬਣਾਓ ਕਿ ਸ਼ੁਰੂ ਵਾਲੇ ਦਿਨ ਸਾਨੂੰ ਕੰਮ ਵਾਲੀ ਥਾਂ ਤੱਕ ਖੁੱਲ੍ਹੀ ਪਹੁੰਚ ਮਿਲੇ\n• ਕੰਮ ਦੇ ਸਮੇਂ ਦੌਰਾਨ ਪਾਲਤੂ ਜਾਨਵਰਾਂ ਨੂੰ ਵੱਖਰੀ ਥਾਂ ਰੱਖੋ\n• ਕੰਮ ਪੂਰਾ ਮੰਨਣ ਤੋਂ ਪਹਿਲਾਂ ਅਸੀਂ ਤੁਹਾਡੇ ਨਾਲ ਮੁਕੰਮਲ ਕੰਮ ਵੇਖਾਂਗੇ",
      closing: "ਕੁਝ ਬਦਲ ਗਿਆ? ਜਿੰਨੀ ਜਲਦੀ ਹੋ ਸਕੇ ਸਾਨੂੰ ਦੱਸੋ, ਅਸੀਂ ਹੋਰ ਸਮਾਂ ਲੱਭ ਲਵਾਂਗੇ।",
    },
    receipt: {
      heading: "ਭੁਗਤਾਨ ਮਿਲ ਗਿਆ — ਧੰਨਵਾਦ",
      intro:
        "ਸਤ ਸ੍ਰੀ ਅਕਾਲ {{clientName}},\n\nਅਸੀਂ ਪੁਸ਼ਟੀ ਕਰਦੇ ਹਾਂ ਕਿ ਸਾਨੂੰ ਤੁਹਾਡਾ {{amountPaid}} ਦਾ ਭੁਗਤਾਨ ਮਿਲ ਗਿਆ ਹੈ। ਇਹ ਤੁਹਾਡੀ ਰਸੀਦ ਹੈ।",
      lineItemsTitle: "ਰਸੀਦ",
      balance: "ਬਾਕੀ ਰਕਮ: {{balanceDue}}",
      button: "ਆਪਣਾ ਬਿੱਲ ਵੇਖੋ",
      closing: "ਸਾਡੇ 'ਤੇ ਭਰੋਸਾ ਕਰਨ ਲਈ ਧੰਨਵਾਦ — ਅਸੀਂ ਸੱਚਮੁੱਚ ਇਸ ਦੀ ਕਦਰ ਕਰਦੇ ਹਾਂ।",
    },
    followUp: {
      heading: "ਕੀ ਤੁਸੀਂ ਅਜੇ ਵੀ ਸੋਚ ਰਹੇ ਹੋ?",
      intro:
        "ਸਤ ਸ੍ਰੀ ਅਕਾਲ {{clientName}},\n\nਅਸੀਂ {{jobTitle}} ਲਈ ਹਵਾਲਾ ਨੰ. {{quoteNumber}} ਬਾਰੇ ਪੁੱਛਣਾ ਚਾਹੁੰਦੇ ਸੀ। ਇਹ ਅਜੇ ਵੀ {{quoteTotal}} ਵਿੱਚ ਉਪਲਬਧ ਹੈ, ਅਤੇ ਅਸੀਂ ਤੁਹਾਨੂੰ ਸਮਾਂ-ਸਾਰਣੀ ਵਿੱਚ ਸ਼ਾਮਲ ਕਰਕੇ ਖੁਸ਼ ਹੋਵਾਂਗੇ।\n\nਜੇ ਕੋਈ ਗੱਲ ਤੁਹਾਨੂੰ ਰੋਕ ਰਹੀ ਹੈ — ਸਮਾਂ, ਬਜਟ, ਕੰਮ ਦਾ ਦਾਇਰਾ — ਤਾਂ ਬੱਸ ਜਵਾਬ ਦੇ ਕੇ ਦੱਸੋ। ਅਸੀਂ ਅਕਸਰ ਕੋਈ ਹੱਲ ਲੱਭ ਲੈਂਦੇ ਹਾਂ।",
      button: "ਆਪਣਾ ਹਵਾਲਾ ਵੇਖੋ",
      closing: "ਹੁਣ ਲੋੜ ਨਹੀਂ? ਜਵਾਬ ਦੇ ਕੇ ਦੱਸੋ, ਅਸੀਂ ਯਾਦ ਕਰਵਾਉਣਾ ਬੰਦ ਕਰ ਦੇਵਾਂਗੇ।",
    },
    marketing: {
      heading: "{{companyName}} ਵੱਲੋਂ ਇੱਕ ਛੋਟਾ ਜਿਹਾ ਸੁਨੇਹਾ",
      intro:
        "ਸਤ ਸ੍ਰੀ ਅਕਾਲ {{clientName}},\n\nਆਪਣਾ ਸੁਨੇਹਾ ਇੱਥੇ ਲਿਖੋ — ਕੋਈ ਪੇਸ਼ਕਸ਼, ਮੌਸਮੀ ਯਾਦ-ਦਹਾਨੀ, ਜਾਂ ਤੁਹਾਡੇ ਕਾਰੋਬਾਰ ਬਾਰੇ ਕੋਈ ਨਵੀਂ ਖ਼ਬਰ।",
      imageAlt: "ਆਪਣੇ ਕੰਮ ਦੀ ਫ਼ੋਟੋ ਜੋੜੋ",
      button: "ਮੁਫ਼ਤ ਹਵਾਲਾ ਲਓ",
      footer: "ਤੁਹਾਨੂੰ ਇਹ ਈਮੇਲ ਇਸ ਲਈ ਮਿਲੀ ਹੈ ਕਿਉਂਕਿ ਤੁਸੀਂ {{companyName}} ਦੇ ਗਾਹਕ ਹੋ।",
    },
    custom: {
      heading: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ {{clientName}}",
    },
    blockDefaults: {
      heading: "ਸਿਰਲੇਖ",
      text: "ਇੱਥੇ ਪੈਰਾ ਲਿਖੋ…",
      button: "ਇੱਥੇ ਕਲਿੱਕ ਕਰੋ",
    },
  },

  tl: {
    subjects: {
      quote_email: "Handa na ang inyong quote mula sa {{companyName}}",
      instructions_email: "Kumpirmado na ang inyong booking — ano ang aasahan sa {{projectStartDate}}",
      receipt_email: "Natanggap na ang bayad — salamat po, {{clientName}}",
      follow_up_email: "Pinag-iisipan pa po ba, {{clientName}}?",
      marketing_email: "Isang mensahe mula sa {{companyName}}",
      custom_email: "Mensahe mula sa {{companyName}}",
    },
    quote: {
      heading: "Handa na ang inyong quote",
      intro:
        "Kumusta {{clientName}},\n\nSalamat po sa pagkakataong makapagtrabaho para sa inyo. Naghanda kami ng detalyadong quote para sa {{jobTitle}} — nakahiwalay ang lahat sa ibaba para makita ninyo kung ano mismo ang kasama.\n\nAddress ng trabaho: {{clientAddress}}",
      lineItemsTitle: "Ang inyong quote",
      button: "Tingnan at aprubahan ang inyong quote",
      includes:
        "Kasama sa bawat trabaho:\n• Kumpletong paghahanda at proteksyon ng paligid\n• De-kalidad na materyales at propesyonal na pagkakagawa\n• Kumpletong paglilinis at huling pagsusuri kasama kayo\n• Ang aming garantiya sa pagkakagawa",
      closing:
        "May tanong po ba, o may gusto kayong baguhin? Sumagot lang sa email na ito o tawagan kami — ikalulugod naming pag-usapan ito.",
    },
    instructions: {
      heading: "Handa na ang lahat",
      intro:
        "Kumusta {{clientName}},\n\nMagandang balita — kumpirmado na at naka-iskedyul ang {{jobTitle}}. Narito ang lahat ng kailangan ninyong malaman bago kami dumating.",
      booking:
        "Ang inyong booking:\n• Address — {{clientAddress}}\n• Petsa ng simula — {{projectStartDate}}\n• Tinatayang pagtatapos — {{projectEndDate}}",
      prepare:
        "Paano maghanda:\n• Hangga't maaari, alisin ang mga personal na gamit at muwebles sa lugar ng trabaho\n• Siguraduhing may maluwag kaming daan papunta sa lugar ng trabaho sa araw ng simula\n• Ilagay ang mga alagang hayop sa hiwalay na lugar habang may trabaho\n• Sabay nating titingnan ang natapos na trabaho bago namin ito ituring na tapos",
      closing: "May nagbago po ba? Ipaalam agad sa amin at hahanap kami ng ibang petsa.",
    },
    receipt: {
      heading: "Natanggap na ang bayad — salamat po",
      intro:
        "Kumusta {{clientName}},\n\nKinukumpirma namin na natanggap na namin ang inyong bayad na {{amountPaid}}. Narito ang inyong resibo.",
      lineItemsTitle: "Resibo",
      balance: "Natitirang balanse: {{balanceDue}}",
      button: "Tingnan ang inyong invoice",
      closing: "Salamat po sa pagtitiwala — tunay namin itong pinahahalagahan.",
    },
    followUp: {
      heading: "Pinag-iisipan pa po ba?",
      intro:
        "Kumusta {{clientName}},\n\nNais lang po naming kumustahin ang quote #{{quoteNumber}} para sa {{jobTitle}}. Available pa rin ito sa halagang {{quoteTotal}}, at gusto naming maisama kayo sa iskedyul.\n\nKung may pumipigil sa inyo — oras, budget, saklaw ng trabaho — sumagot lang po at sabihin sa amin. Kadalasan ay may paraan kaming maihahanap.",
      button: "Tingnan ang inyong quote",
      closing: "Hindi na po ba kailangan? Sumagot lang at ipaalam sa amin, at titigil na kami sa pag-follow up.",
    },
    marketing: {
      heading: "Maikling mensahe mula sa {{companyName}}",
      intro:
        "Kumusta {{clientName}},\n\nIsulat dito ang inyong mensahe — isang alok, paalala para sa season, o balita tungkol sa inyong negosyo.",
      imageAlt: "Magdagdag ng larawan ng inyong trabaho",
      button: "Kumuha ng libreng quote",
      footer: "Natatanggap ninyo ito dahil customer kayo ng {{companyName}}.",
    },
    custom: {
      heading: "Kumusta {{clientName}}",
    },
    blockDefaults: {
      heading: "Teksto ng heading",
      text: "Sumulat ng talata dito…",
      button: "I-click dito",
    },
  },

  de: {
    subjects: {
      quote_email: "Ihr Angebot von {{companyName}} ist fertig",
      instructions_email: "Ihr Termin steht — was Sie am {{projectStartDate}} erwartet",
      receipt_email: "Zahlung erhalten — vielen Dank, {{clientName}}",
      follow_up_email: "Noch am Überlegen, {{clientName}}?",
      marketing_email: "Eine Nachricht von {{companyName}}",
      custom_email: "Eine Nachricht von {{companyName}}",
    },
    quote: {
      heading: "Ihr Angebot ist fertig",
      intro:
        "Guten Tag {{clientName}},\n\nvielen Dank, dass Sie uns die Gelegenheit geben, für Sie zu arbeiten. Wir haben ein ausführliches Angebot für {{jobTitle}} erstellt — unten ist alles einzeln aufgeführt, damit Sie genau sehen, was enthalten ist.\n\nAdresse der Baustelle: {{clientAddress}}",
      lineItemsTitle: "Ihr Angebot",
      button: "Angebot ansehen und annehmen",
      includes:
        "Jeder Auftrag umfasst:\n• Gründliche Vorbereitung und Schutz der umliegenden Bereiche\n• Hochwertige Materialien und fachgerechte Ausführung\n• Komplette Reinigung und eine gemeinsame Abnahme mit Ihnen\n• Unsere Garantie auf die Ausführung",
      closing:
        "Fragen, oder möchten Sie etwas ändern? Antworten Sie einfach auf diese E-Mail oder rufen Sie uns an — wir besprechen das gern mit Ihnen.",
    },
    instructions: {
      heading: "Alles ist vorbereitet",
      intro:
        "Guten Tag {{clientName}},\n\ngute Nachrichten — {{jobTitle}} ist bestätigt und eingeplant. Hier finden Sie alles, was Sie vor unserer Ankunft wissen sollten.",
      booking:
        "Ihr Termin:\n• Adresse — {{clientAddress}}\n• Beginn — {{projectStartDate}}\n• Voraussichtliche Fertigstellung — {{projectEndDate}}",
      prepare:
        "So bereiten Sie sich vor:\n• Räumen Sie persönliche Gegenstände und Möbel aus dem Arbeitsbereich, soweit möglich\n• Sorgen Sie dafür, dass wir am Starttag freien Zugang zur Baustelle haben\n• Halten Sie Haustiere während der Arbeitszeiten in einem anderen Bereich\n• Bevor wir den Auftrag abschließen, gehen wir die fertige Arbeit gemeinsam mit Ihnen durch",
      closing: "Ist etwas dazwischengekommen? Sagen Sie uns so früh wie möglich Bescheid, dann finden wir einen anderen Termin.",
    },
    receipt: {
      heading: "Zahlung erhalten — vielen Dank",
      intro:
        "Guten Tag {{clientName}},\n\nhiermit bestätigen wir den Eingang Ihrer Zahlung über {{amountPaid}}. Hier ist Ihre Quittung.",
      lineItemsTitle: "Quittung",
      balance: "Offener Betrag: {{balanceDue}}",
      button: "Rechnung ansehen",
      closing: "Vielen Dank für Ihren Auftrag — wir wissen das sehr zu schätzen.",
    },
    followUp: {
      heading: "Noch am Überlegen?",
      intro:
        "Guten Tag {{clientName}},\n\nwir wollten kurz wegen Angebot Nr. {{quoteNumber}} für {{jobTitle}} nachfragen. Es gilt weiterhin zum Preis von {{quoteTotal}}, und wir würden Sie gern einplanen.\n\nFalls Sie etwas zögern lässt — Zeitpunkt, Budget, Umfang — antworten Sie einfach und sagen Sie es uns. Meist finden wir eine Lösung.",
      button: "Angebot ansehen",
      closing: "Kein Bedarf mehr? Antworten Sie kurz, dann melden wir uns nicht mehr.",
    },
    marketing: {
      heading: "Eine kurze Nachricht von {{companyName}}",
      intro:
        "Guten Tag {{clientName}},\n\nschreiben Sie hier Ihre Nachricht — ein Angebot, eine saisonale Erinnerung oder Neuigkeiten aus Ihrem Betrieb.",
      imageAlt: "Fügen Sie ein Foto Ihrer Arbeit hinzu",
      button: "Kostenloses Angebot anfordern",
      footer: "Sie erhalten diese E-Mail, weil Sie Kunde von {{companyName}} sind.",
    },
    custom: {
      heading: "Guten Tag {{clientName}}",
    },
    blockDefaults: {
      heading: "Überschrift",
      text: "Schreiben Sie hier einen Absatz…",
      button: "Hier klicken",
    },
  },

  it: {
    subjects: {
      quote_email: "Il Suo preventivo di {{companyName}} è pronto",
      instructions_email: "La Sua prenotazione è confermata — cosa aspettarsi il {{projectStartDate}}",
      receipt_email: "Pagamento ricevuto — grazie, {{clientName}}",
      follow_up_email: "Ci sta ancora pensando, {{clientName}}?",
      marketing_email: "Un messaggio da {{companyName}}",
      custom_email: "Un messaggio da {{companyName}}",
    },
    quote: {
      heading: "Il Suo preventivo è pronto",
      intro:
        "Buongiorno {{clientName}},\n\nla ringraziamo per l'opportunità di lavorare per Lei. Abbiamo preparato un preventivo dettagliato per {{jobTitle}}: qui sotto trova ogni voce, così può vedere esattamente cosa è incluso.\n\nIndirizzo dei lavori: {{clientAddress}}",
      lineItemsTitle: "Il Suo preventivo",
      button: "Visualizzi e approvi il preventivo",
      includes:
        "Ogni lavoro comprende:\n• Preparazione completa e protezione delle aree circostanti\n• Materiali di prima qualità e posa professionale\n• Pulizia completa e un sopralluogo finale insieme a Lei\n• La nostra garanzia sulla lavorazione",
      closing:
        "Domande, o vuole modificare qualcosa? Risponda semplicemente a questa email o ci chiami: saremo lieti di parlarne.",
    },
    instructions: {
      heading: "È tutto pronto",
      intro:
        "Buongiorno {{clientName}},\n\nottime notizie: {{jobTitle}} è confermato e in calendario. Ecco tutto ciò che deve sapere prima del nostro arrivo.",
      booking:
        "La Sua prenotazione:\n• Indirizzo — {{clientAddress}}\n• Data di inizio — {{projectStartDate}}\n• Fine prevista — {{projectEndDate}}",
      prepare:
        "Come prepararsi:\n• Per quanto possibile, liberi l'area di lavoro da oggetti personali e mobili\n• Si assicuri che il giorno di inizio potremo accedere liberamente al cantiere\n• Tenga gli animali domestici in un'altra zona durante l'orario di lavoro\n• Prima di considerare concluso il lavoro, lo esamineremo insieme a Lei",
      closing: "È sorto un imprevisto? Ce lo faccia sapere il prima possibile e troveremo un'altra data.",
    },
    receipt: {
      heading: "Pagamento ricevuto — grazie",
      intro:
        "Buongiorno {{clientName}},\n\nle confermiamo di aver ricevuto il Suo pagamento di {{amountPaid}}. Ecco la Sua ricevuta.",
      lineItemsTitle: "Ricevuta",
      balance: "Saldo residuo: {{balanceDue}}",
      button: "Visualizzi la Sua fattura",
      closing: "Grazie per averci scelto: lo apprezziamo davvero.",
    },
    followUp: {
      heading: "Ci sta ancora pensando?",
      intro:
        "Buongiorno {{clientName}},\n\nvolevamo aggiornarci sul preventivo n. {{quoteNumber}} per {{jobTitle}}. È ancora valido a {{quoteTotal}} e saremmo lieti di inserirLa in calendario.\n\nSe qualcosa La frena — i tempi, il budget, la portata dei lavori — ci risponda e ce lo dica. Di solito troviamo una soluzione.",
      button: "Visualizzi il preventivo",
      closing: "Non Le serve più? Ci risponda per farcelo sapere e smetteremo di ricontattarLa.",
    },
    marketing: {
      heading: "Un breve messaggio da {{companyName}}",
      intro:
        "Buongiorno {{clientName}},\n\nscriva qui il Suo messaggio: un'offerta, un promemoria stagionale o una novità sulla Sua attività.",
      imageAlt: "Aggiunga una foto del Suo lavoro",
      button: "Richieda un preventivo gratuito",
      footer: "Riceve questa email perché è cliente di {{companyName}}.",
    },
    custom: {
      heading: "Buongiorno {{clientName}}",
    },
    blockDefaults: {
      heading: "Testo del titolo",
      text: "Scriva qui un paragrafo…",
      button: "Clicchi qui",
    },
  },

  // ── Simplified Chinese, added 2026-12-07 ──────────────────────────────────
  //
  // Before `ru`, which is where app/i18n/languages.js puts zh and ko; this
  // table runs in that file's order. STARTER_LANGUAGES is Object.keys of this
  // object, so the order is not asserted anywhere — it is for the person
  // diffing two catalogues side by side.
  //
  // Repo vocabulary, not the obvious dictionary word: 报价单 for a quote,
  // 账单 for an invoice — never 发票, which is the state-issued fapiao and a
  // contractor's emailed invoice is not one. 收据 for a receipt, 工程 for the
  // job, 您 for the homeowner throughout.
  //
  // A starter email can be printed (a client saves it as PDF), so every Hanzi
  // here is inside the bundled GB 2312 level 1 cut as well.
  zh: {
    subjects: {
      quote_email: "{{companyName}} 的报价单已准备好",
      instructions_email: "已为您预约 — {{projectStartDate}} 当天会是什么情况",
      receipt_email: "已收到付款 — 谢谢您，{{clientName}}",
      follow_up_email: "{{clientName}}，还在考虑吗？",
      marketing_email: "{{companyName}} 的留言",
      custom_email: "{{companyName}} 的消息",
    },
    quote: {
      heading: "您的报价单已准备好",
      intro:
        "{{clientName}}，您好：\n\n感谢您给我们服务您的机会。我们为 {{jobTitle}} 准备了详细的报价单——下面逐项列出，您可以清楚看到都包含什么。\n\n工程地址：{{clientAddress}}",
      lineItemsTitle: "您的报价单",
      button: "查看并批准您的报价单",
      includes:
        "每项工程都包括：\n• 周围区域的全面准备和防护\n• 优质材料与专业施工\n• 彻底清理，并与您一起做最后验收\n• 我们的工艺保证",
      closing:
        "有问题，或者想调整什么？回复此邮件或给我们打电话——我们很乐意细谈。",
    },
    instructions: {
      heading: "一切就绪",
      intro:
        "{{clientName}}，您好：\n\n好消息——{{jobTitle}} 已确认并排入日程。以下是我们到场之前您需要知道的一切。",
      booking:
        "您的预约：\n• 地址 — {{clientAddress}}\n• 开工日期 — {{projectStartDate}}\n• 预计完工 — {{projectEndDate}}",
      prepare:
        "如何准备：\n• 尽可能把施工区域内的个人物品和家具清走\n• 请确保开工当天我们能顺利进入现场\n• 施工时间内请把宠物安置在另一处\n• 在我们宣布工程完成之前，会带您一起查看完工的部分",
      closing: "有变动？请尽早告诉我们，我们会另约时间。",
    },
    receipt: {
      heading: "已收到付款 — 谢谢",
      intro:
        "{{clientName}}，您好：\n\n确认我们已收到您 {{amountPaid}} 的付款。这是您的收据。",
      lineItemsTitle: "收据",
      balance: "剩余余额：{{balanceDue}}",
      button: "查看您的账单",
      closing: "感谢您的惠顾——我们由衷感激。",
    },
    followUp: {
      heading: "还在考虑吗？",
      intro:
        "{{clientName}}，您好：\n\n我们想问一下 {{jobTitle}} 的第 {{quoteNumber}} 号报价单。价格仍然是 {{quoteTotal}}，我们很乐意把您排入日程。\n\n如果有什么让您犹豫——时间、预算、工程范围——回复告诉我们就好。我们通常都能想出办法。",
      button: "查看您的报价单",
      closing: "不再需要了？回复告诉我们，我们就不再跟进。",
    },
    marketing: {
      heading: "{{companyName}} 的简短留言",
      intro:
        "{{clientName}}，您好：\n\n在这里写下您的信息——一个优惠、一个季节提醒，或者关于贵公司的最新消息。",
      imageAlt: "添加一张您作品的照片",
      button: "获取免费报价单",
      footer: "您收到这封邮件，是因为您是 {{companyName}} 的客户。",
    },
    custom: {
      heading: "{{clientName}}，您好",
    },
    blockDefaults: {
      heading: "标题文字",
      text: "在这里写一段话……",
      button: "点击这里",
    },
  },

  // ── Korean, added 2026-12-07 ──────────────────────────────────────────────
  //
  // Every merge token here is a name, a job title, a date, an address or an
  // amount, and a Korean postposition changes shape with the final sound of
  // the word it follows — which none of these have until send time. So no
  // token ever takes 은/는, 이/가, 을/를 or 으로/로 directly. The slots take
  // 님 or 에, or a fixed Korean noun carries the case for them:
  //
  //   {{clientName}} 님,            not {{clientName}}은/는
  //   {{jobTitle}} 작업이/작업의     not {{jobTitle}}이/의 standing alone
  //   {{amountPaid}} 결제를          not {{amountPaid}}를
  //   {{quoteTotal}} 금액으로        으로 attaches to 금액, which never varies
  //   {{quoteNumber}}번 견적서       번 is a counter and takes nothing
  //
  // Vocabulary follows the rest of the repo: 견적서 for a quote, 청구서 for an
  // invoice — never 세금계산서, which is the tax invoice filed with the NTS
  // and is not what a contractor emails — 영수증 for a receipt, 고객 for the
  // client, 작업 for the job. Polite -습니다/-세요 throughout.
  ko: {
    subjects: {
      quote_email: "{{companyName}}의 견적서가 준비되었습니다",
      instructions_email: "예약이 확정되었습니다 — {{projectStartDate}}에 예상되는 사항",
      receipt_email: "결제가 확인되었습니다 — {{clientName}} 님, 감사합니다",
      follow_up_email: "{{clientName}} 님, 아직 고민 중이신가요?",
      marketing_email: "{{companyName}}의 한마디",
      custom_email: "{{companyName}}의 메시지",
    },
    quote: {
      heading: "견적서가 준비되었습니다",
      intro:
        "{{clientName}} 님, 안녕하세요.\n\n저희에게 기회를 주셔서 감사합니다. {{jobTitle}} 작업에 대한 상세 견적서를 준비했습니다 — 무엇이 포함되는지 정확히 보실 수 있도록 아래에 항목별로 나누었습니다.\n\n작업 주소: {{clientAddress}}",
      lineItemsTitle: "견적서",
      button: "견적서 확인 및 승인",
      includes:
        "모든 작업에 포함되는 사항:\n• 주변 공간의 전체 준비와 보호\n• 고급 자재와 전문 시공\n• 완전한 뒷정리와 고객님과 함께하는 최종 점검\n• 시공 품질 보증",
      closing:
        "질문이 있으시거나 조정하고 싶은 부분이 있으신가요? 이 이메일에 답장하시거나 전화해 주세요 — 기꺼이 상의해 드리겠습니다.",
    },
    instructions: {
      heading: "모든 준비가 끝났습니다",
      intro:
        "{{clientName}} 님, 안녕하세요.\n\n좋은 소식입니다 — {{jobTitle}} 작업이 확정되어 일정에 올랐습니다. 저희가 방문하기 전에 알아두셔야 할 내용은 다음과 같습니다.",
      booking:
        "예약 내용:\n• 주소 — {{clientAddress}}\n• 시작일 — {{projectStartDate}}\n• 완료 예정일 — {{projectEndDate}}",
      prepare:
        "준비 방법:\n• 가능한 범위에서 작업 공간의 개인 물품과 가구를 치워 주세요\n• 시작일에 작업 현장으로 들어갈 수 있도록 해 주세요\n• 작업 시간 동안 반려동물은 다른 공간에 두어 주세요\n• 작업을 완료로 처리하기 전에 완성된 부분을 함께 확인해 드립니다",
      closing: "일이 생기셨나요? 가능한 한 빨리 알려주시면 다른 시간을 잡아 드리겠습니다.",
    },
    receipt: {
      heading: "결제가 확인되었습니다 — 감사합니다",
      intro:
        "{{clientName}} 님, 안녕하세요.\n\n{{amountPaid}} 결제를 받았음을 확인해 드립니다. 영수증을 보내드립니다.",
      lineItemsTitle: "영수증",
      balance: "남은 잔액: {{balanceDue}}",
      button: "청구서 보기",
      closing: "거래해 주셔서 감사합니다 — 진심으로 감사드립니다.",
    },
    followUp: {
      heading: "아직 고민 중이신가요?",
      intro:
        "{{clientName}} 님, 안녕하세요.\n\n{{jobTitle}} 작업의 {{quoteNumber}}번 견적서에 대해 문의드리려고 연락드립니다. {{quoteTotal}} 금액으로 아직 유효하며, 일정에 모실 수 있으면 좋겠습니다.\n\n시기, 예산, 작업 범위 등 망설이시는 점이 있으면 답장으로 알려주세요. 대개는 방법을 찾을 수 있습니다.",
      button: "견적서 보기",
      closing: "더 이상 필요하지 않으신가요? 답장으로 알려주시면 더 이상 연락드리지 않겠습니다.",
    },
    marketing: {
      heading: "{{companyName}}의 짧은 소식",
      intro:
        "{{clientName}} 님, 안녕하세요.\n\n여기에 보내실 내용을 쓰세요 — 할인 제안, 계절 안내, 또는 회사 소식.",
      imageAlt: "작업 사진을 추가하세요",
      button: "무료 견적 받기",
      footer: "{{companyName}}의 고객이시기 때문에 이 이메일을 받으셨습니다.",
    },
    custom: {
      heading: "{{clientName}} 님, 안녕하세요",
    },
    blockDefaults: {
      heading: "제목 텍스트",
      text: "여기에 문단을 쓰세요…",
      button: "여기를 클릭",
    },
  },

  ru: {
    subjects: {
      quote_email: "Ваша смета от {{companyName}} готова",
      instructions_email: "Запись подтверждена — чего ожидать {{projectStartDate}}",
      receipt_email: "Оплата получена — спасибо, {{clientName}}",
      follow_up_email: "Ещё думаете, {{clientName}}?",
      marketing_email: "Сообщение от {{companyName}}",
      custom_email: "Письмо от {{companyName}}",
    },
    quote: {
      heading: "Ваша смета готова",
      intro:
        "Здравствуйте, {{clientName}}!\n\nСпасибо за возможность поработать для вас. Мы подготовили подробную смету на {{jobTitle}} — ниже всё расписано, чтобы вы точно видели, что входит в цену.\n\nАдрес объекта: {{clientAddress}}",
      lineItemsTitle: "Ваша смета",
      button: "Посмотреть и утвердить смету",
      includes:
        "В каждую работу входит:\n• Полная подготовка и защита прилегающей площади\n• Материалы премиум-класса и профессиональное выполнение\n• Полная уборка и финальный осмотр вместе с вами\n• Наша гарантия на работу",
      closing:
        "Есть вопросы или хотите что-то изменить? Просто ответьте на это письмо или позвоните нам — мы охотно всё обсудим.",
    },
    instructions: {
      heading: "Всё готово",
      intro:
        "Здравствуйте, {{clientName}}!\n\nХорошая новость — заказ {{jobTitle}} подтверждён и внесён в график. Вот всё, что нужно знать до нашего приезда.",
      booking:
        "Ваша запись:\n• Адрес — {{clientAddress}}\n• Дата начала — {{projectStartDate}}\n• Ориентировочное завершение — {{projectEndDate}}",
      prepare:
        "Как подготовиться:\n• По возможности освободите рабочую зону от личных вещей и мебели\n• Обеспечьте нам свободный доступ на объект в день начала работ\n• Держите домашних животных в отдельном помещении в рабочие часы\n• Прежде чем считать работу завершённой, мы вместе с вами осмотрим результат",
      closing: "Что-то изменилось? Сообщите нам как можно раньше, и мы подберём другое время.",
    },
    receipt: {
      heading: "Оплата получена — спасибо",
      intro:
        "Здравствуйте, {{clientName}}!\n\nПодтверждаем, что получили вашу оплату на сумму {{amountPaid}}. Вот ваша квитанция.",
      lineItemsTitle: "Квитанция",
      balance: "Остаток к оплате: {{balanceDue}}",
      button: "Посмотреть счёт",
      closing: "Спасибо, что выбрали нас, — мы искренне это ценим.",
    },
    followUp: {
      heading: "Ещё думаете?",
      intro:
        "Здравствуйте, {{clientName}}!\n\nХотели напомнить о смете № {{quoteNumber}} на {{jobTitle}}. Она по-прежнему действует по цене {{quoteTotal}}, и мы будем рады внести вас в график.\n\nЕсли вас что-то останавливает — сроки, бюджет, объём работ — просто напишите нам в ответ. Обычно мы находим решение.",
      button: "Посмотреть смету",
      closing: "Больше не актуально? Ответьте нам, и мы перестанем напоминать.",
    },
    marketing: {
      heading: "Короткое сообщение от {{companyName}}",
      intro:
        "Здравствуйте, {{clientName}}!\n\nНапишите здесь своё сообщение — предложение, сезонное напоминание или новость о вашей компании.",
      imageAlt: "Добавьте фото своей работы",
      button: "Получить бесплатную смету",
      footer: "Вы получили это письмо, потому что являетесь клиентом {{companyName}}.",
    },
    custom: {
      heading: "Здравствуйте, {{clientName}}",
    },
    blockDefaults: {
      heading: "Текст заголовка",
      text: "Напишите здесь абзац…",
      button: "Нажмите здесь",
    },
  },
};

/** The catalogue's languages — the eleven document languages. */
export const STARTER_LANGUAGES = Object.freeze(Object.keys(STARTER_COPY));

/**
 * The starter words for one language. A language the catalogue does not
 * carry gets English — never a mix: the whole block comes from one language,
 * so a starter cannot open in French and close in English.
 */
export function starterCopy(language) {
  const code = String(language || "").toLowerCase();
  return Object.prototype.hasOwnProperty.call(STARTER_COPY, code) ? STARTER_COPY[code] : STARTER_COPY.en;
}

/** The language starterCopy() actually answered in. */
export function starterLanguage(language) {
  const code = String(language || "").toLowerCase();
  return Object.prototype.hasOwnProperty.call(STARTER_COPY, code) ? code : "en";
}
