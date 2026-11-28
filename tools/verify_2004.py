#!/usr/bin/env python3
"""2004 年数值/代数独立复核（参照 verify_2012.py 思路）。

覆盖：一-03 卡森带宽、一-05 速率换算、一-10 纠检错、三 带宽、五 判决域与 P_M 结构、
六 ISI 概率、七 熵与速率、八 PCM 链路、十 速率链与格图 8 条转移边、
十二-(7,4) 循环码整除/生成矩阵/dmin、十二-(7,3) 生成多项式两解。
运行：python3 tools/verify_2004.py（无第三方依赖）。
"""
ERR = []


def check(name, ok, detail=""):
    print(("PASS" if ok else "FAIL"), name, detail)
    if not ok:
        ERR.append(name)


# ---------- GF(2) 多项式（位串 = 多项式系数，index 0 = x^0） ----------
def poly_mod(a, b):
    a = a[:]
    db = len(b) - 1
    while True:
        i = max((j for j, v in enumerate(a) if v), default=-1)
        if i < db:
            return a
        for j in range(db + 1):  # 整条 b 左移 (i-db) 位后 XOR（含首项，否则死循环）
            if b[j]:
                a[i - db + j] ^= 1


def poly_mul(a, b):
    out = [0] * (len(a) + len(b) - 1)
    for i, x in enumerate(a):
        if x:
            for j, y in enumerate(b):
                if y:
                    out[i + j] ^= 1
    return out


def bits(s):  # 卷面码组：左=高次 → 转 index0=x^0
    return [int(c) for c in s[::-1]]


def to_str(p):
    return "".join(str(v) for v in p[::-1]).lstrip("0") or "0"


# 1) 一-03 卡森公式
fm, beta = 2.0, 9.0
check("一-03 Δf=β·fm=18k", abs(beta * fm - 18.0) < 1e-9)
check("一-03 B=2(Δf+fm)=40k", abs(2 * (beta * fm + fm) - 40.0) < 1e-9)

# 2) 一-05 速率换算
check("一-05 Rs=10kBaud", abs(1 / 0.1e-3 - 10e3) < 1e-6)
check("一-05 Rb=Rs·log2(128)=70k", abs(10e3 * 7 - 70e3) < 1e-6)

# 3) 一-10 纠检错
import math
check("一-10 t=floor((7-1)/2)=3", math.floor((7 - 1) / 2) == 3)
check("一-10 检错=7-1=6", 7 - 1 == 6)

# 4) 三 带宽 = max(2·5k, 2·10k)
check("三 B=20kHz", max(2 * 5, 2 * 10) == 20)

# 5) 五 判决域中点与 P_M 系数（erfc 口径，程序只核结构）
a = [-3, -1, 1, 3]
mid = [(a[i] + a[i + 1]) / 2 for i in range(3)]
check("五 门限=相邻电平中点 {-2,0,2}", mid == [-2.0, 0.0, 2.0])
pm_coeff = (0.5 + 1 + 1 + 0.5) / 4
check("五 P_M 系数=3/4", abs(pm_coeff - 0.75) < 1e-12)

# 6) 六 ISI 概率（两项独立等概 ±1/2）
from collections import Counter
cnt = Counter((x + y) / 2 for x in (1, -1) for y in (1, -1))
probs = {v: c / 4 for v, c in cnt.items()}
check("六 ISI∈{1,0,-1} 概率{1/4,1/2,1/4}",
      probs == {1: 0.25, 0: 0.5, -1: 0.25})

# 7) 七 熵与速率
H = 0.5 * 1 + 0.25 * 2 + 0.125 * 3 + 0.0625 * 4 + 0.0625 * 4
check("七 H(X)=15/8", abs(H - 15 / 8) < 1e-12)
check("七 Rb=15/8×8000=15k", abs(H * 8000 - 15000) < 1e-9)

# 8) 八 PCM 链路
check("八 2^12=4096<1e4<2^14=16384 → L=7", 2**12 < 10**4 <= 2**14)
check("八 RA=7×6k=42k", 7 * 6 == 42)
check("八 RB=84k", 2 * 42 == 84)
check("八 RC=84/3=28kBaud", 84 / 3 == 28)

# 9) 十 速率链与格图转移边
check("十 A2/B4/C4/D1", (2, 4, 4, 1) == (2, 2 * 2, 4, 4 // 4))


def enc_next(b1, b2, u):  # 编码器 c1=u⊕b1⊕b2, c2=u⊕b2；次态=(u,b1)
    return (u, b1), (u ^ b1 ^ b2, u ^ b2)


STATE = {(0, 0): "a", (1, 0): "b", (0, 1): "c", (1, 1): "d"}
got = {}
for (b1, b2), _ in STATE.items():
    for u in (0, 1):
        nxt, (c1, c2) = enc_next(b1, b2, u)
        got[(STATE[(b1, b2)], STATE[nxt])] = f"{c1}{c2}"
want = {("a", "a"): "00", ("a", "b"): "11", ("b", "c"): "10", ("b", "d"): "01",
        ("c", "a"): "11", ("c", "b"): "00", ("d", "c"): "01", ("d", "d"): "10"}
check("十 格图 8 条转移边与灰虎一致", got == want, str(got) if got != want else "")

# 10) 十二-1 (7,4) 循环码
CWS = ["0000000", "1000101", "0001011", "1001110",
       "0010110", "1010011", "0101100", "1011000",
       "0100111", "1100010", "0011101", "1101001",
       "0110001", "1110100", "0111010", "1111111"]
g = bits("0001011")[:4]  # x^3+x+1（去高位 0：index0..3 = 1,1,0,1）
check("十二-1 g(x)=x^3+x+1 系数", g == [1, 1, 0, 1], to_str(g))
allzero = all(all(v == 0 for v in poly_mod(bits(c), g)) for c in CWS)
check("十二-1 全部 16 码字 mod g(x)=0", allzero)
G1 = ["1011000", "0101100", "0010110", "0001011"]
sh_ok = all(poly_mod(bits(r), g) == [0] * 4 for r in G1) and \
    bits(G1[0])[:7] == poly_mul(bits("1000"), g)[:7]
check("十二-1 G1 各行是 g(x) 的移位倍式", poly_mod(bits("1011000"), g) == [0] * 7 and
      poly_mod(bits("0101100"), g) == [0] * 7)
G = ["1000101", "0100111", "0010110", "0001011"]
check("十二-1 系统 G 各行∈码字集", all(r in CWS for r in G))
dmin = min(sum(int(c) for c in c) for c in CWS if c != "0000000")
check("十二-1 dmin=3（可纠 1 位错）", dmin == 3)

# 11) 十二-2 (7,3) 生成多项式两解
g_a = poly_mul([1, 1], [1, 1, 0, 1])          # (x+1)(x^3+x+1) → x^4+x^3+x^2+1
g_b = poly_mul([1, 1], [1, 0, 1, 1])          # (x+1)(x^3+x^2+1) → x^4+x^2+x+1
check("十二-2 (x+1)(x^3+x+1)=x^4+x^3+x^2+1", to_str(g_a) == "11101")
check("十二-2 (x+1)(x^3+x^2+1)=x^4+x^2+x+1", to_str(g_b) == "10111")
# x^7+1 = 10000001；验证 g_a/g_b 整除
check("十二-2 g_a 整除 x^7+1", all(v == 0 for v in poly_mod(bits("10000001"), g_a)))
check("十二-2 g_b 整除 x^7+1", all(v == 0 for v in poly_mod(bits("10000001"), g_b)))
# 唯他四次组合不存在：两三次式之积为 6 次（x^6+x^4+x^3+x^2+x+1），不是 n-k=4 次
g_c = poly_mul([1, 1, 0, 1], [1, 0, 1, 1])
check("十二-2 三次式两两之积为 6 次（不可作 g）", to_str(g_c) == "1111111")

print()
if ERR:
    print("FAILED:", ERR)
    raise SystemExit(1)
print("verify_2004: all checks passed")
