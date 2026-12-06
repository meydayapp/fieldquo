// app/api/clients/referrals/route.js
//
// "Which of my clients have brought me the most work?" — the roll-up behind
// /app/clients/referrals. Read-only.
//
// Two dials, two different answers rather than one refusal:
//   clientsProperties full_view  the client book itself — refused without it,
//                                because every row here names a client
//   showPricing                  the money. Below it the counts are real and
//                                every amount is null, the same shape the
//                                rest of the product uses for a member who
//                                may see the work but not the prices.

export const runtime = "nodejs";

import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { memberOrRefusal } from "@/lib/apiMember";
import { loadEnforceableMember, requireLevel, permissionErrorResponse, canSeeMoney } from "@/lib/permissions/enforce";
import { loadReferralRollUp } from "@/lib/referrals/clientReferralsData";

export async function GET(request) {
  const { member, response } = await memberOrRefusal(request);
  if (response) return response;

  let full;
  try {
    full = await loadEnforceableMember(db, member.id);
    requireLevel(full, "clientsProperties", "full_view", "see the client book");
  } catch (err) {
    const { body, status } = permissionErrorResponse(err);
    return NextResponse.json(body, { status });
  }

  const includeMoney = canSeeMoney(full);
  const rollUp = await loadReferralRollUp({ db, companyId: member.companyId, includeMoney });
  return NextResponse.json({ ...rollUp, moneyShared: includeMoney });
}
