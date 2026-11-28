// 知识点关系图工具：读 window.BUPT801.kpGraph（data/kpgraph.js，边集手写），
// 提供先修/后继查询、先修闭包、拓扑序学习路径，以及按做题记录聚合的「知识点掌握度」。
// 边数据里存知识点名（全库唯一，validate_data.js 保证），本模块统一换算成
// key = <章id>|<知识点名> —— 与刷题页 fPointPair、热力图 hit 键同一口径。
import { chapters, allQuestions } from './data.js'
import { rec } from './records.js'

const B = () => window.BUPT801

// 点名 → key（<章id>|<点名>）；chapters 静态，模块级缓存一次
let keyOfName = null
function keyOf(name) {
  if (!keyOfName) {
    keyOfName = new Map()
    ;(chapters() || []).forEach((c) => (c.points || []).forEach((p) => keyOfName.set(p, c.id + '|' + p)))
  }
  return keyOfName.get(name) || null
}

// kpGraph 边数组 → key 对数组（端点缺章时丢弃，正常数据不会发生）
function keyEdges(kind) {
  const g = (B() || {}).kpGraph || {}
  return (g[kind] || [])
    .map(([a, b]) => [keyOf(a), keyOf(b)])
    .filter(([a, b]) => a && b)
}

/* ---------- 图查询（key 口径） ---------- */

// 直接先修：学 key 前建议先掌握的点
export function prereqsOf(key) {
  return keyEdges('prereq').filter(([, b]) => b === key).map(([a]) => a)
}

// 直接后继：掌握 key 后解锁的点
export function unlocksOf(key) {
  return keyEdges('prereq').filter(([a]) => a === key).map(([, b]) => b)
}

// 关联点（无向）
export function relatedOf(key) {
  return keyEdges('related').flatMap(([a, b]) => (a === key ? [b] : b === key ? [a] : []))
}

// 先修闭包：key 的全部传递先修（不含自身）。环已被校验排除，放心递归。
export function prereqClosure(key) {
  const out = []
  const seen = new Set()
  const walk = (k) => {
    prereqsOf(k).forEach((p) => {
      if (seen.has(p)) return
      seen.add(p)
      out.push(p)
      walk(p)
    })
  }
  walk(key)
  return out
}

// 拓扑序（Kahn）：学习路径从根到叶。同级按 chapters.js 章内顺序稳定排序。
export function topoOrder() {
  const nodes = kpList().map((k) => k.key)
  const idx = new Map(nodes.map((k, i) => [k, i]))
  const indeg = new Map(nodes.map((k) => [k, 0]))
  const out = new Map(nodes.map((k) => [k, []]))
  keyEdges('prereq').forEach(([a, b]) => { out.get(a).push(b); indeg.set(b, indeg.get(b) + 1) })
  const queue = nodes.filter((k) => indeg.get(k) === 0)
  const order = []
  while (queue.length) {
    // 取编号最小者，保证输出与章节顺序一致（确定性，不依赖 Map 插入顺序）
    queue.sort((x, y) => idx.get(x) - idx.get(y))
    const k = queue.shift()
    order.push(k)
    out.get(k).forEach((m) => { indeg.set(m, indeg.get(m) - 1); if (indeg.get(m) === 0) queue.push(m) })
  }
  return order
}

/* ---------- 知识点清单与统计 ---------- */

// 全部知识点（chapters 顺序）：key / 章 / 真题数 / 分值 / 年份分布
export function kpList() {
  const st = {}
  allQuestions().forEach((it) => {
    if (!it.q.point) return
    const key = it.q.chapter + '|' + it.q.point
    const s = st[key] || { n: 0, score: 0, years: {} }
    s.n++
    s.score += it.q.score || 1
    s.years[it.year] = (s.years[it.year] || 0) + 1
    st[key] = s
  })
  const out = []
  ;(chapters() || []).forEach((c) => (c.points || []).forEach((p) => {
    const key = c.id + '|' + p
    out.push({ key, chId: c.id, chName: c.name, point: p, st: st[key] || { n: 0, score: 0, years: {} } })
  }))
  return out
}

export function kpByKey(key) { return kpList().find((k) => k.key === key) || null }

/* ---------- 掌握度（做题记录聚合，反应式：rec 变化时调用方重算） ---------- */

// 单题状态：不会（答错/自评不会）> 模糊（自评模糊/只看了解析）> 会 > 未做
function qState(r) {
  if (!r || r.t === undefined) return 'none'
  if (r.ok === false || r.level === 3) return 'bad'
  if (r.ok === true || r.level === 1) return 'good'
  return 'fuzzy'
}

const ORDER = { good: 0, fuzzy: 1, bad: 2, none: 3 }
// 供排序用：good < fuzzy < bad < none
export function stateRank(c) { return ORDER[c] }

// 一个知识点的掌握度聚合：{ n, good, fuzzy, bad, none, cls }
export function kpMastery(key) {
  const m = { n: 0, good: 0, fuzzy: 0, bad: 0, none: 0 }
  allQuestions().forEach((it) => {
    if (it.q.chapter + '|' + it.q.point !== key) return
    m.n++
    m[qState(rec[it.q.id])]++
  })
  if (m.n === 0) m.cls = 'none'
  else if (m.none === m.n) m.cls = 'none'
  else if (m.bad >= m.good && m.bad > 0) m.cls = 'bad'
  else if (m.bad > 0 || m.fuzzy > 0) m.cls = 'fuzzy'
  else m.cls = 'good'
  return m
}

// 薄弱点排序：未做×0.4 + 不会×2 + 模糊×1 − 会×1.5，大者先补
// 只统计有真题的点，none 点靠真题量兜底（n 越大越该扫一眼）
export function weakPoints() {
  return kpList()
    .map((k) => Object.assign(k, { m: kpMastery(k.key) }))
    .filter((k) => k.m.n > 0)
    .map((k) => Object.assign(k, { weak: k.m.none * 0.4 + k.m.bad * 2 + k.m.fuzzy * 1 - k.m.good * 1.5 }))
    .sort((a, b) => b.weak - a.weak || b.st.n - a.st.n)
}

// 掌握度 → 配色（节点填色与图例共用）
export function stateColor(cls) {
  if (cls === 'good') return 'var(--ok-soft)'
  if (cls === 'fuzzy') return 'var(--warn-soft)'
  if (cls === 'bad') return 'var(--bad-soft)'
  return 'var(--surface)'
}
export function stateEdge(cls) {
  if (cls === 'good') return 'var(--ok-line)'
  if (cls === 'fuzzy') return 'var(--warn-line)'
  if (cls === 'bad') return 'var(--bad-line)'
  return 'var(--line)'
}
