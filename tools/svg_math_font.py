#!/usr/bin/env python3
"""把 SVG 里 patch_pua 修复过的数学 span 从 DejaVu Sans 换回 Times 系字体。

背景：patch_pua.py 的 patch_text 把含 PUA 的 span 一律改成 font-family="DejaVu Sans"，
但 =/≤/∫/± 等基础运算符在 PDF 原字体（TimesNewRomanPS/SymbolMT）里是 Times 级的
细窄字形；DejaVu 的同类字形更粗更宽（起点不变、向右扩），把「t = T」「0 ≤ t」里
运算符后的空隙吃掉，且整图字重观感不一致（2004-五/六 用户反馈「有点不对」）。

本脚本把 DejaVu Sans span 中**字符全部落在 Times/Liberation 覆盖集**内的换成
Times New Roman（每个 <text> 独立绝对定位，换字不回流、不挪邻居）；∈ ⋯ ↔ 这类
Liberation 不保证覆盖的字符保留 DejaVu。含 XML 实体（&amp;/&lt;/&gt;）的 span
不换，避免转义歧义。用法：

    python tools/svg_math_font.py data/images/2004/*.svg data/images/2004/answer/*.svg
"""
import re
import sys
from pathlib import Path

# 允许读写的目录：项目根（本脚本上两级的目录）与 /tmp/w801 工作区
_PROJECT = Path(__file__).resolve().parent.parent
ALLOWED = [_PROJECT, Path('/tmp/w801')]


def check_path(p):
    rp = Path(p).resolve()
    if not any(rp == d or d in rp.parents for d in ALLOWED):
        raise SystemExit('path outside allowed dirs: %s' % rp)
    return rp


# Liberation Serif（Times 度量兼容）确定覆盖的字符
SAFE = set(
    '=+*/()[]<>:;,!?\'"0123456789'
    '≤≥≠≈±×÷∞∫√∆∏∑°·−'
    'αβγδεζηθλμπρστφχψω'
    'ΑΒΓΔΕΖΗΘΛΜΠΡΣΤΦΧΨΩ'
)


def swap(svg):
    n = 0

    def repl(m):
        nonlocal n
        tag, body = m.group(1), m.group(2)
        if 'font-family="DejaVu Sans"' not in tag or '&' in body:
            return m.group(0)
        if body and all(ch in SAFE for ch in body):
            n += 1
            return tag.replace('font-family="DejaVu Sans"',
                               'font-family="Times New Roman"') + body + '</text>'
        return m.group(0)

    svg = re.sub(r'(<text[^>]*>)([^<]*)</text>', repl, svg)
    return svg, n


def main():
    files = [check_path(a) for a in sys.argv[1:]]
    for f in files:
        svg = f.read_text(encoding='utf-8')
        svg, n = swap(svg)
        if n:
            f.write_text(svg, encoding='utf-8')
        print('%s: 换回 Times %d 个 span' % (f, n))


if __name__ == '__main__':
    main()
