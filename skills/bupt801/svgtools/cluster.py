#!/usr/bin/env python
"""对 PDF 指定页的矢量 drawings 做并查集空间聚类，输出候选图区 bbox（pt）。
用于 extract 前快速定位图区域（配合 probe.py --bbox 判定矢量/位图构成）。

用法: python cluster.py <文件.pdf> <页号...>     # 页号 1 起
  python cluster.py clean2009.pdf 2 3 5
"""
import sys

import fitz  # PyMuPDF

GAP = 10.0  # pt，聚类合并间距


class UF:
    def __init__(self, n):
        self.p = list(range(n))

    def find(self, x):
        while self.p[x] != x:
            self.p[x] = self.p[self.p[x]]
            x = self.p[x]
        return x

    def union(self, a, b):
        self.p[self.find(a)] = self.find(b)


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        raise SystemExit(2)
    doc = fitz.open(sys.argv[1])
    for arg in sys.argv[2:]:
        pno0 = int(arg) - 1  # 输入 1 起
        page = doc[pno0]
        rects = []
        for dr in page.get_drawings():
            r = dr["rect"]
            if r.is_empty or r.width > 500 or r.height > 500:  # 跳过整页级 path
                continue
            rects.append(fitz.Rect(r))
        n = len(rects)
        uf = UF(n)
        order = sorted(range(n), key=lambda i: rects[i].x0)
        for ai in range(len(order)):
            i = order[ai]
            bi = ai + 1
            while bi < len(order):
                j = order[bi]
                if rects[j].x0 - rects[i].x1 > GAP:
                    break
                if rects[i].x0 - GAP <= rects[j].x1 and rects[j].x0 - GAP <= rects[i].x1 and \
                   rects[i].y0 - GAP <= rects[j].y1 and rects[j].y0 - GAP <= rects[i].y1:
                    uf.union(i, j)
                bi += 1
        clusters = {}
        for i in range(n):
            clusters.setdefault(uf.find(i), fitz.Rect(rects[i]))
            clusters[uf.find(i)] |= rects[i]
        out = [r for r in clusters.values() if r.width > 20 or r.height > 20]
        out.sort(key=lambda r: (r.y0, r.x0))
        print(f"== p{pno0+1} (0起{pno0}) drawings={n} ==")
        for r in out:
            print(f"  ({r.x0:.1f},{r.y0:.1f})-({r.x1:.1f},{r.y1:.1f})  w={r.width:.0f} h={r.height:.0f}")
    doc.close()


if __name__ == "__main__":
    main()
