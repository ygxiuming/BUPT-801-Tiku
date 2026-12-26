#!/usr/bin/env node
/**
 * 无浏览器页面冒烟：jsdom + dist 产物
 *
 * 为什么不用 vite dev / HTTP：本机沙箱拦截了 localhost 网络访问（curl 返回 502），
 * 也拦截了 fs.copyFileSync（npm run sync 报 EPERM）。这里改成纯文件通道：
 *   1) 读 app/dist/index.html，按顺序取出所有 <script src>（数据脚本 + katex）；
 *   2) 在 jsdom 的 window 里 window.eval 它们（数据脚本必须早于 bundle）；
 *   3) 以唯一 query 动态 import dist 里的入口 bundle（从 index.html 解析，bundle 自带 mount）。
 *
 * 用法：node tools/smoke_pages.mjs
 * 退出码非 0 表示有断言失败。
 */
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { pathToFileURL, fileURLToPath } from 'node:url'

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const APP = path.join(ROOT, 'app')
const DIST = path.join(APP, 'dist')
const require = createRequire(path.join(APP, 'package.json'))
// jsdom 先按普通依赖找（CI 里 npm i jsdom 即可），找不到再退回本机固定路径（沙箱环境）
function loadJsdom() {
  for (const p of ['jsdom', '/home/xiuming/.workbuddy/binaries/node/workspace/node_modules/jsdom']) {
    try { return require(p) } catch (e) { /* 试下一个 */ }
  }
  console.error('缺少 jsdom：请先 npm i jsdom（或设 JSDOM_PATH 指向安装位置）')
  process.exit(1)
}
const { JSDOM } = loadJsdom()

const ROUTES = [
  ['/', '首页'],
  ['/paper/2005', '试卷页2005'],
  ['/practice?y=2005', '练习页2005'],
  ['/exam?y=2005', '考试页2005'],
  ['/paper/2004', '试卷页2004'],
  ['/practice?y=2004', '练习页2004'],
  ['/exam?y=2004', '考试页2004'],
  ['/paper/2003', '试卷页2003'],
  ['/practice?y=2003', '练习页2003'],
  ['/exam?y=2003', '考试页2003'],
  ['/paper/2021', '试卷页2021'],
  ['/practice?y=2021', '练习页2021'],
  ['/exam?y=2021', '考试页2021'],
  ['/paper/2022', '试卷页2022'],
  ['/practice?y=2022', '练习页2022'],
  ['/exam?y=2022', '考试页2022'],
  ['/paper/2022', '试卷页2022'],
  ['/practice?y=2022', '练习页2022'],
  ['/exam?y=2022', '考试页2022'],
  ['/paper/2023', '试卷页'],
  ['/practice?y=2023', '练习页'],
  ['/exam?y=2023', '考试页'],
  ['/paper/2024', '试卷页2024'],
  ['/practice?y=2024', '练习页2024'],
  ['/exam?y=2024', '考试页2024'],
  ['/paper/2025', '试卷页2025'],
  ['/practice?y=2025', '练习页2025'],
  ['/exam?y=2025', '考试页2025'],
  ['/paper/2026', '试卷页2026'],
  ['/practice?y=2026', '练习页2026'],
  ['/exam?y=2026', '考试页2026'],
  ['/paper/2017', '试卷页2017'],
  ['/practice?y=2017', '练习页2017'],
  ['/exam?y=2017', '考试页2017'],
  ['/paper/2016', '试卷页2016'],
  ['/practice?y=2016', '练习页2016'],
  ['/exam?y=2016', '考试页2016'],
  ['/paper/2019', '试卷页2019'],
  ['/practice?y=2019', '练习页2019'],
  ['/exam?y=2019', '考试页2019'],
  ['/paper/2018', '试卷页2018'],
  ['/practice?y=2018', '练习页2018'],
  ['/exam?y=2018', '考试页2018'],
  ['/paper/2020', '试卷页2020'],
  ['/practice?y=2020', '练习页2020'],
  ['/exam?y=2020', '考试页2020'],
  ['/paper/2016', '试卷页2016'],
  ['/practice?y=2016', '练习页2016'],
  ['/exam?y=2016', '考试页2016'],
  ['/paper/2015', '试卷页2015'],
  ['/practice?y=2015', '练习页2015'],
  ['/exam?y=2015', '考试页2015'],
  ['/paper/2014', '试卷页2014'],
  ['/practice?y=2014', '练习页2014'],
  ['/exam?y=2014', '考试页2014'],
  ['/paper/2013', '试卷页2013'],
  ['/practice?y=2013', '练习页2013'],
  ['/exam?y=2013', '考试页2013'],
  ['/paper/2011', '试卷页2011'],
  ['/practice?y=2011', '练习页2011'],
  ['/exam?y=2011', '考试页2011'],
  ['/paper/2010', '试卷页2010'],
  ['/practice?y=2010', '练习页2010'],
  ['/exam?y=2010', '考试页2010'],
  ['/paper/2009', '试卷页2009'],
  ['/practice?y=2009', '练习页2009'],
  ['/exam?y=2009', '考试页2009'],
  ['/paper/2008', '试卷页2008'],
  ['/practice?y=2008', '练习页2008'],
  ['/exam?y=2008', '考试页2008'],
  ['/paper/2007', '试卷页2007'],
  ['/practice?y=2007', '练习页2007'],
  ['/exam?y=2007', '考试页2007'],
  ['/paper/2006', '试卷页2006'],
  ['/practice?y=2006', '练习页2006'],
  ['/exam?y=2006', '考试页2006'],
  ['/paper/1997', '试卷页1997'],
  ['/practice?y=1997', '练习页1997'],
  ['/exam?y=1997', '考试页1997'],
  ['/paper/2002', '试卷页2002'],
  ['/practice?y=2002', '练习页2002'],
  ['/exam?y=2002', '考试页2002'],
  ['/paper/2001', '试卷页2001'],
  ['/practice?y=2001', '练习页2001'],
  ['/exam?y=2001', '考试页2001'],
  ['/paper/2000', '试卷页2000'],
  ['/practice?y=2000', '练习页2000'],
  ['/exam?y=2000', '考试页2000'],
  ['/paper/1999', '试卷页1999'],
  ['/practice?y=1999', '练习页1999'],
  ['/exam?y=1999', '考试页1999'],
  ['/paper/1998', '试卷页1998'],
  ['/practice?y=1998', '练习页1998'],
  ['/exam?y=1998', '考试页1998'],
  ['/paper/2012', '试卷页2012'],
  ['/practice?y=2012', '练习页2012'],
  ['/exam?y=2012', '考试页2012'],
  ['/stats', '统计页'],
  ['/figures', '图库页'],
  ['/review', '复习页'],
  ['/editor', '录入编辑器']
]

const html = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8')
// 只 eval 经典脚本（数据 + katex）。Vite 的入口是 type="module"，后面的动态 import 会执行它；
// 若这里再 eval 一次，模块代码会在非模块作用域里跑第二遍，直接报错。
const scripts = [...html.matchAll(/<script([^>]*)\ssrc="([^"]+)"([^>]*)>\s*<\/script>/g)]
  .filter((m) => !/type="module"/.test(m[1] + m[3]))
  .map((m) => m[2])
  .filter((s) => !/app\.js$/.test(s))

function localFile(src) {
  if (src.startsWith('/data/')) return path.join(ROOT, src.slice(1))
  if (src.startsWith('/vendor/')) {
    const p1 = path.join(DIST, src.slice(1))
    if (fs.existsSync(p1)) return p1
    return path.join(APP, 'public', src.slice(1))
  }
  return path.join(DIST, src.replace(/^\//, ''))
}

function globalsFor(w) {
  const keys = [
    'window', 'document', 'navigator', 'location', 'history', 'localStorage',
    'sessionStorage', 'Element', 'HTMLElement', 'SVGElement', 'Node', 'Event',
    'MouseEvent', 'KeyboardEvent', 'CustomEvent', 'getComputedStyle',
    'requestAnimationFrame', 'cancelAnimationFrame', 'matchMedia', 'CSS', 'crypto',
    // Vue 的 vModelText.beforeUpdate 里有 `getRootNode() instanceof Document || instanceof ShadowRoot`，
    // 这两个构造器在 jsdom 的 window 上存在但默认不会挂到 globalThis，缺了会让所有 v-model 更新抛 ReferenceError。
    'Document', 'ShadowRoot', 'HTMLInputElement', 'HTMLTextAreaElement', 'HTMLAnchorElement',
    'Blob', 'FileReader', 'File', 'FormData',
    // URL 必须用 jsdom 的那一份：Node 内置 URL.createObjectURL 只认 Node 的 Blob，
    // 传入 jsdom 的 Blob 会抛错，导致下载路径被误判成「环境不支持」。
    'URL'
  ]
  for (const k of keys) {
    const v = k === 'window' ? w : w[k]
    if (v === undefined) continue
    try {
      globalThis[k] = v
    } catch {
      Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true })
    }
  }
  w.scrollTo = () => {}
  w.Element.prototype.scrollIntoView = () => {}
  w.confirm = () => true
  // fetch：jsdom 不提供，缺了会解析到 Node 全局 fetch（undici），
  // 在受限沙箱里初始化 Wasm 会直接 OOM 崩进程。试卷页用 fetch 探测排版服务可用性，
  // 这里统一拒绝，等价于「静态托管、无后端」的真实场景。
  const noFetch = async () => { throw new Error('fetch disabled in smoke') }
  w.fetch = noFetch
  // bundle 跑在 Node 的 ESM 作用域里，裸 fetch 解析到 globalThis，不是 jsdom 的 window
  globalThis.fetch = noFetch
  // 浏览器独有的 Observer：jsdom 有 MutationObserver 但不在 globalThis 上，
  // Intersection/Resize 干脆没有。依赖库（Vue / KaTeX）里任一分支碰到就整页 ReferenceError，
  // 所以统一补上——有就用 jsdom 的，没有给个空实现。
  for (const k of ['MutationObserver', 'IntersectionObserver', 'ResizeObserver']) {
    const v = w[k] || class { observe() {} unobserve() {} disconnect() {} takeRecords() { return [] } }
    w[k] = v
    globalThis[k] = v
  }
  // jsdom 没有这两个 API，导出/下载功能会用到；补桩让流程能走通
  if (!w.URL.createObjectURL) w.URL.createObjectURL = () => 'blob:mock'
  if (!w.URL.revokeObjectURL) w.URL.revokeObjectURL = () => {}
  w.__downloads = []
  if (!w.__downloadHook) {
    w.__downloadHook = 1
    const origClick = w.HTMLAnchorElement.prototype.click
    w.HTMLAnchorElement.prototype.click = function () {
      if (this.getAttribute('download')) {
        w.__downloads.push(this.getAttribute('download'))
        return // 真浏览器里会弹下载框，jsdom 里没必要走下去
      }
      return origClick.call(this)
    }
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// 入口文件名随构建器而变：vite 产出 assets/index-<hash>.js，esbuild 回退构建产出 assets/app.js。
// 从 dist/index.html 解析真实路径，不要硬编码 —— 否则换个构建器 CI 就整片红。
function bundleEntry() {
  const html = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8')
  const m = html.match(/<script[^>]+type="module"[^>]+src="([^"]+)"/)
  if (!m) throw new Error('dist/index.html 里找不到 type="module" 入口脚本')
  const url = m[1]
  const i = url.indexOf('assets/')
  return path.join(DIST, i >= 0 ? url.slice(i) : url.replace(/^\/+/, ''))
}

const report = []
let failed = 0

// 页面「图有没有画出来」不能只看 data/ 里图库注册是否齐全：
// 图库 JS 若在浏览器侧没加载成功（快照漏文件 / 路径 404），FigBlock 的 v-if="svg"
// 为假，整块 figure 直接不渲染，页面其它部分照旧 —— 只数 .katex 是抓不到的。
// 这里按 paper.js 里实际引用的 fig key 算出该年应有几张题图，再和 DOM 里的
// figure.figblock 数量对账。注：本脚本的 /data/ 映射到项目 data/（不走快照），
// 快照（app/public、app/dist）一致性由 tools/check_assets.mjs 单独负责。
function paperFigKeys(w, year) {
  const p = (w.BUPT801 && w.BUPT801.papers && w.BUPT801.papers[year]) || null
  if (!p) return null
  const acc = new Set()
  const walk = (o) => {
    if (!o || typeof o !== 'object') return
    if (Array.isArray(o)) return o.forEach(walk)
    for (const [k, v] of Object.entries(o)) {
      if ((k === 'fig' || k === 'figKey') && typeof v === 'string' && v) acc.add(v)
      else walk(v)
    }
  }
  walk(p)
  return acc
}

// 解析正文里有没有 Markdown 表格（`| a | b |` + `|---|`）。
// 有的话页面上必须出现 table.md-table —— 表格行被拆进不同 <div> 时只会渲染成一列
// 竖线，肉眼是「表格没渲染」，脚本只数 .katex 是看不出来的。
//
// 注意两处竞态（都吃过亏）：
//   ① 数据侧 —— 解析原文在 answers[年] 里，要等 hydration 把它并回 papers[年] 才看得见；
//      只看 papers[年] 时，hydration 慢一拍就「没找到表格」，判定被静默跳过（假绿）。
//      故两处都扫。
//   ② 渲染侧 —— 页面是 v-html 注入 + KaTeX 后处理，注入完成时刻不固定；查太早会假红。
//      故给最多 1s 轮询。
function paperHasMdTable(w, year) {
  const B = w.BUPT801 || {}
  const srcs = [B.papers && B.papers[year], B.answers && B.answers[year]].filter(Boolean)
  if (!srcs.length) return false
  let hit = false
  const walk = (o) => {
    if (hit || !o || typeof o !== 'object') return
    if (Array.isArray(o)) {
      for (let i = 0; i + 1 < o.length; i++) {
        if (typeof o[i] === 'string' && /^\s*\|.*\|\s*$/.test(o[i]) && /^\s*\|[\s:|-]+\|\s*$/.test(o[i + 1])) {
          hit = true
          return
        }
      }
      return o.forEach(walk)
    }
    for (const v of Object.values(o)) walk(v)
  }
  srcs.forEach(walk)
  return hit
}

for (let i = 0; i < ROUTES.length; i++) {
  const [route, label] = ROUTES[i]
  const errs = []
  const dom = new JSDOM('<!doctype html><html><body><div id="app"></div></body></html>', {
    url: 'http://127.0.0.1:3000' + route,
    pretendToBeVisual: true,
    runScripts: 'outside-only'
  })
  const w = dom.window
  w.addEventListener('error', (e) => errs.push('window.error: ' + e.message))
  globalsFor(w)

  for (const src of scripts) {
    const f = localFile(src)
    if (!fs.existsSync(f)) {
      errs.push('缺少脚本 ' + src + ' → ' + f)
      continue
    }
    try {
      w.eval(fs.readFileSync(f, 'utf8'))
    } catch (e) {
      errs.push('执行 ' + src + ' 失败: ' + e.message)
    }
  }

  try {
    await import(pathToFileURL(bundleEntry()).href + '?r=' + i)
  } catch (e) {
    // 首个路由带堆栈，其余只带消息：CI 上产物与本地不同（vite vs esbuild），
    // 没堆栈根本不知道是哪个依赖炸的
    const stack = i === 0 ? '\n' + String((e && e.stack) || '').split('\n').slice(0, 8).join('\n') : ''
    errs.push('bundle 加载失败: ' + (e && e.message) + stack)
  }
  await sleep(120)

  const doc = w.document
  const app = doc.getElementById('app')
  const vueErrs = w.__vueErrors || []
  const katexErr = doc.querySelectorAll('.katex-error').length
  const katexCnt = doc.querySelectorAll('.katex').length
  const svgCnt = doc.querySelectorAll('svg').length
  const figCnt = doc.querySelectorAll('figure.figblock').length
  const textLen = (app.textContent || '').replace(/\s+/g, '').length

  const stats = { route, label, textLen, katexCnt, katexErr, svgCnt, figCnt, vueErr: vueErrs.length, errs: errs.length }

  if (!app || textLen < 200) errs.push('页面几乎空白（textLen=' + textLen + '）')
  if (katexErr) errs.push('KaTeX 渲染失败 ' + katexErr + ' 处')
  if (vueErrs.length) errs.push('Vue 错误: ' + vueErrs.slice(0, 2).join(' | '))

  // 试卷页：题干引用的题图必须逐张渲染成 figure.figblock
  const pm = route.match(/^\/paper\/(\d{4})$/)
  if (pm) {
    const need = paperFigKeys(w, pm[1])
    if (need && need.size && figCnt < need.size) {
      errs.push(`图件未渲染：题干引用 ${need.size} 张，页面上只有 ${figCnt} 个图块`)
    }
    stats.figNeed = need ? need.size : 0
    if (paperHasMdTable(w, pm[1])) {
      let tbl = 0
      for (let t = 0; t < 20 && !tbl; t++) {
        tbl = doc.querySelectorAll('table.md-table').length
        if (!tbl) await sleep(50)
      }
      if (!tbl) errs.push('解析表格未渲染（表格行被拆成多个 <div>，页面上只剩竖线）')
      stats.mdTable = tbl
    }
  }

  report.push({ ...stats, detail: errs })
  if (errs.length) failed++
  w.close()
}

// ---- 交互 ----
let pageSeq = 0
async function openPage(route, tag) {
  const dom = new JSDOM('<!doctype html><html><body><div id="app"></div></body></html>', {
    url: 'http://127.0.0.1:3000' + route,
    pretendToBeVisual: true,
    runScripts: 'outside-only'
  })
  const w = dom.window
  globalsFor(w)
  for (const src of scripts) w.eval(fs.readFileSync(localFile(src), 'utf8'))
  // 缓存参数必须每次唯一：ESM 模块只执行一次，tag 重复会让 app 不重新 mount（页面空白）
  await import(pathToFileURL(bundleEntry()).href + '?tag=' + tag + '-' + (++pageSeq))
  await sleep(140)
  return w
}
const click = (w, el) =>
  el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }))
const btnByText = (w, t) =>
  [...w.document.querySelectorAll('button')].find((b) => (b.textContent || '').includes(t))

const inter = []
async function step(name, fn) {
  try {
    await fn()
    inter.push([name, '✓', ''])
  } catch (e) {
    inter.push([name, '✗', e.message])
    failed++
  }
}

await step('首页 → 点导航进 /paper/2023', async () => {
  const w = await openPage('/', 'nav')
  const link = [...w.document.querySelectorAll('a')].find((a) => /\/paper\/2023/.test(a.getAttribute('href') || ''))
  if (!link) throw new Error('首页找不到 /paper/2023 链接')
  click(w, link)
  await sleep(200)
  if (w.location.pathname !== '/paper/2023') throw new Error('pathname=' + w.location.pathname)
  if (!w.document.querySelector('.bigq')) throw new Error('试卷页没有 .bigq 节点')
  w.close()
})

await step('考试页：点「开始考试」进入答题态', async () => {
  const w = await openPage('/exam?y=2023', 'exam')
  const b = btnByText(w, '开始考试')
  if (!b) throw new Error('找不到「开始考试」按钮')
  click(w, b)
  await sleep(240)
  const card = w.document.querySelector('.qcard')
  if (!card) throw new Error('没有渲染题卡 .qcard（可能仍停在设置页）')
  const timer = w.document.querySelector('.timer')
  if (!timer || !/\d+:\d+/.test(timer.textContent || '')) throw new Error('倒计时未启动')
  const sheet = w.document.querySelectorAll('.qnav .progress, .qnav')
  if (!sheet.length) throw new Error('缺少上一题/下一题导航')
  const kx = w.document.querySelectorAll('.katex').length
  if (kx < 3) throw new Error('公式只渲染了 ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2021：选选项 → 查看解析', async () => {
  const w = await openPage('/practice?y=2021', 'prac21')
  const opt = w.document.querySelector('td[data-k]')
  if (!opt) throw new Error('找不到选项单元格 td[data-k]')
  click(w, opt)
  await sleep(120)
  const b = btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  const kx = w.document.querySelectorAll('.katex').length
  if (kx < 3) throw new Error('解析区公式只有 ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2024：选选项 → 查看解析', async () => {
  const w = await openPage('/practice?y=2024', 'prac')
  const opt = w.document.querySelector('td[data-k]')
  if (!opt) throw new Error('找不到选项单元格 td[data-k]')
  click(w, opt)
  await sleep(120)
  const b = btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  const kx = w.document.querySelectorAll('.katex').length
  if (kx < 3) throw new Error('解析区公式只有 ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2017：选选项 → 查看解析', async () => {
  const w = await openPage('/practice?y=2017', 'prac17')
  const opt = w.document.querySelector('td[data-k]')
  if (!opt) throw new Error('找不到选项单元格 td[data-k]')
  click(w, opt)
  await sleep(120)
  const b = btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  const kx = w.document.querySelectorAll('.katex').length
  if (kx < 3) throw new Error('解析区公式只有 ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2017：综合题解析里的 Markdown 表格', async () => {
  // 2017 四(2) 量化电平表、六(3) 状态转移表都是纯文本表格，必须渲染成 <table>
  const w = await openPage('/practice?y=2017&type=big&id=2017-六', 'prac17big')
  const b = btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「查看解析」按钮')
  click(w, b)
  await sleep(260)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  const tb = w.document.querySelectorAll('.ans table.md-table').length
  if (!tb) throw new Error('综合题解析里的表格没渲染成 table.md-table（仍是竖线文本）')
  const rows = w.document.querySelectorAll('.ans table.md-table tbody tr').length
  if (rows < 8) throw new Error('状态表只有 ' + rows + ' 行，应为 8 行')
  const cellKx = w.document.querySelectorAll('.ans table.md-table .katex').length
  if (cellKx < 2) throw new Error('表头/单元格里的公式没被 KaTeX 渲染（katex=' + cellKx + '）')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2026：选选项 → 查看解析', async () => {
  const w = await openPage('/practice?y=2026', 'prac26')
  const opt = w.document.querySelector('td[data-k]')
  if (!opt) throw new Error('找不到选项单元格 td[data-k]')
  click(w, opt)
  await sleep(120)
  const b = btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  const kx = w.document.querySelectorAll('.katex').length
  if (kx < 3) throw new Error('解析区公式只有 ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2019：选选项 → 查看解析', async () => {
  const w = await openPage('/practice?y=2019', 'prac19')
  const opt = w.document.querySelector('td[data-k]')
  if (!opt) throw new Error('找不到选项单元格 td[data-k]')
  click(w, opt)
  await sleep(120)
  const b = btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  const kx = w.document.querySelectorAll('.katex').length
  if (kx < 3) throw new Error('解析区公式只有 ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2018：选选项 → 查看解析', async () => {
  const w = await openPage('/practice?y=2018', 'prac18')
  const opt = w.document.querySelector('td[data-k]')
  if (!opt) throw new Error('找不到选项单元格 td[data-k]')
  click(w, opt)
  await sleep(120)
  const b = btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  const kx = w.document.querySelectorAll('.katex').length
  if (kx < 3) throw new Error('解析区公式只有 ' + kx + ' 处')
  if (w.document.querySelectorAll('.katex-error').length) throw new Error('有 KaTeX 渲染错误')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('试卷页2018：题图与解析图全部渲染（18 张位图，五(3) 拆调制/解调两图）', async () => {
  const w = await openPage('/paper/2018', 'paper18fig')
  const n = w.document.querySelectorAll('.figblock svg').length
  if (n !== 18) throw new Error('.figblock svg ' + n + ' 张（应 18）')
  const empty = w.document.querySelectorAll('.figblock').length - n
  if (empty) throw new Error(empty + ' 个图块没解析出 SVG（fig key 悬空）')
  const bigs = [...w.document.querySelectorAll('.bigq > .subs')]
  if (bigs.length !== 7) throw new Error('.subs 容器 ' + bigs.length + ' 个（应 7）')
  if (w.document.querySelectorAll('.katex-error').length) throw new Error('有 KaTeX 渲染错误')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2020：选选项 → 查看解析', async () => {
  const w = await openPage('/practice?y=2020', 'prac20')
  const opt = w.document.querySelector('td[data-k]')
  if (!opt) throw new Error('找不到选项单元格 td[data-k]')
  click(w, opt)
  await sleep(120)
  const b = btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  const kx = w.document.querySelectorAll('.katex').length
  if (kx < 3) throw new Error('解析区公式只有 ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2016：选选项 → 查看解析', async () => {
  const w = await openPage('/practice?y=2016', 'prac16')
  const opt = w.document.querySelector('td[data-k]')
  if (!opt) throw new Error('找不到选项单元格 td[data-k]')
  click(w, opt)
  await sleep(120)
  const b = btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  const kx = w.document.querySelectorAll('.katex').length
  if (kx < 3) throw new Error('解析区公式只有 ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2015：选选项 → 查看解析', async () => {
  const w = await openPage('/practice?y=2015', 'prac15')
  const opt = w.document.querySelector('td[data-k]')
  if (!opt) throw new Error('找不到选项单元格 td[data-k]')
  click(w, opt)
  await sleep(120)
  const b = btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  const kx = w.document.querySelectorAll('.katex').length
  if (kx < 3) throw new Error('解析区公式只有 ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2013：选选项 → 查看解析', async () => {
  const w = await openPage('/practice?y=2013', 'prac13')
  const opt = w.document.querySelector('td[data-k]')
  if (!opt) throw new Error('找不到选项单元格 td[data-k]')
  click(w, opt)
  await sleep(120)
  const b = btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  const kx = w.document.querySelectorAll('.katex').length
  if (kx < 3) throw new Error('解析区公式只有 ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2014：选选项 → 查看解析', async () => {
  const w = await openPage('/practice?y=2014', 'prac14')
  const opt = w.document.querySelector('td[data-k]')
  if (!opt) throw new Error('找不到选项单元格 td[data-k]')
  click(w, opt)
  await sleep(120)
  const b = btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  const kx = w.document.querySelectorAll('.katex').length
  if (kx < 3) throw new Error('解析区公式只有 ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

// 2011 全年没有选择题（填空题按 sec:0 的 big 建模）：钉死三件事——
// 第一节标题是填空题、11 道填空渲染在「二、判断题与计算题」之前、10 张位图全部注册可渲染。
await step('试卷页2011：填空题分节 + 位图图件全部渲染', async () => {
  const w = await openPage('/paper/2011', 'paper11')
  const data = (w.BUPT801 && w.BUPT801.papers && w.BUPT801.papers['2011'].questions) || []
  const big0 = data.filter((q) => q.type === 'big' && q.sec === 0)
  if (big0.length !== 11) throw new Error('填空题（sec:0）数 ' + big0.length + '（应 11）')
  const secTitles = [...w.document.querySelectorAll('.sec-title')].map((el) => el.textContent || '')
  if (!secTitles.some((s) => s.includes('填空题'))) throw new Error('第一节标题不是填空题：' + secTitles[0])
  const firstBig = w.document.querySelector('.bigq')
  const secBigEl = w.document.getElementById('sec-big')
  if (!firstBig || !secBigEl || !(firstBig.compareDocumentPosition(secBigEl) & 4)) throw new Error('填空题没有渲染在第二节标题之前')
  if (w.document.querySelectorAll('.bigq').length !== data.filter((q) => q.type === 'big').length) throw new Error('bigq 数与数据不一致')
  // 填空题干里的空号要被加粗（boldBlanks 认全角（n））
  const blanks = w.document.querySelectorAll('#q-一-01 strong.blank').length
  if (blanks < 3) throw new Error('一-01 题干空号加粗只有 ' + blanks + ' 处（应 3）')
  // 位图走 svg 外壳（<svg><image/></svg>）：试卷页有 3 张题图
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 3) throw new Error('试卷页题图只有 ' + figs + ' 张')
  const kx = w.document.querySelectorAll('.katex-error').length
  if (kx) throw new Error('katex-error ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2011：大题（匹配滤波）显示解析 → 自评 → 配图渲染', async () => {
  const w = await openPage('/practice?y=2011&type=big&id=2011-三', 'prac11')
  const b = btnByText(w, '显示解析') || btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「显示/查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  // 解析里 3 张配图（a3recv/a3ht/a3y）走位图 svg 外壳
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 3) throw new Error('解析配图只有 ' + figs + ' 张（应 ≥3）')
  const judge = btnByText(w, '会')
  if (!judge) throw new Error('大题自评按钮（会/模糊/不会）没出现')
  click(w, judge)
  await sleep(120)
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

// 2010 与 2011 同构：第一节是「选择填空题」（20 空 sec:0 big 建模），
// 但多一张印在一-01 题干开头的 (a)~(Y) 选项池 markdown 表格 + 6 张卷面题图。
await step('试卷页2010：填空分节 + 选项池表格 + 位图题图全部渲染', async () => {
  const w = await openPage('/paper/2010', 'paper10')
  const data = (w.BUPT801 && w.BUPT801.papers && w.BUPT801.papers['2010'].questions) || []
  const big0 = data.filter((q) => q.type === 'big' && q.sec === 0)
  if (big0.length !== 12) throw new Error('选择填空（sec:0）段数 ' + big0.length + '（应 12）')
  const blankSum = big0.reduce((s, q) => s + q.score, 0)
  if (blankSum !== 20) throw new Error('选择填空分值合计 ' + blankSum + '（应 20）')
  const secTitles = [...w.document.querySelectorAll('.sec-title')].map((el) => el.textContent || '')
  if (!secTitles.some((s) => s.includes('选择填空'))) throw new Error('第一节标题不是选择填空题：' + secTitles[0])
  // 一-01 题干开头的选项池表格必须渲染成真表格（51 项选项池）
  const poolTable = w.document.querySelector('.sec-pool .md-table')
  if (!poolTable) throw new Error('一-01 题干里的选项池表格没渲染成 .md-table')
  const poolRows = poolTable.querySelectorAll('tbody tr').length
  if (poolRows < 15) throw new Error('选项池表格行数 ' + poolRows + '（应 17）')
  // 6 张卷面题图（二/三/五/七/九/十一）走位图 svg 外壳
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 6) throw new Error('试卷页题图只有 ' + figs + ' 张（应 6）')
  const kx = w.document.querySelectorAll('.katex-error').length
  if (kx) throw new Error('katex-error ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2010：大题（维特比译码）显示解析 → 自评 → 配图渲染', async () => {
  const w = await openPage('/practice?y=2010&type=big&id=2010-五', 'prac10')
  const b = btnByText(w, '显示解析') || btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「显示/查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  // 五题解析配图 a5state/a5trellis 两张 + 维特比度量表
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 2) throw new Error('解析配图只有 ' + figs + ' 张（应 ≥2）')
  const tables = w.document.querySelectorAll('.ans .md-table').length
  if (!tables) throw new Error('解析里的维特比度量表没渲染成 .md-table')
  const judge = btnByText(w, '会')
  if (!judge) throw new Error('大题自评按钮（会/模糊/不会）没出现')
  click(w, judge)
  await sleep(120)
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

// 2009 与 2010 同构：第一节是「选择填空题」（20 空 sec:0 big 建模），
// (a)~(Z) 选项池印在一-01 题干开头；题图全部是矢量重绘 SVG（.svg 注册，同名 key 规则）。
await step('试卷页2009：填空分节 + 选项池表格 + SVG 题图全部渲染', async () => {
  const w = await openPage('/paper/2009', 'paper09')
  const data = (w.BUPT801 && w.BUPT801.papers && w.BUPT801.papers['2009'].questions) || []
  const big0 = data.filter((q) => q.type === 'big' && q.sec === 0)
  if (big0.length !== 12) throw new Error('选择填空（sec:0）段数 ' + big0.length + '（应 12）')
  const blankSum = big0.reduce((s, q) => s + q.score, 0)
  if (blankSum !== 20) throw new Error('选择填空分值合计 ' + blankSum + '（应 20）')
  const secTitles = [...w.document.querySelectorAll('.sec-title')].map((el) => el.textContent || '')
  if (!secTitles.some((s) => s.includes('选择填空'))) throw new Error('第一节标题不是选择填空题：' + secTitles[0])
  // 一-01 题干开头的选项池表格（42 项 (a)~(Z)）必须渲染成真表格
  const poolTable = w.document.querySelector('.sec-pool .md-table')
  if (!poolTable) throw new Error('一-01 题干里的选项池表格没渲染成 .md-table')
  const poolRows = poolTable.querySelectorAll('tbody tr').length
  if (poolRows < 13) throw new Error('选项池表格行数 ' + poolRows + '（应 14）')
  // 6 张卷面题图（三-1/三-2/四-2/五/十/十一）走 SVG 外壳（src 为 .svg 文件）
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 6) throw new Error('试卷页题图只有 ' + figs + ' 张（应 6）')
  const kx = w.document.querySelectorAll('.katex-error').length
  if (kx) throw new Error('katex-error ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2009：大题（三-2 画图题）显示解析 → 双图渲染 → 自评', async () => {
  const w = await openPage('/practice?y=2009&type=big&id=2009-三-2', 'prac09')
  const b = btnByText(w, '显示解析') || btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「显示/查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  // 三-2 解析配 a3fm/a3ph 两张 SVG 答案图
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 2) throw new Error('解析配图只有 ' + figs + ' 张（应 ≥2）')
  const judge = btnByText(w, '会')
  if (!judge) throw new Error('大题自评按钮（会/模糊/不会）没出现')
  click(w, judge)
  await sleep(120)
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

// 2008 与 2009 同构：第一节是「选择填空题」（20 空 sec:0 big 建模，42 项选项池），
// 题图全部是矢量重绘 SVG；十 的 (a)(b)(c) 已按 2019-八 惯例归一为 2、组 +（1）（2）（3）。
await step('试卷页2008：填空分节 + 选项池表格 + SVG 题图全部渲染', async () => {
  const w = await openPage('/paper/2008', 'paper08')
  const data = (w.BUPT801 && w.BUPT801.papers && w.BUPT801.papers['2008'].questions) || []
  const big0 = data.filter((q) => q.type === 'big' && q.sec === 0)
  if (big0.length !== 14) throw new Error('选择填空（sec:0）段数 ' + big0.length + '（应 14）')
  const blankSum = big0.reduce((s, q) => s + q.score, 0)
  if (blankSum !== 20) throw new Error('选择填空分值合计 ' + blankSum + '（应 20）')
  const secTitles = [...w.document.querySelectorAll('.sec-title')].map((el) => el.textContent || '')
  if (!secTitles.some((s) => s.includes('选择填空'))) throw new Error('第一节标题不是选择填空题：' + secTitles[0])
  // 一-01 题干开头的选项池表格（42 项 (a)~(z)+(A)~(U)）必须渲染成真表格
  const poolTable = w.document.querySelector('.sec-pool .md-table')
  if (!poolTable) throw new Error('一-01 题干里的选项池表格没渲染成 .md-table')
  const poolRows = poolTable.querySelectorAll('tbody tr').length
  if (poolRows < 13) throw new Error('选项池表格行数 ' + poolRows + '（应 14）')
  // 8 张卷面题图（二/三-1/三-2/五/六-1/七-1/九/十）走 SVG 外壳
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 8) throw new Error('试卷页题图只有 ' + figs + ' 张（应 8）')
  // 十 的两级小问：2、3、 组标题 + 缩进的（1）（2）（3）
  const t10 = w.document.querySelector('#q-十')
  if (!t10) throw new Error('试卷页没有十题块')
  const grps = [...t10.querySelectorAll('.sub-grp')].map((el) => el.textContent || '')
  if (grps.length !== 2 || !grps.some((s) => s.startsWith('2、')) || !grps.some((s) => s.startsWith('3、'))) {
    throw new Error('十题两级小问组标题异常：' + JSON.stringify(grps.map((s) => s.slice(0, 12))))
  }
  const kx = w.document.querySelectorAll('.katex-error').length
  if (kx) throw new Error('katex-error ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2008：大题（十 两级小问）显示解析 → 配图 → 自评', async () => {
  const w = await openPage('/practice?y=2008&type=big&id=2008-十', 'prac08')
  const b = btnByText(w, '显示解析') || btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「显示/查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  // 十 解析配 a10enc/a10psd 两张 SVG 答案图
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 2) throw new Error('解析配图只有 ' + figs + ' 张（应 ≥2）')
  const judge = btnByText(w, '会')
  if (!judge) throw new Error('大题自评按钮（会/模糊/不会）没出现')
  click(w, judge)
  await sleep(120)
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

// 2007 与 2008/2006 同构：第一节是「选择填空题」（18 空 sec:0 big 建模，39 项选项池 (a)~(z)+(A)~(T)），
// 题图全部是矢量重绘 SVG（viewBox 已按内容实际范围修正——MAE 对比不裁 viewBox，前端 <image> 才裁）。
await step('试卷页2007：填空分节 + 选项池表格 + SVG 题图全部渲染', async () => {
  const w = await openPage('/paper/2007', 'paper07')
  const data = (w.BUPT801 && w.BUPT801.papers && w.BUPT801.papers['2007'].questions) || []
  const big0 = data.filter((q) => q.type === 'big' && q.sec === 0)
  if (big0.length !== 14) throw new Error('选择填空（sec:0）段数 ' + big0.length + '（应 14）')
  const blankSum = big0.reduce((s, q) => s + q.score, 0)
  if (blankSum !== 18) throw new Error('选择填空分值合计 ' + blankSum + '（应 18）')
  const secTitles = [...w.document.querySelectorAll('.sec-title')].map((el) => el.textContent || '')
  if (!secTitles.some((s) => s.includes('选择填空'))) throw new Error('第一节标题不是选择填空题：' + secTitles[0])
  // 一-01 题干开头的选项池表格（39 项 (a)~(z)+(A)~(T)）必须渲染成真表格
  const poolTable = w.document.querySelector('.sec-pool .md-table')
  if (!poolTable) throw new Error('一-01 题干里的选项池表格没渲染成 .md-table')
  const poolRows = poolTable.querySelectorAll('tbody tr').length
  if (poolRows < 12) throw new Error('选项池表格行数 ' + poolRows + '（应 13）')
  // 7 张卷面题图（二-1/二-2/三/六-2/七/十/十一）走 SVG 外壳
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 7) throw new Error('试卷页题图只有 ' + figs + ' 张（应 7）')
  const kx = w.document.querySelectorAll('.katex-error').length
  if (kx) throw new Error('katex-error ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2007：大题（二-1 画图题）显示解析 → 配图 → 自评', async () => {
  const w = await openPage('/practice?y=2007&type=big&id=2007-二-1', 'prac07')
  const b = btnByText(w, '显示解析') || btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「显示/查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  // 二-1 解析配 a2wave 已调波形 SVG 答案图
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 1) throw new Error('解析配图只有 ' + figs + ' 张（应 ≥1）')
  const judge = btnByText(w, '会')
  if (!judge) throw new Error('大题自评按钮（会/模糊/不会）没出现')
  click(w, judge)
  await sleep(120)
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

// 2005 独有结构：一、填空题（20 空 sec:0 big）+ 二、选择填空题（14 空 sec:1，选项池 (a)~(x)
// 24 项在二-01 题干开头——不抬升为 sec-pool（poolHoist 只认 big0[0]），随题干内联渲染）+ 三～十一。
// 题图 6 张全矢量重绘 SVG；四（框图+频谱）与六（框图+b(t)）按 2010-七 先例 merge 成一张。
await step('试卷页2005：填空分节 + 题干内选项池表格 + SVG 题图全部渲染', async () => {
  const w = await openPage('/paper/2005', 'paper05')
  const data = (w.BUPT801 && w.BUPT801.papers && w.BUPT801.papers['2005'].questions) || []
  const big0 = data.filter((q) => q.type === 'big' && q.sec === 0)
  if (big0.length !== 9) throw new Error('填空题（sec:0）段数 ' + big0.length + '（应 9）')
  const blankSum0 = big0.reduce((s, q) => s + q.score, 0)
  if (blankSum0 !== 20) throw new Error('填空题分值合计 ' + blankSum0 + '（应 20）')
  const fill = data.filter((q) => q.num && q.num.startsWith('二-'))
  if (fill.length !== 6 || fill.reduce((s, q) => s + q.score, 0) !== 14) {
    throw new Error('选择填空段数/分值不对：' + fill.length)
  }
  const secTitles = [...w.document.querySelectorAll('.sec-title')].map((el) => el.textContent || '')
  if (!secTitles[0].includes('填空题')) throw new Error('第一节标题不是填空题：' + secTitles[0])
  if (!secTitles[1].includes('选择填空')) throw new Error('第二节标题不含选择填空：' + secTitles[1])
  // 二-01 题干开头的选项池表格（24 项 (a)~(x)）内联渲染成真表格
  const poolTable = w.document.querySelector('.md-table')
  if (!poolTable) throw new Error('二-01 题干里的选项池表格没渲染成 .md-table')
  const poolRows = poolTable.querySelectorAll('tbody tr').length
  if (poolRows < 6) throw new Error('选项池表格行数 ' + poolRows + '（应 6）')
  // 6 张卷面题图（四/五/六/七/八/十）走 SVG 外壳
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 6) throw new Error('试卷页题图只有 ' + figs + ' 张（应 6）')
  const kx = w.document.querySelectorAll('.katex-error').length
  if (kx) throw new Error('katex-error ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2005：大题（六 匹配滤波）显示解析 → h(t) 波形配图 → 自评', async () => {
  const w = await openPage('/practice?y=2005&type=big&id=2005-六', 'prac05')
  const b = btnByText(w, '显示解析') || btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「显示/查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  // 六(1) 解析配 q6ht 波形 SVG 答案图
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 1) throw new Error('解析配图只有 ' + figs + ' 张（应 ≥1）')
  const judge = btnByText(w, '会')
  if (!judge) throw new Error('大题自评按钮（会/模糊/不会）没出现')
  click(w, judge)
  await sleep(120)
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

// 2004 与 2005 同卷型：一、填空题（16 空 sec:0 big）+ 二、选择填空题（14 空 sec:1，选项池 (a)~(u)
// 21 项在二-1 题干开头，随题干内联渲染）+ 三～十二（各 12 分，十一 无小问）。
// 题图 5 张全矢量重绘 SVG；解析配图 12 张走 [[fig:]] 原位插入。
await step('试卷页2004：填空分节 + 题干内选项池表格 + SVG 题图全部渲染', async () => {
  const w = await openPage('/paper/2004', 'paper04')
  const data = (w.BUPT801 && w.BUPT801.papers && w.BUPT801.papers['2004'].questions) || []
  const big0 = data.filter((q) => q.type === 'big' && q.sec === 0)
  if (big0.length !== 10) throw new Error('填空题（sec:0）段数 ' + big0.length + '（应 10）')
  const blankSum0 = big0.reduce((s, q) => s + q.score, 0)
  if (blankSum0 !== 16) throw new Error('填空题分值合计 ' + blankSum0 + '（应 16）')
  const fill = data.filter((q) => q.num && q.num.startsWith('二-'))
  if (fill.length !== 6 || fill.reduce((s, q) => s + q.score, 0) !== 14) {
    throw new Error('选择填空段数/分值不对：' + fill.length)
  }
  const secTitles = [...w.document.querySelectorAll('.sec-title')].map((el) => el.textContent || '')
  if (!secTitles[0].includes('填空题')) throw new Error('第一节标题不是填空题：' + secTitles[0])
  if (!secTitles[1].includes('选择填空')) throw new Error('第二节标题不含选择填空：' + secTitles[1])
  // 二-1 题干开头的选项池表格（21 项 (a)~(u)）内联渲染成真表格
  const poolTable = w.document.querySelector('.md-table')
  if (!poolTable) throw new Error('二-1 题干里的选项池表格没渲染成 .md-table')
  const poolRows = poolTable.querySelectorAll('tbody tr').length
  if (poolRows < 7) throw new Error('选项池表格行数 ' + poolRows + '（应 7）')
  // 5 张卷面题图（五/六/八/九/十）走 SVG 外壳
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 5) throw new Error('试卷页题图只有 ' + figs + ' 张（应 5）')
  const kx = w.document.querySelectorAll('.katex-error').length
  if (kx) throw new Error('katex-error ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2004：大题（四 分相码）显示解析 → 三张配图渲染 → 自评', async () => {
  const w = await openPage('/practice?y=2004&type=big&id=2004-四', 'prac04')
  const b = btnByText(w, '显示解析') || btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「显示/查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  // 四 解析配 q4wave / q4clock / q4wavefm 三张 SVG 答案图
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 3) throw new Error('解析配图只有 ' + figs + ' 张（应 ≥3）')
  const judge = btnByText(w, '会')
  if (!judge) throw new Error('大题自评按钮（会/模糊/不会）没出现')
  click(w, judge)
  await sleep(120)
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

// 2003 是全库首个三节卷面：一、填空题（10 空，sec:0 的 6 段 big）→ 二、选择题（5 题 × 2 分，A/B/C/D，
// 二-3/二-5 的四个选项是四联图）→ 三～十二（第三节无名，不出标题）。两节卷面里选择题组是排在
// 第一节标题之下的，这里钉死三节版式的落位顺序、分值与图件。
await step('试卷页2003：三节版式（填空→二、选择题→大题）+ 题干表格 + 四联图选项', async () => {
  const w = await openPage('/paper/2003', 'paper03')
  const p = (w.BUPT801 && w.BUPT801.papers && w.BUPT801.papers['2003']) || null
  if (!p) throw new Error('没有 2003 试卷数据')
  if ((p.sections || []).length !== 3) throw new Error('2003 sections 数 ' + p.sections.length + '（应 3）')
  const data = p.questions
  const choice = data.filter((q) => q.type === 'choice')
  const big0 = data.filter((q) => q.type === 'big' && q.sec === 0)
  const big1 = data.filter((q) => q.type === 'big' && q.sec !== 0)
  if (choice.length !== 5 || choice.reduce((s, q) => s + (q.score || 0), 0) !== 10) throw new Error('选择题数/分值不对：' + choice.length)
  if (big0.length !== 6 || big0.reduce((s, q) => s + q.score, 0) !== 10) throw new Error('填空题段数/分值不对：' + big0.length)
  if (big1.length !== 10 || big1.reduce((s, q) => s + q.score, 0) !== 130) throw new Error('大题数/分值不对：' + big1.length)
  const d = w.document
  const secTitles = [...d.querySelectorAll('.sec-title')].map((el) => el.textContent || '')
  // 第三节无名：卷面只有「一、填空题」「二、选择题」两个节标题
  if (secTitles.length !== 2) throw new Error('三节卷面应出 2 个节标题（第三节无名），实际 ' + secTitles.length + '：' + secTitles.join(' / '))
  if (!secTitles[0].includes('填空题') || !secTitles[0].includes('每空1分')) throw new Error('第一节标题不对：' + secTitles[0])
  if (!secTitles[1].includes('二、选择题') || !secTitles[1].includes('每空2分，共10分')) throw new Error('第二节标题不对：' + secTitles[1])
  // DOM 顺序：6 道填空小题 → 「二、选择题」标题 → 5 个选择题组 → 第三题…
  const sec1 = d.getElementById('sec-1')
  if (!sec1) throw new Error('没有 #sec-1（二、选择题）标题')
  const after = (a, b) => !!(a.compareDocumentPosition(b) & 4) // Node.DOCUMENT_POSITION_FOLLOWING：b 在 a 之后
  const bigqs = [...d.querySelectorAll('.bigq')]
  if (bigqs.length !== 16) throw new Error('大题块数 ' + bigqs.length + '（应 16）')
  big0.forEach((q, i) => { if (after(sec1, bigqs[i])) throw new Error('填空小题 ' + (i + 1) + ' 排到了「二、选择题」之后') })
  const groups = [...d.querySelectorAll('.qgroup')]
  if (groups.length !== 5) throw new Error('选择题组数 ' + groups.length + '（应 5）')
  groups.forEach((g, i) => { if (!after(sec1, g)) throw new Error('选择题组 ' + (i + 1) + ' 不在「二、选择题」标题之下') })
  if (!after(groups[4], bigqs[6])) throw new Error('第三题没有排在选择题组之后')
  const qn = groups.map((g) => ((g.querySelector('.qnr') || {}).textContent || '').trim())
  if (qn.join('') !== '1．2．3．4．5．') throw new Error('选择题题号不对：' + qn.join(' '))
  const q3 = d.getElementById('q-三')
  if (!q3 || !(((q3.querySelector('.qnum') || {}).textContent || '').trim().startsWith('第三题'))) throw new Error('没有「第三题」块（第三节无名时大题直接编号）')
  // 二-3 / 二-5：四联图挂在题干与选项表之间，选项文字是「图 A」~「图 D」
  ;[[2, 3], [4, 5]].forEach(([gi, no]) => {
    const g = groups[gi]
    if (!g.querySelector('.figblock svg')) throw new Error('二-' + no + ' 没渲染四联图选项')
    const cells = [...g.querySelectorAll('.opt-table td')].map((td) => td.textContent.replace(/\s+/g, ''))
    if (cells.join('|') !== '(A)图A|(B)图B|(C)图C|(D)图D') throw new Error('二-' + no + ' 选项不是「图 A」~「图 D」：' + cells.join('|'))
  })
  // 三 题干里的编码规则表渲染成真表格
  const md = d.querySelectorAll('table.md-table').length
  if (md < 1) throw new Error('三 题干里的表格没渲染成 .md-table')
  // 题图 7 张（二-3/二-5/四/七/八/九/十一）在题干位，解析内联图 6 张在 .ans 里
  const stemFigs = [...d.querySelectorAll('.figblock svg')].filter((s) => !s.closest('.ans')).length
  if (stemFigs !== 7) throw new Error('题干位题图 ' + stemFigs + ' 张（应 7）')
  const ansFigs = [...d.querySelectorAll('.ans .figblock svg')].length
  if (ansFigs !== 6) throw new Error('解析内联图 ' + ansFigs + ' 张（应 6）')
  // 目录：一、填空题 → 填空小题 → 二、选择题 → 第三题…（锚点都能找到）
  const tocLabels = [...d.querySelectorAll('.toc a')].map((a) => a.textContent.replace(/\s+/g, ''))
  const i1 = tocLabels.findIndex((t) => t.startsWith('一、填空题'))
  const iSub = tocLabels.findIndex((t) => t.startsWith('第1小题'))
  const i2 = tocLabels.findIndex((t) => t.startsWith('二、选择题'))
  const i3 = tocLabels.findIndex((t) => t.startsWith('第三题'))
  if (!(i1 >= 0 && i1 < iSub && iSub < i2 && i2 < i3)) throw new Error('目录顺序不对：' + tocLabels.slice(0, 12).join(' / '))
  const kx = d.querySelectorAll('.katex-error').length
  if (kx) throw new Error('katex-error ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2003：图选项选择题（二-3）四联图 + 「图 A~D」选项 → 选 A 查看解析判对', async () => {
  const w = await openPage('/practice?y=2003&type=choice&id=2003-3', 'prac03c')
  const d = w.document
  if (!d.querySelector('.qcard')) throw new Error('没有题卡')
  if (!d.querySelector('.qcard .figblock svg')) throw new Error('二-3 题卡没渲染四联图选项')
  const cells = [...d.querySelectorAll('.qcard .opt-table td[data-k]')].map((td) => td.textContent.replace(/\s+/g, ''))
  if (cells.join('|') !== '(A)图A|(B)图B|(C)图C|(D)图D') throw new Error('选项应为「图 A」~「图 D」：' + cells.join('|'))
  click(w, d.querySelector('.qcard .opt-table td[data-k="A"]'))
  await sleep(160)
  const b = btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!d.querySelector('.qcard .ans')) throw new Error('没有渲染解析块 .ans')
  if (!d.querySelector('.qcard .opt-table td.sel-right')) {
    const tds = [...d.querySelectorAll('.qcard .opt-table td[data-k]')].map((td) => td.getAttribute('data-k') + ':' + (td.className || '-')).join(' ')
    throw new Error('选 A 查看解析后没有标出正确项（二-3 答案 A）；选项格状态：' + tds)
  }
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2003：大题（四）显示解析 → 两张功率谱配图内联渲染 → 自评', async () => {
  const w = await openPage('/practice?y=2003&type=big&id=2003-四', 'prac03')
  const b = btnByText(w, '显示解析') || btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「显示/查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  // 四 解析配 q4psdn / q4psdy 两张 SVG 答案图（[[fig:]] 原位插入）
  const figs = w.document.querySelectorAll('.ans .figblock svg').length
  if (figs !== 2) throw new Error('解析内联图 ' + figs + ' 张（应 2）')
  if (w.document.body.textContent.includes('[[fig:')) throw new Error('页面上漏出 [[fig:…]] 占位')
  const judge = btnByText(w, '会')
  if (!judge) throw new Error('大题自评按钮（会/模糊/不会）没出现')
  click(w, judge)
  await sleep(120)
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

// 2006 与 2008 同构：第一节是「选择填空题」（16 空 sec:0 big 建模，26 项选项池 (a)~(z)），
// 九 的小问编号是「1、2、3、」（sub-grp 一级标题），题图与解析图全为矢量重绘 SVG。
await step('试卷页2006：填空分节 + 选项池表格 + SVG 题图全部渲染', async () => {
  const w = await openPage('/paper/2006', 'paper06')
  const data = (w.BUPT801 && w.BUPT801.papers && w.BUPT801.papers['2006'].questions) || []
  const big0 = data.filter((q) => q.type === 'big' && q.sec === 0)
  if (big0.length !== 8) throw new Error('选择填空（sec:0）段数 ' + big0.length + '（应 8）')
  const blankSum = big0.reduce((s, q) => s + q.score, 0)
  if (blankSum !== 16) throw new Error('选择填空分值合计 ' + blankSum + '（应 16）')
  const secTitles = [...w.document.querySelectorAll('.sec-title')].map((el) => el.textContent || '')
  if (!secTitles.some((s) => s.includes('选择填空'))) throw new Error('第一节标题不是选择填空题：' + secTitles[0])
  // 一-01 题干开头的选项池表格（26 项 (a)~(z)）必须渲染成真表格
  const poolTable = w.document.querySelector('.sec-pool .md-table')
  if (!poolTable) throw new Error('一-01 题干里的选项池表格没渲染成 .md-table')
  const poolRows = poolTable.querySelectorAll('tbody tr').length
  if (poolRows < 7) throw new Error('选项池表格行数 ' + poolRows + '（应 7）')
  // 4 张卷面题图（二/五/十/十二）走 SVG 外壳
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 4) throw new Error('试卷页题图只有 ' + figs + ' 张（应 4）')
  // 九 的小问编号「1、2、3、」渲染成 sub-grp 一级标题
  const q9 = w.document.querySelector('#q-九')
  if (!q9) throw new Error('试卷页没有九题块')
  const grps = [...q9.querySelectorAll('.sub-grp')].map((el) => el.textContent || '')
  if (grps.length !== 3) throw new Error('九题 1、2、3、 组标题数 ' + grps.length + '（应 3）')
  const kx = w.document.querySelectorAll('.katex-error').length
  if (kx) throw new Error('katex-error ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2006：大题（十 DSSS）显示解析 → 配图 → 自评', async () => {
  const w = await openPage('/practice?y=2006&type=big&id=2006-十', 'prac06')
  const b = btnByText(w, '显示解析') || btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「显示/查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  // 十 解析配 a10lfsr 一张 SVG 答案图
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 1) throw new Error('解析配图只有 ' + figs + ' 张（应 ≥1）')
  const judge = btnByText(w, '会')
  if (!judge) throw new Error('大题自评按钮（会/模糊/不会）没出现')
  click(w, judge)
  await sleep(120)
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

// 1997 是最老年份：全卷 7 道大题（无选择填空节），题图全部为矢量重绘 SVG。
await step('试卷页1997：大题分节 + SVG 题图全部渲染', async () => {
  const w = await openPage('/paper/1997', 'paper97')
  const data = (w.BUPT801 && w.BUPT801.papers && w.BUPT801.papers['1997'].questions) || []
  if (data.length !== 7) throw new Error('1997 题数 ' + data.length + '（应 7）')
  const sum = data.reduce((s, q) => s + (q.score || 0), 0)
  if (sum !== 100) throw new Error('1997 分值合计 ' + sum + '（应 100）')
  const secTitles = [...w.document.querySelectorAll('.sec-title')].map((el) => el.textContent || '')
  if (!secTitles.some((s) => s.includes('计算与分析'))) throw new Error('第一节标题不是计算与分析题：' + secTitles[0])
  // 6 张卷面题图（一/二/三/四/五/七）走 SVG 外壳
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 6) throw new Error('试卷页题图只有 ' + figs + ' 张（应 6）')
  const kx = w.document.querySelectorAll('.katex-error').length
  if (kx) throw new Error('katex-error ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页1997：大题（五 OOK）显示解析 → 配图 → 自评', async () => {
  const w = await openPage('/practice?y=1997&type=big&id=1997-五', 'prac97')
  const b = btnByText(w, '显示解析') || btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「显示/查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  // 五 解析在 (1) 原位插 q5ht（匹配滤波波形）SVG 答案图
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 1) throw new Error('解析配图只有 ' + figs + ' 张（应 ≥1）')
  const judge = btnByText(w, '会')
  if (!judge) throw new Error('大题自评按钮（会/模糊/不会）没出现')
  click(w, judge)
  await sleep(120)
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

// 2002：两节卷面——一 填空题（14 空，sec:0 的 9 段 big）+ 二～九（8 道大题，86 分）= 100 分，无选择题；
// 题图 3 张 + 解析配图 6 张全部为矢量重绘 SVG。
await step('试卷页2002：两节版式（填空题 + 计算与分析题）+ 9 张 SVG 全部渲染', async () => {  const w = await openPage('/paper/2002', 'paper02')
  const p = (w.BUPT801 && w.BUPT801.papers && w.BUPT801.papers['2002']) || null
  if (!p) throw new Error('没有 2002 试卷数据')
  const data = p.questions
  if (data.length !== 17) throw new Error('2002 题数 ' + data.length + '（应 17）')
  const sum = data.reduce((s, q) => s + (q.score || 0), 0)
  if (sum !== 100) throw new Error('2002 分值合计 ' + sum + '（应 100）')
  const blanks = data.filter((q) => q.sec === 0).reduce((s, q) => s + (q.score || 0), 0)
  if (blanks !== 14) throw new Error('2002 填空空数 ' + blanks + '（应 14）')
  const secTitles = [...w.document.querySelectorAll('.sec-title')].map((el) => el.textContent || '')
  if (secTitles.length !== 2) throw new Error('2002 节标题 ' + secTitles.length + ' 个（应 2）：' + secTitles.join(' | '))
  // 试卷页连同解析一起渲染：题图 3 张 + 解析配图 6 张 = 9 张 SVG
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 9) throw new Error('试卷页图件 ' + figs + ' 张（应 9：题图 3 + 解析图 6）')
  const kx = w.document.querySelectorAll('.katex-error').length
  if (kx) throw new Error('katex-error ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2002：大题（八 QPSK 收发）显示解析 → 三张配图原位内联 → 自评', async () => {
  const w = await openPage('/practice?y=2002&type=big&id=2002-八', 'prac02')
  const b = btnByText(w, '显示解析') || btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「显示/查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  // 八 解析原位插入 q8tx（发送框图）、q8psd（各点功率谱）、q8rx（接收框图）三张 SVG
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs !== 3) throw new Error('解析配图 ' + figs + ' 张（应 3）')
  const kx = w.document.querySelectorAll('.katex-error').length
  if (kx) throw new Error('katex-error ' + kx + ' 处')
  const judge = btnByText(w, '会')
  if (!judge) throw new Error('大题自评按钮（会/模糊/不会）没出现')
  click(w, judge)
  await sleep(120)
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2002：填空小题（一-05 奈奎斯特速率）解析公式渲染', async () => {
  const w = await openPage('/practice?y=2002&type=big&id=2002-一-05', 'prac02f')
  const b = btnByText(w, '显示解析') || btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「显示/查看解析」按钮')
  click(w, b)
  await sleep(240)
  const kx = w.document.querySelectorAll('.katex').length
  if (kx < 6) throw new Error('解析区公式只有 ' + kx + ' 处')
  if (w.document.querySelectorAll('.katex-error').length) throw new Error('填空解析有 katex-error')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2012：选选项 → 查看解析', async () => {
  // 2012 第 1 空（随参信道）解析是纯文字，用默认首题断言 katex 会误报；
  // 指到第 3 空（m 序列，题干与解析都含公式）才验得到公式渲染。
  const w = await openPage('/practice?y=2012&type=choice&id=2012-3', 'prac12')
  const opt = w.document.querySelector('td[data-k]')
  if (!opt) throw new Error('找不到选项单元格 td[data-k]')
  click(w, opt)
  await sleep(120)
  const b = btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  const kx = w.document.querySelectorAll('.katex').length
  if (kx < 3) throw new Error('解析区公式只有 ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

// 2012 首次入库时组干写成 __(01)__ 占位，boldBlanks 只认全角（n），
// 结果页面把占位符原样印出来、空号既不显眼也与选项表对不上。这里钉死这条。
await step('试卷页2012：选择题组干的空号必须是加粗的（n）', async () => {
  const w = await openPage('/paper/2012', 'paper12blank')
  // 试卷页每组组干只渲染一次（练习页才按空重复），故加粗空号总数应正好等于空数
  const lines = [...w.document.querySelectorAll('.qline.qn')]
  if (!lines.length) throw new Error('试卷页没有选择题组干（.qline.qn）')
  const raw = lines.filter((el) => el.innerHTML.includes('__('))
  if (raw.length) throw new Error(raw.length + ' 段组干残留 __(n)__ 占位符')
  const got = [...new Set([...w.document.querySelectorAll('.qline.qn strong.blank')].map((el) => Number(el.textContent)))]
    .sort((a, b) => a - b)
  const want = w.BUPT801.papers['2012'].questions.filter((q) => q.type === 'choice').length
  const lack = []
  for (let i = 1; i <= want; i++) if (!got.includes(i)) lack.push(i)
  if (lack.length) throw new Error('组干里缺这些空号的加粗标记：' + lack.join('、'))
  w.close()
})

await step('试卷页2016：大题小问逐行渲染（subs 与题干分离）', async () => {
  const w = await openPage('/paper/2016', 'paper16')
  const data = (w.BUPT801 && w.BUPT801.papers && w.BUPT801.papers['2016'].questions) || []
  const bigs = data.filter((q) => q.type === 'big')
  if (bigs.length !== 11) throw new Error('数据里大题数 ' + bigs.length + '（应 11）')
  const noSubs = bigs.filter((q) => !q.subs || !q.subs.length)
  if (noSubs.length) throw new Error('缺 subs：' + noSubs.map((q) => q.num).join('、'))
  // 题干里不该再残留「(1)」这类编号小问（历史 bug：小问全挤进 stem 排成一段）
  const dirty = bigs.filter((q) => /[(（]\s*1\s*[)）]/.test(q.stem))
  if (dirty.length) throw new Error('stem 里仍有编号小问：' + dirty.map((q) => q.num).join('、'))
  const boxes = [...w.document.querySelectorAll('.bigq > .subs')]
  if (boxes.length !== 11) throw new Error('.subs 容器 ' + boxes.length + ' 个（应 11）')
  const want = bigs.map((q) => q.subs.length)
  const got = boxes.map((el) => el.children.length)
  if (got.join(',') !== want.join(',')) throw new Error('小问行数不符：DOM ' + got.join(',') + ' vs 数据 ' + want.join(','))
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

// 选择题节标题的「每空 X 分」必须读 sections[0].perBlank，不能写死 1 分。
// 2017 是 36 空 × 1.5 分 = 54 分，写死会显示成「每题1分，共54分」，自相矛盾。
await step('试卷页2017：选择题节标题按 perBlank 报分值', async () => {
  const w = await openPage('/paper/2017', 'paper17')
  const c0 = w.BUPT801.papers['2017'].sections[0]
  const per = c0.perBlank || 1
  if (per !== 1.5) throw new Error('2017 的 perBlank 应为 1.5，实际 ' + per)
  const el = w.document.querySelector('.sec-title#sec-choice')
  if (!el) throw new Error('没渲染出 .sec-title#sec-choice')
  const title = (el.textContent || '').replace(/\s+/g, '')
  if (!title.includes('每空' + per + '分')) throw new Error('节标题「' + title + '」没按「每空' + per + '分」报')
  if (title.includes('每题')) throw new Error('节标题仍以「题」为单位（2019/2021/2022/2024 存在题≠空）：' + title)
  if (!title.includes('共' + c0.score + '分')) throw new Error('节标题总分与 sections[0].score 不符：' + title)
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

const setInput = (w, el, v) => {
  el.value = v
  el.dispatchEvent(new w.Event('input', { bubbles: true }))
}


// 键盘事件必须发到真正监听它的对象上：
//   ⌘K / Ctrl+K  → App 绑在 window 上
//   Enter/↑↓     → 面板输入框上的 @keydown
//   Esc          → 面板打开时临时绑在 document 上
const keyOn = (target, w, k, opts = {}) =>
  target.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...opts }))

await step('全站搜索：Ctrl+K 打开 → 输入关键词 → 回车跳转', async () => {
  const w = await openPage('/', 'cmdk')
  keyOn(w, w, 'k', { ctrlKey: true })
  await sleep(180)
  const box = w.document.querySelector('.cmdk input')
  if (!box) throw new Error('Ctrl+K 未打开搜索面板')
  setInput(w, box, 'HDB3')
  await sleep(240)
  const rows = w.document.querySelectorAll('.cmdk-row')
  if (!rows.length) throw new Error('搜「HDB3」零结果')
  if (!w.document.querySelector('.cmdk-title mark, .cmdk-snip mark')) throw new Error('命中关键词没有高亮')
  keyOn(box, w, 'Enter')
  await sleep(300)
  if (!/\/(paper|practice|figures)/.test(w.location.pathname)) {
    throw new Error('回车后未跳转到题目页，pathname=' + w.location.pathname)
  }
  if (!w.location.search) throw new Error('跳转没有带上题目定位参数：' + w.location.href)
  if (w.document.querySelector('.cmdk-mask')) throw new Error('跳转后面板未关闭')
  if (!w.document.querySelector('.qcard, .bigq')) {
    throw new Error('跳过去了但没渲染出题目卡片，pathname=' + w.location.pathname)
  }
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('全站搜索：↑↓ 移动选中项 + Esc 关闭', async () => {
  const w = await openPage('/', 'cmdk2')
  keyOn(w, w, 'k', { metaKey: true })
  await sleep(180)
  const box = w.document.querySelector('.cmdk input')
  if (!box) throw new Error('⌘K 未打开面板')
  if (!w.document.querySelectorAll('.cmdk-row').length) throw new Error('空态没有快捷入口')
  setInput(w, box, '卷积码')
  await sleep(240)
  const rows = [...w.document.querySelectorAll('.cmdk-row')]
  if (rows.length < 2) throw new Error('搜「卷积码」结果不足 2 条，无法测方向键')
  if (!rows[0].classList.contains('on')) throw new Error('默认未选中第 1 条')
  keyOn(box, w, 'ArrowDown')
  await sleep(120)
  if (!rows[1].classList.contains('on')) throw new Error('ArrowDown 未把选中项下移')
  keyOn(box, w, 'ArrowUp')
  await sleep(120)
  if (!rows[0].classList.contains('on')) throw new Error('ArrowUp 未把选中项上移')
  keyOn(w.document, w, 'Escape')
  await sleep(180)
  if (w.document.querySelector('.cmdk')) throw new Error('Esc 未关闭面板')
  w.close()
})

await step('复习页：重排今日队列 → 出现题卡 → 评分推进', async () => {
  const w = await openPage('/review?seed=1', 'review')
  const d = w.document
  const btn = [...d.querySelectorAll('button')].find((b) => (b.textContent || '').includes('重排今日队列'))
  if (!btn) throw new Error('找不到「重排今日队列」按钮')
  click(w, btn)
  await sleep(260)
  const card = d.querySelector('.qcard')
  if (!card) throw new Error('重排后仍未出现题卡 .qcard')
  const grades = [...d.querySelectorAll('.grade-btn, .grade button, .rv-grade button')]
  if (grades.length) {
    click(w, grades[grades.length - 1])
    await sleep(200)
  }
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('编辑器：填入示例 → 预览出公式 → 复制 paper 片段', async () => {
  const w = await openPage('/editor', 'editor')
  const d = w.document
  const btn = [...d.querySelectorAll('button')].find((b) => (b.textContent || '').includes('填入示例'))
  if (!btn) throw new Error('找不到「填入示例」按钮')
  click(w, btn)
  await sleep(300)
  if (!d.querySelectorAll('.katex').length) throw new Error('预览区没有渲染公式')
  const cp = [...d.querySelectorAll('button')].find((b) => (b.textContent || '').includes('复制'))
  if (!cp) throw new Error('找不到「复制」按钮')
  click(w, cp)
  await sleep(180)
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('编辑器：切到综合题 → 切回 → 预览仍可用', async () => {
  const w = await openPage('/editor', 'editor2')
  const d = w.document
  const seg = [...d.querySelectorAll('.seg span')].find((s) => (s.textContent || '').includes('综合题'))
  if (!seg) throw new Error('找不到题型切换')
  click(w, seg)
  await sleep(220)
  if (!d.querySelector('.ed-blank')) throw new Error('切到综合题后没有出现分步表单')
  if (![...d.querySelectorAll('button')].some((b) => (b.textContent || '').includes('再加一步'))) {
    throw new Error('综合题模式没有「再加一步」按钮')
  }
  if (!d.querySelector('.ed-preview')) throw new Error('综合题模式没有预览区')
  const back = [...d.querySelectorAll('.seg span')].find((s) => (s.textContent || '').includes('选择题'))
  click(w, back)
  await sleep(220)
  if (!d.querySelector('.ed-opt')) throw new Error('切回选择题后没出现选项编辑区')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('统计页：导出备份 → 触发 JSON 下载', async () => {
  const w = await openPage('/stats', 'bak')
  const btn = [...w.document.querySelectorAll('button')].find(
    (b) => (b.textContent || '').includes('导出 JSON 文件')
  )
  if (!btn) throw new Error('统计页找不到「导出 JSON 文件」按钮')
  click(w, btn)
  await sleep(220)
  if (!w.__downloads.length) throw new Error('点击导出没有触发下载（downloads=0）')
  if (!/\.json$/.test(w.__downloads[0])) throw new Error('备份文件名不像 JSON：' + w.__downloads[0])
  w.close()
})

await step('统计页：粘贴备份文本 → 导入 → 记录数回来', async () => {
  const w = await openPage('/practice?y=2024', 'imp')
  // 先做两道题，让备份里有东西
  const opts = [...w.document.querySelectorAll('td[data-k]')]
  if (opts.length < 2) throw new Error('练习页选项不足')
  click(w, opts[0])
  await sleep(140)
  const raw = w.localStorage.getItem('bupt801-records-v1') || ''
  w.close()

  const w2 = await openPage('/stats', 'imp2')
  const ta = w2.document.querySelector('textarea[aria-label="备份 JSON 内容"]')
  if (!ta) throw new Error('统计页找不到备份文本框')
  const bak = JSON.stringify({
    v: 1,
    exportedAt: new Date().toISOString(),
    records: JSON.parse(raw || '{}'),
    notes: {},
    exams: [],
    plan: null
  })
  setInput(w2, ta, bak)
  await sleep(200)
  const imp = [...w2.document.querySelectorAll('button')].find(
    (b) => (b.textContent || '').trim() === '导入'
  )
  if (!imp) throw new Error('找不到「导入」按钮')
  if (imp.disabled) throw new Error('填入文本后「导入」按钮仍是禁用态')
  click(w2, imp)
  await sleep(300)
  const msg = (w2.document.body.textContent || '').replace(/\s+/g, ' ')
  if (/导入失败/.test(msg)) throw new Error('导入失败：' + msg.slice(0, 200))
  if (!/导入完成/.test(msg)) throw new Error('没有看到导入成功提示')
  if (!/记录 [1-9]/.test(msg)) throw new Error('导入的记录数是 0，备份数据没进去')
  if ((w2.__vueErrors || []).length) throw new Error('Vue 错误: ' + w2.__vueErrors[0])
  w2.close()
})

// 2021 七(2)：图靠 body 里的 `[[fig:q7enc]]` 内联，必须落在「编码器框图如下：」之后、
// 而不是被追加到整段 body 末尾。钉死这条，防止 mdBlocks 的 fig 块回退成「图总在段末」。
await step('试卷页2021：七(2) 编码器框图内联在「框图如下」之后', async () => {
  const w = await openPage('/paper/2021', 'figorder')
  const st = [...w.document.querySelectorAll('details.sol-step')]
    .find((d) => /卷积码编码器/.test(d.querySelector('summary')?.textContent || ''))
  if (!st) throw new Error('找不到七(2) 的解析步')
  const kids = [...st.querySelector('.step-body').children]
  const fi = kids.findIndex((k) => k.classList.contains('figblock'))
  if (fi < 0) throw new Error('该步没有图块')
  if (fi === kids.length - 1) throw new Error('图排在段末（[[fig:]] 没生效）')
  if (!/框图如下/.test(kids[fi - 1].textContent || '')) {
    throw new Error('图前一行不是「框图如下」：' + (kids[fi - 1].textContent || '').slice(0, 24))
  }
  const img = st.querySelector('.figblock svg image')
  if (!img) throw new Error('图块里没有 <image>（位图没内联进去）')
  // 注册表直接写外链：/data/images/<年>/[answer/]*.png（base64 内联与旧 assets 通道已随 SVG 退役）
  const href = img.getAttribute('xlink:href') || img.getAttribute('href') || ''
  const okHref = /^\/data\/images\/\d{4}\/(?:[^/]+\/)*[^/]+\.(png|jpe?g|webp|gif)$/i.test(href)
  if (!okHref) {
    throw new Error('图块的 href 不是 data-images 外链：' + href.slice(0, 48))
  }
  w.close()
})

// 练习页的综合题走 BigSol.vue（试卷页走 PaperView 自己那份 bigSol），两处都实现了
// `[[fig:key]]` 原位出图，模板写法还不一样（v-for 在 <template> 上 + v-if/v-else），
// 只测试卷页漏不到这个分支，所以这里再用 ?type=big 单独走一遍。
await step('练习页2021 综合题：BigSol 的 [[fig:]] 图原位渲染', async () => {
  // ?id= 是深链（PracticeView 的 deepId），直接落到七(2)，免得靠队列顺序碰运气
  const w = await openPage('/practice?y=2021&type=big&id=2021-%E4%B8%83', 'prac21big')
  const b = btnByText(w, '查看解析')
  if (!b) throw new Error('综合题卡没有「查看解析」按钮')
  click(w, b)
  await sleep(260)
  const st = [...w.document.querySelectorAll('details.sol-step')]
    .find((d) => /卷积码编码器/.test(d.querySelector('summary')?.textContent || ''))
  if (!st) throw new Error('BigSol 里找不到七(2) 的解析步')
  const kids = [...st.querySelector('.step-body').children]
  const fi = kids.findIndex((k) => k.classList.contains('figblock'))
  if (fi < 0) throw new Error('BigSol 的七(2) 没有图块')
  if (fi === kids.length - 1) throw new Error('BigSol 把图排在段末（[[fig:]] 没生效）')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

// 一个小问可以配多张图（第3小问 h(t) 波形 + 眼图），这时两张都写成正文里的 [[fig:]]：
// st.fig 一旦被内联顶掉就不会再在段末重复出图，所以「张数 + 顺序」要单独断言，
// 否则「少了一张」或「顺序颠倒」在页面上看不出来（页面照常、只是少一幅）。
await step('练习页2021 综合题：一题多图（题三(3) 两张、题三(4) 一张）', async () => {
  const w = await openPage('/practice?y=2021&type=big&id=2021-%E4%B8%89', 'prac21big2')
  const b = btnByText(w, '查看解析')
  if (!b) throw new Error('综合题卡没有「查看解析」按钮')
  click(w, b)
  await sleep(260)
  const steps = [...w.document.querySelectorAll('details.sol-step')]
  const eye = steps.filter((d) => /眼图/.test(d.querySelector('summary')?.textContent || ''))
  if (eye.length !== 2) throw new Error('题三应有 (3)(4) 两步讲眼图，实际 ' + eye.length)
  const hrefs = (el) => [...el.querySelectorAll('.figblock svg image')]
    .map((i) => i.getAttribute('xlink:href') || i.getAttribute('href') || '')
  const h3 = hrefs(eye[0])
  const h4 = hrefs(eye[1])
  if (h3.length !== 2) throw new Error('题三(3) 应有 2 张图（h(t) 波形 + 眼图），实际 ' + h3.length)
  if (!/q3ht/.test(h3[0]) || !/q3eye1/.test(h3[1])) throw new Error('题三(3) 图序不对：' + h3.join(' | '))
  if (h4.length !== 1 || !/q3eye2/.test(h4[0])) throw new Error('题三(4) 应只有 q3eye2，实际 ' + h4.join(' | '))
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

// 2001：单节全大题卷——十道大题（8/10/12/8/9/10/10/11/11/11 = 100 分），无选择填空；
// 题图 5 张 + 解析配图 6 张全部为矢量重绘 SVG。
await step('试卷页2001：单节版式（10 道大题 100 分）+ 5 张 SVG 题图全部渲染', async () => {
  const w = await openPage('/paper/2001', 'paper01')
  const p = (w.BUPT801 && w.BUPT801.papers && w.BUPT801.papers['2001']) || null
  if (!p) throw new Error('没有 2001 试卷数据')
  const data = p.questions || []
  if (data.length !== 10) throw new Error('2001 题数 ' + data.length + '（应 10）')
  const sum = data.reduce((s, q) => s + (q.score || 0), 0)
  if (sum !== 100) throw new Error('2001 分值合计 ' + sum + '（应 100）')
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 5) throw new Error('试卷页题图 ' + figs + ' 张（应 ≥5；页面同时挂着解析配图）')
  const kx = w.document.querySelectorAll('.katex-error').length
  if (kx) throw new Error('katex-error ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2001：大题（八 2FSK）显示解析 → 三张配图原位内联 → 自评', async () => {
  const w = await openPage('/practice?y=2001&type=big&id=2001-八', 'prac01')
  const b = btnByText(w, '显示解析') || btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「显示/查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 3) throw new Error('解析配图只有 ' + figs + ' 张（应 ≥3：功率谱 + 鉴频器 + 包络检波）')
  const judge = btnByText(w, '会')
  if (!judge) throw new Error('大题自评按钮（会/模糊/不会）没出现')
  click(w, judge)
  await sleep(120)
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

// 2000：单节卷——一 问答题（5 小题 10 分，带 5 个「n、」小问）+ 二～十（每题 10 分）= 100 分；
// 题图 6 张（九 的 (a)(b) 纵向合成一张）+ 解析配图 1 张全部为矢量重绘 SVG。
await step('试卷页2000：单节版式（问答 5 小问 + 9 道大题 100 分）+ 6 张 SVG 题图全部渲染', async () => {
  const w = await openPage('/paper/2000', 'paper00')
  const p = (w.BUPT801 && w.BUPT801.papers && w.BUPT801.papers['2000']) || null
  if (!p) throw new Error('没有 2000 试卷数据')
  const data = p.questions || []
  if (data.length !== 10) throw new Error('2000 题数 ' + data.length + '（应 10）')
  const sum = data.reduce((s, q) => s + (q.score || 0), 0)
  if (sum !== 100) throw new Error('2000 分值合计 ' + sum + '（应 100）')
  if ((data[0].subs || []).length !== 5) throw new Error('2000 第一题小问数 ' + (data[0].subs || []).length + '（应 5）')
  const grp = w.document.querySelectorAll('.sub-grp').length
  if (grp < 5) throw new Error('2000 第一题「1、~5、」小问行（.sub-grp）只有 ' + grp + ' 行（应 ≥5）')
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 6) throw new Error('试卷页题图 ' + figs + ' 张（应 ≥6；页面同时挂着解析配图）')
  const kx = w.document.querySelectorAll('.katex-error').length
  if (kx) throw new Error('katex-error ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页2000：大题（四 预编码双二进制）显示解析 → 表格渲染 → 自评；(二) 均衡器配图', async () => {
  const w = await openPage('/practice?y=2000&type=big&id=2000-四', 'prac00')
  const b = btnByText(w, '显示解析') || btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「显示/查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  const rows = w.document.querySelectorAll('.ans table tr').length
  if (rows < 6) throw new Error('四 解析的序列表格只有 ' + rows + ' 行（应 ≥6：表头 + x/a/a′/b/c 五行）')
  const judge = btnByText(w, '会')
  if (!judge) throw new Error('大题自评按钮（会/模糊/不会）没出现')
  click(w, judge)
  await sleep(120)
  w.close()
  const w2 = await openPage('/practice?y=2000&type=big&id=2000-二', 'prac00b')
  const b2 = btnByText(w2, '显示解析') || btnByText(w2, '查看解析')
  if (!b2) throw new Error('找不到「显示/查看解析」按钮（二）')
  click(w2, b2)
  await sleep(240)
  const figs = w2.document.querySelectorAll('.figblock svg').length
  if (figs < 1) throw new Error('二 解析配图只有 ' + figs + ' 张（应 ≥1：均衡器框图 a2eq）')
  if ((w2.__vueErrors || []).length) throw new Error('Vue 错误: ' + w2.__vueErrors[0])
  w2.close()
})

// 1999：单节卷——11 道大题（原卷所印分值合计 111 分，照原卷录入）；题图 5 张 + 解析配图 1 张（九 各点功率谱）
// 全部为矢量重绘 SVG。
await step('试卷页1999：单节版式（11 道大题 111 分）+ 5 张 SVG 题图全部渲染', async () => {
  const w = await openPage('/paper/1999', 'paper99')
  const p = (w.BUPT801 && w.BUPT801.papers && w.BUPT801.papers['1999']) || null
  if (!p) throw new Error('没有 1999 试卷数据')
  const data = p.questions || []
  if (data.length !== 11) throw new Error('1999 题数 ' + data.length + '（应 11）')
  const sum = data.reduce((s, q) => s + (q.score || 0), 0)
  if (sum !== 111) throw new Error('1999 分值合计 ' + sum + '（应 111）')
  if ((data[5].subs || []).length !== 4) throw new Error('1999 第六题小问数 ' + (data[5].subs || []).length + '（应 4）')
  if ((data[10].subs || []).length !== 5) throw new Error('1999 第十一题小问数 ' + (data[10].subs || []).length + '（应 5）')
  const subs = w.document.querySelectorAll('.sub-row').length
  if (subs < 17) throw new Error('1999 小问行（.sub-row）只有 ' + subs + ' 行（应 ≥17）')
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 5) throw new Error('试卷页题图 ' + figs + ' 张（应 ≥5）')
  const kx = w.document.querySelectorAll('.katex-error').length
  if (kx) throw new Error('katex-error ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页1999：大题（九 QPSK 各点功率谱）显示解析 → 解析配图 → 自评', async () => {
  const w = await openPage('/practice?y=1999&type=big&id=1999-九', 'prac99')
  const b = btnByText(w, '显示解析') || btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「显示/查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 1) throw new Error('九 解析配图只有 ' + figs + ' 张（应 ≥1：各点功率谱 a9spec）')
  const kx = w.document.querySelectorAll('.katex-error').length
  if (kx) throw new Error('katex-error ' + kx + ' 处')
  const judge = btnByText(w, '会')
  if (!judge) throw new Error('大题自评按钮（会/模糊/不会）没出现')
  click(w, judge)
  await sleep(120)
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

// 1998：两节卷——一 填空题（12 小题 29 空，原卷标共 32 分、未标每空分值 → sections.blank.perBlank 显式 0，
// 标题只出「共 32 分」）+ 二～七（12/12/12/12/12/8）= 100 分；题图 3 张 + 解析配图 5 张全部为矢量重绘 SVG。
await step('试卷页1998：两节版式（填空 12 小题标题不带「每空」+ 6 道大题 100 分）+ 3 张 SVG 题图全部渲染', async () => {
  const w = await openPage('/paper/1998', 'paper98')
  const p = (w.BUPT801 && w.BUPT801.papers && w.BUPT801.papers['1998']) || null
  if (!p) throw new Error('没有 1998 试卷数据')
  const data = p.questions || []
  if (data.length !== 18) throw new Error('1998 题数 ' + data.length + '（应 18：12 小题 + 6 大题）')
  const sum = data.reduce((s, q) => s + (q.score || 0), 0)
  if (sum !== 100) throw new Error('1998 分值合计 ' + sum + '（应 100）')
  const title = [...w.document.querySelectorAll('.sec-title')].map((e) => e.textContent).join(' | ')
  if (!/填空题（共32分）/.test(title) || /每空/.test(title)) throw new Error('填空节标题应为「一、填空题（共32分）」且不含「每空」: ' + title)
  const sub = w.document.querySelectorAll('.bigq.subq').length
  if (sub !== 12) throw new Error('1998 填空小题行（.bigq.subq）只有 ' + sub + ' 行（应 12）')
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 3) throw new Error('试卷页题图 ' + figs + ' 张（应 ≥3）')
  const kx = w.document.querySelectorAll('.katex-error').length
  if (kx) throw new Error('katex-error ' + kx + ' 处')
  if ((w.__vueErrors || []).length) throw new Error('Vue 错误: ' + w.__vueErrors[0])
  w.close()
})

await step('练习页1998：大题（五 频谱搬移）显示解析 → 4 张解析配图 → 自评；(七) 抽样值表格', async () => {
  const w = await openPage('/practice?y=1998&type=big&id=1998-五', 'prac98')
  const b = btnByText(w, '显示解析') || btnByText(w, '查看解析')
  if (!b) throw new Error('找不到「显示/查看解析」按钮')
  click(w, b)
  await sleep(240)
  if (!w.document.querySelector('.ans')) throw new Error('没有渲染解析块 .ans')
  const figs = w.document.querySelectorAll('.figblock svg').length
  if (figs < 4) throw new Error('五 解析配图只有 ' + figs + ' 张（应 ≥4：S_B / S_C / Y(f) / 接收框图）')
  const judge = btnByText(w, '会')
  if (!judge) throw new Error('大题自评按钮（会/模糊/不会）没出现')
  click(w, judge)
  await sleep(120)
  w.close()
  const w2 = await openPage('/practice?y=1998&type=big&id=1998-七', 'prac98b')
  const b2 = btnByText(w2, '显示解析') || btnByText(w2, '查看解析')
  if (!b2) throw new Error('找不到「显示/查看解析」按钮（七）')
  click(w2, b2)
  await sleep(240)
  const rows = w2.document.querySelectorAll('.ans table tr').length
  if (rows !== 5) throw new Error('七 解析的抽样值表格只有 ' + rows + ' 行（应 5：表头 + 分隔 + 四种组合）')
  const kx = w2.document.querySelectorAll('.katex-error').length
  if (kx) throw new Error('katex-error ' + kx + ' 处')
  if ((w2.__vueErrors || []).length) throw new Error('Vue 错误: ' + w2.__vueErrors[0])
  w2.close()
})

const pad = (s, n) => String(s).padEnd(n, ' ')
console.log('\n页面冒烟（jsdom + dist）')
console.log(pad('路由', 18) + pad('文字量', 8) + pad('katex', 7) + pad('svg', 5) + pad('图块', 6) + '结论')
for (const r of report) {
  const ok = r.detail.length === 0
  const figCell = r.figNeed ? `${r.figCnt}/${r.figNeed}` : String(r.figCnt ?? '-')
  console.log(
    pad(r.route, 18) + pad(r.textLen ?? '-', 8) + pad(r.katexCnt ?? '-', 7) + pad(r.svgCnt ?? '-', 5) + pad(figCell, 6) + (ok ? '✓' : '✗ ' + r.detail.join('; '))
  )
}
console.log('\n交互：')
for (const [name, ok, msg] of inter) console.log('  ' + ok + ' ' + name + (msg ? ' — ' + msg : ''))
console.log(failed === 0 ? '\n结果: 全部通过' : '\n结果: ' + failed + ' 个页面有问题')
process.exit(failed === 0 ? 0 : 1)
