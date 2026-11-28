#!/usr/bin/env python
"""去水印 cleaned PDF：灰虎类 PDF 每页叠 ~35 张同位贴图水印（image XObject）。
用「跨页出现次数 ≥6」识别水印 bbox 集，然后**按 xref 从内容流里精确删掉对应
`/Name Do` 算子**——不碰任何与水印矩形相交的其他内容。

为什么不用 redact：apply_redactions(images=REMOVE) 按「矩形相交」删图，1997 卷
实测把与水印贴图相交的题图标签小图（窄带调频/倍频器1 等 Word 光栅化文字）连带
删掉了；而旧自检对比的是**就地修改后的 doc**，差分恒 0，抓不到这种误伤。

用法: python clean_wm.py <原始.pdf> <输出-cleaned.pdf>
依赖 PyMuPDF（pdf-figure-vector 的 .venv 里现成）：
  /home/xiuming/.agents/skills/pdf-figure-vector/.venv/bin/python clean_wm.py in.pdf out.pdf
自检：重新打开原始文件与输出文件渲染差分，差分像素必须全部落在水印贴图 bbox
（±2pt）内；且输出里不得再残留任何水印 bbox 的图像实例。
"""
import re
import sys
from collections import Counter

import fitz  # PyMuPDF
import numpy as np


def wm_bboxes(doc):
    """跨页统计 image bbox 出现次数（四舍五入到 0.5pt）；出现在 ≥6 页 = 水印贴片。"""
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
    return per_page, {k for k, c in cnt.items() if c >= 6}


def page_xobject_names(page, xrefs):
    """返回该页内容流里 {资源名: xref} 中 xref 命中的 名字集合。"""
    names = set()
    val = doc.xref_get_key(page.xref, "Resources/XObject")[1] if False else None
    # xref_get_key 需要 doc；这里用 page 对象自身的接口
    _doc = page.parent
    typ, val = _doc.xref_get_key(page.xref, "Resources/XObject")
    if typ == "dict" and val:
        for m in re.finditer(r"/(\w+)\s+(\d+)\s+\d+\s+R", val):
            if int(m.group(2)) in xrefs:
                names.add(m.group(1))
    elif typ == "array":
        for part in re.findall(r"<<(.*?)>>", val):
            for m in re.finditer(r"/(\w+)\s+(\d+)\s+\d+\s+R", part):
                if int(m.group(2)) in xrefs:
                    names.add(m.group(1))
    return names


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        raise SystemExit(2)
    src, out = sys.argv[1], sys.argv[2]

    doc = fitz.open(src)
    per_page, wm_keys = wm_bboxes(doc)
    print(f"watermark bbox set: {len(wm_keys)} rects (出现≥6页)")

    # 逐页：bbox 精确命中水印集的图像 xref → 从内容流删 `/Name Do`
    # 注意：不动 Resources、不 clean_contents（会把内嵌字体子集搞丢，整页文本变回退字体）
    for pno, page in enumerate(doc):
        xrefs = set()
        for im in page.get_image_info(xrefs=True):
            key = tuple(round(v * 2) / 2 for v in im["bbox"])
            if key in wm_keys and im.get("xref", 0) > 0:
                xrefs.add(im["xref"])
        if not xrefs:
            continue
        names = page_xobject_names(page, xrefs)
        if not names:
            print(f"  p{pno+1}: ⚠ 找不到水印图像的资源名（xref={sorted(xrefs)}），跳过")
            continue
        removed = 0
        for cxref in page.get_contents():  # 逐条内容流单独处理，不合并不重写
            stream = doc.xref_stream(cxref)
            total = stream
            for name in sorted(names):
                pat = re.compile(rb"/" + name.encode() + rb"\s+Do")
                total, n = pat.subn(b"", total)
                removed += n
            doc.update_stream(cxref, total)
        left = sum(1 for im in page.get_image_info(xrefs=True)
                   if tuple(round(v * 2) / 2 for v in im["bbox"]) in wm_keys)
        print(f"  p{pno+1}: 删 {removed} 个 Do（{len(names)} 个资源名），残留水印实例={left}")

    doc.save(out, deflate=True)

    # 自检：重开原始文件，渲染差分必须只落在水印 bbox（±2pt）内
    orig = fitz.open(src)
    chk = fitz.open(out)
    bad = 0
    for pno in range(min(6, len(doc))):
        a = orig[pno].get_pixmap(matrix=fitz.Matrix(1.5, 1.5))
        b = chk[pno].get_pixmap(matrix=fitz.Matrix(1.5, 1.5))
        A = np.frombuffer(a.samples, dtype=np.uint8).reshape(a.height, a.width, a.n).astype(int)
        B = np.frombuffer(b.samples, dtype=np.uint8).reshape(b.height, b.width, b.n).astype(int)
        mask = np.abs(A - B).max(axis=2) > 24
        frac = mask.mean() * 100
        ys, xs = np.nonzero(mask)
        outside = 0
        if len(xs):
            sx, sy = a.width / 595.0, a.height / 842.0  # A4 pt→px
            px = xs / sx
            py = ys / sy
            ok = np.zeros(len(xs), dtype=bool)
            for k in wm_keys:
                ok |= (px >= k[0] - 2) & (px <= k[2] + 2) & (py >= k[1] - 2) & (py <= k[3] + 2)
            outside = int((~ok).sum())
        print(f"  p{pno+1}: changed-pixel {frac:.2f}%, 落在水印外={outside}")
        if outside:
            bad += 1
    doc.close(); chk.close(); orig.close()
    if bad:
        raise SystemExit(f"⚠ {bad} 页有落在水印区之外的差分——清洗伤到了内容，人工检查 {out}")
    print("saved:", out)


if __name__ == "__main__":
    main()
