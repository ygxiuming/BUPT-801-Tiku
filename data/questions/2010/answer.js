// 2010 · 答案与解析 —— 与 data/questions/2010/paper.js 按题目 id 对应
// 答案口径：灰虎考研《北邮801历年真题答案》2010 年参考答案（选择填空 20 空 + 大题二~十一）。
// 全部数值已独立验算一致（dmin/维特比/多普勒/信噪比等见解析日志）。
// 2026-11-28 复核：五 的 C1/C2 抽头定义、状态编号顺序，六 的 P(Y) 边缘分布已按原卷勘误；
// 此前头注所记两处「参考答案笔误」（八-2 印成 3.1kbps、三(1) 指数漏 f）经像素级核对原卷均不存在，已删。
// 图件：二/三/四/五/七/十/十一 配用户处理的原卷截图（[[fig:key]] 原位插入）；
// 三(1)(2) 功率谱形状按解析公式自绘（a3psd），参考答案只有公式无图。
window.BUPT801 = window.BUPT801 || {};
window.BUPT801.answers = window.BUPT801.answers || {};
window.BUPT801.answers["2010"] = {
  // ---------------- 一、选择填空题（20 空） ----------------
  "2010-一-01": {
    "sol": {
      "intro": "答案：（1）**(x)**，即采样间隔 $T=\\dfrac{1}{2f_H}$。",
      "steps": [
        {
          "q": "低通白噪声采样值统计独立的条件",
          "body": [
            "低通高斯白噪声的双边功率谱密度在 $|f|\\le f_H$ 内均匀为 $N_0/2$，其自相关函数为",
            "$$R(\\tau)=\\int_{-f_H}^{f_H}\\frac{N_0}{2}\\mathrm{e}^{\\mathrm{j}2\\pi f\\tau}\\,\\mathrm{d}f=N_0 f_H\\,\\mathrm{sinc}(2 f_H\\tau)$$",
            "$R(\\tau)$ 在 $\\tau=k/(2f_H)\\ (k\\ne 0)$ 处为零，第一次过零在 $\\tau=1/(2f_H)$。",
            "高斯过程**不相关即统计独立**，所以取采样间隔 $T=1/(2f_H)$ 时，相邻采样值互不相关，从而统计独立。"
          ],
          "ans": "（1）选 (x)：$T=1/(2f_H)$"
        }
      ],
      "summary": "(x)，$T=1/(2f_H)$。"
    }
  },
  "2010-一-02": {
    "sol": {
      "intro": "答案：（2）**(u)** 偶校验码；（3）**(j)** $4/5$。",
      "steps": [
        {
          "q": "由监督矩阵识别码型与编码效率",
          "body": [
            "$H=(1,1,1,1,1)$ 是 $1\\times 5$ 矩阵，故码长 $n=5$；$H$ 的秩为 1，监督元数 $n-k=1$，$k=4$。",
            "监督方程为 $b_1\\oplus b_2\\oplus b_3\\oplus b_4\\oplus b_5=0$，即每个码字 5 位的模二和为零——正是**偶校验码**（许用码字重量全为偶数）。",
            "编码效率 $R=\\dfrac{k}{n}=\\dfrac{4}{5}$。"
          ],
          "ans": "（2）偶校验码；(3) $4/5$"
        }
      ],
      "summary": "(u)；(j)。"
    }
  },
  "2010-一-03": {
    "sol": {
      "intro": "答案：（4）**(c)** $3$；（5）**(b)** $2$。",
      "steps": [
        {
          "q": "最小码距与检错能力",
          "body": [
            "码距 = 两码字对应位不同的数目。对 8 个码字两两比较（共 28 对，程序枚举核对），如",
            "$d(000000,\\ 001110)=3$，$d(001110,\\ 010101)=3$，…… 全部不小于 3，故 $d_{\\min}=3$。",
            "用于检错时，能检出 $d_{\\min}-1=2$ 位错码（再多就可能被错码字混淆）。"
          ],
          "ans": "（4）$d_{\\min}=3$；（5）能检出 2 位错"
        }
      ],
      "summary": "(c)；(b)。"
    }
  },
  "2010-一-04": {
    "sol": {
      "intro": "答案：（6）**(q)** 对数量化器；（7）**(l)** 高。",
      "steps": [
        {
          "q": "压扩量化与 A 律 / μ 律",
          "body": [
            "均匀量化器的量化间隔 $\\Delta=2V/M$ 固定不变，小信号时信号功率小而量化噪声功率不变，因此小信号的量化信噪比很低。",
            "电话系统采用 $A$ 律 13 折线、$\\mu$ 律 15 折线等**对数量化器**（先压缩后均匀量化），用大量化间隔对大信号、小量化间隔对小信号来均衡信噪比。",
            "$\\mu$ 律正向第一段斜率大于 $A$ 律，即 $\\mu$ 律对小信号的放大更强，小信号的量化信噪比会更**高**。"
          ],
          "ans": "（6）对数量化器；（7）高"
        }
      ],
      "summary": "(q)；(l)。"
    }
  },
  "2010-一-05": {
    "sol": {
      "intro": "答案：（8）**(n)** 变长。",
      "steps": [
        {
          "q": "信源编码为什么用变长码",
          "body": [
            "变长编码（如哈夫曼编码）按概率分配码长：概率大的符号用短码、概率小的用长码，使平均码长 $\\bar L=\\sum P_i l_i$ 逼近信源熵 $H(S)$，编码效率更高。",
            "等长码无法自适应信源的概率分布，平均码长只能取 $\\lceil \\log_2 N\\rceil$，效率低。"
          ],
          "ans": "（8）变长"
        }
      ],
      "summary": "(n)。"
    }
  },
  "2010-一-06": {
    "sol": {
      "intro": "答案：（9）**(a)** $1$；（10）**(d)** $4$。",
      "steps": [
        {
          "q": "16PAM 的符号速率",
          "body": [
            "16PAM 每符号携带 $\\log_2 16=4$ bit，故符号速率",
            "$$R_s=\\frac{4000\\,\\mathrm{bps}}{4}=1000\\ \\mathrm{Baud}=1\\,\\mathrm{K}\\ \\text{波特}$$"
          ],
          "ans": "（9）1 K 波特"
        },
        {
          "q": "滚降系数为 1 时的频带利用率",
          "body": [
            "基带系统带宽 $B=\\dfrac{(1+\\alpha)R_s}{2}$，$\\alpha=1$ 时 $B=R_s$。",
            "频带利用率 $\\eta=\\dfrac{R_b}{B}=\\dfrac{4R_s}{R_s}=4\\ \\mathrm{bps/Hz}$。"
          ],
          "ans": "（10）4 bps/Hz"
        }
      ],
      "summary": "(a)；(d)。"
    }
  },
  "2010-一-07": {
    "sol": {
      "intro": "答案：（11）**(A)** Rake。",
      "steps": [
        {
          "q": "多径分集 = Rake 接收",
          "body": [
            "扩频码的自相关峰锐利，接收端可用多条相关支路把不同时延的多径分量分别捕获、对齐后合并，把多径从危害变成可利用的分集资源。",
            "这种多径分集接收机形似耙子（rake），故称 **Rake 接收**。"
          ],
          "ans": "（11）Rake"
        }
      ],
      "summary": "(A)。"
    }
  },
  "2010-一-08": {
    "sol": {
      "intro": "答案：（12）**(D)** $180$；（13）**(G)** 2DPSK 调制。",
      "steps": [
        {
          "q": "平方环的相位模糊及克服",
          "body": [
            "平方环把接收信号平方得到 $2f_c$ 分量：$s^2(t)\\propto \\cos^2(2\\pi f_c t+\\theta)=\\frac{1}{2}[1+\\cos(4\\pi f_c t+2\\theta)]$，环路锁定在 $2f_c+2\\theta$ 上。",
            "二分频恢复载波时，$0$ 和 $\\pi$ 两个相差 $180^\\circ$ 的相位都是稳定点，恢复载波可能反相——即存在 $180^\\circ$ 相位模糊。",
            "克服措施：采用 **2DPSK**（相对调相，相干解调后经差分译码，反相只差一个码元倒置）；或插入导频、采用 Costas 环等。"
          ],
          "ans": "（12）$180^\\circ$；（13）2DPSK 调制"
        }
      ],
      "summary": "(D)；(G)。"
    }
  },
  "2010-一-09": {
    "sol": {
      "intro": "答案：（14）**(H)** $m(t)\\sin 2\\pi f_c t$；（15）**(L)** $m(t)$。",
      "steps": [
        {
          "q": "希尔伯特变换与等效低通",
          "body": [
            "希尔伯特变换把每个频率分量移相 $-90^\\circ$：$\\cos 2\\pi f_c t\\xrightarrow{\\;\\mathcal{H}\\;}\\sin 2\\pi f_c t$。",
            "$m(t)$ 是带宽小于 $f_c$ 的低频实信号（窄带条件），边带不重叠，故",
            "$$\\mathcal{H}\\left[m(t)\\cos 2\\pi f_c t\\right]=m(t)\\sin 2\\pi f_c t$$",
            "等效低通：$s(t)=m(t)\\cos 2\\pi f_c t=\\mathrm{Re}\\left[m(t)\\mathrm{e}^{\\mathrm{j}2\\pi f_c t}\\right]$，按定义其复包络（等效低通）$s_L(t)=m(t)$。"
          ],
          "ans": "（14）$m(t)\\sin 2\\pi f_c t$；（15）$m(t)$"
        }
      ],
      "summary": "(H)；(L)。"
    }
  },
  "2010-一-10": {
    "sol": {
      "intro": "答案：（16）**(Y)** $100$；（17）**(Q)** 慢衰落。",
      "steps": [
        {
          "q": "最大多普勒频移",
          "body": [
            "$$f_d=\\frac{v}{c}f_0=\\frac{120/3.6\\ \\mathrm{m/s}}{3\\times 10^8}\\times 900\\times 10^6=100\\ \\mathrm{Hz}$$"
          ],
          "ans": "（16）$100\\,\\mathrm{Hz}$"
        },
        {
          "q": "快衰落还是慢衰落",
          "body": [
            "QPSK 每符号 2 bit，符号速率 $R_s=100\\,\\mathrm{kBaud}$，符号周期 $T_s=10\\,\\mathrm{\\mu s}$。",
            "信道相干时间 $T_c\\approx 1/f_d=10\\,\\mathrm{ms} \\gg T_s$（$f_dT_s=10^{-3}\\ll 1$），信道在一个符号内近似不变——**慢衰落**。"
          ],
          "ans": "（17）慢衰落"
        }
      ],
      "summary": "(Y)；(Q)。"
    }
  },
  "2010-一-11": {
    "sol": {
      "intro": "答案：（18）**(S)** $64$。",
      "steps": [
        {
          "q": "IS-95 的沃尔什序列",
          "body": [
            "IS-95 前向链路用 **64 阶**沃尔什（Hadamard）序列做正交扩频，区分同一个扇区的 64 个码分信道。"
          ],
          "ans": "（18）64"
        }
      ],
      "summary": "(S)。"
    }
  },
  "2010-一-12": {
    "sol": {
      "intro": "答案：（19）**(W)** 瑞利；（20）**(X)** 莱斯。",
      "steps": [
        {
          "q": "多径包络的两种分布",
          "body": [
            "接收信号为大量独立同分布散射径之和，由中心极限定理，同相与正交分量是零均值高斯过程。",
            "无直射路径：包络 $r=\\sqrt{x^2+y^2}$ 服从**瑞利分布**；存在直射路径（均值非零）：包络服从**莱斯（Rician）分布**。"
          ],
          "ans": "（19）瑞利；（20）莱斯"
        }
      ],
      "summary": "(W)；(X)。"
    }
  },

  // ---------------- 二、匹配滤波器最佳接收（15 分） ----------------
  "2010-二": {
    "sol": {
      "intro": "两个等能量的双极性矩形信号用匹配滤波器接收。$h_i(t)=s_i(t_0-t)$，最佳抽样时刻 $t_0=3$；两滤波器输出噪声相关（相关系数 $-1/3$），判决变量 $l=y_1-y_2$ 的方差是 $4N_0$ 而不是 $3N_0$。等概时 $P_e=\\frac{1}{2}\\,\\mathrm{erfc}\\sqrt{2/N_0}$，最佳门限 $V_T=\\frac{N_0}{2}\\ln\\frac{1-p}{p}$。",
      "steps": [
        {
          "q": "(1) 匹配滤波器波形与最佳抽样时刻",
          "body": [
            "$s_1(t)$：$+1$（$0\\le t\\le 1$）、$-1$（$1\\le t\\le 3$）；$s_2(t)$：$+1$（$0\\le t\\le 3$）。信号持续到 $t=3$，取 $t_0=3$，匹配滤波器为输入的镜像平移 $h_i(t)=s_i(t_0-t)$：",
            "$$h_1(t)=\\begin{cases}-1, & 0\\le t\\le 2\\\\ +1, & 2\\le t\\le 3\\end{cases}\\qquad h_2(t)=\\begin{cases}+1, & 0\\le t\\le 3\\end{cases}$$",
            "[[fig:a2h]]",
            "白噪声下匹配滤波器在 $t=t_0$ 时刻输出信噪比最大（$2E_i/N_0$），故最佳抽样判决时刻 $t_0=3$。"
          ],
          "ans": "$h_1$：$-1$（$0\\le t\\le 2$）、$+1$（$2\\le t\\le 3$）；$h_2$：$+1$（$0\\le t\\le 3$）；$t_0=3$"
        },
        {
          "q": "(2) 等概发送、$V_T=0$ 时的平均判错概率",
          "body": [
            "发送 $s_1(t)$ 时两路抽样输出：",
            "$$y_1=\\int_0^3 s_1^2(t)\\,\\mathrm{d}t+Z_1=3+Z_1,\\qquad y_2=\\int_0^3 s_1(t)s_2(t)\\,\\mathrm{d}t+Z_2=-1+Z_2$$",
            "其中 $E_1=E_2=3$，互相关能量 $E_{12}=-1$。判决变量 $l=y_1-y_2=4+Z$，$Z=Z_1-Z_2$。噪声的二阶矩（$E[n(t_1)n(t_2)]=\\frac{N_0}{2}\\delta(t_1-t_2)$）：",
            "$$E[Z_1^2]=\\frac{N_0E_1}{2},\\quad E[Z_2^2]=\\frac{N_0E_2}{2},\\quad E[Z_1Z_2]=\\frac{N_0E_{12}}{2}$$",
            "$$D[Z]=\\frac{N_0E_1}{2}-2\\cdot\\frac{N_0E_{12}}{2}+\\frac{N_0E_2}{2}=\\frac{N_0}{2}\\left(3+1+3\\right)=4N_0$$",
            "（注意两路匹配滤波器匹配的是**同一**噪声，$E[Z_1Z_2]\\ne 0$，不能按独立相加。）于是 $l\\,|\\,s_1\\sim N(4,\\,4N_0)$；同理 $l\\,|\\,s_2\\sim N(-4,\\,4N_0)$。",
            "$V_T=0$ 时：",
            "$$P(e\\,|\\,s_1)=P(l<0\\,|\\,s_1)=\\frac{1}{2}\\,\\mathrm{erfc}\\!\\left(\\frac{4}{\\sqrt{2\\cdot 4N_0}}\\right)=\\frac{1}{2}\\,\\mathrm{erfc}\\sqrt{\\frac{2}{N_0}}$$",
            "由对称性 $P(e\\,|\\,s_2)$ 相同，等概加权后",
            "$$P_e=\\frac{1}{2}\\,\\mathrm{erfc}\\sqrt{\\frac{2}{N_0}}$$"
          ],
          "ans": "$P_e=\\frac{1}{2}\\,\\mathrm{erfc}\\sqrt{2/N_0}$"
        },
        {
          "q": "(3) 不等概时的最佳判决门限",
          "body": [
            "设 $P(s_1)=p$、$P(s_2)=1-p$，似然函数 $f(l|s_1)\\sim N(4,4N_0)$、$f(l|s_2)\\sim N(-4,4N_0)$。平均误码率",
            "$$P_e(V_T)=p\\int_{-\\infty}^{V_T}f(l|s_1)\\,\\mathrm{d}l+(1-p)\\int_{V_T}^{+\\infty}f(l|s_2)\\,\\mathrm{d}l$$",
            "对 $V_T$ 求导并令其为 0：",
            "$$p\\,\\mathrm{e}^{-\\frac{(V_T-4)^2}{8N_0}}=(1-p)\\,\\mathrm{e}^{-\\frac{(V_T+4)^2}{8N_0}}$$",
            "两边取对数：$(V_T+4)^2-(V_T-4)^2=8N_0\\ln\\dfrac{1-p}{p}$，即 $16V_T=8N_0\\ln\\dfrac{1-p}{p}$，",
            "$$V_T=\\frac{N_0}{2}\\ln\\frac{1-p}{p}$$",
            "$p=1/2$ 时退化为 $V_T=0$，与 (2) 一致；$p$ 越大门限越负，判决区向 $s_2$ 一侧扩张，符合先验常识。"
          ],
          "ans": "$V_T=\\dfrac{N_0}{2}\\ln\\dfrac{1-p}{p}$"
        }
      ],
      "summary": "(1) $h_1$：$-1$（$0\\le t\\le2$）、$+1$（$2\\le t\\le3$），$h_2$：$+1$（$0\\le t\\le3$），$t_0=3$；(2) $P_e=\\frac{1}{2}\\mathrm{erfc}\\sqrt{2/N_0}$；(3) $V_T=\\frac{N_0}{2}\\ln\\frac{1-p}{p}$。",
      "pitfalls": [
        "两路输出噪声来自同一噪声源经不同滤波器，$E[Z_1Z_2]=N_0E_{12}/2\\ne 0$；若按独立相加把方差算成 $3N_0$，$P_e$ 与门限都会错。",
        "$E_{12}=\\int s_1 s_2\\,\\mathrm{d}t=-1$ 是负的，方差公式里的 $-2\\mathrm{Cov}$ 项因此变正——符号别丢。"
      ]
    }
  },

  // ---------------- 三、MPAM 功率谱密度（14 分） ----------------
  "2010-三": {
    "sol": {
      "intro": "三进制独立序列 $E[I_n]=0$、$\\sigma_I^2=2$，短时间相关为零，故 $s(t)$ 的功率谱是连续谱、无离散钟频分量：$P_s(f)=2T\\,\\mathrm{sinc}^2(fT/2)\\left(\\frac14+2\\cos^2\\frac{\\pi fT}{2}\\right)$。相关编码 $a_n=I_{n+1}+I_n+I_{n-1}$ 引入自相关 $R_a=\\{6,4,2\\}$，$P_u(f)$ 多了因子 $|1+2\\cos 2\\pi fT|^2$。$s(t)$ 无钟频分量，须全波整流后窄带滤波提取时钟。",
      "steps": [
        {
          "q": "(1) $s(t)$ 的功率谱密度",
          "body": [
            "$I_n$ 取 $2,0,-2$ 的概率为 $\\frac14,\\frac12,\\frac14$：$E[I_n]=0$，$\\sigma_I^2=E[I_n^2]=4\\times\\frac14+0+4\\times\\frac14=2$；独立 ⇒ $R_I(m)=0\\ (m\\ne0)$。",
            "把 $g(t)$ 看成两个矩形之和（$2$ 于 $[0,T/2]$，$1$ 于 $[T/2,T]$），其傅里叶变换",
            "$$G(f)=T\\,\\mathrm{sinc}\\!\\left(\\frac{fT}{2}\\right)\\mathrm{e}^{-\\mathrm{j}\\pi fT/2}+\\frac{T}{2}\\,\\mathrm{sinc}\\!\\left(\\frac{fT}{2}\\right)\\mathrm{e}^{-\\mathrm{j}3\\pi fT/2}=T\\,\\mathrm{sinc}\\!\\left(\\frac{fT}{2}\\right)\\mathrm{e}^{-\\mathrm{j}\\pi fT/2}\\left[1+\\frac12\\mathrm{e}^{-\\mathrm{j}\\pi fT}\\right]$$",
            "$$|G(f)|^2=T^2\\,\\mathrm{sinc}^2\\!\\left(\\frac{fT}{2}\\right)\\left(\\frac54+\\cos\\pi fT\\right)=\\frac{T^2}{4}\\,\\mathrm{sinc}^2\\!\\left(\\frac{fT}{2}\\right)\\left(1+8\\cos^2\\frac{\\pi fT}{2}\\right)$$",
            "独立零均值序列的（平均）功率谱 $P_s(f)=\\dfrac{\\sigma_I^2}{T}|G(f)|^2$，代入得",
            "$$P_s(f)=2T\\,\\mathrm{sinc}^2\\!\\left(\\frac{fT}{2}\\right)\\left(\\frac14+2\\cos^2\\frac{\\pi fT}{2}\\right)=\\frac{T}{2}\\,\\mathrm{sinc}^2\\!\\left(\\frac{fT}{2}\\right)\\left(1+8\\cos^2\\frac{\\pi fT}{2}\\right)$$",
            "谱是连续的（$E[I_n]=0$ 无离散线谱），包络按 $\\mathrm{sinc}^2$ 滚降、零点在 $f=\\pm 2k/T$，包络内有 $\\cos^2$ 波纹，谷点在 $f=\\pm(2k+1)/2T$：",
            "[[fig:a3psd]]"
          ],
          "ans": "$P_s(f)=2T\\,\\mathrm{sinc}^2(fT/2)\\left(\\frac14+2\\cos^2\\frac{\\pi fT}{2}\\right)$"
        },
        {
          "q": "(2) $u(t)=\\sum a_n g(t-nT)$ 的功率谱密度",
          "body": [
            "法一（自相关法）：$E[a_n]=0$；交叉项只剩重叠下标，",
            "$$R_a(m)=E[a_na_{n+m}]=\\begin{cases}6, & m=0\\\\ 4, & m=\\pm1\\\\ 2, & m=\\pm2\\\\ 0, & \\text{其他}\\end{cases}$$",
            "$$P_a(f)=\\frac1T\\sum_{m=-\\infty}^{+\\infty}R_a(m)\\mathrm{e}^{-\\mathrm{j}2\\pi fmT}=\\frac1T\\left(6+8\\cos 2\\pi fT+4\\cos 4\\pi fT\\right)=\\frac2T\\left(1+2\\cos 2\\pi fT\\right)^2$$",
            "$$P_u(f)=P_a(f)|G(f)|^2=2T\\left|1+2\\cos(2\\pi fT)\\right|^2\\mathrm{sinc}^2\\!\\left(\\frac{fT}{2}\\right)\\left(\\frac14+2\\cos^2\\frac{\\pi fT}{2}\\right)$$",
            "法二（成形的观点）：$u(t)=\\sum_k I_k\\left[g(t-kT)\\ast\\delta(t+T)+g(t-kT)+g(t-kT)\\ast\\delta(t-T)\\right]$，相当于 $s(t)$ 通过 $H(f)=1+2\\cos 2\\pi fT$ 的系统，故 $P_u(f)=P_s(f)|H(f)|^2$，结果同上。",
            "对比 (1)：$P_u$ 在 $f=\\pm\\frac1{3T},\\pm\\frac2{3T}$ 处出现**新零点**（$1+2\\cos 2\\pi fT=0$），谱进一步压缩、能量向 $f=\\pm k/T$ 集中（见 (1) 图中绿色曲线）。"
          ],
          "ans": "$P_u(f)=2T|1+2\\cos 2\\pi fT|^2\\,\\mathrm{sinc}^2(fT/2)\\left(\\frac14+2\\cos^2\\frac{\\pi fT}{2}\\right)$"
        },
        {
          "q": "(3) 从 $s(t)$ 提取时钟分量的框图",
          "body": [
            "$E[I_n]=0$，$s(t)$ 的功率谱是纯连续谱，**不含 $f=1/T$ 的离散钟频分量**，直接窄带滤波提不出时钟。",
            "全波整流取绝对值是非线性运算，$|s(t)|$ 的谱在 $f=1/T$ 处出现离散谱线；再用窄带滤波器（或锁相环）把这条谱线滤出，即得时钟：",
            "[[fig:a3clock]]",
            "$s(t)\\to$ 全波整流 $\\to$ 窄带滤波（中心 $1/T$）$\\to$ 时钟输出。"
          ],
          "ans": "全波整流 + 窄带滤波（时钟在 $f=1/T$）"
        }
      ],
      "summary": "(1) $P_s(f)=2T\\,\\mathrm{sinc}^2(fT/2)(\\frac14+2\\cos^2\\frac{\\pi fT}{2})$；(2) $P_u(f)=2T|1+2\\cos 2\\pi fT|^2\\,\\mathrm{sinc}^2(fT/2)(\\frac14+2\\cos^2\\frac{\\pi fT}{2})$；(3) 全波整流→窄带滤波。",
      "pitfalls": [
        "$R_a(\\pm1)=4$、$R_a(\\pm2)=2$ 来自交叉下标恰好重合的项，别漏也别多算（不重叠的 $m$ 全为 0）。",
        "（2026-11-28 复核：原卷 (1) 中间式 $G(f)$ 指数里的 $f$ 并无漏印，此前 pitfalls 的说法与原卷不符，已删。）",
        "$s(t)$ 无离散钟频分量（$E[I_n]=0$），直接窄带滤波提不出时钟——必须先整流。"
      ]
    }
  },

  // ---------------- 四、抽样量化编码 + 最佳基带系统（13 分） ----------------
  "2010-四": {
    "sol": {
      "intro": "$f_{s,\\min}=3\\,\\mathrm{kHz}$；均匀量化器对均匀分布信号的量化信噪比恰为 $M^2$，$40\\,\\mathrm{dB}$ 要求 $M\\ge100$，取 $M=128$；$R_b=21\\,\\mathrm{kbps}$。信道 $4\\,\\mathrm{kHz}$ 内 $\\frac{R_s}{W}\\le\\frac{2}{1.2}$ 要求每符号至少 $3.15$ bit，取 16 电平（电平数最少、判决距离最大、可靠性最高），$R_s=5.25\\,\\mathrm{kBaud}$，$\\alpha=11/21$。",
      "steps": [
        {
          "q": "(1) 最低抽样频率",
          "body": [
            "$m(t)$ 最高频率 $f_H=1.5\\,\\mathrm{kHz}$，低通型信号按奈奎斯特抽样定理",
            "$$f_{s,\\min}=2f_H=3\\,\\mathrm{kHz}$$"
          ],
          "ans": "$f_{s,\\min}=3\\,\\mathrm{kHz}$"
        },
        {
          "q": "(2) 最小量化级数",
          "body": [
            "满幅均匀量化：量化间隔 $\\Delta=2V/M$，量化噪声 $\\sigma_e^2=\\Delta^2/12=V^2/(3M^2)$；均匀分布信号 $\\sigma_x^2=V^2/3$。",
            "$$\\mathrm{SNR}=\\frac{\\sigma_x^2}{\\sigma_e^2}=M^2\\ge 10^{40/10}=10^4\\ \\Rightarrow\\ M\\ge 100$$",
            "要求 $M$ 为 2 的整数幂，取 $M=128=2^7$（编码位数 $n=7$）。"
          ],
          "ans": "$M=128$（7 bit 编码）"
        },
        {
          "q": "(3) 信息速率与最佳基带系统设计",
          "body": [
            "信息速率 $R_b=f_s\\times n=3\\,\\mathrm{k}\\times 7=21\\,\\mathrm{kbps}$。",
            "升余弦滚降系统无码间串扰条件：$\\dfrac{R_s}{W}=\\dfrac{2}{1+\\alpha}\\le\\dfrac{2}{1.2}$（$\\alpha\\ge0.2$），故 $R_s\\le\\dfrac{2}{1.2}\\times 4\\,\\mathrm{k}=\\dfrac{20}{3}\\,\\mathrm{k}\\approx 6.67\\,\\mathrm{kBaud}$。",
            "每符号至少携带 $\\dfrac{21\\mathrm{k}}{6.67\\mathrm{k}}=3.15$ bit，取**16 电平**（满足条件的最小进制——电平数越少判决距离越大，可靠性越高）：$R_s=\\dfrac{21\\mathrm{k}}{4}=5.25\\,\\mathrm{kBaud}$。",
            "由 $R_s=\\dfrac{2W}{1+\\alpha}$ 得 $1+\\alpha=\\dfrac{2\\times4\\mathrm{k}}{5.25\\mathrm{k}}=\\dfrac{32}{21}$，即 $\\alpha=\\dfrac{11}{21}\\approx0.524\\ge 0.2$ ✓。",
            "发送端框图：",
            "[[fig:a4tx]]",
            "接收端框图（根升余弦匹配滤波 + 16 进制判决）：",
            "[[fig:a4rx]]"
          ],
          "ans": "$R_b=21\\,\\mathrm{kbps}$；16 进制、$R_s=5.25\\,\\mathrm{kBaud}$、$\\alpha=11/21$ 的根升余弦最佳基带系统"
        }
      ],
      "summary": "(1) $3\\,\\mathrm{kHz}$；(2) $M=128$；(3) $R_b=21\\,\\mathrm{kbps}$，16 电平 $R_s=5.25\\,\\mathrm{kBaud}$，$\\alpha=11/21$。",
      "pitfalls": [
        "量化信噪比 $M^2$ 只对均匀分布信源成立（$\\sigma_x^2=V^2/3$ 恰好把 $\\Delta^2/12$ 里的 $M^2$ 显出来），别套正弦信号的 $1.76+6.02n$。",
        "$\\alpha$ 不是任选的：$R_s$ 定了之后 $\\alpha=2W/R_s-1$ 唯一确定，本题算出 $11/21\\approx0.524$，与 $\\ge0.2$ 自洽。"
      ]
    }
  },

  // ---------------- 五、(2,1,3) 卷积码（12 分） ----------------
  "2010-五": {
    "sol": {
      "intro": "由编码器图读出 $C_{1,i}=b_i\\oplus b_{i-1}\\oplus b_{i-2}$（3 抽头）、$C_{2,i}=b_i\\oplus b_{i-2}$（2 抽头）（输出顺序 $C_{2,i}C_{1,i}$）。状态按 $(b_i b_{i-1})$ 顺序编号（新比特在前），4 个取值 $a=00,b=10,c=01,d=11$。维特比译码接收序列 $0110111100000000$（前 4 对含 2 位信道错误），全零状态幸存路径度量 2，译出信息 $11000000$。",
      "steps": [
        {
          "q": "(1) 状态转移图",
          "body": [
            "状态按 $(b_i b_{i-1})$ 顺序编号（新比特在前），输入 $u=b_i$ 时新状态为 $(u,\\,b_{i-1})$。两路输出：",
            "$$C_{1,i}=u\\oplus b_{i-1}\\oplus b_{i-2},\\qquad C_{2,i}=u\\oplus b_{i-2}\\quad(\\text{输出顺序 } C_{2,i}C_{1,i})$$",
            "全部转移（标注 输出(输入)）：$a\\xrightarrow{00(0)}a$、$a\\xrightarrow{11(1)}b$、$b\\xrightarrow{01(0)}c$、$b\\xrightarrow{10(1)}d$、$c\\xrightarrow{11(0)}a$、$c\\xrightarrow{00(1)}b$、$d\\xrightarrow{10(0)}c$、$d\\xrightarrow{01(1)}d$：",
            "[[fig:a5state]]"
          ],
          "ans": "4 状态、8 条支路的状态转移图（如上）"
        },
        {
          "q": "(2) 网格图",
          "body": [
            "把状态转移图按时间展开：实线为输入 0 的支路、虚线为输入 1 的支路，支路标注为输出码组：",
            "[[fig:a5trellis]]"
          ],
          "ans": "网格图（如上，实线=0，虚线=1）"
        },
        {
          "q": "(3) 维特比译码",
          "body": [
            "接收序列按 2 bit 一组：$01\\ 10\\ 11\\ 11\\ 00\\ 00\\ 00\\ 00$（共 8 组，对应 8 个信息比特），初始状态 $a=00$。每步计算各状态的最小累计汉明距离：",
            "| 步 | 接收 | $a{=}00$ | $b{=}10$ | $c{=}01$ | $d{=}11$ |",
            "|---|---|---|---|---|---|",
            "| 1 | 01 | 1 | 1 | — | — |",
            "| 2 | 10 | 2 | 2 | 3 | 1 |",
            "| 3 | 11 | 3 | 2 | 2 | 2 |",
            "| 4 | 11 | 2 | 3 | 3 | 3 |",
            "| 5 | 00 | 2 | 3 | 4 | 4 |",
            "| 6 | 00 | 2 | 4 | 4 | 4 |",
            "| 7 | 00 | 2 | 4 | 5 | 5 |",
            "| 8 | 00 | **2** | 4 | 5 | 5 |",
            "第 8 步状态 $a$（00）度量最小（2），回溯幸存路径：",
            "$$a\\to b\\to d\\to c\\to a\\to a\\to a\\to a\\to a$$",
            "每段转移的输入比特依次为 $1,1,0,0,0,0,0,0$，即译码信息序列 $11000000$；对应的编码输出为",
            "$$11\\ 10\\ 10\\ 11\\ 00\\ 00\\ 00\\ 00$$",
            "与接收序列恰好差 2 位（第 1 组 $01{\\leftrightarrow}11$、第 3 组 $11{\\leftrightarrow}10$），即信道引入的 2 个比特错误被维特比译码纠正。"
          ],
          "ans": "信息序列 $11000000$，编码输出 $11\\,10\\,10\\,11\\,00\\,00\\,00\\,00$"
        }
      ],
      "summary": "(1)(2) 状态图/网格图见配图；(3) 维特比译码得信息 $11000000$。",
      "pitfalls": [
        "本题输出顺序是 $C_{2,i}C_{1,i}$（$C_2$ 在前），与常见 $C_1C_2$ 相反；若顺序颠倒，转移表和译码结果全错。",
        "状态编号按 $(b_i b_{i-1})$ 顺序（新比特在前，与原卷一致），与有些教材的 $(b_{i-2}b_{i-1})$ 镜像写法不同，对照转移表即可区分。另：$C_1$ 是 3 抽头（$b_i\\oplus b_{i-1}\\oplus b_{i-2}$）、$C_2$ 是 2 抽头（$b_i\\oplus b_{i-2}$），以卷面编码器加法器标注为准。"
      ]
    }
  },

  // ---------------- 六、离散信源熵（12 分） ----------------
  "2010-六": {
    "sol": {
      "intro": "联合分布三个 $1/3$：$P(X=0)=2/3$、$P(X=1)=1/3$；$P(Y=0)=1/3$、$P(Y=1)=2/3$。$H(X)=H(Y)=0.918$ bit/符号，$H(X,Y)=\\log_2 3=1.585$ bit/符号对，$H(X|Y)=H(Y|X)=0.667$ bit/符号对。",
      "steps": [
        {
          "q": "(1) $H(X)$ 与 $H(Y)$",
          "body": [
            "边缘分布：$P(X=0)=P(00)+P(01)=\\frac23$，$P(X=1)=\\frac13$；$P(Y=0)=P(00)+P(10)=\\frac13$，$P(Y=1)=\\frac23$（$P(10)=0$）。",
            "$$H(X)=-\\frac23\\log_2\\frac23-\\frac13\\log_2\\frac13=0.918\\ \\text{比特/符号}=H(Y)$$"
          ],
          "ans": "$H(X)=H(Y)=0.918$ 比特/符号"
        },
        {
          "q": "(2) 联合熵 $H(X,Y)$",
          "body": [
            "三个非零联合概率各为 $1/3$：",
            "$$H(X,Y)=-3\\times\\frac13\\log_2\\frac13=\\log_2 3=1.585\\ \\text{比特/符号对}$$"
          ],
          "ans": "$H(X,Y)=1.585$ 比特/符号对"
        },
        {
          "q": "(3) 条件熵",
          "body": [
            "$$H(X|Y)=H(X,Y)-H(Y)=1.585-0.918=0.667\\ \\text{比特/符号对}$$",
            "$$H(Y|X)=H(X,Y)-H(X)=0.667\\ \\text{比特/符号对}$$",
            "（条件熵小于无条件熵 $0.918$：知道 $Y$ 后对 $X$ 的不确定性下降，符合熵的性质。）"
          ],
          "ans": "$H(X|Y)=H(Y|X)=0.667$ 比特/符号对"
        }
      ],
      "summary": "$H(X)=H(Y)=0.918$；$H(X,Y)=1.585$；$H(X|Y)=H(Y|X)=0.667$（单位：比特/符号对）。"
    }
  },

  // ---------------- 七、带通系统与等效低通（18 分） ----------------
  "2010-七": {
    "sol": {
      "intro": "一切都在等效低通域做：$s_L(t)=s_0(t)$；$g(t)=\\mathrm{Re}[2h(t)\\mathrm{e}^{\\mathrm{j}2\\pi f_ct}]$ 中 2 是等效低通的约定系数，故等效低通冲激响应即 $h(t)=\\mathrm{e}^{-t/T}\\ (t\\ge0)$。$y_L=s_0*h$ 在 $t=T$ 达到最大值 $A(\\mathrm{e}-1)\\mathrm{e}^{-1}T$；噪声方差 $\\sigma^2=N_0T/2$，抽样信噪比 $\\gamma=\\dfrac{2A^2T(\\mathrm{e}-1)^2}{\\mathrm{e}^2N_0}$。",
      "steps": [
        {
          "q": "(1) 带通输出信号 $y(t)$",
          "body": [
            "$f_cT\\gg1$，带通系统可用等效低通分析：$s_L(t)=s_0(t)=A\\ (0\\le t\\le T)$；带通系统 $g(t)=\\mathrm{Re}[2h(t)\\mathrm{e}^{\\mathrm{j}2\\pi f_ct}]$ 的等效低通冲激响应为 $h(t)=\\mathrm{e}^{-t/T}\\ (t\\ge0)$（式中的 2 正是等效低通定义的约定系数）。",
            "等效低通输出为卷积 $y_L(t)=s_L(t)\\ast h(t)$，分段积分：",
            "$$y_L(t)=\\begin{cases}0, & t<0\\\\ AT\\left(1-\\mathrm{e}^{-t/T}\\right), & 0\\le t\\le T\\\\ A(\\mathrm{e}-1)T\\,\\mathrm{e}^{-t/T}, & t>T\\end{cases}$$",
            "（$0\\le t\\le T$ 时 $y_L=A\\int_0^t\\mathrm{e}^{-(t-\\tau)/T}\\mathrm{d}\\tau=AT(1-\\mathrm{e}^{-t/T})$；$t>T$ 时积分上限为 $T$：$y_L=A\\mathrm{e}^{-t/T}\\int_0^T\\mathrm{e}^{\\tau/T}\\mathrm{d}\\tau=A(\\mathrm{e}-1)T\\mathrm{e}^{-t/T}$。两段在 $t=T$ 处衔接：$AT(1-\\mathrm{e}^{-1})=A(\\mathrm{e}-1)T\\mathrm{e}^{-1}$，波形连续。）",
            "带通输出信号：",
            "$$y(t)=\\mathrm{Re}\\left[y_L(t)\\mathrm{e}^{\\mathrm{j}2\\pi f_ct}\\right]=\\begin{cases}0, & t<0\\\\ AT(1-\\mathrm{e}^{-t/T})\\cos 2\\pi f_ct, & 0\\le t\\le T\\\\ A(\\mathrm{e}-1)T\\mathrm{e}^{-t/T}\\cos 2\\pi f_ct, & t>T\\end{cases}$$"
          ],
          "ans": "$y_L(t)$ 三段式（上），$y(t)=y_L(t)\\cos 2\\pi f_ct$（$f_cT\\gg1$ 下实包络近似）"
        },
        {
          "q": "(2) 等效低通 $y_L(t)$ 的时域波形",
          "body": [
            "$y_L(t)$ 从 0 上升（时间常数 $T$），在 $t=T$ 达峰值 $A(\\mathrm{e}-1)\\mathrm{e}^{-1}T$，之后按 $\\mathrm{e}^{-t/T}$ 衰减：",
            "[[fig:a7yl]]"
          ],
          "ans": "上升—峰值—指数衰减的单峰波形（上图）"
        },
        {
          "q": "(3) 最大值位置与数值",
          "body": [
            "$0\\le t\\le T$ 段单调升，$t>T$ 段单调降，最大值在衔接点",
            "$$t_0=T,\\qquad y_L(T)=A(\\mathrm{e}-1)\\mathrm{e}^{-1}T\\approx 0.632\\,AT$$",
            "$f_cT\\gg1$，抽样时该时刻带通信号也取包络最大值，输出最大值 $y(t_0)=A(\\mathrm{e}-1)\\mathrm{e}^{-1}T$。"
          ],
          "ans": "$t_0=T$，最大值 $A(\\mathrm{e}-1)\\mathrm{e}^{-1}T$"
        },
        {
          "q": "(4) 噪声采样值的均值与方差",
          "body": [
            "低通噪声 $z(t)$ 均值为 0，$n(t)=\\mathrm{Re}[z(t)\\mathrm{e}^{\\mathrm{j}2\\pi f_ct}]$ 均值也为 0，经线性滤波、抽样后均值仍为 **0**。",
            "方差按 $\\sigma^2=\\int_{-\\infty}^{+\\infty}P_n(f)|G(f)|^2\\,\\mathrm{d}f$ 计算：$n(t)$ 是带通白噪声（$P_n=N_0/2$ 覆盖 $G(f)$ 的正负频带），由帕塞瓦尔定理化到时域：",
            "$$\\sigma^2=\\frac{N_0}{2}\\int_{-\\infty}^{+\\infty}\\left|2h(t)\\cos(2\\pi f_ct)\\right|^2\\mathrm{d}t=\\frac{N_0}{2}\\int_0^{+\\infty}4\\mathrm{e}^{-2t/T}\\cos^2(2\\pi f_ct)\\,\\mathrm{d}t$$",
            "$$=2N_0\\int_0^{+\\infty}\\mathrm{e}^{-2t/T}\\cdot\\frac{1+\\cos 4\\pi f_ct}{2}\\,\\mathrm{d}t=N_0\\left[\\frac{T}{2}+\\underbrace{\\int_0^{+\\infty}\\mathrm{e}^{-2t/T}\\cos 4\\pi f_ct\\,\\mathrm{d}t}_{\\approx 0\\ (f_cT\\gg1)}\\right]=\\frac{N_0T}{2}$$",
            "即 $\\sigma^2=N_0T/2$。"
          ],
          "ans": "均值 0，方差 $N_0T/2$"
        },
        {
          "q": "(5) 采样输出信噪比",
          "body": [
            "$$\\gamma=\\frac{S}{N}=\\frac{\\left[A(\\mathrm{e}-1)\\mathrm{e}^{-1}T\\right]^2}{N_0T/2}=\\frac{2A^2T(\\mathrm{e}-1)^2}{\\mathrm{e}^2\\,N_0}\\approx 0.8\\,\\frac{A^2T}{N_0}$$"
          ],
          "ans": "$\\gamma=\\dfrac{2A^2T(\\mathrm{e}-1)^2}{\\mathrm{e}^2N_0}$"
        }
      ],
      "summary": "(1) $y_L$ 三段式；(2) 单峰波形；(3) $t_0=T$，$y_{\\max}=A(\\mathrm{e}-1)\\mathrm{e}^{-1}T$；(4) 均值 0、$\\sigma^2=N_0T/2$；(5) $\\gamma=\\frac{2A^2T(\\mathrm{e}-1)^2}{\\mathrm{e}^2N_0}$。",
      "pitfalls": [
        "等效低通系数约定：$g(t)=\\mathrm{Re}[2h(t)\\mathrm{e}^{\\mathrm{j}2\\pi f_ct}]$ 中 $2h(t)$ 就是等效低通（复包络），卷积时别再乘 $1/2$ 又乘 $2$ 混乱——按定义直接对 $2h$ 卷积即可，本题 $y_L=A\\ast 2h$ 的结果与参考答案一致。",
        "噪声方差的时域算法要用 $|g(t)|^2$（含 $\cos^2$），$f_cT\\gg1$ 时振荡项积分为零、只留直流项 $N_0T/2$。"
      ]
    }
  },

  // ---------------- 八、信道容量（9 分） ----------------
  "2010-八": {
    "sol": {
      "intro": "BSC 容量 $C=1-H(\\varepsilon,1-\\varepsilon)$；电话信道 $C=3100\\times\\log_2 1024=31\\,\\mathrm{kbps}$；香农极限 $E_b/N_0\\ge\\ln 2=-1.6\\,\\mathrm{dB}$（带宽趋于无穷时）。",
      "steps": [
        {
          "q": "1、二进制对称信道的容量",
          "body": [
            "BSC 对称：$P(Y=0)=P(Y=1)=1/2$（等概输入时），$H(Y)=1$。",
            "$$I(X;Y)=H(Y)-H(Y|X)=1-H(\\varepsilon,1-\\varepsilon)$$",
            "$$C=\\max_{P(X)}I(X;Y)=1+\\varepsilon\\log_2\\varepsilon+(1-\\varepsilon)\\log_2(1-\\varepsilon)\\ \\text{比特/信道比特}$$",
            "$\\varepsilon=0$ 时 $C=1$，$\\varepsilon=1/2$ 时 $C=0$，符合直观。"
          ],
          "ans": "$C=1-H(\\varepsilon,1-\\varepsilon)$ 比特/符号"
        },
        {
          "q": "2、电话信道无差错速率上限",
          "body": [
            "带宽 $B=3400-300=3100\\,\\mathrm{Hz}$，$S/N=1023$：",
            "$$C=B\\log_2\\left(1+\\frac SN\\right)=3100\\times\\log_2 1024=3100\\times 10=31000\\,\\mathrm{bps}=31\\,\\mathrm{kbps}$$",
            "要无差错传输，信息速率 $R\\le C=31\\,\\mathrm{kbps}$。"
          ],
          "ans": "$31\\,\\mathrm{kbps}$"
        },
        {
          "q": "3、$E_b/N_0$ 的下限证明",
          "body": [
            "功率受限 AWGN 信道 $C=B\\log_2\\left(1+\\dfrac{E_bR}{N_0B}\\right)$（$P=E_bR$），可靠传输要求 $R\\le C$：",
            "$$\\frac{E_b}{N_0}\\ge \\frac{2^{R/B}-1}{R/B}$$",
            "右端随 $R/B$ 减小而单调下降，取极限",
            "$$\\left.\\frac{E_b}{N_0}\\right|_{\\min}=\\lim_{R/B\\to 0}\\frac{2^{R/B}-1}{R/B}=\\ln 2=-1.6\\,\\mathrm{dB}$$",
            "（$\\lim_{x\\to0}\\frac{2^x-1}{x}=\\ln 2$；换算法二：$\\lim_{B\\to\\infty}C=\\frac{P}{N_0}\\log_2 e$，同样得 $E_b/N_0\\ge\\ln 2$。）这就是香农极限：任何编码调制方案的 $E_b/N_0$ 都不可能低于 $-1.6\\,\\mathrm{dB}$。"
          ],
          "ans": "$E_b/N_0\\ge\\ln 2=-1.6\\,\\mathrm{dB}$"
        }
      ],
      "summary": "1、$C=1-H(\\varepsilon,1-\\varepsilon)$；2、$31\\,\\mathrm{kbps}$；3、$E_b/N_0\\ge\\ln2=-1.6\\,\\mathrm{dB}$。",
      "pitfalls": [
        "第 2 问结果 $31\\,\\mathrm{kbps}$ 已对照原卷确认（2026-11-28 复核：原卷印的就是 $3.1\\mathrm{k}\\log_2 1024=31\\,\\mathrm{kbps}$，此前 pitfalls 里「参考答案印成 3.1kbps 漏印 1」的说法与原卷不符，已删）。",
        "香农极限对应**带宽无限**的极限情况；有限带宽下 $E_b/N_0$ 下限高于 $\\ln 2$。"
      ]
    }
  },

  // ---------------- 九、AM/FM 抗噪声性能（12 分） ----------------
  "2010-九": {
    "sol": {
      "intro": "$s_{AM}=2[1+m(t)]\\cos 2\\pi f_ct$，$B_{AM}=10\\,\\mathrm{kHz}$，相干解调输出信噪比 $10^4$（$40\\,\\mathrm{dB}$）；$s_{FM}=2\\cos[2\\pi f_ct+2\\pi K_f\\int m]$，$B_{FM}=100\\,\\mathrm{kHz}$，鉴频输出信噪比 $2.43\\times10^6$（$63.9\\,\\mathrm{dB}$）。",
      "steps": [
        {
          "q": "(1) 已调信号表达式",
          "body": [
            "常规 AM（离散大载波），$A_c=2$、调幅系数 $a=1$、$|m(t)|_{\\max}=1$：",
            "$$s_{AM}(t)=A_c\\left[1+a\\,m(t)\\right]\\cos 2\\pi f_ct=2\\left[1+m(t)\\right]\\cos 2\\pi f_ct$$",
            "调频（调频灵敏度 $K_f=45\\,\\mathrm{kHz/V}$）：",
            "$$s_{FM}(t)=A_c\\cos\\left[2\\pi f_ct+2\\pi K_f\\int_{-\\infty}^{t}m(\\tau)\\,\\mathrm{d}\\tau\\right]=2\\cos\\left[2\\pi f_ct+2\\pi K_f\\int_{-\\infty}^{t}m(\\tau)\\,\\mathrm{d}\\tau\\right]$$"
          ],
          "ans": "$s_{AM}=2[1+m]\\cos 2\\pi f_ct$；$s_{FM}=2\\cos[2\\pi f_ct+2\\pi K_f\\int m\\,\\mathrm{d}\\tau]$"
        },
        {
          "q": "(2) 所需信道带宽",
          "body": [
            "$$B_{AM}=2W=10\\,\\mathrm{kHz}$$",
            "最大频偏 $\\Delta f_{\\max}=K_f|m(t)|_{\\max}=45\\,\\mathrm{kHz}$，卡森公式：",
            "$$B_{FM}=2(\\Delta f_{\\max}+W)=2(45+5)=100\\,\\mathrm{kHz}$$"
          ],
          "ans": "$B_{AM}=10\\,\\mathrm{kHz}$；$B_{FM}=100\\,\\mathrm{kHz}$"
        },
        {
          "q": "(3) 两种解调方式的输出信噪比",
          "body": [
            "**AM 相干解调**：带通噪声 $n(t)=n_c\\cos 2\\pi f_ct-n_s\\sin 2\\pi f_ct$，带宽 $B=2W$ 内总功率 $N_0B$，其中同相分量功率 $P_{n_c}=N_0B$。",
            "相乘低通后：信号 $m(t)$（功率 $P_M$），噪声 $n_c(t)/2$（功率 $N_0B/4$）：",
            "$$\\left(\\frac SN\\right)_{o,AM}=\\frac{P_M}{N_0B/4}=\\frac{4\\times0.5}{2\\times10^{-8}\\times10^4}=10^4=40\\,\\mathrm{dB}$$",
            "**FM 普通鉴频**：输出信号 $K_f m(t)$，功率 $P_s=K_f^2P_M=\\frac12K_f^2$；鉴频器输出噪声是抛物线谱 $\\dfrac{N_0}{A_c^2}f^2$：",
            "$$P_n=\\int_{-W}^{W}\\frac{N_0}{A_c^2}f^2\\,\\mathrm{d}f=\\frac{2N_0W^3}{3A_c^2}$$",
            "$$\\left(\\frac SN\\right)_{o,FM}=\\frac{\\frac12K_f^2}{\\frac{2N_0W^3}{3A_c^2}}=\\frac{\\frac12\\times(45\\times10^3)^2\\times 3\\times 2^2}{2\\times2\\times10^{-8}\\times(5\\times10^3)^3}=2.43\\times10^6=63.9\\,\\mathrm{dB}$$",
            "FM 比 AM 好约 $24\\,\\mathrm{dB}$——用 10 倍带宽换来的制度增益。"
          ],
          "ans": "$10^4$（$40\\,\\mathrm{dB}$）；$2.43\\times10^6$（$63.9\\,\\mathrm{dB}$）"
        }
      ],
      "summary": "(1) $s_{AM}=2[1+m]\\cos\\omega_ct$、$s_{FM}=2\\cos[\\omega_ct+2\\pi K_f\\int m]$；(2) $10\\,\\mathrm{kHz}$ / $100\\,\\mathrm{kHz}$；(3) $40\\,\\mathrm{dB}$ / $63.9\\,\\mathrm{dB}$。",
      "pitfalls": [
        "$\\Delta f_{\\max}=K_f|m|_{\\max}=45\\,\\mathrm{kHz}$（$K_f$ 的单位是 Hz/V，题给 $45\\mathrm{k}\\,\\mathrm{Hz/V}$ 乘 $|m|_{\\max}=1$），卡森公式里别漏 $W$。",
        "FM 鉴频输出噪声是抛物线谱 $\\propto f^2$，积分限是 $\\pm W$（解调后低通 $W$），不是 $\\pm B$。"
      ]
    }
  },

  // ---------------- 十、卷积码 + 16QAM 系统（12 分） ----------------
  "2010-十": {
    "sol": {
      "intro": "$(2,1,4)$ 卷积码使码元速率翻倍；16QAM 每符号 4 bit，故 $R_s=R_b/2$。频带利用率 $\\frac{R_s}{W}=\\frac{1}{1+\\alpha}\\le\\frac45$ 给出 $R_s\\le16\\,\\mathrm{MBaud}$、信源速率上限 $32\\,\\mathrm{Mbps}$。系统用 $\\alpha=0.25$ 根升余弦收发各半 + 16 进制正交判决。",
      "steps": [
        {
          "q": "(1) 系统设计与信源比特速率",
          "body": [
            "频带利用率关系：带通 16QAM 占用带宽 $B=(1+\\alpha)R_s$，即 $\\dfrac{R_s}{W}=\\dfrac{1}{1+\\alpha}\\le\\dfrac{1}{1.25}=\\dfrac45$，得",
            "$$R_s\\le \\frac45\\times 20\\,\\mathrm{M}=16\\,\\mathrm{MBaud}$$",
            "卷积编码后码元速率 $R_c=2R_b$，16QAM 每符号 4 bit：$R_s=\\dfrac{R_c}{4}=\\dfrac{R_b}{2}$。取最大",
            "$$R_b=2R_s=32\\,\\mathrm{Mbps}$$",
            "发送端框图（$\\alpha=0.25$ 根升余弦收发分半，构成无 ISI 的升余弦系统）：",
            "[[fig:a10tx]]",
            "接收机框图：",
            "[[fig:a10rx]]"
          ],
          "ans": "$R_s\\le16\\,\\mathrm{MBaud}$，信源比特速率上限 $32\\,\\mathrm{Mbps}$；框图如上"
        },
        {
          "q": "(2) 已调信号功率谱图",
          "body": [
            "以 $f_c=2\\,\\mathrm{GHz}$ 为中心的带通谱：平坦部分 $16\\,\\mathrm{MHz}$（$2\\times\\frac{R_s}{2}$ 的奈奎斯特带宽），两侧滚降 $0.25R_s=4\\,\\mathrm{MHz}$，总占用 $20\\,\\mathrm{MHz}$，恰好填满信道：",
            "[[fig:a10psd]]"
          ],
          "ans": "带通功率谱：$16\\,\\mathrm{MHz}$ 平顶 + 两侧各 $2\\,\\mathrm{MHz}$ 滚降，共 $20\\,\\mathrm{MHz}$（见图）"
        },
        {
          "q": "(3) 星座图与格雷映射",
          "body": [
            "16QAM 方形星座，坐标 $\\{\\pm1,\\pm3\\}\\times\\{\\pm1,\\pm3\\}$。格雷映射：同相支路 2 bit 按格雷序 $00\\to-3$、$01\\to-1$、$11\\to+1$、$10\\to+3$（正交支路同理），相邻星座点均只差 1 bit：",
            "[[fig:a10const]]"
          ],
          "ans": "16 点方形星座 + 格雷标注（见图）"
        }
      ],
      "summary": "(1) $R_s\\le16\\,\\mathrm{MBaud}$、$R_b\\le32\\,\\mathrm{Mbps}$；(2)(3) 见配图。",
      "pitfalls": [
        "卷积码 $(2,1,4)$ 先把比特率翻倍再进 16QAM：$R_s=2R_b/4=R_b/2$，别把信源速率直接当符号速率。",
        "带宽 $(1+\\alpha)R_s$ 是带通占用带宽（基带奈奎斯特带宽 $R_s/2$ 的两侧搬移），与基带公式 $W=(1+\\alpha)R_s/2$ 不要混。"
      ]
    }
  },

  // ---------------- 十一、DS-CDMA（13 分） ----------------
  "2010-十一": {
    "sol": {
      "intro": "$f(x)=1+x^3+x^7$ 的 $m$ 序列用 7 级移存器（第 3、7 级模二加反馈）。$d(t)$ 谱零点在 $k/T_b$，扩频后 $s(t)$ 谱零点在 $Lk/T_b$、带宽扩 $L$ 倍。相关解扩后判决变量 $y=\\pm\\frac{AT_b}{2}+Z$，$D[Z]=\\frac{N_0T_b}{4}$，而发送每比特能量 $E_b=\\frac{A^2T_b}{2}$，故 $P_b=\\frac12\\,\\mathrm{erfc}\\sqrt{E_b/N_0}$。",
      "steps": [
        {
          "q": "(1) $m$ 序列电路逻辑图",
          "body": [
            "特征多项式 $f(x)=1+x^3+x^7$：反馈抽头在第 3 级与第 7 级。7 级 D 触发器级联，第 3 级输出与第 7 级输出（即序列输出）模二加后反馈到第一级输入：",
            "[[fig:a11msr]]",
            "（圈中为模二加器；周期 $2^7-1=127$。）"
          ],
          "ans": "7 级移存器，第 3、7 级模二加反馈（见图）"
        },
        {
          "q": "(2) $d(t)$ 与 $s(t)$ 的功率谱示意图",
          "body": [
            "$d(t)$：双极性不归零独立等概序列，功率谱 $P_d(f)\\propto T_b\\,\\mathrm{sinc}^2(fT_b)$，零点 $f=\\pm k/T_b$（$k=1,2,\\dots$）。",
            "$s(t)=d(t)c(t)\\cos 2\\pi f_ct$：$c(t)$ 是速率 $1/T_c$ 的 $\\pm1$ 序列，相乘把 $d$ 的谱线间隔压缩 $L$ 倍（$T_b=LT_c$），带宽扩展 $L$ 倍、零点移到 $\\pm Lk/T_b=\\pm k/T_c$，再搬移到 $f_c$ 两侧：",
            "[[fig:a11psd]]"
          ],
          "ans": "$P_d$ 零点 $k/T_b$；$P_s$ 零点 $Lk/T_b$、带宽扩 $L$ 倍（见图）"
        },
        {
          "q": "(3) 误码率证明 $P_b=\\frac12\\,\\mathrm{erfc}\\sqrt{E_b/N_0}$",
          "body": [
            "接收 $r(t)=s(t)+n_w(t)$。接收端两次相乘（本地同步 $c(t)$ 与 $\cos 2\\pi f_ct$）后积分，$c^2(t)=1$：",
            "$$y=\\int_0^{T_b}\\left[d(t)c(t)\\cos(2\\pi f_ct)+n_w(t)\\right]c(t)\\cos(2\\pi f_ct)\\,\\mathrm{d}t=\\pm\\frac{AT_b}{2}+Z$$",
            "（信号项 $\\pm A\\int_0^{T_b}\\cos^2(2\\pi f_ct)\\,\\mathrm{d}t=\\pm\\frac{AT_b}{2}$，用到 $f_cT_b\\gg1$。）",
            "噪声项 $Z=\\int_0^{T_b}n_w(t)c(t)\\cos(2\\pi f_ct)\\,\\mathrm{d}t$ 是零均值高斯变量，方差",
            "$$D[Z]=E\\left[Z^2\\right]=\\frac{N_0}{2}\\int_0^{T_b}c^2(t)\\cos^2(2\\pi f_ct)\\,\\mathrm{d}t=\\frac{N_0}{2}\\cdot\\frac{T_b}{2}=\\frac{N_0T_b}{4}$$",
            "由 $\\{a_n\\}$ 独立等概，判决门限为 0。发送 $+1$ 判错概率",
            "$$P(e|+1)=P\\left(Z<-\\frac{AT_b}{2}\\right)=\\frac12\\,\\mathrm{erfc}\\left(\\frac{AT_b/2}{\\sqrt{2\\cdot N_0T_b/4}}\\right)=\\frac12\\,\\mathrm{erfc}\\sqrt{\\frac{A^2T_b}{2N_0}}$$",
            "发送 $-1$ 同理。等概平均",
            "$$P_b=\\frac12\\,\\mathrm{erfc}\\sqrt{\\frac{A^2T_b}{2N_0}}$$",
            "关键一步——**每信息比特的平均发送能量**：$s(t)=d(t)c(t)\\cos 2\\pi f_ct$ 的包络是恒幅的，一比特内实送能量",
            "$$E_b=\\int_0^{T_b}s^2(t)\\,\\mathrm{d}t=\\int_0^{T_b}A^2\\cos^2(2\\pi f_ct)\\,\\mathrm{d}t=\\frac{A^2T_b}{2}$$",
            "代入即得 $P_b=\\dfrac12\\,\\mathrm{erfc}\\sqrt{\\dfrac{E_b}{N_0}}$，与 2PSK 相干最佳接收同性能——扩频/解扩不改变每比特能量与噪声谱密度在判决变量中的贡献。证毕。"
          ],
          "ans": "$P_b=\\frac12\\,\\mathrm{erfc}\\sqrt{E_b/N_0}$（$E_b=A^2T_b/2$ 为每比特实送能量）"
        }
      ],
      "summary": "(1) 7 级、3/7 抽头反馈；(2) 零点 $k/T_b\\to Lk/T_b$；(3) $P_b=\\frac12\\mathrm{erfc}\\sqrt{E_b/N_0}$。",
      "pitfalls": [
        "$E_b$ 是**已调信号**每比特能量 $A^2T_b/2$（$\cos^2$ 平均值 $1/2$），不是基带 $d(t)$ 的 $A^2T_b$——这样 $A^2T_b/(2N_0)$ 才能写成 $E_b/N_0$。",
        "噪声方差里 $c^2=1$（扩频码平方等于 1），积出 $T_b/2$；若忘乘 $\cos^2$ 或漏掉 $1/2$ 都会错成 $N_0T_b$。"
      ]
    }
  }
};
