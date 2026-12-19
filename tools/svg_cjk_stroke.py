#!/usr/bin/env python3
"""给 svg_cjk_to_path.py 画出的 CJK 字形 path 补上 PDF 原有的描边（Word 伪粗体）。

背景：灰虎 PDF 的图内中文标签用 "2 Tr"（填充后描边）绘制，描边宽度取当时的线宽 w——
正文是字号的 2%（12pt → 0.24pt），图内标签多为 0.21pt，个别继承了画框线宽
（2003 卷七「匹配滤波器/判决」0.75pt、八「高斯白噪声」1.0pt）。svg_cjk_to_path.py 只画
填充轮廓，标签比原卷细（2003 卷目检发现，也是 q7mf/q6sync 两张 MAE 偏高的原因）。
PyMuPDF get_texttrace() 对同一段文字给出两个 span：type=0（填充，linewidth=None）与
type=1（描边，linewidth=线宽）。本脚本按字形原点把线宽找回来，给对应 path 补 stroke。

用法：
    python tools/svg_cjk_stroke.py --pdf /tmp/w801/2003/clean2.pdf --page 2 \
        --bbox 150,300,446,347 /tmp/w801/2003/out/q7mf/q7mf.svg
    # --width/--margin 须与抽取和 svg_cjk_to_path 用的一致（默认 1948/8）；可传多个 svg（同一页同一 bbox）

path 的 transform 是 scale(sc -sc)（字形单位 → px），stroke-width 写在字形坐标系里：
    w_glyph = lw_pt * S / sc，S = (width - 2*margin) / bbox 宽(pt)
这样描边随整图一起缩放（不用 non-scaling-stroke——<image> 外壳缩放时它不跟着变）。
幂等：已有 stroke-width 的 path 只改数值。只在 type=1 span 存在时才补（纯填充的 0 Tr 文字不描）。
"""
import argparse
import pathlib
import re
import sys

import pymupdf

# 允许读写的目录：项目根（本脚本上两级的目录）与 /tmp/w801 工作区
_PROJECT = pathlib.Path(__file__).resolve().parent.parent
ALLOWED = [_PROJECT, pathlib.Path('/tmp/w801')]


def check_path(p):
    rp = pathlib.Path(p).resolve()
    if not any(rp == d or d in rp.parents for d in ALLOWED):
        raise SystemExit('path outside allowed dirs: %s' % rp)
    return rp


def is_cjk(ch):
    o = ord(ch)
    return (0x4E00 <= o <= 0x9FFF or 0x3400 <= o <= 0x4DBF
            or 0x3000 <= o <= 0x303F or 0xFF00 <= o <= 0xFFEF)


# svg_cjk_to_path.py 追加在 </svg> 前的字形 path
PATH_RE = re.compile(
    r'<path d="(?P<d>[^"]+)" transform="translate\((?P<x>[\d.]+) (?P<y>[\d.]+)\) '
    r'scale\((?P<sc>[\d.]+) -(?P<sc2>[\d.]+)\)" fill="(?P<fill>#[0-9a-fA-F]{3,6})"(?P<rest>[^>]*)/>')


def stroke_widths(page):
    """字形原点 (x, y)（pt，0.1pt 栅格）→ 描边线宽（pt）。只收 type=1（描边）span。"""
    out = {}
    for sp in page.get_texttrace():
        if sp.get('type') != 1 or not sp.get('linewidth'):
            continue
        for c in sp['chars']:
            if not c[0] or not is_cjk(chr(c[0])):
                continue
            gx, gy = c[2]
            out.setdefault((round(gx, 1), round(gy, 1)), float(sp['linewidth']))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--pdf', required=True)
    ap.add_argument('--page', type=int, required=True, help='0 起')
    ap.add_argument('--bbox', required=True, help='x0,y0,x1,y1（pt），须与该 SVG 抽取时一致')
    ap.add_argument('--width', type=int, default=1948)
    ap.add_argument('--margin', type=int, default=8)
    ap.add_argument('svg', nargs='+')
    a = ap.parse_args()

    doc = pymupdf.open(str(check_path(a.pdf)))
    X0, Y0, X1, Y1 = [float(v) for v in a.bbox.split(',')]
    S = (a.width - 2 * a.margin) / (X1 - X0)
    strokes = stroke_widths(doc[a.page])

    for svg_arg in a.svg:
        svg_path = check_path(svg_arg)
        svg = svg_path.read_text(encoding='utf-8')
        n = miss = 0
        used = {}

        def patch(m):
            nonlocal n, miss
            px, py, sc = float(m.group('x')), float(m.group('y')), float(m.group('sc'))
            gx = X0 + (px - a.margin) / S
            gy = Y0 + (py - a.margin) / S
            key = (round(gx, 1), round(gy, 1))
            lw = strokes.get(key)
            if lw is None:
                # 0.1pt 栅格四舍五入可能错一格：查相邻 8 格
                for dx in (-0.1, 0, 0.1):
                    for dy in (-0.1, 0, 0.1):
                        if (round(gx + dx, 1), round(gy + dy, 1)) in strokes:
                            lw = strokes[(round(gx + dx, 1), round(gy + dy, 1))]
                            break
                    if lw is not None:
                        break
            if lw is None:
                miss += 1
                return m.group(0)
            w = lw * S / sc
            used[lw] = used.get(lw, 0) + 1
            n += 1
            rest = m.group('rest')
            if 'stroke-width=' in rest:
                rest = re.sub(r'stroke-width="[^"]*"', 'stroke-width="%.2f"' % w, rest)
                return m.group(0)[:m.start('rest')] + rest + '/>'
            return ('<path d="%s" transform="translate(%s %s) scale(%s -%s)" fill="%s" stroke="%s" '
                    'stroke-width="%.2f" stroke-miterlimit="1"/>' % (
                        m.group('d'), m.group('x'), m.group('y'), m.group('sc'), m.group('sc2'),
                        m.group('fill'), m.group('fill'), w))

        svg2 = PATH_RE.sub(patch, svg)
        if svg2 != svg:
            svg_path.write_text(svg2, encoding='utf-8')
        detail = '，'.join('%.3f×%d' % (k, v) for k, v in sorted(used.items())) or '-'
        print('%s: 补描边 %d 个字形（线宽 pt×个数：%s）%s' % (
            svg_path, n, detail, ('，未找到描边 span %d 个（纯填充，不描）' % miss) if miss else ''))


if __name__ == '__main__':
    main()
