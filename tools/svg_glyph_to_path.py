#!/usr/bin/env python3
"""把 SVG 里 patch_pua 修复后留在 DejaVu Sans 的特殊符号 <text> 换成 PDF 嵌入字体的字形 path。

背景：patch_pua.py 把含 PUA 的 span 修成 Unicode 后整段写 font-family="DejaVu Sans"，
svg_math_font.py 只把 Times/Liberation 覆盖的字符换回 Times New Roman，∈ ⋯ ↔ {} 这类留在
DejaVu——比原卷 SymbolMT 的细字形粗而且大（2003 解析图 q10qpsk 目检：「b_n ∈ {+1,−1}」的
∈ 与花括号明显偏重）。本脚本沿用 svg_cjk_to_path.py 的做法：texttrace 给出 (gid, origin)，
doc.extract_font() 取嵌入字体，fontTools SVGPathPen 画轮廓，删掉对应的 <text>。

只处理 body 恰好是一个目标字符的 <text>（extract_figure.py 本来就逐字出 <text>）；
按字形原点（±0.3pt）回查 texttrace，查不到的保留并提示。幂等：换完后没有目标 <text> 可换。

用法：
    python tools/svg_glyph_to_path.py --pdf /tmp/w801/2003/clean2.pdf --page 7 \
        --bbox 33,375.5,556,502.5 --chars '∈{}' /tmp/w801/2003/out/q10qpsk/q10qpsk.svg
    # --width/--margin 须与抽取时一致（默认 1948/8）
"""
import argparse
import pathlib
import re

from fontTools.pens.svgPathPen import SVGPathPen
import pymupdf

from svg_cjk_to_path import check_path, hexcol, load_fonts

TEXT_RE = re.compile(r'<text x="([\d.\-]+)" y="([\d.\-]+)"[^>]*>([^<]+)</text>')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pdf", required=True)
    ap.add_argument("--page", type=int, required=True, help="0 起")
    ap.add_argument("--bbox", required=True, help="x0,y0,x1,y1（pt），须与该 SVG 抽取时一致")
    ap.add_argument("--width", type=int, default=1948)
    ap.add_argument("--margin", type=int, default=8)
    ap.add_argument("--chars", required=True, help="要换成字形 path 的字符集合，如 '∈{}'（shell 里记得加引号）")
    ap.add_argument("svg")
    a = ap.parse_args()

    X0, Y0, X1, Y1 = [float(v) for v in a.bbox.split(",")]
    S = (a.width - 2 * a.margin) / (X1 - X0)
    targets = set(a.chars)
    if any(c.isspace() for c in targets):
        raise SystemExit("--chars 不能含空白字符")

    doc = pymupdf.open(str(check_path(a.pdf)))
    page = doc[a.page]
    fonts = load_fonts(page, doc)

    # bbox 内全部字形：原点（0.01pt 栅格）→ (gid, 字体名, 字号, 颜色, unicode)
    index = {}
    for sp in page.get_texttrace():
        base = (sp.get("font") or "").split("+")[-1]
        for c in sp["chars"]:
            if not c[0] or c[1] is None:
                continue
            gx, gy = c[2]
            if not (X0 <= gx <= X1 and Y0 <= gy <= Y1):
                continue
            index.setdefault((round(gx, 2), round(gy, 2)), (c[1], base, sp["size"], sp["color"], c[0]))

    svg_path = check_path(a.svg)
    svg = svg_path.read_text(encoding="utf-8")
    paths, n_done, n_skip = [], 0, 0

    def repl(m):
        nonlocal n_done, n_skip
        body = m.group(3)
        if len(body) != 1 or body not in targets:
            return m.group(0)
        px, py = float(m.group(1)), float(m.group(2))
        gx, gy = X0 + (px - a.margin) / S, Y0 + (py - a.margin) / S
        hit = None
        for dx in (-0.02, 0, 0.02):
            for dy in (-0.02, 0, 0.02):
                if (round(gx + dx, 2), round(gy + dy, 2)) in index:
                    hit = index[(round(gx + dx, 2), round(gy + dy, 2))]
                    break
            if hit:
                break
        if hit is None:
            n_skip += 1
            print("未在 texttrace 找到 %r 的字形原点 (%.2f, %.2f)，保留 <text>" % (body, gx, gy))
            return m.group(0)
        gid, base, size, color, uni = hit
        if base not in fonts:
            n_skip += 1
            print("%r 所属字体 %s 无法提取，保留 <text>" % (body, base))
            return m.group(0)
        glyphset, order, upm = fonts[base]
        if gid >= len(order):
            n_skip += 1
            return m.group(0)
        pen = SVGPathPen(glyphset, ntos=lambda v: "%.2f" % v)
        glyphset[order[gid]].draw(pen)
        d = pen.getCommands()
        if not d:
            n_skip += 1
            return m.group(0)
        sc = (size * S) / upm
        paths.append('<path d="%s" transform="translate(%.2f %.2f) scale(%.6f -%.6f)" fill="%s"/>\n'
                     % (d, px, py, sc, sc, hexcol(color) if color else "#000000"))
        n_done += 1
        return ""

    svg = TEXT_RE.sub(repl, svg)
    if n_done:
        svg = svg.replace("</svg>", "".join(paths) + "</svg>")
        svg_path.write_text(svg, encoding="utf-8")
    print("%s: 换成字形 path %d 个，保留 %d 个" % (svg_path, n_done, n_skip))


if __name__ == "__main__":
    main()
