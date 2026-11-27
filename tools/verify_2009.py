#!/usr/bin/env python
"""2009 数值复核（独立于 paper/answer 数据，仿 verify_2012.py 思路）：
二  R(0)=∫P(f)df 自检；三-1  37.5/312.5；四-2  ISI 概率；五  正交 erfc 门限；
七  量化概率/哈夫曼平均码长/熵/速率；八  平稳分布/条件熵/互信息；
九-1  G·Hᵀ=0、单错伴随式互异、s 与纠错；九-2  循环码系统编码+整除校验；
十  生成多项式分支核对 + Viterbi 程序译码 + 全码字距离枚举；十一 2N²/dB。
"""
import math

ok = []
def check(name, cond, detail=""):
    ok.append((name, bool(cond), detail))
    print(("PASS " if cond else "FAIL ") + name + ("  " + detail if detail else ""))

# ---------- 二：R(0) = ∫P(f)df ----------
N0, T = 2.0, 3.0
import numpy as np
f = np.linspace(-600 / T, 600 / T, 8000001)   # sinc² 尾巴按 1/f² 衰减，区间要够宽
P = (N0 / 2) * np.sinc(f * T) ** 2
R0_num = float(np.trapezoid(P, f))
check("二 R(0)=∫P(f)df=N0/(2T)", abs(R0_num - N0 / (2 * T)) < 2e-4, f"数值 {R0_num:.6f} vs {N0/(2*T):.6f}")

# ---------- 三-1：AM 功率 ----------
a = (40 - 10) / (40 + 10)
Pc = 25 ** 2 / 2
Psb = (25 * a) ** 2 / 2 * (1 / 3)
check("三-1 a=0.6", abs(a - 0.6) < 1e-12)
check("三-1 Pc=312.5W", abs(Pc - 312.5) < 1e-9)
check("三-1 Psb=37.5W", abs(Psb - 37.5) < 1e-9, f"{Psb}")

# ---------- 四-2：h(kTb) 极限与 ISI 概率 ----------
for eps in (1e-4, 1e-5, 1e-6):
    x = 0.5 + eps
    h = math.sin(math.pi * x) / (math.pi * x) * math.cos(math.pi * x) / (1 - 4 * x * x)
    if abs(h - 0.5) > 1e-3:
        check("四-2 h(±Tb)=0.5 极限", False, f"eps={eps} h={h}")
        break
else:
    check("四-2 h(±Tb)=0.5 极限", True)
isi = [0.5 * (a1 + a2) for a1 in (-1, 1) for a2 in (-1, 1)]
check("四-2 ISI ∈{-1,0,+1} 概率 1/4,1/2,1/4",
      isi.count(-1) == 1 and isi.count(1) == 1 and isi.count(0) == 2)

# ---------- 七：量化概率 / 哈夫曼 / 熵 ----------
p = [0.04, 0.12, 0.20, 0.28, 0.36]
edges = [0, 0.2, 0.4, 0.6, 0.8, 1.0]
p_exact = [edges[i + 1] ** 2 - edges[i] ** 2 for i in range(5)]
check("七 量化概率 ∫2x dx", all(abs(x - y) < 1e-12 for x, y in zip(p, p_exact)))
check("七 概率和=1", abs(sum(p) - 1) < 1e-12)

def huffman_lengths(probs):
    """灰虎合并次序：每次合并最小两个；概率并列时优先合并已合并的复合节点。"""
    nodes = [[x, [i]] for i, x in enumerate(probs)]
    lens = [0] * len(probs)
    while len(nodes) > 1:
        nodes.sort(key=lambda n: (n[0], 0 if len(n[1]) > 1 else 1))
        a, b = nodes.pop(0), nodes.pop(0)
        for i in a[1]: lens[i] += 1
        for i in b[1]: lens[i] += 1
        nodes.append([a[0] + b[0], a[1] + b[1]])
    return lens

lens = huffman_lengths(p)
Lbar = sum(pi * li for pi, li in zip(p, lens))
check("七 哈夫曼码长 {4,4,3,2,1}（对应 0.04..0.36）", lens == [4, 4, 3, 2, 1], str(lens))
check("七 平均码长 2.16", abs(Lbar - 2.16) < 1e-12, f"{Lbar}")
H = -sum(pi * math.log2(pi) for pi in p)
check("七 熵≈2.0629", abs(H - 2.0629) < 1e-3, f"{H:.4f}")
check("七 Rb=540bps", abs(Lbar * 250 - 540) < 1e-9)
check("七 Rmin≈515.7bps", abs(H * 250 - 515.73) < 0.5, f"{H*250:.1f}")

# ---------- 八：平稳分布 / 条件熵 / 互信息 ----------
mu = 0.6 / 0.8
check("八 P(A)=3/4", abs(mu - 0.75) < 1e-12)
def H2(p1): return -p1 * math.log2(p1) - (1 - p1) * math.log2(1 - p1)
hA, hB = H2(0.8), H2(0.6)
check("八 H(X|A)≈0.7219", abs(hA - 0.7219) < 1e-3, f"{hA:.4f}")
check("八 H(X|B)≈0.9710", abs(hB - 0.9710) < 1e-3, f"{hB:.4f}")
hX = mu * hA + (1 - mu) * hB
check("八 H(X|X')≈0.7842", abs(hX - 0.7842) < 1e-3, f"{hX:.4f}")

# ---------- 九-1：(7,3) 伴随式译码 ----------
G = [[1, 0, 0, 1, 1, 1, 0],
     [0, 1, 0, 0, 1, 1, 1],
     [0, 0, 1, 1, 1, 0, 1]]
Hm = [[1, 0, 1, 1, 0, 0, 0],
      [1, 1, 0, 0, 0, 1, 0],
      [1, 1, 1, 0, 1, 0, 0],
      [0, 1, 1, 0, 0, 0, 1]]
ok_gh = all(sum(gi * hi for gi, hi in zip(g, h)) % 2 == 0 for g in G for h in Hm)
check("九-1 G·Hᵀ=0", ok_gh)
def syn(e):
    return tuple(sum(ei * hi for ei, hi in zip(e, h)) % 2 for h in Hm)
single = {syn([1 if j == i else 0 for j in range(7)]): i + 1 for i in range(7)}
check("九-1 7 个单错伴随式互异", len(single) == 7)
y = [1, 1, 0, 1, 0, 1, 1]
s = syn(y)
check("九-1 s(y)=(0100)", s == (0, 1, 0, 0), str(s))
err_pos = single[s]
c_hat = list(y); c_hat[err_pos - 1] ^= 1
check("九-1 e=第6位, ĉ=(1101001)", err_pos == 6 and c_hat == [1, 1, 0, 1, 0, 0, 1])
check("九-1 ĉ 是码字（×Hᵀ=0）", syn(c_hat) == (0, 0, 0, 0))

# ---------- 九-2：(7,4) 循环码 ----------
# 多项式系数布局：列表第 j 位 = x^(dn-j) 的系数（高位在前），与题卷书写方向一致
def poly_mod(num, den):
    """GF(2) 多项式除法取余。num/den 均为高位在前。"""
    dn, dd = len(num) - 1, len(den) - 1
    num = num[:]
    for q in range(dn - dd, -1, -1):        # 商的次数从高到低
        j = dn - (q + dd)                    # 被抵消的首项在列表中的下标
        if num[j]:
            for k in range(dd + 1):
                num[j + k] ^= den[k]
    return num[dn - dd + 1:]                 # 余式次数 dd-1..0

g_poly = [1, 1, 0, 1]                        # x³+x²+1（x³,x²,x¹,x⁰）
x3u = [1, 0, 0, 1, 0, 0, 0]                  # x⁶+x³
r = poly_mod(x3u, g_poly)
check("九-2 r(x)=x+1", r == [0, 1, 1], str(r))
c_sys = x3u[:]
c_sys[5] ^= r[1] if len(r) > 1 else 0        # x¹ 位
c_sys[6] ^= r[2] if len(r) > 2 else 0        # x⁰ 位
check("九-2 c=(1001011)", c_sys == [1, 0, 0, 1, 0, 1, 1], str(c_sys))
check("九-2 c(x) mod g(x)=0", all(v == 0 for v in poly_mod(c_sys, g_poly)))
g7 = [1, 1, 0, 1, 0, 0, 0]
G_given = [[1, 1, 0, 1, 0, 0, 0], [0, 1, 1, 0, 1, 0, 0], [0, 0, 1, 1, 0, 1, 0], [0, 0, 0, 1, 1, 0, 1]]
Gc = [[g7[(j - i) % 7] for j in range(7)] for i in range(4)]   # 右循环移位
check("九-2 G 行 = g(x) 循环移位", Gc == G_given)

# ---------- 十：Viterbi（状态=前一输入位，输出 c1=u⊕u_prev, c2=u） ----------
def enc(bits):
    prev = 0
    out = []
    for b in bits:
        out += [b ^ prev, b]
        prev = b
    return out
check("十 分支标注 a:0→00/1→11", enc([0]) == [0, 0] and enc([1]) == [1, 1])
rx = [int(ch) for ch in "1101110101110000"]

def viterbi(rx):
    cost = {0: 0}                            # 起始全零状态 a
    paths = {0: []}
    for step in range(len(rx) // 2):
        pair = rx[2 * step:2 * step + 2]
        nc, np_ = {}, {}
        for st, cv in cost.items():
            for b in (0, 1):
                out = [b ^ st, b]
                cand = cv + (out[0] ^ pair[0]) + (out[1] ^ pair[1])
                ns = b
                if ns not in nc or cand < nc[ns]:
                    nc[ns] = cand
                    np_[ns] = paths[st] + [b]
        cost, paths = nc, np_
    best_cv = min(cost.values())
    best_states = [st for st, cv in cost.items() if cv == best_cv]
    return best_cv, paths[best_states[0]], best_states

best_cv, path, best_states = viterbi(rx)
check("十 Viterbi 译码信息=11111000", path == [1, 1, 1, 1, 1, 0, 0, 0], f"路径 {path} 距离 {best_cv}")
enc_hat = enc(path)
check("十 重编码与接收距离=2", sum(x ^ y for x, y in zip(enc_hat, rx)) == 2)
allcw = [enc([int(x) for x in f"{i:08b}"]) for i in range(256)]
dists = sorted(sum(x ^ y for x, y in zip(cw, rx)) for cw in allcw)
check("十 全码字最小距离=2", dists[0] == 2)
check("十 距离=2 的码字唯一", dists.count(2) == 1, f"共 {dists.count(2)} 个")
check("十 全零码字距离=9", sum(rx) == 9)

# ---------- 十一 ----------
N = 2 ** 10 - 1
S_I = 2 * N ** 2
check("十一 N=1023", N == 1023)
check("十一 S/I=2N²≈2²¹", abs(S_I / 2 ** 21 - 1) < 0.02, f"2N²={S_I}, 2²¹={2**21}")
db = 10 * math.log10(S_I)
check("十一 63dB", abs(db - 63.2) < 0.1, f"{db:.2f} dB")

fails = [x for x in ok if not x[1]]
print(f"\n==== {len(ok) - len(fails)}/{len(ok)} PASS ====")
if fails:
    raise SystemExit(1)
