// 打印/排版 HTML 构建：统一真题版式，服务端预渲染 KaTeX 公式与 SVG
const path = require('path')
const { B } = require('./print-html-data.js')
const { renderMathInString } = require('./tex.js')
const { buildInlineCss } = require('./inline-css.js')

// HTML 转义：公式里的裸 <（如 $0<r<1$）不转义会被浏览器当成标签吞掉
function esc(s) {
  if (s == null) return ''
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function M(s) { return renderMathInString(esc(s)) }

/* ---------- 与试卷页（app/src/lib/data.js）同一套轻量 Markdown ----------
   数据里只用到三种语法：行内 **粗体**、块级表格（连续 | a | b | 行，第二行 |---| 分隔）、
   解析正文里单独一行的 [[fig:key]]。此前打印页只做转义+公式——成对星号、表格竖线和
   [[fig:…]] 占位都原样漏在 PDF 里（2003 入库时补齐，同时修好此前各年）。 */
const MD_ROW = /^\s*\|(.+)\|\s*$/
const MD_SEP = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/
const FIG_LINE = /^\s*\[\[fig:([\w-]+)\]\]\s*$/
const isRow = (s) => typeof s === 'string' && MD_ROW.test(s)
const isSep = (s) => isRow(s) && MD_SEP.test(s)

// 先在整行上配对 **…**（全库公式内不含 **，同前端 inlineMd），再渲染公式
function inlineMd(s) { return renderMathInString(esc(s).replace(/\*\*((?:[^*]|\*(?!\*))*)\*\*/g, '<strong>$1</strong>')) }

function mdCells(line) {
  let s = line.trim()
  if (s.startsWith('|')) s = s.slice(1)
  if (s.endsWith('|')) s = s.slice(0, -1)
  return s.split('|').map((c) => c.trim())
}

function mdTable(head, rows) {
  const th = head.map((c) => '<th>' + inlineMd(c) + '</th>').join('')
  const tb = rows
    .map((r) => '<tr>' + head.map((_, k) => '<td>' + inlineMd(r[k] || '') + '</td>').join('') + '</tr>')
    .join('')
  return '<div class="md-table-wrap"><table class="md-table"><thead><tr>' + th + '</tr></thead><tbody>' + tb + '</tbody></table></div>'
}

// 表格判定（同前端 stemHtml/mdBlocks）：本行与下一行都是表格行、且下一行是分隔行 → 表格头
function tableAt(lines, i) {
  return isRow(lines[i]) && isRow(lines[i + 1]) && isSep(lines[i + 1])
}

// 逐行切块：非表格行交给 lineFn 后用 sep 拼回；表格块（连续 | a | b | 行）渲染成真表格
function mdLines(s, lineFn, sep) {
  const lines = String(s == null ? '' : s).split('\n')
  const out = []
  let buf = []
  const flush = () => {
    if (!buf.length) return
    out.push(buf.map(lineFn).join(sep))
    buf = []
  }
  for (let i = 0; i < lines.length; i++) {
    if (!tableAt(lines, i)) {
      buf.push(lines[i])
      continue
    }
    flush()
    const head = mdCells(lines[i])
    const rows = []
    i += 1
    while (i + 1 < lines.length && isRow(lines[i + 1])) {
      i += 1
      rows.push(mdCells(lines[i]))
    }
    out.push(mdTable(head, rows))
  }
  flush()
  return out.join('')
}

function boldBlanks(s) {
  return inlineMd(s).replace(/（(\d+)）/g, '（<strong class="blank">$1</strong>）')
}

// 单段文本（同前端 mdBlock）：段内 \n 变 <br>；写在一个元素里的多行表格也照样成表
function blk(s) { return mdLines(s, inlineMd, '<br>') }
// 题干 → HTML（同前端 stemHtml）：boldBlanks + 块级表格
function stemMd(s) { return mdLines(s, boldBlanks, '\n') }

// 解析正文 body 数组 → { html, hasFig }（同前端 mdBlocks）：单独一行 [[fig:key]] 原位出图
// （hasFig 时末尾的 st.fig 不再重复出图）；表格行逐元素分开写时合成一个 .step-table，
// 其余每个元素一个 .step-line（元素内部的多行表格由 blk 处理）
function stepBody(year, body) {
  const src = Array.isArray(body) ? body : [body]
  const out = []
  let hasFig = false
  for (let i = 0; i < src.length; i++) {
    const text = String(src[i] == null ? '' : src[i])
    const fm = text.match(FIG_LINE)
    if (fm) {
      hasFig = true
      out.push(`<figure class="figblock">${figSvg(year, fm[1])}</figure>`)
      continue
    }
    if (tableAt(src, i)) {
      const head = mdCells(src[i])
      const rows = []
      i += 2
      while (i < src.length && isRow(src[i])) {
        rows.push(mdCells(src[i]))
        i += 1
      }
      i -= 1
      out.push(`<div class="step-line step-table">${mdTable(head, rows)}</div>`)
      continue
    }
    out.push(`<div class="step-line">${blk(text)}</div>`)
  }
  return { html: out.join(''), hasFig }
}

function optTable(o) {
  const cells = ['A', 'B', 'C', 'D'].filter((k) => o[k] !== undefined)
    .map((k) => `<td><span class="optkey">(${k})</span>${M(o[k])}</td>`)
  let rows = ''
  for (let i = 0; i < cells.length; i += 2) rows += '<tr>' + cells[i] + (cells[i + 1] || '<td></td>') + '</tr>'
  return `<table class="opt-table"><tbody>${rows}</tbody></table>`
}

// 与 app/src/lib/render.js scopeIds 同一套处理：图件的 marker id 是按内容哈希起的名字，
// 一页里放了多张图就会撞 id，url(#a241) 会指向别的图的箭头。打印页同样要加前缀。
function scopeIds(s, prefix) {
  if (!s) return s
  const p = String(prefix || 'f')
  const ids = []
  const re = /\sid\s*=\s*["']([^"']+)["']/g
  let m
  while ((m = re.exec(s))) ids.push(m[1])
  if (!ids.length) return s
  for (const id of ids) {
    const esc = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const to = p + '-' + id
    s = s.replace(new RegExp('url\\(["\']?#' + esc + '["\']?\\)', 'g'), 'url(#' + to + ')')
    s = s.replace(new RegExp('(["\'])#' + esc + '\\1', 'g'), '$1#' + to + '$1')
  }
  return s.replace(/\sid\s*=\s*["']([^"']+)["']/g, (mm, id) => ' id="' + p + '-' + id + '"')
}

// 位图描述符 → svg 外壳（与 app/src/lib/render.js 的 figToSvg 同口径）：图库注册值一律是
// { src, w, h }（2026-11 起 SVG 重绘已退役），打印页里同样包成一张 <svg><image/></svg>。
// 外壳 viewBox 四边各留 18px；正文的显示宽夹取在前端做，打印版按固有比例出图。
function figToSvg(v, pad = 18) {
  if (!v) return ''
  if (typeof v !== 'object' || !v.src) return ''
  const w = Math.max(1, Math.round(+v.w || 1200))
  const h = Math.max(1, Math.round(+v.h || w * 0.6))
  const p = v.pad === undefined ? pad : Math.max(0, +v.pad)
  const src = String(v.src).replace(/&/g, '&amp;').replace(/'/g, '&#39;')
  return "<svg xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' " +
    "viewBox='0 0 " + (w + 2 * p) + ' ' + (h + 2 * p) + "' font-size='14'>" +
    "<image x='" + p + "' y='" + p + "' width='" + w + "' height='" + h + "' xlink:href='" + src + "'/></svg>"
}

// 同一张图可能在一页里出现多次（两个小问引用同一张配图），再叠上出现序号
const figSeq = {}
function figSvg(year, key) {
  const f = B.figures[String(year)]
  const s = figToSvg(f && f[key])
  const k = String(year) + '/' + key
  const n = (figSeq[k] = (figSeq[k] || 0) + 1)
  return scopeIds(s, 'f' + year + '-' + key + '-' + n)
}

function chapterName(q) {
  const ch = B.chapters.find((c) => c.id === q.chapter)
  return ch ? ch.name : ''
}

function choiceExp(q) {
  const keys = ['A', 'B', 'C', 'D'].filter((k) => q.exp.opts && q.exp.opts[k])
  return `<div class="ans"><div class="ans-title">答案：<span class="ans-letter">${q.answer}</span>` +
    `<span class="ans-meta">${chapterName(q)}</span></div>` +
    `<div class="ans-concl">${blk(q.exp.concl)}</div><div class="ans-opts">` +
    keys.map((k) => `<div class="opt-exp${k === q.answer ? ' right' : ''}"><b>(${k})</b>${blk(q.exp.opts[k])}</div>`).join('') +
    `</div>${q.exp.note ? `<div class="ans-note"><b>提示：</b>${blk(q.exp.note)}</div>` : ''}</div>`
}

function bigSol(year, q) {
  const steps = (q.sol.steps || []).map((st) => {
    // body 里单独一行 [[fig:key]] = 图插在这里（同前端 mdBlocks）；此时末尾的 st.fig 不再重复出图
    const body = stepBody(year, st.body)
    return `<details class="sol-step" open><summary>${M(st.q)}</summary><div class="step-body">` +
    body.html +
    (st.fig && !body.hasFig ? `<figure class="figblock">${figSvg(year, st.fig)}</figure>` : '') +
    (st.ans ? `<div class="step-ans">${blk(st.ans)}</div>` : '') +
    `</div></details>`
  }).join('')
  return `<div class="ans"><div class="ans-title">参考解析<span class="ans-meta">${chapterName(q)}</span></div>` +
    `<div class="ans-concl">${blk(q.sol.intro)}</div>${steps}` +
    `<div class="sol-summary"><b>答案汇总：</b>${blk(q.sol.summary)}</div>` +
    (q.sol.pitfalls ? `<div class="ans-note"><b>易错点：</b>${blk(Array.isArray(q.sol.pitfalls) ? q.sol.pitfalls.join('\n') : q.sol.pitfalls)}</div>` : '') +
    `</div>`
}

// 大题小题号「一-01」「三-1」→ { prefix, n }；与前端 data.js subNumOf 同口径
function subNumOf(num) {
  const m = String(num == null ? '' : num).match(/^([一二三四五六七八九十]+)-0*([0-9]+)\s*$/)
  return m ? { prefix: m[1], n: Number(m[2]) } : null
}

// 大题渲染：小题号题（2009~2014 一-xx/二-xx）按原卷小题号「1．（2分）」行内悬挂缩进；
// 普通大题「第二题（20分）」。与 PaperView 的 bigqOf 同口径。
function bigqHtml(year, q, n, stemStr) {
  const stem = stemStr || stemMd(q.stem)
  const head = n != null
    ? `<div class="qline qn"><span class="qnr">${n}．</span>（${q.score}分）${stem}</div>`
    : `<div class="qnum">第${q.num}题（${q.score}分）</div><div class="stem">${stem}</div>`
  return `<div class="bigq${n != null ? ' subq' : ''}">${head}` +
    (q.fig ? `<figure class="figblock">${figSvg(year, q.fig)}</figure>` : '') +
    (q.subs && q.subs.length ? `<div class="subs">${q.subs.map((s) => `<div>${boldBlanks(s)}</div>`).join('')}</div>` : '') +
    bigSol(year, q) + `</div>`
}

// 2009/2010 把全节共用的「选项池说明+表格」拼在 一-01 题干开头——卷面上它是大题说明，
// 不属于小题 1。在原始题干行上切分：首个 markdown 表格段之前的说明行 + 表格抬到节首，
// 小题 1 只取表格之后的正文。护栏：表格前后都要有文字、说明段里不许有空号（（1））。
function splitPoolStem(q) {
  const lines = String(q.stem || '').split('\n')
  let tStart = -1
  for (let i = 0; i < lines.length - 1; i++) {
    if (/^\s*\|/.test(lines[i]) && /^\s*\|[\s:|-]+\|?\s*$/.test(lines[i + 1])) { tStart = i; break }
  }
  if (tStart < 0) return null
  let tEnd = tStart + 1
  while (tEnd + 1 < lines.length && /^\s*\|/.test(lines[tEnd + 1])) tEnd++
  const before = lines.slice(0, tStart).join('\n').trim()
  const after = lines.slice(tEnd + 1).join('\n').trim()
  if (!before || !after) return null
  if (/（\s*\d+\s*）/.test(before)) return null
  return { shared: lines.slice(0, tEnd + 1).join('\n'), rest: after }
}

function buildBody(year, withAnswers) {
  const p = B.papers[String(year)]
  let html = ''
  // 选择题组与填空小题（q.sec=0 的 big）先各自攒成字串，落位由卷型决定（与 PaperView.bodyHtml 同步）：
  // 两节卷面按原顺序「选择组 → 填空小题」紧跟第一节标题；2003 式三节卷面则是
  // 「填空小题 → 二、选择题 标题 → 选择组」（见下方 three 分支）
  let choiceHtml = ''
  let big0Html = ''
  const c0 = p.sections[0]
  const choice0 = p.questions.filter((q) => q.type === 'choice')
  // 单节卷面（1997：全卷大题）第一节不出现「每空」
  const soloBig = p.sections.length === 1 && !choice0.length && !p.questions.some((q) => q.type === 'big' && q.sec === 0)
  // 2003 式三节卷面：一、填空题 → 二、选择题 → 第三节大题（第三节无名时不出标题）
  const three = p.sections.length >= 3
  // 与 PaperView 同口径：sections.blank.perBlank 显式写 0（1998，原卷未标每空分值）时标题只出「共 N 分」
  html += `<div class="sec-title">一、${c0.name}（${(soloBig || c0.perBlank === 0) ? `共${c0.score}分` : `每空${c0.perBlank || 1}分，共${c0.score}分`}）</div>`
  if (c0.intro) html += `<div class="sec-intro">${M(c0.intro)}</div>`
  const choice = choice0
  let i = 0
  while (i < choice.length) {
    const q = choice[i]
    const g = p.groups[q.group]
    const cluster = [q]
    let j = i + 1
    while (j < choice.length && choice[j].group === q.group) { cluster.push(choice[j]); j++ }
    // 选项表：2026 起 optionSets 显式声明多套；兼容 2025 的 options12/13/25/26 键与单套 options
    let multi = (g.optionSets || []).map((k) => g[k]).filter(Boolean)
    if (!multi.length) {
      multi = [g.options12, g.options13, g.options25, g.options26].filter(Boolean)
      if (!multi.length && g.options) multi = [g.options]
    }
    choiceHtml += `<div class="qgroup"><div class="qline">${stemMd(g.stem || '')}</div>`
    // 题上带 fig 的选择题（2003 二-3/二-5 四联图选项）：四联图挂在题干与选项表之间，选项文字写「图 A」～「图 D」
    const gfig = cluster.find((cq) => cq.fig)
    if (gfig) choiceHtml += `<figure class="figblock">${figSvg(year, gfig.fig)}</figure>`
    multi.forEach((o) => { choiceHtml += optTable(o) })
    cluster.forEach((cq) => { choiceHtml += choiceExp(cq) })
    choiceHtml += `</div>`
    i = j
  }
  // 2011 起第一节可以是真·填空题（无选项的 big 题，q.sec=0），渲染在第一节标题之下
  const bigAll = p.questions.filter((q) => q.type === 'big')
  const big0 = bigAll.filter((q) => q.sec === 0)
  const big = bigAll.filter((q) => q.sec !== 0)
  // 一-01 若拼着「共用选项池」说明+表格，抬到节首（不编号），小题 1 只取表格之后的正文
  let poolHoisted = false
  if (big0.length) {
    const sn0 = subNumOf(big0[0].num)
    if (sn0) {
      const pool = splitPoolStem(big0[0])
      if (pool) {
        big0Html += `<div class="sec-pool">${stemMd(pool.shared)}</div>`
        big0Html += bigqHtml(year, big0[0], sn0.n, stemMd(pool.rest))
        poolHoisted = true
      }
    }
  }
  if (!poolHoisted) {
    big0.forEach((q) => { const sn = subNumOf(q.num); big0Html += bigqHtml(year, q, sn ? sn.n : null) })
  } else {
    big0.slice(1).forEach((q) => { const sn = subNumOf(q.num); big0Html += bigqHtml(year, q, sn ? sn.n : null) })
  }
  if (!three) html += choiceHtml
  html += big0Html
  const s1 = three ? p.sections[2] : p.sections[1]
  if (three) {
    // 三节卷面的第二节是选择题（2003「二、选择题(每空2分，共10分)」），标题格式同第一节
    const c1 = p.sections[1]
    html += `<div class="sec-title">二、${c1.name}（每空${c1.perBlank || 1}分，共${c1.score}分）</div>`
    if (c1.intro) html += `<div class="sec-intro">${M(c1.intro)}</div>`
    html += choiceHtml
  }
  // 单节卷面（1997：全卷大题）没有第二节，大题直接跟在第一节标题之下；
  // 三节卷面的第三节无名时也不出标题（大题按原卷「三、四…」直接编号）
  if (s1 && !(three && !s1.name)) {
    // 大题分值不一定均匀（如2026第二题20分、其余15分），标题只报总分，明细交给 sections.intro
    html += `<div class="sec-title">${three ? '三' : '二'}、${s1.name}（共${s1.score}分）</div>`
    if (s1.intro) html += `<div class="sec-intro">${M(s1.intro)}</div>`
  }
  // 第二节大题按「连续同前缀小题」归组（判断题 二-01…二-10）：组前渲染
  // 「第二题（共 N 小题，每小题 X 分，共 Y 分）」组标题；普通大题（二、三…）单条成组
  const runs = []
  big.forEach((q) => {
    const sn = subNumOf(q.num)
    const last = runs[runs.length - 1]
    if (sn && last && last.prefix === sn.prefix) last.items.push({ q, n: sn.n })
    else runs.push(sn ? { prefix: sn.prefix, items: [{ q, n: sn.n }] } : { prefix: null, items: [{ q, n: null }] })
  })
  runs.forEach((run) => {
    if (run.prefix && run.items.length >= 2) {
      const total = run.items.reduce((s, it) => s + (it.q.score || 0), 0)
      const scores = [...new Set(run.items.map((it) => it.q.score))]
      const per = scores.length === 1 ? `，每小题 ${scores[0]} 分` : ''
      html += `<div class="qgroup-head">第${run.prefix}题（共 ${run.items.length} 小题${per}，共 ${total} 分）</div>`
    }
    run.items.forEach((it) => { html += bigqHtml(year, it.q, it.n) })
  })
  return html
}

function buildPrintHtml(year, withAnswers, baseUrl) {
  const p = B.papers[String(year)]
  const body = buildBody(year, withAnswers)
  // baseUrl：图件是 <image src="/data/images/…"> 绝对路径，puppeteer 的 setContent 以 about:blank
  // 为基准解析不了这种路径（整页 PDF 图全空），所以渲染 PDF 时传入服务端自己的 origin 作 <base>。
  const base = baseUrl ? `<base href="${baseUrl}">` : ''
  return `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8">
${base}
<title>${year}年${p.subject}真题${withAnswers ? '含解析' : ''}</title>
<style>${buildInlineCss()}</style>
</head><body class="${withAnswers ? 'with-ans' : 'no-ans'}">
<div class="paper-sheet">
  <div class="paper-head">
    <div class="t1">北京邮电大学</div>
    <div class="t2">${year} 年硕士研究生招生考试试题</div>
    <div class="t3">考试科目：${p.subject}</div>
  </div>
  <div class="paper-note">${M(p.note)}</div>
  ${body}
</div>
</body></html>`
}

module.exports = { buildPrintHtml, buildBody }
