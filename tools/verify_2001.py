#!/usr/bin/env python3
"""2001 年真题数值/代数复核（纯标准库，独立于解析里的推导路线）。

用法: python3 tools/verify_2001.py      # 期望最后打印「全部通过」
"""
import cmath
import math
import random

random.seed(200112)
FAIL = []


def check(name, ok, detail=""):
    print(("  ✓ " if ok else "  ✗ ") + name + ("  " + detail if detail else ""))
    if not ok:
        FAIL.append(name)


def Q(x):
    return 0.5 * math.erfc(x / math.sqrt(2))


# ---------------- 三：SSB 相干解调（时域蒙特卡洛） ----------------
print("三、SSB 输入/输出信噪比与制度增益（fs=200kHz, fc=20kHz, fm=1kHz, N_m=2, N_0=1）")
fs, fc, fm, Nm, N0 = 200e3, 20e3, 1e3, 2.0, 1.0
n = 120000                      # 0.6 s，每载波周期 10 个样点
K = 40                          # m(t)、n_c/n_s 的谐波数（Δf = fm/K）
dfm_ = fm / K


def phasors(psd):
    """按给定双边功率谱合成随机相位谐波：第 k 根谱线幅度 A_k 满足 A_k²/2 = 2·psd(kΔf)·Δf。"""
    out = []
    for k in range(1, K + 1):
        p = psd(k * dfm_)
        if p <= 0:
            continue
        out.append([math.sqrt(4 * p * dfm_), random.uniform(0, 2 * math.pi), cmath.exp(2j * math.pi * k * dfm_ / fs)])
    return out


Hm = phasors(lambda f: Nm / 2 * (1 - f / fm))   # 三角形谱的 m(t)
Hn = phasors(lambda f: N0 / 2)                  # n_c、n_s：双边谱 N0/2，|f|<=fm
Hn2 = phasors(lambda f: N0 / 2)
L = int(round(fs / fc))                          # 一个载波周期的样点数 = 10（滑动平均即 LPF）
w = 2 * math.pi * fc


def run(with_sig, with_noise):
    si = ni = so = 0.0
    buf = []
    cnt = 0
    # 各谐波相量逐步递推：每步乘以旋转因子
    zm = [cmath.exp(1j * ph) for _, ph, _ in Hm]
    zn = [cmath.exp(1j * ph) for _, ph, _ in Hn]
    zn2 = [cmath.exp(1j * ph) for _, ph, _ in Hn2]
    for i in range(n):
        c, s_ = math.cos(w * i / fs), math.sin(w * i / fs)
        m = sum(A * z.real for (A, _, _), z in zip(Hm, zm))
        mh = sum(A * z.imag for (A, _, _), z in zip(Hm, zm))     # 希尔伯特变换：cos -> sin
        nc = sum(A * z.real for (A, _, _), z in zip(Hn, zn))
        ns = sum(A * z.real for (A, _, _), z in zip(Hn2, zn2))
        for j, (_, _, rot) in enumerate(Hm):
            zm[j] *= rot
        for j, (_, _, rot) in enumerate(Hn):
            zn[j] *= rot
        for j, (_, _, rot) in enumerate(Hn2):
            zn2[j] *= rot
        sm = m * c + mh * s_          # 下边带信号
        nz = nc * c - ns * s_         # BPF 输出的窄带噪声
        r = (sm if with_sig else 0.0) + (nz if with_noise else 0.0)
        if i >= n // 5:
            if with_sig:
                si += sm * sm
            if with_noise:
                ni += nz * nz
            cnt += 1
        buf.append(r * c)             # 相干解调 ×cos(ω_c t)
    # LPF：对一个载波周期滑动平均（在 f_c、2f_c 及其倍频处为零）
    for i in range(n // 5, n):
        if i >= L - 1:
            so += (sum(buf[i - L + 1:i + 1]) / L) ** 2
    return si / cnt, ni / cnt, so / (n - n // 5)


P_m = Nm * fm / 2
N_i = N0 * fm
# m(t) 的功率 P_m 就是相移法 SSB 信号的功率 S_i
si_s, _, so_s = run(True, False)
_, ni_n, so_n = run(False, True)
check("SSB 信号功率 S_i = P_m = N_m f_m/2", abs(si_s - P_m) / P_m < 0.04, "MC %.1f vs %.1f" % (si_s, P_m))
check("BPF 输出噪声功率 N_i = N_0 f_m", abs(ni_n - N_i) / N_i < 0.08, "MC %.1f vs %.1f" % (ni_n, N_i))
check("解调输出信号功率 S_o = P_m/4", abs(so_s - P_m / 4) / (P_m / 4) < 0.06, "MC %.1f vs %.1f" % (so_s, P_m / 4))
check("解调输出噪声功率 N_o = N_0 f_m/4", abs(so_n - N_i / 4) / (N_i / 4) < 0.2, "MC %.1f vs %.1f" % (so_n, N_i / 4))
gi = P_m / N_i
go = (P_m / 4) / (N_i / 4)
check("γ_i = γ_o = N_m/(2N_0)，G = 1", abs(gi - Nm / (2 * N0)) < 1e-12 and abs(go - gi) < 1e-12, "γ = %.3f" % gi)

# ---------------- 四：HDB3 / 双相码再编码回验 ----------------
print("四、HDB3 与双相码译码回验")


def hdb3_encode(bits):
    out, last, last_v, n_pulses, first = [], 0, 0, 0, True
    i = 0
    while i < len(bits):
        b = bits[i]
        if b == 1:
            p = -last if not first else 1
            first = False
            out.append(p)
            last = p
            n_pulses += 1
            i += 1
        else:
            j = i
            while j < len(bits) and bits[j] == 0:
                j += 1
            nz = j - i
            while nz >= 4:
                if n_pulses % 2 == 1:            # 奇数个传号：000V
                    out += [0, 0, 0, last]
                else:                            # 偶数：B00V
                    out += [-last_v, 0, 0, -last_v]
                    last = -last_v
                last_v = out[-1]
                n_pulses = 0
                nz -= 4
            out += [0] * nz
            i = j
    return out


def fmt(seq):
    return "".join(("1" if v > 0 else "-1") if v else "0" for v in seq)


dec = [int(c) for c in "100000000011"]
check("HDB3(100000000011) = 题给码型", fmt(hdb3_encode(dec)) == "10001-100-101-1", fmt(hdb3_encode(dec)))
man = {1: "10", 0: "01"}
check("双相码(1100101) = 题给码型", "".join(man[b] for b in [1, 1, 0, 0, 1, 0, 1]) == "10100101100110")

# ---------------- 五：三种波形的傅里叶变换（数值积分） ----------------
print("五、G(f_s) 的数值积分 vs 闭式（T_s = 1）")
N = 400000


def integ(g, f):
    h = 1.0 / N
    s = 0.0
    for i in range(N):
        tt = (i + 0.5) * h - 0.5
        s += g(tt) * math.cos(2 * math.pi * f * tt)
    return s * h


sinc = lambda x: math.sin(math.pi * x) / (math.pi * x)
ga = lambda x: 1.0 if abs(x) <= 0.5 else 0.0
gb = lambda x: 1.0 if abs(x) <= 0.125 else 0.0
gc = lambda x: max(0.0, 1 - 2 * abs(x))
ma = 0.3 * 1 + 0.7 * -1
for name, g, closed in (("(a) 全宽矩形", ga, 1.0 * sinc(1.0)),
                        ("(b) T_s/4 矩形", gb, 0.25 * sinc(0.25)),
                        ("(c) 三角", gc, 0.5 * sinc(0.5) ** 2)):
    v = integ(g, 1.0)
    check(name + " G(f_s)：数值 %.5f vs 闭式 %.5f" % (v, closed), abs(v - closed) < 2e-3,
          "→ %s f_s 离散谱" % ("有" if abs(closed) > 1e-9 else "无"))
check("m_a = -0.4 ≠ 0", abs(ma + 0.4) < 1e-12)
check("(b) 离散谱功率 0.16·sinc²(1/4)/16", abs(0.16 / 16 * sinc(0.25) ** 2 - 8.11e-3) < 2e-5,
      "%.5f" % (0.16 / 16 * sinc(0.25) ** 2))
check("(c) 离散谱功率 0.16·sinc⁴(1/2)/4", abs(0.16 / 4 * sinc(0.5) ** 4 - 6.57e-3) < 2e-5,
      "%.5f" % (0.16 / 4 * sinc(0.5) ** 4))

# ---------------- 六：升余弦滚降成形 ----------------
print("六、H(f) 闭式与三路求和、奈奎斯特折叠判据（f_s = 1）")
tau = 0.5
worst = 0.0
for i in range(-400, 401):
    f = i / 400.0
    lhs = 0.5 + cmath.exp(-2j * math.pi * f * tau) + 0.5 * cmath.exp(-4j * math.pi * f * tau)
    rhs = cmath.exp(-1j * math.pi * f) * (1 + math.cos(math.pi * f))
    worst = max(worst, abs(lhs - rhs))
check("|三路求和 − 闭式| 最大值", worst < 1e-12, "%.2e" % worst)


def H(f):
    return 1 + math.cos(math.pi * f) if abs(f) <= 1 else 0.0


s = [sum(H(f + k) for k in range(-3, 4)) for f in (-0.5, -0.3, -0.1, 0.0, 0.1, 0.25, 0.49)]
check("Σ_k H(f + k f_s) ≡ 2（奈奎斯特准则）", max(abs(v - 2) for v in s) < 1e-12, str([round(v, 6) for v in s]))
check("|H(0)|=2, |H(0.5)|=1, |H(1)|=0（α=1 升余弦）", H(0) == 2 and H(0.5) == 1 and H(1) == 0)

# ---------------- 七：TDM-PCM 比特速率 ----------------
print("七、抽样率与比特速率")
fs1, fs234 = 2 * 3000, 2 * 1000
tot = fs1 + 3 * fs234
check("总样值率 12 kHz", tot == 12000)
check("A 律 8 位：96 kbps", 8 * tot == 96000)
check("M=2048 → 11 位：132 kbps", 11 * tot == 132000 and 2 ** 11 == 2048)

# ---------------- 八：2FSK 参数 ----------------
print("八、2FSK 频偏/调制指数/卡森带宽")
dfm = 4.8 * 1000 / 1000.0
Rb = 1.2
check("Δf = 4.8 kHz，h = 2Δf/R_b = 8", abs(dfm - 4.8) < 1e-9 and abs(2 * dfm / Rb - 8) < 1e-9)
check("B = 2(Δf + R_b) = 12 kHz", abs(2 * (dfm + Rb) - 12) < 1e-9)

# ---------------- 九：相关接收机误码率蒙特卡洛 ----------------
print("九、过零判决（E = 1，N_0 = 4）")
E, N0 = 1.0, 4.0
pe_mf = pe_or = 0.0
T = 400000
sig = math.sqrt(N0 / 2 * 1.0)          # ||g|| = 1
sig_o = math.sqrt(N0 / 2 * 0.5)        # g ⟂ v 取 g = cos(2πt)，||g||² = 1/2
for _ in range(T):
    a = 1 if random.random() < 0.5 else -1
    y = a * E + random.gauss(0, sig)
    pe_mf += (y < 0) if a > 0 else (y > 0)
    y2 = a * 0.0 + random.gauss(0, sig_o)
    pe_or += (y2 < 0) if a > 0 else (y2 > 0)
pe_mf /= T
pe_or /= T
check("(v,cos 2πt) = 0 → P_e = 1/2", abs(pe_or - 0.5) < 0.01, "MC %.4f" % pe_or)
check("g = v 时 P_e = ½erfc(√(E/N_0)) = %.4f" % (0.5 * math.erfc(math.sqrt(E / N0))),
      abs(pe_mf - 0.5 * math.erfc(math.sqrt(E / N0))) < 0.01, "MC %.4f" % pe_mf)
# 等效滤波器：y(T) = ∫ r g dt 与 (r*h)(T)，h(t) = g(T-t)
M = 2000
r = [random.gauss(0, 1) + math.cos(2 * math.pi * 3 * i / M) for i in range(M)]
g = [math.sin(math.pi * i / M) for i in range(M)]          # g(t) = sin(πt)，0<=t<=1
h = g[::-1]
y1 = sum(r[i] * g[i] for i in range(M)) / M
y2 = sum(r[i] * h[M - 1 - i] for i in range(M)) / M
check("h(t)=g(T−t) 时 (r*h)(T) = ∫ r g dt", abs(y1 - y2) < 1e-12, "%.6f vs %.6f" % (y1, y2))

# ---------------- 十：QPSK 两支路蒙特卡洛 ----------------
print("十、QPSK（N_0 = 2）")
N0 = 2.0
phis = [(1 - 2 * i) * math.pi / 4 for i in (1, 2, 3, 4)]
tab = [(-math.sqrt(2) * math.sin(p), math.sqrt(2) * math.cos(p)) for p in phis]
sgn = [("+" if a > 0 else "-") for a, b in tab]
sgn2 = [("+" if b > 0 else "-") for a, b in tab]
check("极性表 r1=(+,+,−,−)，r2=(+,−,−,+)", sgn == ["+", "+", "-", "-"] and sgn2 == ["+", "-", "-", "+"],
      str(list(zip(sgn, sgn2))))
check("|r_1| = |r_2| = 1", all(abs(abs(a) - 1) < 1e-12 and abs(abs(b) - 1) < 1e-12 for a, b in tab))
T = 400000
acc = cnt = err = 0.0
acc2 = 0.0
for _ in range(T):
    z2 = random.gauss(0, math.sqrt(N0))
    r2 = 1 + z2
    acc += r2
    acc2 += r2 * r2
    z1 = random.gauss(0, math.sqrt(N0))
    r1 = 1 + z1
    cnt += 1
    if (r1 < 0) or (r2 < 0):
        err += 1
mean = acc / cnt
var = acc2 / cnt - mean * mean
check("φ_1 时 r_2 ~ N(1, N_0)", abs(mean - 1) < 0.02 and abs(var - N0) / N0 < 0.03, "MC N(%.4f, %.4f)" % (mean, var))
pb = 0.5 * math.erfc(1 / math.sqrt(2 * N0))
ps = 2 * pb - pb * pb
check("P_s = 2P_b − P_b² = %.4f" % ps, abs(err / cnt - ps) < 0.005, "MC %.4f" % (err / cnt))
check("P_b = ½erfc(1/√(2N_0)) = Q(√(2E_b/N_0))，E_b = 1/2",
      abs(pb - Q(math.sqrt(2 * 0.5 / N0))) < 1e-12)

print()
if FAIL:
    print("失败 %d 项：%s" % (len(FAIL), "、".join(FAIL)))
    raise SystemExit(1)
print("全部通过")
