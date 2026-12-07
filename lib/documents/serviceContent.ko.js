// lib/documents/serviceContent.ko.js
//
// What a quote SAYS about each trade — in Korean.
//
// ── Why a parallel file, and not translation at send time ───────────────────
//
// A document keeps the language it was created in (AGENTS.md non-negotiable
// #6). The prose here is not stored on the quote; resolveServiceContent picks
// it at render time from a STATIC catalogue keyed by the quote's own fixed
// `language`, so a Korean quote renders the same Korean sentences on the day
// it is signed and on every day after. Nothing is machine-translated at send
// time, and a viewer's browser language changes nothing.
//
// The register is a Korean-speaking contractor writing to a homeowner:
// 고객님 throughout, the polite -습니다 form, and trade words a painter or a
// cabinet maker would actually say (밑칠, 마감칠, 뿜칠, 연마, 홈통, 선홈통,
// 걸이, 처마널, 열저항값, 낙엽 거름망). The vocabulary already established in
// app/i18n/industries/ko.js is reused rather than re-coined — 지붕 for a roof,
// 경사도 for pitch, 기존 지붕 철거 for a tear-off, 작업 범위 for scope,
// 견적서 for the quote itself, 캐비닛 for a cabinet.
//
// Same rules as the English: nothing states a warranty term, a price, a cure
// time, a brand or a number of days that the English does not already carry.
// Anything specific stays a [placeholder] — in Korean, still in square
// brackets and under the 80-character matcher limit, because the resolver
// withholds a line with a bracket left in it whatever language it is in.
// Text fields only: `accent` and `variantOn` ride through from the English.
//
// ── The PDF font subset, and what it did NOT cost ──────────────────────────
//
// The PDF bundles a Noto Sans KR subset covering KS X 1001 — 2,350 of
// Hangul's 11,172 syllables. A syllable outside that set is a blank rectangle
// on a homeowner's quote, which is worse than a plainer word, so every string
// here was swept against the shipped font's own cmap before it went in.
//
// Unlike the Chinese catalogue, which lost three natural trade terms to GB
// 2312 level 1, nothing here had to be reworded: KS X 1001 covers all of the
// vocabulary above, and the stair parts (디딤판, 챌판, 난간 동자, 엄지기둥,
// 손스침), 서까래 (rafter), 후레싱 (flashing) and 라돈 (radon) with it. That
// last one is worth recording next to the Chinese file: 氡 is outside GB 2312
// level 1, so zh had to describe radon as "a radioactive gas"; the Korean
// says 라돈 검사 plainly, which is what a homeowner reads as the name of a
// test that is NOT in this price.
//
// Deliberate rather than forced: 골 for a roof valley, never 홈통 — 홈통 is
// the eavestrough throughout this file, and a roofing quote that used one
// word for both would read as though the gutters were part of the roof scope,
// which is exactly the boundary the roofing paragraph exists to draw.
// 처마널 (fascia) and 처마 밑판 (soffit) are kept apart for the same reason,
// and 처마널 carries its own glossary entry under gutter_services, which is
// the trade where a client disputes it.
//
// Timelines are written Korean-style (1~2일, 영업일 기준 3~5일) rather than
// with the English en dash, because a range written 1–2 reads as a subtraction
// to a Korean reader and these print beside a step on a client's quote.
//
// Not reviewed by a native speaker. The syllable coverage is verified
// mechanically against the shipped font's cmap; the wording is not.

const PREP_APPLY_FINISH = [
  {
    title: "현장 확인과 합의",
    body: "현장에서 고객님과 작업 범위를 확인하고, 마감과 색상을 정하며, 남은 궁금한 점은 착공 전에 모두 정리합니다.",
  },
  {
    title: "보양과 바탕 처리",
    body: "가구는 옮기거나 덮고, 주변 표면은 보양하며, 오래가는 결과를 위해 모든 면을 청소하고 바탕을 정리합니다.",
  },
  {
    title: "보수와 밑칠",
    body: "흠집은 메우고 갈아낸 뒤, 부착력과 은폐력이 필요한 곳에 밑칠을 합니다.",
  },
  {
    title: "도장 시공",
    body: "마감재는 충분한 도막으로 시공하며, 도막 사이에는 제품이 실제로 요구하는 건조 시간을 둡니다.",
  },
  {
    title: "청소와 최종 확인",
    body: "보양재를 걷어내고 현장을 깨끗이 정리한 뒤, 완료로 보기 전에 고객님과 함께 한 번 둘러봅니다.",
  },
];

const CABINET_REFINISH_WORKFLOW = [
  {
    title: "주방 준비와 보양",
    body: "보양과 차단막을 먼저 설치합니다 — 바닥, 상판, 가전, 그리고 집 안 다른 공간으로 이어지는 출입구까지 — 먼지와 도료 분진이 작업 중인 공간 안에만 머물도록 합니다.",
  },
  {
    title: "탈거와 번호 표시",
    body: "문짝, 서랍 전면판, 하드웨어를 모두 떼어내고, 모든 부재에 번호를 붙여 원래 있던 자리로 그대로 돌아가게 합니다.",
  },
  {
    title: "세척과 연마",
    body: "모든 면을 기름기부터 제거한 뒤 연마합니다. 주방 기름때나 공장 광택 도막 위에 뿜칠한 마감은 결국 벗겨지는 마감이므로, 이 단계는 줄여서는 안 되는 단계입니다.",
  },
  {
    title: "밑칠과 미세 연마",
    body: "밑칠로 얼룩이 배어 나오는 것을 막고 마감칠이 붙잡을 바탕을 만들며, 도막 사이에 미세 연마를 넣어 앞 도막이 일으킨 결을 다시 잡아 줍니다.",
  },
  {
    title: "마감칠, 검사, 손보기",
    body: "마감칠을 충분한 도막으로 뿜칠한 뒤 밝은 조명에서 검사하고 손봐 두고 나서야 부재를 다시 답니다.",
  },
  {
    title: "재설치, 청소, 최종 확인",
    body: "문짝과 전면판은 각자 원래 있던 자리에 다시 달고, 하드웨어를 복원하고 문을 다시 맞춘 뒤, 공간을 청소하고 고객님과 함께 한 번 둘러봅니다.",
  },
];

const CABINET_REFACE_WORKFLOW = [
  {
    title: "실측과 사양 확정",
    body: "모든 개구부를 현장에서 실측하고, 문짝 스타일과 색상, 마감을 주문 전에 고객님과 확정합니다. 문짝은 그 치수에 맞추어 제작되며, 제작 뒤에는 치수를 바꿀 수 없습니다.",
  },
  {
    title: "주문과 제작",
    body: "문짝, 서랍 전면판, 그리고 캐비닛 몸통 전면에 쓸 같은 소재를 확정된 치수와 마감으로 제작합니다.",
  },
  {
    title: "탈거",
    body: "기존 문짝과 서랍 전면판, 하드웨어를 떼어내 반출합니다.",
  },
  {
    title: "몸통 전면 바탕 처리와 마감",
    body: "캐비닛 몸통의 바깥쪽 보이는 면을 청소하고 바탕을 정리한 뒤 새 전면판과 같은 마감으로 처리하여, 남기는 부분과 교체하는 부분이 하나의 주방으로 읽히게 합니다.",
  },
  {
    title: "설치와 조정",
    body: "경첩을 달고, 고객님이 정한 위치에 손잡이 구멍을 뚫으며, 모든 문과 서랍을 틈이 고르도록 맞춥니다.",
  },
  {
    title: "청소와 최종 확인",
    body: "공간을 청소하고, 최종 확인을 받기 전에 고객님과 함께 한 번 둘러봅니다.",
  },
];

const SHELL_SEQUENCE = [
  {
    title: "도면 검토",
    body: "건축 도면과 구조 도면은 고객님이 제공합니다. 저희는 골조 요구 사항을 검토하고, 철골 보나 기둥이 필요한지 확인하며, 현장 진입 문제가 공사 지연으로 번지기 전에 먼저 알려 드립니다.",
    timeline: "1~2일",
  },
  {
    title: "현장 방문",
    body: "현장을 둘러보며 진입 경로, 자재 적치 공간, 그리고 그 현장만의 조건을 확인합니다 — 좁은 부지에 자재를 어떻게 들이는지까지 함께 봅니다.",
    timeline: "1~2시간",
  },
  {
    title: "상세 견적",
    body: "항목별 금액과 함께 작업 범위와 일정을 문서로 적습니다. 나중에 갑자기 나타나는 것은 없습니다.",
    timeline: "영업일 기준 3~5일",
  },
  {
    title: "골조 공사",
    body: "기초가 준비되고 검사를 통과하면 바닥, 벽, 지붕 골조를 세우고 전기와 배관, 기구를 위한 보강목을 넣습니다. 구조는 설비 배관 작업을 바로 시작할 수 있는 상태로 넘깁니다.",
    timeline: "2~4주",
  },
  {
    title: "단열 공사",
    body: "설비와 전기 배관 작업이 검사를 마친 뒤 지정된 단열재를 시공합니다 — 뿜칠 폼, 매트, 또는 두 가지를 함께 쓰며, 도면과 에너지 기준에 맞춥니다.",
    timeline: "3~7일",
  },
  {
    title: "석고보드 공사",
    body: "보드를 붙이고 테이핑하여 레벨 4로, 지정된 곳은 레벨 5로 마감합니다. 벽은 밑칠과 도장을 바로 할 수 있는 상태로 넘기고, 저희 작업 구역은 깨끗이 정리합니다.",
    timeline: "1~2주",
  },
];

const MEASURE_SUPPLY_INSTALL = [
  {
    title: "상담과 자재 선정",
    body: "작업 범위와 자재, 마감을 고객님과 확정하고, 주문 전에 남은 궁금한 점을 정리합니다.",
  },
  {
    title: "실측",
    body: "현장에서 정확히 실측하여, 추정치가 아니라 고객님의 공간에 맞게 자재를 재단합니다.",
  },
  {
    title: "주문과 가공",
    body: "확정된 치수에 맞추어 자재를 주문하고 가공합니다.",
  },
  {
    title: "철거와 준비",
    body: "작업 범위에 들어 있는 기존 자재를 철거하고 반출한 뒤, 설치할 수 있도록 현장을 정리합니다.",
  },
  {
    title: "설치와 최종 확인",
    body: "설치하고 수평을 잡고 실링한 뒤 청소하며, 이어서 고객님과 함께 한 번 둘러봅니다.",
  },
];

const ASSESS_REPAIR_TEST = [
  {
    title: "현장 진단",
    body: "현장에서 문제를 진단하고, 인력이나 부품을 투입하기 전에 무엇이 필요한지 확정합니다.",
  },
  {
    title: "확인",
    body: "실제 작업이 견적과 달라지면 진행하기 전에 고객님께 알려 드립니다 — 끝난 뒤 청구서에서 알리지 않습니다.",
  },
  {
    title: "작업",
    body: "법규에 맞추어, 이 견적서에 적힌 부품과 공법으로 시공합니다.",
  },
  {
    title: "시험",
    body: "철수하기 전에 모든 부분을 정상 운전 조건에서 시험합니다.",
  },
  {
    title: "청소와 인계",
    body: "현장은 저희가 왔을 때의 상태로 두고, 무엇을 했는지와 앞으로 살펴야 할 점을 설명해 드립니다.",
  },
];

const VISIT_SERVICE_VERIFY = [
  {
    title: "확인",
    body: "출입 방법과 시간, 그리고 특별히 신경 써 주기를 바라시는 부분을 확인합니다.",
  },
  {
    title: "준비",
    body: "시작하기 전에 작업 구역을 정리하고 보호가 필요한 것은 모두 덮습니다.",
  },
  {
    title: "작업",
    body: "이 견적서에 적힌 범위대로 시공하며, 달리 적혀 있지 않으면 저희 장비와 자재를 사용합니다.",
  },
  {
    title: "검사",
    body: "떠나기 전에 작업을 점검하고, 기준에 못 미치는 곳은 그 자리에서 바로잡습니다.",
  },
];

const INSPECT_REPORT_REVIEW = [
  {
    title: "예약과 출입 준비",
    body: "대상 주택과 시간, 출입 방법을 확인합니다. 고객님이 함께하셔도 좋습니다 — 대부분의 고객은 현장에 계실 때 점검에서 얻는 것이 더 많습니다.",
  },
  {
    title: "현장 점검",
    body: "위에 적힌, 쉽게 접근할 수 있는 구역과 설비를 눈으로 점검합니다. 비파괴 방식입니다: 어떤 부재도 분해하지 않고, 마감된 면을 열지 않으며, 보관된 물건도 옮기지 않습니다.",
  },
  {
    title: "현장에서의 소견",
    body: "떠나기 전에 확인한 내용을 고객님과 함께 짚어 드리므로, 중요한 사항은 직접 들으시고 그 자리에서 물어보실 수 있습니다.",
  },
  {
    title: "서면 보고서",
    body: "중요한 발견마다 사진과 함께, 그것이 무엇을 뜻하는지와 어떻게 하시기를 권하는지 적은 서면 보고서를 드립니다.",
  },
  {
    title: "이후의 질문",
    body: "보고서는 자리 잡고 읽으실 때 질문을 남깁니다. 저희는 함께 짚어 드릴 수 있도록 계속 연락이 닿습니다.",
  },
];

const PLAN_BUILD_HANDOVER = [
  {
    title: "범위와 일정",
    body: "전체 작업 범위를 확정하고 공종 순서를 잡은 뒤, 착공일과 예상 공기를 고객님과 합의합니다.",
  },
  {
    title: "인허가와 준비",
    body: "필요한 허가와 검사를 처리하고, 현장을 준비하고 보양합니다.",
  },
  {
    title: "철거와 배관 작업",
    body: "기존 자재를 철거하고, 구조와 전기, 배관을 검사받을 수 있는 상태까지 진행합니다.",
  },
  {
    title: "마감 공사",
    body: "위에서 합의한 사양대로 표면과 기구, 마감재를 시공합니다.",
  },
  {
    title: "검사와 인계",
    body: "최종 검사, 미비 사항 정리, 현장 청소, 그리고 고객님과 함께 둘러보기까지 진행합니다.",
  },
];

// The closing sentence every door variant repeats, as the English does: a
// client reading only their own variant still has to be told what happens to
// the boxes and the old doors.
const REFACE_TAIL =
  "캐비닛 몸통의 바깥쪽 보이는 면은 같은 마감으로 맞추고, 경첩은 저희가 공급하고 설치하고 조정하며, 손잡이 구멍은 고객님이 정한 위치에 뚫고, 기존 문짝과 전면판은 저희가 반출합니다.";

const REFACE_DESCRIPTION =
  "저희는 문짝과 서랍 전면판을 교체하고 캐비닛 몸통의 바깥쪽 보이는 면을 같은 마감으로 맞추므로, 주방은 지금의 배치와 지금의 몸통을 그대로 유지합니다. 위에 금액이 적힌 문짝 스타일이 바로 제작되는 스타일입니다. 경첩은 저희가 공급하고 설치하고 조정하며, 손잡이 구멍은 고객님이 정한 위치에 뚫고, 기존 문짝과 전면판은 저희가 반출합니다. 위에 그렇게 적힌 항목이 없으면 캐비닛 내부는 다시 마감하지 않습니다.";

const REFACE_DOOR_VARIANTS = {
  thermofoil:
    "이 견적서의 문짝과 서랍 전면판은 써모포일입니다: MDF 심재를 열성형 비닐 시트로 감싸, 고객님이 고른 색상으로 공장에서 마감한 제품입니다. 완성된 상태로 들어오므로 현장에서 연마하거나 밑칠하거나 뿜칠하지 않으며, 색상은 문짝을 교체하지 않는 한 나중에 바꿀 수 없습니다. " +
    REFACE_TAIL,
  painted_mdf:
    "이 견적서의 문짝과 서랍 전면판은 도장 MDF입니다: 가공한 MDF 문짝에 고객님이 고른 색상을 뿜칠한 제품입니다. MDF에는 도막 위로 배어 나올 나뭇결이 없고, 바로 그 점이 고르고 이음매 없는 도장 마감을 가능하게 하며, 나중에 다시 칠할 수도 있습니다. " +
    REFACE_TAIL,
  red_oak:
    "이 견적서의 문짝과 서랍 전면판은 원목 레드오크입니다: 결이 열려 있고 뚜렷하여 마감 위로 그대로 드러나는 천연 목재 문짝이므로, 똑같이 생긴 문짝은 하나도 없습니다. 목재는 계절에 따라 움직이며, 가로재와 세로재가 만나는 자리에 가는 선이 벌어졌다 닫혔다 하는 것은 결함이 아니라 정상입니다. " +
    REFACE_TAIL,
  white_oak:
    "이 견적서의 문짝과 서랍 전면판은 원목 화이트오크입니다: 결이 레드오크보다 촘촘하고 곧으며 마감 위로 그대로 드러나는 천연 목재 문짝이므로, 똑같이 생긴 문짝은 하나도 없습니다. 목재는 계절에 따라 움직이며, 가로재와 세로재가 만나는 자리에 가는 선이 벌어졌다 닫혔다 하는 것은 결함이 아니라 정상입니다. " +
    REFACE_TAIL,
};

// Each ends by naming what is NOT in it, as the English does: the commonest
// gutter dispute is a client who thought the fascia, the roof or the second
// elevation was included.
const GUTTER_WORK_VARIANTS = {
  cleaning:
    "저희는 고객님이 쓰고 계신 홈통과 선홈통을 비워 내고, 물을 흘려 배수가 되는지 확인하며, 비어 있는 동안 구간 전체를 점검합니다 — 걸이, 이음매, 접합부, 그리고 그 뒤의 처마널까지 — 그러면서 발견한 작은 하자는 그 자리에서 실링합니다. 여기에 금액이 적힌 것은 위에 열거된 작업입니다. 한 구간을 교체하거나 물매를 다시 잡거나 썩은 처마널을 고치는 일은 별개의 작업이며, 금액이 적혀 있는 경우에만 포함됩니다.",
  install:
    "저희는 위에 금액이 적힌 구간에 새 홈통을 공급하고 설치합니다. 현장에서 고객님 처마널 길이에 맞추어 성형하고, 물이 배수구로 흐르도록 물매를 잡아 답니다. 위에 열거된 선홈통은 고객님이 물을 보내고 싶은 자리까지 내려 줍니다. 설치되는 것은 위에 금액이 적힌 구간과 선홈통뿐입니다 — 낙엽 거름망, 열선, 처마 밑판, 처마널, 지붕 작업은 모두 별개 항목이며, 금액이 적혀 있는 경우에만 포함됩니다.",
  replacement:
    "저희는 쓰고 계신 홈통을 떼어 내 반출하고, 위에 금액이 적힌 구간에 새 홈통을 답니다. 현장에서 성형하여 물이 배수구로 흐르도록 물매를 잡고, 위에 열거된 선홈통을 함께 설치합니다. 기존 홈통의 철거와 폐기는 고객님이 여기서 지불하시는 비용에 들어 있습니다 — 피트당 단가 안에 들어 있거나, 별도의 항목으로 적혀 있습니다. 옛 홈통을 떼어 낸 뒤 처마널이 썩은 것이 드러나면 사진과 함께 알려 드리고, 손대기 전에 먼저 금액을 제시합니다. 교체되는 것은 위에 금액이 적힌 구간과 선홈통뿐입니다.",
  repair:
    "저희는 위에 열거된 하자를 수리합니다 — 이음매와 접합부를 다시 실링하고, 걸이를 다시 고정하며, 짧은 구간의 물매를 다시 잡아 물이 고이지 않고 흐르게 합니다 — 그리고 떠나기 전에 수리한 구간에 물을 흘려, 물이 흐르는 것을 직접 보실 수 있게 합니다. 이 견적서의 수리는 구간 단위로 금액을 매깁니다. 한 구간을 통째로 교체하거나 계통 전체의 물매를 다시 잡거나 썩은 처마널을 고치는 일은 별개의 작업이며, 금액이 적혀 있는 경우에만 포함됩니다.",
  guard_only:
    "저희는 위에 금액이 적힌 낙엽 거름망을 위에 열거된 구간에 설치합니다. 거름망은 깨끗한 홈통 위에 올라가야 하며, 그렇지 않으면 아래에 쌓인 것을 가두기만 합니다. 그래서 깨끗하지 않은 구간은 먼저 청소합니다 — 그 청소는 별개의 작업이며, 금액이 적혀 있는 경우에만 포함됩니다. 거름망이 설치되는 것은 위에 금액이 적힌 구간뿐이고, 선홈통과 지붕, 그리고 홈통 위쪽의 모든 것은 같은 조건으로 별개 항목입니다.",
};

export const GENERIC_KO = {
  included: [
    "위에 설명된 작업을 완료하는 데 필요한 모든 인력과 장비",
    "현장에 있는 동안 주변 표면과 마감재에 대한 보양",
    "완료 시 저희가 발생시킨 폐기물의 청소와 반출",
    "작업을 최종 확인하기 전에 고객님과 함께 둘러보기",
  ],
  steps: VISIT_SERVICE_VERIFY,
};

export const CONTENT_KO = {
  // ── Coatings and finishes ────────────────────────────────────────────────
  interior_painting: {
    description:
      "저희는 위에 금액이 적힌 방과 면을 도장합니다. 가구는 옮기거나 덮고 바닥은 보양하며, 못 자국과 균열은 메우고 틈은 코킹하며, 필요한 곳은 연마하고 밑칠한 뒤 마감 도막을 올립니다. 도장되는 것은 위에 열거된 면뿐입니다 — 천장, 몰딩, 문, 붙박이장 내부는 별개 항목이며, 금액이 적혀 있는 경우에만 포함됩니다.",
    included: [
      "집 전체에서 가구를 옮기거나 덮고 바닥을 보양",
      "못 자국과 균열 메움, 거친 부분 연마, 틈 코킹",
      "색상 변경, 보수 부위, 노출된 바탕면에 필요한 밑칠",
      "위에 열거된 모든 면에 고급 도료를 충분한 도막으로 시공",
      "몰딩과 모서리, 세부는 테이프 선이 아니라 붓으로 잘라 넣기",
      "콘센트 커버와 하드웨어 탈거 후 재설치",
    ],
    steps: PREP_APPLY_FINISH,
  },
  exterior_painting: {
    description:
      "저희는 위에 금액이 적힌 외부 면을 세척하고 충분히 말린 뒤, 들뜨고 벗겨진 도막을 긁어내고 거친 부분을 연마하며, 벌어진 접합부와 이음매를 코킹하고, 노출된 부위와 보수한 부위에 밑칠한 다음 마감 도막을 올립니다. 도장되는 것은 위에 열거된 면뿐입니다 — 몰딩, 처마 밑판, 처마널, 문, 덧문은 별개 항목이며, 금액이 적혀 있는 경우에만 포함됩니다.",
    included: [
      "도장 전에 표면을 세척하고 충분히 건조",
      "들뜨고 벗겨진 도막 긁어내기, 거친 부분 연마",
      "접합부와 이음매, 틈 코킹, 표면의 작은 손상 보수",
      "노출된 부위와 보수 부위에 외부용 밑칠",
      "위에 열거된 모든 면에 외부용 도료를 충분한 도막으로 시공",
      "현장의 보양재와 바닥 보호포, 폐기물 모두 반출",
    ],
    steps: PREP_APPLY_FINISH,
  },
  cabinet_refinishing: {
    description:
      "저희는 이미 쓰고 계신 캐비닛을 다시 마감합니다. 문짝과 서랍 전면판, 그리고 몸통의 바깥쪽 보이는 면을 기름기 제거하고 연마하고 밑칠한 뒤, 고객님이 고른 색상과 광택도로 새 마감을 뿜칠합니다. 교체되는 것은 없습니다: 몸통과 배치, 문짝 스타일은 지금 그대로 두며, 위에 그렇게 적힌 항목이 없으면 캐비닛 내부는 다시 마감하지 않습니다.",
    included: [
      "주문 전에 색상과 광택도를 고객님과 확정",
      "먼지와 도료 분진이 그 공간 안에만 머물도록 주방을 보양하고 차단",
      "문짝과 서랍 전면판, 하드웨어의 탈거와 번호 표시, 재설치",
      "모든 면의 기름기 제거와 연마, 부착력 확보를 위한 바탕 처리",
      "얼룩이 배어 나오는 것을 막고 마감칠이 붙잡을 바탕이 되도록 밑칠",
      "모든 문짝과 서랍 전면판의 양면에 마감칠 뿜칠",
      "캐비닛 몸통 바깥면을 같은 마감으로 처리",
      "하드웨어 재설치와 문 재조정, 그리고 고객님과 함께 둘러보기",
      "밑칠: [몇 번 칠하는지, 어떤 밑칠재를 쓰는지]",
      "마감칠: [몇 번 칠하는지, 어떤 제품인지, 경화제를 쓴다면 배합비]",
      "박리 방지 보증: [보증 기간과 보증 범위]",
      "현장 작업 기간: [착공부터 최종 확인까지 며칠]",
    ],
    steps: CABINET_REFINISH_WORKFLOW,
  },
  cabinet_refacing: {
    description: REFACE_DESCRIPTION,
    variantLabel: "문짝 소재",
    variants: REFACE_DOOR_VARIANTS,
    included: [
      "주문 전에 문짝 스타일과 색상, 마감을 고객님과 확정",
      "모든 개구부를 현장 실측하여 문짝을 고객님 주방에 맞추어 제작",
      "그 치수에 맞춘 새 문짝과 서랍 전면판",
      "캐비닛 몸통 바깥면을 새 전면판과 같은 마감으로 처리",
      "문이 수평으로 앉도록 경첩 공급과 설치, 조정",
      "고객님이 정한 위치에 손잡이 구멍 뚫기",
      "기존 문짝과 전면판, 하드웨어 탈거 및 반출",
      "인계 시 문과 서랍 조정, 그리고 함께 둘러보기",
      "문짝 구조와 마감: [공급처와 지정하시는 마감]",
      "문짝과 마감에 대한 보증: [보증 기간과 보증 범위]",
      "주문부터 설치까지 보통 걸리는 기간: [납기]",
    ],
    steps: CABINET_REFACE_WORKFLOW,
  },
  stairs: {
    description:
      "저희는 계단을 지금 있는 그대로 다시 마감합니다. 주변 벽과 난간 동자, 바닥을 보양하고, 위에 금액이 적힌 부재를 원목이 드러날 때까지 연마하며, 찍힘과 틈을 메우고, 색상을 고르신 경우 착색한 뒤, 도막 사이에 가벼운 연마를 넣어 보호 도막을 올립니다. 다시 마감되는 것은 위에 열거된 부재뿐입니다 — 디딤판, 챌판, 난간 동자, 엄지기둥, 손스침, 참은 별개 항목입니다. 부재를 다시 마감하지 않고 교체하는 일은 별개의 작업입니다.",
    included: [
      "주변 벽과 난간 동자, 바닥 보양",
      "디딤판과 각 부재를 마감할 수 있는 상태까지 연마",
      "틈과 찍힘, 결함 메움",
      "정리된 모든 면에 고르게 착색",
      "보호 도막을 도막 사이 가벼운 연마와 함께 시공",
      "인계 시 관리와 건조에 대한 안내",
    ],
    steps: PREP_APPLY_FINISH,
  },
  flooring: {
    description:
      "저희는 위에 금액이 적힌 구역에서 이미 깔려 있는 원목 바닥을 다시 마감합니다. 들뜬 마루널을 먼저 고정한 뒤, 거친 것부터 고운 것까지 단계별로 연마하여 옛 마감을 걷어 내고 바닥을 고르게 만들며, 구멍과 틈을 메우고, 색상을 고르신 경우 착색한 뒤, 도막 사이에 가벼운 연마를 넣어 보호 도막을 올립니다. 연마로 되살릴 수 없을 만큼 손상된 마루널은 교체 작업이며 별도로 금액을 매깁니다.",
    included: [
      "필요한 만큼 가구를 옮기고 주변 구역 보양",
      "들뜬 마루널 고정, 연마 전 바닥 전체 점검",
      "옛 마감을 걷어 내고 바닥을 고르게 하는 단계별 연마",
      "마지막 연마 전에 못 구멍과 틈 메움",
      "색상을 고르신 경우 고르게 착색",
      "도막 사이 가벼운 연마와 함께 보호 도막 시공",
    ],
    steps: PREP_APPLY_FINISH,
  },
  flooring_install: { steps: MEASURE_SUPPLY_INSTALL },
  countertop: {
    description:
      "저희는 현장에서 고객님 캐비닛에 맞추어 본을 뜨고, 위에 금액이 적힌 자재로 그 치수에 맞추어 상판을 가공하며, 기존 상판을 철거하고 폐기한 뒤 새 상판을 설치하고 수평을 잡고 이음매를 맞춥니다. 위에 열거된 타공과 모서리 가공이 제작되는 내용입니다 — 열거되지 않은 것은 가공하지 않습니다. 배관과 전기, 가스의 분리와 재연결은 별개의 작업이며, 요청하신 경우에만 위에 나타납니다.",
    included: [
      "위에 적힌 사양대로 자재 공급",
      "실제 캐비닛에 맞도록 현장에서 본뜨기",
      "기존 상판 철거 및 폐기",
      "모서리 가공과 열거된 타공을 포함한 가공",
      "설치와 수평 조정, 이음매 맞춤",
      "접합부와 이음매, 둘레 실링",
    ],
    steps: MEASURE_SUPPLY_INSTALL,
  },
  tiling: { steps: MEASURE_SUPPLY_INSTALL },
  drywall: {
    description:
      "저희는 위에 금액이 적힌 석고보드 작업을 합니다 — 각 항목에 적힌 대로 보수하거나 교체하거나 보드면을 마감하고, 위에 그렇게 적힌 항목이 있으면 주변 질감에 맞춥니다 — 그리고 저희 작업 구역을 깨끗이 정리합니다. 밑칠과 도장, 그리고 벽 뒤에서 발견되는 것은 별개의 작업이며, 위에 그렇게 적힌 항목이 있는 경우에만 포함됩니다.",
    steps: SHELL_SEQUENCE,
  },
  drywall_install: {
    description:
      "저희는 위에 금액이 적힌 석고보드를 붙이고, 이음매와 나사 자국을 이 견적서에 적힌 마감 레벨까지 테이핑하고 마감한 뒤, 저희 작업 구역을 깨끗이 정리합니다. 보드 뒤의 골조와 단열, 배선과 배관, 그리고 그다음에 오는 밑칠과 도장은 별개의 작업이며, 위에 그렇게 적힌 항목이 있는 경우에만 포함됩니다.",
    steps: SHELL_SEQUENCE,
  },

  // ── Mechanical and electrical ────────────────────────────────────────────
  plumbing: { steps: ASSESS_REPAIR_TEST },
  electrical: { steps: ASSESS_REPAIR_TEST },
  hvac_install: { steps: MEASURE_SUPPLY_INSTALL },
  hvac_repair: { steps: ASSESS_REPAIR_TEST },
  appliance_repair: { steps: ASSESS_REPAIR_TEST },
  garage_door: {
    description:
      "저희는 위에 금액이 적힌 문을 공급하고 설치하며, 문이 움직이는 데 필요한 레일과 스프링, 케이블과 하드웨어까지 함께 설치하고, 떠나기 전에 문의 균형을 잡고 전동으로 여러 번 여닫아 봅니다. 마감 캡과 몰딩은 별개 항목이며, 금액이 적혀 있는 경우에만 포함됩니다. 전기 공사와 새 개폐기, 그리고 개구부 크기나 개구부 골조의 변경은 별개의 작업이며, 위에 그렇게 적힌 항목이 없으면 포함되지 않습니다.",
    steps: ASSESS_REPAIR_TEST,
  },
  locksmith: { steps: ASSESS_REPAIR_TEST },
  well_water: { steps: ASSESS_REPAIR_TEST },
  elevator_services: { steps: ASSESS_REPAIR_TEST },
  mechanical_contracting: { steps: ASSESS_REPAIR_TEST },
  installation_services: { steps: MEASURE_SUPPLY_INSTALL },

  // ── Structure and envelope ───────────────────────────────────────────────
  roofing_service: {
    description:
      "저희는 기존 지붕 마감재를 지붕 바탕판이 드러날 때까지 걷어 내고, 그 아래 판재를 점검한 다음, 그 위에 새 지붕을 올립니다: 방수 시트, 벽이 만나는 자리와 굴뚝, 골, 환기구마다 들어가는 후레싱, 위에 금액이 적힌 마감재, 그리고 지붕이 마르기 위해 필요한 용마루 배기와 처마 급기까지 시공합니다. 걷어 낸 자재는 현장 밖으로 반출하고, 떠나기 전에 마당에서 못을 쓸어 담습니다. 여기에 금액이 적힌 것은 위에 열거된 지붕면입니다 — 처마 밑판, 처마널, 홈통, 단열, 구조 보수는 별개의 작업이며, 금액이 적혀 있는 경우에만 나타납니다.",
    included: [
      "기존 자재 철거와 현장 밖 반출",
      "지붕 바탕판 점검, 손상된 부위는 교체 전에 먼저 알림",
      "필요에 따른 방수 시트와 후레싱, 환기 시공",
      "제조사 사양에 맞춘 새 지붕 시공",
      "마당 정리, 못과 폐기물 쓸어 담기",
    ],
    steps: MEASURE_SUPPLY_INSTALL,
    mayChange: [
      {
        title: "예상보다 층이 많을 때",
        body: "이 견적서는 저희가 보거나 찔러서 확인할 수 있었던 층수를 기준으로 금액을 매긴 것입니다. 아래에 두 번째, 세 번째 층이 더 있으면 철거 시간과 폐기 비용이 늘어나며, 계속 진행하기 전에 알려 드립니다.",
      },
      {
        title: "지붕 바탕판의 실제 상태",
        body: "옛 지붕을 걷어 내기 전에는 그 아래 판재를 점검할 수 없습니다. 멀쩡한 바탕판은 견적대로 그 위에 시공하고, 썩은 부분은 이 견적서의 장당 단가로 교체하며, 수량을 세어 보여 드립니다.",
      },
      {
        title: "날씨",
        body: "열어 둔 지붕을 그대로 두고 밤을 넘기지는 않습니다. 비가 오는 한 주는 완료일을 미룰 뿐 다른 것은 바꾸지 않습니다 — 비가 왔다고 금액이 달라지지는 않습니다.",
      },
    ],
    glossary: [
      {
        term: "스퀘어(지붕 면적 단위)",
        body: "지붕 면적 100제곱피트입니다. 업계 전체가 이 단위로 주문하고 금액을 매깁니다 — 2,400제곱피트 지붕은 24스퀘어입니다.",
      },
      {
        term: "경사도",
        body: "지붕의 기울기이며, 수평 12인치마다 몇 인치 올라가는지로 적습니다. 수평 12인치에 6인치 올라가는 지붕이 6/12입니다. 경사진 지붕은 그것이 덮는 땅보다 면적이 넓고, 가파를수록 작업이 느려집니다.",
      },
      {
        term: "지붕 바탕판(구조 합판)",
        body: "서까래 위에 깔리는 구조용 판재로, 나머지는 모두 여기에 고정됩니다. 옛 마감재를 걷어 내기 전에는 그 상태를 알 수 없습니다.",
      },
      {
        term: "기존 지붕 철거",
        body: "지금 올라가 있는 지붕 마감재를 걷어 내는 일입니다. 여기에 금액이 적힌 층수는 견적서에 적혀 있고, 그보다 더 나오는 층은 추가 인력과 추가 폐기 비용이 듭니다.",
      },
      {
        term: "방수 시트",
        body: "지붕 바탕판 위, 마감재 아래에 까는 막입니다. 바람이 지붕널 밑으로 물을 밀어 넣을 때 물을 막아 주는 층이 바로 이 층입니다.",
      },
    ],
  },
  gutter_services: {
    description: GUTTER_WORK_VARIANTS.cleaning,
    variantLabel: "홈통 작업의 종류",
    variants: GUTTER_WORK_VARIANTS,
    included: [
      "홈통을 손으로 비워 내고 걷어 낸 것은 가져가며, 마당에 불어 날리지 않음",
      "모든 선홈통에 물을 흘려 배수 확인",
      "비어 있는 동안 구간과 걸이, 이음매 점검",
      "이음매나 접합부에 필요한 작은 실링",
      "실링으로 끝나지 않는 것이 발견되면 사진과 함께 알린 뒤에 시행",
    ],
    steps: [
      {
        title: "홈통 비우기",
        body: "모든 구간에서 낙엽과 모래, 쌓인 찌꺼기를 손으로 걷어 내고, 선홈통으로 흘려보내거나 마당에 남기지 않고 가져갑니다.",
      },
      {
        title: "선홈통 물 흘리기",
        body: "선홈통마다 물을 흘리며 지켜보아, 홈통에서 나간 물이 땅까지 닿는 것을 확인합니다. 홈통이 깨끗해도 선홈통이 막혀 있으면 그대로 넘칩니다.",
      },
      {
        title: "점검과 실링",
        body: "구간이 비어 있을 때 걸이와 이음매, 접합부, 그리고 그 뒤의 처마널에 느슨함과 손상, 누수가 있는지 확인하고, 발견한 작은 하자는 실링합니다. 그보다 큰 것은 시행 전에 알려 드리며, 청구서에 그냥 얹지 않습니다.",
      },
      {
        title: "낙엽 거름망 — 선택",
        body: "이 견적서에 있는 경우, 깨끗이 정리한 구간 위에 Smart Screen 알루미늄 낙엽 거름망을 설치합니다. 실제로 판매된 경우에만 위에 나타납니다. 깨끗하지 않은 홈통 위에 설치한 거름망은 아래에 찌꺼기를 가두기만 합니다.",
      },
      {
        title: "인계",
        body: "거름망 설치에는 [보증 기간]의 보증이 따르며 [보증 범위]를 보장합니다. 홈통은 물이 흐르는 상태로, 작업 구역은 정리된 상태로 둡니다.",
      },
    ],
    mayChange: [
      {
        title: "구간을 비우고 나면 드러나는 것",
        body: "걸이가 느슨한지, 이음매가 갈라졌는지, 홈통 뒤 처마널이 썩었는지는 가득 찬 홈통을 통해서는 보이지 않습니다. 작은 실링은 위 금액에 들어 있고, 구조에 해당하는 것은 사진과 함께 알리고 별도로 금액을 제시한 뒤에 시행합니다.",
      },
      {
        title: "지붕에 어떻게 올라가는가",
        body: "비계가 필요하거나, 유리 온실 위로 사다리 받침대를 써야 하거나, 안전을 위해 한 사람이 더 붙어야 하는 구간은 평지에서 사다리 하나로 닿는 구간보다 시간이 더 걸립니다.",
      },
      {
        title: "그 구간에 실제로 몇 개의 선홈통이 필요한가",
        body: "이 견적서의 선홈통은 지금 집에 달려 있는 그것입니다. 전에도 배수가 모자랐던 구간은 새 금속을 달아도 똑같이 모자라므로, 배수구가 하나 더 필요하다고 보면 그렇게 말씀드리고 별도로 금액을 제시합니다. 원하신다고 지레 짐작하지 않습니다.",
      },
    ],
    glossary: [
      {
        term: "선홈통",
        body: "홈통에서 땅까지 물을 내려보내는 수직관입니다. 선홈통이 통하는지 확인하지 않고 홈통만 비우면 문제의 절반만 해결한 것입니다.",
      },
      {
        term: "걸이",
        body: "홈통을 처마널에 붙들어 두는 철물입니다. 하나가 느슨해지면 구간이 처지고, 처진 구간은 물을 보내지 않고 담아 둡니다.",
      },
      {
        term: "처마널",
        body: "홈통 뒤에서 걸이 나사가 박히는 판재입니다. 홈통 작업은 썩은 나무에서 멈춥니다. 무른 나무에는 아무것도 고정되지 않기 때문입니다 — 그래서 교체 견적은 옛 홈통을 떼어 낸 뒤에야 처마널 상태를 확신할 수 있습니다.",
      },
      {
        term: "무이음 홈통",
        body: "현장에서 코일 한 통을 끊지 않고 구간 길이에 맞추어 성형한 홈통이라, 이음매가 모서리와 배수구에만 있습니다. 조립식 홈통은 몇 피트마다 이어 붙이며, 이음매 하나하나가 언젠가 샐 수 있는 자리입니다.",
      },
      {
        term: "5인치와 6인치",
        body: "홈통의 폭입니다. 배수구가 더 큰 6인치 홈통은 5인치보다 훨씬 많은 물을 흘려보내며, 넓은 지붕이나 가파른 지붕, 또는 골이 한쪽 모서리로 물을 쏟는 지붕에 필요한 것이 바로 이것입니다.",
      },
      {
        term: "미세망 거름망",
        body: "낙엽뿐 아니라 지붕널 모래알과 씨앗, 솔잎까지 막아 내는 고운 망입니다. 기본 망은 낙엽을 막고 작은 찌꺼기는 통과시키며, 두 가격의 차이가 바로 이것입니다.",
      },
      {
        term: "낙엽 거름망",
        body: "홈통 위에 덮어 물은 통과시키고 낙엽은 막는 망입니다. 청소 횟수는 줄여 주지만 청소를 없애 주지는 않으며, 깨끗한 홈통 위에 설치해야 합니다.",
      },
      {
        term: "최소 출장비",
        body: "짧은 구간 하나를 하러 올라가는 비용은 긴 구간을 하러 올라가는 비용과 거의 같습니다 — 같은 차, 같은 사다리, 같은 한 번의 출장입니다. 그래서 작은 작업은 피트 단위가 아니라 최소 금액으로 청구하며, 해당될 때는 단가를 슬그머니 올리는 대신 모자란 금액을 별도의 항목으로 보여 드립니다.",
      },
    ],
  },

  siding: {
    description:
      "저희는 위에 금액이 적힌 벽에서 기존 외장재를 걷어 내고, 그 뒤의 바탕판을 확인하여 이 견적서가 잡아 둔 범위만큼 보수한 다음, 방수 투습지를 두르고 위에 열거된 새 외장재를 시공하며, 모서리와 창, 문 둘레에 몰딩을 댑니다. 외장재를 다시 대는 것은 위에 금액이 적힌 벽뿐입니다. 처마 밑판, 처마널, 홈통, 창, 단열은 별개 항목이며, 금액이 적혀 있는 경우에만 포함됩니다.",
    steps: MEASURE_SUPPLY_INSTALL,
  },

  insulation: {
    description:
      "저희는 위에 금액이 적힌 구역을 이 견적서에 적힌 열저항값까지 단열합니다. 공기가 새는 곳부터 막습니다 — 벽 상부 가로재, 관이 지나는 구멍, 점검구 — 단열재는 열을 늦출 뿐 외풍을 막지는 못하기 때문입니다. 그다음 그 열저항값에 필요한 두께로 자재를 시공하며, 통기층이 있는 구조에서는 통기 경로를 열어 둡니다. 위에 철거한다고 적힌 항목이 없으면 기존 자재는 그대로 두며, 실제로 시공한 두께는 기록하고 표시해 두어 나중에 확인하실 수 있게 합니다.",
    included: [
      "무엇을 덮기 전에 기존 상태와 두께를 먼저 기록",
      "벽 상부 가로재와 관통 구멍, 점검구의 공기 누설 막기",
      "구조상 통기가 필요한 곳은 통기 경로를 열어 둠",
      "적힌 열저항값에 필요한 두께로 자재 시공",
      "두께 표시를 그대로 남기고 작업 구역 정리",
    ],
    steps: [
      {
        title: "프로젝트 검토",
        body: "도면을 보거나 현장을 둘러보며 어느 구역을 단열할지 정확히 합의합니다 — 지하실, 바닥 테두리 보, 차고 천장, 다락.",
        timeline: "1~2일",
      },
      {
        title: "견적",
        body: "덮을 면적과 자재, 그리고 각 구조가 자기 열저항값에 이르는 데 필요한 두께로 금액을 매깁니다.",
        timeline: "2~4일",
      },
      {
        title: "일정 잡기",
        body: "골조와 설비, 전기 배관 작업이 끝나고 검사를 통과한 뒤에 시작하도록 잡습니다. 그 검사 전에 단열하면 다시 뜯어야 합니다.",
        timeline: "필요에 따라",
      },
      {
        title: "현장 준비",
        body: "구역을 비우고 창과 기구, 마감된 면을 보양합니다.",
        timeline: "1~2시간",
      },
      {
        title: "시공",
        body: "자재를 지정된 두께로 시공하며, 두께가 많이 요구되면 여러 번 나누어 올립니다.",
        timeline: "1~3일",
      },
      {
        title: "정리와 청소",
        body: "남는 부분은 골조에 맞추어 잘라 내고, 날린 자재를 치우며, 두께를 기록하고, 다음 공정이 바로 들어올 수 있도록 구역을 넘깁니다.",
        timeline: "당일 완료",
      },
    ],
    mayChange: [
      {
        title: "공간을 열어 보았을 때 나오는 것",
        body: "젖었거나 눌렸거나 오염된 자재는 새 자재를 넣기 전에 걷어 내야 하고, 옛 애자 배선이나 다락으로 바로 빠지는 욕실 환풍기도 먼저 처리해야 합니다. 어느 것도 점검구에서는 보이지 않습니다.",
      },
      {
        title: "그 공간이 실제로 담을 수 있는 두께",
        body: "닫힌 공간은 담을 수 있는 만큼만 담습니다. 견적한 자재로 목표 열저항값에 이를 수 없는 공간이면, 조용히 덜 넣는 대신 그렇게 말씀드리고 선택지를 드립니다.",
      },
    ],
    glossary: [
      {
        term: "열저항값(R값)",
        body: "구조 전체가 열이 흐르는 것을 얼마나 잘 막는지를 나타냅니다 — 숫자가 클수록 좋습니다. 지원 사업과 건축 검사원이 함께 묻는 값이며, 이 견적서의 두께가 그렇게 정해진 이유이기도 합니다.",
      },
      {
        term: "인치당 열저항값",
        body: "자재 1인치가 열저항값을 얼마나 내는지입니다. 같은 열저항값에 이르는 두 자재의 두께가 다른 이유이고, 그중 하나는 아예 들어가지 않을 수도 있는 이유입니다.",
      },
      {
        term: "기밀 시공",
        body: "덮기 전에 공기가 실제로 지나다니는 틈을 먼저 막는 일입니다. 단열재는 열을 늦출 뿐 외풍을 막지 못하며, 기밀 시공을 하지 않은 다락에 그대로 불어 넣는 것이 공사가 기대만큼 효과를 내지 못하는 가장 흔한 이유입니다.",
      },
      {
        term: "통기 받침",
        body: "단열재가 들어간 뒤에도 처마 급기구에서 다락으로 이어지는 통기 경로를 열어 두는 통로입니다. 이것이 없으면 급기구가 막히고 지붕 바탕판은 마르지 않게 됩니다.",
      },
    ],
  },
  masonry: { steps: MEASURE_SUPPLY_INSTALL },
  concrete: { steps: MEASURE_SUPPLY_INSTALL },
  paving: {
    description:
      "저희는 위에 금액이 적힌 면적을 굴착하고, 분리용 토목섬유를 깔고, 쇄석 기층을 층층이 다져 올린 다음, 위에 열거된 포장재를 합의한 무늬로, 건물과 직각을 맞추어 깔고 둘레를 테두리 단으로 마무리합니다. 가장자리는 지지재로 잡고, 줄눈은 채워 다지며, 표면은 물이 건물에서 멀어지도록 물매를 둡니다. 작업 주변에서 파헤쳐진 땅은 고르고 원래대로 되돌립니다. 지중 설비 이설과 작업 범위 밖의 배수, 인허가는 포함되지 않습니다.",
    steps: MEASURE_SUPPLY_INSTALL,
  },
  driveway_sealing: {
    description:
      "저희는 바닥면을 쓸고 불어 깨끗이 한 뒤, 실러가 붙도록 기름과 그리스 자국을 처리하고, 가장자리를 보양한 다음, 위에 금액이 적힌 진입로 면적에 이 견적서가 적은 횟수만큼 실러를 시공합니다. 실링은 멀쩡한 바닥면에 하는 관리입니다: 물과 햇빛으로 인한 손상을 늦춥니다. 이미 부서진 아스팔트를 고치지는 못하며, 기존 균열이나 땜질 자국을 가리지도 못합니다 — 균열 충전은 별개 항목이며, 금액이 적혀 있는 경우에만 포함됩니다.",
    steps: PREP_APPLY_FINISH,
  },
  fence_services: { steps: MEASURE_SUPPLY_INSTALL },
  chimney_sweep: { steps: VISIT_SERVICE_VERIFY },
  restoration: { steps: ASSESS_REPAIR_TEST },
  excavation: { steps: PLAN_BUILD_HANDOVER },
  demolition: { steps: PLAN_BUILD_HANDOVER },
  demolition_contractor: { steps: PLAN_BUILD_HANDOVER },

  home_inspection: {
    description:
      "저희는 주택에서 쉽게 접근할 수 있는 구역과 설비를 점검하고, 무엇을 확인했고 그것이 무엇을 뜻하는지 사진과 함께 담은 서면 보고서를 드립니다. 점검은 눈으로 하는 비파괴 방식입니다: 어떤 부재도 분해하지 않고, 마감된 면을 열지 않으며, 보관된 물건도 옮기지 않습니다 — 그래서 그 뒤에 가려진 결함은 저희가 보고할 수 없는 결함입니다. 라돈 검사와 공기질 검사, 목재 연소 기구 검사, 우물과 정화조 검사는 별개의 서비스이며, 위에 금액이 적혀 있는 경우에만 시행합니다.",
    included: [
      "주택에서 쉽게 접근할 수 있는 구역에 대한 육안 점검",
      "지붕과 외장재, 대지 물매와 배수 — 안전하게 닿을 수 있는 범위까지",
      "구조와 기초, 그리고 들어갈 수 있는 지하실이나 바닥 밑 공간",
      "난방과 냉방, 배관, 전기 설비를 정상 조작 장치로 작동",
      "실내 마감과 창, 문, 다락 단열과 환기",
      "중요한 발견을 사진과 함께 담은 서면 보고서",
      "확인한 내용을 설명해 드리기 위해 현장에서 마지막에 두는 시간",
    ],
    steps: INSPECT_REPORT_REVIEW,
  },

  // ── Whole-project ────────────────────────────────────────────────────────
  general_contracting: { steps: SHELL_SEQUENCE },
  general_contracting_reno: { steps: PLAN_BUILD_HANDOVER },
  construction: { steps: SHELL_SEQUENCE },
  remodeling: { steps: PLAN_BUILD_HANDOVER },
  carpentry: { steps: MEASURE_SUPPLY_INSTALL },
  handyman: { steps: VISIT_SERVICE_VERIFY },
  property_maintenance: { steps: VISIT_SERVICE_VERIFY },

  // ── Cleaning ─────────────────────────────────────────────────────────────
  residential_cleaning: {
    included: [
      "모든 청소 용품과 장비는 저희가 준비",
      "위에 열거된 모든 방과 모든 표면",
      "위생 기구와 부속, 손이 닿는 곳 닦기",
      "쓰레기 수거와 쓰레기통 봉투 교체",
    ],
    steps: VISIT_SERVICE_VERIFY,
  },
  deep_cleaning: { steps: VISIT_SERVICE_VERIFY },
  commercial_cleaning: { steps: VISIT_SERVICE_VERIFY },
  janitorial: { steps: VISIT_SERVICE_VERIFY },
  carpet_cleaning: { steps: VISIT_SERVICE_VERIFY },
  window_cleaning: { steps: VISIT_SERVICE_VERIFY },
  pressure_washing_house: { steps: VISIT_SERVICE_VERIFY },
  pressure_washing_driveway: { steps: VISIT_SERVICE_VERIFY },
  auto_detailing: { steps: VISIT_SERVICE_VERIFY },
  junk_removal: { steps: VISIT_SERVICE_VERIFY },

  // ── Grounds ──────────────────────────────────────────────────────────────
  landscaping_design: { steps: PLAN_BUILD_HANDOVER },
  lawn_care: { steps: VISIT_SERVICE_VERIFY },
  lawn_mowing: { steps: VISIT_SERVICE_VERIFY },
  irrigation: { steps: MEASURE_SUPPLY_INSTALL },
  tree_care_service: { steps: VISIT_SERVICE_VERIFY },
  snow_removal: {
    description:
      "저희는 이 견적서에 적힌 방식으로 위에 금액이 적힌 구역의 눈을 치우며, 서비스 기간은 이 견적서가 담는 그 겨울입니다. 눈이 오기 전에 표시 봉을 꽂아 잔디 가장자리와 화단이 보이고 피해 갈 수 있게 합니다. 보도와 계단, 염화 처리는 별개 항목이며, 금액이 적혀 있는 경우에만 치우거나 처리합니다. 지붕과 발코니, 그리고 제설 구역에 놓인 채 눈에 묻혀 보이지 않는 물건은 포함되지 않습니다.",
    steps: VISIT_SERVICE_VERIFY,
  },
  pest_control: { steps: VISIT_SERVICE_VERIFY },
  pool_spa: { steps: VISIT_SERVICE_VERIFY },
  dog_walking: { steps: VISIT_SERVICE_VERIFY },
  pooper_scooper: { steps: VISIT_SERVICE_VERIFY },
};

// ── Drywall finish levels (GA-214), as a quote states the one chosen ────────
//
// Read by drywallFinishText in serviceContent.js — the shape and the reason
// are documented on the English DRYWALL_FINISH there.
export const DRYWALL_FINISH_KO = {
  lineTitle: "석고보드 마감",
  hangTitle: "석고보드 — 부착과 고정",
  hung: "보드를 붙이고 고정했습니다.",
  cleaned: "저희 작업 구역은 깨끗이 정리했습니다.",
  levels: {
    level_0: {
      name: "레벨 0 — 보드만 부착, 마감 없음",
      description: "레벨 0에서 멈춥니다: 테이핑도 퍼티도 하지 않으며, 임시 공사나 나중에 덮일 벽에 씁니다.",
    },
    level_1: {
      name: "레벨 1 — 테이핑만",
      description: "레벨 1까지 마감합니다: 이음매와 안쪽 모서리에 테이프를 퍼티로 묻어 두며, 다락이나 설비 공간처럼 보이지 않는 곳에 씁니다.",
    },
    level_2: {
      name: "레벨 2 — 테이프 위에 한 번",
      description: "레벨 2까지 마감합니다: 테이핑에 더해 이음매와 나사 자국 위에 퍼티를 한 번 입히며, 타일 바탕이나 차고와 창고에 씁니다.",
    },
    level_3: {
      name: "레벨 3 — 두 번, 질감 마감용",
      description: "레벨 3까지 마감합니다: 테이핑에 더해 퍼티를 두 번 입히며, 두꺼운 질감 마감이나 두꺼운 벽지의 바탕으로 씁니다 — 무광 도료에는 맞지 않습니다.",
    },
    level_4: {
      name: "레벨 4 — 세 번, 도장 가능",
      description: "레벨 4까지 마감합니다: 테이핑에 더해 이음매에 세 번, 나사 자국에 두 번 입히고 매끄럽게 연마하여 바로 도장할 수 있게 합니다.",
    },
    level_5: {
      name: "레벨 5 — 전면 스킴 코트",
      description: "레벨 5까지 마감합니다: 레벨 4에 더해 벽면 전체를 얇게 한 번 더 덮어, 광택 도료 아래나 강한 측광에서도 매끄러운 면이 나오게 합니다.",
    },
  },
};
