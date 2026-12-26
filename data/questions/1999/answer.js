// 1999 · 答案与解析 —— 与 data/questions/1999/paper.js 按题目 id 对应
// 答案口径：灰虎考研《北邮801历年真题答案》1999 年参考答案（11 道大题，原卷分值合计 111 分）。
// 全部答案先独立推导再对照灰虎，结论逐项一致；数值/代数验算见 tools/validate_data.js 的「1999」抽查块
//（香农容量与符号速率、二题输出功率谱分段积分、五题希尔伯特符号、六题带宽、七题增量调制/PCM/A 律码字、
//  八题双极性码功率谱的蒙特卡洛周期图、九题 QPSK 各点谱的时域仿真、十题匹配滤波噪声功率、十一题误比特率蒙特卡洛）。
// 图件：本年全部为矢量重绘 SVG；九 各点功率谱 a9spec 在解析原位 [[fig:]] 插入。
window.BUPT801 = window.BUPT801 || {};
window.BUPT801.answers = window.BUPT801.answers || {};
window.BUPT801.answers["1999"] = {
  // ---------------- 一、香农信道容量（10 分） ----------------
  "1999-一": {
    "sol": {
      "intro": "答案：(1) $C\\approx 3.39\\times 10^{4}\\ \\mathrm{bps}$；(2) $R_{s\\max}=C/H(X)\\approx 4236\\ \\mathrm{Baud}$。",
      "steps": [
        {
          "q": "（1）香农信道容量",
          "body": [
            "香农公式：",
            "$$C=B\\log_2\\left(1+\\frac{S}{N}\\right)$$",
            "信噪比 $S/N=30\\ \\mathrm{dB}$，即线性值 $S/N=10^{30/10}=1000$；信道带宽 $B=3.4\\ \\mathrm{kHz}$。",
            "$$C=3.4\\times10^{3}\\times\\log_2(1001)\\approx 3.4\\times10^{3}\\times 9.967\\approx 3.39\\times10^{4}\\ \\mathrm{bps}$$",
            "（精确值为 33889 bps。）"
          ],
          "ans": "$C\\approx 3.39\\times10^{4}\\ \\mathrm{bps}$。"
        },
        {
          "q": "（2）无误码传输的最高符号速率",
          "body": [
            "256 个符号等概且相互独立，每个符号携带的信息量（信源熵）",
            "$$H(X)=\\log_2 256=8\\ \\mathrm{bit/符号}$$",
            "香农第二定理（信道编码定理）：只要信息速率不大于信道容量，就存在使误码率任意小的编码方式。故无误码传输要求",
            "$$R_s\\,H(X)\\le C\\ \\Rightarrow\\ R_s\\le\\frac{C}{H(X)}=\\frac{3.389\\times10^{4}}{8}\\approx 4236\\ \\mathrm{Baud}$$",
            "此时信息速率 $R_b=8R_s\\approx 33.9\\ \\mathrm{kbps}$，恰好触到信道容量。"
          ],
          "ans": "$R_{s\\max}\\approx 4236$ 符号/秒（Baud）。"
        }
      ],
      "summary": "(1) $C=B\\log_2(1+S/N)=3400\\log_2 1001\\approx 3.39\\times10^{4}\\ \\mathrm{bps}$；(2) $R_{s\\max}=C/\\log_2 256\\approx 4236\\ \\mathrm{Baud}$。",
      "pitfalls": [
        "分贝换算：$30\\ \\mathrm{dB}\\Rightarrow S/N=10^{3}$，不是 30；$\\log_2(1001)=9.967$。",
        "「最高符号速率」要除以每个符号的熵 $H(X)=8$ bit（256 进制等概），不能直接把 $C$ 当作符号速率；若符号不等概，$H(X)<8$，允许的符号速率还会更高。",
        "香农容量是理论极限：$R_sH(X)\\le C$ 时理论上存在使误码率任意小的编码方式，并非不编码就能无误码传输。与灰虎参考答案一致。"
      ]
    }
  },

  // ---------------- 二、白噪声过两路相加网络（10 分） ----------------
  "1999-二": {
    "sol": {
      "intro": "答案：$y(t)$ 为零均值高斯过程，方差 $\\sigma^2=3N_0$，故 $f(y)=\\dfrac{1}{\\sqrt{6\\pi N_0}}\\exp\\left(-\\dfrac{y^2}{6N_0}\\right)$。",
      "steps": [
        {
          "q": "求输出功率谱密度 $P_y(f)$",
          "body": [
            "$y(t)=y_1(t)+y_2(t)$，两路响应由同一个 $n(t)$ 产生，彼此相关，功率谱必须计及互谱：",
            "$$P_y(f)=P_{y_1}(f)+P_{y_2}(f)+P_{y_1y_2}(f)+P_{y_2y_1}(f)$$",
            "其中 $P_{y_i}(f)=|H_i(f)|^2P_n(f)$，$P_{y_2y_1}(f)=P_{y_1y_2}^*(f)=H_1(f)H_2^*(f)P_n(f)$，于是",
            "$$P_y(f)=\\frac{N_0}{2}\\left[|H_1(f)|^2+|H_2(f)|^2+2\\operatorname{Re}\\left\\{H_1^*(f)H_2(f)\\right\\}\\right]=\\frac{N_0}{2}\\left|H_1(f)+H_2(f)\\right|^2$$",
            "图中 $H_1(f)$、$H_2(f)$ 都是取值 0/1 的实数门函数：$H_1$ 通带 $1\\le|f|\\le2$，$H_2$ 通带 $1.5\\le|f|\\le2.5$，重叠部分 $1.5\\le|f|\\le2$ 内两者同为 1。所以 $1\\le|f|<1.5$ 处 $P_y=N_0/2$，$1.5\\le|f|\\le2$ 处 $P_y=2N_0$（$1+1+2=4$ 倍），$2<|f|\\le2.5$ 处 $P_y=N_0/2$，其余为零。"
          ],
          "ans": "$P_y(f)=\\dfrac{N_0}{2}\\left|H_1(f)+H_2(f)\\right|^2$。"
        },
        {
          "q": "判断分布并求方差",
          "body": [
            "高斯过程经线性系统后仍是高斯过程；输入均值为零，输出 $y(t)$ 也均值为零，它的一维分布只由方差决定。",
            "$$\\sigma^2=\\int_{-\\infty}^{+\\infty}P_y(f)\\,\\mathrm{d}f=\\frac{N_0}{2}\\left[\\int|H_1|^2\\mathrm{d}f+\\int|H_2|^2\\mathrm{d}f+2\\int H_1H_2\\,\\mathrm{d}f\\right]$$",
            "三段积分：$\\int|H_1|^2\\mathrm{d}f=1+1=2$（两段宽 1 的通带），$\\int|H_2|^2\\mathrm{d}f=1+1=2$，$\\int 2H_1H_2\\,\\mathrm{d}f=2\\times(0.5+0.5)=2$（重叠带宽 $0.5\\times2$ 再乘 2）。故",
            "$$\\sigma^2=\\frac{N_0}{2}\\times(2+2+2)=3N_0$$"
          ],
          "ans": "$\\sigma^2=3N_0$。"
        },
        {
          "q": "写出一维概率密度函数",
          "body": [
            "零均值高斯随机变量的一维概率密度：",
            "$$f(y)=\\frac{1}{\\sqrt{2\\pi\\sigma^2}}\\exp\\left(-\\frac{y^2}{2\\sigma^2}\\right)=\\frac{1}{\\sqrt{6\\pi N_0}}\\exp\\left(-\\frac{y^2}{6N_0}\\right)$$"
          ],
          "ans": "$f(y)=\\dfrac{1}{\\sqrt{6\\pi N_0}}\\mathrm{e}^{-y^2/(6N_0)}$。"
        }
      ],
      "summary": "$P_y(f)=\\frac{N_0}{2}|H_1+H_2|^2$，$\\sigma^2=\\frac{N_0}{2}(2+2+2)=3N_0$，$f(y)=\\frac{1}{\\sqrt{6\\pi N_0}}\\mathrm{e}^{-y^2/(6N_0)}$。",
      "pitfalls": [
        "易错：只把 $|H_1|^2+|H_2|^2$ 加起来（得 $2N_0$）而漏掉互谱——两路来自同一噪声，$y_1$、$y_2$ 相关，互谱项 $2\\operatorname{Re}\\{H_1^*H_2\\}P_n$ 在重叠带里是实打实的功率。",
        "题给 $P_{y_1y_2}(f)=H_1^*(f)H_2(f)P_n(f)$，反向互谱是它的共轭，只有实部对功率有贡献。图中只给了幅频特性，默认 $H_1$、$H_2$ 为实数（零相位）；若重叠带内两者有相位差 $\\varphi$，交叉项还要乘 $\\cos\\varphi$。",
        "积分别把四段都当等宽：$H_1$、$H_2$ 各自两段通带宽 1、重叠带宽 0.5。与灰虎参考答案（$\\sigma^2=3N_0$）一致。"
      ]
    }
  },

  // ---------------- 三、群时延等于包络时延的证明（7 分） ----------------
  "1999-三": {
    "sol": {
      "intro": "答案：设相频特性在 $f_c$ 附近 $\\varphi(f)\\approx\\varphi(f_c)-2\\pi(f-f_c)t_0$，则输出 $y(t)=Ak\\cos\\big[2\\pi f_0(t-t_0)\\big]\\cos\\big[2\\pi f_ct+\\varphi(f_c)\\big]$：包络时延为 $t_0$，而载频处的群时延 $\\tau_G(f_c)=-\\frac{1}{2\\pi}\\frac{\\mathrm{d}\\varphi}{\\mathrm{d}f}\\big|_{f_c}=t_0$，二者相等。",
      "steps": [
        {
          "q": "把已调信号写成两个边频之和",
          "body": [
            "积化和差：",
            "$$s(t)=A\\cos 2\\pi f_0t\\cos 2\\pi f_ct=\\frac{A}{2}\\cos\\big[2\\pi(f_c+f_0)t\\big]+\\frac{A}{2}\\cos\\big[2\\pi(f_c-f_0)t\\big]$$",
            "即 $s(t)$ 只含 $f_c+f_0$ 与 $f_c-f_0$ 两条谱线。条件 $f_c\\gg f_0$ 保证这两条谱线都紧挨着载频 $f_c$。"
          ],
          "ans": "$s(t)$ 由 $f_c\\pm f_0$ 两条等幅谱线组成。"
        },
        {
          "q": "写出网络在 $f_c\\pm f_0$ 处的传输特性",
          "body": [
            "设 $H(f)=|H(f)|\\mathrm{e}^{\\mathrm{j}\\varphi(f)}$。衰减为固定常数：$|H(f)|=k$；相频特性在 $f_c\\pm f_0$ 附近近似线性，可在 $f_c$ 处一阶展开：",
            "$$\\varphi(f)\\approx\\varphi(f_c)+\\frac{\\mathrm{d}\\varphi}{\\mathrm{d}f}\\bigg|_{f_c}(f-f_c)=\\varphi(f_c)-2\\pi(f-f_c)t_0,\\qquad t_0\\triangleq-\\frac{1}{2\\pi}\\frac{\\mathrm{d}\\varphi}{\\mathrm{d}f}\\bigg|_{f_c}=\\tau_G(f_c)$$",
            "于是",
            "$$|H(f_c\\pm f_0)|=k,\\qquad\\varphi(f_c\\pm f_0)=\\varphi(f_c)\\mp2\\pi f_0t_0$$",
            "两个边频幅度衰减相同、相移对称于 $\\varphi(f_c)$。"
          ],
          "ans": "$|H(f_c\\pm f_0)|=k$，$\\varphi(f_c\\pm f_0)=\\varphi(f_c)\\mp2\\pi f_0t_0$。"
        },
        {
          "q": "求输出并识别包络时延",
          "body": [
            "每条谱线经网络后幅度乘 $k$、相位加 $\\varphi$：",
            "$$y(t)=\\frac{Ak}{2}\\cos\\big[2\\pi(f_c+f_0)t+\\varphi(f_c)-2\\pi f_0t_0\\big]+\\frac{Ak}{2}\\cos\\big[2\\pi(f_c-f_0)t+\\varphi(f_c)+2\\pi f_0t_0\\big]$$",
            "用 $\\cos(x+y)+\\cos(x-y)=2\\cos x\\cos y$（$x=2\\pi f_ct+\\varphi(f_c)$，$y=2\\pi f_0(t-t_0)$）：",
            "$$y(t)=Ak\\cos\\big[2\\pi f_0(t-t_0)\\big]\\cdot\\cos\\big[2\\pi f_ct+\\varphi(f_c)\\big]$$",
            "与输入 $s(t)=A\\cos 2\\pi f_0t\\cdot\\cos 2\\pi f_ct$ 比较：输出包络 $Ak\\cos[2\\pi f_0(t-t_0)]$ 是输入包络延迟了 $t_0$（幅度乘 $k$），所以**包络时延等于 $t_0$**。",
            "而载频 $f_c$ 处的群时延按定义就是相频特性的斜率（负值）：",
            "$$\\tau_G(f_c)=-\\frac{1}{2\\pi}\\frac{\\mathrm{d}\\varphi}{\\mathrm{d}f}\\bigg|_{f_c}=t_0$$",
            "所以群时延等于包络时延，证毕。载波本身的时延（相位时延）是 $t_p=-\\varphi(f_c)/(2\\pi f_c)$，一般并不等于 $t_0$，但它不出现在包络里。",
            "**应用**：用频率很低的余弦波 $f_0$ 调制频率为 $f_c$ 的载波（载波可扫频），送入被测网络后测输出包络相对输入包络的延迟，就得到网络在 $f_c$ 处的群时延——这就是群时延-频率特性测试仪的原理。"
          ],
          "ans": "$y(t)=Ak\\cos[2\\pi f_0(t-t_0)]\\cos[2\\pi f_ct+\\varphi(f_c)]$，包络时延 $=t_0=\\tau_G(f_c)$。"
        }
      ],
      "summary": "$y(t)=Ak\\cos[2\\pi f_0(t-t_0)]\\cos[2\\pi f_ct+\\varphi(f_c)]$，包络延迟 $t_0=-\\frac{1}{2\\pi}\\varphi'(f_c)=\\tau_G(f_c)$，故载频附近的群时延等于包络时延。",
      "pitfalls": [
        "两个条件的作用：$f_c\\gg f_0$ 使两个边频都落在 $f_c$ 附近的窄带内，幅频可视为常数 $k$；相频「近似线性」使两个边频的相移对称，合成波形才仍是「同一载波 × 延迟了的包络」。相频非线性时两个边频相移不再对称，包络畸变，「包络时延」就失去确定意义。",
        "灰虎参考解直接取 $\\varphi(f)=-2\\pi(f-f_c)t_0$（即 $\\varphi(f_c)=0$），结论相同；本文保留载波相移 $\\varphi(f_c)$，可见它与包络时延无关——群时延只取决于相频特性的斜率（与 2000 年第一题的时延特性/群时延特性口径一致）。"
      ]
    }
  },

  // ---------------- 四、非时变多径是否一定衰落（8 分） ----------------
  "1999-四": {
    "sol": {
      "intro": "答案：不一定。非时变多径信道是恒参信道，不产生随时间起伏的衰落；只有当已调信号带宽超过信道相干带宽（取决于最大多径时延差）时，才出现固定的频率选择性衰落。",
      "steps": [
        {
          "q": "非时变多径信道的传输特性",
          "body": [
            "多径信道的输出是各径信号的叠加：",
            "$$H(f)=\\sum_i a_i\\mathrm{e}^{-\\mathrm{j}2\\pi f\\tau_i}$$",
            "$a_i$、$\\tau_i$ 是第 $i$ 条径的衰减与时延。信道**非时变**意味着 $a_i$、$\\tau_i$ 不随时间变化，$H(f)$ 是一个确定的、不随时间改变的函数——这样的信道就是恒参信道。例如两条等强径、时延差 $\\tau$ 时 $|H(f)|=2a\\left|\\cos(\\pi f\\tau)\\right|$，幅频特性是一串固定的谷点。"
          ],
          "ans": "非时变多径信道是恒参信道，$H(f)$ 确定且不随时间变化。"
        },
        {
          "q": "是否衰落取决于信号带宽与信道特性的关系",
          "body": [
            "通常所说的「衰落」是随参信道里 $a_i$、$\\tau_i$ 随时间随机变化造成的接收信号强度随机起伏。非时变多径信道没有这种时变起伏，接收信号强度是稳定的。",
            "但固定的多径 $H(f)$ 仍随频率起伏，谷点间隔的量级为相干带宽 $(\\Delta f)_c\\approx1/\\tau_{\\max}$（$\\tau_{\\max}$ 为最大多径时延差）：",
            "若已调信号带宽 $B\\ll(\\Delta f)_c$，整个信号频谱落在幅频特性的平坦段，各频率分量衰减相同，信号**不发生衰落**；",
            "若 $B>(\\Delta f)_c$，信号各频率分量衰减差别很大，出现**频率选择性衰落**（波形畸变，数字系统产生码间串扰）——但它是固定不变的，不随时间起伏。"
          ],
          "ans": "带宽远小于相干带宽时不衰落；带宽大于相干带宽时有固定的频率选择性衰落。"
        },
        {
          "q": "结论",
          "body": [
            "不一定。非时变多径信道不产生随时间变化的衰落；只有当信号带宽大于信道相干带宽时，才会出现（固定的）频率选择性衰落。"
          ],
          "ans": "不一定发生衰落。"
        }
      ],
      "summary": "非时变多径信道＝恒参信道，无时变衰落；仅当信号带宽大于相干带宽时才有固定的频率选择性衰落，所以不一定发生衰落。",
      "pitfalls": [
        "与参考答案的口径：灰虎答案为「信道是非时变的，则此信道是恒参信道，信号通过恒参信道的传输不发生衰落现象」，结论（不一定会发生衰落）与本文一致；本文补充条件——恒参多径信道在信号带宽大于相干带宽时仍会有固定的频率选择性衰减。答题写「不一定」并把条件说清楚更完整。"
      ]
    }
  },

  // ---------------- 五、SSB 相干解调载波相位误差（8 分） ----------------
  "1999-五": {
    "sol": {
      "intro": "答案：$s_o(t)=\\dfrac{1}{2}\\big[m(t)\\cos\\theta-\\hat m(t)\\sin\\theta\\big]$；频域等效为 $m(t)$ 通过 $H(f)=\\dfrac{1}{2}\\big[\\cos\\theta+\\mathrm{j}\\,\\mathrm{sgn}(f)\\sin\\theta\\big]$，$|H(f)|\\equiv\\dfrac{1}{2}$ 为常数而相频特性不是频率的线性函数，故失真是相位-频率特性失真。",
      "steps": [
        {
          "q": "（1）时域：相乘后的低频分量",
          "body": [
            "记 $\\Omega=2\\pi f_c$。相干解调先把信号与本地载波相乘：",
            "$$s_{\\mathrm{SSB}}(t)\\cos(\\Omega t+\\theta)=\\big[m(t)\\cos\\Omega t+\\hat m(t)\\sin\\Omega t\\big]\\big[\\cos\\Omega t\\cos\\theta-\\sin\\Omega t\\sin\\theta\\big]$$",
            "逐项展开，用 $\\cos^2\\Omega t=\\frac{1+\\cos2\\Omega t}{2}$、$\\sin^2\\Omega t=\\frac{1-\\cos2\\Omega t}{2}$、$2\\sin\\Omega t\\cos\\Omega t=\\sin2\\Omega t$ 把低频与高频分开：",
            "$$=\\frac{1}{2}\\big[m(t)\\cos\\theta-\\hat m(t)\\sin\\theta\\big]+\\frac{1}{2}\\big[m(t)\\cos\\theta+\\hat m(t)\\sin\\theta\\big]\\cos2\\Omega t+\\frac{1}{2}\\big[\\hat m(t)\\cos\\theta-m(t)\\sin\\theta\\big]\\sin2\\Omega t$$",
            "后两项在 $2f_c$ 附近，被低通滤波器滤除，解调输出为",
            "$$s_o(t)=\\frac{1}{2}\\big[m(t)\\cos\\theta-\\hat m(t)\\sin\\theta\\big]$$"
          ],
          "ans": "$s_o(t)=\\frac{1}{2}[m(t)\\cos\\theta-\\hat m(t)\\sin\\theta]$。"
        },
        {
          "q": "（2）频域：求 $S_o(f)$",
          "body": [
            "希尔伯特变换的频域特性：",
            "$$\\hat m(t)\\ \\longleftrightarrow\\ -\\mathrm{j}\\,\\mathrm{sgn}(f)\\,M(f)$$",
            "对 $s_o(t)$ 取傅里叶变换：",
            "$$S_o(f)=\\frac{1}{2}\\cos\\theta\\,M(f)-\\frac{1}{2}\\sin\\theta\\big[-\\mathrm{j}\\,\\mathrm{sgn}(f)M(f)\\big]=\\frac{1}{2}\\big[\\cos\\theta+\\mathrm{j}\\,\\mathrm{sgn}(f)\\sin\\theta\\big]M(f)$$"
          ],
          "ans": "$S_o(f)=\\frac{1}{2}[\\cos\\theta+\\mathrm{j}\\,\\mathrm{sgn}(f)\\sin\\theta]M(f)$。"
        },
        {
          "q": "（3）等效系统及其频率特性",
          "body": [
            "把解调器看成 $m(t)$ 通过一个等效线性系统：",
            "$$H(f)=\\frac{S_o(f)}{M(f)}=\\frac{1}{2}\\big[\\cos\\theta+\\mathrm{j}\\,\\mathrm{sgn}(f)\\sin\\theta\\big]=\\begin{cases}\\frac{1}{2}\\mathrm{e}^{\\mathrm{j}\\theta},&f>0\\\\ \\frac{1}{2}\\mathrm{e}^{-\\mathrm{j}\\theta},&f<0\\end{cases}$$",
            "幅频特性：",
            "$$|H(f)|=\\frac{1}{2}\\sqrt{\\cos^2\\theta+\\sin^2\\theta}=\\frac{1}{2}$$",
            "是与频率无关的常数；相频特性为",
            "$$\\varphi(f)=\\theta\\,\\mathrm{sgn}(f)$$",
            "是常数相移（正频域 $+\\theta$、负频域 $-\\theta$），而不是过原点的直线 $\\varphi(f)=-2\\pi f t_0$。"
          ],
          "ans": "$|H(f)|=1/2$ 为常数；$\\varphi(f)=\\theta\\,\\mathrm{sgn}(f)$ 为常数相移。"
        },
        {
          "q": "（4）判断失真类型",
          "body": [
            "无失真传输的条件是：幅频特性为常数，**且**相频特性是通过原点的直线（群时延为常数）。这里幅频特性已是常数，各频率分量的幅度比例不变，不存在幅频失真；但相频特性不是频率的线性函数，各频率分量的相对相位关系被改变，因此输出失真是**相位-频率特性失真**。",
            "时域上也看得很清楚：",
            "$$s_o(t)=\\frac{1}{2}\\operatorname{Re}\\left\\{\\big[m(t)+\\mathrm{j}\\hat m(t)\\big]\\mathrm{e}^{-\\mathrm{j}\\theta}\\right\\}$$",
            "相当于把解析信号整体旋转了一个固定相角 $-\\theta$：波形变了，但幅度谱不变。只有 $\\theta=0$ 时才有 $s_o(t)=m(t)/2$，与发端调制前的信号一致。"
          ],
          "ans": "失真是相位-频率特性失真。"
        }
      ],
      "summary": "$s_o=\\frac{1}{2}(m\\cos\\theta-\\hat m\\sin\\theta)$；$H(f)=\\frac{1}{2}[\\cos\\theta+\\mathrm{j}\\,\\mathrm{sgn}(f)\\sin\\theta]$，$|H|=\\frac{1}{2}$ 为常数、$\\varphi(f)=\\theta\\,\\mathrm{sgn}(f)$ 非线性 → 相位-频率特性失真。",
      "pitfalls": [
        "符号核对：希尔伯特变换 $\\hat m(t)\\leftrightarrow-\\mathrm{j}\\,\\mathrm{sgn}(f)M(f)$；本题 SSB 表达式取「$+\\hat m(t)\\sin$」形式，代入后 $S_o(f)$ 中 $\\sin\\theta$ 项带正号，与灰虎答案一致。",
        "结论不能写成「幅频失真」：$|H(f)|$ 恒为 $1/2$，幅度一点没变。也不要因为 $\\varphi$ 是「常数」就认为无失真——无失真要求相频特性是过原点的**直线**（线性相位），常数相移只对单频信号等价于时延，对复杂信号会改变波形。",
        "$\\theta$ 越大失真越重，$\\theta=0$（载波同相）时 $s_o=m/2$ 无失真——这就是 SSB 必须相干解调、且对载波相位误差敏感的原因。"
      ]
    }
  },

  // ---------------- 六、各种调制方式的传输带宽（20 分） ----------------
  "1999-六": {
    "sol": {
      "intro": "答案：(1) $B_{AM}=12\\ \\mathrm{MHz}$；(2) $B_{FM}=36\\ \\mathrm{MHz}$；(3) $B_{\\mathrm{BPSK}}=67.2\\ \\mathrm{MHz}$；(4) 幅度加倍后依次为 $12\\ \\mathrm{MHz}$、$60\\ \\mathrm{MHz}$、$67.2\\ \\mathrm{MHz}$。",
      "steps": [
        {
          "q": "（1）AM",
          "body": [
            "常规调幅是双边带信号，带宽为调制信号最高频率的两倍：",
            "$$B_{AM}=2f_m=2\\times6=12\\ \\mathrm{MHz}$$"
          ],
          "ans": "$B_{AM}=12\\ \\mathrm{MHz}$。"
        },
        {
          "q": "（2）FM",
          "body": [
            "调频指数 $m_f=\\Delta f_{\\max}/f_m=12/6=2$，由卡森公式：",
            "$$B_{FM}=2(m_f+1)f_m=2(\\Delta f_{\\max}+f_m)=2\\times(12+6)=36\\ \\mathrm{MHz}$$"
          ],
          "ans": "$B_{FM}=36\\ \\mathrm{MHz}$。"
        },
        {
          "q": "（3）PCM + 升余弦 + BPSK",
          "body": [
            "抽样速率 $14\\ \\mathrm{MHz}$，每样值 16 电平量化需 $\\log_2 16=4$ 位，二进制码速",
            "$$R_b=f_s\\log_2 M=14\\times10^{6}\\times4=56\\ \\mathrm{Mbps}$$",
            "升余弦滚降基带带宽为 $\\frac{1+\\alpha}{2}R_b$，BPSK 是双边带调制，带宽是它的两倍：",
            "$$B_{\\mathrm{BPSK}}=(1+\\alpha)R_b=(1+0.2)\\times56=67.2\\ \\mathrm{MHz}$$"
          ],
          "ans": "$R_b=56\\ \\mathrm{Mbps}$，$B_{\\mathrm{BPSK}}=67.2\\ \\mathrm{MHz}$。"
        },
        {
          "q": "（4）视频信号幅度加倍",
          "body": [
            "AM：带宽只取决于调制信号的频率，与幅度无关，$B'_{AM}=12\\ \\mathrm{MHz}$。",
            "FM：频偏与调制信号幅度成正比，幅度加倍则 $\\Delta f'_{\\max}=24\\ \\mathrm{MHz}$，",
            "$$B'_{FM}=2(\\Delta f'_{\\max}+f_m)=2\\times(24+6)=60\\ \\mathrm{MHz}$$",
            "PCM+BPSK：抽样速率与量化电平数不变，编码速率 $R_b$ 与幅度无关（幅度只影响量化信噪比和是否过载），$B'_{\\mathrm{BPSK}}=67.2\\ \\mathrm{MHz}$ 不变。"
          ],
          "ans": "$B'_{AM}=12\\ \\mathrm{MHz}$，$B'_{FM}=60\\ \\mathrm{MHz}$，$B'_{\\mathrm{BPSK}}=67.2\\ \\mathrm{MHz}$。"
        }
      ],
      "summary": "12 / 36 / 67.2 MHz；幅度加倍后 12 / 60 / 67.2 MHz。",
      "pitfalls": [
        "第 (4) 问是考点：FM 的频偏随调制信号幅度成正比增大、带宽随之变宽；AM 带宽与幅度无关；PCM 编码后的速率只由「抽样速率 × 每样值比特数」决定，也与幅度无关。与灰虎参考答案一致。",
        "载频 $f_c=500\\ \\mathrm{MHz}$ 与带宽无关，只决定已调信号频谱的中心位置，不要把它加进带宽里。"
      ]
    }
  },

  // ---------------- 七、增量调制与 A 律 PCM（10 分） ----------------
  "1999-七": {
    "sol": {
      "intro": "答案：(1) $f_s\\ge 4.335\\times10^{5}\\ \\mathrm{Hz}$，即编码器输出速率不低于约 $433.5\\ \\mathrm{kbps}$；(2) $R_b=36.8\\ \\mathrm{kbps}$；(3) 码字 11111111。",
      "steps": [
        {
          "q": "（1）增量调制不过载的输出速率",
          "body": [
            "信号频率 $f=4600\\pi/2\\pi=2300\\ \\mathrm{Hz}$，最大斜率",
            "$$\\left|\\frac{\\mathrm{d}f(t)}{\\mathrm{d}t}\\right|_{\\max}=3\\times4600\\pi\\approx 4.34\\times10^{4}\\ \\mathrm{V/s}$$",
            "不发生斜率过载的条件是本地译码信号的最大斜率不小于信号最大斜率：$\\Delta f_s\\ge\\left|\\mathrm{d}f/\\mathrm{d}t\\right|_{\\max}$，故",
            "$$f_s\\ge\\frac{3\\times4600\\pi}{0.1}=4.335\\times10^{5}\\ \\mathrm{Hz}$$",
            "增量调制每个样值编 1 位码，编码器输出速率 $R_b=f_s\\ge 433.5\\ \\mathrm{kbps}$。"
          ],
          "ans": "$f_s\\ge 4.335\\times10^{5}\\ \\mathrm{Hz}$（约 433.5 kbps）。"
        },
        {
          "q": "（2）PCM 编码器输出速率",
          "body": [
            "A 律 13 折线 PCM 每个样值编 8 位码；信号最高频率 2300 Hz，按奈奎斯特速率抽样 $f_s=2\\times2300=4600\\ \\mathrm{Hz}$：",
            "$$R_b=N f_s=8\\times4600=36.8\\ \\mathrm{kbps}$$"
          ],
          "ans": "$R_b=36.8\\ \\mathrm{kbps}$。"
        },
        {
          "q": "（3）最大值时的 PCM 码字",
          "body": [
            "以最小量化间隔 $\\Delta$ 为单位：",
            "$$\\frac{V_{\\max}}{\\Delta}=\\frac{3}{0.00147}\\approx 2041$$",
            "A 律 13 折线正半轴分 8 段，各段起点为 $16,32,64,128,256,512,1024,2048$（单位 $\\Delta$）。$2041$ 落在第 8 段（$1024\\sim2048$），段落码 $C_2C_1C_0=111$；段内 16 级均匀划分，级差 $64\\Delta$：",
            "$$\\frac{2041-1024}{64}\\approx 15.9$$",
            "落在第 16 个量化间隔（$1984\\sim2048$，即 $1024+15\\times64$ 到 $2048$）内，段内码为 1111；信号为正极性，极性码 $C_7=1$。所以输出码字",
            "$$C_7\\,C_6C_5C_4\\,C_3C_2C_1C_0=1\\;111\\;1111$$",
            "（译码电平 $1024+15.5\\times64=2016\\Delta\\approx 2.96\\ \\mathrm{V}$。）"
          ],
          "ans": "码字 11111111。"
        }
      ],
      "summary": "(1) $f_s\\ge 4.335\\times10^{5}\\ \\mathrm{Hz}$；(2) $R_b=8\\times4600=36.8\\ \\mathrm{kbps}$；(3) 11111111。",
      "pitfalls": [
        "增量调制的输出速率等于抽样频率（每样值 1 位）；「编码器输出速率」在 (1) 中是下限，在 (2) 中按奈奎斯特速率 $2f$ 计算。",
        "第三问：$2041>1984=1024+15\\times64$，抽样值落在第 8 段的最高一级量化间隔内，段内码是 1111；不要只看段落码就漏写段内码。与灰虎答案一致。"
      ]
    }
  },

  // ---------------- 八、双极性不归零码的功率谱（8 分） ----------------
  "1999-八": {
    "sol": {
      "intro": "答案：等概时既无直流分量也无 $1/T_s$ 离散谱；不等概时有直流分量（功率 $(2p-1)^2$），但无论是否等概都不存在 $1/T_s$ 的离散谱分量。",
      "steps": [
        {
          "q": "序列模型与功率谱公式",
          "body": [
            "$v(t)=\\sum_n a_n s(t-nT_s)$，码元 0 发 $+s(t)$、码元 1 发 $-s(t)$，即 $a_n=\\pm1$，设 $P(a_n=+1)=p$。则",
            "$$m_a=E[a_n]=2p-1,\\qquad \\sigma_a^2=1-m_a^2=4p(1-p)$$",
            "随机脉冲序列的功率谱：",
            "$$P_v(f)=\\frac{\\sigma_a^2}{T_s}|S(f)|^2+\\frac{m_a^2}{T_s^2}\\sum_k\\left|S\\left(\\frac{k}{T_s}\\right)\\right|^2\\delta\\left(f-\\frac{k}{T_s}\\right)$$",
            "第一项是连续谱，第二项是离散谱（线谱）。"
          ],
          "ans": "$P_v(f)=\\frac{\\sigma_a^2}{T_s}|S(f)|^2+m_a^2\\delta(f)$。"
        },
        {
          "q": "不归零矩形脉冲的频谱特点",
          "body": [
            "宽度 $T_s$、幅度 1 的矩形脉冲：",
            "$$S(f)=T_s\\frac{\\sin\\pi fT_s}{\\pi fT_s}\\mathrm{e}^{-\\mathrm{j}\\pi fT_s}$$",
            "在 $f=k/T_s$（$k\\ne0$）处全部为零，只有 $S(0)=T_s$。因此离散谱只剩 $k=0$ 的一项（直流）：",
            "$$\\frac{m_a^2}{T_s^2}|S(0)|^2\\delta(f)=m_a^2\\delta(f)$$",
            "连续谱 $\\sigma_a^2T_s\\mathrm{sinc}^2(fT_s)$ 在 $f=k/T_s$ 处也恰好为零。"
          ],
          "ans": "离散谱只有直流项 $m_a^2\\delta(f)$；$f=1/T_s$ 处连续谱也为零。"
        },
        {
          "q": "两种概率情况的结论",
          "body": [
            "等概（$p=\\frac{1}{2}$）：$m_a=0$、$\\sigma_a^2=1$，$P_v(f)=T_s\\mathrm{sinc}^2(fT_s)$。**无直流分量**；在 $f=1/T_s$ 处连续谱为零、也没有线谱，**无 $1/T_s$ 离散谱分量**。",
            "不等概：$m_a=2p-1\\ne0$，**有直流分量**，功率为 $m_a^2=(2p-1)^2$（$\\delta(f)$ 线谱的强度）；但在 $1/T_s$ 处同样既无连续谱也无线谱，**仍无 $1/T_s$ 离散谱分量**。"
          ],
          "ans": "等概：无直流、无 $1/T_s$ 离散谱；不等概：有直流 $(2p-1)^2$，仍无 $1/T_s$ 离散谱。"
        }
      ],
      "summary": "$P_v=\\sigma_a^2T_s\\mathrm{sinc}^2(fT_s)+m_a^2\\delta(f)$：等概 $m_a=0$ 无直流；不等概有直流 $(2p-1)^2$；$S(k/T_s)=0$（$k\\ne0$）使 $1/T_s$ 处任何情况下都无离散谱。",
      "pitfalls": [
        "双极性不归零码与单极性码的区别：单极性码即使等概也有直流（$m_a=1/2$）；双极性码等概时直流为零。",
        "「有直流分量」指 $f=0$ 处有冲激（线谱），强度等于均值的平方；「$1/T_s$ 离散谱」是位同步需要的定时分量。双极性不归零码在 $1/T_s$ 处的谱恒为零，不能直接滤波提取位同步，要先做非线性处理（整流、微分整流）。",
        "与灰虎参考答案一致（等概无直流；不等概有直流；任何情况下均无 $1/T_s$ 离散谱）。"
      ]
    }
  },

  // ---------------- 九、QPSK 调制器各点功率谱（8 分） ----------------
  "1999-九": {
    "sol": {
      "intro": "答案：A 点 $T_b\\mathrm{sinc}^2(fT_b)$，主瓣 $\\pm2\\ \\mathrm{MHz}$；B 点 $2T_b\\mathrm{sinc}^2(2fT_b)$，主瓣 $\\pm1\\ \\mathrm{MHz}$；C 点限带在 $\\pm1\\ \\mathrm{MHz}$ 内；D、E 点为搬到 $70\\pm1\\ \\mathrm{MHz}$（69～71 MHz）的同一谱形，$P_E=2P_D$。",
      "steps": [
        {
          "q": "A 点：双极性不归零码的功率谱",
          "body": [
            "A 点是幅度 $\\pm1$、码元宽度 $T_b$ 的双极性不归零码，$\\{a_n\\}$ 等概独立 → 均值 0、方差 1。由第八题的结论，功率谱只有连续部分：",
            "$$P_A(f)=T_b\\,\\mathrm{sinc}^2(fT_b),\\qquad T_b=\\frac{1}{R_b}=0.5\\ \\mathrm{\\mu s}$$",
            "第一零点在 $f=1/T_b=R_b=2\\ \\mathrm{MHz}$，主瓣 $-2\\sim+2\\ \\mathrm{MHz}$，其余零点在 $\\pm4,\\pm6\\ \\mathrm{MHz}$。"
          ],
          "ans": "$P_A(f)=T_b\\mathrm{sinc}^2(fT_b)$，零点 $\\pm2,\\pm4\\ \\mathrm{MHz}$。"
        },
        {
          "q": "B 点：串并变换后",
          "body": [
            "串并变换把码元序列拆成两路，每路每隔 $2T_b$ 取一个码元，码元宽度变为 $T=2T_b=1\\ \\mathrm{\\mu s}$（符号率降为 1 MBd），仍是双极性不归零矩形码：",
            "$$P_B(f)=T\\,\\mathrm{sinc}^2(fT)=2T_b\\,\\mathrm{sinc}^2(2fT_b)$$",
            "第一零点在 $f=1/T=1\\ \\mathrm{MHz}$，主瓣 $-1\\sim+1\\ \\mathrm{MHz}$，旁瓣零点在 $\\pm2\\ \\mathrm{MHz}$ 等。"
          ],
          "ans": "$P_B(f)=2T_b\\mathrm{sinc}^2(2fT_b)$，零点 $\\pm1,\\pm2\\ \\mathrm{MHz}$。"
        },
        {
          "q": "C 点：经 $\\alpha=1$ 升余弦滤波器",
          "body": [
            "升余弦滤波器按支路符号率 $1/T=1\\ \\mathrm{MBd}$ 设计，滚降因子 $\\alpha=1$：",
            "$$|G(f)|=\\begin{cases}\\dfrac{1}{2}\\big[1+\\cos(\\pi T|f|)\\big]=\\cos^2\\dfrac{\\pi fT}{2},&|f|\\le\\dfrac{1}{T}\\\\[4pt]0,&|f|>\\dfrac{1}{T}\\end{cases}$$",
            "（$\\alpha=1$ 时平顶宽度 $(1-\\alpha)/2T=0$，通带 $(1+\\alpha)/2T=1/T=1\\ \\mathrm{MHz}$。）输出功率谱",
            "$$P_C(f)=P_B(f)|G(f)|^2=2T_b\\,\\mathrm{sinc}^2(2fT_b)\\cos^4\\frac{\\pi fT}{2}$$",
            "两个因子都在 $|f|=1\\ \\mathrm{MHz}$ 处为零，所以 C 点谱被严格限制在 $\\pm1\\ \\mathrm{MHz}$ 内——B 点的旁瓣被滤掉，只剩一个从 $-1$ 到 $+1\\ \\mathrm{MHz}$ 的单瓣。"
          ],
          "ans": "$P_C(f)=P_B(f)|G(f)|^2$，限带 $|f|\\le1\\ \\mathrm{MHz}$。"
        },
        {
          "q": "D 点：与 $\\cos 2\\pi f_ct$ 相乘",
          "body": [
            "乘以余弦载波把基带谱搬到 $\\pm f_c$，功率谱乘 $1/4$：",
            "$$P_D(f)=\\frac{1}{4}\\big[P_C(f-f_c)+P_C(f+f_c)\\big]$$",
            "即把 C 点的 $\\pm1\\ \\mathrm{MHz}$ 单瓣原样搬到 $\\pm70\\ \\mathrm{MHz}$：正频域为 $70\\pm1\\ \\mathrm{MHz}$（69～71 MHz），负频域为 $-71\\sim-69\\ \\mathrm{MHz}$。"
          ],
          "ans": "$P_D(f)=\\frac{1}{4}[P_C(f-f_c)+P_C(f+f_c)]$，位于 $70\\pm1\\ \\mathrm{MHz}$。"
        },
        {
          "q": "E 点：两路相加",
          "body": [
            "下支路乘以 $-\\sin 2\\pi f_ct$：正弦与余弦只差相位，对功率谱的搬移作用完全相同，所以下支路输出端的谱与 D 点同形。两路数据取自不同码元（串并变换后相互独立）、载波正交，互谱为零，功率谱直接相加：",
            "$$P_E(f)=P_D(f)+P_Q(f)=2P_D(f)=\\frac{1}{2}\\big[P_C(f-f_c)+P_C(f+f_c)\\big]$$",
            "即 E 点谱形与 D 点相同，功率谱密度是 D 点的 2 倍（相加后总功率翻倍）。",
            "[[fig:a9spec]]"
          ],
          "ans": "$P_E(f)=2P_D(f)$，谱形同 D 点。"
        }
      ],
      "summary": "A：$T_b\\mathrm{sinc}^2(fT_b)$（零点 ±2 MHz）；B：$2T_b\\mathrm{sinc}^2(2fT_b)$（零点 ±1 MHz）；C：限带 ±1 MHz；D/E：搬到 $70\\pm1$ MHz，$P_E=2P_D$。",
      "pitfalls": [
        "灰虎参考图把 $P_D(f)$、$P_E(f)$ 画在同一张图上：两者谱形相同（都是 $70\\pm1\\ \\mathrm{MHz}$ 的单瓣）；严格说上下两路取自不同码元、相互独立，$P_E=2P_D$。",
        "横坐标要标频率值：A 点零点 $\\pm2,\\pm4\\ \\mathrm{MHz}$；B 点零点 $\\pm1,\\pm2\\ \\mathrm{MHz}$；C 点截止 $\\pm1\\ \\mathrm{MHz}$；D、E 点在 $70\\pm1\\ \\mathrm{MHz}$，即 69、70、71 MHz。",
        "易错：C 点的升余弦滤波器是按支路符号率 1 MBd 设计的（通带到 1 MHz），不是按 2 Mbps 的比特率；串并变换后码元宽度是 $2T_b$。"
      ]
    }
  },

  // ---------------- 十、基带最佳传输系统（10 分） ----------------
  "1999-十": {
    "sol": {
      "intro": "答案：(1) 抽样时刻信号幅度为 $E$；(2) 噪声平均功率 $\\sigma^2=\\dfrac{N_0E}{2}$；(3) $p(y_m|+1)=\\dfrac{1}{\\sqrt{\\pi N_0E}}\\exp\\left[-\\dfrac{(y_m-E)^2}{N_0E}\\right]$。",
      "steps": [
        {
          "q": "（1）抽样时刻的信号幅度",
          "body": [
            "最佳基带系统中接收滤波器与发送滤波器匹配：$G_R(f)=G_T^*(f)$。信道 $C(f)=1$，于是系统响应",
            "$$H(f)=G_T(f)C(f)G_R(f)=|G_T(f)|^2=|G_R(f)|^2$$",
            "为升余弦特性，其冲激响应 $h(t)=g_T(t)*g_R(t)$ 在 $t=0$ 取峰值、在 $t=nT_b$（$n\\ne0$）过零——这正是无码间干扰抽样。",
            "发「+1」时发送滤波器输入为 $\\delta(t)$，发送波形为 $g_T(t)$，其能量",
            "$$\\int_{-\\infty}^{+\\infty}g_T^2(t)\\,\\mathrm{d}t=\\int_{-\\infty}^{+\\infty}|G_T(f)|^2\\,\\mathrm{d}f=E$$",
            "匹配滤波器 $g_R(t)=g_T(-t)$（时延为 0），接收滤波器输出在抽样时刻的信号幅度为",
            "$$A=h(0)=\\int_{-\\infty}^{+\\infty}g_T(\\tau)\\,g_R(-\\tau)\\,\\mathrm{d}\\tau=\\int_{-\\infty}^{+\\infty}g_T^2(\\tau)\\,\\mathrm{d}\\tau=E$$"
          ],
          "ans": "抽样时刻信号幅度为 $E$。"
        },
        {
          "q": "（2）抽样时刻的噪声平均功率",
          "body": [
            "抽样时刻的噪声 $z$ 是白噪声通过 $G_R(f)$ 后在 $t=nT_b$ 的取样，零均值高斯，方差",
            "$$\\sigma^2=\\frac{N_0}{2}\\int_{-\\infty}^{+\\infty}|G_R(f)|^2\\,\\mathrm{d}f=\\frac{N_0}{2}\\int_{-\\infty}^{+\\infty}|G_T(f)|^2\\,\\mathrm{d}f=\\frac{N_0E}{2}$$",
            "白噪声平稳，任何时刻的噪声平均功率都等于这个值。"
          ],
          "ans": "$\\sigma^2=N_0E/2$。"
        },
        {
          "q": "（3）抽样值的概率密度函数",
          "body": [
            "抽样值 $y_m=E+z$，是均值为 $E$、方差 $N_0E/2$ 的高斯随机变量：",
            "$$p(y_m|+1)=\\frac{1}{\\sqrt{2\\pi\\sigma^2}}\\exp\\left[-\\frac{(y_m-E)^2}{2\\sigma^2}\\right]=\\frac{1}{\\sqrt{\\pi N_0E}}\\exp\\left[-\\frac{(y_m-E)^2}{N_0E}\\right]$$",
            "同理发「−1」时 $p(y_m|-1)=\\frac{1}{\\sqrt{\\pi N_0E}}\\exp\\left[-\\frac{(y_m+E)^2}{N_0E}\\right]$；门限取 0 判决时误比特率 $P_b=Q\\left(\\sqrt{2E/N_0}\\right)=\\frac{1}{2}\\operatorname{erfc}\\sqrt{E/N_0}$，正是 $E_b/N_0=E/N_0$ 时的理想抗白噪声性能。"
          ],
          "ans": "$p(y_m|+1)=\\frac{1}{\\sqrt{\\pi N_0E}}\\mathrm{e}^{-(y_m-E)^2/(N_0E)}$。"
        }
      ],
      "summary": "幅度 $A=h(0)=E$，噪声功率 $\\sigma^2=\\frac{N_0}{2}\\int|G_T|^2\\mathrm{d}f=\\frac{N_0E}{2}$，$p(y_m|+1)=\\frac{1}{\\sqrt{\\pi N_0E}}\\mathrm{e}^{-(y_m-E)^2/(N_0E)}$。",
      "pitfalls": [
        "「发送信号能量为 $E$」指单个码元发送波形 $g_T(t)$ 的能量；正因为最佳系统 $G_R=G_T^*$，才有 $\\int|G_R|^2\\mathrm{d}f=\\int|G_T|^2\\mathrm{d}f=E$，噪声功率才恰好是 $N_0E/2$。",
        "若接收滤波器不与发送滤波器匹配，同样可以让 $H(f)$ 为升余弦（无码间干扰），但抽样点的信噪比一定更低——这正是「最佳」二字的含义。与灰虎参考答案一致。"
      ]
    }
  },

  // ---------------- 十一、移相键控信号相干解调（12 分） ----------------
  "1999-十一": {
    "sol": {
      "intro": "答案：(1) BPF 输出 $s_i(t)+n(t)$，$n(t)=n_c(t)\\cos2\\pi f_ct-n_s(t)\\sin2\\pi f_ct$，$\\sigma_{n_c}^2=\\sigma_{n_s}^2=N_0B$；(2) LPF 输出 $\\pm A\\sin\\theta-n_s(t)$；(3) 抽样值 $\\pm A\\sin\\theta+Z$，$Z\\sim N(0,N_0B)$；(4) $V_{\\mathrm{th}}=0$，$y\\ge0$ 判 $s_1$、$y<0$ 判 $s_2$；(5) $P_b=\\frac{1}{2}\\operatorname{erfc}\\sqrt{\\dfrac{A^2\\sin^2\\theta}{2N_0B}}$。",
      "steps": [
        {
          "q": "（1）BPF 输出的信号及噪声",
          "body": [
            "设 BPF 让信号无失真通过（增益 1），则输出信号为",
            "$$s_0(t)=\\begin{cases}s_1(t)=A\\cos(2\\pi f_ct-\\theta)\\\\ s_2(t)=A\\cos(2\\pi f_ct+\\theta)\\end{cases}\\qquad 0\\le t<T_b$$",
            "输出噪声为窄带高斯噪声，可写成",
            "$$n(t)=n_c(t)\\cos2\\pi f_ct-n_s(t)\\sin2\\pi f_ct$$",
            "$n_c(t)$、$n_s(t)$ 都是零均值高斯过程，方差",
            "$$\\sigma_n^2=P_n=\\frac{N_0}{2}\\times 2B=N_0B$$",
            "（BPF 总带宽为 $2B$：正、负频域各 $B$。）"
          ],
          "ans": "$s_0(t)=s_1(t)$ 或 $s_2(t)$；$n(t)=n_c\\cos2\\pi f_ct-n_s\\sin2\\pi f_ct$，$\\sigma_{n_c}^2=\\sigma_{n_s}^2=N_0B$。"
        },
        {
          "q": "（2）LPF 输出的信号及噪声",
          "body": [
            "相乘器本地载波为 $2\\sin2\\pi f_ct$。信号部分：",
            "$$A\\cos(2\\pi f_ct\\mp\\theta)\\cdot 2\\sin2\\pi f_ct=A\\big[\\sin(4\\pi f_ct\\mp\\theta)\\pm\\sin\\theta\\big]$$",
            "低通后只剩直流项：发 $s_1$ 时为 $A\\sin\\theta$，发 $s_2$ 时为 $-A\\sin\\theta$。",
            "噪声部分：",
            "$$2\\sin(2\\pi f_ct)\\big[n_c\\cos2\\pi f_ct-n_s\\sin2\\pi f_ct\\big]=n_c(t)\\sin4\\pi f_ct-n_s(t)\\big[1-\\cos4\\pi f_ct\\big]$$",
            "低通后为",
            "$$-n_s(t)$$",
            "所以 LPF 输出为 $\\pm A\\sin\\theta-n_s(t)$。"
          ],
          "ans": "发 $s_1$：$A\\sin\\theta-n_s(t)$；发 $s_2$：$-A\\sin\\theta-n_s(t)$。"
        },
        {
          "q": "（3）抽样时刻的信号及噪声",
          "body": [
            "在眼图睁开最大处（$t=kT_b$）抽样，幅度达到满值 $A\\sin\\theta$。发 $s_1$ 时抽样值为 $+A\\sin\\theta+Z$，发 $s_2$ 时为 $-A\\sin\\theta+Z$，即",
            "$$y(kT_b)=\\pm A\\sin\\theta+Z$$",
            "$Z$ 是 $-n_s(t)$ 的取样值，零均值高斯，方差 $D[Z]=\\sigma^2=N_0B$。"
          ],
          "ans": "$y=\\pm A\\sin\\theta+Z$，$Z\\sim N(0,\\,N_0B)$。"
        },
        {
          "q": "（4）最佳判决门限及判决公式",
          "body": [
            "两个信号样值 $+A\\sin\\theta$、$-A\\sin\\theta$ 等概且关于 0 对称，噪声也与它们对称同分布，最佳门限在两电平的中点：",
            "$$V_{\\mathrm{th}}=\\frac{(+A\\sin\\theta)+(-A\\sin\\theta)}{2}=0$$",
            "判决公式：$y\\ge 0$ 判为 $s_1$；$y<0$ 判为 $s_2$。",
            "（$\\theta<\\pi/2$ 保证 $\\sin\\theta>0$，上式极性才成立。）"
          ],
          "ans": "$V_{\\mathrm{th}}=0$；$y\\ge0$ 判 $s_1$，$y<0$ 判 $s_2$。"
        },
        {
          "q": "（5）平均误比特率",
          "body": [
            "发 $s_1$ 时错判概率 $P(e|s_1)=P(y<0)=Q\\left(\\dfrac{A\\sin\\theta}{\\sigma}\\right)$，发 $s_2$ 时同样为 $Q\\left(\\dfrac{A\\sin\\theta}{\\sigma}\\right)$，等概平均：",
            "$$P_b=\\frac{1}{2}\\left[P(s_2|s_1)+P(s_1|s_2)\\right]=Q\\left(\\frac{A\\sin\\theta}{\\sqrt{N_0B}}\\right)=\\frac{1}{2}\\operatorname{erfc}\\left(\\sqrt{\\frac{A^2\\sin^2\\theta}{2N_0B}}\\right)$$",
            "距离因子 $A\\sin\\theta$：$\\theta\\to\\pi/2$ 时 $s_1$、$s_2$ 成为正交的 $\\pm\\sin$ 信号，$P_b=\\frac{1}{2}\\operatorname{erfc}\\sqrt{A^2/(2N_0B)}$。"
          ],
          "ans": "$P_b=\\frac{1}{2}\\operatorname{erfc}\\sqrt{\\dfrac{A^2\\sin^2\\theta}{2N_0B}}$。"
        }
      ],
      "summary": "LPF 输出 $\\pm A\\sin\\theta-n_s(t)$，$Z=-n_s$ 的方差 $N_0B$，门限 0，$P_b=Q(A\\sin\\theta/\\sqrt{N_0B})=\\frac{1}{2}\\operatorname{erfc}\\sqrt{A^2\\sin^2\\theta/(2N_0B)}$。",
      "pitfalls": [
        "BPF 带宽为 $B$ 时窄带噪声功率是 $N_0B$（双边谱 $N_0/2$ × 总带宽 $2B$），与本地载波同相、正交的两个分量 $n_c$、$n_s$ 方差都等于它。",
        "本地载波是 $2\\sin2\\pi f_ct$，与信号 $\\cos(2\\pi f_ct\\mp\\theta)$ 不正交，所以相乘低通后是 $\\pm A\\sin\\theta$ 而不是 0。",
        "与灰虎参考答案一致。"
      ]
    }
  }
};
