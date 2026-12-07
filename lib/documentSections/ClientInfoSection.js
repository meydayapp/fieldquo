// lib/documentSections/ClientInfoSection.js
//
// Who it's for, and the facts about the document itself.
//
// Two panels side by side rather than one block of contact details. The left
// answers "is this mine"; the right answers "which quote is this, and until
// when" — the two questions a client asks when a PDF they half-expected lands
// in their inbox. Reference numbers and expiry dates were previously only in
// the masthead, which is fine on screen and useless once the page has been
// printed and put on a pile.
//
// It also crashed on any document without a client. `data.client.name` with no
// client is a TypeError inside react-pdf, which surfaces as a 500 on the
// download endpoint rather than as anything a person could act on. Everything
// here is optional now.

import { jobAddressLine } from "@/lib/quotes/jobAddress";
import { View, Text } from "@react-pdf/renderer";
import { documentTheme } from "@/lib/documents/theme";
import { documentLabels, documentFormatters } from "@/lib/i18n/documentLabels";
import { preparedForBlock } from "@/lib/email/documentEmailLayout";
import { documentIssueDate } from "@/lib/documents/issueDate";
import { PDF_FONT_BOLD } from "@/lib/documents/pdfFont";

export const meta = { type: "client_info", label: "Client details" };

// The email panel moved to documentEmailLayout.js, which is JSX-free and so
// reachable from routes that must not pull @react-pdf in behind it — see the
// comment on preparedForBlock. This stays as the section's entry point because
// the registry looks the function up by name.
//
// `language` was in the signature templateRenderer already passes and was
// being dropped on the floor: the heading rendered "PREPARED FOR" in English
// on a French quote whose PDF twin said "PRÉPARÉ POUR".
// [label, value] pairs for the "Details" panel from the custom fields the
// loader attached. Shared with the email/web renderers through
// lib/documentSections/customFacts.js so all three print the same words.
import { documentCustomFacts } from "@/lib/documentSections/customFacts";
import { clientPoFact } from "@/lib/documents/clientPo";
import { clientUnitLine } from "@/lib/documents/clientUnit";

export function renderEmailHtml({ data = {}, company = {}, language }) {
  return preparedForBlock({
    theme: documentTheme(company),
    label: documentLabels(language).preparedFor,
    client: data.client || {},
    jobAddress: jobAddressLine(data, documentLabels(language)),
  });
}

export function PdfSection({ data = {}, company = {}, language }) {
  const c = data.client || {};
  const t = documentTheme(company);
  const labels = documentLabels(language);
  const { date } = documentFormatters(language);

  // sentAt over createdAt — see lib/documents/issueDate.js. A document that
  // sat in draft for weeks is dated by when it reached the client, not by when
  // the row was first saved.
  const issueDate = documentIssueDate(data);
  const po = clientPoFact(data, labels);
  // A company client's department or branch, under its name — the client's
  // own words, untranslated, and nothing at all for a homeowner
  // (lib/documents/clientUnit.js). Drawn in inkMutedOnWash, the muted ink
  // the theme MEASURES against this panel's wash (4.5:1) — not inkMuted,
  // which is measured against white paper and can fall short on a wash
  // tinted from a mid-tone brand colour.
  const unit = clientUnitLine(c);
  const nameLine = c.name ? (
    <Text
      style={{
        fontSize: 11,
        fontFamily: PDF_FONT_BOLD,
        color: t.ink,
        marginBottom: 2,
      }}
    >
      {c.name}
    </Text>
  ) : null;
  // ONE child slot for the name and the unit together, so a client without a
  // unit produces the element tree it always did — not the same tree plus a
  // trailing null (scripts/check-client-unit.mjs compares the md5 against the
  // tree from before this line existed).
  const nameBlock = unit ? (
    <>
      {nameLine}
      <Text style={{ fontSize: 8, color: t.inkMutedOnWash, lineHeight: 1.4, marginBottom: 1 }}>{unit}</Text>
    </>
  ) : (
    nameLine
  );

  const facts = [
    // These three read from the label catalogue like every other row in this
    // panel. They were English literals until 2026-12-07, which meant a French
    // or Ukrainian quote printed "Reference" and "Valid until" in English
    // beside "Date" in its own language — on the contractor's letterhead, in
    // front of their client. Found while turning Chinese on, where the mix is
    // impossible to miss; it had been wrong in seven languages for months
    // because an English reader sees nothing out of place.
    data.quoteNumber && [labels.reference, data.quoteNumber],
    data.invoiceNumber && [labels.reference, data.invoiceNumber],
    // The client's PO, beside our own reference — the two numbers an
    // accounts-payable clerk matches. Null when there is none, and then the
    // panel is exactly what it was (lib/documents/clientPo.js).
    po,
    issueDate && [labels.date, date(issueDate)],
    data.validUntil && [labels.validUntil, date(data.validUntil)],
    data.dueDate && [labels.dueDate, date(data.dueDate)],
    // The company's own extra boxes flagged for the document. Already
    // filtered to showOnDocuments + a non-empty answer by
    // lib/customFields/values.js loadDocumentCustomFields; the loader is the
    // only place that decides what the client sees. A box repeating the PO
    // above is left out rather than printed twice.
    ...documentCustomFacts(data.customFields, { date, labels }, { omitValue: po ? po[1] : null }),
  ].filter(Boolean);

  return (
    <View style={{ flexDirection: "row", gap: 8, marginBottom: 16 }}>
      <Panel theme={t} title={labels.preparedFor} flex={1.3}>
        {nameBlock}
        {c.address ? (
          <Text style={{ fontSize: 8, color: t.inkMuted, lineHeight: 1.4 }}>
            {c.address}
          </Text>
        ) : null}
        {c.email ? (
          <Text style={{ fontSize: 8, color: t.inkMuted }}>{c.email}</Text>
        ) : null}
        {c.phone ? (
          <Text style={{ fontSize: 8, color: t.inkMuted }}>{c.phone}</Text>
        ) : null}
        {/* Where the work is, when it is somewhere else — a GC's office is
            never the site. See jobAddressLine. */}
        {(() => {
          const job = jobAddressLine(data, labels);
          if (!job) return null;
          return (
            <View style={{ marginTop: 4 }}>
              <Text style={{ fontSize: 6.5, fontFamily: PDF_FONT_BOLD, color: t.inkFaint, letterSpacing: 0.8 }}>
                {String(job.label).toUpperCase()}
              </Text>
              <Text style={{ fontSize: 8, color: t.inkMuted, lineHeight: 1.4 }}>{job.value}</Text>
            </View>
          );
        })()}
      </Panel>

      {facts.length > 0 && (
        <Panel theme={t} title={labels.details} flex={1}>
          {facts.map(([label, value]) => (
            <View
              key={label + value}
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginBottom: 1.5,
              }}
            >
              <Text style={{ fontSize: 8, color: t.inkMuted }}>{label}</Text>
              <Text
                style={{
                  fontSize: 8,
                  fontFamily: PDF_FONT_BOLD,
                  color: t.ink,
                }}
              >
                {value}
              </Text>
            </View>
          ))}
        </Panel>
      )}
    </View>
  );
}

function Panel({ theme, title, children, flex }) {
  return (
    <View
      style={{
        flex,
        backgroundColor: theme.accentWash,
        borderRadius: 4,
        paddingVertical: 8,
        paddingHorizontal: 10,
      }}
    >
      <Text
        style={{
          fontSize: 6.5,
          fontFamily: PDF_FONT_BOLD,
          color: theme.inkFaint,
          letterSpacing: 0.8,
          marginBottom: 4,
        }}
      >
        {title.toUpperCase()}
      </Text>
      {children}
    </View>
  );
}
