// tools/svg-lint/lib/checks/axis-unit.mjs
// svg-figure 增补（上游 svg-diagram 无此检查）：波形/频谱类坐标图最常见的失败，
// 是坐标轴画了轴线与刻度数字却没有轴名/单位标注（"t/ms、f/kHz" 的斜杠式轴名）。
//
// 启发式判定：一条长直轴线（<line> 的退化 bbox，或 M→L 两点直 <path>，长度 ≥ AXIS_MIN）
// 沿线 18px 内聚着 ≥ TICK_MIN 个纯数字文本，即认定这是一条带刻度的坐标轴；
// 此时要求轴线任一端 60px 内存在非纯数字文本（轴名+单位，斜体变量+正体单位）。
// 判定是启发式（时间轴/流程刻度也可能命中），只报 warning 不阻断；
// 真正的坐标图本来就该有轴名，误报的最坏代价是补一条本该有的标注。
import { warning } from '../report.mjs';
import { pointToSegmentDistance, pointToBBoxDistance } from '../geometry.mjs';

const ID = 'axis-unit';
const AXIS_MIN_LENGTH = 120; // 短于此的直线不当轴看（连接线、尺寸线）
const TICK_CLEARANCE = 18;   // 刻度数字中心到轴线的距离上限
const TICK_MIN = 3;          // ≥3 个数字刻度才认定是轴
const LABEL_CLEARANCE = 60;  // 轴名文本允许离轴端的最大距离
const NUMERIC = /^\s*[-+\u2212]?\d+(?:\.\d+)?\s*$/;

const isNumericText = (t) => NUMERIC.test(t.content);
const isHorizontal = (a, b) => Math.abs(a.y - b.y) <= 1 && Math.hypot(b.x - a.x, b.y - a.y) >= AXIS_MIN_LENGTH;
const isVertical = (a, b) => Math.abs(a.x - b.x) <= 1 && Math.hypot(b.x - a.x, b.y - a.y) >= AXIS_MIN_LENGTH;

// <line> 在 doc.others 里只带退化 bbox：水平线 y=minY=maxY，x 跨 minX..maxX；竖线对称。
function segmentsOf(doc) {
  const out = [];
  for (const entry of doc.others) {
    if (entry.element?.tag !== 'line') continue;
    const { minX, maxX, minY, maxY } = entry.bbox;
    if (Math.abs(maxY - minY) <= 1 && maxX - minX >= AXIS_MIN_LENGTH) {
      out.push({ a: { x: minX, y: minY }, b: { x: maxX, y: minY }, entry });
    } else if (Math.abs(maxX - minX) <= 1 && maxY - minY >= AXIS_MIN_LENGTH) {
      out.push({ a: { x: minX, y: minY }, b: { x: minX, y: maxY }, entry });
    }
  }
  for (const entry of doc.paths) {
    if (entry.segments.some((s) => s.cmd !== 'M' && s.cmd !== 'L')) continue;
    const pts = entry.points;
    if (pts.length !== 2) continue;
    if (isHorizontal(pts[0], pts[1]) || isVertical(pts[0], pts[1])) {
      out.push({ a: pts[0], b: pts[1], entry });
    }
  }
  return out;
}

export const axisUnit = {
  id: ID,
  title: '带刻度的坐标轴要有轴名/单位标注',
  run(doc) {
    const out = [];
    for (const seg of segmentsOf(doc)) {
      const ticks = doc.texts.filter((t) => isNumericText(t)
        && pointToSegmentDistance(t.center, seg.a, seg.b) <= TICK_CLEARANCE);
      if (ticks.length < TICK_MIN) continue;
      const labelled = doc.texts.some((t) => !isNumericText(t) && t.content.trim().length > 0
        && (pointToBBoxDistance(seg.a, t.bbox) <= LABEL_CLEARANCE
          || pointToBBoxDistance(seg.b, t.bbox) <= LABEL_CLEARANCE));
      if (!labelled) {
        out.push(warning({
          check: ID,
          code: 'axis-missing-unit-label',
          message: `这条直线旁聚了 ${ticks.length} 个数字刻度，疑似坐标轴但缺轴名/单位标注（如 t/ms、f/kHz）`,
          line: seg.entry.line,
          column: seg.entry.column,
        }));
      }
    }
    return out;
  },
};
