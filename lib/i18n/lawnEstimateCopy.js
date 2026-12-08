// lib/i18n/lawnEstimateCopy.js
//
// The homeowner-facing sentences on a lawn-care instant estimate, and the
// "this doesn't look right" control every measurement-based instant estimate
// carries — in the eight languages the instant form can be read in
// (lib/i18n/instantQuoteCopy.js INSTANT_QUOTE_LANGUAGES).
//
// Same arrangement as lib/i18n/gutterEstimateCopy.js: a closed set of short
// transactional strings, hand-written, never drafted by a model, with
// functions where a figure is interpolated because word order around a
// number does not survive concatenation across languages. Server-side and
// client-side both read it (it imports nothing), so the public form, the
// /measure response, the confirmation email and the stored draft carry the
// same words.

const COPY = {
  en: {
    // ── Lawn size ────────────────────────────────────────────────────────
    lawnSizeLabel: "Estimated lawn size",
    lawnSize: (sqft) => `${Number(sqft).toLocaleString("en-CA")} sq ft`,
    sourceParcel:
      "Estimated from the lot boundary and the roof footprint, less a driveway allowance — not a measurement. Trace your lawn to correct it.",
    sourceMinimum:
      "Estimated — we have no lot data for this address, so this is our smallest pricing band. Trace your lawn to correct it.",
    sourceTraced: "Measured from the area you traced on the map.",
    belowMinimum: "Lawns under this size are priced at the minimum band.",
    traceCta: "Trace your lawn to correct it",
    traceHint: "Click around the grass on the map. The price updates from what you trace.",
    // ── Programs ────────────────────────────────────────────────────────
    programsHeading: "Choose a program",
    addOnsHeading: "Add-ons",
    addOnProgramsHeading: "Add-on programs",
    bestValue: "Best value",
    included: "Included",
    perService: (n) => `${n} services`,
    window: "When",
    total: "Your total",
    selectProgram: "Pick a program to see your total.",
    notAContract: "Prices are per season for the estimated lawn size, not a contract — final price confirmed on site.",
    needsSiteVisit:
      "We couldn't size this property reliably from the air, so there's no instant figure — request a call back and we'll measure it on site.",
    // ── This doesn't look right ─────────────────────────────────────────
    doubtTitle: "This doesn't look right?",
    doubtBody: "Aerial measurements can miss a shed, a pool or a neighbour's fence. We'll check it by hand.",
    callUs: "Call us",
    requestCallback: "Request a call back",
    cbName: "Your name",
    cbPhone: "Phone number",
    cbTime: "Best time to call",
    cbTimeOptions: [
      ["morning", "Morning"],
      ["afternoon", "Afternoon"],
      ["evening", "Evening"],
      ["anytime", "Any time"],
    ],
    cbNote: "What looks wrong? (optional)",
    cbSend: "Request the call",
    cbSending: "Sending…",
    cbDone: "Thanks — we'll call you back to check the measurement.",
    cbPhoneRequired: "We need a phone number to call you back.",
    cbFailed: "That didn't go through. Please call us instead.",
  },
  fr: {
    lawnSizeLabel: "Superficie de pelouse estimée",
    lawnSize: (sqft) => `${Number(sqft).toLocaleString("fr-CA")} pi²`,
    sourceParcel:
      "Estimée à partir des limites du lot et de l'empreinte du toit, moins une allocation pour l'entrée — ce n'est pas une mesure. Tracez votre pelouse pour la corriger.",
    sourceMinimum:
      "Estimée — nous n'avons pas de données de lot pour cette adresse, alors il s'agit de notre plus petite tranche de prix. Tracez votre pelouse pour la corriger.",
    sourceTraced: "Mesurée à partir de la zone que vous avez tracée sur la carte.",
    belowMinimum: "Les pelouses plus petites sont facturées à la tranche minimale.",
    traceCta: "Tracer votre pelouse pour corriger",
    traceHint: "Cliquez autour du gazon sur la carte. Le prix se met à jour selon votre tracé.",
    programsHeading: "Choisissez un programme",
    addOnsHeading: "Options",
    addOnProgramsHeading: "Programmes complémentaires",
    bestValue: "Meilleure valeur",
    included: "Inclus",
    perService: (n) => `${n} services`,
    window: "Quand",
    total: "Votre total",
    selectProgram: "Choisissez un programme pour voir votre total.",
    notAContract: "Prix par saison pour la superficie estimée, pas un contrat — le prix final est confirmé sur place.",
    needsSiteVisit:
      "Nous n'avons pas pu mesurer cette propriété de façon fiable depuis les airs, alors il n'y a pas de montant instantané — demandez un rappel et nous mesurerons sur place.",
    doubtTitle: "Ça ne semble pas juste ?",
    doubtBody: "Les mesures aériennes peuvent manquer un cabanon, une piscine ou la clôture du voisin. Nous vérifierons à la main.",
    callUs: "Appelez-nous",
    requestCallback: "Demander un rappel",
    cbName: "Votre nom",
    cbPhone: "Numéro de téléphone",
    cbTime: "Meilleur moment pour appeler",
    cbTimeOptions: [
      ["morning", "Matin"],
      ["afternoon", "Après-midi"],
      ["evening", "Soir"],
      ["anytime", "N'importe quand"],
    ],
    cbNote: "Qu'est-ce qui semble incorrect ? (facultatif)",
    cbSend: "Demander l'appel",
    cbSending: "Envoi…",
    cbDone: "Merci — nous vous rappellerons pour vérifier la mesure.",
    cbPhoneRequired: "Il nous faut un numéro de téléphone pour vous rappeler.",
    cbFailed: "Ça n'a pas fonctionné. Appelez-nous plutôt.",
  },
  es: {
    lawnSizeLabel: "Tamaño estimado del césped",
    lawnSize: (sqft) => `${Number(sqft).toLocaleString("es")} pies²`,
    sourceParcel:
      "Estimado a partir del límite del lote y la huella del tejado, menos un margen para la entrada — no es una medición. Trace su césped para corregirlo.",
    sourceMinimum:
      "Estimado — no tenemos datos del lote para esta dirección, así que es nuestro tramo de precio más pequeño. Trace su césped para corregirlo.",
    sourceTraced: "Medido a partir del área que trazó en el mapa.",
    belowMinimum: "Los céspedes más pequeños se cobran al tramo mínimo.",
    traceCta: "Trace su césped para corregirlo",
    traceHint: "Haga clic alrededor de la hierba en el mapa. El precio se actualiza con su trazado.",
    programsHeading: "Elija un programa",
    addOnsHeading: "Extras",
    addOnProgramsHeading: "Programas adicionales",
    bestValue: "Mejor valor",
    included: "Incluido",
    perService: (n) => `${n} servicios`,
    window: "Cuándo",
    total: "Su total",
    selectProgram: "Elija un programa para ver su total.",
    notAContract: "Precios por temporada para el tamaño estimado, no un contrato — el precio final se confirma en el sitio.",
    needsSiteVisit:
      "No pudimos medir esta propiedad de forma fiable desde el aire, así que no hay una cifra instantánea — pida que le llamemos y lo mediremos en el sitio.",
    doubtTitle: "¿Esto no parece correcto?",
    doubtBody: "Las mediciones aéreas pueden omitir un cobertizo, una piscina o la cerca del vecino. Lo comprobaremos a mano.",
    callUs: "Llámenos",
    requestCallback: "Pedir que le llamemos",
    cbName: "Su nombre",
    cbPhone: "Número de teléfono",
    cbTime: "Mejor hora para llamar",
    cbTimeOptions: [
      ["morning", "Mañana"],
      ["afternoon", "Tarde"],
      ["evening", "Noche"],
      ["anytime", "Cualquier hora"],
    ],
    cbNote: "¿Qué parece incorrecto? (opcional)",
    cbSend: "Solicitar la llamada",
    cbSending: "Enviando…",
    cbDone: "Gracias — le llamaremos para comprobar la medición.",
    cbPhoneRequired: "Necesitamos un número de teléfono para llamarle.",
    cbFailed: "No se pudo enviar. Llámenos en su lugar.",
  },
  uk: {
    lawnSizeLabel: "Орієнтовна площа газону",
    lawnSize: (sqft) => `${Number(sqft).toLocaleString("uk-UA")} кв. фт`,
    sourceParcel:
      "Оцінено за межами ділянки та контуром даху, за вирахуванням під'їзної доріжки, — це не вимір. Обведіть свій газон, щоб уточнити.",
    sourceMinimum:
      "Оцінка — для цієї адреси в нас немає даних про ділянку, тож це наш найменший ціновий діапазон. Обведіть свій газон, щоб уточнити.",
    sourceTraced: "Виміряно за площею, яку ви обвели на карті.",
    belowMinimum: "Газони, менші за цей розмір, рахуються за мінімальним діапазоном.",
    traceCta: "Обведіть свій газон, щоб уточнити",
    traceHint: "Клацайте довкола трави на карті. Ціна оновлюється відповідно до обведеної площі.",
    programsHeading: "Оберіть програму",
    addOnsHeading: "Додатково",
    addOnProgramsHeading: "Додаткові програми",
    bestValue: "Найвигідніше",
    included: "Входить",
    perService: (n) => `${n} обробок`,
    window: "Коли",
    total: "Разом",
    selectProgram: "Оберіть програму, щоб побачити суму.",
    notAContract: "Ціни за сезон для орієнтовної площі газону, не договір — остаточну ціну підтвердимо на місці.",
    needsSiteVisit:
      "Ми не змогли надійно виміряти цю ділянку з повітря, тож миттєвої суми немає — замовте зворотний дзвінок, і ми виміряємо все на місці.",
    doubtTitle: "Щось не так?",
    doubtBody: "Аерозйомка може не врахувати сарай, басейн чи сусідський паркан. Ми перевіримо вручну.",
    callUs: "Зателефонуйте нам",
    requestCallback: "Замовити зворотний дзвінок",
    cbName: "Ваше ім'я",
    cbPhone: "Номер телефону",
    cbTime: "Коли краще зателефонувати",
    cbTimeOptions: [
      ["morning", "Зранку"],
      ["afternoon", "Удень"],
      ["evening", "Увечері"],
      ["anytime", "Будь-коли"],
    ],
    cbNote: "Що здається неправильним? (необов'язково)",
    cbSend: "Замовити дзвінок",
    cbSending: "Надсилання…",
    cbDone: "Дякуємо — ми передзвонимо, щоб перевірити вимір.",
    cbPhoneRequired: "Щоб передзвонити, нам потрібен номер телефону.",
    cbFailed: "Не вдалося надіслати. Будь ласка, зателефонуйте нам.",
  },
  pa: {
    lawnSizeLabel: "ਲਾਅਨ ਦਾ ਅਨੁਮਾਨਤ ਆਕਾਰ",
    lawnSize: (sqft) => `${Number(sqft).toLocaleString("pa-IN")} ਵਰਗ ਫੁੱਟ`,
    sourceParcel:
      "ਪਲਾਟ ਦੀ ਹੱਦ ਅਤੇ ਛੱਤ ਦੇ ਘੇਰੇ ਤੋਂ, ਡਰਾਈਵਵੇਅ ਦਾ ਹਿੱਸਾ ਘਟਾ ਕੇ ਲਾਇਆ ਅਨੁਮਾਨ — ਇਹ ਮਾਪ ਨਹੀਂ ਹੈ। ਠੀਕ ਕਰਨ ਲਈ ਆਪਣੇ ਲਾਅਨ ਦੇ ਦੁਆਲੇ ਲਕੀਰ ਖਿੱਚੋ।",
    sourceMinimum:
      "ਅਨੁਮਾਨ — ਇਸ ਪਤੇ ਲਈ ਸਾਡੇ ਕੋਲ ਪਲਾਟ ਦਾ ਡਾਟਾ ਨਹੀਂ ਹੈ, ਇਸ ਲਈ ਇਹ ਸਾਡੀ ਸਭ ਤੋਂ ਛੋਟੀ ਕੀਮਤ ਸ਼੍ਰੇਣੀ ਹੈ। ਠੀਕ ਕਰਨ ਲਈ ਆਪਣੇ ਲਾਅਨ ਦੇ ਦੁਆਲੇ ਲਕੀਰ ਖਿੱਚੋ।",
    sourceTraced: "ਨਕਸ਼ੇ ਉੱਤੇ ਤੁਹਾਡੇ ਵੱਲੋਂ ਘੇਰੇ ਖੇਤਰ ਤੋਂ ਮਾਪਿਆ ਗਿਆ।",
    belowMinimum: "ਇਸ ਤੋਂ ਛੋਟੇ ਲਾਅਨ ਘੱਟੋ-ਘੱਟ ਸ਼੍ਰੇਣੀ ਦੀ ਕੀਮਤ ਉੱਤੇ ਲਗਾਏ ਜਾਂਦੇ ਹਨ।",
    traceCta: "ਠੀਕ ਕਰਨ ਲਈ ਆਪਣੇ ਲਾਅਨ ਦੇ ਦੁਆਲੇ ਲਕੀਰ ਖਿੱਚੋ",
    traceHint: "ਨਕਸ਼ੇ ਉੱਤੇ ਘਾਹ ਦੇ ਦੁਆਲੇ ਕਲਿੱਕ ਕਰੋ। ਤੁਹਾਡੇ ਘੇਰੇ ਮੁਤਾਬਕ ਕੀਮਤ ਬਦਲ ਜਾਂਦੀ ਹੈ।",
    programsHeading: "ਕੋਈ ਪ੍ਰੋਗਰਾਮ ਚੁਣੋ",
    addOnsHeading: "ਵਾਧੂ ਸੇਵਾਵਾਂ",
    addOnProgramsHeading: "ਵਾਧੂ ਪ੍ਰੋਗਰਾਮ",
    bestValue: "ਸਭ ਤੋਂ ਵਧੀਆ ਮੁੱਲ",
    included: "ਸ਼ਾਮਲ",
    perService: (n) => `${n} ਸੇਵਾਵਾਂ`,
    window: "ਕਦੋਂ",
    total: "ਤੁਹਾਡਾ ਕੁੱਲ",
    selectProgram: "ਆਪਣਾ ਕੁੱਲ ਵੇਖਣ ਲਈ ਕੋਈ ਪ੍ਰੋਗਰਾਮ ਚੁਣੋ।",
    notAContract: "ਕੀਮਤਾਂ ਲਾਅਨ ਦੇ ਅਨੁਮਾਨਤ ਆਕਾਰ ਲਈ ਪ੍ਰਤੀ ਸੀਜ਼ਨ ਹਨ, ਇਕਰਾਰਨਾਮਾ ਨਹੀਂ — ਅੰਤਿਮ ਕੀਮਤ ਦੀ ਪੁਸ਼ਟੀ ਮੌਕੇ ਉੱਤੇ ਹੁੰਦੀ ਹੈ।",
    needsSiteVisit:
      "ਅਸੀਂ ਇਸ ਜਾਇਦਾਦ ਨੂੰ ਹਵਾਈ ਤਸਵੀਰਾਂ ਤੋਂ ਭਰੋਸੇਯੋਗ ਢੰਗ ਨਾਲ ਨਹੀਂ ਮਾਪ ਸਕੇ, ਇਸ ਲਈ ਕੋਈ ਤੁਰੰਤ ਰਕਮ ਨਹੀਂ ਹੈ — ਵਾਪਸ ਕਾਲ ਦੀ ਬੇਨਤੀ ਕਰੋ ਅਤੇ ਅਸੀਂ ਮੌਕੇ ਉੱਤੇ ਮਾਪ ਲਵਾਂਗੇ।",
    doubtTitle: "ਕੀ ਇਹ ਠੀਕ ਨਹੀਂ ਲੱਗਦਾ?",
    doubtBody: "ਹਵਾਈ ਮਾਪਾਂ ਵਿੱਚ ਸ਼ੈੱਡ, ਪੂਲ ਜਾਂ ਗੁਆਂਢੀ ਦੀ ਵਾੜ ਛੁੱਟ ਸਕਦੀ ਹੈ। ਅਸੀਂ ਹੱਥੀਂ ਜਾਂਚ ਕਰਾਂਗੇ।",
    callUs: "ਸਾਨੂੰ ਕਾਲ ਕਰੋ",
    requestCallback: "ਵਾਪਸ ਕਾਲ ਦੀ ਬੇਨਤੀ ਕਰੋ",
    cbName: "ਤੁਹਾਡਾ ਨਾਮ",
    cbPhone: "ਫ਼ੋਨ ਨੰਬਰ",
    cbTime: "ਕਾਲ ਕਰਨ ਦਾ ਸਭ ਤੋਂ ਵਧੀਆ ਸਮਾਂ",
    cbTimeOptions: [
      ["morning", "ਸਵੇਰ"],
      ["afternoon", "ਦੁਪਹਿਰ"],
      ["evening", "ਸ਼ਾਮ"],
      ["anytime", "ਕਿਸੇ ਵੇਲੇ ਵੀ"],
    ],
    cbNote: "ਕੀ ਗ਼ਲਤ ਲੱਗਦਾ ਹੈ? (ਵਿਕਲਪਿਕ)",
    cbSend: "ਕਾਲ ਦੀ ਬੇਨਤੀ ਕਰੋ",
    cbSending: "ਭੇਜਿਆ ਜਾ ਰਿਹਾ ਹੈ…",
    cbDone: "ਧੰਨਵਾਦ — ਮਾਪ ਦੀ ਜਾਂਚ ਕਰਨ ਲਈ ਅਸੀਂ ਤੁਹਾਨੂੰ ਵਾਪਸ ਕਾਲ ਕਰਾਂਗੇ।",
    cbPhoneRequired: "ਵਾਪਸ ਕਾਲ ਕਰਨ ਲਈ ਸਾਨੂੰ ਫ਼ੋਨ ਨੰਬਰ ਚਾਹੀਦਾ ਹੈ।",
    cbFailed: "ਇਹ ਨਹੀਂ ਭੇਜਿਆ ਜਾ ਸਕਿਆ। ਕਿਰਪਾ ਕਰਕੇ ਸਾਨੂੰ ਕਾਲ ਕਰੋ।",
  },
  tl: {
    lawnSizeLabel: "Tantiyang laki ng damuhan",
    lawnSize: (sqft) => `${Number(sqft).toLocaleString("fil-PH")} sq ft`,
    sourceParcel:
      "Tinantiya mula sa hangganan ng lote at sa sakop ng bubong, bawas ang daanan ng sasakyan — hindi ito sukat. Iguhit po ang inyong damuhan para maitama ito.",
    sourceMinimum:
      "Tantiya — wala kaming datos ng lote para sa address na ito, kaya ito ang aming pinakamaliit na antas ng presyo. Iguhit po ang inyong damuhan para maitama ito.",
    sourceTraced: "Sinukat mula sa lugar na iginuhit ninyo sa mapa.",
    belowMinimum: "Ang mga damuhang mas maliit dito ay sinisingil sa pinakamababang antas.",
    traceCta: "Iguhit ang inyong damuhan para maitama ito",
    traceHint: "Mag-click sa paligid ng damo sa mapa. Nag-a-update ang presyo ayon sa iginuhit ninyo.",
    programsHeading: "Pumili ng programa",
    addOnsHeading: "Mga dagdag",
    addOnProgramsHeading: "Mga dagdag na programa",
    bestValue: "Pinakasulit",
    included: "Kasama",
    perService: (n) => `${n} serbisyo`,
    window: "Kailan",
    total: "Kabuuan ninyo",
    selectProgram: "Pumili po ng programa para makita ang kabuuan.",
    notAContract: "Ang presyo ay bawat season para sa tantiyang laki ng damuhan, hindi kontrata — kukumpirmahin ang huling presyo mismo sa lugar.",
    needsSiteVisit:
      "Hindi namin maaasahang masukat ang lugar na ito mula sa itaas, kaya walang instant na halaga — humiling po ng tawag at susukatin namin ito mismo sa lugar.",
    doubtTitle: "Mukhang hindi tama?",
    doubtBody: "Maaaring hindi makita sa aerial na sukat ang kubol, pool o bakod ng kapitbahay. Susuriin namin ito nang mano-mano.",
    callUs: "Tawagan kami",
    requestCallback: "Humiling ng tawag",
    cbName: "Ang inyong pangalan",
    cbPhone: "Numero ng telepono",
    cbTime: "Pinakamagandang oras para tumawag",
    cbTimeOptions: [
      ["morning", "Umaga"],
      ["afternoon", "Hapon"],
      ["evening", "Gabi"],
      ["anytime", "Kahit anong oras"],
    ],
    cbNote: "Ano ang mukhang mali? (opsiyonal)",
    cbSend: "Humiling ng tawag",
    cbSending: "Ipinapadala…",
    cbDone: "Salamat po — tatawagan namin kayo para suriin ang sukat.",
    cbPhoneRequired: "Kailangan namin ng numero ng telepono para matawagan kayo.",
    cbFailed: "Hindi ito naipadala. Pakitawagan na lang po kami.",
  },
  de: {
    lawnSizeLabel: "Geschätzte Rasenfläche",
    lawnSize: (sqft) => `${Number(sqft).toLocaleString("de-DE")} ft²`,
    sourceParcel:
      "Geschätzt aus der Grundstücksgrenze und der Dachfläche, abzüglich einer Einfahrt – keine Messung. Zeichnen Sie Ihren Rasen ein, um sie zu korrigieren.",
    sourceMinimum:
      "Geschätzt – für diese Adresse haben wir keine Grundstücksdaten, daher ist dies unsere kleinste Preisstufe. Zeichnen Sie Ihren Rasen ein, um sie zu korrigieren.",
    sourceTraced: "Gemessen an der Fläche, die Sie auf der Karte eingezeichnet haben.",
    belowMinimum: "Kleinere Rasenflächen werden zur niedrigsten Preisstufe berechnet.",
    traceCta: "Rasen einzeichnen, um zu korrigieren",
    traceHint: "Klicken Sie auf der Karte rund um die Rasenfläche. Der Preis passt sich Ihrer Zeichnung an.",
    programsHeading: "Wählen Sie ein Programm",
    addOnsHeading: "Zusatzleistungen",
    addOnProgramsHeading: "Zusatzprogramme",
    bestValue: "Bestes Preis-Leistungs-Verhältnis",
    included: "Inbegriffen",
    perService: (n) => `${n} Einsätze`,
    window: "Wann",
    total: "Ihre Gesamtsumme",
    selectProgram: "Wählen Sie ein Programm, um Ihre Gesamtsumme zu sehen.",
    notAContract: "Preise pro Saison für die geschätzte Rasenfläche, kein Vertrag – der Endpreis wird vor Ort bestätigt.",
    needsSiteVisit:
      "Wir konnten dieses Grundstück aus der Luft nicht zuverlässig vermessen, daher gibt es keinen Sofortbetrag – bitten Sie um einen Rückruf, und wir messen vor Ort.",
    doubtTitle: "Sieht das nicht richtig aus?",
    doubtBody: "Luftbildmessungen können einen Schuppen, einen Pool oder den Zaun des Nachbarn übersehen. Wir prüfen es von Hand.",
    callUs: "Rufen Sie uns an",
    requestCallback: "Rückruf anfordern",
    cbName: "Ihr Name",
    cbPhone: "Telefonnummer",
    cbTime: "Beste Zeit für einen Anruf",
    cbTimeOptions: [
      ["morning", "Vormittags"],
      ["afternoon", "Nachmittags"],
      ["evening", "Abends"],
      ["anytime", "Jederzeit"],
    ],
    cbNote: "Was scheint nicht zu stimmen? (optional)",
    cbSend: "Anruf anfordern",
    cbSending: "Wird gesendet…",
    cbDone: "Danke – wir rufen Sie zurück, um die Messung zu prüfen.",
    cbPhoneRequired: "Für einen Rückruf benötigen wir eine Telefonnummer.",
    cbFailed: "Das hat nicht geklappt. Bitte rufen Sie uns stattdessen an.",
  },
  it: {
    lawnSizeLabel: "Superficie stimata del prato",
    lawnSize: (sqft) => `${Number(sqft).toLocaleString("it-IT")} ft²`,
    sourceParcel:
      "Stimata dai confini del lotto e dall'ingombro del tetto, meno una quota per il vialetto: non è una misura. Tracci il suo prato per correggerla.",
    sourceMinimum:
      "Stimata: per questo indirizzo non abbiamo dati sul lotto, quindi è la nostra fascia di prezzo più bassa. Tracci il suo prato per correggerla.",
    sourceTraced: "Misurata sull'area che ha tracciato sulla mappa.",
    belowMinimum: "I prati più piccoli di così sono calcolati con la fascia minima.",
    traceCta: "Tracci il suo prato per correggerla",
    traceHint: "Clicchi tutto intorno al prato sulla mappa. Il prezzo si aggiorna in base al tracciato.",
    programsHeading: "Scelga un programma",
    addOnsHeading: "Extra",
    addOnProgramsHeading: "Programmi aggiuntivi",
    bestValue: "Miglior rapporto qualità-prezzo",
    included: "Incluso",
    perService: (n) => `${n} interventi`,
    window: "Quando",
    total: "Il suo totale",
    selectProgram: "Scelga un programma per vedere il totale.",
    notAContract: "Prezzi per stagione per la superficie stimata del prato, non un contratto: il prezzo finale viene confermato sul posto.",
    needsSiteVisit:
      "Non siamo riusciti a misurare questa proprietà in modo affidabile dall'alto, quindi non c'è una cifra immediata: chieda di essere richiamato e misureremo sul posto.",
    doubtTitle: "Qualcosa non torna?",
    doubtBody: "Le misure aeree possono non vedere una casetta, una piscina o la recinzione del vicino. Controlleremo a mano.",
    callUs: "Ci chiami",
    requestCallback: "Chieda di essere richiamato",
    cbName: "Il suo nome",
    cbPhone: "Numero di telefono",
    cbTime: "Momento migliore per chiamarla",
    cbTimeOptions: [
      ["morning", "Mattina"],
      ["afternoon", "Pomeriggio"],
      ["evening", "Sera"],
      ["anytime", "In qualsiasi momento"],
    ],
    cbNote: "Cosa non le sembra corretto? (facoltativo)",
    cbSend: "Richiedi la chiamata",
    cbSending: "Invio in corso…",
    cbDone: "Grazie, la richiameremo per verificare la misura.",
    cbPhoneRequired: "Per richiamarla ci serve un numero di telefono.",
    cbFailed: "Non è andata a buon fine. Ci chiami direttamente.",
  },
  // ── Chinese, added 2026-12-07 with Korean ─────────────────────────────────
  //
  // Between `it` and `ru`, the slot app/i18n/languages.js LANGUAGE_CODES gives
  // zh: this file's order is already that list with the two cut out, so
  // restoring them there keeps the pills, the settings card and these tables
  // reading in one sequence.
  //
  // Chinese marks no grammatical number. perService therefore has no one/many
  // branch — 次 counts one visit and seven alike — and nothing else in this
  // table had a count to collapse.
  //
  // 草坪 is the lawn throughout (app/i18n/industries/zh.js), 平方英尺 the unit,
  // 估价区间 the range (lib/i18n/clientDocCopy.js). notAContract keeps BOTH
  // halves of the English: per-season prices for an ESTIMATED size, and not a
  // contract. Every character is inside the PDF's GB 2312 level 1 subset.
  zh: {
    lawnSizeLabel: "估计的草坪面积",
    lawnSize: (sqft) => `${Number(sqft).toLocaleString("zh-CN")} 平方英尺`,
    sourceParcel:
      "根据地块边界和屋顶轮廓估算，并扣除车道，这不是实测值。请在地图上圈出您的草坪来更正。",
    sourceMinimum:
      "估算——这个地址我们没有地块数据，所以这是我们最小的价格区间。请在地图上圈出您的草坪来更正。",
    sourceTraced: "根据您在地图上圈出的范围测量。",
    belowMinimum: "小于这个面积的草坪按最低价格区间计价。",
    traceCta: "在地图上圈出您的草坪来更正",
    traceHint: "在地图上沿草地四周点击。价格会按您圈出的范围更新。",
    programsHeading: "选择一个方案",
    addOnsHeading: "附加服务",
    addOnProgramsHeading: "附加方案",
    bestValue: "最超值",
    included: "已包含",
    perService: (n) => `${n} 次服务`,
    window: "时间",
    total: "您的总价",
    selectProgram: "选择一个方案即可看到总价。",
    notAContract: "价格为按估计草坪面积计算的每季价格，不是合同——最终价格在现场确认。",
    needsSiteVisit:
      "我们无法从空中可靠地估算这处房产的面积，因此没有即时金额——请让我们回电，我们会到现场测量。",
    doubtTitle: "这看起来不对吗？",
    doubtBody: "航拍测量可能会漏掉棚屋、泳池或邻居家的围栏。我们会人工核对。",
    callUs: "致电我们",
    requestCallback: "请求回电",
    cbName: "您的姓名",
    cbPhone: "电话号码",
    cbTime: "最方便接听的时间",
    cbTimeOptions: [
      ["morning", "上午"],
      ["afternoon", "下午"],
      ["evening", "晚上"],
      ["anytime", "任何时间"],
    ],
    cbNote: "哪里看起来不对？（选填）",
    cbSend: "请求通话",
    cbSending: "发送中…",
    cbDone: "谢谢——我们会回电与您核对测量结果。",
    cbPhoneRequired: "我们需要一个电话号码才能回电给您。",
    cbFailed: "没能发送成功。请直接致电我们。",
  },
  // ── Korean, added 2026-12-07 with Chinese ─────────────────────────────────
  //
  // Same slot reasoning as the Chinese block above.
  //
  // Korean marks no grammatical number either: perService is 서비스 ${n}회 at
  // every count, with no branch.
  //
  // NO inflecting postposition touches an interpolated value. 은/는, 이/가,
  // 을/를 and 으로/로 pick their shape from the sound the preceding word ends
  // on, and ${sqft} and ${n} are digits — unknowable. So each placeholder is
  // followed by a Korean noun that carries the grammar instead (제곱피트, 회).
  //
  // 잔디 is the lawn (app/i18n/industries/ko.js), 예상 금액 범위 the estimated
  // range (lib/i18n/clientDocCopy.js). notAContract keeps both halves of the
  // English — a per-season price for an ESTIMATED area, and not a contract.
  // Every syllable is inside the bundled Noto Sans KR subset (KS X 1001).
  ko: {
    lawnSizeLabel: "예상 잔디 면적",
    lawnSize: (sqft) => `${Number(sqft).toLocaleString("ko-KR")} 제곱피트`,
    sourceParcel:
      "대지 경계와 지붕 외곽에서 진입로 몫을 뺀 추정치이며, 실측이 아닙니다. 지도에서 잔디를 그려 주시면 바로잡힙니다.",
    sourceMinimum:
      "추정치입니다 — 이 주소는 대지 자료가 없어 저희의 가장 낮은 가격 구간을 적용했습니다. 지도에서 잔디를 그려 주시면 바로잡힙니다.",
    sourceTraced: "지도에서 그려 주신 면적으로 측량했습니다.",
    belowMinimum: "이보다 작은 잔디는 최저 구간 금액으로 계산합니다.",
    traceCta: "지도에서 잔디를 그려 바로잡기",
    traceHint: "지도에서 잔디 둘레를 따라 클릭해 주세요. 그려 주신 면적에 따라 금액이 바뀝니다.",
    programsHeading: "프로그램 선택",
    addOnsHeading: "추가 서비스",
    addOnProgramsHeading: "추가 프로그램",
    bestValue: "가장 알찬 선택",
    included: "포함",
    perService: (n) => `서비스 ${n}회`,
    window: "시기",
    total: "고객님 합계",
    selectProgram: "프로그램을 고르시면 합계가 나옵니다.",
    notAContract: "예상 잔디 면적 기준의 시즌 금액이며 계약이 아닙니다 — 최종 금액은 현장에서 확정합니다.",
    needsSiteVisit:
      "이 주택은 항공 사진만으로는 믿을 만하게 면적을 낼 수 없어 즉시 금액이 나오지 않습니다 — 전화를 요청해 주시면 현장에서 측량해 드립니다.",
    doubtTitle: "금액이 맞지 않나요?",
    doubtBody: "항공 측량은 창고나 수영장, 이웃집 울타리를 놓칠 수 있습니다. 저희가 직접 확인해 드립니다.",
    callUs: "전화 걸기",
    requestCallback: "전화 요청하기",
    cbName: "성함",
    cbPhone: "전화번호",
    cbTime: "통화하기 좋은 시간",
    cbTimeOptions: [
      ["morning", "오전"],
      ["afternoon", "오후"],
      ["evening", "저녁"],
      ["anytime", "아무 때나"],
    ],
    cbNote: "어떤 점이 맞지 않나요? (선택)",
    cbSend: "통화 요청",
    cbSending: "보내는 중…",
    cbDone: "감사합니다 — 측량을 확인하기 위해 다시 연락드리겠습니다.",
    cbPhoneRequired: "다시 연락드리려면 전화번호가 필요합니다.",
    cbFailed: "전송되지 않았습니다. 번거로우시겠지만 전화로 연락해 주세요.",
  },
  ru: {
    lawnSizeLabel: "Примерная площадь газона",
    lawnSize: (sqft) => `${Number(sqft).toLocaleString("ru-RU")} кв. фут`,
    sourceParcel:
      "Рассчитано по границам участка и контуру крыши, за вычетом подъездной дорожки, — это не замер. Обведите свой газон, чтобы уточнить.",
    sourceMinimum:
      "Оценка — по этому адресу у нас нет данных об участке, поэтому это наш минимальный ценовой диапазон. Обведите свой газон, чтобы уточнить.",
    sourceTraced: "Замерено по площади, которую вы обвели на карте.",
    belowMinimum: "Газоны меньше этой площади считаются по минимальному диапазону.",
    traceCta: "Обведите свой газон, чтобы уточнить",
    traceHint: "Щёлкайте вокруг травы на карте. Цена обновляется по обведённой площади.",
    programsHeading: "Выберите программу",
    addOnsHeading: "Дополнительно",
    addOnProgramsHeading: "Дополнительные программы",
    bestValue: "Выгоднее всего",
    included: "Входит",
    // Postposed count: "1 обработка" / "2 обработки" / "5 обработок" all
    // differ, and the label form is right at every value.
    perService: (n) => `Обработок: ${n}`,
    window: "Когда",
    total: "Ваш итог",
    selectProgram: "Выберите программу, чтобы увидеть итог.",
    notAContract: "Цены за сезон для примерной площади газона, это не договор — окончательную цену подтверждаем на объекте.",
    needsSiteVisit:
      "Мы не смогли надёжно определить площадь этого объекта с воздуха, поэтому мгновенной суммы нет — закажите обратный звонок, и мы замерим всё на объекте.",
    doubtTitle: "Что-то не так?",
    doubtBody: "Замеры с воздуха могут не учесть сарай, бассейн или забор соседа. Мы проверим вручную.",
    callUs: "Позвоните нам",
    requestCallback: "Заказать обратный звонок",
    cbName: "Ваше имя",
    cbPhone: "Номер телефона",
    cbTime: "Когда удобно позвонить",
    cbTimeOptions: [
      ["morning", "Утром"],
      ["afternoon", "Днём"],
      ["evening", "Вечером"],
      ["anytime", "В любое время"],
    ],
    cbNote: "Что выглядит неверно? (необязательно)",
    cbSend: "Заказать звонок",
    cbSending: "Отправка…",
    cbDone: "Спасибо — мы перезвоним, чтобы проверить замер.",
    cbPhoneRequired: "Чтобы перезвонить, нам нужен номер телефона.",
    cbFailed: "Отправить не удалось. Пожалуйста, позвоните нам.",
  },
};

/** The copy table for a language, falling back to English. */
export function lawnEstimateCopy(language = "en") {
  const code = String(language || "en").toLowerCase().slice(0, 2);
  return Object.prototype.hasOwnProperty.call(COPY, code) ? COPY[code] : COPY.en;
}

/** The sentence under the lawn size, by where the figure came from. */
export function lawnSourceSentence(source, language = "en") {
  const t = lawnEstimateCopy(language);
  if (source === "traced") return t.sourceTraced;
  if (typeof source === "string" && source.startsWith("parcel")) return t.sourceParcel;
  return t.sourceMinimum;
}

/** The preferred-time keys the call-back form may post. */
export const CALLBACK_TIMES = COPY.en.cbTimeOptions.map(([k]) => k);

/** Exported for the language-completeness style checks. */
export const LAWN_ESTIMATE_COPY = COPY;
