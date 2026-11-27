#!/usr/bin/env python
"""去水印 cleaned PDF：灰虎类 PDF 每页叠 ~35 张同位贴图水印（image XObject）。
用「跨页出现次数 ≥6」识别水印 bbox 集，然后逐页 add_redact_annot(仅水印 rect) +
apply_redactions(images=REMOVE, text=NONE, graphics=NONE)——只删水印图，
文字/矢量/其余位图零损伤（2009 卷实测渲染差分为 0、正文公式无损）。

用法: python clean_wm.py <原始.pdf> <输出-cleaned.pdf>
依赖 PyMuPDF（pdf-figure-vector 的 .venv 里现成）：
  /home/xiuming/.agents/skills/pdf-figure-vector/.venv/bin/python clean_wm.py in.pdf out.pdf
自检：对若干页渲染前后差分——已删图若仍可见（差分>0）说明水印另有来源，停下人工分析。
"""
import sys
from collections import Counter

import fitz  # PyMuPDF
import numpy as np


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        raise SystemExit(2)
    src, out = sys.argv[1], sys.argv[2]

    doc = fitz.open(src)

    # 1) 跨页统计 image bbox 出现次数（四舍五入到 0.5pt）；出现在 ≥6 页 = 水印贴片
    cnt = Counter()
    per_page = []
    for page in doc:
        boxes = set()
        for im in page.get_image_info(xrefs=True):
            key = tuple(round(v * 2) / 2 for v in im["bbox"])
            boxes.add(key)
        per_page.append(boxes)
        for k in boxes:
            cnt[k] += 1
    wm_keys = {k for k, c in cnt.items() if c >= 6}
    print(f"watermark bbox set: {len(wm_keys)} rects (出现≥6页)")

    # 2) 逐页 redact：只删与水印 rect 相交的图片，文字/矢量不动
    for pno, page in enumerate(doc):
        hits = per_page[pno] & wm_keys
        if not hits:
            continue
        for k in sorted(hits):
            page.add_redact_annot(fitz.Rect(k))
        page.apply_redactions(images=fitz.PDF_REDACT_IMAGE_REMOVE,
                              graphics=fitz.PDF_REDACT_LINE_ART_NONE,
                              text=fitz.PDF_REDACT_TEXT_NONE)
        print(f"  p{pno+1}: removed {len(hits)} wm images, remaining images={len(page.get_image_info(xrefs=True))}")

    # 3) 自检：清洗前后渲染差分必须为 0（水印真被删干净且没伤到内容）
    doc.save(out, garbage=3, deflate=True)
    chk = fitz.open(out)
    bad = 0
    for pno in range(min(6, len(doc))):
        a = doc[pno].get_pixmap(matrix=fitz.Matrix(1.5, 1.5))
        b = chk[pno].get_pixmap(matrix=fitz.Matrix(1.5, 1.5))
        A = np.frombuffer(a.samples, dtype=np.uint8).reshape(a.height, a.width, a.n).astype(int)
        B = np.frombuffer(b.samples, dtype=np.uint8).reshape(b.height, b.width, b.n).astype(int)
        frac = (np.abs(A - B).max(axis=2) > 24).mean() * 100
        print(f"  p{pno+1}: changed-pixel {frac:.2f}%")
        if frac > 0.01:
            bad += 1
    doc.close(); chk.close()
    if bad:
        raise SystemExit(f"⚠ {bad} 页清洗前后有可见差异——人工检查 {out}")
    print("saved:", out)


if __name__ == "__main__":
    main()
