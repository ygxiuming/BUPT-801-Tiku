// 1999 图库注册表 —— 由 tools/emit_figures.mjs / server 启动同步自动生成；
// 源文件：data/images/1999/**（原卷截图，唯一维护对象）；勿手改本文件
// 每个 key 注册为位图描述符 { src, w, h }，前端 figToSvg() 包成 svg 外壳显示
window.BUPT801 = window.BUPT801 || {};
window.BUPT801.figures = window.BUPT801.figures || {};
window.BUPT801.figureMeta = window.BUPT801.figureMeta || {};

(window.BUPT801.figures["1999"] = window.BUPT801.figures["1999"] || {}).q2net = { src: '/data/images/1999/1999-二-q2net.svg', w: 1948, h: 664 };
(window.BUPT801.figures["1999"] = window.BUPT801.figures["1999"] || {}).q5ssb = { src: '/data/images/1999/1999-五-q5ssb.svg', w: 1948, h: 478 };
(window.BUPT801.figures["1999"] = window.BUPT801.figures["1999"] || {}).q9qpsk = { src: '/data/images/1999/1999-九-q9qpsk.svg', w: 1948, h: 668 };
(window.BUPT801.figures["1999"] = window.BUPT801.figures["1999"] || {}).q10opt = { src: '/data/images/1999/1999-十-q10opt.svg', w: 1948, h: 265 };
(window.BUPT801.figures["1999"] = window.BUPT801.figures["1999"] || {}).q11psk = { src: '/data/images/1999/1999-十一-q11psk.svg', w: 1948, h: 319 };
(window.BUPT801.figures["1999"] = window.BUPT801.figures["1999"] || {}).a9spec = { src: '/data/images/1999/answer/1999-九-a9spec.svg', w: 1948, h: 747 };

(window.BUPT801.figureMeta["1999"] = window.BUPT801.figureMeta["1999"] || {}).q2net = { q: "题二", kind: "paper", desc: "白噪声 n(t) 经 H₁(f)、H₂(f) 两路相加网络（输出 y(t)=y₁(t)+y₂(t)），及 H₁(f)（±1~2）与 H₂(f)（±1.5~2.5）的幅频特性" };
(window.BUPT801.figureMeta["1999"] = window.BUPT801.figureMeta["1999"] || {}).q5ssb = { q: "题五", kind: "paper", desc: "单边带信号相干解调框图（s_SSB(t) → ×cos(2πf_c t+θ) → LPF → s_o(t)）" };
(window.BUPT801.figureMeta["1999"] = window.BUPT801.figureMeta["1999"] || {}).q9qpsk = { q: "题九", kind: "paper", desc: "QPSK 调制框图（A 点双极性不归零码 → 串并变换 → B → α=1 升余弦滤波 → C → ×cos2πf_c t → D；下支路 ×(−sin2πf_c t) → 相加 → E）" };
(window.BUPT801.figureMeta["1999"] = window.BUPT801.figureMeta["1999"] || {}).q10opt = { q: "题十", kind: "paper", desc: "基带最佳传输系统框图（Σaₙδ(t−nT_b) → 发送滤波 G_T(f) → 基带信道 C(f) → 加白噪声 n_w(t) → 接收滤波 G_R(f) → y(t) → t₀+nT_b 抽样 y_m → 判决）" };
(window.BUPT801.figureMeta["1999"] = window.BUPT801.figureMeta["1999"] || {}).q11psk = { q: "题十一", kind: "paper", desc: "移相键控信号相干解调框图（s_PSK(t)+n_w(t) → BPF → ×2sin2πf_c t（载波提取）→ LPF → 抽样 → 判决）" };
(window.BUPT801.figureMeta["1999"] = window.BUPT801.figureMeta["1999"] || {}).a9spec = { q: "题九", kind: "answer", desc: "QPSK 调制器 A、B、C、D/E 各点功率谱（横轴 f/MHz：A 主瓣 ±2，B 主瓣 ±1，C 限带 ±1，D/E 位于 70±1 MHz）" };
