export const RADIUS_SCALE_DEFAULT = 40;
export const RADIUS_SCALE_MIN = 0;
export const RADIUS_SCALE_MAX = 100;

/**
 * @param {number} min
 * @param {number} max
 * @param {number} t 0..1
 */
function px(min, max, t) {
  return `${Math.round(min + (max - min) * t)}px`;
}

/**
 * Build CSS radius tokens from a 0..100 scale.
 * @param {number} scale
 * @returns {Record<string, string>}
 */
export function radiiVars(scale = RADIUS_SCALE_DEFAULT) {
  const n = Number(scale);
  const t = Math.min(1, Math.max(0, (Number.isFinite(n) ? n : RADIUS_SCALE_DEFAULT) / 100));
  const pill = t < 0.18 ? px(2, 12, t / 0.18) : '999px';
  const petalSoft = t >= 0.28;

  return {
    '--radius-xs': px(0, 10, t),
    '--radius-sm': px(2, 14, t),
    '--radius-md': px(4, 18, t),
    '--radius-widget': px(4, 28, t),
    '--radius-window': px(2, 20, t),
    '--radius-control': px(2, 12, t),
    '--radius-pill': pill,
    '--radius-circle': '50%',
    '--radius-petal': petalSoft ? '34% 40% 36% 42%' : px(4, 16, t),
    '--radius-petal-alt': petalSoft ? '40% 34% 42% 36%' : px(4, 16, t),
  };
}

/**
 * @param {number} scale
 */
export function applyRadii(scale = RADIUS_SCALE_DEFAULT) {
  const root = document.documentElement;
  const vars = radiiVars(scale);
  root.dataset.radius = String(Math.round(Math.min(RADIUS_SCALE_MAX, Math.max(RADIUS_SCALE_MIN, Number(scale) || 0))));
  for (const [key, value] of Object.entries(vars)) {
    root.style.setProperty(key, value);
  }
  return vars;
}
