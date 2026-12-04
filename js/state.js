import { sanitizePetEngine, sanitizePixelPet } from './pets.js';
import { RADIUS_SCALE_DEFAULT, RADIUS_SCALE_MAX, RADIUS_SCALE_MIN } from './radii.js';
import { THEME_IDS } from './themes.js';
import { defaultLayout, defaultWidgets, sanitizeLayout, sanitizeWidgets } from './widgets.js';

export const SAVE_KEY = 'webos_save';
export const DEFAULT_PROFILE = 'гость';

/**
 * @typedef {{
 *   theme: string,
 *   radius: number,
 *   volume: number,
 *   brightness: number,
 *   timezone: string,
 *   widgets: Record<string, boolean>,
 *   layout: Record<string, { x: number, y: number }>,
 *   petEngine: string,
 *   petPixel: string,
 *   weatherMode: 'geo' | 'city',
 *   weatherCity: string,
 *   weatherFx: boolean,
 *   notes: string,
 *   points: number,
 *   achievements: { id: string, title: string, at: string }[],
 *   unlocked: string[],
 * }} ProfileData
 */

/**
 * @typedef {{
 *   version: 2,
 *   activeProfile: string,
 *   profiles: Record<string, ProfileData>,
 * }} Store
 */

/**
 * Flattened view used by the rest of the OS.
 * @typedef {ProfileData & { profile: string, profiles: string[], widgetEdit: boolean }} AppState
 */

/** Session-only: rearrange widgets. Not persisted. */
let widgetEdit = false;

/** @returns {ProfileData} */
function baseProfile() {
  return {
    theme: 'sage',
    radius: RADIUS_SCALE_DEFAULT,
    volume: 0.75,
    brightness: 1,
    timezone: 'local',
    widgets: defaultWidgets(),
    layout: defaultLayout(),
    petEngine: 'off',
    petPixel: 'bocchi',
    weatherMode: 'city',
    weatherCity: 'Москва',
    weatherFx: true,
    notes: '',
    points: 0,
    achievements: [],
    unlocked: [],
  };
}

/** @returns {Store} */
function emptyStore() {
  return {
    version: 2,
    activeProfile: DEFAULT_PROFILE,
    profiles: {
      [DEFAULT_PROFILE]: baseProfile(),
    },
  };
}

/** @type {Store} */
let store = loadStore();
const listeners = new Set();

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

/** @param {string} name */
function normalizeProfileName(name) {
  return String(name || '').trim().slice(0, 24) || DEFAULT_PROFILE;
}

/** Curated list for settings UI. */
export const TIMEZONE_CHOICES = [
  { id: 'local', label: 'Системный' },
  { id: 'UTC', label: 'UTC' },
  { id: 'Europe/Kaliningrad', label: 'Калининград' },
  { id: 'Europe/Moscow', label: 'Москва' },
  { id: 'Europe/Samara', label: 'Самара' },
  { id: 'Asia/Yekaterinburg', label: 'Екатеринбург' },
  { id: 'Asia/Omsk', label: 'Омск' },
  { id: 'Asia/Krasnoyarsk', label: 'Красноярск' },
  { id: 'Asia/Irkutsk', label: 'Иркутск' },
  { id: 'Asia/Yakutsk', label: 'Якутск' },
  { id: 'Asia/Vladivostok', label: 'Владивосток' },
  { id: 'Asia/Magadan', label: 'Магадан' },
  { id: 'Asia/Kamchatka', label: 'Камчатка' },
  { id: 'Europe/Kyiv', label: 'Киев' },
  { id: 'Europe/Minsk', label: 'Минск' },
  { id: 'Europe/Berlin', label: 'Берлин' },
  { id: 'Europe/London', label: 'Лондон' },
  { id: 'America/New_York', label: 'Нью-Йорк' },
  { id: 'America/Los_Angeles', label: 'Лос-Анджелес' },
  { id: 'Asia/Tokyo', label: 'Токио' },
  { id: 'Asia/Shanghai', label: 'Шанхай' },
];

/** @returns {{ id: string, label: string }[]} */
export function listTimezones() {
  return TIMEZONE_CHOICES;
}

/** @param {unknown} value */
function sanitizeTimezone(value) {
  const tz = String(value || 'local');
  if (tz === 'local') return 'local';
  try {
    // Throws RangeError for invalid IANA names.
    Intl.DateTimeFormat('en-US', { timeZone: tz }).format(new Date());
    return tz;
  } catch {
    return 'local';
  }
}

/**
 * @param {Partial<ProfileData> & Record<string, unknown>} raw
 * @returns {ProfileData}
 */
function sanitizeProfile(raw) {
  const base = baseProfile();
  const volume = Number(raw.volume);
  const brightness = Number(raw.brightness);
  const radius = Number(raw.radius);
  const points = Number(raw.points);
  return {
    theme: THEME_IDS.includes(/** @type {string} */ (raw.theme)) ? /** @type {string} */ (raw.theme) : base.theme,
    radius: Number.isFinite(radius)
      ? Math.round(clamp(radius, RADIUS_SCALE_MIN, RADIUS_SCALE_MAX))
      : base.radius,
    volume: Number.isFinite(volume) ? clamp(volume, 0, 1) : base.volume,
    brightness: Number.isFinite(brightness) ? clamp(brightness, 0.4, 1) : base.brightness,
    timezone: sanitizeTimezone(raw.timezone),
    widgets: sanitizeWidgets(raw.widgets),
    layout: sanitizeLayout(raw.layout),
    petEngine: raw.petEngine == null ? 'off' : sanitizePetEngine(raw.petEngine),
    petPixel: sanitizePixelPet(raw.petPixel == null ? 'bocchi' : raw.petPixel),
    weatherMode: raw.weatherMode == null ? 'city' : raw.weatherMode === 'geo' ? 'geo' : 'city',
    weatherCity: String(raw.weatherCity == null ? 'Москва' : raw.weatherCity).trim().slice(0, 64) || 'Москва',
    weatherFx: raw.weatherFx == null ? true : Boolean(raw.weatherFx),
    notes: String(raw.notes || '').slice(0, 20000),
    points: Number.isFinite(points) ? Math.max(0, Math.floor(points)) : 0,
    achievements: Array.isArray(raw.achievements)
      ? raw.achievements
          .filter((item) => item && typeof item.id === 'string' && item.id)
          .slice(0, 100)
          .map((item) => ({
            id: String(item.id).slice(0, 64),
            title: String(item.title || item.id).slice(0, 80),
            at: String(item.at || ''),
          }))
      : [],
    unlocked: Array.isArray(raw.unlocked)
      ? [...new Set(raw.unlocked.filter((id) => typeof id === 'string' && id).map((id) => id.slice(0, 64)))].slice(
          0,
          100,
        )
      : [],
  };
}

/**
 * @param {unknown} raw
 * @returns {Store}
 */
function migrate(raw) {
  if (!raw || typeof raw !== 'object') return emptyStore();
  const data = /** @type {Record<string, unknown>} */ (raw);

  if (data.version === 2 && data.profiles && typeof data.profiles === 'object') {
    /** @type {Record<string, ProfileData>} */
    const profiles = {};
    for (const [name, value] of Object.entries(/** @type {Record<string, unknown>} */ (data.profiles))) {
      const key = normalizeProfileName(name);
      if (!value || typeof value !== 'object') continue;
      profiles[key] = sanitizeProfile(/** @type {Partial<ProfileData>} */ (value));
    }
    if (!Object.keys(profiles).length) return emptyStore();
    const active = normalizeProfileName(/** @type {string} */ (data.activeProfile));
    return {
      version: 2,
      activeProfile: profiles[active] ? active : Object.keys(profiles)[0],
      profiles,
    };
  }

  // v1 flat save → single profile
  const name = normalizeProfileName(/** @type {string} */ (data.profile) || DEFAULT_PROFILE);
  return {
    version: 2,
    activeProfile: name,
    profiles: {
      [name]: sanitizeProfile(/** @type {Partial<ProfileData>} */ (data)),
    },
  };
}

function loadStore() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return emptyStore();
    return migrate(JSON.parse(raw));
  } catch {
    return emptyStore();
  }
}

function persist() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(store));
}

function emit() {
  const snapshot = getState();
  for (const fn of listeners) fn(snapshot);
}

function activeData() {
  return store.profiles[store.activeProfile] || baseProfile();
}

/** @returns {AppState} */
export function getState() {
  const data = activeData();
  return {
    profile: store.activeProfile,
    profiles: Object.keys(store.profiles).sort((a, b) => a.localeCompare(b, 'ru')),
    widgetEdit,
    ...data,
  };
}

/**
 * Toggle widget rearrange mode (session-only).
 * @param {boolean} on
 */
export function setWidgetEdit(on) {
  widgetEdit = Boolean(on);
  emit();
  return getState();
}

/**
 * Patch fields of the active profile, or switch profile via { profile }.
 * @param {Partial<ProfileData> & { profile?: string }} patch
 */
export function update(patch) {
  const { widgetEdit: _editIgnored, ...profilePatch } = /** @type {typeof patch & { widgetEdit?: boolean }} */ (
    patch
  );
  if (patch.profile != null) {
    const name = normalizeProfileName(patch.profile);
    if (!store.profiles[name]) {
      store.profiles[name] = baseProfile();
    }
    store.activeProfile = name;
    const { profile: _ignored, ...rest } = profilePatch;
    if (Object.keys(rest).length) {
      store.profiles[name] = sanitizeProfile({ ...store.profiles[name], ...rest });
    }
  } else if (Object.keys(profilePatch).length) {
    const current = activeData();
    store.profiles[store.activeProfile] = sanitizeProfile({ ...current, ...profilePatch });
  }
  persist();
  emit();
  return getState();
}

/**
 * @param {string} name
 */
export function createProfile(name) {
  const key = normalizeProfileName(name);
  if (!store.profiles[key]) {
    store.profiles[key] = baseProfile();
  }
  store.activeProfile = key;
  persist();
  emit();
  return getState();
}

/**
 * @param {string} name
 */
export function switchProfile(name) {
  const key = normalizeProfileName(name);
  if (!store.profiles[key]) return getState();
  store.activeProfile = key;
  persist();
  emit();
  return getState();
}

/**
 * @param {string} nextName
 */
export function renameProfile(nextName) {
  const from = store.activeProfile;
  const to = normalizeProfileName(nextName);
  if (from === to) return getState();
  if (store.profiles[to]) {
    // merge target exists → just switch
    store.activeProfile = to;
    persist();
    emit();
    return getState();
  }
  store.profiles[to] = store.profiles[from];
  delete store.profiles[from];
  store.activeProfile = to;
  persist();
  emit();
  return getState();
}

/**
 * @param {string} name
 */
export function deleteProfile(name) {
  const key = normalizeProfileName(name);
  const ids = Object.keys(store.profiles);
  if (ids.length <= 1 || !store.profiles[key]) return getState();
  delete store.profiles[key];
  if (store.activeProfile === key) {
    store.activeProfile = Object.keys(store.profiles)[0];
  }
  persist();
  emit();
  return getState();
}

/**
 * @param {(s: AppState) => void} fn
 */
export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/**
 * @param {{ id: string, title?: string }} achievement
 */
export function unlockAchievement(achievement) {
  const s = getState();
  if (!achievement?.id) return s;
  if (s.achievements.some((a) => a.id === achievement.id)) return s;
  return update({
    achievements: [
      ...s.achievements,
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
  if (!n) return getState();
  return update({ points: getState().points + n });
}
