// app/api/clients/route.js
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { attachUsTaxRate, attachUsTaxRates } from "@/lib/tax/usRates";
import { db } from "@/lib/db";
import { demoLiveStamp } from "@/lib/demo/simulatedSpend";
import { memberOrRefusal } from "@/lib/apiMember";
import { recordActivity } from "@/lib/activity/log";
import {
  loadEnforceableMember,
  requireLevel,
  permissionErrorResponse,
  redactClients,
  hasLevel,
  assignedClientWhere,
} from "@/lib/permissions/enforce";
import { isSupported } from "@/app/i18n/languages";
import { normaliseCountry } from "@/lib/tax/jurisdictions";
import { cleanAddressPart } from "@/lib/format/address";
import { emailRefusal, cleanEmail } from "@/lib/validation";
import { referralRefusal } from "@/lib/referrals/clientReferrals";

export async function GET(request) {
  const { member, response } = await memberOrRefusal(request);
  if (response) return response;

  // Loaded here rather than reusing `member`: getCurrentMember doesn't carry
  // the permissions grid, and redaction needs it.
  const full = await loadEnforceableMember(db, member.id);

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");

  // Searching a field the reader may not see is reading it one character at
  // a time: a crew member typing a phone number got back the household it
  // belongs to. Contact fields are searchable only by whoever may see them.
  const seesContact = hasLevel(full, "clientsProperties", "full_view");

  const clients = await db.client.findMany({
    where: {
      companyId: member.companyId,
      // A crew member's client book is the households on their own jobs —
      // see assignedClientWhere. `{}` for everyone else.
      ...assignedClientWhere(full),
      ...(q && {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          ...(seesContact
            ? [{ email: { contains: q, mode: "insensitive" } }, { phone: { contains: q } }]
            : []),
          // The street too: the office booking "the Maple Street job" knows
          // the address before the surname. Same field the calendar's
          // client picker types into (app/app/appointments/page.js).
          { address: { contains: q, mode: "insensitive" } },
        ],
      }),
    },
    orderBy: { createdAt: "desc" },
    // The list cards show "N quotes / N invoices"; without these counts the
    // relations are undefined and every card read "0 quotes / 0 invoices".
    include: { _count: { select: { quotes: true, invoices: true } } },
  });

  // Shaped to the caller's level before it leaves the server.
  //
  // Not a `select` on the query: the same rows feed a search that filters
  // on email, and narrowing the SELECT would break matching on a field the
  // caller isn't allowed to READ — which is a different question. Fetch
  // whole, redact on the way out.
  //
  // With the ZIP rate row attached first: the quote builder resolves tax in
  // the browser from the client object it is handed, and the US rung needs
  // the client's UsSalesTaxRate row to name a local rate. One query for the
  // list; a client without a ZIP, or in a state the table does not cover,
  // gets null and the resolver says "state rate only".
  return NextResponse.json(redactClients(full, await attachUsTaxRates(clients)));
}

export async function POST(request) {
  const { member, response } = await memberOrRefusal(request);
  if (response) return response;

  // "Clients and Properties: view client name and address only" is the
  // narrowest level and must not permit creating client records.
  try {
    const full = await loadEnforceableMember(db, member.id);
    requireLevel(full, "clientsProperties", "full_edit", "add clients");
  } catch (err) {
    const { body: errBody, status } = permissionErrorResponse(err);
    return NextResponse.json(errBody, { status });
  }

  const body = await request.json();
  const {
    name,
    type,
    contactName,
    email,
    phone,
    address,
    city,
    province,
    country,
    postalCode,
    county,
    notes,
    language,
    requiresPo,
    // Word of mouth: the existing client who sent this one (Client.referredByClientId).
    // Asked on the new-client form, because "who sent you?" is a question
    // whose answer is known at the moment the record is made and forgotten a
    // week later.
    referredByClientId,
  } = body;

  if (!name) {
    return NextResponse.json({ error: "name is required" }, { status: 400 });
  }

  // Every quote and invoice this client ever receives goes to this address, so
  // it is checked once, here, rather than discovered by a bounce nobody reads.
  const badEmail = emailRefusal(email);
  if (badEmail) return NextResponse.json(badEmail, { status: 400 });

  // Private notes are the Notes dial's write rung, not the client dial's — an
  // Estimator adds clients at notes:view_all and the form hides the field
  // from them. Only a note that would actually be stored is refused; an empty
  // string from an older form creates nothing and is not a grant to check.
  if (typeof notes === "string" && notes.trim() !== "") {
    try {
      const full = await loadEnforceableMember(db, member.id);
      requireLevel(full, "notes", "view_edit_all", "add notes to a client");
    } catch (err) {
      const { body: errBody, status } = permissionErrorResponse(err);
      return NextResponse.json(errBody, { status });
    }
  }

  // The referrer must be a client of THIS company — the list is the tenant
  // scope, so another tenant's id is refused by the same branch as a deleted
  // one. `clientId: null` says "the client does not exist yet", which is why
  // there is no self or cycle check to run here (see referralRefusal).
  let referralData = {};
  if (referredByClientId) {
    const clients = await db.client.findMany({
      where: { companyId: member.companyId },
      select: { id: true, referredByClientId: true },
    });
    const refusal = referralRefusal({ clientId: null, referredByClientId, clients });
    if (refusal) return NextResponse.json(refusal, { status: 400 });
    referralData = { referredByClientId };
  }

  try {
    const client = await db.client.create({
      data: {
        companyId: member.companyId,
        name,
        type: type === "company" ? "company" : "individual",
        // Only meaningful for company clients; ignored/blank for individuals.
        contactName: type === "company" ? contactName || null : null,
        email: cleanEmail(email),
        phone: phone || null,
        address: address || null,
        city: city || null,
        province: province || null,
        // Stored only when it is a real two-letter code. A half-typed "Ca" or
        // a stray "Canada" is dropped rather than saved, because the tax
        // lookup keys on this and a value it cannot parse would read as a
        // country we simply don't support — a different, more alarming
        // message than the "not set yet" the contractor actually needs.
        country: normaliseCountry(country),
        // The rest of the autocomplete's components, stored the way the
        // instant estimator stores them (lib/estimate/createEstimateQuote.js)
        // so a client is the same record whichever screen created it.
        postalCode: cleanAddressPart(postalCode),
        county: cleanAddressPart(county),
        notes: notes || null,
        // Null means "use the company default". Storing the company's own
        // language explicitly would freeze this client's documents to it,
        // so a company that later switches default would keep sending old-
        // language quotes to everyone already on file.
        language: isSupported(language) ? language : null,
        // "Requires a PO number on invoices" — true only when the form said
        // so in as many words (Client.requiresPo).
        requiresPo: requiresPo === true,
        ...referralData,
        // A demo company's client typed in by a person, here and now — the
        // one kind of record a demo may send real mail and texts to
        // (lib/demo/simulatedSpend.js). Computed from the company row, never
        // read from the body above; `{}` for every real company.
        ...(await demoLiveStamp(member.companyId)),
      },
    });

    await recordActivity(member, {
      action: "client.created",
      entityType: "client",
      entityId: client.id,
      summary: `Added client ${client.name}`,
      summaryKey: "app.activity.event.clientAdded",
      summaryParams: { name: client.name },
    });

    // Same attachment as the list, so a client created from the builder's
    // "new client" form resolves like one picked from the list.
    return NextResponse.json(await attachUsTaxRate(client), { status: 201 });
  } catch (err) {
    console.error("[clients POST]", err);

    // Name the actual fault. The old message said "if you just changed the
    // schema, run prisma db push" for EVERY failure, which is unhelpful in
    // production where nobody is changing a schema — and it buried the real
    // cause behind a generic sentence.
    //
    // P2022 is Prisma's "column does not exist": the deployed schema is ahead
    // of the database. That's the one failure here worth naming precisely,
    // because the fix is a single command and nothing else looks like it.
    if (err.code === "P2022") {
      return NextResponse.json(
        {
          error:
            `The database is missing a column this app expects (${err.meta?.column || "unknown"}). ` +
            "Run `npx prisma db push` against this environment to bring it up to date.",
        },
        { status: 500 },
      );
    }

    if (err.code === "P2002") {
      return NextResponse.json(
        { error: "A client with those details already exists." },
        { status: 409 },
      );
    }

    // Never echo a raw Prisma message. When `member.id` was undefined this
    // returned a 900-character `prisma.member.findUnique()` dump listing every
    // column on the Member model, rendered verbatim in the UI. That tells the
    // user nothing, and tells anyone reading over their shoulder the shape of
    // the database. The detail belongs in the server log.
    return NextResponse.json(
      { error: "Could not create client. Support has been sent the details." },
      { status: 500 },
    );
  }
}
