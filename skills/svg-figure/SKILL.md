---
name: svg-figure
description: 科研/教学级 SVG 图形绘制规范与自检工具。当用户要求"画一张图/示意图/SVG/框图/流程图/时序图/波形图/频谱图/星座图/眼图/坐标曲线"，或解析、文档、答案"缺图想配图"时使用。产出：纯 SVG 单文件 + svg-lint 自检（0 错 0 警）+ 会话内预览；题库场景另走图库注册链路显示。
---

# svg-figure — 科研级 SVG 图形绘制

## 何时用 / 何时不用

- **用**：任何"想用图展示"的时刻——题目解析配图、通信系统框图、信号波形、频谱、星座图、流程/时序说明图。SVG 永远优先于 ASCII 字符画。
- **不用**：照片/插画类内容（用 image-generation）；数据统计图若项目已有 matplotlib 管线则优先项目管线。

## 五步流程

1. **定类型**：框图/流程/时序/架构 → 读 [references/block-diagrams.md](references/block-diagrams.md)；波形/频谱/星座/眼图/任意坐标曲线 → 读 [references/waveforms-axes.md](references/waveforms-axes.md)。混合图（如"系统框图 + 各点波形"）两份都读。
2. **布局算术**：先在注释里算好坐标（viewBox 边距 20–25px、盒高=字号×3、基线偏移 0.35×字号），再写 SVG——坐标是设计出来的，不是凑出来的。
3. **绘制**：遵守下方全局硬规范。
4. **自检**：`node <本skill目录>/tools/svg-lint/bin/svg-lint.mjs 图.svg`。**家规口径：0 error 且 0 warning**（退出码 0 只代表无 error，warning 也要清零再交付）。每条 finding 都带 repair 行，照着修。
5. **预览交付**：存成 .svg 文件给 Markdown 链接；会话内直接预览可包一层 HTML 放会话可视化目录。交付后主动问是否要入库（题库项目走图库注册链路）。

## 全局硬规范

- **输出**：纯 SVG 单文件、无 JavaScript、无外部资源；首个元素是铺满 viewBox 的白底 `<rect fill="#ffffff">`。
- **字体栈（不可省）**：`<style>text { font-family: 'PingFang SC', 'Microsoft YaHei', 'Noto Sans CJK SC', system-ui, sans-serif; }</style>`——`Noto Sans CJK SC` 必须保留，否则 Linux 服务端渲染中文变豆腐块。
- **字号**：标题 16 / 盒内正文 12 / 注记·刻度 10。**标题是 16px 级文本**；无标题图不要用 12px 文本冒充标题（lint 据此识别）。
- **调色板**（唯一数值源 = `tools/svg-lint/lib/palette.mjs`，lint 会查）：
  - 墨色正文 `#111111`、次级 `#334155`、弱化 `#64748b`、轴线/主波形纯黑 `#000000`
  - 强调（全图只给 1–2 个元素）：蓝 `#1d4ed8`（描边）/ `#eff6ff`（底）
  - 警示/差错标注：红 `#b91c1c`
  - 灰底域/频谱填充：`#f1f5f9`；分组虚线框 `#f8fafc` + `#94a3b8` 虚线 `6,4`
- **箭头**：缺口箭头 `<marker>` 必须声明 `markerUnits="userSpaceOnUse"`、`orient="auto"`；粗线（>1.5）换大 marker。标准箭头起点离源盒 5px、终点离目标盒 11px（箭头尖再探出 6px）。
- **XML 转义**：文本里 `&` → `&amp;`、`<` → `&lt;`、`>` → `&gt;`；程序拼接外部数据先转义再入串。
- **数学符号**：用 Unicode + `<tspan>` 排，不塞 LaTeX 源码——下标 `<tspan dy="3" font-size="8">0</tspan>` 后记得 `<tspan dy="-3">` 拉回；希腊字母直接写（α β τ ω π Σ δ）；e^{jωt} 写成 `e` + 上标 tspan。复杂分式尽量改写为斜杠式（`H(f)=1/(1+jf/f₀)`）或拆行。
- **z 序**：底层灰底/分组框 → 中层连接线 → 顶层盒与文字；跨盒回环线最后画。

## 坐标图专属（详见 waveforms-axes.md）

- 每条轴必须有**轴名+单位**（斜杠式：`t/ms`、`f/kHz`、`P/W`），lint 的 `axis-unit` 检查会抓"有刻度数字没轴名"。
- 变量斜体、单位正体：`<text font-style="italic">t</text><tspan>/ms</tspan>` 风格。
- 波形曲线用采样折线或贝塞尔，`fill="none"`；包络/理想线用虚线，与实线并行时间距 ≥6px。
- 刻度数字基线对齐轴线下方 y+3~5px，10px 字号，与轴线净距 ≥10px。

## 常见坑

| 症状 | 根因 |
|------|------|
| 箭头方向歪 | C/Q 曲线末端切线不受控——让 cp2 与终点共 x（下行）或共 y（横向） |
| 箭头随线变粗变大 | marker 缺 `markerUnits="userSpaceOnUse"` |
| 中文变方块 | 字体栈缺 `Noto Sans CJK SC` |
| 整张图不渲染 | 文本含未转义 `&` `<` |
| 元素被裁掉 | viewBox 高度 ≠ 最低元素底边 + 边距 |
| 文字压线 | 文字到线净距 <10px；曲线标注离曲线 <15px |
| 大片留白 | 盒距 >30px 或 viewBox 边距 >25px |

## 编辑已有图

- 用户一次给多条修改就一次改完；只给一条时先问"还有别的要调吗"再动手。
- 改动前在回复里列"变更清单"，改完只展示最终结果。
- 移动一个元素要联动：相关箭头起止点/控制点、同行同列盒、包着它的虚线分组框、标注位置。
