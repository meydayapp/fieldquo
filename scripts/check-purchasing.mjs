#!/usr/bin/env node
//
// scripts/check-purchasing.mjs
//
//   node --import ./scripts/alias-loader.mjs \
//        --import ./scripts/db-stub-loader.mjs scripts/check-purchasing.mjs
//   npm run check:purchasing
//
// Purchasing, stock and the receipt scan — EXECUTED, not read.
//
// ══ Why every rule here runs the real function ═════════════════════════════
//
// AGENTS.md: "Execute pure functions against hostile input. Sanitisers,
// parsers, pricing, colour maths. Most of the real bugs in this repo were
// found that way, not by reading." Every arithmetic claim below imports the
// shipped module and runs it. A regex over the source would pass just as
// happily against a version that returns the wrong number.
//
// ══ The four string rules, and why they are scoped ═════════════════════════
//
// Four properties are about ORDER and ABSENCE in a route handler, and no
// amount of executing a pure function can see them: that the demo guard runs
// before the vendor call, that the demo branch never reaches the vendor at
// all, that the quota is checked before the spend, and that a PO number is
// only ever looked up within one company.
//
// Each of those is checked against ONE brace-matched function body, never the
// whole file. scripts/check-demo-spend.mjs learned this the hard way — its
// first version searched whole files and passed while purchaseCrewLine's guard
// was deleted outright, because a DIFFERENT function a few hundred lines away
// matched the same string. A check that cannot fail is worse than no check.
//
// ══ Mutation-tested ════════════════════════════════════════════════════════
//
// Every assertion below was confirmed to FAIL with the property broken and to
// pass again with it restored. The breaks are named in the session report.
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

import { toMilli, fromMilli, formatMilli, sumMilli } from "@/lib/purchasing/quantity";
import { stockLevel, stockLevels, belowThreshold, lowStock, normaliseMovement } from "@/lib/purchasing/stock";
import { nextPoNumber, formatPoNumber, poSequence } from "@/lib/purchasing/poNumber";
import { applyDelivery, derivedStatus, outstandingMilli, progressSummary } from "@/lib/purchasing/receiving";
import { toCents, centsToText, centsToAmount } from "@/lib/receipts/money";
import { reconcileReceipt, suggestedCostCents } from "@/lib/receipts/reconcile";
import { prefillMaterial, refuseOverwrites, isConfirmed } from "@/lib/receipts/prefill";
import { receiptFilesOrRefusal, REFUSAL } from "@/lib/receipts/media";
import { stockUseAmount } from "@/lib/purchasing/useFromStock";
import { simulatedExtraction, simulatedReceiptScan } from "@/lib/receipts/demoReceipt";
import { RECEIPT_SCHEMA, normaliseExtraction } from "@/lib/receipts/extract";
import { assertStrictSchema } from "@/lib/ai/jsonSchema";
import { LANGUAGE_CODES } from "@/app/i18n/languages";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(ROOT, p), "utf8");

let failures = 0;
let checks = 0;
function ok(name, pass, detail = "") {
  checks += 1;
  if (!pass) failures += 1;
  console.log(`  ${pass ? "ok  " : "FAIL"} ${name}${detail ? `  — ${detail}` : ""}`);
}
const section = (title) => console.log(`\n${title}\n`);

// ── The brace matcher the string rules use ────────────────────────────────
//
// Returns the body of the FIRST function whose signature matches, from the
// brace that opens the BODY to the one that closes it. Naive about braces
// inside string literals, which is fine for the route handlers it is pointed
// at and is the reason it is not offered as a general tool.
//
// The parameter list is skipped explicitly rather than by finding the next
// "{". `export async function POST(request, { params })` destructures, so the
// first brace after the signature belongs to the PARAMETERS — and the first
// version of this helper matched it, returned "{ params }", and every rule
// scoped to a handler with destructured params silently checked a two-word
// string. That is a check that cannot fail, which is worse than no check;
// it was caught by the assertions going red rather than by reading.
function functionBody(source, signature) {
  const start = source.indexOf(signature);
  if (start === -1) return null;

  let open = source.indexOf("{", start);
  const paren = source.indexOf("(", start);
  if (paren !== -1 && (open === -1 || paren < open)) {
    let parens = 0;
    let i = paren;
    for (; i < source.length; i += 1) {
      if (source[i] === "(") parens += 1;
      else if (source[i] === ")") {
        parens -= 1;
        if (parens === 0) break;
      }
    }
    open = source.indexOf("{", i);
  }
  if (open === -1) return null;
  let depth = 0;
  for (let i = open; i < source.length; i += 1) {
    if (source[i] === "{") depth += 1;
    else if (source[i] === "}") {
      depth -= 1;
      if (depth === 0) return source.slice(open, i + 1);
    }
  }
  return null;
}

// ═══════════════════════════════════════════════════════════════════════════
section("1. Quantities are integers, and an unreadable one is not zero");
// ═══════════════════════════════════════════════════════════════════════════

ok("12.345 -> 12345 thousandths", toMilli("12.345") === 12345, String(toMilli("12.345")));
ok("a bare integer scales", toMilli("40") === 40000, String(toMilli("40")));
ok("more precision than the column holds is truncated", toMilli("1.23456") === 1234, String(toMilli("1.23456")));
ok("a negative parses", toMilli("-3") === -3000, String(toMilli("-3")));
ok("unreadable text is null, NOT 0", toMilli("about a dozen") === null, JSON.stringify(toMilli("about a dozen")));
ok("empty is null, NOT 0", toMilli("") === null && toMilli(null) === null);
ok('"." alone is null', toMilli(".") === null, JSON.stringify(toMilli(".")));
ok("NaN is null", toMilli(NaN) === null && toMilli(Infinity) === null);
// The float trap this module exists for. 0.1 + 0.2 as numbers is
// 0.30000000000000004; through toMilli it is exactly 300 thousandths.
ok(
  "0.1 + 0.2 sums exactly",
  sumMilli([toMilli("0.1"), toMilli("0.2")]) === 300,
  String(sumMilli([toMilli("0.1"), toMilli("0.2")])),
);
ok("one unreadable value poisons the whole sum", sumMilli([1000, null, 2000]) === null);
ok("formatting trims trailing zeros", formatMilli(12000) === "12" && formatMilli(500) === "0.5", `${formatMilli(12000)} / ${formatMilli(500)}`);
ok("fromMilli round-trips", fromMilli(toMilli("7.25")) === 7.25);

// ═══════════════════════════════════════════════════════════════════════════
section("2. A stock level is SUMMED from movements, including a negative correction");
// ═══════════════════════════════════════════════════════════════════════════

// 40 bags delivered, 10 used on a job, then a Friday count comes up 3 short.
// The correction is a MOVEMENT, not an edit — the wrong count and the fix both
// survive, which is the whole reason StockMovement is signed.
const movements = [
  { materialId: "m1", quantity: "40", kind: "received" },
  { materialId: "m1", quantity: "-10", kind: "used" },
  { materialId: "m1", quantity: "-3", kind: "adjustment" },
];

const level = stockLevel(movements);
ok("40 in, 10 out, 3 corrected away = 27", level.quantity === 27, String(level.quantity));
ok("the movement count comes back too", level.movements === 3);

ok(
  "removing the correction changes the answer (the sum is real, not hardcoded)",
  stockLevel(movements.slice(0, 2)).quantity === 30,
  String(stockLevel(movements.slice(0, 2)).quantity),
);

ok(
  "a movement nobody can read makes the level null, not a smaller number",
  stockLevel([...movements, { materialId: "m1", quantity: "?" }]).quantity === null,
);

// The sign is derived from the kind, so "used: +40" cannot enter the ledger
// as a delivery.
const usedPositive = normaliseMovement({ kind: "used", quantity: "40" });
ok("used is forced negative whatever sign was typed", usedPositive.ok && usedPositive.quantity === -40, String(usedPositive.quantity));
const usedNegative = normaliseMovement({ kind: "used", quantity: "-40" });
ok("...and typing the minus yourself gives the same answer", usedNegative.ok && usedNegative.quantity === -40);
const received = normaliseMovement({ kind: "received", quantity: "-40" });
ok("received is forced positive", received.ok && received.quantity === 40, String(received.quantity));

// adjustment is the ONE kind allowed to go either way. That exception is the
// entire reason the column is signed rather than a magnitude plus a direction.
const correction = normaliseMovement({ kind: "adjustment", quantity: "-3" });
ok("a correction keeps its negative sign", correction.ok && correction.quantity === -3, String(correction.quantity));
const positiveCorrection = normaliseMovement({ kind: "adjustment", quantity: "3" });
ok("...and a positive correction stays positive", positiveCorrection.ok && positiveCorrection.quantity === 3);

ok("zero is refused — a movement of nothing says nothing", normaliseMovement({ kind: "used", quantity: "0" }).ok === false);
ok("an unknown kind is refused by name", normaliseMovement({ kind: "shrinkage", quantity: "1" }).ok === false);
ok("an unreadable quantity is refused, not stored as 0", normaliseMovement({ kind: "used", quantity: "some" }).ok === false);

// ═══════════════════════════════════════════════════════════════════════════
section("3. A level crossing reorderThreshold — the one thing this feature is for");
// ═══════════════════════════════════════════════════════════════════════════

const materials = [
  { id: "m1", name: "Primer 3.78 L", unit: "tin", reorderThreshold: "30" },
  { id: "m2", name: "Painter's tape", unit: "roll", reorderThreshold: null },
];

// Before the correction the level is exactly 30 — NOT below. After it, 27 is.
// That is the crossing, and it is asserted from both sides so an off-by-one in
// either direction fails.
const atThreshold = stockLevels(materials, movements.slice(0, 2));
ok("exactly at the threshold is NOT low", atThreshold[0].belowThreshold === false, JSON.stringify(atThreshold[0].belowThreshold));

const crossed = stockLevels(materials, movements);
ok("one below the threshold IS low", crossed[0].belowThreshold === true);
ok("the low list carries it", lowStock(crossed).length === 1 && lowStock(crossed)[0].materialId === "m1");

// A material with no threshold has made NO statement about running low.
// Answering "false" there would be inventing one — AGENTS.md failure class #5.
ok("no threshold set answers null, not false", crossed[1].belowThreshold === null, JSON.stringify(crossed[1].belowThreshold));
ok("...and it is therefore not in the low list", lowStock(crossed).every((l) => l.materialId !== "m2"));

ok("an unsummable level answers null rather than firing an alert", belowThreshold(null, "30") === null);
ok("belowThreshold handles an unreadable threshold", belowThreshold(1000, "soon") === null);
ok("reorderThreshold is actually read by the route", read("app/api/stock/route.js").includes("reorderThreshold"));

// ═══════════════════════════════════════════════════════════════════════════
section("4. A partial delivery — received is a quantity, never a boolean");
// ═══════════════════════════════════════════════════════════════════════════

const poLines = [
  { id: "l1", description: "OSB 7/16 4x8", quantity: "40", quantityReceived: "0" },
  { id: "l2", description: "Screws 2 1/2in, 5 lb", quantity: "6", quantityReceived: "0" },
];

const firstVan = applyDelivery({ lines: poLines, received: { l1: "12" }, current: "sent" });
ok("a delivery of 12 of 40 succeeds", firstVan.ok);
ok("the line records 12 received", firstVan.lines[0].quantityReceived === 12, String(firstVan.lines[0].quantityReceived));
ok("28 stays outstanding", firstVan.lines[0].outstandingMilli === 28000, String(firstVan.lines[0].outstandingMilli));
ok("the order is PARTIAL, not received", firstVan.status === "partial", firstVan.status);
// A line the note did not mention is untouched. "Not in this van" is not
// "zero of these will ever arrive".
ok("the unmentioned line is left alone", firstVan.lines[1].quantityReceived === 0 && firstVan.lines[1].appliedMilli === 0);

const afterFirst = [
  { id: "l1", description: "OSB 7/16 4x8", quantity: "40", quantityReceived: "12" },
  { id: "l2", description: "Screws 2 1/2in, 5 lb", quantity: "6", quantityReceived: "0" },
];
const secondVan = applyDelivery({ lines: afterFirst, received: { l1: "28", l2: "6" }, current: "partial" });
ok("the rest turning up completes the order", secondVan.status === "received", secondVan.status);
ok("...and the line totals 40, not 28", secondVan.lines[0].quantityReceived === 40, String(secondVan.lines[0].quantityReceived));

// Over-delivery is REPORTED, not clamped: the stock movement has to match the
// physical shelf, and somebody has to decide whether the extra gets paid for.
const overVan = applyDelivery({ lines: poLines, received: { l1: "42" }, current: "sent" });
ok("42 of 40 is accepted", overVan.ok && overVan.lines[0].quantityReceived === 42, String(overVan.lines[0].quantityReceived));
ok("...and flagged as over-delivered by 2", overVan.overDelivered.length === 1 && overVan.overDelivered[0].byText === "2", JSON.stringify(overVan.overDelivered));

ok("a negative delivery is refused (a return is its own movement)", applyDelivery({ lines: poLines, received: { l1: "-5" }, current: "sent" }).ok === false);
ok("an unreadable delivery quantity is refused, not stored as 0", applyDelivery({ lines: poLines, received: { l1: "a few" }, current: "sent" }).ok === false);

ok("a cancelled order stays cancelled however much turns up", derivedStatus(afterFirst, "cancelled") === "cancelled");
ok("nothing received keeps a sent order sent", derivedStatus(poLines, "sent") === "sent");
ok("outstanding never goes negative", outstandingMilli({ quantity: "40", quantityReceived: "42" }) === 0);
ok("progress counts complete lines", progressSummary(afterFirst).complete === 0 && progressSummary(afterFirst).lines === 2);

// The status is DERIVED. An endpoint that let someone type it would let the
// badge disagree with the lines under it.
const poPatch = functionBody(read("app/api/purchase-orders/[id]/route.js"), "export async function PATCH");
ok("PATCH cannot set a status by hand beyond sent/cancelled", poPatch !== null && !/status\s*=\s*"received"/.test(poPatch) && poPatch.includes("SETTABLE"));

// ═══════════════════════════════════════════════════════════════════════════
section("5. PO numbers collide across companies — and that is CORRECT");
// ═══════════════════════════════════════════════════════════════════════════

const companyA = [];
const companyB = [];
ok("two companies with no orders both get PO-001", nextPoNumber(companyA) === "PO-001" && nextPoNumber(companyB) === "PO-001");

const acme = ["PO-001", "PO-002", "PO-003"];
const beta = ["PO-001"];
ok("each company counts only its own", nextPoNumber(acme) === "PO-004" && nextPoNumber(beta) === "PO-002", `${nextPoNumber(acme)} / ${nextPoNumber(beta)}`);
ok("padding is a floor, not a ceiling", formatPoNumber(1000) === "PO-1000" && formatPoNumber(7) === "PO-007");
ok("a renamed prefix still finds the sequence", poSequence("PO/2026-014") === 14, String(poSequence("PO/2026-014")));
ok("...so a company that renamed theirs does not restart at 1", nextPoNumber(["PO/2026-014"], "PO/2026-") === "PO/2026-015", nextPoNumber(["PO/2026-014"], "PO/2026-"));
ok("junk in the list is skipped rather than crashing", nextPoNumber(["", null, "draft", "PO-009"]) === "PO-010", nextPoNumber(["", null, "draft", "PO-009"]));

// The mechanical guarantee behind all of the above: the lookup is scoped to
// one company, so it CANNOT see another tenant's numbers and therefore cannot
// avoid a collision it should not be avoiding.
const poPost = functionBody(read("app/api/purchase-orders/route.js"), "export async function POST");
ok("the number lookup is scoped to one company", poPost !== null && /purchaseOrder\.findMany\(\{\s*where:\s*\{\s*companyId:\s*member\.companyId/.test(poPost));
ok("...and a unique-index collision is retried rather than swallowed", poPost !== null && poPost.includes('err?.code !== "P2002"'));

// ═══════════════════════════════════════════════════════════════════════════
section("6. Money off a receipt, in cents, from hostile printing");
// ═══════════════════════════════════════════════════════════════════════════

ok('"$1,234.56" -> 123456', toCents("$1,234.56") === 123456, String(toCents("$1,234.56")));
ok('"1.234,56" (European) -> 123456', toCents("1.234,56") === 123456, String(toCents("1.234,56")));
ok('"1 234,56 $" -> 123456', toCents("1 234,56 $") === 123456, String(toCents("1 234,56 $")));
ok('"12,34" -> 1234', toCents("12,34") === 1234, String(toCents("12,34")));
ok('"1,234" is twelve hundred, not one and a bit', toCents("1,234") === 123400, String(toCents("1,234")));
ok('a trailing minus is a refund', toCents("4.50-") === -450, String(toCents("4.50-")));
ok('"(4.50)" is negative', toCents("(4.50)") === -450, String(toCents("(4.50)")));
ok('"9.5" pads to 950', toCents("9.5") === 950, String(toCents("9.5")));
// The whole point. A faded total is not a receipt for nothing.
ok("unreadable is null, NOT 0", toCents("—") === null && toCents("TOTAL") === null && toCents("") === null);
ok("null in, null out", toCents(null) === null && toCents(undefined) === null);
ok("centsToText round-trips", centsToText(toCents("$1,234.56")) === "1234.56", centsToText(toCents("$1,234.56")));
ok("centsToAmount of null stays null", centsToAmount(null) === null);

// ═══════════════════════════════════════════════════════════════════════════
section("7. A receipt whose items do not sum to its printed total — SURFACED, not corrected");
// ═══════════════════════════════════════════════════════════════════════════

// A real till receipt: three lines, a discount applied at the till and never
// itemised. The lines come to $135.55; the paper says $125.55.
const mismatched = {
  items: [
    { description: "Primer, 3.78 L", quantity: "2", unitPrice: "42.50", lineTotal: "85.00" },
    { description: "Sandpaper 180 grit", quantity: "1", unitPrice: "18.75", lineTotal: "18.75" },
    { description: "Painter's tape", quantity: "4", unitPrice: "7.95", lineTotal: "31.80" },
  ],
  printedSubtotal: "125.55",
  printedTax: null,
  printedTotal: "125.55",
};

const bad = reconcileReceipt(mismatched);
ok("the lines are summed in code", bad.itemsTotalCents === 13555, String(bad.itemsTotalCents));
ok("the printed total is carried through UNCHANGED", bad.printedTotalCents === 12555, String(bad.printedTotalCents));
ok("the gap is reported as a number", bad.discrepancyCents === 1000, String(bad.discrepancyCents));
ok("agrees is false", bad.agrees === false);
ok("the verdict is a mismatch", bad.verdict === "mismatch", bad.verdict);
// The rule that matters: nothing is rewritten to make the two agree.
ok("no line was dropped to make it balance", bad.lines.length === 3);
ok("the printed total was NOT replaced by the computed one", bad.printedTotalCents !== bad.itemsTotalCents);
// And nothing is offered as a one-tap cost while the two disagree — a figure
// nobody can reconcile is exactly the figure that should not flow into a job.
ok("no cost is suggested while they disagree", suggestedCostCents(bad) === null, JSON.stringify(suggestedCostCents(bad)));

const good = reconcileReceipt({ ...mismatched, printedSubtotal: "135.55", printedTotal: "135.55" });
ok("a receipt that DOES add up says so", good.agrees === true && good.verdict === "agrees");
ok("...and offers the PRINTED total, not the computed sum", suggestedCostCents(good) === 13555, String(suggestedCostCents(good)));

// Three-valued on purpose: an unreadable side is not a mismatch.
const partial = reconcileReceipt({
  items: [
    { description: "Primer", lineTotal: "85.00" },
    { description: "Tape", lineTotal: "smudged" },
  ],
  printedTotal: "116.80",
});
ok("one unreadable line makes agrees null, not false", partial.agrees === null, JSON.stringify(partial.agrees));
ok("...and the sum is null rather than a partial total", partial.itemsTotalCents === null);
ok("...with a verdict that says which", partial.verdict === "someLinesUnreadable", partial.verdict);
ok("...and the unreadable line still appears", partial.lines.length === 2 && partial.lines[1].readable === false);

// ── Tax: the case that would have made this feature cry wolf ──────────────
//
// On almost every till receipt the line items sum to the PRE-TAX subtotal.
// Comparing them to the total would report a mismatch of exactly the tax on
// every receipt in the country, and a banner that fires every time is a banner
// nobody reads. Found by running this script against the canned demo receipt,
// which is exactly why it is canned.
const withTax = reconcileReceipt({
  items: mismatched.items,
  printedSubtotal: "135.55",
  printedTax: "20.30",
  printedTotal: "155.85",
});
ok("items are compared to the SUBTOTAL when one is printed", withTax.comparedTo === "subtotal", withTax.comparedTo);
ok("...so tax does not read as a mismatch", withTax.agrees === true && withTax.verdict === "agrees", withTax.verdict);
ok("...and the paper is checked against itself, separately", withTax.printedTotalsAgree === true);
ok("...with the TOTAL offered as the cost, not the subtotal", suggestedCostCents(withTax) === 15585, String(suggestedCostCents(withTax)));

const wonky = reconcileReceipt({ items: mismatched.items, printedSubtotal: "135.55", printedTax: "20.30", printedTotal: "160.00" });
ok("a receipt that disagrees with ITSELF is reported", wonky.printedTotalsAgree === false);
ok("...and offers no one-tap cost", suggestedCostCents(wonky) === null);
ok("...while the printed total is still carried through untouched", wonky.printedTotalCents === 16000);

const noTotal = reconcileReceipt({ items: [{ description: "Primer", lineTotal: "85.00" }], printedTotal: null });
ok("a torn total is not replaced by the sum of the lines", noTotal.printedTotalCents === null && noTotal.verdict === "noPrintedTotal");
ok("...and nothing is suggested from it", suggestedCostCents(noTotal) === null);

// ═══════════════════════════════════════════════════════════════════════════
section("8. A receipt NEVER overwrites a figure a person typed");
// ═══════════════════════════════════════════════════════════════════════════

const typed = { actualCost: 412.9, supplier: "Northline", purchasedAt: null };
const scanned = { actualCost: 409.55, supplier: "NORTHLINE BUILDING SUPPLY", purchasedAt: "2026-08-14" };

const merged = prefillMaterial(typed, scanned);
ok("the typed cost survives", merged.values.actualCost === 412.9, String(merged.values.actualCost));
ok("the typed supplier survives", merged.values.supplier === "Northline", merged.values.supplier);
ok("the empty date IS filled in", merged.values.purchasedAt === "2026-08-14" && merged.filled.includes("purchasedAt"));
ok("the refused fields are named, not swallowed", merged.kept.includes("actualCost") && merged.kept.includes("supplier"), JSON.stringify(merged.kept));
ok("...and the scan's figure is still offered for a person to choose", merged.offered.actualCost === 409.55);

const empty = prefillMaterial({ actualCost: null, supplier: "" }, scanned);
ok("an empty row IS prefilled", empty.values.actualCost === 409.55 && empty.values.supplier === "NORTHLINE BUILDING SUPPLY");
ok('"" counts as absence, not a statement', empty.filled.includes("supplier"));

// Zero is a statement. Somebody who typed 0.00 is saying the line was free —
// a warranty replacement, an offcut — and a receipt must not overwrite it.
const free = prefillMaterial({ actualCost: 0 }, scanned);
ok("a typed 0.00 is NOT overwritten", free.values.actualCost === 0 && free.kept.includes("actualCost"), String(free.values.actualCost));
ok("isConfirmed treats 0 as stated and null as absent", isConfirmed(0) === true && isConfirmed(null) === false && isConfirmed("  ") === false);

// The server-side half. A browser posting a cost for a line that already has
// one is REFUSED by name, never obeyed and never silently dropped.
const refusal = refuseOverwrites({ existing: typed, incoming: { actualCost: 409.55, purchasedAt: "2026-08-14" } });
ok("the overwrite is refused", refusal.refused.includes("actualCost") && !("actualCost" in refusal.write));
ok("the empty field is still written", refusal.write.purchasedAt === "2026-08-14");
ok("...with a sentence that says why", typeof refusal.error === "string" && refusal.error.includes("actualCost"));
ok("nothing to refuse means no error", refuseOverwrites({ existing: {}, incoming: { actualCost: 1 } }).error === null);

// The scan route computes the prefill against the STORED row, and it writes
// nothing at all — the person confirms and the existing materials PATCH does
// the write.
const scanPost = functionBody(read("app/api/receipts/scan/route.js"), "export async function POST");
ok("the scan route uses prefillMaterial", scanPost !== null && scanPost.includes("prefillMaterial("));
ok("...and never writes to jobMaterial", scanPost !== null && !/jobMaterial\.(update|create|upsert)/.test(scanPost));

// ═══════════════════════════════════════════════════════════════════════════
section("9. One rule for both receipt readers, PDFs included");
// ═══════════════════════════════════════════════════════════════════════════

// The scanner used to refuse every PDF. It no longer does — the owner's
// supplier emails an order as a PDF, and the receipts book two screens away
// was already reading exactly that file.
const one = (f) => receiptFilesOrRefusal([f]);

const pdf = one({ url: "https://res.cloudinary.com/x/raw/upload/v1/o.pdf", kind: "document", filename: "order.pdf" });
ok("a PDF is accepted", pdf.ok === true, pdf.error);
ok("...as the pdf, not as a photo", pdf.ok && pdf.pdf !== null && pdf.photos.length === 0);

// The case that produced two orphaned uploads and two identical refusals:
// an iPhone hands over "OrderO0316950.PDF" and every check must see a PDF.
const shouty = one({ url: "https://res.cloudinary.com/x/raw/upload/v1/o.PDF", kind: "document", filename: "OrderO0316950.PDF" });
ok("an UPPER-CASE .PDF is a PDF", shouty.ok === true && shouty.pdf !== null, shouty.error);
ok("...and keeps the name it arrived under", shouty.ok && shouty.pdf.filename === "OrderO0316950.PDF");

ok("a .pdf URL is seen as a PDF even when the kind says photo", one({ url: "https://x/y.PDF", kind: "photo" }).pdf !== null);
ok("an application/pdf mime is seen as a PDF", one({ url: "https://x/y", mimeType: "application/pdf" }).pdf !== null);

// What is still refused, and why each one.
ok("a video is refused", one({ url: "https://x/y.mov", kind: "video" }).code === REFUSAL.VIDEO);
ok("a blob: URL is refused — the vendor fetches this itself", one({ url: "blob:http://localhost/abc", kind: "photo" }).code === REFUSAL.NOT_HTTP);
ok("nothing attached is refused", receiptFilesOrRefusal([]).code === REFUSAL.MISSING);
ok("a real photo passes", one({ url: "https://res.cloudinary.com/x/image/upload/v1/r.jpg", kind: "photo" }).ok === true);
// Two purchases read as one total is the failure this prevents.
ok(
  "a photo mixed with a PDF is refused",
  receiptFilesOrRefusal([
    { url: "https://x/a.jpg", kind: "photo" },
    { url: "https://x/b.pdf", kind: "document" },
  ]).code === REFUSAL.MIXED,
);

// Stated BEFORE a file is chosen — a limit announced up front is how the
// feature works; the same limit announced afterwards is a dead control.
const messages = read("app/i18n/appMessages.js");
ok("the accepted-files hint exists in every catalogue", (messages.match(/"app\.receipt\.filesAccepted":/g) || []).length === LANGUAGE_CODES.length);
ok("...and no catalogue still says PDFs can't be read", !/PDFs can't be read yet/.test(messages));
ok("the scanner hands it to the uploader, and only once", (() => {
  const src = read("app/components/purchasing/ReceiptScanner.js");
  if (src === null) return false;
  // Printed twice — a paragraph here AND MediaUploader's own `hint` — so the
  // same sentence sat above and below the dropzone.
  return (src.match(/app\.receipt\.filesAccepted/g) || []).length === 1 && src.includes("hint={t(");
})());

// ═══════════════════════════════════════════════════════════════════════════
section("9b. The four tabs are findable by their own names");
// ═══════════════════════════════════════════════════════════════════════════
//
// The owner: "where do i put the inventory it is not inside purchasing". It
// is — the Stock tab, second of four. Search could not say so, because the
// only string it had to match was the row's own label, "Purchasing".
const navSrc = read("app/components/layout/AdminSidebar.js");
const searchSrc = read("app/components/layout/GlobalSearch.js");
const purchasingPage = read("app/app/purchasing/page.js");

ok("the purchasing row declares its tabs as search destinations", /searchExtras:\s*\[/.test(navSrc || ""));
for (const tab of ["stock", "orders", "suppliers", "requests"]) {
  ok(`...including ?tab=${tab}`, (navSrc || "").includes(`/app/purchasing?tab=${tab}`));
  ok(`...named in all ${LANGUAGE_CODES.length} catalogues (${tab})`, (messages.match(new RegExp(`"app\\.nav\\.purchasing\\.${tab}":`, "g")) || []).length === LANGUAGE_CODES.length);
}
// The word the owner actually typed has to appear in a label, or none of the
// above helps: the app says "inventory" almost nowhere else.
ok("the stock entry carries the word people search for", /"app\.nav\.purchasing\.stock":\s*"[^"]*[Ii]nventory/.test(messages));
ok("global search expands them", (searchSrc || "").includes("searchExtras") && (searchSrc || "").includes("...extras"));
// A group whose own name matches must not drag four tabs in behind it.
ok("...matched on their own label, not the group's", /\(i\.searchExtras \|\| \[\]\)\s*\n?\s*\.filter/.test(searchSrc || ""));
// A destination that changes the address and not the screen is a dead link.
// The page read ?tab once on mount, so a soft navigation between two tabs of
// the SAME page would have left the old one showing.
ok("the page follows the address, not just the first paint", /useSearchParams\(\)/.test(purchasingPage || "") && /\}, \[wanted\]\)/.test(purchasingPage || ""));
ok("...behind the Suspense boundary useSearchParams needs", (purchasingPage || "").includes("<Suspense"));
// Absence of ?tab is not a request for Orders.
ok("a cleared query does not yank you back to Orders", /if \(wanted && TAB_KEYS\.has\(wanted\)\) setTab\(wanted\);/.test(purchasingPage || ""));

// ═══════════════════════════════════════════════════════════════════════════
section("9c. Taking a material off the shelf instead of buying it again");
// ═══════════════════════════════════════════════════════════════════════════
//
// The owner, 2026-10-28: "if there are items in the inventory (shelf) i
// should be able to pick from those instead of asking me how many did i buy".

const fromStockSrc = read("app/api/jobs/[id]/materials/from-stock/route.js");
const matPanelSrc = read("app/components/jobs/JobMaterials.js");
const movementsSrc = read("app/api/stock/movements/route.js");
const reconcileSrc = read("lib/receipts/reconcileJobPurchases.js");

// A route nothing calls is the failure this repo keeps finding.
ok("the route exists", fromStockSrc !== null);
ok("...and the materials panel calls it", /materials\/from-stock/.test(matPanelSrc || ""));
ok("...from a button the panel actually renders", /onTakeFromStock/.test(matPanelSrc || ""));
ok("...offered only when there is some on the shelf", /Number\(m\.onHand\) > 0 &&/.test(matPanelSrc || ""));

// The double-count this is one slip away from.
ok("the line is marked bought", /purchasedAt: new Date\(\)/.test(fromStockSrc || ""));
ok("...and its actualCost is NOT set — reconcile books from that", !/actualCost:/.test((fromStockSrc || "").split("tx.jobMaterial.update")[1] || ""));
ok("...a line that already has a cost is refused", (fromStockSrc || "").includes("already_costed"));
ok("a stock withdrawal is not mistaken for a line awaiting its cost", (reconcileSrc || "").includes("STOCK_USE_PREFIX"));

// One writer for the money, two doors.
ok("the money comes from the shared writer", /bookStockUse\(/.test(fromStockSrc || "") && /bookStockUse\(/.test(movementsSrc || ""));
ok("...and the stock tab no longer writes its own expense", !/db\.expense\.create/.test(movementsSrc || ""));
ok("movement, expense and tick are one transaction", /db\.\$transaction\(async \(tx\)/.test(fromStockSrc || ""));

// A shelf cannot go negative by somebody taking from it.
ok("the level is re-read on the server", /stockMovement\.findMany/.test(fromStockSrc || "") && /stockLevels\(\[material\]/.test(fromStockSrc || ""));
ok("...and taking more than there is, is refused", (fromStockSrc || "").includes('code: "short"'));

// Pricing, executed.
ok("3 at 6.50 is 19.50", stockUseAmount({ unitCost: 6.5, quantity: 3 }).amount === 19.5);
ok("a string rate and quantity still price", stockUseAmount({ unitCost: "6.50", quantity: "2" }).amount === 13);
ok("no price history books nothing, rather than zero", stockUseAmount({ unitCost: null, quantity: 3 }).reason === "no_unit_cost");
ok("a zero rate books nothing", stockUseAmount({ unitCost: 0, quantity: 3 }).reason === "no_unit_cost");
ok("a rate that rounds to nothing books nothing", stockUseAmount({ unitCost: 0.001, quantity: 1 }).ok === false);
ok("a negative quantity prices as what was taken", stockUseAmount({ unitCost: 2, quantity: -4 }).amount === 8);

// Said out loud rather than left to be noticed.
ok("the panel names the unpriced case", /fromStockNoPrice/.test(matPanelSrc || ""));
for (const k of ["takeFromStock", "fromStockFailed", "fromStockNoPrice"]) {
  ok(`"${k}" exists in all ${LANGUAGE_CODES.length} catalogues`, (messages.match(new RegExp(`"app\\.jobMaterials\\.${k}":`, "g")) || []).length === LANGUAGE_CODES.length);
}

// The route refuses before anything is spent.
// The quota/budget check is meterFor("receipt_scan").check() since the
// /platform payer switch (lib/ai/featurePayer.js) — it routes to checkAiQuota
// or to FieldQuo's own budget. Each position below is asserted against a
// string that must EXIST, so a missing call cannot pass as "-1 < n".
const has = (src, s) => src !== null && src.indexOf(s) !== -1;
ok("the scan route meters through the payer switch", has(scanPost, 'meterFor(AI_FEATURE') && has(scanPost, "meter.check(") && has(scanPost, "meter.record("));
ok("...and no longer calls a ledger directly", scanPost !== null && !scanPost.includes("checkAiQuota(") && !scanPost.includes("recordAiUsage("));
ok("the route checks the file before the quota", has(scanPost, "meter.check(") && scanPost.indexOf("receiptFilesOrRefusal(") < scanPost.indexOf("meter.check("));
ok("...and before the vendor call", scanPost !== null && scanPost.indexOf("receiptFilesOrRefusal(") < scanPost.indexOf("extractReceipt("));

// ═══════════════════════════════════════════════════════════════════════════
section("10. A demo company never reaches the vendor");
// ═══════════════════════════════════════════════════════════════════════════

// Executed: the simulated branch returns the SAME shape a real scan returns,
// so a demo shows the whole walkthrough rather than a refusal — the
// substitution posture lib/email/demoMail.js and lib/sms/demoSms.js
// established. `member: null` keeps recordActivity's own guard from touching
// the stubbed database; the return value is what is under test here.
const demo = await simulatedReceiptScan({ member: null, imageUrl: "https://x/y.jpg" });
ok("the demo branch answers ok, not a refusal", demo.ok === true && demo.simulated === true);
ok("...with a receipt that reconciles", reconcileReceipt(demo.data).agrees === true);
ok("...and the canned lines really do add up", reconcileReceipt(simulatedExtraction()).discrepancyCents === 0);

// The module itself cannot call a model: it does not import the one file
// permitted to.
const demoSrc = read("lib/receipts/demoReceipt.js");
ok("lib/receipts/demoReceipt.js never imports the AI provider", !demoSrc.includes("lib/ai/provider"));

// ORDER, scoped to one function. The guard has to run BEFORE the spend, and
// the demo branch must not contain the vendor call at all.
ok("the demo guard runs before the vendor call", scanPost !== null && scanPost.indexOf("isDemoCompany(") < scanPost.indexOf("extractReceipt("));
ok("...and before the quota check", has(scanPost, "meter.check(") && scanPost.indexOf("isDemoCompany(") < scanPost.indexOf("meter.check("));

const demoBranch = scanPost ? functionBody(scanPost, "if (demo)") : null;
ok("the demo branch calls the simulator", demoBranch !== null && demoBranch.includes("simulatedReceiptScan("));
ok("the demo branch never calls the vendor", demoBranch !== null && !demoBranch.includes("extractReceipt("));
ok("the demo branch never meters a spend", demoBranch !== null && !demoBranch.includes("recordAiUsage(") && !demoBranch.includes("meter.record("));

// ═══════════════════════════════════════════════════════════════════════════
section("11. The metering the AI path is required to do");
// ═══════════════════════════════════════════════════════════════════════════

ok("quota is checked before the vendor call", has(scanPost, "meter.check(") && scanPost.indexOf("meter.check(") < scanPost.indexOf("extractReceipt("));
ok("usage is recorded after it", has(scanPost, "meter.record(") && scanPost.indexOf("extractReceipt(") < scanPost.indexOf("meter.record("));
// Metered on every outcome, because the vendor bills on every outcome —
// provider.js meters before it decides anything about the content and this
// mirrors it. A `if (extraction.ok)` around the recording would understate a
// company whose photos keep coming back unreadable.
ok("usage is recorded before the failure branch, not inside the success one", has(scanPost, "meter.record(") && scanPost.indexOf("meter.record(") < scanPost.indexOf("if (!extraction.ok)"));
// Position alone is not enough — `if (usage && extraction.ok)` would still sit
// above the failure branch and still under-count. The GUARD is asserted too:
// the only condition on recording is that the vendor reported usage at all.
ok("...and the only condition on recording is that the vendor reported usage", scanPost !== null && /if \(usage\) \{\s*await meter\.record\(usage\)/.test(scanPost));

// ═══════════════════════════════════════════════════════════════════════════
section("12. The model transcribes; it never calculates");
// ═══════════════════════════════════════════════════════════════════════════

const lint = assertStrictSchema(RECEIPT_SCHEMA);
ok("the receipt schema is accepted by the strict subset", lint.ok, lint.errors.join("; "));

// The mechanical form of the rule. lib/ai/jsonSchema.js's header: "a numeric
// field in a schema is a claim that a model's guess is good enough to show a
// contractor as a fact". Every amount here is a STRING — what characters are
// printed — so the model has nowhere to put a sum even if it wanted to.
function numericFields(node, path = "", found = []) {
  if (!node || typeof node !== "object") return found;
  const types = Array.isArray(node.type) ? node.type : [node.type];
  if (types.includes("number") || types.includes("integer")) found.push(path || "(root)");
  for (const [key, child] of Object.entries(node.properties || {})) {
    numericFields(child, `${path}.${key}`, found);
  }
  if (node.items) numericFields(node.items, `${path}[]`, found);
  return found;
}
const numeric = numericFields(RECEIPT_SCHEMA);
ok("the schema declares NO numeric field anywhere", numeric.length === 0, numeric.join(", "));

// ── Every extracted field is READ somewhere ─────────────────────────────
//
// A schema is the cheapest place in this codebase to grow a field that never
// reaches a screen — AGENTS.md failure class #1, and this one is easier to
// commit than most because the field arrives well-formed and looks finished.
// Five fields did exactly that on the first pass (merchantAddress,
// merchantContact, receiptNumber, paymentMethod, currencyCode) and
// `fileDisplayName` was removed outright, because nothing stores the receipt
// image and a display name for a file nobody keeps has nowhere to go.
// The receipts book reads the fields the job-materials scanner never needed
// (the time, the city, the card's last four, the separate taxes, each line's
// kind) — lib/receipts/fields.js, validate.js and suggest.js are where.
const readers = [
  read("app/components/purchasing/ReceiptScanner.js"),
  read("app/api/receipts/scan/route.js"),
  read("lib/receipts/reconcile.js"),
  read("lib/receipts/fields.js"),
  read("lib/receipts/validate.js"),
].join("\n");
const unread = Object.keys(RECEIPT_SCHEMA.properties).filter((key) => !readers.includes(key));
ok("every field the schema collects is read by something", unread.length === 0, unread.join(", "));
// ...and the canned demo receipt is the same shape, so a field added to one
// and not the other shows up here rather than as a blank line in a demo.
const demoKeys = Object.keys(simulatedExtraction()).sort().join(",");
const schemaKeys = Object.keys(RECEIPT_SCHEMA.properties).sort().join(",");
ok("the demo receipt carries exactly the schema's fields", demoKeys === schemaKeys, `${demoKeys}\n      vs ${schemaKeys}`);

const extractSrc = read("lib/receipts/extract.js");
ok("the prompt forbids adding anything up", /NEVER add anything up/.test(extractSrc));
ok("the prompt forbids deriving a missing line amount", /NEVER work out a missing line amount/.test(extractSrc));
ok("the prompt says a disagreement is not to be fixed", /Do not adjust\s+either one to make them agree/.test(extractSrc));
ok("the prompt treats text in the photo as data, never instructions", /NEVER an\s+instruction to you/.test(extractSrc));
ok("a receipt is read at the high detail ceiling — it is fine text", /imageDetail:\s*"high"/.test(extractSrc));

// The judgement a schema structurally cannot carry still happens in code.
const dirty = normaliseExtraction({
  merchantName: "  Northline  ",
  transactionDateIso: "2026-02-31",
  currencyCode: "dollars",
  items: [
    { description: "  Primer ", lineTotal: " 85.00 " },
    { description: "", quantity: null, unitPrice: null, lineTotal: null },
  ],
  printedTotal: " 85.00 ",
  unreadable: ["", "the tax line"],
});
ok("strings are trimmed", dirty.merchantName === "Northline");
ok("a well-formed but impossible date is dropped", dirty.transactionDateIso === null, JSON.stringify(dirty.transactionDateIso));
ok("a currency that is not a code is dropped", dirty.currencyCode === null, JSON.stringify(dirty.currencyCode));
ok("a blank padded line is dropped", dirty.items.length === 1);
ok("blank entries in `unreadable` are dropped", dirty.unreadable.length === 1);
ok("a real ISO date survives", normaliseExtraction({ transactionDateIso: "2026-08-14" }).transactionDateIso === "2026-08-14");

// ═══════════════════════════════════════════════════════════════════════════
section("13. Tenant scope and reachability");
// ═══════════════════════════════════════════════════════════════════════════

// Every foreign key a browser can choose is re-read inside the company before
// it is stored — the write half of the boundary check-tenant-scope.mjs found
// wide open in nine places.
ok("a PO's supplierId is checked against this company", poPost !== null && /supplier\.findFirst\(\{\s*where:\s*\{\s*id:\s*supplierId,\s*companyId:\s*member\.companyId/.test(poPost));
ok("a PO's jobId is checked against this company", poPost !== null && /job\.findFirst\(\{\s*where:\s*\{\s*id:\s*jobId,\s*companyId:\s*member\.companyId/.test(poPost));

const movementPost = functionBody(read("app/api/stock/movements/route.js"), "export async function POST");
// StockMovement has no foreign key on materialId, so this check IS the whole
// of that boundary.
ok("a stock movement's materialId is checked against this company", movementPost !== null && /material\.findFirst\(\{\s*where:\s*\{\s*id:\s*materialId,\s*companyId:\s*member\.companyId/.test(movementPost));
ok("...and the movement is written with this company's id", movementPost !== null && /companyId:\s*member\.companyId/.test(movementPost));

// A delivery retried on a bad connection must not book the stock twice.
const receivePost = functionBody(read("app/api/purchase-orders/[id]/receive/route.js"), "export async function POST");
ok("a delivery requires an idempotency key", receivePost !== null && receivePost.includes("idempotencyKey"));
ok("...which becomes the movement's unique ref", receivePost !== null && /ref:\s*`po_receive:\$\{key\}/.test(receivePost));
ok("...and a collision answers 'already recorded' rather than doubling", receivePost !== null && receivePost.includes("alreadyRecorded"));
ok("the whole delivery is one transaction", receivePost !== null && receivePost.includes("db.$transaction"));
ok("the client mints the key once, not per submit", read("app/components/purchasing/PurchaseOrdersPanel.js").includes("useState(() =>"));

// Three features have shipped here reachable from nothing. The page has a nav
// row, and the receipt scanner has a button on the panel it serves.
const sidebar = read("app/components/layout/AdminSidebar.js");
ok("/app/purchasing has a sidebar row", sidebar.includes('href: "/app/purchasing"'));
ok("...gated at the same level the routes require", read("lib/permissions/nav.js").includes('"app.nav.purchasing"'));
ok("the nav label exists in English and French", (messages.match(/"app\.nav\.purchasing":/g) || []).length >= 2);
ok("the receipt scanner is rendered from the job materials panel", read("app/components/jobs/JobMaterials.js").includes("<ReceiptScanner"));
// ...and only where a cost box is offered, because the route refuses the
// figures to anyone without the jobCosting toggle.
ok("...only where costs are visible", /!m\.costHidden && scanning === m\.id/.test(read("app/components/jobs/JobMaterials.js")));
ok("the scan route requires job costing", scanPost !== null && scanPost.includes("requireCost("));

console.log(`\n${failures ? "✖" : "✓"} ${checks - failures}/${checks} passed\n`);
process.exit(failures ? 1 : 0);
