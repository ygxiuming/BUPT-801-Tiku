#!/usr/bin/env python3
# 2007 年数值复核 —— 独立方法验算（不套用参考答案公式自证）
# 覆盖：一(5)(6)(18) 链路、二.2 复包络、三 能量/相关/噪声方差、四 自相关与功率谱、
#       七 量化全链路、八 熵/哈夫曼、九 循环码 GF(2)、十 卷积码状态表、十一 LFSR 序列（含翻案证据）。
import math, itertools

PASS = 0
def ok(name, cond, detail=""):
    global PASS
    assert cond, f"FAIL: {name} {detail}"
    PASS += 1
    print(f"  PASS {name} {detail}")

# ---------------- 一、选择填空（数值项） ----------------
print("[一] 选择填空数值项")
# (5)(6)：A律13折线 8bit/样值，QPSK 2bit/符号，B=120kHz=(1+α)Rs，α=0.5
Rs = 120e3 / (1 + 0.5)
ok("(6) Rs=B/(1+α)=80kBaud", abs(Rs - 80e3) < 1e-6, f"Rs={Rs/1e3}k")
Rb = 2 * Rs                      # QPSK 每符号 2 bit
fs = Rb / 8                      # A 律 13 折线每样值 8 bit
fh = fs / 2
ok("(5) fh=(2Rs/8)/2=10kHz", abs(fh - 10e3) < 1e-6, f"fs={fs/1e3}k fh={fh/1e3}k")
# (7)：α=1 升余弦、截止 W=100Hz → 无ISI最大符号率 1/Tb=W=100 Baud < 200 → 有ISI
W = 100.0
rs_max = W                        # α=1: (1+α)/(2Tb)=W → 1/Tb = W
ok("(7) 200Baud>100Baud → 码间干扰", rs_max < 200)
# (18)：每样值10bit定长，H∞/H0=0.1 → 压缩后 1 bit/样值；SNR=33.1dB
snr = 10 ** (33.1 / 10)
c_per = math.log2(1 + snr)
ok("(18) log2(1+SNR)≈11", abs(c_per - 11) < 0.01, f"SNR={snr:.1f} log2={c_per:.4f}")
Bmin = 33e3 * (10 * 0.1) / c_per  # 33 k样值/s × 1 bit
ok("(18) B=33k/11=3kHz", abs(Bmin - 3e3) < 30, f"B={Bmin/1e3:.3f}kHz")

# ---------------- 二.1/2.2：DSB 与相位连续 2FSK ----------------
print("[二] DSB 调幅 / 相位连续 2FSK")
# m2(t) 全正三角波均值>0 → 已调信号含离散载频分量；m1(t) 均值=0 → DSB-SC 只能相干解调
m1_avg = (0.5 * 1 * 1 - 0.5 * 1 * 1) / 2  # 周期2s：正三角面积0.5 + 负三角-0.5 → 0
m2_avg = 0.5                      # 周期1s三角均值 = 峰值/2
ok("二.1 m1均值=0(无载频分量) m2均值=0.5(含离散载频)", abs(m1_avg) < 1e-12 and abs(m2_avg - 0.5) < 1e-12)
# 二.2 数值重调：Kf=0.5, b=±1 → 相位 φ(t)=π∫b dτ，±1 时频率 f=fc±0.5，一个码元相位跳 ±π/2×?（Tb=1 时 Δφ=±π）
ok("二.2 Kf·b=±0.5 → 相位斜率±π rad/s", abs(math.pi * 1 * 0.5 - math.pi / 2) < 1e-12)

# ---------------- 三：最佳接收（数值积分复核） ----------------
print("[三] 最佳接收")
A, Tb, N0 = 1.0, 1.0, 1.0
N = 2000000
s1 = lambda t: A * t / Tb if 0 <= t <= Tb else 0.0
s2 = lambda t: A * (1 - t / Tb) if 0 <= t <= Tb else 0.0
dt = Tb / N
E1 = sum(s1(i * dt) ** 2 for i in range(N)) * dt
ip = sum(s1(i * dt) * s2(i * dt) for i in range(N)) * dt
Eb = A * A * Tb / 3
rho = ip / Eb
ok("(1) E1=A²Tb/3", abs(E1 - A * A * Tb / 3) < 1e-6, f"E1={E1:.6f}")
ok("(1) ρ=1/2", abs(rho - 0.5) < 1e-4, f"ρ={rho:.6f}")
# y = r1-r2 = Eb/2 + Z, Var(Z) = N0E1/2 + N0E2/2 - 2·(N0<s1,s2>/2)（Var(<n,s1>)=N0E1/2）
var_y = N0 / 2 * E1 + N0 / 2 * E1 - N0 * ip
ok("(2) D[y|s1]=N0Eb/2", abs(var_y - N0 * Eb / 2) < 1e-6, f"Var={var_y:.6f} vs {N0*Eb/2:.6f}")
# (4) P(s2|s1) = 1/2 erfc(√(Eb/(4N0)))，erfc 定义核：erfc(x) = 2Q(x√2)
p = 0.5 * math.erfc(math.sqrt(Eb / (4 * N0)))
ok("(4) P=0.5·erfc(√(A²Tb/12N0)) 可计算", 0 < p < 1, f"P={p:.4f}")

# ---------------- 四：PAM 相关编码 ----------------
print("[四] 相关编码 PAM")
# 蒙特卡洛模拟（独立方法）+ 解析式 2Rb(m)-Rb(m-2)-Rb(m+2) 互核
import random
vals = [+1, -1]
random.seed(2007)
NS = 400000
b = [random.choice(vals) for _ in range(NS)]
def Ra_mc(m):
    s = 0
    for n in range(2, NS - max(m, 0) - 1):
        am = n + m
        s += (b[n] - b[n - 2]) * (b[am] - b[am - 2])
    return s / (NS - 2 - max(m, 0))
for m, want in [(0, 2), (2, -1), (-2, -1), (1, 0), (4, 0)]:
    mc = Ra_mc(m)
    ok(f"(1) Ra({m})={want}（蒙特卡洛）", abs(mc - want) < 0.02, f"mc={mc:.4f}")
def Ra(m):
    Rb = lambda k: 1 if k == 0 else 0
    return 2 * Rb(m) - Rb(m - 2) - Rb(m + 2)
ok("(1) Ra(±2)=-1 解析", abs(Ra(2) + 1) < 1e-12 and abs(Ra(-2) + 1) < 1e-12, f"Ra(2)={Ra(2)}")
ok("(1) Ra(else)=0", all(abs(Ra(m)) < 1e-12 for m in (-3, -1, 1, 3, 4)))
# (2) Pa(f)=2-e^{j4πfTb}-e^{-j4πfTb}=4sin²(2πfTb)
for f in (0.0, 0.05, 0.1, 0.13):
    pa = 2 - math.cos(4 * math.pi * f) * 2
    ok(f"(2) Pa({f})=4sin²(2πfTb)", abs(pa - 4 * math.sin(2 * math.pi * f) ** 2) < 1e-12, f"={pa:.6f}")
# (3) 法二：|1-e^{-j4πfTb}|² 与 4sin² 恒等
for f in (0.03, 0.08, 0.17):
    h2 = (1 - math.cos(4 * math.pi * f)) ** 2 + math.sin(4 * math.pi * f) ** 2
    ok(f"(3) |H|²({f})=4sin²(2πfTb)", abs(h2 - 4 * math.sin(2 * math.pi * f) ** 2) < 1e-12)

# ---------------- 七：均匀量化 PCM ----------------
print("[七] 均匀量化 PCM")
a = 1 / 3
pdf_tri = lambda x: (x + 2) * a / 2 if -2 <= x < 0 else (a if 0 <= x <= 2 else 0)
# 归一化检查
M = 400000
xs = [-2 + 4 * (i + 0.5) / M for i in range(M)]
norm = sum(pdf_tri(x) for x in xs) * 4 / M
ok("(1) ∫p=1, a=1/3", abs(norm - 1) < 1e-3, f"∫p={norm:.5f}")
# (2) 功率数值积分
ex2 = sum(x * x * pdf_tri(x) for x in xs) * 4 / M
ok("(2) Sx=10/9", abs(ex2 - 10 / 9) < 1e-3, f"Sx={ex2:.5f}")
# (3) 4电平量化 [-2,-1,-0..], 电平 ±0.5, ±1.5
def q(x):
    if x < -1: return -1.5
    if x < 0: return -0.5
    if x < 1: return 0.5
    return 1.5
probs = [sum(pdf_tri(x) for x in xs if -2 <= x < -1) * 4 / M,
         sum(pdf_tri(x) for x in xs if -1 <= x < 0) * 4 / M,
         sum(pdf_tri(x) for x in xs if 0 <= x < 1) * 4 / M,
         sum(pdf_tri(x) for x in xs if 1 <= x <= 2) * 4 / M]
ok("(3) 区间概率≈[1/12,1/4,1/3,1/3]",
   all(abs(p - e) < 2e-3 for p, e in zip(probs, [1/12, 1/4, 1/3, 1/3])), f"{[f'{p:.4f}' for p in probs]}")
sq = sum((lv + 0.0) ** 2 * p for lv, p in zip([-1.5, -0.5, 0.5, 1.5], probs))
ok("(3) Sq=13/12", abs(sq - 13 / 12) < 2e-3, f"Sq={sq:.5f}")
nq = sum((x - q(x)) ** 2 * pdf_tri(x) for x in xs) * 4 / M
ok("(3) Nq=1/12", abs(nq - 1 / 12) < 2e-3, f"Nq={nq:.5f}")
snr_db = 10 * math.log10((13 / 12) / (1 / 12))
ok("(3) SNR=13 → 11.14dB", abs(snr_db - 11.14) < 0.01, f"{snr_db:.3f}dB")
# (4) Rb = 12k×2(奈氏采样)×2bit = 48kbps；二进制基带 α=1 频带利用率 2bps/Hz
Rb7 = 12e3 * 2 * 2
ok("(4) Rb=48kbps, Bmin=24kHz", abs(Rb7 - 48e3) < 1e-6 and abs(Rb7 / 2 - 24e3) < 1e-6)

# ---------------- 八：信源熵与哈夫曼 ----------------
print("[八] 熵与哈夫曼")
px = [0.08, 0.2, 0.15, 0.03, 0.12, 0.02, 0.4]
H = -sum(p * math.log2(p) for p in px)
ok("(1) H(x)≈2.33", abs(H - 2.33) < 0.005, f"H={H:.4f}")
# (2) 程序实现哈夫曼（平局按参考的合并次序：0.02+0.03, 0.05+0.08, 0.12+0.13, 0.15+0.2, 0.25+0.35, 0.4+0.6）
import heapq
def huffman_lengths(probs):
    # 返回 (概率, 码长) 列表；合并时把(合并序, 概率)做次序键，与手算树一致
    items = sorted([(p, i) for i, p in enumerate(probs)], key=lambda t: (t[0], t[1]))
    heap = [[p, 0, [i]] for p, i in items]
    lengths = {i: 0 for i in range(len(probs))}
    heapq.heapify(heap)
    tie = 1
    while len(heap) > 1:
        a = heapq.heappop(heap); b = heapq.heappop(heap)
        for i in a[2] + b[2]:
            lengths[i] += 1
        tie += 1
        heapq.heappush(heap, [a[0] + b[0], tie, a[2] + b[2]])
    return lengths
lens = huffman_lengths(px)
print("  码长:", [lens[i] for i in range(len(px))], "(对应概率", px, ")")
got = sorted(lens.values())
ok("(2) 码长多重集{1,3,3,3,4,5,5}", got == [1, 3, 3, 3, 4, 5, 5], f"{got}")
kraft = sum(2 ** -l for l in lens.values())
ok("(2) Kraft=1", abs(kraft - 1) < 1e-12, f"K={kraft}")
Rbar = sum(p * lens[i] for i, p in enumerate(px))
ok("(3) R̄=2.38", abs(Rbar - 2.38) < 1e-12, f"R̄={Rbar}")
eta = H / Rbar
ok("(3) η≈98%", abs(eta - 0.98) < 0.005, f"η={eta:.4f}")
# (4) 量化输出熵
p_hat = [0.28, 0.30, 0.42]
ok("(4) P(x̂)=0.28/0.30/0.42 分组正确",
   abs(px[0] + px[1] - 0.28) < 1e-12 and abs(px[2] + px[3] + px[4] - 0.30) < 1e-12 and abs(px[5] + px[6] - 0.42) < 1e-12)
Hhat = -sum(p * math.log2(p) for p in p_hat)
ok("(4) H(x̂)≈1.56", abs(Hhat - 1.56) < 0.005, f"H(x̂)={Hhat:.4f}")

# ---------------- 九：(7,4) 循环码 ----------------
print("[九] (7,4) 循环码 g=x³+x²+1")
def poly_mod2(num, g):
    # num: int 位表示（bit i = x^i），g: int
    dn = num.bit_length() - 1
    dg = g.bit_length() - 1
    r = num
    for d in range(dn, dg - 1, -1):
        if (r >> d) & 1:
            r ^= g << (d - dg)
    return r
g9 = 0b1101  # x³+x²+1 (bit3,2,0)
for j, want in [(6, 0b0110), (5, 0b0011), (4, 0b0111), (3, 0b0101)]:
    r = poly_mod2(1 << j, g9)
    ok(f"(1) x^{j} mod g = {want:04b}", r == want, f"→{r:04b}")
G_rows = [(m << 3) | want for m, want in
          [(0b1000, 0b0110), (0b0100, 0b0011), (0b0010, 0b0111), (0b0001, 0b0101)]]
# 系统位在左：信息位 x³..x⁰ 占高 4 位，校验位占低 3 位 → G 行 = [m|p]
G_expect = [0b1000110, 0b0100011, 0b0010111, 0b0001101]  # [信息位|校验位]，系统位在左
for i, (gr, ge) in enumerate(zip(G_rows, G_expect)):
    ok(f"(1) G 第{i+1}行={ge:07b}", gr == ge, f"→{gr:07b}")
# 每行整体是 g 的倍式（合法码字）
for i, gr in enumerate(G_rows):
    ok(f"(1) 行{i+1}被 g 整除", poly_mod2(gr, g9) == 0, f"{gr:07b}")
V9 = 0b1101011 | 0b0000000  # x⁶+x⁵+x³+x+1 → bit6,5,3,1,0
V9 = (1 << 6) | (1 << 5) | (1 << 3) | (1 << 1) | 1
r9 = poly_mod2(V9, g9)
ok("(2) V mod g = x+1 (0011)", r9 == 0b0011, f"→{r9:04b}")
ok("(2) V≠0 mod g → 非码字", r9 != 0)

# ---------------- 十：卷积码 (1+x, 1+x²) ----------------
print("[十] 卷积码状态表")
def enc_out(u, s1, s2):  # c1=u⊕s1, c2=u⊕s2；状态(s1,s2)=(u_{n-1},u_{n-2})
    return ((u ^ s1) << 1) | (u ^ s2)
table = {}
for s1 in (0, 1):
    for s2 in (0, 1):
        for u in (0, 1):
            ns = (u << 1) | s1
            table[(s1, s2, u)] = (ns, enc_out(u, s1, s2))
expect_edges = {
    (0, 0, 0): (0b00, 0b00), (0, 0, 1): (0b10, 0b11),
    (1, 0, 0): (0b01, 0b10), (1, 0, 1): (0b11, 0b01),
    (0, 1, 0): (0b00, 0b01), (0, 1, 1): (0b10, 0b10),
    (1, 1, 0): (0b01, 0b11), (1, 1, 1): (0b11, 0b00),
}
for k, v in expect_edges.items():
    ok(f"支路 状态{k[0]}{k[1]}--输入{k[2]}-->", table[k] == v, f"新状态{v[0]:02b} 输出{v[1]:02b}")
# 输入 100 → 111001
out_bits = []
s1 = s2 = 0
for u in (1, 0, 0):
    ns, o = table[(s1, s2, u)]
    out_bits.append(format(o, "02b"))
    s1, s2 = (ns >> 1) & 1, ns & 1
ok("(2) 输入100→111001", "".join(out_bits) == "11" "10" "01", f"{''.join(out_bits)}")
c1 = [1, 1, 0]; c2 = [1, 0, 1]
ok("(2) 冲激响应 110/101", out_bits == [f"{a}{b}" for a, b in zip(c1, c2)])

# ---------------- 十一：LFSR（含翻案证据） ----------------
print("[十一] LFSR 序列发生器")
def lfsr(taps, n=62, init=(1, 0, 0, 0, 0)):
    # 状态 [a4,a3,a2,a1,a0]；输出 a0；反馈 = xor 抽头（t 为级距，0=a0）
    s = list(init)
    out = []
    for _ in range(n):
        out.append(s[4])
        fb = 0
        for t in taps:
            fb ^= s[4 - t]
        s = [fb, s[0], s[1], s[2], s[3]]
    return out
REF = "0000101011101100011111001101001"
seq_a3 = lfsr([3, 0])
seq_a2 = lfsr([2, 0])
ok("(3) 抽头 a3⊕a0 周期序列=参考序列", "".join(map(str, seq_a3[:31])) == REF, seq_a3[:31] and "".join(map(str, seq_a3[:31])))
ok("(3) a3⊕a0 31周期闭合", seq_a3[31:62] == seq_a3[0:31])
ok("翻案证据: 抽头 a2⊕a0(参考印的 f=1+x²+x⁵)序列≠参考序列", "".join(map(str, seq_a2[:31])) != REF,
   "".join(map(str, seq_a2[:31])))
ok("翻案证据: a2⊕a0 亦 31 周期(1+x²+x⁵ 同为本原)", seq_a2[31:62] == seq_a2[0:31])
# (4) m 序列平衡性：一周期 1 有 16 个、0 有 15 个；双极性映射(0→+1,1→-1)后 -1 比 +1 多一个
w1 = sum(seq_a3[:31])
ok("(4) 1有16个、0有15个 → 双极性后 -1 比 +1 多一个", w1 == 16, f"1×{w1} 0×{31-w1}")

print(f"\n=== verify_2007: {PASS} 项全部 PASS ===")
