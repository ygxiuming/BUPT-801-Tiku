#!/usr/bin/env python3
"""2000 年真题数值/代数复核（纯标准库，独立于解析里的推导路线）。

用法: python3 tools/verify_2000.py      # 期望最后打印「全部通过」
"""
import cmath
import math
import random

random.seed(200012)
FAIL = []


def check(name, ok, detail=""):
    print(("  ✓ " if ok else "  ✗ ") + name + ("  " + detail if detail else ""))
    if not ok:
        FAIL.append(name)


def Q(x):
    return 0.5 * math.erfc(x / math.sqrt(2))


def bisect(fn, lo, hi, n=200):
    flo = fn(lo)
    for _ in range(n):
        mid = 0.5 * (lo + hi)
        fm = fn(mid)
        if (fm > 0) == (flo > 0):
            lo, flo = mid, fm
        else:
            hi = mid
    return 0.5 * (lo + hi)


def simpson(fn, lo, hi, n=4000):
    h = (hi - lo) / n
    s = fn(lo) + fn(hi)
    for i in range(1, n):
        s += fn(lo + i * h) * (4 if i % 2 else 2)
    return s * h / 3


sinc = lambda x: 1.0 if abs(x) < 1e-12 else math.sin(math.pi * x) / (math.pi * x)

# ---------------- 一(2)：纯时延网络的群时延符号 ----------------
print("一(2)、纯时延网络 φ(ω)=−ωt₀ 的包络时延（t₀ = 1.3）")
t0 = 1.3
dphi_dw = -t0                        # φ(ω) = −ωt₀ 的斜率
tau_G_std = -dphi_dw                 # 本文定义 τ_G = −dφ/dω
tau_G_ref = dphi_dw                  # 灰虎参考答案的式子 τ_G = +dφ/dω
check("−dφ/dω = t₀ > 0（纯时延网络不可能有负的包络时延）", tau_G_std == t0 and tau_G_ref == -t0,
      "本文 %.1f，参考答案式子 %.1f" % (tau_G_std, tau_G_ref))

# ---------------- 二：理想抽样保持的均衡 ----------------
print("二、孔径均衡器（T = 1/(2f_H)，f_H = 1）")
fH, T = 1.0, 0.5
N = 200000
worst = 0.0
for i in range(0, 1001):
    f = -fH + 2 * fH * i / 1000
    # H(f)·sinc(fT)e^{-jπfT} 应等于 e^{-j2πfT}
    lhs = cmath.exp(-1j * math.pi * f * T) / sinc(f * T) * sinc(f * T) * cmath.exp(-1j * math.pi * f * T)
    worst = max(worst, abs(lhs - cmath.exp(-1j * 2 * math.pi * f * T)))
    if i == 1000:
        pass
check("H(f)·H_1(f)/T = e^{-j2πfT}（|f|≤f_H）最大偏差", worst < 1e-12, "%.1e" % worst)
check("|H(f_H)| = 1/sinc(0.5) = π/2", abs(1 / sinc(0.5) - math.pi / 2) < 1e-12, "%.4f" % (1 / sinc(0.5)))
# 保持电路传输函数的数值积分：∫₀^T e^{-j2πft}dt = T·sinc(fT)e^{-jπfT}
worst = 0.0
for f in (0.0, 0.37, 0.99, 1.0, 2.3):
    num = T * sum(cmath.exp(-2j * math.pi * f * T * (k + 0.5) / N) for k in range(N)) / N
    worst = max(worst, abs(num - T * sinc(f * T) * cmath.exp(-1j * math.pi * f * T)))
check("∫₀^T e^{-j2πft}dt = T·sinc(fT)·e^{-jπfT}", worst < 1e-9, "%.1e" % worst)

# ---------------- 三：相位误差平均误比特率 ----------------
print("三、平均误比特率（A²/(N₀B) = 10）")
SN = 10.0
ref0 = 0.5 * math.erfc(math.sqrt(SN / 2))
for Dth in (0.01, 0.05, 0.1, 0.3):
    sig = math.sqrt(Dth)
    f = lambda th: 0.5 * math.erfc(math.sqrt(SN) * math.cos(th) / math.sqrt(2)) * math.exp(-th * th / (2 * Dth)) / math.sqrt(2 * math.pi * Dth)
    pe = simpson(f, -8 * sig, 8 * sig)
    # 蒙特卡洛
    T_ = 200000
    acc = 0.0
    for _ in range(T_):
        th = random.gauss(0, sig)
        acc += 1.0 if random.random() < Q(math.sqrt(SN) * abs(math.cos(th))) else 0.0
    mc = acc / T_
    check("D_θ=%.2f：数值积分 %.5f vs 蒙特卡洛 %.5f" % (Dth, pe, mc), abs(pe - mc) < 0.012,
          "（无相位误差 %.5f）" % ref0)
check("D_θ→0 时 P_e → ½erfc(A/√(2N₀B))", abs(simpson(lambda th: 0.5 * math.erfc(math.sqrt(SN) * math.cos(th) / math.sqrt(2)) * math.exp(-th * th / 2e-4) / math.sqrt(2 * math.pi * 1e-4), -0.1, 0.1) - ref0) < 1e-6)
check("E[cos²θ] = (1+e^{-2D_θ})/2", abs(sum(math.cos(random.gauss(0, 0.3)) ** 2 for _ in range(400000)) / 400000 - (1 + math.exp(-2 * 0.09)) / 2) < 0.004)

# ---------------- 四：预编码第一类部分响应系统逐拍仿真 ----------------
print("四、逐拍仿真（x = 0010110，a₋₁ = 1）")
x = [int(c) for c in "0010110"]
a = [1]                      # a[-1] = 1
b, c, d = [], [], []
for xn in x:
    an = xn ^ a[-1]
    a.append(an)
    ap, app = (1 if an else -1), (1 if a[-2] else -1)
    bn = ap + app
    b.append(bn)
    c.append(abs(bn))
    d.append(0 if c[-1] > 1 else 1)
check("a_n = 1100100", "".join(map(str, a[1:])) == "1100100", "".join(map(str, a[1:])))
check("b_n = +2,+2,0,−2,0,0,−2", b == [2, 2, 0, -2, 0, 0, -2], str(b))
check("c_n = 2,2,0,2,0,0,2", c == [2, 2, 0, 2, 0, 0, 2], str(c))
check("d_n = 0010110 = x_n", d == x, "".join(map(str, d)))
# 反例：不做预编码直接相关编码
b2 = [(1 if x[i] else -1) + (1 if (x[i - 1] if i else 1) else -1) for i in range(len(x))]
d2 = [0 if abs(v) > 1 else 1 for v in b2]
check("不预编码时 d_n ≠ x_n（1011101）", d2 != x, "".join(map(str, d2)))

# ---------------- 五：RC 滤波器输出信噪比 ----------------
print("五、矩形脉冲经 RC 低通（T_s = 0.4πRC）")
a_ = 0.4 * math.pi
k = 1 - math.exp(-a_)
check("e^{u} = 1+2u 的根 ≈ 0.4π", abs(bisect(lambda u: math.exp(u) - 1 - 2 * u, 1.0, 1.5) - a_) < 1e-3,
      "%.5f vs %.5f" % (bisect(lambda u: math.exp(u) - 1 - 2 * u, 1.0, 1.5), a_))
check("s_o(T_s) = A(1−e^{−0.4π}) = 0.7154A", abs(k - 0.7154) < 5e-5, "%.4f" % k)
check("r_RC = 4(1−e^{−0.4π})² A²RC/N₀ = 2.047", abs(4 * k * k - 2.047) < 5e-4, "%.4f" % (4 * k * k))
check("r_MF = 2E/N₀ = 0.8π A²RC/N₀ = 2.513", abs(0.8 * math.pi - 2.513) < 5e-4, "%.4f" % (0.8 * math.pi))
ratio = 4 * k * k / (0.8 * math.pi)
check("比值 0.815（−0.89 dB）", abs(ratio - 0.8146) < 5e-4 and abs(10 * math.log10(ratio) + 0.891) < 2e-3,
      "%.4f，%.3f dB" % (ratio, 10 * math.log10(ratio)))
# 数值：∫₀^∞ h²dt = 1/(2RC)、x(1−e^{−1/x})² 在 x=1/0.4π 取最大（RC=1，h(t)=e^{-t}）
n = 200000
h2 = sum(math.exp(-2 * (i + 0.5) * 40 / n) for i in range(n)) * 40 / n
check("∫₀^∞ (e^{-t})² dt = 1/2（RC=1）", abs(h2 - 0.5) < 1e-4, "%.5f" % h2)
best = max(((1 - math.exp(-1 / x)) ** 2 * x, x) for x in [0.2 + 0.0005 * i for i in range(4000)])
check("x(1−e^{−1/x})² 在 x = 1/(0.4π) 取最大", abs(best[1] - 1 / a_) < 0.01, "x_max = %.4f vs %.4f" % (best[1], 1 / a_))

# ---------------- 六：A 律 13 折线编码 ----------------
print("六、A 律 13 折线编码（V = 2.548 V，I_s = −156 mV）")
V, Is = 2.548, -0.156
Delta = V / 2048


def alaw_code(v):
    """标准 A 律 13 折线逐次编码：段落起点 0,16,32,…,1024（单位 Δ），步长 Δ,Δ,2Δ,…,64Δ。"""
    m = abs(v) / Delta
    starts = [0, 16, 32, 64, 128, 256, 512, 1024]
    steps = [1, 1, 2, 4, 8, 16, 32, 64]
    seg = max(i for i in range(8) if m >= starts[i])
    lvl = min(15, int((m - starts[seg]) / steps[seg]))
    code = ("1" if v >= 0 else "0") + format(seg, "03b") + format(lvl, "04b")
    return code, (starts[seg] + lvl * steps[seg] + steps[seg] / 2) * Delta   # 量化电平取间隔中点


code, lvl = alaw_code(Is)
check("编码 = 00111111", code == "00111111", code)
check("量化电平 = 126Δ（= 252 个 Δ/2）", abs(lvl / Delta - 126) < 1e-9, "%.2fΔ" % (lvl / Delta))
check("12 位线性码 = 000011111100", format(int(round(lvl / (Delta / 2))), "012b") == "000011111100")

# ---------------- 七：香农极限 ----------------
print("七、E_b/N₀ = (B/R_b)(2^{R_b/B} − 1)")
for eta in (0.5, 1.0, 2.0, 4.0):
    closed = (2 ** eta - 1) / eta
    root = bisect(lambda e: eta - math.log2(1 + e * eta), 1e-6, 100)
    check("R_b/B=%.1f：闭式 %.4f vs 二分求根 %.4f" % (eta, closed, root), abs(closed - root) < 1e-7)
check("R_b/B→0：E_b/N₀ → ln2 = −1.59 dB", abs((2 ** 1e-4 - 1) / 1e-4 - math.log(2)) < 1e-4 and abs(10 * math.log10(math.log(2)) + 1.59) < 0.01)

# ---------------- 八：DSB 相位误差方差 ----------------
print("八、σ_e²（θ ~ U(−θ_m, θ_m)）")
sm2 = sn2 = 1.0
for thm in (0.1, 0.5, 1.0, math.pi):
    br = 1.5 + math.sin(2 * thm) / (4 * thm) - 2 * math.sin(thm) / thm
    T_ = 400000
    e1 = e2 = 0.0
    for _ in range(T_):
        th = random.uniform(-thm, thm)
        m = random.gauss(0, 1)
        nc, ns = random.gauss(0, 1), random.gauss(0, 1)
        e1 += (m * (math.cos(th) - 1)) ** 2
        e2 += (nc * math.cos(th) + ns * math.sin(th)) ** 2
    check("θ_m=%.3f：E[e₁²] MC %.4f vs 闭式 %.4f；E[e₂²] MC %.4f vs 1" % (thm, e1 / T_, br, e2 / T_),
          abs(e1 / T_ - br) < 0.02 and abs(e2 / T_ - 1) < 0.02)
check("θ_m→0 时方括号 ≈ θ_m⁴/20", abs((1.5 + math.sin(2 * 0.05) / (4 * 0.05) - 2 * math.sin(0.05) / 0.05) / (0.05 ** 4 / 20) - 1) < 0.01)
check("θ_m=π 时方括号 = 3/2", abs((1.5 + math.sin(2 * math.pi) / (4 * math.pi) - 2 * math.sin(math.pi) / math.pi) - 1.5) < 1e-12)

# ---------------- 九：梯形频谱 ----------------
print("九、梯形频谱（T_s = 1）")
Ts = 1.0


def Htrap(f, x):
    a_ = 1 / (4 * Ts)
    if abs(f) <= a_:
        return 2.0
    if abs(f) >= x:
        return 0.0
    return 2 * (x - abs(f)) / (x - a_)


x3 = 3 / (4 * Ts)
vals = [sum(Htrap(f + k / Ts, x3) for k in range(-4, 5)) for f in (-0.5, -0.3, -0.1, 0.0, 0.1, 0.25, 0.49)]
check("x = 3/(4T_s) 时 Σ_k H(f + k/T_s) ≡ 2", max(abs(v - 2) for v in vals) < 1e-12, str([round(v, 6) for v in vals]))
vals2 = [sum(Htrap(f + k / Ts, 0.8) for k in range(-4, 5)) for f in (-0.5, -0.25, 0.0, 0.25, 0.49)]
check("x = 0.8/T_s 时折叠和不是常数（反例）", max(vals2) - min(vals2) > 1e-6, str([round(v, 4) for v in vals2]))
area = simpson(lambda f: Htrap(f, x3), -x3, x3, 2000)
check("面积 ∫|H|df = 2/T_s", abs(area - 2.0) < 1e-9, "%.9f" % area)
check("η = (1/T_s)/(3/(4T_s)) = 4/3", abs((1 / Ts) / x3 - 4 / 3) < 1e-12)

# ---------------- 十：双相关器接收机 ----------------
print("十、双相关器接收机（d = 1，N₀ = 1）")
d2, N0 = 1.0, 1.0
sig = math.sqrt(2 * N0 * d2)


def pe_formula(p, V):
    return p / 2 * math.erfc((d2 + V) / (2 * math.sqrt(d2) * math.sqrt(N0))) + (1 - p) / 2 * math.erfc((d2 - V) / (2 * math.sqrt(d2) * math.sqrt(N0)))


for p in (0.5, 0.7):
    Vo = N0 * math.log(p / (1 - p))
    T_ = 400000
    e = 0
    for _ in range(T_):
        if random.random() < p:
            r = -d2 + random.gauss(0, sig)
            e += r > Vo
        else:
            r = d2 + random.gauss(0, sig)
            e += r < Vo
    check("p=%.1f：最佳门限 %.4f，P_e 公式 %.4f vs 蒙特卡洛 %.4f" % (p, Vo, pe_formula(p, Vo), e / T_),
          abs(e / T_ - pe_formula(p, Vo)) < 0.005)
    if p == 0.5:
        check("p=1/2：V_th=0，P_e = ½erfc(d/(2√N₀))", abs(Vo) < 1e-12 and abs(pe_formula(0.5, 0) - 0.5 * math.erfc(0.5)) < 1e-12,
              "%.5f" % pe_formula(0.5, 0))
    else:
        f1 = math.exp(-((Vo + d2) ** 2) / (4 * N0 * d2))
        f2 = math.exp(-((Vo - d2) ** 2) / (4 * N0 * d2))
        check("p=0.7：门限处 p·f(r|s₁) = (1−p)·f(r|s₂)", abs(p * f1 - (1 - p) * f2) < 1e-9, "%.5f vs %.5f" % (p * f1, (1 - p) * f2))
        check("p=0.7：最佳门限的 P_e 低于门限 0", pe_formula(0.7, Vo) < pe_formula(0.7, 0.0),
              "%.5f < %.5f" % (pe_formula(0.7, Vo), pe_formula(0.7, 0.0)))

print()
if FAIL:
    print("失败 %d 项：%s" % (len(FAIL), "、".join(FAIL)))
    raise SystemExit(1)
print("全部通过")
