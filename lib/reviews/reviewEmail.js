// lib/reviews/reviewEmail.js
//
// The "how did we do?" email.
//
// ══ It is from the contractor, not from us ═════════════════════════════════
//
// Same rule as every other client-facing surface: the homeowner sees their
// painter's logo, their painter's colour, their painter's name in the From
// line. Nothing here says FieldQuo. The review it earns belongs to the
// contractor and so does the email that asked for it.
//
// ══ Short on purpose ═══════════════════════════════════════════════════════
//
// One sentence of thanks, one button. Every extra paragraph is a chance to
// close the tab. This is the one email in the product where brevity IS the
// feature — a long, well-designed review request performs worse than a short
// plain one, because the ask stops looking like a favour and starts looking
// like marketing.
//
// ══ The satisfaction survey rides this same email ══════════════════════════
//
// AGENTS.md's "do not build a second mailing system" ruled out a separate
// cron/template for "rate us 1–5". Five small links are added below the
// thank-you line instead — same send, same once-only claim
// (Job.reviewRequestedAt in app/api/cron/review-requests/route.js), same
// unsubscribe footer. Each number is a plain GET to /survey/[token]?score=N,
// and — same reasoning as the unsubscribe link — that GET writes NOTHING; it
// only pre-selects a number on the page. An email link-scanner pre-fetching
// every href in a delivered message must not be able to cast a vote on a
// homeowner's behalf, so the actual write happens only on a POST from that
// page, after the client presses the page's own Send button.
import { resolveTheme, escapeHtml, escapeAttr, safeUrl } from "@/lib/email/emailTheme";
import { documentTheme, fillPair, neutralPair } from "@/lib/documents/theme";
import { unsubscribeFooterHtml } from "@/lib/marketing/unsubscribe";
import { surveyCopy, MIN_SCORE, MAX_SCORE } from "@/lib/reviews/satisfaction";
import { surveyUrlWithScore } from "@/lib/reviews/satisfactionTokens";
import { scanSentence } from "@/lib/reviews/reviewQrCopy";
import { nameThenStop } from "@/lib/i18n/companyName";

/**
 * Copy, per language.
 *
 * Written out rather than machine-translated at send time, for the same reason
 * documents are: a contractor should be able to read exactly what their
 * customers receive. `{name}` and `{company}` are the only substitutions.
 */
const COPY = {
  en: {
    subject: (company) => `How did we do? — ${company}`,
    greeting: (name) => (name ? `Hi ${name},` : "Hi,"),
    body: (company) =>
      `Thanks for having ${company} out. If we did a good job, a quick review would mean a lot — it's the main way people find us.`,
    button: "Leave a review",
    takes: "Takes about a minute.",
    problem: (company) =>
      `And if something wasn't right, reply to this email instead and ${company} will put it straight.`,
  },
  fr: {
    subject: (company) => `Comment avons-nous fait? — ${company}`,
    greeting: (name) => (name ? `Bonjour ${name},` : "Bonjour,"),
    body: (company) =>
      `Merci d'avoir fait appel à ${nameThenStop(company)} Si vous êtes satisfait du travail, un court avis nous aiderait beaucoup — c'est surtout comme ça qu'on nous trouve.`,
    button: "Laisser un avis",
    takes: "Ça prend environ une minute.",
    problem: (company) =>
      `Et si quelque chose n'allait pas, répondez plutôt à ce courriel et ${company} y verra.`,
  },
  es: {
    subject: (company) => `¿Qué tal lo hicimos? — ${company}`,
    greeting: (name) => (name ? `Hola ${name},` : "Hola,"),
    body: (company) =>
      `Gracias por contar con ${nameThenStop(company)} Si el trabajo quedó bien, una reseña breve nos ayudaría mucho — es la forma principal en que la gente nos encuentra.`,
    button: "Dejar una reseña",
    takes: "Toma alrededor de un minuto.",
    problem: (company) =>
      `Y si algo no quedó bien, responde a este correo y ${company} lo arreglará.`,
  },
  uk: {
    subject: (company) => `Як ми впоралися? — ${company}`,
    greeting: (name) => (name ? `Вітаємо, ${name}!` : "Вітаємо!"),
    body: (company) =>
      `Дякуємо, що звернулися до ${nameThenStop(company)} Якщо ви задоволені роботою, короткий відгук дуже допоможе — саме так нас знаходять люди.`,
    button: "Залишити відгук",
    takes: "Це займе близько хвилини.",
    problem: (company) =>
      `А якщо щось було не так, просто відповідайте на цей лист — ${company} усе виправить.`,
  },
  pa: {
    subject: (company) => `ਸਾਡਾ ਕੰਮ ਕਿਵੇਂ ਰਿਹਾ? — ${company}`,
    greeting: (name) => (name ? `ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ${name},` : "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ,"),
    body: (company) =>
      `${company} ਨੂੰ ਬੁਲਾਉਣ ਲਈ ਧੰਨਵਾਦ। ਜੇ ਕੰਮ ਵਧੀਆ ਹੋਇਆ, ਤਾਂ ਇੱਕ ਛੋਟਾ ਜਿਹਾ ਰਿਵਿਊ ਸਾਡੇ ਲਈ ਬਹੁਤ ਮਾਅਨੇ ਰੱਖੇਗਾ — ਲੋਕ ਸਾਨੂੰ ਇਸੇ ਤਰ੍ਹਾਂ ਲੱਭਦੇ ਹਨ।`,
    button: "ਰਿਵਿਊ ਦਿਓ",
    takes: "ਲਗਭਗ ਇੱਕ ਮਿੰਟ ਲੱਗਦਾ ਹੈ।",
    problem: (company) =>
      `ਅਤੇ ਜੇ ਕੁਝ ਠੀਕ ਨਹੀਂ ਸੀ, ਤਾਂ ਇਸ ਈਮੇਲ ਦਾ ਜਵਾਬ ਦਿਓ ਅਤੇ ${company} ਇਸਨੂੰ ਠੀਕ ਕਰੇਗਾ।`,
  },
  tl: {
    subject: (company) => `Kumusta ang trabaho namin? — ${company}`,
    greeting: (name) => (name ? `Hi ${name},` : "Hi,"),
    body: (company) =>
      `Salamat sa pagkuha sa ${nameThenStop(company)} Kung maganda ang naging trabaho, malaking tulong ang isang maikling review — ito ang pangunahing paraan para mahanap kami ng mga tao.`,
    button: "Mag-iwan ng review",
    takes: "Mga isang minuto lang.",
    problem: (company) =>
      `At kung may hindi tama, mag-reply na lang sa email na ito at aayusin ito ng ${nameThenStop(company)}`,
  },
  de: {
    subject: (company) => `Wie war unsere Arbeit? — ${company}`,
    greeting: (name) => (name ? `Hallo ${name},` : "Hallo,"),
    body: (company) =>
      `Danke, dass Sie ${company} beauftragt haben. Wenn die Arbeit gut war, würde uns eine kurze Bewertung sehr helfen — so finden uns die meisten Leute.`,
    button: "Bewertung schreiben",
    takes: "Dauert etwa eine Minute.",
    problem: (company) =>
      `Und falls etwas nicht in Ordnung war, antworten Sie einfach auf diese E-Mail — ${company} kümmert sich darum.`,
  },
  // ── Chinese, Simplified (zh-Hans) ────────────────────────────────────────
  //
  // 您 throughout, never 你 — the same homeowner the zh blocks in
  // lib/i18n/emailCopy.js and lib/i18n/clientAlertCopy.js address, and the
  // same reason de and it use Sie/Lei here. 评价 is the review, as in
  // lib/reviews/reviewQrCopy.js, so the email, the QR caption beside its
  // button and the portal's pill all say one word.
  //
  // The company name never ends a sentence in this block, so nameThenStop is
  // not called: it appends a Latin ".", and "Acme Inc." followed by 。 would
  // print two stops in two scripts. Chinese word order lets the name sit
  // mid-clause anyway (the shape de and pa already use above), and each
  // sentence supplies its own 。 — the decision written up at length in the zh
  // header of lib/i18n/emailCopy.js.
  //
  // `subject` deliberately does not reuse satisfaction.js's survey prompt
  // (我们做得怎么样？), which appears a few lines below it in the same email;
  // 这次工程做得怎么样 asks about the job, the chips ask about us.
  //
  // Careful plain translation, not a native speaker's review.
  zh: {
    subject: (company) => `这次工程做得怎么样？— ${company}`,
    greeting: (name) => (name ? `${name}，您好：` : "您好："),
    body: (company) =>
      `谢谢您这次请 ${company} 来做这项工程。如果您觉得我们做得不错，花一点时间写条评价会对我们帮助很大——客户大多是这样找到我们的。`,
    button: "留下评价",
    takes: "大概一分钟就够了。",
    problem: (company) =>
      `如果有哪里不合您的意，请直接回复这封邮件，${company} 会来处理好。`,
  },
  // ── Korean, offered 2026-12-07 ───────────────────────────────────────────
  //
  // 리뷰 is the word, matching lib/reviews/reviewQrCopy.js's ko leaveReview
  // and lib/links/labels.js's ko review, so the email button, the QR caption
  // printed beside it and the bio-link row all say 리뷰 남기기. Polite
  // -습니다 / -주세요 throughout, and no pronoun for the reader: Korean drops
  // it, and 고객님 in every clause would read as a form letter.
  //
  // ── Only INVARIANT postpositions may touch ${company} ───────────────────
  //
  // This is the word-order trap in this file, and it is worse than Chinese's.
  // Korean marks a noun's role with a postposition glued to it, and the common
  // ones come in two shapes chosen by whether the preceding word ends in a
  // consonant: 은/는, 이/가, 을/를. The company name is arbitrary — "Acme",
  // "TrueFinish Cabinets Inc.", 한빛도장 — so ANY of those after ${company}
  // would be wrong roughly half the time, in the From line's own name. So
  // every ${company} here carries 에 or 에서, which do not inflect.
  //
  // nameThenStop is deliberately not called, the same decision the zh block
  // above records: it appends a Latin ".", and a Korean sentence closes on
  // 다. or 요. — "Acme Inc." followed by 니다. would print two stops. Korean
  // is verb-final anyway, so the name sits mid-clause with its postposition
  // and the sentence supplies its own stop.
  //
  // `subject` deliberately avoids satisfaction.js's ko survey prompt
  // (저희 작업은 어떠셨나요?), which sits a few lines below it in this same
  // email: the subject asks whether the JOB pleased them (이번 공사), the
  // chips ask how WE did. Same split as zh, and here it is not a nicety —
  // 작업은 어떠셨나요? twice in one message reads as a mail merge misfiring.
  //
  // Careful plain translation, not a native speaker's review.
  ko: {
    subject: (company) => `이번 공사는 마음에 드셨나요? — ${company}`,
    greeting: (name) => (name ? `${name}님, 안녕하세요.` : "안녕하세요."),
    body: (company) =>
      `이번 공사를 ${company}에 맡겨 주셔서 감사합니다. 작업이 만족스러우셨다면 짧은 리뷰를 남겨 주시면 큰 도움이 됩니다 — 사람들이 저희를 찾는 가장 큰 경로입니다.`,
    button: "리뷰 남기기",
    takes: "1분 정도면 됩니다.",
    problem: (company) =>
      `그리고 혹시 잘못된 부분이 있었다면, 리뷰 대신 이 이메일에 답장해 주세요. ${company}에서 바로잡아 드립니다.`,
  },
  it: {
    subject: (company) => `Com'è andato il lavoro? — ${company}`,
    greeting: (name) => (name ? `Ciao ${name},` : "Ciao,"),
    body: (company) =>
      `Grazie per aver scelto ${nameThenStop(company)} Se il lavoro è andato bene, una breve recensione ci aiuterebbe molto — è il modo principale in cui le persone ci trovano.`,
    button: "Lascia una recensione",
    takes: "Ci vuole circa un minuto.",
    problem: (company) =>
      `E se qualcosa non è andato bene, rispondi a questa email e ${company} sistemerà tutto.`,
  },
  ru: {
    subject: (company) => `Как мы справились? — ${company}`,
    greeting: (name) => (name ? `Здравствуйте, ${name}!` : "Здравствуйте!"),
    body: (company) =>
      `Спасибо, что обратились в ${nameThenStop(company)} Если работа вам понравилась, короткий отзыв очень поможет — именно так нас чаще всего находят.`,
    button: "Оставить отзыв",
    takes: "Это займёт около минуты.",
    problem: (company) =>
      `А если что-то оказалось не так, просто ответьте на это письмо — ${company} всё исправит.`,
  },
};

export const REVIEW_EMAIL_LANGUAGES = Object.keys(COPY);

export function reviewCopy(language) {
  return COPY[language] || COPY.en;
}

/**
 * Build the email.
 *
 * @param unsubscribeToken  MarketingSubscriber.unsubscribeToken for this
 *        (company, client email) pair — the caller (cron/review-requests)
 *        calls ensureSubscriber() first so one always exists. This is a
 *        COMMERCIAL message under CASL (see lib/marketing/unsubscribe.js's
 *        classification note): asking a past customer to publicly promote
 *        the business is outreach on the business's behalf, not a message
 *        needed to complete something already in motion. Required in
 *        practice — every real caller passes it — but not enforced here with
 *        a throw, so a template-preview caller can still render one without
 *        wiring a token.
 * @param surveyToken  SatisfactionResponse.token for this job, minted by the
 *        cron alongside the send. Optional: a caller previewing the review
 *        email in isolation (or a company that predates this feature's
 *        rollout window) still gets a valid email with no rating row, rather
 *        than a broken one — same "don't render what you can't finish"
 *        discipline as everything else in this file.
 * @param request  forwarded to unsubscribeUrl()/surveyUrlWithScore() so every
 *        link uses this deployment's own origin rather than a build-time
 *        constant.
 * @param qrPngUrl  the hosted PNG of the review QR (/r/<token>/qr.png, see
 *        lib/reviews/qrToken.js) — rendered beside the button so a customer
 *        reading on a laptop can point their phone at the screen. A mail
 *        client that blocks images shows the alt text; the button still
 *        works. Optional: a preview without a token renders no QR.
 * @returns {{ subject: string, html: string }}
 */
export function buildReviewEmail({
  company = {},
  client = {},
  language = "en",
  unsubscribeToken,
  surveyToken,
  request,
  qrPngUrl = null,
}) {
  const t = reviewCopy(language);
  const sc = surveyCopy(language);
  const theme = resolveTheme(company);
  const companyName = company.name || "us";

  // safeUrl before it reaches an href, even though shouldRequestReview already
  // validated the protocol. Two gates because this one is the last thing before
  // a link goes out under someone else's brand, and the cost of being wrong is
  // the contractor's reputation rather than ours.
  const url = safeUrl(company.reviewUrl);
  if (!url) return null;

  // ── The button's colours come from fillPair, not from emailTheme ─────────
  //
  // emailTheme's `contrastText` is a luminance THRESHOLD: over 0.55 use dark
  // ink, under it use white. That's the naive rule AGENTS.md warns about, and
  // measuring it proves the warning — mid grey lands at 3.95:1, hot pink at
  // 3.64, safety orange at 2.94. All three fail 4.5:1, and no choice of
  // foreground fixes them, because a mid-tone is roughly equidistant from
  // black and white.
  //
  // fillPair handles exactly that case by moving the FILL in small steps until
  // the pair measures 4.5:1, so the button stays recognisably their colour
  // instead of being replaced. A washed-out button is not a cosmetic problem
  // here: this email is one sentence and one button, and if the button is
  // invisible the email does nothing at all.
  const docTheme = documentTheme(company);
  const { bg: fill, fg: ink } = fillPair(docTheme);

  // Grey, not brand-coloured: five identical chips in the company's accent
  // would read as five more buttons on a page that already has one, and
  // neutralPair is the pairing this codebase already uses for a badge that
  // must stay legible regardless of brand colour (see lib/documents/theme.js).
  const { bg: chipBg, fg: chipFg } = neutralPair(docTheme);

  // Already run through safeUrl by resolveTheme.
  const logo = theme.logoUrl;

  // Absent only for the pre-rollout/preview case documented on buildReviewEmail
  // above. Five links, each a plain GET carrying the chosen number — see the
  // file header for why the GET itself must not be the thing that records it.
  //
  // escapeAttr, not just safeUrl, on the href — safeUrl only checks the
  // PROTOCOL prefix, so it alone would let a token containing `"` break out of
  // the attribute. In practice newSurveyToken() only ever emits base64url
  // characters, so this is defence-in-depth rather than a reachable bug, but
  // it is the rule lib/email/emailTheme.js's own header states ("escapeAttr
  // for anything landing inside a quoted attribute") and this href is exactly
  // that.
  const ratingRow = surveyToken
    ? `
    <div style="margin:0 0 26px;">
      <p style="margin:0 0 10px;font-size:14px;font-weight:600;color:#111827;">${escapeHtml(sc.prompt)}</p>
      <div>
        ${Array.from({ length: MAX_SCORE - MIN_SCORE + 1 }, (_, i) => MIN_SCORE + i)
          .map(
            (n) =>
              `<a href="${escapeAttr(safeUrl(surveyUrlWithScore(surveyToken, n, request)))}" style="display:inline-block;width:34px;height:34px;line-height:34px;text-align:center;margin:0 8px 0 0;border-radius:8px;background:${chipBg};color:${chipFg};text-decoration:none;font-size:15px;font-weight:600;">${n}</a>`,
          )
          .join("")}
      </div>
      <p style="margin:8px 0 0;font-size:12px;color:#6b7280;">${escapeHtml(sc.scale)}</p>
    </div>`
    : "";

  // The QR beside the button. A table, not flex — mail clients. The image
  // links to the same URL as the button so a tap on it on a phone works
  // too; the caption is the same sentence the print sheet uses, in the
  // email's language. #4b5563 on white is 7.5:1.
  const qrSrc = safeUrl(qrPngUrl);
  const qr = qrSrc
    ? `
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 0;border-collapse:collapse;">
      <tr>
        <td style="vertical-align:middle;padding:0 14px 0 0;">
          <a href="${url}"><img src="${escapeAttr(qrSrc)}" width="104" height="104" alt="${escapeAttr(scanSentence(language, url))}" style="display:block;width:104px;height:104px;border:1px solid #e5e7eb;border-radius:8px;"></a>
        </td>
        <td style="vertical-align:middle;font-size:13px;line-height:1.5;color:#4b5563;">${escapeHtml(scanSentence(language, url))}</td>
      </tr>
    </table>`
    : "";

  const html = `
<div style="margin:0;padding:24px;background:#f6f7f9;font-family:${theme.font};">
  <div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px 28px;">
    ${logo ? `<img src="${logo}" alt="${escapeHtml(companyName)}" style="max-height:44px;max-width:180px;display:block;margin:0 0 20px;">`
           : `<div style="font-size:17px;font-weight:700;color:#111827;margin:0 0 20px;">${escapeHtml(companyName)}</div>`}

    <p style="margin:0 0 12px;font-size:15px;color:#111827;">${escapeHtml(t.greeting(client.name))}</p>
    <p style="margin:0 0 24px;font-size:15px;line-height:1.55;color:#374151;">${escapeHtml(t.body(companyName))}</p>
    ${ratingRow}
    <a href="${url}" style="display:inline-block;background:${fill};color:${ink};text-decoration:none;font-size:15px;font-weight:600;padding:13px 26px;border-radius:8px;">${escapeHtml(t.button)}</a>
    <p style="margin:12px 0 0;font-size:13px;color:#6b7280;">${escapeHtml(t.takes)}</p>
    ${qr}

    <!-- The escape hatch. An unhappy customer handed only a "leave a review"
         button leaves the review anyway, in public. Giving them a reply-to
         first is better for the contractor AND more honest than funnelling
         everyone at the star rating. -->
    <p style="margin:24px 0 0;padding-top:18px;border-top:1px solid #e5e7eb;font-size:13px;line-height:1.5;color:#6b7280;">${escapeHtml(t.problem(companyName))}</p>
    ${unsubscribeToken ? unsubscribeFooterHtml({ token: unsubscribeToken, request, companyName }) : ""}
  </div>
</div>`.trim();

  return { subject: t.subject(companyName), html };
}
