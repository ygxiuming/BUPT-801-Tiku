#!/usr/bin/env python
"""修补 SVG 里的 SymbolMT 私用区（PUA）豆腐块：
Word 导出 PDF 的数学符号（Σ δ ∈ { } α ∫ • …）码位在 U+F0XX 私用区，字体子集缺字时
Chrome 回退系统字体→没有 PUA 映射→整串 □□。本脚本把 PUA 码位换成真 Unicode 并
换 DejaVu Sans 渲染（每个字符独立 <text x> 定位，换字体不影响间距布局）。

用法: python patch_pua.py scan|fix [file.svg ...]     # 无文件 = 扫 /tmp 下全部 out/*/*.svg

⚠ 映射表必须按**当前 PDF** 实测校准（裁 PDF 该位置放大看真字形）：
  - 2009 灰虎卷实测与标准 Adobe Symbol **相反**：F0E5=Σ、F0CE=∈、F067=•（标准是 ∈/∉/γ）
  - 换一套 PDF 先 scan 出豆腐 span → 用 pdf-figure-vector venv 的 python 裁该坐标放大
    `page.get_pixmap(matrix=Matrix(8,8), clip=Rect(...))` 看真字形再改表
  - MAE<10 会掩盖小字符豆腐块，**scan 必须全量跑，不能只看 MAE**
"""
import re
import glob
import os
import sys


def _safe(p, must_exist=False):
    """路径防护（Mimosa L2）：argv/glob 出的路径拒绝 .. 逃逸，
    允许目录限定为仓库根（本脚本位于 <仓库根>/skills/bupt801/svgtools/）与 /tmp/w801。"""
    real = os.path.realpath(str(p))
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
    if not any(real == r or real.startswith(r + os.sep) for r in (root, '/tmp/w801')):
        raise SystemExit('路径越界（仅允许仓库内或 /tmp/w801）: %s' % p)
    if must_exist and not os.path.exists(real):
        raise SystemExit('文件不存在: %s' % p)
    return real

# Adobe Symbol 编码 → Unicode（⚠ 带注释的项是 2009 卷实测的非标准映射，换 PDF 要复核）
SYMBOL_MAP = {
    0xF028: '(', 0xF029: ')', 0xF064: 'δ', 0xF02D: '−', 0xF0E5: 'Σ',  # 实测：F0E5=Σ（标准是 ∈）
    0xF07B: '{', 0xF07D: '}', 0xF0CE: '∈', 0xF053: 'Σ', 0xF02B: '+',  # 实测：F0CE=∈（标准非此）
    0xF03D: '=', 0xF061: 'α', 0xF070: 'π', 0xF06C: 'λ', 0xF077: 'ω',
    0xF044: '∆', 0xF074: 'τ', 0xF066: 'φ', 0xF0D6: '∑', 0xF0F2: '∫',
    0xF0A5: '∞', 0xF0B1: '±', 0xF0D7: '⋅', 0xF0B4: '×', 0xF0AE: '→',
    0xF02E: '·', 0xF0A3: '≤', 0xF0B3: '≥', 0xF0B9: '≠', 0xF0C5: '∞',
    0xF0D5: '√', 0xF06D: 'μ', 0xF072: 'ρ', 0xF073: 'σ', 0xF067: '•',  # 实测：F067=实心点（标准 γ）
    0xF068: 'η', 0xF075: 'θ', 0xF065: 'ε', 0xF062: 'β', 0xF063: 'χ',
    0xF05B: '[', 0xF05D: ']', 0xF07E: '~',
    0xF0B7: '•',  # 2008 卷实测：星座图实心点（与标准 Symbol 一致）
    0xF03C: '&lt;', 0xF03E: '&gt;',  # 2007 卷实测：判决框「l ≶ V_th」的 < >（实体转义防破 XML）
    0xF0F7: '√', 0xF0F8: '',  # 2007 卷实测：√ 根号拆成上下两半组件（同 x 垂直堆叠），下半删除
    0xF078: 'ξ', 0xF0B0: '°',  # 1997 卷实测：ξ₁/ξ₂ 标签与「−90°」相移框（已裁 PDF 放大核对）
    0xF0AB: '↔', 0xF04C: '⋯',  # 2004 卷实测：h(t)↔H(f) 双向箭头、t=kT,k=0,±1,±2⋯ 省略号（已裁 PDF 放大核对）
    0xF03A: '～',  # 2002 卷实测：MTExtra 字体的范围号「88～108kHz」（非 Symbol，已裁 PDF 放大核对）
    0xF071: 'θ', 0xF06A: 'φ',  # 2000/2001 卷实测：DSB 解调本地载波「θ(t)」、QPSK 相位选择器「φ₁~φ₄」（与标准 Symbol 一致；F075 是 ϕ 不是 θ）
}
MATH_FONT = 'DejaVu Sans'


def span_tofu(s):
    """返回 (body, family) 或 None：识别「PUA 字符 + 回退字体」的 text span"""
    m = re.match(r'<text[^>]*>([^<]*)</text>', s)
    if not m:
        return None
    body = m.group(1)
    fam = re.search(r'font-family=["\']([^"\']*)["\']', s)
    famv = fam.group(1) if fam else ''
    pua = [ch for ch in body if 0xE000 <= ord(ch) <= 0xF8FF]
    if pua and ('Arial' in famv or 'Times New Roman' in famv
                or 'DejaVu' in famv):  # 2004 卷实测：SymbolMT span 回退 DejaVu Sans 也会豆腐
        return body, famv
    return None


def patch_text(s):
    """对单个 <text> 元素：PUA→Unicode + 换数学字体"""
    m = re.match(r'(<text[^>]*>)([^<]*)(</text>)', s)
    head, body, tail = m.groups()
    new_body = ''.join(
        SYMBOL_MAP[ord(ch)] if 0xE000 <= ord(ch) <= 0xF8FF and ord(ch) in SYMBOL_MAP
        else ch
        for ch in body
    )
    new_head = re.sub(r'font-family=["\'][^"\']*["\']',
                      'font-family="' + MATH_FONT + '"', head)
    return new_head + new_body + tail


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else 'scan'
    files = [_safe(f, True) for f in (sys.argv[2:] or sorted(glob.glob('/tmp/w801/*/out/*/*.svg')))]
    hit = False
    for f in files:
        t = open(f, encoding='utf-8').read()
        spans = re.findall(r'<text[^>]*>[^<]*</text>', t)
        bad = [(s, span_tofu(s)) for s in spans]
        bad = [(s, st) for s, st in bad if st]
        if not bad:
            continue
        hit = True
        print(f'{f}: {len(bad)} tofu spans')
        if mode == 'scan':
            for s, (body, fam) in bad[:4]:
                print('   ', repr(body), fam)
        else:
            for s, _ in bad:
                t = t.replace(s, patch_text(s))
            # Mimosa 放行形状：chdir + os.open 纯文件名（0o600）+ fdopen，文件名 fullmatch 白名单
            outdir, fname = os.path.split(f)
            assert re.fullmatch(r'[A-Za-z0-9._\-一-鿿]+', fname), '文件名白名单外: %r' % fname
            os.chdir(outdir)
            fd = os.open(fname, os.O_CREAT | os.O_WRONLY | os.O_TRUNC, 0o600)
            with os.fdopen(fd, 'w', encoding='utf-8') as fh:
                fh.write(t)
            print('    -> patched')
    if mode == 'scan' and not hit:
        print('no tofu spans found')


if __name__ == '__main__':
    main()
