#!/usr/bin/env python3
"""把 extract_figure.py 产出的 SVG 里的 CJK <text> 替换成字形轮廓 <path>。

背景：灰虎 PDF 的中文字体（SimSun/STKaiti 等）是 GID 索引的 CID 全量字体，
没有 cmap，extractor 的 span_subset 匹配不上 -> 整段回退系统字体（font-family
"Arial"），浏览器端渲染偏粗且依赖系统 CJK 字体。2009 年交付口径是 CJK 全部
转 path 轮廓（自包含、跨端一致），本脚本把 2004 的 SVG 拉齐到同一口径。

用法（在项目根目录执行）：
    python tools/svg_cjk_to_path.py --pdf /tmp/w801/2004/clean.pdf --page 5 \
        --bbox 102,390,493,428 --width 1948 --margin 8 \
        /tmp/w801/2004/out/q4clock.svg

原理：PyMuPDF get_texttrace() 给出每个字形的 (unicode, gid, origin)；用
doc.extract_font() 取嵌入字体缓冲，fontTools 按 GID 取字形轮廓，SVGPathPen
转 path，坐标用 extractor 同款 T/U 变换（T=OX+(x-X0)*S，U=OY+(y-Y0)*S，无
y 翻转）。含 CJK 的 <text> 元素整体删除，path 逐字补上（位置=基线原点，比
extractor 的 -0.32*size 基线近似更准）。
"""
import argparse
import io
import pathlib
import re
import sys

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
import pymupdf

# 允许读写的目录：项目根（本脚本上两级的目录）与 /tmp/w801 工作区
_PROJECT = pathlib.Path(__file__).resolve().parent.parent
ALLOWED = [_PROJECT, pathlib.Path("/tmp/w801")]


def is_cjk(ch):
    o = ord(ch)
    return (0x4E00 <= o <= 0x9FFF or 0x3400 <= o <= 0x4DBF
            or 0x3000 <= o <= 0x303F or 0xFF00 <= o <= 0xFFEF)


def hexcol(color):
    c = color
    if isinstance(c, (int,)) or (isinstance(c, float) and c > 1):
        v = int(c)
        return "#%06x" % (v & 0xFFFFFF)
    if isinstance(c, float):  # 0..1 灰度
        g = max(0, min(255, round(c * 255)))
        return "#%02x%02x%02x" % (g, g, g)
    r, g, b = c
    return "#%02x%02x%02x" % (int(r), int(g), int(b))


def check_path(p):
    rp = pathlib.Path(p).resolve()
    if not any(rp == d or d in rp.parents for d in ALLOWED):
        raise SystemExit("path outside allowed dirs: %s" % rp)
    return rp


def load_fonts(page, doc):
    """base 字体名 -> (glyphset, glyph_order, unitsPerEm)"""
    out = {}
    seen = set()
    for xref, ext, ftype, basefont, fname, enc in page.get_fonts():
        base = basefont.split("+")[-1]
        if base in seen:
            continue
        seen.add(base)
        info = doc.extract_font(xref)
        if not info or not info[3]:
            continue
        try:
            tt = TTFont(io.BytesIO(info[3]), fontNumber=0, lazy=True)
            out[base] = (tt.getGlyphSet(), tt.getGlyphOrder(),
                         tt["head"].unitsPerEm)
        except Exception as e:
            print("skip font %s: %s" % (base, e), file=sys.stderr)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pdf", required=True)
    ap.add_argument("--page", type=int, required=True, help="0 起")
    ap.add_argument("--bbox", required=True, help="x0,y0,x1,y1（pt）")
    ap.add_argument("--width", type=int, default=1948)
    ap.add_argument("--margin", type=int, default=8)
    ap.add_argument("--drop-images", action="store_true",
                    help="删除与所画 CJK 字形相交的内嵌页图裁片 <image>")
    ap.add_argument("svg")
    a = ap.parse_args()

    pdf_path = check_path(a.pdf)
    svg_path = check_path(a.svg)
    X0, Y0, X1, Y1 = [float(v) for v in a.bbox.split(",")]
    S = (a.width - 2 * a.margin) / (X1 - X0)

    doc = pymupdf.open(str(pdf_path))
    page = doc[a.page]
    fonts = load_fonts(page, doc)

    # 收集 bbox 内含 CJK 的 texttrace 字形
    glyphs = []  # (x, y, scale, fill, d)
    seen_glyph = set()  # (origin, gid) 去重——本 PDF 每字形塞一个重复占位
    n_span = n_char = 0
    for sp in page.get_texttrace():
        chars = [c for c in sp["chars"] if c[0]]
        if not chars:
            continue
        text = "".join(chr(c[0]) for c in chars)
        if not any(is_cjk(ch) for ch in text):
            continue
        ox, oy = chars[0][2]
        if not (X0 <= ox <= X1 and Y0 <= oy <= Y1):
            continue
        base = (sp.get("font") or "").split("+")[-1]
        entry = fonts.get(base)
        if entry is None:
            print("no font for span %r, keep text" % base, file=sys.stderr)
            continue
        glyphset, order, upm = entry
        fill = hexcol(sp["color"]) if sp.get("color") else "#000000"
        n_span += 1
        for c in chars:
            u, gid = c[0], c[1]
            if gid is None or gid < 0 or gid >= len(order):
                continue
            if not is_cjk(chr(u)):
                continue  # 混排 latin/digit 留给已有 <text>，删的只是 CJK text
            gx, gy = c[2]
            if not (X0 <= gx <= X1 and Y0 <= gy <= Y1):
                continue
            pen = SVGPathPen(glyphset, ntos=lambda v: "%.2f" % v)
            glyphset[order[gid]].draw(pen)
            d = pen.getCommands()
            if not d:
                continue
            x = a.margin + (gx - X0) * S
            y = a.margin + (gy - Y0) * S
            sc = (sp["size"] * S) / upm
            key = (round(x, 1), round(y, 1), gid, base)
            if key in seen_glyph:
                continue
            seen_glyph.add(key)
            glyphs.append((x, y, sc, fill, d, sp["size"] * S))
            n_char += 1

    # 改 SVG：删含 CJK 的 <text>，尾部插入 path
    svg = svg_path.read_text(encoding="utf-8")
    pat = re.compile(r'<text[^>]*>[^<]*</text>')

    def has_cjk(m):
        inner = m.group(0)
        body = inner[inner.index(">") + 1:inner.rindex("</text>")]
        return any(is_cjk(ch) for ch in body)

    svg, n_del = pat.subn(lambda m: ("" if has_cjk(m) else m.group(0)), svg)
    paths = "".join(
        '<path d="%s" transform="translate(%.2f %.2f) scale(%.6f -%.6f)" '
        'fill="%s"/>\n' % (d, x, y, sc, sc, fill)
        for x, y, sc, fill, d, _em in glyphs)
    svg = svg.replace("</svg>", paths + "</svg>")
    # --drop-images：删掉与所画 CJK 字形相交的内嵌页图裁片（extractor 对不可解析
    # CJK 的兜底是整块 <image> 页图裁片——发虚且白底会盖断矢量线；换成本脚本
    # 的字形 path 后这些裁片就该删掉，露出下面的完整矢量内容）
    n_img = 0
    if a.drop_images and glyphs:
        def img_drop(m):
            nonlocal n_img
            tag = m.group(0)
            xm = re.search(r'x="([\d.\-]+)"', tag)
            ym = re.search(r'y="([\d.\-]+)"', tag)
            wm = re.search(r'width="([\d.\-]+)"', tag)
            hm = re.search(r'height="([\d.\-]+)"', tag)
            if not (xm and ym and wm and hm):
                return tag
            ix, iy = float(xm.group(1)), float(ym.group(1))
            iw, ih = float(wm.group(1)), float(hm.group(1))
            pad = 8.0
            for gx, gy, _sc, _fill, _d, em in glyphs:
                if (gx - 0.1 * em - pad < ix + iw and ix < gx + 1.1 * em + pad and
                        gy - 0.9 * em - pad < iy + ih and iy < gy + 0.2 * em + pad):
                    n_img += 1
                    return ''
            return tag
        svg = re.sub(r'<image[^>]*/>', img_drop, svg)
    svg_path.write_text(svg, encoding="utf-8")
    print("%s: 删 %d 个 CJK text，画 %d 个字形 path（%d span），删 %d 个内嵌裁片"
          % (svg_path, n_del, n_char, n_span, n_img))


if __name__ == "__main__":
    main()
