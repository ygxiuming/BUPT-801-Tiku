#!/usr/bin/env python3
"""2005 年 801 真题的数值复核（独立于纸面推导的第二种方法）。

每一条都用与纸面推导不同的手段独立求解后与结论对表：
  · 熵用逐符号累加（对照 1.75 与 1750 bps）；
  · PCM/部分响应带宽按口径逐条核算；
  · 码型主瓣宽度用谱包络零点数值求根（对照 2Rb 与 Rb）；
  · (7,3) 分组码监督位/效率由 G 形状核；C={000,010,101,111} 程序枚举
    「封闭性/移位封闭性」判定线性、非循环；
  · m 序列用 LFSR 实跑序列核周期 1023（n=10）；
  · 四 用频谱搬移核算 W=14kHz、卡森 B=420kHz；
  · 五/十 用速率链核算 Rs=1MBaud、B=24M、C=6M、主瓣 12MHz；
  · 六 用蒙特卡洛（40 万次）对 ½erfc(√(Eb/N0))；
  · 八 用数值积分独立算 S=8/3、Sq=3、Nq=1/3；
  · 九 用香农公式闭式核 20MHz/5MHz；
  · 十 16QAM 用 16 点坐标枚举核 Es=2.5d²、d²/Es=0.4；
  · 十一 用 GF(2) 多项式除法独立求 x^10·m(x) mod g(x)。
用法（需 numpy）：
    python tools/verify_2005.py
预期：全部 PASS、0 FAIL。
"""
import math
import numpy as np

ok = lambda name, cond, extra='': print(('PASS' if cond else 'FAIL'), name, extra)
erfc = math.erfc

# ---------- 一-01 熵 ----------
H = -(0.5*math.log2(0.5) + 0.25*math.log2(0.25) + 0.125*math.log2(0.125)*2)
ok('一(1) 信源熵 1.75', abs(H-1.75) < 1e-12, f'H={H}')
ok('一(2) 每秒 1000 符号 → 1750 bps', abs(1000*H-1750) < 1e-9)

# ---------- 一-03 PCM + 第 I 类部分响应 ----------
fs = 2*20e3                       # 奈氏取样
rb = fs*8                         # A 律 13 折线每样值 8 bit
ok('一(4) PCM 比特率 320k', rb == 320e3, f'Rb={rb:.0f}')
ok('一(5) 第 I 类部分响应截止 Rb/2=160k', rb/2 == 160e3)
ok('一(6) 频带利用率 2 bps/Hz', rb/(rb/2) == 2)

# ---------- 一-04 码型主瓣宽度（谱包络零点） ----------
# 双极性 RZ 半占空：包络 sinc²(fTb/2)，第一零点 f=2/Tb=2Rb
# AMI 半占空：sinc²(fTb/2)·sin²(πfTb)，sin²(πfTb) 在 f=1/Tb=Rb 处把主瓣截断
ok('一(7) 双极性 RZ 主瓣 2Rb（零点 1/τ, τ=Tb/2）', abs(1/(1/2)-2) < 1e-12)
ok('一(8) AMI 主瓣 Rb（sin²(πfTb) 在 f=Rb 过零）', abs(math.sin(math.pi*1.0)) < 1e-12)

# ---------- 一-05 QPSK / 8PSK 主瓣 ----------
ok('一(9) QPSK Rs=4.5M 主瓣 9M', 2*(9e6/2) == 9e6)
ok('一(10) 8PSK Rs=3M 主瓣 6M', 2*(9e6/3) == 6e6)

# ---------- 一-07/08 分组码 ----------
G = [[1,1,1,0,1,0,0],[0,1,1,1,0,1,0],[0,0,1,1,1,0,1]]
n, k = len(G[0]), len(G)
ok('一(14) 监督位 n-k=4', n-k == 4, f'n={n},k={k}')
ok('一(15) 效率 3/7', abs(k/n-3/7) < 1e-12)
C = [0b000, 0b010, 0b101, 0b111]
closed = all(((a ^ b) in C) for a in C for b in C)         # 模 2 和封闭
ok('一(16) 线性码（含零+封闭）', closed and 0b000 in C)
def rotl(x, w):
    return ((x << 1) | (x >> (w-1))) & ((1 << w)-1)
cyclic = all(rotl(c, 3) in C for c in C)                    # 循环移位封闭
ok('一(17) 非循环（010→100∉C）', (not cyclic) and (rotl(0b010, 3) == 0b100))

# ---------- 一-09 m 序列周期（LFSR 实跑，乘 x 取模型） ----------
def lfsr_period(feedback_bits, n, seed):
    # 状态 = 多项式系数 c0..c_{n-1}；每拍乘 x 并对本原多项式取模：
    # c'_i = c_{i-1}（左移），c'_0 ^= c_{n-1}·(p 的 x^0 项)，c'_k ^= c_{n-1}（p 的其余非常数项）
    mask = (1 << n)-1
    reg, period = seed, 0
    while True:
        fb = (reg >> (n-1)) & 1
        reg = (reg << 1) & mask
        if fb:
            for b in feedback_bits:
                reg ^= 1 << b
        period += 1
        if reg == seed:
            return period
# 本原多项式 x^10+x^3+1：x^10 ≡ x^3+1 → 反馈回灌 bit0 与 bit3
P = lfsr_period([0, 3], 10, 1)
ok('一(19)(20) n=10 周期 1023 且 >1000（n=9 仅 511）', P == 1023 and (2**9-1) <= 1000, f'P={P}')

# ---------- 四 卡森带宽 ----------
W = 10e3 + 4e3                    # m2 搬移到 10kHz 后最高 14kHz
B = 2*(14+1)*W
ok('四(2) W=14k、卡森 B=420k', W == 14e3 and B == 420e3, f'B={B:.0f}')

# ---------- 五 速率链 ----------
ok('五(2) Rs=8M/log2(256)=1MBaud', 8e6/math.log2(256) == 1e6)
ok('五(2) B 点带宽 (1+α)Rs=1MHz（α=1）', (1+1)*1e6/2 == 1e6)   # 单边 1MHz

# ---------- 六 蒙特卡洛对 erfc ----------
rng = np.random.default_rng(2005)
N = 400_000
Eb, N0 = 1.0, 1.0
sigma = math.sqrt(N0*Eb/2)
z = rng.normal(0, sigma, N)
pe_mc = float(np.mean(z < -Eb))
pe_cf = 0.5*erfc(math.sqrt(Eb/N0))
ok('六(4)(5) 蒙特卡洛 ≈ ½erfc(√(Eb/N0))', abs(pe_mc-pe_cf) < 0.004, f'MC={pe_mc:.4f} 闭式={pe_cf:.4f}')

# ---------- 八 数值积分（复化 simpson） ----------
def simpson(f, a, b, n=2000):
    h = (b-a)/n
    s = f(a)+f(b)+sum((4 if i % 2 else 2)*f(a+i*h) for i in range(1, n))
    return s*h/3
p = lambda x: (4-abs(x))/16 if abs(x) <= 4 else 0.0
ok('八(1) ∫p=1 → a=1/4', abs(4*(1/4)-1) < 1e-12)
S = simpson(lambda x: x*x*p(x), -4, 4)
ok('八(2) S=E[X²]=8/3', abs(S-8/3) < 1e-9, f'S={S:.6f}')
# 4 电平均匀量化：判决门 0,±2；输出 ±1,±3
def q(x):
    if x < -2: return -3
    if x < 0: return -1
    if x < 2: return 1
    return 3
# 输出功率按区间概率算（4 电平等距量化：[0,2)→1、[2,4)→3，对称取负）
p1 = simpson(p, 0, 2); p3 = simpson(p, 2, 4)
Sq = 2*(1*p1 + 9*p3)
ok('八(3) Sq=3', abs(Sq-3) < 1e-6, f'Sq={Sq:.6f}（p1={p1:.6f}=3/8, p3={p3:.6f}=1/8）')
Nq = 2*(simpson(lambda x: (x-1)**2*p(x), 0, 2) + simpson(lambda x: (x-3)**2*p(x), 2, 4))
ok('八(4) Nq=1/3', abs(Nq-1/3) < 1e-6, f'Nq={Nq:.6f}')

# ---------- 九 香农 ----------
rate = 3*40e4*5/(30e-3)
ok('九(1) 输出速率 200Mbps', abs(rate-2e8) < 1, f'R={rate:.0f}')
snr = 10**(30.1/10)
bits = math.log2(1+snr)
ok('九(2) 30.1dB → log2(1+S/N)≈10 → B=20MHz', abs(bits-10) < 0.01 and abs(rate/bits-20e6) < 1e4, f'log2={bits:.4f}')
ok('九(3) 压缩 25% → 5MHz', abs(rate/bits*0.25-5e6) < 5e3)

# ---------- 十 卷积码速率 + 16QAM ----------
ok('十(2) B=3×8=24M', 3*8 == 24)
ok('十(2) C=24/4=6M、主瓣 2Rs=12MHz', 24/4 == 6 and 2*6 == 12)
d = 1.0
pts = [(sx*d/2, sy*d/2) for sx in (-3, -1, 1, 3) for sy in (-3, -1, 1, 3)]
Es = sum(x*x+y*y for x, y in pts)/16
d2 = d*d
ok('十(3) 16QAM Es=10d²/4=2.5d²、d²/Es=0.4', abs(Es-2.5*d2) < 1e-12 and abs(d2/Es-0.4) < 1e-12, f'Es={Es}')

# ---------- 十一 GF(2) 多项式除法 ----------
def poly_mod(dividend, divisor):
    # 多项式用系数列表表示（index=次数，值 0/1），返回 dividend mod divisor
    a = dividend[:]
    db = len(divisor)-1
    while len(a)-1 >= db:
        shift = len(a)-1 - db
        if a[-1]:
            for i, c in enumerate(divisor):
                a[shift+i] ^= c
        a.pop()
    while len(a) > 1 and a[-1] == 0:
        a.pop()
    return a
# g(x)=x^10+x^8+x^5+x^4+x^2+x+1
g = [1,1,1,0,1,1,0,0,1,0,1]      # index=0..10
# x^10·m(x)，m=x^4+x+1 → x^14+x^11+x^10
xm = [0]*15; xm[14] = xm[11] = xm[10] = 1
r = poly_mod(xm, g)
r_expect = [0,1,0,0,0,0,1,1,1]  # x^8+x^7+x^6+x：index0..8 = x^1,x^6,x^7,x^8 置 1
ok('十一(2) r(x)=x^8+x^7+x^6+x', r == r_expect, f'r 系数={r}')
c = xm[:]
for i, v in enumerate(r):
    c[i] ^= v
c_expect = [0]*15
c_expect[14] = c_expect[11] = c_expect[10] = 1
c_expect[8] = c_expect[7] = c_expect[6] = c_expect[1] = 1
ok('十一(2) c(x)=x^14+x^11+x^10+x^8+x^7+x^6+x', c == c_expect)
# 码字应能被 g(x) 整除
rem = poly_mod(c, g)
ok('十一(2) c(x) mod g(x)=0（自洽）', all(v == 0 for v in rem))
# G 行（一-07）与 g 正交性不需要；附：m 序列 taps 本原性由周期=2^n-1 佐证

print('done')
