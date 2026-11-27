// 2008 图库注册表 —— 由 tools/emit_figures.mjs / server 启动同步自动生成；
// 源文件：data/images/2008/**（原卷截图，唯一维护对象）；勿手改本文件
// 每个 key 注册为位图描述符 { src, w, h }，前端 figToSvg() 包成 svg 外壳显示
window.BUPT801 = window.BUPT801 || {};
window.BUPT801.figures = window.BUPT801.figures || {};
window.BUPT801.figureMeta = window.BUPT801.figureMeta || {};

(window.BUPT801.figures["2008"] = window.BUPT801.figures["2008"] || {}).q2sys = { src: '/data/images/2008/2008-二-q2sys.svg', w: 1948, h: 451 };
(window.BUPT801.figures["2008"] = window.BUPT801.figures["2008"] || {}).q3mt = { src: '/data/images/2008/2008-三-q3mt.svg', w: 1948, h: 891 };
(window.BUPT801.figures["2008"] = window.BUPT801.figures["2008"] || {}).q3ssb = { src: '/data/images/2008/2008-三-q3ssb.svg', w: 1948, h: 700 };
(window.BUPT801.figures["2008"] = window.BUPT801.figures["2008"] || {}).q5recv = { src: '/data/images/2008/2008-五-q5recv.svg', w: 1948, h: 397 };
(window.BUPT801.figures["2008"] = window.BUPT801.figures["2008"] || {}).q6sig = { src: '/data/images/2008/2008-六-q6sig.svg', w: 1948, h: 473 };
(window.BUPT801.figures["2008"] = window.BUPT801.figures["2008"] || {}).q7quant = { src: '/data/images/2008/2008-七-q7quant.svg', w: 1948, h: 639 };
(window.BUPT801.figures["2008"] = window.BUPT801.figures["2008"] || {}).q9trellis = { src: '/data/images/2008/2008-九-q9trellis.svg', w: 1948, h: 676 };
(window.BUPT801.figures["2008"] = window.BUPT801.figures["2008"] || {}).q10mod = { src: '/data/images/2008/2008-十-q10mod.svg', w: 1948, h: 970 };
(window.BUPT801.figures["2008"] = window.BUPT801.figures["2008"] || {}).a6const = { src: '/data/images/2008/answer/2008-六-a6const.svg', w: 1948, h: 1301 };
(window.BUPT801.figures["2008"] = window.BUPT801.figures["2008"] || {}).a9state = { src: '/data/images/2008/answer/2008-九-a9state.svg', w: 1948, h: 764 };
(window.BUPT801.figures["2008"] = window.BUPT801.figures["2008"] || {}).a10enc = { src: '/data/images/2008/answer/2008-十-a10enc.svg', w: 1948, h: 504 };
(window.BUPT801.figures["2008"] = window.BUPT801.figures["2008"] || {}).a10psd = { src: '/data/images/2008/answer/2008-十-a10psd.svg', w: 1948, h: 431 };
(window.BUPT801.figures["2008"] = window.BUPT801.figures["2008"] || {}).a11acf = { src: '/data/images/2008/answer/2008-十一-a11acf.svg', w: 1948, h: 569 };

(window.BUPT801.figureMeta["2008"] = window.BUPT801.figureMeta["2008"] || {}).q2sys = { q: "题二", kind: "paper", desc: "随机过程过系统框图：X(t) 分两支，直通与延迟 T 后相加，再经微分器 d/dt 输出 Y(t)" };
(window.BUPT801.figureMeta["2008"] = window.BUPT801.figureMeta["2008"] || {}).q3mt = { q: "题三-1", kind: "paper", desc: "消息信号 m(t) 梯形波：0~1s 线性升到 10⁵ V，1~3s 平顶，3~4s 降回 0，单位 V" };
(window.BUPT801.figureMeta["2008"] = window.BUPT801.figureMeta["2008"] || {}).q3ssb = { q: "题三-2", kind: "paper", desc: "SSB/FDM 与 FM 复合调制框图：m₁(t)…m₁₂(t) 12 路输入 SSB FDM 复用后再 FM 调制输出 s(t)" };
(window.BUPT801.figureMeta["2008"] = window.BUPT801.figureMeta["2008"] || {}).q5recv = { q: "题五", kind: "paper", desc: "BPSK 相干接收机框图：sᵢ(t)+n_w(t) 与 A cos2πfct 相乘→基带匹配滤波器 h(t)=g(−t)（√H升(f)）→t=t₀ 抽样→判决→输出" };
(window.BUPT801.figureMeta["2008"] = window.BUPT801.figureMeta["2008"] || {}).q6sig = { q: "题六-1", kind: "paper", desc: "0≤t≤4 的三个信号波形：f₁(t) 前半 +1/2 后半 −1/2，f₂(t) 全程 +1/2，f₃(t) 按 1s 交替 ±1/2" };
(window.BUPT801.figureMeta["2008"] = window.BUPT801.figureMeta["2008"] || {}).q7quant = { q: "题七-1", kind: "paper", desc: "X→量化器→Y 及其量化特性曲线：判决门限 −1、0、1，输出电平 ±0.5、±1.5" };
(window.BUPT801.figureMeta["2008"] = window.BUPT801.figureMeta["2008"] || {}).q9trellis = { q: "题九", kind: "paper", desc: "(2,1,3) 卷积码网格图：状态 a=00/b=01/c=10/d=11 共 8 拍，实线=输入0、虚线=输入1，分支标输出码组" };
(window.BUPT801.figureMeta["2008"] = window.BUPT801.figureMeta["2008"] || {}).q10mod = { q: "题十", kind: "paper", desc: "4 路 OFDM 式调制框图：R_b→(2,1,3)卷积码器→串并转换→4 路 16QAM（载频 f_c+iΔf）→相加输出 s(t)" };
(window.BUPT801.figureMeta["2008"] = window.BUPT801.figureMeta["2008"] || {}).a6const = { q: "题六-2", kind: "answer", desc: "QPSK（轴上空心圈，半径 1）与 8PSK（对角实心点，半径 r）叠画星座图，标注 1 与 √2 几何关系" };
(window.BUPT801.figureMeta["2008"] = window.BUPT801.figureMeta["2008"] || {}).a9state = { q: "题九-2", kind: "answer", desc: "状态转移图：a(00)/b(01)/c(10)/d(11)，实线=输入0、虚线=输入1，弧上标「输出(输入)」" };
(window.BUPT801.figureMeta["2008"] = window.BUPT801.figureMeta["2008"] || {}).a10enc = { q: "题十-1", kind: "answer", desc: "(2,1,3) 卷积码编码器框图：输入经两级 D 移存，上支 ⊕ 出 c₁=g₁=1+x²、下支 ⊕ 出 c₂=g₂=x+x²，开关轮换输出" };
(window.BUPT801.figureMeta["2008"] = window.BUPT801.figureMeta["2008"] || {}).a10psd = { q: "题十-3", kind: "answer", desc: "s(t) 功率谱密度：4 个 sinc² 主瓣中心 f_c、f_c+1、f_c+2、f_c+3 MHz，支撑区 f_c−1~f_c+4 MHz" };
(window.BUPT801.figureMeta["2008"] = window.BUPT801.figureMeta["2008"] || {}).a11acf = { q: "题十一-1", kind: "answer", desc: "双极性 m 序列波形自相关函数 R(τ)：周期 NT_c 三角峰（高 2、底宽 2T_c），峰间平坦 −2/N" };
