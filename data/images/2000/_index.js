// 2000 图库注册表 —— 由 tools/emit_figures.mjs / server 启动同步自动生成；
// 源文件：data/images/2000/**（原卷截图，唯一维护对象）；勿手改本文件
// 每个 key 注册为位图描述符 { src, w, h }，前端 figToSvg() 包成 svg 外壳显示
window.BUPT801 = window.BUPT801 || {};
window.BUPT801.figures = window.BUPT801.figures || {};
window.BUPT801.figureMeta = window.BUPT801.figureMeta || {};

(window.BUPT801.figures["2000"] = window.BUPT801.figures["2000"] || {}).q2hold = { src: '/data/images/2000/2000-二-q2hold.svg', w: 1948, h: 344 };
(window.BUPT801.figures["2000"] = window.BUPT801.figures["2000"] || {}).q4duo = { src: '/data/images/2000/2000-四-q4duo.svg', w: 1948, h: 401 };
(window.BUPT801.figures["2000"] = window.BUPT801.figures["2000"] || {}).q5rc = { src: '/data/images/2000/2000-五-q5rc.svg', w: 1948, h: 613 };
(window.BUPT801.figures["2000"] = window.BUPT801.figures["2000"] || {}).q8dsb = { src: '/data/images/2000/2000-八-q8dsb.svg', w: 1948, h: 305 };
(window.BUPT801.figures["2000"] = window.BUPT801.figures["2000"] || {}).q9sys = { src: '/data/images/2000/2000-九-q9sys.svg', w: 1948, h: 1560 };
(window.BUPT801.figures["2000"] = window.BUPT801.figures["2000"] || {}).q9spec = { src: '/data/images/2000/2000-九-q9spec.svg', w: 1948, h: 1093 };
(window.BUPT801.figures["2000"] = window.BUPT801.figures["2000"] || {}).q10corr = { src: '/data/images/2000/2000-十-q10corr.svg', w: 1948, h: 421 };
(window.BUPT801.figures["2000"] = window.BUPT801.figures["2000"] || {}).a2eq = { src: '/data/images/2000/answer/2000-二-a2eq.svg', w: 1948, h: 326 };

(window.BUPT801.figureMeta["2000"] = window.BUPT801.figureMeta["2000"] || {}).q2hold = { q: "题二", kind: "paper", desc: "理想抽样保持电路（抽样间隔 T=1/(2f_H)，保持时间 T）后接均衡滤波器 H(f)，输出 s(t−T)" };
(window.BUPT801.figureMeta["2000"] = window.BUPT801.figureMeta["2000"] || {}).q4duo = { q: "题四", kind: "paper", desc: "预编码第一类部分响应传输系统（模二加预编码 → 电平变换 → 相关编码 b_n → 理想信道 → 全波整流 c_n → 抽样判决 d_n）" };
(window.BUPT801.figureMeta["2000"] = window.BUPT801.figureMeta["2000"] || {}).q5rc = { q: "题五", kind: "paper", desc: "(a) 幅度 A、宽度 T_s 的理想矩形脉冲；(b) RC 低通滤波器接收电路" };
(window.BUPT801.figureMeta["2000"] = window.BUPT801.figureMeta["2000"] || {}).q8dsb = { q: "题八", kind: "paper", desc: "DSB-SC 相干解调框图（A 点加白高斯噪声 → BPF → ×2cos[2πf_c t+θ(t)] → LPF → y(t)）" };
(window.BUPT801.figureMeta["2000"] = window.BUPT801.figureMeta["2000"] || {}).q9sys = { q: "题九", kind: "paper", desc: "(a) 基带系统框图（Σaₙδ(t−nT_s)→G_T(f)→A→加白高斯噪声→G_R(f)→B→抽样判决）与 (b) B 点梯形幅度谱 |H(f)|（高 2，平顶 ±1/(4T_s)）" };
(window.BUPT801.figureMeta["2000"] = window.BUPT801.figureMeta["2000"] || {}).q9spec = { q: "题九", kind: "paper", desc: "题九图 (b)：B 点测得的梯形幅度频谱 |H(f)|（单独一张，解析引用）" };
(window.BUPT801.figureMeta["2000"] = window.BUPT801.figureMeta["2000"] || {}).q10corr = { q: "题十", kind: "paper", desc: "双相关器接收机（∫[y−s₁]²dt 与 ∫[y−s₂]²dt 相减得 r → 判决，门限 V_th）" };
(window.BUPT801.figureMeta["2000"] = window.BUPT801.figureMeta["2000"] || {}).a2eq = { q: "题二", kind: "answer", desc: "理想抽样保持的均衡滤波器框图（1/H₁(f) → 增益 T 的低通 H_L(f) → 延时 T 的 H_d(f)，输出 s(t−T)）" };
