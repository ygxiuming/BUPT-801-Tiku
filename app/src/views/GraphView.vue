<template>
  <div class="wrap">
    <h1 class="sr-only">知识图谱</h1>

    <!-- ============ 吸顶说明 + 视图切换 ============ -->
    <div class="section-head">
      <div>
        <div class="eyebrow">KNOWLEDGE GRAPH</div>
        <h2>知识图谱</h2>
      </div>
      <span class="desc">{{ kpNodes.length }} 个知识点 · {{ preEdges.length }} 条先修（实线） · {{ relEdges.length }} 条关联（虚线） · 点节点看详情</span>
      <span class="spacer"></span>
      <button class="btn sm" :class="{ soft: mode === 'mastery' }" @click="mode = 'mastery'"><Icon name="circleCheck" :size="14" />掌握度</button>
      <button class="btn sm" :class="{ soft: mode === 'heat' }" @click="mode = 'heat'"><Icon name="chart" :size="14" />真题热度</button>
    </div>

    <div class="kg-layout">
      <!-- ============ 图：按章分列的确定性 SVG，先修/关联画贝塞尔 ============ -->
      <div class="kg-scroll">
        <svg :viewBox="'0 0 ' + svgW + ' ' + svgH" :width="svgW" :height="svgH" role="img" aria-label="知识点关系图">
          <g v-for="c in cols" :key="c.id">
            <text class="kg-colhead" :x="c.x + NODE_W / 2" :y="12" text-anchor="middle">{{ c.name }}</text>
          </g>

          <path v-for="(e, i) in allEdges" :key="'e' + i" :class="['kg-edge', e.kind, { dim: !!selKey && !e.hot, hot: e.hot }]" :d="e.d"></path>

          <g v-for="n in flatNodes" :key="n.key" :class="['kg-node', { sel: n.key === selKey }]" @click.stop="pick(n.key)">
            <rect :x="n.x" :y="n.y" :width="NODE_W" :height="NODE_H" rx="8" :fill="n.fill" :stroke="n.key === selKey ? 'var(--brand)' : n.stroke"
              :stroke-width="n.key === selKey ? 2 : 1" class="kg-rect"></rect>
            <text class="kg-label" :x="n.x + 10" :y="n.y + NODE_H / 2 + 4">{{ trunc(n.point) }}</text>
            <text class="kg-count" :x="n.x + NODE_W - 9" :y="n.y + NODE_H / 2 + 4" text-anchor="end">{{ n.st.n || '·' }}</text>
            <title>{{ n.chName }} · {{ n.point }}</title>
          </g>
        </svg>
      </div>

      <!-- ============ 详情侧栏（未选中时显示薄弱点榜） ============ -->
      <aside class="kg-side">
        <template v-if="sel">
          <div class="kg-detail">
            <div class="kg-detail-head">
              <b>{{ sel.point }}</b>
              <span class="kg-sub">{{ sel.chName }}</span>
            </div>

            <div class="kg-chips">
              <span class="chip static kg-ok" v-if="selM.good">会 {{ selM.good }}</span>
              <span class="chip static kg-fuzzy" v-if="selM.fuzzy">模糊 {{ selM.fuzzy }}</span>
              <span class="chip static kg-bad" v-if="selM.bad">不会 {{ selM.bad }}</span>
              <span class="chip static" v-if="selM.none">未做 {{ selM.none }}</span>
              <span class="chip static">真题 {{ sel.st.n }} 题 / {{ sel.st.score }} 分</span>
            </div>
            <div class="kg-years" v-if="yearText(sel)">考过：{{ yearText(sel) }}</div>

            <div class="kg-block" v-if="selPre.length">
              <b>先修（{{ selPreDirect.length }} 直接 / {{ selPre.length }} 传递）</b>
              <button v-for="k in selPre" :key="k.key" class="kg-link" :class="{ trans: k.trans }" @click="pick(k.key)">
                <i class="kg-dot" :style="{ background: k.fill, borderColor: k.stroke }"></i>{{ k.point }}
                <em>{{ k.stateText }}</em>
              </button>
            </div>

            <div class="kg-block" v-if="selUnlocks.length">
              <b>解锁（学完它再看这些）</b>
              <button v-for="k in selUnlocks" :key="k.key" class="kg-link" @click="pick(k.key)">
                <i class="kg-dot" :style="{ background: k.fill, borderColor: k.stroke }"></i>{{ k.point }}
                <em>{{ k.stateText }}</em>
              </button>
            </div>

            <div class="kg-block" v-if="selRelated.length">
              <b>关联</b>
              <button v-for="k in selRelated" :key="k.key" class="kg-link" @click="pick(k.key)">
                <i class="kg-dot" :style="{ background: k.fill, borderColor: k.stroke }"></i>{{ k.point }}
                <em>{{ k.stateText }}</em>
              </button>
            </div>

            <div class="kg-actions">
              <button class="btn sm primary" @click="goPractice(sel)"><Icon name="target" :size="14" />刷这个点</button>
              <button class="btn sm" v-if="prepKeys.length" @click="goPrep"><Icon name="bolt" :size="14" />先补先修（{{ prepKeys.length }} 点）</button>
            </div>
            <button class="kg-close" @click="clearSel"><Icon name="x" :size="14" />收起</button>
          </div>
        </template>
        <template v-else>
          <div class="kg-weak">
            <b>薄弱知识点</b>
            <span class="kg-hint">按 未做×0.4 + 不会×2 + 模糊×1 − 会×1.5 排序，点开直接看图谱位置</span>
            <button v-for="k in weakTop" :key="k.key" class="kg-link" @click="pick(k.key)">
              <i class="kg-dot" :style="{ background: k.fill, borderColor: k.stroke }"></i>{{ k.point }}
              <em>{{ k.reason }}</em>
            </button>
          </div>
        </template>
      </aside>
    </div>

    <!-- ============ 学习路径（拓扑序） ============ -->
    <div class="section-head">
      <div>
        <div class="eyebrow">LEARNING PATH</div>
        <h2>学习路径</h2>
      </div>
      <span class="desc">按先修关系拓扑排序，从根到叶；颜色 = 掌握度，顺着编号补薄弱更省力</span>
    </div>
    <div class="chips kg-path">
      <button v-for="(k, i) in topo" :key="k.key" class="chip" :class="{ on: k.key === selKey }" @click="pick(k.key)" :title="k.chName">
        <i class="kg-dot" :style="{ background: k.fill, borderColor: k.stroke }"></i>{{ i + 1 }}. {{ k.point }}
      </button>
    </div>
  </div>
</template>

<script>
import Icon from '../components/Icon.vue'
import { chapters } from '../lib/data.js'
import { kpList, prereqsOf, unlocksOf, prereqClosure, relatedOf, topoOrder, kpMastery, weakPoints, stateColor, stateEdge } from '../lib/kpgraph.js'

// 布局常量：按章分列（9 列），列内按 chapters.js 顺序纵排；无物理引擎，确定性布局
const NODE_W = 186, NODE_H = 32, ROW = 44, COL_W = 202, PAD = 8, HEAD = 22

export default {
  name: 'GraphView',
  components: { Icon },
  data: () => ({ mode: 'mastery', selKey: '', NODE_W, NODE_H }),
  computed: {
    kpNodes() { return kpList() },
    cols() {
      const list = this.kpNodes
      const out = []
      ;(chapters() || []).forEach((c, i) => {
        const points = list.filter((k) => k.chId === c.id)
        out.push({ id: c.id, name: c.name, x: PAD + i * COL_W, points })
      })
      return out
    },
    flatNodes() {
      const nodes = []
      this.cols.forEach((c, ci) => {
        c.points.forEach((k, ri) => {
          const m = kpMastery(k.key)
          nodes.push({
            key: k.key, point: k.point, chName: k.chName, st: k.st, col: ci,
            x: c.x, y: HEAD + ri * ROW,
            cls: m.cls,
            fill: this.mode === 'mastery' ? stateColor(m.cls) : this.heatFill(k.st.n),
            stroke: this.mode === 'mastery' ? stateEdge(m.cls) : 'var(--line)'
          })
        })
      })
      return nodes
    },
    nodeByKey() { const m = {}; this.flatNodes.forEach((n) => { m[n.key] = n }); return m },
    maxN() { return Math.max(1, ...this.kpNodes.map((k) => k.st.n)) },
    svgH() {
      const per = {}
      this.kpNodes.forEach((k) => { per[k.chId] = (per[k.chId] || 0) + 1 })
      const maxRows = Math.max(0, ...Object.keys(per).map((k) => per[k]))
      return HEAD + maxRows * ROW + 10
    },
    svgW() { return PAD + (chapters() || []).length * COL_W + PAD },
    preEdges() { return this.buildEdges('prereq') },
    relEdges() { return this.buildEdges('related') },
    allEdges() {
      return this.preEdges.map((e) => Object.assign(e, { kind: 'prereq' }))
        .concat(this.relEdges.map((e) => Object.assign(e, { kind: 'related' })))
    },
    sel() { return this.selKey ? this.kpNodes.find((k) => k.key === this.selKey) || null : null },
    selM() { return this.sel ? kpMastery(this.sel.key) : null },
    selPreDirect() {
      if (!this.sel) return []
      return prereqsOf(this.sel.key).map((key) => this.decorate(key, false))
    },
    selPre() {
      if (!this.sel) return []
      const direct = new Set(prereqsOf(this.sel.key))
      // 先修闭包按「先直接后传递」排序：直接先修在最上面，传递的排后面
      const closure = prereqClosure(this.sel.key)
      const list = closure.filter((key) => !direct.has(key)).map((key) => this.decorate(key, true))
      return this.selPreDirect.concat(list)
    },
    selUnlocks() {
      if (!this.sel) return []
      return unlocksOf(this.sel.key).map((key) => this.decorate(key, false))
    },
    selRelated() {
      if (!this.sel) return []
      return relatedOf(this.sel.key).map((key) => this.decorate(key, false))
    },
    // 「先补先修」要刷的点：先修闭包里有真题、且还没到「会」的点
    prepKeys() {
      if (!this.sel) return []
      return prereqClosure(this.sel.key)
        .map((key) => Object.assign(this.kpNodes.find((k) => k.key === key) || {}, { key, m: kpMastery(key) }))
        .filter((k) => k.st && k.st.n > 0 && k.m.cls !== 'good')
    },
    topo() {
      return topoOrder().map((key) => {
        const m = kpMastery(key)
        return {
          key, point: (this.nodeByKey[key] || {}).point || key, chName: (this.kpNodes.find((k) => k.key === key) || {}).chName || '',
          fill: stateColor(m.cls), stroke: stateEdge(m.cls)
        }
      })
    },
    weakTop() {
      return weakPoints().slice(0, 10).map((k) => {
        const m = k.m
        const parts = []
        if (m.bad) parts.push('不会 ' + m.bad)
        if (m.fuzzy) parts.push('模糊 ' + m.fuzzy)
        if (m.none) parts.push('未做 ' + m.none)
        if (!parts.length) parts.push('已会 ' + m.good)
        return Object.assign({}, k, { reason: parts.join(' · ') + ` · ${k.st.n} 题`, fill: stateColor(m.cls), stroke: stateEdge(m.cls) })
      })
    }
  },
  mounted() { this.readQuery() },
  watch: {
    '$route.query.kp'() { this.readQuery() }
  },
  methods: {
    trunc(s) { return s.length > 11 ? s.slice(0, 10) + '…' : s },
    heatFill(n) {
      if (!n) return 'var(--surface)'
      const pct = Math.round(10 + 66 * Math.min(1, n / this.maxN))
      return 'color-mix(in srgb, var(--brand) ' + pct + '%, var(--surface))'
    },
    buildEdges(kind) {
      // 边的几何放在节点之后算：flatNodes 里带 col/x/y
      const g = (window.BUPT801 || {}).kpGraph || {}
      const byName = {}
      this.kpNodes.forEach((k) => { byName[k.point] = k.key })
      return (g[kind] || [])
        .map((pair) => pair.map((n) => this.nodeByKey[byName[n]]))
        .filter((p) => p[0] && p[1])
        .map(([a, b]) => ({ a, b, d: this.edgePath(a, b), hot: this.selKey === a.key || this.selKey === b.key }))
    },
    edgePath(a, b) {
      const forward = b.x > a.x
      if (forward) {
        const x1 = a.x + NODE_W, y1 = a.y + NODE_H / 2, x2 = b.x, y2 = b.y + NODE_H / 2
        const dx = Math.max(28, (x2 - x1) / 2)
        return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`
      }
      // 回边（先修指向更靠前的章，如 信源熵→哈夫曼）与同列边：从底部绕行，避免穿过节点
      const x1 = a.x + NODE_W / 2, y1 = a.y + NODE_H, x2 = b.x + NODE_W / 2, y2 = b.y + NODE_H
      const sag = 16 + Math.abs(a.y - b.y) / 3 + Math.abs(a.col - b.col) * 5
      return `M ${x1} ${y1} C ${x1} ${y1 + sag}, ${x2} ${y2 + sag}, ${x2} ${y2}`
    },
    decorate(key, trans) {
      const n = this.nodeByKey[key]
      const m = kpMastery(key)
      const t = { good: '会', fuzzy: '模糊', bad: '不会', none: '未做' }[m.cls] || ''
      return { key, point: n ? n.point : key, trans, fill: stateColor(m.cls), stroke: stateEdge(m.cls), stateText: t }
    },
    yearText(k) {
      const ys = Object.keys(k.st.years).sort()
      return ys.length ? ys.join('、') : ''
    },
    pick(key) {
      this.selKey = key
      // 写回 query，方便分享/刷新定位（与刷题页 ?id= 深链同一思路）
      this.$router.replace({ query: Object.assign({}, this.$route.query, { kp: key }) }).catch(() => {})
    },
    clearSel() {
      this.selKey = ''
      const q = Object.assign({}, this.$route.query)
      delete q.kp
      this.$router.replace({ query: q }).catch(() => {})
    },
    readQuery() {
      const kp = String(this.$route.query.kp || '')
      if (kp && this.kpNodes.some((k) => k.key === kp)) this.selKey = kp
    },
    goPractice(k) {
      // 刷题页知识点筛选参数是 pt=<章id|点名>（fPointPair 口径），ch 只做章级收窄
      this.$router.push({ path: '/practice', query: { ch: k.chId, pt: k.key } })
    },
    goPrep() {
      this.$router.push({ path: '/practice', query: { kps: this.prepKeys.map((k) => k.key).join(',') } })
    }
  }
}
</script>
