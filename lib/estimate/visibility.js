// lib/estimate/visibility.js
//
// How much of an instant estimate a homeowner is allowed to see.
//
// ══ Why this is a per-trade choice, not a global one ═══════════════════════
//
// The owner picks. A cabinet shop with tidy per-unit maths is happy to flash a
// range on the screen ("$4,200–$5,500") because it converts. A GC whose jobs
// vary ten-fold refuses to, because a number a stranger screenshots is a number
// they'll be held to. FieldQuo can't decide that for them, so it's a setting on
// each enabled trade — and the default is the cautious one.
//
// ══ The server always computes; the PUBLIC only sometimes sees ═════════════
//
// This is the reconciliation with the non-negotiable that public endpoints
// never leak prices. The estimate IS computed server-side either way — it has
// to be, to build the draft quote a human reviews. What this file decides is
// what crosses back to the browser. "gated" means the homeowner gets a
// confirmation and a callback promise, never a figure. The rate card is never
// exposed in EITHER mode; only the finished range, and only when the owner
// chose to show it.
//
// Pure. Feed it a mode and an estimate; it returns what's safe to send.

/** The three modes, and the label the settings screen shows. */
export const ESTIMATE_VISIBILITY = {
  gated: {
    key: "gated",
    label: "Don't show a price",
    hint: "The homeowner submits and we tell them a quote is on the way. No number is shown.",
  },
  after_submit: {
    key: "after_submit",
    label: "Show the range after they submit",
    hint: "The homeowner fills in the form to unlock their range. You get their details whether or not the number suits them — the usual pick.",
  },
  range: {
    key: "range",
    label: "Show an estimated range straight away",
    hint: "The range appears as soon as we can measure, before they leave any details. Only for trades you can price sight-unseen — and expect people to read the number and leave.",
  },
};

// Cautious by default: a company opts INTO showing a number, it's never the
// thing that happens because nobody touched the setting.
export const DEFAULT_VISIBILITY = "gated";

/**
 * The mode for a trade, from its saved instant-quote config.
 *
 * Anything unrecognised (an old config, a typo, a missing key) resolves to the
 * cautious default rather than accidentally revealing a price the owner never
 * agreed to show.
 */
export function visibilityFor(config) {
  const v = config && typeof config === "object" ? config.estimateVisibility : null;
  return ESTIMATE_VISIBILITY[v] ? v : DEFAULT_VISIBILITY;
}

/**
 * Collapse a mode plus WHERE WE ARE IN THE FLOW down to what publicEstimate
 * understands.
 *
 * ══ Why the stage is resolved here and not inside publicEstimate ═══════════
 *
 * "after_submit" is the only mode whose answer depends on the moment it's
 * asked: hide before the homeowner leaves their details, show after. That could
 * have been a `stage` argument on publicEstimate with a default — and a default
 * is exactly the wrong shape for it. Default to "confirmed" and the public
 * /measure endpoint leaks the figure the mode exists to withhold, silently, for
 * every caller that forgets the argument. Default to "prompt" and the
 * confirmation email quietly stops showing a range the owner did choose to
 * show.
 *
 * So there is no default: a caller states which side of the submit it is on,
 * and gets back a mode with no ambiguity left in it. Nothing here can be
 * answered wrong by omission — only by writing the wrong word, which is
 * visible in the diff.
 *
 * @param mode   "gated" | "after_submit" | "range"
 * @param stage  "prompt"    — before contact details exist (the public form)
 *               "confirmed" — after they've submitted (result screen, email)
 * @returns "gated" | "range"
 */
export function effectiveVisibility(mode, stage) {
  const v = ESTIMATE_VISIBILITY[mode] ? mode : DEFAULT_VISIBILITY;
  if (v !== "after_submit") return v;
  return stage === "confirmed" ? "range" : "gated";
}

/**
 * What the browser is allowed to receive.
 *
 * Takes a RESOLVED mode — pass "after_submit" here and it is treated as gated,
 * because a figure withheld by mistake is recoverable and one revealed by
 * mistake is not. Callers run effectiveVisibility() first.
 *
 * @param estimate  { low, high } computed server-side (or null if it couldn't
 *                  be computed — a trade with no rates, missing measurements)
 * @param mode      "gated" | "range"
 * @returns {{ show: boolean, low?: number, high?: number, reason?: string }}
 *          On "range" with a real estimate: the numbers. Otherwise: show=false,
 *          and NEVER a partial or leaked figure.
 */
export function publicEstimate(estimate, mode) {
  const v = ESTIMATE_VISIBILITY[mode] ? mode : DEFAULT_VISIBILITY;

  if (v !== "range") {
    return { show: false, reason: "gated" };
  }

  // "range" was chosen, but there's nothing valid to show — a trade with no
  // rates, or a measurement that didn't resolve. Fall back to gated rather than
  // flashing "$0" or "$NaN – $undefined" at a homeowner.
  const low = Number(estimate?.low);
  const high = Number(estimate?.high);
  if (!Number.isFinite(low) || !Number.isFinite(high) || low <= 0 || high < low) {
    return { show: false, reason: "no_estimate" };
  }

  // `minimumApplied` rides along because it explains the number rather than
  // adding to it: it is why one door and twenty doors can quote the same. A
  // boolean only — the floor itself is a rate and stays on the server.
  return {
    show: true,
    low: Math.round(low),
    high: Math.round(high),
    minimumApplied: Boolean(estimate?.minimumApplied),
  };
}

/**
 * A homeowner-facing sentence for the gated case, so the UI never just goes
 * blank. Language-aware because the whole client surface is.
 *
 * ── Why there are two stages ────────────────────────────────────────────────
 *
 * The same sentence was used in both halves of the instant-quote flow, and it
 * only fits one of them. Mid-flow — the homeowner has measured but not yet left
 * their name — "we'll be in touch shortly" is a promise to nobody, and it reads
 * as if the estimate silently failed. That is exactly what the owner reported:
 * a bare confirmation where a price should have been.
 *
 *   "prompt"    before contact details: say the price isn't shown here, and ask.
 *   "confirmed" after they've submitted: name the ABSENCE of the figure.
 *
 * The confirmed line deliberately doesn't repeat "we'll be in touch" — the
 * confirmation screen says that already, and a second copy of it left the empty
 * space where a price should be still unexplained. It sits where the range
 * would have been, so it has to answer the question that space raises.
 *
 * Neither ever contains a figure — that's publicEstimate's job, and it says no.
 */
/**
 * The two lines shown over the locked estimate in "after_submit" mode.
 *
 * Deliberately NOT gatedMessage(): that one says "we don't show prices online
 * for this service", which in this mode is a lie — the price is shown, thirty
 * seconds later. A homeowner told there's no number stops filling in the form,
 * which is the opposite of what the mode is for. This says what unlocks it.
 */
export function lockedEstimateMessage(language = "en") {
  const code = String(language || "en").slice(0, 2);
  const words = {
    en: {
      title: "Submit to reveal your estimate",
      body: "Fill in the form — your price range appears here instantly and lands in your inbox.",
    },
    fr: {
      title: "Soumettez pour voir votre estimation",
      body: "Remplissez le formulaire — votre fourchette de prix s’affiche ici immédiatement et vous est envoyée par courriel.",
    },
    es: {
      title: "Envíe el formulario para ver su estimación",
      body: "Complete el formulario — su rango de precio aparece aquí al instante y le llega por correo.",
    },
    // The five below were written for the lead funnel, which is drawn in the
    // company's language and so can be in any of the eight client languages
    // (lib/i18n/funnelCopy.js). Since 2026-10-03 the instant-quote page can
    // be read in all eight too, and reads them from here.
    uk: {
      title: "Надішліть форму, щоб побачити оцінку",
      body: "Заповніть форму — діапазон ціни одразу з'явиться тут і надійде вам на пошту.",
    },
    pa: {
      title: "ਆਪਣਾ ਅਨੁਮਾਨ ਵੇਖਣ ਲਈ ਫਾਰਮ ਭੇਜੋ",
      body: "ਫਾਰਮ ਭਰੋ — ਤੁਹਾਡੀ ਕੀਮਤ ਦੀ ਰੇਂਜ ਤੁਰੰਤ ਇੱਥੇ ਦਿਖਾਈ ਦੇਵੇਗੀ ਅਤੇ ਤੁਹਾਡੀ ਈਮੇਲ ਵਿੱਚ ਵੀ ਆਵੇਗੀ।",
    },
    tl: {
      title: "Ipadala po ang form para makita ang inyong estimate",
      body: "Punan po ang form — lalabas agad dito ang saklaw ng presyo ninyo at ipapadala rin sa inbox ninyo.",
    },
    de: {
      title: "Absenden, um Ihre Schätzung zu sehen",
      body: "Füllen Sie das Formular aus – Ihre Preisspanne erscheint sofort hier und kommt auch per E-Mail.",
    },
    it: {
      title: "Invii il modulo per vedere la sua stima",
      body: "Compili il modulo: la sua fascia di prezzo compare subito qui e le arriva anche via email.",
    },
    // zh and ko were missed when those two were enabled: both are client
    // languages, so the funnel and the instant-quote page can be drawn in
    // them, and without a block here a Chinese- or Korean-reading homeowner
    // got this one panel in English on an otherwise translated page.
    zh: {
      title: "提交后即可查看您的估价",
      body: "填写表单 — 您的价格区间会立即显示在这里，同时发送到您的邮箱。",
    },
    ko: {
      title: "제출하시면 견적을 확인하실 수 있습니다",
      body: "양식을 작성해 주시면 가격 범위가 바로 여기에 표시되고 이메일로도 전송됩니다.",
    },
    ru: {
      title: "Отправьте форму, чтобы увидеть оценку",
      body: "Заполните форму — диапазон цены сразу появится здесь и придёт вам на почту.",
    },
  };
  return {
    ...(words[code] || words.en),
    // The blurred stand-in. A LITERAL placeholder, never the real figure with a
    // CSS blur over it: a blur is a filter, not a secret, and anyone who opens
    // devtools reads the number the owner chose to withhold. The real low/high
    // are not sent to the browser at this stage at all — see the measure route.
    placeholder: "$X,XXX – $X,XXX",
  };
}

export function gatedMessage(language = "en", stage = "confirmed") {
  const code = String(language || "en").slice(0, 2);
  const words = {
    en: {
      prompt: "We don't show prices online for this service. Leave your details and we'll confirm your price shortly.",
      confirmed: "No price is shown here — we review every job and send your quote ourselves.",
    },
    fr: {
      prompt: "Nous ne publions pas nos prix en ligne pour ce service. Laissez-nous vos coordonnées et nous confirmerons votre prix sous peu.",
      confirmed: "Aucun prix n'est affiché ici : nous examinons chaque projet et vous envoyons votre soumission nous-mêmes.",
    },
    es: {
      prompt: "No publicamos precios en línea para este servicio. Déjenos sus datos y confirmaremos su precio en breve.",
      confirmed: "Aquí no se muestra ningún precio: revisamos cada trabajo y le enviamos su presupuesto nosotros mismos.",
    },
    // Same reason as lockedEstimateMessage's five: the funnel runs in any of
    // the eight, and so does the confirmation email this also words.
    uk: {
      prompt: "Ми не публікуємо ціни на цю послугу онлайн. Залиште свої контакти, і ми невдовзі підтвердимо вашу ціну.",
      confirmed: "Ціна тут не показується — ми переглядаємо кожну роботу й самі надсилаємо вам кошторис.",
    },
    pa: {
      prompt: "ਅਸੀਂ ਇਸ ਸੇਵਾ ਲਈ ਕੀਮਤਾਂ ਆਨਲਾਈਨ ਨਹੀਂ ਦਿਖਾਉਂਦੇ। ਆਪਣੇ ਵੇਰਵੇ ਛੱਡੋ ਅਤੇ ਅਸੀਂ ਜਲਦੀ ਹੀ ਤੁਹਾਡੀ ਕੀਮਤ ਦੀ ਪੁਸ਼ਟੀ ਕਰਾਂਗੇ।",
      confirmed: "ਇੱਥੇ ਕੋਈ ਕੀਮਤ ਨਹੀਂ ਦਿਖਾਈ ਜਾਂਦੀ — ਅਸੀਂ ਹਰ ਕੰਮ ਦੀ ਸਮੀਖਿਆ ਕਰਦੇ ਹਾਂ ਅਤੇ ਤੁਹਾਡਾ ਕੋਟ ਖੁਦ ਭੇਜਦੇ ਹਾਂ।",
    },
    tl: {
      prompt: "Hindi po namin ipinapakita online ang presyo para sa serbisyong ito. Iwan po ang inyong detalye at kukumpirmahin namin agad ang presyo ninyo.",
      confirmed: "Walang presyong ipinapakita rito — sinusuri namin ang bawat trabaho at kami mismo ang magpapadala ng quote ninyo.",
    },
    de: {
      prompt: "Für diese Leistung veröffentlichen wir keine Preise online. Hinterlassen Sie Ihre Angaben, und wir bestätigen Ihnen Ihren Preis in Kürze.",
      confirmed: "Hier wird kein Preis angezeigt – wir prüfen jeden Auftrag und senden Ihnen Ihr Angebot selbst.",
    },
    it: {
      prompt: "Per questo servizio non pubblichiamo i prezzi online. Ci lasci i suoi dati e le confermeremo il prezzo a breve.",
      confirmed: "Qui non viene mostrato alcun prezzo: esaminiamo ogni lavoro e le inviamo noi il preventivo.",
    },
    // zh and ko were missed when those two were enabled: both are client
    // languages, so the funnel and the instant-quote page can be drawn in
    // them, and without a block here a Chinese- or Korean-reading homeowner
    // got this one panel in English on an otherwise translated page.
    zh: {
      prompt: "这项服务我们不在网上公布价格。请留下您的联系方式，我们会尽快向您确认价格。",
      confirmed: "这里不显示价格 — 我们会逐一查看每个工程，再由我们亲自把报价单发给您。",
    },
    ko: {
      prompt: "이 서비스는 온라인에 가격을 공개하지 않습니다. 연락처를 남겨 주시면 곧 가격을 확인해 드리겠습니다.",
      confirmed: "여기에는 가격이 표시되지 않습니다 — 저희가 모든 작업을 검토한 뒤 직접 견적서를 보내 드립니다.",
    },
    ru: {
      prompt: "Мы не публикуем цены на эту услугу в интернете. Оставьте свои контакты, и мы вскоре подтвердим вашу цену.",
      confirmed: "Цена здесь не показывается — мы изучаем каждый заказ и сами отправляем вам смету.",
    },
  };
  const t = words[code] || words.en;
  return stage === "prompt" ? t.prompt : t.confirmed;
}
