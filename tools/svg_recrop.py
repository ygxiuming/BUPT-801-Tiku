#!/usr/bin/env python3
"""替换 SVG 里 extractor 的内嵌页图裁片为像素精确的高倍重裁片。

背景（2004-九-q9fsk 实测）：判决/输出 标签在原 PDF 里就是小位图（无 text/无
vector drawings），extractor 兜底内嵌页图裁片，但裁片取位与摆放存在 ~0.9pt
偏差——判决框底边被裁片自带边线错位叠盖，卷面出现断口/重影。

本脚本按 SVG 已知的画布变换（canvas_x = margin + (pt_x - X0) * S，S =
(width-2*margin)/(X1-X0)）从 clean.pdf 重新渲染指定 pt 区域（16x），以
data URI 内嵌并精确摆放；旧 <image> 按 1 起序号整块删除。用法：

    python tools/svg_recrop.py --pdf clean.pdf --page 2 \
        --bbox 80,542,515,672 --svg <file.svg> \
        --spec 419,594.5,451,610.8 --spec 483.4,597.2,501.2,623.2 --drop-orig 1,2,3
"""
import argparse
import base64
import io
import re
from pathlib import Path

import pymupdf

_PROJECT = Path(__file__).resolve().parent.parent
ALLOWED = [_PROJECT, Path('/tmp/w801')]


def check_path(p):
    rp = Path(p).resolve()
    if not any(rp == d or d in rp.parents for d in ALLOWED):
        raise SystemExit('path outside allowed dirs: %s' % rp)
    return rp


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--pdf', required=True)
    ap.add_argument('--page', type=int, required=True, help='0 起')
    ap.add_argument('--bbox', required=True, help='x0,y0,x1,y1（pt），须与该 SVG 抽取时一致')
    ap.add_argument('--width', type=int, default=1948)
    ap.add_argument('--margin', type=int, default=8)
    ap.add_argument('--svg', required=True)
    ap.add_argument('--spec', action='append', required=True,
                    help='x0,y0,x1,y1（pt）重裁区域，可多次')
    ap.add_argument('--zoom', type=float, default=16.0)
    ap.add_argument('--drop-orig', default='',
                    help='要删除的原 <image> 序号（1 起，逗号分隔），空=不删')
    a = ap.parse_args()

    pdf_path = check_path(a.pdf)
    svg_path = check_path(a.svg)
    X0, Y0, X1, Y1 = [float(v) for v in a.bbox.split(',')]
    S = (a.width - 2 * a.margin) / (X1 - X0)

    doc = pymupdf.open(pdf_path)
    page = doc[a.page]

    new_imgs = []
    for spec in a.spec:
        rx0, ry0, rx1, ry1 = [float(v) for v in spec.split(',')]
        clip = pymupdf.Rect(rx0, ry0, rx1, ry1)
        pix = page.get_pixmap(matrix=pymupdf.Matrix(a.zoom, a.zoom), clip=clip, alpha=False)
        import PIL.Image as Image
        im = Image.frombytes('RGB', (pix.width, pix.height), pix.samples)
        buf = io.BytesIO()
        im.save(buf, format='PNG', optimize=True)
        b64 = base64.b64encode(buf.getvalue()).decode()
        cx = a.margin + (rx0 - X0) * S
        cy = a.margin + (ry0 - Y0) * S
        cw = (rx1 - rx0) * S
        ch = (ry1 - ry0) * S
        new_imgs.append(
            '<image x="%.2f" y="%.2f" width="%.2f" height="%.2f" '
            'preserveAspectRatio="none" xlink:href="data:image/png;base64,%s"/>\n'
            % (cx, cy, cw, ch, b64))
        print('重裁 %s -> 画布(%.1f,%.1f %.1fx%.1f)，%dx%dpx'
              % (spec, cx, cy, cw, ch, pix.width, pix.height))

    svg = svg_path.read_text(encoding='utf-8')

    # 删指定序号的原 <image>（1 起，按出现顺序）
    n_del = 0
    if a.drop_orig:
        want = {int(v) for v in a.drop_orig.split(',') if v.strip()}
        out, idx = [], 0
        for m in re.finditer(r'<image[^>]*?/>', svg):
            idx += 1
            if idx in want:
                n_del += 1
                out.append((m.start(), m.end()))
        for s0, e0 in reversed(out):
            svg = svg[:s0] + svg[e0:]

    svg = svg.replace('</svg>', ''.join(new_imgs) + '</svg>')
    svg_path.write_text(svg, encoding='utf-8')
    print('%s: 删 %d 个原裁片，插入 %d 个精确重裁片' % (svg_path, n_del, len(new_imgs)))


if __name__ == '__main__':
    main()
