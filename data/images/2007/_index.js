// 2007 图库注册表 —— 由 tools/emit_figures.mjs / server 启动同步自动生成；
// 源文件：data/images/2007/**（原卷截图，唯一维护对象）；勿手改本文件
// 每个 key 注册为位图描述符 { src, w, h }，前端 figToSvg() 包成 svg 外壳显示
window.BUPT801 = window.BUPT801 || {};
window.BUPT801.figures = window.BUPT801.figures || {};
window.BUPT801.figureMeta = window.BUPT801.figureMeta || {};

(window.BUPT801.figures["2007"] = window.BUPT801.figures["2007"] || {}).q2waves = { src: '/data/images/2007/2007-二-q2waves.svg', w: 1948, h: 559 };
(window.BUPT801.figures["2007"] = window.BUPT801.figures["2007"] || {}).q2vco = { src: '/data/images/2007/2007-二-q2vco.svg', w: 1948, h: 574 };
(window.BUPT801.figures["2007"] = window.BUPT801.figures["2007"] || {}).q3recv = { src: '/data/images/2007/2007-三-q3recv.svg', w: 1948, h: 535 };
(window.BUPT801.figures["2007"] = window.BUPT801.figures["2007"] || {}).q6psk8 = { src: '/data/images/2007/2007-六-q6psk8.svg', w: 1948, h: 1410 };
(window.BUPT801.figures["2007"] = window.BUPT801.figures["2007"] || {}).q7pdf = { src: '/data/images/2007/2007-七-q7pdf.svg', w: 1948, h: 1175 };
(window.BUPT801.figures["2007"] = window.BUPT801.figures["2007"] || {}).q10state = { src: '/data/images/2007/2007-十-q10state.svg', w: 1948, h: 1133 };
(window.BUPT801.figures["2007"] = window.BUPT801.figures["2007"] || {}).q11lfsr = { src: '/data/images/2007/2007-十一-q11lfsr.svg', w: 1948, h: 471 };
(window.BUPT801.figures["2007"] = window.BUPT801.figures["2007"] || {}).a2wave = { src: '/data/images/2007/answer/2007-二-a2wave.svg', w: 1948, h: 544 };
(window.BUPT801.figures["2007"] = window.BUPT801.figures["2007"] || {}).a5h = { src: '/data/images/2007/answer/2007-五-a5h.svg', w: 1948, h: 1109 };
(window.BUPT801.figures["2007"] = window.BUPT801.figures["2007"] || {}).a5y = { src: '/data/images/2007/answer/2007-五-a5y.svg', w: 1948, h: 1082 };
(window.BUPT801.figures["2007"] = window.BUPT801.figures["2007"] || {}).a6space = { src: '/data/images/2007/answer/2007-六-a6space.svg', w: 1948, h: 425 };
(window.BUPT801.figures["2007"] = window.BUPT801.figures["2007"] || {}).a8huff = { src: '/data/images/2007/answer/2007-八-a8huff.svg', w: 1948, h: 758 };
(window.BUPT801.figures["2007"] = window.BUPT801.figures["2007"] || {}).a10enc = { src: '/data/images/2007/answer/2007-十-a10enc.svg', w: 1948, h: 729 };

(window.BUPT801.figureMeta["2007"] = window.BUPT801.figureMeta["2007"] || {}).q2waves = { q: "题二-1", kind: "paper", desc: "消息信号 m₁(t)（正负交替三角波，周期 2s）与 m₂(t)（全正三角波，周期 1s）波形图并排" };
(window.BUPT801.figureMeta["2007"] = window.BUPT801.figureMeta["2007"] || {}).q2vco = { q: "题二-2", kind: "paper", desc: "调频器框图：b(t)=Σaₙg_T(t−nT_b) 双极性不归零矩形脉冲序列 → VCO（中心频率 f_c，频率频移常数 K_f=0.5）→ 相位连续 2FSK 信号" };
(window.BUPT801.figureMeta["2007"] = window.BUPT801.figureMeta["2007"] || {}).q3recv = { q: "题三", kind: "paper", desc: "最佳接收框图：r(t)=s_i(t)+n_w(t) 分两支与 s₁(t)/s₂(t) 相乘→∫₀^Tb()dt→t=T_b 开关取 r₁/r₂→y=r₁−r₂→判决（l≷V_th 取 s₁/s₂）" };
(window.BUPT801.figureMeta["2007"] = window.BUPT801.figureMeta["2007"] || {}).q6psk8 = { q: "题六-2", kind: "paper", desc: "8PSK 星座图：半径 √E_s 圆上 s₁~s₈ 逆时针均匀分布，s₁ 在 f₁ 轴上，d_min=2√E_s sin(π/8)，阴影扇形 ±π/8" };
(window.BUPT801.figureMeta["2007"] = window.BUPT801.figureMeta["2007"] || {}).q7pdf = { q: "题七", kind: "paper", desc: "幅度概率密度 p(x)：−2≤x<0 线性升至 a、0≤x≤2 恒为 a，横轴标注 −2/0/2" };
(window.BUPT801.figureMeta["2007"] = window.BUPT801.figureMeta["2007"] || {}).q10state = { q: "题十", kind: "paper", desc: "卷积码部分状态图：状态 00/01/10/11 四框，实线=输入 0、虚线=输入 1，弧上标「输出(输入)」共 8 支路" };
(window.BUPT801.figureMeta["2007"] = window.BUPT801.figureMeta["2007"] || {}).q11lfsr = { q: "题十一", kind: "paper", desc: "线性反馈移位寄存器框图：5 级 D（初始 a₄=1,a₃=0,a₂=0,a₁=0,a₀=0），a₃⊕a₀ 反馈回输入端，a₀ 端输出" };
(window.BUPT801.figureMeta["2007"] = window.BUPT801.figureMeta["2007"] || {}).a2wave = { q: "题二-1", kind: "answer", desc: "已调信号波形：s₁(t)=Am₁(t)sin8πt（包络正负交替、过零倒相）与 s₂(t)=Am₂(t)sin8πt（包络恒正）并排，虚线包络 ±A|m(t)|" };
(window.BUPT801.figureMeta["2007"] = window.BUPT801.figureMeta["2007"] || {}).a5h = { q: "题五", kind: "answer", desc: "匹配滤波器冲激响应 h(t)=A cos(8πt/T)（0≤t≤T 四个完整余弦周期），标注 +A/O/−A/T" };
(window.BUPT801.figureMeta["2007"] = window.BUPT801.figureMeta["2007"] || {}).a5y = { q: "题五", kind: "answer", desc: "匹配滤波输出 y(t)：菱形（三角）包络 ±E 内充 f_c=4/T 余弦振荡，峰在 t=T，支撑 0~2T，标注 T/2T/t" };
(window.BUPT801.figureMeta["2007"] = window.BUPT801.figureMeta["2007"] || {}).a6space = { q: "题六-1", kind: "answer", desc: "2PSK 一维信号空间图：f₁(t) 轴上 s₂=−√E_b 与 s₁=+√E_b 两个实心点" };
(window.BUPT801.figureMeta["2007"] = window.BUPT801.figureMeta["2007"] || {}).a8huff = { q: "题八", kind: "answer", desc: "哈夫曼编码合并图：0.02+0.03→0.05→+0.08→0.13→+0.12→0.25→+0.35→0.60→+0.40→1.0，分支标 0/1，右列码字 1/000/001/011/0100/01010/01011" };
(window.BUPT801.figureMeta["2007"] = window.BUPT801.figureMeta["2007"] || {}).a10enc = { q: "题十", kind: "answer", desc: "卷积码编码器框图：输入 d 经两级 D 移存，上支 ⊕（d⊕D₁ 输出）出 c₁=g₁=1+x，下支 ⊕（d⊕D₂ 输出）出 c₂=g₂=1+x²" };
