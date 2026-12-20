// 2001 · 答案与解析 —— 与 data/questions/2001/paper.js 按题目 id 对应
// 答案口径：灰虎考研《北邮801历年真题答案》2001 年参考答案（十道大题 8/10/12/8/9/10/10/11/11/11 = 100 分）。
// 全部答案先独立推导再对照灰虎，结论逐项一致；数值/代数程序化验算见 tools/verify_2001.py
//（HDB3/双相码再编码回验、三种波形的傅里叶变换数值积分、升余弦成形的奈奎斯特折叠判据、相关接收机误码率蒙特卡洛、
//  QPSK 两支路均值/方差/误符号率的蒙特卡洛）。
// 图件：本年全部为矢量重绘 SVG；二 群时延测量框图、六 |H(f)|~f 曲线、七 TDM 装置、八 功率谱与两种非相干解调器
// 均在解析原位 [[fig:]] 插入。
window.BUPT801 = window.BUPT801 || {};
window.BUPT801.answers = window.BUPT801.answers || {};
window.BUPT801.answers["2001"] = {
  // ---------------- 一、（8 分）FM 系统的特点 ----------------
  "2001-一": {
    "sol": {
      "intro": "答案：FM 是非线性（角度）调制；占用带宽宽；抗噪声性能强；恒包络；可以非相干解调。",
      "steps": [
        {
          "q": "FM 系统的主要特点",
          "body": [
            "**非线性（角度）调制**：已调信号 $s(t)=A\\cos\\left[2\\pi f_c t+K_f\\displaystyle\\int m(\\tau)\\,\\mathrm{d}\\tau\\right]$，信息承载在瞬时频率上，不满足叠加原理，频谱不是调制信号频谱的线性搬移。",
            "**带宽宽**：卡森公式 $B\\approx 2(m_f+1)f_m$（$m_f=\\Delta f/f_m$ 为调频指数），大于 AM/DSB 的 $2f_m$，更远大于 SSB 的 $f_m$，因此频带利用率低。",
            "**抗噪声性能强**：大信噪比时输出信噪比高于 AM/DSB，制度增益 $G_{FM}=3m_f^2(m_f+1)$，可以用更宽的带宽换取输出信噪比；代价是小信噪比时存在门限效应。",
            "**恒包络**：包络与调制信号无关、始终恒定，对信道的幅度非线性和幅度衰落不敏感，发端可以用高效率的非线性功率放大器，解调前可以加限幅器。",
            "**可非相干解调**：限幅器 + 鉴频器即可解调，不需要载波同步，设备比 SSB 的相干解调简单。"
          ],
          "ans": "非线性调制、带宽宽、抗噪声性能强、恒包络、非相干解调。"
        }
      ],
      "summary": "FM 的五个特点：非线性调制、带宽宽、抗噪声性能强、恒包络、可非相干解调。",
      "pitfalls": [
        "与参考答案逐项一致。补充记忆：带宽与抗噪声性能是一对权衡——调频指数越大带宽越宽、制度增益越高；门限效应是宽带 FM 解调器的固有缺陷，不是「带宽换来的」。"
      ]
    }
  },

  // ---------------- 二、（10 分）群时延特性 ----------------
  "2001-二": {
    "sol": {
      "intro": "答案：$\\tau_G(f)=-\\dfrac{1}{2\\pi}\\dfrac{\\mathrm{d}\\varphi(f)}{\\mathrm{d}f}$；带内群时延为常数时带通信号的包络无失真传输，否则产生包络失真；测量时把 $\\cos 2\\pi f_m t\\cdot\\cos 2\\pi f t$ 送入待测信道，测其包络经过信道后的时延，逐点改变 $f$ 即得 $\\tau_G(f)$。",
      "steps": [
        {
          "q": "群时延特性的定义",
          "body": [
            "设信道传输特性 $H(f)=|H(f)|\\mathrm{e}^{\\mathrm{j}\\varphi(f)}$。频率为 $f$ 的单频分量通过信道后的相移为 $\\varphi(f)$，其**时延特性**（绝对时延）为",
            "$$\\tau(f)=-\\frac{\\varphi(f)}{2\\pi f}$$",
            "对已调的带通信号，有意义的是**包络**经过信道的时延。取一双边带测试信号",
            "$$\\cos 2\\pi f_m t\\cdot\\cos 2\\pi f t=\\frac{1}{2}\\left[\\cos 2\\pi(f+f_m)t+\\cos 2\\pi(f-f_m)t\\right],$$",
            "两条谱线 $f\\pm f_m$ 经信道后分别附加相移 $\\varphi(f\\pm f_m)$，相加后仍是 $\\cos 2\\pi f_m t$ 与 $\\cos 2\\pi f t$ 的乘积，其中包络因子为",
            "$$\\cos\\left[2\\pi f_m t+\\frac{\\varphi(f+f_m)-\\varphi(f-f_m)}{2}\\right]\\approx\\cos\\left[2\\pi f_m\\left(t-\\tau_G(f)\\right)\\right],\\qquad \\tau_G(f)=-\\frac{1}{2\\pi}\\frac{\\mathrm{d}\\varphi(f)}{\\mathrm{d}f}$$",
            "$\\tau_G(f)$ 称为信道的**群时延特性**（包络时延特性）。"
          ],
          "ans": "$\\tau_G(f)=-\\dfrac{1}{2\\pi}\\dfrac{\\mathrm{d}\\varphi(f)}{\\mathrm{d}f}$（相频特性斜率的负值，单位 s）。"
        },
        {
          "q": "对信号传输的影响",
          "body": [
            "在信号所占带宽内**群时延为常数**（相频特性是直线）时，包络的各个频率分量经历相同的时延，带通信号的包络无失真传输——这是包络无失真的充要条件；载波本身的相移可以失真，不影响包络。",
            "群时延随频率变化（相位非线性）时，包络各频率分量的时延不同，产生**群时延失真**：模拟话音/图像信号的波形畸变；数字已调信号的码元波形被展宽，形成码间串扰，误码率上升。",
            "对低通型（基带）信号，无失真传输要求时延特性 $\\tau(f)$ 为常数（幅频特性平坦、相频特性线性）。"
          ],
          "ans": "带内群时延为常数 → 包络无失真；群时延非常数 → 包络失真（数字系统表现为码间串扰）。"
        },
        {
          "q": "测量方法框图与工作原理",
          "body": [
            "[[fig:a2gd]]",
            "**工作原理**：振荡器产生 $\\cos 2\\pi f t$，与低频信号 $\\cos 2\\pi f_m t$ 相乘得到 AM 测试信号，送入待测信道；接收端用包络检波器取出包络 $\\cos\\left[2\\pi f_m\\left(t-\\tau_G(f)\\right)\\right]$，与发端参考包络 $\\cos 2\\pi f_m t$ 比较相位（或直接测过零点时延），时延值就是载频 $f$ 处的群时延 $\\tau_G(f)$。",
            "在信道带宽范围内逐点改变载频 $f$，测出各点的包络时延，就得到信道的群时延特性曲线 $\\tau_G(f)\\sim f$。要求 $f_m\\ll$ 信道带宽，保证 $f\\pm f_m$ 处的相频特性近似线性。"
          ],
          "ans": "AM 测试信号 $\\cos 2\\pi f_m t\\cos 2\\pi f t$ → 待测信道 → 测包络时延 $=\\tau_G(f)$；改变 $f$ 逐点测得 $\\tau_G(f)$ 曲线。"
        }
      ],
      "summary": "$\\tau_G(f)=-\\dfrac{1}{2\\pi}\\dfrac{\\mathrm{d}\\varphi(f)}{\\mathrm{d}f}$；带内群时延为常数是包络无失真的条件；用 AM 测试信号测包络时延即可测得群时延特性。",
      "pitfalls": [
        "与参考答案一致。易混点：时延特性 $\\tau(f)=-\\varphi(f)/(2\\pi f)$ 是绝对时延，群时延 $\\tau_G(f)=-\\varphi'(f)/(2\\pi)$ 是包络时延，两者只差一个「对 $f$ 求导」。参考答案说「群时延为常数是带通信号包络无失真的**必要**条件」——严格说同时也是充分条件（对窄带带通信号）。"
      ]
    }
  },

  // ---------------- 三、（12 分）SSB 相干解调的信噪比与制度增益 ----------------
  "2001-三": {
    "sol": {
      "intro": "答案：$\\gamma_i=\\dfrac{N_m}{2N_0}$，$\\gamma_o=\\dfrac{N_m}{2N_0}$，调制制度增益 $G=1$。",
      "steps": [
        {
          "q": "调制器输出：下边带信号",
          "body": [
            "相移法单边带调制器：$m(t)$ 分别乘以 $\\cos 2\\pi f_c t$ 和 $\\sin 2\\pi f_c t$（$-90^\\circ$ 移相对 $m(t)$ 的所有频率分量移相，得到希尔伯特变换 $\\hat m(t)$），相加后",
            "$$s_m(t)=m(t)\\cos 2\\pi f_c t+\\hat m(t)\\sin 2\\pi f_c t$$",
            "是**下边带（LSB）**信号（「+」为下边带，「−」为上边带），带宽为 $f_m$，占 $[f_c-f_m,\\,f_c]$；因此 BPF 的带宽取 $B=f_m$。"
          ],
          "ans": "$s_m(t)=m(t)\\cos 2\\pi f_c t+\\hat m(t)\\sin 2\\pi f_c t$，下边带信号，带宽 $f_m$。"
        },
        {
          "q": "解调器输入信噪比",
          "body": [
            "单边带信号的平均功率等于调制信号的平均功率（希尔伯特变换不改变功率）：",
            "$$S_i=\\overline{s_m^2(t)}=P_m=\\int_{-\\infty}^{+\\infty}P_m(f)\\,\\mathrm{d}f=\\frac{1}{2}\\cdot 2f_m\\cdot\\frac{N_m}{2}=\\frac{N_m f_m}{2}$$",
            "（$P_m(f)$ 是底为 $2f_m$、高为 $N_m/2$ 的三角形，面积即上式。）",
            "BPF 让噪声的单边带通过，输入噪声功率 $N_i=N_0 B=N_0 f_m$，所以",
            "$$\\gamma_i=\\frac{S_i}{N_i}=\\frac{N_m f_m/2}{N_0 f_m}=\\frac{N_m}{2N_0}$$"
          ],
          "ans": "$S_i=\\dfrac{N_m f_m}{2}$，$N_i=N_0 f_m$，$\\gamma_i=\\dfrac{N_m}{2N_0}$。"
        },
        {
          "q": "解调器输出信噪比",
          "body": [
            "相干解调乘以 $2\\cos 2\\pi f_c t$ 再低通（以下按乘 $\\cos 2\\pi f_c t$ 计，信号与噪声同乘 $1/2$，不影响比值）。",
            "信号：$s_m(t)\\cos 2\\pi f_c t$ 的低频部分是 $\\frac{1}{2}m(t)$，故 $S_o=\\dfrac{1}{4}P_m=\\dfrac{N_m f_m}{8}$。",
            "噪声：BPF 输出的窄带噪声 $n_i(t)=n_c(t)\\cos 2\\pi f_c t-n_s(t)\\sin 2\\pi f_c t$，相乘后低通得 $n_o(t)=\\dfrac{1}{2}n_c(t)$，故 $N_o=\\dfrac{1}{4}N_i=\\dfrac{N_0 f_m}{4}$。",
            "$$\\gamma_o=\\frac{S_o}{N_o}=\\frac{N_m f_m/8}{N_0 f_m/4}=\\frac{N_m}{2N_0}$$"
          ],
          "ans": "$S_o=\\dfrac{N_m f_m}{8}$，$N_o=\\dfrac{N_0 f_m}{4}$，$\\gamma_o=\\dfrac{N_m}{2N_0}$。"
        },
        {
          "q": "调制制度增益",
          "body": [
            "$$G=\\frac{\\gamma_o}{\\gamma_i}=1$$",
            "SSB 的制度增益为 1（DSB 为 2）。这并不意味着 SSB 的抗噪声性能比 DSB 差一倍：在相同的发送功率、相同的噪声谱密度下，两者的解调输出信噪比相同——DSB 的输入信号功率中有一半被 BPF 滤掉了（带宽是 SSB 的两倍），制度增益的分母不同。"
          ],
          "ans": "$G=1$。"
        }
      ],
      "summary": "$\\gamma_i=\\gamma_o=\\dfrac{N_m}{2N_0}$，$G=1$；SSB 相干解调的输出信噪比等于输入信噪比。",
      "pitfalls": [
        "与参考答案一致。两个易错点：① 输入信号功率不是 $2P_m$——相移法 SSB 中两路信号的功率都等于 $P_m/2$（交叉项平均功率为零），合计正好是 $P_m$；② BPF 带宽是 $f_m$ 而不是 $2f_m$，因为单边带信号只占一个边带。"
      ]
    }
  },

  // ---------------- 四、（8 分）HDB3 与双相码译码 ----------------
  "2001-四": {
    "sol": {
      "intro": "答案：(1) $100000000011$；(2) $1100101$。",
      "steps": [
        {
          "q": "(1) HDB3 译码",
          "body": [
            "HDB3 中传号的极性必须交替出现（AMI 规则），破坏点 $V$ 是与前一个非零符号**同极性**的符号。译码步骤：",
            "① 找出所有 $V$；② 每个 $V$ 连同它前面的 3 位一起清零（若 $V$ 前第 3 位非零且与 $V$ 同极性，说明是 $B00V$ 取代节，$B$ 也清零）；③ 其余 $+1/-1$ 都还原为 1，0 保持 0。",
            "题给序列共 12 个符号：",
            "$$+1\\;\\;0\\;\\;0\\;\\;0\\;\\;\\boxed{+1}\\;\\;\\boxed{-1}\\;\\;0\\;\\;0\\;\\;\\boxed{-1}\\;\\;0\\;\\;+1\\;\\;-1$$",
            "第 5 位 $+1$ 与前一个非零符号（第 1 位 $+1$）同极性 → 是 $V$，第 2~5 位 $000V$ 清零；第 9 位 $-1$ 与前一个非零符号（第 6 位 $-1$）同极性 → 是 $V$，而它前面的第 6 位 $-1$ 与 $V$ 同极性，是取代节的 $B$，第 6~9 位 $B00V$ 整节清零。",
            "剩下第 1、11、12 位的三个传号 → 信息码 $1\\;0000\\;0000\\;11$，即",
            "$$100000000011$$",
            "**回验（再编码）**：$1\\to+1$；随后 4 个 0，前一取代节之后只有奇数个传号 → 用 $000V$，$V$ 取前一个传号的极性 $+1$；再 4 个 0，此时 $V$ 之后传号数为偶数 → 用 $B00V$，$B$ 与前面的 $V$ 反极性取 $-1$，$V$ 与 $B$ 同极性取 $-1$；最后两个 1 交替取 $+1$、$-1$。得到的正是 $10001\\text{-}100\\text{-}101\\text{-}1$。"
          ],
          "ans": "100000000011（12 位）。"
        },
        {
          "q": "(2) 双相码译码",
          "body": [
            "双相码（Manchester 码）用「01」表示 0、「10」表示 1，每位信息码占两个码元宽度。从左起每两位一组：",
            "$$10\\;|\\;10\\;|\\;01\\;|\\;01\\;|\\;10\\;|\\;01\\;|\\;10$$",
            "$$\\downarrow\\quad\\downarrow\\quad\\downarrow\\quad\\downarrow\\quad\\downarrow\\quad\\downarrow\\quad\\downarrow$$",
            "$$1\\qquad 1\\qquad 0\\qquad 0\\qquad 1\\qquad 0\\qquad 1$$",
            "每一组都恰为 10 或 01，分组自洽。"
          ],
          "ans": "1100101（7 位）。"
        }
      ],
      "summary": "(1) HDB3 码 $10001\\text{-}100\\text{-}101\\text{-}1$ → $100000000011$；(2) 双相码 $10100101100110$ → $1100101$。",
      "pitfalls": [
        "与参考答案一致。HDB3 译码最常见的错：只把 $V$ 本身清零、漏掉它前面的三个 0，或把 $B00V$ 中的 $B$ 误当成传号 1（那样会多出一个 1）。判断口诀：与前一个非零符号同极性的是 $V$；$V$ 前三位若全为 0 则是 $000V$，若第 3 位与 $V$ 同极性则是 $B00V$。"
      ]
    }
  },

  // ---------------- 五、（9 分）三种波形的离散谱 ----------------
  "2001-五": {
    "sol": {
      "intro": "答案：(a) 不存在；(b) 存在；(c) 存在。",
      "steps": [
        {
          "q": "随机二进制序列功率谱中的离散谱",
          "body": [
            "码元波形为 $g(t)$（这里 $g(t)=\\pm s(t)$）、码元取值 $a_n$ 独立随机时，双极性基带信号的双边功率谱密度为",
            "$$P(f)=\\frac{\\sigma_a^2}{T_s}|G(f)|^2+\\frac{m_a^2}{T_s^2}\\sum_{k=-\\infty}^{+\\infty}\\left|G\\left(\\frac{k}{T_s}\\right)\\right|^2\\delta\\left(f-\\frac{k}{T_s}\\right)$$",
            "其中 $m_a=E[a_n]$，$\\sigma_a^2=E[a_n^2]-m_a^2$。离散谱只可能出现在 $f=kf_s$（$f_s=1/T_s$）处，其功率为 $\\dfrac{m_a^2}{T_s^2}\\left|G\\left(\\dfrac{k}{T_s}\\right)\\right|^2$。",
            "本题 0（概率 0.3）发 $s(t)$、1（概率 0.7）发 $-s(t)$，即 $a_n\\in\\{+1,-1\\}$：",
            "$$m_a=0.3\\times 1+0.7\\times(-1)=-0.4\\ne 0$$",
            "所以 $f_s=1/T_s$ 处**存在离散谱的充要条件是 $G(f_s)\\ne 0$**（$m_a\\ne 0$ 已满足），只需逐个检查三种波形在 $f=f_s$ 处的傅里叶变换。"
          ],
          "ans": "离散谱功率 $=\\dfrac{m_a^2}{T_s^2}|G(kf_s)|^2$，$m_a=-0.4$；$f_s$ 处有无离散谱取决于 $G(f_s)$ 是否为零。"
        },
        {
          "q": "(a) 全宽矩形脉冲",
          "body": [
            "$s(t)$ 是宽度为 $T_s$（从 $-T_s/2$ 到 $T_s/2$）、幅度为 1 的矩形脉冲，",
            "$$G(f)=T_s\\,\\mathrm{sinc}(fT_s),\\qquad \\mathrm{sinc}(x)=\\frac{\\sin \\pi x}{\\pi x}$$",
            "$$G(f_s)=T_s\\,\\mathrm{sinc}(1)=0$$",
            "所以**不存在** $f_s=1/T_s$ 的离散谱分量。"
          ],
          "ans": "(a) $G(f_s)=0$，不存在 $f_s$ 的离散谱。"
        },
        {
          "q": "(b) 窄矩形脉冲",
          "body": [
            "$s(t)$ 是宽度为 $T_s/4$（从 $-T_s/8$ 到 $T_s/8$）的矩形脉冲，",
            "$$G(f)=\\frac{T_s}{4}\\,\\mathrm{sinc}\\left(\\frac{fT_s}{4}\\right),\\qquad G(f_s)=\\frac{T_s}{4}\\,\\mathrm{sinc}\\left(\\frac{1}{4}\\right)\\approx 0.225\\,T_s\\ne 0$$",
            "**存在** $f_s$ 的离散谱分量，其功率为",
            "$$\\frac{m_a^2}{T_s^2}|G(f_s)|^2=\\frac{0.16}{16}\\,\\mathrm{sinc}^2\\left(\\frac{1}{4}\\right)\\approx 8.1\\times 10^{-3}$$"
          ],
          "ans": "(b) $G(f_s)\\ne 0$，存在 $f_s$ 的离散谱。"
        },
        {
          "q": "(c) 三角脉冲",
          "body": [
            "$s(t)$ 是底宽 $T_s$（从 $-T_s/2$ 到 $T_s/2$）、峰值为 1 的三角脉冲，",
            "$$G(f)=\\frac{T_s}{2}\\,\\mathrm{sinc}^2\\left(\\frac{fT_s}{2}\\right),\\qquad G(f_s)=\\frac{T_s}{2}\\,\\mathrm{sinc}^2\\left(\\frac{1}{2}\\right)\\approx 0.203\\,T_s\\ne 0$$",
            "**存在** $f_s$ 的离散谱分量，其功率为",
            "$$\\frac{0.16}{T_s^2}\\left|G(f_s)\\right|^2=\\frac{0.16}{4}\\,\\mathrm{sinc}^4\\left(\\frac{1}{2}\\right)\\approx 6.6\\times 10^{-3}$$"
          ],
          "ans": "(c) $G(f_s)\\ne 0$，存在 $f_s$ 的离散谱。"
        }
      ],
      "summary": "(a) 矩形脉冲宽度 $T_s$：$G(f_s)=0$，无离散谱；(b) 宽度 $T_s/4$、(c) 三角脉冲：$G(f_s)\\ne 0$，有 $f_s$ 的离散谱（因为 $m_a=-0.4\\ne 0$）。",
      "pitfalls": [
        "与参考答案一致。前提别忘了验证 $m_a\\ne 0$：若 0、1 等概（双极性等概），$m_a=0$，则无论什么波形都没有离散谱。本题 0/1 概率为 0.3/0.7，$m_a=-0.4$，才会有离散谱。(b) 的脉冲是 $-T_s/8\\sim T_s/8$，宽度 $T_s/4$ 而不是 $T_s/8$；三角脉冲的变换是 $\\mathrm{sinc}^2$，不要写成矩形脉冲的 $\\mathrm{sinc}$。"
      ]
    }
  },

  // ---------------- 六、（10 分）升余弦滚降频谱成形 ----------------
  "2001-六": {
    "sol": {
      "intro": "答案：$H(f)=\\begin{cases}\\mathrm{e}^{-\\mathrm{j}\\pi f/f_s}\\left[1+\\cos\\left(\\dfrac{\\pi f}{f_s}\\right)\\right], & |f|\\le f_s\\\\ 0, & |f|>f_s\\end{cases}$；$|H(f)|$ 在 $f=0$ 处为 2、$f=\\pm f_s$ 处为 0 的升余弦形；滚降系数 $\\alpha=1$。",
      "steps": [
        {
          "q": "求 H(f)",
          "body": [
            "输入分三路：直通支路增益 $\\dfrac{1}{2}$、时延 $\\tau$ 支路增益 1、时延 $2\\tau$ 支路增益 $\\dfrac{1}{2}$，相加后通过截止频率为 $f_s$ 的理想低通。三路相加的传输函数为",
            "$$\\frac{1}{2}+\\mathrm{e}^{-\\mathrm{j}2\\pi f\\tau}+\\frac{1}{2}\\mathrm{e}^{-\\mathrm{j}4\\pi f\\tau}=\\mathrm{e}^{-\\mathrm{j}2\\pi f\\tau}\\left(1+\\cos 2\\pi f\\tau\\right)$$",
            "代入 $\\tau=\\dfrac{1}{2f_s}$，并乘上低通滤波器的通带函数：",
            "$$H(f)=\\begin{cases}\\mathrm{e}^{-\\mathrm{j}\\pi f/f_s}\\left[1+\\cos\\left(\\dfrac{\\pi f}{f_s}\\right)\\right], & |f|\\le f_s\\\\[4pt] 0, & |f|>f_s\\end{cases}$$",
            "幅频特性 $|H(f)|=1+\\cos\\left(\\dfrac{\\pi f}{f_s}\\right)=2\\cos^2\\left(\\dfrac{\\pi f}{2f_s}\\right)$，$|f|\\le f_s$；相频特性是线性的 $\\varphi(f)=-\\pi f/f_s$（$|f|\\le f_s$），对应时延 $\\tau=1/(2f_s)$。"
          ],
          "ans": "$H(f)=\\mathrm{e}^{-\\mathrm{j}\\pi f/f_s}\\left[1+\\cos\\left(\\dfrac{\\pi f}{f_s}\\right)\\right]$（$|f|\\le f_s$），带外为 0。"
        },
        {
          "q": "画 |H(f)~f 曲线",
          "body": [
            "[[fig:a6curve]]",
            "$|H(0)|=2$；$|H(\\pm f_s/2)|=1$；$|H(\\pm f_s)|=0$，曲线在 $\\pm f_s$ 处与横轴相切（一阶导为零），是升余弦形。"
          ],
          "ans": "$|H(f)|=1+\\cos(\\pi f/f_s)$，$|f|\\le f_s$：峰值 2，$\\pm f_s$ 处为零。"
        },
        {
          "q": "滚降系数",
          "body": [
            "升余弦滚降特性（奈奎斯特带宽 $f_N$、滚降系数 $\\alpha$）在 $\\alpha=1$ 时为 $|H(f)|\\propto 1+\\cos\\left(\\dfrac{\\pi f}{2f_N}\\right)$，$|f|\\le 2f_N$。与本题的 $1+\\cos\\left(\\dfrac{\\pi f}{f_s}\\right)$ 对比得 $2f_N=f_s$，即 $f_N=f_s/2$，通带边缘 $(1+\\alpha)f_N=f_s$、平坦段 $(1-\\alpha)f_N=0$，所以",
            "$$\\alpha=1$$",
            "**验证奈奎斯特准则**：$H(f)$ 只在 $|f|\\le f_s$ 内非零，对任意 $f\\in(0,f_s/2)$，",
            "$$\\sum_{k=-\\infty}^{+\\infty}H\\left(f+\\frac{k}{T}\\right)=H(f)+H(f-f_s)=\\left[1+\\cos\\frac{\\pi f}{f_s}\\right]+\\left[1+\\cos\\left(\\frac{\\pi f}{f_s}-\\pi\\right)\\right]=2$$",
            "为常数（码元速率 $1/T=f_s$），确是无码间串扰的传输特性，且是滚降系数为 1 的升余弦特性（带宽 $f_s$ 是奈奎斯特带宽 $f_s/2$ 的两倍）。"
          ],
          "ans": "$\\alpha=1$。"
        }
      ],
      "summary": "$H(f)=\\mathrm{e}^{-\\mathrm{j}\\pi f/f_s}\\left[1+\\cos\\left(\\dfrac{\\pi f}{f_s}\\right)\\right]$（$|f|\\le f_s$），$|H(f)|$ 峰值 2、$\\pm f_s$ 处为零，滚降系数 $\\alpha=1$。",
      "pitfalls": [
        "与参考答案一致。易错点：① 滚降系数看的是「通带边缘」相对奈奎斯特带宽的位置——本题通带边缘 $f_s$，奈奎斯特带宽 $f_s/2$，$\\alpha=(f_s-f_s/2)/(f_s/2)=1$，不要因为低通截止频率是 $f_s$ 就误认为奈奎斯特带宽是 $f_s$；② 三路相加的结果用 $1+\\cos 2\\pi f\\tau=2\\cos^2\\pi f\\tau$ 化简即可直接看出升余弦形。"
      ]
    }
  },

  // ---------------- 七、（10 分）四路音频 TDM-PCM ----------------
  "2001-七": {
    "sol": {
      "intro": "答案：(1) $f_{s1}=6\\,\\mathrm{kHz}$，$f_{s2}=f_{s3}=f_{s4}=2\\,\\mathrm{kHz}$；(3) $R_b=96\\,\\mathrm{kbps}$；(4) $R_b=132\\,\\mathrm{kbps}$。",
      "steps": [
        {
          "q": "(1) 各音频信号的最低抽样速率",
          "body": [
            "按低通抽样定理，最低抽样速率等于信号最高频率的两倍：",
            "$$f_{s1}=2\\times 3=6\\,\\mathrm{kHz},\\qquad f_{s2}=f_{s3}=f_{s4}=2\\times 1=2\\,\\mathrm{kHz}$$",
            "四路信号的抽样率之比为 $6:2:2:2=3:1:1:1$。"
          ],
          "ans": "$m_1(t)$：$6\\,\\mathrm{kHz}$；$m_2(t)$、$m_3(t)$、$m_4(t)$：各 $2\\,\\mathrm{kHz}$。"
        },
        {
          "q": "(2) 时分复用装置示意图",
          "body": [
            "[[fig:a7tdm]]",
            "发送端用一个旋转开关（电子模拟开关）对四路 PAM 抽样输出轮流取样。由于 $m_1(t)$ 的抽样率是其余三路的 3 倍，开关每转一圈安排 6 个时隙：$m_1$ 占 3 个时隙，$m_2$、$m_3$、$m_4$ 各占 1 个时隙（如 $m_2,m_1,m_3,m_1,m_4,m_1$）。开关转速取 $2000$ 转/秒（一帧 $500\\,\\mu\\mathrm{s}$），则",
            "$$f_{s1}=3\\times 2000=6\\,\\mathrm{kHz},\\qquad f_{s2}=f_{s3}=f_{s4}=2000\\,\\mathrm{Hz}$$",
            "复用后的 PAM 序列每秒 $3\\times 2000+3\\times 2000=12000$ 个样值，再经量化编码得到 PCM/TDM 码流；接收端同步分路后各自低通重建。"
          ],
          "ans": "帧率 $2\\,\\mathrm{kHz}$，每帧 6 个时隙（$m_1$ 占 3 个，其余各 1 个），总样值率 $12\\,\\mathrm{kHz}$。"
        },
        {
          "q": "(3) A 律 13 折线编码的比特速率",
          "body": [
            "A 律 13 折线编码每个样值编 8 位码（1 位极性 + 3 位段落 + 4 位段内），",
            "$$R_b=8\\times\\left(f_{s1}+f_{s2}+f_{s3}+f_{s4}\\right)=8\\times(6000+3\\times 2000)=96\\,\\mathrm{kbps}$$"
          ],
          "ans": "$R_b=96\\,\\mathrm{kbps}$。"
        },
        {
          "q": "(4) M = 2048 级均匀量化编码的比特速率",
          "body": [
            "$M=2048=2^{11}$，每个样值编 11 位码，",
            "$$R_b=11\\times 12000=132\\,\\mathrm{kbps}$$"
          ],
          "ans": "$R_b=132\\,\\mathrm{kbps}$。"
        }
      ],
      "summary": "最低抽样率 $6/2/2/2\\,\\mathrm{kHz}$，总样值率 $12\\,\\mathrm{kHz}$；8 位编码 $96\\,\\mathrm{kbps}$，11 位编码 $132\\,\\mathrm{kbps}$。",
      "pitfalls": [
        "与参考答案一致。TDM 帧结构不要按「每帧四路各取一个样值、帧率取最高抽样率 6 kHz」来排——那样 $m_2\\sim m_4$ 会被以 6 kHz 过采样，总速率变成 $4\\times 6000\\times 8=192\\,\\mathrm{kbps}$，不是「适用（最省）」的方案。正确的帧结构应让每路恰按自己的最低抽样率取样。"
      ]
    }
  },

  // ---------------- 八、（11 分）NRZ 调频 → 2FSK ----------------
  "2001-八": {
    "sol": {
      "intro": "答案：(1) 相位连续的 2FSK（数字调频）；(2) $B\\approx 12\\,\\mathrm{kHz}$，功率谱是中心在 $150\\,\\mathrm{MHz}\\pm 4.8\\,\\mathrm{kHz}$ 的两个 $\\mathrm{sinc}^2$ 形主瓣；(3) 鉴频器解调或双带通 + 包络检波的比较判决。",
      "steps": [
        {
          "q": "(1) 输出信号的类型",
          "body": [
            "NRZ 信号幅度为 $\\pm 1\\,\\mathrm{V}=\\pm 1000\\,\\mathrm{mV}$，调频灵敏度 $4.8\\,\\mathrm{Hz/mV}$，所以两个电平对应的频偏为",
            "$$\\Delta f=4.8\\times 1000=4.8\\,\\mathrm{kHz}$$",
            "输出信号是频率在 $f_1=f_c-\\Delta f$ 与 $f_2=f_c+\\Delta f$ 之间切换的**二进制频移键控（2FSK）信号**。调制指数",
            "$$h=\\frac{2\\Delta f}{R_b}=\\frac{9.6}{1.2}=8$$",
            "为大指数的 2FSK；由于调制信号直接送入 FM 调制器，相位是连续的（连续相位 2FSK）。"
          ],
          "ans": "2FSK 信号（$f_c\\pm 4.8\\,\\mathrm{kHz}$，调制指数 8，相位连续）。"
        },
        {
          "q": "(2) 近似带宽与功率谱示意图",
          "body": [
            "把 NRZ 随机序列看作基带信号，其最高频率取 $f_m=R_b=1.2\\,\\mathrm{kHz}$，由卡森公式",
            "$$B\\approx 2\\left(\\Delta f_{\\max}+f_m\\right)=2\\times(4.8+1.2)=12\\,\\mathrm{kHz}$$",
            "[[fig:a8psd]]",
            "**功率谱形状**：$h=8$ 很大，两个发送频率相隔 $9.6\\,\\mathrm{kHz}$，远大于基带谱的主瓣宽度，2FSK 的功率谱可以近似看成两个 2ASK 频谱之和——分别以 $f_c-4.8\\,\\mathrm{kHz}$ 和 $f_c+4.8\\,\\mathrm{kHz}$ 为中心，形状都是双极性 NRZ 基带功率谱（$\\mathrm{sinc}^2$ 形、只有连续谱、没有离散谱）的线性搬移：每个主瓣宽 $2R_b=2.4\\,\\mathrm{kHz}$，零点间隔 $1.2\\,\\mathrm{kHz}$；谱峰在 $f_c\\pm 4.8\\,\\mathrm{kHz}$ 处。总占用带宽 $2\\Delta f+2R_b=12\\,\\mathrm{kHz}$，即 $f_c-6\\,\\mathrm{kHz}\\sim f_c+6\\,\\mathrm{kHz}$。"
          ],
          "ans": "$B\\approx 12\\,\\mathrm{kHz}$；两个中心在 $f_c\\pm 4.8\\,\\mathrm{kHz}$、宽 $2.4\\,\\mathrm{kHz}$ 的 $\\mathrm{sinc}^2$ 形主瓣。"
        },
        {
          "q": "(3) 不做载波恢复时的解调器",
          "body": [
            "不能做载波恢复，就要用**非相干解调**。",
            "**法一：鉴频器解调**",
            "[[fig:a8disc]]",
            "$s(t)$ → 带通滤波/限幅 → 鉴频器 → 低通滤波（截止频率约 $R_b$）→ 位定时抽样判决。鉴频器输出正比于瞬时频率偏移，发 $f_2$ 时输出正、发 $f_1$ 时输出负，门限取 0。它不需要任何载波相位信息。",
            "**法二：包络检波（双滤波）解调**",
            "[[fig:a8env]]",
            "两个带通滤波器分别调谐在 $f_1=f_c-\\Delta f$ 和 $f_2=f_c+\\Delta f$（带宽约 $2R_b$），各接包络检波器，两路包络相减后抽样判决：发 $f_2$ 时上支路包络大、下支路只有噪声，差值为正；发 $f_1$ 时相反。判决门限为 0，同样不需要载波恢复。"
          ],
          "ans": "限幅—鉴频器解调，或两个 BPF + 包络检波 + 相减判决的非相干解调。"
        }
      ],
      "summary": "输出是 $\\Delta f=4.8\\,\\mathrm{kHz}$、$h=8$ 的 2FSK；$B\\approx 2(\\Delta f+R_b)=12\\,\\mathrm{kHz}$，谱形为 $f_c\\pm 4.8\\,\\mathrm{kHz}$ 处两个 $\\mathrm{sinc}^2$ 形主瓣；非相干解调用鉴频器或双包络检波。",
      "pitfalls": [
        "与参考答案一致。单位换算最容易错：调频灵敏度是 Hz/mV，$\\pm 1\\,\\mathrm{V}=\\pm 1000\\,\\mathrm{mV}$，频偏 $4.8\\,\\mathrm{kHz}$ 而不是 $4.8\\,\\mathrm{Hz}$；卡森公式里的 $f_m$ 对数字基带信号取码元速率 $R_b$（基带谱第一零点）。"
      ]
    }
  },

  // ---------------- 九、（11 分）过零判决接收机 ----------------
  "2001-九": {
    "sol": {
      "intro": "答案：(1) $\\displaystyle\\int_0^{T_s}v(t)g(t)\\,\\mathrm{d}t=0$（$g(t)$ 与 $v(t)$ 正交）；(2) $g(t)=k\\,v(t)$（$k\\ne 0$，匹配滤波/相关接收）；(3) $h(t)=g(T_s-t)$，$0\\le t\\le T_s$（取 (2) 的最佳 $g$ 时 $h(t)=v(T_s-t)$）。",
      "steps": [
        {
          "q": "采样值的表示式",
          "body": [
            "虚线框内是「乘 $g(t)$ + 积分」，在 $t=T_s$ 时刻取样，取样值为",
            "$$y=\\int_0^{T_s}\\left[s(t)+n(t)\\right]g(t)\\,\\mathrm{d}t=A\\int_0^{T_s}v(t)g(t)\\,\\mathrm{d}t+\\int_0^{T_s}n(t)g(t)\\,\\mathrm{d}t=A\\,(v,g)+Z$$",
            "其中 $A=+1$（发 $+v$）或 $-1$（发 $-v$），等概；$n(t)$ 是功率谱密度为 $N_0/2$ 的白高斯噪声，所以 $Z$ 是零均值高斯随机变量，",
            "$$\\sigma_Z^2=\\frac{N_0}{2}\\int_0^{T_s}g^2(t)\\,\\mathrm{d}t=\\frac{N_0}{2}\\lVert g\\rVert^2$$",
            "判决规则是 $y\\gtrless 0$。"
          ],
          "ans": "$y=A(v,g)+Z$，$Z\\sim N\\left(0,\\dfrac{N_0}{2}\\lVert g\\rVert^2\\right)$。"
        },
        {
          "q": "(1) 判决错误率为 1/2 的条件",
          "body": [
            "若 $(v,g)=\\displaystyle\\int_0^{T_s}v(t)g(t)\\,\\mathrm{d}t=0$，则 $y=Z$ 与发送的是 $+v$ 还是 $-v$ 无关，过零判决等于瞎猜，",
            "$$P_e=\\frac{1}{2}$$",
            "即 $g(t)$ 与 $v(t)$ 在 $[0,T_s]$ 内正交（$g$ 恒为零是其特例）时错误率为 $1/2$。反之只要 $(v,g)\\ne 0$，就有 $P_e<1/2$。"
          ],
          "ans": "$\\displaystyle\\int_0^{T_s}v(t)g(t)\\,\\mathrm{d}t=0$。"
        },
        {
          "q": "(2) 判决错误率最小的条件",
          "body": [
            "信号项为 $\\pm(v,g)$、噪声标准差为 $\\sqrt{N_0/2}\\,\\lVert g\\rVert$，",
            "$$P_e=\\frac{1}{2}\\operatorname{erfc}\\left[\\frac{|(v,g)|}{\\lVert g\\rVert\\sqrt{N_0}}\\right]$$",
            "$\\operatorname{erfc}$ 单调递减，$P_e$ 最小就是 $\\dfrac{|(v,g)|}{\\lVert g\\rVert}$ 最大。由柯西—施瓦茨不等式",
            "$$\\frac{|(v,g)|}{\\lVert g\\rVert}\\le\\lVert v\\rVert,$$",
            "等号成立当且仅当 $g(t)$ 与 $v(t)$ 成比例。所以",
            "$$g(t)=k\\,v(t),\\quad k\\ne 0$$",
            "时错误率最小——这就是匹配滤波器（相关接收机）。",
            "取 $k=1$ 时 $y=\\pm E+Z$，$E=\\displaystyle\\int_0^{T_s}v^2(t)\\,\\mathrm{d}t$，$\\sigma_Z^2=\\dfrac{N_0 E}{2}$，最小错误率为",
            "$$P_{e,\\min}=Q\\left(\\sqrt{\\frac{2E}{N_0}}\\right)=\\frac{1}{2}\\operatorname{erfc}\\left(\\sqrt{\\frac{E}{N_0}}\\right)$$",
            "即对极信号（antipodal）相干解调的最佳性能。"
          ],
          "ans": "$g(t)=k\\,v(t)$（$k\\ne 0$）；$P_{e,\\min}=\\frac{1}{2}\\operatorname{erfc}\\sqrt{E/N_0}$。"
        },
        {
          "q": "(3) 等效线性系统的冲激响应",
          "body": [
            "虚线框（乘 $g(t)$、积分、取样后清零）对输入 $r(t)=s(t)+n(t)$ 的作用是 $y(T_s)=\\displaystyle\\int_0^{T_s}r(\\tau)\\,g(\\tau)\\,\\mathrm{d}\\tau$。若用一个冲激响应为 $h(t)$ 的线性滤波器替代，其输出在 $t=T_s$ 的值为",
            "$$y(T_s)=\\left.r(t)*h(t)\\right|_{t=T_s}=\\int_0^{T_s}r(\\tau)\\,h(T_s-\\tau)\\,\\mathrm{d}\\tau$$",
            "要使采样结果不变，须 $h(T_s-\\tau)=g(\\tau)$，即",
            "$$h(t)=g(T_s-t),\\qquad 0\\le t\\le T_s$$",
            "（$g$ 只在 $[0,T_s]$ 内有意义，$h$ 是它的镜像和平移，是因果可实现的。）采样结果不变的条件只是「$t=T_s$ 时刻的输出相同」，相位/时延上的差别被取样时刻吸收。若取 (2) 的最佳 $g(t)=v(t)$，则 $h(t)=v(T_s-t)$，即与 $v(t)$ 匹配的匹配滤波器，在 $t=T_s$ 抽样达到最大信噪比。"
          ],
          "ans": "$h(t)=g(T_s-t)$（$0\\le t\\le T_s$）；最佳情况 $h(t)=v(T_s-t)$。"
        }
      ],
      "summary": "$y=A(v,g)+Z$：$(v,g)=0$ 时 $P_e=1/2$；$g\\propto v$ 时 $P_e$ 最小（匹配滤波）；等效线性系统 $h(t)=g(T_s-t)$。",
      "pitfalls": [
        "参考答案 (3) 只给了最佳情况 $h(t)=v(T_s-t)$。题目问的是「希望采样结果不发生变化」——对任意 $g(t)$ 都成立的答案是 $h(t)=g(T_s-t)$；结合 (2) 取最佳 $g=v$ 才得到参考答案的 $v(T_s-t)$。两个答案都对，本解析写全。另注意 (1) 的条件是 $(v,g)=0$ 而不是「$g(t)=0$」。"
      ]
    }
  },

  // ---------------- 十、（11 分）QPSK 系统 ----------------
  "2001-十": {
    "sol": {
      "intro": "答案：(1) $f(r_2|\\phi_1)=\\dfrac{1}{\\sqrt{2\\pi N_0}}\\exp\\left[-\\dfrac{(r_2-1)^2}{2N_0}\\right]$；(2) $r_2=\\sqrt{2}\\cos\\theta$，$r_1=-\\sqrt{2}\\sin\\theta$，极性 $(+,+)\\to\\phi_1$、$(+,-)\\to\\phi_2$、$(-,-)\\to\\phi_3$、$(-,+)\\to\\phi_4$；(3) $P_s=2P_b-P_b^2$，$P_b=\\frac{1}{2}\\operatorname{erfc}\\dfrac{1}{\\sqrt{2N_0}}$。",
      "steps": [
        {
          "q": "两个积分器输出的表示式",
          "body": [
            "上支路乘以 $2\\cos 2\\pi f_c t$，下支路乘以 $2\\sin 2\\pi f_c t$，积分器为 $\\dfrac{1}{\\sqrt{T_s}}\\displaystyle\\int_0^{T_s}(\\cdot)\\,\\mathrm{d}t$。发送相位 $\\theta$ 时，接收信号",
            "$$r(t)=\\sqrt{\\frac{2}{T_s}}\\cos\\left(2\\pi f_c t+\\theta\\right)+n(t)$$",
            "上支路（忽略 $2f_c$ 的高频项，$f_c\\gg 1/T_s$ 时其在 $[0,T_s]$ 上积分近似为零）：",
            "$$r_2=\\frac{1}{\\sqrt{T_s}}\\int_0^{T_s}\\sqrt{\\frac{2}{T_s}}\\cos\\left(2\\pi f_c t+\\theta\\right)\\cdot 2\\cos 2\\pi f_c t\\,\\mathrm{d}t+\\frac{2}{\\sqrt{T_s}}\\int_0^{T_s}n(t)\\cos 2\\pi f_c t\\,\\mathrm{d}t=\\sqrt{2}\\cos\\theta+Z_2$$",
            "下支路：",
            "$$r_1=\\frac{1}{\\sqrt{T_s}}\\int_0^{T_s}\\sqrt{\\frac{2}{T_s}}\\cos\\left(2\\pi f_c t+\\theta\\right)\\cdot 2\\sin 2\\pi f_c t\\,\\mathrm{d}t+\\frac{2}{\\sqrt{T_s}}\\int_0^{T_s}n(t)\\sin 2\\pi f_c t\\,\\mathrm{d}t=-\\sqrt{2}\\sin\\theta+Z_1$$",
            "两路噪声都是零均值高斯随机变量，利用 $\\displaystyle\\int_0^{T_s}\\cos^2 2\\pi f_c t\\,\\mathrm{d}t=\\int_0^{T_s}\\sin^2 2\\pi f_c t\\,\\mathrm{d}t\\approx\\frac{T_s}{2}$：",
            "$$\\sigma^2=D[Z_2]=\\frac{4}{T_s}\\cdot\\frac{N_0}{2}\\cdot\\frac{T_s}{2}=N_0,\\qquad D[Z_1]=N_0,\\qquad \\operatorname{Cov}(Z_1,Z_2)\\propto\\int_0^{T_s}\\sin 2\\pi f_c t\\cos 2\\pi f_c t\\,\\mathrm{d}t=0$$",
            "所以 $r_1$、$r_2$ 相互独立，方差都是 $N_0$；信号项 $\\pm\\sqrt{2}\\cos\\theta$、$-\\sqrt{2}\\sin\\theta$ 对四个相位都等于 $\\pm 1$。"
          ],
          "ans": "$r_2=\\sqrt{2}\\cos\\theta+Z_2$，$r_1=-\\sqrt{2}\\sin\\theta+Z_1$，$Z_1,Z_2$ 独立同分布 $N(0,N_0)$。"
        },
        {
          "q": "(1) 发送 θ = φ₁ 时 r₂ 的一维概率密度函数",
          "body": [
            "$\\phi_1=(1-2)\\pi/4=-\\pi/4$，$r_2=\\sqrt{2}\\cos\\left(-\\dfrac{\\pi}{4}\\right)+Z_2=1+Z_2$，所以 $r_2\\sim N(1,N_0)$：",
            "$$f\\left(r_2\\mid\\phi_1\\right)=\\frac{1}{\\sqrt{2\\pi N_0}}\\exp\\left[-\\frac{\\left(r_2-1\\right)^2}{2N_0}\\right],\\qquad -\\infty<r_2<+\\infty$$"
          ],
          "ans": "$f(r_2|\\phi_1)=\\dfrac{1}{\\sqrt{2\\pi N_0}}\\exp\\left[-\\dfrac{(r_2-1)^2}{2N_0}\\right]$。"
        },
        {
          "q": "(2) r₁、r₂ 与 θ 的关系及极性判决规则",
          "body": [
            "无噪声时 $r_2=\\sqrt{2}\\cos\\theta$，$r_1=-\\sqrt{2}\\sin\\theta$。四个相位代入：",
            "| 发送相位 | $\\phi_1=-\\pi/4$ | $\\phi_2=-3\\pi/4$ | $\\phi_3=-5\\pi/4$ | $\\phi_4=-7\\pi/4$ |",
            "|---|---|---|---|---|",
            "| $r_1=-\\sqrt{2}\\sin\\theta$ | $+1$ | $+1$ | $-1$ | $-1$ |",
            "| $r_2=\\sqrt{2}\\cos\\theta$ | $+1$ | $-1$ | $-1$ | $+1$ |",
            "（$\\phi_3\\equiv 3\\pi/4$，$\\phi_4\\equiv\\pi/4$。）",
            "**判决规则**（相位识别器按 $r_1$、$r_2$ 的极性查表，门限为 0）：",
            "$$(r_1>0,\\,r_2>0)\\to\\phi_1,\\qquad (r_1>0,\\,r_2<0)\\to\\phi_2,\\qquad (r_1<0,\\,r_2<0)\\to\\phi_3,\\qquad (r_1<0,\\,r_2>0)\\to\\phi_4$$",
            "即 $\\hat\\theta=\\arctan\\left(-r_1/r_2\\right)$ 落入四个象限之一，每个象限对应一个发送相位。"
          ],
          "ans": "$r_2=\\sqrt{2}\\cos\\theta$，$r_1=-\\sqrt{2}\\sin\\theta$；$(+,+)\\to-\\pi/4$，$(+,-)\\to-3\\pi/4$，$(-,-)\\to-5\\pi/4$，$(-,+)\\to-7\\pi/4$。"
        },
        {
          "q": "(3) 误符号率",
          "body": [
            "每条支路都是「等概的 $\\pm 1$ + 方差为 $N_0$ 的高斯噪声」，门限为 0，是 BPSK 式的二进制判决，单支路误判概率",
            "$$P_b=P(+1)P(e\\mid+1)+P(-1)P(e\\mid-1)=\\frac{1}{2}\\operatorname{erfc}\\left(\\frac{1}{\\sqrt{2N_0}}\\right)$$",
            "$r_1$、$r_2$ 相互独立，各判各的；只要有一条支路判错，输出的相位就错（两条同时错也是错），所以",
            "$$P_s=1-\\left(1-P_b\\right)^2=2P_b-P_b^2=\\operatorname{erfc}\\left(\\frac{1}{\\sqrt{2N_0}}\\right)-\\frac{1}{4}\\operatorname{erfc}^2\\left(\\frac{1}{\\sqrt{2N_0}}\\right)$$",
            "**校验**：符号能量 $E_s=\\displaystyle\\int_0^{T_s}s^2(t)\\,\\mathrm{d}t\\approx 1$，每比特能量 $E_b=E_s/2=1/2$；单支路信噪比 $1/N_0=2E_b/N_0$，$P_b=Q\\left(\\sqrt{2E_b/N_0}\\right)$、$P_s=2Q\\left(\\sqrt{2E_b/N_0}\\right)-Q^2\\left(\\sqrt{2E_b/N_0}\\right)$ 正是 QPSK 的标准误符号率公式。"
          ],
          "ans": "$P_s=2P_b-P_b^2$，$P_b=\\frac{1}{2}\\operatorname{erfc}\\dfrac{1}{\\sqrt{2N_0}}$。"
        }
      ],
      "summary": "$r_2=\\sqrt{2}\\cos\\theta+Z_2$、$r_1=-\\sqrt{2}\\sin\\theta+Z_1$，$Z_{1,2}\\sim N(0,N_0)$ 独立；$r_2\\mid\\phi_1\\sim N(1,N_0)$；按 $(r_1,r_2)$ 极性四象限判决；$P_s=2P_b-P_b^2$，$P_b=\\frac{1}{2}\\operatorname{erfc}\\left(1/\\sqrt{2N_0}\\right)$。",
      "pitfalls": [
        "与参考答案一致（参考答案判决表中后两行写作 $3\\pi/4$、$\\pi/4$，与 $\\phi_3=-5\\pi/4$、$\\phi_4=-7\\pi/4$ 是同一相位）。注意：① 积分器前的 $2\\cos$、$2\\sin$ 与 $1/\\sqrt{T_s}$ 的组合使信号项恰好是 $\\pm 1$、噪声方差恰好是 $N_0$，不要再多乘 $1/2$；② 误符号率不是 $P_b$ 也不是 $2P_b$——两条支路同时判错的那一次概率 $P_b^2$ 被重复计入，要减掉；③ $f_c\\gg 1/T_s$ 保证两路噪声正交（独立）且倍频项积分为零。"
      ]
    }
  }
};
