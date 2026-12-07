// scripts/check-zh-pdf-charset.mjs
//
//   npm run check:zh-pdf-charset
//
// Every Chinese character that can reach a PDF must be inside the bundled
// Noto Sans SC subset, or it prints as a blank box on a homeowner's quote.
//
// ── Why this is separate from check-pdf-fonts.mjs ──────────────────────────
//
// That file renders PDFs, which is slow and heavy, and it asserts coverage for
// the DOCUMENT LABEL catalogue only. The Chinese text a PDF can draw is wider
// than that, and the list is not obvious from the file names:
//
//   lib/documents/serviceContent.zh.js  printed into a quote's scope section
//   lib/i18n/clientDocCopy.js           the waiver PDF, lib/waivers/pdf.js
//   lib/reviews/reviewQrCopy.js         `enjoyed`, drawn at 9pt by
//                                       FooterSection's PdfSection on an
//                                       invoice beside the review QR code
//   lib/payments/offlineMethods.js      the whole "How to pay" block, drawn
//                                       by HowToPaySection's PdfSection
//   lib/payments/offlineDiscount.js     `invoiceNote`, drawn in the same place
//
// That last one is why this check is a list rather than a rule: nothing about
// the name "reviewQrCopy" suggests a PDF, and it was found by reading
// FooterSection rather than by guessing. A table added to a PDF section and
// not added here is a silent gap, which is the same shape as the bug this
// whole area exists to prevent — so when a section starts drawing a new
// catalogue, it belongs on this list.
//
// These are plain string tables, so "is every character drawable" is
// answerable by reading the shipped font's cmap — no renderer needed, and it
// runs in under a second.
//
// It reads the cmap out of the EMBEDDED BYTES rather than re-deriving GB 2312,
// for the same reason check-pdf-fonts.mjs decodes PDFs instead of grepping for
// Font.register: the range list is what we asked for, the cmap is what we got.
//
// The failure it prevents is specific and silent. GB 2312 level 1 is the 3,755
// most frequent simplified Hanzi, which covers running prose and misses rarer
// characters. A translator reaching for 瑕疵 or 龚 writes something correct
// that renders as an empty rectangle, and nothing else in this repo notices —
// the string is present, the key is there, coverage reports 100%.

import { readFileSync } from "node:fs";
import { NOTO_SANS_SC_REGULAR } from "@/lib/documents/fonts/notoSansScRegular";
import { NOTO_SANS_SC_BOLD } from "@/lib/documents/fonts/notoSansScBold";
import { NOTO_SANS_KR_REGULAR } from "@/lib/documents/fonts/notoSansKrRegular";
import { NOTO_SANS_REGULAR } from "@/lib/documents/fonts/notoSansRegular";
import { DOCUMENT_LABELS } from "@/lib/i18n/documentLabels";
import { CLIENT_DOC_COPY } from "@/lib/i18n/clientDocCopy";
import { REVIEW_QR_COPY } from "@/lib/reviews/reviewQrCopy";
import { OFFLINE_METHOD_COPY } from "@/lib/payments/offlineMethods";
import { OFFLINE_DISCOUNT_COPY } from "@/lib/payments/offlineDiscount";

// Minimal cmap format-4 reader. Same shape as the one in check-pdf-fonts.mjs;
// duplicated rather than shared because that file is bundled with esbuild and
// this one is not, and a shared module would drag the renderer in here.
function cmapCodePoints(buf) {
  const numTables = buf.readUInt16BE(4);
  let cmapOff = 0;
  for (let i = 0; i < numTables; i++) {
    const p = 12 + i * 16;
    if (buf.toString("latin1", p, p + 4) === "cmap") cmapOff = buf.readUInt32BE(p + 8);
  }
  if (!cmapOff) throw new Error("no cmap table");
  const n = buf.readUInt16BE(cmapOff + 2);
  let sub = 0;
  for (let i = 0; i < n; i++) {
    const p = cmapOff + 4 + i * 8;
    const platform = buf.readUInt16BE(p);
    const encoding = buf.readUInt16BE(p + 2);
    const off = buf.readUInt32BE(p + 4);
    if ((platform === 3 && (encoding === 1 || encoding === 10)) || platform === 0) sub = cmapOff + off;
  }
  if (!sub) throw new Error("no unicode cmap subtable");
  const out = new Set();
  const format = buf.readUInt16BE(sub);
  if (format === 4) {
    const segX2 = buf.readUInt16BE(sub + 6);
    const endAt = sub + 14;
    const startAt = endAt + segX2 + 2;
    const deltaAt = startAt + segX2;
    const rangeAt = deltaAt + segX2;
    for (let s = 0; s < segX2 / 2; s++) {
      const end = buf.readUInt16BE(endAt + s * 2);
      const start = buf.readUInt16BE(startAt + s * 2);
      const delta = buf.readInt16BE(deltaAt + s * 2);
      const rangeOff = buf.readUInt16BE(rangeAt + s * 2);
      if (start === 0xffff) continue;
      for (let cp = start; cp <= end && cp !== 0x10000; cp++) {
        let gid;
        if (rangeOff === 0) gid = (cp + delta) & 0xffff;
        else {
          const gp = rangeAt + s * 2 + rangeOff + (cp - start) * 2;
          if (gp + 1 >= buf.length) continue;
          gid = buf.readUInt16BE(gp);
          if (gid !== 0) gid = (gid + delta) & 0xffff;
        }
        if (gid !== 0) out.add(cp);
      }
    }
  } else if (format === 12) {
    const nGroups = buf.readUInt32BE(sub + 12);
    for (let g = 0; g < nGroups; g++) {
      const p = sub + 16 + g * 12;
      const start = buf.readUInt32BE(p);
      const end = buf.readUInt32BE(p + 4);
      for (let cp = start; cp <= end; cp++) out.add(cp);
    }
  } else throw new Error(`unhandled cmap format ${format}`);
  return out;
}

const bytes = (src) => Buffer.from(src.replace(/^data:[^,]+,/, ""), "base64");

// The whole chain, because substitution is per code point: a character the SC
// face lacks is still fine if Noto Sans or the Korean face carries it. Asking
// only about SC would fail on a comma.
const regular = new Set([
  ...cmapCodePoints(bytes(NOTO_SANS_REGULAR)),
  ...cmapCodePoints(bytes(NOTO_SANS_KR_REGULAR)),
  ...cmapCodePoints(bytes(NOTO_SANS_SC_REGULAR)),
]);
const bold = cmapCodePoints(bytes(NOTO_SANS_SC_BOLD));

let fail = 0;
const ok = (cond, msg, detail) => {
  console.log(`  ${cond ? "✓" : "✗"} ${msg}${!cond && detail !== undefined ? ` — ${detail}` : ""}`);
  if (!cond) fail += 1;
};

// Whitespace and the controls the layout engine consumes are not glyphs.
const notAGlyph = (cp) => cp === 0x0a || cp === 0x0d || cp === 0x09 || cp === 0x20;

function sweep(label, strings, covered) {
  // A sweep over an absent block looks exactly like a sweep that found nothing
  // wrong, which is the shape of a check that passes because it looked at
  // nothing. The count is asserted before the characters are.
  ok(strings.length > 0, `${label}: the block exists and has strings to check`, `${strings.length} strings`);
  const missing = new Map();
  for (const [where, str] of strings) {
    for (const ch of String(str)) {
      const cp = ch.codePointAt(0);
      if (notAGlyph(cp) || covered.has(cp)) continue;
      if (!missing.has(cp)) missing.set(cp, where);
    }
  }
  ok(
    missing.size === 0,
    `${label}: every character is drawable by the PDF font chain`,
    [...missing]
      .slice(0, 10)
      .map(([cp, w]) => `${String.fromCodePoint(cp)} U+${cp.toString(16).toUpperCase().padStart(4, "0")} in ${w}`)
      .join(", "),
  );
}

const flat = (obj, prefix = "") =>
  Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? flat(v, `${prefix}${k}.`)
      : [[`${prefix}${k}`, Array.isArray(v) ? v.join(" ") : String(v)]],
  );

console.log("\nChinese text that can reach a PDF, against the embedded cmaps\n");

sweep("documentLabels.zh", flat(DOCUMENT_LABELS.zh || {}), regular);
sweep("documentLabels.zh (bold face)", flat(DOCUMENT_LABELS.zh || {}), new Set([...bold, ...cmapCodePoints(bytes(NOTO_SANS_REGULAR))]));
sweep("clientDocCopy.zh", flat(CLIENT_DOC_COPY.zh || {}), regular);
sweep("reviewQrCopy.zh", flat(REVIEW_QR_COPY.zh || {}), regular);
sweep("offlineMethods.zh", flat(OFFLINE_METHOD_COPY.zh || {}), regular);
sweep("offlineDiscount.zh", flat(OFFLINE_DISCOUNT_COPY.zh || {}), regular);

// The sweeps above read the whole blocks, so they also prove the blocks are
// there. What they cannot prove is that the text is CHINESE: an untranslated
// block copied from English is all Latin, every character is drawable, and
// every sweep passes. scripts/check-language-completeness.mjs owns key-for-key
// completeness; this asserts the thing a font check is uniquely placed to see.
for (const [name, table] of [["documentLabels", DOCUMENT_LABELS], ["clientDocCopy", CLIENT_DOC_COPY]]) {
  const strings = flat(table.zh || {});
  const han = strings.filter(([, v]) => /[\u4e00-\u9fff]/.test(v)).length;
  ok(
    han > strings.length / 2,
    `${name}.zh is actually written in Chinese (${han} of ${strings.length} strings carry Han)`,
    han,
  );
}

// serviceContent.zh is printed into the scope section of a real quote, so its
// prose is as client-facing as a label. Read as a module rather than through
// resolveServiceContent, which would need a company row.
let sc = null;
try {
  sc = await import("../lib/documents/serviceContent.zh.js");
} catch (e) {
  ok(false, "lib/documents/serviceContent.zh.js exists", `${e.message} — Chinese is an offered document language, so the scope section of a Chinese quote has no catalogue behind it`);
}
for (const [name, value] of Object.entries(sc || {})) {
  if (value && typeof value === "object") sweep(`serviceContent.zh ${name}`, flat(value), regular);
}

console.log(`\n${fail === 0 ? "check:zh-pdf-charset passed" : `check:zh-pdf-charset FAILED — ${fail}`}`);
process.exit(fail ? 1 : 0);
