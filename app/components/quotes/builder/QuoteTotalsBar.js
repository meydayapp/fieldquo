// app/components/quotes/builder/QuoteTotalsBar.js
//
// The terms of the quote — expiry, discount, tax — the running total, and the
// three ways out of this screen.
//
// ── Why the total moved into the sticky bar ─────────────────────────────────
//
// It used to sit in a card above the action bar, which meant scrolling away
// from it the moment a quote had more than one service — exactly when the
// number matters most. It's now beside the buttons, always visible, which is
// also where someone's thumb already is on a phone.
//
// ── "Save & send" says what it does ─────────────────────────────────────────
//
// It genuinely sends now (app/api/quotes/[id]/send), so the button can promise
// it. Until recently it set a status field and emailed nothing, which is why
// the label deserves care rather than being decoration.
//
// ── Why "Save & review" is in the card and not the sticky bar ───────────────
//
// It belongs beside the save actions and it is one row above them, at the
// bottom of this card, because a third button does not fit in the sticky bar
// at 375px without truncating a label — and the label is the whole point.
// "Review" alone would be a button that silently creates a database record;
// the full sentence under it ("saves a draft first, then checks it") is what
// makes it honest, and a sticky bar has nowhere to put a sentence.
//
// ── Four pieces, one bar ────────────────────────────────────────────────────
//
// The default export is the classic builder's card + dock, unchanged. The
// pieces it is made of are exported on their own — QuoteTermsFields (the
// expiry, discount and tax inputs with their notes), QuoteTotalsLines (the
// four figures), QuoteReadinessBlock and QuoteActionsDock — because the
// document-shaped builder (DocumentBuilder.js) draws the figures INSIDE the
// document and opens the inputs from them, and keeps the dock. Same inputs,
// same notes, same buttons; one copy of each.
"use client";

import Link from "next/link";
import { useState } from "react";
import { Loader2, Ruler, Save, Send, Sparkles } from "lucide-react";
import QuoteReadiness from "./QuoteReadiness";
import DiscountField from "@/app/components/quotes/DiscountField";
import PromoField from "@/app/components/quotes/PromoField";
import { formatAppMoney } from "@/lib/format/money";
import { useTranslation } from "@/app/hooks/useTranslation";
import { useBottomDock } from "@/app/hooks/useBottomDock";
import { numberLocaleFor } from "@/app/i18n/numberLocale";

export default function QuoteTotalsBar({
  subtotal,
  // Post-discount, pre-tax — what the tax is actually charged on, and the
  // figure the margin panel calls "quote price". Defaults to the subtotal so a
  // caller that doesn't pass it renders "no discount" rather than "everything
  // discounted".
  taxableBase = subtotal,
  discount,
  onDiscountChange,
  // ── The time-limited promotion ─────────────────────────────────────────
  //
  // A saving the CLIENT gets for approving before a deadline, not money off
  // the quote: `total` below is unchanged by it, which is why it is not in
  // the figures the bar prints. Null handlers mean the control is not
  // offered — an invoice has no promotion.
  promoDiscount = "",
  onPromoDiscountChange = null,
  promoEndsAt = "",
  onPromoEndsAtChange = null,
  tax,
  taxRate,
  // Editable wherever a caller passes a handler, which is now both create and
  // edit. It used to be edit-only on the grounds that a box would "fight the
  // resolver" on a new quote — true until QuoteBuilder learned to stop
  // re-resolving once the estimator types (see `taxRateTouched` there). It
  // also has to be editable on a create for the US case to work at all: the
  // resolver deliberately declines to put a state rate in the box and tells
  // the contractor to enter the address's real rate.
  onTaxRateChange = null,
  // Why THIS rate. Empty unless the company opted into per-client tax and a
  // client is selected. A tax figure that changes on its own with no
  // explanation is worse than one the user picked, however correct it is.
  taxNote = "",
  // A caveat about the rate itself rather than its provenance — PST on real
  // property in BC/MB, "this is a state base, not the rate" in the US, "you
  // told us you aren't VAT registered". Styled louder than taxNote because it
  // is the sentence that stops a wrong number going out.
  taxCaution = "",
  // A national relief scheme that isn't a reduced rate (Sweden's ROT credit,
  // Iceland's refund). Informational, so it sits with the note rather than the
  // caution.
  taxSchemeNote = "",
  // Set when the rate in the box came from the COMPANY's own province because
  // the client's record could not identify one. Rendered louder than taxNote
  // and above the figure, because it is a guess with a price attached: an
  // Ottawa contractor quoting across the river in Gatineau owes 14.975%, not
  // the 13% this would have assumed.
  taxAssumed = "",
  // { standardRate, reducedRate, workType, conditionText, onChange } when the
  // company's country operates a reduced VAT rate for renovation work. Null
  // everywhere else, including Canada and the US.
  taxVat = null,
  // ── What the tax line says, and whether it is settled ───────────────────
  //
  // { headline, source, resolved, hint } from lib/tax/taxLine.js, already
  // translated by the builder: "HST 13% (Ontario)", "from the job address",
  // and — only when nothing anywhere names a province — the hint that says
  // what to add. `resolved` decides the whole shape of the block: a settled
  // rate is printed as a sentence with a "Change" control beside it, and
  // the rate box and the tax switch stay folded away until that is pressed;
  // an unsettled one opens on the box, because the box is the fix.
  //
  // Why not key this on the tax AMOUNT, as the old "Not worked out" test
  // did: an empty quote has $0 of tax at ANY rate, and the first screen of
  // every new quote was reading "no tax rate is known for Ottawa, ON" over
  // a perfectly good 13% (owner, 2026-09-21).
  taxLine = null,
  total,
  taxEnabled,
  onTaxToggle,
  validUntil,
  onValidUntilChange,
  // Is the date in the box the 30-day suggestion, or one already on the quote?
  // The hint claimed "starts at 30 days from today" either way, which on an
  // existing quote is a sentence describing something that did not happen.
  validUntilDefaulted = true,
  // The company's billing currency. Hardcoded to CAD here until now, so a
  // company billing in USD watched the builder count in dollars the document
  // would not use.
  currency,
  saving,
  disabled,
  readiness,
  readinessItems,
  // What the always-present save says. "Save as draft" when there is no quote
  // yet; "Save changes" when there is. Two labels because the short one is not
  // the long one with a word hidden — French builds neither by truncation.
  primaryLabel,
  primaryLabelShort,
  onSaveDraft,
  // Both optional. A null handler renders NO button rather than a disabled or
  // inert one: sending is not offered on a quote the client already decided,
  // and "Save & review" is a create-only shortcut to a panel that is already on
  // screen once the quote exists.
  onSaveAndSend = null,
  onSaveAndReview = null,
  // "Save & design" — the Kitchen designer needs a quote id, so the builder
  // cannot link to it. Null unless the company HAS the designer: asked of
  // GET /api/settings/kitchen-designer in QuoteBuilder, never re-derived
  // from the services on the quote (see the warning in
  // app/app/settings/lead-form/page.js — five trades grant it and a company
  // override can refuse it, so a second copy of that rule is the copy that
  // rots).
  onSaveAndDesign = null,
  // Where "Cancel" goes back to, when there is somewhere to go back to.
  cancelHref = null,
}) {
  const money = (n) => formatAppMoney(n, currency, "en");
  const terms = {
    subtotal, discount, onDiscountChange, promoDiscount, onPromoDiscountChange,
    promoEndsAt, onPromoEndsAtChange, taxRate, onTaxRateChange, taxNote, taxCaution,
    taxSchemeNote, taxAssumed, taxVat, taxLine, taxEnabled, onTaxToggle, validUntil,
    onValidUntilChange, validUntilDefaulted, currency,
  };

  return (
    <>
      <div className="bg-card border border-border rounded-xl p-5 space-y-4">
        <QuoteTermsFields {...terms} />
        <QuoteTotalsLines
          subtotal={subtotal}
          taxableBase={taxableBase}
          tax={tax}
          total={total}
          taxEnabled={taxEnabled}
          taxLine={taxLine}
          money={money}
        />
      </div>

      <QuoteReadinessBlock
        readiness={readiness}
        readinessItems={readinessItems}
        showReviewHint={Boolean(onSaveAndReview)}
      />

      <QuoteActionsDock
        total={total}
        taxEnabled={taxEnabled}
        money={money}
        saving={saving}
        disabled={disabled}
        primaryLabel={primaryLabel}
        primaryLabelShort={primaryLabelShort}
        onSaveDraft={onSaveDraft}
        onSaveAndDesign={onSaveAndDesign}
        onSaveAndSend={onSaveAndSend}
        onSaveAndReview={onSaveAndReview}
        cancelHref={cancelHref}
      />
    </>
  );
}

/**
 * The terms — expiry, discount, tax — and every note about the tax rate.
 * Exactly the inputs the classic card holds; the document builder opens
 * them from the totals it draws inside the document.
 */
export function QuoteTermsFields({
  subtotal,
  discount,
  onDiscountChange,
  promoDiscount = "",
  onPromoDiscountChange = null,
  promoEndsAt = "",
  onPromoEndsAtChange = null,
  taxRate,
  onTaxRateChange = null,
  taxNote = "",
  taxCaution = "",
  taxSchemeNote = "",
  taxAssumed = "",
  taxVat = null,
  taxLine = null,
  taxEnabled,
  onTaxToggle,
  validUntil,
  onValidUntilChange,
  validUntilDefaulted = true,
  currency,
  // Which of the three to draw. The classic card draws all; the document
  // builder opens one at a time from the row the estimator clicked.
  only = null,
  // The document builder opens the tax panel BECAUSE the estimator wants to
  // change the rate, so the box is unfolded from the start there.
  startChanging = false,
}) {
  const { t, language } = useTranslation();
  // "Change" unfolds the rate box and the switch under a settled line. Local:
  // it is a matter of what is on screen, not of what is saved.
  const [changing, setChanging] = useState(startChanging);
  const resolved = Boolean(taxLine?.resolved);
  // The controls: always when a caller cannot edit the rate (the checkbox is
  // then the only control), when the line is unsettled, when tax is off
  // (the switch back on has to be reachable), or on request.
  const showTaxControls = !onTaxRateChange || !resolved || !taxEnabled || changing;
  // Same reason as explainTaxSource: 9,5 % not 9.5 % on a French screen.
  const pct = (n) =>
    Number(n).toLocaleString(numberLocaleFor(language), { maximumFractionDigits: 3 });
  const show = (key) => !only || only === key;

  return (
    <>
      {show("validUntil") && (
        <>
        {/* Expiry first: it is the one term on a quote whose whole job is to
            put a deadline in front of the client, and it opens pre-filled at
            30 days — see lib/quotes/validUntil.js for why a default is a
            suggestion here and not invented data. */}
        <div>
          <label
            htmlFor="quote-valid-until"
            className="block text-sm font-medium text-foreground mb-1"
          >
            {t("app.quoteEdit.validUntil")}
          </label>
          <input
            id="quote-valid-until"
            type="date"
            value={validUntil || ""}
            onChange={(e) => onValidUntilChange(e.target.value)}
            className="w-full sm:w-auto border border-border rounded-lg px-3 py-2 text-sm"
          />
          <p className="text-xs text-muted-foreground mt-1">
            {!validUntil
              ? t("app.quoteNew.validUntilCleared")
              : validUntilDefaulted
                ? t("app.quoteNew.validUntilHint")
                : t("app.quoteNew.validUntilStored")}
          </p>
        </div>

        </>
      )}

      {show("discount") && (
        <DiscountField
          value={discount}
          onChange={onDiscountChange}
          subtotal={subtotal}
          currency={currency}
        />

      )}

      {/* Only where a caller wired BOTH handlers. A promotion box an invoice
          could type into and never store is the dead control AGENTS.md's one
          rule is about, so the absence of a handler renders nothing. */}
      {show("promo") && onPromoDiscountChange && onPromoEndsAtChange && (
        <PromoField
          value={promoDiscount}
          onChange={onPromoDiscountChange}
          endsAt={promoEndsAt}
          onEndsAtChange={onPromoEndsAtChange}
          validUntil={validUntil}
          subtotal={subtotal}
          currency={currency}
        />
      )}

      {show("tax") && (
        <>
        {/* ── The tax line as a sentence ──────────────────────────────
            "HST 13% (Ontario) · from the job address", with Change beside
            it. The number is worked out for the estimator now
            (lib/tax/resolveTaxRate.js), so the screen has to say where it
            came from — a figure that appears on its own with no
            explanation is worse than one they typed. */}
        {taxEnabled && resolved && taxLine?.headline && (
          <div data-tax-line className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground">
                <span className="text-muted-foreground">{t("app.quoteEdit.tax")}: </span>
                {taxLine.headline}
              </p>
              {taxLine.source && (
                <p className="text-xs text-muted-foreground mt-0.5" data-tax-source>
                  {taxLine.source}
                </p>
              )}
            </div>
            {onTaxRateChange && !changing && (
              <button
                type="button"
                onClick={() => setChanging(true)}
                className="text-xs font-medium underline underline-offset-2 text-foreground shrink-0"
                data-tax-change
              >
                {t("app.tax.line.change")}
              </button>
            )}
          </div>
        )}

        {showTaxControls &&
          (onTaxRateChange ? (
            <div data-tax-controls>
              <label
                htmlFor="quote-tax-rate"
                className="block text-sm font-medium text-foreground mb-1"
              >
                {t("app.quoteEdit.taxRate")}
              </label>
              <input
                id="quote-tax-rate"
                type="number"
                min="0"
                step="0.001"
                value={taxRate}
                disabled={!taxEnabled}
                onChange={(e) => onTaxRateChange(e.target.value)}
                className="w-full sm:w-40 border border-border rounded-lg px-3 py-2 text-sm disabled:bg-muted disabled:text-muted-foreground"
              />
              <label className="flex items-center gap-2 mt-2 text-sm">
                <input
                  type="checkbox"
                  checked={taxEnabled}
                  onChange={(e) => onTaxToggle(e.target.checked)}
                />
                {t("app.quoteEdit.chargeTax")}
              </label>
            </div>
          ) : (
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={taxEnabled}
                onChange={(e) => onTaxToggle(e.target.checked)}
              />
              {t("app.quoteNew.applyTax", { rate: taxRate })}
            </label>
          ))}

        {/* ── Standard or reduced VAT ──────────────────────────────────
            A question rather than a guess: the reduced rate's conditions
            (dwelling age, materials share, designated area) are not knowable
            from a quote, so they are printed beside the option and the
            contractor — who can check them — decides. */}
        {taxVat && (
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-foreground">
              {t("app.tax.vatChoice.title")}
            </p>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="quote-vat-worktype"
                checked={taxVat.workType !== "renovation"}
                onChange={() => taxVat.onChange(null)}
              />
              {t("app.tax.vatChoice.standard", { rate: pct(taxVat.standardRate) })}
            </label>
            <label className="flex items-start gap-2 text-sm">
              <input
                type="radio"
                className="mt-1"
                name="quote-vat-worktype"
                checked={taxVat.workType === "renovation"}
                onChange={() => taxVat.onChange("renovation")}
              />
              <span>
                {t("app.tax.vatChoice.reduced", { rate: pct(taxVat.reducedRate) })}
                {taxVat.conditionText && (
                  <span className="block text-xs text-muted-foreground mt-0.5">
                    {taxVat.conditionText}
                  </span>
                )}
              </span>
            </label>
          </div>
        )}

        {/* Above taxNote and in the caution's register, not the note's. The
            note explains a determination; this flags one that was NOT made. */}
        {taxAssumed && (
          <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-lg px-2.5 py-2 -mt-2">
            <span className="font-semibold">
              {t("app.tax.assumed.badge")}
            </span>{" "}
            {taxAssumed}
          </p>
        )}

        {taxNote && (
          <p className="text-xs text-muted-foreground -mt-2">{taxNote}</p>
        )}

        {taxSchemeNote && (
          <p className="text-xs text-muted-foreground -mt-1">{taxSchemeNote}</p>
        )}

        {taxCaution && (
          <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-lg px-2.5 py-2 -mt-1">
            {taxCaution}
          </p>
        )}

        </>
      )}
    </>
  );
}

/**
 * Subtotal, discount, tax and total — the figures, with the "not worked
 * out" warning the send route will otherwise refuse on.
 */
export function QuoteTotalsLines({ subtotal, taxableBase = subtotal, tax, total, taxEnabled, taxLine = null, money }) {
  const { t } = useTranslation();
  const taxUnresolved = taxEnabled && !Boolean(taxLine?.resolved);
  return (
        <div className="space-y-1 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>{t("app.quoteEdit.subtotal")}</span>
            <span className="tabular-nums">{money(subtotal)}</span>
          </div>
          {/* Only when there is one. A "-$0.00" line on the screen the quote
              is built from trains people to ignore the row that matters. */}
          {subtotal - taxableBase > 0 && (
            <div className="flex justify-between text-muted-foreground">
              <span>{t("app.quoteEdit.discount")}</span>
              {/* Derived from the base rather than re-reading the input box:
                  quoteTotals already capped it, and a second copy of the cap
                  here is a second chance to get it wrong. */}
              <span className="tabular-nums">
                -{money(subtotal - taxableBase)}
              </span>
            </div>
          )}
          {/* ── The zero that isn't a figure ─────────────────────────────
              Tax switched ON with no RATE behind it is not "$0.00", it is
              "we haven't worked this out" — the state that let Q-2026-0011
              out of the building with $682.50 of HST missing. The send route
              refuses it (lib/tax/documentTax.js); this is where the
              estimator sees it first, while it is still fixable. Keyed on
              the rate, not the amount: $0 of tax on an empty quote at 13%
              is a figure. */}
          {taxUnresolved ? (
            <div className="flex justify-between text-amber-700 dark:text-amber-300">
              <span>{t("app.quoteEdit.tax")}</span>
              <span className="font-medium">
                {t("app.tax.line.unresolved")}
              </span>
            </div>
          ) : (
            <div className="flex justify-between text-muted-foreground">
              <span>{t("app.quoteEdit.tax")}</span>
              <span className="tabular-nums">
                {taxEnabled ? money(tax) : t("app.tax.line.none")}
              </span>
            </div>
          )}
          {taxUnresolved && taxLine?.hint && (
            <p className="text-xs text-amber-700 dark:text-amber-300 leading-snug" data-tax-unresolved-hint>
              {taxLine.hint}
            </p>
          )}
          <div className="flex justify-between font-semibold text-foreground text-base pt-1 border-t border-border mt-1">
            <span>{t("app.quoteEdit.total")}</span>
            <span className="tabular-nums">{money(total)}</span>
          </div>
        </div>
  );
}

/** What is still missing, live and free — and the sentence about Review. */
export function QuoteReadinessBlock({ readiness, readinessItems, showReviewHint = false }) {
  const { t } = useTranslation();
  if (!readiness) return null;
  // What is still missing, live and free. The sentence explaining that
  // Review saves a draft first lives here too — the sticky bar has room
  // for a button and not for a sentence.
  return (
        <div className="pt-4 border-t border-border space-y-2">
          <QuoteReadiness
            draft={readiness}
            items={readinessItems || []}
            t={t}
          />
          {/* Only alongside the button it explains. On the edit route the
              review panel is on the page already, so this sentence would be
              describing a button that isn't there. */}
          {showReviewHint && (
            <p className="text-xs text-muted-foreground">
              {t("app.quoteNew.saveAndReviewHint")}
            </p>
          )}
        </div>
  );
}

/**
 * The fixed bar: the total and the ways out. Shared by both builders so a
 * phone's thumb finds the same buttons in the same place whichever layout
 * the company is on.
 */
export function QuoteActionsDock({
  total,
  taxEnabled,
  money,
  saving,
  disabled,
  primaryLabel,
  primaryLabelShort,
  onSaveDraft,
  onSaveAndSend = null,
  onSaveAndReview = null,
  onSaveAndDesign = null,
  cancelHref = null,
  // Rendered before the save buttons — the document builder's "Cost &
  // margin" and "Preview" controls live here on a phone.
  leading = null,
}) {
  const { t } = useTranslation();
  const dockRef = useBottomDock();
  return (
    <>
      {/* left-60 clears the desktop sidebar; full width below that breakpoint
          where the sidebar collapses. lg:left-64, not sm: — AdminSidebar only
          becomes a rail at `lg` (hidden lg:flex), and the 2026-09-21 shell's
          rail is w-64; the old left-60 put the bar's first 16px under it. */}
      {/* ── This bar is a "bottom dock" ──────────────────────────────────
          It sits at bottom: var(--fq-tab-bar-height) — 0 from lg up, the
          tab bar's footprint below it — and hands its own measured height
          to the shell through useBottomDock (ref below), which is what
          lifts the floating launchers, the error toast and <main>'s bottom
          padding clear of it. See app/globals.css "bottom dock".

          It used to reserve pr-20 on its right for the Help launcher, and
          Jennifer's launcher still landed on "Save & send" at 1366px and
          1600px because that one is global and knew nothing about this
          bar. Reserving corner space here was the wrong direction: every
          bar would need it, and every new launcher would break it. Now the
          launchers know about the bar instead. */}
      {/* ── Two rows on a phone, one row from sm up ─────────────────────
          The bar was one flex row at every width: the total on the left,
          min-w-0, and the buttons on the right, shrink-0. On an EDIT there
          are three buttons — Cancel, Save changes, Save & send — and at 375px
          they are wider than the bar, so the total block was squeezed to
          nothing and the buttons were drawn over "Total incl. tax $6,650.00"
          with "Save & send" running off the right edge (the owner: "cancel /
          save changes / save and send sits right above the price total").
          Below sm the total takes a row of its own — label left, figure right
          — and the buttons take the next, with the save label shortened to
          the one word that fits beside the other two. The dock measures its
          own height (useBottomDock), so the taller bar still clears <main>. */}
      <div
        ref={dockRef}
        data-tour="totals"
        className="fixed bottom-[var(--fq-tab-bar-height)] left-0 right-0 lg:left-64 bg-card border-t border-border px-4 sm:px-6 py-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3 z-40"
      >
        <div className="flex items-baseline justify-between gap-3 min-w-0 sm:block" data-totals-figure>
          <div className="text-[11px] text-muted-foreground leading-none">
            {taxEnabled
              ? t("app.quoteNew.totalInclTax")
              : t("app.quoteNew.totalNoTax")}
          </div>
          <div className="text-lg font-bold text-foreground tabular-nums leading-tight">
            {money(total)}
          </div>
        </div>

        {/* flex-wrap: French labels ("Enregistrer et envoyer") do not fit
            three across at 375px; without it the row overflowed and pushed
            Cancel off the left edge. A wrapped second row is honest; a
            clipped button is a control nobody can reach. */}
        <div className="flex flex-wrap gap-2 shrink-0 justify-end" data-totals-actions>
          {leading}
          {/* ── Review sits WITH the other actions ──────────────────────────
              It shipped at the bottom of the totals card, on the argument that
              a third button does not fit at 375px. The owner could not find
              it — they looked where the save buttons are, which is where a
              person looks for something to do to a quote. A feature nobody can
              find is not shipped, so the argument lost.

              It fits because it is an ICON ONLY below sm, where the two save
              buttons already collapse to short labels. The sentence explaining
              that it saves a draft first moves to the card above, where there
              is room for a sentence — the honest part is kept, just not
              wedged into a bar that cannot hold it. */}
          {cancelHref && (
            <Link
              href={cancelHref}
              className="border border-border text-foreground px-3 sm:px-5 py-2.5 rounded-full text-sm font-semibold inline-flex items-center"
            >
              {t("app.action.cancel")}
            </Link>
          )}

          {onSaveAndReview && (
            <button
              type="button"
              onClick={onSaveAndReview}
              disabled={saving || disabled}
              title={t("app.quoteNew.saveAndReview")}
              aria-label={t("app.quoteNew.saveAndReview")}
              className="border border-border px-3 sm:px-5 py-2.5 rounded-full text-sm font-semibold disabled:opacity-60 inline-flex items-center gap-1.5"
            >
              {saving === "review" ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Sparkles size={14} className="text-brand-accent-text" />
              )}
              <span className="whitespace-nowrap hidden sm:inline">
                {t("app.quoteNew.reviewShort")}
              </span>
            </button>
          )}

          {/* "Save & design" — the owner, 2026-11-07: "if I'm building a
              quote. I don't have the edit and save that's after a quote is
              created." The Kitchen designer lived on the saved quote only
              (one link, app/app/quotes/[id]/page.js), so the builder had no
              way in at all.

              It saves FIRST and then goes, for the same reason "Save &
              review" does: an unsaved builder has no id, and
              /app/quotes/<id>/kitchen cannot be linked to before one exists.
              A plain link would 404, which is the dead control AGENTS.md's
              first rule forbids — so the label says "Save", because that is
              what pressing it does.

              Icon-only below sm, like Review: this bar already carries
              Cancel, Review, Save and Send, and the file's own note says a
              label that truncates is worse than none.

              Unlike reviewShort ("Review"), the short label KEEPS the word
              "save" — "Save & design". Review can drop it because the card
              above carries a sentence saying it saves a draft first
              (QuoteReadinessBlock's showReviewHint); this has no such
              sentence, so the label is the only place the save can be
              stated, and a button that silently creates a database record is
              what that sentence exists to prevent. */}
          {onSaveAndDesign && (
            <button
              type="button"
              onClick={onSaveAndDesign}
              disabled={saving || disabled}
              title={t("app.quoteNew.saveAndDesign")}
              aria-label={t("app.quoteNew.saveAndDesign")}
              className="border border-border px-3 sm:px-5 py-2.5 rounded-full text-sm font-semibold disabled:opacity-60 inline-flex items-center gap-1.5"
            >
              {saving === "design" ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Ruler size={14} className="text-brand-accent-text" />
              )}
              <span className="whitespace-nowrap hidden sm:inline">
                {t("app.quoteNew.designShort")}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onSaveDraft}
            disabled={saving || disabled}
            className="border border-border px-4 sm:px-5 py-2.5 rounded-full text-sm font-semibold disabled:opacity-60 inline-flex items-center gap-1.5"
          >
            {saving === "draft" ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Save size={14} />
            )}
            {/* Two labels, not one string with a hidden fragment: "Save as "
                + "draft" only concatenates into a sentence in English. French
                is "Enregistrer le brouillon" / "Brouillon", which cannot be
                built by hiding a prefix. */}
            <span className="whitespace-nowrap sm:hidden">
              {primaryLabelShort || t("app.quoteNew.saveAsDraftShort")}
            </span>
            <span className="whitespace-nowrap hidden sm:inline">
              {primaryLabel || t("app.quoteNew.saveAsDraft")}
            </span>
          </button>

          {onSaveAndSend && (
            <button
              type="button"
              onClick={onSaveAndSend}
              disabled={saving || disabled}
              className="bg-inverted text-inverted-foreground px-4 sm:px-5 py-2.5 rounded-full text-sm font-semibold disabled:opacity-60 inline-flex items-center gap-1.5"
            >
              {saving === "sent" ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Send size={14} />
              )}
              {/* The label must never truncate — it is the primary action and
                  "Save & se…" reads as a broken build. The totals block on the
                  left is min-w-0 and gives way instead. */}
              <span className="whitespace-nowrap">
                {t("app.quoteNew.saveAndSend")}
              </span>
            </button>
          )}
        </div>
      </div>
    </>
  );
}

