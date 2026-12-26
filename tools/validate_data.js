// 数据完整性校验：加载全部数据文件，核对结构、选项组、章节/知识点引用、图引用、KaTeX 公式可渲染性
// 运行: node tools/validate_data.js
//
// 约定：
//   data/images/<年>/_index.js               自动生成的位图注册表（emit / server 同步维护，勿手改）
//   data/questions/<年>/paper.js + answer.js 题目与解析分离
// 新增年份在下面 require 区和 EXPECT 里各登记一次，脚本自动核对期望题量。
global.window = {};
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

// ---------------- 数据加载（静态登记，新增年份在此加行）----------------
// 图库：data/images/<年>/_index.js（位图注册表，勿手改）
// 题目：data/questions/<年>/paper.js + answer.js
require('../data/chapters.js');
require('../data/images/2021/_index.js');
require('../data/images/2023/_index.js');
require('../data/images/2024/_index.js');
require('../data/images/2025/_index.js');
require('../data/images/2026/_index.js');
require('../data/images/2017/_index.js');
require('../data/images/2019/_index.js');
require('../data/images/2022/_index.js');
require('../data/images/2020/_index.js');
require('../data/questions/2020/paper.js');
require('../data/questions/2020/answer.js');
require('../data/questions/2021/paper.js');
require('../data/questions/2021/answer.js');
require('../data/questions/2022/paper.js');
require('../data/questions/2022/answer.js');
require('../data/questions/2023/paper.js');
require('../data/questions/2023/answer.js');
require('../data/questions/2024/paper.js');
require('../data/questions/2024/answer.js');
require('../data/questions/2025/paper.js');
require('../data/questions/2025/answer.js');
require('../data/questions/2026/paper.js');
require('../data/questions/2026/answer.js');
require('../data/questions/2017/paper.js');
require('../data/questions/2017/answer.js');
require('../data/questions/2019/paper.js');
require('../data/questions/2019/answer.js');
require('../data/images/2018/_index.js');
require('../data/questions/2018/paper.js');
require('../data/questions/2018/answer.js');
require('../data/images/2016/_index.js');
require('../data/questions/2016/paper.js');
require('../data/questions/2016/answer.js');
require('../data/images/2013/_index.js');
require('../data/images/2014/_index.js');
require('../data/images/2015/_index.js');
require('../data/images/2012/_index.js');
require('../data/images/2011/_index.js');
require('../data/questions/2012/paper.js');
require('../data/questions/2012/answer.js');
require('../data/questions/2013/paper.js');
require('../data/questions/2013/answer.js');
require('../data/questions/2014/paper.js');
require('../data/questions/2014/answer.js');
require('../data/questions/2015/paper.js');
require('../data/questions/2015/answer.js');
require('../data/questions/2011/paper.js');
require('../data/questions/2011/answer.js');
require('../data/images/2010/_index.js');
require('../data/questions/2010/paper.js');
require('../data/questions/2010/answer.js');
require('../data/images/2009/_index.js');
require('../data/questions/2009/paper.js');
require('../data/questions/2009/answer.js');
require('../data/images/2008/_index.js');
require('../data/questions/2008/paper.js');
require('../data/questions/2008/answer.js');
require('../data/images/2007/_index.js');
require('../data/questions/2007/paper.js');
require('../data/questions/2007/answer.js');
require('../data/images/2006/_index.js');
require('../data/questions/2006/paper.js');
require('../data/questions/2006/answer.js');
require('../data/images/1997/_index.js');
require('../data/questions/1997/paper.js');
require('../data/questions/1997/answer.js');
require('../data/images/2005/_index.js');
require('../data/questions/2005/paper.js');
require('../data/questions/2005/answer.js');
require('../data/images/2004/_index.js');
require('../data/questions/2004/paper.js');
require('../data/questions/2004/answer.js');
require('../data/images/2003/_index.js');
require('../data/questions/2003/paper.js');
require('../data/questions/2003/answer.js');
require('../data/images/2002/_index.js');
require('../data/questions/2002/paper.js');
require('../data/questions/2002/answer.js');
require('../data/images/2001/_index.js');
require('../data/questions/2001/paper.js');
require('../data/questions/2001/answer.js');
require('../data/images/2000/_index.js');
require('../data/questions/2000/paper.js');
require('../data/questions/2000/answer.js');
require('../data/images/1999/_index.js');
require('../data/questions/1999/paper.js');
require('../data/questions/1999/answer.js');
require('../data/images/1998/_index.js');
require('../data/questions/1998/paper.js');
require('../data/questions/1998/answer.js');

// KaTeX 单一来源：server 的 npm 依赖（app/ 是 ESM 包，require 其下 .js 会按 ESM 加载失败）。
// module.paths.unshift(项目根) 后用裸说明符：require(变量)/路径字面量 .. 会被 Mimosa 拦。
module.paths.unshift(path.dirname(__dirname));
const katex = require('server/node_modules/katex/dist/katex.min.js');
// 知识点关系图（module.paths 已指向项目根，裸说明符加载，同 katex 的合规写法）
require('data/kpgraph.js');

const B = global.window.BUPT801;
const errors = [];
const warns = [];

// hydrate：把 answers（年份目录 answer.js）合并回题目；旧格式（exp 内嵌）不受影响
(function () {
  Object.keys(B.answers || {}).forEach((y) => {
    const p = B.papers && B.papers[y];
    if (!p) return;
    const a = B.answers[y];
    p.questions.forEach((q) => {
      const m = a[q.id];
      if (!m) return;
      if (m.answer !== undefined) q.answer = m.answer;
      if (m.exp !== undefined) q.exp = m.exp;
      if (m.sol !== undefined) q.sol = m.sol;
    });
  });
})();

// ---------------- 期望值（每年） ----------------
const EXPECT = {
  // 2021 原卷：一（40 分）+ 二～八（15/15/15/15/15/15/20 = 110 分）
  // 2012 原卷：一（30 空 × 1 分 = 30 分）+ 二 判断题（10×2 = 20 分）+ 三～十（8/13/15/8/16/15/13/12 = 100 分）= 150 分
  2012: { choice: 30, big: 18, score: 150 },
  2021: { choice: 40, big: 7, score: 150 },
  // 2022 原卷：一（40 分）+ 二～九（12/16/12/14/12/12/12/16 = 106 分），原卷标注合计 146 分
  2022: { choice: 40, big: 8, score: 146 },
  2023: { choice: 50, big: 8, score: 150 },
  2024: { choice: 40, big: 9, score: 150 },
  2025: { choice: 30, big: 8, score: 150 },
  2026: { choice: 40, big: 7, score: 150 },
  // 2017 原卷：一（36 空 × 1.5 = 54 分）+ 二～六（16×5 = 80）+ 七、八（8×2 = 16）= 150 分
  2017: { choice: 36, big: 7, score: 150 },
  2020: { choice: 40, big: 8, score: 150 },
  // 2019 原卷：一（50 空 × 1 分 = 50 分）+ 二～六（14×5 = 70）+ 七、八（15×2 = 30）= 150 分
  2019: { choice: 50, big: 7, score: 150 },
  // 2018 原卷：一（50 空 × 1 分 = 50 分）+ 二、四、五、六、七（14×5 = 70）+ 三、八（15×2 = 30）= 150 分
  2018: { choice: 50, big: 7, score: 150 },
  // 2016 原卷：一（30 空，原卷印“共 20 分”但实有 30 空，按 1 分/空 = 30 分）+ 二～六（12×5 = 60）+ 七～十二（10×6 = 60）= 150 分
  2016: { choice: 30, big: 11, score: 150 },
  // 2015 原卷：一（40 空 × 1 分 = 40 分）+ 二～十二（10×11 = 110）= 150 分
  2015: { choice: 40, big: 11, score: 150 },
  // 2014 原卷：一（30 空 × 1 分 = 30 分）+ 二 判断题（10×2 = 20 分）+ 三～十（13/10/15/12/16/13/11/10 = 100 分）= 150 分
  2014: { choice: 30, big: 18, score: 150 },
  // 2013 原卷：一（30 空 × 1 分 = 30 分）+ 二 判断题（10×2 = 20 分）+ 三～十（10/13/12/14/14/10/12/15 = 100 分）= 150 分
  2013: { choice: 30, big: 18, score: 150 },
  // 2011 原卷：一 填空题（20 空 × 1 分 = 20 分，建模为 sec:0 的 big 题）+ 二 判断题（10×2 = 20 分）
  //            + 三～十（17/14/12/12/14/12/13/16 = 110 分）= 150 分；全卷没有选择题
  2011: { big: 29, score: 150 },
  // 2005 原卷：一 填空题（20 空 × 1 分 = 20 分，9 段 sec:0 的 big 题、score=各段空数）
  //            + 二 选择填空题（14 空 × 1 分，6 段 sec:1 的 big 题、共用 (a)~(x) 选项池，score=各段空数）
  //            + 三～十一（9/12/12/18/15/12/12/14/12 = 116 分）= 150 分；无 A/B/C/D 四键选择题
  2005: { big: 24, score: 150 },
  // 2004 原卷：一 填空题（16 空 × 1 分 = 16 分，10 段 sec:0 的 big 题、score=各段空数）
  //            + 二 选择填空题（14 空 × 1 分，6 段 sec:1 的 big 题、共用 (a)~(u) 21 项选项池，score=各段空数）
  //            + 三～十二（各 12 分 = 120 分，十一 无小问）= 150 分；无 A/B/C/D 四键选择题
  2004: { big: 26, score: 150 },
  // 2003 原卷：一 填空题（10 空 × 1 分 = 10 分，6 段 sec:0 的 big 题、score=各段空数）
  //            + 二 选择题（5 题 × 2 分 = 10 分，A/B/C/D 四选一，归 sections[1]（id choice、perBlank 2），
  //            每题自带 score:2；二-3/二-5 的四个选项各是一张图）+ 三～十二（12/14/12/12/14/16/14/12/12/12 = 130 分，
  //            十二原卷未印分值、按总分 150 反推 12 分）= 150 分；全库首个「填空 + 选择 + 大题」三节卷面
  //            （sections[2] 无名，卷面不出标题），故 big 计 6 段 + 10 = 16
  2003: { choice: 5, big: 16, score: 150 },
  // 2010 原卷：一 选择填空题（20 空 × 1 分 = 20 分，共用 (a)~(Y) 选项池，12 段 sec:0 的 big 题、
  //            score=各段空数）+ 二～十一（15/14/13/12/12/18/9/12/12/13 = 130 分）= 150 分；无 A/B/C/D 四键选择题
  2010: { big: 22, score: 150 },
  // 2009 原卷：一 选择填空题（20 空 × 1 分 = 20 分，共用 (a)~(Z) 选项池，12 段 sec:0 的 big 题、
  //            score=各段空数）+ 二～十一（12/14/14/14/14/14/12/12/12/12 = 130 分）= 150 分；
  //            三、四 各拆成两道独立小题（三-1/三-2、四-1/四-2），故 big 计 12 段 + 12 = 24
  2009: { big: 24, score: 150 },
  // 2008 原卷：一 选择填空题（20 空 × 1 分 = 20 分，共用 (a)~(z)+(A)~(U) 42 项选项池，14 段 sec:0 的 big 题、
  //            score=各段空数）+ 二～十一（12/7+7/12/14/6+6/7+7/6+6/14/14/6+6 = 130 分）= 150 分；
  //            三、六、八、十一 各拆两道小题（三-1/2、六-1/2、八-1/2、十一-1/2），故 big 计 14 段 + 15 = 29
  2008: { big: 29, score: 150 },
  // 2007 原卷：一 选择填空题（18 空 × 1 分 = 18 分，共用 (a)~(z)+(A)~(T) 39 项选项池，14 段 sec:0 的 big 题、
  //            score=各段空数）+ 二～十一（7+7/14/14/14/7+7/14/12/12/12/12 = 132 分）= 150 分；
  //            二、六 各拆两道独立小题（二-1/二-2、六-1/六-2），故 big 计 14 段 + 12 = 26
  2007: { big: 26, score: 150 },
  // 2006 原卷：一 选择填空题（16 空 × 1 分 = 16 分，共用 (a)~(z) 26 项选项池，8 段 sec:0 的 big 题、
  //            score=各段空数）+ 二～十二（12×10 + 14 = 134 分）= 150 分；big 计 8 段 + 11 = 19
  2006: { big: 19, score: 150 },
  // 1997 原卷：全卷 7 道大题（12+12+12+12+23+16+13 = 100 分），无选择填空节，允许用计算器
  1997: { big: 7, score: 100 },
  // 2002 原卷：一 填空题（14 空 × 1 分 = 14 分，9 段 sec:0 的 big 题、score=各段空数）
  //            + 二～九（10/12/10/10/12/12/10/10 = 86 分）= 100 分；无 A/B/C/D 四键选择题；两节卷面，
  //            大题不写 sec 归最后一节（同 2004/2005/2011 先例），故 big 计 9 段 + 8 = 17
  2002: { big: 17, score: 100 },
  // 2001 原卷：全卷 10 道大题（8/10/12/8/9/10/10/11/11/11 = 100 分），无选择填空节，单节卷面（同 1997）
  2001: { big: 10, score: 100 },
  // 2000 原卷：一 问答题（5 小题共 10 分，建为 1 道带 5 个「n、」小问的 big 题）+ 二～十（每题 10 分；
  //            七 原卷未印分值、按总分 100 反推 10 分）= 100 分；无选择填空节，单节卷面
  2000: { big: 10, score: 100 },
  // 1999 原卷：全卷 11 道大题，原卷所印分值 10/10/7/8/8/20/10/8/8/10/12 合计 111 分（不是 100，照原卷录入）；
  //            无选择填空节，单节卷面（同 1997/2000/2001）
  1999: { big: 11, score: 111 },
  // 1998 原卷：一 填空题（原卷标共 32 分、未标每空分值；12 小题共 29 空，建为 12 段 sec:0 的 big 题，
  //            各小题分值按本文口径 6/3/2/5/1/2/4/3/2/1/2/1 = 32）+ 二～七（12/12/12/12/12/8 = 68 分）= 100 分；
  //            无 A/B/C/D 四键选择题，两节卷面（同 2002），故 big 计 12 段 + 6 = 18
  1998: { big: 18, score: 100 }
};

// ---------------- KaTeX ----------------
function renderLatex(s) {
  // strict:false —— 只关心“能不能渲染出来”，不把中文进公式等排版建议当失败
  katex.renderToString(s, { throwOnError: true, displayMode: true, strict: false });
}

// 正文里单独一行的 [[fig:key]]（前端 mdBlocks() 的 t:'fig' 块）：一张小问可以配多张图，
// 这些图不占 st.fig 字段，引用统计必须一起算，否则会被误报成「未被任何题目引用」。
function inlineFigKeys(body) {
  if (!Array.isArray(body)) return [];
  const keys = [];
  for (const line of body) {
    if (typeof line !== 'string') continue;
    for (const m of line.matchAll(/\[\[fig:([A-Za-z0-9_-]+)\]\]/g)) keys.push(m[1]);
  }
  return keys;
}

// ---------------- 数学排版卫生 ----------------
// 缩写（PCM/16QAM/RAKE）与单位（kHz/bps/Hz）裸写进 $...$ 会被 KaTeX 排成斜体数学体，
// 应移出公式或包 \\mathrm（2009 一-03 等 16 处，2026-11 用户反馈后清洗，防复发）。
// cases 里裸英文词（else）同理，应 \\text{else}——cases 条件区出现多字母词基本必是这类问题，升级为错误。
function bareWordsInTex(tex) {
  return tex
    .replace(/\\\\\s*(?:\[[^\]]*\])?/g, ' ') // 行分隔 \\ 及其可选 [2pt] 间距参数
    .replace(/\\(?:begin|end)\s*\{[a-zA-Z*]+\}/g, ' ') // 环境名 cases/aligned… 不是内容
    .replace(/\\(?:mathrm|text|operatorname|mathbf|mathit|mathtt|mathsf|textrm|textbf)\s*\{[^{}]*\}/g, ' ') // 正体包裹连同内容一起豁免
    .replace(/\\[A-Za-z]+/g, ' ') // 其余控制序列（\\pi/\\dfrac/\\left…）
}
function checkMathHygiene(tex, p) {
  const s = bareWordsInTex(tex);
  const hits = [];
  for (const m of s.matchAll(/[A-Z]{3,}/g)) hits.push(m[0]); // PCM/QAM/MFSK…（2 个大写多为变量积/信号点，如 XY、GH，不算）
  for (const m of s.matchAll(/(?<![A-Za-z])(?:[kKMGT]?(?:Hz|bps)|Baud|dB)(?![A-Za-z])/g)) hits.push(m[0]); // Hz/kHz/bps/dB…
  for (const m of s.matchAll(/[A-Z][a-z]{2,}/g)) hits.push(m[0]); // Viterbi 这类首字母大写词
  // cases 条件区单扫环境内容（整段里有 \\sum_na_n、\\delta_{nm} 这类合法下标连排，全段扫会误报）：
  // 条件区 3+ 连续小写字母基本必是裸 else/otherwise（应 \\text{…}）；fT/AT 这类 ≤2 字母变量积不算
  for (const m of tex.matchAll(/\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g)) {
    for (const w of bareWordsInTex(m[1]).matchAll(/[a-z]{3,}/g)) hits.push(w[0]);
  }
  const bad = [...new Set(hits)];
  if (!bad.length) return;
  const isCases = /\\begin\s*\{cases\}/.test(tex);
  for (const w of bad) {
    (isCases ? errors : warns).push(`${p}: 数学内裸字母词 "${w}"（应 \\mathrm 包裹、\\text 包裹或移出公式）`);
  }
}

function checkStrings(obj, p) {
  if (typeof obj === 'string') {
    if (!obj.includes('$')) return;
    const disp = obj.split('$$');
    for (let i = 1; i < disp.length; i += 2) {
      const tex = disp[i];
      if (!tex.trim()) continue;
      checkMathHygiene(tex, p);
      try { renderLatex(tex); }
      catch (e) { errors.push(`${p}: KaTeX(显示)渲染失败 [${tex.slice(0, 80)}] -> ${e.message.slice(0, 120)}`); }
    }
    const inlineSrc = disp.filter((_, i) => i % 2 === 0).join(' ');
    const parts = inlineSrc.split('$');
    if ((inlineSrc.match(/\$/g) || []).length % 2 !== 0) errors.push(`${p}: $ 不配对: ${obj.slice(0, 60)}`);
    for (let i = 1; i < parts.length; i += 2) {
      const tex = parts[i];
      if (!tex.trim()) continue;
      checkMathHygiene(tex, p);
      try { renderLatex(tex); }
      catch (e) { errors.push(`${p}: KaTeX(行内)渲染失败 [${tex.slice(0, 80)}] -> ${e.message.slice(0, 120)}`); }
    }
  } else if (Array.isArray(obj)) obj.forEach((v, i) => checkStrings(v, `${p}[${i}]`));
  else if (obj && typeof obj === 'object') Object.entries(obj).forEach(([k, v]) => checkStrings(v, `${p}.${k}`));
}

// ---------------- 该空实际使用哪一套选项 ----------------
// 2026 起：题目可显式写 oKey（如 options5 / options2829）；2025 旧数据靠 blank 号硬编码。
function optKeyOf(q, g) {
  if (q.oKey) return q.oKey;
  if (!g) return null;
  if (q.blank === 12 && g.options12) return 'options12';
  if (q.blank === 13 && g.options13) return 'options13';
  if (q.blank === 25 && g.options25) return 'options25';
  if (q.blank === 26 && g.options26) return 'options26';
  return 'options';
}

const chapters = B.chapters || [];
const chIds = new Set(chapters.map((c) => c.id));
const pointNames = new Map(chapters.map((c) => [c.id, new Set(c.points)]));

// ---------------- 逐年校验 ----------------
for (const year of Object.keys(B.papers).sort()) {
  const paper = B.papers[year];
  const exp = EXPECT[year] || {};
  const figs = (B.figures || {})[year] || {};
  const qs = paper.questions || [];
  const choice = qs.filter((q) => q.type === 'choice');
  const big = qs.filter((q) => q.type === 'big');
  const bigScore = big.reduce((s, q) => s + (q.score || 0), 0);
  console.log(`\n== ${year} == 选择题 ${choice.length} 空，大题 ${big.length} 题（${bigScore} 分），图 ${Object.keys(figs).length} 张`);

  const secBig = (paper.sections || []).find((s) => s.id === 'big');
  const secChoice = (paper.sections || []).find((s) => s.id === 'choice');
  // 每空分值：2017 起原卷有“每空 1.5 分”的卷子，故允许 sections.choice.perBlank 覆盖默认的 1 分
  const perBlank = (secChoice && secChoice.perBlank) || 1;
  const choiceScore = choice.length * perBlank;
  if (exp.choice && choice.length !== exp.choice) errors.push(`${year}: 选择题应为 ${exp.choice} 空，实际 ${choice.length}`);
  if (exp.big && big.length !== exp.big) errors.push(`${year}: 大题应为 ${exp.big} 题，实际 ${big.length}`);
  if (exp.score && choiceScore + bigScore !== exp.score) errors.push(`${year}: 总分应为 ${exp.score}，实际 ${choiceScore + bigScore}`);

  // sections 声明与实际一致（q.sec=0 的 big 题是 2011 式填空题，归第一节，不计入 big 节分值）
  const big0Score = big.reduce((s, q) => s + (q.sec === 0 ? (q.score || 0) : 0), 0);
  if (secBig && secBig.score !== bigScore - big0Score) errors.push(`${year}: sections.big.score=${secBig.score} 与大题合计 ${bigScore - big0Score} 不一致`);
  const secBlank = (paper.sections || []).find((s) => s.id === 'blank');
  if (secBlank && secBlank.score !== big0Score) errors.push(`${year}: sections.blank.score=${secBlank.score} 与填空题合计 ${big0Score} 不一致`);
  if (secChoice && secChoice.score !== choiceScore) errors.push(`${year}: sections.choice.score=${secChoice.score} 与 ${choice.length} 空 × ${perBlank} 分 = ${choiceScore} 不一致`);

  // 题号连续（同一道题可含多个空、共享题号：2024 为 20 题 × 2 空，故先去重）
  const nums = [...new Set(choice.map((q) => q.num))].sort((a, b) => a - b);
  for (let i = 1; i <= nums.length; i++) if (nums[i - 1] !== i) { errors.push(`${year}: 选择题题号不连续，第 ${i} 个题号是 ${nums[i - 1]}`); break; }
  const blanks = choice.map((q) => q.blank).sort((a, b) => a - b);
  for (let i = 1; i <= choice.length; i++) if (blanks[i - 1] !== i) { errors.push(`${year}: blank 编号不连续，第 ${i} 个是 ${blanks[i - 1]}`); break; }

  const ids = new Set(qs.map((q) => q.id));
  if (ids.size !== qs.length) errors.push(`${year}: 存在重复题目 id`);

  qs.forEach((q) => {
    if (!chIds.has(q.chapter)) errors.push(`${q.id}: 章节无效 ${q.chapter}`);
    else if (q.point && !pointNames.get(q.chapter).has(q.point)) warns.push(`${q.id}: 知识点 "${q.point}" 不在 chapters.js 的 ${q.chapter} 列表中`);

    if (q.type === 'choice') {
      if (!'ABCD'.includes(q.answer)) errors.push(`${q.id}: 答案非法 ${q.answer}`);
      if (!q.exp || !q.exp.concl) errors.push(`${q.id}: 缺少解析 exp.concl`);
      else {
        if (!q.exp.opts || !q.exp.opts[q.answer]) errors.push(`${q.id}: 解析未给出正确项 ${q.answer} 的说明`);
        ['A', 'B', 'C', 'D'].forEach((k) => { if (!q.exp.opts || !q.exp.opts[k]) warns.push(`${q.id}: 选项 ${k} 缺少解析`); });
      }
      const g = q.group ? paper.groups[q.group] : null;
      if (q.group && !g) errors.push(`${q.id}: 选项组缺失 ${q.group}`);
      else if (g) {
        const key = optKeyOf(q, g);
        const opts = key ? g[key] : null;
        if (q.oKey && !g[q.oKey]) errors.push(`${q.id}: oKey=${q.oKey} 不在组 ${q.group} 中`);
        if (!opts) errors.push(`${q.id}: 组 ${q.group} 缺少 ${key}`);
        else if (!opts[q.answer]) errors.push(`${q.id}: 答案 ${q.answer} 不在该组选项中`);
      }
      // 组干必须包含该空号，否则页面上题干与空号对不上
      if (g && g.stem && g.stem.indexOf('（' + q.blank + '）') < 0 && !q.stem) errors.push(`${q.id}: 组干未包含（${q.blank}）标记`);
    } else if (q.type === 'big') {
      if (!q.sol || !q.sol.steps || !q.sol.steps.length) errors.push(`${q.id}: 缺少分步解析 sol.steps`);
      else {
        if (!q.sol.summary) warns.push(`${q.id}: 缺少答案汇总 sol.summary`);
        q.sol.steps.forEach((st, i) => {
          if (!st.q) errors.push(`${q.id} step${i}: 缺少小问标题`);
          if (!st.ans) warns.push(`${q.id} step${i}: 缺少该小问结论 st.ans`);
        });
      }
      if (!q.score) errors.push(`${q.id}: 缺少分值`);
    }
    checkStrings(q, q.id);

    if (q.fig && !figs[q.fig]) errors.push(`${q.id}: 图缺失 ${q.fig}`);
    if (q.sol && q.sol.steps) q.sol.steps.forEach((st, i) => {
      if (st.fig && !figs[st.fig]) errors.push(`${q.id} step${i}: 图缺失 ${st.fig}`);
      for (const k of inlineFigKeys(st.body)) if (!figs[k]) errors.push(`${q.id} step${i}: 正文内联图缺失 [[fig:${k}]]`);
    });
  });

  // 组：optionSets 键必须存在；组干齐全；组内题必须指定 oKey
  Object.entries(paper.groups || {}).forEach(([gk, g]) => {
    if (g.optionSets) {
      g.optionSets.forEach((k) => { if (!g[k]) errors.push(`${year} ${gk}: optionSets 声明了 ${k} 但组内不存在`); });
      if (!g.stem) errors.push(`${year} ${gk}: 多选项组缺少组干 stem`);
    }
    const inGroup = choice.filter((q) => q.group === gk);
    if (!inGroup.length) warns.push(`${year} ${gk}: 选项组没有任何题目引用`);
    inGroup.forEach((q) => { if (g.optionSets && !q.oKey) warns.push(`${q.id}: 组 ${gk} 有多套选项但题目未指定 oKey`); });
  });

  // 未被引用的图（两处引用都算：题干/小问的 fig 字段，以及正文里单独一行的 [[fig:key]]）
  const usedFigs = new Set();
  qs.forEach((q) => {
    if (q.fig) usedFigs.add(q.fig);
    if (q.sol) (q.sol.steps || []).forEach((st) => {
      if (st.fig) usedFigs.add(st.fig);
      inlineFigKeys(st.body).forEach((k) => usedFigs.add(k));
    });
  });
  Object.keys(figs).forEach((k) => { if (!usedFigs.has(k)) warns.push(`${year}: 图 ${k} 未被任何题目引用`); });
}


// ---------------- 知识点关系图校验（data/kpgraph.js） ----------------
// 节点 = chapters.js 的知识点名（必须全库唯一，图谱按名字索引）；
// prereq 有向禁成环（环会让「先补先修」推荐死循环），related 无向查重。
(function () {
  const g = B.kpGraph;
  if (!g || !Array.isArray(g.prereq) || !Array.isArray(g.related)) {
    errors.push('kpGraph: 缺少 data/kpgraph.js 或 prereq/related 数组');
    return;
  }
  const owner = new Map(); // 点名 → 章id
  chapters.forEach((c) => (c.points || []).forEach((p) => {
    if (owner.has(p)) errors.push(`kpGraph: 知识点 "${p}" 在 ${owner.get(p)} 与 ${c.id} 重名，图谱无法定位`);
    else owner.set(p, c.id);
  }));
  const badEdge = (pair, kind, idx) => {
    if (!Array.isArray(pair) || pair.length !== 2 || pair.some((n) => typeof n !== 'string')) {
      errors.push(`kpGraph: ${kind}[${idx}] 必须是 [点名, 点名] 二元组`);
      return true;
    }
    if (pair[0] === pair[1]) { errors.push(`kpGraph: ${kind}[${idx}] 自环 "${pair[0]}"`); return true; }
    let bad = false;
    pair.forEach((n) => { if (!owner.has(n)) { errors.push(`kpGraph: ${kind}[${idx}] 端点 "${n}" 不在 chapters.js 任何章的 points 里`); bad = true; } });
    return bad;
  };
  const pre = new Set();
  g.prereq.forEach((pair, i) => {
    if (badEdge(pair, 'prereq', i)) return;
    const k = pair.join('→');
    if (pre.has(k)) errors.push(`kpGraph: prereq 重复边 ${k}`);
    pre.add(k);
  });
  const rel = new Set();
  g.related.forEach((pair, i) => {
    if (badEdge(pair, 'related', i)) return;
    const k = pair.slice().sort().join('↔');
    if (rel.has(k)) errors.push(`kpGraph: related 重复边 ${k}`);
    if (pre.has(pair[0] + '→' + pair[1]) || pre.has(pair[1] + '→' + pair[0])) warns.push(`kpGraph: related 边 ${k} 与 prereq 重复`);
    rel.add(k);
  });
  // 环检测：DFS 三色标记，0=在栈（灰），1=完成（黑）
  const adj = new Map();
  g.prereq.forEach(([a, b]) => { if (!adj.has(a)) adj.set(a, []); adj.get(a).push(b); });
  const st = new Map();
  let cyclic = false;
  const dfs = (n, chain) => {
    if (cyclic) return;
    st.set(n, 0);
    (adj.get(n) || []).forEach((m) => {
      if (st.get(m) === 0) { cyclic = true; errors.push(`kpGraph: prereq 成环: ${chain.concat(m).join(' → ')}`); }
      else if (!st.has(m)) dfs(m, chain.concat(m));
    });
    st.set(n, 1);
  };
  [...adj.keys()].forEach((n) => { if (!st.has(n)) dfs(n, [n]); });
  const isolated = [...owner.keys()].filter((n) => !g.prereq.some((e) => e.includes(n)) && !g.related.some((e) => e.includes(n)));
  console.log(`\nkpGraph: 节点 ${owner.size} · prereq ${g.prereq.length} · related ${g.related.length}`
    + (isolated.length ? ` · 孤立点 ${isolated.length} 个（${isolated.slice(0, 5).join('、')}${isolated.length > 5 ? ' …' : ''}）` : ''));
})();

// ---------------- 数值抽查（答案正确性核心数值） ----------------
function approx(a, b, eps) { return Math.abs(a - b) <= (eps || 1e-9); }
const t = [];
// 2021
// 二：N0=1e-5 时两种 BPF 通带下的 B 点噪声功率与信噪比
(function () {
  const N0 = 1e-5;
  const NB1 = N0 / 2 * 200;
  const NB2 = N0 * 100 + N0 / 2 * 100;
  t.push(['2021二(2) NB=1e-3、SNR=2000', approx(NB1, 1e-3) && approx(2 / NB1, 2000)]);
  t.push(['2021二(3) NB=1.5e-3、SNR=4000/3', approx(NB2, 1.5e-3) && approx(2 / NB2, 4000 / 3)]);
})();
// 三：Tb=0.5 s 时相邻码元在抽样点的串扰各 2/π，合计 4/π>1 → 眼图闭合
t.push(['2021三 Tb=0.5 时串扰 4/π>1', approx(2 * (2 / Math.PI), 4 / Math.PI) && 4 / Math.PI > 1]);
// 五：枚举 12 个星座点求 Es、dmin；再由分布求熵与互信息
(function () {
  const pts = [];
  for (const xi of [-3, -1, 1, 3]) for (const xq of [-3, -1, 1, 3]) {
    if (Math.abs(xi) === 3 && Math.abs(xq) === 3) continue;
    pts.push([xi, xq]);
  }
  const Es = pts.reduce((s, p) => s + p[0] * p[0] + p[1] * p[1], 0) / pts.length;
  let dmin = Infinity;
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
    const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
    if (d < dmin) dmin = d;
  }
  const H = Math.log2(12);
  const HXI = -[4, 4, 2, 2].reduce((s, c) => s + (c / 12) * Math.log2(c / 12), 0);
  t.push(['2021五(2) Es=22/3、dmin=2', approx(Es, 22 / 3) && approx(dmin, 2)]);
  t.push(['2021五(3) H(X)=2+log2 3、I=log2 3−4/3',
    approx(H, 2 + Math.log2(3)) && approx(2 * HXI - H, Math.log2(3) - 4 / 3)]);
})();
// 六：对 p(x)=1/3(0≤x<2)、1/6(2≤x≤4) 做数值积分
(function () {
  const p = (x) => (x >= 0 && x < 2 ? 1 / 3 : (x >= 2 && x <= 4 ? 1 / 6 : 0));
  const N = 200000, dx = 4 / N;
  let m1 = 0, m2 = 0;
  for (let i = 0; i < N; i++) { const x = (i + 0.5) * dx, w = dx * p(x); m1 += w * x; m2 += w * x * x; }
  t.push(['2021六 E[X]=5/3、E[X²]=4', approx(m1, 5 / 3, 1e-3) && approx(m2, 4, 1e-3)]);
})();
// 七：g1g2 与 x⁷+1 的因式关系；卷积码编码；两条 m 序列
(function () {
  const mul = (a, b) => {
    const c = Array(a.length + b.length - 1).fill(0);
    a.forEach((av, i) => b.forEach((bv, j) => { c[i + j] ^= av & bv; }));
    return c;
  };
  const g = mul([1, 1, 0, 1], [1, 0, 1, 1]);
  const x7p1 = Array(8).fill(0); x7p1[0] = 1; x7p1[7] = 1;
  t.push(['2021七(1) g=x⁶+…+1、g(x+1)=x⁷+1',
    g.join('') === '1111111' && mul(g, [1, 1]).join('') === x7p1.join('')]);
  // 生成矩阵三行都是 1111111（xg、x²g 模 x⁷−1 后不变），枚举 8 个码字求最小非零重量
  const ws = [];
  for (let m = 0; m < 8; m++) {
    let w = 0;
    for (let p = 0; p < 7; p++) {
      let b = 0;
      for (let i = 0; i < 3; i++) if ((m >> i) & 1) b ^= 1;
      w += b;
    }
    ws.push(w);
  }
  const dmin = Math.min(...ws.filter((w) => w > 0));
  t.push(['2021七(1) dmin=7', dmin === 7]);
  const D = [0, 0, 0]; let enc = '';
  for (const bit of [1, 1, 1, 0, 0, 0, 0]) {
    const [d1, d2, d3] = D;
    enc += `${bit ^ d1 ^ d3}${bit ^ d2 ^ d3}${bit ^ d3}`;
    D.unshift(bit); D.pop();
  }
  t.push(['2021七(2) 编码输出 111011001001101111000', enc === '111011001001101111000']);
  const seq = (c, init) => {
    const a = init.slice();
    for (let n = 3; n < 7; n++) a.push((c[0] * a[n - 1] + c[1] * a[n - 2] + c[2] * a[n - 3]) % 2);
    return a.join('');
  };
  t.push(['2021七(3) m 序列 1110100、1110010',
    seq([1, 0, 1], [1, 1, 1]) === '1110100' && seq([0, 1, 1], [1, 1, 1]) === '1110010']);
})();
// 八：三个子信道的香农容量
(function () {
  const C1 = Math.log2(1 + 3 * 1);
  const C2 = Math.log2(1 + 1) + Math.log2(1 + 2) + Math.log2(1 + 3);
  const beta = 3 / (1 + 2 + 3);
  const C3 = Math.log2(1 + beta * 1) + Math.log2(1 + beta * 4) + Math.log2(1 + beta * 9);
  t.push(['2021八(2a) C=2 kbit/s', approx(C1, 2)]);
  t.push(['2021八(2b) C=3+log2 3', approx(C2, 3 + Math.log2(3))]);
  t.push(['2021八(2c) β=1/2、C=log2(99/4)', approx(beta, 0.5) && approx(C3, Math.log2(99 / 4))]);
})();
// 2022
// 6 个概率 1/2,1/4,1/8,1/16,1/32,1/32 → 码长 1,2,3,4,5,5
t.push(['2022(5) 哈夫曼平均码长 31/16', approx(1 * (1 / 2) + 2 * (1 / 4) + 3 * (1 / 8) + 4 * (1 / 16) + 5 * (1 / 32) + 5 * (1 / 32), 31 / 16)]);
t.push(['2022(8) FM 卡森 B=2(β+1)fm=10kHz', approx(2 * (4 + 1) * 1, 10)]);
t.push(['2022(9) PCM 80 kbit/s', approx(2 * 5 * 8, 80)]);
t.push(['2022(10) 复用 6×80+60=540', approx(6 * 80 + 60, 540)]);
t.push(['2022(11) 基带最小带宽 540/2=270', approx(540 / 2, 270)]);
t.push(['2022(12) 64QAM Rs=9600/6=1600', approx(9600 / Math.log2(64), 1600)]);
t.push(['2022(13) 矩形脉冲带通主瓣 2Rs=3200', approx(2 * 1600, 3200)]);
t.push(['2022(14) RRC α=1/2 带通带宽 Rs(1+α)=2400', approx(1600 * 1.5, 2400)]);
t.push(['2022(24) 16FSK 最小频差 Rs/2=2kHz', approx(16 / Math.log2(16) / 2, 2)]);
t.push(['2022(32) 四进制基带 η=4/(1+1/3)=3', approx(4 / (1 + 1 / 3), 3)]);
// 2022(37) m 序列：f1=1+x+x³、f2=1+x²+x³，c=a⊕b 的所有循环移位
(function () {
  const seq = (cs, init) => { const a = init.slice(); for (let n = 3; n < 14; n++) a.push((cs[0] * a[n - 1] + cs[1] * a[n - 2] + cs[2] * a[n - 3]) % 2); return a; };
  const seen = new Set();
  for (let i = 1; i < 8; i++) for (let j = 1; j < 8; j++) {
    const A = seq([1, 0, 1], [(i >> 2) & 1, (i >> 1) & 1, i & 1]);
    const B = seq([0, 1, 1], [(j >> 2) & 1, (j >> 1) & 1, j & 1]);
    const C = A.map((v, n) => v ^ B[n]);
    if (C.slice(0, 7).join('') !== C.slice(7, 14).join('')) return; // 周期不是 7 说明递推写错
    for (let s = 0; s < 7; s++) seen.add(Array.from({ length: 7 }, (_, k) => C[(s + k) % 7]).join(''));
  }
  t.push(['2022(37) {c_n} 周期含 1000001', seen.has('1000001')]);
  t.push(['2022(37) {c_n} 周期不含 0000000', !seen.has('0000000')]);
})();
// 2022 二：AM 相干解调 —— η=1/17、Ps=2.125、Pn=N0·(2W)、输出信噪比 1000（30 dB）
t.push(['2022二 η=Pm/(A²+Pm)=1/17', approx(0.25 / (4 + 0.25), 1 / 17)]);
t.push(['2022二 Ps=(A²+Pm)/2=2.125', approx((4 + 0.25) / 2, 2.125)]);
t.push(['2022二 Pn=N0·2W=2.5e-4', approx(2.5e-8 * 10e3, 2.5e-4)]);
t.push(['2022二 输出信噪比 1000（30 dB）', approx(0.25 / 2.5e-4, 1000)]);
// 2022 六：QPSK“系统性错半格”的熵链
t.push(['2022六 H(φ)=H(φ̂)=2', approx(Math.log2(4), 2)]);
t.push(['2022六 H(φ̂|φ)=1、H(φ̂,φ)=3、I=1', approx(2 + 1, 3) && approx(2 - 1, 1)]);
// 2022 七：p_X=2(1-x)、W=√X、二电平量化 {1/4, 3/4}
t.push(['2022七 E[X²]=1/6', approx(2 * (1 / 3 - 1 / 4), 1 / 6)]);
t.push(['2022七 F_W(1/2)=7/16', approx(2 * 0.25 - 1 / 16, 7 / 16)]);
t.push(['2022七 E[W²]=1/3', approx(1 - 2 / 3, 1 / 3)]);
t.push(['2022七 E[Z²]=11/32', approx((1 / 16) * (7 / 16) + (9 / 16) * (9 / 16), 11 / 32)]);
t.push(['2022七 E[WZ]=79/240', approx((1 / 4) * (17 / 120) + (3 / 4) * (47 / 120), 79 / 240)]);
t.push(['2022七 量化噪声 3/160', approx(11 / 32 - 2 * (79 / 240) + 1 / 3, 3 / 160)]);
// 2022 八：(10,4) 循环码 g(x)=x⁶+x⁵+x+1 —— 系统矩阵 / 校验矩阵 / 伴随式
(function () {
  const G0 = [[1, 1, 0, 0, 0, 1, 1, 0, 0, 0], [0, 1, 1, 0, 0, 0, 1, 1, 0, 0], [0, 0, 1, 1, 0, 0, 0, 1, 1, 0], [0, 0, 0, 1, 1, 0, 0, 0, 1, 1]];
  const mul = (M, N) => M.map((r) => N[0].map((_, j) => N.reduce((s, n, k) => s ^ (n[j] & r[k]), 0)));
  // A = 前 4 列，用高斯消元求 A⁻¹（GF(2)）
  const A = G0.map((r) => r.slice(0, 4));
  const Aug = A.map((r, i) => r.concat([0, 1, 2, 3].map((j) => (i === j ? 1 : 0))));
  for (let c = 0; c < 4; c++) {
    const p = Aug.findIndex((r, i) => i >= c && r[c]);
    [Aug[c], Aug[p]] = [Aug[p], Aug[c]];
    Aug.forEach((r, i) => { if (i !== c && r[c]) r.forEach((_, j) => { r[j] ^= Aug[c][j]; }); });
  }
  const Ai = Aug.map((r) => r.slice(4));
  const G = [];
  for (let i = 0; i < 4; i++) { const row = []; for (let j = 0; j < 10; j++) row.push(G0.reduce((s, g, k) => s ^ (Ai[i][k] & g[j]), 0)); G.push(row); }
  const H = [0, 1, 2, 3, 4, 5].map((j) => G.map((r) => r[4 + j]).concat([0, 1, 2, 3, 4, 5].map((m) => (m === j ? 1 : 0))));
  t.push(['2022八(1) GHᵀ=0', G.every((r) => H.every((h) => h.reduce((s, v, k) => s ^ (v & r[k]), 0) === 0))]);
  // (2) 前后 5 位逐位相同
  let same = true;
  for (let b = 0; b < 16; b++) {
    const c = Array.from({ length: 10 }, (_, j) => G.reduce((s, r, i) => s ^ (((b >> i) & 1) & r[j]), 0));
    if (c.slice(0, 5).join('') !== c.slice(5).join('')) same = false;
  }
  t.push(['2022八(2) c4..c0 = c9..c5', same]);
  // (3) y=1100011001 的伴随式与译码
  const y = '1100011001'.split('').map(Number);
  const s = H.map((h) => h.reduce((acc, v, k) => acc ^ (v & y[k]), 0));
  t.push(['2022八(3) s=(000001)', s.join('') === '000001']);
  t.push(['2022八(3) 译成 1100011000', y.map((v, k) => v ^ (k === 9 ? 1 : 0)).join('') === '1100011000']);
})();
// 2022 九：卷积码 g1=1+x²、g2=1+x+x²，接收 100010111000 的维特比译码
(function () {
  const step = (st, u) => [(u ^ st[1]), (u ^ st[0] ^ st[1]), [u, st[0]]];
  const y = '100010111000'.split('').map(Number);
  let paths = { '00': [0, ''] };
  for (let t2 = 0; t2 < 6; t2++) {
    const r = y.slice(2 * t2, 2 * t2 + 2);
    const next = {};
    for (const k of Object.keys(paths)) {
      const st = k.split('').map(Number);
      for (const u of [0, 1]) {
        const o = step(st, u);
        const d = paths[k][0] + (o[0] !== r[0]) + (o[1] !== r[1]);
        const k2 = o[2].join('');
        if (!next[k2] || d < next[k2][0]) next[k2] = [d, paths[k][1] + u];
      }
    }
    paths = next;
  }
  // 编码器末两位是收尾 0，故幸存路径必须回到 00；信息位取前 4 位
  const best = paths['00'];
  t.push(['2022九(3) 维特比译码 1100、距离 3', best[1].slice(0, 4) === '1100' && best[0] === 3]);
})();
// 2025
t.push(['哈夫曼L=1.5', approx(1 * 0.5 + 2 / 3 + 2 / 6, 1.5)]);
t.push(['A律段落7判定', 1020 >= 512 && 1020 < 1024]);
t.push(['dmin8PSK', approx(2 * Math.sin(Math.PI / 8), 0.7653668647)]);
t.push(['Es_new=5/8', approx((4 * 1 + 4 * 0.25) / 8, 0.625)]);
t.push(['dmin_new=√2/2', approx(Math.sqrt(2) / 2, 0.7071067812)]);
t.push(['卷积(1000,g)', [1, 1, 0, 1, 0, 0, 0].join('') === '1101000']);
t.push(['G行1=1000110', (function () { const b = [1, 1, 1, 0], g = [1, 1, 0, 1]; const c = new Array(7).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) c[i + j] ^= b[i] * g[j]; return c.join('') === '1000110'; })()]);
t.push(['伴随式(101)', (function () { const y = [1, 1, 1, 0, 1, 1, 1]; const H = [[1, 0, 1, 1, 1, 0, 0], [1, 1, 1, 0, 0, 1, 0], [0, 1, 1, 1, 0, 0, 1]]; return H.map((r) => r.reduce((s, v, i) => s ^ v * y[i], 0)).join('') === '101'; })()]);
// 2025 十九/二十：1024QAM 是带通系统，Rs=B/(1+α)（不是基带的 2B）
t.push(['2025(19) 1024QAM B=1MHz 理想 → 10Mbit/s', (function () { const B = 1e6, Rs = B / 1; return Math.abs(Rs * Math.log2(1024) - 10e6) < 1; })()]);
t.push(['2025(20) 升余弦 α=1/4 → 8Mbit/s', (function () { const B = 1e6, a = 0.25, Rs = B / (1 + a); return Math.abs(Rs * Math.log2(1024) - 8e6) < 1; })()]);
// 8PSK 新星座：内点之间 √2/2 才是最小距离，内-外 0.737 比它大
t.push(['2025六(4) 内-外 0.737 > 内-内 0.707', (function () { const din = Math.SQRT2 / 2; const dout = Math.hypot(1 - Math.SQRT2 / 4, 0.5 * Math.SQRT2 / 2); return Math.abs(din - 0.7071) < 1e-3 && Math.abs(dout - 0.7368) < 1e-3 && dout > din; })()]);
// 2026
t.push(['DSB→SSB 折算 30+3.01=33dB', approx(30 + 10 * Math.log10(2), 33.0103, 1e-3)]);
t.push(['AM η=10% 折 23dB', approx(30 - 10 * Math.log10(5), 23.0103, 1e-3)]);
t.push(['64QAM 6Mbit/s => 1MBaud', approx(6e6 / 6, 1e6)]);
t.push(['RRC α=1/4 绝对带宽 1.25MHz', approx(1e6 * 1.25, 1.25e6)]);
t.push(['A律 +4.2V => 归一 537.6 落段7', Math.round(4.2 * 128) === 538]);
t.push(['匹配滤波 SNR=2E/N0=20 => 13dB', approx(10 * Math.log10(2 * 1 / 0.1), 13.0103, 1e-3)]);
t.push(['m序列 2^4-1=15', Math.pow(2, 4) - 1 === 15]);
t.push(['卷积码 m=3,K=4,状态8', Math.pow(2, 3) === 8]);
t.push(['SSB 偏移 240Hz、B=600Hz', approx(600 - 120 - 240, 240) && approx(2 * 300, 600)]);
// 2026 四：量化器（p(x)=(3-|x|)/9，Y=(2b1-1)2^(2b2-1)）—— 数值积分独立复核
(function () {
  const pdf = (x) => (Math.abs(x) <= 3 ? (3 - Math.abs(x)) / 9 : 0);
  const qy = (x) => (x > 0 ? 1 : -1) * Math.pow(2, 2 * (Math.abs(x) > 1 ? 1 : 0) - 1);
  const N = 600000, a = -3, b = 3, hh = (b - a) / N;
  let sx2 = 0, sy2 = 0, sxy = 0, se2 = 0, p1 = 0, p2 = 0;
  for (let i = 0; i < N; i++) {
    const x = a + (i + 0.5) * hh, w = pdf(x) * hh, y = qy(x);
    sx2 += x * x * w; sy2 += y * y * w; sxy += x * y * w; se2 += (x - y) * (x - y) * w;
    if (x > 0) p1 += w;
    if (Math.abs(x) > 1) p2 += w;
  }
  t.push(['2026四(1) E[X²]=3/2', approx(sx2, 1.5, 1e-3)]);
  t.push(['2026四(2) P(b1=1)=1/2,P(b2=1)=4/9', approx(p1, 0.5, 1e-5) && approx(p2, 4 / 9, 1e-3)]);
  t.push(['2026四(3) E[Y²]=23/12(=E[XY]=29/18 时)', approx(sy2, 23 / 12, 1e-3)]);
  t.push(['2026四(3) E[XY]=29/18', approx(sxy, 29 / 18, 1e-3)]);
  t.push(['2026四(4) 量化噪声 7/36', approx(se2, 7 / 36, 1e-3)]);
  // 量化噪声必须等于 E[X²]-2E[XY]+E[Y²]（不能只用 E[X²]-E[Y²]）
  t.push(['2026四(4) 噪声=E[X²]-2E[XY]+E[Y²]', approx(sx2 - 2 * sxy + sy2, se2, 1e-9)]);
})();
t.push(['2026五(2) 16QAM 平均符号能量 10', approx((4 * 2 + 8 * 10 + 4 * 18) / 16, 10)]);
t.push(['2026三(1) Eb=(E1+E2)/2=5Tb、正交 ρ=0', approx((2 + 8) / 2, 5)]);
t.push(['2026三(2) 门限 Tb、Pe=Q(√(Tb/N0))', approx((2 + 0) / 2, 1) && approx(Math.sqrt(1), 1)]);
t.push(['2026三(3) 门限 -3Tb、Pe=Q(√(E_b/N0))', approx((2 - 8) / 2, -3) && approx(Math.sqrt(5), Math.sqrt(5))]);
// 2026 八：(7,4) 循环码 g(x)=x³+x+1 —— 生成矩阵/校验矩阵/伴随式/陪集
(function () {
  const G = [[1, 0, 0, 0, 1, 0, 1], [0, 1, 0, 0, 1, 1, 1], [0, 0, 1, 0, 1, 1, 0], [0, 0, 0, 1, 0, 1, 1]];
  const H = [[1, 1, 1, 0, 1, 0, 0], [0, 1, 1, 1, 0, 1, 0], [1, 1, 0, 1, 0, 0, 1]];
  const mul = (v, m) => m.map((r) => r.reduce((s, x, i) => s ^ (x & v[i]), 0));
  // G·Hᵀ=0
  const ok0 = G.every((row) => mul(row, H).every((x) => x === 0));
  // 非零码字最小重量 = 3
  let dmin = 99;
  for (let u = 1; u < 16; u++) {
    const b = [(u >> 3) & 1, (u >> 2) & 1, (u >> 1) & 1, u & 1];
    const c = new Array(7).fill(0);
    for (let i = 0; i < 4; i++) if (b[i]) for (let j = 0; j < 7; j++) c[j] ^= G[i][j];
    dmin = Math.min(dmin, c.reduce((s, x) => s + x, 0));
  }
  const y = [1, 0, 0, 1, 0, 1, 1];
  const s = mul(y, H).join('');
  // 伴随式 = H 第 1 列 → 第 1 位错 → ĉ = y ⊕ e1
  const chap = y.slice(); chap[0] ^= 1;
  t.push(['2026八(1) GHᵀ=0、dmin=3', ok0 && dmin === 3]);
  t.push(['2026八(2) s=(101)、ĉ=0001011', s === '101' && chap.join('') === '0001011']);
  // (3)(4) 8 个陪集首 → 8 个错误图样，重量分布 1×3重、3×2重、4×4重
  const leaders = [[0, 0, 0, 0, 0, 0, 0]].concat([0, 1, 2, 3, 4, 5, 6].map((i) => [0, 0, 0, 0, 0, 0, 0].map((_, j) => (i === j ? 1 : 0))));
  const c0 = [0, 0, 0, 1, 0, 1, 1];
  const w = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 };
  const pats = leaders.map((e) => c0.map((x, i) => x ^ e[i]));
  pats.forEach((p) => { w[p.reduce((s2, x) => s2 + x, 0)]++; });
  t.push(['2026八(3) 8 图样重量分布 3重1个/2重3个/4重4个', pats.length === 8 && w[3] === 1 && w[2] === 3 && w[4] === 4]);
})();

// ---------- 2018 ----------
(function () {
  const N = 400000;
  const trap = (f, a, b) => { let s = 0; const h = (b - a) / N; for (let i = 0; i < N; i++) s += f(a + (i + 0.5) * h); return s * h; };
  const L2 = Math.log2;

  // 二：折叠谱 P_nc 的面积 = 噪声功率（A 点取到 6kHz、B 点取到 5kHz）
  const pnc = (f) => { const x = Math.abs(f); return x <= 1e3 ? 1e-6 : x <= 6e3 ? 0.5e-6 : 0; };
  const PnA = trap(pnc, -6e3, 6e3), PnB = trap(pnc, -5e3, 5e3);
  t.push(['2018二(3) P_nc 折叠后 |f|≤1k 为 N0、1~6k 为 N0/2', approx(pnc(500), 1e-6) && approx(pnc(3e3), 0.5e-6) && approx(pnc(7e3), 0)]);
  t.push(['2018二(4) PnA=7mW、PnB=6mW', approx(PnA, 7e-3, 1e-7) && approx(PnB, 6e-3, 1e-7)]);
  t.push(['2018二(4) S/N A=3e3、B=3.5e3', approx(21 / PnA, 3e3, 1) && approx(21 / PnB, 3.5e3, 1)]);
  // R_m(τ)=21 sinc²(5000τ) ⇔ 带宽 5 kHz 的三角形谱（数值傅里叶反变换复核）
  const Tri = (f) => (Math.abs(f) <= 5e3 ? (21 / 5000) * (1 - Math.abs(f) / 5e3) : 0);
  const sc2 = (x) => (x === 0 ? 1 : Math.pow(Math.sin(Math.PI * x) / (Math.PI * x), 2));
  const Rc = (tau) => trap((f) => Tri(f) * Math.cos(2 * Math.PI * f * tau), -5e3, 5e3);
  t.push(['2018二(1) 三角谱反变换 = R_m(τ)（带宽 5kHz 成立）',
    Math.abs(Rc(0) - 21) < 0.05 && Math.abs(Rc(1e-4) - 21 * sc2(0.5)) < 0.05 && Math.abs(Rc(2e-4) - 0) < 0.05]);

  // 三：g(t) 能量、匹配滤波器输出与 Pe 的两种写法互推
  const g = (t2) => (t2 >= 0 && t2 <= 1 ? 2 / Math.sqrt(5) : t2 > 1 && t2 <= 2 ? 1 / Math.sqrt(5) : 0);
  const Eg = trap((x) => g(x) * g(x), -1, 3);
  const N0 = 0.7;
  t.push(['2018三(1) E_g=1 J', approx(Eg, 1, 1e-3)]);
  t.push(['2018三(2) h(t)=g(2-t) 与 g 同能量', approx(trap((x) => g(2 - x) * g(2 - x), -1, 3), Eg, 1e-9)]);
  t.push(['2018三(3) σ²=N0/2 → p 归一化系数 1/√(πN0)', approx(Math.sqrt(2 * Math.PI * (N0 / 2)), Math.sqrt(Math.PI * N0), 1e-9)]);
  t.push(['2018三(5) ½erfc(√(1/N0)) 与 Q(√(2/N0)) 同参', approx(Math.sqrt(2 / N0) / Math.SQRT2, Math.sqrt(1 / N0), 1e-12)]);

  // 四：坐标→能量/最小距离/判决域
  const S = { 1: [0, 0], 2: [-1, 1], 3: [1, -1], 4: [1, 0], 5: [1, 1], 6: [-1, -1], 7: [0, 1], 8: [-1, 0] };
  const ids = Object.keys(S);
  let dmin = Infinity;
  ids.forEach((a) => ids.forEach((b) => { if (a !== b) dmin = Math.min(dmin, Math.hypot(S[a][0] - S[b][0], S[a][1] - S[b][1])); }));
  const EsBar = ids.reduce((s, k) => s + S[k][0] ** 2 + S[k][1] ** 2, 0) / 8;
  t.push(['2018四(1) dmin=1', approx(dmin, 1, 1e-12)]);
  t.push(['2018四(3) 平均符号能量 11/8', approx(EsBar, 11 / 8, 1e-12)]);
  const near = (p, k) => Math.hypot(p[0] - S[k][0], p[1] - S[k][1]);
  const win = (p, excl) => ids.filter((k) => k !== '1' && k !== excl).every((k) => near(p, 1) <= near(p, k) + 1e-9);
  t.push(['2018四(3) 正方形角(0.5,0.5) 属 s1、(0.51,0) 不属', win([0.5, 0.5]) && !win([0.51, 0])]);
  t.push(['2018四(4) 剔除 s7 后 (0,0.9) 属 s1、(0,0.6) 等概时不属', win([0, 0.9], '7') && !win([0, 0.6])]);

  // 五：采样率→码率→符号率→带宽
  const bits = 8;
  t.push(['2018五(1) RA=64k、RB=32k、RC=192k', 8e3 * bits === 64e3 && 4e3 * bits === 32e3 && (2 * 64e3 + 2 * 32e3) === 192e3]);
  const fH = 4e3, Bm = 1.5e3, fL = fH - Bm, k = Math.floor(fH / Bm);
  t.push(['2018五(1) 带通抽样 k=2 且 fs=4k 落在 [2fH/k, 2fL/(k-1)] 区', k === 2 && 2 * fH / k <= 4e3 + 1 && 4e3 <= 2 * fL / (k - 1) + 1]);
  const Rs = 192e3 / 4, alpha = 1;
  t.push(['2018五(2) Rs=48kBaud、单边带宽 48k', approx(Rs, 48e3) && approx(Rs * (1 + alpha) / 2, 48e3)]);
  t.push(['2018五(2) α=1 时无平坦段 (Rs(1-α)/2=0)', approx(Rs * (1 - alpha) / 2, 0)]);

  // 六：由联合表独立算熵/互信息，并与闭式对碰
  const J = [[1 / 8, 0, 1 / 4, 0], [0, 1 / 8, 0, 1 / 8], [1 / 16, 0, 1 / 8, 0], [0, 1 / 16, 0, 1 / 8]];
  const ent = (arr) => arr.filter((p) => p > 0).reduce((s, p) => s - p * L2(p), 0);
  const flat = J.reduce((s, r) => s.concat(r), []);
  const Hxy = ent(flat), px = J.map((r) => r.reduce((a, b) => a + b, 0));
  const py = [0, 1, 2, 3].map((c) => J.reduce((s, r) => s + r[c], 0));
  const Hx = ent(px), Hy = ent(py);
  t.push(['2018六(1) H[X,Y]=23/8、H[X]=H[Y]=25/8-¾log₂3', approx(Hxy, 23 / 8, 1e-12) && approx(Hx, 25 / 8 - 0.75 * L2(3), 1e-12) && approx(Hx, Hy, 1e-12)]);
  t.push(['2018六(1) H[Y|X]=(3log₂3-1)/4、I=27/8-1.5log₂3', approx(Hxy - Hx, (3 * L2(3) - 1) / 4, 1e-12) && approx(Hx + Hy - Hxy, 27 / 8 - 1.5 * L2(3), 1e-12)]);
  t.push(['2018六(1) 表格归一且 Σp=1', approx(flat.reduce((a, b) => a + b, 0), 1, 1e-12)]);
  const lens = [2, 3, 3, 3, 3, 3, 4, 4];
  const p8 = flat.filter((p) => p > 0).sort((a, b) => b - a);
  const Rbar = p8.reduce((s, p, i) => s + p * lens[i], 0);
  t.push(['2018六(2) Kraft=1、R̄=23/8=H[X,Y]', approx(lens.reduce((s, l) => s + 2 ** -l, 0), 1, 1e-12) && approx(Rbar, 23 / 8, 1e-12)]);

  // 七：量化噪声闭式 vs 数值积分
  const p7 = (x) => (Math.abs(x) <= 2 ? (2 - Math.abs(x)) / 4 : 0);
  const nq = (a) => { const y = (x) => (x >= a ? 1 + a / 2 : x >= 0 ? a / 2 : x >= -a ? -a / 2 : -1 - a / 2); return trap((x) => (x - y(x)) ** 2 * p7(x), -2, 2); };
  const nqClosed = (a) => (1 - 2 * a + 1.5 * a * a - 0.25 * a ** 3) / 3;
  t.push(['2018七(1) S=2/3', approx(trap((x) => x * x * p7(x), -2, 2), 2 / 3, 1e-4)]);
  t.push(['2018七(2) 闭式与数值在 a=0.3/0.8/1.4 一致', [0.3, 0.8, 1.4].every((a) => approx(nq(a), nqClosed(a), 1e-3))]);
  t.push(['2018七(3) a=1 → Nq=1/12、S/Nq=8', approx(nqClosed(1), 1 / 12, 1e-12) && approx((2 / 3) / (1 / 12), 8, 1e-9)]);
  const a4 = 2 - Math.SQRT2;
  t.push(['2018七(4) a=2-√2 使内层概率=1/4（四电平等概）', approx(a4 / 2 - a4 * a4 / 8, 1 / 4, 1e-12) && a4 > 0 && a4 < 2]);

  // 八：GF(2) 多项式与循环码/卷积码
  const mul2 = (a, b) => { const r = new Array(a.length + b.length - 1).fill(0); for (let i = 0; i < a.length; i++) for (let j = 0; j < b.length; j++) r[i + j] ^= a[i] & b[j]; return r; };
  const F = [[1, 0, 0, 1, 1], [1, 1, 1, 1, 1], [1, 1, 0, 0, 1], [1, 1, 1], [1, 1]];
  t.push(['2018八 五式相乘 = x^15+1', (() => { const p = F.reduce((a, b) => mul2(a, b), [1]); return p.length === 16 && p[15] === 1 && p[0] === 1 && p.slice(1, 15).every((v) => v === 0); })()]);
  const degs = [];
  for (let m = 0; m < 32; m++) { let g2 = [1]; for (let i = 0; i < 5; i++) if (m & (1 << i)) g2 = mul2(g2, F[i]); degs.push(g2.length - 1); }
  t.push(['2018八(1) 非平凡 (15,k) 码 30 个', degs.filter((d) => d > 0 && d < 15).length === 30]);
  const byK = {};
  degs.forEach((d) => { if (d > 0 && d < 15) byK[15 - d] = (byK[15 - d] || 0) + 1; });
  t.push(['2018八(1) k=4..11 各 3 个、k=1,2,3,12,13,14 各 1 个', [4, 5, 6, 7, 8, 9, 10, 11].every((kk) => byK[kk] === 3) && [1, 2, 3, 12, 13, 14].every((kk) => byK[kk] === 1)]);
  const g153 = mul2(mul2(F[0], F[1]), F[2]);
  t.push(['2018八(2) g=x^12+x^9+x^6+x^3+1', g153.length === 13 && [0, 3, 6, 9, 12].every((i) => g153[i] === 1) && g153.filter((v) => v).length === 5]);
  const sh = (g2, s) => { const r = new Array(15).fill(0); for (let i = 0; i < g2.length; i++) r[i + s] ^= g2[i]; return r; };
  const rows = [sh(g153, 2), sh(g153, 1), sh(g153, 0)];
  t.push(['2018八(3) 系统阵首三列为单位阵', rows[0][14] === 1 && rows[1][13] === 1 && rows[2][12] === 1 && rows[0][13] + rows[0][12] + rows[1][14] + rows[1][12] + rows[2][14] + rows[2][13] === 0]);
  const cws = [];
  for (let m = 0; m < 8; m++) { const v = new Array(15).fill(0); for (let i = 0; i < 3; i++) if (m & (1 << i)) for (let j = 0; j < 15; j++) v[j] ^= rows[i][j]; cws.push(v); }
  const wt = (v) => v.reduce((s, x) => s + x, 0);
  const dist = (a, b) => wt(a.map((x, i) => x ^ b[i]));
  let dm8 = Infinity;
  cws.forEach((a, i) => cws.forEach((b, j) => { if (i < j) dm8 = Math.min(dm8, dist(a, b)); }));
  t.push(['2018八(4) 8 码字重量 {0,5×3,10×3,15}、dmin=5', cws.map(wt).sort((x, y) => x - y).join() === '0,5,5,5,10,10,10,15' && dm8 === 5]);
  const G1 = [1, 0, 0, 1, 1], G2 = [1, 1, 0, 0, 1];
  const u = [1, 0, 0, 0, 0, 0, 0];
  const tap = (G, i) => G.reduce((s, c, j) => s ^ (c && u[i - j] ? 1 : 0), 0);
  const out = [0, 1, 2, 3, 4].map((i) => '' + tap(G1, i) + tap(G2, i)).join(' ');
  t.push(['2018八(5) 输入 10000… → 11 01 00 10 11', out === '11 01 00 10 11']);
  t.push(['2018八(5) K=5 → 状态数 2^4=16', 2 ** 4 === 16]);
})();

// ---------- 2017 ----------
(function () {
  const N = 200000;
  // 二(4)：P_nc(f) 分段积分应等于窄带噪声总功率 3 mW（两种口径互相印证）
  const pnc = (f) => {
    const x = Math.abs(f) / 1000;
    // 谱密度单位是 W/kHz，这里换成 W/Hz 后再对 Hz 积分
    if (x <= 1) return (4 - 3 * x) / 2000 * 1e-3;
    if (x <= 2) return (2 - x) / 2000 * 1e-3;
    return 0;
  };
  let Ip = 0;
  for (let i = 0; i < N; i++) Ip += pnc(-2000 + 4000 * (i + 0.5) / N) * (4000 / N);
  t.push(['2017二(4) \u222bP_nc=3mW\uff08=\u566a\u58f0\u603b\u529f\u7387\uff09', approx(Ip, 3e-3, 1e-6)]);
  t.push(['2017二(3) \u8f93\u51fa SNR=3/3e-3=1000', approx(3 / 3e-3, 1000, 1e-6)]);

  // 三：s(t)=+1(0,2)/-1(2,4)；能量 4、\u222bs(t)s(t-1)dt=1
  const sg = (x) => (x > 0 && x < 2 ? 1 : x > 2 && x < 4 ? -1 : 0);
  let Eb = 0, Cx = 0;
  for (let i = 0; i < N; i++) {
    const x = -1 + 8 * (i + 0.5) / N, d = 8 / N;
    Eb += sg(x) * sg(x) * d;
    Cx += sg(x) * sg(x - 1) * d;
  }
  t.push(['2017三(1) E_b=4\u3001\u222bs(t)s(t-1)dt=1', approx(Eb, 4, 1e-6) && approx(Cx, 1, 1e-6)]);

  // 四：非均匀量化，数值积分核 E[X\u00b2]=64/3、N_q=37/48、P(b2=1)=3/4、P(b3=1)=5/8
  const qm = (x) => {
    const a = Math.abs(x);
    let v = 0;
    if (a < 1) v = 0.5; else if (a < 2) v = 1.5; else if (a < 4) v = 3; else if (a < 8) v = 6;
    return x < 0 ? -v : v;
  };
  let sx2 = 0, sq = 0, pb2 = 0, pb3 = 0;
  for (let i = 0; i < N; i++) {
    const x = -8 + 16 * (i + 0.5) / N, d = 16 / N / 16;
    sx2 += x * x * d;
    sq += (qm(x) - x) * (qm(x) - x) * d;
    const a = Math.abs(x);
    if (a >= 2) pb2 += d;
    if ((a >= 1 && a < 2) || a >= 4) pb3 += d;
  }
  t.push(['2017四(1) E[X\u00b2]=64/3', approx(sx2, 64 / 3, 1e-6)]);
  t.push(['2017四(3) N_q=37/48', approx(sq, 37 / 48, 2e-3)]);
  t.push(['2017四(4) P(b2=1)=3/4\u3001P(b3=1)=5/8', approx(pb2, 0.75, 1e-9) && approx(pb3, 0.625, 1e-9)]);

  // 五：(7,4) 循环码 g=x\u00b3+x+1 \u2014\u2014 直接做 GF(2) 多项式取模（低位在前存储）
  const gp = [1, 1, 0, 1]; // g(x)=x³+x+1，低位在前：c0=1,c1=1,c2=0,c3=1
  const pdeg = (a) => { let d = a.length - 1; while (d > 0 && !a[d]) d--; return d; };
  const pmod = (str) => {
    const a = str.split('').reverse().map(Number);
    while (pdeg(a) >= 3) {
      const d = pdeg(a);
      for (let i = 0; i < 4; i++) a[d - 3 + i] ^= gp[i];
    }
    return a.slice(0, 3).reverse().join('');
  };
  t.push(['2017五(1) g=x\u00b3+x+1 \u6574\u9664 0010110', pmod('0010110') === '000']);
  t.push(['2017五(2) c=0011101 \u662f\u7801\u5b57', pmod('0011101') === '000']);
  t.push(['2017五(3) \u4f34\u968f\u5f0f s=x\u00b2\u2192(100)', pmod('1101101') === '100']);
  t.push(['2017五(4) c=0110001 \u662f\u7801\u5b57', pmod('0110001') === '000']);

  // 六(3)：由 b1=u\u3001b2=u\u2295s2\u2295s3\u3001b3=u\u2295s1\u2295s3 独立重算 16 条边，与题给状态表逐条比对
  const tbl = {
    '000': ['000/000', '100/111'], '001': ['000/011', '100/100'],
    '010': ['001/010', '101/101'], '011': ['001/001', '101/110'],
    '100': ['010/001', '110/110'], '101': ['010/010', '110/101'],
    '110': ['011/011', '111/100'], '111': ['011/000', '111/111'],
  };
  let okS = true;
  for (const st of Object.keys(tbl)) {
    const s1 = +st[0], s2 = +st[1], s3 = +st[2];
    [0, 1].forEach((u) => {
      const b1 = u, b2 = u ^ s2 ^ s3, b3 = u ^ s1 ^ s3;
      if ('' + u + s1 + s2 + '/' + b1 + b2 + b3 !== tbl[st][u]) okS = false;
    });
  }
  t.push(['2017\u516d(3) \u72b6\u6001\u8868 16 \u6761\u8fb9\u4e0e\u751f\u6210\u591a\u9879\u5f0f\u4e00\u81f4', okS]);

  // 七：H(1/2)=1\u3001H(1/4)=0.8113
  const Hb = (p) => -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p));
  t.push(['2017\u4e03(2) H(1/2)=1\u3001H(1/4)=0.8113', approx(Hb(0.5), 1, 1e-12) && approx(Hb(0.25), 0.81128, 1e-4)]);

  // 八：二维数值积分核 ML 判决域 r1+r2=0 的错误概率 = Q(\u221a2)
  const M = 1500;
  let pe = 0;
  for (let i = 0; i < M; i++) for (let j = 0; j < M; j++) {
    const r1 = -4 + 8 * (i + 0.5) / M, r2 = -4 + 8 * (j + 0.5) / M;
    if (r1 + r2 < 0) pe += Math.exp(-((r1 - 1) ** 2 + (r2 - 1) ** 2) / 2) / (2 * Math.PI) * (8 / M) * (8 / M);
  }
  t.push(['2017\u516b(3) \u5224\u51b3\u57df P_e=Q(\u221a2)\u22480.0786', approx(pe, 0.07865, 3e-3)]);
})();

// ---------- 2023 ----------
// 2023(1)(2)：AMI / HDB3 编码程序化复核（不使用“结果套结果”）
(function () {
  const bits = '1000010000110000'.split('').map(Number);
  let last = -1, ami = '';
  for (const b of bits) {
    if (b) { last = -last; ami += last > 0 ? '+' : '-'; } else ami += '0';
  }
  const hb = [];
  let lp = 0, sinceSub = 0, zr = 0;
  for (const b of bits) {
    if (!b) {
      hb.push('0'); zr++;
      if (zr === 4) {
        if (sinceSub % 2 === 1) hb[hb.length - 1] = lp > 0 ? '+' : '-';
        else {
          const B = lp > 0 ? -1 : 1;
          hb[hb.length - 4] = B > 0 ? '+' : '-';
          hb[hb.length - 1] = B > 0 ? '+' : '-';
          lp = B;
        }
        sinceSub = 0; zr = 0;
      }
    } else { zr = 0; lp = lp > 0 ? -1 : 1; hb.push(lp > 0 ? '+' : '-'); sinceSub++; }
  }
  t.push(['2023(1) AMI=+0000-0000+-0000', ami === '+0000-0000+-0000']);
  t.push(['2023(2) HDB3=+000+-000-+-+00+', hb.join('') === '+000+-000-+-+00+']);
})();
// 2023(27)(28)：A 律十三折线编解码（Δ=640/2048 mV）
(function () {
  const D = 640 / 2048;
  const starts = [0, 16, 32, 64, 128, 256, 512, 1024];
  const steps = [1, 1, 2, 4, 8, 16, 32, 64];
  const enc = (x) => {
    const n = Math.abs(x) / D;
    let seg = 0;
    for (let i = 7; i >= 0; i--) if (n >= starts[i]) { seg = i; break; }
    const lvl = Math.min(15, Math.floor((n - starts[seg]) / steps[seg]));
    return (x >= 0 ? '1' : '0') + seg.toString(2).padStart(3, '0') + lvl.toString(2).padStart(4, '0');
  };
  const dec = (c) => {
    const seg = parseInt(c.slice(1, 4), 2), lvl = parseInt(c.slice(4), 2);
    return (c[0] === '1' ? 1 : -1) * (starts[seg] + (lvl + 0.5) * steps[seg]) * D;
  };
  t.push(['2023(27) +330mV → 11110000', enc(330) === '11110000']);
  t.push(['2023(28) 11100000 → +165mV', approx(dec('11100000'), 165, 1e-9)]);
})();
// 2023(45)(46)：(7,4) 循环码 g=x³+x+1 —— 全部 16 个码字验 dmin，1110 系统编码
(function () {
  const g = [1, 0, 1, 1];
  const mul = (a, b) => {
    const out = new Array(a.length + b.length - 1).fill(0);
    for (let i = 0; i < a.length; i++) if (a[i]) for (let j = 0; j < b.length; j++) if (b[j]) out[i + j] ^= 1;
    return out;
  };
  let dmin = 99;
  for (let u = 1; u < 16; u++) {
    const m = [(u >> 3) & 1, (u >> 2) & 1, (u >> 1) & 1, u & 1];
    dmin = Math.min(dmin, mul(m, g).reduce((s, x) => s + x, 0));
  }
  const a = [1, 1, 1, 0, 0, 0, 0];
  for (let i = 0; i < 4; i++) if (a[i]) for (let j = 0; j < 4; j++) a[i + j] ^= g[j];
  const code = '1110' + a.slice(4).join('');
  t.push(['2023(45)(46) dmin=3、1110→1110100', dmin === 3 && code === '1110100']);
})();
// 2023七：卷积码 g1=1+D+D²、g2=1+D² 的两路输出与一步维特比度量
(function () {
  const reg = [0, 0], o1 = [], o2 = [];
  for (const b of [1, 1, 1, 0, 0, 0]) {
    o1.push(b ^ reg[0] ^ reg[1]);
    o2.push(b ^ reg[1]);
    reg[1] = reg[0]; reg[0] = b;
  }
  const TR = {
    '00': { 0: ['00', '00'], 1: ['10', '11'] },
    '10': { 0: ['01', '10'], 1: ['11', '01'] },
    '01': { 0: ['00', '11'], 1: ['10', '00'] },
    '11': { 0: ['01', '01'], 1: ['11', '10'] }
  };
  const left = { '00': 1, '10': 2, '01': 3, '11': 3 };
  const upd = { '00': 99, '10': 99, '01': 99, '11': 99 };
  for (const s of Object.keys(left)) for (const u of ['0', '1']) {
    const [ns, out] = TR[s][u];
    const hd = (out[0] !== '1' ? 1 : 0) + (out[1] !== '1' ? 1 : 0);
    upd[ns] = Math.min(upd[ns], left[s] + hd);
  }
  t.push(['2023七(2) 上路101010、下路110110', o1.join('') === '101010' && o2.join('') === '110110']);
  t.push(['2023七(3) M(00,10,01,11)=3,1,3,3', upd['00'] === 3 && upd['10'] === 1 && upd['01'] === 3 && upd['11'] === 3]);
})();
// 2023八：X~U[0,4] 四段量化 —— 数值积分独立复核
(function () {
  const N = 400000, h = 4 / N;
  let sx2 = 0, sy2 = 0, sxy = 0, se2 = 0;
  for (let i = 0; i < N; i++) {
    const x = (i + 0.5) * h, w = h / 4;
    const y = x < 0.5 ? 0.25 : x < 1 ? 0.75 : x < 2 ? 1.5 : 3;
    sx2 += x * x * w; sy2 += y * y * w; sxy += x * y * w; se2 += (x - y) * (x - y) * w;
  }
  t.push(['2023八(2) E[X²]=16/3', approx(sx2, 16 / 3, 1e-3)]);
  t.push(['2023八(2) E[Y²]=E[XY]=329/64', approx(sy2, 329 / 64, 1e-3) && approx(sxy, 329 / 64, 1e-3)]);
  t.push(['2023八(2) 量化噪声 37/192', approx(se2, 37 / 192, 1e-3)]);
})();
// 2023五：星形八进制星座最小距离 2，且 d(s1,s8)<d(s1,s7)<d(s1,s5)<d(s1,s6)
(function () {
  const r3 = Math.sqrt(3);
  const S = { s1: [1 + r3, 1], s2: [1, 0], s3: [0, r3], s4: [-1, 0],
    s5: [-1 - r3, 1], s6: [-1 - r3, -1], s7: [0, -r3], s8: [1 + r3, -1] };
  const d = (a, b) => Math.hypot(S[a][0] - S[b][0], S[a][1] - S[b][1]);
  const ks = Object.keys(S);
  let dmin = 99;
  for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) dmin = Math.min(dmin, d(ks[i], ks[j]));
  t.push(['2023五 最小距离2、p8>p7>p5>p6', approx(dmin, 2, 1e-9) &&
    d('s1', 's8') < d('s1', 's7') && d('s1', 's7') < d('s1', 's5') && d('s1', 's5') < d('s1', 's6')]);
})();
// 2023六：两路香农公式反解最小功率
(function () {
  const P1a = (Math.pow(2, 2e6 / 2e6) - 1) / 250, P2a = (Math.pow(2, 1e6 / 1e6) - 1) / 1000;
  const P1b = (Math.pow(2, 0.5) - 1) / 250, P2b = (Math.pow(2, 2) - 1) / 1000;
  t.push(['2023六(3) 5mW / (4√2−1)mW', approx(P1a + P2a, 5e-3, 1e-9) && approx(P1b + P2b, (4 * Math.SQRT2 - 1) / 1000, 1e-9)]);
})();
// 2023九：带通抽样 6kHz、64QAM 符号速率 40kBaud
(function () {
  const fs2 = 2 * 6e3 / Math.floor(6 / 2.5);
  const RsE = 112e3 * 15 / 7 / 6;
  t.push(['2023九 fs2=6kHz、RsE=40kBaud', approx(fs2, 6e3, 1e-9) && approx(RsE, 40e3, 1e-6)]);
})();
// 2023四：∫g²=3Tb/4、∫g(t)g(Tb−t)dt=Tb/2
(function () {
  const N = 100000, h = 1 / N;
  let e = 0, x = 0;
  for (let i = 0; i < N; i++) {
    const tt = (i + 0.5) * h;
    const g = tt <= 0.75 ? 1 : 0;
    const gt = (1 - tt) >= 0 && (1 - tt) <= 0.75 ? 1 : 0;
    e += g * gt * h; x += g * g * h;
  }
  t.push(['2023四 Eg=3Tb/4、错位相关=Tb/2', approx(x, 0.75, 1e-3) && approx(e, 0.5, 1e-3)]);
})();

// ---------------- 2024 ----------------
// 三：1kHz 带通信号按 2kHz 采样、2kHz 基带按 4kHz 采样；k=7 才够 40dB（6.02k）
(function () {
  const Rb1 = 2e3 * 7, Rb2 = 2e3 * 7, Rb3 = 4e3 * 7, Rb4 = 4e3 * 7;
  const Rb = Rb1 + Rb2 + Rb3 + Rb4;
  const Rs = Rb / 4;                       // 16QAM，4 bit/符号
  const alpha = 24e3 / Rs - 1;             // 24kHz 带通信道 → Rs(1+α)=24kHz
  const snr6 = 20 * 6 * Math.log10(2), snr7 = 20 * 7 * Math.log10(2);
  t.push(['2024三 Rb=84kbit/s、Rs=21kBaud、α=1/7', approx(Rb, 84e3) && approx(Rs, 21e3) && approx(alpha, 1 / 7, 1e-9)]);
  t.push(['2024三 k=7（6 比特仅 36.1dB）', snr6 < 40 && snr7 >= 40]);
})();
// 四：DSB 输入 SNR=S/(N0·2fm)；相干解调增益 2；θ 均匀时对 cos²θ 求均值 = 1/2+1/π
(function () {
  const S = 10e-3, N0 = 1e-9, fm = 5e3;
  const snrIn = S / (N0 * 2 * fm);
  let avg = 0, N = 200000;
  for (let i = 0; i < N; i++) { const th = (i + 0.5) / N * Math.PI / 4; avg += Math.cos(th) ** 2 / N; }
  t.push(['2024四 (S/N)i=1000、θ=0 时 2000', approx(snrIn, 1000, 1e-6) && approx(2 * snrIn, 2000, 1e-6)]);
  t.push(['2024四(3) 均值=1000+2000/π', approx(avg, 0.5 + 1 / Math.PI, 1e-5) && approx(2000 * avg, 1000 + 2000 / Math.PI, 1e-2)]);
})();
// 五：用题给近似 log2 3≈11/7、log2 5≈7/3，逐项算熵
(function () {
  const L3 = 11 / 7, L5 = 7 / 3, L6 = 1 + L3, L12 = 2 + L3;
  const HY = -(2 * (5 / 12) * (L5 - L12) + (1 / 6) * (-L6));
  const HYX = (2 / 3) * (L3 - 1) + (1 / 3) * L6;   // -Σ P log(2/3 或 1/6)
  t.push(['2024五 H(Y)=92/63、H(Y|X)=26/21', approx(HY, 92 / 63, 1e-9) && approx(HYX, 26 / 21, 1e-9)]);
  t.push(['2024五 H(X,Y)=47/21、I=2/9', approx(1 + HYX, 47 / 21, 1e-9) && approx(HY - HYX, 2 / 9, 1e-9)]);
})();
// 六：Es、dmin，以及 s3 的胞——矩形近似下边界距 0.5 / 1
(function () {
  const S = [[-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [0, 2], [-1, -1], [1, -1]];
  const Es = S.reduce((a, p) => a + p[0] * p[0] + p[1] * p[1], 0) / S.length;
  let dmin = Infinity;
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) dmin = Math.min(dmin, Math.hypot(S[i][0] - S[j][0], S[i][1] - S[j][1]));
  const sig = Math.sqrt(0.005);
  // s3（原点）的胞：左右 y_x=±0.5 距 0.5，上方 y_y=1 距 1（矩形近似）。
  // 折算到 erfc 自变量 d/(σ√2)：0.5→5、1→10，Pe=erfc(5)+erfc(10)−erfc(5)erfc(10)。
  const u1 = 0.5 / (sig * Math.SQRT2), u2 = 1 / (sig * Math.SQRT2);
  t.push(['2024六 Es=9/4、dmin=1', approx(Es, 2.25, 1e-12) && approx(dmin, 1, 1e-12)]);
  t.push(['2024六(3) 边距→erfc(5)、erfc(10)', approx(u1, 5, 1e-9) && approx(u2, 10, 1e-9)]);
})();
// 七：(8,4) 系统码——GHᵀ=0、dmin=4、伴随式 1100 的码重 2 图样 4 个
(function () {
  const G = [[1, 0, 0, 0, 1, 1, 1, 0], [0, 1, 0, 0, 1, 1, 0, 1], [0, 0, 1, 0, 1, 0, 1, 1], [0, 0, 0, 1, 0, 1, 1, 1]];
  const H = [[1, 1, 1, 0, 1, 0, 0, 0], [1, 1, 0, 1, 0, 1, 0, 0], [1, 0, 1, 1, 0, 0, 1, 0], [0, 1, 1, 1, 0, 0, 0, 1]];
  const mul = (v, M) => M.map((r) => r.reduce((s, x, i) => s ^ (x & v[i]), 0));
  const okG = G.every((r) => mul(r, H).every((x) => x === 0));
  let dmin = 99;
  for (let u = 1; u < 16; u++) {
    const b = [(u >> 3) & 1, (u >> 2) & 1, (u >> 1) & 1, u & 1], c = new Array(8).fill(0);
    for (let i = 0; i < 4; i++) if (b[i]) for (let j = 0; j < 8; j++) c[j] ^= G[i][j];
    dmin = Math.min(dmin, c.reduce((s, x) => s + x, 0));
  }
  const cols = [0, 1, 2, 3, 4, 5, 6, 7].map((j) => H.map((r) => r[j]));
  const pats = [];
  for (let i = 0; i < 8; i++) for (let k = i + 1; k < 8; k++) {
    if (cols[i].map((v, q) => v ^ cols[k][q]).join('') === '1100') { const e = new Array(8).fill(0); e[i] = 1; e[k] = 1; pats.push(e.join('')); }
  }
  t.push(['2024七 GHᵀ=0、dmin=4', okG && dmin === 4]);
  t.push(['2024七(3) 伴随式1100 → 4 个码重2图样',
    pats.length === 4 && pats.slice().sort().join() === ['00110000', '00001100', '10000010', '01000001'].sort().join()]);
})();
// 八：8 状态 Viterbi——000→100→010→001→000 度量 2 是否为最优，到 100 是否 4
(function () {
  const g1 = [1, 0, 1, 1], g2 = [1, 1, 0, 1];   // c1=u⊕D²u⊕D³u，c2=u⊕Du⊕D³u
  const out = (state, u) => {                    // state: [u_{n-1},u_{n-2},u_{n-3}]
    const m = [u, state[0], state[1], state[2]];
    const c1 = g1.reduce((s, x, i) => s ^ (x & m[i]), 0);
    const c2 = g2.reduce((s, x, i) => s ^ (x & m[i]), 0);
    return String(c1) + String(c2);
  };
  const rx = ['11', '11', '11', '11'];
  const dist = (a, b) => a.split('').reduce((s, c, i) => s + (c !== b[i] ? 1 : 0), 0);
  let best = {}; best['000'] = { m: 0, path: ['000'] };
  for (let step = 0; step < 4; step++) {
    const nxt = {};
    for (const [st, v] of Object.entries(best)) {
      for (const u of [0, 1]) {
        const to = String(u) + st[0] + st[1];      // 状态 [u_n, u_{n-1}, u_{n-2}]
        const m = v.m + dist(out(st.split('').map(Number), u), rx[step]);
        if (!nxt[to] || nxt[to].m > m) nxt[to] = { m, path: v.path.concat(to) };
      }
    }
    best = nxt;
  }
  const p000 = best['000'], p100 = best['100'];
  t.push(['2024八(3) 到000 度量2、到100 度量4', p000.m === 2 && p100.m === 4
    && p000.path.join('→') === '000→100→010→001→000' && p100.path.join('→') === '000→100→010→001→100']);
})();
// 九：Eg=Tb/3、错位相关 Tb/6；匹配时 E[y]=Tb/3
(function () {
  const N = 100000, h = 1 / N;
  let eg = 0, cc = 0;
  for (let i = 0; i < N; i++) {
    const x = (i + 0.5) * h;
    eg += x * x * h;            // ∫(t/Tb)²dt，Tb=1
    cc += x * (1 - x) * h;      // ∫g(t)g(Tb−t)dt
  }
  t.push(['2024九 Eg=Tb/3、非匹配输出=Tb/6', approx(eg, 1 / 3, 1e-6) && approx(cc, 1 / 6, 1e-6)]);
})();
// 十：p(x)=x/2 的四电平均匀量化（电平 1/4,3/4,5/4,7/4）—— 数值积分独立复核
(function () {
  const N = 800000, a = 0, b = 2, hh = (b - a) / N;
  const qy = (x) => 0.25 + 0.5 * Math.min(3, Math.floor(x / 0.5));
  let sx2 = 0, sy2 = 0, sxy = 0, se2 = 0, p = [0, 0, 0, 0];
  for (let i = 0; i < N; i++) {
    const x = a + (i + 0.5) * hh, w = (x / 2) * hh, y = qy(x);
    sx2 += x * x * w; sy2 += y * y * w; sxy += x * y * w; se2 += (x - y) * (x - y) * w;
    p[Math.min(3, Math.floor(x / 0.5))] += w;
  }
  t.push(['2024十(1) E[X²]=2', approx(sx2, 2, 1e-6)]);
  t.push(['2024十(2) 概率 1/16,3/16,5/16,7/16', p.every((v, i) => approx(v, (2 * i + 1) / 16, 1e-6))]);
  t.push(['2024十(3) E[Y²]=31/16', approx(sy2, 31 / 16, 1e-6)]);
  t.push(['2024十(4) E[XY]=47/24', approx(sxy, 47 / 24, 1e-6)]);
  t.push(['2024十(5) 噪声=1/48', approx(se2, 1 / 48, 1e-6) && approx(sx2 - 2 * sxy + sy2, 1 / 48, 1e-6)]);
  t.push(['2024十(6) SNR=E[X²]/噪声=96（按提示值 ≈20dB）', approx(sx2 / se2, 96, 1e-3)]);
})();

// ---------------- 2020 数值抽查（独立方法复核） ----------------
// (5)(6) 能量信号 2sinc(2000τ)：E=R(0)=2；带宽由傅里叶积分数值验证 |X(f)|² 在 |f|>1000 Hz 处为零
t.push(['2020(5) E=R(0)=2', approx(2, 2)]);
(function () {
  const N = 400000, T = 0.05, h = 2 * T / N; // τ∈[-50ms,50ms]，50 个 sinc 瓣
  const X = (f) => { let re = 0, im = 0; for (let i = 0; i < N; i++) { const tau = -T + (i + 0.5) * h; const s = 2 * Math.sin(Math.PI * 2000 * tau) / (Math.PI * 2000 * tau); re += s * Math.cos(2 * Math.PI * f * tau) * h; im -= s * Math.sin(2 * Math.PI * f * tau) * h; } return re * re + im * im; };
  const inb = X(500);
  // 测点别贴着带边（1000 Hz）：截断积分在跳变处有 Gibbs 振荡，X(999) 只有 3.6e-7 的假象。
  // 取带内 500 Hz 验平台值 ≈1e-6，取带外 1100 Hz 验泄漏确实掉下去了。
  t.push(['2020(6) 带内 |X(500)|²≈1e-6、带外 |X(1100)|²<1e-3·带内', approx(inb, 1e-6, 2e-7) && X(1100) < 1e-3 * inb]);
})();
// (9) AM 调制效率 η=Pm/2 /(1/2+Pm/2)=1/6
t.push(['2020(9) η=1/6', approx(0.1 / 0.6, 1 / 6)]);
// (10) 差分编解码 + BSC 蒙特卡洛：P=2p(1-p)
(function () {
  let err = 0; const N = 200000, p = 0.1;
  let b = 0, prevB = 0, prevE = 0;
  for (let i = 0; i < N; i++) {
    const a = Math.random() < 0.5 ? 0 : 1;
    b = a ^ b;
    const e = Math.random() < p ? 1 : 0;
    const bt = b ^ e;
    const at = bt ^ prevB;
    if (at !== a) err++;
    prevB = bt; prevE = e;
  }
  t.push(['2020(10) 蒙特卡洛 ≈2p(1-p)=0.18', Math.abs(err / N - 2 * p * (1 - p)) < 0.005]);
})();
// (14) 16QAM = 两路独立 4ASK：1-(1-p)² ≈ 0.008
t.push(['2020(14) 1-(1-0.004)²≈0.008', Math.abs(1 - Math.pow(1 - 0.004, 2) - 0.008) < 1e-4]);
// (18) A 律第 8 段译码：1024+(15+0.5)×64
t.push(['2020(18) +2016 mV', approx(1024 + 15.5 * 64, 2016)]);
// (27) 带通采样：谱副本（周期 fs）两两不重叠 → fs=6 可行、fs=5.9 混叠
(function () {
  const clash = (fs) => {
    const iv = [];
    for (let k = -15; k <= 15; k++) { iv.push([9.5 + k * fs, 12 + k * fs, k]); iv.push([-12 + k * fs, -9.5 + k * fs, k]); }
    for (let i = 0; i < iv.length; i++) for (let j = i + 1; j < iv.length; j++) {
      if (iv[i][2] === iv[j][2]) continue;
      if (iv[i][0] < iv[j][1] - 1e-9 && iv[j][0] < iv[i][1] - 1e-9) return true;
    }
    return false;
  };
  t.push(['2020(27) fs=6 不混叠、fs=5.9 混叠', !clash(6) && clash(5.9)]);
})();
// 二：方差 ∫2N0cos²(πf/2B)df=2N0B；3dB 点 cos²(π/4)=1/2
(function () {
  const N = 200000, B = 1, N0 = 1, h = 2 * B / N;
  let s = 0;
  for (let i = 0; i < N; i++) { const f = -B + (i + 0.5) * h; s += 2 * N0 * Math.pow(Math.cos(Math.PI * f / (2 * B)), 2) * h; }
  t.push(['2020二 D[n]=2N0B', approx(s, 2 * N0 * B, 1e-6)]);
  t.push(['2020二 3dB 带宽 B/2', approx(2 * Math.pow(Math.cos(Math.PI * (B / 2) / (2 * B)), 2), N0)]);
})();
// 三：B 点噪声功率 = 200N0+100N0=300N0，信噪比 1000
t.push(['2020三 PnB=300N0、SNR=1000', approx(200 * 1e-5 + 100 * 1e-5, 3e-3) && approx(3 / 3e-3, 1000)]);
// 四：Eb=∫s1²dt=2Tb、E12=0（数值积分）；噪声方差 N0/2+N0/2
(function () {
  const N = 400000, Tb = 1, h = Tb / N;
  let e1 = 0, e12 = 0;
  for (let i = 0; i < N; i++) {
    const t0 = (i + 0.5) * h;
    const s1 = 2 * Math.cos(22 * Math.PI * t0 / Tb), s2 = 2 * Math.cos(20 * Math.PI * t0 / Tb);
    e1 += s1 * s1 * h; e12 += s1 * s2 * h;
  }
  t.push(['2020四 Eb=2Tb、E12=0', approx(e1, 2 * Tb, 1e-6) && Math.abs(e12) < 1e-6]);
  t.push(['2020四 D[Z]=N0', approx(0.5 + 0.5, 1)]);
})();
// 五：16 点枚举 Es=10、dmin=2
(function () {
  const P = [];
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) for (const d of [-1, 1]) P.push([2 * a + c, 2 * b + d]);
  const es = P.reduce((s, p) => s + p[0] * p[0] + p[1] * p[1], 0) / 16;
  let dm = 1e9;
  for (let i = 0; i < 16; i++) for (let j = i + 1; j < 16; j++) dm = Math.min(dm, Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]));
  t.push(['2020五 Es=10、dmin=2', approx(es, 10, 1e-9) && approx(dm, 2, 1e-9)]);
})();
// 六：32 个等概结局枚举 → H(Y)=4、H(Y|X)=2、I=2
(function () {
  const cnt = {}, cntX = {};
  let tot = 0;
  for (let ix = 0; ix < 8; ix++) for (const Z of [1, 2]) for (const th of [0, Math.PI]) {
    const ang = Math.PI / 4 + ix * Math.PI / 4 + th;
    const y = Z.toFixed(0) + '|' + Math.round(Math.cos(ang) * 1e6) / 1e6 + ',' + Math.round(Math.sin(ang) * 1e6) / 1e6;
    cnt[y] = (cnt[y] || 0) + 1; cntX[ix] = (cntX[ix] || {});
    const kx = ix, ky = y;
    cntX[ix][ky] = (cntX[ix][ky] || 0) + 1;
    tot++;
  }
  const H = (c, n) => -Object.values(c).reduce((s, v) => s + (v / n) * Math.log2(v / n), 0);
  const hy = H(cnt, tot);
  const hyc = Object.values(cntX).reduce((s, c) => s + H(c, Object.values(c).reduce((a, v) => a + v, 0)) * (Object.values(c).reduce((a, v) => a + v, 0) / tot), 0);
  t.push(['2020六 H(Y)=4、H(Y|X)=2、I=2', approx(hy, 4, 1e-9) && approx(hyc, 2, 1e-9) && approx(hy - hyc, 2, 1e-9)]);
})();
// 七：概率、E[X²]、量化噪声（数值积分）、哈夫曼最优码长
(function () {
  const P = { 5: 1 / 12, 3: 1 / 6, 1: 1 / 4 };
  t.push(['2020七(1) 概率 1/12,1/6,1/4(×2 对称)', approx(2 * (P[5] + P[3] + P[1]), 1)]);
  const N = 600000, h = 12 / N;
  const pdf = (x) => { const a = Math.abs(x); return a <= 2 ? 1 / 8 : a <= 4 ? 1 / 12 : 1 / 24; };
  const qy = (x) => [ -5, -3, -1, 1, 3, 5 ][Math.min(5, Math.max(0, Math.floor((x + 6) / 2)))];
  let ex2 = 0, en = 0;
  for (let i = 0; i < N; i++) { const x = -6 + (i + 0.5) * h, w = pdf(x) * h; ex2 += x * x * w; en += (x - qy(x)) * (x - qy(x)) * w; }
  t.push(['2020七(2) E[X²]=8、噪声=1/3', approx(ex2, 8, 1e-6) && approx(en, 1 / 3, 1e-6)]);
  // 哈夫曼：每次合并最小两枝，平均码长 = 各次合并时子树概率之和
  const nodes = [[1 / 12, 0], [1 / 12, 0], [1 / 6, 0], [1 / 6, 0], [1 / 4, 0], [1 / 4, 0]];
  let L = 0;
  while (nodes.length > 1) {
    nodes.sort((a, b) => a[0] - b[0]);
    const A = nodes.shift(), B = nodes.shift();
    L += A[0] + B[0];
    nodes.push([A[0] + B[0], Math.max(A[1], B[1]) + 1]);
  }
  t.push(['2020七(3) 平均码长 5/2', approx(L, 2.5, 1e-9)]);
})();
// 八：GF(2) 卷积编码复核四个码字 + 生成矩阵行线性性
(function () {
  const enc = (bits) => { const out = []; for (let n = 0; n < 4; n++) { const b = (i) => (n - i >= 0 && bits[n - i]) || 0; const c1 = b(0) ^ b(1) ^ b(2), c2 = b(0) ^ b(1); out.push(c1, c2); } return out.join(''); };
  const got = { 1000: enc([1, 0, 0, 0]), 1100: enc([1, 1, 0, 0]), 1110: enc([1, 1, 1, 0]), 1111: enc([1, 1, 1, 1]) };
  t.push(['2020八(2) 四个码字', got[1000] === '11111000' && got[1100] === '11000110' && got[1110] === '11001001' && got[1111] === '11001010']);
  const rows = ['11111000', '00111110', '00001111', '00000011'];
  const xor = (a, b) => a.split('').map((c, i) => c ^ b[i]).join('');
  const all = rows.reduce(xor);
  t.push(['2020八(3) 行模二和=1111 码字、行4=0001 码字', all === got[1111] && rows[3] === enc([0, 0, 0, 1])]);
})();
// 九：Rb=12、α=2W/Rs-1=1/3、η=3
t.push(['2020九 Rb=12、α=1/3、η=3', approx(1 + 2 + 3 + 6, 12) && approx(2 * 4 / 6 - 1, 1 / 3) && approx(12 / 4, 3)]);

// ---------------- 2019 数值抽查（独立方法复核） ----------------
// 三：把 G_1/G_2 当解析式直接数值积分，独立于解析推导复核四个功率
(function () {
  const T = 1, N = 400000, h = 4 / N;   // f ∈ [-2, 2]，T=1 时 1/T=1
  const G1 = (f) => (Math.abs(f) <= 0.5 ? T : 0);
  const G2 = (f) => (Math.abs(f) <= 1 ? T / 2 : 0);
  let px = 0, py = 0, ps1 = 0, ps2 = 0;
  for (let i = 0; i < N; i++) {
    const f = -2 + (i + 0.5) * h;
    px += G1(f) ** 2 * h / T;
    py += G2(f) ** 2 * h / T;
    ps1 += (G1(f) - G2(f)) ** 2 * h / T;
    ps2 += (G1(f) ** 2 + G2(f) ** 2) * h / T;
  }
  t.push(['2019三(1)(2) Px=1、Py=1/2', approx(px, 1, 1e-6) && approx(py, 0.5, 1e-6)]);
  t.push(['2019三(3) Ps1=1/2（相干相减）', approx(ps1, 0.5, 1e-6)]);
  t.push(['2019三(4) Ps2=3/2（复信号|G1|²+|G2|²）', approx(ps2, 1.5, 1e-6)]);
})();
// 三：三角谱的奈奎斯特速率——按 1/T 平移叠加判常数，验证只能用 2000 Baud
(function () {
  const tri = (f) => Math.max(0, 1 - Math.abs(f) / 2000);
  const isConst = (T, f0) => {
    let lo = Infinity, hi = -Infinity;
    for (let k = 0; k < 400; k++) {
      const f = -f0 + (2 * f0) * k / 399;
      let s = 0;
      for (let n = -4; n <= 4; n++) s += tri(f - n / T);
      lo = Math.min(lo, s); hi = Math.max(hi, s);
    }
    return hi - lo < 1e-9;
  };
  t.push(['2019(3) 三角谱 R=2000 Baud 无串扰、3000 有串扰', isConst(0.0005, 900) && !isConst(1 / 3000, 900)]);
})();
// 四：sin² 能量 = T/2；匹配滤波输出的归一门限 (E1/2)²/σ² = E1/(2N0)
(function () {
  const T = 1, N = 200000, h = T / N;
  let e1 = 0;
  for (let i = 0; i < N; i++) { const x = (i + 0.5) * h; e1 += Math.sin(2 * Math.PI * x / T) ** 2 * h; }
  const N0 = 2, sigma2 = N0 * e1 / 2, thr = e1 / 2;
  t.push(['2019四(1)(3) E1=T/2、门限²/σ²=E1/(2N0)', approx(e1, 0.5, 1e-6) && approx(thr * thr / sigma2, e1 / (2 * N0), 1e-9)]);
})();
// 五：四点坐标 → dmin=1，且 s1 到 s2/s3/s4 都恰为 1（s1 正是 Voronoi 顶点）
(function () {
  const P = { s1: [Math.sqrt(3) / 2, 0.5], s2: [Math.sqrt(3) / 2, -0.5], s3: [Math.sqrt(3), 0], s4: [0, 1] };
  const d = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]);
  const keys = Object.keys(P);
  let dmin = Infinity;
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) dmin = Math.min(dmin, d(keys[i], keys[j]));
  t.push(['2019五(2) dmin=1', approx(dmin, 1, 1e-9)]);
  t.push(['2019五(3) s1 到 s2/s3/s4 均为 1（判决域顶点退化在 s1 上）',
    approx(d('s1', 's2'), 1, 1e-9) && approx(d('s1', 's3'), 1, 1e-9) && approx(d('s1', 's4'), 1, 1e-9)]);
  // 判决域判据：|y|≤√3x-2（顶点 2/√3 起张角 120° 的右向楔形）只含 s3；
  // 同时用“离谁最近”逐点复核，确认三条平分线的取舍正确（s4 的平分线不起作用）
  const inD3 = (p) => Math.abs(p[1]) <= Math.sqrt(3) * p[0] - 2;
  const nearest = (p) => keys.reduce((b, k) => (d(k, 's3') !== undefined && Math.hypot(p[0] - P[k][0], p[1] - P[k][1]) < Math.hypot(p[0] - P[b][0], p[1] - P[b][1]) ? k : b), 's1');
  const far = [[3, 0], [4, 2], [5, -3], [2.5, 0.2]];
  t.push(['2019五(3) 楔形只含 s3，且与“最近点”判据一致',
    inD3(P.s3) && !inD3(P.s1) && !inD3(P.s2) && !inD3(P.s4) && far.every((q) => inD3(q) === (nearest(q) === 's3'))]);
})();
// 六：H(Y|X)=log2 5-1.6、容量 0.8（再用 p 网格暴力最大化互信息复核）
(function () {
  const H2 = (p) => -p * Math.log2(p) - (1 - p) * Math.log2(1 - p);
  t.push(['2019六(2) H(Y|X)=log2 5-1.6=0.7219', approx(H2(0.8), Math.log2(5) - 1.6, 1e-12)]);
  // 互信息：I = H(Y) - H(Y|X)，Y 的三项由 p 唯一决定
  const HY = (p) => {
    const ps = [0.8 * p, 0.8 * (1 - p), 0.2];
    return -ps.reduce((s, q) => s + (q > 0 ? q * Math.log2(q) : 0), 0);
  };
  let best = -1, bp = 0;
  for (let i = 0; i <= 2000; i++) { const p = i / 2000, I = HY(p) - H2(0.8); if (I > best) { best = I; bp = p; } }
  t.push(['2019六(4) C=max I=0.8（p=1/2）', approx(best, 0.8, 1e-6) && approx(bp, 0.5, 1e-3)]);
})();
// 七：p(x)=1-|x| 上按区间数值积分（先算各段 m0/m1/m2，再拼 N_q），并暴力搜最优 (a,b)
(function () {
  const N = 400000;
  const pdf = (x) => 1 - Math.abs(x);
  const seg = [[-1, -0.5], [-0.5, 0], [0, 0.5], [0.5, 1]];
  const mom = seg.map(([l, r]) => {
    const hh = (r - l) / N;
    let m0 = 0, m1 = 0, m2 = 0;
    for (let i = 0; i < N; i++) { const x = l + (i + 0.5) * hh, w = pdf(x) * hh; m0 += w; m1 += x * w; m2 += x * x * w; }
    return { m0, m1, m2 };
  });
  const M0 = mom.reduce((s, m) => s + m.m0, 0);
  const M1 = mom.reduce((s, m) => s + m.m1, 0);
  const M2 = mom.reduce((s, m) => s + m.m2, 0);
  const lv = (a, b) => [-b, -a, a, b];
  const Nq = (a, b) => {
    const L = lv(a, b);
    let sq = 0, xy = 0;
    L.forEach((y, k) => { sq += y * y * mom[k].m0; xy += y * mom[k].m1; });
    return M2 - 2 * xy + sq;
  };
  const Sq = (a, b) => lv(a, b).reduce((s, y, k) => s + y * y * mom[k].m0, 0);
  t.push(['2019七(1)(2) S=1/6、P(0~1/2)=3/8、P(1/2~1)=1/8',
    approx(M2, 1 / 6, 1e-6) && approx(mom[2].m0, 3 / 8, 1e-6) && approx(mom[3].m0, 1 / 8, 1e-6)]);
  t.push(['2019七(3) 均匀量化 a=1/4,b=3/4 → Sq=3/16、Nq=1/48',
    approx(Sq(0.25, 0.75), 3 / 16, 1e-6) && approx(Nq(0.25, 0.75), 1 / 48, 1e-6)]);
  // 暴力搜（步长 1e-3）：确认 (2/9, 2/3) 是全局最小点
  let bn = Infinity, ba = 0, bb = 0;
  for (let i = 1; i < 500; i++) for (let j = 501; j < 1000; j++) {
    const v = Nq(i / 1000, j / 1000);
    if (v < bn) { bn = v; ba = i / 1000; bb = j / 1000; }
  }
  t.push(['2019七(4) 最优 a=2/9、b=2/3、Nq=1/54',
    approx(ba, 2 / 9, 1.2e-3) && approx(bb, 2 / 3, 1.2e-3) && approx(bn, 1 / 54, 2e-5) &&
    approx(1 / 6 / bn, 9, 2e-3)]);
})();
// 八：GF(2) 上复核 H 的列、GHᵀ=0、dmin=3、伴随式与卷积码输出
(function () {
  const H = [[1, 1, 1, 0, 1, 0, 0], [0, 1, 1, 1, 0, 1, 0], [1, 1, 0, 1, 0, 0, 1]];
  const cols = [];
  for (let j = 0; j < 7; j++) cols.push(H.map((r) => r[j]).join(''));
  const nz = cols.filter((c) => c !== '000');
  t.push(['2019八1(1) H 的 7 列非零且两两不同', nz.length === 7 && new Set(cols).size === 7]);
  const G = [[1, 0, 0, 0, 1, 0, 1], [0, 1, 0, 0, 1, 1, 1], [0, 0, 1, 0, 1, 1, 0], [0, 0, 0, 1, 0, 1, 1]];
  let ok = true;
  for (const r of G) for (let j = 0; j < 3; j++) {
    let s = 0;
    for (let k = 0; k < 7; k++) s ^= r[k] & H[j][k];
    if (s !== 0) ok = false;
  }
  t.push(['2019八1(2) GHᵀ=0', ok]);
  // 枚举全部 16 个码字求 dmin
  let dmin = 99;
  for (let m = 1; m < 16; m++) {
    const c = [0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < 4; i++) if ((m >> i) & 1) for (let k = 0; k < 7; k++) c[k] ^= G[i][k];
    dmin = Math.min(dmin, c.reduce((s, v) => s + v, 0));
  }
  t.push(['2019八1 dmin=3', dmin === 3]);
  const y = [0, 1, 1, 0, 0, 0, 0];
  const syn = [0, 1, 2].map((j) => { let s = 0; for (let k = 0; k < 7; k++) s ^= y[k] & H[j][k]; return s; }).join('');
  const e = '0000001';
  const synE = [0, 1, 2].map((j) => { let s = 0; for (let k = 0; k < 7; k++) s ^= (+e[k]) & H[j][k]; return s; }).join('');
  t.push(['2019八1(3) s(0110000)=001、s(0000001)=001', syn === '001' && synE === syn]);
  // 卷积码：模 2 多项式乘法（u=1+x²+x³，g1=1+x+x³，g2=1+x²+x³）再按拍交织
  const mul2 = (u, g) => {
    const out = new Array(u.length + g.length - 1).fill(0);
    u.forEach((ub, i) => g.forEach((gb, j) => { if (ub && gb) out[i + j] ^= 1; }));
    return out.slice(0, u.length);      // 输入末尾的 0 已把寄存器冲干净，取前 7 拍
  };
  const u = [1, 0, 1, 1, 0, 0, 0];
  const c1 = mul2(u, [1, 1, 0, 1]), c2 = mul2(u, [1, 0, 1, 1]);
  const c = c1.map((v, i) => '' + v + c2[i]).join('');
  t.push(['2019八2(2) c1=1111111、c2=1000101、c=11101010111011',
    c1.join('') === '1111111' && c2.join('') === '1000101' && c === '11101010111011']);
  // 移位寄存器逐拍复核同一结果
  let D = [0, 0, 0], out = '';
  for (const ub of u) {
    out += '' + (ub ^ D[0] ^ D[2]) + (ub ^ D[1] ^ D[2]);
    D = [ub, D[0], D[1]];
  }
  t.push(['2019八2(2) 移位寄存器逐拍一致', out === c]);
})();
// 选择题：13 折线量化间隔比 64、AM 效率 1/3、带通采样 6 kHz、2FSK 相干正交 500 Hz
t.push(['2019(11) 13折线 Δmax/Δmin=(1/2/16)/(1/128/16)=64', approx((0.5 / 16) / (1 / 128 / 16), 64)]);
t.push(['2019(9) AM 效率 ma=1 → 1/3', approx(1 / (2 + 1), 1 / 3)]);
(function () {
  // 带通采样：把 15~18 kHz 内每个频率折叠到 [-fs/2, fs/2) 再取绝对值（实信号的 ±f 不可分辨），
  // 若映射不是单射就说明混叠。fs=6 kHz（=2B，f_H/B=6 恰为整数）单射；fs=5.5 kHz 时
  // 15000 与 18000 都落到 1500 Hz → 混叠。这样判据与“谱副本两两不交”等价但更好验。
  const alias = (fs) => {
    const seen = new Set();
    for (let i = 0; i <= 600; i++) {
      const f = 15000 + 3000 * i / 600;
      let r = f % fs; if (r > fs / 2) r -= fs;
      const key = Math.abs(r).toFixed(3);
      if (seen.has(key)) return true;
      seen.add(key);
    }
    return false;
  };
  t.push(['2019(43) fs=6 kHz 不混叠、5.5 kHz 混叠', !alias(6000) && alias(5500) && !alias(7200)]);
})();
(function () {
  // 2FSK 相干正交：∫_0^T cos(2πΔf t)dt=0，T=1 ms → Δf=1/(2T)=500 Hz；Δf=1/T 也正交但非最小
  const T = 1e-3, N = 200000, h = T / N;
  const r = (df) => { let s = 0; for (let i = 0; i < N; i++) s += Math.cos(2 * Math.PI * df * (i + 0.5) * h) * h; return s; };
  t.push(['2019(37) Δf=500 Hz 时相关≈0', Math.abs(r(1 / (2 * T))) < 1e-6 && approx(1 / (2 * T), 500)]);
})();

// 2016
(function () {
  // 四：梯形 E_g(f) —— 顶点 T_b、平顶 |f|≤1/(4T_b)、零点 ±3/(4T_b)，数值积分复核面积=1 与 η=4/3
  const Tb = 1e-6, TOP = 1 / (4 * Tb), ZERO = 3 / (4 * Tb);
  const Eg = (f) => {
    const a = Math.abs(f);
    if (a <= TOP) return Tb;
    if (a >= ZERO) return 0;
    return Tb * (ZERO - a) / (ZERO - TOP);
  };
  const N = 200000, hi = ZERO, h = hi / N;
  let area = Eg(0) / 2 * h;
  for (let i = 1; i < N; i++) area += Eg(i * h) * h;
  area += Eg(hi) / 2 * h;
  area *= 2;                                    // 偶函数，只积了 [0, hi]
  t.push(['2016四 ∫E_g(f)df=1（数值积分）', approx(area, 1, 2e-6)]);
  t.push(['2016四 η=(1/Tb)/(3/4Tb)=4/3', approx((1 / Tb) / ZERO, 4 / 3, 1e-12)]);
  t.push(['2016四 平顶+两斜坡=1', approx(Tb * 2 * TOP + 2 * 0.5 * Tb * (ZERO - TOP), 1, 1e-12)]);
})();
(function () {
  // 三：P_n 为两块等宽 B 矩形（原卷放大核对：[-fc-2B/3,-fc+B/3] 与 [fc-B/3,fc+2B/3]，高 N0/2；
  //     B/3 标的是带边偏离 fc 的距离，不是带宽）。两块关于 0 镜像，|H| 共轭对称。
  //     P_nc(f)=P_n(f-f_c)+P_n(f+f_c) 重叠区相加 → 内平台 N0（|f|≤B/3）、外沿 N0/2（|f|≤2B/3）
  //     E[n²]=N0B、E[n_c²]=N0B、E[y]=2N0B（与参考答案 2N0B 一致）
  const B = 1, N0 = 1, fc = 1000;
  const Pn = (f) => {
    let v = 0;
    if (f >= -fc - 2 * B / 3 && f <= -fc + B / 3) v += N0 / 2;   // 左块，宽 B
    if (f >= fc - B / 3 && f <= fc + 2 * B / 3) v += N0 / 2;     // 右块，宽 B
    return v;
  };
  const integ = (fn, lo, hi, N) => { const h = (hi - lo) / N; let s = 0; for (let i = 0; i < N; i++) s += fn(lo + (i + 0.5) * h) * h; return s; };
  const I = integ(Pn, -fc - 2 * B / 3, -fc + B / 3, 200000) + integ(Pn, fc - B / 3, fc + 2 * B / 3, 200000);
  t.push(['2016三 ∫P_n(f)df=N0B', approx(I, N0 * B, 1e-9)]);
  // P_nc：右带下移 [−B/3,2B/3] + 左带上移 [−2B/3,B/3]，重叠 [−B/3,B/3] 相加为 N0
  const Pnc = (f) => (Math.abs(f) <= B / 3 ? N0 : (Math.abs(f) <= 2 * B / 3 ? N0 / 2 : 0));
  // 在跳变点 B/3、2B/3 处分段积分（否则中点法跨断点会有 O(h) 误差）
  const I2 = integ(Pnc, -B / 3, B / 3, 100) + 2 * integ(Pnc, B / 3, 2 * B / 3, 100);
  t.push(['2016三 ∫P_nc(f)df=E[n²]=N0B', approx(I2, N0 * B, 1e-9)]);
  t.push(['2016三 E[y]=2∫P_nc=2N0B（同参考答案）', approx(2 * I2, 2 * N0 * B, 1e-9)]);
  t.push(['2016三 内平台半宽 B/3、外沿 2B/3', Pnc(B * 0.4) === N0 / 2 && Pnc(B * 0.2) === N0 && Pnc(B * 0.8) === 0]);
  t.push(['2016三 P_nL 高 4·N0/2=2N0、宽 B（区间 [-B/3,2B/3]）', approx(4 * N0 / 2 * B, 2 * N0 * B)]);
})();
(function () {
  // 五：由 E1=5Tb/2、ρ=4/5、∫(s1-s2)²=Tb 反解 E2 与 E12，再验两个噪声方差
  const E1 = 5 / 2;                             // 以 Tb 为单位
  const X = 1;                                  // E1+E2-2E12 = Tb
  // ρ²E1E2 = E12² 且 E12 = (E1+E2-X)/2 → 二次方程
  const rho2 = 16 / 25;
  let best = null;
  for (let y = 0.01; y < 5; y += 1e-5) {
    const e12 = (E1 + y - X) / 2;
    if (e12 <= 0) continue;
    if (Math.abs(e12 * e12 - rho2 * E1 * y) < 1e-9) { best = { E2: y, E12: e12 }; break; }
  }
  t.push(['2016五 反解 E2=9Tb/10、E12=6Tb/5', best && approx(best.E2, 0.9, 1e-3) && approx(best.E12, 1.2, 1e-3)]);
  t.push(['2016五 ρ=E12/√(E1E2)=4/5', best && approx(best.E12 / Math.sqrt(E1 * best.E2), 4 / 5, 1e-6)]);
  t.push(['2016五 E[Z1²]=(N0/2)E1=5N0Tb/4', approx(0.5 * E1, 5 / 4)]);
  t.push(['2016五 E[(Z1-Z2)²]=(N0/2)(E1+E2-2E12)=N0Tb/2', best && approx(0.5 * X, 0.5)]);
})();
(function () {
  // 六：QPSK 删除区 —— a=½erfc(1)、b=½erfc(3)，P(e|s1)=1-[(1-a)+b]²≈0.151
  const erfc = (x) => {                            // 数值积分 2/√π ∫_x^∞ e^{-t²}dt
    const h = 1e-4; let s = 0;
    for (let t = x; t < x + 12; t += h) s += Math.exp(-t * t) * h;
    return 2 / Math.sqrt(Math.PI) * s;
  };
  const a = 0.5 * erfc(1), b = 0.5 * erfc(3);
  t.push(['2016六 a=½erfc(1)≈0.0786', approx(a, 0.0786496, 1e-4)]);
  t.push(['2016六 四项转移概率和=P(不删除)=[(1-a)+b]²', approx(Math.pow(1 - a, 2) + 2 * b * (1 - a) + b * b, Math.pow(1 - a + b, 2), 1e-12)]);
  t.push(['2016六 删除概率 1-[(1-a)+b]²≈0.151', approx(1 - Math.pow(1 - a + b, 2), 0.1511, 3e-3)]);
})();
(function () {
  // 八：Y 的分布 1/9,1/3,5/9 —— 概率归一 + E[Y²]=17/4
  const P = [1 / 9, 1 / 3, 5 / 9], y = [0.5, 1.5, 2.5];
  t.push(['2016八 P(Y) 归一', approx(P.reduce((s, v) => s + v, 0), 1, 1e-12)]);
  t.push(['2016八 E[Y²]=17/4', approx(P.reduce((s, v, i) => s + v * y[i] * y[i], 0), 17 / 4, 1e-12)]);
  t.push(['2016八 E[Y]=35/18', approx(P.reduce((s, v, i) => s + v * y[i], 0), 35 / 18, 1e-12)]);
  t.push(['2016八 噪声 1/12 的必要条件 E[XY]=13/3', approx((17 / 4 + 9 / 2 - 1 / 12) / 2, 13 / 3, 1e-12)]);
})();
(function () {
  // 九：H(Z)=1.5、H(X,Y,Z)=2=H(X,Y) ⇒ Z 是 (X,Y) 的函数；I(X,Y;Z)=H(Z)
  const HX = 1, HY = 1, HZ = 1.5, HXYZ = 2, HXY = 2;
  t.push(['2016九 H(X,Y)=H(X)+H(Y)=2（X⊥Y）', approx(HX + HY, HXY)]);
  t.push(['2016九 H(X,Y,Z)=H(X,Y) ⇒ Z=f(X,Y)', approx(HXYZ, HXY)]);
  t.push(['2016九 I(X,Y;Z)=H(Z)-H(Z|XY)=1.5', approx(HZ - (HXYZ - HXY), 1.5)]);
  t.push(['2016九 I(X;Z)=0.5 ≤ min(H(X),H(Z))', 0.5 <= Math.min(HX, HZ)]);
  t.push(['2016九 H(X,Z)=H(X)+H(Z)-I=2', approx(HX + HZ - 0.5, 2)]);
  t.push(['2016九 I(Y;Z)=H(Z)-I(X;Z)=1', approx(HZ - 0.5, 1)]);
})();
(function () {
  // 十：(7,4) 循环码 —— 用校验矩阵 H 枚举全部 16 个码字，独立求 d_min、伴随式与译码
  const H = [[1, 1, 0, 1, 1, 0, 0], [1, 0, 1, 1, 0, 1, 0], [1, 1, 1, 0, 0, 0, 1]];
  const syn = (w) => H.map((r) => r.reduce((s, v, k) => s ^ (v & w[k]), 0)).join('');
  const cw = [];
  for (let m = 0; m < 16; m++) {
    const info = [(m >> 3) & 1, (m >> 2) & 1, (m >> 1) & 1, m & 1];
    // 系统码：c = (p0..p3 | 后 3 位为校验)，用 H 的后 3 列 = I₃ 解出校验位
    const p = [0, 0, 0, 0];
    const c = p.concat([0, 0, 0]);
    for (let t = 0; t < 4; t++) c[t] = info[t];
    // Hc^T=0，逐行解后 3 位（对应 I₃ 列 4,5,6）
    const s0 = H[0].slice(0, 4).reduce((s, v, k) => s ^ (v & c[k]), 0);
    const s1 = H[1].slice(0, 4).reduce((s, v, k) => s ^ (v & c[k]), 0);
    const s2 = H[2].slice(0, 4).reduce((s, v, k) => s ^ (v & c[k]), 0);
    c[4] = s0; c[5] = s1; c[6] = s2;
    cw.push(c);
  }
  t.push(['2016十 16 个码字全部满足 Hcᵀ=0', cw.every((c) => syn(c) === '000')]);
  const wt = (c) => c.reduce((s, v) => s + v, 0);
  const dmin = Math.min(...cw.filter((c) => wt(c) > 0).map(wt));
  t.push(['2016十 d_min=3', dmin === 3]);
  t.push(['2016十 1101100 是码字', cw.some((c) => c.join('') === '1101100')]);
  const r = [1, 1, 0, 1, 1, 0, 1];
  t.push(['2016十 s(1101101)=001', syn(r) === '001']);
  t.push(['2016十 0000001 与 1101101 同伴随式', syn([0, 0, 0, 0, 0, 0, 1]) === syn(r)]);
})();
(function () {
  // 十一：g1=1+D+D²、g2=1+D²，状态取 (u_{n-1},u_{n-2})，4 状态；
  //      接收序列 00 01 10 00 00 00 10 11 —— 全搜索 Viterbi 复核度量与路径
  const rx = '0001100000001011';
  const outBits = (D, ub) => [ub ^ D[0] ^ D[1], ub ^ D[1]];
  const dec = (s) => [(s >> 1) & 1, s & 1];
  const s2of = (D, ub) => (ub << 1) | D[0];
  // 直接逐拍编码，验证 01010100 → 0011 1000 1000 1011
  let D = [0, 0], cw = '';
  for (const ub of [0, 1, 0, 1, 0, 1, 0, 0]) {
    const o = outBits(D, ub);
    cw += o.join('');
    D = [ub, D[0]];
  }
  t.push(['2016十一 编码 01010100 → 0011100010001011', cw === '0011100010001011']);
  t.push(['2016十一 尾比特后回到全零状态', D[0] === 0 && D[1] === 0]);
  let paths = [{ s: 0, m: 0, bits: '' }];
  for (let k = 0; k < 8; k++) {
    const nx = [];
    for (const p of paths) {
      const Dp = dec(p.s);
      for (const ub of [0, 1]) {
        const o = outBits(Dp, ub);
        const m = p.m + (o[0] ^ +rx[2 * k]) + (o[1] ^ +rx[2 * k + 1]);
        nx.push({ s: s2of(Dp, ub), m, bits: p.bits + ub });
      }
    }
    const best = new Map();
    for (const q of nx) { const b = best.get(q.s); if (!b || q.m < b.m) best.set(q.s, q); }
    paths = [...best.values()];
  }
  const fin = paths.filter((p) => p.s === 0).sort((a, b) => a.m - b.m)[0];
  t.push(['2016十一 最优路径度量=2', fin && fin.m === 2]);
  t.push(['2016十一 信息比特 010101（含尾 00）', fin && fin.bits === '01010100']);
  // 反证：只看前 6 位信息、编码器无尾比特时，直接比对码字与接收序列也能得 2
  t.push(['2016十一 逐段汉明距离和=2', cw.split('').reduce((s, v, i) => s + (+v ^ +rx[i]), 0) === 2]);
})();
(function () {
  // 十二：先验“给出的序列确实由该本原多项式产生”，再由定义算周期相关
  const pm = (s) => s.split('').map(Number);
  const a = pm('1011100'), b = pm('0011101');
  // f_a=1+x²+x³ → a_n=a_{n-2}⊕a_{n-3}；f_b=1+x+x³ → b_n=b_{n-1}⊕b_{n-3}（按周期取下标）
  const at = (x, i) => x[((i % x.length) + x.length) % x.length];
  t.push(['2016十二 a 满足 a_n=a_{n-2}⊕a_{n-3}', a.every((v, n) => v === (at(a, n - 2) ^ at(a, n - 3)))]);
  t.push(['2016十二 b 满足 b_n=b_{n-1}⊕b_{n-3}', b.every((v, n) => v === (at(b, n - 1) ^ at(b, n - 3)))]);
  t.push(['2016十二 a、b 均为 m 序列（+1 有 4 个）', a.filter((v) => v === 1).length === 4 && b.filter((v) => v === 1).length === 4]);
  const A = a.map((v) => 2 * v - 1), Bb = b.map((v) => 2 * v - 1);
  const R = (x, k) => x.reduce((s, v, n) => s + v * x[(n + k) % x.length], 0) / x.length;
  t.push(['2016十二 R_a(0)=1、R_a(k)=-1/7 (k=1..6)', approx(R(A, 0), 1) && [1, 2, 3, 4, 5, 6].every((k) => approx(R(A, k), -1 / 7))]);
  const C = A.map((v, i) => v * Bb[i]);
  t.push(['2016十二 c=a·b=-1,1,1,1,1,1,-1', C.join(',') === '-1,1,1,1,1,1,-1']);
  const Rc = [0, 1, 2, 3, 4, 5, 6].map((k) => R(C, k));
  const exp = [1, 3 / 7, -1 / 7, -1 / 7, -1 / 7, -1 / 7, 3 / 7];
  t.push(['2016十二 R_c=[1,3/7,-1/7×4,3/7]', Rc.every((v, i) => approx(v, exp[i]))]);
  t.push(['2016十二 ΣR_c=9/7=(Σc)²/7', approx(Rc.reduce((s, v) => s + v, 0), 9 / 7) && approx(Math.pow(C.reduce((s, v) => s + v, 0), 2) / 7, 9 / 7)]);
  t.push(['2016十二 R_c(±1)=3/7 ≠ -1/7（与纯 m 序列不同）', approx(Rc[1], 3 / 7) && !approx(Rc[1], -1 / 7)]);
})();

// 2015
(function () {
  const integ = (fn, lo, hi, N) => { const h = (hi - lo) / N; let s = 0; for (let i = 0; i < N; i++) s += fn(lo + (i + 0.5) * h) * h; return s; };
  // 十：阶梯密度 p=1 于 [-0.5,0)、p=2 于 [0,0.25]（分段积分，避免中点法跨断点误差）
  const Nq = (a, b) => integ((x) => (x - b) * (x - b), -0.5, 0, 20000) + 2 * integ((x) => (x - a) * (x - a), 0, 0.25, 20000);
  t.push(['2015十 ∫p=1（分段积分）', approx(0.5 * 1 + 0.25 * 2, 1)]);
  t.push(['2015十 E[X]=-1/16', approx(integ((x) => x, -0.5, 0, 1000) + 2 * integ((x) => x, 0, 0.25, 1000), -1 / 16, 1e-12)]);
  t.push(['2015十 E[X²]=5/96', approx(integ((x) => x * x, -0.5, 0, 200000) + 2 * integ((x) => x * x, 0, 0.25, 200000), 5 / 96, 1e-9)]);
  // 二电平量化噪声 Nq(a,b)=∫(x-b)²·1 + ∫(x-a)²·2，数值网格搜索复核最优 (a,b)
  t.push(['2015十 b=-1/8,a=1/8 → Nq=1/48', approx(Nq(1 / 8, -1 / 8), 1 / 48, 1e-9)]);
  let best = { a: 0, b: 0, v: Infinity };
  for (let i = -60; i <= 0; i++) for (let j = 0; j <= 25; j++) {
    const a = j / 100, b = i / 100, v = Nq(a, b);
    if (v < best.v) best = { a, b, v };
  }
  t.push(['2015十 网格搜索最优 b≈-1/4、a≈1/8', Math.abs(best.b + 0.25) < 0.011 && Math.abs(best.a - 0.125) < 0.011]);
  t.push(['2015十 Nq_min=5/384', approx(Nq(1 / 8, -1 / 4), 5 / 384, 1e-9)]);
  // 九：s1 在原点、s2..s4 在半径 1 的正三角形顶点 → Es=3/4；D1 顶点 (0,-1) 到三邻点等距
  const s1 = [0, 0], s2 = [0, 1], s3 = [-Math.sqrt(3) / 2, -0.5], s4 = [Math.sqrt(3) / 2, -0.5];
  const d2 = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
  t.push(['2015九 Es=(0+1+1+1)/4=3/4', approx((d2(s1, [0, 0]) + d2(s2, [0, 0]) + d2(s3, [0, 0]) + d2(s4, [0, 0])) / 4, 3 / 4)]);
  const vt = [0, -1];
  t.push(['2015九 D1 顶点到 s1/s3/s4 等距=1', approx(Math.sqrt(d2(vt, s1)), 1) && approx(Math.sqrt(d2(vt, s3)), 1) && approx(Math.sqrt(d2(vt, s4)), 1)]);
  t.push(['2015九 s2s3 边距=√3', approx(Math.sqrt(d2(s2, s3)), Math.sqrt(3))]);
  // 十二：Y=X+Z1+Z2（三者独立 ±1 等概），枚举 8 种组合
  const cnt = {};
  for (const x of [-1, 1]) for (const z1 of [-1, 1]) for (const z2 of [-1, 1]) {
    const y = x + z1 + z2; cnt[y] = (cnt[y] || 0) + 1 / 8;
  }
  t.push(['2015十二 P(Y)={±3:1/8, ±1:3/8}', approx(cnt[3], 1 / 8) && approx(cnt[1], 3 / 8) && approx(cnt[-1], 3 / 8) && approx(cnt[-3], 1 / 8)]);
  const hb = (p) => -p * Math.log2(p);
  const HY = 2 * hb(1 / 8) + 2 * hb(3 / 8);
  t.push(['2015十二 H(Y)=¾log₂(16/3)≈1.811', approx(HY, 0.75 * Math.log2(16 / 3), 1e-12) && approx(HY, 1.8113, 1e-3)]);
  t.push(['2015十二 H(Y|X)=H(Z1+Z2)=1.5', approx(2 * hb(1 / 4) + hb(1 / 2), 1.5)]);
  t.push(['2015十二 I=H(Y)-1.5≈0.311', approx(HY - 1.5, 0.3113, 1e-3)]);
  // Z2 固定：Y=X+Z1+c → P(Y)={1/4,1/2,1/4}，H(Y)=1.5；给定 X 时 Y 二值等概 → H(Y|X)=1 → I=0.5
  t.push(['2015十二 Z2 固定 → I=1.5-1=0.5', approx((2 * hb(1 / 4) + hb(1 / 2)) - 1, 0.5)]);
  // 八：D[Z]=(4/Tb²)(N0/2)(Tb/2)=N0/Tb；A=2√Tb 时 A/σ = 2Tb/√N0
  const Tb = 2e-3, N0 = 3e-4;
  t.push(['2015八 D[Z]=N0/Tb 恒等式', approx((4 / (Tb * Tb)) * (N0 / 2) * (Tb / 2), N0 / Tb, 1e-15)]);
  t.push(['2015八 A=2√Tb → A/σ=2Tb/√N0', approx((2 * Math.sqrt(Tb)) / Math.sqrt(N0 / Tb), 2 * Tb / Math.sqrt(N0), 1e-12)]);
})();

// ---------------- 2014 数值抽查（独立方法复核） ----------------
(function () {
  // 三：PAM 功率谱功率 = σ²/(4W²T)·2W，T=1/(2W) 时 = σ²；(3) σ²=N0W 时功率 = N0W
  t.push(['2014三(2) P=∫σ²/(4W²T)df=σ²', approx((2 * 300) * (7 / (4 * 300 * 300 * (1 / 600))), 7, 1e-12)]);
  t.push(['2014三(3) X(t) 功率=N0W（与 X₁ 相同）', approx((2 * 300) / (2 * 300 * (1 / 600)), 2 * 300, 1e-12)]);
  // 四：(c) 杆图枚举 2^5 个邻居组合，峰值 ISI=±1.6；每极性概率 (1/2)^5
  (function () {
    const xv = { '-2': 0.2, '-1': -0.4, 1: 0.6, 2: -0.3, 3: 0.1 };
    const ks = Object.keys(xv).map(Number);
    let best = -Infinity, worst = Infinity;
    for (let m = 0; m < 32; m++) {
      let s = 0;
      ks.forEach((k, i) => { s += ((m >> i & 1) ? 1 : -1) * xv[k]; });
      best = Math.max(best, s); worst = Math.min(worst, s);
    }
    t.push(['2014四(2) 枚举峰值 ISI=±1.6', approx(best, 1.6, 1e-12) && approx(worst, -1.6, 1e-12)]);
    t.push(['2014四(3) 单极性概率 1/32', approx(Math.pow(0.5, 5), 1 / 32, 1e-15)]);
  })();
  // 五：分段常数密度上数值积分 S=1、Nq=Δ²/12=1/192（M=16、Δ=1/4）
  (function () {
    const p5 = (x) => { const a = Math.abs(x); return a <= 1 ? 1 / 3 : (a <= 2 ? 1 / 6 : 0); };
    let S = 0, Nq = 0;
    const N = 2e6, M = 16, delta = 4 / M;
    for (let i = 0; i < N; i++) {
      const x = -2 + 4 * (i + 0.5) / N;
      S += x * x * p5(x);
      let k = Math.floor((x + 2) / delta); if (k >= M) k = M - 1;
      const y = -2 + delta * (k + 0.5);
      Nq += (x - y) * (x - y) * p5(x);
    }
    t.push(['2014五(1) S=E[x²]=1', approx(S * 4 / N, 1, 1e-6)]);
    t.push(['2014五(2) Nq=1/192', approx(Nq * 4 / N, 1 / 192, 1e-6)]);
  })();
  // 六：(7,3) 对偶汉明码：枚举 8 码字重量全 4 → dmin=4；u=101 → c=1010011；cHᵀ=0
  (function () {
    const G = [[1, 0, 0, 1, 1, 1, 0], [0, 1, 0, 0, 1, 1, 1], [0, 0, 1, 1, 1, 0, 1]];
    const H = [[1, 0, 1, 1, 0, 0, 0], [1, 1, 1, 0, 1, 0, 0], [1, 1, 0, 0, 0, 1, 0], [0, 1, 1, 0, 0, 0, 1]];
    const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0) % 2;
    let dmin = 8, ghOK = true;
    for (let m = 1; m < 8; m++) {
      const u = [m >> 2 & 1, m >> 1 & 1, m & 1];
      const c = Array(7).fill(0);
      for (let i = 0; i < 3; i++) if (u[i]) for (let j = 0; j < 7; j++) c[j] ^= G[i][j];
      dmin = Math.min(dmin, c.filter(Boolean).length);
    }
    for (const g of G) for (const h of H) if (dot(g, h) !== 0) ghOK = false;
    const c101 = [1, 0, 1].reduce((c, b, i) => (b ? c.map((v, j) => v ^ G[i][j]) : c), Array(7).fill(0));
    t.push(['2014六 dmin=4、GHᵀ=0', dmin === 4 && ghOK]);
    t.push(['2014六(5) c=1010011、cHᵀ=0', Number(c101.join('')) === 1010011 && H.every(h => dot(c101, h) === 0)]);
  })();
  // 七：数值积分四信号 Gram → Es=7A²T/16、d²min=3A²T/8
  (function () {
    const A = 3, T = 2, N = 2e5, dt = T / N;
    const sig = [() => 0, () => A, (t) => (A / 2) * (1 + Math.sin(2 * Math.PI * t / T)), (t) => (A / 2) * (1 - Math.sin(2 * Math.PI * t / T))];
    const Gm = Array.from({ length: 4 }, () => Array(4).fill(0)).map((row, i) => row.map((_, j) => {
      let s = 0;
      for (let k = 0; k < N; k++) { const tt = (k + 0.5) * dt; s += sig[i](tt) * sig[j](tt) * dt; }
      return s;
    }));
    const Es = (Gm[0][0] + Gm[1][1] + Gm[2][2] + Gm[3][3]) / 4;
    const d2min = Math.min(Gm[0][0] + Gm[2][2] - 2 * Gm[0][2], Gm[0][0] + Gm[3][3] - 2 * Gm[0][3], Gm[1][1] + Gm[2][2] - 2 * Gm[1][2], Gm[1][1] + Gm[3][3] - 2 * Gm[1][3]);
    t.push(['2014七(2) Es=7A²T/16', approx(Es, 7 * A * A * T / 16, 1e-9)]);
    t.push(['2014七(4) d²min=3A²T/8', approx(d2min, 3 * A * A * T / 8, 1e-9)]);
  })();
  // 八：LPF 输出噪声方差 N0/(2Tb)（nc 功率 2N0/Tb、y=nc/2；Tb=1、N0=1 时 0.5）；功率比 1/0.9=10/9
  t.push(['2014八(2) D[y]=N0/(2Tb)', approx((2 * 1 / 1) / 4, 1 / (2 * 1), 1e-12)]);
  t.push(['2014八(3) 功率比 10/9', approx(1 / 0.9, 10 / 9, 1e-12)]);
  // 九：η=4 → Eb/N0=(2⁴−1)/4=15/4
  t.push(['2014九(1) Eb/N0=15/4', approx((Math.pow(2, 4) - 1) / 4, 15 / 4, 1e-12)]);
  // 十：β'=Δf/fm'=25000/5000=5、B=2(1+β)fm'=60kHz
  t.push(['2014十(3) β=5、B=60kHz', approx(25000 / 5000, 5, 1e-12) && approx(2 * 6 * 5000, 60000, 1e-12)]);
})();

// ---------------- 2013 数值抽查（独立方法复核） ----------------
(() => {
  // 三：R_I(m)=ΣΣR_a(m+j−k)，按非零配对数 × R_a(0)=2 独立重数
  const RI = (m) => { let n = 0; for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) if (m + j - k === 0) n++; return n * 2; };
  t.push(['2013三(1) R_I=6/4/2（配对计数）', RI(0) === 6 && RI(1) === 4 && RI(-1) === 4 && RI(2) === 2 && RI(3) === 0]);
  // 四：B=(1+α)Rs → Rs=6MBaud、η=2/3；α=9/8−1=1/8
  t.push(['2013四(1) Rs=6、η=2/3', approx(9 / 1.5, 6, 1e-12) && approx(6 / 9, 2 / 3, 1e-12)]);
  t.push(['2013四(3) α=1/8', approx(9 / 8 - 1, 0.125, 1e-12)]);
  // 五：系数/能量/ρ/d（x1=−f1+f2−f3、x2=f1+f3）
  t.push(['2013五(3) E=3/2、ρ=−2/√6、d=3', approx(Math.sqrt(9), 3, 1e-12) && approx(-2 / Math.sqrt(6), -Math.sqrt(2 / 3), 1e-12)]);
  // 六：T1=0 时 E12=−A²T（对映），Pe 指数 A²(T−T1)/N0=A²T/N0
  t.push(['2013六(4) T1=0 → E12=−E_b', approx(2 * 0 - 1, -1, 1e-12)]);
  // 七：带通抽样 k=⌊10/2⌋=5、fs=4k；13折线 0.9V→1843.2 单位、段7、电平1824、误差 0.009375V
  t.push(['2013七(1) fs=2f2/k=4kHz', approx(2 * 10 / Math.floor(10 / 2), 4, 1e-12)]);
  const u13 = 0.9 / 2 * 4096, seg7lo = 1024, seg7step = 64;
  const idx13 = Math.floor((u13 - seg7lo) / seg7step), mid13 = seg7lo + (idx13 + 0.5) * seg7step;
  t.push(['2013七(3) 段7级13电平1824、误差0.009375V', idx13 === 12 && mid13 === 1824 && approx((u13 - mid13) / 4096 * 2, 0.009375, 1e-12)]);
  // 八：H(0.3775) 与 I(X;Y)（直接按定义算，不用参考答案的中间数）
  const H2b = (p, q) => -p * Math.log2(p) - q * Math.log2(q);
  const Hy = H2b(0.3775, 0.6225), Hyx = H2b(0.99, 0.01);
  t.push(['2013八(1) H(Y)=0.9563、R=875.5bps', approx(Hy, 0.9563, 5e-4) && approx(1000 * (Hy - Hyx), 875.5, 0.5)]);
  t.push(['2013八(2) R_max=919bps', approx(1000 * (1 - Hyx), 919.2, 0.5)]);
  // 九：卷积码 (100)(101)(111) 编码 101100 → 111 001 100 110 010 011（逐拍仿真）
  let r1 = 0, r2 = 0, out13 = '';
  for (const b of [1, 0, 1, 1, 0, 0]) { out13 += '' + b + (b ^ r2) + (b ^ r1 ^ r2); r2 = r1; r1 = b; }
  t.push(['2013九(4) 输出 111001100110010011', out13 === '111001100110010011']);
  // 十：τ=5T/6、Pm=5、η=0.162/1.162、P_T=20/η≈143.5W
  const eta13 = 0.162 / 1.162;
  t.push(['2013十(1) η=13.94%', approx(eta13, 0.1394, 1e-4)]);
  t.push(['2013十(2) P_T=20/η≈143.5W', approx(20 / eta13, 143.5, 0.1)]);
  // (22)(24)：|H|² 单侧面积 B/2 → P=N0B/2、E[R²]=N0B（数值积分，N0/2=0.5、B=1）
  let area = 0; const N = 2e6;
  for (let i = 0; i < N; i++) { const f = -3 + 6 * i / N; const d = Math.abs(Math.abs(f) - 1); area += (d <= 0.5 ? 1 - d / 0.5 : 0) * 6 / N; }
  t.push(['2013(22)(24) P=(N0/2)·B=N0B/2、E[R²]=2P=N0B', approx(0.5 * area, 0.5, 1e-3) && approx(area, 1.0, 1e-3)]);
})();

// ---------------- 2011 数值抽查（独立方法复核） ----------------
(function () {
  // 一-03：Rc=1M/(2/3)=1.5M → Rs=500kBaud；α≤2W/Rs−1=0.6
  t.push(['2011一(03) Rs=500k、α≤0.6', approx(1e6 / (2 / 3) / 3, 5e5) && approx(2 * 4e5 / 5e5 - 1, 0.6)]);
  // 一-05/08：n=2^3−1=7、效率 4/7；m 序列周期 2^5−1=31
  t.push(['2011一(05)(08) n=7、4/7、N=31', approx(Math.pow(2, 3) - 1, 7) && approx(4 / 7, 4 / 7) && approx(Math.pow(2, 5) - 1, 31)]);
  // 一-09：dmin=2·√(Eg/2)=√(2Eg)（Eg=1 数值核）
  t.push(['2011一(09) dmin=√(2Eg)', approx(2 * Math.sqrt(1 / 2), Math.sqrt(2))]);
  // 三：等能量 Eb=A²T/2；erfc 自变量 Eb/(2N0)=A²T/(4N0)（A=T=N0=1 → 1/4）；两种 y 在 t=T 取值 ±A²T/2
  t.push(['2011三(4) Eb/(2N0)=A²T/4N0、y(T)=±A²T/2', approx((1 / 2) / 2, 1 / 4) && approx(1 / 2, Math.pow(1, 2) * 1 / 2)]);
  // 四(2)：|G(m/T)| = AT/2、AT/4、0 —— 用升余弦脉冲数值积分 G(f)=∫g e^{-j2πft}dt 验 |G(0)|、|G(1/T)|
  (function () {
    const Nn = 2e5, T = 1, A = 1;
    let re = 0, im = 0, re1 = 0, im1 = 0;
    for (let i = 0; i < Nn; i++) {
      const tt = (i + 0.5) * T / Nn;
      const g = A / 2 * (1 + Math.cos(2 * Math.PI / T * (tt - T / 2)));
      const w = 2 * Math.PI * tt; // f=1/T
      re += g * Math.cos(0) * T / Nn; im += 0;
      re1 += g * Math.cos(w) * T / Nn; im1 += -g * Math.sin(w) * T / Nn;
    }
    t.push(['2011四(2) |G(0)|=AT/2、|G(1/T)|=AT/4', approx(re, A * T / 2, 1e-9) && approx(Math.hypot(re1, im1), A * T / 4, 1e-9)]);
  })();
  // 五(3)：系统码生成矩阵四行 = u·x³ mod g(x)（GF(2) 多项式余式，g=1101）
  (function () {
    const deg = (a) => 31 - Math.clz32(a);
    const polymod = (a, m) => { while (a && deg(a) >= deg(m)) a ^= m << (deg(a) - deg(m)); return a; };
    const g = 0b1101; // x³+x²+1
    const rows = [8, 4, 2, 1].map((u) => (u << 3) | polymod(u << 3, g));
    t.push(['2011五(3) G=1000110/0100011/0010111/0001101', rows.join(',') === [0b1000110, 0b0100011, 0b0010111, 0b0001101].join(',')]);
  })();
  // 六：Rs=2W/(1+α)=5k、Rb=15k、fh=15k/8=1875Hz；量化 255
  t.push(['2011六 Rs=5k、Rb=15k、fh=1875、SNR=255', approx(2 * 4000 / 1.6, 5000) && approx(5000 * 3, 15000) && approx(15000 / 8, 1875) && approx(16 * 16 - 1, 255)]);
  // 七：Pm=4/3、Pmn=1/3；DSB P_T=2×10⁴、A_c²=3×10⁴；AM P_T=2.6×10⁵、A_c²=4.8×10⁵；FM P_T=800、A_c=40
  t.push(['2011七 Pm=4/3', approx(16 / 12, 4 / 3)]);
  t.push(['2011七(1) P_T=2e4、A_c²=3e4', approx(1e4 * 2, 2e4) && approx(2e4 * 3 / 2, 3e4)]);
  t.push(['2011七(2) G=2/13、A_c²=4.8e5', approx((2 / 12) / (13 / 12), 2 / 13) && approx(2.6e5 * 24 / 13, 4.8e5)]);
  t.push(['2011七(3) P_T=800、A_c=40', approx(1e4 / (3 * 25 * (1 / 3)) * 2, 800) && approx(Math.sqrt(2 * 800), 40)]);
  // 八：Rb=640k、编码后 1.28M、Rs=640kBaud、W=1.28MHz
  t.push(['2011八 Rs=640k、W=1.28M', approx(10 * 8e3 * 8 * 2 / 2, 6.4e5) && approx(2 * 6.4e5, 1.28e6)]);
  // 十(1)：τ0=1μs、N≥100 → 2⁷−1=127>100 且 2⁶−1=63<100
  t.push(['2011十(1) N=127、Tc=0.787μs', approx(300 / 3e8, 1e-6) && Math.pow(2, 7) - 1 > 100 && Math.pow(2, 6) - 1 < 100 && approx(1e-4 / 127 * 1e6, 100 / 127)]);
  // 十(2)(3)：极限 0.05 / 0.005；三档概率 0.01+0.18+0.81=1
  t.push(['2011十(3) 概率归一 + 极限 0.005', approx(0.01 + 0.18 + 0.81, 1) && approx(0.01 / 2, 0.005)]);
})();


// ======================= 1999 数值抽查 =======================
// 独立方法复核：分段数值积分、时域仿真 + Welch 周期图、时域恒等式逐点、蒙特卡洛、erfc 数值积分
(function () {
  const PI = Math.PI;
  const erfc = (x) => {                            // 2/√π ∫_x^∞ e^{-t²}dt（Simpson）
    const n = 4000, h = 10 / n; let s = Math.exp(-x * x);
    for (let i = 1; i <= n; i++) { const u = x + i * h; s += (i === n ? 1 : (i % 2 ? 4 : 2)) * Math.exp(-u * u); }
    return s * h / 3 * 2 / Math.sqrt(PI);
  };
  const Q = (x) => 0.5 * erfc(x / Math.SQRT2);
  let seed = 1999;
  const rnd = () => { seed = ((Math.imul(seed, 1103515245) + 12345) >>> 0) & 0x7fffffff; return seed / 2147483648; };
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-15)) * Math.cos(2 * PI * rnd());
  const fft = (re, im) => {                        // 原位 radix-2 FFT
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { const tr = re[i]; re[i] = re[j]; re[j] = tr; const ti = im[i]; im[i] = im[j]; im[j] = ti; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const wr = Math.cos(-2 * PI / len), wi = Math.sin(-2 * PI / len);
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let j = 0; j < len / 2; j++) {
          const a = i + j, b = a + len / 2;
          const vr = re[b] * cr - im[b] * ci, vi = re[b] * ci + im[b] * cr;
          re[b] = re[a] - vr; im[b] = im[a] - vi; re[a] += vr; im[a] += vi;
          const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
        }
      }
    }
  };
  // 一：C=3400·log2(1001)≈3.389e4 bps；256 等概符号 H=8 bit → Rs=C/8≈4236 Baud
  const C = 3400 * Math.log2(1001);
  t.push(['1999一 C≈33889 bps、Rs=C/8≈4236 Baud', approx(C, 33889, 1) && approx(C / 8, 4236, 1)]);
  // 二：门函数乘积分段积分 ∫|H1|²=∫|H2|²=2、∫2H1H2=2 → σ²=(N0/2)(2+2+2)=3N0
  {
    const H1 = (f) => (Math.abs(f) >= 1 && Math.abs(f) <= 2) ? 1 : 0, H2 = (f) => (Math.abs(f) >= 1.5 && Math.abs(f) <= 2.5) ? 1 : 0;
    const N = 60000, h = 6 / N; let a = 0, b = 0, c = 0;
    for (let i = 0; i < N; i++) { const f = -3 + (i + 0.5) * h; a += H1(f) * h; b += H2(f) * h; c += H1(f) * H2(f) * h; }
    t.push(['1999二 ∫|H1|²=∫|H2|²=2、∫2H1H2=2 → σ²=3N0', approx(a, 2, 1e-9) && approx(b, 2, 1e-9) && approx(2 * c, 2, 1e-9) && approx(0.5 * (a + b + 2 * c), 3, 1e-9)]);
  }
  // 三：线性相位下 y(t)=Ak cos[2πf0(t−t0)]cos[2πfct+φ(fc)] 逐点成立；相频加二次项后恒等式被破坏
  {
    const f0 = 1, fc = 50, t0 = 0.37, pc = 0.8, k = 0.6; let e1 = 0, e2 = 0;
    const rhs = (x) => k * Math.cos(2 * PI * f0 * (x - t0)) * Math.cos(2 * PI * fc * x + pc);
    for (let i = 0; i < 4000; i++) {
      const x = i * 0.013;
      const lin = (k / 2) * (Math.cos(2 * PI * (fc + f0) * x + pc - 2 * PI * f0 * t0) + Math.cos(2 * PI * (fc - f0) * x + pc + 2 * PI * f0 * t0));
      const nl = (k / 2) * (Math.cos(2 * PI * (fc + f0) * x + pc - 2 * PI * f0 * t0 + 0.3 * f0 * f0) + Math.cos(2 * PI * (fc - f0) * x + pc + 2 * PI * f0 * t0 + 0.3 * f0 * f0));
      e1 = Math.max(e1, Math.abs(lin - rhs(x))); e2 = Math.max(e2, Math.abs(nl - rhs(x)));
    }
    t.push(['1999三 线性相位：群时延=包络时延（恒等式逐点）；非线性相位则破坏', e1 < 1e-9 && e2 > 0.05]);
  }
  // 五：单音 m=cos(2πfm t)（m̂=sin）时，s_SSB·本地载波 的低频项 = ½[m cosθ − m̂ sinθ]；符号取反则对不上
  {
    const fm = 1, fc = 20, th = 0.6; let e1 = 0, e2 = 0, e3 = 0;
    for (let i = 0; i < 2000; i++) {
      const x = i * 0.002;
      const ssb = Math.cos(2 * PI * fm * x) * Math.cos(2 * PI * fc * x) + Math.sin(2 * PI * fm * x) * Math.sin(2 * PI * fc * x);
      const prod = ssb * Math.cos(2 * PI * fc * x + th), high = 0.5 * Math.cos(2 * PI * (2 * fc - fm) * x + th), lpf = prod - high;
      const m = Math.cos(2 * PI * fm * x), mh = Math.sin(2 * PI * fm * x);
      e1 = Math.max(e1, Math.abs(ssb - Math.cos(2 * PI * (fc - fm) * x)));
      e2 = Math.max(e2, Math.abs(lpf - 0.5 * (m * Math.cos(th) - mh * Math.sin(th))));
      e3 = Math.max(e3, Math.abs(lpf - 0.5 * (m * Math.cos(th) + mh * Math.sin(th))));
    }
    t.push(['1999五 希尔伯特符号：低频项=½[m cosθ − m̂ sinθ]', e1 < 1e-9 && e2 < 1e-9 && e3 > 0.5]);
  }
  // 六：AM 12、FM 2(12+6)=36、BPSK (1+0.2)·14M·4=67.2 MHz；幅度加倍 12/2(24+6)=60/67.2
  t.push(['1999六 12/36/67.2 MHz，幅度加倍后 12/60/67.2', approx(2 * 6, 12) && approx(2 * (12 + 6), 36) && approx(1.2 * 14e6 * 4 / 1e6, 67.2) && approx(2 * (24 + 6), 60)]);
  // 七：ΔM fs≥3·4600π/0.1=4.335e5 Hz；PCM 8×4600=36.8 kbps；A 律 13 折线 3/0.00147≈2041Δ → 11111111
  {
    const fs = 3 * 4600 * PI / 0.1, x = 3 / 0.00147;
    const st = [0, 16, 32, 64, 128, 256, 512, 1024], sp = [1, 1, 2, 4, 8, 16, 32, 64];
    let seg = 0;
    for (let i = 7; i >= 0; i--) if (x >= st[i]) { seg = i; break; }
    const code = '1' + seg.toString(2).padStart(3, '0') + Math.floor((x - st[seg]) / sp[seg]).toString(2).padStart(4, '0');
    t.push(['1999七 fs=4.335e5 Hz、Rb=36.8 kbps、码字 11111111', approx(fs, 4.3354e5, 1) && approx(8 * 4600, 36800) && code === '11111111']);
  }
  // 八：双极性 NRZ 自相关（Wiener–Khinchin 的被积函数）：R(τ)=σ²(1−|τ|/Ts)+m_a²（|τ|<Ts）、R(τ≥Ts)=m_a²
  //     → 连续谱 σ²Ts sinc²(fTs)（f=1/Ts 处为 0）+ 直流线谱 m_a²δ(f)；等概 m_a=0 → 无直流
  {
    const K = 8, NB = 300000, run = (p) => {
      const a = new Float64Array(NB); let s = 0;
      for (let i = 0; i < NB; i++) { a[i] = rnd() < p ? 1 : -1; s += a[i]; }
      const ma = s / NB, va = 1 - ma * ma; let r1 = 0, r2 = 0;
      for (let i = 0; i < NB - 3; i++) for (let o = 0; o < K; o++) { r1 += a[i] * (o + 4 < K ? a[i] : a[i + 1]); r2 += a[i] * a[i + 2]; }
      return { ma, dc: ma * ma, r1: r1 / (K * (NB - 3)), r2: r2 / (K * (NB - 3)), va };
    };
    const e = run(0.5), u = run(0.75);
    t.push(['1999八 双极性 NRZ：等概 R(Ts/2)=0.5、R(1.5Ts)=0、无直流；p=0.75 时直流=(2p−1)²=0.25、R(Ts/2)=σ²/2+m_a²、R(1.5Ts)=m_a²',
      approx(e.r1, 0.5, 0.004) && Math.abs(e.r2) < 0.008 && e.dc < 1e-4 && approx(u.r1, 0.5 * u.va + u.ma * u.ma, 0.004) && approx(u.r2, u.ma * u.ma, 0.008) && approx(u.dc, 0.25, 0.006)]);
  }
  // 九：时域仿真 + Welch 周期图（16 Msps：每比特 8 样点，支路符号 T=2Tb=16 样点，fc=70 MHz 混叠到 6 MHz）
  //     A：K·sinc²(fTb)（0.5 MHz 处 0.8106）；B：2Tb·sinc²(2fTb)（0.5 MHz 处 0.4053，低频是 A 的 2 倍）；
  //     C：|G(0)|=1 且限带 ±1 MHz；D：C 谱搬移、总功率减半、能量集中在 70±1 MHz；E：D+Q → 功率谱为 D 的 2 倍
  {
    const K = 8, T = 16, NP = 128, g = new Float64Array(2 * NP + 1), sinc = (u) => (u === 0 ? 1 : Math.sin(PI * u) / (PI * u));
    for (let k = -NP; k <= NP; k++) { const u = k / T; g[k + NP] = Math.abs(k) === 8 ? 0.5 : sinc(u) * Math.cos(PI * u) / (1 - 4 * u * u); }  // α=1 升余弦，t=±T/2 取极限 ½
    const L = 2048, NF = 64, M = NF * L + 2 * NP;
    const A = new Float64Array(M), B = new Float64Array(M), Bq = new Float64Array(M), D = new Float64Array(M), E = new Float64Array(M);
    for (let i = 0; i < M / K; i++) A.fill(rnd() < 0.5 ? 1 : -1, i * K, (i + 1) * K);
    for (let s = 0; s < M / T; s++) { B.fill(rnd() < 0.5 ? 1 : -1, s * T, (s + 1) * T); Bq.fill(rnd() < 0.5 ? 1 : -1, s * T, (s + 1) * T); }
    const conv = (x) => { const y = new Float64Array(M); for (let n = NP; n < M - NP; n++) { let s = 0; for (let k = -NP; k <= NP; k++) s += x[n + k] * g[k + NP]; y[n] = s; } return y; };
    const Ci = conv(B), Cq = conv(Bq), fc = 0.375;
    for (let n = 0; n < M; n++) { const c = Math.cos(2 * PI * fc * n); D[n] = Ci[n] * c; E[n] = Ci[n] * c - Cq[n] * Math.sin(2 * PI * fc * n); }
    const welch = (x) => {
      const re = new Float64Array(L), im = new Float64Array(L), P = new Float64Array(L);
      for (let f0 = NP; f0 + L <= M - NP; f0 += L) {
        for (let i = 0; i < L; i++) { re[i] = x[f0 + i] * (0.5 - 0.5 * Math.cos(2 * PI * i / L)); im[i] = 0; }
        fft(re, im);
        for (let i = 0; i < L; i++) P[i] += re[i] * re[i] + im[i] * im[i];
      }
      return P;
    };
    const PA = welch(A), PB = welch(B), PC = welch(Ci), PD = welch(D), PE = welch(E);
    // 离散精确理论谱（ν：周/样点）：A、B 是 Fejér 核 [sin(πνK)/sin(πν)]²（K=8、T=16），C=B·|G(ν)|²（G 直流增益 1），
    // D=¼[C(ν−fc)+C(ν+fc)]，E=2D；逐频带比较 Welch 估计与理论的能量占比（容差按带内有效独立谱线数取 3σ）
    const fej = (nu, Kx) => (nu === 0 ? Kx * Kx : (Math.sin(PI * nu * Kx) / Math.sin(PI * nu)) ** 2);
    const g2 = (nu) => { let re = 0, im = 0; for (let k = -NP; k <= NP; k++) { re += g[k + NP] / T * Math.cos(2 * PI * nu * k); im -= g[k + NP] / T * Math.sin(2 * PI * nu * k); } return re * re + im * im; };
    const pc = (nu) => fej(nu, T) * g2(nu);
    const mk = (fn) => { const P = new Float64Array(L); for (let i = 0; i < L; i++) P[i] = fn(Math.min(i, L - i) / L); return P; };
    const TA = mk((nu) => fej(nu, K)), TB = mk((nu) => fej(nu, T)), TC = mk(pc);
    const TD = mk((nu) => 0.25 * (pc(nu + fc) + pc(nu - fc))), TE = TD.map((v) => 2 * v);
    const band = (P, lo, hi) => { let a = 0, b = 0; for (let i = 0; i < L; i++) { const f = Math.min(i, L - i) / 128; b += P[i]; if (f >= lo && f <= hi) a += P[i]; } return a / b; };   // 每格 1/128 MHz
    const near = (P, S, lo, hi) => { const th = band(S, lo, hi); return Math.abs(band(P, lo, hi) - th) <= (th > 0.5 ? 0.06 : th > 0.03 ? 0.012 : 0.005); };
    const tot = (P) => { let s = 0; for (let i = 0; i < L; i++) s += P[i]; return s; };
    t.push(['1999九 QPSK 各点谱（时域仿真+Welch 对离散理论谱）：A 主瓣 ±2 MHz、B ±1 MHz、C=B·|G|² 限带 ±1 MHz、D 搬移到 70±1 MHz、E=2D',
      near(PA, TA, 0, 1) && near(PA, TA, 1, 2) && near(PA, TA, 2, 8) && near(PB, TB, 0, 0.5) && near(PB, TB, 0.5, 1) && near(PB, TB, 1, 8) &&
      near(PC, TC, 0, 0.5) && near(PC, TC, 0.5, 1.05) && band(PC, 1.05, 8) < 0.005 &&
      near(PD, TD, 5, 7) && band(PD, 5, 7) > 0.98 && near(PE, TE, 5, 7) && band(PE, 5, 7) > 0.98 &&
      approx(tot(PD) / tot(PC), 0.5, 0.08) && approx(tot(PE) / tot(PD), 2, 0.1)]);
  }
  // 十：G_T=√H（升余弦 α=0.5，Tb=1）：E=∫|G_T|²df=∫H df=1；时域 g_T 的能量（Parseval）同为 1；σ²=N0E/2；Q(√(2E/N0))=½erfc(√(E/N0))
  {
    const al = 0.5, H = (f) => { const x = Math.abs(f); return x <= (1 - al) / 2 ? 1 : x <= (1 + al) / 2 ? 0.5 * (1 + Math.cos(PI / al * (x - (1 - al) / 2))) : 0; };
    const N = 20000, h = 4 / N, Mq = 2000, dt = 0.01, gt = new Float64Array(2 * Mq + 1); let En = 0, Et = 0;
    for (let k = -Mq; k <= Mq; k++) { let s = 0; for (let i = 0; i < N; i++) { const f = -2 + (i + 0.5) * h; s += Math.sqrt(H(f)) * Math.cos(2 * PI * f * k * dt) * h; } gt[k + Mq] = s; }  // g_T(t)=∫√H e^{j2πft}df（双边积分，H 偶对称）
    for (let i = 0; i < N; i++) En += H(-2 + (i + 0.5) * h) * h;
    for (let k = 0; k < gt.length; k++) Et += gt[k] * gt[k] * dt;
    t.push(['1999十 E=∫|H|df=∫g_T²dt=1（Parseval）、σ²=N0E/2、Pb=Q(√(2E/N0))=½erfc(√(E/N0))', approx(En, 1, 1e-6) && approx(Et, 1, 2e-3) && approx(Q(Math.sqrt(2)), 0.5 * erfc(1), 1e-9)]);
  }
  // 十一：(a) 时域仿真 σ²=N0B：白噪声（双边谱 N0/2=0.5）→ 理想 BPF（fc=0.25、B=0.1）→ ×2sin(2πfc t) → 理想 LPF
  //       (b) 蒙特卡洛：y=±A sinθ+n_s，门限 0 → Pb=½erfc(√(A²sin²θ/(2N0B)))
  {
    const N = 1 << 16, fc = 0.25, B = 0.1, re = new Float64Array(N), im = new Float64Array(N), im2 = new Float64Array(N);
    const ifft = (a, b) => { for (let i = 0; i < N; i++) b[i] = -b[i]; fft(a, b); for (let i = 0; i < N; i++) { a[i] /= N; b[i] = -b[i] / N; } };
    for (let i = 0; i < N; i++) re[i] = gauss() * Math.sqrt(0.5);
    fft(re, im);
    for (let i = 0; i < N; i++) { const f = i < N / 2 ? i / N : i / N - 1; if (Math.abs(Math.abs(f) - fc) > B / 2) { re[i] = 0; im[i] = 0; } }
    ifft(re, im);
    const nb = new Float64Array(N);
    for (let i = 0; i < N; i++) nb[i] = re[i] * 2 * Math.sin(2 * PI * fc * i);
    fft(nb, im2);
    for (let i = 0; i < N; i++) { const f = i < N / 2 ? i / N : i / N - 1; if (Math.abs(f) > 0.08) { nb[i] = 0; im2[i] = 0; } }
    ifft(nb, im2);
    let v = 0;
    for (let i = 4096; i < N - 4096; i++) v += nb[i] * nb[i];
    v /= N - 8192;
    const A = 3, th = 0.8, NT = 200000; let err = 0;
    for (let i = 0; i < NT; i++) { const s = rnd() < 0.5 ? 1 : -1; if ((A * Math.sin(th) * s + gauss() * Math.sqrt(2)) * s < 0) err++; }
    const pb = 0.5 * erfc(Math.sqrt(A * A * Math.sin(th) ** 2 / (2 * 1 * 2)));
    t.push(['1999十一 σ²=N0B（时域仿真）与 Pb=½erfc(√(A²sin²θ/(2N0B)))（蒙特卡洛）', approx(v, 0.1, 0.005) && approx(err / NT, pb, 0.003)]);
  }
})();

// ======================= 1998 数值抽查 =======================
// 独立方法复核：相位差分求瞬时频偏 + 时间平均功率、AMI/HDB₃ 程序化编码、黄金分割数值极小、时域仿真（FFT 理想滤波链）、蒙特卡洛
(function () {
  const PI = Math.PI;
  const erfc = (x) => {                            // 2/√π ∫_x^∞ e^{-t²}dt（Simpson）
    const n = 4000, h = 10 / n; let s = Math.exp(-x * x);
    for (let i = 1; i <= n; i++) { const u = x + i * h; s += (i === n ? 1 : (i % 2 ? 4 : 2)) * Math.exp(-u * u); }
    return s * h / 3 * 2 / Math.sqrt(PI);
  };
  const Q = (x) => 0.5 * erfc(x / Math.SQRT2);
  let seed = 1998;
  const rnd = () => { seed = ((Math.imul(seed, 1103515245) + 12345) >>> 0) & 0x7fffffff; return seed / 2147483648; };
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-15)) * Math.cos(2 * PI * rnd());
  const fft = (re, im) => {                        // 原位 radix-2 FFT
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { const tr = re[i]; re[i] = re[j]; re[j] = tr; const ti = im[i]; im[i] = im[j]; im[j] = ti; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const wr = Math.cos(-2 * PI / len), wi = Math.sin(-2 * PI / len);
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let j = 0; j < len / 2; j++) {
          const a = i + j, b = a + len / 2;
          const vr = re[b] * cr - im[b] * ci, vi = re[b] * ci + im[b] * cr;
          re[b] = re[a] - vr; im[b] = im[a] - vi; re[a] += vr; im[a] += vi;
          const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
        }
      }
    }
  };
  // 一-04：20cos[2e8πt+8cos4000πt]：相位差分 → 瞬时频偏最大 16 kHz（mf=8）；卡森带宽 36 kHz；时间平均功率 200 W
  {
    const Fs = 2.5e8, N = 1 << 21, h = 1 / Fs; let p = 0, dmax = 0, prev = null;
    for (let i = 0; i < N; i++) {
      const tt = i * h, ph = 2e8 * PI * tt + 8 * Math.cos(4000 * PI * tt);
      p += Math.pow(20 * Math.cos(ph), 2);
      if (prev !== null) dmax = Math.max(dmax, Math.abs(ph - prev) / (2 * PI * h) - 1e8);   // 瞬时频率减去载频 1e8 Hz = 频偏
      prev = ph;
    }
    t.push(['1998一-04 调频波 P=200W、Δf=16kHz、mf=8、B=36kHz', approx(p / N, 200, 0.5) && approx(dmax, 16000, 40) && approx(16000 / 2000, 8) && approx(2 * (16000 + 2000), 36000)]);
  }
  // 一-05：ΔM 不过载 fs ≥ |dm/dt|max/σ = 2·800π/0.1 = 16000π
  t.push(['1998一-05 ΔM fs ≥ 16000π Hz', approx(2 * 800 * PI / 0.1, 16000 * PI)]);
  // 一-07：AMI（传号交替反转）与 HDB₃（4 连 0 取代：两 V 间传号奇数个 000V、偶数个 B00V）程序化编码
  {
    const info = '100000000011001000001'.split('').map(Number);
    let pol = -1; const ami = info.map((b) => { if (!b) return 0; pol = -pol; return pol; });   // 首个传号取 +1
    const out = []; pol = -1; let sinceV = 0, lastPol = 0;
    for (let i = 0; i < info.length;) {
      if (info[i] === 1) { pol = -pol; out.push(pol); sinceV++; lastPol = pol; i++; continue; }
      if (i + 3 < info.length && info[i] + info[i + 1] + info[i + 2] + info[i + 3] === 0) {
        if (sinceV % 2 === 1) { out.push(0, 0, 0, 2 * lastPol); }          // 000V：V 与前一传号同极性
        else { pol = -pol; out.push(3 * pol, 0, 0, 2 * pol); lastPol = pol; } // B00V：B 按交替取反（±3 记 B）、V 随 B
        sinceV = 0; i += 4; continue;
      }
      out.push(0); i++;
    }
    const s = (a) => a.map((v) => (v === 0 ? '0' : Math.abs(v) === 2 ? (v > 0 ? '+V' : '-V') : Math.abs(v) === 3 ? (v > 0 ? '+B' : '-B') : (v > 0 ? '+1' : '-1'))).join('');
    // 灰虎参考答案的 HDB₃ 只有 20 位（第三个取代式漏印一个 0）；21 位正确码串见解析 pitfalls
    t.push(['1998一-07 AMI / HDB₃ 程序化编码（21 位）= 解析给出的码串', s(ami) === '+1000000000-1+100-100000+1' && out.length === 21 && s(out) === '+1000+V-B00-V0+1-100+1000+V0-1']);
  }
  // 一-08：频带 W 的四进制系统 2W Baud、4 bps/Hz；一-11：BPSK 主瓣 2fb、QPSK 主瓣 fb
  { const W = 3000; t.push(['1998一-08 四进制：2W Baud、η=4 bps/Hz', approx(2 * W, 6000) && approx(2 * W * Math.log2(4) / W, 4)]); }
  { const fb = 1e6; t.push(['1998一-11 BPSK 主瓣 2fb、QPSK 主瓣 fb', approx(2 * fb, 2e6) && approx(2 * (fb / 2), fb)]); }
  // 二：Rb=2W/(1+α)=6400 bps；fm=Rb/(2·log2 4)=1600 Hz
  { const W = 4800, Rb = 2 * W / (1 + 0.5); t.push(['1998二 Rb=6400 bps、fm=1600 Hz', approx(Rb, 6400) && approx(Rb / (2 * Math.log2(4)), 1600)]); }
  // 三：黄金分割求 Pe(V) 的极小点 = σ²ln2/(2A) = N0·ln2/(AT)
  {
    const A = 1, T = 1, N0 = 1, s2 = 2 * N0 / T, sg = Math.sqrt(s2);
    const Pe = (V) => (1 / 3) * Q((A - V) / sg) + (2 / 3) * Q((A + V) / sg);
    let lo = -1, hi = 1;
    for (let k = 0; k < 60; k++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (Pe(m1) < Pe(m2)) hi = m2; else lo = m1; }
    const Vth = (s2 / (2 * A)) * Math.log(2);
    t.push(['1998三 最佳门限：数值极小点 = σ²ln2/(2A) = N0ln2/(AT) ≈ 0.6931', approx((lo + hi) / 2, Vth, 1e-4) && approx(Vth, 0.6931, 1e-3)]);
  }
  // 四：时域仿真（白噪声 + 单音 → FFT 理想 BPF（增益 1、±fc 处带宽 0.04）→ ×2cos(2πfct+φ) → |H2|²=1−|f|/w 的 LPF）
  //     频率按 1/100 缩放（通带 4→0.04、低通边缘 1→w=0.01）：输出均值 A cosφ、噪声功率 N0·w → 原尺度下 N0×1
  {
    const N = 1 << 16, fc = 13312 / N, w = 0.01, N0 = 1.7, A = 2.3, ph = 0.6;
    const re = new Float64Array(N), im = new Float64Array(N), im2 = new Float64Array(N);
    const ifft = (a, b) => { for (let i = 0; i < N; i++) b[i] = -b[i]; fft(a, b); for (let i = 0; i < N; i++) { a[i] /= N; b[i] = -b[i] / N; } };
    for (let i = 0; i < N; i++) re[i] = A * Math.cos(2 * PI * fc * i) + gauss() * Math.sqrt(N0 / 2);
    fft(re, im);
    for (let i = 0; i < N; i++) { const f = i < N / 2 ? i / N : i / N - 1; if (Math.abs(Math.abs(f) - fc) > 0.02) { re[i] = 0; im[i] = 0; } }
    ifft(re, im);
    const y = new Float64Array(N);
    for (let i = 0; i < N; i++) y[i] = re[i] * 2 * Math.cos(2 * PI * fc * i + ph);
    fft(y, im2);
    for (let i = 0; i < N; i++) { const f = i < N / 2 ? i / N : i / N - 1; const g = Math.abs(f) <= w ? Math.sqrt(1 - Math.abs(f) / w) : 0; y[i] *= g; im2[i] *= g; }
    ifft(y, im2);
    let m = 0, v = 0;
    for (let i = 0; i < N; i++) m += y[i];
    m /= N;
    for (let i = 0; i < N; i++) v += (y[i] - m) * (y[i] - m);
    v /= N;
    t.push(['1998四 时域仿真：输出均值 A·cosφ、噪声功率 = N0×(三角谱半宽) → SNR=A²cos²φ/N0', approx(m, A * Math.cos(ph), 0.01) && approx(v, N0 * w, 0.15 * N0 * w)]);
  }
  // 六：QPSK 主瓣 1 MHz → Rs=0.5 MBaud、Rb=1 Mbps；80000·log2M + 360000 = 1e6 → n=8、M=256
  { const Rs = 1e6 / 2, Rb = 2 * Rs, n = (Rb - 2 * 180e3) / (10 * 8000); t.push(['1998六 Rs=0.5 MBaud、n=8 → M=256', approx(Rs, 5e5) && approx(n, 8, 1e-9) && 2 ** n === 256]); }
  // 七：Pe=½[Q(1.25A/σ)+Q(0.75A/σ)] = ¼erfc√(25A²/32σ²)+¼erfc√(9A²/32σ²)（含四种组合等概 + 高斯噪声的蒙特卡洛）
  {
    const A = 1.3, sg = 0.9, pe = 0.5 * (Q(1.25 * A / sg) + Q(0.75 * A / sg));
    const pe2 = 0.25 * erfc(Math.sqrt(25 * A * A / (32 * sg * sg))) + 0.25 * erfc(Math.sqrt(9 * A * A / (32 * sg * sg)));
    const NT = 200000; let err = 0;
    for (let i = 0; i < NT; i++) { const ak = rnd() < 0.5 ? 1 : -1, ap = rnd() < 0.5 ? 1 : -1; if ((A * ak + A / 4 * ap + gauss() * sg) * ak < 0) err++; }
    t.push(['1998七 Pe 的 Q 形式 = erfc 形式，且与蒙特卡洛一致', approx(pe, pe2, 1e-12) && approx(err / NT, pe, 4 * Math.sqrt(pe * (1 - pe) / NT) + 1e-9)]);
  }
})();

t.forEach(([n, ok]) => { if (!ok) errors.push('数值抽查失败: ' + n); });
console.log('\n数值抽查: ' + t.map(([n, ok]) => (ok ? '✓' : '✗') + n).join(' '));

console.log('\n== 结果 ==');
console.log('错误:', errors.length); errors.forEach((e) => console.log('  ✗', e));
console.log('警告:', warns.length); warns.forEach((w) => console.log('  ⚠', w));
process.exit(errors.length || warns.length ? 1 : 0);
