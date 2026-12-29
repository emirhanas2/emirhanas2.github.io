"""Rebuild the linked, single-page portfolio from approved site assets.

Run from the repository root with Python 3, ReportLab, Pillow, pypdf and
FFmpeg available. Use FONT_DIR to select a folder with Arial and Georgia.
"""

import os
from pathlib import Path
from tempfile import TemporaryDirectory
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as fonts
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from pypdf import PdfReader
import json, subprocess

exports = TemporaryDirectory(prefix="portfolio-pdf-")
font_dir = Path(os.environ.get("FONT_DIR", "/System/Library/Fonts/Supplemental"))
file = "output/pdf/emirhan-eracar-portfolyo.pdf"
Path(file).parent.mkdir(exist_ok=True, parents=True)
base = "https://emirhanas2.github.io/"
root = Path("assets")
films = json.load(open("data/catalog.json"))
for nick, name in [("s", "Arial"), ("b", "Arial Bold"), ("i", "Georgia Italic")]:
    fonts.registerFont(TTFont(nick, str(font_dir / (name + ".ttf"))))
W, H = A4
p = Canvas(file, pagesize=A4, pageCompression=1, invariant=1, lang="tr-TR")
p.setAuthor("Emirhan Eracar")
p.setTitle("Emirhan Eracar | Video editörü ve iletişim tasarımcısı")
p.setSubject("Seçili filmler ve afiş tasarımları")
lime = "#d6fa73"
mute = "#bec5cc"
ink = "#090c10"
white = "#f8f7ef"


def text(x, y, string, size=11, font="s", fill=white, tracking=0, right=False):
    width = fonts.stringWidth(string, font, size) + tracking * (len(string) - 1)
    if right:
        x -= width
    assert x + width < W - 5 and x > 3, (string, width)
    t = p.beginText(x, H - y)
    t.setCharSpace(tracking)
    t.setFillColor(HexColor(fill))
    t.setFont(font, size)
    t.textOut(string)
    p.drawText(t)
    return width


def box(x, y, w, h, fill=ink, r=0):
    p.setFillColor(HexColor(fill))
    p.roundRect(x, H - y - h, w, h, r, stroke=0, fill=1)


def rule(y):
    box(32, y, W - 64, 0.55, "#41454a")


def pic(a, x, y, w, h):
    dest = Path(exports.name) / (Path(a).stem + ".jpg")
    if not dest.exists():
        subprocess.run(
            [
                "ffmpeg",
                "-v",
                "error",
                "-y",
                "-i",
                root / a,
                "-vf",
                "scale=" + str(min(1488, int(w * 2.5) // 2 * 2)) + ":-2:flags=lanczos",
                "-q:v",
                "2",
                "-frames:v",
                "1",
                dest,
            ],
            check=True,
        )
    image = ImageReader(str(dest))
    p.drawImage(
        image,
        x,
        H - y - h,
        width=w,
        height=h,
        preserveAspectRatio=True,
        anchor="c",
        mask="auto",
    )


def link(url, x, y, w, h):
    p.linkURL(
        url if ":" in url else base + url,
        (x, H - y - h, x + w, H - y),
        relative=0,
        thickness=0,
    )


def play(x, y, col=lime):
    p.setFillColor(HexColor(col))
    f = p.beginPath()
    f.moveTo(x, H - y)
    f.lineTo(x, H - y - 8)
    f.lineTo(x + 7, H - y - 4)
    f.close()
    p.drawPath(f, stroke=0, fill=1)


def arrow(x, y, col=lime):
    p.setLineWidth(1.15)
    p.setStrokeColor(HexColor(col))
    p.line(x, H - y, x + 7, H - y + 7)
    p.line(x + 1, H - y + 7, x + 7, H - y + 7)
    p.line(x + 7, H - y + 7, x + 7, H - y + 1)


box(0, 0, W, H)
p.saveState()
mask = p.beginPath()
mask.roundRect(278, H - 242, W - 310, 183, 7)
p.clipPath(mask, stroke=0)
pic("yanki/still-0.webp", -39, 41, 688, 688 * 816 / 1920)
p.restoreState()
for a in range(2):
    for b in range(3):
        x = 34 + 11 * a - 1.7 * b
        y = 24 + 4 * b
        g = p.beginPath()
        g.moveTo(x, H - y)
        g.lineTo(x + 9, H - y)
        g.lineTo(x + 7.4, H - y - 3)
        g.lineTo(x - 1.6, H - y - 3)
        g.close()
        p.setFillColor(HexColor(lime))
        p.drawPath(g, fill=1, stroke=0)
text(61, 34, "emirhaneracar.studio", 12, "b", white, -0.45)
link("", 27, 12, 175, 33)
text(W - 32, 33, "P O R T F O L Y O", 9, "b", white, 0.45, True)
text(30, 109, "Emirhan", 64, "b", white, -3.9)
text(29, 166, "Eracar.", 68, "i", lime, -3.6)
text(32, 194, "Video editörü ve iletişim tasarımcısı", 13.8, "b", white, -0.22)
box(32, 212, 147, 30, lime, 15)
play(46, 223, ink)
text(60, 231, "Showreel’i izle", 11, "b", ink, -0.1)
text(166, 231, "00:32", 9, "s", ink, 0, True)
link("#showreel", 32, 212, 147, 30)
box(425, 208, 128, 25, ink, 13)
play(436, 216)
text(450, 224, "YANKI’yı izle", 10, "b")
text(543, 224, "00:40", 8.5, "s", lime, 0, True)
link("#izle/video-753c0857ae62488a", 278, 59, W - 310, 183)
text(
    32,
    280,
    "Kurguda ritmi bazen bir bakış, bazen de tek bir ses belirliyor.",
    15.7,
    "i",
    white,
    -0.25,
)
text(
    32,
    302,
    "Kastamonu Üniversitesi’nin basın biriminde etkinlikleri fotoğrafladım. Bugün kısa filmler,",
    11.4,
    "s",
    mute,
)
text(
    32,
    318,
    "reklamlar ve dikey videolar üretiyor, afişler tasarlıyorum.",
    11.4,
    "s",
    mute,
)
rule(340)
text(32, 364, "Seçili filmler", 20, "b", white, -0.75)
text(546, 363, "Tüm videolar", 10, "b", lime, 0, True)
arrow(555, 362)
link("icerikler/", 466, 343, 100, 30)
for n, (ident, title, meta) in enumerate(
    [
        ("perde-son-duello", "Son Düello", "Karakalem animasyon"),
        ("corba", "Çabuk Çorba", "Senaryo, oyunculuk ve kurgu"),
        ("mlona", "MLONA", "Kurgu ve renk düzenleme"),
    ]
):
    f = next(v for v in films if v["id"] == ident)
    x = 32 + n * 181
    pic(f["poster"], x, 380, 169, 95)
    play(x, 490)
    text(x + 13, 498, title, 14, "b", white, -0.35)
    sec = int(f["duration"])
    text(x + 169, 497, "%d:%02d" % (sec // 60, sec % 60), 9, "s", mute, 0, True)
    text(x, 515, meta, 10.1, "s", mute, -0.08)
    link("#izle/" + ident, x, 379, 169, 145)
rule(540)
text(32, 570, "Afiş tasarımları", 20, "b", white, -0.75)
for n, (slug, img, label, kind) in enumerate(
    [
        ("eko-art", "eko-art-sergi", "Eko-Art", "Sergi afişi"),
        ("krono-tat", "kronotat", "Krono-Tat", "Hayalî ürün"),
        ("8-mart", "ziraat", "8 Mart", "Konsept afiş"),
    ]
):
    x = 32 + n * 181
    pic("design/" + img + ".webp", x, 588, 79, 112)
    text(x + 88, 635, label, 13, "b", white, -0.38)
    text(x + 88, 652, kind, 9.7, "s", mute, -0.13)
    arrow(x + 89, 675)
    link("#afis/" + slug, x, 584, 169, 122)
rule(724)
text(32, 764, "Birlikte çalışalım.", 25, "i", lime, -0.55)
link("#iletisim", 32, 735, 200, 34)
text(32, 791, "emirhaneracar@gmail.com", 14, "b", white, -0.3)
link("mailto:emirhaneracar@gmail.com", 31, 773, 221, 24)
text(32, 812, "emirhanas2.github.io", 11.5, "s", mute)
link("", 31, 799, 170, 22)
for y, k, target in [
    (764, "Kurgu masası", "#kurgu"),
    (788, "LinkedIn", "https://www.linkedin.com/in/emirhan-eracar-600435283/"),
    (812, "Instagram", "https://www.instagram.com/2eemirhann/"),
]:
    text(544, y, k, 11, "b", white, 0, True)
    arrow(555, y - 1)
    link(target, 447, y - 15, 120, 22)
p.showPage()
p.save()
doc = PdfReader(file)
print(len(doc.pages), len(doc.pages[0]["/Annots"]), Path(file).stat().st_size)
assert "Üniversitesi" in doc.pages[0].extract_text()

exports.cleanup()
