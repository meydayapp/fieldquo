// lib/company/serviceArea.js
//
// The company's service area — where they will drive to — and the one
// question the two public flows ask of it: is this address inside it?
//
// The minimum that answers that question honestly: the company's own base
// address (already on Company as latitude/longitude, backfilled by
// app/api/settings/business-info/route.js) plus a radius in km, and
// optionally a list of postal-code prefixes for a company whose area is a
// list of towns rather than a circle. This is deliberately NOT SalesTerritory
// — that is the reps' map of who prospects where, and a contractor's
// service area is the contractor's own statement.
//
// ── The rule ───────────────────────────────────────────────────────────────
//
// Inside if ANY configured test that can be evaluated passes. A postal
// prefix match is inside even when the pin lands 2 km past the circle,
// because the owner listed that prefix on purpose. With no test evaluable —
// the address did not geocode and carried no postal code — the answer is
// `null`, and the flows say NOTHING: "we don't know" must never render as
// "outside". A company with no area set is `configured: false`, no check,
// no sentence.
//
// Never a block. An address outside the area still submits; the flow says
// so in one honest line, and the lead carries `outsideServiceArea: true` so
// the company sees it before they ring back.
//
// Pure: no db, no Next. The browser renders sentences from it, the public
// routes evaluate it, and the check script executes it.

const EARTH_RADIUS_KM = 6371;

// A coordinate that was never given, as a number — or NaN. Number(null) is 0
// and Number("") is 0, both finite, so a null pin used to be measured as
// (0, 0) in the Gulf of Guinea and come back "outside": the exact "we don't
// know rendered as outside" this module exists to refuse. The type is checked
// BEFORE Number(), the same trap the settings route guards against.
function coord(v) {
  if (v === null || v === undefined || v === "" || typeof v === "boolean") return NaN;
  return Number(v);
}

/** Great-circle km between two { lat, lng } (or { latitude, longitude }). */
export function distanceKm(a, b) {
  if (!a || !b) return null;
  const lat1 = coord(a.latitude ?? a.lat);
  const lng1 = coord(a.longitude ?? a.lng);
  const lat2 = coord(b.latitude ?? b.lat);
  const lng2 = coord(b.longitude ?? b.lng);
  if (![lat1, lng1, lat2, lng2].every(Number.isFinite)) return null;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(s));
}

/** A radius the owner typed, or null. Whole km, 1–2000. */
export function cleanRadiusKm(v) {
  if (v === null || v === undefined || v === "") return null;
  const n = Math.round(Number(v));
  if (!Number.isFinite(n) || n < 1) return null;
  return Math.min(n, 2000);
}

/**
 * Postal prefixes as stored: upper-case, no spaces, 2–7 characters, unique,
 * at most 50. "k1a", "K1A 0B1" and " k1a " all become "K1A" / "K1A0B1".
 */
export function normalisePostalPrefixes(list) {
  const src = Array.isArray(list) ? list : typeof list === "string" ? list.split(/[,\n;]/) : [];
  const out = [];
  for (const raw of src) {
    const p = String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (p.length < 2 || p.length > 7) continue;
    if (!out.includes(p)) out.push(p);
    if (out.length >= 50) break;
  }
  return out;
}

/**
 * The postal code inside a formatted address, or null. Canadian "K1A 0B1"
 * and US "90210" / "90210-1234" shapes; a bare 5-digit house number is
 * refused by requiring the US code to sit at the end of its segment.
 */
export function postalCodeFromAddress(text) {
  const s = String(text || "");
  const ca = s.match(/\b([ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z])\s?(\d[ABCEGHJ-NPRSTV-Z]\d)\b/i);
  if (ca) return `${ca[1]}${ca[2]}`.toUpperCase();
  const us = s.match(/\b(\d{5})(?:-\d{4})?\s*(?:,|$|\bUSA?\b|\bUnited States\b)/i);
  if (us) return us[1];
  return null;
}

/** Has the company said anything about where they go? */
export function serviceAreaConfigured(company) {
  if (!company) return false;
  const radius = cleanRadiusKm(company.serviceRadiusKm);
  const hasBase = Number.isFinite(coord(company.latitude)) && Number.isFinite(coord(company.longitude));
  const prefixes = normalisePostalPrefixes(company.servicePostalPrefixes);
  return Boolean((radius && hasBase) || prefixes.length);
}

/**
 * Is this address inside the company's area?
 *
 * @param company  { latitude, longitude, serviceRadiusKm, servicePostalPrefixes }
 * @param where    { lat, lng, postalCode } — whichever parts are known
 * @returns {{ configured: boolean, inside: boolean|null, distanceKm: number|null, byPostal: boolean|null }}
 */
export function checkServiceArea(company, where = {}) {
  if (!serviceAreaConfigured(company)) {
    return { configured: false, inside: null, distanceKm: null, byPostal: null };
  }
  const radius = cleanRadiusKm(company.serviceRadiusKm);
  const prefixes = normalisePostalPrefixes(company.servicePostalPrefixes);

  const d = radius ? distanceKm(company, where) : null;
  const byRadius = d === null ? null : d <= radius;

  const postal = where.postalCode ? String(where.postalCode).toUpperCase().replace(/[^A-Z0-9]/g, "") : "";
  const byPostal = prefixes.length && postal ? prefixes.some((p) => postal.startsWith(p)) : null;

  const verdicts = [byRadius, byPostal].filter((v) => v !== null);
  const inside = verdicts.length ? verdicts.some(Boolean) : null;
  return { configured: true, inside, distanceKm: d === null ? null : Math.round(d * 10) / 10, byPostal };
}

// ── The sentences ──────────────────────────────────────────────────────────

const COPY = {
  en: {
    serves: (n, city) => (city ? `We serve within ${n} km of ${city}.` : `We serve within ${n} km of our base.`),
    servesPostal: (list) => `We serve postal codes starting with ${list}.`,
    outside: (company, n, city) =>
      `This address is outside ${company}'s usual service area${
        n ? ` (${n} km around ${city || "their base"})` : ""
      }. You can still send the request; they'll confirm whether they can come.`,
    outsideBadge: "Outside usual service area",
  },
  fr: {
    serves: (n, city) =>
      city ? `Nous desservons un rayon de ${n} km autour de ${city}.` : `Nous desservons un rayon de ${n} km autour de notre base.`,
    servesPostal: (list) => `Nous desservons les codes postaux commençant par ${list}.`,
    outside: (company, n, city) =>
      `Cette adresse est en dehors de la zone habituelle de ${company}${
        n ? ` (${n} km autour de ${city || "sa base"})` : ""
      }. Vous pouvez quand même envoyer la demande ; ils confirmeront s'ils peuvent se déplacer.`,
    outsideBadge: "Hors de la zone habituelle",
  },
  es: {
    serves: (n, city) =>
      city ? `Atendemos en un radio de ${n} km alrededor de ${city}.` : `Atendemos en un radio de ${n} km alrededor de nuestra base.`,
    servesPostal: (list) => `Atendemos los códigos postales que empiezan por ${list}.`,
    outside: (company, n, city) =>
      `Esta dirección está fuera de la zona habitual de ${company}${
        n ? ` (${n} km alrededor de ${city || "su base"})` : ""
      }. Aún puede enviar la solicitud; ellos confirmarán si pueden acudir.`,
    outsideBadge: "Fuera de la zona habitual",
  },
  uk: {
    serves: (n, city) =>
      city ? `Ми працюємо в радіусі ${n} км від ${city}.` : `Ми працюємо в радіусі ${n} км від нашої бази.`,
    servesPostal: (list) => `Ми обслуговуємо поштові індекси, що починаються з ${list}.`,
    outside: (company, n, city) =>
      `Ця адреса поза звичайною зоною обслуговування ${company}${
        n ? ` (${n} км від ${city || "їхньої бази"})` : ""
      }. Ви все одно можете надіслати запит; вони підтвердять, чи зможуть приїхати.`,
    outsideBadge: "Поза звичайною зоною обслуговування",
  },
  pa: {
    serves: (n, city) =>
      city
        ? `ਅਸੀਂ ${city} ਤੋਂ ${n} ਕਿਲੋਮੀਟਰ ਦੇ ਘੇਰੇ ਵਿੱਚ ਸੇਵਾ ਦਿੰਦੇ ਹਾਂ।`
        : `ਅਸੀਂ ਆਪਣੇ ਟਿਕਾਣੇ ਤੋਂ ${n} ਕਿਲੋਮੀਟਰ ਦੇ ਘੇਰੇ ਵਿੱਚ ਸੇਵਾ ਦਿੰਦੇ ਹਾਂ।`,
    servesPostal: (list) => `ਅਸੀਂ ${list} ਨਾਲ ਸ਼ੁਰੂ ਹੋਣ ਵਾਲੇ ਪੋਸਟਲ ਕੋਡਾਂ ਵਿੱਚ ਸੇਵਾ ਦਿੰਦੇ ਹਾਂ।`,
    outside: (company, n, city) =>
      `ਇਹ ਪਤਾ ${company} ਦੇ ਆਮ ਸੇਵਾ ਖੇਤਰ ਤੋਂ ਬਾਹਰ ਹੈ${
        n ? ` (${city || "ਉਨ੍ਹਾਂ ਦੇ ਟਿਕਾਣੇ"} ਤੋਂ ${n} ਕਿਲੋਮੀਟਰ)` : ""
      }। ਤੁਸੀਂ ਫਿਰ ਵੀ ਬੇਨਤੀ ਭੇਜ ਸਕਦੇ ਹੋ; ਉਹ ਦੱਸਣਗੇ ਕਿ ਕੀ ਉਹ ਆ ਸਕਦੇ ਹਨ।`,
    outsideBadge: "ਆਮ ਸੇਵਾ ਖੇਤਰ ਤੋਂ ਬਾਹਰ",
  },
  tl: {
    serves: (n, city) =>
      city
        ? `Nagseserbisyo kami sa loob ng ${n} km mula sa ${city}.`
        : `Nagseserbisyo kami sa loob ng ${n} km mula sa aming base.`,
    servesPostal: (list) => `Nagseserbisyo kami sa mga postal code na nagsisimula sa ${list}.`,
    outside: (company, n, city) =>
      `Nasa labas ang address na ito ng karaniwang lugar na sineserbisyuhan ng ${company}${
        n ? ` (${n} km mula sa ${city || "kanilang base"})` : ""
      }. Maaari pa rin po ninyong ipadala ang kahilingan; kukumpirmahin nila kung makakapunta sila.`,
    outsideBadge: "Labas sa karaniwang lugar ng serbisyo",
  },
  de: {
    serves: (n, city) =>
      city
        ? `Wir sind im Umkreis von ${n} km um ${city} für Sie da.`
        : `Wir sind im Umkreis von ${n} km um unseren Standort für Sie da.`,
    servesPostal: (list) => `Wir bedienen Postleitzahlen, die mit ${list} beginnen.`,
    outside: (company, n, city) =>
      `Diese Adresse liegt außerhalb des üblichen Einsatzgebiets von ${company}${
        n ? ` (${n} km um ${city || "den Firmenstandort"})` : ""
      }. Sie können die Anfrage trotzdem senden; das Unternehmen bestätigt Ihnen, ob es kommen kann.`,
    outsideBadge: "Außerhalb des üblichen Einsatzgebiets",
  },
  it: {
    serves: (n, city) =>
      city ? `Serviamo un raggio di ${n} km intorno a ${city}.` : `Serviamo un raggio di ${n} km intorno alla nostra sede.`,
    servesPostal: (list) => `Serviamo i codici postali che iniziano con ${list}.`,
    // "da" + an article contracts in Italian ("dalla loro sede"), so the
    // fallback carries its own preposition rather than sharing "da ".
    outside: (company, n, city) =>
      `Questo indirizzo è fuori dalla zona di servizio abituale di ${company}${
        n ? ` (${n} km ${city ? `da ${city}` : "dalla loro sede"})` : ""
      }. Può comunque inviare la richiesta; le confermeranno se possono venire.`,
    outsideBadge: "Fuori dalla zona di servizio abituale",
  },
  // ── Chinese, added 2026-12-07 with Korean ─────────────────────────────────
  //
  // Between `it` and `ru`, the slot app/i18n/languages.js LANGUAGE_CODES gives
  // zh; this table's order is that list with the two cut out.
  //
  // Chinese marks no grammatical number, so nothing had a one/many branch to
  // collapse — ${n} is a radius and ${list} a comma-joined run of prefixes,
  // and 公里 reads the same at 5 and at 500.
  //
  // Unlike Russian below, Chinese asks nothing of ${city}: a place name sits
  // before 周边 whatever it is, Latin or Han, so there is no declension
  // problem to work around and no separate branch needed for the fallback
  // beyond the one the English already has.
  zh: {
    serves: (n, city) =>
      city
        ? `我们提供 ${city} 周边 ${n} 公里范围内的服务。`
        : `我们提供本店所在地周边 ${n} 公里范围内的服务。`,
    servesPostal: (list) => `我们服务以 ${list} 开头的邮政编码区域。`,
    outside: (company, n, city) =>
      `这个地址不在 ${company} 的常规服务范围内${
        n ? `（${city || "其所在地"}周边 ${n} 公里）` : ""
      }。您仍然可以提交请求；他们会确认能否前往。`,
    outsideBadge: "不在常规服务范围内",
  },
  // ── Korean, added 2026-12-07 with Chinese ─────────────────────────────────
  //
  // Same slot reasoning as the Chinese block above, and no number to collapse
  // for the same reason.
  //
  // Korean's version of the Russian problem below is postpositions, not cases,
  // and it bites harder here than anywhere else in this batch: ${city} is a
  // place name and ${company} a business name, both arbitrary, and 은/는,
  // 이/가, 을/를, 으로/로 each pick their shape from the sound the word before
  // them ends on. So only invariant ones touch a value — 에서 on the city, 의
  // on the company — and `servesPostal`, where the English wants "starting
  // WITH ${list}", avoids 으로/로 entirely: 인 (the adnominal of 이다) attaches
  // to any noun unchanged, so "우편번호 앞자리가 K1A인 지역" and
  // "…K2P인 지역" are both right without the code knowing which it has.
  ko: {
    serves: (n, city) =>
      city
        ? `${city}에서 반경 ${n}km 이내에서 서비스를 제공합니다.`
        : `저희 사업장에서 반경 ${n}km 이내에서 서비스를 제공합니다.`,
    servesPostal: (list) => `우편번호 앞자리가 ${list}인 지역에서 서비스를 제공합니다.`,
    outside: (company, n, city) =>
      `이 주소는 ${company}의 일반 서비스 지역 밖입니다${
        n ? ` (${city || "사업장"}에서 ${n}km)` : ""
      }. 그래도 요청을 보내실 수 있으며, 방문 가능 여부를 알려 드립니다.`,
    outsideBadge: "일반 서비스 지역 밖",
  },
  ru: {
    // "от" takes the genitive, and company.city is raw data that cannot be
    // declined — "от Оттава" is wrong and "от Оттавы" cannot be built from a
    // string. "от города X" keeps the name in the nominative, so it is right
    // for any value, Cyrillic or Latin. The fallback carries its own already
    // genitive noun instead, which is why it is a separate branch.
    serves: (n, city) =>
      city
        ? `Мы работаем в радиусе ${n} км от города ${city}.`
        : `Мы работаем в радиусе ${n} км от нашей базы.`,
    servesPostal: (list) => `Мы обслуживаем почтовые индексы, начинающиеся с ${list}.`,
    outside: (company, n, city) =>
      `Этот адрес вне обычной зоны обслуживания ${company}${
        n ? ` (${n} км от ${city ? `города ${city}` : "их базы"})` : ""
      }. Вы всё равно можете отправить запрос; они подтвердят, смогут ли приехать.`,
    outsideBadge: "Вне обычной зоны обслуживания",
  },
};

export function serviceAreaCopy(language = "en") {
  const code = String(language || "en").toLowerCase().slice(0, 2);
  return Object.prototype.hasOwnProperty.call(COPY, code) ? COPY[code] : COPY.en;
}

/**
 * "We serve within 25 km of Ottawa." — the line Settings › Business previews
 * and a public page may print. Null when nothing is configured: no invented
 * area.
 */
export function serviceAreaSentence(company, language = "en") {
  if (!serviceAreaConfigured(company)) return null;
  const t = serviceAreaCopy(language);
  const radius = cleanRadiusKm(company.serviceRadiusKm);
  const hasBase = Number.isFinite(coord(company.latitude)) && Number.isFinite(coord(company.longitude));
  if (radius && hasBase) return t.serves(radius, company.city || "");
  const prefixes = normalisePostalPrefixes(company.servicePostalPrefixes);
  return prefixes.length ? t.servesPostal(prefixes.join(", ")) : null;
}

/** The honest line shown under an address that is outside the area. */
export function outsideServiceAreaSentence(company, language = "en") {
  const t = serviceAreaCopy(language);
  const radius = cleanRadiusKm(company.serviceRadiusKm);
  const hasBase = Number.isFinite(coord(company.latitude)) && Number.isFinite(coord(company.longitude));
  return t.outside(company.name || "", radius && hasBase ? radius : null, company.city || "");
}

/** Exported for the language-completeness check. */
export const SERVICE_AREA_COPY = COPY;
