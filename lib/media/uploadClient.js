// lib/media/uploadClient.js
//
// THE way a browser uploads a file in FieldQuo. One helper, every caller.
//
//   const entry = await uploadFile(file, { purpose: "jobs" });
//   // → { url, publicId, kind, filename, bytes, mimeType }
//
// Three requests, and the big one never touches our server:
//
//   1. POST <endpoint>/sign    { purpose, type, size, name }  — our server
//      classifies the declared file, mints where it goes, signs it.
//   2. POST https://api.cloudinary.com/…/upload  — the bytes, straight from
//      the browser, with the signed fields. Progress is reported from here.
//   3. POST <endpoint>/verify  { publicId, version, signature, … } — our
//      server checks Cloudinary's answer against Cloudinary itself and hands
//      back the entry to store.
//
// Why: Vercel refuses a request body over ~4.5 MB before our route runs, so a
// normal phone photo sent through /api/upload failed (owner report
// 2026-09-22). See lib/media/directUpload.js for the security rules.
//
// `endpoint` is the scope: "/api/upload" for staff (the default),
// "/api/portal/<token>/upload" for the client portal,
// "/api/self-quote/<slug>/upload" for the public forms. The same three
// suffixes on each, so MediaUploader's existing `uploadUrl` prop is the
// endpoint unchanged.
//
// Failures throw UploadError with a sentence fit to show and a `code` a caller
// can translate: network | signed_out | too_large | rejected | unavailable |
// rate_limited | unconfirmed | stalled. `serverMessage` is our server's own
// sentence when it gave one — it inspected the file, so it is preferred over a
// generic label.
//
// ── Why there is a deadline at all, and why the big leg's is a STALL ───────
//
// Until 2026-12-07 none of the three requests could ever give up: a stalled
// upload left the caller's spinner turning with no error and no end — the
// dead-control failure AGENTS.md puts first, reported by the owner as "it just
// stays in the selection page" on an iPhone.
//
// The sign and verify legs are a few hundred bytes of JSON, so they get a
// plain elapsed deadline and fail fast. The BYTES leg must not: a legitimate
// 80 MB clip on a van's cellular connection is slow, not broken, and a fixed
// two-minute cap would kill it — a new dead control wearing the old one's
// clothes. So that leg is judged on PROGRESS, which Cloudinary's XHR already
// reports (lib/media/uploadProgress.js): the watchdog is re-armed on every
// progress event and only fires when nothing at all has moved for the window.
//
// Before step 1, a photo is shrunk to 2,560 px and loses its GPS in the browser
// (lib/media/shrinkImage.js) — `shrink: false` opts a caller out.
//
// No React and no SDK — safe in a "use client" bundle and in the offline
// queue's service-worker-adjacent code.

import { beginUpload, updateUpload, endUpload } from "@/lib/media/uploadProgress";
import { megabytes } from "@/lib/media/validate";
import { shrinkForUpload } from "@/lib/media/shrinkImage";

export class UploadError extends Error {
  constructor(message, { code = "rejected", status = 0, serverMessage = null, size = null, maxBytes = null } = {}) {
    super(message);
    this.name = "UploadError";
    this.code = code;
    this.status = status;
    this.serverMessage = serverMessage;
    this.size = size;
    this.maxBytes = maxBytes;
  }
}

const MESSAGES = {
  network: "Upload failed — check your connection and try again.",
  signed_out: "Your session has expired. Sign in again, then re-attach the file.",
  rejected: "That file couldn't be uploaded.",
  unavailable: "Uploads aren't available right now.",
  rate_limited: "Too many uploads from this connection. Wait a few minutes and try again.",
  unconfirmed: "That upload could not be confirmed. Upload the file again.",
  stalled: "That upload stopped moving — the signal may have dropped. Try it again, and if it stops again move to where you have more bars.",
};

// ── The three deadlines ─────────────────────────────────────────────────────
//
// Each leg gets its own, because they are not the same shape of request.
//
// Sign: a few hundred bytes of JSON to our own route, which does no network
// work of its own. 20 s is many times a working round trip on one bar, and
// short enough that a contractor gets an answer rather than a spinner.
export const SIGN_TIMEOUT_MS = 20_000;
// Verify: the same size, but our route waits on Cloudinary's Admin API behind
// it, so it is allowed half again as long before we call it dead.
export const VERIFY_TIMEOUT_MS = 30_000;
// The bytes: a window of NO PROGRESS, never an elapsed total. XHR reports
// `loaded` as the socket drains, so even a 25 kB/s uplink fires progress every
// few seconds; 45 s of complete silence is a connection that has gone, not a
// slow one. It also covers the gap before the first event (DNS + TLS to
// api.cloudinary.com), which is where an iPhone that cannot reach the network
// at all used to hang forever.
export const BYTES_STALL_MS = 45_000;

/**
 * A timer that fires only when it is NOT fed. `progressed()` re-arms it, so an
 * upload that is moving — however slowly — is never aborted; one that has gone
 * quiet for `timeoutMs` is.
 *
 * The timer functions are injectable so scripts/check-upload-selection.mjs can
 * drive this with a virtual clock instead of sleeping for 45 real seconds, and
 * can prove the distinction that matters: a slow-but-progressing upload
 * survives ten minutes of virtual time, and a total-elapsed version of the
 * same guard does not.
 */
export function createStallWatchdog({
  timeoutMs = BYTES_STALL_MS,
  onStall,
  setTimer = setTimeout,
  clearTimer = clearTimeout,
} = {}) {
  let timer = null;
  let done = false;
  const arm = () => {
    if (done) return;
    if (timer !== null) clearTimer(timer);
    timer = setTimer(() => {
      timer = null;
      if (done) return;
      done = true;
      onStall?.();
    }, timeoutMs);
  };
  return {
    start: arm,
    progressed: arm,
    stop() {
      done = true;
      if (timer !== null) {
        clearTimer(timer);
        timer = null;
      }
    },
  };
}

/**
 * The MIME to declare. Chrome and Firefox on Windows report "" for a .heic —
 * the format an iPhone photo is in when it arrives by AirDrop or a cable — and
 * classifyMedia refuses a file with no type. Only these two extensions are
 * inferred: Cloudinary's signed allowed_formats checks the actual content, so
 * a mislabelled file is still refused, just by the side that can see it.
 */
export function declaredType(file) {
  const type = typeof file?.type === "string" ? file.type : "";
  if (type) return type;
  const name = typeof file?.name === "string" ? file.name.toLowerCase() : "";
  if (name.endsWith(".heic")) return "image/heic";
  if (name.endsWith(".heif")) return "image/heif";
  return "";
}

function codeForStatus(status) {
  if (status === 401 || status === 403) return "signed_out";
  if (status === 413) return "too_large";
  if (status === 429) return "rate_limited";
  if (status === 503) return "unavailable";
  return "rejected";
}

/**
 * Cloudinary's own refusal, in words a contractor can act on. The size one is
 * the plan's per-file ceiling (Free: 10 MB for photos and PDFs) when our sign
 * step could not learn it in advance.
 */
export function explainCloudinaryRefusal(message, size) {
  const text = String(message || "");
  const m = /file size too large\. got (\d+)\. maximum is (\d+)/i.exec(text);
  if (m) {
    return {
      code: "too_large",
      maxBytes: Number(m[2]),
      message: `That file is ${megabytes(Number(m[1]) || size)} — the most that can be uploaded here is ${megabytes(Number(m[2]))}. Take the photo at a smaller size, or resize it and try again.`,
    };
  }
  if (/format .* not allowed|invalid image file|unsupported/i.test(text)) {
    return {
      code: "rejected",
      message: "That file isn't a photo, video or PDF we can accept. Upload a JPEG, PNG, HEIC, MP4, MOV or PDF.",
    };
  }
  if (/stale request|timestamp/i.test(text)) {
    return { code: "rejected", message: "That upload took too long to start. Try again." };
  }
  return { code: "rejected", message: MESSAGES.rejected };
}

/**
 * The sign and verify URLs for a scope's endpoint. The staff pair is spelled
 * out in full so a grep for either route — and scripts/check-route-callers
 * .mjs — finds its caller here; the portal and self-quote pairs are built
 * from the endpoint their component already holds.
 */
const SPELLED_OUT_LEGS = Object.freeze({
  "/api/upload": { sign: "/api/upload/sign", verify: "/api/upload/verify" },
  // FieldQuo's own shared manual library (app/platform/manuals) — the one
  // platform-scoped pair, spelled out for the same reason as the staff pair.
  "/api/platform/manuals/upload": { sign: "/api/platform/manuals/upload/sign", verify: "/api/platform/manuals/upload/verify" },
});

function legs(endpoint) {
  const base = String(endpoint || "/api/upload").replace(/\/+$/, "");
  if (SPELLED_OUT_LEGS[base]) return SPELLED_OUT_LEGS[base];
  return { sign: `${base}/sign`, verify: `${base}/verify` };
}

/** A Response's ok, or the status's answer when a stand-in has no `ok`. */
function responseOk(res) {
  return typeof res?.ok === "boolean" ? res.ok : res?.status >= 200 && res?.status < 300;
}

async function postJson(fetchImpl, url, body, { timeoutMs = SIGN_TIMEOUT_MS } = {}) {
  // No AbortController means an old browser, not a licence to hang forever —
  // but there is nothing to abort WITH, so the call runs as it always did.
  const controller = typeof AbortController === "function" ? new AbortController() : null;
  let timedOut = false;
  const timer = controller
    ? setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, timeoutMs)
    : null;
  let res;
  try {
    res = await fetchImpl(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller?.signal,
    });
  } catch {
    if (timer) clearTimeout(timer);
    // An abort we asked for is a stall; anything else thrown by fetch is the
    // network. Told apart by our own flag rather than by the error's name,
    // which differs between browsers.
    if (timedOut) throw new UploadError(MESSAGES.stalled, { code: "stalled" });
    throw new UploadError(MESSAGES.network, { code: "network" });
  }
  // The timer stays armed through the body read: headers can arrive and the
  // body never follow, which is a hang in the same clothes.
  const data = await res.json().catch(() => null);
  if (timer) clearTimeout(timer);
  if (timedOut) throw new UploadError(MESSAGES.stalled, { code: "stalled" });
  return { ok: responseOk(res), status: res.status, data };
}

/** The bytes to Cloudinary. XHR where there is one, for upload progress. */
function postToCloudinary(url, form, { onProgress, fetchImpl, stallMs = BYTES_STALL_MS }) {
  // Read off globalThis: absent in Node (the check scripts), present in every browser.
  const XHR = globalThis.XMLHttpRequest;
  if (typeof XHR !== "function") {
    // No XHR means no upload-progress events, so there is nothing to detect a
    // stall AGAINST here. A plain elapsed deadline would be the bug this guard
    // exists to avoid — it would kill the slow 80 MB clip. This branch is only
    // reached where there is no browser (Node: the check scripts, the offline
    // queue's non-DOM code), so it is left unguarded rather than guarded wrongly.
    return fetchImpl(url, { method: "POST", body: form }).then(
      async (res) => ({ ok: responseOk(res), status: res.status, data: await res.json().catch(() => null) }),
      () => {
        throw new UploadError(MESSAGES.network, { code: "network" });
      },
    );
  }
  return new Promise((resolve, reject) => {
    const xhr = new XHR();
    let stalled = false;
    const watchdog = createStallWatchdog({
      timeoutMs: stallMs,
      onStall: () => {
        stalled = true;
        xhr.abort();
      },
    });
    xhr.open("POST", url);
    xhr.upload.onprogress = (e) => {
      // Re-armed on EVERY event, computable or not: bytes moved either way,
      // and that is the whole question this timer asks.
      watchdog.progressed();
      if (e.lengthComputable) onProgress?.(e.loaded, e.total);
    };
    xhr.onload = () => {
      watchdog.stop();
      let data = null;
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        /* not JSON */
      }
      resolve({ ok: xhr.status >= 200 && xhr.status < 300, status: xhr.status, data });
    };
    xhr.onerror = () => {
      watchdog.stop();
      reject(new UploadError(MESSAGES.network, { code: "network" }));
    };
    xhr.onabort = () => {
      watchdog.stop();
      // Our own abort reads as a stall; any other (a caller's, a navigation)
      // stays the connection error it always was.
      reject(
        stalled
          ? new UploadError(MESSAGES.stalled, { code: "stalled" })
          : new UploadError(MESSAGES.network, { code: "network" }),
      );
    };
    // Armed BEFORE send, so a connection that never opens — an iPhone with no
    // usable signal — stalls instead of hanging.
    watchdog.start();
    xhr.send(form);
  });
}

/**
 * Upload one file. Resolves to the entry to store; throws UploadError.
 *
 * @param {File|Blob} file
 * @param {{ endpoint?: string, purpose?: string, filename?: string,
 *           onProgress?: (loaded:number, total:number) => void,
 *           fetchImpl?: typeof fetch }} [opts]
 *   `filename` names a Blob that has none (the offline queue's stored photo).
 */
export async function uploadFile(picked, { endpoint = "/api/upload", purpose, filename, onProgress, fetchImpl, shrink = true } = {}) {
  const doFetch = fetchImpl || ((...args) => fetch(...args));
  if (!picked || typeof picked.size !== "number") throw new UploadError("No file provided.", { code: "rejected" });
  const pickedName = filename || (typeof picked.name === "string" ? picked.name : "");
  const pickedType = declaredType({ type: picked.type, name: pickedName });
  // A photo is shrunk to 2,560 px on the long side and loses its GPS before
  // it is signed, so the size declared to the server is the size that is
  // sent (lib/media/shrinkImage.js says why, and what it never touches).
  // `shrink: false` is for a caller that has already sized its own image —
  // a drawing sheet rendered at 3,000 px for the deep read. Never throws: on
  // any failure the picked file goes up as it always did.
  const prepared = shrink
    ? await shrinkForUpload(picked, { name: pickedName, type: pickedType, purpose })
    : { file: picked, name: pickedName, type: pickedType };
  const file = prepared.file;
  const name = prepared.name;
  const type = prepared.type;
  const route = legs(endpoint);

  // 1 — sign
  const signed = await postJson(doFetch, route.sign, { purpose, type, size: file.size, name }, { timeoutMs: SIGN_TIMEOUT_MS });
  if (!signed.ok || !signed.data?.uploadUrl || !signed.data?.fields) {
    const code = signed.data?.code === "too_large" ? "too_large" : codeForStatus(signed.status);
    throw new UploadError(signed.data?.error || MESSAGES[code] || MESSAGES.rejected, {
      code,
      status: signed.status,
      serverMessage: signed.data?.error || null,
      size: file.size,
      maxBytes: signed.data?.maxBytes || null,
    });
  }

  // 2 — the bytes, browser → Cloudinary
  const form = new FormData();
  for (const [k, v] of Object.entries(signed.data.fields)) form.append(k, v);
  form.append("file", file, name || undefined);
  const progressId = beginUpload(name, file.size);
  let stored;
  try {
    stored = await postToCloudinary(signed.data.uploadUrl, form, {
      fetchImpl: doFetch,
      onProgress: (loaded, total) => {
        updateUpload(progressId, loaded, total);
        onProgress?.(loaded, total);
      },
    });
  } finally {
    endUpload(progressId);
  }
  if (!stored.ok || !stored.data?.public_id) {
    const explained = explainCloudinaryRefusal(stored.data?.error?.message, file.size);
    // A 5xx from Cloudinary is theirs and worth retrying; say so plainly.
    if (stored.status >= 500) throw new UploadError(MESSAGES.network, { code: "network", status: stored.status });
    throw new UploadError(explained.message, {
      code: explained.code,
      status: stored.status || 400,
      size: file.size,
      maxBytes: explained.maxBytes || null,
    });
  }

  // 3 — verify
  const verified = await postJson(
    doFetch,
    route.verify,
    {
      purpose,
      publicId: stored.data.public_id,
      version: stored.data.version,
      signature: stored.data.signature,
      resourceType: stored.data.resource_type,
      // Unsigned, so never trusted for a decision: it only picks the delivery
      // extension if the server has to accept on the signature alone (Admin API
      // rate-limited) — see judgeOnSignature.
      format: stored.data.format,
      filename: name,
    },
    { timeoutMs: VERIFY_TIMEOUT_MS },
  );
  if (!verified.ok || !verified.data?.url) {
    const code =
      verified.status === 413 ? "too_large" : verified.status === 403 && verified.data?.code ? "unconfirmed" : codeForStatus(verified.status);
    throw new UploadError(verified.data?.error || MESSAGES[code] || MESSAGES.rejected, {
      code,
      status: verified.status,
      serverMessage: verified.data?.error || null,
      size: file.size,
    });
  }
  const d = verified.data;
  return {
    url: d.url,
    publicId: d.publicId || null,
    kind: ["photo", "video", "document"].includes(d.kind) ? d.kind : "photo",
    filename: typeof d.filename === "string" ? d.filename : "",
    // null stays null — Number(null) is 0, and "0 bytes" beside a file reads
    // as a failed upload. A signature-only verify has no byte count.
    bytes: typeof d.bytes === "number" && Number.isFinite(d.bytes) && d.bytes > 0 ? d.bytes : null,
    mimeType: type || null,
  };
}
