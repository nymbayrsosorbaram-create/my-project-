const pptxgen = require("pptxgenjs");
const React = require("react");
const RDS = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa");
const { applyTheme } = require("/root/.claude/skills/synced/5d13dd25-8319-4e48-92ed-429fb5b2f981_9c7e87b6-9254-4389-bcee-2bd747579070/pptx/scripts/apply_theme.js");

const OUT = process.argv[2];

const THEME = {
  name: "AI Lesson Studio",
  headFontFace: "Arial",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1B1F4B", lt1: "FFFFFF", dk2: "4A4E7A", lt2: "EEF0FB",
    accent1: "2EC4B6", accent2: "6C63FF", accent3: "FF9F1C",
    accent4: "E63E6D", accent5: "3A86FF", accent6: "8AE1D7",
    hlink: "6C63FF", folHlink: "4A4E7A",
  },
};
const HEX = THEME.colors;

async function icon(Comp, color, size = 256) {
  const svg = RDS.renderToStaticMarkup(React.createElement(Comp, { color: "#" + color, size: String(size) }));
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_16x9";
  pres.title = "Хиймэл оюун ухаанд суурилсан хичээлийн төлөвлөгөө ба хувийн хавтас";
  pres.subject = "Цахим оюун ухаанд суурилсан багшлахуй ба суралцахуй";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;

  // ---------- Layouts ----------
  pres.defineSlideMaster({
    title: "DARK_TITLE",
    background: { color: C.text1 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 1.3, w: 6.2, h: 2.2, fontSize: 28, bold: true, color: C.background1, align: "left", valign: "top", margin: 0 }, text: "" } },
      { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 3.8, w: 6.2, h: 0.9, fontSize: 16, color: C.accent6, align: "left", valign: "top", margin: 0 }, text: "" } },
    ],
  });
  pres.defineSlideMaster({
    title: "CONTENT",
    background: { color: C.background1 },
    margin: [0.5, 0.5, 0.5, 0.5],
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.3, w: 9.0, h: 0.75, fontSize: 28, bold: true, color: C.text1, valign: "middle", margin: 0 }, text: "" } },
      { text: { text: "Цахим оюун ухаанд суурилсан багшлахуй ба суралцахуй", options: { x: 0.5, y: 5.2, w: 6.5, h: 0.3, fontSize: 10, color: C.text2, margin: 0 } } },
    ],
    slideNumber: { x: 9.0, y: 5.2, w: 0.5, h: 0.3, fontSize: 10, color: C.text2, align: "right" },
  });

  // icons
  const I = {};
  const list = {
    brain: fa.FaBrain, clock: fa.FaClock, users: fa.FaUsers, folder: fa.FaFolderOpen,
    target: fa.FaBullseye, cogs: fa.FaCogs, robot: fa.FaRobot, book: fa.FaBookOpen,
    chart: fa.FaChartLine, shield: fa.FaShieldAlt, check: fa.FaCheckCircle, lightbulb: fa.FaLightbulb,
    user: fa.FaUserGraduate, comments: fa.FaComments, lock: fa.FaLock, balance: fa.FaBalanceScale,
    pen: fa.FaPenFancy, image: fa.FaImage, star: fa.FaStar, file: fa.FaFileAlt, arrow: fa.FaArrowRight,
    teacher: fa.FaChalkboardTeacher, search: fa.FaSearch, video: fa.FaVideo,
    globe: fa.FaGlobeAsia, sync: fa.FaSyncAlt, layer: fa.FaLayerGroup, clip: fa.FaClipboardCheck, home: fa.FaHome,
    warn: fa.FaExclamationTriangle, paperclip: fa.FaPaperclip, calendar: fa.FaCalendarAlt, magic: fa.FaMagic,
    list: fa.FaListOl, hand: fa.FaHandshake, eye: fa.FaEye, heart: fa.FaHeart, flag: fa.FaFlagCheckered,
  };
  for (const [k, v] of Object.entries(list)) {
    I[k + "W"] = await icon(v, "FFFFFF");
    I[k + "D"] = await icon(v, HEX.dk1);
    I[k + "M"] = await icon(v, HEX.accent1);
  }

  const circleIcon = (s, key, x, y, d, fill, name) => {
    s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { type: "none" }, objectName: name + " circle" });
    const p = d * 0.25;
    s.addImage({ data: I[key + "W"], x: x + p, y: y + p, w: d - 2 * p, h: d - 2 * p, altText: name, objectName: name + " icon" });
  };
  const card = (s, x, y, w, h, fill, name) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h, fill: { color: fill }, line: { type: "none" }, rectRadius: 0.12, objectName: name,
    shadow: { type: "outer", color: "1B1F4B", opacity: 0.12, blur: 8, offset: 2, angle: 90 },
  });
  const T = (s, text, o) => s.addText(text, Object.assign({ isTextBox: true, margin: 0 }, o));

  // Decorative "neural network" motif for dark slides
  const network = (s, ox, oy) => {
    const nodes = [[0, 0.6], [0, 1.6], [0, 2.6], [1.1, 0.1], [1.1, 1.1], [1.1, 2.1], [1.1, 3.1], [2.2, 1.1], [2.2, 2.1]];
    const edges = [[0, 3], [0, 4], [1, 4], [1, 5], [2, 5], [2, 6], [0, 5], [1, 3], [2, 4], [3, 7], [4, 7], [4, 8], [5, 7], [5, 8], [6, 8]];
    edges.forEach(([a, b], i) => {
      const [x1, y1] = nodes[a], [x2, y2] = nodes[b];
      s.addShape(pres.shapes.LINE, {
        x: ox + Math.min(x1, x2) + 0.12, y: oy + Math.min(y1, y2) + 0.12,
        w: Math.abs(x2 - x1), h: Math.max(Math.abs(y2 - y1), 0.001),
        flipV: y2 < y1, line: { color: C.accent6, width: 1, transparency: 55 }, objectName: "edge " + i,
      });
    });
    nodes.forEach(([x, y], i) => s.addShape(pres.shapes.OVAL, {
      x: ox + x, y: oy + y, w: 0.24, h: 0.24,
      fill: { color: i >= 7 ? C.accent3 : i >= 3 ? C.accent1 : C.accent2 }, line: { type: "none" }, objectName: "node " + i,
    }));
  };


  // ================= helpers =================
  const SEC = {
    intro: "Танилцуулга", s1: "1. Удиртгал", s2: "2. Онолын үндэс", s3: "3. Систем", s4: "4. Хичээлийн жишээ",
    s5: "5. Хувийн хавтас", s6: "6. Хэрэгжилт, үр нөлөө", s7: "7. Ёс зүй", s8: "8. Дүгнэлт",
  };
  let curSec = null;
  const content = (sec, title, notes) => {
    if (curSec !== sec) { pres.addSection({ title: sec }); curSec = sec; }
    const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
    s.addText(title, { placeholder: "title" });
    T(s, sec.toUpperCase(), { x: 6.2, y: 5.2, w: 2.7, h: 0.3, fontSize: 9, bold: true, color: C.accent2, align: "right", charSpacing: 1 });
    if (notes) s.addNotes(notes);
    return s;
  };
  const dark = (sec, notes) => {
    if (curSec !== sec) { pres.addSection({ title: sec }); curSec = sec; }
    const s = pres.addSlide({ masterName: "DARK_TITLE", sectionTitle: sec });
    if (notes) s.addNotes(notes);
    return s;
  };
  const table = (s, rows, colW, o = {}) => {
    const fs = o.fs || 11;
    const data = rows.map((r, i) => r.map((v, j) => ({
      text: v, options: i === 0
        ? { bold: true, color: HEX.lt1, fill: { color: o.head || HEX.dk1 }, fontSize: fs + 1 }
        : { fontSize: fs, color: HEX.dk1, bold: j === 0 && o.firstBold !== false, fill: { color: i % 2 ? HEX.lt2 : "FFFFFF" } },
    })));
    s.addTable(data, {
      x: o.x || 0.5, y: o.y || 1.3, w: colW.reduce((a, b) => a + b, 0), colW, rowH: o.rowH || 0.42,
      border: { type: "solid", pt: 0.75, color: "D5D8EE" }, valign: "middle", margin: 0.07, fontFace: "Calibri",
      objectName: o.name || "table",
    });
  };
  const numDot = (s, n, x, y, d, fill) => {
    s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill || C.accent1 }, line: { type: "none" }, objectName: "num " + n });
    T(s, String(n), { x, y, w: d, h: d, fontSize: d > 0.5 ? 16 : 12, bold: true, color: C.background1, align: "center", valign: "middle", fontFace: "Arial" });
  };
  const headBody = (h, d, hs = 15, ds = 13) => [
    { text: h, options: { bold: true, fontSize: hs, color: C.text1, breakLine: true } },
    { text: d, options: { fontSize: ds, color: C.text2 } },
  ];
  const ACC = [C.accent1, C.accent2, C.accent3, C.accent4, C.accent5];

  // ================= 1. Title =================
  let s = dark(SEC.intro, "Сайн байцгаана уу. Би өнөөдөр цахим оюун ухаанд суурилсан багшлахуй ба суралцахуй дэд сэдвийн хүрээнд өөрийн бүтээсэн хиймэл оюун ухаанд суурилсан хичээлийн төлөвлөгөө боловсруулах, сурагчдын бүтээлийг хувийн хавтсанд цуглуулах системийг танилцуулна.");
  T(s, "ДЭД СЭДЭВ: ЦАХИМ ОЮУН УХААНД СУУРИЛСАН БАГШЛАХУЙ БА СУРАЛЦАХУЙ", { x: 0.6, y: 0.7, w: 6.6, h: 0.5, fontSize: 11, bold: true, color: C.accent1, charSpacing: 1 });
  s.addText("Хиймэл оюун ухаанд суурилсан хичээлийн төлөвлөгөө ба хувийн хавтсанд бүтээл хийх систем", { placeholder: "title" });
  s.addText("Илтгэгч: [Таны нэр], [Сургууль / байгууллага]\nЗаах аргын салбар хурал · 2026", { placeholder: "body" });
  network(s, 7.0, 1.0);

  // ================= 2. Agenda =================
  s = content(SEC.intro, "Илтгэлийн агуулга", "Илтгэл найман хэсэгтэй. Удиртгал, онолын үндэс, системийн бүтэц, жишээ хичээл, хувийн хавтас, хэрэгжилт ба үр нөлөө, ёс зүй, дүгнэлт ба санал.");
  const agenda = [
    ["Удиртгал", "Ач холбогдол, асуудал, зорилго"], ["Онолын үндэс", "ЮНЕСКО, Блум, эргэх холбоо"],
    ["Системийн бүтэц", "3 модуль, 5 алхам, хэрэгсэл"], ["Хичээлийн жишээ", "Төлөвлөгөө, даалгавар, шалгуур"],
    ["Хувийн хавтас", "Бүтэц, алхам, эргэх холбоо"], ["Хэрэгжилт, үр нөлөө", "Үзүүлэлт, өмнө ба дараа"],
    ["Ёс зүй", "5 зарчим, дотоод журам"], ["Дүгнэлт ба санал", "Цаашдын алхам, хавсралт"],
  ];
  agenda.forEach(([h, d], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.5 + col * 4.6, y = 1.25 + row * 0.95;
    card(s, x, y, 4.4, 0.8, C.background2, "agenda " + (i + 1));
    numDot(s, String(i + 1).padStart(2, "0"), x + 0.15, y + 0.12, 0.56, i % 2 ? C.accent2 : C.accent1);
    T(s, headBody(h, d, 14, 11), { x: x + 0.9, y: y + 0.08, w: 3.4, h: 0.64, valign: "middle" });
  });

  // ================= 1. Удиртгал =================
  s = content(SEC.s1, "Яагаад одоо? Сэдвийн ач холбогдол",
    "2022 оноос генератив ХОУ олон нийтэд нээлттэй болсон. ЮНЕСКО 2023 онд боловсролд генератив ХОУ ашиглах удирдамж, 2024 онд багшийн ХОУ-ын чадамжийн хүрээг гаргасан. Манай улсад ч боловсролын цахим шилжилтийн бодлого хэрэгжиж байгаа тул ХОУ-г системтэй, ёс зүйтэй нэвтрүүлэх загвар хэрэгтэй байна.");
  const ms = [
    ["2022", "Генератив ХОУ олон нийтэд", "ChatGPT, Claude, Gemini зэрэг хэрэгсэл хэнд ч нээлттэй болов", C.accent2],
    ["2023", "ЮНЕСКО-гийн удирдамж", "Боловсрол, судалгаанд генератив ХОУ-г хүн төвтэй ашиглах зөвлөмж", C.accent1],
    ["2024", "Багшийн ХОУ-ын чадамж", "5 хэмжээс, 3 түвшинтэй чадамжийн хүрээ", C.accent3],
    ["Одоо", "Сургуулийн практикт", "ХОУ-г системтэй, ёс зүйтэй нэвтрүүлэх загвар хэрэгтэй", C.accent4],
  ];
  s.addShape(pres.shapes.LINE, { x: 0.9, y: 1.85, w: 8.2, h: 0, line: { color: C.accent6, width: 3 }, objectName: "timeline" });
  ms.forEach(([yr, h, d, col], i) => {
    const x = 0.5 + i * 2.3;
    s.addShape(pres.shapes.OVAL, { x: x + 0.15, y: 1.6, w: 0.5, h: 0.5, fill: { color: col }, line: { color: "FFFFFF", width: 3 }, objectName: "milestone " + yr });
    T(s, yr, { x, y: 2.25, w: 2.1, h: 0.55, fontSize: 26, bold: true, color: col, fontFace: "Arial" });
    T(s, headBody(h, d, 14, 12), { x, y: 2.85, w: 2.05, h: 1.9, valign: "top" });
  });

  s = content(SEC.s1, "Тулгамдсан дөрвөн асуудал",
    "Багш нарт дөрвөн гол бэрхшээл тулгардаг: төлөвлөлтөд их цаг, сурагчдын ялгаатай хэрэгцээ, бүтээл тарамдсан байдал, ХОУ-г системгүй ашиглах.");
  [["clock", C.accent3, "Төлөвлөлтөд их цаг", "Төлөвлөгөө, ажлын хуудас, шалгуурыг гараар бэлтгэдэг тул сурагчтай ажиллах цаг хомсдоно."],
   ["users", C.accent2, "Ялгаатай хэрэгцээ", "Нэг ангид өөр түвшний сурагчид: сайн сурагч уйдаж, хоцрогдолтой нь бухимддаг."],
   ["folder", C.accent4, "Бүтээл тарамдсан", "Бүтээл дэвтэр, утас, мессенжерт тарж, ахицыг нотлох боломжгүй."],
   ["robot", C.accent5, "ХОУ-г системгүй ашиглах", "Нийтлэг загвар, журам байхгүй тул үр дүн тогтворгүй, хуулбарлах эрсдэлтэй."]]
    .forEach(([ic, col, h, d], i) => {
      const x = 0.5 + (i % 2) * 4.6, y = 1.3 + Math.floor(i / 2) * 1.85;
      card(s, x, y, 4.4, 1.65, C.background2, "problem " + (i + 1));
      circleIcon(s, ic, x + 0.25, y + 0.3, 0.8, col, h);
      T(s, headBody(h, d, 16, 13), { x: x + 1.25, y: y + 0.15, w: 3.0, h: 1.35, valign: "middle" });
    });

  s = content(SEC.s1, "Зорилго ба таван зорилт", "Зорилго: ХОУ-г багшийн туслах болгон ашиглаж чанартай хичээл төлөвлөх, сурагчийн бүтээлийг нэг дор цуглуулж ахицыг нотлох системийг боловсруулж турших. Үүний тулд таван зорилт дэвшүүлсэн.");
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 1.3, w: 3.6, h: 3.6, fill: { color: C.text1 }, line: { type: "none" }, rectRadius: 0.15, objectName: "goal panel" });
  s.addImage({ data: I.targetM, x: 0.8, y: 1.55, w: 0.65, h: 0.65, altText: "Зорилго", objectName: "goal icon" });
  T(s, "ЗОРИЛГО", { x: 0.8, y: 2.35, w: 3.0, h: 0.35, fontSize: 12, bold: true, color: C.accent1, charSpacing: 2 });
  T(s, "ХОУ-г багшийн туслах болгон ашиглаж чанартай хичээл төлөвлөх, сурагчийн бүтээлийг нэг дор цуглуулж ахицыг нотлох системийг боловсруулж турших", { x: 0.8, y: 2.75, w: 3.05, h: 2.0, fontSize: 14, color: C.background1, valign: "top" });
  ["Олон улсын зөвлөмж, онол, арга зүйг судлах", "Монгол хэл дээрх промпт загварын сан бий болгох",
   "Ялгавартай даалгавар, шалгуурыг ХОУ-аар бэлтгэж багш хянах", "Сурагчийн бүтээлийг хувийн хавтсанд цуглуулах",
   "Үр нөлөөг ажиглалт, санал асуулгаар үнэлэх"].forEach((g, i) => {
    const y = 1.3 + i * 0.73;
    numDot(s, i + 1, 4.45, y + 0.1, 0.5, ACC[i]);
    T(s, g, { x: 5.15, y, w: 4.35, h: 0.7, fontSize: 14, color: C.text1, valign: "middle" });
  });

  s = content(SEC.s1, "Ажлын арга зүй",
    "Ажлыг төлөвлөх, хэрэгжүүлэх, ажиглах, эргэцүүлэх гэсэн үйл ажиллагааны судалгааны мөчлөгөөр гүйцэтгэсэн. Өгөгдлийг таван аргаар цуглуулсан.");
  const cyc = [["Төлөвлөх", 1.55, 1.3, C.accent2], ["Хэрэгжүүлэх", 2.85, 2.45, C.accent1], ["Ажиглах", 1.55, 3.6, C.accent3], ["Эргэцүүлэх", 0.25, 2.45, C.accent4]];
  s.addShape(pres.shapes.OVAL, { x: 1.0, y: 1.85, w: 2.75, h: 2.75, fill: { type: "none" }, line: { color: C.accent6, width: 2, dashType: "dash" }, objectName: "cycle ring" });
  s.addImage({ data: I.syncD, x: 2.1, y: 2.95, w: 0.55, h: 0.55, altText: "мөчлөг", objectName: "cycle icon" });
  cyc.forEach(([t, x, y, col]) => {
    s.addShape(pres.shapes.OVAL, { x, y, w: 1.65, h: 1.0, fill: { color: col }, line: { type: "none" }, objectName: "cycle " + t });
    T(s, t, { x, y, w: 1.65, h: 1.0, fontSize: 13, bold: true, color: C.background1, align: "center", valign: "middle" });
  });
  [["search", "Баримт бичгийн шинжилгээ", "ЮНЕСКО-гийн удирдамж, хөтөлбөр"], ["eye", "Ажиглалт", "Сурагчийн оролцоо, идэвх"],
   ["clock", "Цаг хэмжилт", "Төлөвлөлтөд зарцуулсан хугацаа"], ["folder", "Бүтээлийн шинжилгээ", "Хувийн хавтас, шалгуур"],
   ["comments", "Санал асуулга", "Сурагч, эцэг эхийн сэтгэл ханамж"]].forEach(([ic, h, d], i) => {
    const y = 1.3 + i * 0.73;
    circleIcon(s, ic, 5.0, y + 0.07, 0.55, ACC[i], h);
    T(s, headBody(h, d, 14, 12), { x: 5.75, y, w: 3.75, h: 0.7, valign: "middle" });
  });

  s = content(SEC.s1, "Шинэлэг тал", "Системийн шинэлэг тал нь дөрвөн зүйлд оршино.");
  [["layer", "Нэгдсэн тогтолцоо", "Төлөвлөлт, ялгавартай даалгавар, үнэлгээ, бүтээлийн сан нэг системд"],
   ["magic", "Монгол промпт сан", "Багш шууд бөглөж ашиглах 9 промпт загвар"],
   ["clip", "Заавал хяналт", "Багшийн хяналтын алхам ажлын урсгалд заавал багтсан"],
   ["hand", "Үнэгүй хэрэгсэл", "Google Drive, Padlet, Canva зэргээр хэрэгжинэ"]].forEach(([ic, h, d], i) => {
    const x = 0.5 + i * 2.3;
    card(s, x, 1.35, 2.1, 3.5, C.background2, "novelty " + (i + 1));
    circleIcon(s, ic, x + 0.6, 1.6, 0.9, ACC[i], h);
    T(s, h, { x: x + 0.15, y: 2.7, w: 1.8, h: 0.6, fontSize: 15, bold: true, color: C.text1, align: "center", valign: "middle" });
    T(s, d, { x: x + 0.15, y: 3.35, w: 1.8, h: 1.4, fontSize: 12, color: C.text2, align: "center", valign: "top" });
  });

  // ================= 2. Онол =================
  s = content(SEC.s2, "Генератив ХОУ: боломж ба хязгаарлалт",
    "Генератив ХОУ нь том хэлний загвар ашиглан промптод тулгуурлан шинэ агуулга үүсгэдэг. Хурдан, олон хувилбар гаргадаг боловч заримдаа үнэмшилтэй мэт буруу мэдээлэл гаргадаг тул багшийн хяналт зайлшгүй.");
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 1.3, w: 3.2, h: 3.6, fill: { color: C.text1 }, line: { type: "none" }, rectRadius: 0.15, objectName: "def panel" });
  s.addImage({ data: I.brainM, x: 0.8, y: 1.55, w: 0.65, h: 0.65, altText: "ХОУ", objectName: "def icon" });
  T(s, "ТОДОРХОЙЛОЛТ", { x: 0.8, y: 2.35, w: 2.7, h: 0.35, fontSize: 12, bold: true, color: C.accent1, charSpacing: 2 });
  T(s, "Их өгөгдөл дээр сургагдсан том хэлний загвар (LLM) ашиглан хэрэглэгчийн зааварт (промпт) тулгуурлан шинэ текст, зураг, асуулт үүсгэдэг технологи", { x: 0.8, y: 2.75, w: 2.65, h: 2.0, fontSize: 13, color: C.background1, valign: "top" });
  const pros = ["Секундэд ноорог, санаа гаргана", "Нэг агуулгыг олон түвшинд хувиргана", "Асуулт, тест, шалгуурыг хурдан бэлтгэнэ", "Багшийн цагийг хэмнэнэ"];
  const cons = ["Буруу, зохиомол мэдээлэл гаргаж болно", "Гадаад орчны жишээ ихтэй", "Хувийн нууцын эрсдэлтэй", "Сурагч хуулбарлах эрсдэлтэй"];
  [[pros, "Боломж", C.accent1, "check"], [cons, "Хязгаарлалт", C.accent4, "warn"]].forEach(([items, h, col, ic], k) => {
    const x = 4.0 + k * 2.8;
    card(s, x, 1.3, 2.6, 3.6, C.background2, h);
    circleIcon(s, ic, x + 0.2, 1.45, 0.55, col, h);
    T(s, h, { x: x + 0.85, y: 1.45, w: 1.6, h: 0.55, fontSize: 16, bold: true, color: C.text1, valign: "middle" });
    T(s, items.map((t, j) => ({ text: t, options: { bullet: true, breakLine: j < items.length - 1 } })),
      { x: x + 0.2, y: 2.15, w: 2.25, h: 2.6, fontSize: 13, color: C.text2, valign: "top", paraSpaceAfter: 8 });
  });

  s = content(SEC.s2, "ЮНЕСКО: багшийн ХОУ-ын чадамжийн хүрээ",
    "ЮНЕСКО 2024 онд багшийн ХОУ-ын чадамжийг таван хэмжээс, гурван түвшинд тодорхойлсон. Миний систем таван хэмжээс бүртэй уялдсан.");
  table(s, [["Хэмжээс", "Агуулга", "Системд хэрхэн тусгасан"],
    ["Хүн төвтэй хандлага", "ХОУ хүний шийдвэрийг дэмжинэ", "Эцсийн шийдвэрийг багш гаргана"],
    ["ХОУ-ын ёс зүй", "Нууцлал, шударга байдал, хариуцлага", "5 зарчим, дотоод журам"],
    ["ХОУ-ын суурь, хэрэглээ", "Хэрхэн ажилладаг, хязгаарлалт", "Промпт сан, хяналтын алхам"],
    ["ХОУ-ын педагоги", "Заах, суралцахуйд нэвтрүүлэх", "Хичээлийн 5 үе шатанд"],
    ["Мэргэжлийн хөгжил", "ХОУ-г өөрийгөө хөгжүүлэхэд", "ЗАН-аар туршлага солилцох"]], [2.8, 3.2, 3.0], { rowH: 0.47, fs: 12 });
  ["Эзэмших", "Гүнзгийрүүлэх", "Бүтээх"].forEach((t, i) => {
    const x = 0.5 + i * 3.05;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 4.4, w: 2.85, h: 0.5, fill: { color: ACC[i] }, line: { type: "none" }, rectRadius: 0.25, objectName: "level " + t });
    T(s, `Түвшин ${i + 1}: ${t}`, { x, y: 4.4, w: 2.85, h: 0.5, fontSize: 13, bold: true, color: C.background1, align: "center", valign: "middle" });
  });

  s = content(SEC.s2, "Блумын таксономи ба ХОУ-д өгөх даалгавар",
    "Суралцахуйн зорилт, даалгаврыг Блумын шинэчилсэн таксономийн түвшингээр төлөвлөсөн. ХОУ-д промпт өгөхдөө түвшинг тодорхой заах нь даалгаврын чанарыг эрс сайжруулдаг.");
  const bloom = [["Бүтээх", "Бие даасан төслийн 3 сэдэв санал болго"], ["Үнэлэх", "Мэтгэлцээний 2 байр суурийн асуулт бэлтгэ"],
    ["Задлан шинжлэх", "Хоёр үзэгдлийг харьцуулах хүснэгт гарга"], ["Хэрэглэх", "Бодит нөхцөлтэй 3 бодлого зохио"],
    ["Ойлгох", "Ойлголтыг өдөр тутмын жишээгээр тайлбарла"], ["Сэргээн санах", "Гол нэр томьёоны 10 асуулт үүсгэ"]];
  const bc = [C.accent4, C.accent3, C.accent2, C.accent5, C.accent1, C.accent6];
  bloom.forEach(([lv, ex], i) => {
    const w = 1.6 + i * 0.35, y = 1.3 + i * 0.6;
    s.addShape(pres.shapes.RECTANGLE, { x: 0.5 + (3.35 - w) / 2, y, w, h: 0.52, fill: { color: bc[i] }, line: { type: "none" }, objectName: "bloom " + lv });
    T(s, lv, { x: 0.5 + (3.35 - w) / 2, y, w, h: 0.52, fontSize: 13, bold: true, color: i === 5 ? C.text1 : C.background1, align: "center", valign: "middle" });
    T(s, "“" + ex + "”", { x: 4.2, y, w: 5.3, h: 0.52, fontSize: 13, color: C.text1, valign: "middle", italic: true });
  });
  T(s, "ДЭЭД ТҮВШИН ↑", { x: 4.2, y: 1.0, w: 3, h: 0.25, fontSize: 9, bold: true, color: C.text2 });

  s = content(SEC.s2, "Ялгавартай сургалт ба эргэх холбоо",
    "Томлинсоны ялгавартай сургалтын дагуу даалгаврыг гурван түвшинд хуваасан. Эргэх холбоо нь Хэтти, Тимперлийн гурван асуултад тулгуурласан: би хаашаа явж байна, хэрхэн явж байна, дараа нь юу хийх вэ.");
  T(s, "Ялгавартай сургалт (Tomlinson)", { x: 0.5, y: 1.3, w: 4.2, h: 0.4, fontSize: 15, bold: true, color: C.accent2 });
  [["Суурь", "Сэргээн санах, ойлгох", C.accent1], ["Дунд", "Хэрэглэх, задлан шинжлэх", C.accent2], ["Ахисан", "Үнэлэх, бүтээх", C.accent3]]
    .forEach(([h, d, col], i) => {
      const y = 1.85 + i * 1.0;
      card(s, 0.5, y, 4.2, 0.85, C.background2, "level " + h);
      s.addShape(pres.shapes.OVAL, { x: 0.7, y: y + 0.17, w: 0.5, h: 0.5, fill: { color: col }, line: { type: "none" }, objectName: "dot " + h });
      T(s, "●".repeat(i + 1), { x: 0.7, y: y + 0.17, w: 0.5, h: 0.5, fontSize: 8, color: C.background1, align: "center", valign: "middle" });
      T(s, headBody(h, d, 15, 12), { x: 1.4, y: y + 0.05, w: 3.2, h: 0.75, valign: "middle" });
    });
  T(s, "Эргэх холбоо (Hattie & Timperley)", { x: 5.2, y: 1.3, w: 4.3, h: 0.4, fontSize: 15, bold: true, color: C.accent2 });
  [["flag", "Би хаашаа явж байна?", "Зорилго, шалгуур"], ["chart", "Би хэрхэн явж байна?", "Одоогийн түвшин, сайн тал"], ["arrow", "Дараа нь юу хийх вэ?", "Нэг тодорхой алхам"]]
    .forEach(([ic, h, d], i) => {
      const y = 1.85 + i * 1.0;
      circleIcon(s, ic, 5.2, y + 0.1, 0.65, ACC[i + 1], h);
      T(s, headBody(h, d, 15, 12), { x: 6.05, y, w: 3.45, h: 0.85, valign: "middle" });
    });

  // ================= 3. Систем =================
  s = content(SEC.s3, "Системийн бүтэц: гурван модуль",
    "Систем гурван модультай. Эхний модульд багш хичээлийн зорилт, үйл ажиллагааг тодорхойлно. Хоёрдугаарт ХОУ туслах нь промпт сангийн тусламжтай даалгавар, асуулт, шалгуур санал болгоно. Гуравдугаарт сурагч бүтээлээ хувийн хавтсандаа байршуулж эргэх холбоо авна.");
  [["book", C.accent2, "1. Хичээлийн төлөвлөгөө", ["Суралцахуйн зорилт", "5 үе шаттай загвар", "Үнэлгээний шалгуур"]],
   ["robot", C.accent1, "2. ХОУ туслах", ["9 промпт загвар", "Даалгавар, асуулт үүсгэх", "Түвшинд тохируулах"]],
   ["folder", C.accent3, "3. Хувийн хавтас", ["6 хэсэгтэй хавтас", "Эргэх холбоо, тусгал", "Ахицын нотолгоо"]]]
    .forEach(([ic, col, h, items], i) => {
      const x = 0.5 + i * 3.15;
      card(s, x, 1.3, 2.65, 3.6, C.background2, "module " + (i + 1));
      circleIcon(s, ic, x + 0.95, 1.5, 0.75, col, h);
      T(s, h, { x: x + 0.15, y: 2.35, w: 2.35, h: 0.5, fontSize: 15, bold: true, color: C.text1, align: "center" });
      T(s, items.map((t, j) => ({ text: t, options: { bullet: true, breakLine: j < items.length - 1 } })),
        { x: x + 0.25, y: 2.95, w: 2.25, h: 1.8, fontSize: 13, color: C.text2, valign: "top", paraSpaceAfter: 6 });
      if (i < 2) s.addImage({ data: I.arrowD, x: x + 2.75, y: 2.85, w: 0.32, h: 0.32, altText: "дараагийн модуль", objectName: "arrow " + (i + 1) });
    });

  s = content(SEC.s3, "Ажлын урсгал: таван алхам",
    "Ажлын урсгал таван алхамтай. Гурав дахь алхам буюу багшийн хяналт хамгийн чухал: ХОУ-ын гаргасныг хяналтын хуудсаар шалгаж, засварласны дараа л сурагчдад хүргэнэ.");
  [["target", "Зорилт тодорхойлох", "Хөтөлбөрөөс зорилт сонгох", "≈5 мин"], ["robot", "ХОУ-аар төлөвлөх", "Промпт загвараар ноорог", "≈10 мин"],
   ["search", "Багш хянах", "Хяналтын хуудсаар шалгах", "≈10–15 мин"], ["pen", "Сурагч бүтээх", "Даалгавар, хавтсанд хадгалах", "хичээлд"],
   ["comments", "Эргэх холбоо", "Шалгуураар үнэлэх, тусгал", "хичээлд"]].forEach(([ic, h, d, t], i) => {
    const cx = 1.0 + i * 2.0;
    if (i < 4) s.addShape(pres.shapes.LINE, { x: cx + 0.42, y: 2.0, w: 1.16, h: 0, line: { color: C.accent6, width: 3 }, objectName: "link " + i });
    circleIcon(s, ic, cx - 0.42, 1.58, 0.84, i === 2 ? C.accent3 : C.accent2, h);
    T(s, "АЛХАМ " + (i + 1), { x: cx - 0.85, y: 2.6, w: 1.7, h: 0.3, fontSize: 11, bold: true, color: C.accent1, align: "center" });
    T(s, h, { x: cx - 0.9, y: 2.9, w: 1.8, h: 0.55, fontSize: 14, bold: true, color: C.text1, align: "center", valign: "top" });
    T(s, d, { x: cx - 0.85, y: 3.5, w: 1.7, h: 0.75, fontSize: 12, color: C.text2, align: "center", valign: "top" });
    T(s, t, { x: cx - 0.85, y: 4.3, w: 1.7, h: 0.3, fontSize: 11, italic: true, color: C.accent2, align: "center" });
  });

  s = content(SEC.s3, "Ашигласан хэрэгслүүд",
    "Бүх хэрэгсэл үнэгүй эсвэл боловсролын үнэгүй эрхтэй тул аль ч сургуульд хэрэгжүүлэх боломжтой.");
  [["robot", "ChatGPT / Claude / Gemini", "Төлөвлөгөө, даалгавар, шалгуур"], ["image", "Canva", "Ажлын хуудас, постер, слайд"],
   ["folder", "Google Drive / Classroom", "Хувийн хавтас, даалгавар"], ["layer", "Padlet", "Ангийн самбар, үе тэнгийн сэтгэгдэл"],
   ["list", "Google Forms", "Санал асуулга, богино тест"]].forEach(([ic, h, d], i) => {
    const x = 0.5 + i * 1.84;
    card(s, x, 1.35, 1.68, 3.5, C.background2, "tool " + h);
    circleIcon(s, ic, x + 0.39, 1.6, 0.9, ACC[i], h);
    T(s, h, { x: x + 0.1, y: 2.7, w: 1.48, h: 0.8, fontSize: 13, bold: true, color: C.text1, align: "center", valign: "middle" });
    T(s, d, { x: x + 0.1, y: 3.55, w: 1.48, h: 1.2, fontSize: 12, color: C.text2, align: "center", valign: "top" });
  });

  // ================= 4. Жишээ =================
  s = content(SEC.s4, "Жишээ хичээл: ерөнхий мэдээлэл",
    "Жишээ болгон бүх хичээлд холбогдох “Байгаль орчны бохирдол ба бидний үүрэг” сэдвийг сонгосон. [Өөрийн хичээлийн сэдвээр солино уу.]");
  table(s, [["Үзүүлэлт", "Агуулга"],
    ["Хичээл / анги", "[Хичээлийн нэр] / [анги]"],
    ["Сэдэв", "Байгаль орчны бохирдол ба бидний үүрэг (жишээ)"],
    ["Хугацаа", "40 минут"],
    ["Суралцахуйн зорилт", "Бохирдлын төрөл, шалтгааныг тайлбарлаж, өөрийн орчинд шийдэл санал болгох"],
    ["Амжилтын шалгуур", "Би 3 төрлийг нэрлэж, шалтгааныг харьцуулж, шийдэл санал болгож чадна"],
    ["Хэрэглэгдэхүүн", "Проектор, 3 түвшний ажлын хуудас, A3 цаас, таблет, шалгуур"],
    ["ХОУ-ын хэрэгсэл", "Claude / ChatGPT (багш), Canva (сурагч)"]], [2.6, 6.4], { rowH: 0.44, fs: 12 });

  s = content(SEC.s4, "Хичээлийн явц ба ХОУ-ын дэмжлэг",
    "Үе шат бүрт багш, сурагчийн үйл ажиллагааны хажууд ХОУ ямар дэмжлэг үзүүлэхийг тусгасан. Дэлгэрэнгүйг Хавсралт 1-ээс үзнэ үү.");
  table(s, [["Үе шат", "Багш", "Сурагч", "ХОУ-ын дэмжлэг"],
    ["Сэдэлжүүлэх · 5'", "Бохирдлын зураг, асуулт", "Таамаглал дэвшүүлэх", "Сонирхол татах асуулт, кейс"],
    ["Шинэ мэдлэг · 10'", "Төрөл, шалтгааныг тайлбарлах", "Тэмдэглэх, асуух", "Энгийн тайлбар, схем"],
    ["Дадлага · 10'", "3 түвшний хуудас тараах", "Түвшиндээ гүйцэтгэх", "3 түвшний даалгавар"],
    ["Бүтээл · 10'", "Багийг чиглүүлэх", "Постер хийж хавтсанд хадгалах", "Санаа, загвар"],
    ["Үнэлгээ · 5'", "Шалгуураар үнэлэх", "Өөрийн үнэлгээ, тусгал", "Шалгуур, эргэх холбоо"]], [1.9, 2.5, 2.4, 2.2], { rowH: 0.62, fs: 12 });

  s = content(SEC.s4, "Ялгавартай даалгавар: гурван түвшин",
    "ХОУ-аар үүсгэж, багш хянан засварласан гурван түвшний даалгавар. Сурагч өөрийн түвшнээс эхэлж, дуусгавал дараагийн түвшинг оролдоно. Ажлын хуудас, хариултын түлхүүрийг Хавсралт 4-т орууллаа.");
  [["СУУРЬ ●", C.accent1, "Сэргээн санах, ойлгох", ["Бохирдлын төрлийг нэрлэх", "Төрөл бүрт жишээ бичих", "Бууруулах нэг арга бичих"]],
   ["ДУНД ●●", C.accent2, "Хэрэглэх, задлан шинжлэх", ["Төрөл–шалтгаан–үр дагавар хүснэгт", "Агаар ба усны бохирдлыг харьцуулах", "Гэр бүлийн нөлөөг тайлбарлах"]],
   ["АХИСАН ●●●", C.accent3, "Үнэлэх, бүтээх", ["Сургуульд 3 алхамт төлөвлөгөө", "Алхам бүрийг үндэслэх", "Саад, түүнийг даван туулах арга"]]]
    .forEach(([h, col, b, items], i) => {
      const x = 0.5 + i * 3.07;
      card(s, x, 1.3, 2.87, 3.6, C.background2, "task " + h);
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.3, w: 2.87, h: 0.6, fill: { color: col }, line: { type: "none" }, rectRadius: 0.12, objectName: "task head " + i });
      T(s, h, { x: x + 0.2, y: 1.3, w: 2.5, h: 0.6, fontSize: 15, bold: true, color: C.background1, valign: "middle" });
      T(s, b, { x: x + 0.2, y: 2.05, w: 2.5, h: 0.4, fontSize: 12, italic: true, color: C.accent2 });
      T(s, items.map((t, j) => ({ text: t, options: { bullet: { type: "number" }, breakLine: j < items.length - 1 } })),
        { x: x + 0.2, y: 2.5, w: 2.5, h: 2.2, fontSize: 13, color: C.text1, valign: "top", paraSpaceAfter: 8 });
    });

  s = content(SEC.s4, "Үнэлгээний шалгуур (rubric)",
    "Шалгуурыг даалгавар өгөхөөс өмнө сурагчдад танилцуулдаг. ХОУ-ын ашиглалтын ил тод байдлыг тусдаа шалгуур болгосон. Оноо бүртгэх хүснэгтийг Хавсралт 5-аас үзнэ үү.");
  table(s, [["Шалгуур", "4 · Маш сайн", "3 · Сайн", "2 · Хангалттай", "1 · Хөгжүүлэх"],
    ["Агуулгын зөв байдал", "Бүгд зөв, гүнзгий", "Ихэнх нь зөв", "Зарим алдаатай", "Олон алдаатай"],
    ["Шийдлийн бүтээлч байдал", "Шинэлэг, үндэслэлтэй", "Бодит, үндэслэлтэй", "Ерөнхий", "Тодорхойгүй"],
    ["Дүрслэл, бүтэц", "Цэгцтэй, уран", "Цэгцтэй", "Хэсэгчлэн", "Цэгцгүй"],
    ["Багийн ажиллагаа", "Бүгд идэвхтэй", "Ихэнх нь", "Цөөн", "Нэг хүн"],
    ["ХОУ-ын ил тод байдал", "Бүрэн тэмдэглэсэн", "Тэмдэглэсэн", "Хэсэгчлэн", "Тэмдэглээгүй"]], [2.4, 1.75, 1.65, 1.6, 1.6], { rowH: 0.62, fs: 12 });

  s = content(SEC.s4, "Промпт загварын жишээ",
    "Багш зөвхөн хаалтан доторх хэсгийг бөглөхөд ХОУ бүрэн төлөвлөгөөний ноорог гаргана. Сайн промптын гурван зарчим: дүр оноох, зорилтыг тодорхой бичих, гаралтын бүтцийг заах.");
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 1.3, w: 5.4, h: 3.6, fill: { color: C.text1 }, line: { type: "none" }, rectRadius: 0.12, objectName: "prompt panel" });
  [C.accent4, C.accent3, C.accent1].forEach((c, i) => s.addShape(pres.shapes.OVAL, { x: 0.75 + i * 0.25, y: 1.5, w: 0.15, h: 0.15, fill: { color: c }, line: { type: "none" }, objectName: "dot " + i }));
  T(s, [
    { text: "Чи бол [анги]-ийн [хичээл]-ийн туршлагатай багш.", options: { breakLine: true } },
    { text: "Сэдэв: [сэдэв]. Хугацаа: 40 минут.", options: { breakLine: true } },
    { text: "Суралцахуйн зорилт: [зорилт].", options: { breakLine: true } },
    { text: " ", options: { breakLine: true } },
    { text: "Гарга:", options: { color: HEX.accent1, bold: true, breakLine: true } },
    { text: "1) 5 үе шаттай хичээлийн төлөвлөгөө", options: { breakLine: true } },
    { text: "2) Суурь / дунд / ахисан түвшний даалгавар", options: { breakLine: true } },
    { text: "3) 4 түвшний үнэлгээний шалгуур", options: { breakLine: true } },
    { text: "4) Сурагчийн тусгалын 3 асуулт", options: {} },
  ], { x: 0.8, y: 1.85, w: 4.9, h: 2.9, fontSize: 13, color: C.background1, fontFace: "Courier New", valign: "top" });
  [["user", "Дүр оноох", "ХОУ-д багшийн дүр, ангийн түвшинг хэлнэ"], ["target", "Зорилт тодорхой", "Хөтөлбөрийн зорилтыг шууд оруулна"],
   ["file", "Бүтэцтэй гаралт", "Ямар хэлбэрээр гаргахыг дугаарлан заана"]].forEach(([ic, h, d], i) => {
    const y = 1.3 + i * 1.22;
    circleIcon(s, ic, 6.2, y + 0.1, 0.65, C.accent2, h);
    T(s, headBody(h, d, 15, 13), { x: 7.0, y, w: 2.5, h: 0.95, valign: "middle" });
  });

  s = content(SEC.s4, "Промпт загварын сан: 9 загвар",
    "Промпт сан хичээлийн бэлтгэлийн бүх шатыг хамарсан есөн загвартай. Бүрэн текстийг Хавсралт 13-т орууллаа.");
  [["Хичээлийн төлөвлөгөө", "5 үе шат, минуттай"], ["Сэдэлжүүлэх асуулт", "3 асуулт, 1 кейс"], ["Ялгавартай даалгавар", "3 түвшин, түлхүүртэй"],
   ["Хялбарчлах / гүнзгийрүүлэх", "Нэг текст, 2 түвшин"], ["Үнэлгээний шалгуур", "4 түвшний rubric"], ["Богино тест", "10 сонгох асуулт"],
   ["Эргэх холбоо", "2 сайн тал, 1 сайжруулах"], ["Тусгалын асуулт", "3 богино асуулт"], ["Эцэг эхэд мэдээлэл", "Долоо хоногийн тойм"]]
    .forEach(([h, d], i) => {
      const x = 0.5 + (i % 3) * 3.07, y = 1.3 + Math.floor(i / 3) * 1.22;
      card(s, x, y, 2.87, 1.05, C.background2, "prompt " + (i + 1));
      numDot(s, i + 1, x + 0.2, y + 0.25, 0.55, ACC[i % 5]);
      T(s, headBody(h, d, 13, 12), { x: x + 0.9, y: y + 0.08, w: 1.9, h: 0.9, valign: "middle" });
    });

  // ================= 5. Хувийн хавтас =================
  s = content(SEC.s5, "Хувийн хавтас (е-портфолио): 6 хэсэг",
    "Сурагч бүр зургаан хэсэгтэй хувийн цахим хавтастай. Энэ нь бүтээлийн сан төдийгүй тусгал, эргэх холбоо, ахиц дэвшлийг нэг дор харуулах нотолгоо болдог.");
  [["user", C.accent2, "Миний тухай", "Зорилго, сонирхол"], ["pen", C.accent1, "Бүтээлүүд", "Эссэ, төсөл, постер"],
   ["image", C.accent3, "Дүрслэл", "Зураг, инфографик"], ["comments", C.accent4, "Эргэх холбоо", "Багш, үе тэнгийнхэн"],
   ["lightbulb", C.accent5, "Тусгал", "Юу сурсан, юуг сайжруулах"], ["chart", C.accent2, "Ахиц дэвшил", "Оноо, өмнө ба дараа"]]
    .forEach(([ic, col, h, d], i) => {
      const x = 0.5 + (i % 3) * 3.07, y = 1.3 + Math.floor(i / 3) * 1.85;
      card(s, x, y, 2.87, 1.65, C.background2, "portfolio " + h);
      circleIcon(s, ic, x + 0.25, y + 0.25, 0.7, col, h);
      T(s, h, { x: x + 1.1, y: y + 0.25, w: 1.65, h: 0.7, fontSize: 15, bold: true, color: C.text1, valign: "middle" });
      T(s, d, { x: x + 0.25, y: y + 1.05, w: 2.45, h: 0.5, fontSize: 13, color: C.text2, valign: "top" });
    });

  s = content(SEC.s5, "Хавтсыг хэрэгжүүлэх алхам",
    "Багш Google Drive-д ангийн хавтас, сурагч бүрт дэд хавтас үүсгэж, зургаан хэсгийн хавтсыг нээнэ. Хандах эрхийг зөвхөн сурагч, багш, эцэг эхээр хязгаарлана. Нэршлийн дүрэм, хяналтын хуудсыг Хавсралт 6-д орууллаа.");
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 1.3, w: 4.0, h: 3.6, fill: { color: C.text1 }, line: { type: "none" }, rectRadius: 0.12, objectName: "tree panel" });
  T(s, ["8а_Хувийн_хавтас/", "└ 8а_Бат_Болд/", "   ├ 01_Миний_тухай", "   ├ 02_Бүтээлүүд", "   ├ 03_Дүрслэл", "   ├ 04_Эргэх_холбоо", "   ├ 05_Тусгал", "   └ 06_Ахиц_дэвшил", " ", "20261015_Бохирдол_Постер.png"]
    .map((t, i, a) => ({ text: t, options: { breakLine: i < a.length - 1, color: i === 9 ? HEX.accent1 : HEX.lt1 } })),
    { x: 0.8, y: 1.5, w: 3.5, h: 3.2, fontSize: 12, fontFace: "Courier New", valign: "top" });
  ["Ангийн хавтас, сурагч бүрт дэд хавтас үүсгэх", "6 хэсгийн хавтас нээж, эрх тохируулах", "Нэршлийн дүрмийг заах",
   "Эхний хичээлд “Миний тухай” бөглөх", "Хичээл бүрийн дараа бүтээл байршуулах", "2 долоо хоног тутам багш шалгах", "Улирлын эцэст эцэг эхэд танилцуулах"]
    .forEach((t, i) => {
      const y = 1.3 + i * 0.52;
      numDot(s, i + 1, 4.8, y + 0.06, 0.4, ACC[i % 5]);
      T(s, t, { x: 5.35, y, w: 4.15, h: 0.52, fontSize: 13, color: C.text1, valign: "middle" });
    });

  s = content(SEC.s5, "Эргэх холбооны загвар",
    "Эргэх холбоо гурван асуултад хариулна. Жишээ: зорилго нь бохирдлын бодит шийдэл санал болгох байсан; шалтгааныг маш тодорхой тайлбарласан; шийдэл бүрт хэн, хэзээ, яаж гэдгийг нэмбэл дээд түвшинд хүрнэ. Маягтыг Хавсралт 8-д орууллаа.");
  [["flag", C.accent2, "Би хаашаа явж байна?", "Зорилго, шалгуурыг сануулах", "“Даалгаврын зорилго нь бохирдлын бодит шийдэл санал болгох байсан.”"],
   ["chart", C.accent1, "Би хэрхэн явж байна?", "Сайн хийсэн зүйл, одоогийн түвшин", "“Шалтгааныг маш тодорхой тайлбарласан байна (3-р түвшин).”"],
   ["arrow", C.accent3, "Дараа нь юу хийх вэ?", "Нэг тодорхой алхам", "“Шийдэл бүрт хэн, хэзээ, яаж гэдгийг нэмбэл 4-р түвшинд хүрнэ.”"]]
    .forEach(([ic, col, h, d, ex], i) => {
      const x = 0.5 + i * 3.07;
      card(s, x, 1.3, 2.87, 3.6, C.background2, "feedback " + (i + 1));
      circleIcon(s, ic, x + 0.25, 1.5, 0.7, col, h);
      T(s, headBody(h, d, 15, 12), { x: x + 0.25, y: 2.35, w: 2.4, h: 1.0, valign: "top" });
      T(s, ex, { x: x + 0.25, y: 3.45, w: 2.4, h: 1.3, fontSize: 12, italic: true, color: C.accent2, valign: "top" });
    });

  // ================= 6. Хэрэгжилт =================
  s = content(SEC.s6, "Хэрэгжүүлсэн үе шат",
    "Ажлыг бэлтгэл, туршилт, хэрэгжүүлэлт, үнэлгээ гэсэн дөрвөн үе шаттай хэрэгжүүлсэн. [Сар бүрийг өөрийн бодит хугацаагаар бөглөнө үү.]");
  [["Бэлтгэл", "[сар]", "Онол судлах, промпт сан, хавтасны загвар"], ["Туршилт", "[сар]", "[Анги]-д турших, сурагчдад сургалт"],
   ["Хэрэгжүүлэлт", "[сар — сар]", "Хичээл бүрт ашиглах, хавтас шинэчлэх"], ["Үнэлгээ", "[сар]", "Ажиглалт, санал асуулга, шинжилгээ"]]
    .forEach(([h, m, d], i) => {
      const x = 0.5 + i * 2.25;
      s.addShape(pres.shapes.CHEVRON, { x, y: 1.4, w: 2.25, h: 0.9, fill: { color: ACC[i] }, line: { type: "none" }, objectName: "phase " + h });
      T(s, h, { x: x + 0.3, y: 1.4, w: 1.65, h: 0.9, fontSize: 14, bold: true, color: C.background1, align: "center", valign: "middle" });
      T(s, m, { x, y: 2.5, w: 2.1, h: 0.4, fontSize: 14, bold: true, color: ACC[i], align: "center" });
      card(s, x + 0.05, 3.0, 2.0, 1.8, C.background2, "phase card " + i);
      T(s, d, { x: x + 0.2, y: 3.1, w: 1.7, h: 1.6, fontSize: 13, color: C.text1, valign: "middle", align: "center" });
    });

  s = content(SEC.s6, "Үр дүнг хэмжих үзүүлэлт",
    "Үр нөлөөг таван үзүүлэлтээр хэмжсэн. Хаалттай хэсгийг өөрийн туршилтын бодит тоогоор бөглөнө үү. Ажиглалтын хуудас Хавсралт 10, санал асуулга Хавсралт 11-д бий.");
  table(s, [["Үзүүлэлт", "Хэмжих арга", "Өмнө", "Дараа"],
    ["Нэг хичээл төлөвлөх хугацаа", "Цагийн бүртгэл", "[ ] мин", "[ ] мин"],
    ["Ялгавартай даалгавартай хичээл", "Төлөвлөгөөний шинжилгээ", "[ ] %", "[ ] %"],
    ["Даалгавраа бүрэн гүйцэтгэсэн сурагч", "Хавтасны бүртгэл", "[ ] %", "[ ] %"],
    ["Идэвхтэй оролцсон сурагч", "Ажиглалтын хуудас", "[ ] %", "[ ] %"],
    ["Сурагчийн сэтгэл ханамж", "Санал асуулга (1–5)", "[ ]", "[ ]"]], [3.6, 2.8, 1.3, 1.3], { rowH: 0.58, fs: 14 });

  s = content(SEC.s6, "Өмнө ба дараа",
    "Хамгийн том өөрчлөлт нь багш төлөвлөлтөөс чөлөөлөгдсөн цагаа сурагчтай ажиллахад зарцуулах болсон явдал. Сурагч ахицаа хавтаснаас харж, эцэг эх бүтээл, явцыг харах болсон.");
  const before = ["Төлөвлөгөөг гараар, удаан бэлтгэдэг", "Бүх сурагчид ижил даалгавар", "Бүтээл дэвтэр, утсанд тарамдсан", "Эргэх холбоо оройтдог, ерөнхий", "Эцэг эх зөвхөн дүнг хардаг"];
  const after = ["ХОУ ноорог гаргаж, багш хянан засна", "Гурван түвшний даалгавар", "Бүтээл нэг хувийн хавтсанд", "Шалгуурт суурилсан, шуурхай", "Эцэг эх бүтээл, явцыг хардаг"];
  card(s, 0.5, 1.3, 4.3, 3.6, C.background2, "before panel");
  card(s, 5.2, 1.3, 4.3, 3.6, C.text1, "after panel");
  T(s, "ӨМНӨ", { x: 0.8, y: 1.45, w: 3.7, h: 0.4, fontSize: 16, bold: true, color: C.text2, charSpacing: 2 });
  T(s, "ДАРАА", { x: 5.5, y: 1.45, w: 3.7, h: 0.4, fontSize: 16, bold: true, color: C.accent1, charSpacing: 2 });
  before.forEach((t, i) => T(s, t, { x: 0.8, y: 1.95 + i * 0.57, w: 3.7, h: 0.5, fontSize: 14, color: C.text1, valign: "middle" }));
  after.forEach((t, i) => {
    s.addImage({ data: I.checkM, x: 5.5, y: 2.05 + i * 0.57, w: 0.28, h: 0.28, altText: "сайжирсан", objectName: "check " + i });
    T(s, t, { x: 5.95, y: 1.95 + i * 0.57, w: 3.35, h: 0.5, fontSize: 14, color: C.background1, valign: "middle" });
  });

  s = content(SEC.s6, "Багш ба сурагчид үзүүлсэн нөлөө",
    "Багшид: цаг хэмнэгдэж, төлөвлөгөө нэгдсэн бүтэцтэй болж, ХОУ-ын чадамж дээшилсэн. Сурагчид: сэдэл, өөртөө итгэх итгэл, тусгал бичих дадал, дижитал чадвар нэмэгдсэн. [Өөрийн ажигласан жишээ, сурагчдын сэтгэгдлийг нэмж хэлнэ үү.]");
  [["teacher", C.accent2, "Багшид", ["Сурагчтай ганцаарчлан ажиллах цаг нэмэгдсэн", "Төлөвлөгөөний чанар тогтвортой болсон", "Шинэ арга зүйн санаа хурдан олдох болсон", "Дижитал, ХОУ-ын чадамж дээшилсэн"]],
   ["user", C.accent1, "Сурагчид", ["Түвшиндээ тохирсон даалгавраар сэдэл нэмэгдсэн", "Ахицаа хараад өөртөө итгэх итгэл өссөн", "Тусгал бичих дадал суурьшсан", "Мэдээлэлд шүүмжлэлтэй хандах болсон"]]]
    .forEach(([ic, col, h, items], k) => {
      const x = 0.5 + k * 4.6;
      card(s, x, 1.3, 4.4, 3.6, C.background2, h);
      circleIcon(s, ic, x + 0.25, 1.45, 0.65, col, h);
      T(s, h, { x: x + 1.05, y: 1.45, w: 3.0, h: 0.65, fontSize: 18, bold: true, color: C.text1, valign: "middle" });
      items.forEach((t, j) => {
        s.addImage({ data: I.checkM, x: x + 0.3, y: 2.38 + j * 0.62, w: 0.26, h: 0.26, altText: "үр нөлөө", objectName: h + " check " + j });
        T(s, t, { x: x + 0.7, y: 2.25 + j * 0.62, w: 3.55, h: 0.55, fontSize: 13, color: C.text1, valign: "middle" });
      });
    });

  s = content(SEC.s6, "Тулгарсан бэрхшээл ба шийдэл",
    "Хэрэгжүүлэх явцад таван бэрхшээл тулгарсан бөгөөд тус бүрт шийдэл олсон.");
  [["Төхөөрөмж, интернэтийн хүртээмж хангалтгүй", "Хэвлэмэл хуудас; бүтээлийн зургийг багш хавтсанд оруулна"],
   ["ХОУ алдаатай, гадаад жишээ гаргадаг", "Хяналтын хуудас; “Монголын орчинд тохируул” гэж нэмнэ"],
   ["Сурагч даалгаврыг ХОУ-аар хийлгэх эрсдэл", "Үйл явц, тусгалыг үнэлэх; ХОУ-ын мэдэгдэл бичүүлэх"],
   ["Хавтас эмх замбараагүй болох", "Нэршлийн дүрэм, 2 долоо хоног тутмын шалгалт"],
   ["Эхэндээ багшид цаг их орсон", "Промпт санг дахин ашиглах, хамт олноороо хуваалцах"]].forEach(([p, sol], i) => {
    const y = 1.3 + i * 0.73;
    card(s, 0.5, y, 4.1, 0.6, C.background2, "issue " + i);
    s.addImage({ data: I.warnD, x: 0.65, y: y + 0.15, w: 0.3, h: 0.3, altText: "бэрхшээл", objectName: "warn " + i });
    T(s, p, { x: 1.1, y, w: 3.4, h: 0.6, fontSize: 12, color: C.text1, valign: "middle" });
    s.addImage({ data: I.arrowD, x: 4.75, y: y + 0.15, w: 0.3, h: 0.3, altText: "шийдэл", objectName: "to " + i });
    card(s, 5.2, y, 4.3, 0.6, C.text1, "solution " + i);
    T(s, sol, { x: 5.35, y, w: 4.05, h: 0.6, fontSize: 12, color: C.background1, valign: "middle" });
  });

  // ================= 7. Ёс зүй =================
  s = content(SEC.s7, "Эрсдэл ба ёс зүйн таван зарчим",
    "ЮНЕСКО-гийн хүн төвтэй хандлагад тулгуурлан систем таван зарчимд үндэслэсэн: нарийвчлал, хувийн нууц, шударга байдал, багшийн манлайлал, тэгш хүртээмж.");
  [["search", C.accent3, "Нарийвчлал", "ХОУ алдаа гаргаж болно, багш заавал нягтална"],
   ["lock", C.accent4, "Хувийн нууц", "Сурагчийн нэр, мэдээллийг ХОУ-д оруулахгүй"],
   ["balance", C.accent2, "Шударга байдал", "Сурагч ХОУ-ын ашиглалтаа ил тод бичнэ"],
   ["teacher", C.accent1, "Багшийн манлайлал", "ХОУ туслах, шийдвэрийг багш гаргана"],
   ["heart", C.accent5, "Тэгш хүртээмж", "Төхөөрөмжгүй сурагчдад офлайн хувилбар"]].forEach(([ic, col, h, d], i) => {
    const x = 0.5 + i * 1.84;
    card(s, x, 1.35, 1.68, 3.5, C.background2, "ethic " + h);
    circleIcon(s, ic, x + 0.39, 1.6, 0.9, col, h);
    T(s, h, { x: x + 0.1, y: 2.7, w: 1.48, h: 0.7, fontSize: 14, bold: true, color: C.text1, align: "center", valign: "middle" });
    T(s, d, { x: x + 0.1, y: 3.45, w: 1.48, h: 1.3, fontSize: 12, color: C.text2, align: "center", valign: "top" });
  });

  s = content(SEC.s7, "Сургуулийн дотоод журамд тусгах санал",
    "Сургууль ХОУ ашиглах дотоод журамдаа эдгээр таван зүйлийг тусгахыг санал болгож байна. ХОУ ашигласан тухай мэдэгдэл Хавсралт 9, эцэг эхийн зөвшөөрөл Хавсралт 12-т бий.");
  [["Зөвшөөрөх, хориглох даалгаврыг тодорхой заах", "Жишээ: санаа гаргахад зөвшөөрнө, эцсийн эссэд хориглоно"],
   ["ХОУ-ын ашиглалтын нэгдсэн мэдэгдэл", "Сурагч ХОУ-г юунд ашигласнаа бичнэ (Хавсралт 9)"],
   ["Насны хязгаартай хэрэгслийг хяналттай ашиглах", "Багшийн хяналтад, ангид"],
   ["Багш нарт жил бүр сургалт", "ХОУ-ын ёс зүй, промпт бичих"],
   ["Эцэг эхэд мэдээлэх, зөвшөөрөл авах", "Мэдэгдэл, зөвшөөрлийн хуудас (Хавсралт 12)"]].forEach(([h, d], i) => {
    const y = 1.3 + i * 0.73;
    numDot(s, i + 1, 0.5, y + 0.08, 0.52, ACC[i]);
    T(s, headBody(h, d, 15, 12), { x: 1.25, y, w: 8.25, h: 0.7, valign: "middle" });
  });

  // ================= 8. Дүгнэлт =================
  s = content(SEC.s8, "Дүгнэлт", "Дөрвөн үндсэн дүгнэлт хийлээ.");
  [["ХОУ боломж олгоно", "Төлөвлөлтийн ачааллыг бууруулж, ялгавартай сургалт, форматив үнэлгээг бодитой болгоно"],
   ["Системтэй загвар", "Гурван модульт систем ХОУ-г тохиолдлын бус, системтэй ашиглах загвар болсон"],
   ["Хавтас ахицыг нотолно", "Сурагчийн үйл явц, ахицыг нотолж, тусгал хийх чадварыг хөгжүүлнэ"],
   ["Амжилтын түлхүүр", "Багшийн хяналт ба ёс зүйн зарчмыг тууштай баримтлах"]].forEach(([h, d], i) => {
    const x = 0.5 + (i % 2) * 4.6, y = 1.3 + Math.floor(i / 2) * 1.85;
    card(s, x, y, 4.4, 1.65, C.background2, "conclusion " + (i + 1));
    numDot(s, i + 1, x + 0.25, y + 0.5, 0.65, ACC[i]);
    T(s, headBody(h, d, 16, 13), { x: x + 1.15, y: y + 0.15, w: 3.1, h: 1.35, valign: "middle" });
  });

  s = dark(SEC.s8, "ХОУ багшийг орлохгүй, харин багшид сурагчтайгаа ажиллах цаг бэлэглэнэ. Иймд багш нар, сургуулийн удирдлага, эцэг эх, судлаачдад дараах саналыг дэвшүүлж байна.");
  T(s, "САНАЛ", { x: 0.6, y: 0.45, w: 8.8, h: 0.4, fontSize: 12, bold: true, color: C.accent1, charSpacing: 2 });
  T(s, "ХОУ багшийг орлохгүй, харин багшид сурагчтайгаа ажиллах цаг бэлэглэнэ", { x: 0.6, y: 0.9, w: 8.8, h: 1.0, fontSize: 24, bold: true, color: C.background1, fontFace: "Arial" });
  [["teacher", "Багш нарт", "Промпт сангаа хамтран хөгжүүлэх; нэг анги, нэг сэдвээс эхлэх"],
   ["cogs", "Сургуульд", "Хавтасны нэгдсэн загвар, ХОУ-ын журам батлах; сургалт зохион байгуулах"],
   ["home", "Эцэг эхэд", "Хүүхдийн хавтсыг тогтмол үзэж, урам өгөх"],
   ["chart", "Судалгаанд", "Сурагчийн амжилтад үзүүлэх нөлөөг харьцуулах бүлэгтэй судлах"]].forEach(([ic, h, d], i) => {
    const x = 0.6 + i * 2.25;
    circleIcon(s, ic, x, 2.25, 0.7, ACC[i], h);
    T(s, h, { x, y: 3.1, w: 2.05, h: 0.4, fontSize: 16, bold: true, color: C.background1 });
    T(s, d, { x, y: 3.5, w: 2.05, h: 1.4, fontSize: 12, color: C.accent6, valign: "top" });
  });

  s = content(SEC.s8, "Хавсралтууд: шууд ашиглах 13 материал",
    "Илтгэлийн Word хувилбарт шууд хэвлэж ашиглах 13 хавсралт орсон. Сонирхсон багш нартай хуваалцахад бэлэн.");
  ["Бөглөсөн хичээлийн төлөвлөгөө", "Төлөвлөгөөний хоосон загвар", "ХОУ-ын агуулгыг хянах хуудас", "Ялгавартай ажлын хуудас",
   "Шалгуур, оноо бүртгэл", "Хавтасны бүтэц, нэршил", "Сурагчийн тусгалын хуудас", "Эргэх холбооны маягт", "ХОУ ашигласан мэдэгдэл",
   "Хичээлийн ажиглалтын хуудас", "Санал асуулга", "Эцэг эхийн зөвшөөрөл", "Промпт загварын бүрэн сан"].forEach((t, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 0.5 + col * 3.07, y = 1.25 + row * 0.75;
    card(s, x, y, 2.87, 0.62, C.background2, "appendix " + (i + 1));
    numDot(s, i + 1, x + 0.12, y + 0.11, 0.4, ACC[i % 5]);
    T(s, t, { x: x + 0.62, y, w: 2.18, h: 0.62, fontSize: 12, color: C.text1, valign: "middle" });
  });

  s = dark(SEC.s8, "Анхаарал хандуулсанд баярлалаа. Асуулт, санал байвал хүлээн авъя.");
  s.addText("Анхаарал хандуулсанд баярлалаа", { placeholder: "title" });
  s.addText("Асуулт, санал хүлээн авъя\n[Таны нэр] · [и-мэйл]", { placeholder: "body" });
  network(s, 7.0, 1.0);

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
