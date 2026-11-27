// app/api/jobs/[id]/change-orders/[changeOrderId]/bill/route.js
//
// Bill ONE agreed change order onto an invoice of its own.
//
// ── The hole this fills ───────────────────────────────────────────────────
//
// Until now a change order reached an invoice by exactly two doors, and a
// change agreed in person fitted through neither:
//
//   · the client signs and presses "Pay $X now" on the addendum page, which
//     mints a one-line invoice (lib/jobs/changeOrderPayment.js). Works, but
//     it needs the CLIENT to press it;
//   · a staff member presses "Add to INV-…" on the job page, which folds the
//     agreed changes into the job's invoice — and only while that invoice is
//     a DRAFT. A sent one is refused, with a message pointing at the invoice
//     page.
//
// So "he said yes at the house, bill him" had no route at all once the job's
// invoice had been sent, which is the ordinary state of a job far enough
// along to have change orders. Measured on the live tenant 2026-11-27: BOTH
// open jobs had a sent invoice, $2,275 of agreed and completed change-order
// work sat unbilled between them, and the screen's only advice was to go and
// amend a sent invoice by hand. A refusal that sends somebody somewhere else
// to do it manually is a dead end wearing instructions.
//
// ── Why its own invoice, rather than amending the sent one ────────────────
//
// Amending a sent invoice means snapshotting a new version and carrying
// costing, photos and the changeLog forward — PATCH /api/invoices/[id]
// already does all of that, and a second copy of that rule on the money path
// is AGENTS.md failure class #4. The one-line invoice is the shape this
// product already uses for exactly this money (the client-pays path above),
// so this route reuses that biller rather than inventing a third answer.
//
// ── Issued, but not sent ──────────────────────────────────────────────────
//
// The biller issues the invoice so it is payable, and deliberately does NOT
// stamp Invoice.sentAt — that column is the email trail. Nothing here emails
// the homeowner. The owner chose that on 2026-11-27: the press raises the
// document, and sending it stays a separate, deliberate act on the invoice
// page. The response carries the invoice number and id so the screen can say
// which document was raised and link straight to it.
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { memberOrRefusal } from "@/lib/apiMember";
import {
  loadEnforceableMember,
  requireLevel,
  requireToggle,
  permissionErrorResponse,
  assignedJobWhere,
} from "@/lib/permissions/enforce";
import { billChangeOrderForPayment } from "@/lib/jobs/changeOrderPayment";
import { changeOrderLabel } from "@/lib/jobs/changeOrderAddendum";
import { recordActivity } from "@/lib/activity/log";

export async function POST(request, { params }) {
  // Next 16: params is a Promise.
  const { id, changeOrderId } = await params;

  const { member, response } = await memberOrRefusal(request);
  if (response) return response;

  // The same bar the job-level bill button answers to, deliberately — this
  // changes what a homeowner owes by exactly the same amount, through a
  // different door, and a door with a lower bar is the door that gets used.
  let full = null;
  try {
    full = await loadEnforceableMember(db, member.id);
    requireLevel(full, "jobs", "view_create_edit", "bill a change order");
    requireToggle(full, "showPricing", "bill a change order");
  } catch (err) {
    const { body, status } = permissionErrorResponse(err);
    return NextResponse.json(body, { status });
  }

  // Scoped through the job, and through assignedJobWhere for a crew member,
  // so a change order id guessed from another tenant resolves to nothing.
  const job = await db.job.findFirst({
    where: { id, companyId: member.companyId, ...assignedJobWhere(full) },
    select: { id: true },
  });
  if (!job) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const co = await db.changeOrder.findFirst({
    where: { id: changeOrderId, jobId: job.id },
    select: { id: true, seq: true, createdAt: true, status: true, invoiceId: true },
  });
  if (!co) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Said here as well as inside the biller. The biller's own predicate is the
  // one that makes it safe (it re-reads under a row lock and refuses anything
  // not approved); this is so the screen gets a reason it can print instead
  // of a bare failure.
  if (co.status !== "approved") {
    return NextResponse.json({ error: "not_approved" }, { status: 409 });
  }
  if (co.invoiceId) {
    return NextResponse.json({ error: "already_billed", invoiceId: co.invoiceId }, { status: 409 });
  }

  const billed = await billChangeOrderForPayment(db, { changeOrderId: co.id });
  if (!billed.ok) {
    return NextResponse.json({ error: billed.reason }, { status: 409 });
  }

  if (billed.created) {
    const all = await db.changeOrder.findMany({
      where: { jobId: job.id },
      select: { id: true, seq: true, createdAt: true },
    });
    // The whole member, never a {companyId, userId} stand-in: recordActivity
    // reads impersonationMode off it and writes nothing for a read-only
    // support session (non-negotiable #2). A synthetic object would strip
    // that gate and log FieldQuo's auditor as the company's owner.
    await recordActivity(
      member,
      {
        action: "change_order.billed_by_staff",
        entityType: "job",
        entityId: job.id,
        summary: `Change order ${changeOrderLabel(co, all)} billed on its own invoice ${billed.invoiceNumber || ""}`.trim(),
        metadata: { changeOrderId: co.id, invoiceId: billed.invoiceId },
      },
    );
  }

  return NextResponse.json({
    ok: true,
    invoiceId: billed.invoiceId,
    invoiceNumber: billed.invoiceNumber || null,
    total: billed.total ?? null,
    created: billed.created,
  });
}
