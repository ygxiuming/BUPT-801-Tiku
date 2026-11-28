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

function boldBlanks(s) {
  return M(s).replace(/（(\d+)）/g, '（<strong class="blank">$1</strong>）')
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
    `<div class="ans-concl">${M(q.exp.concl)}</div><div class="ans-opts">` +
    keys.map((k) => `<div class="opt-exp${k === q.answer ? ' right' : ''}"><b>(${k})</b>${M(q.exp.opts[k])}</div>`).join('') +
    `</div>${q.exp.note ? `<div class="ans-note"><b>提示：</b>${M(q.exp.note)}</div>` : ''}</div>`
}

function bigSol(year, q) {
  const steps = (q.sol.steps || []).map((st) =>
    `<details class="sol-step" open><summary>${M(st.q)}</summary><div class="step-body">` +
    (st.body || []).map((x) => `<div class="step-line">${M(x)}</div>`).join('') +
    (st.fig ? `<figure class="figblock">${figSvg(year, st.fig)}</figure>` : '') +
    (st.ans ? `<div class="step-ans">${M(st.ans)}</div>` : '') +
    `</div></details>`).join('')
  return `<div class="ans"><div class="ans-title">参考解析<span class="ans-meta">${chapterName(q)}</span></div>` +
    `<div class="ans-concl">${M(q.sol.intro)}</div>${steps}` +
    `<div class="sol-summary"><b>答案汇总：</b>${M(q.sol.summary)}</div>` +
    (q.sol.pitfalls ? `<div class="ans-note"><b>易错点：</b>${M(q.sol.pitfalls)}</div>` : '') +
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
  const stem = stemStr || boldBlanks(q.stem)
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
  const c0 = p.sections[0]
  const choice0 = p.questions.filter((q) => q.type === 'choice')
  // 单节卷面（1997：全卷大题）第一节不出现「每空」
  const soloBig = p.sections.length === 1 && !choice0.length && !p.questions.some((q) => q.type === 'big' && q.sec === 0)
  html += `<div class="sec-title">一、${c0.name}（${soloBig ? `共${c0.score}分` : `每空${c0.perBlank || 1}分，共${c0.score}分`}）</div>`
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
    html += `<div class="qgroup"><div class="qline">${boldBlanks(g.stem || '')}</div>`
    multi.forEach((o) => { html += optTable(o) })
    cluster.forEach((cq) => { html += choiceExp(cq) })
    html += `</div>`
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
        html += `<div class="sec-pool">${boldBlanks(pool.shared)}</div>`
        html += bigqHtml(year, big0[0], sn0.n, boldBlanks(pool.rest))
        poolHoisted = true
      }
    }
  }
  if (!poolHoisted) {
    big0.forEach((q) => { const sn = subNumOf(q.num); html += bigqHtml(year, q, sn ? sn.n : null) })
  } else {
    big0.slice(1).forEach((q) => { const sn = subNumOf(q.num); html += bigqHtml(year, q, sn ? sn.n : null) })
  }
  const s1 = p.sections[1]
  // 单节卷面（1997：全卷大题）没有第二节，大题直接跟在第一节标题之下
  if (s1) {
    // 大题分值不一定均匀（如2026第二题20分、其余15分），标题只报总分，明细交给 sections.intro
    html += `<div class="sec-title">二、${s1.name}（共${s1.score}分）</div>`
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
