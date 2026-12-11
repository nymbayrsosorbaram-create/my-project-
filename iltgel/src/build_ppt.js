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

  // ---------- 1. Title ----------
  pres.addSection({ title: "Танилцуулга" });
  let s = pres.addSlide({ masterName: "DARK_TITLE", sectionTitle: "Танилцуулга" });
  T(s, "ДЭД СЭДЭВ: ЦАХИМ ОЮУН УХААНД СУУРИЛСАН БАГШЛАХУЙ БА СУРАЛЦАХУЙ", { x: 0.6, y: 0.7, w: 6.6, h: 0.5, fontSize: 11, bold: true, color: C.accent1, charSpacing: 1 });
  s.addText("Хиймэл оюун ухаанд суурилсан хичээлийн төлөвлөгөө ба хувийн хавтсанд бүтээл хийх систем", { placeholder: "title" });
  s.addText("Илтгэгч: [Таны нэр], [Сургууль / байгууллага]\nЗаах аргын салбар хурал · 2026", { placeholder: "body" });
  network(s, 7.0, 1.0);
  s.addNotes("Сайн байцгаана уу. Би өнөөдөр цахим оюун ухаанд суурилсан багшлахуй ба суралцахуй дэд сэдвийн хүрээнд өөрийн бүтээсэн хиймэл оюун ухаанд суурилсан хичээлийн төлөвлөгөө боловсруулах, сурагчдын бүтээлийг хувийн хавтсанд цуглуулах системийн талаар танилцуулна.");

  // ---------- 2. Agenda ----------
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Танилцуулга" });
  s.addText("Илтгэлийн агуулга", { placeholder: "title" });
  const agenda = [
    ["Үндэслэл ба тулгамдсан асуудал", "Яагаад энэ систем хэрэгтэй вэ"],
    ["Зорилго, зорилт", "Юуг шийдвэрлэхийг зорьсон бэ"],
    ["Системийн бүтэц ба ажлын урсгал", "Хичээлийн төлөвлөгөө → ХОУ туслах → хувийн хавтас"],
    ["Хэрэглээний жишээ", "Нэг хичээлийн жишээн дээр"],
    ["Үр нөлөө, эрсдэл ба ёс зүй", "Өмнө ба дараа, анхаарах зүйлс"],
    ["Дүгнэлт ба санал", "Цаашид хэрэгжүүлэх алхам"],
  ];
  agenda.forEach(([h, d], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.5 + col * 4.6, y = 1.3 + row * 1.25;
    card(s, x, y, 4.4, 1.05, C.background2, "agenda card " + (i + 1));
    s.addShape(pres.shapes.OVAL, { x: x + 0.2, y: y + 0.22, w: 0.6, h: 0.6, fill: { color: i % 2 ? C.accent2 : C.accent1 }, line: { type: "none" }, objectName: "agenda num " + (i + 1) });
    T(s, String(i + 1).padStart(2, "0"), { x: x + 0.2, y: y + 0.22, w: 0.6, h: 0.6, fontSize: 16, bold: true, color: C.background1, align: "center", valign: "middle", fontFace: "Arial" });
    T(s, [{ text: h, options: { bold: true, fontSize: 15, color: C.text1, breakLine: true } }, { text: d, options: { fontSize: 12, color: C.text2 } }],
      { x: x + 1.0, y: y + 0.12, w: 3.25, h: 0.8, valign: "middle" });
  });
  s.addNotes("Илтгэл зургаан хэсэгтэй. Эхлээд яагаад энэ системийг бүтээх болсон үндэслэлээ, дараа нь зорилго, системийн бүтэц, жишээ хичээл, үр нөлөө, эрсдэлийг танилцуулаад дүгнэлт, саналаар өндөрлөнө.");

  // ---------- 3. Problem ----------
  pres.addSection({ title: "Үндэслэл" });
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Үндэслэл" });
  s.addText("Тулгамдсан гурван асуудал", { placeholder: "title" });
  const probs = [
    ["clock", C.accent3, "Төлөвлөлтөд их цаг", "Хичээлийн төлөвлөгөө, даалгавар, үнэлгээний шалгуурыг гараар бэлтгэхэд багшийн цагийн ихэнх нь зарцуулагддаг."],
    ["users", C.accent2, "Ялгаатай хэрэгцээ", "Нэг ангид өөр өөр түвшин, хурдтай сурагчид байхад бүгдэд тохирсон даалгавар бэлтгэх хэцүү."],
    ["folder", C.accent4, "Бүтээл тарамдсан", "Сурагчийн бүтээл дэвтэр, утас, мессенжерт тарж, ахиц дэвшлийг нотлох, харьцуулах боломжгүй."],
  ];
  probs.forEach(([ic, col, h, d], i) => {
    const x = 0.5 + i * 3.07;
    card(s, x, 1.35, 2.87, 3.55, C.background2, "problem card " + (i + 1));
    circleIcon(s, ic, x + 0.3, 1.6, 0.8, col, h);
    T(s, h, { x: x + 0.3, y: 2.55, w: 2.3, h: 0.45, fontSize: 17, bold: true, color: C.text1 });
    T(s, d, { x: x + 0.3, y: 3.05, w: 2.3, h: 1.7, fontSize: 13, color: C.text2, valign: "top" });
  });
  s.addNotes("Багш нарын өдөр тутмын ажилд гурван гол бэрхшээл тулгардаг: төлөвлөлтөд их цаг зарцуулдаг, сурагчдын ялгаатай хэрэгцээнд нийцүүлэх хүнд, сурагчдын бүтээл тарамдсан тул ахиц дэвшлийг нотлоход хэцүү. Хиймэл оюун ухаан эдгээрийг шийдэх бодит боломж олгож байна.");

  // ---------- 4. Goal ----------
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Үндэслэл" });
  s.addText("Зорилго ба зорилт", { placeholder: "title" });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 1.3, w: 4.0, h: 3.6, fill: { color: C.text1 }, line: { type: "none" }, rectRadius: 0.15, objectName: "goal panel" });
  s.addImage({ data: I.targetM, x: 0.85, y: 1.6, w: 0.7, h: 0.7, altText: "Зорилго", objectName: "goal icon" });
  T(s, "ЗОРИЛГО", { x: 0.85, y: 2.45, w: 3.3, h: 0.35, fontSize: 12, bold: true, color: C.accent1, charSpacing: 2 });
  T(s, "Хиймэл оюун ухааныг багшийн туслах болгон ашиглаж, чанартай хичээл төлөвлөх, сурагчийн бүтээлийг нэг дор цуглуулж ахицыг нотлох системийг бий болгох", { x: 0.85, y: 2.85, w: 3.35, h: 1.9, fontSize: 15, color: C.background1, valign: "top" });
  const goals = [
    "Хичээлийн төлөвлөгөөг ХОУ-ын тусламжтай хурдан, стандартад нийцүүлэн боловсруулах",
    "Сурагч бүрийн түвшинд тохирсон даалгавар, шалгуурыг автоматаар санал болгох",
    "Сурагчийн бүтээлийг хувийн цахим хавтсанд цуглуулж, эргэх холбоо өгөх",
  ];
  goals.forEach((g, i) => {
    const y = 1.3 + i * 1.22;
    s.addShape(pres.shapes.OVAL, { x: 4.9, y: y + 0.15, w: 0.6, h: 0.6, fill: { color: C.accent1 }, line: { type: "none" }, objectName: "goal num " + (i + 1) });
    T(s, String(i + 1), { x: 4.9, y: y + 0.15, w: 0.6, h: 0.6, fontSize: 18, bold: true, color: C.background1, align: "center", valign: "middle", fontFace: "Arial" });
    T(s, [{ text: "Зорилт " + (i + 1), options: { bold: true, fontSize: 13, color: C.accent2, breakLine: true } }, { text: g, options: { fontSize: 14, color: C.text1 } }],
      { x: 5.7, y: y, w: 3.8, h: 1.0, valign: "middle" });
  });
  s.addNotes("Миний зорилго бол хиймэл оюун ухааныг багшийг орлох биш, харин туслах болгон ашиглах явдал. Үүний тулд гурван зорилт дэвшүүлсэн.");

  // ---------- 5. Architecture ----------
  pres.addSection({ title: "Систем" });
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Систем" });
  s.addText("Системийн бүтэц: гурван модуль", { placeholder: "title" });
  const mods = [
    ["book", C.accent2, "1. Хичээлийн төлөвлөгөө", ["Суралцахуйн зорилт", "Үйл ажиллагааны дараалал", "Үнэлгээний шалгуур"]],
    ["robot", C.accent1, "2. ХОУ туслах", ["Промпт загварын сан", "Даалгавар, асуулт үүсгэх", "Түвшинд тохируулах"]],
    ["folder", C.accent3, "3. Хувийн хавтас", ["Сурагч бүрийн бүтээл", "Эргэх холбоо, тусгал", "Ахиц дэвшлийн нотолгоо"]],
  ];
  mods.forEach(([ic, col, h, items], i) => {
    const x = 0.5 + i * 3.15;
    card(s, x, 1.3, 2.65, 3.6, C.background2, "module " + (i + 1));
    circleIcon(s, ic, x + 0.95, 1.5, 0.75, col, h);
    T(s, h, { x: x + 0.15, y: 2.35, w: 2.35, h: 0.45, fontSize: 16, bold: true, color: C.text1, align: "center" });
    T(s, items.map((t, j) => ({ text: t, options: { bullet: true, breakLine: j < items.length - 1 } })),
      { x: x + 0.25, y: 2.9, w: 2.25, h: 1.8, fontSize: 13, color: C.text2, valign: "top", paraSpaceAfter: 6 });
    if (i < 2) s.addImage({ data: I.arrowD, x: x + 2.75, y: 2.85, w: 0.32, h: 0.32, altText: "дараагийн модуль", objectName: "arrow " + (i + 1) });
  });
  s.addNotes("Систем гурван модультай. Эхний модульд багш хичээлийн зорилт, үйл ажиллагааг тодорхойлно. Хоёр дахь модульд ХОУ туслах нь бэлэн промпт загварын тусламжтай даалгавар, асуулт, шалгуур санал болгоно. Гурав дахь модульд сурагч бүтээлээ хувийн хавтсандаа байршуулж, багшаас эргэх холбоо авна.");

  // ---------- 6. Workflow ----------
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Систем" });
  s.addText("Ажлын урсгал: таван алхам", { placeholder: "title" });
  const steps = [
    ["target", "Зорилт тодорхойлох", "Сургалтын хөтөлбөрөөс суралцахуйн зорилт сонгоно"],
    ["robot", "ХОУ-аар төлөвлөх", "Промпт загвараар төлөвлөгөөний ноорог гаргана"],
    ["search", "Багш хянах", "Агуулга, нарийвчлалыг шалгаж засна"],
    ["pen", "Сурагч бүтээх", "Даалгаврыг гүйцэтгэж хавтсандаа хадгална"],
    ["comments", "Эргэх холбоо", "Шалгуураар үнэлж, тусгал бичүүлнэ"],
  ];
  s.addShape(pres.shapes.LINE, { x: 1.0, y: 2.0, w: 8.0, h: 0, line: { color: C.accent6, width: 3 }, objectName: "timeline" });
  steps.forEach(([ic, h, d], i) => {
    const cx = 1.0 + i * 2.0;
    circleIcon(s, ic, cx - 0.42, 1.58, 0.84, i === 2 ? C.accent3 : C.accent2, h);
    T(s, "АЛХАМ " + (i + 1), { x: cx - 0.85, y: 2.6, w: 1.7, h: 0.3, fontSize: 11, bold: true, color: C.accent1, align: "center" });
    T(s, h, { x: cx - 0.85, y: 2.9, w: 1.7, h: 0.5, fontSize: 15, bold: true, color: C.text1, align: "center" });
    T(s, d, { x: cx - 0.85, y: 3.45, w: 1.7, h: 1.2, fontSize: 12, color: C.text2, align: "center", valign: "top" });
  });
  s.addNotes("Ажлын урсгал таван алхамтай. Онцлон хэлэхэд гурав дахь алхам буюу багшийн хяналт хамгийн чухал. ХОУ-ын гаргасан агуулгыг багш заавал шалгаж, засварласны дараа л сурагчдад хүргэнэ.");

  // ---------- 7. Lesson plan table ----------
  pres.addSection({ title: "Жишээ" });
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Жишээ" });
  s.addText("Хичээлийн төлөвлөгөөний бүтэц", { placeholder: "title" });
  const hdr = (t) => ({ text: t, options: { bold: true, color: HEX.lt1, fill: { color: HEX.dk1 }, fontSize: 13 } });
  const cell = (t, b) => ({ text: t, options: { fontSize: 12, color: HEX.dk1, bold: !!b } });
  const rows = [
    [hdr("Үе шат"), hdr("Багшийн үйл ажиллагаа"), hdr("Сурагчийн үйл ажиллагаа"), hdr("ХОУ-ын дэмжлэг")],
    [cell("Сэдэлжүүлэх", 1), cell("Асуудал дэвшүүлэх"), cell("Таамаглал дэвшүүлэх"), cell("Сонирхол татах асуулт, кейс")],
    [cell("Шинэ мэдлэг", 1), cell("Ойлголт тайлбарлах"), cell("Тэмдэглэх, асуух"), cell("Энгийн тайлбар, жишээ, дүрслэл")],
    [cell("Дадлага", 1), cell("Түвшний даалгавар өгөх"), cell("Бие даан / багаар гүйцэтгэх"), cell("3 түвшний даалгавар үүсгэх")],
    [cell("Бүтээл", 1), cell("Чиглүүлэх"), cell("Бүтээл хийж хавтсанд хадгалах"), cell("Санаа, загвар санал болгох")],
    [cell("Үнэлгээ, тусгал", 1), cell("Шалгуураар үнэлэх"), cell("Өөрийгөө үнэлэх, тусгал бичих"), cell("Шалгуур (rubric), эргэх холбооны ноорог")],
  ];
  s.addTable(rows, {
    x: 0.5, y: 1.3, w: 9.0, colW: [1.7, 2.3, 2.5, 2.5], rowH: 0.55,
    border: { type: "solid", pt: 0.75, color: "D5D8EE" }, fill: { color: HEX.lt2 }, valign: "middle", margin: 0.08,
    fontFace: "Calibri", objectName: "lesson plan table",
  });
  s.addNotes("Энэ бол миний боловсруулсан хичээлийн төлөвлөгөөний бүтэц. Үе шат бүрт багш, сурагчийн үйл ажиллагааны хажууд ХОУ ямар дэмжлэг үзүүлэхийг тусгасан. Жишээлбэл, дадлагын үе шатанд ХОУ гурван түвшний даалгавар үүсгэж, багш сонгож өгдөг.");

  // ---------- 8. Prompt example ----------
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Жишээ" });
  s.addText("Промпт загварын жишээ", { placeholder: "title" });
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
  const tips = [
    ["user", "Дүр оноох", "ХОУ-д багшийн дүр, ангийн түвшинг хэлнэ"],
    ["target", "Зорилт тодорхой", "Хөтөлбөрийн зорилтыг шууд оруулна"],
    ["file", "Бүтэцтэй гаралт", "Ямар хэлбэрээр гаргахыг дугаарлан заана"],
  ];
  tips.forEach(([ic, h, d], i) => {
    const y = 1.3 + i * 1.22;
    circleIcon(s, ic, 6.2, y + 0.1, 0.65, C.accent2, h);
    T(s, [{ text: h, options: { bold: true, fontSize: 15, color: C.text1, breakLine: true } }, { text: d, options: { fontSize: 13, color: C.text2 } }],
      { x: 7.0, y: y, w: 2.5, h: 0.95, valign: "middle" });
  });
  s.addNotes("Системийн гол хэсэг бол промпт загварын сан. Багш зөвхөн хаалтан доторх хэсгийг бөглөхөд ХОУ бүрэн төлөвлөгөөний ноорог гаргана. Сайн промптын гурван зарчим: дүр оноох, зорилтыг тодорхой бичих, гаралтын бүтцийг заах.");

  // ---------- 9. Portfolio ----------
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Жишээ" });
  s.addText("Хувийн хавтас (е-портфолио) бүтэц", { placeholder: "title" });
  const pf = [
    ["user", C.accent2, "Миний тухай", "Сурагчийн зорилго, сонирхол"],
    ["pen", C.accent1, "Бүтээлүүд", "Эссэ, төсөл, загвар, бичлэг"],
    ["image", C.accent3, "Дүрслэл", "Зураг, инфографик, слайд"],
    ["comments", C.accent4, "Эргэх холбоо", "Багш, үе тэнгийн сэтгэгдэл"],
    ["lightbulb", C.accent5, "Тусгал", "Юу сурсан, юуг сайжруулах"],
    ["chart", C.accent2, "Ахиц дэвшил", "Үнэлгээ, өмнө ба дараа"],
  ];
  pf.forEach(([ic, col, h, d], i) => {
    const colI = i % 3, row = Math.floor(i / 3);
    const x = 0.5 + colI * 3.07, y = 1.3 + row * 1.85;
    card(s, x, y, 2.87, 1.65, C.background2, "portfolio " + h);
    circleIcon(s, ic, x + 0.25, y + 0.25, 0.7, col, h);
    T(s, h, { x: x + 1.1, y: y + 0.25, w: 1.65, h: 0.7, fontSize: 15, bold: true, color: C.text1, valign: "middle" });
    T(s, d, { x: x + 0.25, y: y + 1.05, w: 2.45, h: 0.5, fontSize: 13, color: C.text2, valign: "top" });
  });
  s.addNotes("Сурагч бүр зургаан хэсэгтэй хувийн цахим хавтастай. Энэ нь зөвхөн бүтээлийн сан биш, сурагчийн өөрийн тусгал, багшийн эргэх холбоо, ахиц дэвшлийг нэг дор харуулах нотолгоо болдог. Хавтсыг Google Drive, Padlet, Canva зэрэг үнэгүй хэрэгслээр хэрэгжүүлэх боломжтой.");

  // ---------- 10. Before / After ----------
  pres.addSection({ title: "Үр нөлөө" });
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Үр нөлөө" });
  s.addText("Үр нөлөө: өмнө ба дараа", { placeholder: "title" });
  const before = ["Төлөвлөгөөг гараар, удаан бэлтгэдэг", "Бүх сурагчид ижил даалгавар", "Бүтээл дэвтэр, утсанд тарамдсан", "Эргэх холбоо оройтдог, ерөнхий"];
  const after = ["ХОУ ноорог гаргаж, багш хянан засна", "Гурван түвшний ялгавартай даалгавар", "Бүтээл нэг хувийн хавтсанд", "Шалгуурт суурилсан, шуурхай эргэх холбоо"];
  card(s, 0.5, 1.3, 4.3, 3.6, C.background2, "before panel");
  card(s, 5.2, 1.3, 4.3, 3.6, C.text1, "after panel");
  T(s, "ӨМНӨ", { x: 0.8, y: 1.5, w: 3.7, h: 0.4, fontSize: 16, bold: true, color: C.text2, charSpacing: 2 });
  T(s, "ДАРАА", { x: 5.5, y: 1.5, w: 3.7, h: 0.4, fontSize: 16, bold: true, color: C.accent1, charSpacing: 2 });
  before.forEach((t, i) => T(s, t, { x: 0.8, y: 2.05 + i * 0.68, w: 3.7, h: 0.55, fontSize: 14, color: C.text1, valign: "middle" }));
  after.forEach((t, i) => {
    s.addImage({ data: I.checkM, x: 5.5, y: 2.17 + i * 0.68, w: 0.3, h: 0.3, altText: "сайжирсан", objectName: "check " + i });
    T(s, t, { x: 5.95, y: 2.05 + i * 0.68, w: 3.35, h: 0.55, fontSize: 14, color: C.background1, valign: "middle" });
  });
  s.addNotes("Системийг хэрэгжүүлэхээс өмнө ба дараах байдлыг харьцуулав. Хамгийн том өөрчлөлт нь багш төлөвлөлтөөс чөлөөлөгдсөн цагаа сурагчтай ажиллахад зарцуулах болсон явдал. [Энд өөрийн ангид ажигласан бодит тоо, жишээ, сурагчдын сэтгэгдлийг нэмж хэлнэ үү.]");

  // ---------- 11. Ethics ----------
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Үр нөлөө" });
  s.addText("Эрсдэл ба ёс зүйн зарчим", { placeholder: "title" });
  const eth = [
    ["search", C.accent3, "Нарийвчлал", "ХОУ алдаатай мэдээлэл гаргаж болно, багш заавал нягтална."],
    ["lock", C.accent4, "Хувийн нууц", "Сурагчийн нэр, хувийн мэдээллийг ХОУ-д оруулахгүй."],
    ["balance", C.accent2, "Шударга байдал", "Сурагч ХОУ-г хэрхэн ашигласнаа ил тод бичнэ."],
    ["teacher", C.accent1, "Багшийн манлайлал", "ХОУ туслах, шийдвэрийг багш гаргана."],
  ];
  eth.forEach(([ic, col, h, d], i) => {
    const colI = i % 2, row = Math.floor(i / 2);
    const x = 0.5 + colI * 4.6, y = 1.35 + row * 1.8;
    circleIcon(s, ic, x, y + 0.15, 0.85, col, h);
    T(s, [{ text: h, options: { bold: true, fontSize: 17, color: C.text1, breakLine: true } }, { text: d, options: { fontSize: 14, color: C.text2 } }],
      { x: x + 1.1, y: y, w: 3.2, h: 1.4, valign: "middle" });
  });
  s.addNotes("ЮНЕСКО-гийн 2023 оны боловсролд генератив ХОУ ашиглах удирдамжид хүн төвтэй хандлагыг онцолдог. Иймд систем дөрвөн зарчимд тулгуурласан: нарийвчлалыг багш хянах, сурагчийн хувийн мэдээллийг хамгаалах, ХОУ-ын ашиглалтыг ил тод болгох, эцсийн шийдвэрийг багш гаргах.");

  // ---------- 12. Conclusion ----------
  pres.addSection({ title: "Дүгнэлт" });
  s = pres.addSlide({ masterName: "DARK_TITLE", sectionTitle: "Дүгнэлт" });
  T(s, "ДҮГНЭЛТ БА САНАЛ", { x: 0.6, y: 0.45, w: 8.8, h: 0.4, fontSize: 12, bold: true, color: C.accent1, charSpacing: 2 });
  T(s, "ХОУ багшийг орлохгүй, харин багшид сурагчтайгаа ажиллах цаг бэлэглэнэ", { x: 0.6, y: 0.9, w: 8.8, h: 1.0, fontSize: 24, bold: true, color: C.background1, fontFace: "Arial" });
  const recs = [
    ["teacher", "Багш нарт", "Промпт загварын сангаа хамтран хөгжүүлэх, ЗАН-аар туршлага солилцох"],
    ["cogs", "Сургуульд", "Хувийн хавтасны нэгдсэн загвар, ХОУ ашиглах дотоод журам батлах"],
    ["chart", "Цаашид", "Сурагчийн ахицад үзүүлэх нөлөөг нэг улирлын турш судалж баталгаажуулах"],
  ];
  recs.forEach(([ic, h, d], i) => {
    const x = 0.6 + i * 3.0;
    circleIcon(s, ic, x, 2.25, 0.7, i === 1 ? C.accent3 : i === 2 ? C.accent2 : C.accent1, h);
    T(s, h, { x, y: 3.1, w: 2.7, h: 0.4, fontSize: 16, bold: true, color: C.background1 });
    T(s, d, { x, y: 3.5, w: 2.7, h: 1.3, fontSize: 13, color: C.accent6, valign: "top" });
  });
  s.addNotes("Дүгнэж хэлэхэд, хиймэл оюун ухаан багшийг орлохгүй, харин түүний цагийг хэмнэж, сурагч бүрт анхаарал хандуулах боломж олгодог. Иймд багш нарт промпт загварын сангаа хамтран хөгжүүлэх, сургуульд хувийн хавтасны нэгдсэн загвар болон ХОУ ашиглах журам батлах, цаашид сурагчийн ахицад үзүүлэх нөлөөг судлахыг санал болгож байна.");

  // ---------- 13. Thanks ----------
  s = pres.addSlide({ masterName: "DARK_TITLE", sectionTitle: "Дүгнэлт" });
  s.addText("Анхаарал хандуулсанд баярлалаа", { placeholder: "title" });
  s.addText("Асуулт, санал хүлээн авъя\n[Таны нэр] · [и-мэйл]", { placeholder: "body" });
  network(s, 7.0, 1.0);
  s.addNotes("Анхаарал хандуулсанд баярлалаа. Асуулт, санал байвал хүлээн авъя.");

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
