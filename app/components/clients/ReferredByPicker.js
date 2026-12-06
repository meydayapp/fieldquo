"use client";

// app/components/clients/ReferredByPicker.js
//
// "Who sent them?" — one control, used by the new-client form and by the
// client's own edit form, so word of mouth is recorded the same way whichever
// screen it is remembered on.
//
// It offers only clients the server will accept: never this client, and never
// anyone this client already referred (ineligibleReferrers), because a picker
// that offers a choice the API refuses is a control that appears to work.
//
// While the client list is still loading there is no select at all, not an
// empty one: an empty dropdown is a statement that this company has no other
// clients, and that statement has not been made yet (lib/loadState.js).

import { useEffect, useMemo, useState } from "react";

import { useTranslation } from "@/app/hooks/useTranslation";
import { fetchArray } from "@/lib/loadState";
import { ineligibleReferrers } from "@/lib/referrals/clientReferrals";

export default function ReferredByPicker({ value, onChange, clientId = null, className = "" }) {
  const { t } = useTranslation();
  // null while unknown — see the header note.
  const [clients, setClients] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    fetchArray("/api/clients").then((result) => {
      if (!live || result.aborted) return;
      if (result.ok) setClients(result.data);
      else setFailed(true);
    });
    return () => {
      live = false;
    };
  }, []);

  const options = useMemo(() => {
    if (!clients) return null;
    const out = ineligibleReferrers(clients, clientId);
    return clients
      .filter((c) => !out.has(c.id))
      .map((c) => ({ id: c.id, name: c.name || "" }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [clients, clientId]);

  const label = (
    <label className="block text-sm font-medium text-foreground mb-1.5">
      {t("app.clientReferral.field")}
    </label>
  );

  if (failed) {
    return (
      <div className={className} data-referred-by-failed>
        {label}
        <p className="text-xs text-muted-foreground">{t("app.clientReferral.pickerError")}</p>
      </div>
    );
  }
  if (!options) {
    return (
      <div className={className}>
        {label}
        <div className="h-[42px] bg-accent rounded-lg animate-pulse" />
      </div>
    );
  }

  return (
    <div className={className}>
      {label}
      <select
        value={value || ""}
        onChange={(e) => onChange(e.target.value || null)}
        data-referred-by
        className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring/10 focus:border-border"
      >
        {/* "" is a real answer — "nobody told us" — and it is the default.
            It is NOT "this client came in direct": nothing here guesses. */}
        <option value="">{t("app.clientReferral.none")}</option>
        {options.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      <p className="text-xs text-muted-foreground mt-1">{t("app.clientReferral.fieldHint")}</p>
    </div>
  );
}
