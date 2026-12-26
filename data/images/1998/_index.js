// 1998 图库注册表 —— 由 tools/emit_figures.mjs / server 启动同步自动生成；
// 源文件：data/images/1998/**（原卷截图，唯一维护对象）；勿手改本文件
// 每个 key 注册为位图描述符 { src, w, h }，前端 figToSvg() 包成 svg 外壳显示
window.BUPT801 = window.BUPT801 || {};
window.BUPT801.figures = window.BUPT801.figures || {};
window.BUPT801.figureMeta = window.BUPT801.figureMeta || {};

(window.BUPT801.figures["1998"] = window.BUPT801.figures["1998"] || {}).q4coh = { src: '/data/images/1998/1998-四-q4coh.svg', w: 1948, h: 714 };
(window.BUPT801.figures["1998"] = window.BUPT801.figures["1998"] || {}).q5sys = { src: '/data/images/1998/1998-五-q5sys.svg', w: 1948, h: 423 };
(window.BUPT801.figures["1998"] = window.BUPT801.figures["1998"] || {}).q6tdm = { src: '/data/images/1998/1998-六-q6tdm.svg', w: 1948, h: 856 };
(window.BUPT801.figures["1998"] = window.BUPT801.figures["1998"] || {}).a4no = { src: '/data/images/1998/answer/1998-四-a4no.svg', w: 1948, h: 1237 };
(window.BUPT801.figures["1998"] = window.BUPT801.figures["1998"] || {}).a5sb = { src: '/data/images/1998/answer/1998-五-a5sb.svg', w: 1948, h: 635 };
(window.BUPT801.figures["1998"] = window.BUPT801.figures["1998"] || {}).a5sc = { src: '/data/images/1998/answer/1998-五-a5sc.svg', w: 1948, h: 441 };
(window.BUPT801.figures["1998"] = window.BUPT801.figures["1998"] || {}).a5y = { src: '/data/images/1998/answer/1998-五-a5y.svg', w: 1948, h: 1170 };
(window.BUPT801.figures["1998"] = window.BUPT801.figures["1998"] || {}).a5rx = { src: '/data/images/1998/answer/1998-五-a5rx.svg', w: 1948, h: 494 };

(window.BUPT801.figureMeta["1998"] = window.BUPT801.figureMeta["1998"] || {}).q4coh = { q: "题四", kind: "paper", desc: "相干解调系统（x(t) → 带通 H₁(f) → ×2cos(2πf_c t+φ) → 低通 H₂(f) → y(t)），及 H₁(f)（±f_c 处带宽 4、增益 1）与 |H₂(f)|²（±1 上高 1 的三角谱）" };
(window.BUPT801.figureMeta["1998"] = window.BUPT801.figureMeta["1998"] || {}).q5sys = { q: "题五", kind: "paper", desc: "(a) 模拟基带信号 m(t) 的频谱 M(f)（带宽 W）；(b) 保密通信系统（m(t)×Acos2πf_c t → 理想高通 [f_c,+∞] → ×Acos2π(f_c+W)t → 理想低通 [−W,W] → y(t)）" };
(window.BUPT801.figureMeta["1998"] = window.BUPT801.figureMeta["1998"] || {}).q6tdm = { q: "题六", kind: "paper", desc: "多路复用 QPSK 传输系统（2 个 180kbps 数据源 + 10 路 PCM〔8kHz 抽样 → 均匀量化 → 二进制编码〕→ 时分复用 → QPSK 调制器；图内标签原卷即位图）" };
(window.BUPT801.figureMeta["1998"] = window.BUPT801.figureMeta["1998"] || {}).a4no = { q: "题四", kind: "answer", desc: "低通滤波器输出噪声功率谱 P_no(f)=N₀(1−|f|)（|f|≤1，高 N₀ 的三角谱）" };
(window.BUPT801.figureMeta["1998"] = window.BUPT801.figureMeta["1998"] || {}).a5sb = { q: "题五", kind: "answer", desc: "B 点频谱 S_B(f)：理想高通取出的上边带，位于 f_c～f_c+W 及其镜像" };
(window.BUPT801.figureMeta["1998"] = window.BUPT801.figureMeta["1998"] || {}).a5sc = { q: "题五", kind: "answer", desc: "C 点频谱 S_C(f)：基带 ±W 内两段 M(f) 半谱 + ±(2f_c+W)～±(2f_c+2W) 的高频分量" };
(window.BUPT801.figureMeta["1998"] = window.BUPT801.figureMeta["1998"] || {}).a5y = { q: "题五", kind: "answer", desc: "输出频谱 Y(f)：理想低通保留 |f|≤W 的两段谱，在 f=0 处为尖点" };
(window.BUPT801.figureMeta["1998"] = window.BUPT801.figureMeta["1998"] || {}).a5rx = { q: "题五", kind: "answer", desc: "由 y(t) 恢复 m(t) 的接收框图（y(t) → ×cos2πWt → LPF [−W,W] → m_o(t)）" };
