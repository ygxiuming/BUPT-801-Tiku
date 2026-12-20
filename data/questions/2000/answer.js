// 2000 · 答案与解析 —— 与 data/questions/2000/paper.js 按题目 id 对应
// 答案口径：灰虎考研《北邮801历年真题答案》2000 年参考答案（一 问答 5 小题 10 分 + 二～十 每题 10 分 = 100 分）。
// 全部答案先独立推导再对照灰虎，结论逐项一致；数值/代数程序化验算见 tools/verify_2000.py
//（孔径均衡器的频响恒等式、相位误差平均误比特率的数值积分 + 蒙特卡洛、预编码双二进制系统逐拍仿真、
//  RC 滤波最佳常数方程与信噪比损失、A 律 13 折线编码函数、香农极限闭式 vs 二分求根、DSB 相位误差方差蒙特卡洛、
//  梯形频谱的奈奎斯特折叠判据、双相关器接收机最佳门限的蒙特卡洛）。
// 图件：本年全部为矢量重绘 SVG；二 孔径均衡器框图 a2eq、九 单独的幅度谱图 q9spec 在解析原位 [[fig:]] 插入。
window.BUPT801 = window.BUPT801 || {};
window.BUPT801.answers = window.BUPT801.answers || {};
window.BUPT801.answers["2000"] = {
  // ---------------- 一、问答题（5 小题，共 10 分） ----------------
  "2000-一": {
    "sol": {
      "intro": "答案：1、随参信道的多径传播与时变特性；2、$\\tau(\\omega)=-\\varphi(\\omega)/\\omega$、$\\tau_G(\\omega)=-\\mathrm{d}\\varphi(\\omega)/\\mathrm{d}\\omega$，时延为常数波形不失真、带内群时延为常数包络不失真；3、2PSK 不能、2DPSK 可以；4、二进制时相等、多进制时不等；5、优点频带利用率高，缺点抗噪声性能差。",
      "steps": [
        {
          "q": "（1）衰落产生的原因",
          "body": [
            "衰落指接收信号的幅度（包络）随时间随机起伏。根本原因是**随参信道的多径传播与时变特性**：",
            "短波电离层反射、对流层散射、移动通信等随参信道中，信号经多条路径到达接收端，各条径的衰减和时延都随时间随机变化，合成信号是各路径分量的矢量叠加——各分量相位关系不断变化，使合成的幅度随机起伏（多径引起的快衰落；多径时延扩展太大时还是频率选择性衰落）。",
            "此外，信道路径损耗、阴影遮挡随时间（或位置）缓慢变化，造成慢衰落。"
          ],
          "ans": "随参信道的多径传播和时变特性：接收信号是衰减和时延都随时间变化的多径分量的合成，因而产生衰落。"
        },
        {
          "q": "（2）时延特性和群时延特性及其影响",
          "body": [
            "设信道的相频特性为 $\\varphi(\\omega)$。",
            "**时延特性**：频率为 $\\omega$ 的单频分量通过信道的传输时延",
            "$$\\tau(\\omega)=-\\frac{\\varphi(\\omega)}{\\omega}$$",
            "**群时延特性**：相频特性的斜率（负值），是一小簇相邻频率分量合成的**包络**通过信道的时延",
            "$$\\tau_G(\\omega)=-\\frac{\\mathrm{d}\\varphi(\\omega)}{\\mathrm{d}\\omega}=\\frac{\\mathrm{d}}{\\mathrm{d}\\omega}\\left[\\omega\\,\\tau(\\omega)\\right]$$",
            "校验：$\\varphi(\\omega)=-\\omega t_0$（纯时延网络）时 $\\tau=t_0$、$\\tau_G=t_0$，两者一致，可见群时延定义里必须带负号。",
            "**影响**：当信道的时延特性为常数（幅频平坦、相频线性且过原点）时，信号各频率分量同时延，传输不引起**波形**失真——这是低通型（基带）信号无失真传输的条件；在信号的传输带宽内，当群时延特性为常数（相频线性）时，已调带通信号的**包络**各分量同时延，传输不引起包络失真（载波本身的相移可以失真，不影响包络）。群时延随频率变化时包络畸变，数字信号会产生码间串扰。"
          ],
          "ans": "$\\tau(\\omega)=-\\varphi(\\omega)/\\omega$，$\\tau_G(\\omega)=-\\mathrm{d}\\varphi(\\omega)/\\mathrm{d}\\omega$；时延为常数 → 波形不失真；带内群时延为常数 → 包络不失真。"
        },
        {
          "q": "（3）能否用非相干解调 2PSK 和 2DPSK",
          "body": [
            "**2PSK：不能。** 两种发端波形 $\\pm A\\cos\\omega_c t$ 频率相同、包络恒定相同，仅相位差 $\\pi$。包络检波器对两者的输出完全相同，鉴频器输出都为零，非相干解调无法区分它们；必须做载波恢复、用相干解调（极性比较）。",
            "**2DPSK：可以。** 信息载荷在相邻码元的**相位差**上，可以用相位比较法（差分相干解调）：把接收信号延迟一个码元宽度后与自身相乘、积分、判决，不需要本地载波，属于非相干解调；当然也可以用相干解调（极性比较法）后再做码变换。"
          ],
          "ans": "2PSK 只能相干解调；2DPSK 可以相干解调，也可以（相位比较法）非相干解调。"
        },
        {
          "q": "（4）误码率和误信率",
          "body": [
            "**误码率** $P_e$：通信系统传错的码元数与传输的码元总数之比。**误信率** $P_b$：传错的比特数与传输的比特总数之比。",
            "二进制系统每个码元携带 1 比特，错一个码元即错一个比特，两者在数值上**相等**：$P_b=P_e$。",
            "多进制系统每个码元携带 $k=\\log_2 M$ 比特，一个码元判错时其中的比特一般不会全错，所以 $P_b<P_e$（采用格雷映射、大信噪比时 $P_b\\approx P_s/k$），两者在数值上**不等**。"
          ],
          "ans": "误码率 = 错误码元/总码元，误信率 = 错误比特/总比特；二进制时相等，多进制时不等。"
        },
        {
          "q": "（5）多电平数字调制的优缺点",
          "body": [
            "**优点：频带利用率高。** 码元速率（占用带宽）相同时，每码元携带 $\\log_2 M$ 比特，$\\eta=\\log_2 M/(1+\\alpha)$；比特速率相同时，占用带宽只有二进制的 $1/\\log_2 M$。",
            "**缺点：抗噪声性能差。** 在相同的符号能量（或相同的平均功率）下，各电平（星座点）之间的距离缩小，噪声更容易造成错判，达到同样误码率需要更高的 $E_b/N_0$；此外对信道的幅度非线性、衰落和判决门限漂移更敏感，收发设备也更复杂（多电平判决、D/A 与 A/D）。"
          ],
          "ans": "优点是频带利用率高，缺点是抗噪声性能差。"
        }
      ],
      "summary": "衰落源于随参信道的多径传播；时延 $\\tau=-\\varphi/\\omega$、群时延 $\\tau_G=-\\mathrm{d}\\varphi/\\mathrm{d}\\omega$；2PSK 只能相干解调、2DPSK 可非相干解调；二进制时 $P_b=P_e$、多进制时不等；多电平调制频带利用率高但抗噪声性能差。",
      "pitfalls": [
        "与参考答案的分歧：灰虎把群时延写作 $\\tau_G(\\omega)=\\mathrm{d}\\varphi(\\omega)/\\mathrm{d}\\omega$（漏了负号）。按同一行的定义 $\\tau(\\omega)=-\\varphi(\\omega)/\\omega$，对纯时延网络 $\\varphi=-\\omega t_0$ 若照参考答案的式子会得到群时延 $-t_0$（负时延），显然不对；本文取 $\\tau_G=-\\mathrm{d}\\varphi/\\mathrm{d}\\omega$（2001 年二题参考答案 $\\tau_G(f)=-\\mathrm{d}\\varphi(f)/(2\\pi\\mathrm{d}f)$ 也是这个口径）。其余四问与参考答案一致。",
        "「误信率是二进制码元被丢失的概率」是参考答案的措辞，按通用定义记成「传错的比特数 / 传输的比特总数」更准确。"
      ]
    }
  },

  // ---------------- 二、（10 分）理想抽样保持的均衡滤波器 ----------------
  "2000-二": {
    "sol": {
      "intro": "答案：$H(f)=\\begin{cases}\\dfrac{\\mathrm{e}^{-\\mathrm{j}\\pi fT}}{\\mathrm{sinc}(fT)}, & |f|\\le f_H\\\\[4pt] 0, & |f|>f_H\\end{cases}$，其中 $\\mathrm{sinc}(x)=\\dfrac{\\sin\\pi x}{\\pi x}$，$T=\\dfrac{1}{2f_H}$。",
      "steps": [
        {
          "q": "理想抽样保持（平顶抽样）的输出频谱",
          "body": [
            "理想抽样得到冲激串 $\\sum_n s(nT)\\delta(t-nT)$，保持电路把它展宽成宽度为 $T$ 的矩形脉冲，即冲激串通过冲激响应 $h_1(t)=u(t)-u(t-T)$ 的保持滤波器：",
            "$$H_1(f)=T\\,\\mathrm{sinc}(fT)\\,\\mathrm{e}^{-\\mathrm{j}\\pi fT}$$",
            "冲激串的频谱是 $\\dfrac{1}{T}\\sum_k S\\left(f-\\dfrac{k}{T}\\right)$，所以保持电路输出的频谱为",
            "$$S_h(f)=\\frac{1}{T}\\sum_{k=-\\infty}^{+\\infty}S\\left(f-\\frac{k}{T}\\right)H_1(f)$$"
          ],
          "ans": "$S_h(f)=\\dfrac{H_1(f)}{T}\\sum_k S\\left(f-\\dfrac{k}{T}\\right)$，$H_1(f)=T\\,\\mathrm{sinc}(fT)\\mathrm{e}^{-\\mathrm{j}\\pi fT}$。"
        },
        {
          "q": "无混叠区内的频谱",
          "body": [
            "抽样间隔 $T=1/(2f_H)$ 正是奈奎斯特间隔，各频谱副本 $S(f-k/T)$ 互不重叠。在 $|f|\\le f_H$ 内只有 $k=0$ 的一项：",
            "$$S_h(f)=\\frac{1}{T}S(f)\\,T\\,\\mathrm{sinc}(fT)\\mathrm{e}^{-\\mathrm{j}\\pi fT}=S(f)\\,\\mathrm{sinc}(fT)\\,\\mathrm{e}^{-\\mathrm{j}\\pi fT},\\qquad |f|\\le f_H$$",
            "与原信号相比多了一个幅度因子 $\\mathrm{sinc}(fT)$（保持电路的「孔径效应」，$f=f_H$ 处 $\\mathrm{sinc}(0.5)=0.637$，带内高频被压低）和一个线性相位 $\\mathrm{e}^{-\\mathrm{j}\\pi fT}$（时延 $T/2$）。"
          ],
          "ans": "$|f|\\le f_H$：$S_h(f)=S(f)\\,\\mathrm{sinc}(fT)\\mathrm{e}^{-\\mathrm{j}\\pi fT}$。"
        },
        {
          "q": "均衡滤波器特性 H(f)",
          "body": [
            "图中滤波器 $H(f)$ 接在抽样保持电路之后，要求输出为 $s(t-T)$，即 $Y(f)=S(f)\\mathrm{e}^{-\\mathrm{j}2\\pi fT}$。于是",
            "$$H(f)\\cdot\\frac{H_1(f)}{T}=\\mathrm{e}^{-\\mathrm{j}2\\pi fT}\\;\\Longrightarrow\\; H(f)=\\frac{T\\,\\mathrm{e}^{-\\mathrm{j}2\\pi fT}}{H_1(f)}=\\frac{\\mathrm{e}^{-\\mathrm{j}\\pi fT}}{\\mathrm{sinc}(fT)},\\qquad |f|\\le f_H$$",
            "$|f|>f_H$ 时输出应为零，$H(f)=0$。所以",
            "$$H(f)=\\begin{cases}\\dfrac{\\mathrm{e}^{-\\mathrm{j}\\pi fT}}{\\mathrm{sinc}(fT)}, & |f|\\le f_H\\\\[4pt] 0, & |f|>f_H\\end{cases}$$",
            "[[fig:a2eq]]",
            "**框图说明**：满足题中条件的滤波器可以画成「$1/H_1(f)$ 反孔径均衡器 → 增益为 $T$ 的理想低通 $H_L(f)$（截止 $f_H$）→ 延时 $T$ 的 $H_d(f)=\\mathrm{e}^{-\\mathrm{j}2\\pi fT}$」的级联，整体 $H(f)=\\dfrac{1}{H_1(f)}H_L(f)H_d(f)$，虚线框内是题给的原系统，输出 $s(t-T)$。"
          ],
          "ans": "$H(f)=\\mathrm{e}^{-\\mathrm{j}\\pi fT}/\\mathrm{sinc}(fT)$（$|f|\\le f_H$），带外为 0。"
        },
        {
          "q": "讨论",
          "body": [
            "幅频特性 $|H(f)|=\\dfrac{1}{\\mathrm{sinc}(fT)}$：$f=0$ 处为 1，$f=f_H$ 处为 $\\dfrac{\\pi}{2}\\approx 1.57$，正好补平孔径效应的凹陷；相频特性 $\\varphi(f)=-\\pi fT$ 是线性的，对应时延 $T/2$——加上保持电路自身的 $T/2$ 时延，总时延为 $T$，与输出 $s(t-T)$ 一致。",
            "校验：$|f|\\le f_H$ 内 $H(f)\\cdot\\mathrm{sinc}(fT)\\mathrm{e}^{-\\mathrm{j}\\pi fT}=\\mathrm{e}^{-\\mathrm{j}2\\pi fT}$。"
          ],
          "ans": "$|H(f)|=1/\\mathrm{sinc}(fT)$（$1\\to\\pi/2$），线性相位，时延 $T/2$。"
        }
      ],
      "summary": "平顶抽样引入 $\\mathrm{sinc}(fT)\\mathrm{e}^{-\\mathrm{j}\\pi fT}$ 的孔径失真，滤波器取其逆并再延时 $T/2$：$H(f)=\\mathrm{e}^{-\\mathrm{j}\\pi fT}/\\mathrm{sinc}(fT)$（$|f|\\le f_H$），带外为 0。",
      "pitfalls": [
        "与参考答案一致（参考答案写 $H_1(f)=T\\,\\mathrm{sinc}(fT)\\mathrm{e}^{-\\mathrm{j}\\pi fT}$、$H_d(f)=\\mathrm{e}^{-\\mathrm{j}2\\pi fT}$、$H_L$ 为增益 $T$ 的低通，$H=H_LH_d/H_1$）。易错点：① 输出是 $s(t-T)$ 而不是 $s(t)$，所以相位是 $\\mathrm{e}^{-\\mathrm{j}\\pi fT}$（再延时 $T/2$），若只要 $s(t)$ 则应取 $\\mathrm{e}^{+\\mathrm{j}\\pi fT}/\\mathrm{sinc}(fT)$；② $\\mathrm{sinc}(x)=\\sin\\pi x/(\\pi x)$ 的定义要写明，否则 $\\mathrm{sinc}(fT)$ 的自变量会差一个 $\\pi$。"
      ]
    }
  },

  // ---------------- 三、（10 分）载波相位随机误差下 2PSK 的平均误比特率 ----------------
  "2000-三": {
    "sol": {
      "intro": "答案：$P_e=\\displaystyle\\int_{-\\infty}^{+\\infty}\\frac{1}{2}\\operatorname{erfc}\\left(\\frac{A\\cos\\theta}{\\sqrt{2N_0B}}\\right)\\frac{1}{\\sqrt{2\\pi D_\\theta}}\\mathrm{e}^{-\\theta^2/(2D_\\theta)}\\,\\mathrm{d}\\theta$。",
      "steps": [
        {
          "q": "带通滤波器输出与相干解调",
          "body": [
            "接收带通滤波器（带宽 $B$、双边噪声谱 $N_0/2$）的输出为",
            "$$r(t)=\\pm A\\cos 2\\pi f_c t+n_c(t)\\cos 2\\pi f_c t-n_s(t)\\sin 2\\pi f_c t$$",
            "$n_c$、$n_s$ 是零均值高斯过程，功率 $P_{n_c}=P_{n_s}=P_n=N_0B$。本地载波为 $2\\cos\\left(2\\pi f_c t+\\theta\\right)$，相乘后低通得",
            "$$y(t)=\\pm A\\cos\\theta+n_c(t)\\cos\\theta+n_s(t)\\sin\\theta$$",
            "在一个码元内 $\\theta$ 不变，抽样值为",
            "$$y=\\pm A\\cos\\theta+Z,\\qquad Z=n_c\\cos\\theta+n_s\\sin\\theta$$",
            "$Z$ 是零均值高斯随机变量，方差",
            "$$\\sigma_Z^2=P_{n_c}\\cos^2\\theta+P_{n_s}\\sin^2\\theta=P_n=N_0B$$",
            "与 $\\theta$ 无关。"
          ],
          "ans": "$y=\\pm A\\cos\\theta+Z$，$Z\\sim N(0,N_0B)$。"
        },
        {
          "q": "给定相位差 θ 时的误比特率",
          "body": [
            "发送 $\\pm 1$ 等概、判决门限为 0，信号幅度缩为 $A\\cos\\theta$，噪声方差不变：",
            "$$P_e(\\theta)=\\frac{1}{2}\\operatorname{erfc}\\left(\\sqrt{\\frac{A^2\\cos^2\\theta}{2N_0B}}\\right)=\\frac{1}{2}\\operatorname{erfc}\\left(\\frac{A\\cos\\theta}{\\sqrt{2N_0B}}\\right)$$",
            "$|\\theta|$ 越大误比特率越高，$\\theta=\\pm\\pi/2$ 附近为 $1/2$。"
          ],
          "ans": "$P_e(\\theta)=\\frac{1}{2}\\operatorname{erfc}\\left(A\\cos\\theta/\\sqrt{2N_0B}\\right)$。"
        },
        {
          "q": "对 θ 取平均",
          "body": [
            "$\\theta\\sim N(0,D_\\theta)$，与噪声独立，所以平均误比特率是 $P_e(\\theta)$ 对 $\\theta$ 的数学期望：",
            "$$P_e=\\int_{-\\infty}^{+\\infty}P_e(\\theta)\\,f(\\theta)\\,\\mathrm{d}\\theta=\\int_{-\\infty}^{+\\infty}\\frac{1}{2}\\operatorname{erfc}\\left(\\frac{A\\cos\\theta}{\\sqrt{2N_0B}}\\right)\\frac{1}{\\sqrt{2\\pi D_\\theta}}\\exp\\left(-\\frac{\\theta^2}{2D_\\theta}\\right)\\mathrm{d}\\theta$$",
            "被积函数是 $\\theta$ 的偶函数，也可写成 $2\\displaystyle\\int_0^{\\infty}(\\cdots)\\,\\mathrm{d}\\theta$。这个积分没有闭式解，只能数值积分。"
          ],
          "ans": "$P_e=E_\\theta\\left[\\frac{1}{2}\\operatorname{erfc}\\left(A\\cos\\theta/\\sqrt{2N_0B}\\right)\\right]$。"
        },
        {
          "q": "讨论",
          "body": [
            "$D_\\theta\\to 0$ 时退化为无相位误差的结果 $P_e=\\dfrac{1}{2}\\operatorname{erfc}\\left(\\dfrac{A}{\\sqrt{2N_0B}}\\right)$；$D_\\theta$ 越大，载波相位偏离 $0$（甚至接近 $\\pm\\pi/2$）的概率越大，$P_e$ 越大。",
            "粗略估计：$E[\\cos^2\\theta]=\\dfrac{1+\\mathrm{e}^{-2D_\\theta}}{2}$，可把相位误差近似看作信噪比损失 $10\\lg\\dfrac{1+\\mathrm{e}^{-2D_\\theta}}{2}$ dB（$D_\\theta=0.1$ 时约 $0.42\\,\\mathrm{dB}$）。"
          ],
          "ans": "平均误比特率随 $D_\\theta$ 增大而升高，极限 $D_\\theta\\to 0$ 时为 $\\frac{1}{2}\\operatorname{erfc}\\left(A/\\sqrt{2N_0B}\\right)$。"
        }
      ],
      "summary": "$y=\\pm A\\cos\\theta+Z$，$Z\\sim N(0,N_0B)$；$P_e(\\theta)=\\frac{1}{2}\\operatorname{erfc}\\left(A\\cos\\theta/\\sqrt{2N_0B}\\right)$，再对 $\\theta\\sim N(0,D_\\theta)$ 求期望即得平均误比特率（无闭式，数值积分）。",
      "pitfalls": [
        "与参考答案一致。要点：相位误差只削弱信号（$\\to A\\cos\\theta$），不改变噪声方差（$n_c\\cos\\theta+n_s\\sin\\theta$ 的方差仍是 $N_0B$）；「假设相位误差在一个码元内不变、与噪声独立」是先把 $P_e(\\theta)$ 当确定值算、再对 $\\theta$ 平均的前提。"
      ]
    }
  },

  // ---------------- 四、（10 分）预编码第一类部分响应系统 ----------------
  "2000-四": {
    "sol": {
      "intro": "答案：$a_n=1100100$，$b_n=+2,+2,0,-2,0,0,-2$，$c_n=2,2,0,2,0,0,2$；$V_{\\mathrm{th}}=1$（$0<V_{\\mathrm{th}}<2$），$c_n>V_{\\mathrm{th}}$ 判 0、$c_n\\le V_{\\mathrm{th}}$ 判 1；$d_n=0010110$（与 $x_n$ 一致）。",
      "steps": [
        {
          "q": "系统的工作原理",
          "body": [
            "看框图的连接：模二加法器的输出记为 $a_n$，它一路经「电平变换」送入相加器，另一路经「延时 $T_s$」后再「电平变换」反馈回相加器，同时也反馈回模二加法器。所以",
            "$$a_n=x_n\\oplus a_{n-1}\\quad(\\text{预编码，模二加}),\\qquad a'_n=\\begin{cases}+1, & a_n=1\\\\ -1, & a_n=0\\end{cases}\\quad(\\text{电平变换})$$",
            "$$b_n=a'_n+a'_{n-1}\\in\\{+2,0,-2\\}\\quad(\\text{第一类部分响应 / 双二进制相关编码})$$",
            "理想信道无噪声无失真；「全波整流」取 $c_n=|b_n|$；「抽样判决」把 $c_n$ 与门限比较得到 $d_n$。"
          ],
          "ans": "$a_n=x_n\\oplus a_{n-1}$，$b_n=a'_n+a'_{n-1}$，$c_n=|b_n|$。"
        },
        {
          "q": "(1) 各点序列",
          "body": [
            "输入 $x_n=0010110$，参考位 $a_{-1}=1$，逐位计算：",
            "| $n$ | $-1$ | $0$ | $1$ | $2$ | $3$ | $4$ | $5$ | $6$ |",
            "|---|---|---|---|---|---|---|---|---|",
            "| $x_n$ | — | $0$ | $0$ | $1$ | $0$ | $1$ | $1$ | $0$ |",
            "| $a_n=x_n\\oplus a_{n-1}$ | $1$ | $1$ | $1$ | $0$ | $0$ | $1$ | $0$ | $0$ |",
            "| $a'_n$ | $+1$ | $+1$ | $+1$ | $-1$ | $-1$ | $+1$ | $-1$ | $-1$ |",
            "| $b_n=a'_n+a'_{n-1}$ | — | $+2$ | $+2$ | $0$ | $-2$ | $0$ | $0$ | $-2$ |",
            "| $c_n=\\lvert b_n\\rvert$ | — | $2$ | $2$ | $0$ | $2$ | $0$ | $0$ | $2$ |",
            "例如 $n=0$：$a_0=0\\oplus 1=1$，$a'_0=+1$，$b_0=a'_0+a'_{-1}=+1+1=+2$；$n=2$：$a_2=1\\oplus 1=0$，$a'_2=-1$，$b_2=-1+1=0$。"
          ],
          "ans": "$a_n=1\\,1\\,0\\,0\\,1\\,0\\,0$；$b_n=+2,+2,0,-2,0,0,-2$；$c_n=2,2,0,2,0,0,2$。"
        },
        {
          "q": "(2) 门限与判决规则",
          "body": [
            "$c_n=2$ 对应 $a'_n=a'_{n-1}$，即 $a_n=a_{n-1}$，由预编码关系 $x_n=a_n\\oplus a_{n-1}=0$；$c_n=0$ 对应 $a'_n=-a'_{n-1}$，即 $a_n\\ne a_{n-1}$，$x_n=1$。所以",
            "$$V_{\\mathrm{th}}=1\\;(\\text{凡 }0<V_{\\mathrm{th}}<2\\text{ 均可}),\\qquad c_n>V_{\\mathrm{th}}\\Rightarrow d_n=0,\\quad c_n\\le V_{\\mathrm{th}}\\Rightarrow d_n=1$$",
            "预编码的作用正在于此：有了它，$x_n$ 只取决于本位的 $c_n$，可以直接用固定门限判决；若不做预编码，$b_n$ 的三电平要结合前一位的判决结果才能恢复 $x_n$，差错会传播。"
          ],
          "ans": "$V_{\\mathrm{th}}=1$；$c_n>1$ 判 0，$c_n\\le 1$ 判 1。"
        },
        {
          "q": "(3) 输出序列",
          "body": [
            "$c_n=2,2,0,2,0,0,2\\;\\to\\;d_n=0,0,1,0,1,1,0$，即",
            "$$d_n=0010110=x_n$$"
          ],
          "ans": "$d_n=0010110$，与输入 $x_n$ 一致。"
        }
      ],
      "summary": "$a_n=x_n\\oplus a_{n-1}=1100100$，$b_n=+2,+2,0,-2,0,0,-2$，$c_n=2,2,0,2,0,0,2$；$V_{\\mathrm{th}}=1$，$c_n>1$ 判 0、$c_n\\le 1$ 判 1；$d_n=0010110$。",
      "pitfalls": [
        "与参考答案一致。关键在读懂框图：$a_n$ 是模二加法器的输出（预编码序列），不是 $x_n$ 的简单电平映射——电平变换在模二加之后；若把 $a_n$ 当成 $\\pm 1$ 的 $x_n$ 直接相关编码，得到 $b_n=0,-2,0,0,0,+2,0$、整流后 $d_n=1011101$，与输出 $d_n=x_n$ 的系统设计不符。全波整流后 $c_n$ 只有 0、2 两个值，门限取 $0\\sim 2$ 中间的 1。"
      ]
    }
  },

  // ---------------- 五、（10 分）矩形脉冲经 RC 滤波器的输出信噪比 ----------------
  "2000-五": {
    "sol": {
      "intro": "答案：$r_{\\mathrm{RC},\\max}=4\\left(1-\\mathrm{e}^{-0.4\\pi}\\right)^2\\dfrac{A^2RC}{N_0}\\approx 2.05\\dfrac{A^2RC}{N_0}$；匹配滤波器 $r_{\\mathrm{MF},\\max}=\\dfrac{2E}{N_0}=0.8\\pi\\dfrac{A^2RC}{N_0}\\approx 2.51\\dfrac{A^2RC}{N_0}$；比值 $0.815$（约低 $0.89\\,\\mathrm{dB}$）。",
      "steps": [
        {
          "q": "RC 滤波器的输出信号",
          "body": [
            "RC 低通的传输函数与冲激响应：",
            "$$H(f)=\\frac{1/(\\mathrm{j}2\\pi fC)}{R+1/(\\mathrm{j}2\\pi fC)}=\\frac{1}{1+\\mathrm{j}2\\pi fRC},\\qquad h(t)=\\frac{1}{RC}\\mathrm{e}^{-t/RC}u(t)$$",
            "输入是幅度 $A$、宽度 $T_s$ 的矩形脉冲 $s(t)=A\\left[u(t)-u(t-T_s)\\right]$，输出单调上升，$t=T_s$ 时刻达到最大值（也是最佳抽样时刻）：",
            "$$s_o(T_s)=\\int_0^{T_s}A\\,h(t)\\,\\mathrm{d}t=A\\left(1-\\mathrm{e}^{-T_s/RC}\\right)=A\\left(1-\\mathrm{e}^{-0.4\\pi}\\right)\\approx 0.715\\,A$$"
          ],
          "ans": "$s_o(T_s)=A\\left(1-\\mathrm{e}^{-0.4\\pi}\\right)\\approx 0.715A$。"
        },
        {
          "q": "输出噪声功率",
          "body": [
            "噪声单边功率谱密度为 $N_0$，双边为 $N_0/2$，输出噪声功率",
            "$$N_o=\\frac{N_0}{2}\\int_{-\\infty}^{+\\infty}|H(f)|^2\\,\\mathrm{d}f=\\frac{N_0}{2}\\int_{-\\infty}^{+\\infty}h^2(t)\\,\\mathrm{d}t=\\frac{N_0}{2}\\cdot\\frac{1}{2RC}=\\frac{N_0}{4RC}$$",
            "（帕塞瓦尔定理：$\\displaystyle\\int_0^{\\infty}\\frac{1}{(RC)^2}\\mathrm{e}^{-2t/RC}\\mathrm{d}t=\\frac{1}{2RC}$。）"
          ],
          "ans": "$N_o=\\dfrac{N_0}{4RC}$。"
        },
        {
          "q": "RC 滤波后的最大输出信噪比",
          "body": [
            "$$r_{\\mathrm{RC},\\max}=\\frac{s_o^2(T_s)}{N_o}=\\left(1-\\mathrm{e}^{-0.4\\pi}\\right)^2\\frac{4RC\\,A^2}{N_0}\\approx 2.047\\,\\frac{A^2RC}{N_0}$$"
          ],
          "ans": "$r_{\\mathrm{RC},\\max}\\approx 2.05\\,A^2RC/N_0$。"
        },
        {
          "q": "与匹配滤波器接收比较",
          "body": [
            "匹配滤波器的最大输出信噪比只取决于信号能量 $E=A^2T_s=0.4\\pi A^2RC$：",
            "$$r_{\\mathrm{MF},\\max}=\\frac{2E}{N_0}=\\frac{2A^2T_s}{N_0}=0.8\\pi\\,\\frac{A^2RC}{N_0}\\approx 2.513\\,\\frac{A^2RC}{N_0}$$",
            "两者之比",
            "$$\\frac{r_{\\mathrm{RC},\\max}}{r_{\\mathrm{MF},\\max}}=\\frac{4\\left(1-\\mathrm{e}^{-0.4\\pi}\\right)^2}{0.8\\pi}=0.815,\\qquad 10\\lg 0.815\\approx -0.89\\,\\mathrm{dB}$$",
            "即 RC 滤波器比匹配滤波器差约 $0.89\\,\\mathrm{dB}$。（匹配滤波器的 $2E/N_0$ 里 $N_0$ 同样是单边谱，与题设和上面求 $N_o$ 的口径一致。）"
          ],
          "ans": "匹配滤波器 $0.8\\pi A^2RC/N_0\\approx 2.51\\,A^2RC/N_0$；RC 滤波器是它的 $0.815$ 倍（低 $0.89\\,\\mathrm{dB}$）。"
        },
        {
          "q": "为什么 T_s/RC = 0.4π 时最佳",
          "body": [
            "令 $x=RC/T_s$，$r_{\\mathrm{RC},\\max}\\propto x\\left(1-\\mathrm{e}^{-1/x}\\right)^2$。对 $x$ 求导并令其为零，记 $u=T_s/RC=1/x$，化简得超越方程",
            "$$\\mathrm{e}^{u}=1+2u$$",
            "其正根 $u\\approx 1.2564\\approx 0.4\\pi$（$\\mathrm{e}^{1.2564}=3.5129$，$1+2\\times 1.2564=3.5129$），这就是题中所说的「最佳效果」。"
          ],
          "ans": "$\\mathrm{e}^{T_s/RC}=1+2T_s/RC$ 的根 $T_s/RC=0.4\\pi$。"
        }
      ],
      "summary": "RC 滤波：$s_o(T_s)=A\\left(1-\\mathrm{e}^{-0.4\\pi}\\right)$，$N_o=N_0/(4RC)$，$r_{\\max}=4\\left(1-\\mathrm{e}^{-0.4\\pi}\\right)^2A^2RC/N_0\\approx 2.05\\,A^2RC/N_0$；匹配滤波 $2E/N_0=0.8\\pi A^2RC/N_0\\approx 2.51\\,A^2RC/N_0$，前者是后者的 $0.815$ 倍（$-0.89\\,\\mathrm{dB}$）。",
      "pitfalls": [
        "与参考答案一致（参考答案取 $0.72A$、$2.07$、$0.8\\pi$、$0.82$，是保留两位小数的舍入）。易错点：① 噪声是**单边**谱 $N_0$，求输出噪声功率要用双边谱 $N_0/2$；② $\\int_{-\\infty}^{\\infty}|H(f)|^2\\mathrm{d}f=\\int_{-\\infty}^{\\infty}h^2(t)\\mathrm{d}t=\\dfrac{1}{2RC}$（不是 $1/(4RC)$），所以 $N_o=N_0/(4RC)$；③ 匹配滤波器的 $2E/N_0$ 里 $E$ 是矩形脉冲的能量 $A^2T_s$。"
      ]
    }
  },

  // ---------------- 六、（10 分）A 律 13 折线编码 ----------------
  "2000-六": {
    "sol": {
      "intro": "答案：编码器输出 $00111111$（极性码 0、段落码 011、段内码 1111）；对应的 12 位线性码为 $000011111100$（量化电平 $126\\Delta$，即以 $\\Delta/2$ 为单位的 252）。",
      "steps": [
        {
          "q": "量化单位与归一化样值",
          "body": [
            "A 律 13 折线 8 位编码：最大量化区间数 $2048$，最小量化间隔",
            "$$\\Delta=\\frac{V}{2048}=\\frac{2.548}{2048}\\,\\mathrm{V}\\approx 1.244\\,\\mathrm{mV}$$",
            "$$\\frac{|I_s|}{\\Delta}=\\frac{156}{1.244}\\approx 125.4$$",
            "即输入样值约为 125.4 个最小量化间隔。"
          ],
          "ans": "$\\Delta\\approx 1.244\\,\\mathrm{mV}$，$|I_s|\\approx 125.4\\Delta$。"
        },
        {
          "q": "极性码与段落码",
          "body": [
            "$I_s<0$，极性码 $C_1=0$。",
            "八个段落的起点（以 $\\Delta$ 计）依次为 $16,32,64,128,256,512,1024$。$64\\le 125.4<128$，样值落在**第 4 段**（$64\\Delta\\sim 128\\Delta$），段落码",
            "$$C_2C_3C_4=011$$"
          ],
          "ans": "$C_1=0$，$C_2C_3C_4=011$。"
        },
        {
          "q": "段内码与 8 位码",
          "body": [
            "第 4 段内 16 个量化间隔，每段内间隔为 $4\\Delta$。",
            "$$\\frac{125.4-64}{4}=15.35$$",
            "样值位于段内第 15 个量化间隔（序号 $0\\sim 15$，从 0 数起），段内码 $C_5C_6C_7C_8=1111$。于是编码器输出",
            "$$C_1C_2C_3C_4C_5C_6C_7C_8=0\\;011\\;1111=00111111$$",
            "该码对应的量化间隔为 $\\left[124\\Delta,\\,128\\Delta\\right)$，量化电平取间隔中点 $126\\Delta\\approx 156.8\\,\\mathrm{mV}$，量化误差 $|156-156.8|=0.8\\,\\mathrm{mV}<\\dfrac{4\\Delta}{2}$。"
          ],
          "ans": "00111111。"
        },
        {
          "q": "12 位线性码",
          "body": [
            "7 位幅度码 $0111111$ 对应的量化电平为 $126\\Delta$。以 $\\Delta/2$ 为单位的 12 位线性码（这样量化电平的半间隔值才能用整数表示）：",
            "$$126\\Delta=252\\times\\frac{\\Delta}{2}=0000\\,1111\\,1100$$",
            "即 $000011111100$。"
          ],
          "ans": "$000011111100$（= 252 个 $\\Delta/2$ = 126 个 $\\Delta$）。"
        }
      ],
      "summary": "$\\Delta=V/2048\\approx 1.244\\,\\mathrm{mV}$，$|I_s|=125.4\\Delta$ → 第 4 段（011）、段内第 15 级（1111），极性 0：输出 $00111111$；量化电平 $126\\Delta$，12 位线性码 $000011111100$。",
      "pitfalls": [
        "与参考答案一致。参考答案把归一化单位取为 $V/4096$（即 $\\Delta/2$，$|I_s|=250.8$），段落起点相应为 $128,256,\\dots$，结论相同。易错点：① 每段有 16 个量化间隔（段内码 4 位），第 4 段的段内间隔是 $4\\Delta$ 而不是 $8\\Delta$，$(125.4-64)/4=15.35$ 取整为 15；② 12 位线性码以 $\\Delta/2$ 为单位，编码结果是量化间隔中点 $126\\Delta$，不是下边界 $124\\Delta$（$000011111000$）。"
      ]
    }
  },

  // ---------------- 七、（10 分）香农极限下的归一化信噪比 ----------------
  "2000-七": {
    "sol": {
      "intro": "答案：$\\dfrac{E_b}{N_0}=\\dfrac{B}{R_b}\\left(2^{R_b/B}-1\\right)$。",
      "steps": [
        {
          "q": "达到香农极限的含义",
          "body": [
            "「以达到香农极限的方式运行」指信息速率等于信道容量：",
            "$$R_b=C=B\\log_2\\left(1+\\frac{S}{N_0B}\\right)$$",
            "发送功率 $S=E_bR_b$（每比特能量 × 每秒比特数），于是",
            "$$\\frac{R_b}{B}=\\log_2\\left(1+\\frac{E_b}{N_0}\\cdot\\frac{R_b}{B}\\right)$$"
          ],
          "ans": "$R_b/B=\\log_2\\left[1+\\left(E_b/N_0\\right)\\left(R_b/B\\right)\\right]$。"
        },
        {
          "q": "解出归一化信噪比",
          "body": [
            "记 $\\eta=R_b/B$，两边取 2 的幂：",
            "$$2^{\\eta}-1=\\frac{E_b}{N_0}\\,\\eta\\;\\Longrightarrow\\;\\boxed{\\;\\frac{E_b}{N_0}=\\frac{2^{R_b/B}-1}{R_b/B}=\\frac{B}{R_b}\\left(2^{R_b/B}-1\\right)\\;}$$"
          ],
          "ans": "$E_b/N_0=\\left(2^{R_b/B}-1\\right)/\\left(R_b/B\\right)$。"
        },
        {
          "q": "讨论",
          "body": [
            "$R_b/B\\to 0$ 时 $E_b/N_0\\to\\ln 2\\approx 0.693$（$-1.59\\,\\mathrm{dB}$）——这是任何可靠通信所需的绝对下限（香农极限）；",
            "$R_b/B=1$：$E_b/N_0=1$（$0\\,\\mathrm{dB}$）；$R_b/B=2$：$1.5$（$1.76\\,\\mathrm{dB}$）；$R_b/B=4$：$3.75$（$5.74\\,\\mathrm{dB}$）。频带利用率越高，所需的归一化信噪比越大。"
          ],
          "ans": "$E_b/N_0=(B/R_b)\\left(2^{R_b/B}-1\\right)$，下限 $\\ln 2=-1.59\\,\\mathrm{dB}$。"
        }
      ],
      "summary": "令 $R_b=C$、$S=E_bR_b$，解得 $E_b/N_0=\\dfrac{B}{R_b}\\left(2^{R_b/B}-1\\right)$；$R_b/B\\to 0$ 时趋于 $\\ln 2\\approx-1.59\\,\\mathrm{dB}$。",
      "pitfalls": [
        "与参考答案一致。注意「归一化信噪比 $E_b/N_0$」与「信噪比 $S/(N_0B)$」差一个频带利用率因子 $R_b/B$；不要把 $S/N_0B$ 当作答案。"
      ]
    }
  },

  // ---------------- 八、（10 分）DSB-SC 相位随机误差下的方差 ----------------
  "2000-八": {
    "sol": {
      "intro": "答案：$\\sigma_e^2=\\sigma_n^2+\\sigma_m^2\\left[\\dfrac{3}{2}+\\dfrac{\\sin 2\\theta_m}{4\\theta_m}-\\dfrac{2\\sin\\theta_m}{\\theta_m}\\right]$。",
      "steps": [
        {
          "q": "A 点的信号与解调输出",
          "body": [
            "A 点：DSB-SC 信号 $m(t)\\cos 2\\pi f_c t$ 加窄带高斯噪声",
            "$$n(t)=n_c(t)\\cos 2\\pi f_c t-n_s(t)\\sin 2\\pi f_c t,\\qquad E[n_c^2]=E[n_s^2]=\\sigma_n^2,\\quad E[n_cn_s]=0$$",
            "BPF、LPF 增益为 1，本地载波为 $2\\cos\\left[2\\pi f_ct+\\theta(t)\\right]$。相乘后低通（$2\\cos A\\cos B=\\cos(A-B)+\\cos(A+B)$，$2\\cos A\\sin B=\\sin(A+B)-\\sin(A-B)$，和频项被 LPF 滤除）：",
            "$$y(t)=m(t)\\cos\\theta(t)+n_c(t)\\cos\\theta(t)+n_s(t)\\sin\\theta(t)$$"
          ],
          "ans": "$y(t)=\\left[m(t)+n_c(t)\\right]\\cos\\theta(t)+n_s(t)\\sin\\theta(t)$。"
        },
        {
          "q": "误差信号 e(t) 的分解",
          "body": [
            "$$e(t)=y(t)-m(t)=\\underbrace{m(t)\\left[\\cos\\theta(t)-1\\right]}_{e_1(t)}+\\underbrace{n_c(t)\\cos\\theta(t)+n_s(t)\\sin\\theta(t)}_{e_2(t)}$$",
            "均值：$E[e_1]=E[m]\\,E[\\cos\\theta-1]=0$（$m$ 与 $\\theta$ 独立且 $E[m]=0$），$E[e_2]=0$。$e_1$ 只含 $m$ 与 $\\theta$，$e_2$ 只含噪声，两者相互独立，$E[e_1e_2]=0$，所以",
            "$$\\sigma_e^2=E[e_1^2]+E[e_2^2]$$"
          ],
          "ans": "$\\sigma_e^2=E[e_1^2]+E[e_2^2]$。"
        },
        {
          "q": "相位误差项 e₁ 的方差",
          "body": [
            "$\\theta\\sim U(-\\theta_m,\\theta_m)$，概率密度 $\\dfrac{1}{2\\theta_m}$：",
            "$$E[\\cos\\theta]=\\frac{1}{2\\theta_m}\\int_{-\\theta_m}^{\\theta_m}\\cos\\theta\\,\\mathrm{d}\\theta=\\frac{\\sin\\theta_m}{\\theta_m},\\qquad E[\\cos^2\\theta]=\\frac{1}{2}+\\frac{\\sin 2\\theta_m}{4\\theta_m}$$",
            "$$E[e_1^2]=E[m^2]\\,E\\left[(\\cos\\theta-1)^2\\right]=\\sigma_m^2\\left[E[\\cos^2\\theta]-2E[\\cos\\theta]+1\\right]=\\sigma_m^2\\left[\\frac{3}{2}+\\frac{\\sin 2\\theta_m}{4\\theta_m}-\\frac{2\\sin\\theta_m}{\\theta_m}\\right]$$"
          ],
          "ans": "$E[e_1^2]=\\sigma_m^2\\left[\\dfrac{3}{2}+\\dfrac{\\sin 2\\theta_m}{4\\theta_m}-\\dfrac{2\\sin\\theta_m}{\\theta_m}\\right]$。"
        },
        {
          "q": "噪声项 e₂ 的方差",
          "body": [
            "$$E[e_2^2]=E[n_c^2]E[\\cos^2\\theta]+E[n_s^2]E[\\sin^2\\theta]+2E[n_cn_s]E[\\cos\\theta\\sin\\theta]=\\sigma_n^2\\left(E[\\cos^2\\theta]+E[\\sin^2\\theta]\\right)=\\sigma_n^2$$",
            "噪声功率与相位差无关。"
          ],
          "ans": "$E[e_2^2]=\\sigma_n^2$。"
        },
        {
          "q": "结果与校验",
          "body": [
            "$$\\sigma_e^2=\\sigma_n^2+\\sigma_m^2\\left[\\frac{3}{2}+\\frac{\\sin 2\\theta_m}{4\\theta_m}-\\frac{2\\sin\\theta_m}{\\theta_m}\\right]$$",
            "校验：$\\theta_m\\to 0$ 时方括号 $\\to 0$（按泰勒展开为 $\\theta_m^4/20$，与 $E[e_1^2]\\approx\\sigma_m^2E[\\theta^4]/4$、$E[\\theta^4]=\\theta_m^4/5$ 一致），$\\sigma_e^2\\to\\sigma_n^2$；$\\theta_m=\\pi$ 时方括号 $=3/2$，$\\sigma_e^2=\\sigma_n^2+1.5\\sigma_m^2$。"
          ],
          "ans": "$\\sigma_e^2=\\sigma_n^2+\\sigma_m^2\\left[\\frac{3}{2}+\\frac{\\sin 2\\theta_m}{4\\theta_m}-\\frac{2\\sin\\theta_m}{\\theta_m}\\right]$。"
        }
      ],
      "summary": "$e=m(\\cos\\theta-1)+n_c\\cos\\theta+n_s\\sin\\theta$，两项独立零均值；$\\sigma_e^2=\\sigma_n^2+\\sigma_m^2\\left[\\frac{3}{2}+\\frac{\\sin 2\\theta_m}{4\\theta_m}-\\frac{2\\sin\\theta_m}{\\theta_m}\\right]$。",
      "pitfalls": [
        "与参考答案一致（参考答案末式把 $e_1+e_2$ 误排成 $e_1+e_1$，属排版笔误）。易错点：① $E[e_1e_2]=0$ 靠的是噪声与 $m$、$\\theta$ 独立，不能把两项的方差直接相加而不说明；② $E[n_cn_s]=0$，否则 $e_2$ 还会有交叉项；③ $\\theta_m\\to 0$ 时相位误差项按 $\\theta_m^4$ 消失（不是 $\\theta_m^2$），因为 $1-\\cos\\theta\\approx\\theta^2/2$。"
      ]
    }
  },

  // ---------------- 九、（10 分）梯形频谱的无码间干扰 ----------------
  "2000-九": {
    "sol": {
      "intro": "答案：(1) $x=\\dfrac{3}{4T_s}$；(2) $\\eta=\\dfrac{4}{3}\\,\\mathrm{bps/Hz}$；(3) $E=\\dfrac{2}{T_s}$。",
      "steps": [
        {
          "q": "(1) 由奈奎斯特准则确定 x",
          "body": [
            "发送单个符号 $a_0=+1$ 时，B 点的频谱就是系统的总传输特性 $H(f)=G_T(f)G_R(f)$：高度为 2 的梯形，$|f|\\le\\dfrac{1}{4T_s}$ 内平顶，向两侧线性下降，到 $|f|=x$ 处为零。",
            "无码间干扰要求 $\\displaystyle\\sum_k H\\left(f+\\dfrac{k}{T_s}\\right)=\\text{常数}$，即滚降段关于点 $\\left(\\dfrac{1}{2T_s},\\,1\\right)$ 奇对称，$H\\left(\\dfrac{1}{2T_s}\\right)=1$。在滚降段上由比例关系：",
            "$$\\frac{2\\left(x-\\frac{1}{2T_s}\\right)}{x-\\frac{1}{4T_s}}=1\\;\\Longrightarrow\\;2x-\\frac{1}{T_s}=x-\\frac{1}{4T_s}\\;\\Longrightarrow\\;x=\\frac{3}{4T_s}$$",
            "等价的说法：梯形的等效矩形宽度为 $\\left(x+\\dfrac{1}{4T_s}\\right)$，它必须等于 $\\dfrac{1}{T_s}$，同样得 $x=\\dfrac{3}{4T_s}$。"
          ],
          "ans": "$x=\\dfrac{3}{4T_s}$。"
        },
        {
          "q": "(2) 频带利用率",
          "body": [
            "系统（基带）带宽为 $B=x=\\dfrac{3}{4T_s}$，码元速率 $R_B=\\dfrac{1}{T_s}$，",
            "$$\\eta=\\frac{R_B}{B}=\\frac{1/T_s}{3/(4T_s)}=\\frac{4}{3}\\,\\mathrm{bps/Hz}$$"
          ],
          "ans": "$\\eta=\\dfrac{4}{3}\\,\\mathrm{bps/Hz}$。"
        },
        {
          "q": "(3) A 点的信号能量",
          "body": [
            "A 点的信号是单个发送波形 $g_T(t)$，由帕塞瓦尔定理及 $G_T(f)=G_R(f)$：",
            "$$E=\\int_{-\\infty}^{+\\infty}g_T^2(t)\\,\\mathrm{d}t=\\int_{-\\infty}^{+\\infty}|G_T(f)|^2\\,\\mathrm{d}f=\\int_{-\\infty}^{+\\infty}|G_T(f)|\\,|G_R(f)|\\,\\mathrm{d}f=\\int_{-\\infty}^{+\\infty}|H(f)|\\,\\mathrm{d}f$$",
            "即梯形的面积（上底 $\\dfrac{2}{4T_s}$、下底 $2x=\\dfrac{6}{4T_s}$、高 2）：",
            "$$E=\\frac{1}{2}\\left(\\frac{2}{4T_s}+\\frac{6}{4T_s}\\right)\\times 2=\\frac{2}{T_s}$$",
            "[[fig:q9spec]]",
            "注意用的是 $|H(f)|$ 的**面积**而不是 $|H(f)|^2$ 的面积：$G_T=G_R$ 时 $|H|=|G_T|^2$，所以 $|G_T|^2=|H|$。"
          ],
          "ans": "$E=\\dfrac{2}{T_s}$。"
        }
      ],
      "summary": "梯形谱对 $\\left(\\frac{1}{2T_s},1\\right)$ 奇对称 → $x=\\frac{3}{4T_s}$；$\\eta=\\frac{4}{3}\\,\\mathrm{bps/Hz}$；$E=\\int|H(f)|\\mathrm{d}f$ = 梯形面积 $=\\frac{2}{T_s}$。",
      "pitfalls": [
        "与参考答案一致。易错点：图 (b) 纵轴刻度是 2（平顶高度 2，不是 1），面积 $=2\\times\\left(\\frac{1}{4T_s}+\\frac{3}{4T_s}\\right)=\\frac{2}{T_s}$；若当成高度 1 会算出 $\\frac{1}{T_s}$。"
      ]
    }
  },

  // ---------------- 十、（10 分）双相关器接收机的误码率与最佳门限 ----------------
  "2000-十": {
    "sol": {
      "intro": "答案：(1) $p(r|s_1)=\\dfrac{1}{\\sqrt{4\\pi N_0d^2}}\\exp\\left[-\\dfrac{(r+d^2)^2}{4N_0d^2}\\right]$，$p(r|s_2)=\\dfrac{1}{\\sqrt{4\\pi N_0d^2}}\\exp\\left[-\\dfrac{(r-d^2)^2}{4N_0d^2}\\right]$；(2) $r>V_{\\mathrm{th}}$ 判发 $s_2(t)$；(3) $P_e=\\frac{p}{2}\\operatorname{erfc}\\frac{d^2+V_{\\mathrm{th}}}{2d\\sqrt{N_0}}+\\frac{1-p}{2}\\operatorname{erfc}\\frac{d^2-V_{\\mathrm{th}}}{2d\\sqrt{N_0}}$；(4) $V_{\\mathrm{th}}=N_0\\ln\\dfrac{p}{1-p}$；(5) $V_{\\mathrm{th}}=0$，$P_e=\\frac{1}{2}\\operatorname{erfc}\\dfrac{d}{2\\sqrt{N_0}}$。",
      "steps": [
        {
          "q": "(1) r 的条件概率密度函数",
          "body": [
            "两个积分器分别计算 $\\int_0^{T_s}\\left[y(t)-s_1(t)\\right]^2\\mathrm{d}t$ 与 $\\int_0^{T_s}\\left[y(t)-s_2(t)\\right]^2\\mathrm{d}t$，取样开关取出两者之差：",
            "$$r=\\int_0^{T_s}\\left[y^2-2ys_1+s_1^2\\right]\\mathrm{d}t-\\int_0^{T_s}\\left[y^2-2ys_2+s_2^2\\right]\\mathrm{d}t=2\\int_0^{T_s}y(t)\\left[s_2(t)-s_1(t)\\right]\\mathrm{d}t+\\int_0^{T_s}\\left[s_1^2(t)-s_2^2(t)\\right]\\mathrm{d}t$$",
            "发送 $s_1$ 时 $y(t)=s_1(t)+n_w(t)$：",
            "$$r=-\\int_0^{T_s}\\left[s_1(t)-s_2(t)\\right]^2\\mathrm{d}t+\\underbrace{2\\int_0^{T_s}n_w(t)\\left[s_2(t)-s_1(t)\\right]\\mathrm{d}t}_{Z}=-d^2+Z$$",
            "其中 $Z$ 是零均值高斯随机变量（白噪声的线性泛函），方差",
            "$$D[Z]=4\\cdot\\frac{N_0}{2}\\int_0^{T_s}\\left[s_1(t)-s_2(t)\\right]^2\\mathrm{d}t=2N_0d^2$$",
            "所以 $r\\sim N\\left(-d^2,\\,2N_0d^2\\right)$。同理，发送 $s_2$ 时 $r=+d^2+Z$，$r\\sim N\\left(d^2,\\,2N_0d^2\\right)$：",
            "$$p(r\\mid s_1)=\\frac{1}{\\sqrt{4\\pi N_0d^2}}\\exp\\left[-\\frac{\\left(r+d^2\\right)^2}{4N_0d^2}\\right],\\qquad p(r\\mid s_2)=\\frac{1}{\\sqrt{4\\pi N_0d^2}}\\exp\\left[-\\frac{\\left(r-d^2\\right)^2}{4N_0d^2}\\right]$$"
          ],
          "ans": "$r\\mid s_1\\sim N\\left(-d^2,2N_0d^2\\right)$，$r\\mid s_2\\sim N\\left(d^2,2N_0d^2\\right)$。"
        },
        {
          "q": "(2) r > V_th 时判发哪一个",
          "body": [
            "$r$ 度量的是 $y$ 离 $s_1$ 与离 $s_2$ 的远近：$r$ 越大，$\\int[y-s_2]^2$ 越小于 $\\int[y-s_1]^2$，$y$ 更像 $s_2$。所以",
            "$$r>V_{\\mathrm{th}}\\;\\Rightarrow\\;\\text{判发 }s_2(t),\\qquad r<V_{\\mathrm{th}}\\;\\Rightarrow\\;\\text{判发 }s_1(t)$$",
            "这是最小距离（M-L）接收机的形式。"
          ],
          "ans": "$r>V_{\\mathrm{th}}$ 判发 $s_2(t)$。"
        },
        {
          "q": "(3) 给定门限时的判决错误率",
          "body": [
            "发 $s_1$（概率 $p$）却判成 $s_2$：$r>V_{\\mathrm{th}}$；发 $s_2$（概率 $1-p$）却判成 $s_1$：$r<V_{\\mathrm{th}}$。",
            "$$P\\left(r>V_{\\mathrm{th}}\\mid s_1\\right)=\\frac{1}{2}\\operatorname{erfc}\\left(\\frac{d^2+V_{\\mathrm{th}}}{2d\\sqrt{N_0}}\\right),\\qquad P\\left(r<V_{\\mathrm{th}}\\mid s_2\\right)=\\frac{1}{2}\\operatorname{erfc}\\left(\\frac{d^2-V_{\\mathrm{th}}}{2d\\sqrt{N_0}}\\right)$$",
            "$$P_e=\\frac{p}{2}\\operatorname{erfc}\\left(\\frac{d^2+V_{\\mathrm{th}}}{2d\\sqrt{N_0}}\\right)+\\frac{1-p}{2}\\operatorname{erfc}\\left(\\frac{d^2-V_{\\mathrm{th}}}{2d\\sqrt{N_0}}\\right)$$",
            "（对 $-d^2\\le V_{\\mathrm{th}}\\le d^2$ 成立，与参考答案 $\\operatorname{erfc}\\sqrt{\\dfrac{(d^2\\pm V_{\\mathrm{th}})^2}{4N_0d^2}}$ 等价。）"
          ],
          "ans": "$P_e=\\frac{p}{2}\\operatorname{erfc}\\frac{d^2+V_{\\mathrm{th}}}{2d\\sqrt{N_0}}+\\frac{1-p}{2}\\operatorname{erfc}\\frac{d^2-V_{\\mathrm{th}}}{2d\\sqrt{N_0}}$。"
        },
        {
          "q": "(4) 最佳判决门限",
          "body": [
            "最佳门限处两条条件概率密度曲线相交：$p\\,f(r|s_1)=\\left(1-p\\right)f(r|s_2)$（等价于 $\\mathrm{d}P_e/\\mathrm{d}V_{\\mathrm{th}}=0$）。代入得",
            "$$\\exp\\left[-\\frac{\\left(V_{\\mathrm{th}}+d^2\\right)^2-\\left(V_{\\mathrm{th}}-d^2\\right)^2}{4N_0d^2}\\right]=\\frac{1-p}{p}\\;\\Longrightarrow\\;\\exp\\left[-\\frac{V_{\\mathrm{th}}}{N_0}\\right]=\\frac{1-p}{p}$$",
            "$$V_{\\mathrm{th}}=N_0\\ln\\frac{p}{1-p}$$",
            "$p>1/2$ 时 $V_{\\mathrm{th}}>0$：$s_1$ 更常出现，判成 $s_2$ 要更谨慎，门限相应抬高。"
          ],
          "ans": "$V_{\\mathrm{th}}=N_0\\ln\\dfrac{p}{1-p}$。"
        },
        {
          "q": "(5) p = 1/2 时的最佳门限与误码率",
          "body": [
            "$p=1/2$：$V_{\\mathrm{th}}=N_0\\ln 1=0$。此时",
            "$$P_e=\\frac{1}{2}\\operatorname{erfc}\\left(\\frac{d^2}{2d\\sqrt{N_0}}\\right)=\\frac{1}{2}\\operatorname{erfc}\\left(\\frac{d}{2\\sqrt{N_0}}\\right)=Q\\left(\\frac{d}{\\sqrt{2N_0}}\\right)$$",
            "校验：此时 $r=\\pm d^2+Z$，$Z\\sim N(0,2N_0d^2)$，信噪比 $\\dfrac{d^4}{2N_0d^2}=\\dfrac{d^2}{2N_0}$，$P_e=Q\\left(\\sqrt{2\\cdot\\dfrac{d^2}{2N_0}}\\right)=Q\\left(\\dfrac{d}{\\sqrt{2N_0}}\\right)$ ✓，正是信号距离为 $d$ 的二进制最佳接收误码率。"
          ],
          "ans": "$V_{\\mathrm{th}}=0$，$P_e=\\frac{1}{2}\\operatorname{erfc}\\dfrac{d}{2\\sqrt{N_0}}$。"
        }
      ],
      "summary": "$r\\mid s_1\\sim N\\left(-d^2,2N_0d^2\\right)$、$r\\mid s_2\\sim N\\left(d^2,2N_0d^2\\right)$；$r>V_{\\mathrm{th}}$ 判 $s_2$；$P_e$ 为两条尾概率的先验加权和；最佳门限 $V_{\\mathrm{th}}=N_0\\ln\\frac{p}{1-p}$；$p=1/2$ 时 $V_{\\mathrm{th}}=0$、$P_e=\\frac{1}{2}\\operatorname{erfc}\\frac{d}{2\\sqrt{N_0}}$。",
      "pitfalls": [
        "与参考答案一致。易错点：① 题给 $d=\\sqrt{\\int[s_1-s_2]^2\\mathrm{d}t}$ 是距离，$d^2$ 才是差信号的能量，$r$ 的均值是 $\\pm d^2$、方差是 $2N_0d^2$（噪声 $n_w$ 与 $2\\left[s_2-s_1\\right]$ 相乘再积分，系数 2 的平方进方差）；② $r>V_{\\mathrm{th}}$ 判 $s_2$（$r$ 大说明 $y$ 离 $s_2$ 近），别写反；③ 最佳门限对不等概先验不为 0，等概时才为 0。"
      ]
    }
  }
};
