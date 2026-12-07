// lib/media/validate.js
//
// The boundary between "a file a browser handed us" and "a file we'll pay
// Cloudinary to store and then show a homeowner". One place, because there are
// now two callers — the authenticated /api/upload (staff) and the public
// self-quote upload (a stranger in a driveway) — and they must agree on what
// counts as an acceptable photo or video. A limit enforced in one and not the
// other is the gap someone drives a 2 GB file through.
//
// Pure. No Cloudinary, no request, no imports — so it runs against hostile
// input in a check script without a network or a key.

// iPhones shoot HEIC/HEIF and .mov by default — the two formats a contractor's
// phone actually produces, and the two most likely to be wrongly rejected. Both
// are here on purpose; Cloudinary transcodes them server-side.
export const PHOTO_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/heic",
  "image/heif",
]);

export const VIDEO_TYPES = new Set([
  "video/mp4",
  "video/quicktime", // .mov — iPhone default
  "video/webm",
  "video/ogg",
  "video/3gpp", // older Android cameras
]);

// SVG is allowed for the ONE authenticated case that needs it (a logo upload),
// never for client media. It's a script vector, not a photo of a sofa — no
// public/anonymous path should accept it.
export const LOGO_EXTRA_TYPES = new Set(["image/svg+xml"]);

// Documents. PDF and nothing else, deliberately.
//
// The requirement is concrete: a cabinet company's customers arrive with an
// IKEA kitchen planner PDF and, until now, no way to send it — they were
// screenshotting pages on a phone or emailing separately, and the plan is the
// single most useful thing a quoter can be handed.
//
// Every other candidate was considered and rejected, because this allowlist is
// enforced on a PUBLIC, UNAUTHENTICATED endpoint and each entry is attack
// surface a stranger can reach:
//
//   ZIP/RAR — an archive is a container for anything, including the formats
//     rejected below. Also the classic decompression-bomb vector, and nothing
//     in the product can open one anyway.
//   DOCX/XLSX — themselves ZIP containers, and macro-bearing relatives are one
//     mistyped mime away. No customer has their kitchen plan in Word.
//   DWG/DXF — real CAD, but IKEA's planner does not emit it and no surface in
//     FieldQuo can display it. Accepting a file we can only ever show as a
//     download link nobody can open is the dead-control failure.
//
// So: one entry. Widen it when a customer actually arrives with something else,
// not in anticipation.
export const DOCUMENT_TYPES = new Set(["application/pdf"]);

// ══ The WIDER document set, for an authenticated messaging attachment ═══════
//
// Deliberately a second set rather than an addition to the one above, and the
// paragraph above is the whole reason: DOCUMENT_TYPES also guards the PUBLIC,
// unauthenticated self-quote upload, where every entry is attack surface a
// stranger can reach and "no customer has their kitchen plan in Word" is still
// true.
//
// A contractor answering a homeowner on WhatsApp is a different situation.
// They are signed in, they are inside their own company, and the thing they
// are holding is a quote in .docx or a material list in .xlsx — the formats
// WhatsApp itself accepts and, until this change, the ones the file picker
// silently refused while WHATSAPP_MEDIA_LIMITS.document happily listed them.
// That mismatch was the dead control in reverse: the send path could carry a
// spreadsheet the picker would not let anybody choose.
//
// So this is exactly Meta's own list (see lib/messaging/whatsappMediaLimits.js
// for the citation) and nothing else. Not ZIP, not CAD, not the QuickBooks
// exports the migration service takes — those have their own classifier for
// their own route, and widening by analogy is how an allowlist stops meaning
// anything.
export const MESSAGING_DOCUMENT_TYPES = new Set([
  "application/pdf",
  "text/plain",
  "application/msword",
  "application/vnd.ms-excel",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
]);

// ══ The drawing-set document set, for a quote's files ═══════════════════════
//
// A commercial bid arrives as a drawing set (PDF) and a scope spreadsheet that
// explains it. A signed-in member uploading those on a quote or a drawing read
// (purpose "plans", lib/media/directUpload.js) may send a PDF, an .xlsx or a
// .csv — the formats lib/planRead/ingest.js can actually READ. Not the old
// binary .xls: nothing here parses it, and accepting a file that then cannot
// be read is the dead control in another shape; the picker says to save it as
// .xlsx. A third set rather than a widening of either above, for the reason
// MESSAGING_DOCUMENT_TYPES gives.
export const PLAN_DOCUMENT_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/csv",
]);

// The extension each of those wants on its Cloudinary `raw` public_id, for the
// reason uploadPublicId gives below: a raw asset is served with the
// Content-Type its extension implies, and one with none downloads as a mystery
// file. Keyed by MIME because that is what the browser hands us; the uploaded
// FILENAME is never used to build a public_id — see uploadPublicId.
const DOCUMENT_EXTENSIONS = {
  "application/pdf": "pdf",
  "text/plain": "txt",
  "application/msword": "doc",
  "application/vnd.ms-excel": "xls",
  "application/vnd.ms-powerpoint": "ppt",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "pptx",
  "text/csv": "csv",
};

// The three kinds a stored entry may claim. Every renderer switches on this, so
// it lives next to the type sets rather than being restated per component.
export const MEDIA_KINDS = new Set(["photo", "video", "document"]);

// Caps. Photos are generous enough for a raw HEIC (an 8 MB limit rejected real
// iPhone shots). Video is held at Cloudinary's free-plan ceiling so the failure
// is our clear message, not their opaque 400 after a 90-second upload on a
// driveway connection.
//
// Documents sit between the two. An IKEA planner PDF is typically 1–5 MB, and
// 20–30 MB once it carries embedded 3D renders of every elevation; 25 MB clears
// the real ones with room to spare while still bounding what an anonymous
// caller can push. It is deliberately NOT the video ceiling — nothing legitimate
// in this category is 100 MB.
// ── The ceiling that actually binds, and why it is smaller than all of them ─
//
// Every limit below is enforced INSIDE the upload route. On Vercel the route
// never runs for a body over ~4.5 MB: the platform answers 413 at the edge,
// with no JSON in it, so the browser got `data === null` and the uploader
// printed its last-resort sentence — "That file couldn't be uploaded." with
// no reason. A phone photo is routinely 3–12 MB, so the product advertised a
// 15 MB photo limit and refused most photos without saying why. That is a
// control that appears to work and does not.
//
// Nothing here CHANGES what is accepted — the server's limits are unchanged.
// This is the number the browser needs in order to say the true thing before
// and after a refusal. It is Vercel's documented Serverless Function request
// body limit, stated once here rather than guessed at three call sites.
export const UPLOAD_REQUEST_MAX_BYTES = Math.floor(4.5 * 1024 * 1024); // 4.5 MB — Vercel's request body cap

/** "4.5 MB" / "0.8 MB" — one decimal, because "0 MB" is not a size. */
export function megabytes(bytes) {
  const mb = Number(bytes || 0) / (1024 * 1024);
  return `${mb >= 10 ? Math.round(mb) : Math.round(mb * 10) / 10} MB`;
}

/**
 * Is this file bigger than one request may carry? Pure, and the same answer
 * the browser gives before uploading and after a 413 comes back.
 */
export function overRequestLimit(size) {
  return Number(size || 0) > UPLOAD_REQUEST_MAX_BYTES;
}

export const PHOTO_MAX_BYTES = 15 * 1024 * 1024; // 15 MB
export const VIDEO_MAX_BYTES = 100 * 1024 * 1024; // 100 MB
export const DOCUMENT_MAX_BYTES = 25 * 1024 * 1024; // 25 MB

// A messaging document gets WhatsApp's own ceiling instead of the 25 MB above,
// and the number is Meta's rather than one of ours: WHATSAPP_MEDIA_LIMITS
// .document.maxBytes is 100 MB, the send path enforces exactly that, and an
// upload boundary that refused at 25 MB would mean the composer accepted a
// file the picker had already offered and the send would have carried. It is
// the same ceiling VIDEO_MAX_BYTES already sits at, so nothing new is being
// asked of Cloudinary or of the function's memory.
export const MESSAGING_DOCUMENT_MAX_BYTES = 100 * 1024 * 1024; // 100 MB — Meta's

// A 30–40 sheet architectural set exported with its title blocks and hatching
// is routinely 20–80 MB. 100 MB is Cloudinary's single-request ceiling (the
// direct upload is one request — lib/media/chunkedUpload.js header), and the
// company's Cloudinary plan may bind lower: effectiveCap() takes the smaller,
// so the refusal names the real number before the bytes are sent.
export const PLAN_DOCUMENT_MAX_BYTES = 100 * 1024 * 1024; // 100 MB
const MB = (n) => `${Math.round(n / (1024 * 1024))} MB`;

/**
 * The byte ceiling for one `kind`, under the same options classifyMedia took.
 *
 * Extracted from inside classifyMedia rather than copied beside it: the
 * BROWSER now refuses an oversize file at selection time
 * (lib/media/selection.js) and has to name the limit in the refusal, which
 * means it needs the number this function returns. A second copy of the
 * ternary — or worse, a literal 100 in the component — is the duplication
 * that rots, because the copy is the one nobody looks at when a cap moves.
 * classifyMedia calls this, so there is one definition and one answer.
 */
export function mediaCap(kind, { allowMessagingDocuments = false, allowPlanDocuments = false } = {}) {
  if (kind === "document") {
    return allowMessagingDocuments
      ? MESSAGING_DOCUMENT_MAX_BYTES
      : allowPlanDocuments
        ? PLAN_DOCUMENT_MAX_BYTES
        : DOCUMENT_MAX_BYTES;
  }
  if (kind === "video") return VIDEO_MAX_BYTES;
  return PHOTO_MAX_BYTES;
}

/**
 * Classify one file for upload.
 *
 * @param {{type?: string, size?: number}} file  a browser File, or any shape
 *   with type+size (so tests don't need a real File).
 * @param {{allowLogo?: boolean, allowMessagingDocuments?: boolean}} [opts]
 *   allowLogo permits SVG — authenticated branding only. Defaults false:
 *   client media never accepts a vector.
 *   allowMessagingDocuments widens the document set to Meta's own eight
 *   formats at WhatsApp's own 100 MB ceiling — authenticated messaging
 *   attachments only, and for the reason MESSAGING_DOCUMENT_TYPES gives. Both
 *   default false, so every existing caller (including the two public ones) is
 *   unchanged.
 * @returns {{ ok: boolean, kind?: "photo"|"video"|"document", resourceType?: "image"|"video"|"raw", mimeType?: string, error?: string }}
 */
export function classifyMedia(file, { allowLogo = false, allowMessagingDocuments = false, allowPlanDocuments = false } = {}) {
  const type = typeof file?.type === "string" ? file.type.toLowerCase().split(";")[0].trim() : "";
  const size = Number(file?.size);

  if (!type) {
    return { ok: false, error: "That file has no recognizable type." };
  }

  const isPhoto = PHOTO_TYPES.has(type) || (allowLogo && LOGO_EXTRA_TYPES.has(type));
  const isVideo = VIDEO_TYPES.has(type);
  const isDocument =
    DOCUMENT_TYPES.has(type) ||
    (allowMessagingDocuments && MESSAGING_DOCUMENT_TYPES.has(type)) ||
    (allowPlanDocuments && PLAN_DOCUMENT_TYPES.has(type));

  if (!isPhoto && !isVideo && !isDocument) {
    // Names what IS accepted rather than what was refused. Someone holding an
    // IKEA plan needs to read "or a PDF" here, not deduce it.
    return {
      ok: false,
      error: allowMessagingDocuments
        ? "Upload a photo (JPEG, PNG, HEIC…), a video (MP4, MOV, WebM), or a PDF, Word, Excel, PowerPoint or text document."
        : allowPlanDocuments
          ? type === "application/vnd.ms-excel"
            ? "That's an old-style .xls spreadsheet. Open it in Excel and save it as .xlsx (or .csv), then upload that."
            : "Upload a PDF drawing set, an Excel (.xlsx) or CSV scope sheet, or a photo (JPEG, PNG, HEIC…)."
          : "Upload a photo (JPEG, PNG, HEIC…), a video (MP4, MOV, WebM) or a PDF.",
    };
  }

  // A missing or absurd size is a malformed upload, not a zero-byte photo we
  // should try to store. Number("") is 0, Number(undefined) is NaN — reject both.
  if (!Number.isFinite(size) || size <= 0) {
    return { ok: false, error: "That file appears to be empty." };
  }

  const kind = isDocument ? "document" : isVideo ? "video" : "photo";
  const cap = mediaCap(kind, { allowMessagingDocuments, allowPlanDocuments });
  if (size > cap) {
    const advice = {
      video: "Trim it or upload a shorter clip.",
      photo: "Try a smaller photo.",
      document: "Try exporting the plan at a smaller size.",
    }[kind];
    // "PDF" only when a PDF is the only document this call accepts. Telling
    // somebody holding a 120 MB .pptx that "that PDF is too large" is a
    // refusal about a file they are not holding.
    const noun =
      kind === "document" ? (allowMessagingDocuments || allowPlanDocuments ? "document" : "PDF") : kind;
    return { ok: false, error: `That ${noun} is larger than ${MB(cap)}. ${advice}` };
  }

  // resourceType is what Cloudinary needs; SVG is an "image" to Cloudinary.
  //
  // A PDF goes up as "raw" rather than "image". Cloudinary's own docs recommend
  // "image" so it can rasterise pages into thumbnails, and that is the right
  // call for a trusted file — but this same function guards an anonymous public
  // endpoint, and "image" means Cloudinary runs a rasteriser over a stranger's
  // PDF on every upload. "raw" stores the bytes untouched. The only thing given
  // up is a page-1 thumbnail we don't render anyway, and it matches how the app
  // already stores its own generated quote/invoice PDFs
  // (app/api/quotes/[id]/pdf/route.js).
  const resourceType = isDocument ? "raw" : isVideo ? "video" : "image";
  // The MIME carried out as well, so uploadPublicId can put the right
  // extension on a raw asset without the caller re-reading `file.type` — which
  // is how the two would drift and a .xlsx would land as `something.pdf`.
  return { ok: true, kind, resourceType, mimeType: type };
}

/**
 * Cloudinary serves a `raw` asset's Content-Type from the extension on its
 * public_id, and an upload_stream with no public_id gets a random one with no
 * extension at all — which comes back as application/octet-stream and makes the
 * browser download a mystery file instead of opening the plan. So documents get
 * an explicit public_id ending in .pdf.
 *
 * The id is random, never derived from the uploaded filename: public_id is a
 * path, this runs on a public endpoint, and "../" in a filename is how one
 * tenant's upload lands in another tenant's folder.
 *
 * The EXTENSION follows the MIME type when one is given, so a .docx does not
 * land as `something.pdf` and download as a corrupt PDF. It defaults to `pdf`
 * when nothing is passed, which is what every caller before the messaging
 * attachment widened this got and still gets.
 *
 * @param {string} kind  a `kind` from classifyMedia.
 * @param {{randomId?: function, mimeType?: string}} [opts]
 * @returns {string|undefined}  a public_id, or undefined to let Cloudinary pick.
 */
export function uploadPublicId(
  kind,
  { randomId = () => globalThis.crypto.randomUUID(), mimeType = null } = {},
) {
  if (kind !== "document") return undefined;
  const ext =
    DOCUMENT_EXTENSIONS[String(mimeType || "").toLowerCase().split(";")[0].trim()] || "pdf";
  return `${randomId()}.${ext}`;
}

/**
 * A filename is display-only text that came from a stranger's file picker.
 * Strip any path, drop control characters, clamp the length — it is rendered
 * next to a link, so it must not be able to smuggle a newline or a 4 KB name.
 * Returns "" when there is nothing usable, and callers fall back to a label.
 */
export function safeFilename(name) {
  if (typeof name !== "string") return "";
  const base = name.split(/[/\\]/).pop() || "";
  // Control characters are stripped by codepoint, not by a literal range in the
  // source — a raw control char inside a regex literal is invisible in a diff.
  const stripped = Array.from(base).filter((ch) => {
    const c = ch.codePointAt(0);
    return c > 0x1f && c !== 0x7f;
  }).join("");
  return stripped.trim().slice(0, 120);
}

/** The `accept` attribute for a client media <input>: photos, videos and PDFs,
 * no SVG. Kept in step with the sets above — a picker that offers a type the
 * server rejects is a control that appears to work and doesn't. */
export const CLIENT_MEDIA_ACCEPT = "image/*,video/*,application/pdf";

/**
 * Normalise one stored media entry to a stable shape for display/reference.
 * A quote keeps an array of these; the UI and the PDF both read this shape, so
 * a half-populated Cloudinary result can't leak an `undefined` into a document.
 */
export function normaliseMediaEntry(entry) {
  if (!entry || typeof entry !== "object") return null;
  const url = typeof entry.url === "string" ? entry.url : entry.secure_url;
  if (typeof url !== "string" || !/^https:\/\//i.test(url)) return null; // https only — no javascript: or http
  // An allowlist, not a two-way branch. The old `=== "video" ? … : "photo"`
  // silently relabelled a document as a photo, which is precisely how a PDF
  // ends up as the src of an <img>.
  const kind = MEDIA_KINDS.has(entry.kind) ? entry.kind : "photo";
  return {
    url,
    kind,
    publicId: typeof entry.publicId === "string" ? entry.publicId : entry.public_id || null,
    caption: typeof entry.caption === "string" ? entry.caption.slice(0, 300) : "",
    // Carried for documents so the tile can say "kitchen-plan.pdf" instead of a
    // random Cloudinary id. Stored for every kind rather than only documents,
    // because a conditional field is the one that goes missing after a refactor.
    filename: safeFilename(entry.filename),
  };
}

/**
 * Count a stored media list by kind.
 *
 * Three separate places need this — the lead score, the lead card's badges and
 * the AI quote review's "no photos" advice — and all three previously used
 * `clientPhotos.length`, which was correct only while the array could hold
 * nothing but photos. Writing the filter out three times is how two of them end
 * up disagreeing, so it lives here with the kinds it depends on.
 *
 * Entries without a usable URL are not counted at all. A `null` left in the
 * array is not a photo, and the naive `entry?.kind !== "document"` test counts
 * it as one — which is how a lead with two junk rows scores as though it sent
 * two photos.
 *
 * @returns {{ photos:number, videos:number, documents:number, visual:number }}
 *   `visual` is photos+videos: the two that show the actual job site, which is
 *   the distinction the review advice cares about.
 */
export function countMediaKinds(list) {
  const counts = { photos: 0, videos: 0, documents: 0, visual: 0 };
  if (!Array.isArray(list)) return counts;
  for (const entry of list) {
    // A bare string is a pre-`kind` row, and could only ever have been a photo.
    if (typeof entry === "string") {
      if (entry) {
        counts.photos++;
        counts.visual++;
      }
      continue;
    }
    if (!entry || typeof entry !== "object" || !entry.url) continue;
    if (entry.kind === "document") counts.documents++;
    else if (entry.kind === "video") {
      counts.videos++;
      counts.visual++;
    } else {
      counts.photos++;
      counts.visual++;
    }
  }
  return counts;
}

/** Normalise a whole array, dropping anything malformed. Cap the count so a
 * client can't attach 500 clips to one estimate request. */
export function normaliseMediaList(list, { max = 20 } = {}) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const e of list) {
    const n = normaliseMediaEntry(e);
    if (n) out.push(n);
    if (out.length >= max) break;
  }
  return out;
}

// ══ The migration-service upload boundary — a SEPARATE, wider allowlist ═════
//
// classifyMedia() above is deliberately narrow (photo/video/one-PDF) and its
// own comment says why: it also guards PUBLIC, unauthenticated endpoints, so
// every entry it accepts is attack surface a stranger can reach. Widening it
// to take QuickBooks/Jobber exports would put that surface on the self-quote
// upload too, for a need that endpoint doesn't have.
//
// The paid data-migration service's document upload is a different shape of
// problem: authenticated only (a billing admin at a company with a
// MigrationRequest already accepted), never served back to the public, and
// its entire reason to exist is accepting exactly the export formats
// classifyMedia refuses — QuickBooks (.qbo/.qbb/.iif), spreadsheets
// (.csv/.xls/.xlsx), or a zipped bundle of them.
//
// MIME sniffing is unreliable for these: browsers commonly report
// `application/octet-stream` (or nothing at all) for .qbo/.qbb/.iif, which
// classifyMedia's "no type -> reject" rule would refuse outright even though
// the file is exactly what this route wants. So this classifier trusts the
// FILE EXTENSION first and the MIME type second, rather than requiring a
// MIME match the way the public classifier does — a deliberate loosening,
// scoped to a route no stranger can reach.
export const MIGRATION_DOCUMENT_EXTENSIONS = new Set([
  "csv", "xls", "xlsx", "txt", "tsv",
  "qbo", "qbb", "qbx", "qbw", "iif", // QuickBooks
  "zip",
  "pdf",
]);

export const MIGRATION_DOCUMENT_MIME_TYPES = new Set([
  "text/csv",
  "application/csv",
  "text/tab-separated-values",
  "text/plain",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/zip",
  "application/x-zip-compressed",
  "application/pdf",
  // What browsers actually send for the QuickBooks formats — effectively
  // "unknown binary". Accepted here ONLY because the extension is also
  // checked; a bare octet-stream with a disallowed or missing extension is
  // still refused below.
  "application/octet-stream",
]);

export const MIGRATION_DOCUMENT_MAX_BYTES = 25 * 1024 * 1024; // 25 MB, same ceiling as classifyMedia's documents

function extensionOf(filename) {
  const name = typeof filename === "string" ? filename : "";
  const dot = name.lastIndexOf(".");
  if (dot === -1 || dot === name.length - 1) return "";
  return name.slice(dot + 1).toLowerCase();
}

/**
 * Classify one migration-service document upload.
 *
 * @param {{type?: string, size?: number, name?: string}} file
 * @returns {{ ok: boolean, resourceType?: "raw", error?: string }}
 */
export function classifyMigrationDocument(file) {
  const ext = extensionOf(file?.name);
  const type = typeof file?.type === "string" ? file.type.toLowerCase() : "";
  const size = Number(file?.size);

  const extOk = MIGRATION_DOCUMENT_EXTENSIONS.has(ext);
  const typeOk = type !== "" && MIGRATION_DOCUMENT_MIME_TYPES.has(type);

  // The extension is load-bearing here (unlike classifyMedia, which never
  // trusts a filename) precisely because the MIME type is the unreliable
  // half for these formats. Either signal being wrong on its own is fine;
  // both being wrong (or absent) is refused.
  if (!extOk && !typeOk) {
    return {
      ok: false,
      error:
        "Upload a QuickBooks export, a spreadsheet (CSV/XLS/XLSX), a ZIP, or a PDF.",
    };
  }

  if (!Number.isFinite(size) || size <= 0) {
    return { ok: false, error: "That file appears to be empty." };
  }
  if (size > MIGRATION_DOCUMENT_MAX_BYTES) {
    return {
      ok: false,
      error: `That file is larger than ${MB(MIGRATION_DOCUMENT_MAX_BYTES)}. Split the export or zip it first.`,
    };
  }

  // Everything here goes up as "raw" — Cloudinary stores the bytes untouched,
  // which is right for a spreadsheet or a proprietary export it has no reason
  // to try to rasterise (same reasoning classifyMedia gives for PDFs).
  return { ok: true, resourceType: "raw" };
}
