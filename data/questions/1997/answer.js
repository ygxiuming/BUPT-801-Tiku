// 1997 · 答案与解析 —— 与 data/questions/1997/paper.js 按题目 id 对应
// 答案口径：灰虎考研《北邮801历年真题答案》1997 年参考答案（大题一～七）。
// 全部答案先独立推导再对照灰虎，未发现与参考答案的实质分歧；
// 关键数值复核：四(2) Rb=16000×8×12=1.536Mbps、四(3) fH=(1+α)Rb/2=1.152MHz、
// 五 E1=T/6（峰值 1 的三角波 ∫x²dt=T/3）、七 序列逐位程序验算（b 含初始 0 共 19 位）。
window.BUPT801 = window.BUPT801 || {};
window.BUPT801.answers = window.BUPT801.answers || {};
window.BUPT801.answers["1997"] = {
  // ---------------- 一（12 分） ----------------
  "1997-一": {
    "sol": {
      "intro": "答案：对任意 $f$ 均有 $H_1^*(f)H_2(f)=0$，即两个线性网络的频域不相交（$H_1(f)H_2(f)=0$）。",
      "steps": [
        {
          "q": "把独立性条件写成互相关为零",
          "body": [
            "$\\xi_1(t)$、$\\xi_2(t)$ 都是 0 均值的平稳高斯过程。高斯过程独立 ⟺ 不相关，故条件是对任意 $\\tau$ 均有 $E\\left[\\xi_1^*(t)\\,\\xi_2(t+\\tau)\\right]=0$。",
            "输出可写成卷积：$\\xi_1(t)=\\int_{-\\infty}^{+\\infty}h_1(u)n(t-u)\\,\\mathrm{d}u$，$\\xi_2(t+\\tau)=\\int_{-\\infty}^{+\\infty}h_2(v)n(t+\\tau-v)\\,\\mathrm{d}v$。"
          ],
          "ans": "独立性条件化为：对任意 $\\tau$，$E\\left[\\xi_1^*(t)\\xi_2(t+\\tau)\\right]=0$"
        },
        {
          "q": "代入白噪声自相关逐层化简",
          "body": [
            "$$E\\left[\\xi_1^*(t)\\xi_2(t+\\tau)\\right]=\\int_{-\\infty}^{+\\infty}\\int_{-\\infty}^{+\\infty}h_1^*(u)h_2(v)\\,E\\left[n(t+\\tau-v)\\,n(t-u)\\right]\\mathrm{d}u\\,\\mathrm{d}v$$",
            "白噪声自相关 $E[n(t+\\tau-v)n(t-u)]=\\dfrac{N_0}{2}\\delta(\\tau+u-v)$，积分出一条线：",
            "$$=\\frac{N_0}{2}\\int_{-\\infty}^{+\\infty}h_1^*(u)h_2(u+\\tau)\\,\\mathrm{d}u=\\frac{N_0}{2}\\int_{-\\infty}^{+\\infty}H_1^*(f)H_2(f)\\,\\mathrm{e}^{\\mathrm{j}2\\pi f\\tau}\\,\\mathrm{d}f$$",
            "（最后一步用了自相关与互谱的傅里叶变换对。）"
          ],
          "ans": "$E\\left[\\xi_1^*(t)\\xi_2(t+\\tau)\\right]=\\dfrac{N_0}{2}\\displaystyle\\int_{-\\infty}^{+\\infty}H_1^*(f)H_2(f)\\mathrm{e}^{\\mathrm{j}2\\pi f\\tau}\\,\\mathrm{d}f$"
        },
        {
          "q": "得出频域条件",
          "body": [
            "要使上式对一切 $\\tau$ 恒为零，须被积函数恒为零：对任意 $f$ 有 $H_1^*(f)H_2(f)=0$。",
            "由于 $H_1^*H_2=0 \\Leftrightarrow H_1H_2=0$（模长为零等价），条件即**两个网络的频带完全不重叠**：$H_1(f)H_2(f)=0$。"
          ],
          "ans": "$H_1(f)H_2(f)=0$（对任意 $f$ 成立）"
        }
      ],
      "summary": "高斯过程独立 ⟺ 互相关恒为零 ⟺ 互谱为零 ⟺ $H_1(f)H_2(f)=0$：两线性网络频域不相交。"
    }
  },

  // ---------------- 二（12 分） ----------------
  "1997-二": {
    "sol": {
      "intro": "答案：取 $W=f_1>1\\,\\mathrm{kHz}$，$f_1+f_2=1\\,\\mathrm{MHz}$（如 $f_1=W=4\\,\\mathrm{kHz}$、$f_2=996\\,\\mathrm{kHz}$），输出为载频 $1\\,\\mathrm{MHz}$ 的上边带信号。",
      "steps": [
        {
          "q": "写出一支路：DSB 取下边带",
          "body": [
            "$s_a(t)=m(t)\\cos 2\\pi f_1 t$ 经带宽为 $W$ 的 LPF 取出**下边带**信号 $s_1(t)$。",
            "用希尔伯特变换 $\\hat{m}(t)=\\sin 2\\pi f_m t$（$m(t)=\\cos 2\\pi f_m t$ 的希尔伯特变换），下边带的标准表达式为：",
            "$$s_1(t)=\\frac{1}{2}m(t)\\cos 2\\pi f_1 t+\\frac{1}{2}\\hat{m}(t)\\sin 2\\pi f_1 t$$"
          ],
          "ans": "$s_1(t)=\\frac{1}{2}m\\cos 2\\pi f_1 t+\\frac{1}{2}\\hat{m}\\sin 2\\pi f_1 t$"
        },
        {
          "q": "写出正交支路",
          "body": [
            "下支路把 $m(t)$ 移相 $-90^\\circ$ 后与 $\\sin 2\\pi f_1 t$ 相乘：$s_b(t)=m(t)\\sin 2\\pi f_1 t$，同样取下边带：",
            "$$s_2(t)=\\frac{1}{2}m(t)\\sin 2\\pi f_1 t-\\frac{1}{2}\\hat{m}(t)\\cos 2\\pi f_1 t$$"
          ],
          "ans": "$s_2(t)=\\frac{1}{2}m\\sin 2\\pi f_1 t-\\frac{1}{2}\\hat{m}\\cos 2\\pi f_1 t$"
        },
        {
          "q": "合成输出",
          "body": [
            "上支路再乘 $\\cos 2\\pi f_2 t$、下支路再乘 $\\cos 2\\pi f_2 t$ 并移相 $-90^\\circ$（即 $\\sin 2\\pi f_2 t$）后相减（$\\Sigma$ 为上 $+$ 下 $-$）：",
            "$$s_{\\mathrm{SSB}}(t)=s_1(t)\\cos 2\\pi f_2 t-s_2(t)\\sin 2\\pi f_2 t$$",
            "$$=\\frac{1}{2}m(t)\\left[\\cos 2\\pi f_1 t\\cos 2\\pi f_2 t-\\sin 2\\pi f_1 t\\sin 2\\pi f_2 t\\right]+\\frac{1}{2}\\hat{m}(t)\\left[\\sin 2\\pi f_1 t\\cos 2\\pi f_2 t+\\cos 2\\pi f_1 t\\sin 2\\pi f_2 t\\right]$$",
            "$$=\\frac{1}{2}m(t)\\cos\\left[2\\pi(f_1+f_2)t\\right]+\\frac{1}{2}\\hat{m}(t)\\sin\\left[2\\pi(f_1+f_2)t\\right]$$"
          ],
          "ans": "$s_{\\mathrm{SSB}}(t)=\\frac{1}{2}m(t)\\cos\\left[2\\pi(f_1+f_2)t\\right]+\\frac{1}{2}\\hat{m}(t)\\sin\\left[2\\pi(f_1+f_2)t\\right]$——载频 $f_1+f_2$ 的上边带"
        },
        {
          "q": "确定参数条件",
          "body": [
            "输出是载频 $f_1+f_2$ 的**上边带**信号。按题意 $f_1+f_2=1\\,\\mathrm{MHz}$。",
            "第一级 LPF 要完整保留下边带 $(f_1-f_m,\\,f_1)$ 并滤除上边带 $(f_1,\\,f_1+f_m)$，截止频率须恰好 $W=f_1$；又要让消息通过须 $W\\ge f_m$。故取 $W=f_1>1\\,\\mathrm{kHz}$。",
            "例如取 $f_1=W=4\\,\\mathrm{kHz}$，则 $f_2=1\\,\\mathrm{MHz}-4\\,\\mathrm{kHz}=996\\,\\mathrm{kHz}$。"
          ],
          "ans": "$W=f_1>1\\,\\mathrm{kHz}$（任取，如 $4\\,\\mathrm{kHz}$），$f_1+f_2=1\\,\\mathrm{MHz}$；输出为 $\\dfrac{1}{2}m(t)\\cos 2\\pi\\cdot 10^6 t+\\dfrac{1}{2}\\hat{m}(t)\\sin 2\\pi\\cdot 10^6 t$"
        }
      ],
      "summary": "两级正交混频+取下边带合成后，边带搬移相加得载频 $f_1+f_2$ 的 SSB；$W=f_1>1\\,\\mathrm{kHz}$，$f_1+f_2=1\\,\\mathrm{MHz}$。"
    }
  },

  // ---------------- 三（12 分） ----------------
  "1997-三": {
    "sol": {
      "intro": "答案：(1) $n_1=50$，$n_2=1090$；(2) 振荡器频率漂移 $\\pm 0.00192\\,\\mathrm{Hz}$。",
      "steps": [
        {
          "q": "看清链路结构：倍频器 1 在信号支路，倍频器 2 在本振支路",
          "body": [
            "窄带调频信号（载频 $f_0=100\\,\\mathrm{kHz}$、最大频偏 $\\Delta f=1.5\\,\\mathrm{kHz}$）经倍频器 1（$\\times n_1$）后：载频 $f_1=n_1f_0$，频偏 $n_1\\times 1.5\\,\\mathrm{kHz}$。",
            "振荡器另一路经倍频器 2（$\\times n_2$）得 $f_2=n_2f_0$。混频取 $f_2-f_1$（混频不改变频偏），再经 BPF 输出。",
            "所以输出载频 $f_c=f_2-f_1$，输出最大频偏 $=$ 倍频器 1 之后的频偏。"
          ],
          "ans": "频偏只由信号支路的倍频器 1 决定，载频由 $f_2-f_1$ 决定"
        },
        {
          "q": "(1) 由频偏定 $n_1$、由载频定 $n_2$",
          "body": [
            "输出最大频偏 $75\\,\\mathrm{kHz}$ 全部由倍频器 1 贡献：$n_1=\\dfrac{75\\,\\mathrm{kHz}}{1.5\\,\\mathrm{kHz}}=50$。",
            "于是 $f_1=n_1f_0=50\\times 100\\,\\mathrm{kHz}=5\\,\\mathrm{MHz}$。",
            "由 $f_2-f_1=f_c$：$n_2f_0=f_c+f_1=104+5=109\\,\\mathrm{MHz}$，故 $n_2=\\dfrac{109}{0.1}=1090$。"
          ],
          "ans": "$n_1=50$，$n_2=1090$"
        },
        {
          "q": "(2) 振荡器漂移对载频的影响",
          "body": [
            "输出载频 $f_c=n_2f_0-n_1f_0=(n_2-n_1)f_0=1040f_0$。",
            "振荡器漂移 $\\Delta f_0$ 引起 $\\Delta f_c=(n_2-n_1)\\Delta f_0=1040\\,\\Delta f_0$。",
            "由 $\\Delta f_c=\\pm 2\\,\\mathrm{Hz}$：$\\Delta f_0=\\pm\\dfrac{2}{1040}\\approx\\pm 0.00192\\,\\mathrm{Hz}$。"
          ],
          "ans": "$\\pm 0.00192\\,\\mathrm{Hz}$"
        }
      ],
      "summary": "倍频只在小信号支路上抬频偏（$n_1=50$）；本振支路倍频（$n_2=1090$）配合混频把载频搬到 104MHz；载频漂移被放大 $(n_2-n_1)=1040$ 倍，反推振荡器漂移仅 ±0.00192Hz。"
    }
  },

  // ---------------- 四（12 分） ----------------
  "1997-四": {
    "sol": {
      "intro": "答案：(1) $f_{\\min}=14\\,\\mathrm{kHz}$；(2) $R_b=1.536\\,\\mathrm{Mbps}$；(3) $f_H=1.152\\,\\mathrm{MHz}$。",
      "steps": [
        {
          "q": "(1) 最小抽样速率",
          "body": [
            "每路信号先经过截止频率 $7\\,\\mathrm{kHz}$ 的 LPF，滤除 $7\\,\\mathrm{kHz}$ 以上分量（$20\\,\\mathrm{kHz}$ 处的频率成分被滤掉），故每路最高频率 $f_m=7\\,\\mathrm{kHz}$。",
            "由抽样定理：$f_{\\min}=2f_m=14\\,\\mathrm{kHz}$（样值/秒）。"
          ],
          "ans": "$f_{\\min}=14\\,\\mathrm{kHz}$"
        },
        {
          "q": "(2) 复用比特速率",
          "body": [
            "每样值量化电平数 256，编码位数 $\\log_2 256=8\\,\\mathrm{bit}$。",
            "12 路复用、每路 16000 样值/秒，忽略帧同步：",
            "$$R_b=f_s\\times\\log_2 256\\times 12=16000\\times 8\\times 12=1.536\\,\\mathrm{Mbps}$$"
          ],
          "ans": "$R_b=1.536\\,\\mathrm{Mbps}$"
        },
        {
          "q": "(3) 升余弦滚降滤波器截止频率",
          "body": [
            "二进制码流符号速率 $R_s=R_b$。升余弦滚降特性下无码间干扰的基带带宽为 $\\dfrac{1+\\alpha}{2}R_s$，即 $\\dfrac{R_b}{f_H}=\\dfrac{2}{1+\\alpha}$。",
            "$$f_H=\\frac{1+\\alpha}{2}R_b=\\frac{1.5}{2}\\times 1.536\\,\\mathrm{MHz}=1.152\\,\\mathrm{MHz}$$"
          ],
          "ans": "$f_H=1.152\\,\\mathrm{MHz}$"
        }
      ],
      "summary": "LPF 定 $f_m=7\\mathrm{kHz}$ → 奈奎斯特速率 14kHz；8bit×12 路×16k = 1.536Mbps；升余弦 α=0.5 时带宽 $(1+\\alpha)R_b/2=1.152\\mathrm{MHz}$。"
    }
  },

  // ---------------- 五（23 分） ----------------
  "1997-五": {
    "sol": {
      "intro": "答案：(1) $h(t)=x(T-t)=x(t)$（三角波）；(2) 信号功率 $E_1^2$、信噪比 $2E_1/N_0$；(3) 门限 $V_T=E_1/2$；(4) $P_e=\\dfrac{1}{2}\\,\\mathrm{erfc}\\sqrt{\\dfrac{E_1}{4N_0}}=\\dfrac{1}{2}\\,\\mathrm{erfc}\\sqrt{\\dfrac{10^{-3}}{24N_0}}$。",
      "steps": [
        {
          "q": "(1) 匹配滤波器的冲激响应",
          "body": [
            "使抽样时刻（$t=T$）信噪比最大的线性滤波器是匹配滤波器，其冲激响应为输入信号波形的镜像平移：$h(t)=s_1(T-t)$。",
            "$s_1(t)=x(t)\\cos 2\\pi f_c t$ 中载频 $f_c=1\\,\\mathrm{MHz}\\gg 1/T$，匹配滤波器对已调信号匹配等效于对包络匹配（题意即按 $x(t)$ 设计）：$h(t)=x(T-t)$。",
            "$x(t)$ 是关于 $T/2$ 对称的三角波（峰值 1，$O \\to T/2 \\to T$），故 $h(t)=x(T-t)=x(t)$，波形与 $x(t)$ 相同。",
            "[[fig:q5ht]]",
            "（原卷此处把 $h(t)$ 称作「系统函数」，指匹配滤波器的冲激响应。）"
          ],
          "ans": "$h(t)=x(T-t)=x(t)$，三角波见配图",
          "fig": "q5ht"
        },
        {
          "q": "(2) 抽样时刻信号功率与信噪比",
          "body": [
            "发 $s_1(t)$ 时抽样值：$y=\\int_{-\\infty}^{+\\infty}\\left[s_1(t)+n_w(t)\\right]s_1(t)\\,\\mathrm{d}t=E_1+Z$，其中信号分量 $E_1=\\int_0^T s_1^2(t)\\,\\mathrm{d}t$。",
            "载频远大于码宽，$\\cos^2$ 项取平均：$E_1=\\dfrac{1}{2}\\int_0^T x^2(t)\\,\\mathrm{d}t$。峰值 1 的对称三角波 $\\int_0^T x^2(t)\\,\\mathrm{d}t=\\dfrac{T}{3}$，故 $E_1=\\dfrac{T}{6}$。",
            "噪声分量 $Z$ 是零均值高斯变量，方差 $D[Z]=\\dfrac{N_0}{2}\\int_{-\\infty}^{+\\infty}s_1^2(t)\\,\\mathrm{d}t=\\dfrac{N_0E_1}{2}$。",
            "抽样时刻的信号功率为 $E_1^2$，信噪比 $=\\dfrac{E_1^2}{N_0E_1/2}=\\dfrac{2E_1}{N_0}$。",
            "发 $s_2(t)=0$ 时抽样值 $y=Z$，信号功率为 0，信噪比为 0。"
          ],
          "ans": "信号功率 $E_1^2$（$E_1=T/6$），信噪比 $2E_1/N_0$；发 $s_2$ 时信噪比为 0"
        },
        {
          "q": "(3) 最佳判决门限",
          "body": [
            "两假设下抽样值分别为 $y=E_1+Z$ 与 $y=Z$，等概先验、$Z$ 对称零均值高斯，由对称性最佳门限在两者的中点：",
            "$$V_T=\\frac{E_1}{2};\\qquad y>\\frac{E_1}{2}\\ \\text{判为 } s_1(t),\\ \\ y<\\frac{E_1}{2}\\ \\text{判为 } s_2(t)$$"
          ],
          "ans": "$V_T=E_1/2$；$y>E_1/2$ 判 $s_1$，否则判 $s_2$"
        },
        {
          "q": "(4) 误码率推导",
          "body": [
            "$$P_e=\\frac{1}{2}P(e\\mid s_1)+\\frac{1}{2}P(e\\mid s_2)$$",
            "发 $s_1$ 判错：$P(e\\mid s_1)=P\\left(y<\\tfrac{E_1}{2}\\right)=P\\left(Z<-\\tfrac{E_1}{2}\\right)$。$Z\\sim N\\left(0,\\tfrac{N_0E_1}{2}\\right)$，用 $P\\left(Z<-a\\right)=\\tfrac{1}{2}\\,\\mathrm{erfc}\\left(\\tfrac{a}{\\sqrt{2}\\sigma}\\right)$，$\\sigma=\\sqrt{N_0E_1/2}$：",
            "$$P(e\\mid s_1)=\\frac{1}{2}\\,\\mathrm{erfc}\\left(\\frac{E_1/2}{\\sqrt{N_0E_1}}\\right)=\\frac{1}{2}\\,\\mathrm{erfc}\\sqrt{\\frac{E_1}{4N_0}}$$",
            "发 $s_2$ 判错：$P(e\\mid s_2)=P\\left(y>\\tfrac{E_1}{2}\\right)=P\\left(Z>\\tfrac{E_1}{2}\\right)$，由对称性与上式相等。",
            "$$P_e=\\frac{1}{2}\\,\\mathrm{erfc}\\sqrt{\\frac{E_1}{4N_0}}$$",
            "代入 $E_1=\\dfrac{T}{6}=\\dfrac{10^{-3}}{6}$：$\\dfrac{E_1}{4N_0}=\\dfrac{10^{-3}}{24N_0}$，",
            "$$P_e=\\frac{1}{2}\\,\\mathrm{erfc}\\sqrt{\\frac{10^{-3}}{24N_0}}$$"
          ],
          "ans": "$P_e=\\dfrac{1}{2}\\,\\mathrm{erfc}\\sqrt{\\dfrac{10^{-3}}{24N_0}}$"
        }
      ],
      "summary": "匹配滤波 $h(t)=x(t)$；样值 $y=E_1+Z$、$D[Z]=N_0E_1/2$；等概 OOK 门限 $E_1/2$；$P_e=\\frac12\\mathrm{erfc}\\sqrt{E_1/(4N_0)}$。OOK 两码元能量不等（0 与 $E_1$），同信噪比下比 2PSK 差 3dB 以上。"
    }
  },

  // ---------------- 六（16 分） ----------------
  "1997-六": {
    "sol": {
      "intro": "答案：框图与各点谱见解析配图；奈奎斯特滤波后每个谱瓣宽 $R_b/2$（$\\pm f_c$ 处各一个），信号带宽 $17\\,\\mathrm{MHz}$、频带利用率 $2\\,\\mathrm{bit/(s\\cdot Hz)}$。",
      "steps": [
        {
          "q": "(1) QPSK 调制器原理框图",
          "body": [
            "输入二进制序列 $\\{a_n\\}$ 经串并变换分成 I、Q 两路（每路码宽 $2T_b$、速率 $R_b/2$），I 路乘 $\\cos 2\\pi f_c t$、Q 路乘 $-\\sin 2\\pi f_c t$，合成相加得 $s_{\\mathrm{QPSK}}(t)$。",
            "图中 A 点为输入序列、B/C 为 I 路混频前后、D 为合成输出。",
            "[[fig:q6mod]]"
          ],
          "ans": "框图见配图（串并变换 + 两路正交平衡调制 + 合路）",
          "fig": "q6mod"
        },
        {
          "q": "(2) 各点功率谱密度",
          "body": [
            "A 点：双极性 NRZ 随机序列（$\\pm 1$ 等概、码宽 $T_b$），功率谱为连续谱 $T_b\\,\\mathrm{sinc}^2(fT_b)$，无离散分量，第一零点 $f=R_b$。",
            "B 点：串并后每路码元宽度 $2T_b$，功率谱 $\\propto 2T_b\\,\\mathrm{sinc}^2(2fT_b)$，第一零点 $f=R_b/2$——谱被展宽一倍（速率减半）。",
            "C 点：B 点经 $\\cos 2\\pi f_c t$ 平衡调制，谱形状不变、搬移到 $\\pm f_c$（图中横轴为 $f-f_c$）。",
            "D 点：I、Q 两路独立，合路功率谱为两路之和，形状与 C 相同、幅度加倍。",
            "[[fig:q6psd]]"
          ],
          "ans": "A 第一零点 $R_b$；B/C/D 第一零点 $R_b/2$，C/D 中心在 $\\pm f_c$",
          "fig": "q6psd"
        },
        {
          "q": "(3) 最小带宽奈奎斯特滤波后的功率谱",
          "body": [
            "发送带通滤波器是最小带宽奈奎斯特滤波器（升余弦滚降 $\\alpha=0$）：基带每路奈奎斯特带宽 $\\dfrac{1}{2}\\cdot\\dfrac{R_b}{2}=\\dfrac{R_b}{4}$。",
            "搬移到 $\\pm f_c$ 后，每个谱瓣从 $f_c-\\dfrac{R_b}{4}$ 到 $f_c+\\dfrac{R_b}{4}$，即**每个谱瓣宽 $\\dfrac{R_b}{2}$**，信号总带宽 $\\dfrac{R_b}{2}=17\\,\\mathrm{MHz}$。",
            "频带利用率 $\\dfrac{R_b}{R_b/2}=2\\,\\mathrm{bit/(s\\cdot Hz)}$——这正是 QPSK 相对 BPSK 的优势。",
            "[[fig:q6bpsd]]"
          ],
          "ans": "每个谱瓣宽 $R_b/2=17\\,\\mathrm{MHz}$，中心 $\\pm 2\\,\\mathrm{GHz}$；频带利用率 $2\\,\\mathrm{bit/(s\\cdot Hz)}$",
          "fig": "q6bpsd"
        },
        {
          "q": "(4) QPSK 解调器原理框图",
          "body": [
            "相干解调：$r(t)$ 分别与 $\\cos 2\\pi f_c t$、$-\\sin 2\\pi f_c t$ 相乘，经码元区间 $[0,T_s]$（$T_s=2T_b$）的积分器积分清零，抽样后各经判决器恢复 I、Q 支路比特，最后并串变换输出。",
            "[[fig:q6demod]]"
          ],
          "ans": "框图见配图（两路相干混频 + 积分清零 + 判决 + 并串变换）",
          "fig": "q6demod"
        }
      ],
      "summary": "QPSK=两路 2PSK 正交合成：串并把速率减半、谱宽减半；最小奈奎斯特滤波后总带宽 $R_b/2$，频带利用率 2bit/(s·Hz)，与 BPSK 相比同误码率下带宽减半（同 $E_b/N_0$）。"
    }
  },

  // ---------------- 七（13 分） ----------------
  "1997-七": {
    "sol": {
      "intro": "答案：(1) $\\hat{a}_k=1$ 当 $0.5<c_k<1.5$，否则 $\\hat{a}_k=0$；(2) 见下方序列表；(3) $H(f)=2T_b\\mathrm{e}^{-\\mathrm{j}\\pi fT_b}\\cos(\\pi fT_b)$（$|f|\\le\\dfrac{1}{2T_b}$），$h(t)=\\mathrm{sinc}\\dfrac{t}{T_b}+\\mathrm{sinc}\\dfrac{t-T_b}{T_b}$。",
      "steps": [
        {
          "q": "(1) 判决规则",
          "body": [
            "预编码：$b_k=a_k\\oplus b_{k-1}$（模 2 加）。若 $a_k=0$，则 $b_k=b_{k-1}$，相关编码输出 $c_k=b_k+b_{k-1}$ 只能是 0 或 2；",
            "若 $a_k=1$，则 $b_k=\\overline{b}_{k-1}$，$c_k=0+1=1$ 恒成立。",
            "故判决规则：$c_k=1 \\Leftrightarrow a_k=1$，$c_k\\in\\{0,2\\} \\Leftrightarrow a_k=0$，即",
            "$$\\hat{a}_k=\\begin{cases}1, & 0.5<c_k<1.5\\\\ 0, & \\text{else}\\end{cases}$$"
          ],
          "ans": "$c_k=1$ 判 1，$c_k=0$ 或 $2$ 判 0"
        },
        {
          "q": "(2) 逐位递推（初始 $b_0=0$）",
          "body": [
            "预编码 $b_k=a_k\\oplus b_{k-1}$，相关编码 $c_k=b_k+b_{k-1}$，判决 $\\hat{a}_k$。前 9 位：",
            "| $k$ | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |\n|---|---|---|---|---|---|---|---|---|---|\n| $a_k$ | 1 | 0 | 0 | 1 | 0 | 1 | 1 | 1 | 0 |\n| $b_k$ | 1 | 1 | 1 | 0 | 0 | 1 | 0 | 1 | 1 |\n| $c_k$ | 1 | 2 | 2 | 1 | 0 | 1 | 1 | 1 | 2 |\n| $\\hat{a}_k$ | 1 | 0 | 0 | 1 | 0 | 1 | 1 | 1 | 0 |",
            "后 9 位：",
            "| $k$ | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 |\n|---|---|---|---|---|---|---|---|---|---|\n| $a_k$ | 1 | 0 | 0 | 0 | 1 | 1 | 0 | 0 | 1 |\n| $b_k$ | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 1 |\n| $c_k$ | 1 | 0 | 0 | 0 | 1 | 1 | 0 | 0 | 1 |\n| $\\hat{a}_k$ | 1 | 0 | 0 | 0 | 1 | 1 | 0 | 0 | 1 |",
            "（$b$ 序列含初始值 $b_0=0$ 共 19 位：0 1 1 1 0 0 1 0 1 1 0 0 0 0 1 0 0 0 1；$\\hat{a}_k=a_k$，无误码恢复。）"
          ],
          "ans": "$b$：0 1 1 1 0 0 1 0 1 1 0 0 0 0 1 0 0 0 1；$c$：1 2 2 1 0 1 1 1 2 1 0 0 0 1 1 0 0 1；$\\hat{a}=a$"
        },
        {
          "q": "(3) 相关编码器的系统函数",
          "body": [
            "相关编码 $c_k=b_k+b_{k-1}$ 对应传递函数 $1+\\mathrm{e}^{-\\mathrm{j}2\\pi fT_b}$，配合理想低通（$|f|\\le\\dfrac{1}{2T_b}$）即得系统函数：",
            "$$H(f)=H_1(f)H_2(f)=\\begin{cases}2T_b\\,\\mathrm{e}^{-\\mathrm{j}\\pi fT_b}\\cos(\\pi fT_b), & |f|\\le\\dfrac{1}{2T_b}\\\\[2pt] 0, & \\text{else}\\end{cases}$$",
            "傅里叶反变换（$\\mathrm{sinc}(x)=\\dfrac{\\sin \\pi x}{\\pi x}$）：",
            "$$h(t)=\\mathrm{sinc}\\left(\\frac{t}{T_b}\\right)+\\mathrm{sinc}\\left(\\frac{t-T_b}{T_b}\\right)$$",
            "验证：$h(t)$ 在 $t=0,T_b$ 处抽样值为 1、其余整倍数处为 0，正对应 $c_k=b_k+b_{k-1}$。"
          ],
          "ans": "$H(f)=2T_b\\mathrm{e}^{-\\mathrm{j}\\pi fT_b}\\cos(\\pi fT_b)$（$|f|\\le\\frac{1}{2T_b}$）；$h(t)=\\mathrm{sinc}\\frac{t}{T_b}+\\mathrm{sinc}\\frac{t-T_b}{T_b}$"
        }
      ],
      "summary": "第一类部分响应：预编码把相关编码的 controlled ISI（电平 0/1/2）解耦成逐位判决 $c_k=1\\Leftrightarrow a_k=1$；系统函数为 $T_b(1+\\mathrm{e}^{-\\mathrm{j}2\\pi fT_b})$ 经理想低通，频谱 $\\cos(\\pi fT_b)$ 滚降，带宽 $1/(2T_b)$ 内传 $2\\,\\mathrm{bit/Hz}$。"
    }
  }
};
