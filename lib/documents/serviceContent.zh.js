// lib/documents/serviceContent.zh.js
//
// What a quote SAYS about each trade — in Simplified Chinese (zh-Hans).
//
// ── Why a parallel file, and not translation at send time ───────────────────
//
// A document keeps the language it was created in (AGENTS.md non-negotiable
// #6). The prose here is not stored on the quote; resolveServiceContent picks
// it at render time from a STATIC catalogue keyed by the quote's own fixed
// `language`, so a Chinese quote renders the same Chinese sentences on the day
// it is signed and on every day after. Nothing is machine-translated at send
// time, and a viewer's browser language changes nothing.
//
// The register is a Chinese-speaking contractor writing to a homeowner: 您
// throughout, trade words a painter or cabinet maker would actually say
// (天沟, 挂架, 嵌缝膏, 热阻值, 防叶网), and the vocabulary already established
// in app/i18n/industries/zh.js reused rather than re-coined — 方 for a roofing
// square, 坡度 for pitch, 拆除旧层 for a tear-off, 施工范围 for scope.
//
// Same rules as the English: nothing states a warranty term, a price, a cure
// time, a brand or a number of days that the English does not already carry.
// Anything specific stays a [placeholder] — in Chinese, still in square
// brackets and under the 80-character matcher limit, because the resolver
// withholds a line with a bracket left in it whatever language it is in.
// Text fields only: `accent` and `variantOn` ride through from the English.
//
// ── Words the font subset chose for us ──────────────────────────────────────
//
// The PDF bundles a Noto Sans SC subset covering GB 2312 level 1 — the 3,755
// most frequent simplified Hanzi. A character outside it is a blank rectangle
// on a homeowner's quote, which is worse than a plainer word, so every string
// here was swept against that set and three natural trade terms lost:
//
//   檐 is outside it, which rules out the whole 檐-family a roofer reaches for
//   first. So "fascia" is 封边板 rather than 封檐板, and "soffit" is
//   屋面下沿板 rather than 檐底板 / 封檐底板. Both are defined where they
//   first matter — 封边板 has its own glossary entry under gutter_services,
//   which is the trade where a client disputes it.
//
//   檩 is outside it too, so the roofing glossary's "decking" entry describes
//   what the panels sit on as 椽条 (rafters) and does not reach for purlins.
//
//   氡 (radon) is outside it. home_inspection therefore excludes
//   放射性气体检测 rather than 氡气检测. It is the service's description, not
//   its chemistry, which is what a homeowner needs in order to see that the
//   test is NOT in this price.
//
// Also deliberate: 斜沟 for a roof valley, not 天沟 — 天沟 is the gutter
// throughout this file, and a roofing quote that used one word for both would
// read as though the eavestrough were part of the roof scope, which is exactly
// the boundary the roofing paragraph exists to draw.
//
// Not reviewed by a native speaker. The character coverage is verified
// mechanically (scripts/check-cjk-pdf-charset.mjs reads the shipped font's own
// cmap); the wording is not.

const PREP_APPLY_FINISH = [
  {
    title: "现场核对与确认",
    body: "我们在现场与您核对施工范围，确定面层做法和颜色，并在开工前把还没讲清的问题讲明白。",
  },
  {
    title: "保护与准备",
    body: "家具挪开或盖好，周边表面做遮蔽，所有施工面清理干净并做好基层处理，让效果能长久。",
  },
  {
    title: "修补与底漆",
    body: "缺陷处填补并打磨，在需要附着力和遮盖力的地方涂底漆。",
  },
  {
    title: "涂装施工",
    body: "面层按足量涂布施工，每道之间留出产品实际需要的干燥时间。",
  },
  {
    title: "清理与最后验收",
    body: "遮蔽撕除，现场清理干净，在收工定案之前与您一起走一遍。",
  },
];

const CABINET_REFINISH_WORKFLOW = [
  {
    title: "厨房准备与保护",
    body: "先做遮蔽和封闭——地面、台面、家电以及通往屋内其他区域的门洞——让粉尘和漆雾只留在正在施工的这一间。",
  },
  {
    title: "拆卸与编号",
    body: "柜门、抽屉面板和五金全部拆下，每一件都做编号，装回时回到原来的位置。",
  },
  {
    title: "清洗与打磨",
    body: "每个表面先除油，再打磨。喷在厨房油污或原厂亮光漆上的面层，就是会脱落的面层，所以这一步永远不是可以省着做的那一步。",
  },
  {
    title: "底漆与精细打磨",
    body: "涂底漆封闭污渍，并给面漆提供附着力，两道之间做一次精细打磨，把上一道抬起的木纹磨平。",
  },
  {
    title: "面漆、检查与修补",
    body: "面漆按足量喷涂，然后在良好光线下检查并修补，之后才装回任何部件。",
  },
  {
    title: "装回、清理与验收",
    body: "柜门和面板各自装回原来的位置，五金复位，柜门重新调正，房间清理干净，我们与您一起验收一遍。",
  },
];

const CABINET_REFACE_WORKFLOW = [
  {
    title: "测量与选定",
    body: "每个柜门开口都在现场测量，门板款式、颜色和面层在下单之前与您确认。门板按这些尺寸制作，之后无法改尺寸。",
  },
  {
    title: "下单与制作",
    body: "柜门、抽屉面板以及柜体可见面用的配套材料，按确认的尺寸和面层制作。",
  },
  {
    title: "拆除",
    body: "原有的柜门、抽屉面板和五金拆下并运走。",
  },
  {
    title: "柜体可见面处理与饰面",
    body: "柜体外侧可见的表面清理、做基层处理，并做成与新面板一致的饰面，让保留的部分和更换的部分看起来是同一套厨房。",
  },
  {
    title: "安装与调整",
    body: "装铰链，按您选定的位置钻把手孔，每扇门和每个抽屉都调整到缝隙均匀。",
  },
  {
    title: "清理与验收",
    body: "房间清理干净，在签字确认之前我们与您一起走一遍。",
  },
];

const SHELL_SEQUENCE = [
  {
    title: "图纸审核",
    body: "由您提供建筑和结构图纸。我们核对结构做法的要求，确认是否需要钢梁或钢柱，并在场地进出问题变成工期延误之前先提出来。",
    timeline: "1–2 天",
  },
  {
    title: "现场勘察",
    body: "我们到现场走一遍，看进出路线、材料堆放场地和这块地特有的情况——包括在狭窄地块上材料怎么送进来。",
    timeline: "1–2 小时",
  },
  {
    title: "详细报价",
    body: "逐项报价，施工范围和工期都写进来。不会有后面才冒出来的意外。",
    timeline: "3–5 个工作日",
  },
  {
    title: "结构搭建",
    body: "地基做好并通过验收后，搭建楼面、墙体和屋面结构，并为电气、水暖和各类设备预留固定衬木。结构交出来时可以直接做管线预埋。",
    timeline: "2–4 周",
  },
  {
    title: "保温施工",
    body: "机电管线预埋通过验收之后，按设计铺设指定的保温材料——喷涂发泡、棉毡或两者搭配，按图纸和节能要求施工。",
    timeline: "3–7 天",
  },
  {
    title: "石膏板施工",
    body: "板材上墙、贴缝带并做到 4 级，有要求的做到 5 级。墙面交出来可以直接上底漆和涂料，我们的施工区域清理干净。",
    timeline: "1–2 周",
  },
];

const MEASURE_SUPPLY_INSTALL = [
  {
    title: "沟通与选型",
    body: "我们与您确认施工范围、材料和面层，并在下单之前把您的疑问讲清楚。",
  },
  {
    title: "现场测量",
    body: "尺寸在现场实测，材料按您的空间下料，而不是按估算下料。",
  },
  {
    title: "下单与加工",
    body: "材料按确认的尺寸订购和加工。",
  },
  {
    title: "拆旧与准备",
    body: "属于施工范围内的原有材料拆除并清运，施工区域做好安装前的准备。",
  },
  {
    title: "安装与验收",
    body: "安装、调平、打胶密封并清理干净，之后与您一起验收一遍。",
  },
];

const ASSESS_REPAIR_TEST = [
  {
    title: "现场诊断",
    body: "我们在现场判断问题所在，在投入人工或备件之前先确认要做什么。",
  },
  {
    title: "确认",
    body: "如果实际情况与报价时不一样，我们会在继续施工之前告知您——不是事后在账单上告知。",
  },
  {
    title: "施工",
    body: "按规范施工，使用本报价单列明的备件和做法。",
  },
  {
    title: "测试",
    body: "收工之前，所有部分都在正常工况下测试一遍。",
  },
  {
    title: "清理与交接",
    body: "施工区域恢复到我们来时的样子，并向您说明做了什么、有哪些需要留意的地方。",
  },
];

const VISIT_SERVICE_VERIFY = [
  {
    title: "确认",
    body: "我们与您确认进出安排、时间，以及您希望我们特别留意的地方。",
  },
  {
    title: "准备",
    body: "开工前把施工区域准备好，需要保护的东西全部盖好。",
  },
  {
    title: "施工",
    body: "按本报价单列明的范围施工，除另有说明外使用我们自己的设备和材料。",
  },
  {
    title: "检查",
    body: "离开之前我们把活检查一遍，不达标的地方当场返工。",
  },
];

const INSPECT_REPORT_REVIEW = [
  {
    title: "预约与进门安排",
    body: "我们确认房产、时间和进门方式。欢迎您到场——多数客户在场时，从这次检查里得到的东西更多。",
  },
  {
    title: "现场检查",
    body: "对上方列明的、容易到达的区域和系统做目视检查。不做破坏性操作：不拆开任何部件，不打开已完成的饰面，也不搬动存放的物品。",
  },
  {
    title: "现场结论",
    body: "离开之前我们与您一起把查到的情况过一遍，重要的问题当面讲给您听，您可以当场提问。",
  },
  {
    title: "书面报告",
    body: "一份书面报告，附每一处重要发现的照片、它意味着什么，以及我们建议怎么处理。",
  },
  {
    title: "之后的疑问",
    body: "报告拿到手上细看时总会有新的疑问。我们随时可以和您把它讲清楚。",
  },
];

const PLAN_BUILD_HANDOVER = [
  {
    title: "范围与进度",
    body: "我们确认全部施工范围，安排各工种的先后顺序，并与您约定开工日期和预计工期。",
  },
  {
    title: "报批与准备",
    body: "办理需要的许可和报验，场地做好准备和保护。",
  },
  {
    title: "拆除与管线预埋",
    body: "原有材料拆除，结构、电气和水暖做到可以报验的状态。",
  },
  {
    title: "饰面施工",
    body: "表面、设备和饰面按上方约定的做法安装。",
  },
  {
    title: "验收与交付",
    body: "最终验收，整改清单全部完成，场地清理干净，并与您一起走一遍。",
  },
];

// The closing sentence every door variant repeats, as the English does: a
// client reading only their own variant still has to be told what happens to
// the boxes and the old doors.
const REFACE_TAIL =
  "柜体外侧可见的表面做成与之配套的饰面，铰链由我们提供、安装并调整，把手孔按您选定的位置钻孔，旧的柜门和面板由我们运走。";

const REFACE_DESCRIPTION =
  "我们更换柜门和抽屉面板，并把柜体外侧可见的表面做成配套的饰面，这样您的厨房保留现有的布局和现有的柜体。上方已计价的门板款式就是要制作的款式；铰链由我们提供、安装并调整，把手孔按您选定的位置钻孔，旧的柜门和面板由我们运走。除上方有一行写明，柜子内部不做饰面翻新。";

const REFACE_DOOR_VARIANTS = {
  thermofoil:
    "本报价单上的柜门和抽屉面板是热覆膜板：中密度板基材，外面包一层热压成型的乙烯基薄膜，并在工厂按您选定的颜色做好饰面。它们到场时已是成品——现场不打磨、不上底漆、不喷漆，颜色日后也无法更改，除非换门。" +
    REFACE_TAIL,
  painted_mdf:
    "本报价单上的柜门和抽屉面板是喷漆中密度板：机加工成型的中密度板门，按您选定的颜色喷漆。中密度板没有木纹会透过漆面显出来，正是这一点让漆面做得均匀、看不到接缝，而且日后还可以重新喷漆。" +
    REFACE_TAIL,
  red_oak:
    "本报价单上的柜门和抽屉面板是实木红橡：天然木门，木纹开放而明显，会透过面层显出来，所以没有两扇门是一模一样的。木材随季节胀缩，门框横料与立料接合处出现细纹并随季节张合，是正常现象，不是缺陷。" +
    REFACE_TAIL,
  white_oak:
    "本报价单上的柜门和抽屉面板是实木白橡：天然木门，木纹比红橡更细更直，会透过面层显出来，所以没有两扇门是一模一样的。木材随季节胀缩，门框横料与立料接合处出现细纹并随季节张合，是正常现象，不是缺陷。" +
    REFACE_TAIL,
};

// Each ends by naming what is NOT in it, as the English does: the commonest
// gutter dispute is a client who thought the fascia, the roof or the second
// elevation was included.
const GUTTER_WORK_VARIANTS = {
  cleaning:
    "我们清理您现有的天沟和雨水管，用水冲一遍以证明它们排得通，并趁沟内空着时检查整段——挂架、接缝、接头以及它们后面的封边板——顺手把查到的小毛病封好。这里计价的就是上方所列的工作：更换整段、重新找坡，或者修理腐朽的封边板，都是单独的工作，只有在您看到它们计价时才包含在内。",
  install:
    "我们在上方已计价的段落上提供并安装新天沟，在现场按您封边板的长度成型，并按能把水送到出水口的坡度吊装，上方所列的雨水管接到您希望水排去的位置。只安装上方已计价的段落和雨水管——防叶网、融雪电缆、屋面下沿板、封边板和任何屋面施工都是单独列项，只有在您看到它们计价时才包含在内。",
  replacement:
    "我们把您现有的天沟拆下运走，在上方已计价的段落上换装新的沟体，现场成型并按能把水送到出水口的坡度安装，配上方所列的雨水管。拆除和清运旧天沟是您在这里付费的一部分——您会看到它或者含在每英尺的单价里，或者单独列一行。旧沟拆下后发现腐朽的封边板，我们会附照片告知您，并在动手修理之前先报价。只更换上方已计价的段落和雨水管。",
  repair:
    "我们修理上方所列的毛病——重新封接缝和接头、重新固定挂架，并把短段重新找坡，让沟体排水而不是积水——离开之前在修好的段落里放水，让您看到水顺畅流走。本报价单上的修理按段计价。更换整段、给整个系统重新找坡，或者修复腐朽的封边板，都是单独的工作，只有在您看到它们计价时才包含在内。",
  guard_only:
    "我们把上方已计价的防叶网装在上方所列的段落上。防叶网必须装在干净的天沟上，否则它只是把杂物闷在下面，所以不干净的段落先清理——这项清理是单独的工作，只有在您看到它计价时才包含在内。只有上方已计价的段落装防叶网，雨水管、屋面以及天沟线以上的部分都是单独列项，条件相同。",
};

export const GENERIC_ZH = {
  included: [
    "完成上方所述工作需要的全部人工和设备",
    "我们在场施工期间对周边表面和饰面的保护",
    "完工时清理并运走我们自己产生的垃圾",
    "工程签字确认之前与您一起验收一遍",
  ],
  steps: VISIT_SERVICE_VERIFY,
};

export const CONTENT_ZH = {
  // ── Coatings and finishes ────────────────────────────────────────────────
  interior_painting: {
    description:
      "我们粉刷上方已计价的房间和表面。家具挪开或盖好、地面做保护，钉孔和裂缝填补，缝隙打胶，需要的地方在面漆之前打磨并涂底漆。只粉刷上方所列的表面——顶棚、收边线条、门和壁柜内部都是单独列项，只有在您看到它们计价时才包含在内。",
    included: [
      "全屋家具挪开或盖好、地面做保护",
      "钉孔和裂缝填补，粗糙处打磨，缝隙打胶",
      "换色、修补处和未涂装的基面按需要涂底漆",
      "上方所列的每个表面都按足量涂布优质涂料",
      "收边线条、边角和细部用刷子切边，而不是靠贴胶带",
      "插座面板和五金拆下并装回",
    ],
    steps: PREP_APPLY_FINISH,
  },
  exterior_painting: {
    description:
      "我们清洗上方已计价的外墙表面并让它干透，刮掉起皮和脱落的旧涂层，打磨粗糙处，把张开的接缝和缝隙打胶封好，在未涂装和修补过的地方涂底漆，然后做面层涂装。只涂装上方所列的表面——收边线条、屋面下沿板、封边板、门和百叶窗都是单独列项，只有在您看到它们计价时才包含在内。",
    included: [
      "表面清洗后充分干燥，之后才做任何涂装",
      "起皮和脱落的旧涂层刮除，粗糙处打磨",
      "接缝、拼缝和缝隙打胶；表面小的破损修补好",
      "未涂装和修补过的部位涂外用底漆",
      "上方所列的每个表面都按足量涂布外墙涂料",
      "现场的遮蔽、地布和垃圾全部清走",
    ],
    steps: PREP_APPLY_FINISH,
  },
  cabinet_refinishing: {
    description:
      "我们在您现有的橱柜上重做饰面。柜门、抽屉面板和柜体外侧可见的表面经过除油、打磨、涂底漆，再按您选定的颜色和光泽度喷涂新的面层。不更换任何东西：柜体、布局和门板款式完全保持原样，除上方有一行写明，柜子内部不做饰面翻新。",
    included: [
      "颜色和光泽度在下单之前与您确定",
      "厨房做遮蔽和封闭，让粉尘和漆雾只留在这一间",
      "柜门、抽屉面板和五金拆下、编号并装回",
      "所有表面除油、打磨并做好附着力处理",
      "涂底漆封闭污渍，并给面漆提供附着力",
      "每扇柜门和每块抽屉面板的两面都喷涂面漆",
      "柜体外侧做成配套的饰面",
      "五金装回、柜门重新调正，并与您一起验收一遍",
      "底漆：[涂几道，用的是哪种底漆]",
      "面漆：[涂几道、用什么产品，如用固化剂请写配比]",
      "防脱落保修：[您的保修期，以及保修范围]",
      "通常的现场工期：[从开工到验收共几天]",
    ],
    steps: CABINET_REFINISH_WORKFLOW,
  },
  cabinet_refacing: {
    description: REFACE_DESCRIPTION,
    variantLabel: "门板材料",
    variants: REFACE_DOOR_VARIANTS,
    included: [
      "门板款式、颜色和面层在下单之前与您确认",
      "每个柜门开口都在现场测量，门板按您的厨房制作",
      "新的柜门和抽屉面板按这些尺寸制作",
      "柜体外侧做成与新面板配套的饰面",
      "铰链由我们提供、安装并调整，让柜门挂得平整",
      "把手孔按您选定的位置钻孔",
      "原有的柜门、面板和五金拆下并运走",
      "交付时调整柜门和抽屉，并与您一起验收一遍",
      "门板构造与面层：[您的供应商，以及您指定的面层]",
      "门板和面层的保修：[您的保修期，以及保修范围]",
      "从下单到安装通常需要：[您的交货周期]",
    ],
    steps: CABINET_REFACE_WORKFLOW,
  },
  stairs: {
    description:
      "我们在楼梯现有的状态上重做饰面。周边墙面、栏杆立柱和地面做遮蔽，上方已计价的部件打磨到见木，凹坑和缝隙填补，选了颜色的地方上色，之后做保护涂层，每道之间轻磨一次。只对上方所列的部件重做饰面——踏板、立板、栏杆立柱、大柱、扶手和转角平台都是单独列项。更换部件而不是重做饰面，属于单独的工作。",
    included: [
      "周边墙面、栏杆立柱和地面做遮蔽保护",
      "踏板和各部件打磨到可以上漆的状态",
      "缝隙、凹坑和缺陷填补",
      "在所有处理好的表面上均匀上色",
      "保护面层逐道涂装，每道之间轻磨",
      "交付时说明养护和干燥注意事项",
    ],
    steps: PREP_APPLY_FINISH,
  },
  flooring: {
    description:
      "我们在上方已计价的区域里，为您现有的木地板重做饰面。松动的地板条先固定，然后用由粗到细的砂纸逐级打磨，去掉旧面层并把地面磨平，孔洞和缝隙填补，选了颜色的地方上色，之后做保护涂层，每道之间做层间打磨。损坏程度超出打磨能修复范围的地板条属于更换工作，单独计价。",
    included: [
      "按需要挪动家具，周边区域做保护",
      "松动的地板条先固定，打磨前把整个地面检查一遍",
      "由粗到细逐级打磨，去掉旧面层并把地面磨平",
      "最后一遍打磨之前把钉孔和缝隙填补好",
      "选了颜色的地方均匀上色",
      "保护面层逐道涂装，每道之间做层间打磨",
    ],
    steps: PREP_APPLY_FINISH,
  },
  flooring_install: { steps: MEASURE_SUPPLY_INSTALL },
  countertop: {
    description:
      "我们在现场按您的柜体放样，用上方已计价的材料按这些尺寸加工台面，拆除并清运原有台面，然后安装、调平并拼缝。上方所列的开孔和边缘造型就是要加工的内容——没有列出来的就不加工。水、电、燃气的拆接属于单独的工作，只有您提出要求时才会出现在上方。",
    included: [
      "按上方列明的规格供应材料",
      "现场放样，让台面贴合您实际的柜体",
      "原有台面拆除并清运",
      "加工包含边缘造型和所列的各处开孔",
      "安装、调平与拼缝",
      "接缝、拼缝和四周打胶密封",
    ],
    steps: MEASURE_SUPPLY_INSTALL,
  },
  tiling: { steps: MEASURE_SUPPLY_INSTALL },
  drywall: {
    description:
      "我们做上方已计价的石膏板工作——按每一行的说明修补、更换或做板面饰面，上方有一行写明时把周边的墙面肌理做成一致的——并把我们的施工区域清理干净。上底漆和涂料，以及墙体后面查出来的任何问题，都属于单独的工作，只有上方有一行写明时才包含在内。",
    steps: SHELL_SEQUENCE,
  },
  drywall_install: {
    description:
      "我们安装上方已计价的石膏板，贴缝带并把接缝和螺钉头做到本报价单列明的饰面等级，并把我们的施工区域清理干净。板后的结构、保温、电线和水管，以及之后的底漆和涂料，都属于单独的工作，只有上方有一行写明时才包含在内。",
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
      "我们提供并安装上方已计价的一扇或多扇门，以及它们运行所需的轨道、弹簧、钢索和五金，离开之前门会做平衡调整并通电反复试运行。收边和装饰条是单独列项，只有在您看到它们计价时才包含在内。电气施工、新的开门机，以及对门洞尺寸或门洞框架的任何改动，都属于单独的工作，除上方有一行写明，均不包含在内。",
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
      "我们把现有的屋面材料拆到屋面板为止，检查下面的板材，然后在上面做一套新的屋面：防水垫层，在每处墙根、烟道、斜沟和排气口做泛水收边，上方已计价的面层材料，以及屋面要干得起来所需的屋脊排气和下沿进风。拆下的材料运离现场，离开之前把场地上的钉子清一遍。这里计价的是上方所列的屋面——屋面下沿板、封边板、天沟、保温和结构修复都属于单独的工作，只有在您看到它们计价时才会出现。",
    included: [
      "现有屋面材料拆除并运离现场",
      "屋面板逐处检查，更换之前先把损坏的部位告知您",
      "按需要施作防水垫层、泛水收边和通风",
      "新屋面按厂家规定的做法施工",
      "场地清空，钉子和垃圾清扫干净",
    ],
    steps: MEASURE_SUPPLY_INSTALL,
    mayChange: [
      {
        title: "层数比预计的多",
        body: "本报价单是按我们能看到或探查到的层数计价的。下面还有第二层或第三层，就意味着更多的拆除工时和更多的清运费用，我们会在继续之前告知您。",
      },
      {
        title: "屋面板的实际状况",
        body: "旧屋面不拆掉，下面的板材就无法检查。完好的屋面板按报价直接覆盖施工；腐朽的部位按本报价单的每张单价更换，数量清点并出示给您。",
      },
      {
        title: "天气",
        body: "拆开的屋面不会就那样过夜。下雨的一周会推迟完工日期，别的都不变——不会因为下过雨就改价格。",
      },
    ],
    glossary: [
      {
        term: "方（屋面计量单位）",
        body: "100 平方英尺的屋面面积。整个行业都按这个单位订货和报价——2400 平方英尺的屋面就是 24 方。",
      },
      {
        term: "坡度",
        body: "屋面的斜度，写成每 12 英寸水平距离上升多少。水平每 12 英寸上升 6 英寸的屋面就是 6/12。斜屋面的面积大于它覆盖的地面，越陡的屋面施工越慢。",
      },
      {
        term: "屋面板（结构板）",
        body: "椽条上面的结构板材，别的东西都固定在它上面。旧面层不拆掉，它的状况就无从知道。",
      },
      {
        term: "拆除旧层",
        body: "把现有的屋面面层拆掉。这里计价的层数写在报价单上；多出来的层数要额外的人工和额外的清运。",
      },
      {
        term: "防水垫层",
        body: "铺在屋面板上、面层材料之下的那层膜。风把水吹到瓦下面时，就是这一层把水挡在外面。",
      },
    ],
  },
  gutter_services: {
    description: GUTTER_WORK_VARIANTS.cleaning,
    variantLabel: "天沟工作的类型",
    variants: GUTTER_WORK_VARIANTS,
    included: [
      "天沟用手清理，杂物带走，不吹到场地上",
      "每根雨水管都冲水并确认排得通",
      "沟体、挂架和接缝趁空着时检查一遍",
      "接缝或接头需要时做小面积封堵",
      "查到的任何超出封堵范围的问题，都附照片告知之后才动手",
    ],
    steps: [
      {
        title: "清理天沟",
        body: "每一段都用手清掉树叶、砂粒和积存的杂物，杂物带走，不冲进雨水管，也不留在场地上。",
      },
      {
        title: "冲洗雨水管",
        body: "每根雨水管都通水并盯着看，确认从天沟出去的水真的到了地面。天沟干净而雨水管堵着，照样会溢水。",
      },
      {
        title: "检查与封堵",
        body: "沟内空着时，我们检查挂架、接缝、接头以及它们后面的封边板，看有没有松动、损坏和渗漏，并把查到的小毛病封好。更大的问题会先告知您再动手，不会直接加到账上。",
      },
      {
        title: "防叶网——可选",
        body: "本报价单上有的话，在清理干净的段落上安装 Smart Screen 铝制防叶网。只有实际售出时才会出现在上方；装在没清理干净的天沟上，防叶网只会把杂物闷在下面。",
      },
      {
        title: "交接",
        body: "防叶网安装享有 [保修期] 的保修，覆盖范围为 [保修覆盖的内容]。天沟保持排水通畅，施工区域清理干净。",
      },
    ],
    mayChange: [
      {
        title: "沟体空出来以后是什么样",
        body: "挂架松动、接缝开裂，或者天沟后面的封边板腐朽，透过装满杂物的沟体是看不出来的。小面积封堵含在上方的价格里；任何结构性问题都会附照片告知并单独报价，之后才动手。",
      },
      {
        title: "屋面怎么上去",
        body: "需要搭架子、在玻璃房上方用梯子支撑架，或者为安全再加一个人的段落，比在平地上一把梯子就能到的段落要花更多时间。",
      },
      {
        title: "这段沟实际需要几根雨水管",
        body: "本报价单上的雨水管就是房子现在有的那几根。原先排水就不够的沟段，换上新的金属沟体之后一样不够，所以我们认为需要再加一个出水口时会说出来并单独报价，而不是替您认定要加。",
      },
    ],
    glossary: [
      {
        term: "雨水管",
        body: "把水从天沟送到地面的竖管。只清天沟而不验证雨水管排得通，只解决了一半问题。",
      },
      {
        term: "挂架",
        body: "把天沟固定在封边板上的支架。一个松了，沟段就会下垂，下垂的沟段只会积水，不会把水送走。",
      },
      {
        term: "封边板",
        body: "天沟后面、挂架螺钉打进去的那块木板。天沟施工到腐朽的木头为止，因为松软的木头里什么都固定不住——也正因为这样，更换天沟的报价只有在旧沟拆下之后，才能确定封边板的状况。",
      },
      {
        term: "无接缝天沟",
        body: "沟体在现场由一整卷连续的金属卷材按您沟段的实际长度轧制而成，所以只有在转角和出水口处才有接头。分段式天沟每隔几英尺就有一个接头，而每个接头都是日后可能渗漏的地方。",
      },
      {
        term: "五英寸与六英寸",
        body: "指沟体的宽度。六英寸沟体配更大的出水口，过水量比五英寸大得多，大屋面、陡屋面，或者有斜沟往一个角里排水的屋面，需要的就是它。",
      },
      {
        term: "微孔防叶网",
        body: "一种细网，除了树叶，还能挡住瓦面砂粒、种子和松针。普通网挡树叶，让细小的杂物通过，两种价格的差别就在这里。",
      },
      {
        term: "防叶网",
        body: "装在天沟上的网，挡住树叶，让水通过。它能减少清理次数，但不能免除清理，而且必须装在干净的天沟上。",
      },
      {
        term: "最低上门费",
        body: "上去清一小段，跟上去清一长段的成本几乎一样——同一辆车、同样的梯子、同样跑一趟。所以小活按最低金额收费，而不是按英尺算，需要收取时报价单会把补足的差额单列一行，而不是悄悄把单价抬高。",
      },
    ],
  },

  siding: {
    description:
      "我们把上方已计价的墙面上原有的外墙板拆掉，检查后面的衬板，并修复本报价单包含的那部分，然后铺防水透气膜并安装上方所列的新外墙板，在转角、窗洞和门洞做收边。只对上方已计价的墙面重做外墙板。屋面下沿板、封边板、天沟、窗和保温都是单独列项，只有在您看到它们计价时才包含在内。",
    steps: MEASURE_SUPPLY_INSTALL,
  },

  insulation: {
    description:
      "我们把上方已计价的区域做到本报价单写明的热阻值。先封漏气的地方——墙顶横木、各处穿管孔洞和检修口——因为保温材料只减慢热量传递，挡不住穿堂风，然后按这个热阻值需要的厚度铺设材料，构造上有通风通道的地方把通风路径留出来。除上方有一行写明要清除，原有材料保持原位；实际铺设的厚度会记录下来并做标记，以便日后核查。",
    included: [
      "在覆盖任何部位之前，先记录现有状况和厚度",
      "墙顶横木、穿管孔洞和检修口的漏气处封堵",
      "构造需要通风的地方，通风路径保持畅通",
      "材料按写明的热阻值所需厚度铺设",
      "厚度标记留在原处，施工区域清理干净",
    ],
    steps: [
      {
        title: "项目核对",
        body: "我们看图纸或到现场走一遍，明确到底哪些部位做保温——地下室、楼板边梁、车库顶板、阁楼。",
        timeline: "1–2 天",
      },
      {
        title: "报价",
        body: "按要做的面积、材料，以及每一处构造达到自身热阻值所需的厚度计价。",
        timeline: "2–4 天",
      },
      {
        title: "排期",
        body: "安排在结构以及机电管线预埋完成并通过验收之后开工。在那次验收之前做保温，就意味着还要再拆一次。",
        timeline: "按需安排",
      },
      {
        title: "现场准备",
        body: "区域清空，窗、设备和已完成的饰面做遮蔽保护。",
        timeline: "1–2 小时",
      },
      {
        title: "施工",
        body: "材料按规定厚度铺设，厚度要求高时分多遍施工。",
        timeline: "1–3 天",
      },
      {
        title: "修平与清理",
        body: "多余部分修到与结构齐平，飘散的料清理干净，厚度记录下来，区域交出来可以直接做下一道工序。",
        timeline: "当天完成",
      },
    ],
    mayChange: [
      {
        title: "空间打开之后查到什么",
        body: "受潮、压实或者被污染的材料必须先清出去，老式瓷管布线，或者浴室排气扇直接排进阁楼，也要先处理掉。这些从检修口都看不到。",
      },
      {
        title: "空腔实际能容纳的厚度",
        body: "封闭的空腔能装多少就是多少。空间无法用报价的材料达到目标热阻值时，我们会说出来并给您几个方案，而不是不声不响少做一点。",
      },
    ],
    glossary: [
      {
        term: "热阻值（R 值）",
        body: "整个构造阻挡热量传递的能力——数值越高越好。补贴项目和建筑验收员问的都是它，本报价单上的厚度也是因它而定。",
      },
      {
        term: "每英寸热阻值",
        body: "一种材料每一英寸能提供多少热阻。两种材料达到同样的热阻值厚度却不同，就是因为它；其中一种可能根本放不进去，也是因为它。",
      },
      {
        term: "气密封堵",
        body: "在覆盖之前，先把空气真正流动的缝隙堵住。保温材料只减慢热量传递，挡不住穿堂风，而在没做气密封堵的阁楼上直接吹入保温材料，是工程达不到预期效果最常见的原因。",
      },
      {
        term: "通风挡板",
        body: "一条通道，在保温材料铺好之后，仍让屋面下沿进风口到阁楼的通风路径保持畅通。没有挡板，进风口会被堵住，屋面板也就不再干燥。",
      },
    ],
  },
  masonry: { steps: MEASURE_SUPPLY_INSTALL },
  concrete: { steps: MEASURE_SUPPLY_INSTALL },
  paving: {
    description:
      "我们开挖上方已计价的区域，铺土工布隔离层，分层压实做级配碎石基层，然后按约定的图案铺装上方所列的面砖，与房屋对齐并以一圈收边砖收口。边缘做约束，砖缝填砂并振动压实，面层做出把水引离建筑的坡度。施工周边翻动过的土方整平并恢复。管线迁移、超出施工范围的排水和各类许可，均不包含在内，另行处理。",
    steps: MEASURE_SUPPLY_INSTALL,
  },
  driveway_sealing: {
    description:
      "我们把路面清扫并吹净，处理油渍和油污让封层材料能附着，边缘做遮蔽，然后在上方已计价的车道面积上按本报价单写明的道数涂封层。封层是对完好路面的养护：它减慢水和阳光造成的损坏。它不修复已经碎裂的沥青，也不会遮住现有的裂缝和补痕——填缝是单独列项，只有在您看到它计价时才包含在内。",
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
      "我们检查房产内容易到达的区域和系统，并向您提交一份书面报告，附照片说明查到了什么、它意味着什么。检查是目视的、非破坏性的：不拆开任何部件，不打开已完成的饰面，也不搬动存放的物品——所以藏在这些东西后面的缺陷，是我们无法报告的缺陷。放射性气体检测、空气质量检测、燃木器具检测、水井和化粪池检测都是单独的服务，只有在上方看到它们计价时才会做。",
    included: [
      "对房产内容易到达的区域做目视检查",
      "屋面、外墙板、场地坡度和排水，以能安全到达的范围为限",
      "结构、地基，以及可以进入的地下室或爬行空间",
      "供暖、制冷、给排水和电气系统，用它们正常的控制装置操作一遍",
      "室内饰面、门窗、阁楼保温和通风",
      "一份书面报告，附重要发现的照片",
      "结束时在现场留出时间，向您讲解查到的情况",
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
      "所有清洁用品和设备由我们提供",
      "上方所列的每个房间和每个表面",
      "洁具、配件和触摸点全部擦拭",
      "垃圾清走，垃圾桶换上新袋",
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
      "我们按本报价单写明的方案清除上方已计价区域的积雪，服务期为报价单覆盖的这个雪季。下雪之前先插标记杆，让草坪边缘和花坛看得见、避得开。人行道、台阶和撒盐都是单独列项，只有在您看到它们计价时才清理或处理。屋顶、阳台，以及留在清雪区域里被雪埋住看不见的东西，均不包含在内。",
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
export const DRYWALL_FINISH_ZH = {
  lineTitle: "石膏板饰面",
  hangTitle: "石膏板——安装与固定",
  hung: "板材已安装固定。",
  cleaned: "我们的施工区域已清理干净。",
  levels: {
    level_0: {
      name: "0 级——只装板材，不做饰面",
      description: "停在 0 级：不贴缝带、不刮嵌缝膏，用于临时工程或日后会被封起来的墙面。",
    },
    level_1: {
      name: "1 级——只贴缝带",
      description: "做到 1 级：接缝和阴角处的缝带用嵌缝膏埋好，用于阁楼、风道夹层等看不见的部位。",
    },
    level_2: {
      name: "2 级——缝带上刮一道",
      description: "做到 2 级：贴缝带，并在接缝和螺钉头上刮一道嵌缝膏，作为贴砖的基层，或用于车库和储藏间。",
    },
    level_3: {
      name: "3 级——两道，用于做肌理",
      description: "做到 3 级：贴缝带，并刮两道嵌缝膏，作为厚质肌理或重型墙布的基层——不适合哑光涂料。",
    },
    level_4: {
      name: "4 级——三道，可直接涂装",
      description: "做到 4 级：贴缝带，接缝上刮三道、螺钉头上刮两道，打磨平滑，可以直接涂装。",
    },
    level_5: {
      name: "5 级——满刮一遍",
      description: "做到 5 级：在 4 级的基础上整个墙面满刮一遍，在高光涂料下或强烈侧光下也能得到平滑的效果。",
    },
  },
};
