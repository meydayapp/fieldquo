// app/components/quotes/QuoteLanguageBar.js
//
// Sets the language a quote is written in, and warns before it's sent rather
// than after.
//
// The rule this enforces: a quote is written ONCE, in one language, and keeps
// it from the moment anyone outside the company can read it. It is never
// machine-translated at send time. A quote is a commercial commitment — the
// person signing it should be reading words somebody at the company has
// actually read.
//
// So the moment to catch a gap is here, while the quote is being built and the
// author can still fix it, not at 6pm when the PDF renders half in Spanish.
//
// "From the moment it is SIGNED", not from creation and not from sending —
// the boundary moved there on the owner's instruction on 2026-12-09, and
// lib/quotes/languageLock.js holds the test and the whole reasoning. `locked`
// says which side of it this quote is on; `alreadySent` says whether somebody
// outside already holds a copy in the current language, which changes what is
// true to tell the estimator but is no longer a reason to refuse. The server
// re-runs the predicate from the row on every PATCH — these props are
// presentation.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Languages, AlertTriangle, Lock } from "lucide-react";
import { LANGUAGES } from "@/app/i18n/languages";
import { useTranslation } from "@/app/hooks/useTranslation";

export default function QuoteLanguageBar({
  language,
  onChange,
  companyDefault = "en",
  client,
  // Signed, or accepted — a commitment stands behind the words
  // (lib/quotes/languageLock.js decides, from the row, never from here). The
  // picker becomes a statement: what the document says, and why that is now
  // settled. Rendered rather than hidden, because the owner's complaint was
  // not that he couldn't change the language — it was that nothing anywhere
  // told him what language the quote was in.
  locked = false,
  // Changeable, but the client already has a copy in the current language.
  // The draft caution below would be a lie on one of these, and the estimator
  // has to be told that changing it here does not reach that copy.
  alreadySent = false,
  // An EDIT whose lines are already written: say what saving will do to them
  // before it does it. False on a create, where there is nothing to rewrite.
  rewritesOnSave = false,
}) {
  const { t } = useTranslation();
  const [gaps, setGaps] = useState(null);

  const effective = language || companyDefault;
  const meta = LANGUAGES.find((l) => l.code === effective);

  useEffect(() => {
    // Nothing to check when writing in the source language — that text is
    // whatever the company typed, and it always exists.
    if (effective === companyDefault) {
      setGaps(null);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(
          `/api/settings/translations?language=${encodeURIComponent(effective)}`,
        );
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled) setGaps(data);
      } catch {
        // A failed check shouldn't block quoting. Worst case the author
        // doesn't get a warning they'd have got.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [effective, companyDefault]);

  const clientPrefers = client?.language;
  const mismatch = clientPrefers && clientPrefers !== effective;

  return (
    <div className="bg-card border border-border rounded-xl p-4 space-y-3">
      <div className="flex items-center gap-3 flex-wrap" data-quote-language-row>
        {locked ? (
          <Lock size={16} className="text-muted-foreground shrink-0" />
        ) : (
          <Languages size={16} className="text-muted-foreground shrink-0" />
        )}
        <span className="text-sm font-medium text-foreground">
          {locked ? t("app.quoteLanguage.writtenIn") : t("app.quoteLanguage.writeIn")}
        </span>
        {locked ? (
          <span className="text-sm font-semibold text-foreground" data-quote-language-value>
            {meta?.nativeName || effective}
          </span>
        ) : (
          <select
            value={effective}
            onChange={(e) => onChange(e.target.value)}
            className="border border-border rounded-lg px-3 py-1.5 text-sm bg-card"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.nativeName}
              </option>
            ))}
          </select>
        )}
      </div>

      {locked && (
        <p className="text-xs text-muted-foreground" data-quote-language-locked>
          {t("app.quoteLanguage.locked")}
        </p>
      )}

      {/* ── The client already has the old words ────────────────────────────

          A quote that was sent or opened may still be re-languaged (signing
          is the line — lib/quotes/languageLock.js), but changing it HERE does
          not reach the copy in their inbox. There is no unsend. The builder's
          own "Save & send" is the control that does it, and this names that
          button rather than describing a re-send that happens by itself.

          Amber, not the muted grey the draft caution uses: this is a
          consequence outside the company, not a note about this page. */}
      {!locked && alreadySent && (
        <div
          className="flex items-start gap-2 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-lg px-3 py-2 text-xs text-amber-900 dark:text-amber-200"
          data-quote-language-sent
        >
          <AlertTriangle size={14} className="shrink-0 mt-0.5" />
          <div>{t("app.quoteLanguage.changeAfterSent")}</div>
        </div>
      )}

      {/* The save re-derives every catalogue-sourced line in the quote's
          current language (scopeGroupPayload), so switching the language
          rewrites the priced lines — and ONLY those. A description an
          estimator typed, and the notes, are their words; nothing translates
          them, and pretending otherwise would be the "appears to work" failure
          AGENTS.md puts first. So the caution says which half moves.

          Two wordings, because the first clause of the draft one is a
          statement of fact that is false on a quote already sent. The block
          above carries that consequence for a sent quote, so this one drops
          the claim and keeps only what saving does to the lines. */}
      {!locked && rewritesOnSave && (
        <p className="text-xs text-muted-foreground" data-quote-language-rewrite>
          {t(alreadySent ? "app.quoteLanguage.rewriteOnSaveSent" : "app.quoteLanguage.rewriteOnSave")}
        </p>
      )}

      {/* The client's saved preference is a suggestion, not a lock — someone
          may be quoting a Punjabi-speaking homeowner's English-speaking son.
          But the mismatch should be visible. */}
      {mismatch && (
        <p className="text-xs text-amber-700 dark:text-amber-300">
          {t("app.quoteLanguage.clientPrefers", {
            name: client.name,
            language:
              LANGUAGES.find((l) => l.code === clientPrefers)?.nativeName ||
              clientPrefers,
          })}
          {/* No "use that instead" once the quote is signed or accepted: the
              offer would be a button that cannot do what it says. On a quote
              merely sent it IS offered, and that is the owner's own case —
              Carole set to French, the quote in English, one click to put it
              right and "Save & send" to deliver it.

              The MISMATCH itself shows in both states, locked included: it is
              the answer to "why did my French client get an English quote",
              which is the question that brought us here. */}
          {!locked && (
            <>
              {" "}
              <button
                type="button"
                onClick={() => onChange(clientPrefers)}
                className="underline font-semibold"
              >
                {t("app.quoteLanguage.useThat")}
              </button>
            </>
          )}
        </p>
      )}

      {gaps?.missing > 0 && (
        <div className="flex items-start gap-2 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-lg px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
          <AlertTriangle size={14} className="shrink-0 mt-0.5" />
          <div>
            {t("app.quoteLanguage.gaps", {
              missing: gaps.missing,
              total: gaps.total,
              language: meta?.nativeName || effective,
              fallback:
                LANGUAGES.find((l) => l.code === companyDefault)?.nativeName ||
                companyDefault,
            })}{" "}
            <Link
              href="/app/settings/translations"
              className="underline font-semibold"
            >
              {t("app.quoteLanguage.reviewTranslations")}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
