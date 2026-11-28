// 2006 图库注册表 —— 由 tools/emit_figures.mjs / server 启动同步自动生成；
// 源文件：data/images/2006/**（原卷截图，唯一维护对象）；勿手改本文件
// 每个 key 注册为位图描述符 { src, w, h }，前端 figToSvg() 包成 svg 外壳显示
window.BUPT801 = window.BUPT801 || {};
window.BUPT801.figures = window.BUPT801.figures || {};
window.BUPT801.figureMeta = window.BUPT801.figureMeta || {};

(window.BUPT801.figures["2006"] = window.BUPT801.figures["2006"] || {}).q2mf = { src: '/data/images/2006/2006-二-q2mf.svg', w: 1948, h: 586 };
(window.BUPT801.figures["2006"] = window.BUPT801.figures["2006"] || {}).q5pam = { src: '/data/images/2006/2006-五-q5pam.svg', w: 1948, h: 747 };
(window.BUPT801.figures["2006"] = window.BUPT801.figures["2006"] || {}).q10dsss = { src: '/data/images/2006/2006-十-q10dsss.svg', w: 1948, h: 459 };
(window.BUPT801.figures["2006"] = window.BUPT801.figures["2006"] || {}).q12enc = { src: '/data/images/2006/2006-十二-q12enc.svg', w: 1948, h: 1695 };
(window.BUPT801.figures["2006"] = window.BUPT801.figures["2006"] || {}).a2gt = { src: '/data/images/2006/answer/2006-二-a2gt.svg', w: 1948, h: 1317 };
(window.BUPT801.figures["2006"] = window.BUPT801.figures["2006"] || {}).a5psd1 = { src: '/data/images/2006/answer/2006-五-a5psd1.svg', w: 1948, h: 706 };
(window.BUPT801.figures["2006"] = window.BUPT801.figures["2006"] || {}).a5psd2 = { src: '/data/images/2006/answer/2006-五-a5psd2.svg', w: 1948, h: 881 };
(window.BUPT801.figures["2006"] = window.BUPT801.figures["2006"] || {}).a8const = { src: '/data/images/2006/answer/2006-八-a8const.svg', w: 1948, h: 986 };
(window.BUPT801.figures["2006"] = window.BUPT801.figures["2006"] || {}).a10lfsr = { src: '/data/images/2006/answer/2006-十-a10lfsr.svg', w: 1948, h: 515 };
(window.BUPT801.figures["2006"] = window.BUPT801.figures["2006"] || {}).a12const = { src: '/data/images/2006/answer/2006-十二-a12const.svg', w: 1948, h: 1635 };

(window.BUPT801.figureMeta["2006"] = window.BUPT801.figureMeta["2006"] || {}).q2mf = { q: "题二", kind: "paper", desc: "对脉冲 g(t) 匹配的匹配滤波器框图：输入分两路，直通(+ )与延时 T 后(−)送入加法器，再接积分器 ∫₋∞ᵗ(·)dt，虚线框整体记 H(f)" };
(window.BUPT801.figureMeta["2006"] = window.BUPT801.figureMeta["2006"] || {}).q5pam = { q: "题五", kind: "paper", desc: "图(a) 冲激序列 s(t)=Σaₙδ(t−nT) 经脉冲成型滤波器得 y(t)=Σaₙg(t−nT)，t=kT+T/2 处开关取样输出 yₖ；图(b) g(t) 为 0~T 方波；图(c) g(t) 为 0~2T 方波" };
(window.BUPT801.figureMeta["2006"] = window.BUPT801.figureMeta["2006"] || {}).q10dsss = { q: "题十", kind: "paper", desc: "直接序列扩频系统框图：d(t) 先与 m 序列(+1/−1)相乘(A 点)，再乘 cos2πf_ct(B 点)得 C 点已调信号，加噪后相干解调(2cos2πf_ct)并经 c(t) 解扩，[kT,(k+1)T] 相关积分→开关 rₖ→判决" };
(window.BUPT801.figureMeta["2006"] = window.BUPT801.figureMeta["2006"] || {}).q12enc = { q: "题十二", kind: "paper", desc: "图(a) 1/3 率卷积编码器（上）：输入经 D→D 两级移存，b₁=输入，上⊕=输入⊕D₂ 出 b₂，下⊕=输入⊕D₁⊕D₂ 出 b₃，b₁b₂b₃ 送 8PSK；图(b) 8PSK 星座（下）：s₁=000/s₂=001/s₃=011 已标，s₄~s₈ 留 xxx 待标。原卷两图并排，入库纵向合成以保证显示清晰" };
(window.BUPT801.figureMeta["2006"] = window.BUPT801.figureMeta["2006"] || {}).a2gt = { q: "题二-2", kind: "answer", desc: "g(t)=h(T−t) 的波形：0~T 幅度 1 的方波" };
(window.BUPT801.figureMeta["2006"] = window.BUPT801.figureMeta["2006"] || {}).a5psd1 = { q: "题五-1", kind: "answer", desc: "g(t) 为 0~T 方波时 y(t) 功率谱：T·sinc²(fT)，主瓣 ±1/T、零点在 1/T 整数倍，旁瓣 sinc² 衰减" };
(window.BUPT801.figureMeta["2006"] = window.BUPT801.figureMeta["2006"] || {}).a5psd2 = { q: "题五-2", kind: "answer", desc: "g(t) 为 0~2T 方波时 y(t) 功率谱：4T·sinc²(2fT)，主瓣 ±1/2T（虚线标注 −1/2T、1/2T），轴上 −1/T、1/T 为第二零点" };
(window.BUPT801.figureMeta["2006"] = window.BUPT801.figureMeta["2006"] || {}).a8const = { q: "题八-1", kind: "answer", desc: "导频型 2PSK 星座：两点 (±A√((1−k²)T_b)/2, Ak√T_b/2) 关于 Q 轴对称（V 形连线到原点），I 分量随比特反号、Q 导频分量不变" };
(window.BUPT801.figureMeta["2006"] = window.BUPT801.figureMeta["2006"] || {}).a10lfsr = { q: "题十-1", kind: "answer", desc: "f(x)=1+x+x⁴ 的 m 序列发生器：4 级移位寄存器（D□□D），第 1 级输出与末级输出经模 2 加反馈回第 1 级输入，输出取自末级，周期 p=15" };
(window.BUPT801.figureMeta["2006"] = window.BUPT801.figureMeta["2006"] || {}).a12const = { q: "题十二-2", kind: "answer", desc: "8PSK 格雷码星座标注：s₁=000/s₂=001/s₃=011/s₄=010/s₅=110/s₆=111/s₇=101/s₈=100，相邻符号汉明距离 1，s₁ 相位 π/8 起逆时针每 π/4 递增" };
