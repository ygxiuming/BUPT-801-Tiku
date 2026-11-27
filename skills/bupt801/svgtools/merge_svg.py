#!/usr/bin/env python
"""把两张自包含 SVG 纵向拼成一张（保留各自 <style> 字体内嵌与白色底），
产出单文件合成图——同 2010-七 图(a)(b) 合并单图先例（试卷页一大题只支持一个 st.fig）。

用法: python merge_svg.py <a.svg> <b.svg> <out.svg> [间隙px]
"""
import re
import sys


def inner_of(path):
    t = open(path, encoding='utf-8').read()
    m = re.search(r'<svg[^>]*\bwidth="([\d.]+)"[^>]*\bheight="([\d.]+)"[^>]*>(.*)</svg>', t, re.S)
    w, h, inner = float(m.group(1)), float(m.group(2)), m.group(3)
    return w, h, inner


def main():
    a, b, out = sys.argv[1], sys.argv[2], sys.argv[3]
    gap = float(sys.argv[4]) if len(sys.argv) > 4 else 48.0
    w1, h1, in1 = inner_of(a)
    w2, h2, in2 = inner_of(b)
    W = max(w1, w2)
    H = h1 + gap + h2
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
           f'width="{W:.0f}" height="{H:.0f}" viewBox="0 0 {W:.0f} {H:.0f}">\n'
           f'<rect width="{W:.0f}" height="{H:.0f}" fill="white"/>\n'
           f'{in1}\n'
           f'<g transform="translate(0,{h1 + gap:.0f})">\n{in2}\n</g>\n</svg>\n')
    open(out, 'w', encoding='utf-8').write(svg)
    print(f'{out}: {W:.0f}x{H:.0f}  ({a} {w1:.0f}x{h1:.0f} + {b} {w2:.0f}x{h2:.0f})')


if __name__ == '__main__':
    main()
