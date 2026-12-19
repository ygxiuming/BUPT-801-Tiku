#!/usr/bin/env python3
"""2002 年数值/代数独立复核（参照 verify_2003.py 思路，无第三方依赖）。

覆盖：一-01 二进制熵（等概 = 1 bit、不等概 < 1 bit）、一-05 奈奎斯特速率与 32 进制频带利用率、
二 四字母熵（闭式 vs 直接求和 vs 哈夫曼平均码长）与信息速率、
三 延迟相加系统功率/功率谱（|H|² 积分 = P_Y）、限带白噪声自相关（数值积分 vs 闭式、奈氏点为零、
   协方差矩阵 = 对角阵 → 两两独立）、
五 PCM→16PAM 速率链、B 点 sinc² 谱零点、α=1 根升余弦带宽与频带利用率、成形后谱带限、
六 三电平判决：erfc/Q 互证 + 蒙特卡洛（各条件错判概率与平均）、门限 ±1 处两似然相等、
七 BPSK：E_b 与 ρ 数值积分、匹配滤波噪声方差（二重积分）、Pe = ½erfc(√(Eb/N0)) = Q(√(2Eb/N0)) + 蒙特卡洛、
八 QPSK 速率/带宽（2PSK 需 α=0 不可行、QPSK α=1 恰 2 MHz）、A/B/C/D 各点谱零点与带限、超外差中频与镜像、
九 香农容量（闭式 vs 数值积分对照的恒等变形）、带宽 ×10 保持容量的功率（闭式 vs 二分求根）与 dB 变化。
运行：python3 tools/verify_2002.py
"""
import math
import random

fails = 0


def ok(cond, msg):
    global fails
    print(('  ✓ ' if cond else '  ✗ ') + msg)
    if not cond:
        fails += 1


def close(a, b, tol=1e-9):
    return abs(a - b) <= tol * max(1.0, abs(a), abs(b))


def Q(x):
    return 0.5 * math.erfc(x / math.sqrt(2.0))


def simpson(fn, a, b, n=4000):
    """复合辛普森积分（n 取偶数）"""
    if n % 2:
        n += 1
    h = (b - a) / n
    s = fn(a) + fn(b) + 4 * sum(fn(a + (2 * i + 1) * h) for i in range(n // 2)) \
        + 2 * sum(fn(a + 2 * i * h) for i in range(1, n // 2))
    return s * h / 3


def H2(ps):
    return -sum(p * math.log2(p) for p in ps if p > 0)


print('== 一-01 二进制熵 ==')
ok(close(H2([0.5, 0.5]), 1.0), '等概 H = 1 bit/符号')
ok(H2([0.25, 0.75]) < 1.0 and close(H2([0.25, 0.75]), 0.8112781244591328, 1e-9),
   'p=1/4 时 H ≈ 0.8113 bit < 1 bit')

print('== 一-05 32 进制 PAM ==')
W, M = 1000.0, 32
Rs = 2 * W
eta = Rs * math.log2(M) / W
ok(Rs == 2000, 'Rs_max = 2W = 2000 Baud')
ok(close(eta, 10.0) and close(eta, 2 * math.log2(M)), 'η = 2log2(32) = 10 bps/Hz')

print('== 二 四字母熵与信息速率 ==')
P = [1 / 8, 1 / 4, 1 / 2, 1 / 8]
H = H2(P)
Tb = 0.5e-3
Rs = 1 / (2 * Tb)
ok(close(H, 1.75), 'H(X) = 1.75 比特/字母（直接求和）')
# 哈夫曼：P_C 单独一位，其余按合并顺序 C | (B | (A D)) → 码长 1,2,3,3
Lh = 0.5 * 1 + 0.25 * 2 + 0.125 * 3 + 0.125 * 3
ok(close(Lh, H), '哈夫曼平均码长 = 1.75 位 = H（定长 2 位编码效率 87.5%）')
ok(close(H * Rs, 1750.0), 'R_b = 1.75 × 1000 = 1750 bps = 1.75 kbps')

print('== 三 延迟相加系统 ==')
# 取一个具体的 R_X(τ)：低通限带白噪声 N0/2、带宽 fm → R(τ) = N0·fm·sinc(2 fm τ)
N0, fm, T = 2.0, 1000.0, 0.00037   # T = 0.37 ms，避免取在零点上


def sinc(x):
    return 1.0 if x == 0 else math.sin(math.pi * x) / (math.pi * x)


def R(tau):
    return N0 * fm * sinc(2 * fm * tau)


PX = R(0.0)
PY_formula = 2 * R(0.0) + 2 * R(T)
# 功率谱积分：P_Y(f) = 4 P_X(f) cos²(πfT)，P_X(f) = N0/2（|f| ≤ fm）
PY_int = simpson(lambda f: 4 * (N0 / 2) * math.cos(math.pi * f * T) ** 2 if abs(f) <= fm else 0.0, -fm, fm)
ok(close(PY_formula, PY_int, 1e-6), '∫P_Y(f)df = 2R(0)+2R(T) = %.6f' % PY_formula)
ok(close(simpson(lambda f: (N0 / 2) if abs(f) <= fm else 0.0, -fm, fm), PX, 1e-9), '∫P_X(f)df = R(0)（校验用例自洽）')
# 自相关：数值积分 vs 闭式（取几个非零点）
worst = max(abs(simpson(lambda f: (N0 / 2) * math.cos(2 * math.pi * f * tau) if abs(f) <= fm else 0.0, -fm, fm, 20000)
                 - R(tau)) for tau in (0.0001, 0.00013, 0.00023))
ok(worst < 1e-3 * PX, '限带白噪声 R(τ) 数值积分 = N0·fm·sinc(2fmτ)（最大偏差 %.2e）' % worst)
Ts = 1 / (2 * fm)
ok(all(abs(R(k * Ts)) < 1e-9 for k in range(1, 8)), '奈氏速率抽样：R(k/2fm) = 0（k≠0）')
# 两两独立：5 个样值的协方差矩阵 = 对角阵
n = 5
cov = [[R((i - j) * Ts) for j in range(n)] for i in range(n)]
offdiag = max(abs(cov[i][j]) for i in range(n) for j in range(n) if i != j)
ok(offdiag < 1e-9 and all(close(cov[i][i], PX) for i in range(n)), '5 个奈氏样值的协方差矩阵为对角阵 → 高斯 → 两两独立')

print('== 五 PCM → 16PAM → α=1 根升余弦 ==')
fm6, nbit, Mb = 4000.0, 8, 16
fs = 2 * fm6
Rb = fs * nbit
Rs5 = Rb / math.log2(Mb)
BN = (1 + 1) * Rs5 / 2
ok(Rb == 64000, 'R_b = 8k × 8 = 64 kbps')
ok(Rs5 == 16000, 'R_s = 64k / 4 = 16 kBaud')
ok(BN == 16000, 'α=1：基带带宽 (1+α)Rs/2 = 16 kHz')
ok(close(Rb / BN, 4.0), '频带利用率 64k/16k = 4 bps/Hz')


def PB(f):            # B 点：矩形脉冲（宽 Ts）双极性序列功率谱 ∝ sinc²(fTs)
    return sinc(f / Rs5) ** 2


ok(all(PB(k * Rs5) < 1e-18 for k in (1, 2, 3)) and close(PB(8000.0), (2 / math.pi) ** 2, 1e-6),
   'B 点谱：零点 ±16n kHz，±8 kHz 处 = (2/π)²')
# C 点：根升余弦 |H(f)|² = 升余弦 H_RC(f)，α=1：|f|≤(1-α)fN 平坦；其余 cos² 滚降到 (1+α)fN
fN = Rs5 / 2


def HRC(f):
    f = abs(f)
    if f >= (1 + 1) * fN:
        return 0.0
    if f <= 0.0:
        return 1.0
    return 0.5 * (1 + math.cos(math.pi * (f - 0.0) / (2 * 1 * fN)))   # α=1：(1-α)fN = 0


ok(HRC(16000.0) == 0.0 and close(HRC(8000.0), 0.5) and HRC(20000.0) == 0.0,
   'α=1 升余弦：8 kHz 处半幅度、16 kHz 处为 0 → C 点谱带限 ±16 kHz')
ok(close(fN, 8000.0), '等效理想低通截止 f_N = Rs/2 = 8 kHz')

print('== 六 三电平最佳判决 ==')
e = math.erfc(1 / math.sqrt(2))
ok(close(e, 2 * Q(1)), 'erfc(1/√2) = 2Q(1) ≈ %.6f' % e)
ok(close(0.5 * e, 0.15865525393145707, 1e-9), 'P(e|s1) = P(e|s3) = ½erfc(1/√2) ≈ 0.1587')
Pe = (1 / 3) * (0.5 * e + e + 0.5 * e)
ok(close(Pe, 2 * e / 3) and close(Pe, 0.2115403390886094, 1e-9), 'P_e = (2/3)erfc(1/√2) ≈ 0.2115')
g = lambda y, m: math.exp(-(y - m) ** 2 / 2) / math.sqrt(2 * math.pi)   # σ²=1
ok(close(g(-1, -2), g(-1, 0), 1e-12) and close(g(1, 0), g(1, 2), 1e-12), '门限 -1、+1 处相邻两似然函数相等')
# 蒙特卡洛：数值积分各条件错判概率（独立于 erfc）
p1 = simpson(lambda y: g(y, -2), -1, 12, 20000)
p2 = 2 * simpson(lambda y: g(y, 0), 1, 12, 20000)
ok(close(p1, 0.5 * e, 1e-6) and close(p2, e, 1e-6), '数值积分尾概率 = erfc 表达式')
random.seed(2002)
N = 400000
err = [0, 0, 0]
cnt = 0
for _ in range(N):
    i = random.randrange(3)
    y = (-2, 0, 2)[i] + random.gauss(0, 1)
    cnt += 1
    d = 0 if y < -1 else (1 if y < 1 else 2)
    if d != i:
        err[i] += 1
mc = (err[0] + err[1] + err[2]) / N
ok(abs(err[0] / (N / 3) - 0.5 * e) < 0.004 and abs(err[1] / (N / 3) - e) < 0.004 and abs(mc - Pe) < 0.004,
   '蒙特卡洛 P(e|s1)=%.4f P(e|s2)=%.4f P_e=%.4f（闭式 %.4f/%.4f/%.4f）' % (err[0] / (N / 3), err[1] / (N / 3), mc, 0.5 * e, e, Pe))

print('== 七 BPSK 匹配滤波最佳接收 ==')
A, Tb7, fc = 3.0, 10.0, 20.0          # Tb=10, fc=20 → 一个比特 200 个载波周期
Eb_num = simpson(lambda t: (A * math.cos(2 * math.pi * fc * t)) ** 2, 0, Tb7, 20000)
Eb = A * A * Tb7 / 2
ok(close(Eb_num, Eb, 1e-5), 'E_b = ∫s1² dt = A²Tb/2（数值积分 %.6f vs 闭式 %.6f）' % (Eb_num, Eb))
cross = simpson(lambda t: A * math.cos(2 * math.pi * fc * t) * (-A * math.cos(2 * math.pi * fc * t)), 0, Tb7, 20000)
ok(close(cross / Eb, -1.0, 1e-5), 'ρ = ∫s1s2 dt / E = -1')
# 噪声方差：从白噪声的离散表示出发（独立于 ∫∫R·δ 的推导）——步长 Δt 的样点 n_k ~ N(0, N0/(2Δt))，
# Z = Δt·Σ n_k s1(t_k)，则 D[Z] = Δt²·N0/(2Δt)·Σ s1² = (N0/2)·Σ s1²Δt → (N0/2)E_b；再用小规模蒙特卡洛实测样本方差
N07 = 40.0                             # Eb/N0 = 45/40 = 1.125 → Pe ≈ 0.06，蒙特卡洛有区分力
nT = 2000                              # 每个载波周期 100 点
dt = Tb7 / nT
ss = [(A * math.cos(2 * math.pi * fc * (k + 0.5) * dt)) ** 2 for k in range(nT)]
dz_an = N07 / (2 * dt) * dt * dt * sum(ss)      # 独立样点方差 × (Δt·s_k)² 之和
ok(close(dz_an, N07 * Eb / 2, 1e-5), 'D[Z] = (N0/2)E_b：离散白噪声表示 %.5f vs 闭式 %.5f' % (dz_an, N07 * Eb / 2))
random.seed(2002)
sv = [A * math.cos(2 * math.pi * fc * (k + 0.5) * dt) for k in range(nT)]   # s1(t_k) 样点向量
var_n = N07 / (2 * dt)
reps, acc = 6000, 0.0
for _ in range(reps):
    z = dt * sum(random.gauss(0, math.sqrt(var_n)) * sv[k] for k in range(nT))
    acc += z * z
dz_mc = acc / reps
ok(abs(dz_mc - N07 * Eb / 2) < 0.05 * N07 * Eb / 2, '蒙特卡洛 Z 的样本方差 %.4f（闭式 %.4f）' % (dz_mc, N07 * Eb / 2))
ok(close(1 / math.sqrt(math.pi * N07 * Eb), 1 / math.sqrt(2 * math.pi * (N07 * Eb / 2))),
   'p1(y) 系数 1/√(πN0Eb) = 1/√(2πσ²)，σ² = N0Eb/2')
Pe7 = 0.5 * math.erfc(math.sqrt(Eb / N07))
ok(close(Pe7, Q(math.sqrt(2 * Eb / N07)), 1e-12), 'P_e = ½erfc(√(Eb/N0)) = Q(√(2Eb/N0)) ≈ %.6f' % Pe7)
# 蒙特卡洛：发 s1/s2 等概，y = ±Eb + Z，Z ~ N(0, N0Eb/2)，y>0 判 s1
random.seed(9)
tot = 300000
err7 = 0
for _ in range(tot):
    tx = random.random() < 0.5                 # True: 发 s1
    y = (Eb if tx else -Eb) + random.gauss(0, math.sqrt(N07 * Eb / 2))
    if (y > 0) != tx:
        err7 += 1
ok(abs(err7 / tot - Pe7) < 0.004, '蒙特卡洛 P_e = %.4f（闭式 %.4f）' % (err7 / tot, Pe7))

print('== 八 QPSK 收发信机 ==')
Rb8, fc8, Bc = 2e6, 800e6, 2e6
for M8 in (2, 4, 8):
    Rs8 = Rb8 / math.log2(M8)
    a_need = Bc / Rs8 - 1
    print('     M=%d: Rs=%.3g MBaud, 需 α=%.2f' % (M8, Rs8 / 1e6, a_need))
Rs8 = Rb8 / 2
ok(close(Rs8, 1e6), 'QPSK：Rs = 2Mbps/2 = 1 MBaud')
ok(close((1 + 1) * Rs8, 2e6), 'α=1：带通带宽 (1+α)Rs = 2 MHz = 800±1 MHz')
ok(close(Rb8 / 2e6, 1.0), '频带利用率 2Mbps/2MHz = 1 bps/Hz')
ok(close(Bc / (Rb8 / math.log2(2)) - 1, 0.0), '2PSK 需 α = B/Rs − 1 = 0（理想矩形，不可实现）')
# A 点：2 Mbps 双极性 NRZ，Ts = 0.5 μs：零点 2n MHz；B 点 1 MBaud：零点 n MHz
ok(all(sinc(k * 2e6 / 2e6) ** 2 < 1e-18 for k in (1, 2, 3)), 'A 点谱零点 ±2n MHz')
ok(all(sinc(k * 1e6 / 1e6) ** 2 < 1e-18 for k in (1, 2, 3)), 'B 点谱零点 ±n MHz')
ok(close((1 + 1) * Rs8 / 2, 1e6), 'C 点：α=1 根升余弦成形后带限 ±1 MHz')
ok(close(870e6 - fc8, 70e6) and close(fc8 + 2 * 70e6, 940e6), '超外差：870−800 = 70 MHz 中频，镜像 940 MHz')
ok(close(fc8 + 1e6, 801e6) and close(fc8 - 1e6, 799e6), 'D/E 点：已调谱位于 799～801 MHz')

print('== 九 香农容量与带宽—功率交换 ==')
N09, B9, S9 = 1e-6, 3000.0, 9.0
C = B9 * math.log2(1 + S9 / (N09 * B9))
ok(close(S9 / (N09 * B9), 3000.0), '信噪比 S/(N0B) = 9/(3×10⁻³) = 3000')
ok(close(C, 34654.4, 1e-4) and abs(C - 34.7e3) < 0.05e3, 'C = 3000·log2(3001) ≈ %.1f bps ≈ 34.7 kbps' % C)
B9n = 10 * B9
S2 = 10 * N09 * B9 * ((1 + S9 / (N09 * B9)) ** 0.1 - 1)
ok(close(S2, 0.0368070, 1e-5), 'S′ = 10N0B[(1+S/N0B)^{1/10}−1] ≈ %.5f W' % S2)
# 二分求根：10B·log2(1 + x/(10N0B)) = C
lo, hi = 0.0, S9
for _ in range(200):
    mid = 0.5 * (lo + hi)
    if B9n * math.log2(1 + mid / (N09 * B9n)) < C:
        lo = mid
    else:
        hi = mid
ok(close(0.5 * (lo + hi), S2, 1e-9), '二分求根得到的 S′ 与闭式一致（容量不变）')
ok(close(B9n * math.log2(1 + S2 / (N09 * B9n)), C, 1e-9), '新带宽下 C′ = C')
dB = 10 * math.log10(S2 / S9)
ok(abs(dB + 23.88) < 0.02, '10lg(S′/S) = %.2f dB（降低 23.9 dB，功率约为原来的 1/%.0f）' % (dB, S9 / S2))

print()
if fails:
    print('2002 复核失败 %d 项' % fails)
    raise SystemExit(1)
print('2002 全部复核通过')
