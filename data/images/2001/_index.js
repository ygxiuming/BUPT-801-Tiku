// 2001 图库注册表 —— 由 tools/emit_figures.mjs / server 启动同步自动生成；
// 源文件：data/images/2001/**（原卷截图，唯一维护对象）；勿手改本文件
// 每个 key 注册为位图描述符 { src, w, h }，前端 figToSvg() 包成 svg 外壳显示
window.BUPT801 = window.BUPT801 || {};
window.BUPT801.figures = window.BUPT801.figures || {};
window.BUPT801.figureMeta = window.BUPT801.figureMeta || {};

(window.BUPT801.figures["2001"] = window.BUPT801.figures["2001"] || {}).q3ssb = { src: '/data/images/2001/2001-三-q3ssb.svg', w: 1948, h: 548 };
(window.BUPT801.figures["2001"] = window.BUPT801.figures["2001"] || {}).q5wave = { src: '/data/images/2001/2001-五-q5wave.svg', w: 1948, h: 455 };
(window.BUPT801.figures["2001"] = window.BUPT801.figures["2001"] || {}).q6rcos = { src: '/data/images/2001/2001-六-q6rcos.svg', w: 1948, h: 770 };
(window.BUPT801.figures["2001"] = window.BUPT801.figures["2001"] || {}).q9corr = { src: '/data/images/2001/2001-九-q9corr.svg', w: 1948, h: 473 };
(window.BUPT801.figures["2001"] = window.BUPT801.figures["2001"] || {}).q10qpsk = { src: '/data/images/2001/2001-十-q10qpsk.svg', w: 1948, h: 733 };
(window.BUPT801.figures["2001"] = window.BUPT801.figures["2001"] || {}).a2gd = { src: '/data/images/2001/answer/2001-二-a2gd.svg', w: 1948, h: 536 };
(window.BUPT801.figures["2001"] = window.BUPT801.figures["2001"] || {}).a6curve = { src: '/data/images/2001/answer/2001-六-a6curve.svg', w: 1948, h: 1057 };
(window.BUPT801.figures["2001"] = window.BUPT801.figures["2001"] || {}).a7tdm = { src: '/data/images/2001/answer/2001-七-a7tdm.svg', w: 1948, h: 1239 };
(window.BUPT801.figures["2001"] = window.BUPT801.figures["2001"] || {}).a8psd = { src: '/data/images/2001/answer/2001-八-a8psd.svg', w: 1948, h: 566 };
(window.BUPT801.figures["2001"] = window.BUPT801.figures["2001"] || {}).a8disc = { src: '/data/images/2001/answer/2001-八-a8disc.svg', w: 1948, h: 297 };
(window.BUPT801.figures["2001"] = window.BUPT801.figures["2001"] || {}).a8env = { src: '/data/images/2001/answer/2001-八-a8env.svg', w: 1948, h: 465 };

(window.BUPT801.figureMeta["2001"] = window.BUPT801.figureMeta["2001"] || {}).q3ssb = { q: "题三", kind: "paper", desc: "相移法下边带 SSB 调制 + BPF + 相干解调（LPF）系统框图，噪声 n(t) 在 BPF 前加入" };
(window.BUPT801.figureMeta["2001"] = window.BUPT801.figureMeta["2001"] || {}).q5wave = { q: "题五", kind: "paper", desc: "码元波形 s(t) 的三种形状：(a) 全宽矩形 (b) T_s/4 窄矩形 (c) 三角脉冲" };
(window.BUPT801.figureMeta["2001"] = window.BUPT801.figureMeta["2001"] || {}).q6rcos = { q: "题六", kind: "paper", desc: "升余弦滚降频谱成形框图（1/2 直通 + 时延 τ + 1/2 时延 2τ 三路相加 → LPF）" };
(window.BUPT801.figureMeta["2001"] = window.BUPT801.figureMeta["2001"] || {}).q9corr = { q: "题九", kind: "paper", desc: "过零判决接收机（×g(t) → 积分 → t=T_s 取样后清零 → 过零判决，虚线框为相关器）" };
(window.BUPT801.figureMeta["2001"] = window.BUPT801.figureMeta["2001"] || {}).q10qpsk = { q: "题十", kind: "paper", desc: "QPSK 系统框图（串并变换 → 相位选择器 φ₁~φ₄ → 两路相关器 → 相位识别 → 译码 → 并串变换）" };
(window.BUPT801.figureMeta["2001"] = window.BUPT801.figureMeta["2001"] || {}).a2gd = { q: "题二", kind: "answer", desc: "信道群时延特性测量框图（AM 测试信号 → 待测信道 → 测包络时延 τ_G(f)）" };
(window.BUPT801.figureMeta["2001"] = window.BUPT801.figureMeta["2001"] || {}).a6curve = { q: "题六", kind: "answer", desc: "升余弦滚降成形网络的幅频特性 |H(f)|~f（峰值 2，±f_s 处为零，α=1）" };
(window.BUPT801.figureMeta["2001"] = window.BUPT801.figureMeta["2001"] || {}).a7tdm = { q: "题七", kind: "answer", desc: "四路音频时分复用装置示意图（旋转开关：m₁ 每圈 3 个时隙，m₂~m₄ 各 1 个）" };
(window.BUPT801.figureMeta["2001"] = window.BUPT801.figureMeta["2001"] || {}).a8psd = { q: "题八", kind: "answer", desc: "2FSK（h=8）功率谱示意图（f_c±4.8 kHz 两个 sinc² 形主瓣，总带宽 12 kHz）" };
(window.BUPT801.figureMeta["2001"] = window.BUPT801.figureMeta["2001"] || {}).a8disc = { q: "题八", kind: "answer", desc: "法一：限幅鉴频器非相干解调器（鉴频器 → 抽样 → 判决）" };
(window.BUPT801.figureMeta["2001"] = window.BUPT801.figureMeta["2001"] || {}).a8env = { q: "题八", kind: "answer", desc: "法二：双带通滤波 + 包络检波相减的非相干解调器（BPF1/BPF2 → 包络检波 → Σ → 判决）" };
