// app/app/jobs/[id]/JobDetail.js
//
// Job detail: the page a crew opens on site. Structured around what someone
// standing in a driveway needs — who, where, when, what's left — rather than
// around the shape of the database record.
//
// Visits are still most of the substance here — assignment, checklists and
// photos live on JobVisit, not on the job itself, so the visit list stays the
// main body rather than a footnote. The one thing the job now owns directly is
// its own start/end (below the "needs a date" banner): a two-week repaint has
// no single site trip to hang a date off, and forcing one into a visit was
// the gap this page used to have.
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  JOB_STATUSES,
  jobStatusLabel,
  jobStatusClasses,
} from "@/lib/jobs/statusLabels";
import JobCosting from "@/app/components/jobs/JobCosting";
import { CustomFieldsPanel } from "@/app/components/customFields/CustomFieldsBox";
import JobMaterials from "@/app/components/jobs/JobMaterials";
import JobSelections from "@/app/components/jobs/JobSelections";
import JobTasks from "@/app/components/jobs/JobTasks";
import JobPlan from "@/app/components/jobs/JobPlan";
import { useJobSection, JobSectionToggle } from "@/app/components/jobs/JobSection";
import Link from "next/link";
import { useTranslation } from "@/app/hooks/useTranslation";
import JobPhotoCurator from "@/app/components/jobs/JobPhotoCurator";
import EquipmentUseLog from "@/app/components/jobs/EquipmentUseLog";
import InstalledEquipment from "@/app/components/jobs/InstalledEquipment";
import JobPhotoTimeline from "@/app/components/jobs/JobPhotoTimeline";
import SuggestedTasks from "@/app/components/jobs/SuggestedTasks";
import VisitChecklist from "@/app/components/jobs/VisitChecklist";
import JobChecklist from "@/app/components/checklists/JobChecklist";
import VisitStatus from "@/app/components/jobs/VisitStatus";
import { visitStatusLabel, visitStatusClasses } from "@/lib/jobs/visitStatus";
import { isVisitOutsideJobRange } from "@/lib/jobs/visitInRange";
import { callbackReasonLabel } from "@/lib/jobs/callbackReasons";
import ChangeOrders from "@/app/components/jobs/ChangeOrders";
import JobDocuments from "@/app/components/jobs/JobDocuments";
import WaiversCard from "@/app/components/waivers/WaiversCard";
import PrepGuideCard from "@/app/components/jobs/PrepGuideCard";
import FiledEmails from "@/app/components/mailbox/FiledEmails";
import ConversationTabs from "@/app/components/conversations/ConversationTabs";
import JobSubcontractors from "@/app/components/jobs/JobSubcontractors";
import PriceRequestsPanel from "@/app/components/subRequests/PriceRequestsPanel";
import JobCommissions from "@/app/components/commissions/JobCommissions";
import DailyLog from "@/app/components/jobs/DailyLog";
import { SiteVisitRows } from "@/app/components/quotes/SiteVisitPanel";
import {
  ArrowLeft,
  Pencil,
  AlertCircle,
  Calendar,
  User,
  MapPin,
  Phone,
  Plus,
  FileText,
  Trash2,
  Archive,
  ClipboardList,
  ScanLine,
  MessagesSquare,
} from "lucide-react";
import { useFeatureFlags } from "@/app/providers/FeatureProvider";
import { formatAddress } from "@/lib/format/address";
import { formatDistanceM } from "@/lib/geo/distance";
import DirectionsButtons from "@/app/components/jobs/DirectionsButtons";
import StreetViewPeek from "@/app/components/StreetViewPeek";
import { useRouter } from "next/navigation";
import { usePermissions } from "@/app/providers/PermissionProvider";
import { hasLevel, seesOnlyAssignedJobs } from "@/lib/permissions/enforce";
import { can } from "@/lib/permissions";
import DeleteConfirmModal from "@/app/components/admin/DeleteConfirmModal";
import PaymentScheduleCard from "./PaymentScheduleCard";
import JobClientPo from "@/app/components/jobs/JobClientPo";
import OpenTicketsLink from "@/app/components/tickets/OpenTicketsLink";
import BridgeCallButton from "@/app/components/calls/BridgeCallButton";
import OtherContacts from "@/app/components/clients/OtherContacts";
import { AutoMessagesNotice } from "@/app/components/clients/AutoMessages";

// ── One STATUS_STYLES held two vocabularies, and lost a key doing it ───────
//
// The map that used to live here keyed JOB statuses and VISIT statuses off the
// same object — and had no `unscheduled` entry, which is where every job
// auto-created from an accepted quote lands. Six keys covering two enums looks
// exhaustive without being exhaustive over either, and the one it dropped was
// the state that most needs to catch the eye: a job with no date fell through
// to the same grey a cancelled job gets, while the jobs LIST painted it purple.
// Same job, one click apart, opposite instructions.
//
// So each vocabulary now answers for itself — jobStatusClasses() over
// `enum JobStatus`, visitStatusClasses() over the visit strings — and
// check:job-status-vocabulary drives both against prisma/schema.prisma.

function formatDateTime(value) {
  if (!value) return "Not scheduled";
  return new Date(value).toLocaleString("en-CA", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// startDate/endDate are calendar dates, not moments — no time-of-day to show,
// and UTC so the day printed is the day that was stored regardless of where
// the browser sits (same reasoning as documentFormatters' date()).
function formatDateOnly(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-CA", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function JobDetail({ jobId }) {
  const { t, language } = useTranslation();

  // Same question the route asks, asked of the same grid. usePermissions()
  // returns null while unresolved, and hasLevel(null) is false — so the button
  // arrives a beat late rather than flashing and vanishing.
  const router = useRouter();
  const caller = usePermissions();
  const canDeleteJob = hasLevel(caller, "jobs", "view_create_edit_delete");
  // ── The three controls a Crew member could press and never use ───────────
  //
  // PATCH /api/jobs/[id] requires jobs:view_create_edit (requireLevel, "edit
  // jobs"). The Crew preset sits at jobs:view_only — see the note on that
  // level in lib/permissions/enforce.js — and this is the page a crew opens on
  // site. So the status <select>, Edit and Archive were three refusals dressed
  // as controls, on the busiest screen in the product for the largest group of
  // people using it. Archive was the worst of them: its own comment claimed it
  // was "offered to anyone who can edit the job", and nothing had ever asked.
  //
  // The badge stays either way, so nobody loses the ability to SEE the status;
  // what goes is the dropdown that answers 403. Same level the route enforces,
  // asked of the same grid — not a role, because an owner who doesn't want
  // Managers editing jobs sets the grid, and a hardcoded role here would
  // contradict it.
  const canEditJob = hasLevel(caller, "jobs", "view_create_edit");
  // ── The rest of the page's doors, asked of the rules behind them ─────────
  //
  // The 2026-10-03 role-access audit walked this page as each preset and
  // found five more links that open onto a refusal for the person reading
  // the page on site: the quote (quotes: none), a new invoice (invoices
  // below create), a callback job and "Set dates" (jobs below edit), and
  // booking a visit (schedule below "edit their own" — POST .../visits).
  // Same questions the routes ask, so the link is offered exactly when the
  // page behind it will open.
  const canOpenQuote = hasLevel(caller, "quotes", "view_only");
  const canRaiseInvoice = hasLevel(caller, "invoices", "view_create_edit");
  const canBookVisit = hasLevel(caller, "schedule", "edit_own");
  // POST /api/tasks requires task:create (supervisor and up). An unresolved
  // provider falls open, as everywhere else on this page.
  const canCreateTasks = !caller || can(caller.role, "task:create");
  // The job's crew-chat room: the GET hands back its id only to a member of
  // the room (lib/company/chat/store.js jobRoomIdFor — the office, and the
  // crew booked on the visits), so the id's presence IS the permission. Off
  // with the team_chat feature, whose page would refuse the link anyway.
  const chatFlag = useFeatureFlags()?.team_chat;
  const chatUsable = !chatFlag || chatFlag.usable !== false;
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Archiving is the answer for a job that CAN'T be deleted — one carrying
  // approved hours or tasks. Cancelling it would say something untrue about
  // work that actually happened; filing it away says only "I'm done looking
  // at this", and it is reversible.
  async function setArchived(archived) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/jobs/${jobId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ archived }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => null);
        throw new Error(
          d?.error || t("app.jobs.archiveFailed", "That didn't save."),
        );
      }
      const updated = await res.json();
      setJob((j) => ({ ...j, archivedAt: updated.archivedAt }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function deleteJob() {
    setDeleting(true);
    setError("");
    try {
      const res = await fetch(`/api/jobs/${jobId}`, { method: "DELETE" });
      if (!res.ok) {
        const d = await res.json().catch(() => null);
        // 409 is the server explaining that this job carries records of work.
        // Surfaced verbatim — it names what is attached and what to do
        // instead, which a generic "couldn't delete" would throw away.
        throw new Error(
          d?.error ||
            t("app.jobs.deleteFailed", "That job couldn't be deleted."),
        );
      }
      router.push("/app/jobs");
    } catch (err) {
      setError(err.message);
      setConfirmDelete(false);
    } finally {
      setDeleting(false);
    }
  }
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // True right after THIS screen flipped the job to completed: the cost
  // review opens itself once. A job that arrives already completed shows the
  // review card instead and waits to be clicked.
  const [reviewPrompt, setReviewPrompt] = useState(false);
  // Bumped when the subcontractor panel writes an agreed amount or a
  // payment, so the costing panel above it re-reads the total it shows.
  const [costingKey, setCostingKey] = useState(0);
  // The two sections this page draws itself. Declared up here with the other
  // state, ABOVE the loading/not-found returns below — a hook under an early
  // return is React #310, and the shape scripts/check-job-page-hooks.mjs was
  // written to catch. Every other card on the page owns its own.
  const clientSection = useJobSection(jobId, "client");
  const visitsSection = useJobSection(jobId, "visits");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/jobs/${jobId}`);
      if (!res.ok) {
        const d = await res.json().catch(() => null);
        throw new Error(
          d?.error ||
            (res.status === 404 ? "Job not found." : "Couldn't load."),
        );
      }
      setJob(await res.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    load();
  }, [load]);

  async function setStatus(status) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/jobs/${jobId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => null);
        // Surfaces the granular permission message rather than a generic
        // failure — "your access level doesn't allow you to edit jobs" tells
        // someone what to ask their manager for.
        throw new Error(d?.error || "Couldn't update status.");
      }
      await load();
      if (status === "completed") setReviewPrompt(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-4 animate-pulse">
        <div className="h-8 bg-accent rounded w-1/3" />
        <div className="h-40 bg-accent rounded-xl" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="p-4 sm:p-6 max-w-lg mx-auto">
        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl p-5">
          <div className="flex items-center gap-2 text-red-700 dark:text-red-300 font-semibold">
            <AlertCircle size={18} /> {error || "Job not found."}
          </div>
          <Link
            href="/app/jobs"
            className="mt-3 inline-block text-sm text-red-700 dark:text-red-300 underline"
          >
            {t("app.job.backToJobs")}
          </Link>
        </div>
      </div>
    );
  }

  const completedVisits = job.visits?.filter(
    (v) => v.status === "completed",
  ).length;

  // Where the crew drives to: the site, else an individual's own address.
  // The same rule the server applies to the Street View
  // (lib/maps/streetView.js addressForRecord), so the two never point at
  // different houses.
  const workAddress =
    job.siteAddress || (job.client?.type !== "company" ? formatAddress(job.client) : "");

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6">
      <Link
        href="/app/jobs"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft size={14} />
        {t("app.jobs.title")}
      </Link>

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-foreground">{job.title}</h1>
            <span
              className={`text-xs px-2.5 py-1 rounded-full border ${jobStatusClasses(job.status)}`}
            >
              {jobStatusLabel(job.status, t)}
            </span>
            {/* Job.completedAt was stamped on completion and read NOWHERE in
                this tree — written and never shown, which is failure class #1
                in AGENTS.md and why the owner could not see "job finished"
                or when. The badge says a job is Completed; this says when,
                which is the fact a contractor is actually reaching for. */}
            {job.status === "completed" && job.completedAt && (
              <span className="text-xs text-muted-foreground">
                {t("app.jobDetail.finishedOn", "Finished {date}", { date: formatDateOnly(job.completedAt) })}
              </span>
            )}
            {/* Status and archived are different facts, so they get different
                badges. A job can be Completed AND filed away, or Cancelled and
                still sitting in the list. */}
            {/* What the client raised about this job from their portal —
                drawn only when something is open. */}
            <OpenTicketsLink jobId={job.id} />
            {job.archivedAt && (
              <span className="text-xs px-2.5 py-1 rounded-full border border-border bg-muted text-muted-foreground">
                {t("app.jobs.archived", "Archived")}
              </span>
            )}
          </div>
          {job.quote && canOpenQuote && (
            <p className="text-sm text-muted-foreground mt-1">
              From quote{" "}
              <Link
                href={`/app/quotes/${job.quote.id}`}
                className="underline hover:text-foreground"
              >
                {job.quote.quoteNumber}
              </Link>
            </p>
          )}
          {/* Entered after the fact on /app/jobs/import. Said plainly, because
              the rest of this page reads exactly like a job the software ran:
              the difference — no email, no text, no review request, ever — is
              the promise that screen made and this one keeps. */}
          {job.historicalImportedAt && (
            <p className="text-sm text-muted-foreground mt-1" data-historical-note>
              {t("app.pastJobs.note", "Entered as a past job on {date} — no messages were sent.", {
                date: formatDateOnly(job.historicalImportedAt),
              })}
            </p>
          )}
        </div>

        {/* Wraps, and on a phone the status picker takes its own full-width
            row with the buttons underneath. As one row that could not wrap,
            Work order + status + Edit + Archive + Delete ran past a phone's
            edge and Archive/Delete were cut off (owner, 2026-10-02). */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto sm:shrink-0">
          {/* The crew's copy of the quote — per area, scope, hours, the
              estimator's crew note, a tick and photos; no prices. Offered to
              everyone who can open the job, because the crew are its readers
              (lib/workOrder/url.js). Only a job with a quote has one. */}
          {job.quoteId && (
            <Link
              href={`/app/jobs/${jobId}/work-order`}
              className="inline-flex items-center gap-1.5 border border-border text-foreground px-3 py-2 rounded-lg text-sm font-semibold"
            >
              <ClipboardList size={13} />
              {t("app.workOrder.link", "Work order")}
            </Link>
          )}
          {job.chatRoomId && chatUsable && (
            <Link
              href={`/app/chat?room=${encodeURIComponent(job.chatRoomId)}`}
              data-open-job-chat
              className="inline-flex items-center gap-1.5 border border-border text-foreground px-3 py-2 rounded-lg text-sm font-semibold"
            >
              <MessagesSquare size={13} />
              {t("app.companyChat.openJobChat")}
            </Link>
          )}
          {canEditJob && (
            <select
              data-tour="job-status"
              value={job.status}
              disabled={busy}
              onChange={(e) => setStatus(e.target.value)}
              className="order-first w-full sm:order-none sm:w-auto border border-border rounded-lg px-3 py-2 text-sm bg-card disabled:opacity-60"
            >
              {JOB_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {jobStatusLabel(s, t)}
                </option>
              ))}
            </select>
          )}
          {canEditJob && (
            <Link
              href={`/app/jobs/${jobId}/edit`}
              className="inline-flex items-center gap-1.5 border border-border text-foreground px-3 py-2 rounded-lg text-sm font-semibold"
            >
              <Pencil size={13} />
              {t("app.action.edit")}
            </Link>
          )}

          {/* ── Delete ──────────────────────────────────────────────────────
              DELETE /api/jobs/[id] has existed all along with nothing calling
              it, so a job could never be removed from the UI at all.

              Gated on the SAME grid level the route enforces, not on a role.
              An owner who doesn't want Managers deleting jobs sets their Jobs
              permission to "view, create, edit" instead of "…and delete" —
              which is now editable per person under Manage Team → Edit access.
              Hardcoding a role here would contradict the grid.

              The server still refuses a job carrying time entries or tasks;
              this button can't know that in advance, so the refusal arrives as
              a sentence rather than being pre-empted with a guess. */}
          {/* Archive / Restore. Offered to anyone who can edit the job, because
              filing something away destroys nothing and is undone by pressing
              the same button again — and now actually ASKED, rather than
              claimed in this comment while the button rendered for everyone.
              It PATCHes the same route the status dropdown does. */}
          {canEditJob && (
            <button
              type="button"
              onClick={() => setArchived(!job.archivedAt)}
              disabled={busy}
              className="inline-flex items-center gap-1.5 border border-border text-foreground px-3 py-2 rounded-lg text-sm font-semibold disabled:opacity-60"
            >
              <Archive size={13} />
              {job.archivedAt
                ? t("app.jobs.restore", "Restore")
                : t("app.jobs.archive", "Archive")}
            </button>
          )}

          {canDeleteJob && (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              disabled={busy}
              className="inline-flex items-center gap-1.5 border border-border text-muted-foreground hover:text-destructive px-3 py-2 rounded-lg text-sm font-semibold disabled:opacity-60"
            >
              <Trash2 size={13} />
              {t("app.action.delete", "Delete")}
            </button>
          )}
        </div>
      </div>

      <DeleteConfirmModal
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={deleteJob}
        title={t("app.jobs.deleteTitle", "Delete this job?")}
        message={t(
          "app.jobs.deleteBody",
          "The job and its visits are removed for good. The quote and any invoice stay where they are. If work has already been logged against it, cancel it instead.",
        )}
        itemName={job.title}
        busy={deleting}
      />

      {error && (
        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Needs a date — the clear call to action the badge only hinted at. A job
          fresh off an accepted quote lands here unscheduled. Two honest ways
          out, not one: a visit is a TRIP to the address (an assessment, a
          repair call), and plenty of jobs — a two-week repaint with no site
          visit of its own — need only the work's own start/end instead. Either
          flips the job to "scheduled" automatically (POST .../visits and PATCH
          .../[id] both do it, from `unscheduled` only), so this banner is never
          steering someone toward a visit that isn't the right recommendation. */}
      {job.status === "unscheduled" && (canEditJob || canBookVisit) && (
        <div className="bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900 rounded-xl px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-sm text-purple-800 dark:text-purple-200">
            <Calendar size={16} className="shrink-0" />
            {t(
              "app.job.needsDateBanner",
              "This job needs a date — schedule a visit, or set the work's own start and end dates.",
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {canEditJob && (
              <Link
                href={`/app/jobs/${jobId}/edit`}
                className="inline-flex items-center gap-1.5 border border-purple-300 dark:border-purple-800 text-purple-800 dark:text-purple-200 px-3 py-1.5 rounded-lg text-sm font-semibold"
              >
                {t("app.job.setDates", "Set dates")}
              </Link>
            )}
            {canBookVisit && (
              <Link
                href={`/app/jobs/${jobId}/visits/new`}
                className="inline-flex items-center gap-1.5 bg-purple-600 text-white px-3 py-1.5 rounded-lg text-sm font-semibold"
              >
                <Plus size={14} /> {t("app.job.scheduleVisit", "Schedule a visit")}
              </Link>
            )}
          </div>
        </div>
      )}

      {/* The work's own dates, when set — independent of any visit. Shown
          whether or not the banner above is visible, so a job that already
          has dates but is picking up a follow-up visit still shows them. */}
      {job.startDate && (
        <div className="bg-card border border-border rounded-xl px-4 py-3 flex items-center gap-2 text-sm text-foreground">
          <Calendar size={16} className="shrink-0 text-muted-foreground" />
          <span>
            {t("app.job.workDates", "Work scheduled")}:{" "}
            <span className="font-medium">{formatDateOnly(job.startDate)}</span>
            {job.endDate && (
              <>
                {" – "}
                <span className="font-medium">{formatDateOnly(job.endDate)}</span>
              </>
            )}
            {!job.endDate && (
              <span className="text-muted-foreground">
                {" "}
                ({t("app.job.noEndDateYet", "no end date yet")})
              </span>
            )}
            {/* Said, so nobody mistakes a date FieldQuo filled from the
                visits for one a person decided (lib/jobs/visitDates.js). */}
            {(job.startDateFromVisits || job.endDateFromVisits) && (
              <span className="text-muted-foreground" data-dates-from-visits>
                {" · "}
                {t("app.job.datesFromVisits", "from the visits")}
              </span>
            )}
          </span>
        </div>
      )}

      {/* Callback banners — both directions. A job pointing BACK at an
          original (this job IS the callback), and a job that has already had
          returns booked against it (this job HAS callbacks). Both are just
          links; the KPI dashboard is where the rate lives. */}
      {job.originalJob && (
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-xl px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
          {t("app.job.isCallbackFor", "This job is a callback")}
          {job.callbackReason && ` (${callbackReasonLabel(job.callbackReason, t)})`}
          {" — "}
          <Link href={`/app/jobs/${job.originalJob.id}`} className="underline">
            {job.originalJob.title}
          </Link>
          {/* Which piece of the client's kit a WARRANTY callback is about, with
              the cover state the server computed — a blank date arrives as
              "unknown" and is said so, never as expired. */}
          {job.warrantyEquipment && (
            <span className="block mt-1">
              {t("app.installed.callbackAbout", "About: {name}", { name: job.warrantyEquipment.name })}
              {" — "}
              {job.warrantyEquipment.warranty?.state === "unknown"
                ? t("app.equipment.warrantyUnknown", "Warranty not recorded")
                : job.warrantyEquipment.warranty?.state === "expired"
                  ? t("app.equipment.warrantyEnded", "Cover ended {date}", {
                      date: new Date(job.warrantyEquipment.warranty.endsAt).toLocaleDateString(language),
                    })
                  : t("app.equipment.warrantyUntil", "Covered until {date}", {
                      date: new Date(job.warrantyEquipment.warranty.endsAt).toLocaleDateString(language),
                    })}
              {" · "}
              <Link href={`/app/clients/${job.warrantyEquipment.clientId}`} className="underline">
                {t("app.installed.openClient", "Open the client record")}
              </Link>
            </span>
          )}
        </div>
      )}
      {job.callbackJobs?.length > 0 && (
        <div className="bg-card border border-border rounded-xl px-4 py-3 text-sm">
          <p className="font-medium text-foreground mb-1.5">
            {t("app.job.hasCallbacks", "Callback jobs for this one")}
          </p>
          <ul className="space-y-1">
            {job.callbackJobs.map((cb) => (
              <li key={cb.id}>
                <Link href={`/app/jobs/${cb.id}`} className="underline text-foreground">
                  {cb.title}
                </Link>
                {cb.callbackReason && (
                  <span className="text-muted-foreground"> — {callbackReasonLabel(cb.callbackReason, t)}</span>
                )}
                {cb.warrantyEquipment && (
                  <span className="text-muted-foreground"> · {cb.warrantyEquipment.name}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Empty for every job whose company has no structured payment
          schedule — see lib/paymentSchedule/run.js. */}
      {/* changeOrders so the card can say that its frozen stage amounts don't
          cover agreed changes — see the card's own header for why the stages
          are deliberately NOT recomputed. */}
      <PaymentScheduleCard jobId={job.id} stages={job.paymentStages} changeOrders={job.changeOrders} />

      {/* Client — the details someone needs before they set off */}
      <div
        data-tour="job-client"
        className="bg-card border border-border rounded-xl p-5"
      >
        <h2 className="font-semibold text-foreground mb-4">
          <JobSectionToggle section={clientSection}>
            {t("app.job.client")}
          </JobSectionToggle>
        </h2>
        <div id={clientSection.bodyId} hidden={!clientSection.open}>
          <div className="grid gap-4 sm:grid-cols-2">
            {/* The four labels were English literals on the one page a crew
                stares at all day. app.field.* already carries these exact words
                in all nine languages (the client form reads them) — a second
                copy would be the same word translated twice, and the copy is the
                one that rots. */}
            <Field icon={User} label={t("app.field.name")} value={job.client?.name} />
            <Field
              icon={Phone}
              label={t("app.field.phone")}
              value={
                job.client?.phone ? (
                  <span className="inline-flex flex-wrap items-center gap-2">
                    <a
                      href={`tel:${job.client.phone}`}
                      className="text-foreground underline"
                    >
                      {job.client.phone}
                    </a>
                    {/* From the business number, when the company has one. */}
                    <BridgeCallButton kind="job" id={job.id} />
                  </span>
                ) : (
                  <Absent client={job.client} t={t} />
                )
              }
            />
            <Field
              icon={MapPin}
              label={t("app.field.address")}
              value={
                job.client?.address ? (
                  // Opens the device's default maps app — the single most-used
                  // action on this page for anyone in a vehicle.
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(
                      formatAddress(job.client),
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground underline"
                  >
                    {/* Was address + city, which duplicated the city and also
                        disagreed with the maps link above it. One formatter now,
                        so the text and the destination match. */}
                    {formatAddress(job.client)}
                  </a>
                ) : (
                  // The address is NOT one of the restricted fields — a member on
                  // name_address_only gets it in full — so a blank one here is a
                  // genuine blank, and Absent says so.
                  <Absent client={job.client} t={t} />
                )
              }
            />
            <Field
              icon={FileText}
              label={t("app.field.email")}
              value={job.client?.email || <Absent client={job.client} t={t} />}
            />
            {/* An organisation's other people (site contact, accounts
                payable…). Nothing for a homeowner or a member who may not see
                contact details. */}
            <OtherContacts client={job.client} />
            {/* Said here too, where the crew and office look before a visit. */}
            <AutoMessagesNotice client={job.client} />
            {/* Where the work is, when it is not where the bill goes. Only when
                set — null means NOT ASKED (Job.siteAddress), and printing the
                client's address here instead would be the invented default that
                column's comment warns against. Same maps link as above. */}
            {job.siteAddress && (
              <Field
                icon={MapPin}
                label={t("app.job.siteAddress")}
                value={
                  <>
                    <a
                      href={`https://maps.google.com/?q=${encodeURIComponent(job.siteAddress)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-foreground underline"
                    >
                      {job.siteAddress}
                    </a>
                    {/* Whether the distance chips on the timesheet can say
                        anything for this job. A geocode that failed is not an
                        error to the office, but it is a fact they can fix by
                        tidying the address. */}
                    {job.latitude == null && (
                      <span className="block text-xs text-muted-foreground mt-0.5">
                        {t("app.job.siteNotPinned")}
                      </span>
                    )}
                  </>
                }
              />
            )}
          </div>
          {/* How to get there, and what it looks like when you do. Directions
              go to where the WORK is: the site address, else the client's own
              address only for an individual — a company client's address is an
              office, and sending a crew there is the mistake Job.siteAddress
              exists to prevent. The Street View resolves the same address on
              the server (lib/maps/streetViewTarget.js) and loads only on tap. */}
          {workAddress && (
          <div className="mt-4 pt-3 border-t border-border space-y-3">
            <DirectionsButtons t={t} address={workAddress} />
            <StreetViewPeek
              kind="job"
              id={job.id}
              labels={{
                see: t("app.streetView.see"),
                hide: t("app.streetView.hide"),
                openInMaps: t("app.streetView.openInMaps"),
                frameTitle: t("app.streetView.frameTitle"),
              }}
            />
          </div>
          )}
          {/* The company's own extra boxes (Settings > Custom fields), answered
              ones only. Renders nothing for a company that defined none. */}
          <CustomFieldsPanel
            entityType="job"
            entityId={job.id}
            variant="rows"
            className="mt-4 pt-3 border-t border-border"
          />
          {/* The client's PO number — carried from the quote, typed here when
              it arrives after approval, and copied onto the job's draft
              invoices on save. See JobClientPo. */}
          <JobClientPo job={job} canEdit={canEditJob} onSaved={load} />
        </div>
      </div>

      {/* What the work is done in — "Uppers: BM Chantilly Lace OC-65, satin,
          2 coats" — directly under the job's own facts, because the crew
          reading this page on site needs it before anything below. Copied
          from the quote when the job was created; "Pull from quote" for
          older jobs. Read-only for anyone who cannot edit the job (the card
          asks the route, lib/jobs/selectionsAccess.js). */}
      <JobSelections jobId={job.id} />

      {/* Visits */}
      {/* What the job has actually cost. Renders itself away when nothing has
          been recorded and for anyone without the jobCosting toggle. */}
      <JobCosting
        jobId={job.id}
        jobStatus={job.status}
        costReviewedAt={job.costReviewedAt}
        autoOpenReview={reviewPrompt}
        refreshKey={costingKey}
        onReviewed={() => {
          setReviewPrompt(false);
          load();
        }}
      />

      {/* The companies hired for a fixed price on this job — the electrician,
          the roofer. Directly under the costing because their agreed amounts
          ARE the subcontract line it just reported, and this is where those
          amounts, the status and the payments are written. Renders itself
          away for someone who can neither see a sub on the job nor add one. */}
      <JobSubcontractors jobId={job.id} onChanged={() => setCostingKey((k) => k + 1)} />

      {/* "Request prices from subs" for this job — the answers land in the
          side-by-side compare on the job's quote (the compare lives on a
          quote). Absent for a job with no quote, and for a member who may
          not use it (the panel hides itself on the route's refusal). */}
      {job.quoteId && <PriceRequestsPanel jobId={job.id} />}

      {/* Who earns commission on this job, and what they have earned from the
          money collected so far. Under the costing and the subs because on
          the gross-profit basis it is computed FROM them — keyed on the same
          refresh so a sub's agreed amount changing re-reads it. Renders
          itself away while commissions are off, and shows a crew member only
          their own row (lib/commissions/access.js). */}
      <JobCommissions jobId={job.id} refreshKey={costingKey} />

      {/* The plan: the approved quote's lines as ordered steps with
          dependencies, and the crew day view under it. Above the change
          orders because an approved change order lands here as a step.
          Keyed on the change orders so an approval re-reads the plan. */}
      {/* jobStatus + onFinishJob: the plan is the one place that knows the
          work is over, so it is where the job is offered as finished — and
          setStatus("completed") already opens the close-out that asks for
          hours, materials and receipts. */}
      <JobPlan
        jobId={job.id}
        onChanged={load}
        jobStatus={job.status}
        onFinishJob={() => setStatus("completed")}
        key={`plan-${(job.changeOrders || []).map((c) => `${c.id}:${c.status}`).join(",")}`}
      />

      {/* Scope changes agreed after the quote was accepted — see the
          ChangeOrder model's own header for why this is a deliberate log,
          never inferred from a quote or invoice edit. */}
      <ChangeOrders jobId={job.id} changeOrders={job.changeOrders} onChanged={load} />

      {/* What has to be bought before the crew leaves the yard. Sits under the
          costing because it is the same bill of materials — one derived from
          the quote's takeoff — seen from the other end: the cost panel asks
          whether the price covers it, this asks whether it has been bought. */}
      <JobMaterials jobId={job.id} />

      {/* A receipt for anything bought for this job — not just a line on the
          buy list above. Opens the receipts book with the camera ready and
          this job as a HINT to the suggestion (?jobId=), never a link: the
          person still confirms where it goes. Everyone who can see the job
          can record their own receipt (Expenses, lowest rung). */}
      <div className="mt-3 flex justify-end">
        <Link
          href={`/app/receipts?snap=1&jobId=${encodeURIComponent(job.id)}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ScanLine size={14} /> {t("app.jobDetail.scanReceipt")}
        </Link>
      </div>

      {/* Which of the company's own equipment came along. Sits next to the
          buy list for the same reason: it's the other thing a crew brings to
          a job besides materials, and it's just as cheap to tick off. See
          the component's own header for why no dollar figure shows here. */}
      <EquipmentUseLog jobId={job.id} />

      {/* The CLIENT's equipment at this address — the furnace we put in, and
          its warranty. Deliberately a second panel next to the company's
          own kit, titled so the two cannot be read as one; the owner opened
          "Equipment used" looking for this. Draws nothing for a member who
          may not read client equipment. See the component's header. */}
      <InstalledEquipment job={job} onJobChanged={load} />

      {/* And what has to be DONE on it. Sits beside the buy list because the
          owner named them in one breath — "materials to buy, tasks from the
          notes" — and because they answer the two halves of the same question
          somebody asks in the van. */}
      <JobTasks jobId={job.id} />

      {/* The paperwork — plans, permits, warranties. Sits with the buy list
          and the to-dos because it answers the third thing asked in the van:
          what does the drawing say. A revision never overwrites its
          predecessor; see the component's own header. */}
      <JobDocuments jobId={job.id} />

      {/* Waivers attached to this job (and, through the quote, the ones
          signed before it existed): who signed, who is still waited on,
          send the link again. The signed PDF is in the Documents card
          above as kind "waiver". */}
      <WaiversCard target={{ jobId: job.id }} editable={canEditJob} />

      {/* What the client was asked to do before the crew arrives, and when
          they were (or will be) told. Under Documents because the sent guide
          is filed there. Office information — when it goes, to which email,
          the send / don't-send controls — so a crew member scoped to their
          own jobs does not get the card (the owner, 2026-10-04 live test),
          and GET /api/jobs/[id]/prep-guide refuses them the same way. */}
      {!seesOnlyAssignedJobs(caller) && <PrepGuideCard jobId={job.id} />}

      {/* Email with the client about this job, filed from a connected work
          mailbox (Settings → Work email) — by the job's quote or invoice
          number in the subject, or as the client's open job. The route
          scopes it to jobs this member can see; nothing filed, nothing drawn. */}
      <FiledEmails jobId={job.id} />

      {/* The client's conversation on every channel, narrowed to this job's
          window when the client has other jobs (quote → completed + 30
          days), with "All of this client's messages" to lift it. The route
          asks the inbox's read rung as well as the job's own scope, so a crew
          member who cannot read Messages gets nothing drawn here. */}
      {/* …and "History": the quote, invoice, reminder and receipt emails
          about this job as they were sent. Office only — GET
          /api/jobs/[id]/email-history refuses a member scoped to their own
          jobs, and the tab is then not drawn. */}
      <ConversationTabs jobId={job.id} />

      {/* What actually happened, one row per day. Above Visits deliberately:
          a visit is what was PLANNED for a day and this is what came of it,
          and the audit found the two had never met — JobVisit.notes is a
          pre-visit brief nothing ever sends. */}
      <DailyLog jobId={job.id} />

      <div
        data-tour="job-visits"
        className="bg-card border border-border rounded-xl p-5"
      >
        <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
          {/* flex-1 so the toggle inside the heading spans the row rather
              than just the word "Visits" — the buttons beside it keep their
              own width, and they stay reachable while the list is folded. */}
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold text-foreground">
              <JobSectionToggle section={visitsSection}>
                {t("app.job.visits")}
              </JobSectionToggle>
            </h2>
            {job.visits?.length > 0 && (
              <p className="text-xs text-muted-foreground mt-0.5">
                {completedVisits} of {job.visits.length} complete
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {/* Opens the invoice editor FOR this job, which is what makes
                the "add today's clocked hours" offer appear there
                (app/app/invoices/new reads ?jobId=). */}
            {canRaiseInvoice && (
              <Link
                href={`/app/invoices/new?jobId=${jobId}&clientId=${job.clientId}`}
                className="inline-flex items-center gap-1.5 border border-border text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-muted"
              >
                {t("app.job.newInvoice")}
              </Link>
            )}
            <Link
              href="/app/daily-sheets"
              className="inline-flex items-center gap-1.5 border border-border text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-muted"
            >
              {t("app.job.dailySheets")}
            </Link>
            {canEditJob && (
              <Link
                href={`/app/jobs/new?originalJobId=${jobId}&clientId=${job.clientId}`}
                className="inline-flex items-center gap-1.5 border border-border text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-muted"
              >
                {t("app.job.logCallbackJob", "Log a callback job")}
              </Link>
            )}
            {canBookVisit && (
              <Link
                href={`/app/jobs/${jobId}/visits/new`}
                className="inline-flex items-center gap-1.5 border border-border text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-muted"
              >
                <Plus size={13} />
                {t("app.job.addVisit")}
              </Link>
            )}
          </div>
        </div>

        <div id={visitsSection.bodyId} hidden={!visitsSection.open}>
          {/* Who the quote was costed with (lib/jobs/quotedCrew.js) — carried
              from the approved quote so the first visit isn't staffed from
              memory. Names only; the quote's pay rates stay on the quote. The
              new-visit form opens on the first of them who can sign in. Absent
              when the quote named nobody, rather than a heading over nothing. */}
          {job.quotedCrew?.length > 0 && (
            <div className="mb-4 pb-4 border-b border-border" data-quoted-crew>
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                {t("app.job.quotedCrew", "Crew on the quote")}
                {job.quote?.quoteNumber ? ` · ${job.quote.quoteNumber}` : ""}
              </div>
              <p className="text-sm text-foreground">
                {job.quotedCrew.map((m) => m.name).join(", ")}
              </p>
            </div>
          )}

          {/* The estimator's measure, scheduled on the QUOTE before this job
              existed (lib/quotes/siteVisit.js). Read-only here — it is an
              Appointment, edited on the calendar or the quote — and above the
              crew's visits because it happened first. Rendered only when there
              is one; a heading over nothing would claim a visit that never was. */}
          {job.quote?.appointments?.length > 0 && (
            <div className="mb-4 pb-4 border-b border-border">
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                {t("app.siteVisit.onJobHeading", "Estimator's on-site visit")}
                {job.quote?.quoteNumber ? ` · ${job.quote.quoteNumber}` : ""}
              </div>
              <SiteVisitRows visits={job.quote.appointments} />
            </div>
          )}

          {/* Appointments booked by hand ABOUT this job on the calendar
              (Appointment.jobId) — the husband's call about the kitchen, a
              walk-through — as opposed to the crew's visits below. Same rows
              as the measures above: one component, one way of describing an
              appointment. Read-only here for the same reason. */}
          {/* Since 2026-10-07: the whole family's — booked about this job,
              its quote or its invoice (lib/schedule/appointmentFamily.js) —
              less the measures already listed above, each row linking to the
              quote and the invoice. The job's own list is the fallback for a
              payload from before the field existed. */}
          {(() => {
            const shown = new Set((job.quote?.appointments || []).map((a) => a.id));
            const rows = (job.familyAppointments || job.appointments || []).filter((a) => !shown.has(a.id));
            return rows.length > 0 ? (
              <div className="mb-4 pb-4 border-b border-border" data-family-appointments>
                <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                  {t("app.appts.familyHeading")}
                </div>
                <SiteVisitRows visits={rows} here={{ kind: "job", id: job.id }} />
              </div>
            ) : null;
          })()}

          {!job.visits?.length ? (
            <p className="text-sm text-muted-foreground">
              {t("app.job.noVisits")}
            </p>
          ) : (
            <div className="divide-y divide-border">
              {job.visits.map((v) => {
                const items = Array.isArray(v.checklistItems)
                  ? v.checklistItems
                  : [];
                const done = items.filter((i) => i?.done).length;
                // A nudge, not a rule — see lib/jobs/visitInRange.js for why a
                // visit before startDate or after endDate is often intentional
                // (a pre-job look, a warranty callback) and never blocked.
                const outsideRange = isVisitOutsideJobRange(v, job);

                return (
                  <div key={v.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar size={14} className="text-muted-foreground" />
                          <span className="font-medium text-foreground">
                            {formatDateTime(v.scheduledAt)}
                          </span>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full border ${visitStatusClasses(v.status)}`}
                          >
                            {/* `t` passed, not omitted: this badge rendered the
                                map's English in every office. Same key the
                                appointments calendar reads for the same visit —
                                see lib/jobs/visitStatus.js. */}
                            {visitStatusLabel(v.status, t)}
                          </span>
                          {outsideRange && (
                            <span className="text-xs px-2 py-0.5 rounded-full border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300">
                              {t("app.job.visitOutsideRange", "Outside job dates")}
                            </span>
                          )}
                          {v.returnReason && (
                            <span className="text-xs px-2 py-0.5 rounded-full border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300">
                              {callbackReasonLabel(v.returnReason, t)}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {v.assignedTo?.name
                            ? t("app.visitAction.assignedTo", { name: v.assignedTo.name })
                            : t("app.visitAction.unassigned", "Unassigned")}
                          {items.length > 0 &&
                            ` · ${done}/${items.length} checklist items`}
                          {v.photos?.length > 0 &&
                            ` · ${v.photos.length} photo${v.photos.length === 1 ? "" : "s"}`}
                        </p>
                        {/* Where the phone was when they tapped — one line per
                            stamp, nothing when there is none. A stamp with no
                            distance (the job had no site address at the time) is
                            still a fact worth a line, said as exactly that. */}
                        {(v.locationStamps || [])
                          .filter((st) => st.kind === "on_the_way" || st.kind === "completed")
                          .map((st) => (
                            <p key={st.id} className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                              <MapPin size={11} />
                              {stampLine(st, t)}
                            </p>
                          ))}
                        {v.notes && (
                          <p className="text-sm text-muted-foreground mt-2 whitespace-pre-wrap">
                            {v.notes}
                          </p>
                        )}
                        {v.returnNotes && (
                          <p className="text-sm text-amber-700 dark:text-amber-300 mt-2 whitespace-pre-wrap">
                            {v.returnNotes}
                          </p>
                        )}
                        {/* Why the office called it off — the row is kept, so the
                            reason is kept with it. Cleared when it goes back on. */}
                        {v.cancelReason && ["cancelled", "canceled"].includes(v.status) && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {t("app.visitAction.cancelledWhy", { reason: v.cancelReason })}
                          </p>
                        )}
                      </div>
                    </div>

                    <VisitStatus
                      jobId={jobId}
                      visit={v}
                      client={job.client}
                      onChanged={load}
                    />

                    <VisitChecklist jobId={jobId} visit={v} onChanged={load} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* The job's own checklists — the trade's form attached when the job
          was created, or added here. The office (anyone who can edit the job)
          opens it read-only with the crew's answers; the crew opens it ready
          to fill. See app/components/checklists/JobChecklist.js. */}
      <JobChecklist job={job} onChanged={load} readOnlyByDefault={canEditJob} />

      {/* Turn what a human wrote about this job into office to-dos */}
      {/* "Add chosen" posts to /api/tasks, which needs task:create — and
          "Suggest" spends AI credit on a list the reader could not add. */}
      {canCreateTasks && <SuggestedTasks jobId={jobId} onCreated={load} />}

      {/* The job's own photo record — every photo filed, dated, grouped by
          stage, issue shots included. This is the evidence; the panel below
          is the marketing curation of a subset of it. */}
      <JobPhotoTimeline jobId={jobId} jobTitle={job.title} />

      {/* Curate the crew's photos → website gallery */}
      <JobPhotoCurator jobId={jobId} />
    </div>
  );
}

/**
 * Why a client field is empty — and the two answers are not the same answer.
 *
 * This page printed "Not set" over a phone number and an email address the
 * client definitely has. The API had removed both because the member is on
 * clientsProperties "name_address_only", and marked the record
 * `restricted: true` for exactly this reason (lib/permissions/enforce.js) —
 * which nothing read.
 *
 * The cost of getting it wrong is not cosmetic. "Not set" is an instruction: it
 * tells a crew member the office never captured a contact, and the reasonable
 * next step is to ring the client, ask for their email, and type it in. That is
 * a person collecting data that already exists, over a boundary their owner
 * deliberately drew. AGENTS.md names this one: absence of a statement is not a
 * statement.
 */
function Absent({ client, t }) {
  if (client?.restricted) {
    return (
      <span className="text-muted-foreground italic">
        {t("app.access.restricted", "Hidden by your access level")}
      </span>
    );
  }
  return (
    <span className="text-muted-foreground">
      {t("app.job.notSet", "Not set")}
    </span>
  );
}

/**
 * "Arrived 12 m from the site" / "Completed 2.1 km from the site".
 *
 * The distance is the one stored at the tap (LocationStamp.distanceToSiteM),
 * not recomputed against the job's current address — an address corrected a
 * week later must not rewrite where somebody was. Null distance means the
 * job had no coordinates then; the line says so rather than printing a blank.
 */
function stampLine(st, t) {
  const distance = formatDistanceM(st.distanceToSiteM);
  if (distance == null) return t("app.job.stampNoDistance");
  return st.kind === "completed"
    ? t("app.job.completedFrom", { distance })
    : t("app.job.arrivedFrom", { distance });
}

function Field({ icon: Icon, label, value }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
        {Icon && <Icon size={12} />}
        {label}
      </dt>
      <dd className="mt-1 text-sm text-foreground">{value || "—"}</dd>
    </div>
  );
}
