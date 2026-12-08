// lib/i18n/documentLabels.js
//
// The fixed furniture of a quote or invoice — "Subtotal", "Balance Due",
// "Prepared for" — in every language FieldQuo sends in.
//
// Separate from app/i18n/messages.js on purpose. That catalogue is the app's
// own UI, read by staff, and it can change freely. These strings appear on a
// document a client signs, so they're small, closed, and hand-written rather
// than model-drafted. There are twenty of them; getting "Balance Due" wrong in
// Punjabi on an invoice is not the place to save effort.
//
// The other half of a translated document is the company's own service names,
// which live on Product.translations and go through the review screen at
// Settings → Translations. These labels never need reviewing because nobody
// edits them.

const LABELS = {
  en: {
    // ── A ticked custom box on the document ───────────────────────────────
    //
    // A company can flag one of its own custom fields to print on the quote
    // or invoice (CustomField.showOnDocuments). A checkbox one prints as a
    // word, and the word has to be the document's, not the reader's UI's.
    customYes: "Yes",
    customNo: "No",
    // ── The three things a tax line can say ────────────────────────────────
    //
    // `tax` above labels a MONEY row. These label the cases where there is no
    // money to show, and they exist because "$0.00" is a statement — "tax was
    // considered and came to nothing" — that Q-2026-0011 made on $5,250 of
    // Ontario work while asserting tax applied. taxUnresolved is the honest
    // version of that; taxNone is for a document that genuinely carries none.
    // See lib/tax/documentTax.js.
    quote: "Quote",
    invoice: "Invoice",
    preparedFor: "Prepared for",
    date: "Date",
    validUntil: "Valid until",
    dueDate: "Due date",
    jobAddress: "Job address",
    // The client's purchase-order number in the document's details — printed
    // only when the document has one (lib/documents/clientPo.js). "PO #" is
    // how a North American accounts-payable desk writes it.
    poNumber: "PO #",
    reference: "Reference",
    details: "Details",
    offlineDiscountIncluded: "Includes the e-transfer / cheque discount",
    description: "Description",
    qty: "Qty",
    amount: "Amount",
    subtotal: "Subtotal",
    discount: "Discount",
    tax: "Tax",
    total: "Total",
    amountPaid: "Amount paid",
    balanceDue: "Balance due",
    paymentHistory: "Payment history",
    paymentSummary: "Payment summary",
    notes: "Notes",
    kitchenPlan: "Kitchen plan",
    clientInfo: "Client",
    method: "Method",
    thankYou: "Thank you for your business",
    scopeOfWork: "Scope of work",
    whatsIncluded: "What's included",
    whatCouldChange: "What could change this price",
    howTheWorkRuns: "How the work runs",
    references: "Speak to past clients",
    beforeAfter: "Before & after",
    before: "Before",
    after: "After",
    taxUnresolved: "To be confirmed",
    taxNone: "None",
    taxAssumedNote: "Tax is shown at the {region} rate. We don't have your address on file, so this is based on ours — tell us if that's not right.",
    usTaxApplied: "{state} sales tax at {rate}% (ZIP {zip}){scope}. Rates as of {month}.",
    usTaxAppliedState: "{state} sales tax at {rate}%{scope}.",
    usScopeShare: " on {share}% of the amount",
    usScopeFixed: " — contractor's tax on gross receipts",
    usTaxUpTo: " Addresses in this ZIP may pay up to {maxRate}%.",
    usTaxNone: "No {state} sales tax is charged on this work: the contractor pays tax on materials when buying them, and labour on real property is not taxed.",
    usTaxNoneCapital: "No {state} sales tax is charged on this work: it is a capital improvement to the property.",
    usTaxNoneCompany: "No {state} sales tax is charged on this work.",
    photoReport: "Photo report",
    noPhotosNote: "No photos have been filed for this job yet.",
    // The invoice line an approved change order becomes
    // (lib/jobs/changeOrderValue.js billChangeOrders): "Change order CO-2 ·
    // …" with the approval under it. {name}/{date} are filled by the caller.
    changeOrder: "Change order",
    changeOrderApprovedBy: "Approved by {name} on {date}",
    coAddendumTitle: "Changes since this quote was approved",
    coAddendumNote: "The quote above is unchanged; approved changes are added to it.",
    coStatusApproved: "Approved",
    coStatusPending: "Waiting for your approval",
    coReview: "Review and sign",
    coTotalWithChanges: "Total with approved changes",
    coPendingNote: "Changes waiting for approval are not in this total.",
    coBeforeTax: "Changes are added before tax.",
    signatureApproval: "Approval",
    signatureAcceptWithTotal: "Signing below accepts this quote at {total} and the scope of work set out above.",
    signatureAcceptNoTotal: "Signing below accepts this quote and the scope of work set out above.",
    signaturePaymentTermsNote: " Payment terms as stated.",
    signatureFieldLabel: "Signature",
    signatureNameFieldLabel: "Name",
    signatureDateFieldLabel: "Date",
    signatureDateSignedLabel: "Date signed",
    signatureElectronicallySigned: "Electronically signed",
    signatureFromIp: "from {ip}",
    signatureDocumentRef: "document {hash}…",
  },
  fr: {
    customYes: "Oui",
    customNo: "Non",
    quote: "Devis",
    invoice: "Facture",
    preparedFor: "Préparé pour",
    date: "Date",
    validUntil: "Valide jusqu'au",
    dueDate: "Date d'échéance",
    jobAddress: "Adresse des travaux",
    poNumber: "N° de bon de commande",
    reference: "Référence",
    details: "Détails",
    offlineDiscountIncluded: "Comprend le rabais virement / chèque",
    description: "Description",
    qty: "Qté",
    amount: "Montant",
    subtotal: "Sous-total",
    discount: "Rabais",
    tax: "Taxes",
    total: "Total",
    amountPaid: "Montant payé",
    balanceDue: "Solde dû",
    paymentHistory: "Historique des paiements",
    paymentSummary: "Résumé des paiements",
    notes: "Notes",
    kitchenPlan: "Plan de cuisine",
    clientInfo: "Client",
    method: "Mode de paiement",
    thankYou: "Merci de votre confiance",
    scopeOfWork: "Étendue des travaux",
    whatsIncluded: "Ce qui est compris",
    whatCouldChange: "Ce qui pourrait modifier ce prix",
    howTheWorkRuns: "Comment se déroulent les travaux",
    references: "Parlez à d'anciens clients",
    beforeAfter: "Avant et après",
    before: "Avant",
    after: "Après",
    taxUnresolved: "À confirmer",
    taxNone: "Aucune",
    taxAssumedNote: "La taxe est indiquée au taux de {region}. Nous n'avons pas votre adresse, elle est donc basée sur la nôtre — dites-le-nous si ce n'est pas exact.",
    usTaxApplied: "Taxe de vente de l'État de {state} à {rate} % (ZIP {zip}){scope}. Taux en vigueur : {month}.",
    usTaxAppliedState: "Taxe de vente de l'État de {state} à {rate} %{scope}.",
    usScopeShare: " sur {share} % du montant",
    usScopeFixed: " — taxe d'entrepreneur sur les recettes brutes",
    usTaxUpTo: " Certaines adresses de ce ZIP peuvent payer jusqu'à {maxRate} %.",
    usTaxNone: "Aucune taxe de vente de l'État de {state} n'est facturée sur ces travaux : l'entrepreneur paie la taxe sur les matériaux à l'achat, et la main-d'œuvre sur un bien immobilier n'est pas taxée.",
    usTaxNoneCapital: "Aucune taxe de vente de l'État de {state} n'est facturée sur ces travaux : il s'agit d'une amélioration permanente de la propriété.",
    usTaxNoneCompany: "Aucune taxe de vente de l'État de {state} n'est facturée sur ces travaux.",
    photoReport: "Rapport photo",
    noPhotosNote: "Aucune photo n'a encore été déposée pour ce chantier.",
    // The invoice line an approved change order becomes
    // (lib/jobs/changeOrderValue.js billChangeOrders): "Change order CO-2 ·
    // …" with the approval under it. {name}/{date} are filled by the caller.
    changeOrder: "Avenant",
    changeOrderApprovedBy: "Approuvé par {name} le {date}",
    coAddendumTitle: "Modifications depuis l'approbation de ce devis",
    coAddendumNote: "Le devis ci-dessus est inchangé ; les modifications approuvées s'y ajoutent.",
    coStatusApproved: "Approuvé",
    coStatusPending: "En attente de votre approbation",
    coReview: "Examiner et signer",
    coTotalWithChanges: "Total avec les modifications approuvées",
    coPendingNote: "Les modifications en attente d'approbation ne sont pas comprises dans ce total.",
    coBeforeTax: "Les modifications sont ajoutées avant taxes.",
    signatureApproval: "Approbation",
    signatureAcceptWithTotal: "En signant ci-dessous, vous acceptez ce devis au montant de {total} ainsi que l'étendue des travaux décrite ci-dessus.",
    signatureAcceptNoTotal: "En signant ci-dessous, vous acceptez ce devis ainsi que l'étendue des travaux décrite ci-dessus.",
    signaturePaymentTermsNote: " Modalités de paiement telles qu'indiquées.",
    signatureFieldLabel: "Signature",
    signatureNameFieldLabel: "Nom",
    signatureDateFieldLabel: "Date",
    signatureDateSignedLabel: "Date de signature",
    signatureElectronicallySigned: "Signé électroniquement",
    signatureFromIp: "depuis {ip}",
    signatureDocumentRef: "document {hash}…",
  },
  es: {
    customYes: "Sí",
    customNo: "No",
    quote: "Presupuesto",
    invoice: "Factura",
    preparedFor: "Preparado para",
    date: "Fecha",
    validUntil: "Válido hasta",
    dueDate: "Fecha de vencimiento",
    jobAddress: "Dirección de la obra",
    poNumber: "N.º de orden de compra",
    reference: "Referencia",
    details: "Detalles",
    offlineDiscountIncluded: "Incluye el descuento por transferencia / cheque",
    description: "Descripción",
    qty: "Cant.",
    amount: "Importe",
    subtotal: "Subtotal",
    discount: "Descuento",
    tax: "Impuestos",
    total: "Total",
    amountPaid: "Importe pagado",
    balanceDue: "Saldo pendiente",
    paymentHistory: "Historial de pagos",
    paymentSummary: "Resumen de pagos",
    notes: "Notas",
    kitchenPlan: "Plano de cocina",
    clientInfo: "Cliente",
    method: "Método de pago",
    thankYou: "Gracias por su confianza",
    scopeOfWork: "Alcance del trabajo",
    whatsIncluded: "Qué incluye",
    whatCouldChange: "Qué podría cambiar este precio",
    howTheWorkRuns: "Cómo se realiza el trabajo",
    references: "Hable con clientes anteriores",
    beforeAfter: "Antes y después",
    before: "Antes",
    after: "Después",
    taxUnresolved: "Por confirmar",
    taxNone: "Ninguno",
    taxAssumedNote: "El impuesto se muestra a la tasa de {region}. No tenemos su dirección, así que se basa en la nuestra: avísenos si no es correcto.",
    usTaxApplied: "Impuesto sobre las ventas de {state} al {rate}% (ZIP {zip}){scope}. Tasas vigentes: {month}.",
    usTaxAppliedState: "Impuesto sobre las ventas de {state} al {rate}%{scope}.",
    usScopeShare: " sobre el {share}% del importe",
    usScopeFixed: " — impuesto del contratista sobre los ingresos brutos",
    usTaxUpTo: " Algunas direcciones de este ZIP pueden pagar hasta {maxRate}%.",
    usTaxNone: "No se cobra impuesto sobre las ventas de {state} en este trabajo: el contratista paga el impuesto sobre los materiales al comprarlos, y la mano de obra en bienes inmuebles no está gravada.",
    usTaxNoneCapital: "No se cobra impuesto sobre las ventas de {state} en este trabajo: es una mejora permanente de la propiedad.",
    usTaxNoneCompany: "No se cobra impuesto sobre las ventas de {state} en este trabajo.",
    photoReport: "Informe fotográfico",
    noPhotosNote: "Todavía no se ha registrado ninguna foto para este trabajo.",
    // The invoice line an approved change order becomes
    // (lib/jobs/changeOrderValue.js billChangeOrders): "Change order CO-2 ·
    // …" with the approval under it. {name}/{date} are filled by the caller.
    changeOrder: "Orden de cambio",
    changeOrderApprovedBy: "Aprobada por {name} el {date}",
    coAddendumTitle: "Cambios desde la aprobación de este presupuesto",
    coAddendumNote: "El presupuesto de arriba no cambia; los cambios aprobados se le suman.",
    coStatusApproved: "Aprobado",
    coStatusPending: "Pendiente de su aprobación",
    coReview: "Revisar y firmar",
    coTotalWithChanges: "Total con los cambios aprobados",
    coPendingNote: "Los cambios pendientes de aprobación no están incluidos en este total.",
    coBeforeTax: "Los cambios se suman antes de impuestos.",
    signatureApproval: "Aprobación",
    signatureAcceptWithTotal: "Al firmar a continuación, acepta este presupuesto por {total} y el alcance del trabajo indicado arriba.",
    signatureAcceptNoTotal: "Al firmar a continuación, acepta este presupuesto y el alcance del trabajo indicado arriba.",
    signaturePaymentTermsNote: " Condiciones de pago según lo indicado.",
    signatureFieldLabel: "Firma",
    signatureNameFieldLabel: "Nombre",
    signatureDateFieldLabel: "Fecha",
    signatureDateSignedLabel: "Fecha de firma",
    signatureElectronicallySigned: "Firmado electrónicamente",
    signatureFromIp: "desde {ip}",
    signatureDocumentRef: "documento {hash}…",
  },
  uk: {
    customYes: "Так",
    customNo: "Ні",
    quote: "Кошторис",
    invoice: "Рахунок",
    preparedFor: "Підготовлено для",
    date: "Дата",
    validUntil: "Дійсний до",
    dueDate: "Термін оплати",
    jobAddress: "Адреса робіт",
    poNumber: "№ замовлення на закупівлю",
    reference: "Номер",
    details: "Деталі",
    offlineDiscountIncluded: "Включає знижку за e-Transfer / чек",
    description: "Опис",
    qty: "К-сть",
    amount: "Сума",
    subtotal: "Проміжний підсумок",
    discount: "Знижка",
    tax: "Податок",
    total: "Разом",
    amountPaid: "Сплачено",
    balanceDue: "До сплати",
    paymentHistory: "Історія платежів",
    paymentSummary: "Підсумок платежів",
    notes: "Примітки",
    kitchenPlan: "План кухні",
    clientInfo: "Клієнт",
    method: "Спосіб оплати",
    thankYou: "Дякуємо за співпрацю",
    scopeOfWork: "Обсяг робіт",
    whatsIncluded: "Що входить",
    whatCouldChange: "Що може змінити цю ціну",
    howTheWorkRuns: "Як проходить робота",
    references: "Поговоріть із попередніми клієнтами",
    beforeAfter: "До і після",
    before: "До",
    after: "Після",
    taxUnresolved: "Потребує підтвердження",
    taxNone: "Немає",
    taxAssumedNote: "Податок показано за ставкою {region}. У нас немає вашої адреси, тому він базується на нашій — повідомте, якщо це не так.",
    usTaxApplied: "Податок з продажу штату {state} {rate}% (ZIP {zip}){scope}. Ставки станом на {month}.",
    usTaxAppliedState: "Податок з продажу штату {state} {rate}%{scope}.",
    usScopeShare: " на {share}% суми",
    usScopeFixed: " — податок підрядника з валового доходу",
    usTaxUpTo: " Деякі адреси в цьому ZIP можуть сплачувати до {maxRate}%.",
    usTaxNone: "Податок з продажу штату {state} на ці роботи не нараховується: підрядник сплачує податок на матеріали під час купівлі, а роботи з нерухомістю не оподатковуються.",
    usTaxNoneCapital: "Податок з продажу штату {state} на ці роботи не нараховується: це капітальне поліпшення нерухомості.",
    usTaxNoneCompany: "Податок з продажу штату {state} на ці роботи не нараховується.",
    photoReport: "Фотозвіт",
    noPhotosNote: "Для цього завдання ще не подано жодного фото.",
    // The invoice line an approved change order becomes
    // (lib/jobs/changeOrderValue.js billChangeOrders): "Change order CO-2 ·
    // …" with the approval under it. {name}/{date} are filled by the caller.
    changeOrder: "Зміна до замовлення",
    changeOrderApprovedBy: "Погоджено: {name}, {date}",
    coAddendumTitle: "Зміни після погодження цього кошторису",
    coAddendumNote: "Кошторис вище не змінено; погоджені зміни додаються до нього.",
    coStatusApproved: "Погоджено",
    coStatusPending: "Очікує вашого погодження",
    coReview: "Переглянути й підписати",
    coTotalWithChanges: "Разом із погодженими змінами",
    coPendingNote: "Зміни, що очікують погодження, не входять до цієї суми.",
    coBeforeTax: "Зміни додано без податку.",
    signatureApproval: "Підтвердження",
    signatureAcceptWithTotal: "Підписавши нижче, ви погоджуєтесь із цим кошторисом на суму {total} та обсягом робіт, зазначеним вище.",
    signatureAcceptNoTotal: "Підписавши нижче, ви погоджуєтесь із цим кошторисом та обсягом робіт, зазначеним вище.",
    signaturePaymentTermsNote: " Умови оплати згідно із зазначеним.",
    signatureFieldLabel: "Підпис",
    signatureNameFieldLabel: "Ім'я",
    signatureDateFieldLabel: "Дата",
    signatureDateSignedLabel: "Дата підписання",
    signatureElectronicallySigned: "Підписано електронно",
    signatureFromIp: "з {ip}",
    signatureDocumentRef: "документ {hash}…",
  },
  pa: {
    customYes: "ਹਾਂ",
    customNo: "ਨਹੀਂ",
    quote: "ਹਵਾਲਾ",
    invoice: "ਬਿੱਲ",
    preparedFor: "ਲਈ ਤਿਆਰ ਕੀਤਾ",
    date: "ਮਿਤੀ",
    validUntil: "ਤੱਕ ਵੈਧ",
    dueDate: "ਭੁਗਤਾਨ ਦੀ ਮਿਤੀ",
    jobAddress: "ਕੰਮ ਦਾ ਪਤਾ",
    poNumber: "ਖਰੀਦ ਆਰਡਰ ਨੰ.",
    reference: "ਹਵਾਲਾ",
    details: "ਵੇਰਵੇ",
    offlineDiscountIncluded: "ਈ-ਟ੍ਰਾਂਸਫਰ / ਚੈੱਕ ਛੋਟ ਸ਼ਾਮਲ ਹੈ",
    description: "ਵੇਰਵਾ",
    qty: "ਗਿਣਤੀ",
    amount: "ਰਕਮ",
    subtotal: "ਉਪ-ਜੋੜ",
    discount: "ਛੂਟ",
    tax: "ਟੈਕਸ",
    total: "ਕੁੱਲ",
    amountPaid: "ਅਦਾ ਕੀਤੀ ਰਕਮ",
    balanceDue: "ਬਕਾਇਆ ਰਕਮ",
    paymentHistory: "ਭੁਗਤਾਨ ਦਾ ਇਤਿਹਾਸ",
    paymentSummary: "ਭੁਗਤਾਨ ਸਾਰ",
    notes: "ਨੋਟਸ",
    kitchenPlan: "ਰਸੋਈ ਦੀ ਯੋਜਨਾ",
    clientInfo: "ਗਾਹਕ",
    method: "ਭੁਗਤਾਨ ਦਾ ਤਰੀਕਾ",
    thankYou: "ਤੁਹਾਡੇ ਕਾਰੋਬਾਰ ਲਈ ਧੰਨਵਾਦ",
    scopeOfWork: "ਕੰਮ ਦਾ ਘੇਰਾ",
    whatsIncluded: "ਕੀ ਸ਼ਾਮਲ ਹੈ",
    whatCouldChange: "ਇਹ ਕੀਮਤ ਕੀ ਬਦਲ ਸਕਦਾ ਹੈ",
    howTheWorkRuns: "ਕੰਮ ਕਿਵੇਂ ਚੱਲਦਾ ਹੈ",
    references: "ਪਿਛਲੇ ਗਾਹਕਾਂ ਨਾਲ ਗੱਲ ਕਰੋ",
    beforeAfter: "ਪਹਿਲਾਂ ਅਤੇ ਬਾਅਦ",
    before: "ਪਹਿਲਾਂ",
    after: "ਬਾਅਦ",
    taxUnresolved: "ਪੁਸ਼ਟੀ ਬਾਕੀ",
    taxNone: "ਕੋਈ ਨਹੀਂ",
    taxAssumedNote: "ਟੈਕਸ {region} ਦੀ ਦਰ 'ਤੇ ਦਿਖਾਈ ਗਈ ਹੈ। ਸਾਡੇ ਕੋਲ ਤੁਹਾਡਾ ਪਤਾ ਨਹੀਂ, ਇਸ ਲਈ ਇਹ ਸਾਡੇ ਪਤੇ 'ਤੇ ਅਧਾਰਤ ਹੈ — ਜੇ ਇਹ ਗਲਤ ਹੈ ਤਾਂ ਸਾਨੂੰ ਦੱਸੋ।",
    usTaxApplied: "{state} ਵਿਕਰੀ ਟੈਕਸ {rate}% (ZIP {zip}){scope}। ਦਰਾਂ {month} ਅਨੁਸਾਰ।",
    usTaxAppliedState: "{state} ਵਿਕਰੀ ਟੈਕਸ {rate}%{scope}।",
    usScopeShare: " ਰਕਮ ਦੇ {share}% 'ਤੇ",
    usScopeFixed: " — ਕੁੱਲ ਆਮਦਨ 'ਤੇ ਠੇਕੇਦਾਰ ਟੈਕਸ",
    usTaxUpTo: " ਇਸ ZIP ਦੇ ਕੁਝ ਪਤੇ {maxRate}% ਤੱਕ ਦੇ ਸਕਦੇ ਹਨ।",
    usTaxNone: "ਇਸ ਕੰਮ 'ਤੇ {state} ਵਿਕਰੀ ਟੈਕਸ ਨਹੀਂ ਲਿਆ ਜਾਂਦਾ: ਠੇਕੇਦਾਰ ਸਮੱਗਰੀ ਖਰੀਦਣ ਵੇਲੇ ਟੈਕਸ ਦਿੰਦਾ ਹੈ, ਅਤੇ ਅਚੱਲ ਜਾਇਦਾਦ 'ਤੇ ਮਜ਼ਦੂਰੀ 'ਤੇ ਟੈਕਸ ਨਹੀਂ ਲੱਗਦਾ।",
    usTaxNoneCapital: "ਇਸ ਕੰਮ 'ਤੇ {state} ਵਿਕਰੀ ਟੈਕਸ ਨਹੀਂ ਲਿਆ ਜਾਂਦਾ: ਇਹ ਜਾਇਦਾਦ ਵਿੱਚ ਸਥਾਈ ਸੁਧਾਰ ਹੈ।",
    usTaxNoneCompany: "ਇਸ ਕੰਮ 'ਤੇ {state} ਵਿਕਰੀ ਟੈਕਸ ਨਹੀਂ ਲਿਆ ਜਾਂਦਾ।",
    photoReport: "ਫੋਟੋ ਰਿਪੋਰਟ",
    noPhotosNote: "ਇਸ ਕੰਮ ਲਈ ਹਾਲੇ ਤੱਕ ਕੋਈ ਫੋਟੋ ਦਾਖਲ ਨਹੀਂ ਕੀਤੀ ਗਈ।",
    // The invoice line an approved change order becomes
    // (lib/jobs/changeOrderValue.js billChangeOrders): "Change order CO-2 ·
    // …" with the approval under it. {name}/{date} are filled by the caller.
    changeOrder: "ਤਬਦੀਲੀ ਆਰਡਰ",
    changeOrderApprovedBy: "{name} ਵੱਲੋਂ {date} ਨੂੰ ਮਨਜ਼ੂਰ",
    coAddendumTitle: "ਇਸ ਹਵਾਲੇ ਦੀ ਮਨਜ਼ੂਰੀ ਤੋਂ ਬਾਅਦ ਦੀਆਂ ਤਬਦੀਲੀਆਂ",
    coAddendumNote: "ਉੱਪਰਲਾ ਹਵਾਲਾ ਨਹੀਂ ਬਦਲਿਆ; ਮਨਜ਼ੂਰ ਤਬਦੀਲੀਆਂ ਇਸ ਵਿੱਚ ਜੋੜੀਆਂ ਜਾਂਦੀਆਂ ਹਨ।",
    coStatusApproved: "ਮਨਜ਼ੂਰ",
    coStatusPending: "ਤੁਹਾਡੀ ਮਨਜ਼ੂਰੀ ਦੀ ਉਡੀਕ ਵਿੱਚ",
    coReview: "ਦੇਖੋ ਅਤੇ ਦਸਤਖ਼ਤ ਕਰੋ",
    coTotalWithChanges: "ਮਨਜ਼ੂਰ ਤਬਦੀਲੀਆਂ ਸਮੇਤ ਕੁੱਲ",
    coPendingNote: "ਮਨਜ਼ੂਰੀ ਦੀ ਉਡੀਕ ਵਾਲੀਆਂ ਤਬਦੀਲੀਆਂ ਇਸ ਕੁੱਲ ਵਿੱਚ ਸ਼ਾਮਲ ਨਹੀਂ ਹਨ।",
    coBeforeTax: "ਤਬਦੀਲੀਆਂ ਟੈਕਸ ਤੋਂ ਪਹਿਲਾਂ ਜੋੜੀਆਂ ਗਈਆਂ ਹਨ।",
    signatureApproval: "ਮਨਜ਼ੂਰੀ",
    signatureAcceptWithTotal: "ਹੇਠਾਂ ਦਸਤਖਤ ਕਰਨ ਨਾਲ ਤੁਸੀਂ ਇਸ ਹਵਾਲੇ ਨੂੰ {total} 'ਤੇ ਅਤੇ ਉੱਪਰ ਦੱਸੇ ਕੰਮ ਦੇ ਘੇਰੇ ਨੂੰ ਸਵੀਕਾਰ ਕਰਦੇ ਹੋ।",
    signatureAcceptNoTotal: "ਹੇਠਾਂ ਦਸਤਖਤ ਕਰਨ ਨਾਲ ਤੁਸੀਂ ਇਸ ਹਵਾਲੇ ਨੂੰ ਅਤੇ ਉੱਪਰ ਦੱਸੇ ਕੰਮ ਦੇ ਘੇਰੇ ਨੂੰ ਸਵੀਕਾਰ ਕਰਦੇ ਹੋ।",
    signaturePaymentTermsNote: " ਭੁਗਤਾਨ ਦੀਆਂ ਸ਼ਰਤਾਂ ਦੱਸੇ ਅਨੁਸਾਰ।",
    signatureFieldLabel: "ਦਸਤਖਤ",
    signatureNameFieldLabel: "ਨਾਮ",
    signatureDateFieldLabel: "ਮਿਤੀ",
    signatureDateSignedLabel: "ਦਸਤਖਤ ਦੀ ਮਿਤੀ",
    signatureElectronicallySigned: "ਇਲੈਕਟ੍ਰਾਨਿਕ ਤਰੀਕੇ ਨਾਲ ਦਸਤਖਤ ਕੀਤੇ",
    signatureFromIp: "{ip} ਤੋਂ",
    signatureDocumentRef: "ਦਸਤਾਵੇਜ਼ {hash}…",
  },
  tl: {
    customYes: "Oo",
    customNo: "Hindi",
    quote: "Quote",
    invoice: "Invoice",
    preparedFor: "Inihanda para kay",
    date: "Petsa",
    validUntil: "Balido hanggang",
    dueDate: "Takdang petsa ng bayad",
    jobAddress: "Address ng trabaho",
    poNumber: "Blg. ng PO",
    reference: "Sanggunian",
    details: "Mga detalye",
    offlineDiscountIncluded: "Kasama ang diskwento sa e-transfer / tseke",
    description: "Deskripsyon",
    qty: "Dami",
    amount: "Halaga",
    subtotal: "Subtotal",
    discount: "Diskwento",
    tax: "Buwis",
    total: "Kabuuan",
    amountPaid: "Nabayarang halaga",
    balanceDue: "Natitirang balanse",
    paymentHistory: "Kasaysayan ng bayad",
    paymentSummary: "Buod ng bayad",
    notes: "Mga tala",
    kitchenPlan: "Plano ng kusina",
    clientInfo: "Kliyente",
    method: "Paraan ng bayad",
    thankYou: "Salamat sa iyong tiwala",
    scopeOfWork: "Saklaw ng trabaho",
    whatsIncluded: "Ano ang kasama",
    whatCouldChange: "Ano ang maaaring magbago sa presyong ito",
    howTheWorkRuns: "Paano isinasagawa ang trabaho",
    references: "Kausapin ang mga dating kliyente",
    beforeAfter: "Bago at pagkatapos",
    before: "Bago",
    after: "Pagkatapos",
    taxUnresolved: "Kumpirmahin pa",
    taxNone: "Wala",
    taxAssumedNote: "Ang buwis ay ipinapakita sa rate ng {region}. Wala kaming address ninyo, kaya nakabase ito sa amin — sabihin ninyo kung mali.",
    usTaxApplied: "Sales tax ng {state} na {rate}% (ZIP {zip}){scope}. Mga rate noong {month}.",
    usTaxAppliedState: "Sales tax ng {state} na {rate}%{scope}.",
    usScopeShare: " sa {share}% ng halaga",
    usScopeFixed: " — buwis ng kontratista sa kabuuang kita",
    usTaxUpTo: " Ang ilang address sa ZIP na ito ay maaaring magbayad ng hanggang {maxRate}%.",
    usTaxNone: "Walang sinisingil na sales tax ng {state} sa gawaing ito: nagbabayad ang kontratista ng buwis sa mga materyales kapag binibili, at hindi binubuwisan ang paggawa sa real property.",
    usTaxNoneCapital: "Walang sinisingil na sales tax ng {state} sa gawaing ito: isa itong permanenteng pagpapabuti sa ari-arian.",
    usTaxNoneCompany: "Walang sinisingil na sales tax ng {state} sa gawaing ito.",
    photoReport: "Ulat ng larawan",
    noPhotosNote: "Wala pang larawang naisumite para sa trabahong ito.",
    // The invoice line an approved change order becomes
    // (lib/jobs/changeOrderValue.js billChangeOrders): "Change order CO-2 ·
    // …" with the approval under it. {name}/{date} are filled by the caller.
    changeOrder: "Change order",
    changeOrderApprovedBy: "Inaprubahan ni {name} noong {date}",
    coAddendumTitle: "Mga pagbabago mula nang maaprubahan ang quote na ito",
    coAddendumNote: "Hindi binago ang quote sa itaas; idinadagdag dito ang mga naaprubahang pagbabago.",
    coStatusApproved: "Naaprubahan",
    coStatusPending: "Naghihintay ng iyong pag-apruba",
    coReview: "Suriin at pirmahan",
    coTotalWithChanges: "Kabuuan kasama ang mga naaprubahang pagbabago",
    coPendingNote: "Hindi kasama sa kabuuang ito ang mga pagbabagong naghihintay ng pag-apruba.",
    coBeforeTax: "Idinagdag ang mga pagbabago bago ang buwis.",
    signatureApproval: "Pag-apruba",
    signatureAcceptWithTotal: "Ang paglagda sa ibaba ay tumatanggap sa quote na ito sa halagang {total} at sa saklaw ng trabahong nakasaad sa itaas.",
    signatureAcceptNoTotal: "Ang paglagda sa ibaba ay tumatanggap sa quote na ito at sa saklaw ng trabahong nakasaad sa itaas.",
    signaturePaymentTermsNote: " Mga tuntunin sa pagbabayad gaya ng nakasaad.",
    signatureFieldLabel: "Lagda",
    signatureNameFieldLabel: "Pangalan",
    signatureDateFieldLabel: "Petsa",
    signatureDateSignedLabel: "Petsa ng paglagda",
    signatureElectronicallySigned: "Elektronikong nilagdaan",
    signatureFromIp: "mula sa {ip}",
    signatureDocumentRef: "dokumento {hash}…",
  },
  // ── German, formal ───────────────────────────────────────────────────────
  //
  // `Sie` throughout, matching the decision already committed to in the German
  // app catalogue and marketing copy. The money words are taken from that
  // catalogue rather than chosen afresh — Zwischensumme, Steuer, Rabatt,
  // Gesamtsumme, "Offener Saldo" for the balance — so the invoice a homeowner
  // reads uses the same word as the screen the contractor read it off.
  de: {
    customYes: "Ja",
    customNo: "Nein",
    quote: "Angebot",
    invoice: "Rechnung",
    preparedFor: "Erstellt für",
    date: "Datum",
    validUntil: "Gültig bis",
    dueDate: "Fälligkeitsdatum",
    jobAddress: "Adresse der Baustelle",
    poNumber: "Bestellnummer",
    reference: "Referenz",
    details: "Details",
    offlineDiscountIncluded: "Enthält den Rabatt E-Transfer / Scheck",
    description: "Beschreibung",
    qty: "Menge",
    amount: "Betrag",
    subtotal: "Zwischensumme",
    discount: "Rabatt",
    tax: "Steuer",
    total: "Gesamtsumme",
    amountPaid: "Gezahlter Betrag",
    // "Offener Saldo", not "Restbetrag": the app catalogue already settled on
    // it for app.invoiceDetail.balanceDue, and this is the one line a client
    // acts on. Two words for the same figure in two places is how a client and
    // a contractor end up talking past each other on the phone.
    balanceDue: "Offener Saldo",
    paymentHistory: "Zahlungsverlauf",
    paymentSummary: "Zahlungsübersicht",
    notes: "Notizen",
    kitchenPlan: "Küchenplan",
    clientInfo: "Kunde",
    method: "Zahlungsmethode",
    thankYou: "Vielen Dank für Ihren Auftrag",
    scopeOfWork: "Leistungsumfang",
    whatsIncluded: "Was enthalten ist",
    whatCouldChange: "Was diesen Preis ändern könnte",
    howTheWorkRuns: "Wie die Arbeiten ablaufen",
    references: "Sprechen Sie mit früheren Kunden",
    beforeAfter: "Vorher und nachher",
    before: "Vorher",
    after: "Nachher",
    taxUnresolved: "Wird noch bestätigt",
    taxNone: "Keine",
    taxAssumedNote: "Die Steuer ist zum Satz für {region} ausgewiesen. Uns liegt Ihre Adresse nicht vor, sie beruht daher auf unserer — sagen Sie uns Bescheid, wenn das nicht stimmt.",
    usTaxApplied: "Verkaufssteuer {state} von {rate} % (ZIP {zip}){scope}. Sätze Stand {month}.",
    usTaxAppliedState: "Verkaufssteuer {state} von {rate} %{scope}.",
    usScopeShare: " auf {share} % des Betrags",
    usScopeFixed: " — Unternehmersteuer auf die Bruttoeinnahmen",
    usTaxUpTo: " Manche Adressen in diesem ZIP zahlen bis zu {maxRate} %.",
    usTaxNone: "Auf diese Arbeiten wird keine Verkaufssteuer {state} berechnet: Der Unternehmer zahlt die Steuer beim Materialeinkauf, und Arbeitsleistung an Immobilien wird nicht besteuert.",
    usTaxNoneCapital: "Auf diese Arbeiten wird keine Verkaufssteuer {state} berechnet: Es handelt sich um eine dauerhafte Verbesserung der Immobilie.",
    usTaxNoneCompany: "Auf diese Arbeiten wird keine Verkaufssteuer {state} berechnet.",
    photoReport: "Fotobericht",
    noPhotosNote: "Für diesen Auftrag wurden noch keine Fotos hinterlegt.",
    // "Annahme", not "Freigabe": the app catalogue uses "Freigabe" for the
    // INTERNAL step where a colleague releases a price, and "angenommen" for
    // what the client does. This heading sits over the client's signature.
    // The invoice line an approved change order becomes
    // (lib/jobs/changeOrderValue.js billChangeOrders): "Change order CO-2 ·
    // …" with the approval under it. {name}/{date} are filled by the caller.
    changeOrder: "Nachtrag",
    changeOrderApprovedBy: "Freigegeben von {name} am {date}",
    coAddendumTitle: "Änderungen seit der Freigabe dieses Angebots",
    coAddendumNote: "Das Angebot oben bleibt unverändert; freigegebene Änderungen kommen hinzu.",
    coStatusApproved: "Freigegeben",
    coStatusPending: "Wartet auf Ihre Freigabe",
    coReview: "Prüfen und unterschreiben",
    coTotalWithChanges: "Summe mit freigegebenen Änderungen",
    coPendingNote: "Änderungen, die noch auf Freigabe warten, sind in dieser Summe nicht enthalten.",
    coBeforeTax: "Änderungen sind vor Steuern hinzugerechnet.",
    signatureApproval: "Annahme",
    signatureAcceptWithTotal: "Mit Ihrer Unterschrift unten nehmen Sie dieses Angebot über {total} sowie den oben beschriebenen Leistungsumfang an.",
    signatureAcceptNoTotal: "Mit Ihrer Unterschrift unten nehmen Sie dieses Angebot sowie den oben beschriebenen Leistungsumfang an.",
    signaturePaymentTermsNote: " Zahlungsbedingungen wie angegeben.",
    signatureFieldLabel: "Unterschrift",
    signatureNameFieldLabel: "Name",
    signatureDateFieldLabel: "Datum",
    signatureDateSignedLabel: "Datum der Unterschrift",
    signatureElectronicallySigned: "Elektronisch unterschrieben",
    signatureFromIp: "von {ip}",
    signatureDocumentRef: "Dokument {hash}…",
  },
  // ── Chinese (Simplified), plain trade register ───────────────────────────
  //
  // Money words taken from the Chinese app catalogue so a client and a
  // contractor name the same figure the same way on the phone: 小计, 折扣,
  // 税额, 合计, and "未付余额" for app.invoiceDetail.balanceDue. 合计 and not
  // 总额 for the grand total — the app writes 合计 on every invoice total, and
  // 合计 is the word that answers 小计 on a Chinese document.
  //
  // 账单, not 发票. 发票 is the state-issued fapiao, a tax receipt a
  // contractor cannot print; using it as the title of this document would be
  // a claim about tax. teamNoticeCopy.js and the app catalogue both say 账单.
  //
  // 批准 for the client's decision, matching clientAlertCopy.js and
  // teamNoticeCopy.js: the contractor should read the same verb in the alert
  // as the client signed under. The staff catalogue says 同意 in places
  // (app.changeOrder.none) — that is the internal step, not this.
  //
  // "Approval" over the signature block is 签名确认, naming what the reader
  // does. Chinese has no noun that heads a signature block the way "Approval"
  // does: 批准 alone reads as an authority granting something, which is the
  // contractor's side of the same act, not the homeowner's.
  //
  // "Prepared for" is 致, how a Chinese quotation addresses the person it is
  // for. 送呈 is the fuller trade form and is inside the font subset, so it
  // was dropped on register alone — it belongs on a tender to a purchasing
  // department, not on a kitchen quote to a couple.
  //
  // The appended fragments (usScopeShare, usScopeFixed, usTaxUpTo,
  // signaturePaymentTermsNote) drop the leading space English needs. 。and ，
  // carry their own trailing space inside the glyph; a real space after one is
  // a typesetting error, not a separator.
  //
  // Every Hanzi below is inside the PDF font subset — GB 2312 level 1, the
  // 3,755 most frequent — checked against it character by character, because
  // one outside it prints as a blank box on a client's quote.
  zh: {
    customYes: "是",
    customNo: "否",
    quote: "报价单",
    invoice: "账单",
    preparedFor: "致",
    date: "日期",
    validUntil: "有效期至",
    dueDate: "到期日",
    jobAddress: "施工地址",
    poNumber: "采购单号",
    reference: "单号",
    details: "详情",
    offlineDiscountIncluded: "已包含转账／支票付款的折扣",
    description: "说明",
    qty: "数量",
    amount: "金额",
    subtotal: "小计",
    discount: "折扣",
    tax: "税额",
    total: "合计",
    amountPaid: "已付金额",
    balanceDue: "未付余额",
    paymentHistory: "付款记录",
    paymentSummary: "付款汇总",
    notes: "备注",
    kitchenPlan: "厨房图纸",
    clientInfo: "客户",
    method: "付款方式",
    thankYou: "感谢您的信任",
    scopeOfWork: "施工范围",
    whatsIncluded: "包含的内容",
    whatCouldChange: "哪些情况会影响这个价格",
    howTheWorkRuns: "施工如何安排",
    references: "联系我们以前的客户",
    beforeAfter: "施工前后对比",
    before: "施工前",
    after: "施工后",
    taxUnresolved: "待确认",
    taxNone: "无",
    taxAssumedNote: "税额按 {region} 的税率计算。我们这里没有您的地址，用的是我们自己的——如果不对，请告诉我们。",
    usTaxApplied: "{state} 销售税，税率 {rate}%（邮编 {zip}）{scope}。税率数据截至 {month}。",
    usTaxAppliedState: "{state} 销售税，税率 {rate}%{scope}。",
    usScopeShare: "，按金额的 {share}% 计",
    usScopeFixed: "——承包商按营业总收入缴的税",
    usTaxUpTo: "这个邮编范围内有些地址的税率可能高到 {maxRate}%。",
    usTaxNone: "这项工程不收 {state} 销售税：材料的税由承包商在采购时缴，不动产上的人工不征税。",
    usTaxNoneCapital: "这项工程不收 {state} 销售税：它属于对房产的永久性改良。",
    usTaxNoneCompany: "这项工程不收 {state} 销售税。",
    photoReport: "施工照片",
    noPhotosNote: "这项工程还没有存入照片。",
    // The invoice line an approved change order becomes
    // (lib/jobs/changeOrderValue.js billChangeOrders): "Change order CO-2 ·
    // …" with the approval under it. {name}/{date} are filled by the caller.
    changeOrder: "变更单",
    changeOrderApprovedBy: "{name} 于 {date} 批准",
    coAddendumTitle: "本报价单批准之后的变更",
    coAddendumNote: "上面的报价单没有改动；批准的变更另外加在它上面。",
    coStatusApproved: "已批准",
    coStatusPending: "等待您批准",
    coReview: "查看并签名",
    coTotalWithChanges: "含已批准变更的合计",
    coPendingNote: "等待批准的变更没有计入这个合计。",
    coBeforeTax: "变更在计税前加入。",
    signatureApproval: "签名确认",
    signatureAcceptWithTotal: "在下面签名，即表示接受本报价单的 {total} 以及上面写明的施工范围。",
    signatureAcceptNoTotal: "在下面签名，即表示接受本报价单和上面写明的施工范围。",
    signaturePaymentTermsNote: "付款条件如上所述。",
    signatureFieldLabel: "签名",
    signatureNameFieldLabel: "姓名",
    signatureDateFieldLabel: "日期",
    signatureDateSignedLabel: "签署日期",
    signatureElectronicallySigned: "已电子签署",
    signatureFromIp: "来自 {ip}",
    signatureDocumentRef: "文件 {hash}…",
  },
  // ── Korean, polite (-습니다 / -세요) ─────────────────────────────────────
  //
  // 청구서, never 세금계산서. 세금계산서 is the tax invoice issued through
  // Korea's national system; a field-service contractor cannot print one, and
  // titling this document that would be a claim about tax — the same trap 发票
  // is in the zh block above. 견적서 for the quote, 영수증 for the receipt
  // (lib/i18n/receiptEmailCopy.js), so one thing is named once across the
  // quote, the invoice and the receipt for it.
  //
  // Money words: 소계, 할인, 세금, 합계, 결제 금액, 미결제 잔액. 합계 answers
  // 소계 on a Korean document the way 合计 answers 小计 on a Chinese one. 총액
  // was the other candidate and reads as a gross figure standing on its own,
  // which is not what the line directly under 소계 is saying.
  //
  // "Prepared for" is 받는 분, how a Korean quotation addresses the person it
  // is for. 수신 is the fuller business form and belongs at the top of a
  // letter to a purchasing department, not on a kitchen quote to a couple.
  //
  // offlineDiscountIncluded says 이체 / 수표 and does not name Interac — the
  // English does not either, and the "How to pay" block says which transfer.
  // Those are the words lib/payments/offlineDiscount.js's ko block already
  // uses on the option line a client PICKS and on the discount row, so the
  // offer, the row and this PDF label name one thing once.
  //
  // ── One form, not a dropped plural ──────────────────────────────────────
  //
  // Korean does not mark number grammatically, so nothing here branches on
  // one/many the way English does: 변경 사항 covers "a change" and "changes"
  // alike, 사진 covers one photo and twelve. Collapsed deliberately.
  //
  // ── The appended fragments, and why only two keep their leading space ───
  //
  // usScopeShare and usScopeFixed drop it and open with a comma instead: they
  // land MID-sentence inside usTaxApplied's {scope}
  // (lib/tax/documentSentence.js), and Korean sets a comma tight against the
  // word before it. usTaxUpTo and signaturePaymentTermsNote KEEP the leading
  // space — unlike Chinese, Korean ends a sentence with an ASCII full stop and
  // a space after it, so those two follow a finished sentence exactly as the
  // English does.
  //
  // ── Every syllable is inside the bundled PDF face ───────────────────────
  //
  // Noto Sans KR, subset to KS X 1001: 2,350 of Hangul's 11,172 syllables. One
  // outside it prints as a blank box on a homeowner's quote, so every string
  // below was checked syllable by syllable against the embedded cmap of BOTH
  // faces — notoSansKrRegular.js and notoSansKrBold.js, since headings are
  // drawn bold. KS X 1001 covers modern running Korean and misses the rare
  // tail, so the words here are ordinary trade vocabulary rather than
  // transliterated English, which is where that tail lives.
  //
  // A careful plain translation, not a native speaker's review.
  ko: {
    customYes: "예",
    customNo: "아니요",
    quote: "견적서",
    invoice: "청구서",
    preparedFor: "받는 분",
    date: "날짜",
    validUntil: "유효 기한",
    dueDate: "납부 기한",
    jobAddress: "공사 주소",
    poNumber: "발주 번호",
    reference: "문서 번호",
    details: "세부 내용",
    offlineDiscountIncluded: "이체 / 수표 결제 할인 포함",
    description: "내역",
    qty: "수량",
    amount: "금액",
    subtotal: "소계",
    discount: "할인",
    tax: "세금",
    total: "합계",
    amountPaid: "결제 금액",
    balanceDue: "미결제 잔액",
    paymentHistory: "결제 내역",
    paymentSummary: "결제 요약",
    notes: "참고 사항",
    kitchenPlan: "주방 도면",
    clientInfo: "고객",
    method: "결제 수단",
    thankYou: "맡겨 주셔서 감사합니다",
    scopeOfWork: "공사 범위",
    whatsIncluded: "포함 사항",
    whatCouldChange: "이 금액이 달라질 수 있는 경우",
    howTheWorkRuns: "공사 진행 방식",
    references: "이전 고객과 이야기해 보세요",
    beforeAfter: "시공 전후",
    before: "시공 전",
    after: "시공 후",
    taxUnresolved: "확인 예정",
    taxNone: "없음",
    taxAssumedNote: "세금은 {region} 세율로 표시했습니다. 고객님의 주소가 저희에게 없어 저희 주소를 기준으로 계산했으니, 맞지 않으면 알려 주세요.",
    usTaxApplied: "{state} 판매세 {rate}% (우편번호 {zip}){scope}. 세율은 {month} 기준입니다.",
    usTaxAppliedState: "{state} 판매세 {rate}%{scope}.",
    usScopeShare: ", 금액의 {share}%에 부과",
    usScopeFixed: ", 시공업체의 총매출에 부과되는 세금",
    usTaxUpTo: " 이 우편번호의 주소에 따라 최대 {maxRate}%까지 부과될 수 있습니다.",
    usTaxNone: "이 공사에는 {state} 판매세가 부과되지 않습니다. 자재에 대한 세금은 시공업체가 구입할 때 내고, 부동산에 대한 노무는 과세되지 않습니다.",
    usTaxNoneCapital: "이 공사에는 {state} 판매세가 부과되지 않습니다. 부동산을 영구적으로 개량하는 공사이기 때문입니다.",
    usTaxNoneCompany: "이 공사에는 {state} 판매세가 부과되지 않습니다.",
    photoReport: "공사 사진",
    noPhotosNote: "이 공사에 등록된 사진이 아직 없습니다.",
    // The invoice line an approved change order becomes
    // (lib/jobs/changeOrderValue.js billChangeOrders): "Change order CO-2 ·
    // …" with the approval under it. {name}/{date} are filled by the caller.
    changeOrder: "변경 지시서",
    changeOrderApprovedBy: "{name} 님이 {date}에 승인",
    coAddendumTitle: "이 견적서를 승인한 뒤의 변경 사항",
    coAddendumNote: "위 견적서는 그대로이며, 승인된 변경 사항이 여기에 더해집니다.",
    coStatusApproved: "승인됨",
    coStatusPending: "고객님의 승인 대기 중",
    coReview: "확인 후 서명",
    coTotalWithChanges: "승인된 변경 사항을 포함한 합계",
    coPendingNote: "승인을 기다리는 변경 사항은 이 합계에 들어 있지 않습니다.",
    coBeforeTax: "변경 사항은 세금을 계산하기 전에 더해집니다.",
    signatureApproval: "서명 확인",
    signatureAcceptWithTotal: "아래에 서명하시면 {total} 금액의 이 견적서와 위에 적힌 공사 범위를 수락하시는 것입니다.",
    signatureAcceptNoTotal: "아래에 서명하시면 이 견적서와 위에 적힌 공사 범위를 수락하시는 것입니다.",
    signaturePaymentTermsNote: " 결제 조건은 위에 적힌 대로입니다.",
    signatureFieldLabel: "서명",
    signatureNameFieldLabel: "이름",
    signatureDateFieldLabel: "날짜",
    signatureDateSignedLabel: "서명 날짜",
    signatureElectronicallySigned: "전자 서명 완료",
    signatureFromIp: "{ip}에서",
    signatureDocumentRef: "문서 {hash}…",
  },
  // ── Italian, formal ──────────────────────────────────────────────────────
  //
  // `Lei` throughout, matching the Italian app catalogue. Money words taken
  // from it for the same reason as German above: Subtotale, Imposta, Sconto,
  // Totale, "Saldo da pagare".
  it: {
    customYes: "Sì",
    customNo: "No",
    quote: "Preventivo",
    invoice: "Fattura",
    preparedFor: "Preparato per",
    date: "Data",
    validUntil: "Valido fino al",
    dueDate: "Data di scadenza",
    jobAddress: "Indirizzo del lavoro",
    poNumber: "N. ordine d'acquisto",
    reference: "Riferimento",
    details: "Dettagli",
    offlineDiscountIncluded: "Include lo sconto e-transfer / assegno",
    description: "Descrizione",
    qty: "Q.tà",
    amount: "Importo",
    subtotal: "Subtotale",
    discount: "Sconto",
    // "Imposta", singular, not "Tasse": the app catalogue uses it, and on an
    // Italian invoice the line is one charge at one rate, not a category.
    tax: "Imposta",
    total: "Totale",
    amountPaid: "Importo pagato",
    balanceDue: "Saldo da pagare",
    paymentHistory: "Storico dei pagamenti",
    paymentSummary: "Riepilogo dei pagamenti",
    notes: "Note",
    kitchenPlan: "Progetto della cucina",
    clientInfo: "Cliente",
    method: "Metodo di pagamento",
    thankYou: "Grazie per la fiducia",
    scopeOfWork: "Ambito dei lavori",
    whatsIncluded: "Che cosa è compreso",
    whatCouldChange: "Che cosa potrebbe cambiare questo prezzo",
    howTheWorkRuns: "Come si svolgono i lavori",
    references: "Parli con clienti precedenti",
    beforeAfter: "Prima e dopo",
    before: "Prima",
    after: "Dopo",
    taxUnresolved: "Da confermare",
    taxNone: "Nessuna",
    taxAssumedNote: "L'imposta è indicata all'aliquota di {region}. Non abbiamo il suo indirizzo, quindi si basa sul nostro — ci dica se non è corretto.",
    usTaxApplied: "Imposta sulle vendite {state} al {rate}% (ZIP {zip}){scope}. Aliquote aggiornate a {month}.",
    usTaxAppliedState: "Imposta sulle vendite {state} al {rate}%{scope}.",
    usScopeShare: " sul {share}% dell'importo",
    usScopeFixed: " — imposta dell'appaltatore sui ricavi lordi",
    usTaxUpTo: " Alcuni indirizzi in questo ZIP possono pagare fino al {maxRate}%.",
    usTaxNone: "Su questi lavori non viene addebitata l'imposta sulle vendite {state}: l'appaltatore paga l'imposta sui materiali all'acquisto e la manodopera su beni immobili non è tassata.",
    usTaxNoneCapital: "Su questi lavori non viene addebitata l'imposta sulle vendite {state}: si tratta di un miglioramento permanente della proprietà.",
    usTaxNoneCompany: "Su questi lavori non viene addebitata l'imposta sulle vendite {state}.",
    photoReport: "Rapporto fotografico",
    noPhotosNote: "Per questo lavoro non è ancora stata registrata alcuna foto.",
    // The invoice line an approved change order becomes
    // (lib/jobs/changeOrderValue.js billChangeOrders): "Change order CO-2 ·
    // …" with the approval under it. {name}/{date} are filled by the caller.
    changeOrder: "Variante",
    changeOrderApprovedBy: "Approvata da {name} il {date}",
    coAddendumTitle: "Modifiche dopo l'approvazione di questo preventivo",
    coAddendumNote: "Il preventivo sopra resta invariato; le modifiche approvate si aggiungono.",
    coStatusApproved: "Approvata",
    coStatusPending: "In attesa della tua approvazione",
    coReview: "Rivedi e firma",
    coTotalWithChanges: "Totale con le modifiche approvate",
    coPendingNote: "Le modifiche in attesa di approvazione non sono incluse in questo totale.",
    coBeforeTax: "Le modifiche sono aggiunte al netto delle imposte.",
    signatureApproval: "Approvazione",
    signatureAcceptWithTotal: "Firmando qui sotto accetta questo preventivo per {total} e l'ambito dei lavori descritto sopra.",
    signatureAcceptNoTotal: "Firmando qui sotto accetta questo preventivo e l'ambito dei lavori descritto sopra.",
    signaturePaymentTermsNote: " Condizioni di pagamento come indicato.",
    signatureFieldLabel: "Firma",
    signatureNameFieldLabel: "Nome",
    signatureDateFieldLabel: "Data",
    signatureDateSignedLabel: "Data della firma",
    signatureElectronicallySigned: "Firmato elettronicamente",
    signatureFromIp: "da {ip}",
    signatureDocumentRef: "documento {hash}…",
  },
  ru: {
    customYes: "Да",
    customNo: "Нет",
    reference: "Номер",
    details: "Детали",
    quote: "Смета",
    invoice: "Счёт",
    preparedFor: "Подготовлено для",
    date: "Дата",
    validUntil: "Действительно до",
    dueDate: "Срок оплаты",
    jobAddress: "Адрес объекта",
    poNumber: "№ заказа на закупку",
    offlineDiscountIncluded: "Включает скидку за перевод / чек",
    description: "Описание",
    qty: "Кол-во",
    amount: "Сумма",
    subtotal: "Промежуточный итог",
    discount: "Скидка",
    tax: "Налог",
    total: "Итого",
    amountPaid: "Оплачено",
    balanceDue: "К оплате",
    paymentHistory: "История платежей",
    paymentSummary: "Сводка платежей",
    notes: "Примечания",
    kitchenPlan: "План кухни",
    clientInfo: "Клиент",
    method: "Способ оплаты",
    thankYou: "Благодарим за сотрудничество",
    scopeOfWork: "Объём работ",
    whatsIncluded: "Что входит",
    whatCouldChange: "Что может изменить эту цену",
    howTheWorkRuns: "Как проходят работы",
    references: "Поговорите с прежними клиентами",
    beforeAfter: "До и после",
    before: "До",
    after: "После",
    taxUnresolved: "Уточняется",
    taxNone: "Нет",
    taxAssumedNote: "Налог указан по ставке {region}. У нас нет вашего адреса, поэтому расчёт сделан по нашему — сообщите, если это не так.",
    usTaxApplied: "Налог с продаж штата {state} — {rate}% (ZIP {zip}){scope}. Ставки по состоянию на {month}.",
    usTaxAppliedState: "Налог с продаж штата {state} — {rate}%{scope}.",
    usScopeShare: " на {share}% суммы",
    usScopeFixed: " — налог подрядчика с валовой выручки",
    usTaxUpTo: " Некоторые адреса в этом ZIP могут платить до {maxRate}%.",
    usTaxNone: "Налог с продаж штата {state} на эти работы не начисляется: подрядчик платит налог на материалы при покупке, а работы с недвижимостью налогом не облагаются.",
    usTaxNoneCapital: "Налог с продаж штата {state} на эти работы не начисляется: это капитальное улучшение объекта недвижимости.",
    usTaxNoneCompany: "Налог с продаж штата {state} на эти работы не начисляется.",
    photoReport: "Фотоотчёт",
    noPhotosNote: "Для этой работы ещё не загружено ни одной фотографии.",
    // The invoice line an approved change order becomes
    // (lib/jobs/changeOrderValue.js billChangeOrders): "Change order CO-2 ·
    // …" with the approval under it. {name}/{date} are filled by the caller.
    //
    // "Дополнительное соглашение" in full, not the trade abbreviation
    // "допсоглашение": this prints on a document a homeowner signs.
    changeOrder: "Дополнительное соглашение",
    changeOrderApprovedBy: "Согласовано: {name}, {date}",
    coAddendumTitle: "Изменения после согласования этой сметы",
    coAddendumNote: "Смета выше не изменена; согласованные изменения добавляются к ней.",
    coStatusApproved: "Согласовано",
    coStatusPending: "Ожидает вашего согласования",
    coReview: "Проверить и подписать",
    coTotalWithChanges: "Итого с согласованными изменениями",
    coPendingNote: "Изменения, ожидающие согласования, в эту сумму не входят.",
    coBeforeTax: "Изменения добавляются до налога.",
    signatureApproval: "Согласование",
    signatureAcceptWithTotal: "Подписывая ниже, вы принимаете эту смету на сумму {total} и объём работ, указанный выше.",
    signatureAcceptNoTotal: "Подписывая ниже, вы принимаете эту смету и объём работ, указанный выше.",
    signaturePaymentTermsNote: " Условия оплаты согласно указанным.",
    signatureFieldLabel: "Подпись",
    signatureNameFieldLabel: "Имя",
    signatureDateFieldLabel: "Дата",
    signatureDateSignedLabel: "Дата подписания",
    signatureElectronicallySigned: "Подписано электронно",
    signatureFromIp: "с {ip}",
    signatureDocumentRef: "документ {hash}…",
  },
};

/**
 * Label lookup for one language.
 *
 * Falls back per-key to English rather than per-language, so adding a new
 * label doesn't blank it out in five languages until someone translates it.
 */
export function documentLabels(language = "en") {
  const chosen = LABELS[language] || {};
  return new Proxy(
    {},
    {
      get(_t, key) {
        return chosen[key] ?? LABELS.en[key] ?? String(key);
      },
    },
  );
}

/**
 * Currency and date formatted for the reader's locale.
 *
 * A Ukrainian-speaking homeowner in Toronto is still being billed in Canadian
 * dollars — so the currency stays CAD and only the formatting shifts.
 */
export function documentFormatters(language = "en", currency = "CAD") {
  // ── Why this coalesce is not redundant with the default parameter ────────
  //
  // A default parameter only fires for `undefined`. Company.currency is
  // `String?`, so a company that has never touched the setting stores NULL —
  // and `documentFormatters(lang, null)` kept the null, which made
  // toLocaleString throw RangeError, which fell into the catch below, which
  // returned "$2100.00".
  //
  // That is exactly what a homeowner saw on the quote and the invoice: no
  // thousands separator on the line items, the subtotal and the total, while
  // every internal screen showed "$2,100.00". Two formats for the same number,
  // one of them on the document the client keeps.
  //
  // Empty string is caught for the same reason — it is equally invalid to Intl
  // and equally likely to arrive from a form.
  const code = currency || "CAD";

  const locale =
    {
      en: "en-CA",
      fr: "fr-CA",
      es: "es-419",
      uk: "uk-UA",
      pa: "pa-IN",
      tl: "fil-PH",
      // There is no de-CA or it-CA, and inventing one is not a thing Intl
      // would honour anyway. The country here decides digit grouping and date
      // order, not the currency — that stays whatever the company bills in,
      // per the note above — so the home locale is the right answer for a
      // reader of the language wherever they live.
      //
      // it-IT prints 2100 as "2100,00" and 12100 as "12.100,00", which looks
      // like the missing-separator bug above and is not: CLDR gives Italian
      // min2 grouping, so four-digit numbers are deliberately ungrouped. It is
      // ONE formatter for the whole document, so the line items, the subtotal
      // and the total all agree — which is the property that actually mattered.
      // Do not force useGrouping here; that would make an Italian invoice wrong
      // in a way an Italian reader would notice.
      de: "de-DE",
      it: "it-IT",
      // zh-CN, matching app/i18n/numberLocale.js, which already had it. This
      // map did not, so a Chinese quote dated its own pages "September 30,
      // 2026" — the fallback below is en-CA and it is silent. Chinese writes
      // a date as 2026年9月30日, year first, and a client reading month-name
      // English on an otherwise Chinese document is reading our bug, not
      // their contractor's.
      zh: "zh-CN",
      // ko-KR, added with Korean. Korean writes a date as 2026년 9월 30일 —
      // year first, like Chinese — so the en-CA fallback below would have put
      // "September 30, 2026" on an otherwise Korean quote, which is the same
      // silent wrong answer zh had the day before.
      ko: "ko-KR",
      // Without this a Russian document fell through to en-CA, which is the
      // bug the note at the top of this map describes rather than a fallback:
      // ru-RU groups with a space and decimates with a comma (1 250,00), and
      // it is also what names the month. check:monthly-summary caught it as
      // "Ваш September в …" — the one English word in a Russian subject line.
      ru: "ru-RU",
    }[language] || "en-CA";

  return {
    // Exposed so a caller that needs an Intl format this file doesn't provide
    // — a month header, a time of day in the company's timezone — builds it
    // against the SAME locale rather than copying the map above. The copy is
    // the one that rots when a seventh language is added.
    locale,
    money(n) {
      // `Number(n ?? 0)` only catches null and undefined. A non-numeric string
      // is neither, so "abc" — or a Decimal that arrived unserialised — became
      // NaN and rendered "$NaN" on a quote a homeowner is being asked to sign.
      // Zero is the honest fallback: it is visibly wrong to whoever sends the
      // document, where NaN just looks broken to whoever receives it.
      const amount = Number(n);
      const value = Number.isFinite(amount) ? amount : 0;
      try {
        return value.toLocaleString(locale, {
          style: "currency",
          currency: code,
        });
      } catch {
        // Last resort, for an exotic runtime with no Intl currency data. It
        // still GROUPS — the old fallback dropped the separators, so the
        // degraded path was visually distinct from the good one on the same
        // page. A fallback should look like the thing it replaces.
        try {
          return `$${value.toLocaleString(locale, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`;
        } catch {
          return `$${value.toFixed(2)}`;
        }
      }
    },
    /**
     * A date on a client-facing document.
     *
     * ── Read as UTC, always, and that is a fix not a detail ─────────────────
     *
     * `validUntil` and `dueDate` are CALENDAR DATES. They are stored as UTC
     * midnight — the 30th of September is `2026-09-30T00:00:00Z`, an instant
     * only because the column is a DateTime. Formatted in any timezone west of
     * UTC that instant is still the 29th, so a quote valid until the 30th told
     * the client it expired on the 29th. A day off, on the one line of a quote
     * whose whole job is to state a deadline.
     *
     * This used to pass no timeZone at all, which means it rendered in
     * whatever timezone the process happened to be in — UTC on Vercel, the
     * developer's own zone locally, and a different answer if the platform ever
     * changed. A client-facing date that depends on where the server is running
     * is not a formatting choice, it is a bug waiting for a deployment.
     *
     * Instants (`createdAt`, a payment date) render in UTC too. That is what
     * they already did in production, so nothing moves; it is simply explicit
     * now. Showing those in the COMPANY's timezone would be better still and is
     * a larger change — lib/format/companyDate.js is where that belongs, and it
     * already does it for the staff-facing side.
     */
    date(d) {
      if (!d) return "";
      try {
        return new Date(d).toLocaleDateString(locale, {
          year: "numeric",
          month: "long",
          day: "numeric",
          timeZone: "UTC",
        });
      } catch {
        return new Date(d).toISOString().slice(0, 10);
      }
    },
  };
}

export const DOCUMENT_LABELS = LABELS;
