import { RADIUS_SCALE_DEFAULT, RADIUS_SCALE_MAX, RADIUS_SCALE_MIN } from './radii.js';
import { THEME_IDS } from './themes.js';
import { defaultWidgets, sanitizeWidgets } from './widgets.js';

export const SAVE_KEY = 'webos_save';

const base = () => ({
  version: 1,
  profile: 'гость',
  theme: 'sage',
  radius: RADIUS_SCALE_DEFAULT,
  volume: 0.75,
  brightness: 1,
  widgets: defaultWidgets(),
  notes: '',
  points: 0,
  achievements: [],
  unlocked: [],
});

let state = load();
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return base();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return base();
    return sanitize({ ...base(), ...parsed });
  } catch {
    return base();
  }
}

/**
 * @param {ReturnType<typeof base>} next
 */
function sanitize(next) {
  const volume = Number(next.volume);
  const brightness = Number(next.brightness);
  const radius = Number(next.radius);
  const points = Number(next.points);
  return {
    version: 1,
    profile: String(next.profile || 'гость').slice(0, 24) || 'гость',
    theme: THEME_IDS.includes(next.theme) ? next.theme : 'sage',
    radius: Number.isFinite(radius)
      ? Math.round(clamp(radius, RADIUS_SCALE_MIN, RADIUS_SCALE_MAX))
      : RADIUS_SCALE_DEFAULT,
    volume: Number.isFinite(volume) ? clamp(volume, 0, 1) : 0.75,
    brightness: Number.isFinite(brightness) ? clamp(brightness, 0.4, 1) : 1,
    widgets: sanitizeWidgets(next.widgets),
    notes: String(next.notes || '').slice(0, 20000),
    points: Number.isFinite(points) ? Math.max(0, Math.floor(points)) : 0,
    achievements: Array.isArray(next.achievements)
      ? next.achievements
          .filter((item) => item && typeof item.id === 'string' && item.id)
          .slice(0, 100)
          .map((item) => ({
            id: String(item.id).slice(0, 64),
            title: String(item.title || item.id).slice(0, 80),
            at: String(item.at || ''),
          }))
      : [],
    unlocked: Array.isArray(next.unlocked)
      ? [...new Set(next.unlocked.filter((id) => typeof id === 'string' && id).map((id) => id.slice(0, 64)))].slice(0, 100)
      : [],
  };
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

export function getState() {
  return state;
}

/**
 * @param {Partial<ReturnType<typeof base>>} patch
 */
export function update(patch) {
  state = sanitize({ ...state, ...patch });
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  for (const fn of listeners) fn(state);
  return state;
}

/**
 * @param {(s: ReturnType<typeof base>) => void} fn
 */
export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/**
 * @param {{ id: string, title?: string }} achievement
 */
export function unlockAchievement(achievement) {
  if (!achievement?.id) return state;
  if (state.achievements.some((a) => a.id === achievement.id)) return state;
  return update({
    achievements: [
      ...state.achievements,
      {
        id: achievement.id,
        title: achievement.title || achievement.id,
        at: new Date().toISOString(),
      },
    ],
  });
}

/**
 * @param {number} amount
 */
export function addPoints(amount) {
  const n = Math.floor(Number(amount) || 0);
  if (!n) return state;
  return update({ points: state.points + n });
}
