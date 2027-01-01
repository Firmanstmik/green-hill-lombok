"""Build docs/Green-Hill-Lombok-Admin-CMS-User-Guide.pdf from the Markdown source.

    python docs/admin-guide/build_guide.py

Needs Python with Pillow, PyMuPDF (fitz) and Playwright (Chromium). The
screenshots in ./screenshots are real captures of the admin; callout positions
come from ./callouts.json. Two passes: the second fills in the page numbers
of the contents page.
"""
from __future__ import annotations

import base64
import html
import json
import re
import tempfile
from pathlib import Path

import fitz  # PyMuPDF
from PIL import Image
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
REPO = HERE.parent.parent
SOURCE = REPO / "docs" / "Green-Hill-Lombok-Admin-CMS-User-Guide.md"
OUTPUT = REPO / "docs" / "Green-Hill-Lombok-Admin-CMS-User-Guide.pdf"
SHOTS = HERE / "screenshots"
CALLOUTS = json.loads((HERE / "callouts.json").read_text(encoding="utf-8"))
FONTS = REPO / "node_modules"
LOGO_COVER = REPO / "src/assets/greenhill/hero/green-hill-logo-hero-stacked-hd-768.webp"
LOGO_SOLID = REPO / "src/assets/greenhill/hero/green-hill-logo-solid-168.webp"


def data_uri(path: Path, mime: str) -> str:
    return f"data:{mime};base64,{base64.b64encode(path.read_bytes()).decode()}"


def inline(text: str) -> str:
    """Escape, then **bold**, *italic*, `code`."""
    t = html.escape(text, quote=False)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", t)
    t = re.sub(r"`(.+?)`", r"<code>\1</code>", t)
    return t


class Doc:
    def __init__(self, image_dir: Path):
        self.image_dir = image_dir
        self.figure = 0
        self.chapters: list[tuple[str, str, str]] = []  # (id, number, title)

    def image(self, name: str) -> str:
        """A compressed copy for the PDF (the PNG originals stay untouched)."""
        out = self.image_dir / f"{name}.jpg"
        if not out.exists():
            im = Image.open(SHOTS / f"{name}.png").convert("RGB")
            if im.width > 2200:
                im = im.resize((2200, round(im.height * 2200 / im.width)), Image.LANCZOS)
            im.save(out, "JPEG", quality=86, optimize=True, progressive=True)
        return out.as_uri()

    def render_figure(self, name: str, kind: str, caption: str, legend: list[tuple[str, str]]) -> str:
        self.figure += 1
        info = CALLOUTS.get(name, {"marks": []})
        wanted = {n for n, _ in legend}
        markers = []
        for m in info["marks"]:
            if str(m["n"]) not in wanted:
                continue
            x, y = m["x"], m["y"]
            if not (-0.02 <= x <= 1 and -0.02 <= y <= 1):
                continue
            x, y = min(max(x, 0.012), 0.975), min(max(y, 0.018), 0.97)
            markers.append(f'<span class="mk" style="left:{x * 100:.2f}%;top:{y * 100:.2f}%">{m["n"]}</span>')
        items = "".join(f'<li><span class="num">{n}</span><span>{inline(t)}</span></li>' for n, t in legend)
        legend_html = f'<ol class="legend">{items}</ol>' if items else ""
        cap = f'<figcaption><span class="fig">Figure {self.figure}</span>{inline(caption)}</figcaption>'
        shot = f'<div class="shot"><img src="{self.image(name)}" alt="">{"".join(markers)}</div>'
        if kind == "phone":
            return f'<figure class="f-phone">{shot}<div class="side">{cap}{legend_html}</div></figure>'
        return f'<figure class="f-{kind}">{shot}{cap}{legend_html}</figure>'

    def render(self, md: str) -> tuple[str, dict]:
        meta = {}
        front = re.match(r"^---\n(.*?)\n---\n", md, re.S)
        if front:
            for line in front.group(1).splitlines():
                k, _, v = line.partition(":")
                meta[k.strip()] = v.strip()
            md = md[front.end():]
        md = re.sub(r"<!--.*?-->", "", md, flags=re.S)
        lines = md.split("\n")
        out: list[str] = []
        i = 0
        para: list[str] = []
        in_chapter = False

        def flush():
            if para:
                out.append(f"<p>{inline(' '.join(para))}</p>")
                para.clear()

        while i < len(lines):
            line = lines[i].rstrip()
            if not line.strip():
                flush(); i += 1; continue
            if line.startswith("::: figure"):
                flush()
                parts = line.split()
                name, kind = parts[2], (parts[3] if len(parts) > 3 else "wide")
                i += 1
                caption = lines[i].strip(); i += 1
                legend = []
                while not lines[i].startswith(":::"):
                    m = re.match(r"(\d+)\.\s+(.*)", lines[i].strip())
                    if m:
                        legend.append((m.group(1), m.group(2)))
                    i += 1
                i += 1
                out.append(self.render_figure(name, kind, caption, legend))
                continue
            if line.strip() == "::pagebreak::":
                flush(); out.append('<div class="pb"></div>'); i += 1; continue
            if line.strip() == "::closing::":
                flush()
                if in_chapter:
                    out.append("</section>")
                    in_chapter = False
                out.append('<section class="closing">')
                in_chapter = True
                i += 1
                continue
            if line.startswith("# "):
                flush()
                closing_open = bool(out) and out[-1] == '<section class="closing">'
                if in_chapter and not closing_open:
                    out.append("</section>")
                title = line[2:].strip()
                m = re.match(r"(\d\d) · (.*)", title)
                cid = f"ch{len(self.chapters)}"
                if m:
                    self.chapters.append((cid, m.group(1), m.group(2)))
                    out.append(f'<section class="chapter" id="{cid}"><header class="ch-head"><span class="ch-num">{m.group(1)}</span>'
                               f'<h1>{inline(m.group(2))}</h1></header>')
                elif closing_open:
                    out.append(f'<img class="closing-logo" src="{data_uri(LOGO_COVER, "image/webp")}" alt="Green Hill Lombok">'
                               f'<h1 class="closing-title">{inline(title)}</h1>')
                    in_chapter = True
                    i += 1
                    continue
                else:
                    self.chapters.append((cid, "", title))
                    out.append(f'<section class="chapter intro" id="{cid}"><header class="ch-head"><h1>{inline(title)}</h1></header>')
                in_chapter = True
                i += 1
                continue
            if line.startswith("## "):
                flush(); out.append(f"<h2>{inline(line[3:])}</h2>"); i += 1; continue
            if line.startswith("### "):
                flush(); out.append(f"<h3>{inline(line[4:])}</h3>"); i += 1; continue
            if line.startswith("> "):
                flush()
                quote = []
                while i < len(lines) and lines[i].startswith("> "):
                    quote.append(lines[i][2:]); i += 1
                out.append(f'<aside class="note">{inline(" ".join(quote))}</aside>')
                continue
            if re.match(r"^- \[x\] ", line):
                flush()
                items = []
                while i < len(lines) and re.match(r"^- \[x\] ", lines[i]):
                    items.append(f"<li>{inline(lines[i][6:])}</li>"); i += 1
                out.append(f'<ul class="checks">{"".join(items)}</ul>')
                continue
            if line.startswith("- "):
                flush()
                items = []
                while i < len(lines) and lines[i].startswith("- "):
                    items.append(f"<li>{inline(lines[i][2:])}</li>"); i += 1
                out.append(f'<ul>{"".join(items)}</ul>')
                continue
            if re.match(r"^\d+\. ", line):
                flush()
                items = []
                while i < len(lines) and re.match(r"^\d+\. ", lines[i]):
                    items.append(f"<li>{inline(re.sub(r'^\d+\. ', '', lines[i]))}</li>"); i += 1
                out.append(f'<ol class="steps">{"".join(items)}</ol>')
                continue
            if line.startswith("**") and line.endswith("**") and i + 1 < len(lines) and lines[i + 1].strip():
                # A bold line directly followed by text: a small task heading (Common tasks, Troubleshooting).
                flush()
                block = [f'<h4>{inline(line.strip("*"))}</h4>']
                i += 1
                body = []
                while i < len(lines) and lines[i].strip():
                    body.append(lines[i]); i += 1
                if all(re.match(r"^\d+\. ", b) for b in body):
                    block.append('<ol class="steps">' + "".join(f"<li>{inline(re.sub(r'^\d+\. ', '', b))}</li>" for b in body) + "</ol>")
                else:
                    block.append(f"<p>{inline(' '.join(body))}</p>")
                out.append(f'<div class="task">{"".join(block)}</div>')
                continue
            para.append(line.strip())
            i += 1
        flush()
        if in_chapter:
            out.append("</section>")
        joined = "\n".join(out)
        # Two phone screenshots in a row sit side by side.
        joined = re.sub(r'(<figure class="f-phone">.*?</figure>)\n(<figure class="f-phone">.*?</figure>)',
                        r'<div class="phone-row">\1\2</div>', joined)
        return joined, meta


CSS = """
@font-face { font-family: 'Prata'; src: url('{{PRATA}}') format('woff2'); font-weight: 400; }
@font-face { font-family: 'Jost'; src: url('{{JOST}}') format('woff2'); font-weight: 100 900; }
:root { --forest: #17382e; --ink: #1a2e26; --muted: #4f625a; --ivory: #f1ede5; --paper: #fbf9f5; --gold: #c79d5a; --gold-deep: #8a6630; --line: rgba(23,56,46,.14); }
@page { size: A4; margin: 20mm 18mm 20mm 18mm;
  @bottom-left { content: 'GREEN HILL LOMBOK  ·  ADMIN CMS USER GUIDE'; font-family: 'Jost'; font-size: 6.6pt; letter-spacing: .18em; color: #8c978f; }
  @bottom-right { content: counter(page); font-family: 'Jost'; font-size: 8pt; color: var(--gold-deep); }
}
@page cover { margin: 0; @bottom-left { content: none } @bottom-right { content: none } }
@page closing { margin: 0; @bottom-left { content: none } @bottom-right { content: none } }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font-family: 'Jost', sans-serif; font-size: 10pt; line-height: 1.55; color: var(--ink); font-weight: 380; }
strong { font-weight: 560; color: var(--forest); }
code { font-family: 'Jost'; font-size: .92em; background: var(--ivory); padding: 0 .35em; border-radius: 3px; }

.cover { page: cover; width: 210mm; height: 297mm; background: var(--forest); color: var(--ivory); position: relative; overflow: hidden; break-after: page; }
.cover .frame { position: absolute; inset: 10mm; border: .6pt solid rgba(199,157,90,.45); }
.cover .logo { position: absolute; top: 34mm; left: 50%; transform: translateX(-50%); width: 62mm; }
.cover .rule { position: absolute; top: 132mm; left: 50%; width: 18mm; margin-left: -9mm; border-top: .8pt solid var(--gold); }
.cover .kicker { position: absolute; top: 142mm; width: 100%; text-align: center; font-size: 8pt; letter-spacing: .34em; color: var(--gold); }
.cover h1 { position: absolute; top: 152mm; width: 100%; margin: 0; text-align: center; font-family: 'Prata'; font-weight: 400; font-size: 40pt; line-height: 1.12; color: #fff; }
.cover .sub { position: absolute; top: 205mm; width: 100%; text-align: center; font-size: 11.5pt; color: rgba(241,237,229,.86); }
.cover .meta { position: absolute; bottom: 24mm; width: 100%; text-align: center; font-size: 7.6pt; letter-spacing: .26em; color: rgba(241,237,229,.7); }

.toc { break-after: page; padding-top: 6mm; }
.toc .kicker, .ch-head .kicker { font-size: 7.6pt; letter-spacing: .3em; color: var(--gold-deep); }
.toc h1 { font-family: 'Prata'; font-weight: 400; font-size: 26pt; color: var(--forest); margin: 3mm 0 10mm; }
.toc ol { list-style: none; margin: 0; padding: 0; }
.toc li { display: flex; align-items: baseline; gap: 4mm; padding: 3.1mm 0; border-bottom: .5pt solid var(--line); font-size: 11pt; }
.toc .n { width: 9mm; font-family: 'Prata'; color: var(--gold-deep); }
.toc .t { flex: 1; color: var(--forest); }
.toc .p { font-size: 9.5pt; color: var(--muted); font-variant-numeric: tabular-nums; }
.toc .about { margin-top: 12mm; font-size: 8.6pt; color: var(--muted); max-width: 150mm; }

.chapter { break-before: page; }
.chapter.first { break-before: auto; }
.ch-head { display: flex; align-items: baseline; gap: 5mm; padding-bottom: 4mm; margin-bottom: 7mm; border-bottom: .7pt solid var(--gold); }
.ch-num { font-family: 'Prata'; font-size: 30pt; line-height: 1; color: var(--gold); }
.ch-head h1 { margin: 0; font-family: 'Prata'; font-weight: 400; font-size: 23pt; line-height: 1.15; color: var(--forest); }
h2 { font-family: 'Prata'; font-weight: 400; font-size: 14.5pt; color: var(--forest); margin: 8mm 0 3mm; break-after: avoid; }
h3 { font-family: 'Jost'; font-weight: 560; font-size: 11pt; letter-spacing: .02em; color: var(--forest); margin: 7mm 0 2.5mm; padding-top: 3mm; border-top: .5pt solid var(--line); break-after: avoid; }
h3::before { content: ''; display: inline-block; width: 5mm; height: .8pt; background: var(--gold); vertical-align: middle; margin-right: 2.5mm; }
h4 { font-family: 'Jost'; font-weight: 560; font-size: 10pt; color: var(--forest); margin: 0 0 1.2mm; }
p { margin: 0 0 3mm; orphans: 3; widows: 3; }
ul, ol { margin: 0 0 3.5mm; padding-left: 5.5mm; }
li { margin: 0 0 1.3mm; }
ul li::marker { color: var(--gold); }
ol.steps { counter-reset: s; list-style: none; padding-left: 0; }
ol.steps li { counter-increment: s; position: relative; padding-left: 8mm; }
ol.steps li::before { content: counter(s); position: absolute; left: 0; top: .15em; width: 5mm; height: 5mm; border-radius: 50%; background: var(--forest); color: var(--ivory); font-size: 7pt; line-height: 5mm; text-align: center; font-weight: 500; }
ul.checks { list-style: none; padding: 4mm 5mm; background: var(--paper); border: .5pt solid var(--line); border-radius: 2mm; columns: 2; column-gap: 8mm; }
ul.checks li { padding-left: 6mm; position: relative; break-inside: avoid; }
ul.checks li::before { content: '✓'; position: absolute; left: 0; color: var(--gold-deep); font-weight: 600; }
aside.note { margin: 4mm 0 5mm; padding: 3.5mm 5mm; background: var(--ivory); border-left: 1.4pt solid var(--gold); border-radius: 0 2mm 2mm 0; font-size: 9.6pt; color: var(--forest); break-inside: avoid; }
.task { padding: 3mm 0 2.4mm; border-bottom: .5pt solid var(--line); break-inside: avoid; }
.task p { margin: 0; }
.task ol.steps { margin: 1mm 0 0; }

figure { margin: 5mm 0 6mm; break-inside: avoid; }
.shot { position: relative; border: .5pt solid rgba(23,56,46,.22); border-radius: 1.6mm; overflow: visible; box-shadow: 0 .6mm 2.4mm rgba(23,56,46,.10); background: #fff; }
.shot img { display: block; width: 100%; border-radius: 1.6mm; }
.mk { position: absolute; transform: translate(-55%, -55%); width: 5.6mm; height: 5.6mm; border-radius: 50%; background: var(--gold); color: var(--forest); border: .7pt solid #fff; box-shadow: 0 .3mm 1mm rgba(0,0,0,.28); font-size: 7.6pt; font-weight: 600; line-height: 5mm; text-align: center; }
figcaption { margin-top: 2.6mm; font-size: 8.8pt; color: var(--muted); }
figcaption .fig { font-size: 7pt; letter-spacing: .2em; text-transform: uppercase; color: var(--gold-deep); margin-right: 2.4mm; font-weight: 500; }
ol.legend { list-style: none; padding: 0; margin: 2.4mm 0 0; display: grid; grid-template-columns: 1fr 1fr; gap: 1.2mm 7mm; font-size: 8.6pt; }
ol.legend li { display: flex; gap: 2.2mm; margin: 0; align-items: flex-start; }
ol.legend .num { flex: none; width: 4.4mm; height: 4.4mm; border-radius: 50%; background: var(--gold); color: var(--forest); font-size: 6.6pt; font-weight: 600; line-height: 4.4mm; text-align: center; margin-top: .4mm; }
.f-half .shot { width: 68%; }
.f-half figcaption, .f-half ol.legend { width: 100%; }
.f-phone { display: flex; gap: 7mm; align-items: flex-start; }
.f-phone .shot { flex: none; width: 52mm; border-radius: 3mm; }
.f-phone .shot img { border-radius: 3mm; }
.f-phone .side { flex: 1; padding-top: 2mm; }
.f-phone figcaption { margin-top: 0; }
.f-phone ol.legend { grid-template-columns: 1fr; }
.pb { break-after: page; }
.f-wide { width: 138mm; }
.f-wide ol.legend { grid-template-columns: 1fr 1fr; }
.phone-row { display: flex; gap: 8mm; break-inside: avoid; }
.phone-row .f-phone { flex: 1; flex-direction: column; gap: 3mm; margin: 4mm 0; }
.phone-row .f-phone .side { padding-top: 0; }
.toc li { padding: 2.2mm 0; font-size: 10.5pt; }
.toc h1 { margin: 2mm 0 6mm; }
.toc .about { margin-top: 7mm; }


.closing { page: closing; break-before: page; width: 210mm; height: 297mm; background: var(--forest); color: var(--ivory); text-align: center; padding: 70mm 30mm 0; position: relative; }
.closing::before { content: ''; position: absolute; inset: 10mm; border: .6pt solid rgba(199,157,90,.45); }
.closing-logo { width: 46mm; margin: 0 auto 16mm; display: block; }
.closing-title { font-family: 'Prata'; font-weight: 400; font-size: 24pt; color: #fff; margin: 0 0 8mm; }
.closing p { font-size: 11pt; color: rgba(241,237,229,.88); max-width: 120mm; margin: 0 auto 5mm; }
"""


def build_html(doc_html: str, meta: dict, chapters, pages: dict[str, int]) -> str:
    css = CSS.replace("{{PRATA}}", (FONTS / "@fontsource/prata/files/prata-latin-400-normal.woff2").as_uri()).replace(
        "{{JOST}}", (FONTS / "@fontsource-variable/jost/files/jost-latin-wght-normal.woff2").as_uri()
    )
    toc_items = "".join(
        f'<li><span class="n">{n}</span><span class="t">{inline(t)}</span><span class="p">{pages.get(cid, "")}</span></li>'
        for cid, n, t in chapters
    )
    cover = f"""
<section class="cover"><div class="frame"></div>
  <img class="logo" src="{data_uri(LOGO_COVER, 'image/webp')}" alt="Green Hill Lombok">
  <div class="rule"></div>
  <div class="kicker">GREEN HILL LOMBOK</div>
  <h1>Admin CMS<br>User Guide</h1>
  <div class="sub">{inline(meta.get('subtitle', ''))}</div>
  <div class="meta">{html.escape(meta.get('version', '')).upper()}  ·  {html.escape(meta.get('date', '')).upper()}</div>
</section>"""
    toc = f"""
<section class="toc"><div class="kicker">CONTENTS</div><h1>In this guide</h1><ol>{toc_items}</ol>
<p class="about">Every screenshot in this guide is taken from the Green Hill Admin itself. Example records are marked DEMO;
no real visitor information is shown. Numbered markers on a screenshot match the numbered notes beneath it.</p></section>"""
    body = doc_html.replace('<section class="chapter intro"', '<section class="chapter intro first"', 1)
    return f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{html.escape(meta.get("title", ""))}</title><style>{css}</style></head><body>{cover}{toc}{body}</body></html>'


def main():
    md = SOURCE.read_text(encoding="utf-8")
    with tempfile.TemporaryDirectory() as tmp:
        tmpdir = Path(tmp)
        doc = Doc(tmpdir)
        body, meta = doc.render(md)
        page_html = tmpdir / "guide.html"
        pages: dict[str, int] = {}
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page()
            for attempt in range(2):
                page_html.write_text(build_html(body, meta, doc.chapters, pages), encoding="utf-8")
                page.goto(page_html.as_uri(), wait_until="networkidle")
                page.evaluate("document.fonts.ready")
                page.pdf(path=str(OUTPUT), format="A4", print_background=True, prefer_css_page_size=True,
                         outline=True, tagged=True)
                # Find the page each chapter starts on (its heading text, after the contents page).
                pdf = fitz.open(OUTPUT)
                found = {}
                for cid, num, title in doc.chapters:
                    needle = title.split(" ")[0:3]
                    for index in range(2, pdf.page_count):
                        text = pdf[index].get_text()
                        head = text[:400]
                        if (num and num in head and " ".join(needle) in text) or (not num and title in head):
                            found[cid] = index + 1
                            break
                count = pdf.page_count
                pdf.close()
                if found == pages:
                    break
                pages = found
            browser.close()
        print(f"Wrote {OUTPUT} ({count} pages, {doc.figure} figures)")
        missing = [t for cid, n, t in doc.chapters if cid not in pages]
        if missing:
            print("Chapters without a page number:", missing)


if __name__ == "__main__":
    main()
