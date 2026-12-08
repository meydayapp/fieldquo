// lib/permissions/enforce.js
//
// Makes the granular permission grid actually mean something.
//
// The gap this closes: PERMISSION_CATEGORIES and the Manage Team editor have
// existed for a while, and Member.permissions is populated and displayed —
// but no API route ever read it. Every route checked only the coarse role, so
// a member set to "Quotes: view only" could still POST /api/quotes, because
// PERMISSIONS.employee includes "quote:create".
//
// That's worse than having no grid at all. A company can configure access,
// see it saved, and reasonably believe an employee is restricted when they
// aren't — which is a staffing decision made on a false premise.
//
// Design notes:
//
//   * Owners and admins bypass everything. PERMISSIONS.owner/admin are ["*"]
//     and the grid was never meant to constrain them.
//
//   * A member with NO permissions object falls back to their role's coarse
//     rights. Existing members predate the grid, and defaulting them to "no
//     access" would lock out working accounts on deploy.
//
//   * Levels are ordered least-to-most within each category, so "at least X"
//     is an index comparison rather than a set of hardcoded strings.

import { PERMISSION_CATEGORIES } from "@/lib/permissions";

/** Roles the grid doesn't apply to. */
// Exported so guards can assert against the SET THE ENFORCEMENT USES rather
// than a copy of it. A preset that maps onto one of these roles has its grid
// skipped entirely — which is how "Manager" came to promise "excludes payroll"
// and grant it. check-role-vocabulary.mjs asserts no preset lands here.
export const UNRESTRICTED_ROLES = new Set(["owner", "admin"]);

/**
 * Does this member have at least `level` in `category`?
 *
 * @param {object} member    { role, permissions }
 * @param {string} category  key of PERMISSION_CATEGORIES
 * @param {string} level     minimum level value required
 */
export function hasLevel(member, category, level) {
  if (!member) return false;
  if (UNRESTRICTED_ROLES.has(member.role)) return true;

  const config = PERMISSION_CATEGORIES[category];
  if (!config) return true; // unknown category — don't invent a restriction

  const permissions = member.permissions;
  // No grid configured: fall back to coarse role behaviour rather than
  // denying. See the note above about pre-existing members.
  if (!permissions || typeof permissions !== "object") return true;

  const current = permissions[category];
  if (current === undefined) return true;

  const levels = config.levels.map((l) => l.value);
  const currentIndex = levels.indexOf(current);
  const requiredIndex = levels.indexOf(level);

  if (requiredIndex === -1) return true; // asked for a level that isn't real
  if (currentIndex === -1) return false; // stored a level that isn't real

  return currentIndex >= requiredIndex;
}

/** On/off switches — showPricing, jobCosting, payments. */
export function hasToggle(member, toggle) {
  if (!member) return false;
  if (UNRESTRICTED_ROLES.has(member.role)) return true;
  const permissions = member.permissions;
  if (!permissions || typeof permissions !== "object") return true;
  if (permissions[toggle] === undefined) return true;
  return permissions[toggle] === true;
}

/**
 * Throws a 403-shaped error when the level isn't met. Mirrors
 * requirePermission's contract so route handlers catch it the same way.
 */
export function requireLevel(member, category, level, action = "do that") {
  if (!hasLevel(member, category, level)) {
    const err = new Error(
      `Your access level for ${PERMISSION_CATEGORIES[category]?.label || category} doesn't allow you to ${action}.`,
    );
    err.status = 403;
    throw err;
  }
}

export function requireToggle(member, toggle, action = "do that") {
  if (!hasToggle(member, toggle)) {
    const err = new Error(`You don't have permission to ${action}.`);
    err.status = 403;
    throw err;
  }
}

/**
 * Scope filter for categories whose levels distinguish "their own" from
 * "everyone's" — schedule, timeTracking, expenses.
 *
 * These aren't gates. "View their own schedule" doesn't mean 403 on the list
 * endpoint, it means the list should contain only their rows. Returning a
 * Prisma `where` fragment keeps that decision here rather than duplicated as
 * an if-statement in every route.
 *
 * @param ownerField  the column identifying who a row belongs to. Differs per
 *                    model — appointments use assignedToId, time entries use
 *                    workerId — so the caller names it.
 * @returns {} for full access, or { [ownerField]: userId } to narrow
 */
export function scopeFilter(member, category, ownerField, userId) {
  if (!member) return { [ownerField]: "__none__" };
  if (UNRESTRICTED_ROLES.has(member.role)) return {};

  const config = PERMISSION_CATEGORIES[category];
  const permissions = member.permissions;
  if (!config || !permissions || typeof permissions !== "object") return {};

  const current = permissions[category];
  if (current === undefined) return {};

  // Every "see everything" level in these categories contains "_all". That's
  // a naming convention rather than a guarantee, so it's asserted here in one
  // place instead of matching level strings across a dozen routes.
  const seesEverything = String(current).includes("_all");
  return seesEverything ? {} : { [ownerField]: userId };
}

// ── WHICH jobs, which is not the same question as how much of one ──────────
//
// The Crew preset sat at `jobs: none`, so a crew member saw no job at all. That
// was the safe landing and it made the tier unusable: the person driving to the
// address cannot see the address. The alternative on the ladder — view_only —
// showed them every job in the company, which is the hole `none` was closing.
//
// Neither is what the owner asked for: "jobs only the ones assigned to them".
// That is a SCOPE, and the levels ladder cannot express it. A rung between
// `none` and `view_only` would be a fifth answer to "how much access", and
// every route gated at view_only would then have to be re-gated at the new rung
// to let a crew member through — turning one scoping rule into thirty level
// changes, which is the shape that rots.
//
// So the level stays view_only and the LIST narrows, exactly as scopeFilter
// above narrows the schedule instead of refusing it.
//
// ── "Assigned to me" has no column ─────────────────────────────────────────
//
// Job carries no assignee. The only link between a person and a job is
// JobVisit.assignedToId (confirmed in prisma/schema.prisma — Job has
// companyId/quoteId/clientId and nothing else pointing at a User). So the
// predicate is "has a visit assigned to me", expressed as a relation filter
// rather than as a list of ids fetched first: one query, and no window where a
// visit reassigned between the two queries makes a job appear or vanish.

/**
 * Is this member confined to the jobs they are personally on?
 *
 * ── Why it is derived rather than its own dial ─────────────────────────────
 *
 * Two conditions, and both have to hold:
 *
 *   1. They may NOT create or edit jobs. Somebody who runs jobs needs the job
 *      board; narrowing it would take away the work rather than protect it.
 *   2. They may NOT open the client book (clientsProperties below full_view).
 *
 * The second is what separates Crew from Estimator, who also sits at
 * jobs:view_only and must keep seeing every job — the one their quote became is
 * usually not one they have a visit on.
 *
 * It is the same statement twice, not two unrelated dials wired together: the
 * job list IS the client book in another shape, one row per address, with the
 * client's name on each. Telling someone "you get the name and address of the
 * client you are driving to" and then handing them every address the company
 * holds through /app/jobs is the leak the clientsProperties dial exists to stop.
 *
 * The escape hatch is deliberate and visible in the editor: an owner who wants
 * a foreman to see the whole board grants them the client book, or job editing.
 * There is no hidden third setting.
 *
 * Fall-open and fall-closed follow hasLevel exactly: owners and admins, a
 * member with no grid, and a grid that never mentions jobs are all UNSCOPED —
 * a member who predates this must not silently lose their job list. A member we
 * cannot identify at all is scoped, because a scope filter that cannot tell who
 * is asking should narrow to nothing rather than to everything.
 */
export function seesOnlyAssignedJobs(member) {
  if (!member) return true;
  if (UNRESTRICTED_ROLES.has(member.role)) return false;

  const permissions = member.permissions;
  if (!permissions || typeof permissions !== "object") return false;
  // No stated jobs level is hasLevel's fall-open case, and it stays open here.
  if (permissions.jobs === undefined) return false;

  if (hasLevel(member, "jobs", "view_create_edit")) return false;
  if (hasLevel(member, "clientsProperties", "full_view")) return false;
  return true;
}

/**
 * How long a published shift keeps its job open to the person on it, counted
 * from the END of the shift. See shiftAssignmentWhere.
 */
export const SHIFT_ACCESS_DAYS_AFTER = 14;

/**
 * The `where` for "a shift that puts this user on its job", as a Shift filter.
 *
 * ── Why a shift counts at all ──────────────────────────────────────────────
 *
 * The scheduler's "Job (optional)" puts a worker on a job by the hour. Until
 * 2026-10-04 only a VISIT did that for access, so a crew member could see
 * "Tremblay kitchen, 8–4" on My schedule, tap through, and be told the job
 * did not exist — the clock had no job to book the hours to, and the job's
 * chat room did not have them in it. A schedule that sends somebody to a job
 * they cannot open is the dead control AGENTS.md forbids, aimed at the person
 * standing in the driveway.
 *
 * ── Published only ─────────────────────────────────────────────────────────
 *
 * A draft is the manager thinking aloud on the board; the worker cannot see
 * it either (GET /api/shifts filters drafts out for them). Publishing is the
 * act of handing the work over, so it is the act that opens the job — the
 * same moment a visit being booked against somebody is.
 *
 * ── The window: from publication to 14 days after the shift ends ───────────
 *
 * No lower bound: a shift published for three weeks out opens its job now,
 * because My schedule lists that shift with a link to the job, and a link
 * that answers "Not found" until the day before is a dead link. A visit
 * behaves the same way — it grants the job the moment it is booked.
 *
 * An upper bound, unlike a visit, because a shift is a block of hours on a
 * rota rather than a record of being sent somewhere: rotas are rebuilt every
 * week, and a helper who covered one Saturday on a long job should not hold
 * that household's address for the rest of the year. Fourteen days after the
 * shift covers what comes after the work — the receipt found in the van, the
 * photos uploaded that evening, and a timesheet correction for anything in a
 * two-week pay period. Seven was considered and refused for that last reason:
 * a correction to the first Monday of a fortnightly period is filed after it.
 *
 * Open shifts (no worker) match nobody — `worker: { userId }` needs a worker.
 *
 * @param userId the User the shift's Worker belongs to
 * @param now    injectable for checks; defaults to the moment of the call
 */
export function shiftAssignmentWhere(userId, now = new Date()) {
  return { ...shiftWindowWhere(now), worker: { userId: userId || "__none__" } };
}

/**
 * The person-free half of shiftAssignmentWhere: published, and not yet past
 * its window. For readers that want every shift that currently grants a job
 * (the job's chat room membership) rather than one person's.
 */
export function shiftWindowWhere(now = new Date()) {
  const since = new Date(new Date(now || Date.now()).getTime() - SHIFT_ACCESS_DAYS_AFTER * 86400000);
  return { published: true, end: { gte: since } };
}

/**
 * The `where` fragment that narrows a Job query to this member's own work.
 *
 * Spread into an existing where, never used alone:
 *
 *   db.job.findFirst({ where: { id, companyId, ...assignedJobWhere(full) } })
 *
 * `{}` for everyone who sees the whole board, so the spread is a no-op and the
 * caller needs no branch.
 *
 * ── Two ways a job becomes yours: a visit, or a published shift ────────────
 *
 * A visit assigned to you, or a published shift on the job inside its window
 * (shiftAssignmentWhere says why the window exists and why drafts never
 * count). That is an OR, and it is wrapped as `AND: [{ OR: [...] }]` rather
 * than returned as a bare `OR`, on purpose: callers spread this beside their
 * own `OR` (app/api/search does: `...assignedJobWhere(full), OR: [title,
 * client]`), and a bare OR here would be silently OVERWRITTEN by theirs —
 * the narrowing gone, every job in the company searchable. No caller spreads
 * it beside its own top-level `AND` (scripts/check-crew-access.mjs asserts
 * the shape). It never sets `id` either, for the same reason: an overwritten
 * key can only widen a fragment whose whole job is to narrow.
 *
 * ── A job with neither is assigned to nobody, and this hides it ────────────
 *
 * `some` cannot match an empty list, and that is the intended answer rather
 * than an accident of the operator. An unscheduled job is work the office has
 * not handed out yet: no date, no address to be at, nothing to do, and it is
 * precisely the state a job sits in while somebody decides who gets it. It
 * appears for a crew member the moment a visit is booked against them or a
 * shift on it is published, which is the moment it becomes theirs.
 *
 * @param member the row from loadEnforceableMember — it needs `userId`, which
 *               is why that select carries it.
 * @param opts.now injectable clock for the shift window
 */
export function assignedJobWhere(member, { now } = {}) {
  if (!seesOnlyAssignedJobs(member)) return {};
  return personallyOnJobWhere(member, { now });
}

/**
 * "This person is ON this job" — a visit assigned to them, or a published
 * shift of theirs inside its window — as a Job filter, for EVERY member,
 * scoped or not.
 *
 * assignedJobWhere above is this, applied only to members whose job list is
 * narrowed. A question that is about the person rather than about the board
 * — may this member tick a material bought on this job (2026-10-04) — needs
 * the predicate for an Estimator at jobs:view_only too, who sees every job
 * but is on only some of them. Same shape (wrapped in AND, never a bare OR,
 * never `id`), for the same reasons assignedJobWhere gives.
 *
 * A member with no userId matches nothing.
 */
export function personallyOnJobWhere(member, { now } = {}) {
  const userId = member?.userId || "__none__";
  return {
    AND: [
      {
        OR: [
          { visits: { some: { assignedToId: userId } } },
          { shifts: { some: shiftAssignmentWhere(userId, now) } },
        ],
      },
    ],
  };
}

/**
 * The `where` fragment that narrows a Client query to the households this
 * member is sent to — the clients of their assigned jobs.
 *
 * The same scope as assignedJobWhere, one relation further out, and for the
 * reason seesOnlyAssignedJobs gives: "the job list IS the client book in
 * another shape". Narrowing the jobs and leaving GET /api/clients open handed
 * a crew member every name and address the company holds through the other
 * door — the leak the job scope was written to close.
 *
 * `{}` for everyone who sees the whole board. Spread into an existing where.
 */
export function assignedClientWhere(member) {
  if (!seesOnlyAssignedJobs(member)) return {};
  return { jobs: { some: assignedJobWhere(member) } };
}

/**
 * The unassigned to-dos this member may see and claim.
 *
 * "An unassigned task is claimable" (app/api/tasks) was written for the
 * office, and the auto-created tasks are unassigned by construction — "Follow
 * up payment on INV-0012", "Schedule the job for the Tremblays", "Ask for a
 * review". So a Crew member's to-do list carried every one of them: invoice
 * numbers at invoices:none, quote follow-ups at quotes:none, and the titles of
 * jobs they are not on — and they could tick the office's payment chase off
 * as done.
 *
 * An orphan is claimable only when everything it hangs off is something the
 * member may open: no invoice unless they can read invoices, no quote unless
 * they can read quotes, and for a crew member, a job and a client that are
 * theirs. A to-do hanging off nothing ("sweep the shop") stays open to all.
 */
export function claimableTaskWhere(member) {
  const where = { assignedToId: null };
  const and = [];
  if (!canSeeInvoices(member)) where.invoiceId = null;
  // A quote-linked to-do that ALSO hangs off a job is job work — the plan
  // steps built from the quote's lines and "buy the materials" carry both —
  // and stays claimable on a job the member is on. One hanging off the quote
  // alone ("schedule the job", "follow up the quote") is the office's.
  if (!hasLevel(member, "quotes", "view_only")) {
    and.push({ OR: [{ quoteId: null }, { jobId: { not: null } }] });
  }
  if (seesOnlyAssignedJobs(member)) {
    and.push({ OR: [{ jobId: null }, { job: assignedJobWhere(member) }] });
    and.push({ OR: [{ clientId: null }, { client: assignedClientWhere(member) }] });
  }
  if (and.length) where.AND = and;
  return where;
}

/**
 * Loads the member with the fields enforcement needs.
 *
 * getCurrentMember returns a lightweight session shape that doesn't include
 * `permissions`, so routes doing granular checks need this. Kept separate so
 * routes that only need the coarse role don't pay for an extra query.
 */
export async function loadEnforceableMember(db, memberId) {
  // Guard the undefined case explicitly.
  //
  // getCurrentMember didn't return the Member row's `id` for a long time, so
  // every caller passed undefined and Prisma threw
  //
  //   Argument `where` of type MemberWhereUniqueInput needs at least one of
  //   `id` or `userId_companyId`
  //
  // straight into the user's face on fourteen write routes. That's fixed at
  // the source, but the failure mode was bad enough — a raw Prisma error
  // rendered in the UI — that it shouldn't be reachable from here at all.
  //
  // Returning null rather than throwing means hasLevel() sees no member and
  // denies, which is the safe direction: a permission check that can't
  // identify who is asking should refuse, not wave them through.
  if (!memberId) return null;

  return db.member.findUnique({
    where: { id: memberId },
    // `userId` is here for assignedJobWhere: "the jobs assigned to me" is a
    // filter on JobVisit.assignedToId, which points at User, not Member. Loaded
    // with the grid rather than passed separately so a route cannot end up
    // gated by one member and scoped by another — the same reason
    // apiGate.levelOrRefusal hands this row back.
    select: {
      id: true,
      userId: true,
      role: true,
      permissions: true,
      companyId: true,
    },
  });
}

/** Turns a thrown permission error into a NextResponse-friendly shape. */
export function permissionErrorResponse(err) {
  return {
    body: { error: err.message || "Forbidden" },
    status: err.status || 403,
  };
}

// ───────────────────────────────────────────────────────────────────────────
// REDACTION — the read half
//
// Everything above answers "may they do this?". None of it answers "what may
// they SEE?", and until this section existed the answer was "everything".
//
// QA found the consequence: an employee set to clientsProperties
// "name_address_only" received every client's email, phone, private notes and
// portal token from GET /api/clients, because the route had no `select` and
// Prisma returns whole rows. The dial was saved, shown back to the owner who
// set it, and filtered nothing. That is the exportable-customer-list exposure
// the dial exists to prevent, in the feature built to prevent it.
//
// A gate can be a 403. A read restriction cannot — refusing the clients list
// to someone who is allowed the names would break their job. So these shape
// the payload instead.
// ───────────────────────────────────────────────────────────────────────────

/**
 * Fields a client record carries that are NOT name and address.
 *
 * Listed explicitly rather than derived by removing known-safe keys: a
 * denylist silently leaks every column added later, and this object gains
 * columns often. If a new field belongs to the restricted set, it has to be
 * named here — and failing to name it is visible in review, which "everything
 * except these four" is not.
 */
const CLIENT_RESTRICTED_FIELDS = [
  "email",
  "phone",
  "contactName",
  "notes",
  "portalToken",
  "language",
  "_count",
  // An organisation client's other people (model ClientContact) — names,
  // roles, emails, phones and notes: every one of them contact details.
  // GET /api/clients/[id] attaches the list for a company client; this is
  // what keeps it from a member on name_address_only.
  "contacts",
];

/**
 * Strip a client down to what the member's level allows.
 *
 * `name_address_only` is the one restricted level — every level above it is
 * "full_view" or better, which is the whole record. Anything unrecognised
 * keeps the full record, matching hasLevel's rule that an unknown value must
 * not invent a restriction.
 *
 * Returns a NEW object; never mutates the row it was handed.
 */
export function redactClient(member, client, { onOwnJob = false } = {}) {
  if (!client || typeof client !== "object") return client;
  // The notes dial is a SECOND filter on the same row, applied whichever way
  // the clientsProperties check went: a member allowed the full record is not
  // thereby allowed the private notes on it. See redactNotesField.
  if (hasLevel(member, "clientsProperties", "full_view"))
    return redactNotesField(member, client);

  const out = { ...client };
  for (const field of CLIENT_RESTRICTED_FIELDS) {
    // The one field the clientPhoneOnOwnJobs switch hands back — and only when
    // the CALLER says this client was reached through a job the member is on
    // (see phoneOnOwnJob). The client book, search and the calendar never pass
    // it, so they keep name and address only.
    if (field === "phone" && onOwnJob && phoneOnOwnJob(member)) continue;
    delete out[field];
  }

  // Marked so a UI can say "hidden by your access level" rather than render an
  // empty field, which reads as missing data the employee should go and fill
  // in. Absence and restriction are different statements.
  out.restricted = true;
  return out;
}

/**
 * May this member read the phone of a client reached through a job they are on?
 *
 * The owner's decision, 2026-10-04: crew see a client's phone only for jobs
 * they're on — a separate grant (PERMISSION_TOGGLES.clientPhoneOnOwnJobs,
 * default on for Crew) from "View full client and property info", which also
 * opens the whole job board.
 *
 * Only for a member whose job list is narrowed to their own jobs
 * (seesOnlyAssignedJobs). For them every job read is already filtered by
 * assignedJobWhere, so "a job they can open" IS "a job they are on" — the
 * proof is the query, not this function. A member on name_address_only who
 * nevertheless sees the whole board (jobs:view_create_edit with the client
 * book withheld) opens jobs they are not on, and the job read cannot tell the
 * two apart; for them this answers no rather than guess. Their route to a
 * phone is the client dial, as before.
 */
export function phoneOnOwnJob(member) {
  if (!member) return false;
  if (!seesOnlyAssignedJobs(member)) return false;
  return hasToggle(member, "clientPhoneOnOwnJobs");
}

/** redactClient over a list, tolerating a non-array. */
export function redactClients(member, clients) {
  if (!Array.isArray(clients)) return clients;
  return clients.map((c) => redactClient(member, c));
}

/**
 * A LEAD is a client who hasn't been written to the Client table yet.
 *
 * The clients, quotes, invoices, appointments and jobs routes were all
 * redacted; leads were missed entirely, and GET /api/leads returned every
 * enquiry's email, phone and stated budget to a member on name_address_only.
 * It is the same personal data one step earlier in the pipeline — and the
 * pipeline board is a screen a crew member is legitimately shown, so this
 * shapes the payload rather than refusing it.
 *
 * `name` and `message` survive. What the homeowner asked for IS the lead; a
 * board of anonymous cards would be a different, useless screen, and the
 * restriction is about reaching them, not about knowing the job exists.
 *
 * `budgetBand` goes with the contact details rather than with prices. It is
 * not the company's rate card (see lib/leads/qualifiers.js on why publishing
 * that would be non-negotiable #4) — it is what this household said it can
 * spend, which is exactly the commercial fact "name and address only" exists
 * to withhold.
 *
 * `scoreReasons` goes with it, and that is not over-caution: the stored
 * reasons are English sentences written by lib/leads/score.js, and two of them
 * are "Budget $15k+" and "Phone number provided". Keeping the reasons while
 * removing the band would hand back the band in prose. `score` and
 * `temperature` survive — hot/warm/cold is triage, not contact data.
 */
const LEAD_RESTRICTED_FIELDS = [
  "email",
  "phone",
  // The address the receptionist asked the homeowner to send photos to. It is
  // the company's own inbox rather than the client's, but it is still an
  // address on a record whose contact details are withheld, and it travels
  // with `photosRequestedAt`, which stays.
  "photosRequestedTo",
  "budgetBand",
  "scoreReasons",
];

export function redactLead(member, lead) {
  if (!lead || typeof lead !== "object") return lead;
  // Same second filter as redactClient: the call-back log rides along on the
  // lead detail as `notes`, and it is the notes dial, not the client dial,
  // that says who may read it.
  if (hasLevel(member, "clientsProperties", "full_view"))
    return redactNotesField(member, lead);

  const out = { ...lead };
  for (const field of LEAD_RESTRICTED_FIELDS) delete out[field];

  // `doNotCall` is derived from the phone number the route just removed, so it
  // would announce that a number exists and that it is blocked. Nobody who
  // cannot see the number can dial it, so the flag has no reader left.
  delete out.doNotCall;

  out.restricted = true;
  return redactNotesField(member, out);
}

/** redactLead over a list, tolerating a non-array. */
export function redactLeads(member, leads) {
  if (!Array.isArray(leads)) return leads;
  return leads.map((l) => redactLead(member, l));
}

// ── Notes ─────────────────────────────────────────────────────────────────
//
// The dial that was written and read by nothing. lib/permissions.js carried
// it in the editor and every preset for as long as the grid has existed, and
// its header said plainly that it gated no note anywhere — an owner could set
// a hire to "View notes on jobs and visits only", see it saved, and that hire
// read and wrote the call-back log on every lead and the private notes on
// every client exactly like a Manager.
//
// ── What a "note" is, for this dial ────────────────────────────────────────
//
// The product has no single Note model. `notes` is a column on a dozen rows,
// and most of those are not notes in the sense the four labels mean — a quote's
// `notes` is the paragraph the HOMEOWNER reads under the line items, an
// expense's `notes` is what the receipt was for. Those belong to the document
// or record they sit on and its own dial already answers who may read and
// write them. Putting them under this dial would break the presets that
// already exist: an Estimator sits at notes:view_all and must still be able to
// write the terms paragraph on a quote they are allowed to create.
//
// What the labels describe is the INTERNAL, people-facing record — what the
// office knows about a household that the household never sees:
//
//   * LeadNote — the call-back log on a request ("left a voicemail, trying
//     Tue"). Read on GET /api/leads/[id] (as `notes`) and
//     GET /api/leads/[id]/notes; written on POST /api/leads/[id]/notes;
//     removed on DELETE /api/leads/[id]/notes/[noteId].
//   * Client.notes — the private notes on a client ("gate code 4417, dog is
//     friendly, difficult about scheduling"). Read wherever a client row is
//     returned; written on POST /api/clients and PATCH /api/clients/[id].
//
// The floor, "View notes on jobs and visits only", is a JobVisit's own
// `notes` — the note the crew leave when they mark a visit done. Every level
// keeps that, and keeps writing it on their own visit, because the person on
// the ladder is the one who has to be able to say what happened on it. The
// visit routes gate it on jobs and on the visit's assignee and nothing here
// narrows that further.
//
// The rungs above the floor:
//
//   view_all              may READ lead notes and client notes
//   view_edit_all         may also WRITE them (add a lead note, set a
//                         client's notes)
//   view_edit_delete_all  may also REMOVE a lead note
//
// A client's notes are one text field, so "delete" there is clearing it,
// which is an edit. The delete rung is real on the lead log, where a note is a
// row of its own and removing one is a distinct act.
//
// Fall-open and fall-closed follow hasLevel exactly, for the reason it gives:
// owners, admins, a member with no grid and a grid that never mentions notes
// are all unrestricted.

/** May this member read notes on leads and clients (not only on visits)? */
export function canSeeAllNotes(member) {
  return hasLevel(member, "notes", "view_all");
}

/** May this member add a lead note or set a client's private notes? */
export function canEditNotes(member) {
  return hasLevel(member, "notes", "view_edit_all");
}

/** May this member remove a lead note? */
export function canDeleteNotes(member) {
  return hasLevel(member, "notes", "view_edit_delete_all");
}

/**
 * Strip the `notes` field off a client or lead row unless the member may read
 * notes beyond their own visits.
 *
 * Marks the row `notesRestricted` when it did so, for the same reason
 * redactClient marks `restricted`: a page has to be able to say "hidden by
 * your access level" rather than render a client with no notes, which reads
 * as a client nobody has written anything about. Only set when there WAS a
 * notes field to remove — a row that never carried one has nothing to
 * announce.
 *
 * Returns a NEW object when it changes anything; never mutates the input.
 */
export function redactNotesField(member, row) {
  if (!row || typeof row !== "object") return row;
  if (canSeeAllNotes(member)) return row;
  if (!("notes" in row)) return row;
  const out = { ...row };
  delete out.notes;
  out.notesRestricted = true;
  return out;
}

// ── Pay rates ─────────────────────────────────────────────────────────────
//
// `payroll: view_own` was enforced on the payroll PAGES and nowhere else, so a
// Manager who could not open /app/payroll could still read every rate from
// /api/workers, /api/settings/members and /api/time-entries — and the Workers
// tab of Manage Team rendered them on screen with an Edit button on every row.
// QA changed a colleague's rate from $25 to $26 and it stuck.
//
// The payroll page being locked made the gap easy to miss: the data was simply
// reachable through a different door.

/** May this member see (and set) OTHER people's pay? */
export function canSeeAllPay(member) {
  return hasLevel(member, "payroll", "view_all");
}

/**
 * Strip a pay rate from one row unless the caller may see it.
 *
 * `ownUserId` keeps your own rate visible — "view your own payslips" means
 * exactly that, and blanking your own pay would be a different bug.
 *
 * Marked `payHidden` rather than set to null, for the same reason
 * redactClient sets `restricted`: a blank rate reads as "nobody has set one"
 * and invites someone to go and fill it in.
 */
export function redactPay(member, row, { fields = ["hourlyRate"], ownUserId } = {}) {
  if (!row || typeof row !== "object") return row;
  if (canSeeAllPay(member)) return row;

  const isSelf =
    ownUserId != null &&
    (row.userId === ownUserId || row.id === ownUserId || row.user?.id === ownUserId);
  if (isSelf) return row;

  const out = { ...row };
  let hid = false;
  for (const f of fields) {
    if (out[f] !== undefined) {
      delete out[f];
      hid = true;
    }
  }
  // Nested worker on a time entry carries the rate too — the entry itself is
  // fine to see, the rate on it is not.
  if (out.worker && typeof out.worker === "object" && out.worker.hourlyRate !== undefined) {
    out.worker = { ...out.worker };
    delete out.worker.hourlyRate;
    hid = true;
  }
  if (hid) out.payHidden = true;
  return out;
}

/** redactPay over a list, tolerating a non-array. */
export function redactPayList(member, rows, opts) {
  if (!Array.isArray(rows)) return rows;
  return rows.map((r) => redactPay(member, r, opts));
}

/**
 * Remove a quote's public share token unless the member may send quotes.
 *
 * `shareToken` resolves to a credential-free public page showing the priced
 * document. QA confirmed an employee with quotes:view_only AND
 * showPricing:false could read the token out of GET /api/quotes and open
 * /quote/<token> logged out — sidestepping both the send flow and the pricing
 * restriction, and leaving no trace in the audit trail.
 *
 * Gated on view_create_edit rather than on showPricing, because the token is a
 * distribution capability rather than a number: whoever can send the quote can
 * already produce the link legitimately.
 */
export function redactShareToken(member, quote) {
  if (!quote || typeof quote !== "object") return quote;
  if (hasLevel(member, "quotes", "view_create_edit")) return quote;
  const out = { ...quote };
  delete out.shareToken;
  return out;
}

// ── Money ─────────────────────────────────────────────────────────────────
//
// `showPricing: false` is the Crew preset's defining setting: that person
// carries materials and marks work complete, and does not know what the
// customer is paying. (Crew now also holds `none` on quotes, jobs, invoices
// and requests, so most of those documents no longer reach them at all — but
// the toggle still governs everyone the owner has deliberately given the
// documents to without the money, which is a configuration the editor offers.) It gated the price book, the analytics
// screens and the invoice WRITE routes — and gated nothing on the documents
// themselves. GET /api/quotes returned `total` on every quote in the company,
// GET /api/invoices returned totals and balances, and the quotes list rendered
// them. The dial was on, and the number it exists to hide was one screen away.
//
// The gate cannot be a 403 here for the same reason the client one couldn't:
// the grid says `quotes: view_only`, which is a deliberate grant of the
// document. So the money is removed from the PAYLOAD and the removal is
// declared, exactly like redactClient — a total that is simply missing reads
// as a quote nobody has priced yet.

/**
 * Money columns on a Quote.
 *
 * The accepted* trio was missing, and it is the figure that matters most: QA
 * read `acceptedTotal: "7645"` off a payload that had already declared
 * `pricingHidden: true`. `total` is what the company offered; `acceptedTotal`
 * is what the client actually agreed to once they ticked the add-ons, and it
 * is what the invoice is built from (lib/invoices/createInvoiceFromQuote.js).
 * Hiding the offer and shipping the settlement is not hiding the price.
 */
const QUOTE_MONEY_FIELDS = [
  "subtotal",
  "discount",
  "tax",
  "total",
  "acceptedSubtotal",
  "acceptedTax",
  "acceptedTotal",
  // The office's "pay offline and save N%" — a price lever, not scope.
  "offlineDiscountPct",
  // And the time-limited promotion's saving, which is the same thing in
  // dollars: "save $1,200" tells a reader with no pricing what the job costs
  // to within an order of magnitude. The DEADLINE is not money and stays.
  "promoDiscountAmount",
  // The sentence and figures behind the tax line (rate, base, amount).
  "taxResolution",
];

/** Money columns on an Invoice — including what is still owed. */
const INVOICE_MONEY_FIELDS = [
  "subtotal",
  "discount",
  "tax",
  "total",
  "amountPaid",
  "amountDue",
  // What Send would ask for (lib/invoices/sendAsk.js): a stage amount and
  // the collected figure are the total in another shape.
  "sendAsk",
  // The Request payment dialog's choices (lib/invoices/paymentRequest.js):
  // the balance, the next stage's share, each stage's cover — money again.
  "requestOptions",
  // Found by the 2026-10-03 role-access audit: three more columns that are
  // the balance in another shape, which the list above had missed.
  "amountRefunded",
  "offlineDiscountAmount",
  "taxResolution",
];

// ── The stored AI review ───────────────────────────────────────────────────
//
// Quote.aiReview / Invoice.aiReview is a Json blob written by
// lib/ai/quoteReview.js and lib/ai/invoiceReview.js. It carries the price
// (quoteTotal / invoiceTotal, the pricing findings, the add-ons it priced)
// AND the cost: `margin` and `actuals`, which lib/quotes/reviewRedaction.js
// strips for anyone without jobCosting — on the /review route. The same blob
// rode out raw on every route that loads a whole quote or invoice row (the
// list, the detail, the PATCH reply, a client's page, an invoice's nested
// quote), so an Estimator read the margin the review route had just hidden
// from them. One rule here, applied wherever a quote or invoice is redacted.
const REVIEW_COST_KEYS = ["margin", "actuals"];

function redactStoredReview(member, row) {
  if (!row || typeof row !== "object" || !row.aiReview || typeof row.aiReview !== "object") return row;
  const review = redactAiReview(member, row.aiReview);
  if (review === null) {
    const { aiReview: _r, ...rest } = row;
    return rest;
  }
  return review === row.aiReview ? row : { ...row, aiReview: review };
}

/**
 * One stored AI review as this member may read it: null without showPricing
 * (a pricing review with the prices removed is not a review), the cost keys
 * removed without jobCosting, untouched otherwise. For the routes that
 * return the review on its own (GET /api/invoices/[id]/review).
 */
export function redactAiReview(member, review) {
  if (!review || typeof review !== "object") return review ?? null;
  if (!canSeeMoney(member)) return null;
  if (canSeeJobCosting(member)) return review;
  const out = { ...review };
  for (const k of REVIEW_COST_KEYS) delete out[k];
  return out;
}

/**
 * Money keys inside an untyped line-item object.
 *
 * `lineItems` is Json written by several different builders over the life of
 * this codebase (see lib/tasks/suggestFromJob.js, which says so), so the same
 * amount appears as `amount`, `rate`, `unitPrice`, `total` or `price`
 * depending on which one wrote the row. All of them are stripped rather than
 * whichever the current builder happens to emit — the older shapes are still
 * in the database.
 *
 * `quantity`, `unit` and `description` deliberately survive. "Prime and paint
 * 14 doors" is the work, not the price, and a crew member confined to
 * name-and-address still has to know how many doors.
 */
const LINE_ITEM_MONEY_FIELDS = [
  "amount",
  "rate",
  "unitPrice",
  "unitCost",
  "price",
  "total",
  "subtotal",
  "lineTotal",
  "cost",
];

/** May this member see what anything costs the customer? */
export function canSeeMoney(member) {
  return hasToggle(member, "showPricing");
}

/**
 * Money keys inside a line item's `meta` block.
 *
 * A unit-priced group (doors, drawers) writes its reasoning alongside the
 * line — see scopeGroupPayload in lib/quotes/builderPayload.js — so the review
 * page can explain WHY the rate is what it is. `baseUnitPrice` is the rate off
 * the price book before complexity, `complexityUpcharge` is what was added to
 * it. Both are money, one level deeper than the loop that was stripping
 * `rate` and `amount`, which is why QA read `baseUnitPrice: 150` out of a
 * payload whose line items had already been emptied of prices.
 *
 * Everything else in `meta` — the complexity level and its reasons, the
 * colour, the sheen, the door style — is the specification, not the price, and
 * survives for the same reason `quantity` and `description` do.
 */
const LINE_ITEM_META_MONEY_FIELDS = ["baseUnitPrice", "complexityUpcharge"];

/** One line item with every money key removed. Never mutates the input. */
function stripLineItemMoney(item) {
  if (!item || typeof item !== "object") return item;
  const out = { ...item };
  for (const f of LINE_ITEM_MONEY_FIELDS) delete out[f];
  if (out.meta && typeof out.meta === "object") {
    const meta = { ...out.meta };
    for (const f of LINE_ITEM_META_MONEY_FIELDS) delete meta[f];
    out.meta = meta;
  }
  return out;
}

function stripLineItems(items) {
  if (!Array.isArray(items)) return items;
  return items.map(stripLineItemMoney);
}

/**
 * Strip money from one document row.
 *
 * Shared by the quote and invoice entry points below rather than written
 * twice: the two field lists differ, the rule does not, and a second copy is
 * the one that misses `amountDue` when someone adds it.
 *
 * Marked `pricingHidden` for the same reason redactClient marks `restricted`
 * and redactPay marks `payHidden`. Absence and restriction are different
 * statements, and a UI reading `Number(undefined)` renders "$NaN" — which is
 * the failure mode that makes a restriction look like a broken product.
 */
function stripDocumentMoney(row, fields) {
  const out = { ...row };
  for (const f of fields) delete out[f];

  if (out.lineItems !== undefined) out.lineItems = stripLineItems(out.lineItems);

  // A quote's price lives on its scope groups as well as on its header, and
  // each group carries its own untyped lineItems. Hiding the total and leaving
  // the group subtotals is not hiding the price.
  if (Array.isArray(out.scopeGroups)) {
    out.scopeGroups = out.scopeGroups.map((g) => {
      if (!g || typeof g !== "object") return g;
      const group = { ...g };
      delete group.subtotal;
      if (group.lineItems !== undefined)
        group.lineItems = stripLineItems(group.lineItems);
      return group;
    });
  }

  // ── The instant estimator's snapshot ─────────────────────────────────────
  //
  // `estimateData` is what the homeowner was shown by the public estimator,
  // kept verbatim so a reviewer sees exactly that. It carries the range
  // (low/point/high), a per-item breakdown of amounts, and the budget the
  // homeowner stated — so the whole price survives inside a Json column while
  // the four Decimal columns beside it are being deleted. QA read
  // `estimateData.breakdown[].amount` as 6750 / 2250 / 11250 off a payload
  // already marked `pricingHidden`.
  //
  // The MEASUREMENTS stay. How many squares of roof, the satellite image, the
  // material chosen and the assumptions behind the figure are the job, not the
  // price, and they are what a crew member is looking at this record for.
  if (out.estimateData && typeof out.estimateData === "object") {
    const {
      range: _range,
      budget: _budget,
      breakdown,
      ...rest
    } = out.estimateData;
    out.estimateData = {
      ...rest,
      // Kept as rows rather than dropped: "primer coat, 3 doors" is scope, and
      // a breakdown that vanishes reads as an estimate nobody itemised.
      ...(breakdown !== undefined ? { breakdown: stripLineItems(breakdown) } : {}),
      pricingHidden: true,
    };
  }

  // Optional upsells. `amount` is the whole point of an add-on row.
  if (Array.isArray(out.addOns)) {
    out.addOns = out.addOns.map((a) =>
      a && typeof a === "object" ? stripLineItemMoney(a) : a,
    );
  }

  // Payments taken against the document. GET /api/invoices includes the whole
  // Payment rows, so the balance could be reconstructed from them even with
  // amountPaid and amountDue removed — hiding a total and shipping the
  // receipts is not hiding the total.
  if (Array.isArray(out.payments)) {
    out.payments = out.payments.map((p) => {
      if (!p || typeof p !== "object") return p;
      const row = stripLineItemMoney(p);
      // The client's credit-card fee is 2.4% of the payment — shipping it
      // would hand back the amount stripped just above.
      delete row.clientCardSurchargeCents;
      return row;
    });
  }

  out.pricingHidden = true;
  return out;
}

/** Strip a quote's money unless the member may see prices. */
export function redactQuoteMoney(member, quote) {
  if (!quote || typeof quote !== "object") return quote;
  if (canSeeMoney(member)) return quote;
  return stripDocumentMoney(quote, QUOTE_MONEY_FIELDS);
}

/** Strip an invoice's money unless the member may see prices. */
export function redactInvoiceMoney(member, invoice) {
  if (!invoice || typeof invoice !== "object") return invoice;
  if (canSeeMoney(member)) return invoice;
  return stripDocumentMoney(invoice, INVOICE_MONEY_FIELDS);
}

/**
 * Apply every read restriction that touches a quote payload.
 *
 * One entry point so a route can't remember the share token and forget the
 * nested client — which is exactly how the client object in GET /api/quotes
 * came to be leaking an email that GET /api/clients would have hidden. The
 * money half joined it here for the same reason: three routes returning quotes
 * would otherwise each need to remember four column names.
 */
export function redactQuote(member, quote) {
  if (!quote || typeof quote !== "object") return quote;
  // redactShareToken returns the SAME object when the member may see the
  // token, so assigning the redacted client onto its result mutated the row
  // that was handed in — contradicting redactClient's own "never mutates"
  // docstring, and silently stripping fields from a caller's variable.
  //
  // Harmless in every current call site (each builds a per-request row and
  // discards it after serialising) and a genuine trap for the next one, which
  // is exactly when this kind of thing gets found the hard way.
  const out = { ...redactStoredReview(member, redactQuoteMoney(member, redactShareToken(member, quote))) };
  if (out.client) out.client = redactClient(member, out.client);
  // The address the quote was emailed to is the client's email by another
  // name — the same field redactClient removes at name_address_only.
  if (!hasLevel(member, "clientsProperties", "full_view")) delete out.sentToEmail;
  // A quote names the invoices raised from it; a reader who cannot open
  // invoices is not told they exist.
  if (!canSeeInvoices(member) && "invoices" in out) delete out.invoices;
  return out;
}

/** redactQuote over a list, tolerating a non-array. */
export function redactQuotes(member, quotes) {
  if (!Array.isArray(quotes)) return quotes;
  return quotes.map((q) => redactQuote(member, q));
}

/**
 * The invoice equivalent — money, the nested client, and any nested quote.
 *
 * Invoices mirror quotes (see AGENTS.md on lib/documentSections); they are not
 * a lesser version of them, and neither is their redaction.
 */
export function redactInvoice(member, invoice) {
  if (!invoice || typeof invoice !== "object") return invoice;
  const out = { ...redactStoredReview(member, redactInvoiceMoney(member, invoice)) };
  if (out.client) out.client = redactClient(member, out.client);
  if (out.quote) out.quote = redactQuote(member, out.quote);
  if (!hasLevel(member, "clientsProperties", "full_view")) delete out.sentToEmail;
  // An amended invoice ships its sibling versions and its root as whole
  // rows (GET /api/invoices/[id]). Stripping the money off the row on screen
  // and handing over the version beside it is not stripping the money.
  if (Array.isArray(out.versions)) out.versions = out.versions.map((v) => redactInvoice(member, v));
  if (out.parentInvoice && typeof out.parentInvoice === "object") {
    out.parentInvoice = redactInvoice(member, out.parentInvoice);
  }
  return out;
}

/** redactInvoice over a list, tolerating a non-array. */
export function redactInvoices(member, invoices) {
  if (!Array.isArray(invoices)) return invoices;
  return invoices.map((i) => redactInvoice(member, i));
}

// ── Jobs ──────────────────────────────────────────────────────────────────
//
// A job is the document the crew actually reads, and it was the one document
// with no redactor. GET /api/jobs/[id] passed the client through redactClient
// and nothing else, so a Crew member on showPricing:false read, off the page
// they stand in a driveway with:
//
//   * the payment schedule — every stage's amountCents (the deposit, in
//     dollars) and its percentage, rendered as "Deposit — 30%  $2,700.00";
//   * every change order's priceDelta, the "Agreed changes: +$450" total, and
//     the number and status of the invoice it was billed on (invoices: none);
//   * the cost-review note the manager wrote at close-out ("came in $400 over
//     on labour") — the jobCosting dial's own text, to Crew AND to the
//     Estimator and Dispatcher, both of whom hold jobCosting:false.
//
// "Job carries no money columns" (the Crew preset's own comment) was true of
// the Job row and false of what the route INCLUDES with it. So the rule lives
// here, once, beside redactQuote and redactInvoice, and every route that
// returns a job or a change order goes through it.

/** Job columns written by the cost review — the jobCosting dial's text. */
const JOB_COSTING_FIELDS = ["costReviewNote", "costRevisionDecision", "costRevisionDecidedAt"];

/** May this member see what a job cost and what it made? */
export function canSeeJobCosting(member) {
  return hasToggle(member, "jobCosting");
}

/** May this member see that invoices exist — numbers, statuses, links? */
export function canSeeInvoices(member) {
  return hasLevel(member, "invoices", "view_only");
}

/**
 * One change order as this member may read it.
 *
 * The SCOPE survives — description, the written addendum, the schedule shift,
 * photos, status, who logged it. A crew member has to know there is a new wall
 * to paint, and that it was agreed. The price of the wall does not survive,
 * and nor does the invoice it was billed on for someone who cannot open
 * invoices. Never mutates the input.
 */
export function redactChangeOrder(member, co) {
  if (!co || typeof co !== "object") return co;
  let out = co;
  if (!canSeeMoney(member)) {
    out = { ...out };
    delete out.priceDelta;
    if (out.originalLine && typeof out.originalLine === "object") {
      out.originalLine = stripLineItemMoney(out.originalLine);
    }
    out.pricingHidden = true;
  }
  if (!canSeeInvoices(member)) {
    out = { ...out };
    delete out.invoice;
    delete out.invoiceId;
  }
  return out;
}

/**
 * Every read restriction that touches a job payload — the client, the money
 * riding along with it, the costing text, and the invoice references.
 *
 * Returns a NEW object; never mutates the row it was handed. Absence is
 * declared, as everywhere else in this file: `pricingHidden` when the payment
 * schedule was withheld, so a page can render "not shown at your access
 * level" rather than a job that seems to have no schedule.
 */
export function redactJob(member, job) {
  if (!job || typeof job !== "object") return job;
  const out = { ...job };
  // A job is only ever handed here from a read that already passed the job's
  // own scope (assignedJobWhere for a crew member), so its client is the
  // household on a job they are on — the one place clientPhoneOnOwnJobs keeps
  // the phone. See phoneOnOwnJob.
  if (out.client) out.client = redactClient(member, out.client, { onOwnJob: true });

  if (!canSeeJobCosting(member)) {
    for (const f of JOB_COSTING_FIELDS) delete out[f];
  }

  if (!canSeeMoney(member)) {
    // The schedule is money and nothing else — a stage's label and status
    // without its amount is "Deposit — requested", which tells the crew what
    // the client owes and when. Withheld whole.
    if ("paymentStages" in out) delete out.paymentStages;
    out.pricingHidden = true;
  } else if (!canSeeInvoices(member) && Array.isArray(out.paymentStages)) {
    out.paymentStages = out.paymentStages.map((s) => {
      if (!s || typeof s !== "object") return s;
      const { invoiceId: _i, invoice: _inv, ...rest } = s;
      return rest;
    });
  }

  if (!canSeeInvoices(member) && "invoices" in out) delete out.invoices;

  if (Array.isArray(out.changeOrders)) {
    out.changeOrders = out.changeOrders.map((co) => redactChangeOrder(member, co));
  }

  // A job's quote rides along as a reference (number, measures). Should a
  // route ever include more of it, the quote's own rules apply to it here.
  if (out.quote && typeof out.quote === "object") {
    out.quote = redactShareToken(member, redactQuoteMoney(member, out.quote));
  }
  return out;
}

/**
 * Strip the document references a row carries — `quote: { quoteNumber }`,
 * `invoice: { invoiceNumber }` — when the reader's dial for that document is
 * `none`.
 *
 * An appointment "about" an invoice prints the invoice number on the
 * calendar card, and the calendar is the screen every crew member reads. A
 * number is not a price, but it is the statement that the document exists,
 * which is what `invoices: none` withholds; the card keeps the time, the
 * client and the job. Never mutates the input.
 */
export function redactDocumentRefs(member, row) {
  if (!row || typeof row !== "object") return row;
  let out = row;
  if (!hasLevel(member, "quotes", "view_only") && ("quote" in out || "quoteId" in out)) {
    out = { ...out };
    delete out.quote;
    delete out.quoteId;
  }
  if (!canSeeInvoices(member) && ("invoice" in out || "invoiceId" in out)) {
    out = { ...out };
    delete out.invoice;
    delete out.invoiceId;
  }
  return out;
}

/** redactJob over a list, tolerating a non-array. */
export function redactJobs(member, jobs) {
  if (!Array.isArray(jobs)) return jobs;
  return jobs.map((j) => redactJob(member, j));
}

/**
 * Throws a 403-shaped error when the member may not see prices.
 *
 * For the surfaces that are money and nothing else — a rendered PDF, the
 * document preview payload. There is no shape of those worth returning with
 * the numbers removed, so unlike the redactors above these refuse.
 */
export function requireMoney(member, action = "see prices") {
  requireToggle(member, "showPricing", action);
}
