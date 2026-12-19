# 交接文档 · 北邮801真题库

> 数据格式、加载链路、工具链与已知坑的速查手册。配合 `skills/bupt801/SKILL.md`（入库流程）与 `README.md`（使用说明）阅读。
> 最后更新：2026-11-28（图件双轨：位图为主 + 2009 起 SVG 矢量重绘试点并入注册链路，缺图默认走 SVG 管线）

## 一、data/ 目录格式（2026-11-28 更新：图件位图 + SVG 双轨）

```
data/
├── chapters.js                    # 全站筛选维度：[{ id, name, points: [知识点...] }]
├── kpgraph.js                     # 知识点关系图边集：{ prereq: [[先修,后续]...], related: [[A,B]...] }（节点=知识点名，全库唯一）
├── images/                        # 图库唯一来源：原卷截图 PNG（用户提供，只许改名/垫边）
│   └── <年>/
│       ├── <年>-<题号>-<key>.png   # 题图——数据里 q.fig = key
│       ├── answer/                # 解析配图，同命名
│       │   └── <年>-<题号>-<key>.png
│       ├── _meta.json             # 可选：{ "<key>": { q, kind, desc } }，键序 = 图库显示序
│       └── _index.js              # emit/server 自动生成的注册表（位图描述符 {src,w,h}，勿手改）
└── questions/
    └── <年>/
        ├── paper.js               # 真题：试卷元数据 + groups(选项组) + 题目（题干/选项/章节/标签，无答案无解析）
        └── answer.js              # 答案与解析：{ "<题目id>": { answer?, exp?, sol? } }，按题目 id 索引
```

### 关键约定

- **题目与答案分离**：paper.js 不含 `answer/exp/sol`；answer.js 按题目 id 存答案与解析。加载后由 `hydrateAnswers()` 就地合并回题目对象（前端 `app/src/lib/data.js`，server `server/lib/load-data.js`，校验器 `tools/validate_data.js` 三处同逻辑）。
- **图库两层来源，一条注册链路**（2026-11-28 起）：`data/images/<年>/[answer/]<年>-<题号>-<key>.png|.svg`。
  **位图轨**：用户提供的截图只许改名与垫白边（`tools/pad_png_margin.py`），禁改内容；照片类难矢量化图从 300dpi 页图裁（`tools/crop_orig.py`）。**矢量轨（缺图默认）**：SVG 矢量重绘——pdf-figure-vector 管线逐元素重建 + `skills/bupt801/svgtools/`（clean_wm 去水印 / cluster 图区聚类 / patch_pua 豆腐块修补 / merge_svg 合成图），验收 MAE<10/255 + `_side.png` 目检；流程见 SKILL.md 第 5.6 节。`data/images/<年>/_index.js` 是自动生成的注册表（`.svg` 同链路注册，同名 key svg 优先）——server 启动时全量对齐 + 运行中监听自动重建（`tools/fig_registry.js`），没起 server 就跑 `node tools/emit_figures.mjs <年>`。注册 `figures["年"][key] = { src, w, h }`（前端 `figToSvg()` 包成 `<image>` 外壳，`.svg` 外链同样渲染）与 `figureMeta["年"][key] = { q, kind, desc }`。**imgSize 位图魔数优先**：用户 PNG 元数据里嵌 `<svg` 字样曾致 2019-2022 注册尺寸误判，SVG 文本嗅探只作魔数全不匹配时的兜底。**覆盖陷阱**：`app/public/data` 是下发快照，别改那里的副本（sync 会用 data/ 覆盖回去）。旧的 `data/figures/` 内联链路保持删除状态，不要恢复。
- **选项组多套选项**：2026 起组内可声明 `optionSets: ["options5","options6"]` 且题目用 `oKey` 指定用哪套；2025 旧约定（`options12/13/25/26` 按 blank 号）继续兼容。渲染端（PaperView / print-html.js）先看 optionSets 再回退旧键。
- **公式**：`$...$` / `$$...$$`（KaTeX）；JS 字符串里反斜杠双写。渲染层统一做 HTML 转义（公式里的裸 `<` 会被 innerHTML 当标签吞掉）。
- **知识点关系图（2026-11-28 起）**：`data/kpgraph.js` 手写 prereq（有向，禁成环）/ related（无向）边集，节点用知识点名字符串（必须在 chapters.js 某章 points 里、全库唯一）。`tools/validate_data.js` 校验端点/重边/自环/环；前端工具 `app/src/lib/kpgraph.js`（key 口径 `<章id>|<点名>`，与刷题页 fPointPair、热力图一致）供 `/graph` 图谱页与「先补先修」推荐（`/practice?kps=<chId|点,...>` 多点筛选）使用。改关系只动 kpgraph.js；新增知识点先加 chapters.js 再补边。
- **数据一律是挂 `window.BUPT801` 的 .js**（不用 fetch/json）。

## 二、加载链路（2025-10-25 二改：单文件引用 + 生产实时映射）

**页面只持引用**：`app/index.html` 逐文件 `<script src="/data/images/<年>/_index.js">`（图库注册表）、`/data/questions/<年>/(paper|answer).js`（题目），**无合并 bundle**。

| 端 | 数据来源 | 改数据后的生效方式 |
|---|---|---|
| 生产（server:3000） | `server/index.js` 用 `express.static` 把项目 `data/` 实时映射到 `/data/**` | **改文件 → 刷新浏览器即生效**（无需 sync/build/重启） |
| 开发（vite dev） | `public/data/` 快照（`npm run sync` 逐文件拷贝） | `cd app && npm run sync` 后刷新 |
| Node（PDF/校验器） | 直接 require `data/`（图库走 `_index.js`，题目 paper+answer 后 hydrateAnswers 合并） | 重启 server / 重跑校验器 |

注意：**新增/删除/改名图文件**后要同步改 `app/index.html` 的 `<script>` 列表并重新 build（引用列表在 dist 的 index.html 里）；**已引用文件的内容修改**则实时生效。

## 三、工具链

| 工具 | 作用 |
|---|---|
| `node tools/emit_figures.mjs <年>` | **重建该年注册表**：扫 `data/images/<年>/**` 位图 → `_index.js`；`--sync-all` 全量（sync/dev/server 启动都会跑） |
| `tools/crop_orig.py` | 裁图：整页 PNG + x,y,w,h → `data/images/<年>/[answer/]<年>-<题号>-<key>.png`（用户没给的图用；`--norm` 按页面比例） |
| `tools/pad_png_margin.py` | 截图 PNG 四边垫白到 ≥5% 图宽（幂等，只加白不裁内容；垫完重建注册表） |
| `node tools/split_questions.mjs <年>` | 旧格式 `<年>.js/-b.js/-big.js` → `<年>/paper.js + answer.js`（用后删旧文件） |
| `node tools/validate_data.js` | 结构/引用/公式/数值抽查校验；新年份在文件头 require 区和 EXPECT 里各登记一次 |
| `cd app && npm run sync` | data → public 逐文件拷贝（开发快照；生产不需要）；dev/build 前自动跑 |
| `node tools/build-frontend.mjs` | **回退构建**：esbuild + compiler-sfc 生成 `app/dist`（vite 在受限环境因 wasm 起不来时用）；同时把 public/data 快照对齐到 dist/data |
| `node tools/smoke_pages.mjs` | **页面冒烟**（jsdom + dist，不需要浏览器/网络）：逐年 × 3 页 + 首页/统计/图库/复习/编辑器，逐页断言"非空 + KaTeX 零报错 + Vue 零错误"，再跑 11 条交互（导航、考试开始、练习选答、⌘K 搜索、复习评分、编辑器切换与导出、备份导出导入） |
| `node tools/audit_site.mjs` | **全站审计**（同样走 jsdom）：结构侧核对大题序号与数据一致/目录锚点/DOM id 重复/图件空块，交互侧 21 条完整流程，附 a11y 扫描（h1、label、按钮可访问名、SVG title）。`--json` 可接 CI |
| `cd server && npm start` | 托管 app/dist + `/data/**` 实时映射项目 data/ + `/api/pdf/<年>/(paper|ans)` Puppeteer 排版（每年份自动注册路由） |

## 四、已知坑（重要）

1. **图件双轨**（2026-11-28 起）：`data/images/<年>/[answer/]<年>-<题号>-<key>.png|.svg`——用户提供的位图只许改名/垫边（`pad_png_margin.py`），禁改内容；**没给的图默认 SVG 矢量重绘**（`skills/bupt801/svgtools/` 管线，MAE<10 + 目检，流程见 SKILL.md 第 5.6 节）；照片类难矢量化才退页图裁剪（宽 900~1600、PNG、≤250 kB，框内含图注/轴标签、不含题干与题号）。规范见 SKILL.md 第 5 节。
1b. **文件名就是 key**：`<年>-<题号>-<key>.png` 里最后一个 `-` 之后那段必须等于数据里 `fig:"key"`；截图工具默认名（`截图 2026-10-29 19-32-25.png`）会被注册表拒收（emit 会打印清单）。
2. **公式里的 `<`**：数据必须经 `escHtml`（前端）/`esc`（server）转义再进 innerHTML，否则如 `$H\le L<H+1$` 的 `<H+1$…>` 整段被浏览器吞成标签。
3. **Lightbox 里的 SVG**：只有 viewBox 无固有尺寸会塌缩成小白块，打开时按宽高比显式注入 width/height（Lightbox.vue figSvg）。
4. **KaTeX 渲染范围**：只对 `.math-zone` / v-html 容器跑 auto-render；对 Vue 管理的节点整体渲染会破坏 vdom 锚点导致视图冻结。
5. **Mimosa 安全 Hook**：Bash 重定向/cp 写 .js 会被拦（用 Write 工具或项目内 node 工具）；动态 `require(变量)` 会被误报命令注入（用静态字符串，新年份加一行）。
6. **app/ 是 ESM 包**（package.json type:module）：Node 端 require app/ 下的 .js 会按 ESM 加载失败，KaTeX 一律从 `server/node_modules` require。
7. **并行会话**：本项目常有多个会话同时改数据（如 2026 入库），改公共文件（index.html、校验器、data.js）前先重读，冲突时以数据格式约定（本文档）为准对齐。
8. **本机没有 Chrome**（headless 一律 EXIT=133），页面/图件核对全靠 jsdom 工具链（`audit_layout` / `smoke_pages`）与直接 Read 图片文件。图件核对就是 Read 裁片/截图本身，不再需要 SVG 渲染器（Inkscape/cairosvg 链路已随对照闭环一起退役）。
9. **主题色一律走 CSS 变量**（`app/src/styles/app.css` 第 1 节）。组件里不要写死 `#fff` / `#eef3ff`，否则深色主题下会白底白字。卷面 `.paper-sheet` 内部已锁定一套浅色令牌（`--ink/--surface/--line…` 局部覆盖），所以在白纸上渲染解析块时不用另写颜色。
10. **组件不写 `<style scoped>`**：样式统一放 `app.css`。一是便于主题令牌复用，二是本机沙箱内 `vite build` 不可用（rollup 内置 wasm 在 4GB 虚拟内存上限下无法实例化），临时产物由 esbuild + `@vue/compiler-sfc` 生成，不处理 scoped 样式。
11. **沙箱里连不上 127.0.0.1**：`curl http://127.0.0.1:3000` 返回 502、`npm run sync` 报 `EPERM copyfile`（被文件策略拦）。所以页面验证走 `node tools/smoke_pages.mjs`：读 `app/dist/index.html` → 在 jsdom 里 `window.eval` 所有数据脚本（数据脚本必须早于 bundle）→ 动态 `import('dist/assets/app.js?r=N')` 让它自己 mount，全程只用文件通道。esbuild 写文件走原生二进制，不受该策略影响。
12. **jsdom 缺两个全局构造器**，写测试桩时必须补，否则会误判成应用 bug：
    - `Document` / `ShadowRoot`：Vue 的 `vModelText.beforeUpdate` 里有 `getRootNode() instanceof Document`，
      缺了会让**所有 v-model 输入**抛 `ReferenceError`（症状：只有含输入框的页面报错，报的是 Vue 内部函数）。
    - `URL`：必须用 jsdom 那份而不是 Node 内置的，Node 的 `URL.createObjectURL` 不认 jsdom 的 `Blob`，
      会让导出功能被自己的 try/catch 吞掉、静默走「环境不支持」分支。
    另外 `HTMLAnchorElement.prototype.click` 要打桩记录 `download` 属性，否则 jsdom 会因"导航未实现"刷屏。
    这些桩在 `smoke_pages.mjs` 的 `globalsFor()` 与 `audit_site.mjs` 的 `bindGlobals()` 里各有一份，改一处别忘了另一处。
13. **键盘事件的派发目标要与监听器一致**：⌘K 绑在 `window`、面板的 ↑↓/Enter 绑在 `<input>`、Esc 绑在 `document`。
    jsdom 里一律往 `window` 上派发 KeyboardEvent 是收不到的，测试会假失败。
14. **表单 label 关联**：`<label>文本</label><input>`（同级）是**无效**关联，只有 `<label for>` 或
    控件写进 `<label>` 内部才有效。编辑器的表单多，控件 id 一律带上下标（如 `:id="'ed-ch-' + bi"`），
    否则 v-for 会产出重复 id。审计脚本认这三种写法，别用 placeholder 冒充 label。
15. **负 text-indent 的悬挂缩进行里不能放 inline-block**（2026-11-28）：`.qline.qn`（题号行）里
    `.qnr` 用 `display:inline-block` 时 Chromium 布局占位、命中测试都正常，**就是不绘制**——
    2026 起所有选择题的卷面题号「1．」因此整体隐身。题号一律 inline；同理警惕
    `inline-block + 负 text-indent` 的组合（不报错、不告警，纯看不见）。
16. **目录跳转会被 content-visibility 挤偏**（2026-11-28）：`.bigq/.qgroup` 开了
    `content-visibility:auto`，离屏段落按估算高度（520px）占位，而解析段真实高度普遍远超估算；
    `scrollIntoView` 一步到位后沿途段落陆续按真实尺寸渲染，目标会被「挤」着漂移
    （只看解析模式实测差 2000+px）。PaperView 的 `goto()` 逐帧校正到**目标元素 top 稳定**为止
    （判据是元素 top 而非 scrollY：上方内容撑开时 scrollY 不变但目标会跑），别改回单次跳转。
17. **试卷页与 PDF 是两套平行实现**：卷面拼装一份在 `app/src/views/PaperView.vue`（bodyHtml），
    一份在 `server/lib/print-html.js`（buildBody），样式各有 `app.css` / `server/assets/print.css`。
    改题号/版式口径（如 2026-11-28 的小题号「1．」化、组标题、选项池抬出）必须两边同步，
    `audit_site.mjs` 的大题序号检查按 PaperView 口径把关；print-html 改动要重启自建服务才生效。
18. **三节卷面（填空 + 选择 + 大题）的建模与渲染**（2026-12-19，2003 入库）：`sections` 写三项即可——
    `[ {id:"blank",…}, {id:"choice", name, score, perBlank}, {id:"big", name:"", score} ]`；填空题是
    `sec:0` 的 big，选择题是普通 `choice`（每题自带 `score`，须与 `perBlank` 一致：前端 paperStat/
    考试页按 `q.score` 计分），大题 `sec` 缺省。`sections.length >= 3` 时 PaperView.bodyHtml 与
    print-html.buildBody 走 three 分支：填空小题 →「二、选择题（每空N分，共M分）」→ 选择题组 →
    第三节（**无名则不出标题**，大题按原卷题号直接编号）；两节及以内卷面路径不变（选择题组仍在
    第一节标题下）。目录锚点三节卷面用 `#sec-0/#sec-1/#sec-2`，两节卷面仍是 `#sec-choice/#sec-big`；
    `audit_site` 的节标题数、`audit_layout` 的填空分界、`smoke_pages` 的 2003 步骤都已按此口径。
    print-html 同时补齐了与页面端同一套轻量 Markdown（`**粗体**` / 表格 / `[[fig:key]]` 原位图 /
    选择题 `fig`）。注意服务端 `load-data.js` 只加载 2025/2026——`/api/pdf/<其它年>` 不可用是既有
    范围，不是 print-html 的问题；给其它年开 PDF 需先扩 load-data 的年份表。

## 六、前端结构（2025-10-25 界面改版）

```
app/src/
├── styles/app.css        # 设计系统：设计令牌（浅/深）→ 基础排版 → 顶栏 → 通用组件 → 各页 → 响应式 → 打印
├── App.vue               # 顶栏（导航/已刷题数/待复习角标/主题切换/帮助/⌘K）+ 路由过渡 + 页脚 + 全局挂载
├── router.js             # 试卷 / 刷题 / 模考 / 复习 / 统计 / 图库 / 编辑器（同前）
├── views/
│   ├── HomeView.vue      # Hero + 继续上次 + 逐年进度卡 + 考点覆盖 + 6 个工具入口
│   ├── PaperView.vue     # 卷面（v-html 拼装）+ 目录（滚动高亮）+ 工具栏（解析开关/打印/PDF）
│   │                     # · 大题小题号「一-01」用 data.js subNumOf() 转成卷面「1．」紧凑悬挂排版（2009~2014），
│   │                     #   判断题等连续同前缀小题渲染「第二题（共 N 小题…）」组标题；大题锚点 # 已移除
│   ├── PracticeView.vue  # 吸顶工具条 + 题目卡 + 侧栏筛选/题号面板（窄屏→抽屉）+ 深链 ?id= + 逐题计时 + 笔记
│   ├── ExamView.vue      # setup / run / result（得分环 + 综合题三档自评 + 节奏分析）/ review（只看错题）
│   ├── ReviewView.vue    # 间隔复习：到期队列 + 四档评分 + 未来 14 天负荷 + 复习笔记
│   ├── StatsView.vue     # KPI + 掌握度环 + 14 天活跃度 + 分章正确率 + 考点热度矩阵 + 成绩趋势 +
│   │                     # 节奏散点 + 学习计划周报 + 备份/恢复 + 错题/收藏
│   ├── FiguresView.vue   # 图库（按年/类型分组 + 关键词搜索）
│   └── EditorView.vue    # 录入编辑器：选择题/综合题表单 + 实时预览 + 校验 + 导出 paper.js/answer.js
├── components/           # QuestionCard / OptTable / ChoiceExp / BigSol / FigBlock / SheetPanel /
│                         # Lightbox / Icon / ProgressRing / Toast / HelpModal /
│                         # CommandPalette（⌘K 全站搜索）/ NotePanel（题目笔记）/
│                         # HeatmapMatrix / TrendChart / TimeScatter（三个手搓 SVG 图表）
└── lib/                  # data（题库访问+汇总）/ records（记录+派生统计+SRS 挂钩）/
                          # srs（FSRS 简化调度）/ notes / examlog / plan / backup /
                          # search（索引+评分+高亮）/ render（KaTeX、SVG 适配、id 作用域）/
                          # lightbox / theme / toast / format
```

关键约定：
- **KaTeX 只渲染 `.math-zone`**（见坑 4），新写 `v-html` 容器记得加这个类。
- **图块 `.figblock` 永远白底**：SVG 线条是深色，深色主题下不给白底会"消失"。
- 记录相关的派生统计（进度、正确率、近 14 天活跃、最近一次作答）都在 `lib/records.js`，视图只消费。
- 题目深链 `/practice?id=<题目id>`：首页「继续上次」、统计页错题/收藏、⌘K 搜索结果都走这个入口。
- **图件的 id 必须加作用域**：`render.js` 的 `scopeIds()` 会在渲染时给 SVG 外壳内部 id 加 `f<年>-<图名>-<序号>` 前缀
  （server 端 `print-html.js` 同逻辑）。位图外壳本身没有内部 id，但沿用同一入口能保证
  未来任何带 id 的图件（如手写 SVG 图表）不会在一页多图时撞车。新增渲染路径时记得一并调用。
- **三个图表组件是手写 SVG**（热度矩阵用 `<table>` + 色块，趋势/散点是 `<svg>`），不引第三方图表库：
  本机沙箱装不了外部依赖，且数据量小（≤5 年 × 9 章），手写更轻。图表容器要能扛住空数据（显示空态而非报错）。

## 五、待办 / 已知问题

- [x] 2026 数值抽查 2 项失败 —— 定位为**校验器公式写错**（量化噪声不等于 `E[X²]-E[Y²]`，须用 `E[X²]-2E[XY]+E[Y²]`）。已改为数值积分独立复核：p(x)=(3-|x|)/9 上直接算 E[X²]=3/2、E[XY]=29/18、E[Y²]=23/12、7/36 全部命中；另补 (7,4) 循环码 G·Hᵀ=0 / dmin=3 / s=(101) / 8 个错误图样重量分布 1·3重+3·2重+4·4重 的程序化验算。
- [x] 2024 半成品已于后续入库流程补齐登记（index.html / validate_data.js 均已就位，校验与冒烟全绿）。
- [x] 2020、2021 已入库（见 `解析日志.md`）。
- [x] 2026-11-01：图件全量位图化收尾——`data/figures/` 目录与 SVG 工具链（生成器/收边/对照/预览/遮挡检查）全部删除，注册表迁到 `data/images/<年>/_index.js`，规范改写进 SKILL.md 第 5 节与 `data/images/_TEMPLATE.md`。

## 七、版本管理（2026-10-25 起）

**一个年份一个提交，提交前先补日志**：

```bash
cd ~/Desktop/北邮801-通信原理
git add data/questions/<年> data/images/<年> app/index.html tools/ 解析日志.md
git commit -m "feat(<年>): 入库 <年> 真题（50 空 + 8 大题 + 16 图）"
```

- 提交类型：`feat` 入库新年份 / `fix` 纠错与换图（重裁截图） / `docs` 文档与日志 / `chore` 工具链；没校验过的中间态写 `wip(<年>): …`。
- `解析日志.md` 是"当时怎么算的"唯一留痕：来源、统计、校验与实测结论、**与参考答案的分歧与自纠**、遗留。只追加不改写。
- `.gitignore` 忽略 `node_modules/`、`app/dist/`、`app/public/`（皆可再生，避免 diff 噪音）。
