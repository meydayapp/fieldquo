// app/app/clients/[id]/page.js
"use client";

import { useState, useEffect } from "react";
import LanguagePicker from "@/app/components/LanguagePicker";
import CountrySelect from "@/app/components/CountrySelect";
import { LANGUAGES } from "@/app/i18n/languages";
import { useParams, useRouter } from "next/navigation";
import DeleteConfirmModal from "@/app/components/admin/DeleteConfirmModal";
import Link from "next/link";
import {
  ArrowLeft,
  Pencil,
  X,
  Phone,
  Mail,
  MapPin,
  Building2,
  User,
  FileText,
  Receipt,
  Briefcase,
  Plus,
  Languages,
  MessageSquare,
  Hash,
  Trash2,
  UserPlus,
} from "lucide-react";
import SmsReceiptLine from "@/app/components/sms/SmsReceiptLine";
import AddressAutocomplete from "@/app/components/AddressAutocomplete";
import { formatPhoneInput } from "@/lib/validation";
import { useTranslation } from "@/app/hooks/useTranslation";
import {
  useCustomFields,
  CustomFieldInputs,
  CustomFieldsPanel,
} from "@/app/components/customFields/CustomFieldsBox";
import { reportResponseError, showError } from "@/lib/clientErrors";
import { formatAddress } from "@/lib/format/address";
import { useHasLevel } from "@/app/providers/PermissionProvider";
import ClientEquipment from "@/app/components/clients/ClientEquipment";
import FiledEmails from "@/app/components/mailbox/FiledEmails";
import ConversationTabs from "@/app/components/conversations/ConversationTabs";
import ClientPortalLink from "@/app/components/clients/ClientPortalLink";
import OpenTicketsLink from "@/app/components/tickets/OpenTicketsLink";
import { useCompanyMoney } from "@/app/providers/CompanyPreferencesProvider";
import { jobStatusLabel, jobStatusClasses } from "@/lib/jobs/statusLabels";
import StreetViewPeek from "@/app/components/StreetViewPeek";
import BridgeCallButton from "@/app/components/calls/BridgeCallButton";
import OrganizationCard from "@/app/components/clients/OrganizationCard";
import { AutoMessagesPanel } from "@/app/components/clients/AutoMessages";
import ReferredByPicker from "@/app/components/clients/ReferredByPicker";

const inputClass =
  "w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring/10 focus:border-border";

export default function ClientDetailPage() {
  const money = useCompanyMoney();
  const { t, language } = useTranslation();
  const { id } = useParams();
  const router = useRouter();
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  // Shown as "Company default (X)" in the picker so null reads as a real choice.
  const [companyLanguage, setCompanyLanguage] = useState("en");

  // ── Three controls, three endpoints, the same grid ──────────────────────
  //
  // PATCH /api/clients/[id] requires clientsProperties:full_edit, POST
  // /api/quotes requires quotes:view_create_edit and POST /api/jobs requires
  // jobs:view_create_edit. All three refuse a Worker (limited) — and all three
  // buttons were drawn for one, the two Quick Actions opening a whole builder
  // before the save came back 403.
  const canEditClient = useHasLevel("clientsProperties", "full_edit");
  // DELETE /api/clients/[id] asks for full_edit_delete — the button follows
  // the route. There was no delete control on this page at all, so a client
  // entered as a test (the owner, 2026-10-05) could not be removed by anyone.
  const canDeleteClient = useHasLevel("clientsProperties", "full_edit_delete");
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  // The private notes are the Notes dial's, not the client dial's: a member
  // may edit the client and still only READ its notes (Estimator), or not see
  // them at all (Crew). Same functions the API asks — see the Notes section
  // of lib/permissions/enforce.js.
  const canEditNotes = useHasLevel("notes", "view_edit_all");
  // The company's own extra boxes for a client. Loaded with the record so the
  // edit modal opens with the current answers, saved after the PATCH.
  const cf = useCustomFields("client", id);
  const canCreateQuote = useHasLevel("quotes", "view_create_edit");
  const canCreateJob = useHasLevel("jobs", "view_create_edit");
  // The equipment panel reads serial numbers, install dates and a service
  // history for this property — "full client and property info", which is the
  // level GET /api/clients/[id]/equipment refuses below. Drawn only for
  // someone the endpoint will answer; a Crew member on name_address_only gets
  // no panel rather than an empty one and a 403 in the console.
  const canSeeEquipment = useHasLevel("clientsProperties", "full_view");

  async function load() {
    try {
      const res = await fetch(`/api/clients/${id}`);
      if (!res.ok) {
        // A genuine 404 is a legitimate empty state — the not-found panel below
        // already says so, so don't also toast. Anything else (403, 500, …) is
        // a real failure that must not masquerade as "no such client".
        if (res.status !== 404) reportResponseError(res);
        setClient(null);
        return;
      }
      setClient(await res.json());
    } catch {
      // Network rejection: surface it instead of silently showing not-found.
      setClient(null);
      showError(t("app.clientDetail.loadError", "Couldn't load this client."));
    }
  }

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    fetch("/api/settings/business-info")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.defaultLanguage && setCompanyLanguage(d.defaultLanguage))
      .catch(() => {});
  }, []);

  function openEdit() {
    setForm({
      type: client.type || "individual",
      name: client.name || "",
      contactName: client.contactName || "",
      email: client.email || "",
      phone: client.phone || "",
      address: client.address || "",
      city: client.city || "",
      province: client.province || "",
      postalCode: client.postalCode || "",
      county: client.county || "",
      // "" when the row predates the column. Shown as "Not set" rather than
      // filled in with a guess — see CountrySelect.
      country: client.country || "",
      notes: client.notes || "",
      // Null means "follow the company default" — see LanguagePicker. Without
      // this field the API accepted a language the UI could never change, so a
      // client created in the wrong language was stuck there forever.
      language: client.language || null,
      // Client.requiresPo — read by the invoice send (lib/documents/clientPo.js).
      requiresPo: client.requiresPo === true,
      // Who sent them (Client.referredByClientId). null = nobody said, which
      // is NOT the same as "came in direct" — see the picker.
      referredByClientId: client.referredByClientId || null,
      // "No automatic emails or texts" — every client type has it. Sent as a
      // boolean; lib/clients/autoMessages.js autoMessagesUpdate keeps the
      // original date when it was already on.
      autoMessagesOff: Boolean(client.autoMessagesOffAt),
      autoMessagesOffReason: client.autoMessagesOffReason || "",
    });
    setEditing(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!cf.validate()) return;
    setSaving(true);
    setError("");
    try {
      // Below the notes write rung the field is not drawn, and it is not sent
      // either: PATCH refuses a body that would change the notes, and a form
      // echoing "" over notes it was never shown would be exactly that.
      const { notes, ...withoutNotes } = form;
      const res = await fetch(`/api/clients/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        // `scope: "everywhere"` — this page IS the client, so an edit here is
        // meant for every quote, job and invoice that carries them. PATCH
        // refuses an identity change without it (lib/clients/editScope.js),
        // which is what stops a quote's builder doing this by accident.
        body: JSON.stringify({ ...(canEditNotes ? form : withoutNotes), scope: "everywhere" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t("app.clientDetail.saveError"));
      // The record saved; the extra boxes save against it. A refusal here
      // keeps the modal open with the box's own error under it.
      try {
        await cf.save(id);
      } catch (err) {
        throw new Error(`${t("app.customFields.saveError")} ${err.message || ""}`.trim());
      }
      setEditing(false);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    setDeleteError("");
    try {
      const res = await fetch(`/api/clients/${id}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/app/clients");
        return;
      }
      setShowDelete(false);
      // What is in the way, in the reader's language: the route counts the
      // invoices, jobs and quotes and names the order to clear them.
      const body = await res.clone().json().catch(() => null);
      if (res.status === 409 && body?.code === "client_has_records" && body.counts) {
        const sentence = t("app.clientDetail.deleteBlocked", {
          name: client?.name || "",
          invoices: body.counts.invoices ?? 0,
          jobs: body.counts.jobs ?? 0,
          quotes: body.counts.quotes ?? 0,
        });
        setDeleteError(sentence);
        showError(sentence);
        return;
      }
      await reportResponseError(res, setDeleteError, t("app.clientDetail.deleteError"));
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="p-4 sm:p-6 max-w-3xl mx-auto animate-pulse space-y-4">
        <div className="h-8 w-56 bg-accent rounded" />
        <div className="h-32 bg-accent rounded-xl" />
      </div>
    );
  }

  if (!client) {
    return (
      <div className="p-4 sm:p-6 max-w-3xl mx-auto">
        <p className="text-sm text-muted-foreground">{t("app.clientDetail.notFound")}</p>
        <Link href="/app/clients" className="text-sm text-foreground underline">
          {t("app.clientNew.back")}
        </Link>
      </div>
    );
  }

  const isCompany = client.type === "company";
  const quotes = client.quotes || [];
  const invoices = client.invoices || [];
  const jobs = client.jobs || [];
  // Lists the server withheld by the reader's grid (GET /api/clients/[id]
  // `documentsHidden`). A withheld list is not drawn at all — "No quotes yet"
  // would be a false statement about a client who has ten.
  const hidden = new Set(Array.isArray(client.documentsHidden) ? client.documentsHidden : []);

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <Link
          href="/app/clients"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-2"
        >
          <ArrowLeft size={14} /> {t("app.clientNew.back")}
        </Link>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              {isCompany ? <Building2 size={22} /> : <User size={22} />}
              {client.name}
            </h1>
            <span
              className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full ${
                isCompany
                  ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {isCompany ? t("app.clientNew.company") : t("app.clientNew.homeowner")}
            </span>
            {/* Set by a callback outcome (lib/callbacks/outcomes.js). Read
                here and by the rotation builder; nothing clears it but a
                person editing the record. */}
            {client.doNotContactAt && (
              <span className="inline-block mt-1 ml-2 text-xs px-2 py-0.5 rounded-full bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300" title={client.doNotContactReason || ""}>
                {t("app.callbacks.dncBadge")}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {canEditClient && (
              <button
                onClick={openEdit}
                className="flex items-center gap-1.5 border border-border text-foreground px-4 py-2 rounded-full text-sm font-semibold hover:bg-muted"
              >
                <Pencil size={14} /> {t("app.action.edit")}
              </button>
            )}
            {canDeleteClient && (
              <button
                onClick={() => setShowDelete(true)}
                aria-label={t("app.clientDetail.deleteTitle")}
                title={t("app.clientDetail.deleteTitle")}
                data-delete-client
                className="flex items-center justify-center min-h-[40px] min-w-[40px] border border-border text-red-700 dark:text-red-300 rounded-full hover:bg-muted"
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>
        </div>
        {deleteError && (
          <div className="mt-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-sm rounded-lg px-3 py-2" data-delete-client-error>
            {deleteError}
          </div>
        )}
      </div>

      <DeleteConfirmModal
        isOpen={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        title={t("app.clientDetail.deleteTitle")}
        message={t("app.clientDetail.deleteMessage", { name: client.name })}
        itemName={client.name}
        busy={deleting}
      />

      {/* Contact info */}
      <div className="bg-card border border-border rounded-xl p-5 space-y-2.5">
        {isCompany && client.contactName && (
          <div className="flex items-center gap-2 text-sm text-foreground">
            <User size={14} className="text-muted-foreground shrink-0" />
            {client.contactName}{" "}
            <span className="text-muted-foreground">· {t("app.clientDetail.contactSuffix")}</span>
          </div>
        )}
        {client.phone && (
          <div className="flex items-center gap-2 text-sm text-foreground">
            <Phone size={14} className="text-muted-foreground shrink-0" />
            {client.phone}
            {/* From the business number, when the company has one. */}
            <BridgeCallButton kind="client" id={client.id} className="ml-auto" />
          </div>
        )}
        {client.email && (
          <div className="flex items-center gap-2 text-sm text-foreground">
            <Mail size={14} className="text-muted-foreground shrink-0" />
            {client.email}
          </div>
        )}
        {client.address && (
          <div className="flex items-center gap-2 text-sm text-foreground">
            <MapPin size={14} className="text-muted-foreground shrink-0" />
            {formatAddress(client)}
            {isCompany && (
              <span className="text-muted-foreground">· {t("app.clientDetail.office")}</span>
            )}
          </div>
        )}
        {/* The address above, from the street — checked for imagery on the
            server from this client's own row and loaded only on tap. Renders
            nothing when Google has no outdoor panorama there. */}
        {client.address && (
          <StreetViewPeek
            kind="client"
            id={client.id}
            className="pt-1"
            labels={{
              see: t("app.streetView.see"),
              hide: t("app.streetView.hide"),
              openInMaps: t("app.streetView.openInMaps"),
              frameTitle: t("app.streetView.frameTitle"),
            }}
          />
        )}
        {/* Said, rather than left as an absence.
            GET /api/clients/[id] removes the phone, the email, the contact name
            and the private notes for a member on clientsProperties
            "name_address_only" and marks the row `restricted`. Without this the
            block simply renders shorter, which reads as a client nobody has
            finished entering — and invites someone to go and collect details
            the company already holds. */}
        {client.restricted && (
          <p className="text-xs text-muted-foreground italic pt-1">
            {t("app.access.restricted", "Hidden by your access level")}
          </p>
        )}
        {isCompany && (
          <p className="text-xs text-muted-foreground pt-1">
            {t("app.clientDetail.jobSitesVary")}
          </p>
        )}
        {/* Visible without opening Edit: which language this client's documents
            and emails go out in. Says "company default" when unset rather than
            naming a language they didn't choose. */}
        <div className="flex items-center gap-2 text-sm text-foreground">
          <Languages size={14} className="text-muted-foreground shrink-0" />
          {client.language
            ? LANGUAGES.find((l) => l.code === client.language)?.nativeName ||
              client.language
            : t("app.clientDetail.companyDefaultLang", {
                lang:
                  LANGUAGES.find((l) => l.code === companyLanguage)?.nativeName ||
                  companyLanguage,
              })}
          <span className="text-muted-foreground">· {t("app.clientDetail.docsEmails")}</span>
        </div>
        {/* Said on the record, not only in the edit form: the office should
            know before raising an invoice that this client's payables desk
            wants a PO on it. */}
        {/* An organisation shows it in its Organization card below. */}
        {client.requiresPo && !isCompany && (
          <div className="flex items-center gap-2 text-sm text-foreground" data-client-requires-po>
            <Hash size={14} className="text-muted-foreground shrink-0" />
            {t("app.clientDetail.requiresPo")}
          </div>
        )}
        {/* Who sent them. Drawn only when somebody recorded it — a "Referred
            by: —" line would state that this client came in direct, which
            nobody has said (the column's own comment on why null is not a
            statement). The referrer's name links to their record, which is
            where the work they have brought in is shown. */}
        {client.referredByClient && (
          <div className="flex items-center gap-2 text-sm text-foreground" data-client-referred-by>
            <UserPlus size={14} className="text-muted-foreground shrink-0" />
            {t("app.clientReferral.referredByLine")}{" "}
            <Link href={`/app/clients/${client.referredByClient.id}`} className="underline">
              {client.referredByClient.name}
            </Link>
          </div>
        )}
        <CustomFieldsPanel
          entityType="client"
          entityId={id}
          fields={cf.fields}
          variant="rows"
          className="pt-2 border-t border-border"
        />
        {client.notes && (
          <p className="text-sm text-muted-foreground pt-2 border-t border-border">
            {client.notes}
          </p>
        )}
        {/* Said, for the same reason `restricted` is said above: a member on
            the Notes floor gets the client with its notes removed, and a
            client with no notes paragraph reads as a client nobody has
            written about. */}
        {client.notesRestricted && (
          <p className="text-xs text-muted-foreground italic pt-2 border-t border-border">
            {t("app.clientDetail.notesRestricted", "Notes hidden by your access level")}
          </p>
        )}
      </div>

      {/* Only for a client of type company — OrganizationCard returns
          nothing for anyone else, so a homeowner's page is unchanged. */}
      <OrganizationCard client={client} canEdit={canEditClient} onChanged={load} />

      {/* Only while "No automatic emails or texts" is on (any client type):
          why, since when, and what was held back. */}
      <AutoMessagesPanel client={client} />

      {/* Quick actions — each drawn only if its endpoint would accept it.
          Both of these opened a full builder for a member at view_only whose
          save the API refuses; see the note on app/app/quotes/page.js. */}
      <div className="flex flex-wrap gap-3">
        {canCreateQuote && (
          <Link
            href={`/app/quotes/new?clientId=${client.id}`}
            className="flex items-center gap-1.5 bg-inverted text-inverted-foreground px-4 py-2 rounded-full text-sm font-semibold"
          >
            <Plus size={14} /> {t("app.clientDetail.newQuote")}
          </Link>
        )}
        {canCreateJob && (
          <Link
            href={`/app/jobs/new?clientId=${client.id}`}
            className="flex items-center gap-1.5 border border-border text-foreground px-4 py-2 rounded-full text-sm font-semibold hover:bg-muted"
          >
            <Plus size={14} /> {t("app.clientDetail.newJob")}
          </Link>
        )}
      </div>

      {/* The client's own portal link — copy it, or email it from the
          company. Same level POST /api/clients/[id]/portal-link asks for
          (full client record), which is also the level that sees the token
          on the record at all; `canSeeEquipment` is that same check. */}
      {canSeeEquipment && <ClientPortalLink clientId={client.id} hasEmail={Boolean(client.email)} />}
      {/* Issues this client raised from the portal and nobody has closed. */}
      <OpenTicketsLink clientId={client.id} />

      {/* What's installed at this property, and what's still covered.
          Placed above the document lists deliberately: on a service call the
          question is "what's in this house and is it under warranty", and the
          quotes and invoices are the paperwork that follows from it. */}
      {canSeeEquipment && <ClientEquipment clientId={client.id} jobs={jobs} />}

      {/* Email exchanged with this client, filed from a connected work
          mailbox (Settings → Work email). Same level as the record itself;
          the component renders nothing when nothing has been filed. */}
      {canSeeEquipment && <FiledEmails clientId={client.id} />}

      {/* Everything said with this client on every channel — Messenger,
          Instagram, WhatsApp, texts, email, website chat, calls and the
          portal — in one timeline, with a reply on the newest one's channel.
          The same level as the email section above, plus the inbox's own
          read rung; the route refuses anyone else and this draws nothing.
          Beside it, "History": every quote, invoice, reminder and receipt
          email as it was sent (office only — its own route decides). */}
      {canSeeEquipment && <ConversationTabs clientId={client.id} />}

      {/* Related records */}
      {!hidden.has("quotes") && (
      <RelatedList
        icon={FileText}
        title={t("app.nav.quotes")}
        items={quotes}
        empty={t("app.clientDetail.noQuotes")}
        render={(q) => (
          <Link
            key={q.id}
            href={`/app/quotes/${q.id}`}
            className="flex items-center justify-between px-5 py-3 hover:bg-muted"
          >
            <span className="text-sm text-foreground">
              {q.quoteNumber || t("app.clientDetail.quoteFallback")}
            </span>
            {/* No total for a reader without showPricing — the server sent
                none (pricingHidden), and money(undefined) would draw $0. */}
            {!q.pricingHidden && (
              <span className="text-sm font-medium text-foreground">
                {money(q.total)}
              </span>
            )}
          </Link>
        )}
      />
      )}

      {!hidden.has("jobs") && (
      <RelatedList
        icon={Briefcase}
        title={t("app.nav.jobs")}
        items={jobs}
        empty={t("app.clientDetail.noJobs")}
        render={(j) => (
          <Link
            key={j.id}
            href={`/app/jobs/${j.id}`}
            className="flex items-center justify-between px-5 py-3 hover:bg-muted"
          >
            <span className="text-sm text-foreground">{j.title}</span>
            {/* Was `{j.status}` with `capitalize`, which is not a translation
                and not even a tidy-up: CSS capitalize does not treat "_" as a
                word break, so `in_progress` reached a contractor as
                "In_progress" — the raw column, in English, in plain grey. Same
                failure as the chargeback that printed `partially_refunded` on
                the invoices list. One vocabulary and one tone map now, shared
                with the jobs list and the job page. */}
            <span
              className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${jobStatusClasses(j.status)}`}
            >
              {jobStatusLabel(j.status, t)}
            </span>
          </Link>
        )}
      />
      )}

      {!hidden.has("invoices") && (
      <RelatedList
        icon={Receipt}
        title={t("app.nav.invoices")}
        items={invoices}
        empty={t("app.clientDetail.noInvoices")}
        render={(inv) => (
          <Link
            key={inv.id}
            href={`/app/invoices/${inv.id}`}
            className="flex items-center justify-between px-5 py-3 hover:bg-muted"
          >
            <span className="text-sm text-foreground">
              {inv.invoiceNumber || t("app.clientDetail.invoiceFallback")}
            </span>
            {!inv.pricingHidden && (
              <span className="text-sm font-medium text-foreground">
                {money(inv.total)}
              </span>
            )}
          </Link>
        )}
      />
      )}

      {/* The texts this client was sent and whether each one ARRIVED —
          Twilio accepting a text is not the phone getting it (a carrier
          drops texts from an unregistered number after the fact). `texts` is
          null for a member who may not see the client's phone, and then
          there is no panel at all. */}
      {Array.isArray(client.texts) && (
        <RelatedList
          icon={MessageSquare}
          title={t("app.sms.clientTexts.title")}
          items={client.texts}
          empty={t("app.sms.clientTexts.empty")}
          render={(text) => (
            <div key={text.id} className="px-5 py-3">
              <SmsReceiptLine
                text={text}
                suffix={`${new Date(text.sentAt).toLocaleString(language)} · ${text.to}`}
              />
            </div>
          )}
        />
      )}

      {/* Edit modal */}
      {editing && form && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
          onClick={() => setEditing(false)}
        >
          <div
            className="bg-card rounded-2xl w-full max-w-md p-6 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">
                {t("app.clientDetail.edit")}
              </h2>
              {/* An 18px glyph was the whole tap target — the one control that
                  gets a client out of this sheet, and the hardest to hit on a
                  phone. Negative margin keeps the icon where it was drawn
                  while the hit area grows around it. */}
              <button
                type="button"
                aria-label={t("app.action.close", "Close")}
                onClick={() => setEditing(false)}
                className="-m-2 p-2 min-h-[44px] min-w-[44px] inline-flex items-center justify-center"
              >
                <X size={18} className="text-muted-foreground" />
              </button>
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-sm rounded-lg px-3 py-2 mb-3">
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, type: "individual" })}
                  className={`border rounded-lg px-3 py-2 text-sm ${
                    form.type !== "company"
                      ? "border-inverted bg-muted font-medium"
                      : "border-border"
                  }`}
                >
                  {t("app.clientNew.homeowner")}
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, type: "company" })}
                  className={`border rounded-lg px-3 py-2 text-sm ${
                    form.type === "company"
                      ? "border-inverted bg-muted font-medium"
                      : "border-border"
                  }`}
                >
                  {t("app.clientNew.company")}
                </button>
              </div>

              <input
                required
                placeholder={
                  form.type === "company" ? t("app.clientNew.companyName") : t("app.field.name")
                }
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
              />
              {form.type === "company" && (
                <input
                  placeholder={t("app.clientNew.contactPerson")}
                  value={form.contactName}
                  onChange={(e) =>
                    setForm({ ...form, contactName: e.target.value })
                  }
                  className={inputClass}
                />
              )}
              <input
                type="email"
                placeholder={t("app.field.email")}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={inputClass}
              />
              <input
                placeholder="555-123-4567"
                value={form.phone}
                onChange={(e) =>
                  setForm({ ...form, phone: formatPhoneInput(e.target.value) })
                }
                className={inputClass}
              />
              <AddressAutocomplete
                value={form.address}
                onChange={(v) => setForm({ ...form, address: v })}
                onPlaceSelected={({ address, city, province, postalCode, county, country }) =>
                  setForm((prev) => ({
                    ...prev,
                    address,
                    city: city || prev.city,
                    province: province || prev.province,
                    postalCode: postalCode || prev.postalCode,
                    county: county || prev.county,
                    // Already ISO alpha-2 from Google. This is how the
                    // country fills itself in for existing clients, which is
                    // why nothing backfilled the column.
                    country: country || prev.country,
                  }))
                }
                placeholder={
                  form.type === "company"
                    ? t("app.clientNew.businessAddress")
                    : t("app.field.address")
                }
                className={inputClass}
              />
              {/* Fills itself in when the address is picked from the
                  autocomplete; editable here for the addresses typed by hand,
                  and for the clients created before the column existed. */}
              <CountrySelect
                id="client-country"
                value={form.country}
                onChange={(v) => setForm({ ...form, country: v })}
                className={inputClass}
              />

              {/* Drawn only for a member who may write notes. A read-only
                  textarea would invite typing into a field the save then
                  refuses; the notes themselves stay readable on the card
                  behind this form for anyone at "View all notes". */}
              {canEditNotes && (
                <textarea
                  rows={2}
                  placeholder={t("app.field.notes")}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className={inputClass}
                />
              )}

              {/* Their language drives every document and email they receive —
                  see lib/i18n/clientLanguage.js. Editable here, not only at
                  creation, because the wrong choice used to be permanent. */}
              <LanguagePicker
                value={form.language}
                onChange={(v) => setForm({ ...form, language: v })}
                companyDefault={companyLanguage}
                hint={t("app.clientDetail.langHint")}
              />

              {/* Client.referredByClientId — word of mouth between two of this
                  company's own clients, which the referrals roll-up
                  (/app/clients/referrals) credits the referrer for. Nothing to
                  do with FieldQuo's own referral programme. */}
              <ReferredByPicker
                value={form.referredByClientId}
                clientId={id}
                onChange={(v) => setForm({ ...form, referredByClientId: v })}
              />

              {/* Client.requiresPo — the invoice send stops and asks before an
                  invoice for this client goes out without a PO number. */}
              <label className="flex items-start gap-2 text-sm text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.requiresPo)}
                  onChange={(e) => setForm({ ...form, requiresPo: e.target.checked })}
                  className="mt-0.5"
                />
                <span>
                  {t("app.clientDetail.requiresPo")}
                  <span className="block text-xs text-muted-foreground">{t("app.clientDetail.requiresPoHint")}</span>
                </span>
              </label>

              {/* Client.autoMessagesOffAt — lib/clients/autoMessages.js is the
                  gate every automatic sender asks. Sending by hand still
                  works; the hint says how it differs from Do not contact. */}
              <label className="flex items-start gap-2 text-sm text-foreground cursor-pointer" data-auto-messages-toggle>
                <input
                  type="checkbox"
                  checked={Boolean(form.autoMessagesOff)}
                  onChange={(e) => setForm({ ...form, autoMessagesOff: e.target.checked })}
                  className="mt-0.5"
                />
                <span>
                  {t("app.autoMessages.toggle")}
                  <span className="block text-xs text-muted-foreground">{t("app.autoMessages.toggleHint")}</span>
                </span>
              </label>
              {form.autoMessagesOff && (
                <input
                  placeholder={t("app.autoMessages.reasonPlaceholder")}
                  value={form.autoMessagesOffReason}
                  maxLength={300}
                  onChange={(e) => setForm({ ...form, autoMessagesOffReason: e.target.value })}
                  className={inputClass}
                />
              )}

              <CustomFieldInputs cf={cf} />

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-inverted text-inverted-foreground py-2.5 rounded-lg text-sm font-semibold disabled:opacity-60"
              >
                {saving ? t("app.action.saving") : t("app.clientDetail.saveChanges")}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function RelatedList({ icon: Icon, title, items, empty, render }) {
  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="flex items-center gap-2 px-5 py-3 border-b border-border">
        <Icon size={15} className="text-muted-foreground" />
        <h2 className="font-semibold text-foreground text-sm">{title}</h2>
        <span className="text-xs text-muted-foreground">({items.length})</span>
      </div>
      {items.length === 0 ? (
        <p className="px-5 py-6 text-sm text-muted-foreground text-center">{empty}</p>
      ) : (
        <div className="divide-y divide-border">{items.map(render)}</div>
      )}
    </div>
  );
}
