// app/components/quotes/PromoField.js
//
// "Confirm by Friday and save $1,200" — the time-limited promotion, on the
// builder and on the editor.
//
// ── Why this is not the discount field with a date on it ────────────────────
//
// A flat discount is already off the price: the quote's total says the
// discounted figure and the client never sees a before. A promotion is the
// opposite — the total stays the FULL price and the saving is conditional on
// approving before a deadline, applied by the server at approval
// (lib/quotes/promoDiscount.js). Two different things that happen to be
// typed the same way, so they get two controls and one shared conversion.
//
// ── Percent is entry only, exactly as DiscountField does it ─────────────────
//
// discountAmountFromPercent is the same helper, deliberately: a second copy of
// "what is ten percent of this subtotal" is the copy that rots. The amount is
// what is stored.
//
// ── The deadline is refused, not corrected ──────────────────────────────────
//
// The promotion may not end after the quote itself expires. The server refuses
// that (readPromoInput), and this prints the same sentence BEFORE the save
// rather than letting the estimator find out from a failed one. Nothing here
// silently moves the date they typed — a control that corrects your input
// without saying so is the same dishonesty as one that does nothing.
"use client";

import { useState } from "react";
import { useTranslation } from "@/app/hooks/useTranslation";
import { discountAmountFromPercent, discountPercentOfSubtotal } from "@/lib/quotes/totals";
import { readPromoInput, PROMO_ERRORS } from "@/lib/quotes/promoDiscount";
import { formatAppMoney } from "@/lib/format/money";

export default function PromoField({
  // The stored saving: a flat amount, conditional on the deadline below.
  value,
  onChange,
  // yyyy-mm-dd, the same shape the expiry box uses.
  endsAt,
  onEndsAtChange,
  // The quote's own expiry, as the ceiling on the deadline.
  validUntil,
  subtotal,
  currency,
  disabled = false,
}) {
  const { t } = useTranslation();
  const [mode, setMode] = useState("amount");
  // Kept separately from `value` so typing "1" on the way to "15" doesn't snap
  // the box to the amount 1% resolves to — the same reason DiscountField does.
  const [percentInput, setPercentInput] = useState("");

  const amount = Number(value) || 0;

  // The server's own rule, run here so the sentence appears as it is typed.
  // Only ever the two problems an estimator can see and fix on this screen;
  // `stored` is deliberately not passed, so a date typed into the past is
  // flagged here as well as refused on save.
  const verdict = readPromoInput({
    promoDiscountAmount: value ?? "",
    promoEndsAt: endsAt || "",
    validUntil: validUntil || null,
  });
  const problem = verdict.ok ? "" : verdict.error;
  // NEEDS_AMOUNT and NEEDS_DATE are half-filled states the estimator is
  // probably still mid-way through, so they are said quietly; a date that
  // outlives the quote or sits in the past is a save that will be refused.
  const blocking =
    problem === PROMO_ERRORS.AFTER_VALID_UNTIL || problem === PROMO_ERRORS.IN_PAST;

  function setPercent(raw) {
    setPercentInput(raw);
    onChange(String(discountAmountFromPercent(subtotal, raw)));
  }

  const equivalentPercent =
    mode === "amount" && amount > 0 ? discountPercentOfSubtotal(subtotal, amount) : null;

  return (
    <div data-promo-field>
      <div className="flex items-center justify-between gap-2 mb-1">
        <label className="text-sm font-medium text-foreground">
          {t("app.quotePromo.label")}
        </label>

        <div className="flex rounded-full border border-border overflow-hidden text-xs">
          {[
            ["amount", t("app.quoteDiscount.modeAmount")],
            ["percent", t("app.quoteDiscount.modePercent")],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              disabled={disabled}
              aria-pressed={mode === key}
              onClick={() => setMode(key)}
              className={`px-2.5 py-1 font-medium disabled:opacity-60 ${
                mode === key ? "bg-inverted text-inverted-foreground" : "text-muted-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {mode === "amount" ? (
        <input
          type="number"
          min="0"
          step="0.01"
          inputMode="decimal"
          disabled={disabled}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="0.00"
          aria-label={t("app.quotePromo.label")}
          className="w-full border border-border rounded-lg px-3 py-2 text-sm disabled:bg-muted"
        />
      ) : (
        <input
          type="number"
          min="0"
          max="100"
          step="0.1"
          inputMode="decimal"
          disabled={disabled}
          value={percentInput}
          onChange={(e) => setPercent(e.target.value)}
          placeholder="0"
          aria-label={t("app.quoteDiscount.modePercent")}
          className="w-full border border-border rounded-lg px-3 py-2 text-sm disabled:bg-muted"
        />
      )}

      {mode === "percent" && (
        <p className="text-xs text-muted-foreground mt-1">
          {t("app.quoteDiscount.percentHint", {
            amount: formatAppMoney(amount, currency, "en"),
          })}
        </p>
      )}
      {mode === "amount" && equivalentPercent != null && (
        <p className="text-xs text-muted-foreground mt-1">
          {t("app.quoteDiscount.equivalentPercent", { percent: equivalentPercent })}
        </p>
      )}

      <label
        htmlFor="quote-promo-ends"
        className="block text-sm font-medium text-foreground mt-3 mb-1"
      >
        {t("app.quotePromo.endsAt")}
      </label>
      <input
        id="quote-promo-ends"
        type="date"
        disabled={disabled}
        value={endsAt || ""}
        // The quote's own expiry is the ceiling — stated to the browser as
        // well as checked below, so the picker will not offer a date the save
        // is going to refuse.
        max={validUntil || undefined}
        onChange={(e) => onEndsAtChange(e.target.value)}
        className="w-full sm:w-auto border border-border rounded-lg px-3 py-2 text-sm disabled:bg-muted"
      />

      <p className="text-xs text-muted-foreground mt-1">{t("app.quotePromo.hint")}</p>

      {problem && (
        <p
          className={`text-xs mt-1 ${
            blocking ? "text-red-700 dark:text-red-400" : "text-amber-700 dark:text-amber-400"
          }`}
          data-promo-problem
        >
          {problem === PROMO_ERRORS.AFTER_VALID_UNTIL
            ? t("app.quotePromo.afterValidUntil")
            : problem === PROMO_ERRORS.IN_PAST
              ? t("app.quotePromo.inPast")
              : problem === PROMO_ERRORS.NEEDS_DATE
                ? t("app.quotePromo.needsDate")
                : t("app.quotePromo.needsAmount")}
        </p>
      )}
    </div>
  );
}
