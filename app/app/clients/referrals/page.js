"use client";

// app/app/clients/referrals/page.js
//
// "Which of my clients have brought me the most work?" — the question the
// owner asked, answered off Client.referredByClientId and the shared
// job/invoice money chain (lib/referrals/clientReferralsData.js).
//
// ══ What it does NOT claim ═════════════════════════════════════════════════
//
// Only clients somebody actually marked as referred are here. A company that
// has recorded none sees a panel saying so and how to record one — not a
// table of every client at zero, which would read as "none of your clients
// has ever brought you anything".
//
// A referrer's figures cover the clients they DIRECTLY referred. A referral
// of a referral belongs to the second client; see the module header of
// lib/referrals/clientReferrals.js for why the chain is not compounded.
//
// Money follows showPricing: below it, every amount comes back null and the
// counts stand on their own, rather than the page refusing to open.

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, UserPlus } from "lucide-react";

import ListState from "@/app/components/ListState";
import { useTranslation } from "@/app/hooks/useTranslation";
import { fetchList } from "@/lib/loadState";
import { useCompanyMoney } from "@/app/providers/CompanyPreferencesProvider";
import { useHasLevel } from "@/app/providers/PermissionProvider";
import { NoAccessPanel } from "@/app/components/settings/PermissionNotice";

export default function ClientReferralsPage() {
  const { t } = useTranslation();
  const money = useCompanyMoney();
  // The same rung GET /api/clients/referrals takes. Said as "no access"
  // rather than opened and then filled with a 403.
  const canSeeClients = useHasLevel("clientsProperties", "full_view");
  // null = the server has not answered. An empty object would be a claim.
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorKey, setErrorKey] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setErrorKey("");
    const result = await fetchList("/api/clients/referrals");
    if (result.aborted) return;
    if (result.ok) setData(result.data);
    else setErrorKey(result.errorKey);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const rows = data?.referrers || [];
  const showMoney = data?.moneyShared === true;
  // money(null) would print the currency symbol and a zero; a figure with
  // nothing behind it is an em dash.
  const amount = (n) => (showMoney && n !== null && n !== undefined ? money(n) : "—");

  if (!canSeeClients) return <NoAccessPanel capability="accessLevel" />;

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <Link
          href="/app/clients"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-2"
        >
          <ArrowLeft size={14} /> {t("app.clientNew.back")}
        </Link>
        <h1 className="text-2xl font-bold text-foreground">{t("app.clientReferral.pageTitle")}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t("app.clientReferral.pageIntro")}</p>
      </div>

      {/* The whole-company figure, so "word of mouth brought in $X" is on the
          screen without adding the rows up. Drawn only once the server has
          answered — see the state note above. */}
      {data && rows.length > 0 && (
        <div className="bg-card border border-border rounded-xl p-5 grid sm:grid-cols-3 gap-4">
          <div>
            <div className="text-xs text-muted-foreground">{t("app.clientReferral.totalReferred")}</div>
            <div className="text-xl font-semibold text-foreground tabular-nums">{data.recordedReferrals}</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">{t("app.clientReferral.totalWon")}</div>
            <div className="text-xl font-semibold text-foreground tabular-nums">{amount(data.totals?.wonAmount)}</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">{t("app.clientReferral.totalCollected")}</div>
            <div className="text-xl font-semibold text-foreground tabular-nums">{amount(data.totals?.collectedAmount)}</div>
          </div>
        </div>
      )}

      <ListState
        loading={loading}
        errorKey={errorKey}
        onRetry={load}
        isEmpty={rows.length === 0}
        skeleton={
          <div className="space-y-3 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-accent rounded-xl" />
            ))}
          </div>
        }
        empty={
          <div className="bg-card border border-border rounded-xl p-12 text-center">
            <UserPlus size={40} className="mx-auto text-muted-foreground mb-3" />
            {/* "Nobody has been marked as referred yet" — not "no client has
                ever brought you work". The difference is the whole point. */}
            <p className="text-sm text-muted-foreground">{t("app.clientReferral.emptyTitle")}</p>
            <p className="text-xs text-muted-foreground mt-1">{t("app.clientReferral.emptyHint")}</p>
            <Link href="/app/clients" className="text-sm font-medium text-foreground underline mt-3 inline-block">
              {t("app.clients.title")}
            </Link>
          </div>
        }
      >
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-muted-foreground text-left">
                  <th className="px-5 py-2 font-medium">{t("app.clientReferral.col.client")}</th>
                  <th className="px-3 py-2 font-medium text-right">{t("app.clientReferral.col.referred")}</th>
                  <th className="px-3 py-2 font-medium text-right">{t("app.clientReferral.col.closed")}</th>
                  <th className="px-3 py-2 font-medium text-right">{t("app.clientReferral.col.won")}</th>
                  <th className="px-3 py-2 font-medium text-right">{t("app.clientReferral.col.invoiced")}</th>
                  <th className="px-5 py-2 font-medium text-right">{t("app.clientReferral.col.collected")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((r) => (
                  <tr key={r.clientId} data-referrer-row={r.clientId}>
                    <td className="px-5 py-3 text-foreground">
                      <Link href={`/app/clients/${r.clientId}`} className="underline">
                        {r.name || t("app.clientReferral.unnamed")}
                      </Link>
                      {/* Who they sent, by name: the owner's next question
                          after "who brought me the most" is "who did they
                          bring", and the answer is two clicks otherwise. */}
                      <div className="text-[11px] text-muted-foreground mt-0.5 break-words max-w-[22rem]">
                        {r.referred.map((c) => c.name || t("app.clientReferral.unnamed")).join(", ")}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">{r.referredClients}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{r.closedClients}</td>
                    <td className="px-3 py-3 text-right tabular-nums font-medium">{amount(r.wonAmount)}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{amount(r.invoicedAmount)}</td>
                    <td className="px-5 py-3 text-right tabular-nums">{amount(r.collectedAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="px-5 py-2.5 border-t border-border text-[11px] text-muted-foreground">
            {showMoney ? t("app.clientReferral.footnote") : t("app.clientReferral.footnoteNoMoney")}
          </p>
        </div>
      </ListState>
    </div>
  );
}
