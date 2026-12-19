// 2002 图库注册表 —— 由 tools/emit_figures.mjs / server 启动同步自动生成；
// 源文件：data/images/2002/**（原卷截图，唯一维护对象）；勿手改本文件
// 每个 key 注册为位图描述符 { src, w, h }，前端 figToSvg() 包成 svg 外壳显示
window.BUPT801 = window.BUPT801 || {};
window.BUPT801.figures = window.BUPT801.figures || {};
window.BUPT801.figureMeta = window.BUPT801.figureMeta || {};

(window.BUPT801.figures["2002"] = window.BUPT801.figures["2002"] || {}).q3delay = { src: '/data/images/2002/2002-三-q3delay.svg', w: 1948, h: 439 };
(window.BUPT801.figures["2002"] = window.BUPT801.figures["2002"] || {}).q4tx = { src: '/data/images/2002/2002-四-q4tx.svg', w: 1948, h: 1053 };
(window.BUPT801.figures["2002"] = window.BUPT801.figures["2002"] || {}).q5sys = { src: '/data/images/2002/2002-五-q5sys.svg', w: 1948, h: 209 };
(window.BUPT801.figures["2002"] = window.BUPT801.figures["2002"] || {}).q4rx = { src: '/data/images/2002/answer/2002-四-q4rx.svg', w: 1948, h: 600 };
(window.BUPT801.figures["2002"] = window.BUPT801.figures["2002"] || {}).q5psdBC = { src: '/data/images/2002/answer/2002-五-q5psdBC.svg', w: 1948, h: 459 };
(window.BUPT801.figures["2002"] = window.BUPT801.figures["2002"] || {}).q6pdf = { src: '/data/images/2002/answer/2002-六-q6pdf.svg', w: 1948, h: 462 };
(window.BUPT801.figures["2002"] = window.BUPT801.figures["2002"] || {}).q8tx = { src: '/data/images/2002/answer/2002-八-q8tx.svg', w: 1948, h: 666 };
(window.BUPT801.figures["2002"] = window.BUPT801.figures["2002"] || {}).q8psd = { src: '/data/images/2002/answer/2002-八-q8psd.svg', w: 1948, h: 775 };
(window.BUPT801.figures["2002"] = window.BUPT801.figures["2002"] || {}).q8rx = { src: '/data/images/2002/answer/2002-八-q8rx.svg', w: 1948, h: 571 };

(window.BUPT801.figureMeta["2002"] = window.BUPT801.figureMeta["2002"] || {}).q3delay = { q: "题三", kind: "paper", desc: "X(t) 经「延迟 T」相加得到 Y(t)=X(t)+X(t−T) 的系统框图" };
(window.BUPT801.figureMeta["2002"] = window.BUPT801.figureMeta["2002"] || {}).q4tx = { q: "题四", kind: "paper", desc: "立体声调频发送端方框图（和差电路 + 38kHz 副载波二分频得 19kHz 导频 + 调频器）及基带信号 X(f) 频谱" };
(window.BUPT801.figureMeta["2002"] = window.BUPT801.figureMeta["2002"] || {}).q5sys = { q: "题五", kind: "paper", desc: "A 律 13 折线 PCM → 16 电平 MPAM → α=1 根升余弦频谱成形基带传输系统框图（A/B/C 三点）" };
(window.BUPT801.figureMeta["2002"] = window.BUPT801.figureMeta["2002"] || {}).q4rx = { q: "题四", kind: "answer", desc: "立体声调频接收框图（鉴频 → LPF 取和信号 / 19kHz 导频倍频相干解调取差信号 → 和差恢复 2X_L、2X_R）" };
(window.BUPT801.figureMeta["2002"] = window.BUPT801.figureMeta["2002"] || {}).q5psdBC = { q: "题五", kind: "answer", desc: "B 点 16 电平 PAM 双边功率谱（sinc² 包络，±16kHz 首个零点）与 C 点 α=1 根升余弦成形后的功率谱（限于 ±16kHz）" };
(window.BUPT801.figureMeta["2002"] = window.BUPT801.figureMeta["2002"] || {}).q6pdf = { q: "题六", kind: "answer", desc: "三电平（−2/0/+2）抽样值的三个条件概率密度 P(y|s₁)、P(y|s₂)、P(y|s₃) 与最佳判决门限 −1、+1" };
(window.BUPT801.figureMeta["2002"] = window.BUPT801.figureMeta["2002"] || {}).q8tx = { q: "题八", kind: "answer", desc: "QPSK 发送原理框图（串并变换 → 电平变换 → α=1 根升余弦成形 → 两路正交载波相乘 → 相加）" };
(window.BUPT801.figureMeta["2002"] = window.BUPT801.figureMeta["2002"] || {}).q8psd = { q: "题八", kind: "answer", desc: "发送端 A（2Mbps 双极性）、B（1MBaud 成形前）、C（α=1 成形后）、D/E（QPSK 已调，800±1MHz）各点双边功率谱密度" };
(window.BUPT801.figureMeta["2002"] = window.BUPT801.figureMeta["2002"] || {}).q8rx = { q: "题八", kind: "answer", desc: "超外差接收（870MHz 本振混频到 70MHz 中频）+ 相干解调（90° 移相载波恢复 → 匹配滤波 → 抽样判决 → 并串变换）原理框图" };
