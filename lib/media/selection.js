// lib/media/selection.js
//
// What happens between "the picker closed" and "the files are up" — decided
// here, as pure logic, instead of inside a React handler nobody can execute.
//
// ══ The three failures this exists to fix ═══════════════════════════════════
//
// Reported by the owner on an iPhone, 2026-12-07: "when i try to upload more
// videos and pictures in the jobs i'm not able to upload them. it just stays
// in the selection page".
//
//   1. A file that cannot possibly be stored still cost a round trip to /sign
//      before anything said so. An oversize clip in a driveway spent a minute
//      of the contractor's data to be told no.
//   2. One bad file killed the batch. The old loop `break`ed out on the first
//      network error, so picking twenty photos and having the seventh fail
//      abandoned the other thirteen — silently, because the error sentence
//      named no file.
//   3. iOS hands the page a ZERO-BYTE file when the asset is still in iCloud
//      and the originals have not been pulled down. That surfaced as "That
//      file appears to be empty", which tells a contractor nothing he can act
//      on. It has its own code here, and its own sentence in the uploader.
//
// ══ What this is NOT ════════════════════════════════════════════════════════
//
// NOT the security boundary. /api/upload/sign and /api/upload/verify
// (lib/media/directUpload.js) still classify, cap and verify every byte, and
// nothing here can widen what they accept — a browser can skip this file
// entirely by posting to the route itself. These are the SAME rules, applied
// early so a person reads a true sentence before spending their data plan on a
// refusal. A client-side check that looks like the boundary is its own trap,
// so: the server decides, this is only polite.
//
// Every rule comes from lib/media/validate.js — classifyMedia for the type and
// mediaCap for the ceiling. No limit is restated here. A second copy of "100
// MB" is the one that rots, because it is the one nobody looks at when the cap
// moves.
//
// Pure except for the `upload` function it is handed, so
// scripts/check-upload-selection.mjs runs the whole batch walk against hostile
// input with no network and no DOM.

import { classifyMedia, mediaCap, safeFilename } from "@/lib/media/validate";
import { declaredType } from "@/lib/media/uploadClient";

// One byte: under every cap there is, so this call answers "is this an
// acceptable KIND?" and nothing about size. Asking classifyMedia the type
// question and the size question separately is what lets photos through to
// the shrinker below while still refusing an oversize clip here.
const PROBE_BYTES = 1;

// Kinds the browser may make smaller before signing (lib/media/shrinkImage.js:
// 2,560 px on the long side). A 20 MB iPhone JPEG routinely lands under the
// photo cap after that, and the product accepts it today — so refusing it HERE
// on its picked size would reject a photo that currently uploads fine. That is
// a behaviour change dressed as a validation, and the brief for this work is
// explicit that no limit's effect may change. So photos are never refused here
// on size; the sign step still refuses the ones that are genuinely too big,
// after the shrink, with the real number.
//
// Videos and documents are uploaded as picked — nothing shrinks them — so for
// those the picked size IS the size that will be sent, and the refusal is
// certain enough to make here.
const SHRINKABLE_KINDS = new Set(["photo"]);

/**
 * Why this picked file cannot be uploaded, before any network call — or null
 * when nothing here can tell. PURE.
 *
 * @param {{ name?: string, type?: string, size?: number }} picked
 * @param {object} [classify]  classifyMedia options, passed straight through
 *   (allowLogo / allowMessagingDocuments / allowPlanDocuments), so a surface
 *   with a wider allowlist is judged by ITS rules and not by the public ones.
 * @returns {null | { code: "in_icloud"|"wrong_type"|"too_large",
 *                    kind: string|null, bytes: number, maxBytes: number|null,
 *                    error: string|null }}
 *   `error` is validate.js's own English sentence where it has one. The
 *   uploader prefers its injected label (the public forms run in the client's
 *   language) and falls back to this.
 */
export function refuseAtSelection(picked, classify = {}) {
  const size = Number(picked?.size);

  // ── The owner's actual bug ───────────────────────────────────────────────
  //
  // iOS gives the page a File with size 0 — a real entry with real bytes
  // behind it, just not on the phone yet — when the original lives in iCloud
  // and Optimise Storage has evicted it. Checked first, because every other
  // verdict would be drawn from a size that is not the file's.
  if (!Number.isFinite(size) || size <= 0) {
    return { code: "in_icloud", kind: null, bytes: 0, maxBytes: null, error: null };
  }

  // The same inference the sign step makes: Chrome and Firefox report "" for a
  // .heic that arrived by AirDrop or cable, and classifyMedia refuses a file
  // with no type. Reused rather than re-derived — one answer for what a file
  // claims to be.
  const type = declaredType({ type: picked?.type, name: picked?.name });

  const kindVerdict = classifyMedia({ type, size: PROBE_BYTES }, classify);
  if (!kindVerdict.ok) {
    return { code: "wrong_type", kind: null, bytes: size, maxBytes: null, error: kindVerdict.error || null };
  }

  const kind = kindVerdict.kind;
  if (SHRINKABLE_KINDS.has(kind)) return null;

  const cap = mediaCap(kind, classify);
  if (size > cap) {
    // classifyMedia's own sentence for the real size, so the English fallback
    // is the server's wording rather than a second attempt at it.
    const full = classifyMedia({ type, size }, classify);
    return { code: "too_large", kind, bytes: size, maxBytes: cap, error: full.error || null };
  }
  return null;
}

/** The name to put in a refusal. "#3" only when the picker gave none at all. */
export function displayName(picked, index) {
  return safeFilename(picked?.name) || `#${index + 1}`;
}

/**
 * Upload one picked selection. Everything that CAN go up does; everything that
 * cannot is named, with its own reason.
 *
 * @param {ArrayLike} picked  the FileList, as an array-like
 * @param {{
 *   alreadyHave?: number, max?: number,
 *   upload: (file: File) => Promise<object>,
 *   capture?: ((file: File) => Promise<object|null>) | null,
 *   offline?: boolean,
 *   classify?: object,
 * }} opts
 * @returns {Promise<{ added: object[], skipped: { name, code, bytes, maxBytes, kind, error, serverMessage }[] }>}
 *   `skipped[].code` is either one of refuseAtSelection's or an UploadError
 *   `code` (network | signed_out | too_large | rejected | unavailable |
 *   rate_limited | unconfirmed | stalled), plus "over_count" for the ones the
 *   attachment limit left no room for. The caller turns a code into a
 *   sentence, because only the caller knows what language to say it in.
 */
export async function runSelection(picked, { alreadyHave = 0, max = 12, upload, capture = null, offline = false, classify = {} } = {}) {
  const files = Array.from(picked || []);
  const added = [];
  const skipped = [];
  const note = (file, index, code, extra = {}) =>
    skipped.push({
      name: displayName(file, index),
      code,
      bytes: Number(file?.size) || 0,
      maxBytes: null,
      kind: null,
      error: null,
      serverMessage: null,
      ...extra,
    });

  for (let i = 0; i < files.length; i++) {
    const file = files[i];

    // ── Stop 1 of 2: the attachment limit ───────────────────────────────────
    //
    // Kept as a stop rather than a skip-and-continue, and this is one of only
    // two: once the list is full, every remaining file fails for exactly this
    // reason, and uploading them would spend the contractor's data on bytes
    // the parent then has no room to store. They are all named, so nothing
    // disappears quietly the way the old `break` let it.
    if (alreadyHave + added.length >= max) {
      for (let j = i; j < files.length; j++) note(files[j], j, "over_count");
      break;
    }

    const refusal = refuseAtSelection(file, classify);
    if (refusal) {
      // Not a stop. The next file may be perfectly fine, and one 180 MB clip
      // must not cost the four photos picked beside it.
      note(file, i, refusal.code, { bytes: refusal.bytes, maxBytes: refusal.maxBytes, kind: refusal.kind, error: refusal.error });
      continue;
    }

    // The offline queue's own path: stored locally now, uploaded at replay.
    // Unchanged — only reached when the browser says there is no connection
    // and the caller supplied a capture.
    if (capture && offline) {
      // try/catch rather than `.catch()` on the result: a capture that returns
      // a plain entry instead of a promise is a perfectly reasonable thing to
      // hand this function, and `.catch` on a non-promise is a TypeError that
      // would take the whole batch down.
      let held = null;
      try {
        held = await capture(file);
      } catch {
        held = null;
      }
      if (held) {
        // Passed through UNTOUCHED, unlike an uploaded entry below. The
        // offline queue's entry carries an `offlineKey` that pairs the stored
        // blob with the document at replay (lib/offline/queue.js), and
        // narrowing it to the four stored fields would drop that key and
        // orphan the photo.
        added.push(held);
        continue;
      }
    }

    let entry;
    try {
      entry = await upload(file);
    } catch (err) {
      // ── Stop 2 of 2: the session is gone ────────────────────────────────
      //
      // The only error worth stopping for. A 401 means every remaining upload
      // would fail identically, so continuing just repeats the same refusal
      // per file and delays the one thing that helps (signing in again).
      // Everything else — a dropped connection, a stall, a file Cloudinary
      // refused — is about THAT file, so the batch carries on. That is the
      // whole of defect 3: the old code `break`ed on `network`, and a lorry
      // passing a cell tower cost somebody nineteen photos.
      if (err?.code === "signed_out") {
        for (let j = i; j < files.length; j++) note(files[j], j, "signed_out");
        break;
      }
      note(file, i, err?.code || "rejected", {
        maxBytes: Number.isFinite(err?.maxBytes) ? err.maxBytes : null,
        error: typeof err?.message === "string" ? err.message : null,
        serverMessage: err?.serverMessage || null,
      });
      continue;
    }

    // The four fields a stored media list keeps, as the verify step returned
    // them — it is the side that looked the file up. `bytes` and `mimeType`
    // are deliberately dropped, which is what the uploader has always stored.
    added.push({ url: entry?.url, kind: entry?.kind, publicId: entry?.publicId, filename: entry?.filename });
  }

  return { added, skipped };
}
