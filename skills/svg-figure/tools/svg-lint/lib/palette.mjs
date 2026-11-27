// tools/svg-lint/lib/palette.mjs
// The sole numeric source for the house palette, copied verbatim from SKILL.md "Colors" and "Arrowhead definitions".
// All check modules must read values from here; writing hex literals inline is not allowed.
//
// svg-figure 调整（2026-11）：科研/教学题图以黑白墨色为底、单强调色突出"当前讨论的那一件事"，
// 警示色只给错误/告警标注。对比度全部满足 WCAG AA（白底）。
// 结构沿用上游 svg-diagram（MIT）——palette.mjs 本就是"跟随各家 SKILL.md 维护的唯一数值源"。

export const BASE_TEXT = {
  primary: '#111111',   // 正文/轴名/波形标注（墨色）
  secondary: '#334155', // 次级说明、刻度数字
  muted: '#64748b',     // 弱化注记、参考线
};

export const SEMANTIC = [
  { name: 'accent', fill: '#eff6ff', stroke: '#1d4ed8', text: '#1e3a8a' }, // 强调/当前讨论对象（蓝，色盲安全）
  { name: 'warn',   fill: '#fef2f2', stroke: '#b91c1c', text: '#7f1d1d' }, // 差错/警示标注（红）
  { name: 'shaded', fill: '#f1f5f9', stroke: '#64748b', text: '#111111' }, // 灰底域/频谱填充/背景框
];

export const ARROW_COLORS = {
  arrow: '#334155',        // 默认中性连接
  'arrow-accent': '#1d4ed8', // 强调流向
  'arrow-warn': '#b91c1c',   // 差错/警示流向
};

export const GROUP_BOX = {
  fill: '#f8fafc',
  stroke: '#94a3b8',
  dasharray: '6,4',
};

export const ALLOWED_COLORS = new Set([
  ...Object.values(BASE_TEXT),
  ...SEMANTIC.flatMap((s) => [s.fill, s.stroke, s.text]),
  ...Object.values(ARROW_COLORS),
  GROUP_BOX.fill,
  GROUP_BOX.stroke,
  'none',
  '#ffffff',
  '#000000', // 轴线/主波形纯黑
]);

export const semanticByFill = (hex) => SEMANTIC.find((s) => s.fill === hex);
export const semanticByStroke = (hex) => SEMANTIC.find((s) => s.stroke === hex);
