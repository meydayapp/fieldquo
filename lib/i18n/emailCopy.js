// lib/i18n/emailCopy.js
//
// Every sentence a client reads in an email, in every language FieldQuo has
// document copy for. That is a superset of what the picker offers: de and it
// are complete here and in the other three document tables, waiting on the
// single line in app/i18n/languages.js that turns them on. See
// scripts/check-language-completeness.mjs for the whole nine-step list.
//
// ── Why this had to exist ───────────────────────────────────────────────────
//
// The documents were already translated — documentLabels.js covers the same
// set, and Quote.language is fixed at creation so a signed PDF keeps
// saying what it said. But the EMAIL carrying that document was hardcoded
// English. A francophone homeowner got a French quote attached to an English
// covering note, which is worse than either being consistently one language:
// it reads as a translation bolted onto a company that doesn't actually speak
// French.
//
// ── The client's language, not the company's ────────────────────────────────
//
// Client.language is the source of truth. A bilingual contractor in Gatineau
// works in English and writes to half their clients in French; the company
// default is only the fallback for a client who never said.
//
// ── Functions, not strings ──────────────────────────────────────────────────
//
// Several of these interpolate a name, a number or a date, and word order for
// those differs by language — you cannot build "Your quote from X" by
// concatenating in a way that survives translation. So each entry is a
// function and the whole sentence lives inside it.
//
// ── Honest limits ───────────────────────────────────────────────────────────
//
// These are careful translations of short transactional copy, not the work of
// a native-speaker copywriter. They're correct and plain; they aren't idiomatic
// marketing prose, and they shouldn't be extended into any. Anything longer or
// more persuasive belongs in a template the company writes themselves.

import { nameThenStop } from "@/lib/i18n/companyName";

const COPY = {
  en: {
    // The words FieldQuo itself prints inside a company's email template
    // (lib/email/renderTemplateSections.js): the progress tracker's state
    // words and its default stage names, and the marketing unsubscribe line.
    // Company-typed block text is never looked up here — only these.
    // `marketingFooter` takes the company name (already escaped) and `a`,
    // which wraps its argument in the unsubscribe link, so each language puts
    // the link where its own word order wants it.
    templateBlocks: {
      done: "Done",
      pending: "Pending",
      stageQuote: "Quote",
      stageDeposit: "Deposit & scheduling",
      stageInvoice: "Invoice & scheduling",
      stageStart: "Project start",
      stageComplete: "Project complete",
      thisCompany: "this company",
      marketingFooter: (company, a) => `You're receiving this because you're a customer of ${nameThenStop(company)} ${a("Unsubscribe")} from marketing email.`,
    },
    greeting: (name) => `Hi ${name},`,
    quoteIntro: () =>
      "Thanks for the opportunity to quote on your project. Everything we discussed is set out at the link below.",
    followUpIntro: () =>
      "Just following up on the quote we sent — it's still available to look over whenever suits you.",
    quoteSubject: (company, number) => `Your quote from ${company} — ${number}`,
    followUpSubject: (company, number) =>
      `Following up: quote ${number} from ${company}`,
    // ── The enquiry chase, for a language the day-specific copy is not
    // written in ──────────────────────────────────────────────────────────
    //
    // lib/followUps/defaultCopy.js writes FieldQuo's three enquiry
    // follow-ups in English, French and Spanish. A homeowner who filled the
    // form in Ukrainian gets THIS line in Ukrainian instead of the English
    // day-specific text, on the same rule the quote chase already follows:
    // the wrong language is a papercut, the wrong language pretending to be
    // a careful follow-up is worse. No quote number in it — there is no
    // quote yet, which is the whole point of the trigger.
    leadFollowUpSubject: (company) => `Following up on your enquiry — ${company}`,
    leadFollowUpIntro: () =>
      "Just following up on your enquiry — we'd still be glad to come and take a look and give you a price.",
    // The header strip on an enquiry chase, where a quote email says
    // "Quote". It is not one — there is no price in it — and labelling it
    // one would have the homeowner hunting for a figure.
    enquiryLabel: "Enquiry",
    // The one button on an enquiry chase, and only when the company has set
    // a pre-quote video (Company.preQuoteVideoUrl). No video, no button:
    // emailButton with an empty url is a link to nowhere in a homeowner's
    // inbox under the contractor's brand.
    preQuoteVideoCta: "Watch before your visit",
    quoteCta: "View & approve your quote",
    // The one secondary line under the button on a quote addressed to a
    // BUSINESS client (Client.type "company") — a contractor who may put
    // this price into their own quote. Homeowners never get it; see
    // lib/quotes/addToQuoteLink.js and lib/email/quoteEmail.js.
    addToOwnQuote: "Add this price to your own quote →",
    // The one quiet line under the first button on every quote email that
    // has a client record behind it: the client's own portal, where every
    // quote, invoice and document this company has sent them lives. Takes
    // the company name, so word order stays each language's own. Owner,
    // 2026-10-10; lib/email/quoteEmail.js.
    accountLine: (company) => `Your account with ${company}: see your quotes, invoices and documents →`,
    validUntil: (date) => `Valid until ${date}`,

    invoiceSubject: (company, number, amount) =>
      `Invoice ${number} from ${company} — ${amount} due`,
    invoiceIntro: (number) =>
      `Here's invoice ${number} for the work completed.`,
    invoiceIntroPartial: (number, paid) =>
      `Here's the balance on invoice ${number}, after the ${paid} already received. Thank you for that.`,
    amountDue: "Amount due",
    balanceDue: "Balance due",
    due: (date) => `Due ${date}`,
    wasDue: (date) => `Was due ${date}`,
    payCta: "Pay online",
    viewInvoiceCta: "View your invoice",
    accepted: (methods) => `Accepted: ${methods}.`,

    reminderIntro: (number, amount) =>
      `A reminder that invoice ${number} has a balance of ${amount}.`,
    reminderSubject: (amount, number) => `${amount} due — invoice ${number}`,
    paidSubject: (company, number, amount) =>
      `Receipt from ${company} — ${amount} paid, invoice ${number}`,
    paidIntro: (number, amount) =>
      `${amount} has been collected for invoice ${number}, using the payment method you authorised. Nothing further is needed.`,
    amountPaid: "Amount paid",
    viewReceiptCta: "View your invoice",
    arrangePayment: "Please get in touch to arrange payment.",

    referencesIntro: () =>
      "These are past clients of ours who agreed to take a call. Ring any of them and ask what we were like to have in the house.",
    beforeAfterIntro: () => "A few of the jobs we've finished recently.",

    // The financing section of the quote email (lib/email/quoteSections.js
    // financingHtml). Fixed words only: the company's own note is printed as
    // written, and the APR and term are the numbers the company typed, never
    // reformatted and never turned into a monthly figure.
    financingHeading: "Financing available",
    financingTerms: (apr, months) => `Terms offered: ${apr}% APR over ${months} months.`,
    financingOnQuote: "See the financing details on your quote",
    financingCta: "See financing options",

    orPaste: "Or paste this into your browser:",
    questions: (phone) =>
      phone
        ? `Questions? Reply to this email or call ${phone}.`
        : "Questions? Reply to this email.",

    // ── The three booking letters: confirmed, moved, cancelled ──────────────
    //
    // These lived as English literals in app/admin/lib/email/templates.js while
    // the quote and invoice letters above were translated — a francophone
    // homeowner got a French quote and an English confirmation for the visit
    // about it. Nested under `visit` so check:language-completeness holds every
    // language to the same key list; the builders merge over English per key.
    visit: {
      // The row that names the service — "Consultation with Daniel" — now
      // that the headline and the subject name the MODE (lib/booking/
      // bookingModes.js). Blank until the letter has a mode to name.
      what: "What",
      // What a bare appointment is called when it has no event type and no
      // job title to name it by — "Your visit with Northline is confirmed".
      serviceFallback: "visit",
      // What a measure scheduled FROM A QUOTE is called — the estimator's
      // trip to size the job before the price is final. Named here rather
      // than falling through to serviceFallback so the homeowner reads
      // "Your on-site estimate with Northline is confirmed", not "Your visit".
      measureService: "on-site estimate",
      confirmedSubject: (service, company) => `Confirmed: ${service} with ${company}`,
      confirmedHeadline: "You\u2019re booked in",
      confirmedIntro: (service, company) => `Your ${service} with ${company} is confirmed.`,
      aboutQuote: (ref) => `About your estimate ${ref}.`,
      aboutJob: (title) => `About your job: ${title}.`,
      aboutInvoice: (ref) => `About your invoice ${ref}.`,
      when: "When",
      where: "Where",
      wasBookedFor: "Was booked for",
      newTime: "New time",
      previously: "Previously",
      client: "Client",
      email: "Email",
      manageCta: "Change or cancel this visit",
      changeViaLink: "Need to change or cancel? Use the link above \u2014 or just reply to this email.",
      changeViaReply: "Need to change or cancel? Just reply to this email.",

      cancelledSubject: (service, company) => `Cancelled: ${service} with ${company}`,
      cancelledHeadline: "Your visit is cancelled",
      cancelledByYou: (service, company) => `Your ${service} with ${company} has been cancelled, as requested.`,
      cancelledByOffice: (service, company) => `${company} has had to cancel your ${service}. Sorry for the change of plans.`,
      cancelledFootnoteByYou: "Changed your mind? Reply to this email and we\u2019ll find you another time.",
      cancelledFootnoteByOffice: "Reply to this email and we\u2019ll find you another time.",
      feeRefunded: (amount) => `Your ${amount} visit fee has been refunded to the card you paid with. Cards usually take a few working days to show it.`,
      feeAlreadyRefunded: (amount) => `The ${amount} visit fee was already refunded.`,
      feeNotThroughSystem: (amount) => `The ${amount} visit fee wasn\u2019t taken through this system, so it isn\u2019t returned automatically \u2014 reply to this email and we\u2019ll sort it out.`,
      feeNotReturned: (amount) => `The ${amount} visit fee isn\u2019t returned automatically. Reply to this email if you\u2019d like to talk about it.`,

      movedSubject: (service, company) => `Moved: ${service} with ${company}`,
      movedHeadline: "Your visit has moved",
      movedByYou: (service, company) => `Your ${service} with ${company} is now booked for a new time.`,
      movedByOffice: (service, company) => `${company} has moved your ${service} to a new time.`,
      movedFootnote: "Nothing else has changed \u2014 any visit fee you already paid still stands against this booking.",

      // The office's own copy, only when the CLIENT made the change.
      officeCancelledSubject: (client, when) => `Cancelled: ${client} \u2014 ${when}`,
      officeCancelledHeadline: "A booking was cancelled",
      officeCancelledIntro: (client, service) => `${client} cancelled their ${service} using the link in their confirmation email.`,
      officeFeeRefunded: (amount) => `The ${amount} visit fee was refunded automatically, per your cancellation policy.`,
      officeFeeNotRefunded: (amount) => `The ${amount} visit fee was NOT refunded.`,
      officeCancelledFootnote: "The slot is free again on your calendar.",
      officeMovedSubject: (client, when) => `Moved: ${client} \u2014 now ${when}`,
      officeMovedHeadline: "A booking moved",
      officeMovedIntro: (client, service) => `${client} moved their ${service} using the link in their confirmation email.`,
      officeMovedLine: "The old slot is free again and the new one is on your calendar.",
      officeMovedFootnote: "Any visit fee already paid carries over \u2014 nothing was charged or refunded.",
    },
  },

  fr: {
    templateBlocks: {
      done: "Terminé",
      pending: "En attente",
      stageQuote: "Devis",
      stageDeposit: "Dépôt et planification",
      stageInvoice: "Facture et planification",
      stageStart: "Début du projet",
      stageComplete: "Projet terminé",
      thisCompany: "cette entreprise",
      marketingFooter: (company, a) => `Vous recevez ce courriel parce que vous êtes client de ${nameThenStop(company)} ${a("Se désabonner")} des courriels promotionnels.`,
    },
    greeting: (name) => `Bonjour ${name},`,
    quoteIntro: () =>
      "Merci de nous avoir permis de soumissionner pour votre projet. Tout ce dont nous avons discuté se trouve au lien ci-dessous.",
    followUpIntro: () =>
      "Petit suivi concernant la soumission que nous vous avons envoyée — elle reste disponible quand cela vous conviendra.",
    quoteSubject: (company, number) =>
      `Votre soumission de ${company} — ${number}`,
    followUpSubject: (company, number) =>
      `Suivi : soumission ${number} de ${company}`,
    leadFollowUpSubject: (company) => `Suivi de votre demande — ${company}`,
    leadFollowUpIntro: () =>
      "Petit suivi concernant votre demande — nous serions toujours heureux de passer voir les travaux et de vous donner un prix.",
    enquiryLabel: "Demande",
    preQuoteVideoCta: "À regarder avant votre rendez-vous",
    quoteCta: "Consulter et approuver votre soumission",
    addToOwnQuote: "Ajouter ce prix à votre propre soumission →",
    accountLine: (company) => `Votre compte chez ${company} : consultez vos soumissions, factures et documents →`,
    validUntil: (date) => `Valide jusqu'au ${date}`,

    invoiceSubject: (company, number, amount) =>
      `Facture ${number} de ${company} — ${amount} à payer`,
    invoiceIntro: (number) =>
      `Voici la facture ${number} pour les travaux réalisés.`,
    invoiceIntroPartial: (number, paid) =>
      `Voici le solde de la facture ${number}, après le versement de ${paid} déjà reçu. Merci beaucoup.`,
    amountDue: "Montant dû",
    balanceDue: "Solde à payer",
    due: (date) => `Échéance le ${date}`,
    wasDue: (date) => `Échue le ${date}`,
    payCta: "Payer en ligne",
    viewInvoiceCta: "Consulter votre facture",
    accepted: (methods) => `Modes de paiement acceptés : ${methods}.`,

    reminderIntro: (number, amount) =>
      `Un rappel : le solde de la facture ${number} est de ${amount}.`,
    reminderSubject: (amount, number) => `${amount} à payer — facture ${number}`,
    paidSubject: (company, number, amount) =>
      `Reçu de ${company} — ${amount} payé, facture ${number}`,
    paidIntro: (number, amount) =>
      `${amount} a été prélevé pour la facture ${number}, au moyen de paiement que vous avez autorisé. Aucune autre démarche n’est nécessaire.`,
    amountPaid: "Montant payé",
    viewReceiptCta: "Consulter votre facture",
    arrangePayment: "Veuillez nous contacter pour organiser le paiement.",

    referencesIntro: () =>
      "Voici d'anciens clients qui ont accepté de recevoir un appel. Téléphonez à l'un d'eux et demandez-lui comment cela s'est passé chez lui.",
    beforeAfterIntro: () =>
      "Quelques chantiers que nous avons terminés récemment.",
    financingHeading: "Financement disponible",
    financingTerms: (apr, months) => `Conditions offertes : TAEG de ${apr} % sur ${months} mois.`,
    financingOnQuote: "Voir les détails du financement dans votre soumission",
    financingCta: "Voir les options de financement",

    orPaste: "Ou copiez ce lien dans votre navigateur :",
    questions: (phone) =>
      phone
        ? `Des questions ? Répondez à ce courriel ou appelez le ${phone}.`
        : "Des questions ? Répondez simplement à ce courriel.",

    visit: {
      // The row that names the service — "Consultation with Daniel" — now
      // that the headline and the subject name the MODE (lib/booking/
      // bookingModes.js). Blank until the letter has a mode to name.
      what: "Quoi",
      serviceFallback: "visite",
      measureService: "visite d\u2019estimation sur place",
      confirmedSubject: (service, company) => `Confirmé : ${service} avec ${company}`,
      confirmedHeadline: "Votre rendez-vous est confirmé",
      confirmedIntro: (service, company) => `Votre ${service} avec ${company} est confirmé.`,
      aboutQuote: (ref) => `Concernant votre soumission ${ref}.`,
      aboutJob: (title) => `Concernant vos travaux : ${title}.`,
      aboutInvoice: (ref) => `Concernant votre facture ${ref}.`,
      when: "Quand",
      where: "Où",
      wasBookedFor: "Était prévu le",
      newTime: "Nouvelle heure",
      previously: "Précédemment",
      client: "Client",
      email: "Courriel",
      manageCta: "Modifier ou annuler cette visite",
      changeViaLink: "Besoin de modifier ou d\u2019annuler? Utilisez le lien ci-dessus \u2014 ou répondez simplement à ce courriel.",
      changeViaReply: "Besoin de modifier ou d\u2019annuler? Répondez simplement à ce courriel.",

      cancelledSubject: (service, company) => `Annulé : ${service} avec ${company}`,
      cancelledHeadline: "Votre visite est annulée",
      cancelledByYou: (service, company) => `Votre ${service} avec ${company} a été annulé, comme demandé.`,
      cancelledByOffice: (service, company) => `${company} a dû annuler votre ${service}. Désolé pour ce changement de plans.`,
      cancelledFootnoteByYou: "Vous avez changé d\u2019idée? Répondez à ce courriel et nous vous trouverons un autre moment.",
      cancelledFootnoteByOffice: "Répondez à ce courriel et nous vous trouverons un autre moment.",
      feeRefunded: (amount) => `Vos frais de visite de ${amount} ont été remboursés sur la carte utilisée. Le remboursement apparaît généralement après quelques jours ouvrables.`,
      feeAlreadyRefunded: (amount) => `Les frais de visite de ${amount} ont déjà été remboursés.`,
      feeNotThroughSystem: (amount) => `Les frais de visite de ${amount} n\u2019ont pas été perçus par ce système, ils ne sont donc pas remboursés automatiquement \u2014 répondez à ce courriel et nous réglerons cela.`,
      feeNotReturned: (amount) => `Les frais de visite de ${amount} ne sont pas remboursés automatiquement. Répondez à ce courriel si vous souhaitez en discuter.`,

      movedSubject: (service, company) => `Déplacé : ${service} avec ${company}`,
      movedHeadline: "Votre visite a été déplacée",
      movedByYou: (service, company) => `Votre ${service} avec ${company} est maintenant prévu à un nouveau moment.`,
      movedByOffice: (service, company) => `${company} a déplacé votre ${service} à un nouveau moment.`,
      movedFootnote: "Rien d\u2019autre n\u2019a changé \u2014 les frais de visite déjà payés restent appliqués à cette réservation.",

      officeCancelledSubject: (client, when) => `Annulé : ${client} \u2014 ${when}`,
      officeCancelledHeadline: "Une réservation a été annulée",
      officeCancelledIntro: (client, service) => `${client} a annulé son ${service} à partir du lien de son courriel de confirmation.`,
      officeFeeRefunded: (amount) => `Les frais de visite de ${amount} ont été remboursés automatiquement, selon votre politique d\u2019annulation.`,
      officeFeeNotRefunded: (amount) => `Les frais de visite de ${amount} n\u2019ont PAS été remboursés.`,
      officeCancelledFootnote: "La plage est de nouveau libre dans votre calendrier.",
      officeMovedSubject: (client, when) => `Déplacé : ${client} \u2014 maintenant ${when}`,
      officeMovedHeadline: "Une réservation a été déplacée",
      officeMovedIntro: (client, service) => `${client} a déplacé son ${service} à partir du lien de son courriel de confirmation.`,
      officeMovedLine: "L\u2019ancienne plage est de nouveau libre et la nouvelle est dans votre calendrier.",
      officeMovedFootnote: "Les frais de visite déjà payés sont reportés \u2014 rien n\u2019a été facturé ni remboursé.",
    },
  },

  es: {
    templateBlocks: {
      done: "Completado",
      pending: "Pendiente",
      stageQuote: "Presupuesto",
      stageDeposit: "Depósito y programación",
      stageInvoice: "Factura y programación",
      stageStart: "Inicio del proyecto",
      stageComplete: "Proyecto terminado",
      thisCompany: "esta empresa",
      marketingFooter: (company, a) => `Recibe este correo porque es cliente de ${nameThenStop(company)} ${a("Darse de baja")} de los correos promocionales.`,
    },
    greeting: (name) => `Hola ${name}:`,
    quoteIntro: () =>
      "Gracias por darnos la oportunidad de cotizar su proyecto. Todo lo que conversamos está en el enlace de abajo.",
    followUpIntro: () =>
      "Le escribimos para dar seguimiento al presupuesto que le enviamos — sigue disponible cuando usted quiera revisarlo.",
    quoteSubject: (company, number) => `Su presupuesto de ${company} — ${number}`,
    followUpSubject: (company, number) =>
      `Seguimiento: presupuesto ${number} de ${company}`,
    leadFollowUpSubject: (company) => `Seguimiento de su solicitud — ${company}`,
    leadFollowUpIntro: () =>
      "Un seguimiento de su solicitud: seguimos con gusto disponibles para pasar a verlo y darle un precio.",
    enquiryLabel: "Solicitud",
    preQuoteVideoCta: "Véalo antes de su visita",
    quoteCta: "Ver y aprobar su presupuesto",
    addToOwnQuote: "Añadir este precio a su propio presupuesto →",
    accountLine: (company) => `Su cuenta con ${company}: vea sus presupuestos, facturas y documentos →`,
    validUntil: (date) => `Válido hasta el ${date}`,

    invoiceSubject: (company, number, amount) =>
      `Factura ${number} de ${company} — ${amount} por pagar`,
    invoiceIntro: (number) =>
      `Aquí está la factura ${number} por el trabajo realizado.`,
    invoiceIntroPartial: (number, paid) =>
      `Aquí está el saldo de la factura ${number}, después del pago de ${paid} ya recibido. Muchas gracias.`,
    amountDue: "Monto a pagar",
    balanceDue: "Saldo pendiente",
    due: (date) => `Vence el ${date}`,
    wasDue: (date) => `Venció el ${date}`,
    payCta: "Pagar en línea",
    viewInvoiceCta: "Ver su factura",
    accepted: (methods) => `Formas de pago aceptadas: ${methods}.`,

    reminderIntro: (number, amount) =>
      `Un recordatorio: la factura ${number} tiene un saldo de ${amount}.`,
    reminderSubject: (amount, number) => `${amount} por pagar — factura ${number}`,
    paidSubject: (company, number, amount) =>
      `Recibo de ${company} — ${amount} pagado, factura ${number}`,
    paidIntro: (number, amount) =>
      `Se ha cobrado ${amount} de la factura ${number} con el método de pago que usted autorizó. No hace falta nada más.`,
    amountPaid: "Importe pagado",
    viewReceiptCta: "Ver su factura",
    arrangePayment: "Por favor comuníquese con nosotros para coordinar el pago.",

    referencesIntro: () =>
      "Estos son clientes anteriores que aceptaron recibir una llamada. Llame a cualquiera de ellos y pregunte cómo fue tenernos en casa.",
    beforeAfterIntro: () =>
      "Algunos de los trabajos que hemos terminado hace poco.",
    financingHeading: "Financiación disponible",
    financingTerms: (apr, months) => `Condiciones ofrecidas: TAE del ${apr} % a ${months} meses.`,
    financingOnQuote: "Ver los detalles de la financiación en su presupuesto",
    financingCta: "Ver opciones de financiación",

    orPaste: "O copie este enlace en su navegador:",
    questions: (phone) =>
      phone
        ? `¿Preguntas? Responda a este correo o llame al ${phone}.`
        : "¿Preguntas? Responda a este correo.",

    visit: {
      // The row that names the service — "Consultation with Daniel" — now
      // that the headline and the subject name the MODE (lib/booking/
      // bookingModes.js). Blank until the letter has a mode to name.
      what: "Qué",
      serviceFallback: "visita",
      measureService: "visita de estimaci\u00f3n en sitio",
      confirmedSubject: (service, company) => `Confirmado: ${service} con ${company}`,
      confirmedHeadline: "Su cita está confirmada",
      confirmedIntro: (service, company) => `Su ${service} con ${company} está confirmado.`,
      aboutQuote: (ref) => `Sobre su presupuesto ${ref}.`,
      aboutJob: (title) => `Sobre su trabajo: ${title}.`,
      aboutInvoice: (ref) => `Sobre su factura ${ref}.`,
      when: "Cuándo",
      where: "Dónde",
      wasBookedFor: "Estaba programado para",
      newTime: "Nueva hora",
      previously: "Anteriormente",
      client: "Cliente",
      email: "Correo",
      manageCta: "Cambiar o cancelar esta visita",
      changeViaLink: "¿Necesita cambiar o cancelar? Use el enlace de arriba, o simplemente responda a este correo.",
      changeViaReply: "¿Necesita cambiar o cancelar? Simplemente responda a este correo.",

      cancelledSubject: (service, company) => `Cancelado: ${service} con ${company}`,
      cancelledHeadline: "Su visita fue cancelada",
      cancelledByYou: (service, company) => `Su ${service} con ${company} fue cancelado, como solicitó.`,
      cancelledByOffice: (service, company) => `${company} tuvo que cancelar su ${service}. Disculpe el cambio de planes.`,
      cancelledFootnoteByYou: "¿Cambió de opinión? Responda a este correo y le buscaremos otro horario.",
      cancelledFootnoteByOffice: "Responda a este correo y le buscaremos otro horario.",
      feeRefunded: (amount) => `Su cargo por visita de ${amount} fue reembolsado a la tarjeta con la que pagó. Suele tardar unos días hábiles en reflejarse.`,
      feeAlreadyRefunded: (amount) => `El cargo por visita de ${amount} ya había sido reembolsado.`,
      feeNotThroughSystem: (amount) => `El cargo por visita de ${amount} no se cobró por este sistema, así que no se devuelve automáticamente. Responda a este correo y lo resolvemos.`,
      feeNotReturned: (amount) => `El cargo por visita de ${amount} no se devuelve automáticamente. Responda a este correo si quiere hablar de ello.`,

      movedSubject: (service, company) => `Cambio de fecha: ${service} con ${company}`,
      movedHeadline: "Su visita cambió de fecha",
      movedByYou: (service, company) => `Su ${service} con ${company} ahora está programado para una nueva hora.`,
      movedByOffice: (service, company) => `${company} cambió su ${service} a una nueva hora.`,
      movedFootnote: "Nada más ha cambiado: cualquier cargo por visita que ya pagó sigue aplicado a esta reserva.",

      officeCancelledSubject: (client, when) => `Cancelado: ${client} \u2014 ${when}`,
      officeCancelledHeadline: "Se canceló una reserva",
      officeCancelledIntro: (client, service) => `${client} canceló su ${service} usando el enlace de su correo de confirmación.`,
      officeFeeRefunded: (amount) => `El cargo por visita de ${amount} se reembolsó automáticamente, según su política de cancelación.`,
      officeFeeNotRefunded: (amount) => `El cargo por visita de ${amount} NO fue reembolsado.`,
      officeCancelledFootnote: "El horario vuelve a estar libre en su calendario.",
      officeMovedSubject: (client, when) => `Cambio de fecha: ${client} \u2014 ahora ${when}`,
      officeMovedHeadline: "Una reserva cambió de fecha",
      officeMovedIntro: (client, service) => `${client} cambió su ${service} usando el enlace de su correo de confirmación.`,
      officeMovedLine: "El horario anterior vuelve a estar libre y el nuevo ya está en su calendario.",
      officeMovedFootnote: "Cualquier cargo por visita ya pagado se traslada: no se cobró ni se reembolsó nada.",
    },
  },

  uk: {
    templateBlocks: {
      done: "Виконано",
      pending: "Очікується",
      stageQuote: "Кошторис",
      stageDeposit: "Завдаток і планування",
      stageInvoice: "Рахунок і планування",
      stageStart: "Початок проєкту",
      stageComplete: "Проєкт завершено",
      thisCompany: "цієї компанії",
      marketingFooter: (company, a) => `Ви отримали цей лист, бо є клієнтом ${nameThenStop(company)} ${a("Відписатися")} від рекламних листів.`,
    },
    greeting: (name) => `Вітаємо, ${name}!`,
    quoteIntro: () =>
      "Дякуємо за можливість підготувати кошторис для вашого проєкту. Усе, що ми обговорювали, доступне за посиланням нижче.",
    followUpIntro: () =>
      "Нагадуємо про надісланий кошторис — він і далі доступний для перегляду в зручний для вас час.",
    quoteSubject: (company, number) => `Ваш кошторис від ${company} — ${number}`,
    followUpSubject: (company, number) =>
      `Нагадування: кошторис ${number} від ${company}`,
    leadFollowUpSubject: (company) => `Щодо вашого запиту — ${company}`,
    leadFollowUpIntro: () =>
      "Невеликий відгук на ваш запит — ми й далі з радістю приїдемо подивитися й назвемо ціну.",
    enquiryLabel: "Запит",
    preQuoteVideoCta: "Подивіться перед візитом",
    quoteCta: "Переглянути та підтвердити кошторис",
    addToOwnQuote: "Додати цю ціну до власного кошторису →",
    accountLine: (company) => `Ваш обліковий запис у ${company}: перегляньте свої кошториси, рахунки та документи →`,
    validUntil: (date) => `Дійсний до ${date}`,

    invoiceSubject: (company, number, amount) =>
      `Рахунок ${number} від ${company} — до сплати ${amount}`,
    invoiceIntro: (number) => `Надсилаємо рахунок ${number} за виконані роботи.`,
    invoiceIntroPartial: (number, paid) =>
      `Надсилаємо залишок за рахунком ${number} після вже отриманої оплати ${paid}. Дякуємо.`,
    amountDue: "До сплати",
    balanceDue: "Залишок до сплати",
    due: (date) => `Термін оплати: ${date}`,
    wasDue: (date) => `Термін оплати минув ${date}`,
    payCta: "Сплатити онлайн",
    viewInvoiceCta: "Переглянути рахунок",
    accepted: (methods) => `Приймаємо: ${methods}.`,

    reminderIntro: (number, amount) =>
      `Нагадуємо: залишок за рахунком ${number} становить ${amount}.`,
    reminderSubject: (amount, number) => `До сплати ${amount} — рахунок ${number}`,
    paidSubject: (company, number, amount) =>
      `Квитанція від ${company} — сплачено ${amount}, рахунок ${number}`,
    paidIntro: (number, amount) =>
      `За рахунком ${number} стягнено ${amount} за допомогою платіжного засобу, який ви дозволили. Більше нічого робити не потрібно.`,
    amountPaid: "Сплачено",
    viewReceiptCta: "Переглянути рахунок",
    arrangePayment: "Будь ласка, зв\u2019яжіться з нами, щоб домовитися про оплату.",

    referencesIntro: () =>
      "Це наші попередні клієнти, які погодилися відповісти на дзвінок. Зателефонуйте будь-кому з них і запитайте, як їм працювалося з нами.",
    beforeAfterIntro: () => "Кілька робіт, які ми нещодавно завершили.",
    financingHeading: "Доступне фінансування",
    financingTerms: (apr, months) => `Запропоновані умови: річна ставка ${apr}% на ${months} міс.`,
    financingOnQuote: "Переглянути умови фінансування в кошторисі",
    financingCta: "Переглянути варіанти фінансування",

    orPaste: "Або скопіюйте це посилання у браузер:",
    questions: (phone) =>
      phone
        ? `Питання? Відповідайте на цей лист або телефонуйте ${phone}.`
        : "Питання? Просто відповідайте на цей лист.",

    visit: {
      // The row that names the service — "Consultation with Daniel" — now
      // that the headline and the subject name the MODE (lib/booking/
      // bookingModes.js). Blank until the letter has a mode to name.
      what: "Що",
      serviceFallback: "візит",
      measureService: "виїзна оцінка",
      confirmedSubject: (service, company) => `Підтверджено: ${service} з ${company}`,
      confirmedHeadline: "Ваш візит заброньовано",
      confirmedIntro: (service, company) => `Ваш візит «${service}» з ${company} підтверджено.`,
      aboutQuote: (ref) => `Щодо вашого кошторису ${ref}.`,
      aboutJob: (title) => `Щодо вашого замовлення: ${title}.`,
      aboutInvoice: (ref) => `Щодо вашого рахунку ${ref}.`,
      when: "Коли",
      where: "Де",
      wasBookedFor: "Було заплановано на",
      newTime: "Новий час",
      previously: "Раніше",
      client: "Клієнт",
      email: "Ел. пошта",
      manageCta: "Змінити або скасувати цей візит",
      changeViaLink: "Потрібно змінити або скасувати? Скористайтеся посиланням вище \u2014 або просто відповідайте на цей лист.",
      changeViaReply: "Потрібно змінити або скасувати? Просто відповідайте на цей лист.",

      cancelledSubject: (service, company) => `Скасовано: ${service} з ${company}`,
      cancelledHeadline: "Ваш візит скасовано",
      cancelledByYou: (service, company) => `Ваш візит «${service}» з ${company} скасовано на ваше прохання.`,
      cancelledByOffice: (service, company) => `${company} змушені скасувати ваш візит «${service}». Перепрошуємо за зміну планів.`,
      cancelledFootnoteByYou: "Передумали? Відповідайте на цей лист, і ми підберемо інший час.",
      cancelledFootnoteByOffice: "Відповідайте на цей лист, і ми підберемо інший час.",
      feeRefunded: (amount) => `Плату за візит ${amount} повернуто на картку, з якої ви платили. Зазвичай кошти надходять протягом кількох робочих днів.`,
      feeAlreadyRefunded: (amount) => `Плату за візит ${amount} уже було повернуто.`,
      feeNotThroughSystem: (amount) => `Плату за візит ${amount} було прийнято не через цю систему, тому вона не повертається автоматично \u2014 відповідайте на цей лист, і ми все вирішимо.`,
      feeNotReturned: (amount) => `Плата за візит ${amount} не повертається автоматично. Відповідайте на цей лист, якщо хочете це обговорити.`,

      movedSubject: (service, company) => `Перенесено: ${service} з ${company}`,
      movedHeadline: "Ваш візит перенесено",
      movedByYou: (service, company) => `Ваш візит «${service}» з ${company} тепер заплановано на новий час.`,
      movedByOffice: (service, company) => `${company} перенесли ваш візит «${service}» на новий час.`,
      movedFootnote: "Більше нічого не змінилося \u2014 уже сплачена плата за візит залишається за цим бронюванням.",

      officeCancelledSubject: (client, when) => `Скасовано: ${client} \u2014 ${when}`,
      officeCancelledHeadline: "Бронювання скасовано",
      officeCancelledIntro: (client, service) => `${client} скасував(ла) свій візит «${service}» за посиланням із листа-підтвердження.`,
      officeFeeRefunded: (amount) => `Плату за візит ${amount} повернуто автоматично згідно з вашою політикою скасування.`,
      officeFeeNotRefunded: (amount) => `Плату за візит ${amount} НЕ було повернуто.`,
      officeCancelledFootnote: "Цей час знову вільний у вашому календарі.",
      officeMovedSubject: (client, when) => `Перенесено: ${client} \u2014 тепер ${when}`,
      officeMovedHeadline: "Бронювання перенесено",
      officeMovedIntro: (client, service) => `${client} переніс(ла) свій візит «${service}» за посиланням із листа-підтвердження.`,
      officeMovedLine: "Старий час знову вільний, а новий уже у вашому календарі.",
      officeMovedFootnote: "Уже сплачена плата за візит переноситься \u2014 нічого не списано й не повернуто.",
    },
  },

  pa: {
    templateBlocks: {
      done: "ਪੂਰਾ",
      pending: "ਬਾਕੀ",
      stageQuote: "ਹਵਾਲਾ",
      stageDeposit: "ਜਮ੍ਹਾਂ ਰਕਮ ਅਤੇ ਸਮਾਂ-ਸਾਰਣੀ",
      stageInvoice: "ਬਿੱਲ ਅਤੇ ਸਮਾਂ-ਸਾਰਣੀ",
      stageStart: "ਪ੍ਰੋਜੈਕਟ ਦੀ ਸ਼ੁਰੂਆਤ",
      stageComplete: "ਪ੍ਰੋਜੈਕਟ ਪੂਰਾ",
      thisCompany: "ਇਸ ਕੰਪਨੀ",
      marketingFooter: (company, a) => `ਤੁਹਾਨੂੰ ਇਹ ਈਮੇਲ ਇਸ ਲਈ ਮਿਲੀ ਹੈ ਕਿਉਂਕਿ ਤੁਸੀਂ ${company} ਦੇ ਗਾਹਕ ਹੋ। ਮਾਰਕੀਟਿੰਗ ਈਮੇਲਾਂ ਤੋਂ ${a("ਗਾਹਕੀ ਰੱਦ ਕਰੋ")}।`,
    },
    greeting: (name) => `ਸਤ ਸ੍ਰੀ ਅਕਾਲ ${name},`,
    quoteIntro: () =>
      "ਤੁਹਾਡੇ ਪ੍ਰੋਜੈਕਟ ਲਈ ਹਵਾਲਾ ਦੇਣ ਦਾ ਮੌਕਾ ਦੇਣ ਲਈ ਧੰਨਵਾਦ। ਜੋ ਵੀ ਗੱਲ ਹੋਈ ਸੀ, ਉਹ ਹੇਠਾਂ ਦਿੱਤੇ ਲਿੰਕ 'ਤੇ ਹੈ।",
    followUpIntro: () =>
      "ਅਸੀਂ ਭੇਜੇ ਹਵਾਲੇ ਬਾਰੇ ਯਾਦ ਕਰਵਾ ਰਹੇ ਹਾਂ — ਤੁਸੀਂ ਜਦੋਂ ਚਾਹੋ ਇਸਨੂੰ ਵੇਖ ਸਕਦੇ ਹੋ।",
    quoteSubject: (company, number) => `${company} ਵੱਲੋਂ ਤੁਹਾਡਾ ਹਵਾਲਾ — ${number}`,
    followUpSubject: (company, number) =>
      `ਯਾਦ-ਦਹਾਨੀ: ${company} ਵੱਲੋਂ ਹਵਾਲਾ ${number}`,
    leadFollowUpSubject: (company) => `ਤੁਹਾਡੀ ਪੁੱਛਗਿੱਛ ਬਾਰੇ — ${company}`,
    leadFollowUpIntro: () =>
      "ਤੁਹਾਡੀ ਪੁੱਛਗਿੱਛ ਬਾਰੇ ਸਿਰਫ਼ ਇੱਕ ਯਾਦ-ਦਹਾਨੀ — ਅਸੀਂ ਹਾਲੇ ਵੀ ਖ਼ੁਸ਼ੀ ਨਾਲ ਆ ਕੇ ਕੰਮ ਵੇਖ ਸਕਦੇ ਹਾਂ ਅਤੇ ਤੁਹਾਨੂੰ ਕੀਮਤ ਦੱਸ ਸਕਦੇ ਹਾਂ।",
    enquiryLabel: "ਪੁੱਛਗਿੱਛ",
    preQuoteVideoCta: "ਮੁਲਾਕਾਤ ਤੋਂ ਪਹਿਲਾਂ ਵੇਖੋ",
    quoteCta: "ਹਵਾਲਾ ਵੇਖੋ ਅਤੇ ਮਨਜ਼ੂਰ ਕਰੋ",
    addToOwnQuote: "ਇਹ ਕੀਮਤ ਆਪਣੇ ਖੁਦ ਦੇ ਹਵਾਲੇ ਵਿੱਚ ਜੋੜੋ →",
    accountLine: (company) => `${company} ਨਾਲ ਤੁਹਾਡਾ ਖਾਤਾ: ਆਪਣੇ ਹਵਾਲੇ, ਬਿੱਲ ਅਤੇ ਦਸਤਾਵੇਜ਼ ਵੇਖੋ →`,
    validUntil: (date) => `${date} ਤੱਕ ਵੈਧ`,

    invoiceSubject: (company, number, amount) =>
      `${company} ਵੱਲੋਂ ਬਿੱਲ ${number} — ${amount} ਬਾਕੀ`,
    invoiceIntro: (number) => `ਪੂਰੇ ਕੀਤੇ ਕੰਮ ਲਈ ਬਿੱਲ ${number} ਹਾਜ਼ਰ ਹੈ।`,
    invoiceIntroPartial: (number, paid) =>
      `ਪਹਿਲਾਂ ਮਿਲੇ ${paid} ਤੋਂ ਬਾਅਦ ਬਿੱਲ ${number} ਦਾ ਬਾਕੀ ਹਿੱਸਾ ਹਾਜ਼ਰ ਹੈ। ਧੰਨਵਾਦ।`,
    amountDue: "ਬਕਾਇਆ ਰਕਮ",
    balanceDue: "ਬਾਕੀ ਰਕਮ",
    due: (date) => `${date} ਤੱਕ ਭੁਗਤਾਨ`,
    wasDue: (date) => `${date} ਨੂੰ ਭੁਗਤਾਨ ਦੀ ਮਿਤੀ ਲੰਘ ਗਈ`,
    payCta: "ਆਨਲਾਈਨ ਭੁਗਤਾਨ ਕਰੋ",
    viewInvoiceCta: "ਆਪਣਾ ਬਿੱਲ ਵੇਖੋ",
    accepted: (methods) => `ਸਵੀਕਾਰ: ${methods}।`,

    reminderIntro: (number, amount) =>
      `ਯਾਦ-ਦਹਾਨੀ: ਬਿੱਲ ${number} ਦਾ ਬਾਕੀ ${amount} ਹੈ।`,
    reminderSubject: (amount, number) => `${amount} ਬਾਕੀ — ਬਿੱਲ ${number}`,
    paidSubject: (company, number, amount) =>
      `${company} ਵੱਲੋਂ ਰਸੀਦ — ${amount} ਅਦਾ ਹੋਇਆ, ਬਿੱਲ ${number}`,
    paidIntro: (number, amount) =>
      `ਬਿੱਲ ${number} ਲਈ ${amount} ਉਸ ਭੁਗਤਾਨ ਢੰਗ ਤੋਂ ਲਿਆ ਗਿਆ ਹੈ ਜਿਸ ਦੀ ਤੁਸੀਂ ਇਜਾਜ਼ਤ ਦਿੱਤੀ ਸੀ। ਹੋਰ ਕੁਝ ਕਰਨ ਦੀ ਲੋੜ ਨਹੀਂ।`,
    amountPaid: "ਅਦਾ ਕੀਤੀ ਰਕਮ",
    viewReceiptCta: "ਆਪਣਾ ਬਿੱਲ ਵੇਖੋ",
    arrangePayment: "ਭੁਗਤਾਨ ਦਾ ਪ੍ਰਬੰਧ ਕਰਨ ਲਈ ਕਿਰਪਾ ਕਰਕੇ ਸਾਡੇ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।",

    referencesIntro: () =>
      "ਇਹ ਸਾਡੇ ਪਿਛਲੇ ਗਾਹਕ ਹਨ ਜਿਨ੍ਹਾਂ ਨੇ ਫ਼ੋਨ ਸੁਣਨ ਲਈ ਸਹਿਮਤੀ ਦਿੱਤੀ ਹੈ। ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਕਿਸੇ ਨੂੰ ਵੀ ਫ਼ੋਨ ਕਰੋ ਅਤੇ ਪੁੱਛੋ ਕਿ ਸਾਡੇ ਨਾਲ ਕੰਮ ਕਰਵਾਉਣਾ ਕਿਹੋ ਜਿਹਾ ਰਿਹਾ।",
    beforeAfterIntro: () => "ਹਾਲ ਹੀ ਵਿੱਚ ਪੂਰੇ ਕੀਤੇ ਸਾਡੇ ਕੁਝ ਕੰਮ।",
    financingHeading: "ਵਿੱਤ ਸਹੂਲਤ ਉਪਲਬਧ ਹੈ",
    financingTerms: (apr, months) => `ਪੇਸ਼ ਕੀਤੀਆਂ ਸ਼ਰਤਾਂ: ${months} ਮਹੀਨਿਆਂ ਲਈ ${apr}% ਸਾਲਾਨਾ ਵਿਆਜ ਦਰ।`,
    financingOnQuote: "ਆਪਣੇ ਹਵਾਲੇ ਵਿੱਚ ਵਿੱਤ ਦੇ ਵੇਰਵੇ ਵੇਖੋ",
    financingCta: "ਵਿੱਤ ਵਿਕਲਪ ਵੇਖੋ",

    orPaste: "ਜਾਂ ਇਹ ਲਿੰਕ ਆਪਣੇ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਪਾਓ:",
    questions: (phone) =>
      phone
        ? `ਕੋਈ ਸਵਾਲ? ਇਸ ਈਮੇਲ ਦਾ ਜਵਾਬ ਦਿਓ ਜਾਂ ${phone} 'ਤੇ ਫ਼ੋਨ ਕਰੋ।`
        : "ਕੋਈ ਸਵਾਲ? ਇਸ ਈਮੇਲ ਦਾ ਜਵਾਬ ਦਿਓ।",

    visit: {
      // The row that names the service — "Consultation with Daniel" — now
      // that the headline and the subject name the MODE (lib/booking/
      // bookingModes.js). Blank until the letter has a mode to name.
      what: "ਕੀ",
      serviceFallback: "ਮੁਲਾਕਾਤ",
      measureService: "ਸਾਈਟ ਉੱਤੇ ਅੰਦਾਜ਼ਾ",
      confirmedSubject: (service, company) => `ਪੱਕਾ ਹੋਇਆ: ${company} ਨਾਲ ${service}`,
      confirmedHeadline: "ਤੁਹਾਡੀ ਬੁਕਿੰਗ ਪੱਕੀ ਹੈ",
      confirmedIntro: (service, company) => `${company} ਨਾਲ ਤੁਹਾਡੀ ${service} ਪੱਕੀ ਹੋ ਗਈ ਹੈ।`,
      aboutQuote: (ref) => `ਤੁਹਾਡੇ ਅੰਦਾਜ਼ੇ ${ref} ਬਾਰੇ।`,
      aboutJob: (title) => `ਤੁਹਾਡੇ ਕੰਮ ਬਾਰੇ: ${title}।`,
      aboutInvoice: (ref) => `ਤੁਹਾਡੇ ਇਨਵੌਇਸ ${ref} ਬਾਰੇ।`,
      when: "ਕਦੋਂ",
      where: "ਕਿੱਥੇ",
      wasBookedFor: "ਇਸ ਸਮੇਂ ਲਈ ਬੁੱਕ ਸੀ",
      newTime: "ਨਵਾਂ ਸਮਾਂ",
      previously: "ਪਹਿਲਾਂ",
      client: "ਗਾਹਕ",
      email: "ਈਮੇਲ",
      manageCta: "ਇਹ ਮੁਲਾਕਾਤ ਬਦਲੋ ਜਾਂ ਰੱਦ ਕਰੋ",
      changeViaLink: "ਬਦਲਣਾ ਜਾਂ ਰੱਦ ਕਰਨਾ ਹੈ? ਉੱਪਰਲਾ ਲਿੰਕ ਵਰਤੋ \u2014 ਜਾਂ ਬੱਸ ਇਸ ਈਮੇਲ ਦਾ ਜਵਾਬ ਦਿਓ।",
      changeViaReply: "ਬਦਲਣਾ ਜਾਂ ਰੱਦ ਕਰਨਾ ਹੈ? ਬੱਸ ਇਸ ਈਮੇਲ ਦਾ ਜਵਾਬ ਦਿਓ।",

      cancelledSubject: (service, company) => `ਰੱਦ: ${company} ਨਾਲ ${service}`,
      cancelledHeadline: "ਤੁਹਾਡੀ ਮੁਲਾਕਾਤ ਰੱਦ ਹੋ ਗਈ ਹੈ",
      cancelledByYou: (service, company) => `${company} ਨਾਲ ਤੁਹਾਡੀ ${service} ਤੁਹਾਡੀ ਬੇਨਤੀ 'ਤੇ ਰੱਦ ਕਰ ਦਿੱਤੀ ਗਈ ਹੈ।`,
      cancelledByOffice: (service, company) => `${company} ਨੂੰ ਤੁਹਾਡੀ ${service} ਰੱਦ ਕਰਨੀ ਪਈ ਹੈ। ਯੋਜਨਾ ਬਦਲਣ ਲਈ ਮੁਆਫ਼ੀ।`,
      cancelledFootnoteByYou: "ਮਨ ਬਦਲ ਗਿਆ? ਇਸ ਈਮੇਲ ਦਾ ਜਵਾਬ ਦਿਓ, ਅਸੀਂ ਤੁਹਾਡੇ ਲਈ ਹੋਰ ਸਮਾਂ ਲੱਭ ਲਵਾਂਗੇ।",
      cancelledFootnoteByOffice: "ਇਸ ਈਮੇਲ ਦਾ ਜਵਾਬ ਦਿਓ, ਅਸੀਂ ਤੁਹਾਡੇ ਲਈ ਹੋਰ ਸਮਾਂ ਲੱਭ ਲਵਾਂਗੇ।",
      feeRefunded: (amount) => `ਤੁਹਾਡੀ ${amount} ਦੀ ਮੁਲਾਕਾਤ ਫ਼ੀਸ ਉਸੇ ਕਾਰਡ 'ਤੇ ਵਾਪਸ ਕਰ ਦਿੱਤੀ ਗਈ ਹੈ ਜਿਸ ਨਾਲ ਤੁਸੀਂ ਭੁਗਤਾਨ ਕੀਤਾ ਸੀ। ਆਮ ਤੌਰ 'ਤੇ ਕੁਝ ਕੰਮਕਾਜੀ ਦਿਨ ਲੱਗਦੇ ਹਨ।`,
      feeAlreadyRefunded: (amount) => `${amount} ਦੀ ਮੁਲਾਕਾਤ ਫ਼ੀਸ ਪਹਿਲਾਂ ਹੀ ਵਾਪਸ ਕੀਤੀ ਜਾ ਚੁੱਕੀ ਹੈ।`,
      feeNotThroughSystem: (amount) => `${amount} ਦੀ ਮੁਲਾਕਾਤ ਫ਼ੀਸ ਇਸ ਸਿਸਟਮ ਰਾਹੀਂ ਨਹੀਂ ਲਈ ਗਈ ਸੀ, ਇਸ ਲਈ ਇਹ ਆਪਣੇ ਆਪ ਵਾਪਸ ਨਹੀਂ ਹੁੰਦੀ \u2014 ਇਸ ਈਮੇਲ ਦਾ ਜਵਾਬ ਦਿਓ, ਅਸੀਂ ਇਸ ਨੂੰ ਸੁਲਝਾ ਲਵਾਂਗੇ।`,
      feeNotReturned: (amount) => `${amount} ਦੀ ਮੁਲਾਕਾਤ ਫ਼ੀਸ ਆਪਣੇ ਆਪ ਵਾਪਸ ਨਹੀਂ ਹੁੰਦੀ। ਜੇ ਤੁਸੀਂ ਇਸ ਬਾਰੇ ਗੱਲ ਕਰਨਾ ਚਾਹੁੰਦੇ ਹੋ ਤਾਂ ਇਸ ਈਮੇਲ ਦਾ ਜਵਾਬ ਦਿਓ।`,

      movedSubject: (service, company) => `ਸਮਾਂ ਬਦਲਿਆ: ${company} ਨਾਲ ${service}`,
      movedHeadline: "ਤੁਹਾਡੀ ਮੁਲਾਕਾਤ ਦਾ ਸਮਾਂ ਬਦਲ ਗਿਆ ਹੈ",
      movedByYou: (service, company) => `${company} ਨਾਲ ਤੁਹਾਡੀ ${service} ਹੁਣ ਨਵੇਂ ਸਮੇਂ ਲਈ ਬੁੱਕ ਹੈ।`,
      movedByOffice: (service, company) => `${company} ਨੇ ਤੁਹਾਡੀ ${service} ਨੂੰ ਨਵੇਂ ਸਮੇਂ 'ਤੇ ਕਰ ਦਿੱਤਾ ਹੈ।`,
      movedFootnote: "ਹੋਰ ਕੁਝ ਨਹੀਂ ਬਦਲਿਆ \u2014 ਜੋ ਮੁਲਾਕਾਤ ਫ਼ੀਸ ਤੁਸੀਂ ਪਹਿਲਾਂ ਭਰੀ ਹੈ, ਉਹ ਇਸੇ ਬੁਕਿੰਗ 'ਤੇ ਲਾਗੂ ਰਹਿੰਦੀ ਹੈ।",

      officeCancelledSubject: (client, when) => `ਰੱਦ: ${client} \u2014 ${when}`,
      officeCancelledHeadline: "ਇੱਕ ਬੁਕਿੰਗ ਰੱਦ ਹੋਈ",
      officeCancelledIntro: (client, service) => `${client} ਨੇ ਆਪਣੀ ਪੁਸ਼ਟੀ ਈਮੇਲ ਦੇ ਲਿੰਕ ਰਾਹੀਂ ਆਪਣੀ ${service} ਰੱਦ ਕਰ ਦਿੱਤੀ।`,
      officeFeeRefunded: (amount) => `ਤੁਹਾਡੀ ਰੱਦ ਕਰਨ ਦੀ ਨੀਤੀ ਅਨੁਸਾਰ ${amount} ਦੀ ਮੁਲਾਕਾਤ ਫ਼ੀਸ ਆਪਣੇ ਆਪ ਵਾਪਸ ਕਰ ਦਿੱਤੀ ਗਈ।`,
      officeFeeNotRefunded: (amount) => `${amount} ਦੀ ਮੁਲਾਕਾਤ ਫ਼ੀਸ ਵਾਪਸ ਨਹੀਂ ਕੀਤੀ ਗਈ।`,
      officeCancelledFootnote: "ਇਹ ਸਮਾਂ ਤੁਹਾਡੇ ਕੈਲੰਡਰ ਵਿੱਚ ਫਿਰ ਖਾਲੀ ਹੈ।",
      officeMovedSubject: (client, when) => `ਸਮਾਂ ਬਦਲਿਆ: ${client} \u2014 ਹੁਣ ${when}`,
      officeMovedHeadline: "ਇੱਕ ਬੁਕਿੰਗ ਦਾ ਸਮਾਂ ਬਦਲਿਆ",
      officeMovedIntro: (client, service) => `${client} ਨੇ ਆਪਣੀ ਪੁਸ਼ਟੀ ਈਮੇਲ ਦੇ ਲਿੰਕ ਰਾਹੀਂ ਆਪਣੀ ${service} ਦਾ ਸਮਾਂ ਬਦਲ ਲਿਆ।`,
      officeMovedLine: "ਪੁਰਾਣਾ ਸਮਾਂ ਫਿਰ ਖਾਲੀ ਹੈ ਅਤੇ ਨਵਾਂ ਤੁਹਾਡੇ ਕੈਲੰਡਰ ਵਿੱਚ ਹੈ।",
      officeMovedFootnote: "ਪਹਿਲਾਂ ਭਰੀ ਮੁਲਾਕਾਤ ਫ਼ੀਸ ਅੱਗੇ ਲਾਗੂ ਰਹਿੰਦੀ ਹੈ \u2014 ਨਾ ਕੁਝ ਲਿਆ ਗਿਆ, ਨਾ ਵਾਪਸ ਕੀਤਾ ਗਿਆ।",
    },
  },

  tl: {
    templateBlocks: {
      done: "Tapos na",
      pending: "Nakabinbin",
      stageQuote: "Quote",
      stageDeposit: "Deposito at iskedyul",
      stageInvoice: "Invoice at iskedyul",
      stageStart: "Simula ng proyekto",
      stageComplete: "Tapos na ang proyekto",
      thisCompany: "kompanyang ito",
      marketingFooter: (company, a) => `Natatanggap mo ito dahil customer ka ng ${nameThenStop(company)} ${a("Mag-unsubscribe")} sa mga marketing email.`,
    },
    greeting: (name) => `Kumusta ${name},`,
    quoteIntro: () =>
      "Salamat sa pagkakataong makapagbigay ng quote para sa inyong proyekto. Nasa link sa ibaba ang lahat ng napag-usapan namin.",
    followUpIntro: () =>
      "Nagfo-follow up lang po kami sa quote na ipinadala namin — nandiyan pa rin ito kung kailan man ninyo gustong tingnan.",
    quoteSubject: (company, number) => `Ang inyong quote mula sa ${company} — ${number}`,
    followUpSubject: (company, number) =>
      `Follow-up: quote ${number} mula sa ${company}`,
    leadFollowUpSubject: (company) => `Follow-up sa inyong tanong — ${company}`,
    leadFollowUpIntro: () =>
      "Follow-up lang po sa inyong tanong — ikalulugod pa rin naming dumaan para tingnan ang trabaho at bigyan kayo ng presyo.",
    enquiryLabel: "Tanong",
    preQuoteVideoCta: "Panoorin bago ang pagbisita",
    quoteCta: "Tingnan at aprubahan ang quote",
    addToOwnQuote: "Idagdag ang presyong ito sa sarili ninyong quote →",
    accountLine: (company) => `Ang inyong account sa ${company}: tingnan ang inyong mga quote, invoice at dokumento →`,
    validUntil: (date) => `Balido hanggang ${date}`,

    invoiceSubject: (company, number, amount) =>
      `Invoice ${number} mula sa ${company} — ${amount} ang babayaran`,
    invoiceIntro: (number) =>
      `Narito po ang invoice ${number} para sa natapos na trabaho.`,
    invoiceIntroPartial: (number, paid) =>
      `Narito po ang natitirang balanse sa invoice ${number}, matapos ang ${paid} na natanggap na namin. Maraming salamat.`,
    amountDue: "Halagang babayaran",
    balanceDue: "Natitirang balanse",
    due: (date) => `Dapat bayaran sa ${date}`,
    wasDue: (date) => `Dapat sana ay nabayaran noong ${date}`,
    payCta: "Magbayad online",
    viewInvoiceCta: "Tingnan ang invoice",
    accepted: (methods) => `Tinatanggap: ${methods}.`,

    reminderIntro: (number, amount) =>
      `Paalala po na ang invoice ${number} ay may balanseng ${amount}.`,
    reminderSubject: (amount, number) => `${amount} ang babayaran — invoice ${number}`,
    paidSubject: (company, number, amount) =>
      `Resibo mula sa ${company} — ${amount} na bayad, invoice ${number}`,
    paidIntro: (number, amount) =>
      `Nakolekta na ang ${amount} para sa invoice ${number} gamit ang paraan ng pagbabayad na inyong pinahintulutan. Wala na pong kailangang gawin.`,
    amountPaid: "Halagang binayaran",
    viewReceiptCta: "Tingnan ang invoice",
    arrangePayment: "Makipag-ugnayan po sa amin para maayos ang bayad.",

    referencesIntro: () =>
      "Mga dating kliyente namin ang mga ito na pumayag na sagutin ang tawag ninyo. Tawagan ang alinman sa kanila at itanong kung kumusta kami sa loob ng bahay nila.",
    beforeAfterIntro: () =>
      "Ilan sa mga trabahong natapos namin kamakailan.",
    financingHeading: "May available na financing",
    financingTerms: (apr, months) => `Mga alok na tuntunin: ${apr}% APR sa loob ng ${months} buwan.`,
    financingOnQuote: "Tingnan ang detalye ng financing sa inyong quote",
    financingCta: "Tingnan ang mga opsyon sa financing",

    orPaste: "O i-paste ito sa inyong browser:",
    questions: (phone) =>
      phone
        ? `May tanong? I-reply lang po ito o tumawag sa ${phone}.`
        : "May tanong? I-reply lang po ang email na ito.",

    visit: {
      // The row that names the service — "Consultation with Daniel" — now
      // that the headline and the subject name the MODE (lib/booking/
      // bookingModes.js). Blank until the letter has a mode to name.
      what: "Ano",
      serviceFallback: "pagbisita",
      measureService: "on-site na pagtaya",
      confirmedSubject: (service, company) => `Kumpirmado: ${service} sa ${company}`,
      confirmedHeadline: "Naka-book ka na",
      confirmedIntro: (service, company) => `Kumpirmado na ang iyong ${service} sa ${nameThenStop(company)}`,
      aboutQuote: (ref) => `Tungkol sa iyong estimate ${ref}.`,
      aboutJob: (title) => `Tungkol sa iyong trabaho: ${title}.`,
      aboutInvoice: (ref) => `Tungkol sa iyong invoice ${ref}.`,
      when: "Kailan",
      where: "Saan",
      wasBookedFor: "Naka-book dati para sa",
      newTime: "Bagong oras",
      previously: "Dati",
      client: "Kliyente",
      email: "Email",
      manageCta: "Baguhin o kanselahin ang pagbisitang ito",
      changeViaLink: "Kailangang baguhin o kanselahin? Gamitin ang link sa itaas \u2014 o mag-reply lang sa email na ito.",
      changeViaReply: "Kailangang baguhin o kanselahin? Mag-reply lang sa email na ito.",

      cancelledSubject: (service, company) => `Kanselado: ${service} sa ${company}`,
      cancelledHeadline: "Kanselado na ang iyong pagbisita",
      cancelledByYou: (service, company) => `Kanselado na ang iyong ${service} sa ${company}, ayon sa iyong kahilingan.`,
      cancelledByOffice: (service, company) => `Kinailangang kanselahin ng ${company} ang iyong ${service}. Paumanhin sa pagbabago ng plano.`,
      cancelledFootnoteByYou: "Nagbago ang isip? Mag-reply sa email na ito at hahanapan ka namin ng ibang oras.",
      cancelledFootnoteByOffice: "Mag-reply sa email na ito at hahanapan ka namin ng ibang oras.",
      feeRefunded: (amount) => `Naibalik na ang iyong ${amount} na bayad sa pagbisita sa card na ginamit mo. Karaniwang lumalabas ito pagkalipas ng ilang araw ng trabaho.`,
      feeAlreadyRefunded: (amount) => `Naibalik na dati ang ${amount} na bayad sa pagbisita.`,
      feeNotThroughSystem: (amount) => `Hindi dumaan sa sistemang ito ang ${amount} na bayad sa pagbisita, kaya hindi ito awtomatikong naibabalik \u2014 mag-reply sa email na ito at aayusin namin.`,
      feeNotReturned: (amount) => `Hindi awtomatikong naibabalik ang ${amount} na bayad sa pagbisita. Mag-reply sa email na ito kung nais mo itong pag-usapan.`,

      movedSubject: (service, company) => `Inilipat: ${service} sa ${company}`,
      movedHeadline: "Inilipat ang iyong pagbisita",
      movedByYou: (service, company) => `Naka-book na sa bagong oras ang iyong ${service} sa ${nameThenStop(company)}`,
      movedByOffice: (service, company) => `Inilipat ng ${company} ang iyong ${service} sa bagong oras.`,
      movedFootnote: "Wala nang ibang nagbago \u2014 ang anumang bayad sa pagbisita na naibigay mo na ay nananatili sa booking na ito.",

      officeCancelledSubject: (client, when) => `Kanselado: ${client} \u2014 ${when}`,
      officeCancelledHeadline: "May kinanselang booking",
      officeCancelledIntro: (client, service) => `Kinansela ni ${client} ang kanilang ${service} gamit ang link sa kanilang confirmation email.`,
      officeFeeRefunded: (amount) => `Awtomatikong naibalik ang ${amount} na bayad sa pagbisita, ayon sa iyong patakaran sa pagkansela.`,
      officeFeeNotRefunded: (amount) => `HINDI naibalik ang ${amount} na bayad sa pagbisita.`,
      officeCancelledFootnote: "Libre na ulit ang oras na iyon sa iyong kalendaryo.",
      officeMovedSubject: (client, when) => `Inilipat: ${client} \u2014 ngayon ay ${when}`,
      officeMovedHeadline: "May inilipat na booking",
      officeMovedIntro: (client, service) => `Inilipat ni ${client} ang kanilang ${service} gamit ang link sa kanilang confirmation email.`,
      officeMovedLine: "Libre na ulit ang lumang oras at nasa kalendaryo mo na ang bago.",
      officeMovedFootnote: "Dala-dala ang anumang bayad sa pagbisita na naibigay na \u2014 walang siningil o naibalik.",
    },
  },

  // ── German, formal ──────────────────────────────────────────────────────
  //
  // `Sie` throughout. The money words are the ones documentLabels.js uses on
  // the document this email carries — "Offener Saldo", "Gezahlter Betrag" —
  // so the covering note and the attachment do not name the same figure two
  // different ways.
  //
  // Buttons are infinitives, the same shape fr and es already use here and
  // the natural one in German ("Online bezahlen", not "Bezahlen Sie online").
  de: {
    templateBlocks: {
      done: "Erledigt",
      pending: "Ausstehend",
      stageQuote: "Angebot",
      stageDeposit: "Anzahlung & Terminplanung",
      stageInvoice: "Rechnung & Terminplanung",
      stageStart: "Projektbeginn",
      stageComplete: "Projekt abgeschlossen",
      thisCompany: "diesem Unternehmen",
      marketingFooter: (company, a) => `Sie erhalten diese E-Mail, weil Sie Kunde von ${company} sind. Von Marketing-E-Mails ${a("abmelden")}.`,
    },
    greeting: (name) => `Guten Tag ${name},`,
    quoteIntro: () =>
      "Vielen Dank, dass wir für Ihr Projekt ein Angebot abgeben durften. Alles, worüber wir gesprochen haben, finden Sie unter dem Link unten.",
    followUpIntro: () =>
      "Eine kurze Nachfrage zu dem Angebot, das wir Ihnen geschickt haben — Sie können es sich weiterhin in Ruhe ansehen, wann immer es Ihnen passt.",
    quoteSubject: (company, number) => `Ihr Angebot von ${company} — ${number}`,
    followUpSubject: (company, number) =>
      `Nachfrage: Angebot ${number} von ${company}`,
    leadFollowUpSubject: (company) => `Nachfrage zu Ihrer Anfrage — ${company}`,
    leadFollowUpIntro: () =>
      "Nur eine kurze Nachfrage zu Ihrer Anfrage — wir kommen gerne noch vorbei, sehen uns die Arbeit an und nennen Ihnen einen Preis.",
    enquiryLabel: "Anfrage",
    preQuoteVideoCta: "Vor dem Termin ansehen",
    quoteCta: "Angebot ansehen und annehmen",
    addToOwnQuote: "Diesen Preis in Ihr eigenes Angebot übernehmen →",
    accountLine: (company) => `Ihr Konto bei ${company}: Angebote, Rechnungen und Dokumente ansehen →`,
    validUntil: (date) => `Gültig bis ${date}`,

    invoiceSubject: (company, number, amount) =>
      `Rechnung ${number} von ${company} — ${amount} fällig`,
    invoiceIntro: (number) =>
      `Hier ist die Rechnung ${number} für die ausgeführten Arbeiten.`,
    invoiceIntroPartial: (number, paid) =>
      `Hier ist der offene Saldo der Rechnung ${number}, nach den bereits erhaltenen ${paid}. Vielen Dank dafür.`,
    amountDue: "Fälliger Betrag",
    balanceDue: "Offener Saldo",
    due: (date) => `Fällig am ${date}`,
    wasDue: (date) => `War fällig am ${date}`,
    payCta: "Online bezahlen",
    viewInvoiceCta: "Ihre Rechnung ansehen",
    accepted: (methods) => `Akzeptierte Zahlungsmethoden: ${methods}.`,

    reminderIntro: (number, amount) =>
      `Zur Erinnerung: Auf der Rechnung ${number} steht noch ein Saldo von ${amount} offen.`,
    reminderSubject: (amount, number) => `${amount} fällig — Rechnung ${number}`,
    paidSubject: (company, number, amount) =>
      `Beleg von ${company} — ${amount} bezahlt, Rechnung ${number}`,
    paidIntro: (number, amount) =>
      `${amount} wurden für die Rechnung ${number} über die von Ihnen freigegebene Zahlungsmethode eingezogen. Weitere Schritte sind nicht nötig.`,
    amountPaid: "Gezahlter Betrag",
    viewReceiptCta: "Ihre Rechnung ansehen",
    arrangePayment:
      "Bitte melden Sie sich bei uns, um die Zahlung zu vereinbaren.",

    referencesIntro: () =>
      "Das sind frühere Kunden von uns, die einem Anruf zugestimmt haben. Rufen Sie eine oder einen davon an und fragen Sie, wie es war, uns im Haus zu haben.",
    beforeAfterIntro: () =>
      "Einige Aufträge, die wir kürzlich abgeschlossen haben.",
    financingHeading: "Finanzierung möglich",
    financingTerms: (apr, months) => `Angebotene Konditionen: ${apr} % effektiver Jahreszins über ${months} Monate.`,
    financingOnQuote: "Finanzierungsdetails im Angebot ansehen",
    financingCta: "Finanzierungsoptionen ansehen",

    orPaste: "Oder kopieren Sie diesen Link in Ihren Browser:",
    questions: (phone) =>
      phone
        ? `Fragen? Antworten Sie auf diese E-Mail oder rufen Sie ${phone} an.`
        : "Fragen? Antworten Sie einfach auf diese E-Mail.",

    visit: {
      // The row that names the service — "Consultation with Daniel" — now
      // that the headline and the subject name the MODE (lib/booking/
      // bookingModes.js). Blank until the letter has a mode to name.
      what: "Was",
      serviceFallback: "Termin",
      measureService: "Vor-Ort-Termin zur Kostensch\u00e4tzung",
      confirmedSubject: (service, company) => `Bestätigt: ${service} mit ${company}`,
      confirmedHeadline: "Ihr Termin ist gebucht",
      confirmedIntro: (service, company) => `Ihr Termin „${service}“ mit ${company} ist bestätigt.`,
      aboutQuote: (ref) => `Zu Ihrem Angebot ${ref}.`,
      aboutJob: (title) => `Zu Ihrem Auftrag: ${title}.`,
      aboutInvoice: (ref) => `Zu Ihrer Rechnung ${ref}.`,
      when: "Wann",
      where: "Wo",
      wasBookedFor: "War gebucht für",
      newTime: "Neue Zeit",
      previously: "Bisher",
      client: "Kunde",
      email: "E-Mail",
      manageCta: "Diesen Termin ändern oder absagen",
      changeViaLink: "Möchten Sie ändern oder absagen? Nutzen Sie den Link oben \u2014 oder antworten Sie einfach auf diese E-Mail.",
      changeViaReply: "Möchten Sie ändern oder absagen? Antworten Sie einfach auf diese E-Mail.",

      cancelledSubject: (service, company) => `Abgesagt: ${service} mit ${company}`,
      cancelledHeadline: "Ihr Termin ist abgesagt",
      cancelledByYou: (service, company) => `Ihr Termin „${service}“ mit ${company} wurde wie gewünscht abgesagt.`,
      cancelledByOffice: (service, company) => `${company} musste Ihren Termin „${service}“ leider absagen. Entschuldigen Sie die Planänderung.`,
      cancelledFootnoteByYou: "Anders überlegt? Antworten Sie auf diese E-Mail, und wir finden einen neuen Termin.",
      cancelledFootnoteByOffice: "Antworten Sie auf diese E-Mail, und wir finden einen neuen Termin.",
      feeRefunded: (amount) => `Ihre Anfahrtsgebühr von ${amount} wurde auf die verwendete Karte erstattet. Die Gutschrift erscheint meist nach einigen Werktagen.`,
      feeAlreadyRefunded: (amount) => `Die Anfahrtsgebühr von ${amount} wurde bereits erstattet.`,
      feeNotThroughSystem: (amount) => `Die Anfahrtsgebühr von ${amount} wurde nicht über dieses System eingezogen und wird daher nicht automatisch erstattet \u2014 antworten Sie auf diese E-Mail, und wir klären das.`,
      feeNotReturned: (amount) => `Die Anfahrtsgebühr von ${amount} wird nicht automatisch erstattet. Antworten Sie auf diese E-Mail, wenn Sie darüber sprechen möchten.`,

      movedSubject: (service, company) => `Verschoben: ${service} mit ${company}`,
      movedHeadline: "Ihr Termin wurde verschoben",
      movedByYou: (service, company) => `Ihr Termin „${service}“ mit ${company} ist jetzt für eine neue Zeit gebucht.`,
      movedByOffice: (service, company) => `${company} hat Ihren Termin „${service}“ auf eine neue Zeit verschoben.`,
      movedFootnote: "Sonst hat sich nichts geändert \u2014 eine bereits gezahlte Anfahrtsgebühr gilt weiterhin für diese Buchung.",

      officeCancelledSubject: (client, when) => `Abgesagt: ${client} \u2014 ${when}`,
      officeCancelledHeadline: "Eine Buchung wurde abgesagt",
      officeCancelledIntro: (client, service) => `${client} hat den Termin „${service}“ über den Link in der Bestätigungs-E-Mail abgesagt.`,
      officeFeeRefunded: (amount) => `Die Anfahrtsgebühr von ${amount} wurde gemäß Ihrer Stornobedingungen automatisch erstattet.`,
      officeFeeNotRefunded: (amount) => `Die Anfahrtsgebühr von ${amount} wurde NICHT erstattet.`,
      officeCancelledFootnote: "Der Termin ist in Ihrem Kalender wieder frei.",
      officeMovedSubject: (client, when) => `Verschoben: ${client} \u2014 jetzt ${when}`,
      officeMovedHeadline: "Eine Buchung wurde verschoben",
      officeMovedIntro: (client, service) => `${client} hat den Termin „${service}“ über den Link in der Bestätigungs-E-Mail verschoben.`,
      officeMovedLine: "Die alte Zeit ist wieder frei, die neue steht in Ihrem Kalender.",
      officeMovedFootnote: "Eine bereits gezahlte Anfahrtsgebühr wird übernommen \u2014 nichts wurde berechnet oder erstattet.",
    },
  },

  // ── Chinese (Simplified), courteous ─────────────────────────────────────
  //
  // `您` throughout, never `你`. The reader is a stranger standing in their own
  // driveway deciding whether to trust a trade they have met once; `你` is the
  // one register slip a homeowner would actually notice, the same reason it
  // and de avoid `tu`/`du` above. The marketing site's zh copy uses `你`
  // deliberately — it is talking to contractors, not to their clients.
  //
  // ── The money words ────────────────────────────────────────────────────
  //
  // An invoice is 账单, NOT 发票. 发票 is the state-issued tax invoice (fapiao);
  // a painter's bill called a 发票 promises a document the contractor is not
  // issuing and cannot issue, and that is a worse misunderstanding than any
  // wording awkwardness. A receipt is 收据 for the same reason. 报价单 for the
  // quote, 批准 for approving one, 变更单, 定金 — the words the Chinese already
  // in lib/i18n/clientAlertCopy.js and lib/i18n/teamNoticeCopy.js uses, so the
  // text the office reads and the text the client reads name one thing once.
  //
  // ── Why the company name never ends a sentence here ────────────────────
  //
  // Elsewhere a sentence ending on the name goes through nameThenStop(), which
  // appends a Latin ".". In Chinese the sentence ends in 。, so "…的客户。"
  // after "Acme Inc." would read "Acme Inc. 。" — two stops of two scripts. So
  // every zh sentence carries the name mid-clause and supplies its own 。, the
  // shape de and pa already use, and nameThenStop is not called below.
  //
  // Adding this block is what offers Chinese as an email language at all —
  // SUPPORTED_EMAIL_LANGUAGES is Object.keys(COPY). Intended; just be aware
  // the block's presence, not only its contents, is load-bearing.
  //
  // Careful plain translation, as the file header says of all of these — not
  // a native speaker's review.
  zh: {
    templateBlocks: {
      done: "已完成",
      pending: "待完成",
      stageQuote: "报价单",
      stageDeposit: "定金与排期",
      stageInvoice: "账单与排期",
      stageStart: "工程开始",
      stageComplete: "工程完成",
      thisCompany: "这家公司",
      marketingFooter: (company, a) => `您收到这封邮件，是因为您是 ${company} 的客户。如需不再接收推广邮件，请${a("取消订阅")}。`,
    },
    greeting: (name) => `${name}，您好：`,
    quoteIntro: () =>
      "感谢您让我们为这项工程报价。我们谈过的内容都在下面的链接里。",
    followUpIntro: () =>
      "跟您确认一下我们之前发出的报价单——您什么时候方便都可以查看。",
    quoteSubject: (company, number) => `${company} 的报价单 — ${number}`,
    followUpSubject: (company, number) =>
      `跟进：${company} 的报价单 ${number}`,
    leadFollowUpSubject: (company) => `关于您的询价 — ${company}`,
    leadFollowUpIntro: () =>
      "跟您确认一下您的询价——我们仍然很乐意上门看一下，并给您报个价。",
    enquiryLabel: "询价",
    preQuoteVideoCta: "上门前请先看一下",
    quoteCta: "查看并批准报价单",
    addToOwnQuote: "把这个价格加入您自己的报价单 →",
    accountLine: (company) => `您在 ${company} 的账户：查看您的报价单、账单和文件 →`,
    validUntil: (date) => `有效期至 ${date}`,

    invoiceSubject: (company, number, amount) =>
      `${company} 的账单 ${number} — 应付 ${amount}`,
    invoiceIntro: (number) => `这是已完工工程的账单 ${number}。`,
    invoiceIntroPartial: (number, paid) =>
      `这是账单 ${number} 的余款，此前收到的 ${paid} 已经扣除。谢谢您。`,
    amountDue: "应付金额",
    balanceDue: "待付余额",
    due: (date) => `付款期限 ${date}`,
    wasDue: (date) => `付款期限为 ${date}，已过期`,
    payCta: "在线付款",
    viewInvoiceCta: "查看您的账单",
    accepted: (methods) => `可接受的付款方式：${methods}。`,

    reminderIntro: (number, amount) =>
      `提醒您：账单 ${number} 还有 ${amount} 未付。`,
    reminderSubject: (amount, number) => `应付 ${amount} — 账单 ${number}`,
    paidSubject: (company, number, amount) =>
      `${company} 的收据 — 已付 ${amount}，账单 ${number}`,
    paidIntro: (number, amount) =>
      `账单 ${number} 的款项 ${amount} 已通过您授权的付款方式收取。您无需再做任何操作。`,
    amountPaid: "已付金额",
    viewReceiptCta: "查看您的账单",
    arrangePayment: "请与我们联系，安排付款事宜。",

    referencesIntro: () =>
      "这些是我们以前的客户，他们同意接听您的电话。您可以给其中任何一位打电话，问问我们在他们家里干活是什么样的。",
    beforeAfterIntro: () => "我们最近完成的几项工程。",
    financingHeading: "可以分期付款",
    financingTerms: (apr, months) => `分期条件：年化利率 ${apr}%，期限 ${months} 个月。`,
    financingOnQuote: "在报价单上查看分期付款详情",
    // Must read exactly as the approval page's button does — the email's
    // link and the page it lands on are the same control, and
    // scripts/check-quote-email-sections.mjs asserts the two strings are
    // identical. clientDocCopy's zh is canonical here: it says 分期方案,
    // and reserves 分期付款 for the Klarna/Affirm checkout button, which is
    // a different offer from the contractor's own rate-and-term financing.
    financingCta: "查看分期方案",

    orPaste: "或者把这个链接粘贴到浏览器里：",
    questions: (phone) =>
      phone
        ? `有问题吗？请回复这封邮件，或致电 ${phone}。`
        : "有问题吗？直接回复这封邮件就好。",

    visit: {
      // The row that names the service — "Consultation with Daniel" — now
      // that the headline and the subject name the MODE (lib/booking/
      // bookingModes.js). Blank until the letter has a mode to name.
      what: "服务内容",
      // 上门服务, not a bare 上门: the word lands inside "您与 X 的${service}已
      // 确认。", where a verb on its own would not read as a thing being
      // confirmed.
      serviceFallback: "上门服务",
      measureService: "现场估价",
      confirmedSubject: (service, company) => `已确认：与 ${company} 的${service}`,
      confirmedHeadline: "已为您安排好",
      confirmedIntro: (service, company) => `您与 ${company} 的${service}已确认。`,
      aboutQuote: (ref) => `关于您的报价单 ${ref}。`,
      aboutJob: (title) => `关于您的工程：${title}。`,
      aboutInvoice: (ref) => `关于您的账单 ${ref}。`,
      when: "时间",
      where: "地点",
      wasBookedFor: "原定时间",
      newTime: "新时间",
      previously: "原先",
      client: "客户",
      email: "邮箱",
      manageCta: "更改或取消这次上门",
      changeViaLink: "需要更改或取消吗？请用上面的链接——或者直接回复这封邮件。",
      changeViaReply: "需要更改或取消吗？直接回复这封邮件就好。",

      cancelledSubject: (service, company) => `已取消：与 ${company} 的${service}`,
      cancelledHeadline: "您的上门已取消",
      cancelledByYou: (service, company) => `按您的要求，您与 ${company} 的${service}已取消。`,
      cancelledByOffice: (service, company) => `${company} 不得不取消您的${service}，很抱歉临时有变。`,
      cancelledFootnoteByYou: "改变主意了？回复这封邮件，我们另约时间。",
      cancelledFootnoteByOffice: "回复这封邮件，我们另约时间。",
      feeRefunded: (amount) => `您支付的 ${amount} 上门费已退回原付款的银行卡。到账通常需要几个工作日。`,
      feeAlreadyRefunded: (amount) => `${amount} 的上门费此前已经退回。`,
      feeNotThroughSystem: (amount) => `${amount} 的上门费不是通过本系统收取的，因此不会自动退回——请回复这封邮件，我们来处理。`,
      feeNotReturned: (amount) => `${amount} 的上门费不会自动退回。如果您想谈谈这件事，请回复这封邮件。`,

      movedSubject: (service, company) => `已改期：与 ${company} 的${service}`,
      movedHeadline: "您的上门时间已改",
      movedByYou: (service, company) => `您与 ${company} 的${service}已改到新的时间。`,
      movedByOffice: (service, company) => `${company} 已把您的${service}改到新的时间。`,
      movedFootnote: "其他都没有变——您已经支付的上门费仍然算在这次预约上。",

      officeCancelledSubject: (client, when) => `已取消：${client} — ${when}`,
      officeCancelledHeadline: "有一个预约被取消了",
      officeCancelledIntro: (client, service) => `${client} 通过确认邮件里的链接取消了自己的${service}。`,
      officeFeeRefunded: (amount) => `按您的取消政策，${amount} 的上门费已自动退回。`,
      officeFeeNotRefunded: (amount) => `${amount} 的上门费并未退回。`,
      officeCancelledFootnote: "这个时段在您的日历上又空出来了。",
      officeMovedSubject: (client, when) => `已改期：${client} — 现为 ${when}`,
      officeMovedHeadline: "有一个预约改了时间",
      officeMovedIntro: (client, service) => `${client} 通过确认邮件里的链接把自己的${service}改了时间。`,
      officeMovedLine: "旧的时段又空出来了，新的时段已在您的日历上。",
      officeMovedFootnote: "已经支付的上门费顺延到新时间——没有收取也没有退回任何款项。",
    },
  },

  // ── Korean, polite ──────────────────────────────────────────────────────
  //
  // -습니다 / -세요 throughout, and a name is followed by 님 (`${name}님,
  // 안녕하세요.`) — Korean cannot open on a bare first name the way "Hi
  // Maureen," does, and the reader is a stranger on their own driveway. Same
  // register decision as `Sie`, `您` and `Lei` in the blocks around this one.
  //
  // An invoice is 청구서, NOT 세금계산서. 세금계산서 is the government tax
  // invoice issued through the national e-invoicing system; a painter's bill
  // called one promises a document the contractor is not issuing and in most
  // cases cannot issue. Same reasoning as 账单-not-发票 in zh above. 견적서 for
  // the quote, 영수증 for the receipt, 계약금 for the deposit, 변경 지시서 for a
  // change order, 미결제 잔액 for the balance due, 방문비 for the visit fee —
  // the words app/i18n/*/ko.js already uses, so the office and the client name
  // one thing once.
  //
  // ── Particles never touch a placeholder ────────────────────────────────
  //
  // The real constraint in Korean, and the one that would have shipped silently
  // wrong. 이/가, 을/를, 은/는 and (으)로 each have two forms chosen by the
  // sound that precedes them, and what precedes them here is a name, a quote
  // number or a money amount — "Q-1023" and "Q-1024" take different particles,
  // because the choice follows how the digits are read aloud. So no particle is
  // ever attached directly to an interpolated value: either the particle is one
  // of the invariant ones (에, 에서, 의, 까지), or a Korean noun sits between the
  // value and the particle — `${amount} 금액이`, `${paid} 금액을`,
  // `${phone} 번호로`, `${number} 견적서를`. 번호 in `questions` is there for
  // exactly that reason and not for emphasis.
  //
  // ── No plural, and nothing here needed collapsing ──────────────────────
  //
  // Korean has no grammatical number, so a one/many branch would be two
  // identical strings. This table happens to carry none to collapse (the
  // one in the file set is teamNoticeCopy's plansTitle); `financingTerms`'
  // "${months} months" is just `${months}개월`, which is already numberless.
  //
  // ── Why nameThenStop is not called below ───────────────────────────────
  //
  // Unlike Chinese, Korean does end a sentence on the Latin ".", so zh's
  // two-stops-of-two-scripts problem does not arise here. It is moot anyway:
  // Korean is verb-final, so the predicate always follows the company name and
  // no sentence below ends on it. Checked key by key, including the three the
  // other languages route through the helper — marketingFooter, accountLine and
  // visit.cancelledByOffice. Same call as de and pa, for a different reason.
  //
  // Adding this block is what offers Korean as an email language at all —
  // SUPPORTED_EMAIL_LANGUAGES is Object.keys(COPY). Intended; just be aware
  // the block's presence, not only its contents, is load-bearing.
  //
  // Careful plain translation, as the file header says of all of these — not
  // a native speaker's review.
  ko: {
    templateBlocks: {
      done: "완료",
      pending: "대기",
      stageQuote: "견적서",
      stageDeposit: "계약금 및 일정",
      stageInvoice: "청구서 및 일정",
      stageStart: "공사 시작",
      stageComplete: "공사 완료",
      thisCompany: "이 업체",
      marketingFooter: (company, a) => `${company} 고객님께 보내드리는 메일입니다. 마케팅 메일 수신을 원하지 않으시면 ${a("수신 거부")}하세요.`,
    },
    greeting: (name) => `${name}님, 안녕하세요.`,
    quoteIntro: () =>
      "저희에게 견적 기회를 주셔서 감사합니다. 상의하신 내용은 모두 아래 링크에 정리해 두었습니다.",
    followUpIntro: () =>
      "보내드린 견적서 관련해 다시 연락드립니다. 편하신 때에 언제든 확인하실 수 있습니다.",
    quoteSubject: (company, number) => `${company} 견적서 — ${number}`,
    followUpSubject: (company, number) =>
      `후속 안내: ${company} 견적서 ${number}`,
    leadFollowUpSubject: (company) => `문의하신 내용 관련 안내 — ${company}`,
    leadFollowUpIntro: () =>
      "문의하신 내용으로 연락드립니다. 지금도 방문해서 살펴보고 가격을 알려드릴 수 있습니다.",
    enquiryLabel: "문의",
    preQuoteVideoCta: "방문 전에 확인하세요",
    quoteCta: "견적서 확인 및 승인",
    addToOwnQuote: "이 금액을 직접 작성하시는 견적서에 추가 →",
    accountLine: (company) => `${company} 고객 계정: 견적서, 청구서, 문서를 한곳에서 확인하세요 →`,
    validUntil: (date) => `${date}까지 유효`,

    invoiceSubject: (company, number, amount) =>
      `${company} 청구서 ${number} — ${amount} 결제 요청`,
    invoiceIntro: (number) => `완료된 공사에 대한 청구서 ${number}입니다.`,
    invoiceIntroPartial: (number, paid) =>
      `청구서 ${number}의 잔액입니다. 이미 받은 ${paid} 금액을 차감했습니다. 감사합니다.`,
    amountDue: "청구 금액",
    balanceDue: "미결제 잔액",
    due: (date) => `납부 기한 ${date}`,
    wasDue: (date) => `납부 기한 ${date} · 기한 경과`,
    payCta: "온라인 결제",
    viewInvoiceCta: "청구서 확인",
    accepted: (methods) => `가능한 결제 수단: ${methods}.`,

    reminderIntro: (number, amount) =>
      `청구서 ${number}에 ${amount} 잔액이 남아 있다는 안내입니다.`,
    reminderSubject: (amount, number) => `${amount} 결제 요청 — 청구서 ${number}`,
    paidSubject: (company, number, amount) =>
      `${company} 영수증 — 청구서 ${number}, ${amount} 결제 완료`,
    paidIntro: (number, amount) =>
      `청구서 ${number}의 ${amount} 금액이 고객님께서 승인하신 결제 수단으로 수납되었습니다. 추가로 하실 일은 없습니다.`,
    amountPaid: "결제 금액",
    viewReceiptCta: "청구서 확인",
    arrangePayment: "결제 방법을 정하기 위해 저희에게 연락해 주세요.",

    referencesIntro: () =>
      "전화 통화에 동의해 주신 저희 기존 고객분들입니다. 누구에게든 전화해서 저희가 집에서 어떻게 일했는지 물어보세요.",
    beforeAfterIntro: () => "최근에 마무리한 공사 몇 건입니다.",
    financingHeading: "분할 납부 가능",
    financingTerms: (apr, months) => `제시 조건: 연이율 ${apr}%, ${months}개월.`,
    financingOnQuote: "견적서에서 분할 납부 조건 확인",
    // Same rule as the zh line above: identical to the approval page's
    // button, because they are one control. clientDocCopy's ko says
    // 할부 조건 보기 and keeps 분할 결제 for the Klarna/Affirm checkout —
    // the contractor's own rate-and-term offer is 할부, and this link goes
    // to that one.
    financingCta: "할부 조건 보기",

    orPaste: "또는 이 링크를 브라우저에 붙여 넣으세요:",
    questions: (phone) =>
      phone
        ? `문의 사항은 이 메일에 답장하시거나 ${phone} 번호로 전화 주세요.`
        : "문의 사항은 이 메일에 답장해 주세요.",

    visit: {
      // The row that names the service — "Consultation with Daniel" — now
      // that the headline and the subject name the MODE (lib/booking/
      // bookingModes.js). Blank until the letter has a mode to name.
      what: "서비스 내용",
      // A noun, not 방문하기: it lands inside "${company} ${service} 예약이
      // 확정되었습니다.", where a verb form would not read as a thing that can
      // be booked. Korean needs no "with" between the two — the bare sequence
      // "노스라인 방문 예약" is how it is said.
      serviceFallback: "방문",
      measureService: "현장 방문 견적",
      confirmedSubject: (service, company) => `확정: ${company} ${service}`,
      confirmedHeadline: "예약이 완료되었습니다",
      confirmedIntro: (service, company) => `${company} ${service} 예약이 확정되었습니다.`,
      aboutQuote: (ref) => `고객님의 견적 ${ref} 관련 건입니다.`,
      aboutJob: (title) => `${title} 공사 관련 건입니다.`,
      aboutInvoice: (ref) => `고객님의 청구서 ${ref} 관련 건입니다.`,
      when: "일시",
      where: "장소",
      wasBookedFor: "기존 예약 일시",
      newTime: "새 일시",
      previously: "기존",
      client: "고객",
      email: "이메일",
      manageCta: "방문 일정 변경 또는 취소",
      changeViaLink: "변경이나 취소가 필요하시면 위 링크를 이용해 주세요 — 이 메일에 답장하셔도 됩니다.",
      changeViaReply: "변경이나 취소가 필요하시면 이 메일에 답장해 주세요.",

      cancelledSubject: (service, company) => `취소: ${company} ${service}`,
      cancelledHeadline: "방문이 취소되었습니다",
      cancelledByYou: (service, company) => `요청하신 대로 ${company} ${service} 예약을 취소했습니다.`,
      cancelledByOffice: (service, company) => `${company} 측 사정으로 ${service} 예약을 취소하게 되었습니다. 일정이 바뀌어 죄송합니다.`,
      cancelledFootnoteByYou: "생각이 바뀌셨나요? 이 메일에 답장해 주시면 다른 시간을 잡아 드립니다.",
      cancelledFootnoteByOffice: "이 메일에 답장해 주시면 다른 시간을 잡아 드립니다.",
      feeRefunded: (amount) => `결제하신 ${amount} 방문비는 결제에 사용하신 카드로 환불했습니다. 카드사에 반영되기까지는 보통 영업일로 며칠이 걸립니다.`,
      feeAlreadyRefunded: (amount) => `${amount} 방문비는 이미 환불되었습니다.`,
      feeNotThroughSystem: (amount) => `${amount} 방문비는 이 시스템으로 받은 것이 아니어서 자동으로 환불되지 않습니다 — 이 메일에 답장해 주시면 처리해 드립니다.`,
      feeNotReturned: (amount) => `${amount} 방문비는 자동으로 환불되지 않습니다. 이 건에 대해 이야기하고 싶으시면 이 메일에 답장해 주세요.`,

      movedSubject: (service, company) => `일정 변경: ${company} ${service}`,
      movedHeadline: "방문 일정이 변경되었습니다",
      movedByYou: (service, company) => `${company} ${service} 예약이 새 일시로 변경되었습니다.`,
      movedByOffice: (service, company) => `${company}에서 ${service} 예약을 새 일시로 옮겼습니다.`,
      movedFootnote: "그 밖에 달라진 것은 없습니다 — 이미 결제하신 방문비는 이 예약에 그대로 적용됩니다.",

      // The office's own copy, only when the CLIENT made the change.
      officeCancelledSubject: (client, when) => `취소: ${client} — ${when}`,
      officeCancelledHeadline: "예약이 취소되었습니다",
      officeCancelledIntro: (client, service) => `${client}님이 확인 메일의 링크로 ${service} 예약을 취소했습니다.`,
      officeFeeRefunded: (amount) => `취소 정책에 따라 ${amount} 방문비가 자동으로 환불되었습니다.`,
      officeFeeNotRefunded: (amount) => `${amount} 방문비는 환불되지 않았습니다.`,
      officeCancelledFootnote: "해당 시간대는 캘린더에서 다시 비었습니다.",
      officeMovedSubject: (client, when) => `일정 변경: ${client} — 변경 후 ${when}`,
      officeMovedHeadline: "예약 일정이 변경되었습니다",
      officeMovedIntro: (client, service) => `${client}님이 확인 메일의 링크로 ${service} 예약 시간을 변경했습니다.`,
      officeMovedLine: "기존 시간대는 다시 비었고, 새 시간대가 캘린더에 들어갔습니다.",
      officeMovedFootnote: "이미 결제된 방문비는 새 일정으로 그대로 넘어갑니다 — 추가 청구나 환불은 없습니다.",
    },
  },

  // ── Italian, formal ─────────────────────────────────────────────────────
  //
  // `Lei` throughout in the prose. The buttons are infinitives rather than
  // imperatives, which is what fr and es do above and which sidesteps the
  // tu/Lei choice entirely — an over-familiar "Paga online" to a stranger is
  // the one register mistake a homeowner would actually notice.
  it: {
    templateBlocks: {
      done: "Completato",
      pending: "In attesa",
      stageQuote: "Preventivo",
      stageDeposit: "Acconto e pianificazione",
      stageInvoice: "Fattura e pianificazione",
      stageStart: "Inizio lavori",
      stageComplete: "Lavori completati",
      thisCompany: "questa azienda",
      marketingFooter: (company, a) => `Riceve questa email perché è cliente di ${nameThenStop(company)} ${a("Annulli l'iscrizione")} alle email promozionali.`,
    },
    greeting: (name) => `Buongiorno ${name},`,
    quoteIntro: () =>
      "Grazie per averci dato la possibilità di preparare un preventivo per il suo progetto. Tutto quello di cui abbiamo parlato si trova al link qui sotto.",
    followUpIntro: () =>
      "Un breve promemoria sul preventivo che le abbiamo inviato — resta disponibile da consultare quando preferisce.",
    quoteSubject: (company, number) => `Il suo preventivo di ${company} — ${number}`,
    followUpSubject: (company, number) =>
      `Promemoria: preventivo ${number} di ${company}`,
    leadFollowUpSubject: (company) => `Seguito della sua richiesta — ${company}`,
    leadFollowUpIntro: () =>
      "Un breve seguito della sua richiesta: saremmo ancora felici di passare a vedere il lavoro e darle un prezzo.",
    enquiryLabel: "Richiesta",
    preQuoteVideoCta: "Da guardare prima della visita",
    quoteCta: "Visualizzare e approvare il preventivo",
    addToOwnQuote: "Aggiungere questo prezzo al proprio preventivo →",
    accountLine: (company) => `Il suo account con ${company}: consulti preventivi, fatture e documenti →`,
    validUntil: (date) => `Valido fino al ${date}`,

    invoiceSubject: (company, number, amount) =>
      `Fattura ${number} di ${company} — ${amount} da pagare`,
    invoiceIntro: (number) =>
      `Ecco la fattura ${number} per i lavori eseguiti.`,
    invoiceIntroPartial: (number, paid) =>
      `Ecco il saldo della fattura ${number}, dopo i ${paid} già ricevuti. Grazie.`,
    amountDue: "Importo da pagare",
    balanceDue: "Saldo da pagare",
    due: (date) => `Scadenza ${date}`,
    wasDue: (date) => `Scaduta il ${date}`,
    payCta: "Pagare online",
    viewInvoiceCta: "Visualizzare la fattura",
    accepted: (methods) => `Metodi di pagamento accettati: ${methods}.`,

    reminderIntro: (number, amount) =>
      `Un promemoria: la fattura ${number} ha un saldo di ${amount}.`,
    reminderSubject: (amount, number) => `${amount} da pagare — fattura ${number}`,
    paidSubject: (company, number, amount) =>
      `Ricevuta di ${company} — ${amount} pagati, fattura ${number}`,
    paidIntro: (number, amount) =>
      `Sono stati incassati ${amount} per la fattura ${number}, con il metodo di pagamento che ha autorizzato. Non serve altro.`,
    amountPaid: "Importo pagato",
    viewReceiptCta: "Visualizzare la fattura",
    arrangePayment:
      "La preghiamo di contattarci per concordare il pagamento.",

    referencesIntro: () =>
      "Questi sono nostri clienti precedenti che hanno acconsentito a ricevere una telefonata. Chiami uno qualsiasi di loro e chieda com'è stato averci in casa.",
    beforeAfterIntro: () =>
      "Alcuni dei lavori che abbiamo concluso di recente.",
    financingHeading: "Finanziamento disponibile",
    financingTerms: (apr, months) => `Condizioni offerte: TAEG del ${apr}% su ${months} mesi.`,
    financingOnQuote: "Vedere i dettagli del finanziamento nel preventivo",
    financingCta: "Vedere le opzioni di finanziamento",

    orPaste: "Oppure copi questo link nel suo browser:",
    questions: (phone) =>
      phone
        ? `Domande? Risponda a questa email o chiami il ${phone}.`
        : "Domande? Risponda semplicemente a questa email.",

    visit: {
      // The row that names the service — "Consultation with Daniel" — now
      // that the headline and the subject name the MODE (lib/booking/
      // bookingModes.js). Blank until the letter has a mode to name.
      what: "Cosa",
      serviceFallback: "visita",
      measureService: "sopralluogo per il preventivo",
      confirmedSubject: (service, company) => `Confermato: ${service} con ${company}`,
      confirmedHeadline: "Il suo appuntamento è prenotato",
      confirmedIntro: (service, company) => `Il suo ${service} con ${company} è confermato.`,
      aboutQuote: (ref) => `Riguardo al suo preventivo ${ref}.`,
      aboutJob: (title) => `Riguardo al suo lavoro: ${title}.`,
      aboutInvoice: (ref) => `Riguardo alla sua fattura ${ref}.`,
      when: "Quando",
      where: "Dove",
      wasBookedFor: "Era prenotato per",
      newTime: "Nuovo orario",
      previously: "In precedenza",
      client: "Cliente",
      email: "Email",
      manageCta: "Modifica o annulla questa visita",
      changeViaLink: "Deve modificare o annullare? Usi il link qui sopra \u2014 oppure risponda semplicemente a questa email.",
      changeViaReply: "Deve modificare o annullare? Risponda semplicemente a questa email.",

      cancelledSubject: (service, company) => `Annullato: ${service} con ${company}`,
      cancelledHeadline: "La sua visita è annullata",
      cancelledByYou: (service, company) => `Il suo ${service} con ${company} è stato annullato, come richiesto.`,
      cancelledByOffice: (service, company) => `${company} ha dovuto annullare il suo ${service}. Ci scusiamo per il cambio di programma.`,
      cancelledFootnoteByYou: "Ha cambiato idea? Risponda a questa email e le troveremo un altro orario.",
      cancelledFootnoteByOffice: "Risponda a questa email e le troveremo un altro orario.",
      feeRefunded: (amount) => `Il costo della visita di ${amount} è stato rimborsato sulla carta usata per il pagamento. Di solito compare dopo qualche giorno lavorativo.`,
      feeAlreadyRefunded: (amount) => `Il costo della visita di ${amount} era già stato rimborsato.`,
      feeNotThroughSystem: (amount) => `Il costo della visita di ${amount} non è stato incassato tramite questo sistema, quindi non viene restituito automaticamente \u2014 risponda a questa email e sistemeremo tutto.`,
      feeNotReturned: (amount) => `Il costo della visita di ${amount} non viene restituito automaticamente. Risponda a questa email se desidera parlarne.`,

      movedSubject: (service, company) => `Spostato: ${service} con ${company}`,
      movedHeadline: "La sua visita è stata spostata",
      movedByYou: (service, company) => `Il suo ${service} con ${company} è ora prenotato per un nuovo orario.`,
      movedByOffice: (service, company) => `${company} ha spostato il suo ${service} a un nuovo orario.`,
      movedFootnote: "Nient\u2019altro è cambiato \u2014 l\u2019eventuale costo della visita già pagato resta valido per questa prenotazione.",

      officeCancelledSubject: (client, when) => `Annullato: ${client} \u2014 ${when}`,
      officeCancelledHeadline: "Una prenotazione è stata annullata",
      officeCancelledIntro: (client, service) => `${client} ha annullato il suo ${service} tramite il link nell\u2019email di conferma.`,
      officeFeeRefunded: (amount) => `Il costo della visita di ${amount} è stato rimborsato automaticamente, secondo la sua politica di cancellazione.`,
      officeFeeNotRefunded: (amount) => `Il costo della visita di ${amount} NON è stato rimborsato.`,
      officeCancelledFootnote: "L\u2019orario è di nuovo libero nel suo calendario.",
      officeMovedSubject: (client, when) => `Spostato: ${client} \u2014 ora ${when}`,
      officeMovedHeadline: "Una prenotazione è stata spostata",
      officeMovedIntro: (client, service) => `${client} ha spostato il suo ${service} tramite il link nell\u2019email di conferma.`,
      officeMovedLine: "Il vecchio orario è di nuovo libero e quello nuovo è nel suo calendario.",
      officeMovedFootnote: "L\u2019eventuale costo della visita già pagato viene mantenuto \u2014 nulla è stato addebitato o rimborsato.",
    },
  },
  ru: {
    templateBlocks: {
      done: "Выполнено",
      pending: "Ожидается",
      stageQuote: "Смета",
      stageDeposit: "Аванс и планирование",
      stageInvoice: "Счёт и планирование",
      stageStart: "Начало работ",
      stageComplete: "Работы завершены",
      thisCompany: "этой компании",
      marketingFooter: (company, a) => `Вы получили это письмо, потому что являетесь клиентом ${nameThenStop(company)} ${a("Отписаться")} от рекламных писем.`,
    },
    greeting: (name) => `Здравствуйте, ${name}!`,
    quoteIntro: () =>
      "Спасибо за возможность подготовить смету для вашего проекта. Всё, что мы обсуждали, доступно по ссылке ниже.",
    followUpIntro: () =>
      "Напоминаем о смете, которую мы вам отправили — она по-прежнему доступна для просмотра в удобное для вас время.",
    quoteSubject: (company, number) => `Ваша смета от ${company} — ${number}`,
    followUpSubject: (company, number) =>
      `Напоминание: смета ${number} от ${company}`,
    leadFollowUpSubject: (company) => `По вашей заявке — ${company}`,
    leadFollowUpIntro: () =>
      "Возвращаемся к вашей заявке — мы по-прежнему будем рады приехать, посмотреть и назвать цену.",
    enquiryLabel: "Заявка",
    preQuoteVideoCta: "Посмотрите перед визитом",
    quoteCta: "Посмотреть и утвердить смету",
    addToOwnQuote: "Добавить эту цену в свою смету →",
    accountLine: (company) => `Ваш личный кабинет в ${company}: сметы, счета и документы →`,
    validUntil: (date) => `Действительна до ${date}`,

    invoiceSubject: (company, number, amount) =>
      `Счёт ${number} от ${company} — к оплате ${amount}`,
    invoiceIntro: (number) => `Направляем счёт ${number} за выполненные работы.`,
    invoiceIntroPartial: (number, paid) =>
      `Направляем остаток по счёту ${number} после уже полученной оплаты ${paid}. Благодарим вас за неё.`,
    amountDue: "К оплате",
    balanceDue: "Остаток к оплате",
    due: (date) => `Срок оплаты: ${date}`,
    wasDue: (date) => `Срок оплаты истёк ${date}`,
    payCta: "Оплатить онлайн",
    viewInvoiceCta: "Посмотреть счёт",
    accepted: (methods) => `Принимаем: ${methods}.`,

    reminderIntro: (number, amount) =>
      `Напоминаем: остаток по счёту ${number} составляет ${amount}.`,
    reminderSubject: (amount, number) => `К оплате ${amount} — счёт ${number}`,
    paidSubject: (company, number, amount) =>
      `Квитанция от ${company} — оплачено ${amount}, счёт ${number}`,
    paidIntro: (number, amount) =>
      `По счёту ${number} списано ${amount} с помощью разрешённого вами способа оплаты. Больше ничего делать не нужно.`,
    amountPaid: "Оплачено",
    viewReceiptCta: "Посмотреть счёт",
    arrangePayment: "Пожалуйста, свяжитесь с нами, чтобы договориться об оплате.",

    referencesIntro: () =>
      "Это наши прежние клиенты, которые согласились ответить на звонок. Позвоните любому из них и спросите, каково было работать с нами.",
    beforeAfterIntro: () => "Несколько работ, которые мы недавно завершили.",
    financingHeading: "Доступно финансирование",
    financingTerms: (apr, months) => `Предлагаемые условия: годовая ставка ${apr}% на ${months} мес.`,
    financingOnQuote: "Посмотреть условия финансирования в смете",
    financingCta: "Посмотреть варианты финансирования",

    orPaste: "Или скопируйте эту ссылку в браузер:",
    questions: (phone) =>
      phone
        ? `Вопросы? Ответьте на это письмо или позвоните ${phone}.`
        : "Вопросы? Просто ответьте на это письмо.",

    visit: {
      // The row that names the service — "Consultation with Daniel" — now
      // that the headline and the subject name the MODE (lib/booking/
      // bookingModes.js). Blank until the letter has a mode to name.
      what: "Что",
      serviceFallback: "визит",
      measureService: "выезд для оценки",
      confirmedSubject: (service, company) => `Подтверждено: ${service} с ${company}`,
      confirmedHeadline: "Ваш визит забронирован",
      confirmedIntro: (service, company) => `Ваша запись на «${service}» с ${company} подтверждена.`,
      aboutQuote: (ref) => `По вашей смете ${ref}.`,
      aboutJob: (title) => `По вашему заказу: ${title}.`,
      aboutInvoice: (ref) => `По вашему счёту ${ref}.`,
      when: "Когда",
      where: "Где",
      wasBookedFor: "Было запланировано на",
      newTime: "Новое время",
      previously: "Ранее",
      client: "Клиент",
      email: "Эл. почта",
      manageCta: "Изменить или отменить этот визит",
      changeViaLink: "Нужно изменить или отменить? Воспользуйтесь ссылкой выше \u2014 или просто ответьте на это письмо.",
      changeViaReply: "Нужно изменить или отменить? Просто ответьте на это письмо.",

      cancelledSubject: (service, company) => `Отменено: ${service} с ${company}`,
      cancelledHeadline: "Ваш визит отменён",
      cancelledByYou: (service, company) => `Ваша запись на «${service}» с ${company} отменена по вашей просьбе.`,
      cancelledByOffice: (service, company) => `${company} вынуждены отменить вашу запись на «${service}». Извините за изменение планов.`,
      cancelledFootnoteByYou: "Передумали? Ответьте на это письмо, и мы подберём другое время.",
      cancelledFootnoteByOffice: "Ответьте на это письмо, и мы подберём другое время.",
      feeRefunded: (amount) => `Плата за визит в размере ${amount} возвращена на карту, с которой вы платили. Обычно средства поступают в течение нескольких рабочих дней.`,
      feeAlreadyRefunded: (amount) => `Плата за визит в размере ${amount} уже была возвращена.`,
      feeNotThroughSystem: (amount) => `Плата за визит в размере ${amount} была принята не через эту систему, поэтому не возвращается автоматически \u2014 ответьте на это письмо, и мы всё решим.`,
      feeNotReturned: (amount) => `Плата за визит в размере ${amount} не возвращается автоматически. Ответьте на это письмо, если хотите это обсудить.`,

      movedSubject: (service, company) => `Перенесено: ${service} с ${company}`,
      movedHeadline: "Ваш визит перенесён",
      movedByYou: (service, company) => `Ваша запись на «${service}» с ${company} перенесена на новое время.`,
      movedByOffice: (service, company) => `${company} назначили новое время для вашей записи на «${service}».`,
      movedFootnote: "Больше ничего не изменилось \u2014 уже внесённая плата за визит остаётся за этим бронированием.",

      officeCancelledSubject: (client, when) => `Отменено: ${client} \u2014 ${when}`,
      officeCancelledHeadline: "Бронирование отменено",
      officeCancelledIntro: (client, service) => `${client} отменил(а) запись на «${service}» по ссылке из письма-подтверждения.`,
      officeFeeRefunded: (amount) => `Плата за визит в размере ${amount} возвращена автоматически согласно вашей политике отмены.`,
      officeFeeNotRefunded: (amount) => `Плата за визит в размере ${amount} НЕ была возвращена.`,
      officeCancelledFootnote: "Это время снова свободно в вашем календаре.",
      officeMovedSubject: (client, when) => `Перенесено: ${client} \u2014 теперь ${when}`,
      officeMovedHeadline: "Бронирование перенесено",
      officeMovedIntro: (client, service) => `${client} перенёс(ла) запись на «${service}» по ссылке из письма-подтверждения.`,
      officeMovedLine: "Прежнее время снова свободно, а новое уже в вашем календаре.",
      officeMovedFootnote: "Уже внесённая плата за визит переносится \u2014 ничего не списано и не возвращено.",
    },
  },
};

export const SUPPORTED_EMAIL_LANGUAGES = Object.keys(COPY);

/** The raw table, for scripts/check-language-completeness.mjs. */
export const EMAIL_COPY = COPY;

/**
 * Copy for one language, falling back to English.
 *
 * Falls back rather than throwing: a language code we don't have yet must
 * produce a sendable English email, never a failed send. A client receiving
 * the wrong language is a papercut; a client receiving nothing is a lost job.
 */
export function emailCopy(language = "en") {
  // Per KEY, not per language. This used to return `COPY[language] || COPY.en`,
  // which is only a fallback for a language we have never heard of — a language
  // we DO have, missing one newly added key, returned an object where that key
  // was `undefined`, and the email rendered "undefined" at a client. Merging
  // over English means a new key works everywhere the moment it is added in one
  // place, in English, until somebody translates it.
  const dict = COPY[language];
  return dict ? { ...COPY.en, ...dict } : COPY.en;
}
