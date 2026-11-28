#!/usr/bin/env python3
"""SVG 落库前必跑：内容 bbox ⊆ viewBox 断言（含 transform 的 translate/scale）。

背景：extract_figure / svg_cjk_to_path 产出的 SVG，内容坐标可能超出声明的 viewBox。
前端 figToSvg() 的 <image> 外壳按 viewBox 严格裁剪 → 页面切箭头/切文字；而 compare.py
的 MAE 渲染不裁 viewBox，MAE<10 抓不到这类缺陷（2005-q7psd 竖轴箭头整支被裁实测）。

用法：
    python tools/svg_bbox_check.py data/images/2005           # 目录（递归）
    python tools/svg_bbox_check.py a.svg b.svg                # 指定文件
预期：全部 ✓（退出码 0）；任何超界打 ✗ 并以非零退出。
"""
import re
import sys
import os
import glob

NUM = r'[-+]?\d*\.?\d+(?:[eE][-+]?\d+)?'


def path_bbox(d):
    """极简 path 包围盒：绝对命令 M/L/Q/C/Z + 相对命令 m/l/q/c/z + H/V。
    只取锚点与控制点（不精确贝塞尔外沿，安全侧偏大，不漏超界）。"""
    x = y = 0.0
    sx = sy = 0.0
    xs, ys = [], []

    def push(px, py):
        xs.append(px)
        ys.append(py)

    tokens = re.findall(r'([MLQCZHVSTAmlqczhvsta])|(' + NUM + ')', d)
    i = 0
    cmd = None
    nums = []
    seq = []
    for letter, number in tokens:
        if letter:
            if cmd:
                seq.append((cmd, nums))
            cmd = letter
            nums = []
        else:
            nums.append(float(number))
    if cmd:
        seq.append((cmd, nums))

    for c, ns in seq:
        cl = c.lower()
        rel = c.islower()
        if cl == 'm':
            px, py = ns[0], ns[1]
            if rel:
                px += x
                py += y
            x, y = px, py
            sx, sy = x, y
            push(x, y)
            # 后续对视为隐式 L
            rest = ns[2:]
            k = 0
            while k + 1 <= len(rest) - 1:
                px, py = rest[k], rest[k+1]
                if rel:
                    px += x
                    py += y
                x, y = px, py
                push(x, y)
                k += 2
        elif cl == 'l':
            k = 0
            while k + 1 <= len(ns) - 1:
                px, py = ns[k], ns[k+1]
                if rel:
                    px += x
                    py += y
                x, y = px, py
                push(x, y)
                k += 2
        elif cl == 'h':
            for n in ns:
                px = n + (x if rel else 0)
                x = px
                push(x, y)
        elif cl == 'v':
            for n in ns:
                py = n + (y if rel else 0)
                y = py
                push(x, y)
        elif cl in ('q', 'c'):
            step = 4 if cl == 'q' else 6
            k = 0
            while k + step <= len(ns):
                grp = ns[k:k+step]
                pts = grp[:-2] if cl == 'q' else grp[:-2]
                for pi in range(0, len(grp), 2):
                    px, py = grp[pi] + (x if rel else 0), grp[pi+1] + (y if rel else 0)
                    push(px, py)
                x, y = grp[-2] + (x if rel else 0), grp[-1] + (y if rel else 0)
                push(x, y)
                k += step
        elif cl == 'z':
            x, y = sx, sy
        elif cl == 'a':
            k = 0
            while k + 7 <= len(ns):
                px, py = ns[k+5], ns[k+6]
                if rel:
                    px += x
                    py += y
                x, y = px, py
                push(x, y)
                k += 7
        # S/T 未用（本管线不产出），忽略
    return xs, ys


def apply_transform(pts, tr):
    """应用 transform="translate(a b) scale(sx sy) matrix(...)" 链（本管线仅这几种）。"""
    if not tr:
        return pts
    x, y = pts
    t = None
    s = (1.0, 1.0)
    for m in re.finditer(r'(translate|scale|matrix)\s*\(([^)]*)\)', tr):
        kind, args = m.group(1), [float(v) for v in re.findall(NUM, m.group(2))]
        if kind == 'translate':
            tx = args[0] if args else 0.0
            ty = args[1] if len(args) > 1 else 0.0
            t = (tx, ty) if t is None else (t[0] + tx, t[1] + ty)
        elif kind == 'scale':
            sx = args[0] if args else 1.0
            sy = args[1] if len(args) > 1 else sx
            s = (s[0]*sx, s[1]*sy)
        elif kind == 'matrix':
            a, b, c, d, e, f = (args + [0, 0, 1, 0, 0, 0])[:6]
            nx, ny = [], []
            for px, py in zip(x, y):
                nx.append(a*px + c*py + e)
                ny.append(b*px + d*py + f)
            x, y = nx, ny
    if t is None and s == (1.0, 1.0):
        return x, y
    nx = [v*s[0] + (t[0] if t else 0) for v in x]
    ny = [v*s[1] + (t[1] if t else 0) for v in y]
    return nx, ny


def collect(s):
    xs, ys = [], []
    vb = re.search(r'viewBox="(' + NUM + r')[ ](' + NUM + r')[ ](' + NUM + r')[ ](' + NUM + r')"', s)
    if not vb:
        return None, xs, ys
    vx, vy, vw, vh = map(float, vb.groups())

    for m in re.finditer(r'<polygon[^>]*?points="([^"]+)"([^>]*)>', s):
        tail = m.group(2)
        tr = re.search(r'transform="([^"]+)"', tail)
        pxs, pys = [], []
        for p in m.group(1).split():
            a, b = p.split(',')
            pxs.append(float(a))
            pys.append(float(b))
        pxs, pys = apply_transform((pxs, pys), tr.group(1) if tr else None)
        xs += pxs
        ys += pys

    for m in re.finditer(r'<(path|rect)\b[^>]*>', s):
        tag = m.group(0)
        dm = re.search(r'\bd="([^"]+)"', tag)
        if dm:
            pxs, pys = path_bbox(dm.group(1))
            trm = re.search(r'transform="([^"]+)"', tag)
            pxs, pys = apply_transform((pxs, pys), trm.group(1) if trm else None)
            xs += pxs
            ys += pys
        elif '<rect' in tag:
            xm = re.search(r'\bx="(' + NUM + r')"', tag)
            ym = re.search(r'\by="(' + NUM + r')"', tag)
            wm = re.search(r'\bwidth="(' + NUM + r')"', tag)
            hm = re.search(r'\bheight="(' + NUM + r')"', tag)
            xs.append(float(xm.group(1)) if xm else 0.0)
            ys.append(float(ym.group(1)) if ym else 0.0)
            if wm:
                xs.append(float(xm.group(1) if xm else 0) + float(wm.group(1)))
            if hm:
                ys.append(float(ym.group(1) if ym else 0) + float(hm.group(1)))

    for m in re.finditer(r'<text\b[^>]*>([^<]*)</text>', s):
        tag = m.group(0)
        content = m.group(1)
        xm = re.search(r'\bx="(' + NUM + r')"', tag)
        ym = re.search(r'\by="(' + NUM + r')"', tag)
        fs = re.search(r'font-size="(' + NUM + r')"', tag)
        if xm and ym:
            x0, y0 = float(xm.group(1)), float(ym.group(1))
            trm = re.search(r'transform="([^"]+)"', tag)
            x0, y0 = apply_transform(([x0], [y0]), trm.group(1) if trm else None)
            xs += x0
            ys += y0
            if fs:
                # 字形墨迹外推（2005 卷实测校准，抽取器 font-size 会高估墨迹）：
                # 基线上探 0.62em（大写/括号/升部实测墨迹上限）、右侧 0.55em（单字形
                # 定位的末字宽）；下探只对真有下降部的字符施加 0.28em（g j p q y 及
                # 括号、斜体 f），数字/大写/CJK 不下探（−1/0/+1 纯数字标签贴底实测
                # 不裁；q7psd 下标 b 靠其自身更低的基线被抓）
                em = float(fs.group(1))
                italic = 'italic' in tag
                desc = re.search(r'[gjpqyQ,.;:()\[\]{}]', content) or (italic and 'f' in content)
                xs.append(x0[0] + 0.55*em)
                ys.append(y0[0] - 0.62*em)
                if desc:
                    ys.append(y0[0] + 0.28*em)
    for m in re.finditer(r'<(?:line|circle|ellipse)\b[^>]*>', s):
        tag = m.group(0)
        for attr in ('x1', 'x2', 'cx'):
            mm = re.search(r'\b' + attr + r'="(' + NUM + r')"', tag)
            if mm:
                xs.append(float(mm.group(1)))
        for attr in ('y1', 'y2', 'cy'):
            mm = re.search(r'\b' + attr + r'="(' + NUM + r')"', tag)
            if mm:
                ys.append(float(mm.group(1)))
        for attr in ('r', 'rx'):
            mm = re.search(r'\b' + attr + r'="(' + NUM + r')"', tag)
            if mm:
                xs.append(float(mm.group(1)))
                ys.append(float(mm.group(1)))
    return (vx, vy, vw, vh), xs, ys


def main():
    args = sys.argv[1:]
    files = []
    for a in args:
        if os.path.isdir(a):
            files += sorted(glob.glob(os.path.join(a, '**', '*.svg'), recursive=True))
        else:
            files.append(a)
    if not files:
        print('用法: python tools/svg_bbox_check.py <目录或svg文件...>')
        sys.exit(2)
    bad = 0
    for f in files:
        s = open(f, encoding='utf-8').read()
        vb, xs, ys = collect(s)
        if vb is None:
            print(f'✗ {f}: 无 viewBox')
            bad += 1
            continue
        vx, vy, vw, vh = vb
        over, warn = [], []
        TOL = 4.0
        for side, amt in (('左', vx-min(xs)), ('右', max(xs)-vx-vw), ('上', vy-min(ys)), ('下', max(ys)-vy-vh)):
            if amt > TOL:
                over.append(f'{side}{amt:.1f}')
            elif amt > 0:
                warn.append(f'{side}{amt:.1f}')
        if warn:
            print(f'⚠ {os.path.relpath(f)}  贴边(≤4px，不裁): ' + ' '.join(warn))
        if over:
            bad += 1
            print(f'✗ {os.path.relpath(f)}  viewBox {vx:g},{vy:g} {vw:g}×{vh:g}  超界: ' + ' '.join(over))
        else:
            print(f'✓ {os.path.relpath(f)}')
    print(f'--- {len(files)-bad}/{len(files)} 通过 ---')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
