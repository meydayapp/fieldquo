// lib/i18n/aiSummaryCopy.js
//
// The rule-based lines that sit BESIDE an AI summary.
//
// ── Why these are not generated ────────────────────────────────────────────
//
// lib/ai/expenseSummary.js computes its flags in code precisely so they cannot
// be wrong: the arithmetic happens in JavaScript and the model only writes
// prose around numbers it was handed. Asking the model to restate them in the
// reader's language would hand that arithmetic back to it, one sentence at a
// time, which is the trade that file's own comment refuses.
//
// So they are templates. Four of them, and the interpolated values are numbers
// and a category name the company typed — nothing here reorders a sentence
// around grammatical gender or plural class, which is what would make a table
// this shape a bad idea.
//
// ── Why they had to be translated at all ───────────────────────────────────
//
// The alternative was leaving them English under a Spanish summary, and
// AGENTS.md is explicit that half-translated reads as broken where fully
// untranslated reads as unsupported. Fixing the model's paragraph and leaving
// the bullets beneath it in English would have manufactured exactly that.
//
// The seven languages beyond English and French are DRAFTED, not reviewed by a
// speaker — the same standing as app/i18n/appMessages.js's APP_REVIEW_PENDING
// set, and recorded here for the same reason: so nobody later mistakes them
// for checked copy.

import { DEFAULT_LANGUAGE, isSupported } from "@/app/i18n/languages";

const COPY = {
  en: {
    runway: "At the current burn rate, cash on hand covers about {months} months.",
    share: "{category} alone is {pct}% of this month's tracked expenses.",
    rose: "Total expenses rose {pct}% vs last month.",
    fell: "Total expenses fell {pct}% vs last month.",
  },
  fr: {
    runway: "Au rythme de dépenses actuel, la trésorerie disponible couvre environ {months} mois.",
    share: "{category} représente à elle seule {pct} % des dépenses suivies ce mois-ci.",
    rose: "Les dépenses totales ont augmenté de {pct} % par rapport au mois dernier.",
    fell: "Les dépenses totales ont baissé de {pct} % par rapport au mois dernier.",
  },
  es: {
    runway: "Al ritmo de gasto actual, el efectivo disponible alcanza para unos {months} meses.",
    share: "{category} representa por sí sola el {pct} % de los gastos registrados este mes.",
    rose: "Los gastos totales subieron un {pct} % frente al mes pasado.",
    fell: "Los gastos totales bajaron un {pct} % frente al mes pasado.",
  },
  uk: {
    runway: "За поточного темпу витрат наявних коштів вистачить приблизно на {months} місяців.",
    share: "Лише на {category} припадає {pct} % облікованих витрат цього місяця.",
    rose: "Загальні витрати зросли на {pct} % порівняно з минулим місяцем.",
    fell: "Загальні витрати зменшилися на {pct} % порівняно з минулим місяцем.",
  },
  pa: {
    runway: "ਮੌਜੂਦਾ ਖਰਚ ਦੀ ਰਫ਼ਤਾਰ ਨਾਲ, ਹੱਥ ਵਿੱਚ ਮੌਜੂਦ ਨਕਦੀ ਤਕਰੀਬਨ {months} ਮਹੀਨੇ ਚੱਲੇਗੀ।",
    share: "ਇਕੱਲੇ {category} ਉੱਤੇ ਇਸ ਮਹੀਨੇ ਦੇ ਦਰਜ ਕੀਤੇ ਖਰਚਿਆਂ ਦਾ {pct} % ਹੈ।",
    rose: "ਪਿਛਲੇ ਮਹੀਨੇ ਦੇ ਮੁਕਾਬਲੇ ਕੁੱਲ ਖਰਚੇ {pct} % ਵਧੇ ਹਨ।",
    fell: "ਪਿਛਲੇ ਮਹੀਨੇ ਦੇ ਮੁਕਾਬਲੇ ਕੁੱਲ ਖਰਚੇ {pct} % ਘਟੇ ਹਨ।",
  },
  tl: {
    runway: "Sa kasalukuyang bilis ng paggastos, aabot ng humigit-kumulang {months} buwan ang perang nasa kamay mo.",
    share: "Ang {category} lang ay {pct} % na ng mga naitalang gastos ngayong buwan.",
    rose: "Tumaas ng {pct} % ang kabuuang gastos kumpara noong nakaraang buwan.",
    fell: "Bumaba ng {pct} % ang kabuuang gastos kumpara noong nakaraang buwan.",
  },
  de: {
    runway: "Beim derzeitigen Ausgabentempo reicht das vorhandene Geld noch etwa {months} Monate.",
    share: "Allein {category} macht {pct} % der in diesem Monat erfassten Ausgaben aus.",
    rose: "Die Gesamtausgaben sind gegenüber dem Vormonat um {pct} % gestiegen.",
    fell: "Die Gesamtausgaben sind gegenüber dem Vormonat um {pct} % gesunken.",
  },
  zh: {
    runway: "按目前的花钱速度，手上的现金大约还能撑 {months} 个月。",
    share: "光是{category}就占了本月已记录支出的 {pct} %。",
    rose: "总支出比上个月上涨了 {pct} %。",
    fell: "总支出比上个月下降了 {pct} %。",
  },
  // ── Korean, added 2026-12-07 with ko itself ──────────────────────────────
  //
  // No space before the percent sign, unlike the European blocks above and
  // unlike zh: Korean sets 61% closed up, and the spaced form reads as a
  // typesetting slip. Same reason there is no space before 개월.
  ko: {
    runway: "현재 지출 속도라면 보유 현금으로 약 {months}개월을 버틸 수 있습니다.",
    share: "{category} 한 항목만으로 이번 달 기록된 지출의 {pct}%를 차지합니다.",
    rose: "총지출이 지난달보다 {pct}% 늘었습니다.",
    fell: "총지출이 지난달보다 {pct}% 줄었습니다.",
  },
  it: {
    runway: "Al ritmo di spesa attuale, la liquidità disponibile copre circa {months} mesi.",
    share: "Solo {category} rappresenta il {pct} % delle spese registrate questo mese.",
    rose: "Le spese totali sono aumentate del {pct} % rispetto al mese scorso.",
    fell: "Le spese totali sono diminuite del {pct} % rispetto al mese scorso.",
  },
  // Two Russian agreement traps, both avoided rather than guessed at:
  // "{months} месяцев" is wrong at 1, 2 and 21, so the count carries the
  // invariant abbreviation "мес."; and «приходится на» would put the
  // company-typed {category} in the accusative, which a nominative category
  // name cannot be bent into here — so it sits quoted after a declined noun
  // and stays exactly as the company typed it.
  ru: {
    runway: "При текущем темпе расходов имеющихся денег хватит примерно на {months} мес.",
    share: "На одну только категорию «{category}» приходится {pct} % учтённых расходов за этот месяц.",
    rose: "Общие расходы выросли на {pct} % по сравнению с прошлым месяцем.",
    fell: "Общие расходы снизились на {pct} % по сравнению с прошлым месяцем.",
  },
};

export const EXPENSE_FLAG_KEYS = Object.keys(COPY.en);
export const EXPENSE_FLAG_LANGUAGES = Object.keys(COPY);

/**
 * One flag line, in one language.
 *
 * Falls back to English per-KEY rather than per-language, so a table that
 * gains a fifth flag tomorrow degrades to one English sentence rather than to
 * a whole English list.
 */
export function expenseFlag(language, key, values = {}) {
  const code = isSupported(language) ? String(language).toLowerCase() : DEFAULT_LANGUAGE;
  const template = COPY[code]?.[key] ?? COPY[DEFAULT_LANGUAGE][key];
  if (!template) return "";
  return template.replace(/\{(\w+)\}/g, (match, name) =>
    values[name] === undefined || values[name] === null ? match : String(values[name]),
  );
}

/**
 * @param facts  [{ key, values }] as computed by the caller, in order
 * @returns the same list rendered in `language`
 */
export function expenseFlagLines(language, facts = []) {
  return facts.map((f) => expenseFlag(language, f.key, f.values)).filter(Boolean);
}
