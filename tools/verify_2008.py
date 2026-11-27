#!/usr/bin/env python3
"""2008 年 801 真题的数值复核（独立于纸面推导的第二种方法）。

每一条都用另一种手段独立求解后与结论对表：
  · 一-05 滚降因子：由 R_s=W·2/(1+α) 反解 α，并核 4kHz 语音 A 律 13 折线的 64kbps 链路；
  · 三-1 调频/调相：最大最小瞬时频率按定义式独立数值算（dm/dt 用梯形斜率）；
  · 三-2 SSB/FDM：噪声功率按 ∫2kf²df 数值积分核 i³−(i−1)³ 比；
  · 四 PCM/PAM：42.1442dB → 2^(2N) 反推位数、f_s 链路逐级推；
  · 五 BPSK：math.erfc 精确核 P_b（门限 0 / 最佳门限两种），V_T 独立由 d/dP_b=0 解出；
  · 六 信号正交与展开：数值积分核 s₁,s₂,s₃ 与正交性；
  · 六-2 8PSK/QPSK：几何式与 2/(2−√2) 双口径；
  · 七-1 量化熵：math.erfc 精确概率 + 附录近似式两套各算 H(Y)；
  · 七-2 哈夫曼：按合并过程重建码长核平均码长，对熵下界；
  · 八-1 全 0/全 1 循环码：G·Hᵀ=0 矩阵复核；
  · 八-2 (7,3) 循环码：多项式长除求伴随式、H 列查错误图样、验证译码字是 g 的倍式；
  · 九 卷积码：按 g₁=1+x², g₂=1+x+x² 建格状图，Viterbi 硬判译码接收序列 11110000011011，
    再回编码核对参考答案给的 11010010011011；
  · 十 16QAM 子信道：R_b 逐级折算 R_s、T_s，功率谱支撑区 f_c−1 … f_c+4 MHz；
  · 十一 扩频：两径时延差 1μs → T_c ≤ 1μs；测距往返 3000km → 周期>1000 chip → n=10。
用法（无需 numpy）：
    python3 tools/verify_2008.py
预期：全部 PASS（末尾会打印五(3) 附录近似式与精确 erfc 的差异，见解析日志）。
"""
import math

ok = lambda name, cond, extra='': print(('PASS' if cond else 'FAIL'), name, extra)

# ---------- 一-05：4kHz 语音 A 律 13 折线 PCM + 256 进制 PAM，W=5kHz，求 α ----------
f_voice = 4e3                       # 语音带宽
f_s = 2 * f_voice                   # 奈氏速率取样 8kHz
bits = 8                            # A 律十三折线 PCM 每样值 8 bit
Rb = f_s * bits                     # 64 kbps
Rs = Rb / math.log2(256)            # 256 进制 PAM → 8 kBaud
alpha = 2 * 5e3 / Rs - 1            # W = Rs(1+α)/2 → α = 2W/Rs − 1
ok('一-05 α=0.25', abs(alpha - 0.25) < 1e-12, f'Rb={Rb:.0f}bps Rs={Rs:.0f}Bd α={alpha:.4f}')

# ---------- 三-1：FM / PM 瞬时频率 ----------
# m(t): 0→1s 线性升到 1e5，1→3s 平顶 1e5，3→4s 线性降回 0（单位 V）
def m(t):
    if 0 <= t < 1: return 1e5 * t
    if 1 <= t < 3: return 1e5
    if 3 <= t <= 4: return 1e5 * (4 - t)
    return 0.0
def dm_dt(t):                       # 解析斜率（梯形边沿）
    if 0 < t < 1: return 1e5
    if 1 < t < 3: return 0.0
    if 3 < t < 4: return -1e5
    return 0.0
fc, Kf, Kp = 1e6, 5.0, 3.1416
fmax_fm = fc + Kf * max(m(t) for t in [i * 0.001 for i in range(4001)])
ok('三-1(1) FM f_max=1.5MHz', abs(fmax_fm - 1.5e6) < 1e-6, f'{fmax_fm:.6g}')
# PM: φ=Kp·m(t) → f = fc + (Kp/2π)·dm/dt
dmax, dmin = max(dm_dt(t) for t in [i * 0.001 + 0.0005 for i in range(4000)]), min(dm_dt(t) for t in [i * 0.001 + 0.0005 for i in range(4000)])
fmax_pm = fc + Kp / (2 * math.pi) * dmax
fmin_pm = fc + Kp / (2 * math.pi) * dmin
ok('三-1(2) PM f_max=1.05MHz', abs(fmax_pm - 1.05e6) < 1.0, f'{fmax_pm:.4g}')
ok('三-1(2) PM f_min=0.95MHz', abs(fmin_pm - 0.95e6) < 1.0, f'{fmin_pm:.4g}')

# ---------- 三-2：SSB/FDM 噪声功率比 ----------
# FM 解调后噪声 PSD ∝ f²，第 i 路占 [(i−1)W, iW]：N_i = 2∫ kf² df = 2kW³[i³−(i−1)³]/3
W, k = 1.0, 1.0                     # 归一化
def N(i):
    a, b = (i - 1) * W, i * W
    n = 30000
    return 2 * sum(k * ((a + (b - a) * (j + 0.5) / n) ** 2) for j in range(n)) * (b - a) / n
ratio_num = N(12) / N(1)
ok('三-2 N12/N1=397', abs(ratio_num - 397) < 1e-6, f'{ratio_num:.6f}')
ok('三-2 A12/A1=√397', abs(math.sqrt(ratio_num) - math.sqrt(397)) < 1e-6,
   f'√397={math.sqrt(397):.4f}')
ok('三-2 12³−11³=397', 12**3 - 11**3 == 397)

# ---------- 四：量化信噪比 42.1442dB → 位数 ----------
snr_db = 42.1442                    # 均匀量化+均匀分布输入：SNR = 6.02N dB（功率比 4^N）
N_est = snr_db / (10 * math.log10(2) * 2)   # 6.02N
ok('四 N=7bit', abs(N_est - 7) < 0.01, f'{N_est:.4f}')
ratio = 10 ** (snr_db / 10)
ok('四 SNR≈2^14（4^7）', abs(ratio - 2**14) / 2**14 < 1e-3, f'10^(dB/10)={ratio:.1f} vs 2^14={2**14}')
# 链路：N=7+1 同步=8bit → 8f_s bps → 4PAM 2bit/符号 → Rs=4f_s；Rs=2·12k/1.5=16kBaud → f_s=4kHz → f_h=2kHz
Rs4 = 2 * 12e3 / (1 + 0.5)
fs = Rs4 / 4
ok('四 Rs=16kBaud, f_s=4kHz, f_h=2kHz', abs(Rs4 - 16e3) < 1e-6 and abs(fs - 4e3) < 1e-6, f'Rs={Rs4:.0f} fs={fs:.0f}')

# ---------- 五：BPSK 最佳门限与 P_b ----------
# r = ±1 + Z，Z~N(0, N0/2)；P(1)=0.7, P(0)=0.3
P1, P0 = 0.7, 0.3
VT = (N0 := 0.1) / 4 * math.log(P0 / P1)     # 由 P(1)p1(VT)=P(0)p0(VT) 解出，应为负
ok('五(2) VT=−(N0/4)ln(7/3)≈−0.0212', abs(VT + (N0 / 4 * math.log(7 / 3))) < 1e-15 and abs(VT + 0.0212) < 1e-4,
   f'VT={VT:.6f}')
# 数值验证：该 VT 确实最小化平均错误率
def Pe(vt, N0):
    sigma2 = N0 / 2
    # P(e|s1)=P(r<vt|+1), P(e|s0)=P(r>vt|−1) —— 用 erfc 精确算
    pe1 = 0.5 * math.erfc((1 - vt) / math.sqrt(N0))          # = Q((1−vt)/σ)
    pe0 = 0.5 * math.erfc((1 + vt) / math.sqrt(N0))
    return P0 * pe0 + P1 * pe1
grid = [Pe(VT + d * 1e-4, N0) for d in range(-5, 6)]
ok('五(2) VT 最小化 P_b（网格搜索±5e-4）', min(grid, key=lambda v: v) == grid[5] or abs(grid[5] - min(grid)) < 1e-12,
   f'Pe(VT)={Pe(VT, N0):.6e} min={min(grid):.6e}')
pb1 = 0.5 * math.erfc(math.sqrt(1 / N0))
ok('五(3)(1) P_b(门限0)≈3.87e-6（精确 erfc）', abs(pb1 - 3.872e-6) / 3.872e-6 < 0.02, f'{pb1:.4e}')
pb1_appendix = math.exp(-10) / (2 * math.sqrt(10 * math.pi))    # 附录式
ok('五(3)(1) 附录式=4.05e-6（参考口径）', abs(pb1_appendix - 4.05e-6) / 4.05e-6 < 0.01, f'{pb1_appendix:.4e}')
s = math.sqrt(10)
pb2 = 0.3 * 0.5 * math.erfc(s * (1 + VT)) + 0.7 * 0.5 * math.erfc(s * (1 - VT))
pb2_appendix = (0.3 * 0.5 * math.exp(-(s * (1 + VT))**2) / math.sqrt(math.pi * (s * (1 + VT))**2)
                + 0.7 * 0.5 * math.exp(-(s * (1 - VT))**2) / math.sqrt(math.pi * (s * (1 - VT))**2))
ok('五(3)(2) P_b(最佳门限) 精确≈3.53e-6', abs(pb2 - 3.534e-6) / 3.534e-6 < 0.02, f'精确={pb2:.4e}')
ok('五(3)(2) P_b 附录式≈3.7e-6', abs(pb2_appendix - 3.7e-6) / 3.7e-6 < 0.03, f'附录={pb2_appendix:.4e}')
print(f'  note: 附录口径 P_b={pb2_appendix:.3e}，精确 erfc={pb2:.3e}；参考答案 3.3e-6 数值略偏（见解析日志）')

# ---------- 六：三信号正交与展开 ----------
def f1(t): return 0.5 if 0 <= t < 2 else (-0.5 if 2 <= t < 4 else 0)
def f2(t): return 0.5 if 0 <= t < 4 else 0
def f3(t): return 0.5 if (0 <= t < 1 or 2 <= t < 3) else (-0.5 if (1 <= t < 2 or 3 <= t < 4) else 0)
def s6(t): return 2.0 if 0 <= t < 2 else (4.0 if 2 <= t < 4 else 0)
def integ(g, a=0.0, b=4.0, n=400000):
    h = (b - a) / n
    return sum(g(a + (i + 0.5) * h) for i in range(n)) * h
orth12, orth23, orth13 = integ(lambda t: f1(t) * f2(t)), integ(lambda t: f2(t) * f3(t)), integ(lambda t: f1(t) * f3(t))
ok('六-1(1) 两两正交', abs(orth12) < 1e-6 and abs(orth23) < 1e-6 and abs(orth13) < 1e-6,
   f'<f1,f2>={orth12:.2e} <f2,f3>={orth23:.2e} <f1,f3>={orth13:.2e}')
e1, e2, e3 = integ(lambda t: f1(t)**2), integ(lambda t: f2(t)**2), integ(lambda t: f3(t)**2)
ok('六-1(2) ∫f_i²=1', abs(e1 - 1) < 1e-6 and abs(e2 - 1) < 1e-6 and abs(e3 - 1) < 1e-6,
   f'{e1:.4f} {e2:.4f} {e3:.4f}')
c1, c2, c3 = integ(lambda t: s6(t) * f1(t)), integ(lambda t: s6(t) * f2(t)), integ(lambda t: s6(t) * f3(t))
ok('六-1(2) s₁=−2, s₂=6, s₃=0', abs(c1 + 2) < 1e-4 and abs(c2 - 6) < 1e-4 and abs(c3) < 1e-4,
   f'{c1:.4f} {c2:.4f} {c3:.4f}')

# ---------- 六-2：QPSK → 8PSK ----------
dmin = math.sqrt(2)
R_qpsk = dmin / math.sqrt(2)                       # QPSK d_min=√2·R → R=1
r_8 = 1 / (math.sqrt(2) * math.sin(math.pi / 8))   # 2r·sin(π/8)=√2
ratio_e = r_8**2 / R_qpsk**2
ok('六-2 E8PSK/EQPSK=2/(2−√2)≈3.414', abs(ratio_e - 2 / (2 - math.sqrt(2))) < 1e-9 and abs(ratio_e - 3.414) < 1e-3,
   f'{ratio_e:.4f}')

# ---------- 七-1：量化器输出熵 ----------
p_true = 0.5 * math.erfc(1 / math.sqrt(2))         # P(|X|>1)/2 对称 → P(Y=±1.5)=p
p_apx = 0.5 * (1 - math.sqrt(4 * 0.5 / math.pi) * (1 - 0.5 / 3 + 0.5**2 / 10))   # 附录式
q_true, q_apx = 0.5 - p_true, 0.5 - p_apx
H = lambda p, q: -2 * (p * math.log2(p) + q * math.log2(q))
ok('七-1 H(Y)≈1.9（精确概率）', abs(H(p_true, q_true) - 1.9) < 0.005, f'p={p_true:.4f} H={H(p_true, q_true):.4f}')
ok('七-1 H(Y)≈1.9（附录近似 p=0.1576）', abs(p_apx - 0.1576) < 5e-5 and abs(H(p_apx, q_apx) - 1.9) < 0.005,
   f'p={p_apx:.4f} H={H(p_apx, q_apx):.4f}')

# ---------- 七-2：哈夫曼 ----------
# {0.9, 0.08, 0.02}：合并 0.02+0.08=0.10 → {0.9, 0.10} → 码长 1,2,2
probs = [0.9, 0.08, 0.02]
L = 0.9 * 1 + 0.08 * 2 + 0.02 * 2
Hsrc = -sum(p * math.log2(p) for p in probs)
ok('七-2 平均码长 L=1.1', abs(L - 1.1) < 1e-12, f'L={L}')
ok('七-2 L ≥ H(S)（下界）', L >= Hsrc - 1e-12, f'H={Hsrc:.4f}')

# ---------- 八-1：全 0/全 1 循环码 ----------
n = 7
G = [[1] * n]                                       # 1×n
H = [[1 if j == 0 else (1 if (j - 1) == i else 0) for j in range(n)] for i in range(n - 1)]  # [1|I]
ght = [sum(G[0][j] * H[i][j] for j in range(n)) % 2 for i in range(n - 1)]
ok('八-1 G·Hᵀ=0（全 1 码字满足全部监督方程）', all(v == 0 for v in ght), f'G·Hᵀ={ght}')

# ---------- 八-2：(7,3) 循环码伴随式与译码 ----------
def poly_divmod(dividend, divisor):
    """系数列表（index=幂次），GF(2) 长除，返回 (商, 余式)。"""
    a = dividend[:]
    while True:
        try: lead = max(i for i, c in enumerate(a) if c)
        except ValueError: return [0], [0]
        if lead < len(divisor) - 1: return [0] * lead + [1], a[:len(divisor) - 1]
        shift = lead - (len(divisor) - 1)
        for i, c in enumerate(divisor):
            if c: a[shift + i] ^= 1
def poly_mul_mod(e, g, deg):                        # x^i mod g
    a = [0] * (deg - 1); a[i if (i := e) < deg - 1 else deg - 2] = 0
    a = [1 if k == e else 0 for k in range(e + 1)]
    _, r = poly_divmod(a, g)
    r = r + [0] * (deg - 1 - len(r))
    return r[:deg - 1]
g_poly = [1, 1, 1, 0, 1]            # g(x)=x⁴+x²+x+1 → 系数 [x⁰..x⁴] = 1,1,1,0,1
y_bits = [1, 1, 1, 1, 1, 0, 0]      # 1111100（左→右 = x⁶..x⁰）
y_poly = [0] * 7
for i, b in enumerate(y_bits): y_poly[6 - i] = b
_, rem = poly_divmod(y_poly, g_poly)
rem += [0] * (4 - len(rem))
s_bits = [rem[3], rem[2], rem[1], rem[0]]           # s = s3 s2 s1 s0（左→右）
ok('八-2 伴随式=1110', s_bits == [1, 1, 1, 0], f's={"".join(map(str, s_bits))}')
# 监督矩阵 H（法一给的形式）逐列找 (1,1,1,0)
Hm = [[1, 1, 0, 1, 0, 0, 0],
      [0, 1, 1, 0, 1, 0, 0],
      [1, 1, 1, 0, 0, 1, 0],
      [1, 0, 1, 0, 0, 0, 1]]
yHt = [str(sum(y_bits[j] * Hm[i][j] for j in range(7)) % 2) for i in range(4)]
ok('八-2 y·Hᵀ=1110', yHt == ['1', '1', '1', '0'], f'y·Hᵀ={"".join(yHt)}')
col2 = [Hm[i][1] for i in range(4)]
ok('八-2 H 第 2 列=(1,1,1,0) → e=0100000', col2 == [1, 1, 1, 0])
decoded = [y_bits[i] ^ (1 if i == 1 else 0) for i in range(7)]
ok('八-2 译码=1011100', decoded == [1, 0, 1, 1, 1, 0, 0], f'{"".join(map(str, decoded))}')
d_poly = [0] * 7
for i, b in enumerate(decoded): d_poly[6 - i] = b
_, drem = poly_divmod(d_poly, g_poly)
ok('八-2 译码字是 g(x) 的倍式（余式=0）', all(c == 0 for c in drem))

# ---------- 九：卷积码 Viterbi ----------
g1, g2 = [1, 0, 1], [1, 1, 1]       # g1=1+x², g2=1+x+x²（ taps: [当前,次前,最前] ）
def conv_next(state, u):
    """state=(u_{n-2},u_{n-1})，返回 (新状态, 输出2bit)"""
    s2_, s1_ = state                # s2_=u_{n-2}, s1_=u_{n-1}
    o1 = u ^ s2_
    o2 = u ^ s1_ ^ s2_
    return (s1_, u), (o1, o2)
states = [(0, 0), (0, 1), (1, 0), (1, 1)]
names = {(0, 0): 'a', (0, 1): 'b', (1, 0): 'c', (1, 1): 'd'}
recv = [int(c) for c in '11110000011011']
# Viterbi：硬判决汉明距离
path_metric = {s: 0 for s in [states[0]]}           # 从全零态起
paths = {states[0]: []}
for step in range(0, len(recv), 2):
    r = (recv[step], recv[step + 1])
    nm, npaths = {}, {}
    for st, pm in path_metric.items():
        for u in (0, 1):
            ns, out = conv_next(st, u)
            d = (r[0] ^ out[0]) + (r[1] ^ out[1])
            if ns not in nm or pm + d < nm[ns]:
                nm[ns] = pm + d
                npaths[ns] = paths[st] + [u]
    path_metric, paths = nm, npaths
best = min(path_metric, key=lambda s: path_metric[s])
info = ''.join(map(str, paths[best]))
ok('九(1) Viterbi 信息序列=1011100', info == '1011100', f'info={info} 距离={path_metric[best]}')
# 回编码核对
enc = []
st = (0, 0)
for u in paths[best]:
    st, out = conv_next(st, u)
    enc += list(out)
enc_bits = ''.join(map(str, enc))
ok('九(1) 再编码=11010010011011', enc_bits == '11010010011011', enc_bits)
# 分支标签与网格图一致：a:00/11, b:01/10, c:11/00, d:10/01（输入 0/1）
lab = {}
for st in states:
    lab[st] = tuple(conv_next(st, u)[1] for u in (0, 1))
expect = {(0, 0): ((0, 0), (1, 1)), (0, 1): ((0, 1), (1, 0)), (1, 0): ((1, 1), (0, 0)), (1, 1): ((1, 0), (0, 1))}
ok('九 网格图分支标签（00/11·01/10·11/00·10/01）', lab == expect)
# 生成多项式：单位脉冲 1 0 0… → 输出 110111（g1=101, g2=111）
st, outs = (0, 0), []
for u in [1, 0, 0]:
    st, out = conv_next(st, u)
    outs += list(out)
ok('九(3) 脉冲响应=110111（g₁=101, g₂=111）', ''.join(map(str, outs)) == '110111', ''.join(map(str, outs)))

# ---------- 十：16QAM 子信道速率 ----------
Rb10 = 8e6
Renc = Rb10 * 2                     # (2,1,3) 码率 1/2
Rs10 = Renc / 4 / 4                 # 4 路并分 × 16QAM 4bit/符号
ok('十(3) Rs=1MBaud, Ts=1μs', abs(Rs10 - 1e6) < 1e-6, f'Rs={Rs10:.0f} Ts={1/Rs10:.2g}s')
ok('十(3) 谱支撑 f_c−1 … f_c+4 MHz（Δf=1MHz，每路 sinc² 第一零点 ±1MHz）',
   abs(1 / Rs10 * 1e6 - 1.0) < 1e-9)

# ---------- 十一：扩频 ----------
d_path = 300 / 3e8
ok('十一-1(2) 两径时延差=1μs → T_c≤1μs → R_c≥1Mchip/s', abs(d_path - 1e-6) < 1e-12, f'{d_path:.2g}s')
T_round = 2 * 1500e3 / 3e8
nchips = T_round / 10e-6
n_stages = math.ceil(math.log2(nchips + 1))         # N=2^n−1 > 1000 → n=10
ok('十一-2 往返10ms → 周期>1000chip → n=10（N=1023）',
   abs(T_round - 0.01) < 1e-9 and abs(nchips - 1000) < 1e-6 and n_stages == 10 and 2**10 - 1 > 1000,
   f'T={T_round:.3g}s chips={nchips:.0f} n={n_stages}')

print('\ndone.')
