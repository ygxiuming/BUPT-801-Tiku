<template>
  <div class="wrap">
    <h1 class="sr-only">{{ year }} 年真题试卷</h1>

    <!-- 工具条 -->
    <div class="paper-toolbar no-print" v-if="p">
      <router-link class="btn ghost sm" to="/">
        <Icon name="left" :size="14" />返回
      </router-link>
      <span class="badge brand">{{ year }} 年 · {{ p.subject }}</span>
      <button class="btn sm" :class="{ soft: showAns }" @click="toggleAns">
        <Icon :name="showAns ? 'check' : 'paper'" :size="14" />{{ showAns ? '已显示解析' : '显示解析' }}
      </button>
      <div class="seg mode-seg" role="group" aria-label="卷面显示模式">
        <span v-for="m in modes" :key="m.v" :class="{ on: mode === m.v }" @click="setMode(m.v)">{{ m.n }}</span>
      </div>
      <span class="sep"></span>
      <router-link class="btn sm ghost" :to="'/practice?y=' + year"><Icon name="target" :size="14" />刷这份卷</router-link>
      <button class="btn sm ghost" @click="printPaper"><Icon name="print" :size="14" />打印</button>
      <template v-if="pdfReady">
        <a class="btn sm" :href="pdfUrl(false)" target="_blank"><Icon name="download" :size="14" />试卷 PDF</a>
        <a class="btn sm primary" :href="pdfUrl(true)" target="_blank"><Icon name="download" :size="14" />含解析 PDF</a>
      </template>
      <span v-else class="btn sm ghost" title="静态托管下没有排版服务；用浏览器打印同样可存为 PDF，或自建 server/ 以获得服务端排版">PDF 需自建服务</span>
    </div>

    <div v-if="!p" class="card pad empty" style="max-width:900px;margin:0 auto">
      没找到 {{ year }} 年的试卷。已收录：
      <router-link v-for="y in yearList" :key="y" :to="'/paper/' + y" style="margin:0 4px">{{ y }} 年</router-link>
    </div>

    <div v-else class="paper-layout">
      <!-- 目录 -->
      <nav class="toc no-print" aria-label="试卷目录">
        <h6>目录</h6>
        <a v-for="t in toc" :key="t.id" :href="'#' + t.id" :class="{ 'toc-sub': t.sub, active: active === t.id }"
          @click.prevent="goto(t.id)">
          {{ t.label }}
          <span v-if="t.note" style="color:var(--faint);font-size:11.5px"> · {{ t.note }}</span>
        </a>
        <div class="toc-group">
          <a href="#" @click.prevent="gotoTop">↑ 回到卷首</a>
          <router-link :to="'/practice?y=' + year">刷这份卷 →</router-link>
          <router-link :to="'/exam?y=' + year">模拟测试 →</router-link>
        </div>
      </nav>

      <!-- 卷面 -->
      <div class="paper-sheet" :class="sheetClass">
        <header class="paper-head">
          <div class="t1">北京邮电大学</div>
          <div class="t2">{{ year }} 年硕士研究生招生考试试题</div>
          <div class="t3">考试科目：{{ p.subject }}</div>
        </header>
        <div class="paper-note">{{ p.note }}</div>
        <div v-html="bodyHtml" ref="bodyEl"></div>
      </div>
    </div>
  </div>
</template>

<script>
import Icon from '../components/Icon.vue'
import { papers, escHtml, mdBlock, mdBlocks, numRange, subsHtml, normSubNo, stemHtml, subNumOf } from '../lib/data.js'
import { renderMath, figureSvg } from '../lib/render.js'
import { APP_BASE } from '../router.js'

export default {
  name: 'PaperView',
  components: { Icon },
  props: { year: { type: String, required: true } },
  data: () => ({
    showAns: false,
    mode: 'both',
    active: '',
    ansRendered: false,
    // 服务端排版（Puppeteer）只在自建服务上存在；GitHub Pages 是纯静态，探测失败就隐藏 PDF 按钮
    pdfReady: false,
    modes: [
      { v: 'both', n: '题 + 解析' },
      { v: 'q', n: '只看题' },
      { v: 'a', n: '只看解析' }
    ]
  }),
  computed: {
    p() { return papers()[this.year] || null },
    yearList() { return Object.keys(papers()).sort().reverse() },
    // 第一节的填空小题（2009~2011 的 q.sec=0）与第二节大题分开取，目录和卷面共用
    big0() { return this.p ? this.p.questions.filter((q) => q.type === 'big' && q.sec === 0) : [] },
    big1() { return this.p ? this.p.questions.filter((q) => q.type === 'big' && q.sec !== 0) : [] },
    // 第二节大题按「连续同前缀小题」归组：2011~2014 判断题 二-01…二-10 是一组，
    // 2009 三-1/三-2 各自成组；普通大题号（二、三…）单条成组（prefix 为 null）。
    bigRuns() {
      const runs = []
      this.big1.forEach((q) => {
        const sn = subNumOf(q.num)
        const last = runs[runs.length - 1]
        if (sn && last && last.prefix === sn.prefix) last.items.push({ q, n: sn.n })
        else runs.push(sn ? { prefix: sn.prefix, items: [{ q, n: sn.n }] } : { prefix: null, items: [{ q, n: null }] })
      })
      return runs
    },
    sheetClass() {
      return {
        'hide-ans': !this.showAns,
        'only-q': this.mode === 'q',
        'only-a': this.mode === 'a'
      }
    },
    toc() {
      const p = this.p
      if (!p) return []
      const out = []
      const choice = p.questions.filter((q) => q.type === 'choice')
      // 2003 式三节卷面（一、填空题 → 二、选择题 → 第三节大题）：目录按卷面顺序出
      // 「一、填空题 + 填空小题 → 二、选择题 →（第三节有名才出）」，与 bodyHtml 的分节一致
      const three = p.sections.length >= 3
      // 小题号题（一-01…）目录里按原卷小题号展示，不再露出一-01 这种内部编号；
      // 用「第 N 小题」与第二节的「第二题」区分层级。
      const blankEntries = () => this.big0.forEach((q, i) => {
        const sn = subNumOf(q.num)
        out.push({ id: 'q-' + q.num, label: '第 ' + (sn ? sn.n : i + 1) + ' 小题', note: q.score + ' 分', sub: true })
      })
      if (three) {
        out.push({ id: 'sec-0', label: '一、' + p.sections[0].name, note: this.big0.length + ' 题' })
        blankEntries()
        out.push({ id: 'sec-1', label: '二、' + p.sections[1].name, note: choice.length + ' 空' })
        if (p.sections[2] && p.sections[2].name) out.push({ id: 'sec-2', label: '三、' + p.sections[2].name, note: this.big1.length + ' 题' })
      } else {
        out.push({ id: 'sec-choice', label: '一、' + p.sections[0].name, note: choice.length ? choice.length + ' 空' : (this.big0.length || this.big1.length) + ' 题' })
        // 1997 起存在单节卷面（全卷大题、无选择填空节）：无第二节就不出这条目录
        if (p.sections[1]) out.push({ id: 'sec-big', label: '二、' + p.sections[1].name, note: this.big1.length + ' 题' })
        blankEntries()
      }
      // 连续同前缀小题（判断题二-01…二-10、2009 三-1/三-2）先给一条组行再列小题
      this.bigRuns.forEach((run) => {
        if (run.prefix && run.items.length >= 2) {
          const total = run.items.reduce((s, it) => s + (it.q.score || 0), 0)
          out.push({ id: 'qg-' + run.prefix, label: '第' + run.prefix + '题', note: run.items.length + ' 小题 · 共 ' + total + ' 分' })
        }
        run.items.forEach((it) => {
          out.push(it.n != null
            ? { id: 'q-' + it.q.num, label: '第 ' + it.n + ' 小题', note: it.q.score + ' 分', sub: true }
            : { id: 'q-' + it.q.num, label: '第' + it.q.num + '题', note: it.q.score + ' 分' })
        })
      })
      return out
    },
    bodyHtml() {
      const B = window.BUPT801
      const p = this.p
      // 题干一律走 stemHtml（escHtml + 空号加粗 + 块级 markdown 表格），与练习/考试页同一管道
      // 一张选项表服务哪几个空（多空共用一套选项时按「（1）（2）」并列标出）——
      // 不加这行，四张表连着排、解析又只写「答案：C」，读者分不清哪张表对哪一空。
      const optTable = (o, tag) => {
        const cells = ['A', 'B', 'C', 'D'].filter((k) => o[k] !== undefined)
          .map((k) => `<td><span class="optkey">(${k})</span>${escHtml(o[k])}</td>`)
        let rows = ''
        for (let i = 0; i < cells.length; i += 2) rows += '<tr>' + cells[i] + (cells[i + 1] || '<td></td>') + '</tr>'
        return (tag ? `<div class="opt-cap">${tag}</div>` : '') + `<table class="opt-table"><tbody>${rows}</tbody></table>`
      }
      const exp = (q) => {
        const keys = ['A', 'B', 'C', 'D'].filter((k) => q.exp.opts && q.exp.opts[k])
        return `<div class="ans" id="ans-${q.id}"><div class="ans-title"><span class="ans-qno">第 ${q.blank} 空</span>答案：<span class="ans-letter">${q.answer}</span><span class="ans-meta">${B.chapters.find((c) => c.id === q.chapter)?.name || ''}</span></div>` +
          `<div class="ans-concl">${mdBlock(q.exp.concl)}</div><div class="ans-opts">` +
          keys.map((k) => `<div class="opt-exp${k === q.answer ? ' right' : ''}"><b>(${k})</b>${mdBlock(q.exp.opts[k])}</div>`).join('') +
          `</div>${q.exp.note ? `<div class="ans-note"><b>💡 提示：</b>${mdBlock(q.exp.note)}</div>` : ''}</div>`
      }
      const bigSol = (q, ref) => {
        const steps = (q.sol.steps || []).map((st) => {
          // body 里单独一行 `[[fig:key]]` 表示「图插在这里」；此时末尾的 st.fig 不再重复出图
          const blks = mdBlocks(st.body)
          const hasFig = blks.some((b) => b.t === 'fig')
          const inner = blks.map((b) => b.t === 'fig'
            ? `<figure class="figblock">${figureSvg(this.year, b.key)}</figure>`
            : `<div class="step-line${b.t === 'table' ? ' step-table' : ''}">${b.html}</div>`).join('')
          return `<details class="sol-step" open><summary>${mdBlock(normSubNo(st.q))}</summary><div class="step-body">` +
            inner +
            (st.fig && !hasFig ? `<figure class="figblock">${figureSvg(this.year, st.fig)}</figure>` : '') +
            (st.ans ? `<div class="step-ans">${mdBlock(st.ans)}</div>` : '') +
            `</div></details>`
        }).join('')
        // 只看解析模式下题干全藏，连续的解析块分不清谁是谁——ans-title 里塞一个
        // 默认隐藏的题号标（.ans-qref），only-a 时由 CSS 点亮
        return `<div class="ans"><div class="ans-title">${ref ? `<span class="ans-qref">${ref}</span>` : ''}参考解析</div><div class="ans-concl">${mdBlock(q.sol.intro)}</div>${steps}` +
          `<div class="sol-summary"><b>答案汇总：</b>${mdBlock(q.sol.summary)}</div>` +
          (q.sol.pitfalls ? `<div class="ans-note"><b>💡 易错点：</b>${mdBlock(Array.isArray(q.sol.pitfalls) ? q.sol.pitfalls.join('\n') : q.sol.pitfalls)}</div>` : '') + `</div>`
      }
      const fig = (key) => `<figure class="figblock">${figureSvg(this.year, key)}</figure>`

      let html = ''
      // 选择题组与填空小题（q.sec=0 的 big）先各自攒成字串，落位由卷型决定：
      // 两节卷面按原顺序「选择组 → 填空小题」紧跟第一节标题；2003 式三节卷面则是
      // 「填空小题 → 二、选择题 标题 → 选择组」（见下方 three 分支）
      let choiceHtml = ''
      let big0Html = ''
      const c0 = p.sections[0]
      const choice = p.questions.filter((q) => q.type === 'choice')
      // 每空分值不能写死：2017 是 36 空 × 1.5 分 = 54 分，写死「每题1分」会与总分自相矛盾。
      // 口径统一用「空」而不是「题」——2019/2021/2022/2024 存在「26 题 40/50 空」的情况，题≠空。
      // 1997 起存在单节卷面（全卷大题）：第一节标题不出现「每空」，也不抬选项池。
      const soloBig = p.sections.length === 1 && !choice.length && !this.big0.length
      const perBlank = c0.perBlank || 1
      // 2003 式三节卷面：一、填空题 → 二、选择题（每空分值读 sections[1].perBlank）→ 第三节大题
      // （第三节无名时不出标题，大题按原卷「三、四…」直接编号）。两节及以内的卷面不受影响。
      const three = p.sections.length >= 3
      // 1998：填空节原卷只标总分、未标每空分值（29 空 32 分），sections.blank.perBlank 显式写 0 → 标题只出「共 N 分」
      const noPerBlank = c0.perBlank === 0
      html += `<div class="sec-title" id="${three ? 'sec-0' : 'sec-choice'}">一、${c0.name}（${(soloBig || noPerBlank) ? `共${c0.score}分` : `每空${perBlank}分，共${c0.score}分`}）</div>`
      if (c0.intro) html += `<div class="sec-intro">${escHtml(c0.intro)}</div>`
      let i = 0
      let gIdx = 0   // 卷面题号＝选择题组的序号
      while (i < choice.length) {
        const q = choice[i]
        const g = p.groups[q.group]
        const cluster = [q]
        let j = i + 1
        while (j < choice.length && choice[j].group === q.group) { cluster.push(choice[j]); j++ }
        // 一组选项覆盖多个空时按 optionSets 顺序展示（旧数据无 optionSets，沿用 options12/13/25/26 约定）
        const multi = g.optionSets && g.optionSets.length
          ? g.optionSets.map((k) => g[k]).filter(Boolean)
          : [g.options12, g.options13, g.options25, g.options26].filter(Boolean)
        if (!multi.length && g.options) multi.push(g.options)
        // 题号：本组覆盖的题号（num）与空号（blank）分开算 —— 2017/2019/2021/2022/2024
        // 存在「一题多空」（num 重复、blank 递增），只写一个会把别处对不上。
        const nums = cluster.map((cq) => cq.num)
        const bs = cluster.map((cq) => cq.blank)
        // 卷面题号＝本组在选择题里的序号，不是 blank、也不是「1–4」这种范围：
        // 原卷是一题一段（2026 第 1 题带（1）~（4）四个空），题号只写一次。
        // 为什么不用 q.num：2018/2020/2023/2025/2026 的 num 记的是空号（题=空），
        // 而 2017/2019/2021/2022/2024 的 num 是真题号 —— 两种口径下「组序号」都等于原卷题号。
        const numLab = String(++gIdx)
        const blankLab = numRange(bs)
        // 覆盖多个空、或题号与空号不一致时，补一个「空 a–b」小标，读者才知道这段题干管几个空
        const extra = (bs.length > 1 || numLab !== blankLab) ? `<span class="qblk">空 ${blankLab}</span>` : ''
        // 行首写题号（悬挂缩进，折行后与正文左缘对齐），选项表前标空号——
        // 这样任取一段卷面都能读出「第几题、第几空」，不再靠范围徽标去猜
        choiceHtml += `<div class="qgroup"><div class="qline qn"><span class="qnr">${numLab}．</span>${extra}${stemHtml(g.stem || '')}</div>`
        const gfig = cluster.find((cq) => cq.fig)
        if (gfig) choiceHtml += fig(gfig.fig)
        multi.forEach((o, k) => {
          // 优先用 oKey 反查这张表到底服务哪一空；查不到再按顺序/整组兜底
          const hit = cluster.filter((cq) => cq.oKey && g[cq.oKey] === o)
          const own = hit.length ? hit.map((cq) => cq.blank)
            : multi.length === cluster.length ? [cluster[k].blank] : bs
          // 一套选项服务多个空时写明「共用选项」：四张表连着排才分得清
          const tag = own.map((b) => `（${b}）`).join('') + (own.length > 1 ? '共用选项' : '选项')
          choiceHtml += optTable(o, tag)
        })
        cluster.forEach((cq) => { choiceHtml += exp(cq) })
        choiceHtml += `</div>`
        i = j
      }
      // 大题渲染：有小题号（一-01…）的按原卷小题号「1．（2分）」行内悬挂缩进紧凑排版；
      // 普通大题「第二题（20分）」。旧版「一-01．（1分）#」块级标题是内部编号风格，不像卷面。
      const bigqOf = (q, n, sh) => {
        const stemHtmlStr = sh || stemHtml(q.stem)
        const head = n != null
          ? `<div class="qline qn subqn"><span class="qnr">${n}．</span><span class="pts">（${q.score}分）</span>${stemHtmlStr}</div>`
          : `<div class="qnum">第${q.num}题<span class="pts">（${q.score}分）</span></div><div class="stem">${stemHtmlStr}</div>`
        return `<div class="bigq${n != null ? ' subq' : ''}" id="q-${q.num}">${head}` +
          (q.fig ? fig(q.fig) : '') +
          (q.subs && q.subs.length ? subsHtml(q.subs, 'subs') : '') +
          bigSol(q, n != null ? `第 ${n} 小题` : `第${q.num}题`) + `</div>`
      }
      // 2009/2010 把全节共用的「选项池说明+表格」拼在 一-01 题干开头——卷面上它是大题说明，
      // 不属于小题 1（用户反馈）。渲染时把「说明+首个块级表格」抬到节首（不编号），
      // 小题 1 从表格之后的正文算起。护栏：表格前必须有说明文字、表格后必须有正文、
      // 抬出段里不许有空号（（1））——缺一就不抬，按原样编号渲染（2011 无池子，自然不触发）。
      let poolHoisted = false
      const q0 = this.big0[0]
      if (q0 && subNumOf(q0.num)) {
        const full = stemHtml(q0.stem)
        const tStart = full.indexOf('<div class="md-table-wrap">')
        const tEnd = tStart > 0 ? full.indexOf('</table></div>', tStart) : -1
        if (tEnd > 0) {
          const shared = full.slice(0, tEnd + 14)
          const rest = full.slice(tEnd + 14)
          if (rest.trim() && !/class="blank"/.test(shared)) {
            big0Html += `<div class="sec-pool">${shared}</div>`
            big0Html += bigqOf(q0, subNumOf(q0.num).n, rest)
            poolHoisted = true
          }
        }
      }
      // 2011 起第一节可以是真·填空题（无选项的 big 题，q.sec=0），渲染在第一节标题之下
      this.big0.forEach((q, qi) => {
        if (poolHoisted && qi === 0) return   // 一-01 已随池子一起渲染
        const sn = subNumOf(q.num)
        big0Html += bigqOf(q, sn ? sn.n : null)
      })
      if (!three) html += choiceHtml
      html += big0Html
      const s1 = three ? p.sections[2] : p.sections[1]
      if (three) {
        // 三节卷面的第二节是选择题（2003「二、选择题(每空2分，共10分)」），标题格式同第一节
        const c1 = p.sections[1]
        html += `<div class="sec-title" id="sec-1">二、${c1.name}（每空${c1.perBlank || 1}分，共${c1.score}分）</div>`
        if (c1.intro) html += `<div class="sec-intro">${escHtml(c1.intro)}</div>`
        html += choiceHtml
      }
      // 单节卷面（1997：全卷大题）没有第二节，大题直接跟在第一节标题之下；
      // 三节卷面的第三节无名时也不出标题（大题按原卷「三、四…」直接编号）
      if (s1 && !(three && !s1.name)) {
        // 大题分值不一定均匀（如 2026 第二题 20 分、其余 15 分），标题只报总分
        html += `<div class="sec-title" id="${three ? 'sec-2' : 'sec-big'}">${three ? '三' : '二'}、${s1.name}（共${s1.score}分）</div>`
        if (s1.intro) html += `<div class="sec-intro">${escHtml(s1.intro)}</div>`
      }
      this.bigRuns.forEach((run) => {
        // 连续同前缀小题（判断题二-01…二-10、2009 三-1/三-2）先给组标题再排小题；
        // 分值均匀时标明每小题分值（判断题 10×2 分是原卷口径）
        if (run.prefix && run.items.length >= 2) {
          const total = run.items.reduce((s, it) => s + (it.q.score || 0), 0)
          const scores = [...new Set(run.items.map((it) => it.q.score))]
          const per = scores.length === 1 ? `，每小题 ${scores[0]} 分` : ''
          html += `<div class="qgroup-head" id="qg-${run.prefix}">第${run.prefix}题（共 ${run.items.length} 小题${per}，共 ${total} 分）</div>`
        }
        run.items.forEach((it) => { html += bigqOf(it.q, it.n) })
      })
      return html
    }
  },
  mounted() {
    this.postRender()
    this.probePdf()
    window.addEventListener('scroll', this.onScroll, { passive: true })
  },
  beforeUnmount() {
    window.removeEventListener('scroll', this.onScroll)
  },
  watch: {
    bodyHtml() {
      this.ansRendered = false
      this.$nextTick(() => this.postRender())
    },
    year() { this.showAns = false; this.mode = 'both'; this.ansRendered = false },
    showAns() { this.$nextTick(() => this.postRender()) }
  },
  methods: {
    // 懒渲染：题面必渲染；解析区只在实际显示时渲染一次。
    // 2024 年全卷 1,271 处公式，首屏不渲染解析可省掉大半 KaTeX 开销。
    postRender() {
      const el = this.$refs.bodyEl
      if (!el) return
      el.querySelectorAll('.qline, .opt-table, .bigq > .stem, .bigq > .subs, .sec-intro, .sec-pool, .paper-note')
        .forEach((node) => renderMath(node))
      if (this.showAns && !this.ansRendered) {
        el.querySelectorAll('.ans').forEach((node) => renderMath(node))
        this.ansRendered = true
      }
    },
    setMode(v) {
      this.mode = v
      this.showAns = v !== 'q'
      this.$nextTick(() => this.postRender())
    },
    toggleAns() {
      this.showAns = !this.showAns
      this.mode = this.showAns ? (this.mode === 'q' ? 'both' : this.mode) : 'q'
    },
    printPaper() { window.print() },
    pdfUrl(withAns) { return APP_BASE + 'api/pdf/' + this.year + (withAns ? '/ans' : '/paper') },
    // 静态托管（GitHub Pages）下没有后端，探测 /api/health 失败即降级为浏览器打印。
    // 失败是预期内的，静默处理，不弹 toast。
    async probePdf() {
      try {
        const r = await fetch(APP_BASE + 'api/health', { cache: 'no-store' })
        const j = await r.json()
        this.pdfReady = !!(r.ok && j && j.ok)
      } catch (e) {
        this.pdfReady = false
      }
    },
    goto(id) {
      const el = document.getElementById(id)
      if (!el) return
      this.active = id
      // .bigq/.qgroup 开了 content-visibility:auto，离屏段落用估算高度（520px）占位，
      // 而解析段真实高度普遍远超估算——跳转后沿途段落陆续按真实尺寸渲染，
      // 目标位置会被「挤」着漂移，一次（甚至两帧后的补跳）都可能差出两千多像素
      // （只看解析模式实测）。这里逐帧跟着校正，直到目标在视口里的位置稳定为止；
      // 判据用元素自身的 top 而不是 scrollY——上方内容撑开时 scrollY 不变但目标会跑。
      let last = Infinity
      let n = 0
      const land = () => {
        el.scrollIntoView({ block: 'start', behavior: 'auto' })
        const t = el.getBoundingClientRect().top
        n++
        if (Math.abs(t - last) > 0.5 && n < 30) { last = t; requestAnimationFrame(land) }
      }
      land()
    },
    gotoTop() { window.scrollTo({ top: 0, behavior: 'smooth' }) },
    onScroll() {
      if (this._raf) return
      this._raf = requestAnimationFrame(() => {
        this._raf = null
        const ids = this.toc.map((t) => t.id)
        let cur = ''
        ids.forEach((id) => {
          const el = document.getElementById(id)
          // 阈值要大于 scroll-margin-top（160）：目录跳转后目标 top 停在 160，
          // 旧的 150 会把刚跳到的条目漏掉，高亮停在上一条——看起来就是「定位不准」
          if (el && el.getBoundingClientRect().top <= 165) cur = id
        })
        this.active = cur
      })
    }
  }
}
</script>
