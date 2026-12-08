"use client";

// app/components/MediaUploader.js
//
// Attach photos, videos and PDF plans to a quote — the same control on a public
// self-quote (a homeowner in a driveway) and on staff surfaces. It uploads each
// file through lib/media/uploadClient.js (signed by the given endpoint, bytes
// straight to Cloudinary, verified), shows a thumbnail as soon as it's up, and hands
// the parent a normalised list of { url, kind, publicId, filename } to submit
// with the request.
//
// The PDF case is the one a cabinet company asked for: their clients arrive with
// an IKEA kitchen planner PDF, and every quote used to start with "can you email
// me that plan separately?".
//
// Deliberately dumb about WHERE it uploads: the caller passes uploadUrl, so the
// public route (company-scoped, anonymous) and the authenticated /api/upload
// both drive the identical UI. One control, no divergence.

import { useRef, useState, useCallback } from "react";
import { ImagePlus, X, Film, FileText, Loader2 } from "lucide-react";
import { CLIENT_MEDIA_ACCEPT, megabytes, PHOTO_MAX_BYTES, VIDEO_MAX_BYTES } from "@/lib/media/validate";
import { uploadFile } from "@/lib/media/uploadClient";
import { runSelection } from "@/lib/media/selection";
import UploadProgress from "@/app/components/UploadProgress";

export default function MediaUploader({
  // The scope's upload endpoint — "/api/upload", "/api/portal/<token>/upload"
  // or "/api/self-quote/<slug>/upload". The helper adds /sign and /verify.
  uploadUrl,
  // Staff only: which sub-folder of the company's own this lands in (see
  // MEMBER_PURPOSES in lib/media/directUpload.js). Ignored by the public
  // scopes, whose folder is fixed by the route.
  purpose,
  value = [],
  onChange,
  max = 12,
  label = "Add photos, a video or a PDF plan",
  // Names the PDF explicitly. A homeowner holding an IKEA plan will not try it
  // unless told they can — the whole point of accepting the format is lost if
  // the control only ever mentions pictures.
  hint = "A picture, short clip or your PDF plan helps us quote accurately.",
  // ── The limits, said BEFORE the picker opens ───────────────────────────────
  //
  // A limit a person only meets as a refusal is a limit the product kept
  // secret. The two sizes are passed in already formatted from the EXPORTED
  // constants, so this sentence cannot drift from what is enforced — there is
  // no "15" or "100" written anywhere in this file.
  //
  // The seconds are a judgement, not a derivation: 100 MB is roughly 90 s of
  // iPhone 1080p/30 and 15 s of 4K/60. They are here because "100 MB" means
  // nothing to somebody holding a phone, and they are tied to the clip cap —
  // scripts/check-upload-selection.mjs fails if that cap moves, so the
  // sentence gets rewritten instead of quietly becoming false.
  //
  // Pass null to suppress it on a surface that states its own rules.
  limitsHint = (photoLimit, clipLimit, count) =>
    `Photos up to ${photoLimit}, clips up to ${clipLimit} (about 90 seconds at 1080p, 15 at 4K), ${count} at a time.`,
  // Only shown when a PDF arrives without a usable filename. A fallback, never
  // a substitute — the real name is what tells someone their right file went up.
  documentLabel = "PDF",
  // ── The rest of the strings, on the same footing as the three above ───────
  //
  // label/hint/documentLabel were already injected because the public
  // self-quote form runs in the CLIENT's language, not the company's. These
  // four were left hardcoded, so a homeowner filling in a French form got
  // "Uploading…" and, on a bad connection, an English sentence about their
  // connection — on the surface where an English sentence is most likely to be
  // the thing they see. The English defaults keep every /app caller identical.
  busyLabel = "Uploading…",
  limitLabel = (n) => `You can attach up to ${n} files.`,
  failedLabel = "Upload failed — check your connection and try again.",
  rejectedLabel = "That file couldn't be uploaded.",
  // A file over the size that can actually be stored. Until 2026-09-25 this
  // was Vercel's 4.5 MB request cap, which refused most phone photos; uploads
  // now go straight to Cloudinary, so the limit is the real one — ours, or the
  // Cloudinary plan's if lower — and usually arrives with the server's own
  // sentence. Both numbers are named because "too large" without them leaves
  // somebody guessing how much to shrink it by.
  tooLargeLabel = (size, limit) => `That file is ${size} — the most that can be sent in one upload is ${limit}. Take the photo at a smaller size, or resize it and try again.`,
  // Every other unexplained status. A 401 after a session expired looked
  // exactly like a corrupt file.
  signedOutLabel = "Your session has expired. Sign in again, then re-attach the file.",
  // ── The four refusals that are new, and why each is its own sentence ──────
  //
  // A clip, not a photo: "resize it" is the wrong advice for a video, and
  // tooLargeLabel's advice is written for a photo. The owner's own case.
  clipTooLongLabel = (size, limit) =>
    `That clip is ${size} — the most that can be sent is ${limit}. Send a shorter clip, or trim it on the phone first.`,
  // THE owner-reported bug. iOS hands the page a zero-byte file when the
  // original is still in iCloud, and "that file appears to be empty" tells a
  // contractor standing in a driveway nothing he can do about it.
  inICloudLabel =
    "That one is still in iCloud, so the phone had nothing to hand over. Open it in Photos first and let it download, then add it again.",
  // Refused on what it IS, in the browser, before any upload. Names what is
  // accepted rather than what was refused — the same choice classifyMedia
  // makes, and true for every surface, because they all use the one accept list.
  wrongTypeLabel =
    "That file isn't a photo, video or PDF we can accept. Add a JPEG, PNG, HEIC, MP4, MOV or PDF.",
  // An upload that went quiet. Until the stall watchdog existed this was the
  // spinner that never stopped (lib/media/uploadClient.js).
  stalledLabel =
    "That upload stopped moving — the signal may have dropped. Try it again, and if it stops again move to where you have more bars.",
  // ── What did NOT go up, by name ───────────────────────────────────────────
  //
  // `details` is already composed: "clip3.mov — that clip is 180 MB…", with
  // adjacent files that failed for the SAME reason sharing one line, so an
  // attachment limit says itself once rather than twelve times. Only the tail
  // is left to each language, because `uploaded` needs a plural rule and
  // "one clip was too long" and "nothing uploaded" are different news.
  skippedLabel = (details, uploaded) =>
    uploaded > 0
      ? `${details} The other ${uploaded} ${uploaded === 1 ? "file went" : "files went"} up.`
      : details,
  removeLabel = "Remove",
  // `async (file) => entry | null`. When given and the browser reports no
  // signal, the file is handed here instead of being uploaded — the offline
  // queue (lib/offline/queue.js) stores it and uploads it at replay. The
  // entry it returns is shown like any other (a local object URL); null
  // means "not this file" and the ordinary upload path runs (and fails
  // with failedLabel, as it always did).
  offlineCapture = null,
}) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // One skipped file, as a sentence. The labels win over the English the
  // helper and the server composed, because a public form runs in the
  // CLIENT's language — except where only the server could know the reason
  // (serverMessage: it inspected the file), which stays ahead of the generic
  // fallback for exactly that reason.
  const reasonFor = useCallback(
    (s) => {
      if (s.code === "over_count") return limitLabel(max);
      if (s.code === "in_icloud") return inICloudLabel;
      if (s.code === "wrong_type") return wrongTypeLabel;
      if (s.code === "too_large") {
        if (!s.maxBytes) return s.serverMessage || rejectedLabel;
        const size = megabytes(s.bytes);
        const limit = megabytes(s.maxBytes);
        return s.kind === "video" ? clipTooLongLabel(size, limit) : tooLargeLabel(size, limit);
      }
      if (s.code === "stalled") return stalledLabel;
      if (s.code === "network") return failedLabel;
      return s.serverMessage || (s.code === "signed_out" ? signedOutLabel : rejectedLabel);
    },
    [
      max,
      limitLabel,
      inICloudLabel,
      wrongTypeLabel,
      clipTooLongLabel,
      tooLargeLabel,
      stalledLabel,
      failedLabel,
      signedOutLabel,
      rejectedLabel,
    ],
  );

  const handleFiles = useCallback(
    async (fileList) => {
      const files = Array.from(fileList || []);
      if (!files.length) return;
      setError("");
      setBusy(true);
      try {
        // The walk lives in lib/media/selection.js: it refuses what it can
        // refuse without a network call, uploads everything else, and names
        // what did not go. Here rather than inline because a loop inside a
        // React handler is a loop no check script can execute — and the two
        // bugs this replaces (a `break` that abandoned the rest of a batch, a
        // zero-byte iCloud file read as "empty") were both loop behaviour.
        //
        // Direct to Cloudinary through the one helper: the bytes do not pass
        // through our server, so Vercel's 4.5 MB request cap is not in the
        // way and no pre-check against it is needed. `uploadUrl` is the
        // scope's endpoint, unchanged.
        const { added, skipped } = await runSelection(files, {
          alreadyHave: value.length,
          max,
          upload: (file) => uploadFile(file, { endpoint: uploadUrl, purpose }),
          capture: offlineCapture,
          offline: typeof navigator !== "undefined" && navigator.onLine === false,
        });
        // Already in the shape the parent stores — runSelection narrows an
        // uploaded entry to those four fields and passes an OFFLINE entry
        // through whole, because that one carries its own offlineKey.
        if (added.length) onChange?.([...value, ...added]);
        if (skipped.length) {
          // Adjacent failures that share a reason share a line: the
          // attachment limit and an expired session each apply to every file
          // after them, and twelve copies of one sentence is not a report.
          const groups = [];
          for (const s of skipped) {
            const reason = reasonFor(s);
            const last = groups[groups.length - 1];
            if (last && last.reason === reason) last.names = `${last.names}, ${s.name}`;
            else groups.push({ names: s.name, reason });
          }
          setError(skippedLabel(groups.map((g) => `${g.names} — ${g.reason}`).join(" "), added.length));
        }
      } finally {
        setBusy(false);
        if (inputRef.current) inputRef.current.value = ""; // allow re-picking the same file
      }
    },
    [uploadUrl, purpose, value, onChange, max, offlineCapture, reasonFor, skippedLabel],
  );

  function remove(idx) {
    const next = value.slice();
    next.splice(idx, 1);
    onChange?.(next);
  }

  return (
    <div>
      {value.length > 0 && (
        <div className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {value.map((m, i) => (
            <div key={m.url + i} className="relative aspect-square overflow-hidden rounded-lg border border-border bg-muted">
              {m.kind === "document" ? (
                // A file card, not a thumbnail. PDFs are stored as Cloudinary
                // `raw` so no page image exists to show, and an <img> pointed at
                // a PDF is a broken-image icon on the one screen where the person
                // needs to be sure their plan actually attached.
                <div className="flex h-full w-full flex-col items-center justify-center gap-1 px-1 text-center text-muted-foreground">
                  <FileText size={20} aria-hidden="true" />
                  <span className="line-clamp-2 break-all text-[10px] leading-tight text-foreground">
                    {m.filename || documentLabel}
                  </span>
                </div>
              ) : m.kind === "video" ? (
                // A poster frame would need a transform round-trip; a labelled
                // tile is honest and instant, and the reviewer opens it to watch.
                <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                  <Film size={20} />
                </div>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={m.url} alt="" className="h-full w-full object-cover" />
              )}
              <button
                type="button"
                onClick={() => remove(i)}
                // h-8 w-8, not h-6 w-6: a 24px circle is the icon-only-button
                // tap-target problem in miniature, and this is what a
                // homeowner mis-taps trying to remove a photo of the wrong
                // room. Not grown to the full 44px floor — at grid-cols-3 on
                // a 375px phone the tile itself is only ~110px square, and a
                // 44px badge would eat 40% of it — but 32px is a real,
                // measurable improvement that still reads as a corner badge.
                className="absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white"
                aria-label={removeLabel}
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy || value.length >= max}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-background px-3 py-2.5 min-h-11 text-sm font-medium text-foreground disabled:opacity-50"
      >
        {busy ? <Loader2 size={15} className="animate-spin" /> : <ImagePlus size={15} />}
        {busy ? busyLabel : label}
      </button>
      <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>
      {/* The limits, before the picker opens. A web page CANNOT filter the OS
          photo picker by size, duration or file count — `accept` filters by
          MIME type and nothing else, and a file's size is only knowable after
          it has been chosen. So the honest version of "hide what's too big" is
          to say what fits, here, where it is read first. */}
      {limitsHint && (
        <p className="mt-1 text-xs text-muted-foreground">
          {typeof limitsHint === "function"
            ? limitsHint(megabytes(PHOTO_MAX_BYTES), megabytes(VIDEO_MAX_BYTES), max)
            : limitsHint}
        </p>
      )}
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
      {/* The one progress bar. Draws only if no other instance is mounted
          (the /app shell has one), so the public forms and the portal get it
          from here and /app pages do not get two. */}
      <UploadProgress />

      <input
        ref={inputRef}
        type="file"
        accept={CLIENT_MEDIA_ACCEPT}
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
}
