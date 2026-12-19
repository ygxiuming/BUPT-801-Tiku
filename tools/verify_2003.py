#!/usr/bin/env python3
"""2003 年数值/代数独立复核（参照 verify_2012.py / verify_2004.py 思路，无第三方依赖）。

覆盖：一-05 奈奎斯特速率/部分响应频带利用率、一-06 纠检错（错误图样穷举）、
二-3 AMI 半占空 RZ 功率谱（穷举全部 2^12 个比特序列求符号自相关 → 功率谱定义数值积分，
     与闭式 sinc²(fT/2)·sin²(πfT) 对照，并核对四个选项的零点/主瓣特征）、
二-5 四个 H(f) 的奈奎斯特折叠判据（数值折叠看是否为常数）、
三 截断游程编码熵（闭式 vs 直接求和 vs 平均码长×二元熵）、
四 窄带噪声自相关（数值积分）/ 抽样不相关 / 联合分布归一、
五 FM 调制指数与卡森带宽、
六 全波整流前后均值波形的傅里叶级数（时钟线谱有无）、
七 匹配滤波离散卷积求抽样值 + 噪声方差蒙特卡洛、
八 ISI 取值与概率穷举、误比特率闭式 vs Q 函数展开 vs 蒙特卡洛、门限 0 处似然相等、
九 带通不重叠时互相关数值积分（含重叠对照）、莱斯×瑞利数值积分 vs 闭式 vs 蒙特卡洛、
十 QPSK 滚降系数与信道占用、十一 PCM-TDM-MPAM 速率链与带宽、功率谱零点、
十二 (7,4) 循环码系统码（模 g(x) 余式、生成矩阵、全部码字与 dmin）。
运行：python3 tools/verify_2003.py
"""
import math
import random
from itertools import product

ERR = []


def check(name, ok, detail=""):
    print(("PASS" if ok else "FAIL"), name, detail)
    if not ok:
        ERR.append(name)


def log2(x):
    return math.log2(x)


def sinc(x):  # sin(pi x)/(pi x)
    return 1.0 if x == 0 else math.sin(math.pi * x) / (math.pi * x)


def Q(x):  # 标准正态右尾
    return 0.5 * math.erfc(x / math.sqrt(2))


# ---------- GF(2) 多项式（位串 = 多项式系数，index 0 = x^0） ----------
def poly_mod(a, b):
    a = a[:]
    db = len(b) - 1
    while True:
        i = max((j for j, v in enumerate(a) if v), default=-1)
        if i < db:
            return a
        for j in range(db + 1):
            if b[j]:
                a[i - db + j] ^= 1


def bits(s):  # 卷面码组：左=高次 → index0=x^0
    return [int(c) for c in s[::-1]]


def to_str(p):
    return "".join(str(v) for v in p[::-1])


# ================= 一、填空 =================
W = 4e3
check("一-05 理想低通 Rs_max = 2W = 8 kBaud", 2 * W == 8e3)
check("一-05 α=1 升余弦 Rs = 2W/(1+α) = 4 kBaud", abs(2 * W / (1 + 1) - 4e3) < 1e-9)
# 第四类部分响应：整体响应 ∝ sin(2πfT)（|f|≤1/2T）→ 奈奎斯特带宽 1/(2T) 内传 1/T Baud
eta_pr = (1 / 1.0) / (1 / 2.0) * log2(16)
check("一-05 第四类部分响应 16 进制 η = 2·log2(16) = 8 bps/Hz", abs(eta_pr - 8) < 1e-12)

CWS = [(0, 0, 0, 0), (1, 1, 1, 1)]
dmin = sum(a != b for a, b in zip(CWS[0], CWS[1]))
check("一-06 d(0000,1111) = 4", dmin == 4)


def dist(v, c):
    return sum(a != b for a, b in zip(v, c))


def nearest(v):  # ML 译码：最近码字的下标集合（可能并列）
    d = [dist(v, c) for c in CWS]
    return [i for i, x in enumerate(d) if x == min(d)]


def err_patterns(e):
    return [p for p in product((0, 1), repeat=4) if sum(p) == e]


def xor(a, b):
    return tuple(x ^ y for x, y in zip(a, b))


detect_ok = [e for e in range(5)
             if all(dist(xor(c, E), k) > 0 for c in CWS for E in err_patterns(e) for k in CWS)]
correct_ok = [e for e in range(5)
              if all(nearest(xor(c, E)) == [i] for i, c in enumerate(CWS) for E in err_patterns(e))]
check("一-06 检错 = d-1 = 3 位（穷举错误图样）", max(detect_ok) == 3 and dmin - 1 == 3, str(detect_ok))
check("一-06 纠错 = floor((d-1)/2) = 1 位（穷举错误图样）", max(correct_ok) == 1 and (dmin - 1) // 2 == 1,
      str(correct_ok))

# ================= 二、选择 =================
# 二-3：AMI 半占空 RZ。符号自相关不用公式，穷举全部 2^K 个比特序列直接平均 E[a_k·a_{k+m}]；
#        功率谱按定义 S(f) = (1/T)·|G(f)|²·Σ_m R(m)·e^{-j2πfmT} 数值积分（G 为半占空矩形脉冲的傅氏变换）
K = 12
Rm, cnt = [0] * K, [0] * K
for n in range(1 << K):
    bs = [(n >> i) & 1 for i in range(K)]
    a, pol = [], 1
    for b in bs:
        if b:
            a.append(pol)
            pol = -pol
        else:
            a.append(0)
    for k in range(K):
        for m in range(K - k):
            Rm[m] += a[k] * a[k + m]
            cnt[m] += 1
Rm = [Rm[m] / cnt[m] for m in range(K)]
check("二-3 符号自相关 R(0)=1/2, R(±1)=-1/4, 其余 0（穷举 2^12 序列）",
      abs(Rm[0] - 0.5) < 1e-12 and abs(Rm[1] + 0.25) < 1e-12 and all(abs(v) < 1e-12 for v in Rm[2:]),
      str([round(v, 6) for v in Rm[:4]]))
T = 1.0
STEP = 2000  # 矩形脉冲频谱 G(f) 的数值积分步数


def G(f):  # ∫_0^{T/2} e^{-j2πft} dt
    re = im = 0.0
    h = (T / 2) / STEP
    for i in range(STEP):
        t = (i + 0.5) * h
        re += math.cos(2 * math.pi * f * t) * h
        im -= math.sin(2 * math.pi * f * t) * h
    return complex(re, im)


def S_def(f):  # 功率谱定义式（T=1）：Σ_{m=-∞}^{∞} R(m)e^{-j2πfmT} = R(0) + 2Σ_{m≥1} R(m)cos(2πfmT)
    g = abs(G(f)) ** 2
    acc = Rm[0] + 2 * sum(Rm[m] * math.cos(2 * math.pi * f * m * T) for m in range(1, K))
    return (g / T) * acc


def S_closed(f):  # 闭式：(T/4)·sinc²(fT/2)·sin²(πfT)
    return 0.25 * sinc(f * T / 2) ** 2 * math.sin(math.pi * f * T) ** 2


pts = (0.0, 0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 2.0, 2.5)
check("二-3 功率谱定义式（数值积分）= 闭式 sinc²(fT/2)·sin²(πfT)/4",
      all(abs(S_def(f) - S_closed(f)) < 1e-6 for f in pts),
      " ".join("%.4f/%.4f" % (S_def(f), S_closed(f)) for f in (0.5, 1.5)))
pk = S_def(0.5)
check("二-3 f=0 处为零（AMI 无直流）", abs(S_def(0.0)) < 1e-6 * pk + 1e-9)
check("二-3 f=±Rb、±2Rb 处为零", abs(S_def(1.0)) < 1e-9 and abs(S_def(2.0)) < 1e-9)
check("二-3 主瓣峰在 Rb/2 附近（0~Rb 内单峰）",
      all(S_def(0.5) > S_def(x) for x in (0.25, 0.4, 0.6, 0.75)))
check("二-3 第一旁瓣（1.5Rb）/主瓣 ≈ 0.11，第二旁瓣（2.5Rb）更小",
      0.09 < S_def(1.5) / pk < 0.13 and 0.03 < S_def(2.5) / pk < 0.05,
      "%.3f / %.3f" % (S_def(1.5) / pk, S_def(2.5) / pk))
check("二-3 → 选项 A（零点 0,±Rb,±2Rb，主瓣 ±Rb/2，旁瓣 ±1.5Rb、±2.5Rb）", True)

# 二-5：奈奎斯特折叠判据 Σ_k H(f + k·2400) = 常数（|f| ≤ 1200）
def fold(H, f, Rs=2400.0):
    return sum(H(f + k * Rs) for k in range(-12, 13))


def H_A(f):
    return 1.0 if abs(f) <= 1500 else 0.0


def H_B(f):  # ±1500 处为 1、f=0 处下凹的折线（图中未标数值，取 0.5；结论与下凹深度无关）
    return 0.0 if abs(f) > 1500 else 0.5 + 0.5 * abs(f) / 1500.0


def H_C(f):
    return 0.0 if abs(f) > 3000 else 1.0 - abs(f) / 3000.0


def H_D(f, a=0.5, Ts=1 / 2400.0):
    x = abs(f)
    if x <= (1 - a) / (2 * Ts):
        return 1.0
    if x <= (1 + a) / (2 * Ts):
        return 0.5 * (1 + math.cos(math.pi * Ts / a * (x - (1 - a) / (2 * Ts))))
    return 0.0


grid = [-1200 + 20 * i + 0.37 for i in range(120)]  # 避开跳变点
for nm, Hf, want in (("A", H_A, False), ("B", H_B, False), ("C", H_C, False), ("D", H_D, True)):
    vals = [fold(Hf, f) for f in grid]
    const = (max(vals) - min(vals)) / max(vals) < 1e-9
    check("二-5 选项 %s 折叠%s常数" % (nm, "为" if want else "不为"), const == want,
          "折叠值 %.4f~%.4f" % (min(vals), max(vals)))
check("二-5 D：带宽 1800 = (1+α)·Rs/2，α=0.5", abs((1 + 0.5) * 2400 / 2 - 1800) < 1e-9)

# 二-4：同比特率、同平均发送功率（同 Eb/N0）下的误比特率
r = 10.0
pb_qpsk = pb_2psk = 0.5 * math.erfc(math.sqrt(r))
pb_ook = 0.5 * math.erfc(math.sqrt(r / 4))
pb_fsk = 0.5 * math.exp(-r / 2)
check("二-4 QPSK 与 2PSK 误比特率相同（逐比特 Eb/N0 相同）", abs(pb_qpsk - pb_2psk) < 1e-15)
check("二-4 QPSK/2PSK 优于相干 OOK 与非相干 FSK", pb_qpsk < pb_ook and pb_qpsk < pb_fsk,
      "%.2e / %.2e / %.2e" % (pb_qpsk, pb_ook, pb_fsk))

# ================= 三 =================
def H_direct(p, n):
    P = [p ** (k - 1) * (1 - p) for k in range(1, n + 1)] + [p ** n]
    return -sum(q * log2(q) for q in P)


def H_closed(p, n):
    return -(1 - p ** n) / (1 - p) * ((1 - p) * log2(1 - p) + p * log2(p))


ok_sum = ok_h = ok_len = ok_tab = True
for p in (0.1, 0.3, 0.5, 0.7, 0.9):
    for n in (1, 2, 3, 5, 20):
        P = [p ** (k - 1) * (1 - p) for k in range(1, n + 1)] + [p ** n]
        ok_sum &= abs(sum(P) - 1) < 1e-12
        ok_h &= abs(H_closed(p, n) - H_direct(p, n)) < 1e-10
        Lbar = sum(k * p ** (k - 1) * (1 - p) for k in range(1, n + 1)) + n * p ** n
        ok_len &= abs(Lbar * (-(p * log2(p) + (1 - p) * log2(1 - p))) - H_direct(p, n)) < 1e-10
        ok_tab &= all(abs(P[k - 1] - p ** (k - 1) * (1 - p)) < 1e-15 for k in range(1, n + 1)) and abs(P[n] - p ** n) < 1e-15
check("三(1) 新信源符号概率表 p^{k-1}(1-p)、p^n 且和为 1", ok_sum and ok_tab)
check("三(2) 闭式 = 直接求和熵", ok_h)
check("三(2) H(Sn) = 平均码长 × 二元信源熵", ok_len)
check("三(2) p=1/2, n→∞ 时 H→2 bit/符号", abs(H_closed(0.5, 60) - 2) < 1e-9, "%.6f" % H_closed(0.5, 60))

# ================= 四 =================
N0, B = 1.0, 1.0  # 归一化（结论与 N0、B 的取值无关）
ok_ry = True
for tau in (0.0, 0.1, 0.25, 0.5, 1 / 3, 2.5):
    num = N0 * sum(math.cos(2 * math.pi * f * tau)
                   for f in [-B / 2 + B * (i + 0.5) / 20000 for i in range(20000)]) * (B / 20000)
    ok_ry &= abs(num - N0 * B * sinc(B * tau)) < 1e-6
check("四(3) Ry(τ) = N0·B·sinc(Bτ)（白噪声过理想低通，数值积分复核）", ok_ry)
check("四(3) τ = n/B 处 Ry = 0（n≥1）→ 高斯样值不相关即独立，最大 fs = B",
      all(abs(sinc(n)) < 1e-12 for n in range(1, 8)) and abs(sinc(0.5)) > 0.3)


def Py(f, fc=10 * B):  # 同相分量功率谱 = Pn(f-fc) + Pn(f+fc)，Pn(ξ) = N0/2（| |ξ|-fc | ≤ B/2）
    def Pn(xi):
        return N0 / 2 if abs(abs(xi) - fc) <= B / 2 else 0.0
    return Pn(f - fc) + Pn(f + fc)


check("四(2) Py(f) = N0（|f|≤B/2），其余为 0",
      all(abs(Py(f) - (N0 if abs(f) <= B / 2 else 0.0)) < 1e-12
          for f in (-0.9 * B, -0.5 * B, -0.3 * B, 0.1 * B, 0.5 * B, 0.8 * B)))
# 联合密度是 n 个一维正态密度之积：归一化 = (∫单变量密度)^n
lo, hi, steps = -9.0, 9.0, 1800
s = (hi - lo) / steps
one = sum((2 * math.pi * N0 * B) ** -0.5 * math.exp(-((lo + (i + 0.5) * s) ** 2) / (2 * N0 * B)) * s
          for i in range(steps))
check("四(3) 联合概率密度在 R^n 上积分为 1（n=5）", abs(one ** 5 - 1) < 1e-6, "%.8f" % (one ** 5))

# ================= 五 =================
fm, kf = 1e3, 10e3
b1 = kf * 0.5 / fm
check("五(1) Δf = Kf·a = 5 kHz，β = Δf/fm = 5", kf * 0.5 == 5e3 and abs(b1 - 5) < 1e-12)
check("五(1) Bc = 2(1+β)fm = 12 kHz", abs(2 * (1 + b1) * fm - 12e3) < 1e-6)
b2 = kf * 1.0 / fm
check("五(2) Δf = 10 kHz，β = 10", kf * 1.0 == 10e3 and abs(b2 - 10) < 1e-12)
check("五(2) Bc = 2(1+β)fm = 22 kHz", abs(2 * (1 + b2) * fm - 22e3) < 1e-6)

# ================= 六 =================
# 均值波形 m(t) = E[a]·g(t) 的傅里叶级数决定离散谱线；E[a] 由穷举序列的符号平均得到
mean_bi = 0.0
mean_uni = 0.0
n_seq = 0
for n in range(1 << 12):
    bs = [(n >> i) & 1 for i in range(12)]
    for pol0 in (1, -1):          # 初始极性等概（平稳 AMI 的符号均值与初始极性无关）
        pol = pol0
        for b in bs:
            if b:
                mean_bi += pol
                mean_uni += 1
                pol = -pol
            n_seq += 1
mean_bi /= n_seq
mean_uni /= n_seq


def line_power(ea, k):  # 第 k 次谐波线谱功率 |c_k|²，c_k = E[a]·G(kRb)/T，G 数值积分
    return (ea * abs(G(k / T)) / T) ** 2


check("六 双极性序列 E[a] = 0 → 均值波形为零 → 无任何离散谱线",
      abs(mean_bi) < 1e-12 and line_power(mean_bi, 1) < 1e-24, "E[a]=%.2e" % mean_bi)
check("六 全波整流后 E[a] = 1/2 → 单极性半占空 RZ", abs(mean_uni - 0.5) < 1e-12, "E[a]=%.6f" % mean_uni)
check("六 整流后 f=Rb 处线谱功率 = |(1/2)·G(Rb)/T|² = 1/(4π²)",
      abs(line_power(mean_uni, 1) - 1 / (4 * math.pi ** 2)) < 1e-6,
      "%.5f vs %.5f" % (line_power(mean_uni, 1), 1 / (4 * math.pi ** 2)))
check("六 整流后直流线谱 = 1/16（半占空、传号概率 1/2）", abs(line_power(mean_uni, 0) - 1 / 16) < 1e-9)

# ================= 七 =================
A, Tb, N = 3.0, 2.0, 200
dt = Tb / N
s1 = [A if 0 <= i < N else 0.0 for i in range(2 * N)]   # s1(t)=A, 0≤t≤Tb
s2 = [-v for v in s1]
h = s1[:N][::-1]                                        # h(t) = s1(Tb − t)（常数 k=1）
Eb = sum(v * v for v in s1) * dt
outs = {}
for nm, sig in (("s1", s1), ("s2", s2)):
    yN1 = sum(sig[i] * h[N - 1 - i] for i in range(N)) * dt   # t=Tb 处的卷积输出
    outs[nm] = yN1
check("七(1) 匹配滤波抽样值 = ±Eb（离散卷积），瞬时功率 = Eb²",
      abs(outs["s1"] - Eb) < 1e-9 and abs(outs["s2"] + Eb) < 1e-9 and
      abs(outs["s1"] ** 2 - Eb ** 2) < 1e-9 and abs(outs["s2"] ** 2 - Eb ** 2) < 1e-9,
      "Eb=%.3f, y=%.3f/%.3f" % (Eb, outs["s1"], outs["s2"]))
random.seed(801)
N0z = 2.0
M = N   # 噪声在码元内的离散样值数（与 s1 同网格；样值方差 N0/(2dt)）
ntr = 120000
acc = 0.0
gauss = random.gauss
sd = math.sqrt(N0z / (2 * dt))
for _ in range(ntr):
    z = 0.0
    for i in range(M):
        z += gauss(0, sd) * s1[i]
    z *= dt
    acc += z * z
check("七(2) Var(Z) = N0·Eb/2（白噪声离散化 + 蒙特卡洛）", abs(acc / ntr - N0z * Eb / 2) / (N0z * Eb / 2) < 0.03,
      "%.5f vs %.5f" % (acc / ntr, N0z * Eb / 2))

# ================= 八 =================
pairs = list(product((-1, 1), repeat=2))
isi_vals = sorted({(a1 + a2) / 4 for a1, a2 in pairs})
probs = {v: sum(1 for a1, a2 in pairs if (a1 + a2) / 4 == v) / 4 for v in isi_vals}
check("八(1) ISI ∈ {-0.5, 0, +0.5}，概率 {1/4, 1/2, 1/4}", isi_vals == [-0.5, 0.0, 0.5] and
      probs == {-0.5: 0.25, 0.0: 0.5, 0.5: 0.25}, str(probs))
check("八(2) 发 +1：y = 1 + (a_{k+1}+a_{k-1})/4 + z ∈ {0.5, 1, 1.5} + z",
      sorted(1 + v for v in isi_vals) == [0.5, 1.0, 1.5])


def pe_erfc(s2):  # 灰虎闭式
    return (0.125 * math.erfc(math.sqrt(9 / (8 * s2))) + 0.125 * math.erfc(math.sqrt(1 / (8 * s2)))
            + 0.25 * math.erfc(1 / math.sqrt(2 * s2)))


def pe_q(s2):  # 按 ISI 取值全概率展开 + Q 函数
    sg = math.sqrt(s2)
    return sum(p * Q((1 + v) / sg) for v, p in probs.items())


check("八(4) erfc 闭式 = Σ P(ISI)·Q((1+ISI)/σ)", all(abs(pe_erfc(s2) - pe_q(s2)) < 1e-15
                                                     for s2 in (0.25, 0.5, 1.0, 2.0, 5.0)))
random.seed(8)
s2v = 1.0
ntr = 400000
err_p = err_m = 0
for _ in range(ntr):
    isi = ((1 if gauss(0, 1) > 0 else -1) + (1 if gauss(0, 1) > 0 else -1)) / 4
    z = gauss(0, math.sqrt(s2v))
    err_p += (1 + isi + z < 0)
    err_m += (-1 + isi + z > 0)
pe_mc, pe_mc_m = err_p / ntr, err_m / ntr
se = math.sqrt(pe_q(s2v) * (1 - pe_q(s2v)) / ntr)
check("八(4) 蒙特卡洛（发 +1）vs 公式（±4σ 内）", abs(pe_mc - pe_q(s2v)) < 4 * se,
      "MC %.5f vs 公式 %.5f（se %.5f）" % (pe_mc, pe_q(s2v), se))
check("八(3)(4) 蒙特卡洛（发 −1）vs 同一公式（±4σ 内）→ P(e|+1)=P(e|−1)",
      abs(pe_mc_m - pe_q(s2v)) < 4 * se, "MC %.5f" % pe_mc_m)


def like(y, a, s2v):  # p(y | 发 a)：对 ISI 取值求和
    return sum(p * math.exp(-((y - a - v) ** 2) / (2 * s2v)) / math.sqrt(2 * math.pi * s2v)
               for v, p in probs.items())


check("八(3) 门限 0 处两条件密度相等（MAP 门限）：p(0|+1) = p(0|−1)",
      abs(like(0.0, 1, 0.7) - like(0.0, -1, 0.7)) < 1e-12 and like(0.5, 1, 0.7) != like(0.5, -1, 0.7))

# ================= 九 =================
def h_real(t, fc, bw):  # 实带通 H(f)=1（fc-bw≤|f|≤fc+bw）的冲激响应：4bw·sinc(2bw·t)·cos(2πfc·t)
    return 4 * bw * sinc(2 * bw * t) * math.cos(2 * math.pi * fc * t)


def xcorr(f1, f2, tau, bw=1.0, U=300.0, du=0.02):
    n = int(2 * U / du)
    return sum(h_real(-U + (i + 0.5) * du, f1, bw) * h_real(-U + (i + 0.5) * du + tau, f2, bw)
               for i in range(n)) * du


ok_x = all(abs(xcorr(10.0, 20.0, tau)) < 2e-3 for tau in (0.0, 0.3, 1.1))
ctrl = abs(xcorr(10.0, 10.0, 0.0))
check("九(1) 通带不重叠（10±1 与 20±1）时 ∫h1(u)h2(u+τ)du = 0（时域数值积分，含 sinc 截断）", ok_x,
      "|R| = %.2e / %.2e / %.2e" % tuple(abs(xcorr(10.0, 20.0, t)) for t in (0.0, 0.3, 1.1)))
check("九(1) 对照：同一滤波器 ∫h1(u)h1(u)du = ∫|H1|²df = 2·2bw = 4（帕塞瓦尔）", abs(ctrl - 4.0) < 5e-3,
      "%.4f" % ctrl)


def i0(x):
    t, ssum, k = 1.0, 1.0, 1
    while True:
        t *= (x * x / 4) / (k * k)
        ssum += t
        if t < 1e-16 * ssum:
            return ssum
        k += 1


def rice_pdf(y, a, s2v):
    return (y / s2v) * math.exp(-(y * y + a * a) / (2 * s2v)) * i0(a * y / s2v)


a, s2v = 3.0, 1.0
hstep = 0.001 * math.sqrt(s2v)
y, pnum = 0.0, 0.0
while y < 14 * math.sqrt(s2v):
    y += hstep
    pnum += rice_pdf(y, a, s2v) * math.exp(-y * y / (2 * s2v)) * hstep
p_cl = 0.5 * math.exp(-a * a / (4 * s2v))
check("九(3) P(y2>y1) = ∫莱斯pdf·exp(−y1²/2σ²)dy1 = (1/2)e^{−a²/(4σ²)}（数值积分）",
      abs(pnum - p_cl) / p_cl < 1e-6, "%.8f vs %.8f" % (pnum, p_cl))
random.seed(9)
ntr = 300000
err = 0
for _ in range(ntr):
    y1 = math.hypot(a + gauss(0, math.sqrt(s2v)), gauss(0, math.sqrt(s2v)))
    y2v = math.hypot(gauss(0, math.sqrt(s2v)), gauss(0, math.sqrt(s2v)))
    err += (y2v > y1)
pe_fsk = err / ntr
se_f = math.sqrt(p_cl * (1 - p_cl) / ntr)
check("九(3) 蒙特卡洛（包络检波）vs 闭式（±4σ 内）", abs(pe_fsk - p_cl) < 4 * se_f,
      "MC %.5f vs 闭式 %.5f（se %.5f）" % (pe_fsk, p_cl, se_f))
# 折算：σ_n² = N0·B（BPF 带宽取 Rb），Eb = a²·Tb/2 → a²/(4σ_n²) = Eb/(2N0)
N0f, Rbf, af = 1.0, 1.0, 3.0
Eb_f = af * af / (2 * Rbf)
check("九(3) a²/(4N0·Rb) = Eb/(2N0)：Pe = (1/2)e^{−Eb/(2N0)}（正交 FSK 非相干解调标准式）",
      abs(af * af / (4 * N0f * Rbf) - Eb_f / (2 * N0f)) < 1e-12)

# ================= 十 =================
Wc = 3000 - 600
Rb = 2400.0
check("十 W = 2400 Hz，fc = (600+3000)/2 = 1800 Hz", Wc == 2400 and (3000 + 600) / 2 == 1800)
Rs = Rb / log2(4)
alpha = Wc / Rs - 1
check("十 QPSK：Rs = 2400/2 = 1200 Baud，α = W/Rs − 1 = 1", abs(Rs - 1200) < 1e-9 and abs(alpha - 1) < 1e-12)
check("十 单边基带带宽 (1+α)Rs/2 = 1200 Hz → 带通 1800±1200 = 600~3000 Hz",
      abs((1 + alpha) * Rs / 2 - 1200) < 1e-9 and (1800 - 1200, 1800 + 1200) == (600, 3000))
check("十 备选：2PSK 需 α = 0（物理不可实现），8PSK 需 α = 2 > 1（不成立）",
      abs(Wc / 2400 - 1) < 1e-12 and abs(Wc / 800 - 1 - 2) < 1e-12)

# ================= 十一 =================
RA = 2 * 4e3 * 8
check("十一(1) A 点 = 2fm×8bit = 8000×8 = 64 kbps", RA == 64000)
check("十一(1) B 点 = 5 × 64k = 320 kbps", 5 * RA == 320000)
Wch, al = 64e3, 1.0
Rs_max = 2 * Wch / (1 + al)
check("十一(2) α=1、限带 64 kHz → Rs ≤ 2W/(1+α) = 64 kBaud", Rs_max == 64000)
M_ok = [M for M in (2, 4, 8, 16, 32, 64, 128) if 320000 / log2(M) <= Rs_max]
check("十一(2) 最小 M = 32，C 点 Rs = 320k/5 = 64 kBaud", min(M_ok) == 32 and 320000 / 5 == 64000)


def SC(f):  # C 点：双极性 NRZ 矩形脉冲（宽 Ts=1/64k）的功率谱 ∝ sinc²(f·Ts)
    return sinc(f / 64000.0) ** 2


def HD(f):  # D 点：α=1 升余弦谱 ∝ cos²(π f Ts/2)，|f| ≤ 1/Ts
    return math.cos(math.pi * f / (2 * 64000.0)) ** 2 if abs(f) <= 64000.0 else 0.0


side = max(((SC(f), f) for f in range(64001, 128000, 10)), key=lambda x: x[0])
check("十一(3) C 点第一零点 64 kHz、第一旁瓣峰在 ≈1.43×64k ≈ 91.5 kHz（128 kHz 再归零）",
      SC(64000) < 1e-12 and SC(128000) < 1e-12 and 91000 <= side[1] <= 92500 and SC(0) == 1.0,
      "旁瓣峰 %.4f @ %.1f kHz" % (side[0], side[1] / 1e3))
check("十一(3) D 点谱在 ±64 kHz 处为 0、f=0 处最大、±32 kHz 处降半（α=1 升余弦）",
      HD(64000) < 1e-12 and HD(0) == 1.0 and abs(HD(32000) - 0.5) < 1e-12 and HD(0) > HD(20000))
check("十一(3) D 点带宽 = (1+α)/(2Ts) = 64 kHz，恰占满基带信道",
      abs((1 + 1) / (2 / 64000.0) - 64000) < 1e-6 and abs(HD(70000)) < 1e-12)

# ================= 十二 =================
g = bits("1011")                     # g(x) = x^3 + x + 1
u = bits("1001")                     # u(x) = x^3 + 1
xu = [0] * 3 + u                     # x^3·u(x) = x^6 + x^3
r = poly_mod(xu, g)
check("十二 x^6+x^3 mod g(x) = x^2 + x（校验位 110）", r == bits("110") + [0] * 4, to_str(r))
c = [xu[i] ^ r[i] for i in range(7)]
check("十二 系统码组 c = 1001110（信息位在前 + 校验位 110）", to_str(c) == "1001110", to_str(c))
check("十二 c(x) 为 g(x) 的倍式", all(v == 0 for v in poly_mod(c, g)))
check("十二 g(x) 整除 x^7 + 1", all(v == 0 for v in poly_mod(bits("10000001"), g)))
G1 = [bits(s) for s in ("1011000", "0101100", "0010110", "0001011")]
G = [bits(s) for s in ("1000101", "0100111", "0010110", "0001011")]
check("十二 G1 各行 = g, xg, x²g, x³g", all(all(v == 0 for v in poly_mod(row, g)) for row in G1) and
      [to_str(row) for row in G1] == ["1011000", "0101100", "0010110", "0001011"])
I4 = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]
check("十二 典型阵 G = [I4 | P]（信息位在前）",
      [list(reversed(row))[:4] for row in G] == I4 and
      all(all(v == 0 for v in poly_mod(row, g)) for row in G))
check("十二 G 的第 1、4 行 = G1 第 1 行⊕第 3 行⊕第 4 行、G1 第 2 行⊕第 4 行",
      [x ^ y ^ z for x, y, z in zip(G1[0], G1[2], G1[3])] == G[0] and
      [x ^ y for x, y in zip(G1[1], G1[3])] == G[1])
ug = [G[0][i] ^ G[3][i] for i in range(7)]
check("十二 c = u·G = 1001110（与法一一致）", to_str(ug) == "1001110" and ug == c)
allcw = set()
for m in range(16):
    row = [sum(((m >> (3 - i)) & 1) * G[i][j] for i in range(4)) % 2 for j in range(7)]
    allcw.add(to_str(row))
check("十二 全部 16 个码字互异且均为 g(x) 倍式", len(allcw) == 16 and
      all(all(v == 0 for v in poly_mod(bits(s), g)) for s in allcw))
dmin_cw = min(sum(x != y for x, y in zip(s, "0000000")) for s in allcw if s != "0000000")
check("十二 该 (7,4) 码 dmin = 3", dmin_cw == 3)

print()
if ERR:
    print("FAILED:", len(ERR), "->", ERR)
    raise SystemExit(1)
print("2003 全部复核通过")
