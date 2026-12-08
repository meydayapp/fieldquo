// lib/i18n/measureDocCopy.js
//
// The caption under a measurement still on the document the client
// receives — "Lawn measured: 1,850 sq ft", "Roof measured from satellite:
// 2,163 sq ft, 6/12 pitch" — in the document's language.
//
// Hand-written, closed set, like lib/i18n/gutterEstimateCopy.js. The eight
// product languages (the instant form creates drafts in any of them since
// 2026-10-03) plus an English fallback: a document keeps the language it was
// created in (non-negotiable 6), so a caption for a language not here prints
// in English rather than being machine-translated at render time.
//
// The lawn caption distinguishes MEASURED from ESTIMATED on purpose. A lawn
// sized off the minimum pricing band or the parcel arithmetic was never
// measured (lib/measure/lawnEstimate.js), and a document that said
// "measured" about it would be the claim this whole feature exists to avoid.

const COPY = {
  en: {
    lawnMeasured: (sqft) => `Lawn measured: ${fmt(sqft, "en-CA")} sq ft`,
    lawnEstimated: (sqft) => `Lawn size (estimated): ${fmt(sqft, "en-CA")} sq ft`,
    lawnMinimum: (sqft) => `Lawn priced at the minimum band: ${fmt(sqft, "en-CA")} sq ft`,
    roof: (sqft, pitch) =>
      `Roof measured from satellite: ${fmt(sqft, "en-CA")} sq ft` + (pitch != null ? `, ${pitch}/12 pitch` : ""),
    gutters: (ft, ds) =>
      `Eavestrough measured from satellite: ${fmt(ft, "en-CA")} ft` +
      (ds != null ? `, ${ds} downspout${Number(ds) === 1 ? "" : "s"}` : ""),
    paving: (sqft) => `Paving area measured: ${fmt(sqft, "en-CA")} sq ft`,
    imagery: (date) => `Aerial imagery${date ? ` · ${date}` : ""}`,
  },
  fr: {
    lawnMeasured: (sqft) => `Pelouse mesurée : ${fmt(sqft, "fr-CA")} pi²`,
    lawnEstimated: (sqft) => `Superficie de pelouse (estimée) : ${fmt(sqft, "fr-CA")} pi²`,
    lawnMinimum: (sqft) => `Pelouse facturée à la tranche minimale : ${fmt(sqft, "fr-CA")} pi²`,
    roof: (sqft, pitch) =>
      `Toit mesuré par satellite : ${fmt(sqft, "fr-CA")} pi²` + (pitch != null ? `, pente ${pitch}/12` : ""),
    gutters: (ft, ds) =>
      `Gouttières mesurées par satellite : ${fmt(ft, "fr-CA")} pi` +
      (ds != null ? `, ${ds} descente${Number(ds) === 1 ? "" : "s"}` : ""),
    paving: (sqft) => `Surface de pavage mesurée : ${fmt(sqft, "fr-CA")} pi²`,
    imagery: (date) => `Imagerie aérienne${date ? ` · ${date}` : ""}`,
  },
  es: {
    lawnMeasured: (sqft) => `Césped medido: ${fmt(sqft, "es")} pies²`,
    lawnEstimated: (sqft) => `Tamaño del césped (estimado): ${fmt(sqft, "es")} pies²`,
    lawnMinimum: (sqft) => `Césped cobrado al tramo mínimo: ${fmt(sqft, "es")} pies²`,
    roof: (sqft, pitch) =>
      `Tejado medido por satélite: ${fmt(sqft, "es")} pies²` + (pitch != null ? `, pendiente ${pitch}/12` : ""),
    gutters: (ft, ds) =>
      `Canalones medidos por satélite: ${fmt(ft, "es")} pies` +
      (ds != null ? `, ${ds} bajante${Number(ds) === 1 ? "" : "s"}` : ""),
    paving: (sqft) => `Superficie de pavimento medida: ${fmt(sqft, "es")} pies²`,
    imagery: (date) => `Imagen aérea${date ? ` · ${date}` : ""}`,
  },
  uk: {
    lawnMeasured: (sqft) => `Газон виміряно: ${fmt(sqft, "uk-UA")} кв. фт`,
    lawnEstimated: (sqft) => `Площа газону (орієнтовно): ${fmt(sqft, "uk-UA")} кв. фт`,
    lawnMinimum: (sqft) => `Газон за мінімальним ціновим діапазоном: ${fmt(sqft, "uk-UA")} кв. фт`,
    roof: (sqft, pitch) =>
      `Дах виміряно із супутника: ${fmt(sqft, "uk-UA")} кв. фт` + (pitch != null ? `, ухил ${pitch}/12` : ""),
    gutters: (ft, ds) =>
      `Ринви виміряно із супутника: ${fmt(ft, "uk-UA")} фт` + (ds != null ? `, водостічних труб: ${ds}` : ""),
    paving: (sqft) => `Площу мощення виміряно: ${fmt(sqft, "uk-UA")} кв. фт`,
    imagery: (date) => `Аерознімок${date ? ` · ${date}` : ""}`,
  },
  pa: {
    lawnMeasured: (sqft) => `ਮਾਪਿਆ ਲਾਅਨ: ${fmt(sqft, "pa-IN")} ਵਰਗ ਫੁੱਟ`,
    lawnEstimated: (sqft) => `ਲਾਅਨ ਦਾ ਆਕਾਰ (ਅਨੁਮਾਨਤ): ${fmt(sqft, "pa-IN")} ਵਰਗ ਫੁੱਟ`,
    lawnMinimum: (sqft) => `ਘੱਟੋ-ਘੱਟ ਸ਼੍ਰੇਣੀ ਉੱਤੇ ਕੀਮਤ ਲਾਇਆ ਲਾਅਨ: ${fmt(sqft, "pa-IN")} ਵਰਗ ਫੁੱਟ`,
    roof: (sqft, pitch) =>
      `ਸੈਟੇਲਾਈਟ ਤੋਂ ਮਾਪੀ ਛੱਤ: ${fmt(sqft, "pa-IN")} ਵਰਗ ਫੁੱਟ` + (pitch != null ? `, ${pitch}/12 ਢਲਾਣ` : ""),
    gutters: (ft, ds) =>
      `ਸੈਟੇਲਾਈਟ ਤੋਂ ਮਾਪੇ ਗਟਰ: ${fmt(ft, "pa-IN")} ਫੁੱਟ` +
      (ds != null ? `, ${ds} ${Number(ds) === 1 ? "ਪਰਨਾਲਾ" : "ਪਰਨਾਲੇ"}` : ""),
    paving: (sqft) => `ਮਾਪਿਆ ਪੇਵਿੰਗ ਖੇਤਰ: ${fmt(sqft, "pa-IN")} ਵਰਗ ਫੁੱਟ`,
    imagery: (date) => `ਹਵਾਈ ਤਸਵੀਰ${date ? ` · ${date}` : ""}`,
  },
  tl: {
    lawnMeasured: (sqft) => `Nasukat na damuhan: ${fmt(sqft, "fil-PH")} sq ft`,
    lawnEstimated: (sqft) => `Laki ng damuhan (tantiya): ${fmt(sqft, "fil-PH")} sq ft`,
    lawnMinimum: (sqft) => `Damuhang sinisingil sa pinakamababang antas: ${fmt(sqft, "fil-PH")} sq ft`,
    roof: (sqft, pitch) =>
      `Bubong na sinukat mula sa satellite: ${fmt(sqft, "fil-PH")} sq ft` + (pitch != null ? `, tarik na ${pitch}/12` : ""),
    gutters: (ft, ds) =>
      `Alulod na sinukat mula sa satellite: ${fmt(ft, "fil-PH")} ft` + (ds != null ? `, ${ds} tubo pababa` : ""),
    paving: (sqft) => `Nasukat na lugar na lalatagan: ${fmt(sqft, "fil-PH")} sq ft`,
    imagery: (date) => `Aerial na larawan${date ? ` · ${date}` : ""}`,
  },
  de: {
    lawnMeasured: (sqft) => `Rasen vermessen: ${fmt(sqft, "de-DE")} ft²`,
    lawnEstimated: (sqft) => `Rasenfläche (geschätzt): ${fmt(sqft, "de-DE")} ft²`,
    lawnMinimum: (sqft) => `Rasen zur niedrigsten Preisstufe berechnet: ${fmt(sqft, "de-DE")} ft²`,
    roof: (sqft, pitch) =>
      `Dach per Satellit vermessen: ${fmt(sqft, "de-DE")} ft²` + (pitch != null ? `, Neigung ${pitch}/12` : ""),
    gutters: (ft, ds) =>
      `Dachrinne per Satellit vermessen: ${fmt(ft, "de-DE")} ft` +
      (ds != null ? `, ${ds} ${Number(ds) === 1 ? "Fallrohr" : "Fallrohre"}` : ""),
    paving: (sqft) => `Pflasterfläche vermessen: ${fmt(sqft, "de-DE")} ft²`,
    imagery: (date) => `Luftbild${date ? ` · ${date}` : ""}`,
  },
  it: {
    lawnMeasured: (sqft) => `Prato misurato: ${fmt(sqft, "it-IT")} ft²`,
    lawnEstimated: (sqft) => `Superficie del prato (stimata): ${fmt(sqft, "it-IT")} ft²`,
    lawnMinimum: (sqft) => `Prato calcolato con la fascia minima: ${fmt(sqft, "it-IT")} ft²`,
    roof: (sqft, pitch) =>
      `Tetto misurato da satellite: ${fmt(sqft, "it-IT")} ft²` + (pitch != null ? `, pendenza ${pitch}/12` : ""),
    gutters: (ft, ds) =>
      `Grondaie misurate da satellite: ${fmt(ft, "it-IT")} piedi` +
      (ds != null ? `, ${ds} ${Number(ds) === 1 ? "pluviale" : "pluviali"}` : ""),
    paving: (sqft) => `Superficie da pavimentare misurata: ${fmt(sqft, "it-IT")} ft²`,
    imagery: (date) => `Immagine aerea${date ? ` · ${date}` : ""}`,
  },
  // ── Chinese, added 2026-12-07 with Korean ─────────────────────────────────
  //
  // Between `it` and `ru`, which is where app/i18n/languages.js LANGUAGE_CODES
  // puts zh; this file's order is that list with the two cut out.
  //
  // This caption PRINTS — it sits under a measurement still on the client's
  // document — so the GB 2312 level 1 sweep is not optional here. Nothing in
  // this block fell outside it. Trade words are serviceContent.zh.js's:
  // 天沟 for the eavestrough, 雨水管 for the downspout, 坡度 for the pitch.
  //
  // Chinese marks no number, so `gutters` drops the en one/many branch on the
  // downspout count: 根 is the measure word at every value. The MEASURED /
  // ESTIMATED distinction the file header insists on is kept word for word —
  // 实测 for a real measurement, 估算 for arithmetic off a parcel.
  zh: {
    lawnMeasured: (sqft) => `草坪实测：${fmt(sqft, "zh-CN")} 平方英尺`,
    lawnEstimated: (sqft) => `草坪面积（估算）：${fmt(sqft, "zh-CN")} 平方英尺`,
    lawnMinimum: (sqft) => `草坪按最低价格区间计价：${fmt(sqft, "zh-CN")} 平方英尺`,
    roof: (sqft, pitch) =>
      `屋面卫星测量：${fmt(sqft, "zh-CN")} 平方英尺` + (pitch != null ? `，坡度 ${pitch}/12` : ""),
    gutters: (ft, ds) =>
      `天沟卫星测量：${fmt(ft, "zh-CN")} 英尺` + (ds != null ? `，雨水管 ${ds} 根` : ""),
    paving: (sqft) => `铺装面积实测：${fmt(sqft, "zh-CN")} 平方英尺`,
    imagery: (date) => `航拍影像${date ? ` · ${date}` : ""}`,
  },
  // ── Korean, added 2026-12-07 with Chinese ─────────────────────────────────
  //
  // Same slot reasoning as the Chinese block above, and the same reason the
  // font sweep matters: these captions print. Every syllable is inside the
  // bundled Noto Sans KR subset (KS X 1001).
  //
  // No inflecting postposition touches a placeholder. ${sqft}, ${ft}, ${ds}
  // and ${pitch} are all digits, so 은/는, 이/가, 을/를, 으로/로 are out of the
  // question here; each one is followed by a Korean noun (제곱피트, 피트, 개)
  // or by nothing. Korean marks no number either, so `gutters` collapses the
  // en one/many branch to a single 개.
  //
  // 실측 is a real measurement and 추정 an estimate, kept apart exactly as the
  // file header requires. Trade words are serviceContent.ko.js's: 홈통,
  // 선홈통, 지붕, 경사도.
  ko: {
    lawnMeasured: (sqft) => `잔디 실측: ${fmt(sqft, "ko-KR")} 제곱피트`,
    lawnEstimated: (sqft) => `잔디 면적(추정): ${fmt(sqft, "ko-KR")} 제곱피트`,
    lawnMinimum: (sqft) => `최저 구간으로 계산한 잔디: ${fmt(sqft, "ko-KR")} 제곱피트`,
    roof: (sqft, pitch) =>
      `지붕 위성 측량: ${fmt(sqft, "ko-KR")} 제곱피트` + (pitch != null ? `, 경사도 ${pitch}/12` : ""),
    gutters: (ft, ds) =>
      `홈통 위성 측량: ${fmt(ft, "ko-KR")} 피트` + (ds != null ? `, 선홈통 ${ds}개` : ""),
    paving: (sqft) => `포장 면적 실측: ${fmt(sqft, "ko-KR")} 제곱피트`,
    imagery: (date) => `항공 사진${date ? ` · ${date}` : ""}`,
  },
  ru: {
    lawnMeasured: (sqft) => `Газон замерен: ${fmt(sqft, "ru-RU")} кв. фут`,
    lawnEstimated: (sqft) => `Площадь газона (оценка): ${fmt(sqft, "ru-RU")} кв. фут`,
    lawnMinimum: (sqft) => `Газон по минимальному ценовому диапазону: ${fmt(sqft, "ru-RU")} кв. фут`,
    roof: (sqft, pitch) =>
      `Крыша замерена со спутника: ${fmt(sqft, "ru-RU")} кв. фут` + (pitch != null ? `, уклон ${pitch}/12` : ""),
    // Postposed count, like the Ukrainian line: "2 водосточные трубы" needs a
    // different ending from "5 водосточных труб", and the label form is right
    // at every value.
    gutters: (ft, ds) =>
      `Жёлоба замерены со спутника: ${fmt(ft, "ru-RU")} пог. фут` +
      (ds != null ? `, водосточных труб: ${ds}` : ""),
    paving: (sqft) => `Площадь мощения замерена: ${fmt(sqft, "ru-RU")} кв. фут`,
    imagery: (date) => `Аэроснимок${date ? ` · ${date}` : ""}`,
  },
};

function fmt(n, locale) {
  const v = Math.round(Number(n) || 0);
  try {
    return v.toLocaleString(locale);
  } catch {
    return String(v);
  }
}

/** The caption table for a language, falling back to English. */
export function measureDocCopy(language = "en") {
  const code = String(language || "en").toLowerCase().slice(0, 2);
  return Object.prototype.hasOwnProperty.call(COPY, code) ? COPY[code] : COPY.en;
}

export const MEASURE_DOC_COPY = COPY;
