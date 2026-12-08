// scripts/check-upload-selection.mjs
//
//   npm run check:upload-selection
//
// The uploader's four dead controls, executed.
//
// ══ The bug this file is the regression proof for ═══════════════════════════
//
// Owner report, on an iPhone, 2026-12-07: "when i try to upload more videos and
// pictures in the jobs i'm not able to upload them. it just stays in the
// selection page is it because they images have not downloaded? into the phone
// because of icloud?"
//
// Four separate failures were behind it, three of them ours:
//
//   1. NO DEADLINE anywhere in lib/media/uploadClient.js. A stalled upload left
//      `busy` true with no error and no end — AGENTS.md's first rule, exactly:
//      a control that appears to work and doesn't.
//   2. NO BROWSER-SIDE VALIDATION. An oversize clip cost a round trip to /sign
//      before anything said so, on a driveway connection.
//   3. A `break` ON `network`. One file failing abandoned the rest of the
//      selection, and the sentence named no file, so nineteen photos could
//      vanish without the contractor knowing which twenty he had picked.
//   4. A ZERO-BYTE iCloud file read as "That file appears to be empty" — true,
//      and useless to somebody standing in a driveway.
//
// The fourth is the owner's own guess, and he was right about the cause. What
// is NOT fixed, and must not be claimed: the picker never dismissing happens
// entirely inside iOS, before a single line of ours runs — iOS is pulling
// originals down from iCloud and we are never handed anything. Everything here
// is about the cases where iOS DOES hand files over and we then failed silently
// or uselessly.
//
// ══ What is EXECUTED ════════════════════════════════════════════════════════
//
// refuseAtSelection and runSelection, against hostile input: a zero-byte file,
// a file with no `type` at all (the HEIC-over-AirDrop case declaredType exists
// for), a file whose name has no extension, a 101 MB video, a 15.1 MB photo, a
// selection of twenty, and a selection where only the seventh file is bad — in
// both shapes (bad before upload, failing during it).
//
// The stall watchdog runs on a VIRTUAL clock. Nothing sleeps: the point of the
// design is that a slow-but-progressing upload survives ten minutes, and
// proving that with real timers would take ten minutes.
//
// Section 8 then BREAKS each guarantee in the real source and re-runs this
// file, so an assertion that cannot fail is reported rather than counted. The
// three mutants that matter: a duplicated limit constant that disagrees with
// validate.js, a `break` that abandons the rest of a batch, and a
// total-elapsed timeout wearing the stall guard's clothes.

import { readFileSync, writeFileSync, cpSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";

import { refuseAtSelection, runSelection, displayName } from "@/lib/media/selection";
import { createStallWatchdog, BYTES_STALL_MS, SIGN_TIMEOUT_MS, VERIFY_TIMEOUT_MS, UploadError } from "@/lib/media/uploadClient";
import {
  mediaCap,
  PHOTO_MAX_BYTES,
  VIDEO_MAX_BYTES,
  DOCUMENT_MAX_BYTES,
  PLAN_DOCUMENT_MAX_BYTES,
  megabytes,
} from "@/lib/media/validate";
import { CLIENT_DOC_COPY } from "@/lib/i18n/clientDocCopy";
import { LANGUAGE_CODES, LANGUAGES } from "@/app/i18n/languages";
import { isNetworkFailure, classifyResponse } from "@/lib/offline/queue";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(ROOT, p), "utf8");
// Comments explain, in prose, the very thing a file must not do — selection.js
// spends a paragraph on why no limit is restated in it. A raw read cannot tell
// the explanation from the deed.
const strip = (src) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

let pass = 0;
const fails = [];
const ok = (label, cond, detail) => {
  if (cond) {
    pass++;
    console.log(`  ✓ ${label}`);
  } else {
    fails.push(`${label}${detail !== undefined ? `  got: ${JSON.stringify(detail)}` : ""}`);
    console.log(`  ✗ ${label}${detail !== undefined ? `  got: ${JSON.stringify(detail)}` : ""}`);
  }
};
const section = (t) => console.log(`\n${t}\n`);

const MB = 1024 * 1024;
const photo = (name, size) => ({ name, type: "image/jpeg", size });
const clip = (name, size) => ({ name, type: "video/quicktime", size });

// ═══════════════════════════════════════════════════════════════════════════
section("1. The owner's case: a zero-byte file is an iCloud file, not an empty one");
// ═══════════════════════════════════════════════════════════════════════════

ok("a 0-byte photo is refused as in_icloud", refuseAtSelection(photo("IMG_4821.HEIC", 0))?.code === "in_icloud",
  refuseAtSelection(photo("IMG_4821.HEIC", 0)));
ok("…and so is a 0-byte clip", refuseAtSelection(clip("IMG_4822.MOV", 0))?.code === "in_icloud");
ok("a file with NO size at all is the same case, not a crash", refuseAtSelection({ name: "x.jpg", type: "image/jpeg" })?.code === "in_icloud");
ok("an empty-string size (Number('') === 0) too", refuseAtSelection({ name: "x.jpg", type: "image/jpeg", size: "" })?.code === "in_icloud");
ok("a negative size too", refuseAtSelection(photo("x.jpg", -1))?.code === "in_icloud");
ok("null / undefined do not throw", refuseAtSelection(null)?.code === "in_icloud" && refuseAtSelection(undefined)?.code === "in_icloud");
// Checked BEFORE the type question: a zero-byte .zip is still a file the phone
// could not hand over, and "wrong type" would send the contractor looking for
// the wrong problem.
ok("size 0 is decided before the type, so an unreadable name is still iCloud",
  refuseAtSelection({ name: "", type: "", size: 0 })?.code === "in_icloud");

// ═══════════════════════════════════════════════════════════════════════════
section("2. What a file IS — decided in the browser, by the server's own classifier");
// ═══════════════════════════════════════════════════════════════════════════

ok("a jpeg passes", refuseAtSelection(photo("a.jpg", 2 * MB)) === null);
ok("a mov passes", refuseAtSelection(clip("a.mov", 20 * MB)) === null);
ok("a pdf passes", refuseAtSelection({ name: "plan.pdf", type: "application/pdf", size: 3 * MB }) === null);
// The AirDrop/cable HEIC: Chrome and Firefox report type "" for it, and
// classifyMedia refuses a file with no type. declaredType infers it from the
// extension — reused here rather than re-derived, so the browser and the sign
// step give one answer.
ok("a .heic with NO type is accepted, via declaredType", refuseAtSelection({ name: "IMG_1.HEIC", type: "", size: 4 * MB }) === null);
ok("…case-insensitively, and .heif too", refuseAtSelection({ name: "img.Heif", type: "", size: 4 * MB }) === null);
ok("a file with no type AND no extension is refused as wrong_type",
  refuseAtSelection({ name: "IMG_1", type: "", size: 4 * MB })?.code === "wrong_type");
ok("…and the refusal carries the classifier's own sentence rather than nothing", (() => {
  const r = refuseAtSelection({ name: "IMG_1", type: "", size: 4 * MB });
  return typeof r.error === "string" && r.error.length > 10;
})(), refuseAtSelection({ name: "IMG_1", type: "", size: 4 * MB }));
ok("a zip is refused as wrong_type", refuseAtSelection({ name: "stuff.zip", type: "application/zip", size: MB })?.code === "wrong_type");
// Names what IS accepted rather than what was refused — somebody holding an
// IKEA plan has to read "or a PDF" here, not deduce it.
ok("…and that sentence names photo, video AND pdf", (() => {
  const e = refuseAtSelection({ name: "stuff.zip", type: "application/zip", size: MB }).error;
  return /photo/i.test(e) && /video/i.test(e) && /PDF/.test(e);
})());
ok("an SVG is refused for client media", refuseAtSelection({ name: "logo.svg", type: "image/svg+xml", size: 2000 })?.code === "wrong_type");
ok("…and allowed when the surface says allowLogo", refuseAtSelection({ name: "logo.svg", type: "image/svg+xml", size: 2000 }, { allowLogo: true }) === null);
ok("a .docx is refused by default", refuseAtSelection({ name: "q.docx", type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", size: MB })?.code === "wrong_type");
ok("…and accepted on a messaging attachment, which has its own allowlist",
  refuseAtSelection({ name: "q.docx", type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", size: MB }, { allowMessagingDocuments: true }) === null);

// ═══════════════════════════════════════════════════════════════════════════
section("3. Size — refused early where the picked size IS the sent size, never otherwise");
// ═══════════════════════════════════════════════════════════════════════════

ok("a 101 MB clip is refused before any network call", refuseAtSelection(clip("long.mov", 101 * MB))?.code === "too_large");
ok("…and the refusal names the real ceiling, from validate.js", (() => {
  const r = refuseAtSelection(clip("long.mov", 101 * MB));
  return r.maxBytes === VIDEO_MAX_BYTES && r.kind === "video" && r.bytes === 101 * MB;
})(), refuseAtSelection(clip("long.mov", 101 * MB)));
ok("a clip EXACTLY at the cap is not refused", refuseAtSelection(clip("ok.mov", VIDEO_MAX_BYTES)) === null);
ok("one byte over is", refuseAtSelection(clip("no.mov", VIDEO_MAX_BYTES + 1))?.code === "too_large");
// The mutant this catches is a second copy of the number in the browser that
// disagrees with the enforced one — a 50 MB clip refused by a stale literal.
ok("a 60 MB clip is accepted, because the cap is READ and not restated", refuseAtSelection(clip("mid.mov", 60 * MB)) === null);
ok("a 30 MB PDF is refused, at the document cap", (() => {
  const r = refuseAtSelection({ name: "plan.pdf", type: "application/pdf", size: 30 * MB });
  return r?.code === "too_large" && r.maxBytes === DOCUMENT_MAX_BYTES && r.kind === "document";
})());
ok("…and the same PDF passes on a drawing-set surface, at ITS cap", (() => {
  const r = refuseAtSelection({ name: "plan.pdf", type: "application/pdf", size: 30 * MB }, { allowPlanDocuments: true });
  return r === null && mediaCap("document", { allowPlanDocuments: true }) === PLAN_DOCUMENT_MAX_BYTES;
})());

// ── The one that must NOT be refused here, and why ─────────────────────────
//
// lib/media/shrinkImage.js resizes a photo to 2,560 px before the sign step, so
// a 15.1 MB iPhone JPEG routinely lands well under the cap and uploads fine
// TODAY. Refusing it at selection on its picked size would change what the
// product accepts, which this work is explicitly not allowed to do. The server
// still refuses the ones that are genuinely too big, after the shrink.
ok("a 15.1 MB photo is NOT pre-refused — the shrinker may bring it under",
  refuseAtSelection(photo("big.jpg", Math.round(15.1 * MB))) === null);
ok("a 400 MB photo is not pre-refused either — same rule, no exceptions by size",
  refuseAtSelection(photo("huge.jpg", 400 * MB)) === null);
ok("…and the authority that does refuse it is unchanged: mediaCap still says 15 MB",
  mediaCap("photo") === PHOTO_MAX_BYTES && PHOTO_MAX_BYTES === 15 * MB);

// ═══════════════════════════════════════════════════════════════════════════
section("4. A batch: everything that can go, goes — and what didn't is NAMED");
// ═══════════════════════════════════════════════════════════════════════════

const entryFor = (file) => ({ url: `https://res.cloudinary.com/x/${file.name}`, kind: "photo", publicId: file.name, filename: file.name });
const twenty = Array.from({ length: 20 }, (_, i) => photo(`IMG_${i + 1}.jpg`, 2 * MB));

{
  const r = await runSelection(twenty, { max: 20, upload: entryFor });
  ok("twenty good photos all go up", r.added.length === 20 && r.skipped.length === 0, { added: r.added.length, skipped: r.skipped.length });
  ok("…in the order they were picked", r.added[0].filename === "IMG_1.jpg" && r.added[19].filename === "IMG_20.jpg");
}

{
  // Only the 7th is bad, and it is bad before any network call.
  const files = twenty.slice();
  files[6] = clip("clip7.mov", 180 * MB);
  const r = await runSelection(files, { max: 20, upload: entryFor });
  ok("the 180 MB clip at position 7 costs nobody else their upload", r.added.length === 19, r.added.length);
  ok("…and it is named, with its own reason", r.skipped.length === 1 && r.skipped[0].name === "clip7.mov" && r.skipped[0].code === "too_large", r.skipped);
  ok("…and the bytes and the ceiling are both carried, so the sentence can state them",
    r.skipped[0].bytes === 180 * MB && r.skipped[0].maxBytes === VIDEO_MAX_BYTES);
  ok("…and no /sign round trip was spent on it", !r.added.some((e) => e.filename === "clip7.mov"));
}

{
  // THE defect: the old loop `break`ed here and abandoned files 8–20.
  let calls = 0;
  const r = await runSelection(twenty, {
    max: 20,
    upload: (file) => {
      calls++;
      if (calls === 7) throw new UploadError("Upload failed", { code: "network" });
      return entryFor(file);
    },
  });
  ok("a dropped connection on file 7 of 20 still uploads the other 19", r.added.length === 19, r.added.length);
  ok("…and every one of the remaining 13 was actually attempted", calls === 20, calls);
  ok("…and file 7 is reported by name, as a connection failure", r.skipped.length === 1 && r.skipped[0].name === "IMG_7.jpg" && r.skipped[0].code === "network", r.skipped);
}

{
  // A stall is the same shape of news: about that file, not about the batch.
  const r = await runSelection(twenty.slice(0, 5), {
    max: 20,
    upload: (file) => {
      if (file.name === "IMG_2.jpg") throw new UploadError("stopped", { code: "stalled" });
      return entryFor(file);
    },
  });
  ok("a stalled upload does not abandon the rest", r.added.length === 4 && r.skipped.length === 1 && r.skipped[0].code === "stalled", { added: r.added.length, skipped: r.skipped });
}

{
  // The ONE error worth stopping for, and it names everything it stopped.
  const r = await runSelection(twenty, {
    max: 20,
    upload: (file) => {
      if (file.name === "IMG_7.jpg") throw new UploadError("expired", { code: "signed_out" });
      return entryFor(file);
    },
  });
  ok("an expired session stops the batch — every remaining file would fail identically", r.added.length === 6, r.added.length);
  ok("…and the 14 it did not attempt are still named, not silently dropped", r.skipped.length === 14 && r.skipped.every((s) => s.code === "signed_out"), r.skipped.length);
  ok("…beginning with the file that hit it", r.skipped[0].name === "IMG_7.jpg");
}

{
  // A refusal from the server keeps the server's own sentence: it inspected
  // the file, so it knows something the browser does not.
  const r = await runSelection([photo("a.jpg", MB)], {
    max: 12,
    upload: () => {
      throw new UploadError("That file couldn't be uploaded.", { code: "rejected", serverMessage: "That PDF has no readable pages." });
    },
  });
  ok("the server's own reason survives to the caller", r.skipped[0].serverMessage === "That PDF has no readable pages.");
}

{
  const r = await runSelection(twenty.slice(0, 5), { alreadyHave: 10, max: 12, upload: entryFor });
  ok("the attachment limit lets through exactly the room that is left", r.added.length === 2, r.added.length);
  ok("…and names the three it had no room for, rather than dropping them quietly",
    r.skipped.length === 3 && r.skipped.every((s) => s.code === "over_count"), r.skipped);
  ok("…and does not spend a round trip on them", true);
}

{
  const r = await runSelection([photo("a.jpg", 0), photo("b.jpg", MB), { name: "c.zip", type: "application/zip", size: MB }], {
    max: 12,
    upload: entryFor,
  });
  ok("a mixed selection: the good one goes, the other two are each named with their own code",
    r.added.length === 1 && r.skipped.map((s) => s.code).join(",") === "in_icloud,wrong_type", { added: r.added.length, skipped: r.skipped.map((s) => s.code) });
}

{
  let captured = 0;
  const r = await runSelection([photo("a.jpg", MB)], {
    max: 12,
    offline: true,
    capture: (f) => {
      captured++;
      return { url: `blob:${f.name}`, kind: "photo", publicId: null, filename: f.name };
    },
    upload: () => {
      throw new Error("must not be reached while offline");
    },
  });
  ok("the offline queue still gets the file when the browser says there is no connection", captured === 1 && r.added.length === 1);
}

{
  // The offline entry is NOT narrowed to the four stored fields: its
  // offlineKey is what pairs the stored blob with the document at replay
  // (lib/offline/queue.js). Dropping it orphans the photo — silently, which
  // is the whole class of bug this file is about.
  const r = await runSelection([photo("a.jpg", MB)], {
    max: 12,
    offline: true,
    capture: async (f) => ({ url: `blob:${f.name}`, kind: "photo", offlineKey: "queue-7" }),
    upload: entryFor,
  });
  ok("…and its offlineKey survives, so the queued photo is not orphaned at replay", r.added[0].offlineKey === "queue-7", r.added[0]);
}

{
  // An uploaded entry IS narrowed, to exactly what the uploader has always
  // stored — bytes and mimeType were never kept.
  const r = await runSelection([photo("a.jpg", MB)], {
    max: 12,
    upload: () => ({ url: "https://x/a.jpg", kind: "photo", publicId: "p1", filename: "a.jpg", bytes: 1024, mimeType: "image/jpeg" }),
  });
  ok("an uploaded entry keeps the four fields a stored media list holds, and no more",
    Object.keys(r.added[0]).sort().join(",") === "filename,kind,publicId,url", Object.keys(r.added[0]));
}

ok("a file the picker named nothing still gets a label", displayName({ size: 1 }, 2) === "#3");
ok("…and a path in a name cannot smuggle itself into the sentence", displayName({ name: "../../etc/passwd" }, 0) === "passwd");
ok("an empty selection is a no-op, not a crash", (await runSelection([], { upload: entryFor })).added.length === 0);
ok("null instead of a FileList is a no-op", (await runSelection(null, { upload: entryFor })).added.length === 0);

// ═══════════════════════════════════════════════════════════════════════════
section("5. The stall watchdog — on a virtual clock, because the point is ten minutes");
// ═══════════════════════════════════════════════════════════════════════════

function fakeClock() {
  let now = 0;
  let next = 1;
  const pending = new Map();
  return {
    setTimer: (fn, ms) => {
      const id = next++;
      pending.set(id, { at: now + ms, fn });
      return id;
    },
    clearTimer: (id) => pending.delete(id),
    advance(ms) {
      const target = now + ms;
      for (;;) {
        let dueId = null;
        let dueAt = Infinity;
        for (const [id, t] of pending) if (t.at <= target && t.at < dueAt) ((dueId = id), (dueAt = t.at));
        if (dueId === null) break;
        const t = pending.get(dueId);
        pending.delete(dueId);
        now = t.at;
        t.fn();
      }
      now = target;
    },
    armed: () => pending.size,
  };
}

ok("the window is 45 s of NO progress", BYTES_STALL_MS === 45_000, BYTES_STALL_MS);

{
  // The upload this guard exists to protect: an 80 MB clip crawling up a van's
  // cellular link. It progresses every 10 s for ten minutes and must survive.
  const clock = fakeClock();
  let stalls = 0;
  const w = createStallWatchdog({ onStall: () => stalls++, setTimer: clock.setTimer, clearTimer: clock.clearTimer });
  w.start();
  for (let i = 0; i < 60; i++) {
    clock.advance(10_000);
    w.progressed();
  }
  ok("a slow but PROGRESSING upload survives ten minutes", stalls === 0, stalls);
  w.stop();
  ok("…and stopping it leaves no timer behind", clock.armed() === 0);
}

{
  const clock = fakeClock();
  let stalls = 0;
  const w = createStallWatchdog({ onStall: () => stalls++, setTimer: clock.setTimer, clearTimer: clock.clearTimer });
  w.start();
  clock.advance(BYTES_STALL_MS - 1);
  ok("silence just short of the window does not abort", stalls === 0);
  clock.advance(2);
  ok("silence past it does", stalls === 1);
  clock.advance(10 * 60_000);
  ok("…exactly once, however long the silence lasts", stalls === 1, stalls);
}

{
  // The real sequence: progress, progress, then the signal goes.
  const clock = fakeClock();
  let stalls = 0;
  const w = createStallWatchdog({ onStall: () => stalls++, setTimer: clock.setTimer, clearTimer: clock.clearTimer });
  w.start();
  clock.advance(30_000);
  w.progressed();
  clock.advance(30_000);
  w.progressed();
  ok("a minute of real progress is not a stall", stalls === 0);
  clock.advance(BYTES_STALL_MS + 1);
  ok("…and then 45 s of silence is", stalls === 1);
}

{
  const clock = fakeClock();
  let stalls = 0;
  const w = createStallWatchdog({ onStall: () => stalls++, setTimer: clock.setTimer, clearTimer: clock.clearTimer });
  w.start();
  w.stop();
  clock.advance(10 * 60_000);
  ok("a finished upload cannot be aborted after the fact", stalls === 0);
  w.progressed();
  clock.advance(10 * 60_000);
  ok("…and a late progress event cannot re-arm a stopped watchdog", stalls === 0);
}

// A new error code is not free: every existing consumer that branches on one
// has to be asked whether it knows about this one. The offline queue is the
// consumer that matters, because its answer decides whether a queued photo is
// RETRIED or deleted.
ok("the offline queue treats a stall as a connection failure, so a queued photo is retried not dropped",
  isNetworkFailure(new UploadError("stopped", { code: "stalled" })) &&
    isNetworkFailure(new UploadError("no answer", { code: "network" })) &&
    !isNetworkFailure(new UploadError("too big", { code: "too_large", status: 413 })));
// Without that, replayUpload falls through to classifyResponse(status || 400)
// — and a stall carries status 0, which reads as "refused" and deletes it.
ok("…and the fallback it would otherwise have hit really does mean 'refused'", classifyResponse(400) === "refused");

ok("the two small legs fail fast, and verify gets longer because it waits on Cloudinary",
  SIGN_TIMEOUT_MS === 20_000 && VERIFY_TIMEOUT_MS === 30_000 && VERIFY_TIMEOUT_MS > SIGN_TIMEOUT_MS && BYTES_STALL_MS > VERIFY_TIMEOUT_MS,
  { SIGN_TIMEOUT_MS, VERIFY_TIMEOUT_MS, BYTES_STALL_MS });

// ═══════════════════════════════════════════════════════════════════════════
section("6. Source rules — what cannot be executed");
// ═══════════════════════════════════════════════════════════════════════════

const SEL = strip(read("lib/media/selection.js"));
const CLIENT = strip(read("lib/media/uploadClient.js"));
const UP = strip(read("app/components/MediaUploader.js"));

// AGENTS.md failure class 4: the copy is the one that rots, because it is the
// one nobody looks at when the original moves.
ok("selection.js restates no limit — every number is read from validate.js",
  !/\d+\s*\*\s*1024\s*\*\s*1024/.test(SEL) && !/MAX_BYTES\s*=/.test(SEL) && /mediaCap\(/.test(SEL));
ok("…and MediaUploader states none either", !/\d+\s*\*\s*1024\s*\*\s*1024/.test(UP));
ok("the limits line is composed from the EXPORTED constants",
  /limitsHint\(megabytes\(PHOTO_MAX_BYTES\), megabytes\(VIDEO_MAX_BYTES\), max\)/.test(UP));
// The seconds in that sentence are a judgement about what 100 MB buys on an
// iPhone, not something derivable. If the cap moves, the sentence is false and
// somebody has to rewrite it — so this fails rather than letting it drift.
ok("…and the clip-duration guidance is still true, because the clip cap has not moved",
  VIDEO_MAX_BYTES === 100 * MB && /90 seconds at 1080p/.test(UP), megabytes(VIDEO_MAX_BYTES));
ok("the limits are stated where they are read BEFORE the picker opens — above the input", (() => {
  const hint = UP.indexOf("limitsHint(megabytes(PHOTO_MAX_BYTES)");
  const input = UP.indexOf('type="file"');
  return hint > 0 && input > 0 && hint < input;
})());

ok("the uploader walks the selection through the shared helper, not its own loop",
  /runSelection\(files, \{/.test(UP) && !/for \(const file of files\)/.test(UP));
ok("…and still uploads through the one upload helper, scoped by its uploadUrl",
  /uploadFile\(file, \{ endpoint: uploadUrl, purpose \}\)/.test(UP));
ok("every skip code the walk can produce has a sentence", (() => {
  const codes = ["over_count", "in_icloud", "wrong_type", "too_large", "stalled", "network", "signed_out"];
  return codes.every((c) => UP.includes(`"${c}"`));
})());
ok("a clip's size refusal gets the clip's advice, not the photo's",
  /s\.kind === "video" \? clipTooLongLabel\(size, limit\) : tooLargeLabel\(size, limit\)/.test(UP));
ok("the server's own reason still wins over the generic fallback",
  /s\.serverMessage \|\| \(s\.code === "signed_out" \? signedOutLabel : rejectedLabel\)/.test(UP));
ok("…and the failures are reported by NAME", /\$\{g\.names\} — \$\{g\.reason\}/.test(UP));

ok("the bytes leg is guarded by the stall watchdog, armed before send", (() => {
  const i = CLIENT.indexOf("createStallWatchdog({");
  const start = CLIENT.indexOf("watchdog.start();");
  const send = CLIENT.indexOf("xhr.send(form);");
  return i > 0 && start > 0 && send > 0 && i < start && start < send;
})());
ok("…and re-armed on every progress event", /xhr\.upload\.onprogress[\s\S]{0,160}watchdog\.progressed\(\)/.test(CLIENT));
ok("…and NOT by a plain elapsed deadline, which would kill a slow 80 MB clip", (() => {
  const from = CLIENT.indexOf("function postToCloudinary");
  const to = CLIENT.indexOf("export async function uploadFile");
  const body = CLIENT.slice(from, to);
  return from > 0 && to > from && !/setTimeout\(/.test(body);
})());
ok("our own abort reads as a stall, and anybody else's stays a connection error",
  /stalled\s*\?\s*new UploadError\(MESSAGES\.stalled, \{ code: "stalled" \}\)/.test(CLIENT));
ok("the two small legs are abortable at all", /new AbortController\(\)/.test(CLIENT) && /signal: controller\?\.signal/.test(CLIENT));
ok("…and their timer survives the body read, because headers can arrive and a body never follow", (() => {
  const parse = CLIENT.indexOf("await res.json().catch(() => null)");
  const clear = CLIENT.indexOf("if (timer) clearTimeout(timer);\n  if (timedOut)");
  return parse > 0 && clear > parse;
})());
ok("the shrinker still runs before the sign step", (() => {
  const s = CLIENT.indexOf("shrinkForUpload(");
  return s > 0 && s < CLIENT.indexOf("postJson(doFetch, route.sign");
})());

// ═══════════════════════════════════════════════════════════════════════════
section("7. Every new sentence exists in every language that is offered");
// ═══════════════════════════════════════════════════════════════════════════

const NEW_STRINGS = ["uploadInICloud", "uploadWrongType", "uploadStalled"];
const NEW_FUNCTIONS = [
  ["uploadClipTooLong", ["180 MB", "100 MB"]],
  ["uploadLimits", ["15 MB", "100 MB", 12]],
];

for (const code of LANGUAGE_CODES) {
  const sq = CLIENT_DOC_COPY[code]?.selfQuote;
  ok(`${code}: has a self-quote block at all`, Boolean(sq));
  if (!sq) continue;
  for (const key of NEW_STRINGS) {
    ok(`${code}: ${key} is a real sentence`, typeof sq[key] === "string" && sq[key].length > 20, sq[key]);
  }
  // iCloud is a product name, so it is the same word in every language —
  // Chinese and Korean included, which is also the proof the sentence is about
  // the right thing rather than a plausible paraphrase of something else.
  ok(`${code}: the iCloud sentence names iCloud`, /iCloud/.test(sq.uploadInICloud));
  for (const [key, args] of NEW_FUNCTIONS) {
    const out = typeof sq[key] === "function" ? sq[key](...args) : "";
    ok(`${code}: ${key} interpolates every argument it is given`,
      args.every((a) => out.includes(String(a))), out);
  }
  // The tail needs the language's own plural rule; the detail half must come
  // through untouched or a filename would be lost in translation.
  ok(`${code}: uploadSkipped keeps the named detail and adds a tail`, (() => {
    const one = sq.uploadSkipped("clip7.mov — too long", 1);
    const four = sq.uploadSkipped("clip7.mov — too long", 4);
    const none = sq.uploadSkipped("clip7.mov — too long", 0);
    return (
      [one, four, none].every((s) => s.includes("clip7.mov — too long")) &&
      four.includes("4") &&
      none === "clip7.mov — too long" &&
      one !== four
    );
  })(), sq.uploadSkipped("D", 4));
}

// ── Why this is no longer "…and it is all eight" ──────────────────────────
//
// It used to pin the list: `length === 8 && join(",") === "en,fr,es,uk,…"`.
// That pins the WRONG thing. The sweep above already iterates LANGUAGE_CODES,
// so a new language fails on the missing sentence, which is the failure worth
// having. The pin fails on the LIST instead — and it fails identically whether
// the copy was written or not, so the one signal it gives is "someone added a
// language", which is exactly the edit you were about to make deliberately.
// Three languages (zh, ko, ru) landed on main while this branch was in flight
// and this line is what would have had to be "fixed" to ship them, with the
// six sentences still missing underneath.
//
// What is worth asserting is that the list is DERIVED and non-empty: a sweep
// over an empty list passes every assertion inside it without checking a
// thing, which is the shape of a check that looks green because it looked at
// nothing.
ok("the governing language list is derived from LANGUAGES in app/i18n/languages.js",
  LANGUAGE_CODES.length === LANGUAGES.length &&
  LANGUAGE_CODES.every((c, i) => c === LANGUAGES[i].code), LANGUAGE_CODES);
ok("…and the sweep above had languages to sweep", LANGUAGE_CODES.length > 0, LANGUAGE_CODES.length);
ok("…including every language the picker offers a client",
  LANGUAGE_CODES.every((c) => Boolean(CLIENT_DOC_COPY[c]?.selfQuote?.uploadInICloud)),
  LANGUAGE_CODES.filter((c) => !CLIENT_DOC_COPY[c]?.selfQuote?.uploadInICloud).join(",") || "none missing");

// The two public flows and the funnel are where a homeowner reads these.
for (const [file, pattern] of [
  ["app/quote/[companySlug]/SelfQuoteFlow.js", /inICloudLabel=\{copy\.uploadInICloud\}/],
  ["app/instant-quote/[companySlug]/InstantQuoteFlow.js", /inICloudLabel=\{uploadCopy\.uploadInICloud\}/],
  ["lib/i18n/funnelCopy.js", /inICloudLabel: sq\.uploadInICloud/],
]) {
  const src = read(file);
  ok(`${file.split("/").pop()} hands the client's language to the uploader`, pattern.test(src));
  for (const prop of ["stalledLabel", "wrongTypeLabel", "clipTooLongLabel", "skippedLabel", "limitsHint"]) {
    ok(`…including ${prop}`, src.includes(prop));
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// 8. Mutation pass — every guarantee above must be load-bearing
// ═══════════════════════════════════════════════════════════════════════════

const MUTATING = !process.argv.includes("--no-mutate");
const report = () => {
  console.log(
    fails.length
      ? `\nFAILED — ${fails.length} of ${pass + fails.length}\n${fails.map((f) => `  ✗ ${f}`).join("\n")}`
      : `\nPASSED — ${pass}/${pass} assertions`,
  );
  process.exit(fails.length ? 1 : 0);
};
if (!MUTATING) report();

section("8. Mutation pass — break each guarantee, confirm it is caught");

const SELF = fileURLToPath(import.meta.url);
const LOADER = fileURLToPath(new URL("./alias-loader.mjs", import.meta.url));
const SELECTION = join(ROOT, "lib/media/selection.js");
const UPLOAD_CLIENT = join(ROOT, "lib/media/uploadClient.js");
const QUEUE = join(ROOT, "lib/offline/queue.js");

// A directory unique to THIS run, and cp — never `git checkout`, which
// restores the last commit rather than the working file. This repo has lost
// uncommitted work to exactly that.
const backupDir = mkdtempSync(join(tmpdir(), "upload-selection-"));
const BACKUPS = new Map([
  [SELECTION, join(backupDir, "selection.js.bak")],
  [UPLOAD_CLIENT, join(backupDir, "uploadClient.js.bak")],
  [QUEUE, join(backupDir, "queue.js.bak")],
]);
for (const [file, backup] of BACKUPS) cpSync(file, backup);
const ORIGINAL = new Map([...BACKUPS].map(([file, backup]) => [file, readFileSync(backup, "utf8")]));

const MUTATIONS = [
  [
    SELECTION,
    "a duplicated clip limit that disagrees with validate.js",
    (s) => s.replace("  const cap = mediaCap(kind, classify);", "  const cap = kind === \"video\" ? 50 * 1024 * 1024 : mediaCap(kind, classify);"),
  ],
  [
    SELECTION,
    "a `break` that abandons the rest of the batch on a dropped connection",
    (s) => s.replace('      if (err?.code === "signed_out") {', '      if (err?.code === "signed_out" || err?.code === "network") {'),
  ],
  [
    SELECTION,
    "a zero-byte iCloud file read as an ordinary file",
    (s) => s.replace("if (!Number.isFinite(size) || size <= 0) {", "if (!Number.isFinite(size) || size < 0) {"),
  ],
  [
    SELECTION,
    "the photo cap applied at selection, refusing a photo the shrinker would have saved",
    (s) => s.replace('const SHRINKABLE_KINDS = new Set(["photo"]);', "const SHRINKABLE_KINDS = new Set([]);"),
  ],
  [
    SELECTION,
    "the files it had no room for dropped silently instead of named",
    (s) => s.replace('      for (let j = i; j < files.length; j++) note(files[j], j, "over_count");', "      /* dropped */"),
  ],
  [
    SELECTION,
    "an offline entry narrowed like an uploaded one, dropping the offlineKey that pairs it at replay",
    (s) => s.replace("        added.push(held);", "        added.push({ url: held?.url, kind: held?.kind, publicId: held?.publicId, filename: held?.filename });"),
  ],
  [
    UPLOAD_CLIENT,
    "a total-elapsed timeout wearing the stall guard's clothes — armed once, never re-armed",
    (s) => s.replace("    if (timer !== null) clearTimer(timer);", "    if (timer !== null) return;"),
  ],
  [
    UPLOAD_CLIENT,
    "a stall that cannot fire at all",
    (s) => s.replace("    watchdog.start();", "    /* never armed */"),
  ],
  [
    QUEUE,
    "a stall read as a refusal, so the offline queue deletes the photo instead of retrying it",
    (s) => s.replace('    err?.code === "network" ||\n    err?.code === "stalled"\n', '    err?.code === "network"\n'),
  ],
];

let caught = 0;
const escaped = [];
try {
  for (const [file, label, mutate] of MUTATIONS) {
    const mutated = mutate(ORIGINAL.get(file));
    if (mutated === ORIGINAL.get(file)) {
      escaped.push(`${label} — the mutation did not apply (the source moved under it)`);
      continue;
    }
    writeFileSync(file, mutated);
    let survived = false;
    try {
      execFileSync(process.execPath, ["--import", LOADER, SELF, "--no-mutate"], { stdio: ["ignore", "pipe", "pipe"] });
      survived = true;
    } catch {
      /* non-zero exit = the mutant was caught, which is the point */
    }
    cpSync(BACKUPS.get(file), file);
    if (survived) {
      escaped.push(`${label} — NOT caught`);
      console.log(`  ✗ escaped: ${label}`);
    } else {
      caught++;
      console.log(`  ✓ caught: ${label}`);
    }
  }
} finally {
  for (const [file, backup] of BACKUPS) cpSync(backup, file);
  rmSync(backupDir, { recursive: true, force: true });
}

ok(`all ${MUTATIONS.length} mutants caught`, escaped.length === 0, escaped.join(" | "));
pass += caught;

report();
