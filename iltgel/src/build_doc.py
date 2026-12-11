import sys
from docx import Document
from docx.shared import Pt, RGBColor, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

OUT = sys.argv[1]
INDIGO = RGBColor(0x1B, 0x1F, 0x4B)
MINT = RGBColor(0x2E, 0xC4, 0xB6)
VIOLET = RGBColor(0x6C, 0x63, 0xFF)
MUTED = RGBColor(0x4A, 0x4E, 0x7A)

doc = Document()
sec = doc.sections[0]
sec.page_height, sec.page_width = Cm(29.7), Cm(21.0)
sec.left_margin = sec.right_margin = Cm(2.5)
sec.top_margin = sec.bottom_margin = Cm(2.2)

def set_font(style, name, size, color=None, bold=None):
    style.font.name = name
    style.element.rPr.rFonts.set(qn("w:eastAsia"), name)
    style.font.size = Pt(size)
    if color is not None: style.font.color.rgb = color
    if bold is not None: style.font.bold = bold

st = doc.styles
set_font(st["Normal"], "Calibri", 12)
st["Normal"].paragraph_format.space_after = Pt(6)
st["Normal"].paragraph_format.line_spacing = 1.25
set_font(st["Heading 1"], "Arial", 16, INDIGO, True)
st["Heading 1"].paragraph_format.space_before = Pt(18)
st["Heading 1"].paragraph_format.space_after = Pt(8)
set_font(st["Heading 2"], "Arial", 13, VIOLET, True)
st["Heading 2"].paragraph_format.space_before = Pt(12)
set_font(st["Title"], "Arial", 26, INDIGO, True)

def shade(cell, hex_):
    tcPr = cell._tc.get_or_add_tcPr()
    sh = OxmlElement("w:shd"); sh.set(qn("w:val"), "clear"); sh.set(qn("w:color"), "auto"); sh.set(qn("w:fill"), hex_)
    tcPr.append(sh)

def borders(table, color="D5D8EE"):
    tblPr = table._tbl.tblPr
    b = OxmlElement("w:tblBorders")
    for e in ("top", "left", "bottom", "right", "insideH", "insideV"):
        el = OxmlElement(f"w:{e}"); el.set(qn("w:val"), "single"); el.set(qn("w:sz"), "4"); el.set(qn("w:color"), color)
        b.append(el)
    tblPr.append(b)

def no_borders(table):
    tblPr = table._tbl.tblPr
    b = OxmlElement("w:tblBorders")
    for e in ("top", "left", "bottom", "right", "insideH", "insideV"):
        el = OxmlElement(f"w:{e}"); el.set(qn("w:val"), "nil"); b.append(el)
    tblPr.append(b)

def run(p, text, size=None, color=None, bold=False, italic=False, font=None):
    r = p.add_run(text); r.bold = bold; r.italic = italic
    if size: r.font.size = Pt(size)
    if color is not None: r.font.color.rgb = color
    if font: r.font.name = font; r._element.rPr.rFonts.set(qn("w:eastAsia"), font)
    return r

def para(text, **kw):
    p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    run(p, text, **kw); return p

def bullets(items):
    for it in items:
        p = doc.add_paragraph(style="List Bullet")
        if isinstance(it, tuple):
            run(p, it[0], bold=True, color=INDIGO); run(p, " " + it[1])
        else:
            run(p, it)

def numbered(items):
    for k, g in enumerate(items, 1):
        p = doc.add_paragraph(); p.paragraph_format.left_indent = Cm(0.9); p.paragraph_format.first_line_indent = Cm(-0.6)
        run(p, f"{k}. ", bold=True, color=VIOLET); run(p, g)

def widths(table, cms):
    table.autofit = False
    grid = table._tbl.tblGrid
    for gc, w in zip(grid.findall(qn("w:gridCol")), cms):
        gc.set(qn("w:w"), str(int(w * 567)))
    for row in table.rows:
        trPr = row._tr.get_or_add_trPr(); cs = OxmlElement("w:cantSplit"); trPr.append(cs)
        for c, w in zip(row.cells, cms): c.width = Cm(w)
    for row in table.rows[:-1]:
        for c in row.cells:
            for pp in c.paragraphs: pp.paragraph_format.keep_with_next = True

def callout(label, text, fill="EEF0FB", label_color=VIOLET):
    t = doc.add_table(rows=1, cols=1); no_borders(t)
    c = t.rows[0].cells[0]; shade(c, fill)
    p = c.paragraphs[0]; p.paragraph_format.space_before = Pt(6)
    run(p, label.upper(), size=10, bold=True, color=label_color)
    p2 = c.add_paragraph(); p2.paragraph_format.space_after = Pt(6)
    run(p2, text, size=12, color=INDIGO)
    doc.add_paragraph()

# ---------------- Cover ----------------
band = doc.add_table(rows=1, cols=1); no_borders(band)
c = band.rows[0].cells[0]; shade(c, "1B1F4B")
p = c.paragraphs[0]; p.paragraph_format.space_before = Pt(36)
run(p, "ДЭД СЭДЭВ: ЦАХИМ ОЮУН УХААНД СУУРИЛСАН БАГШЛАХУЙ БА СУРАЛЦАХУЙ", size=10, bold=True, color=MINT, font="Arial")
p = c.add_paragraph(); p.paragraph_format.space_before = Pt(18)
run(p, "Хиймэл оюун ухаанд суурилсан хичээлийн төлөвлөгөө ба хувийн хавтсанд бүтээл хийх систем", size=26, bold=True, color=RGBColor(0xFF, 0xFF, 0xFF), font="Arial")
p = c.add_paragraph(); p.paragraph_format.space_before = Pt(18); p.paragraph_format.space_after = Pt(36)
run(p, "Заах аргын салбар хурлын илтгэл", size=13, color=RGBColor(0x8A, 0xE1, 0xD7))

doc.add_paragraph()
info = doc.add_table(rows=4, cols=2); no_borders(info)
for i, (k, v) in enumerate([("Илтгэгч", "[Таны овог, нэр]"), ("Албан тушаал", "[Хичээлийн багш]"),
                            ("Байгууллага", "[Сургуулийн нэр]"), ("Он", "2026")]):
    a, b = info.rows[i].cells
    run(a.paragraphs[0], k, bold=True, color=MUTED, size=11)
    run(b.paragraphs[0], v, color=INDIGO, size=12)
    a.width = Cm(4); b.width = Cm(12)

doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)

# ---------------- Abstract ----------------
doc.add_heading("Хураангуй", level=1)
para("Энэхүү илтгэлд хиймэл оюун ухааныг (ХОУ) багшийн туслах болгон ашиглаж хичээлийн төлөвлөгөө боловсруулах, "
     "сурагчдын бүтээлийг хувийн цахим хавтсанд (е-портфолио) цуглуулж ахиц дэвшлийг нотлох системийн бүтэц, "
     "хэрэгжүүлэх арга зүй, үр нөлөө болон ёс зүйн зарчмуудыг танилцуулна. Систем нь “Хичээлийн төлөвлөгөө — ХОУ туслах — "
     "Хувийн хавтас” гэсэн гурван модуль, таван алхамт ажлын урсгалаас бүрдэх бөгөөд багшийн хяналтыг төвд нь тавьсан. "
     "Үр дүнд багш төлөвлөлтөд зарцуулах цагаа хэмнэж, сурагч бүрийн түвшинд тохирсон ялгавартай даалгавар өгөх, "
     "шалгуурт суурилсан шуурхай эргэх холбоо үзүүлэх боломж бүрдэж байна.")
p = doc.add_paragraph(); run(p, "Түлхүүр үг: ", bold=True, color=INDIGO)
run(p, "хиймэл оюун ухаан, хичээлийн төлөвлөгөө, е-портфолио, ялгавартай сургалт, промпт, эргэх холбоо", italic=True)

# ---------------- 1 ----------------
doc.add_heading("1. Удиртгал", level=1)
para("Генератив хиймэл оюун ухааны хэрэгслүүд (ChatGPT, Claude, Gemini, Copilot гэх мэт) сүүлийн жилүүдэд боловсролын салбарт "
     "хурдацтай нэвтэрч, багшлахуй ба суралцахуйн арга барилыг өөрчилж байна. ЮНЕСКО-гийн “Боловсрол, судалгаанд генератив ХОУ "
     "ашиглах удирдамж” (2023) болон “Багшийн ХОУ-ын чадамжийн хүрээ” (2024)-нд ХОУ-г хүн төвтэй, ёс зүйтэй, багшийн "
     "мэргэжлийн шийдвэрийг дэмжих хэлбэрээр ашиглахыг зөвлөдөг.")
para("Гэвч өдөр тутмын практикт багш нар ХОУ-г системтэй бус, тохиолдлын байдлаар ашиглах нь элбэг байна. Иймд би ХОУ-г "
     "хичээлийн төлөвлөлт болон сурагчийн бүтээлийн удирдлагад нэгдмэл байдлаар нэвтрүүлэх системийг өөрийн хичээл дээр "
     "боловсруулж туршсан бөгөөд энэхүү илтгэлээр түүнийгээ хуваалцаж байна.")

doc.add_heading("1.1. Тулгамдсан асуудал", level=2)
bullets([
    ("Төлөвлөлтөд их цаг:", "хичээлийн төлөвлөгөө, даалгавар, үнэлгээний шалгуурыг гараар бэлтгэхэд багшийн цагийн ихэнх нь зарцуулагддаг."),
    ("Ялгаатай хэрэгцээ:", "нэг ангид өөр өөр түвшин, хурдтай сурагчид байхад бүгдэд тохирсон даалгавар бэлтгэх хэцүү."),
    ("Бүтээл тарамдсан:", "сурагчийн бүтээл дэвтэр, утас, мессенжерт тарж, ахиц дэвшлийг нотлох, харьцуулах боломжгүй."),
])

doc.add_heading("1.2. Зорилго, зорилт", level=2)
callout("Зорилго", "Хиймэл оюун ухааныг багшийн туслах болгон ашиглаж, чанартай хичээл төлөвлөх, сурагчийн бүтээлийг нэг дор "
        "цуглуулж ахицыг нотлох системийг бий болгох.")
numbered([
    "Хичээлийн төлөвлөгөөг ХОУ-ын тусламжтай хурдан, сургалтын хөтөлбөрт нийцүүлэн боловсруулах;",
    "Сурагч бүрийн түвшинд тохирсон даалгавар, үнэлгээний шалгуурыг ХОУ-аар санал болгуулах;",
    "Сурагчийн бүтээлийг хувийн цахим хавтсанд цуглуулж, тогтмол эргэх холбоо өгөх.",
])

# ---------------- 2 ----------------
doc.add_heading("2. Онол, арга зүйн үндэс", level=1)
para("Систем нь дараах онол, арга зүйн үзэл баримтлалд тулгуурласан:")
bullets([
    ("Хүн төвтэй ХОУ:", "ХОУ нь багшийг орлохгүй, харин багшийн мэргэжлийн шийдвэрийг дэмжих хэрэгсэл байна (ЮНЕСКО, 2023)."),
    ("Ялгавартай сургалт:", "сурагч бүрийн бэлэн байдал, сонирхолд нийцүүлэн даалгаврыг түвшинчилнэ (Tomlinson)."),
    ("Блумын таксономи:", "суралцахуйн зорилт, асуултыг сэтгэлгээний түвшингээр төлөвлөнө."),
    ("Форматив үнэлгээ ба эргэх холбоо:", "тогтмол, тодорхой эргэх холбоо суралцахуйд хамгийн их нөлөөтэй хүчин зүйлийн нэг (Hattie)."),
    ("Е-портфолио:", "сурагчийн бүтээл, тусгалаар дамжуулан суралцахуйн үйл явц, ахицыг нотолно."),
])

# ---------------- 3 ----------------
doc.add_heading("3. Системийн бүтэц ба ажлын урсгал", level=1)
doc.add_heading("3.1. Гурван модуль", level=2)
t = doc.add_table(rows=2, cols=3); borders(t); t.alignment = WD_TABLE_ALIGNMENT.CENTER
mods = [("1. Хичээлийн төлөвлөгөө", "6C63FF", "Суралцахуйн зорилт, үйл ажиллагааны дараалал, үнэлгээний шалгуур"),
        ("2. ХОУ туслах", "2EC4B6", "Промпт загварын сан, даалгавар, асуулт үүсгэх, түвшинд тохируулах"),
        ("3. Хувийн хавтас", "FF9F1C", "Сурагч бүрийн бүтээл, эргэх холбоо, тусгал, ахиц дэвшлийн нотолгоо")]
for i, (h, col, d) in enumerate(mods):
    hc, bc = t.rows[0].cells[i], t.rows[1].cells[i]
    shade(hc, col); shade(bc, "EEF0FB")
    run(hc.paragraphs[0], h, bold=True, color=RGBColor(0xFF, 0xFF, 0xFF), size=12)
    hc.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
    run(bc.paragraphs[0], d, size=11, color=INDIGO)
widths(t, [5.33, 5.33, 5.34])
doc.add_paragraph()

h = doc.add_heading("3.2. Ажлын урсгал: таван алхам", level=2); h.paragraph_format.page_break_before = True
steps = [("Зорилт тодорхойлох", "Сургалтын хөтөлбөрөөс тухайн хичээлийн суралцахуйн зорилтыг сонгоно."),
         ("ХОУ-аар төлөвлөх", "Бэлэн промпт загвараар хичээлийн төлөвлөгөө, даалгавар, шалгуурын ноорог гаргуулна."),
         ("Багш хянах", "Агуулгын үнэн зөв байдал, сурагчдын онцлог, соёлын тохироог шалгаж засварлана."),
         ("Сурагч бүтээх", "Сурагч түвшиндээ тохирсон даалгаврыг гүйцэтгэж, бүтээлээ хувийн хавтсандаа байршуулна."),
         ("Эргэх холбоо", "Багш шалгуурын дагуу үнэлж, сурагч өөрийгөө үнэлэн тусгал бичнэ.")]
t = doc.add_table(rows=len(steps), cols=2); borders(t)
for i, (h, d) in enumerate(steps):
    a, b = t.rows[i].cells
    shade(a, "1B1F4B" if i != 2 else "FF9F1C")
    run(a.paragraphs[0], f"Алхам {i+1}", bold=True, color=RGBColor(0xFF, 0xFF, 0xFF), size=11)
    run(b.paragraphs[0], h + ". ", bold=True, color=INDIGO); run(b.paragraphs[0], d, size=11)
    a.width = Cm(3); b.width = Cm(13)
    a.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
widths(t, [2.6, 13.4])
doc.add_paragraph()
para("Гурав дахь алхам буюу багшийн хяналт нь системийн хамгийн чухал хэсэг юм. ХОУ-ын гаргасан агуулгыг багш заавал "
     "нягталж, засварласны дараа л сурагчдад хүргэнэ.")

# ---------------- 4 ----------------
doc.add_heading("4. Хичээлийн төлөвлөгөөний жишээ", level=1)
para("Миний боловсруулсан хичээлийн төлөвлөгөөнд үе шат бүрт багш, сурагчийн үйл ажиллагааны зэрэгцээ ХОУ ямар дэмжлэг "
     "үзүүлэхийг тусгасан. [Энд өөрийн хичээлийн нэр, анги, сэдвийг бичнэ үү.]")
rows = [("Үе шат", "Багшийн үйл ажиллагаа", "Сурагчийн үйл ажиллагаа", "ХОУ-ын дэмжлэг"),
        ("Сэдэлжүүлэх (5 мин)", "Асуудал дэвшүүлэх", "Таамаглал дэвшүүлэх", "Сонирхол татах асуулт, кейс"),
        ("Шинэ мэдлэг (10 мин)", "Ойлголт тайлбарлах", "Тэмдэглэх, асуух", "Энгийн тайлбар, жишээ, дүрслэл"),
        ("Дадлага (10 мин)", "Түвшний даалгавар өгөх", "Бие даан / багаар гүйцэтгэх", "3 түвшний даалгавар үүсгэх"),
        ("Бүтээл (10 мин)", "Чиглүүлэх", "Бүтээл хийж хавтсанд хадгалах", "Санаа, загвар санал болгох"),
        ("Үнэлгээ, тусгал (5 мин)", "Шалгуураар үнэлэх", "Өөрийгөө үнэлэх, тусгал бичих", "Шалгуур, эргэх холбооны ноорог")]
t = doc.add_table(rows=len(rows), cols=4); borders(t)
for i, r in enumerate(rows):
    for j, v in enumerate(r):
        c = t.rows[i].cells[j]
        if i == 0:
            shade(c, "1B1F4B"); run(c.paragraphs[0], v, bold=True, color=RGBColor(0xFF, 0xFF, 0xFF), size=11)
        else:
            if i % 2 == 0: shade(c, "EEF0FB")
            run(c.paragraphs[0], v, size=10.5, bold=(j == 0), color=INDIGO)
widths(t, [3.4, 4.0, 4.3, 4.3])
doc.add_paragraph()

doc.add_heading("4.1. Промпт загвар", level=2)
para("Багш зөвхөн хаалтан доторх мэдээллийг бөглөхөд ХОУ төлөвлөгөөний бүрэн ноорог гаргана:")
t = doc.add_table(rows=1, cols=1); no_borders(t)
c = t.rows[0].cells[0]; shade(c, "1B1F4B")
lines = ["Чи бол [анги]-ийн [хичээл]-ийн туршлагатай багш.", "Сэдэв: [сэдэв]. Хугацаа: 40 минут.",
         "Суралцахуйн зорилт: [зорилт].", "", "Гарга:", "1) 5 үе шаттай хичээлийн төлөвлөгөө",
         "2) Суурь / дунд / ахисан түвшний даалгавар", "3) 4 түвшний үнэлгээний шалгуур", "4) Сурагчийн тусгалын 3 асуулт"]
p = c.paragraphs[0]
for k, l in enumerate(lines):
    run(p, l, size=10.5, font="Courier New", color=MINT if l == "Гарга:" else RGBColor(0xFF, 0xFF, 0xFF), bold=(l == "Гарга:"))
    if k < len(lines) - 1: p.add_run().add_break()
widths(t, [16])
doc.add_paragraph()
para("Сайн промптын гурван зарчим: (1) ХОУ-д багшийн дүр, ангийн түвшинг оноох; (2) хөтөлбөрийн зорилтыг тодорхой бичих; "
     "(3) гаралтын бүтцийг дугаарлан заах.")

# ---------------- 5 ----------------
doc.add_heading("5. Хувийн хавтас (е-портфолио)", level=1)
para("Сурагч бүр зургаан хэсэгтэй хувийн цахим хавтастай. Хавтсыг Google Drive, Padlet, Canva, Microsoft OneNote зэрэг "
     "сургуульд нэвтрэх боломжтой хэрэгслээр хэрэгжүүлж болно.")
pf = [("Миний тухай", "Сурагчийн зорилго, сонирхол"), ("Бүтээлүүд", "Эссэ, төсөл, загвар, бичлэг"),
      ("Дүрслэл", "Зураг, инфографик, слайд"), ("Эргэх холбоо", "Багш, үе тэнгийн сэтгэгдэл"),
      ("Тусгал", "Юу сурсан, юуг сайжруулах"), ("Ахиц дэвшил", "Үнэлгээ, өмнө ба дараах харьцуулалт")]
t = doc.add_table(rows=2, cols=3); borders(t, "FFFFFF")
for i, (h, d) in enumerate(pf):
    c = t.rows[i // 3].cells[i % 3]; shade(c, "EEF0FB")
    run(c.paragraphs[0], h, bold=True, color=VIOLET, size=12)
    run(c.add_paragraph(), d, size=11, color=INDIGO)
doc.add_paragraph()
para("Хавтас нь зөвхөн бүтээлийн сан биш, сурагчийн өөрийн тусгал, багшийн эргэх холбоо, ахиц дэвшлийг нэг дор харуулах "
     "нотолгоо болж, эцэг эхтэй хамтран ажиллах, улирлын үнэлгээ хийхэд ч ашиглагдана.")

# ---------------- 6 ----------------
doc.add_heading("6. Үр нөлөө ба хэлэлцүүлэг", level=1)
rows = [("Өмнө", "Дараа"),
        ("Төлөвлөгөөг гараар, удаан бэлтгэдэг", "ХОУ ноорог гаргаж, багш хянан засна"),
        ("Бүх сурагчид ижил даалгавар", "Гурван түвшний ялгавартай даалгавар"),
        ("Бүтээл дэвтэр, утсанд тарамдсан", "Бүтээл нэг хувийн хавтсанд"),
        ("Эргэх холбоо оройтдог, ерөнхий", "Шалгуурт суурилсан, шуурхай эргэх холбоо")]
t = doc.add_table(rows=len(rows), cols=2); borders(t)
for i, (a_, b_) in enumerate(rows):
    a, b = t.rows[i].cells
    if i == 0:
        shade(a, "4A4E7A"); shade(b, "2EC4B6")
        run(a.paragraphs[0], a_, bold=True, color=RGBColor(0xFF, 0xFF, 0xFF)); run(b.paragraphs[0], b_, bold=True, color=RGBColor(0xFF, 0xFF, 0xFF))
    else:
        run(a.paragraphs[0], a_, size=11, color=MUTED); run(b.paragraphs[0], "✓ " + b_, size=11, color=INDIGO, bold=True)
widths(t, [8, 8])
doc.add_paragraph()
para("Хамгийн том өөрчлөлт нь багш төлөвлөлтөөс чөлөөлөгдсөн цагаа сурагчидтай шууд ажиллах, ганцаарчилсан дэмжлэг үзүүлэхэд "
     "зарцуулах болсон явдал юм. Сурагчид бүтээлээ нэг дор харж, өөрийн ахицыг ойлгосноор суралцах сэдэл нэмэгдсэн.")
callout("Өөрийн туршилтын үр дүнг энд оруулна уу",
        "[Жишээ нь: туршсан анги, сурагчийн тоо, төлөвлөлтөд зарцуулсан цагийн өөрчлөлт, сурагчдын санал асуулгын үр дүн, "
        "онцлох бүтээлийн жишээ.]", fill="FFF4E5", label_color=RGBColor(0xC2, 0x6A, 0x00))

# ---------------- 7 ----------------
doc.add_heading("7. Эрсдэл ба ёс зүйн зарчим", level=1)
bullets([
    ("Нарийвчлал:", "ХОУ алдаатай эсвэл зохиомол мэдээлэл гаргаж болох тул багш заавал нягтална."),
    ("Хувийн нууц:", "сурагчийн нэр, хувийн мэдээллийг ХОУ-д оруулахгүй, хавтасны хандалтын эрхийг хязгаарлана."),
    ("Эрдэм шинжилгээний шударга байдал:", "сурагч ХОУ-г хэрхэн ашигласнаа ил тод тэмдэглэнэ."),
    ("Багшийн манлайлал:", "ХОУ туслах үүрэгтэй, сургалтын эцсийн шийдвэрийг багш гаргана."),
    ("Тэгш хүртээмж:", "интернэт, төхөөрөмжийн хүртээмж муу сурагчдад офлайн хувилбар бэлтгэнэ."),
])

# ---------------- 8 ----------------
doc.add_heading("8. Дүгнэлт ба санал", level=1)
callout("Гол санаа", "Хиймэл оюун ухаан багшийг орлохгүй, харин багшид сурагчтайгаа ажиллах цаг бэлэглэнэ.")
para("Хиймэл оюун ухаанд суурилсан хичээлийн төлөвлөгөө ба хувийн хавтасны систем нь багшийн төлөвлөлтийн ачааллыг "
     "бууруулж, ялгавартай сургалт, форматив үнэлгээг бодитоор хэрэгжүүлэх боломж олгож байна. Системийн амжилтын түлхүүр нь "
     "багшийн хяналт, ёс зүйн зарчмыг баримтлах явдал юм.")
doc.add_heading("Санал", level=2)
numbered(["Багш нар промпт загварын сангаа хамтран хөгжүүлж, заах аргын нэгдлээр туршлага солилцох;",
          "Сургууль хувийн хавтасны нэгдсэн загвар болон ХОУ ашиглах дотоод журам батлах;",
          "Сурагчийн суралцахуйн ахицад үзүүлэх нөлөөг нэг улирлын турш судалж баталгаажуулах."])

# ---------------- Refs ----------------
doc.add_heading("Ашигласан материал", level=1)
for r_ in ["UNESCO. (2023). Guidance for generative AI in education and research. Paris: UNESCO.",
           "UNESCO. (2024). AI competency framework for teachers. Paris: UNESCO.",
           "Tomlinson, C. A. (2017). How to differentiate instruction in academically diverse classrooms (3rd ed.). ASCD.",
           "Hattie, J., & Timperley, H. (2007). The power of feedback. Review of Educational Research, 77(1), 81–112.",
           "Anderson, L. W., & Krathwohl, D. R. (2001). A taxonomy for learning, teaching, and assessing. Longman.",
           "Монгол Улсын Боловсролын ерөнхий хууль. (2023)."]:
    p = doc.add_paragraph(); p.paragraph_format.left_indent = Cm(1); p.paragraph_format.first_line_indent = Cm(-1)
    run(p, r_, size=11)

# footer page numbers
fp = sec.footer.paragraphs[0]; fp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
run(fp, "Цахим оюун ухаанд суурилсан багшлахуй ба суралцахуй  ·  ", size=9, color=MUTED)
r = fp.add_run(); r.font.size = Pt(9)
for tag, txt in (("begin", None), (None, "PAGE"), ("end", None)):
    if tag:
        el = OxmlElement("w:fldChar"); el.set(qn("w:fldCharType"), tag)
    else:
        el = OxmlElement("w:instrText"); el.set(qn("xml:space"), "preserve"); el.text = txt
    r._r.append(el)

doc.core_properties.title = "Хиймэл оюун ухаанд суурилсан хичээлийн төлөвлөгөө ба хувийн хавтас"
doc.save(OUT)
print("wrote", OUT)
