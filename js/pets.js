/**
 * Desktop companion for WebOS: MIT desksprite — grab/throw/seat + roam.
 */

export const PET_ENGINES = [
  { id: 'off', label: 'Выкл' },
  { id: 'desk', label: 'DeskSprite' },
];

/** DeskSprite skins — anime-girl is custom; others are bundled. */
export const DESK_SKINS = [
  { id: 'anime-girl', label: 'Anime Girl' },
  { id: 'cat', label: 'Cat' },
  { id: 'blue-boy', label: 'Blue Boy' },
];

const DESK_SRC = new URL('../vendor/desksprite/desksprite.js', import.meta.url).href;
const ANIME_SKIN_URL = new URL('../vendor/desksprite/skins/anime-girl.json', import.meta.url).href;

/** @type {object | null} */
let animeSkinCache = null;

/** @type {'off' | 'desk'} */
let activeEngine = 'off';
/** @type {{ destroy?: () => void, setStatus?: Function, say?: Function, el?: HTMLElement | null } | null} */
let deskPet = null;
let applyGen = 0;

function petGlobals() {
  return /** @type {any} */ (globalThis);
}

/**
 * @param {unknown} value
 * @returns {'off' | 'desk'}
 */
export function sanitizePetEngine(value) {
  let id = String(value || 'off');
  if (id === 'pixel' || id === 'live2d') id = 'desk';
  return PET_ENGINES.some((e) => e.id === id) ? /** @type {'off' | 'desk'} */ (id) : 'off';
}

/**
 * @param {unknown} value
 */
export function sanitizePixelPet(value) {
  const id = String(value || 'anime-girl');
  if (DESK_SKINS.some((s) => s.id === id)) return id;
  return 'anime-girl';
}

async function resolveSkin(skinId) {
  if (skinId !== 'anime-girl') return skinId;
  if (animeSkinCache) return animeSkinCache;
  const res = await fetch(ANIME_SKIN_URL);
  if (!res.ok) throw new Error(`anime skin failed: ${res.status}`);
  animeSkinCache = await res.json();
  return animeSkinCache;
}

/**
 * @param {string} src
 */
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-webos-pet="${CSS.escape(src)}"]`);
    if (existing) {
      if (!petGlobals().DeskSprite) {
        existing.remove();
      } else {
        resolve();
        return;
      }
    }
    const el = document.createElement('script');
    el.src = src;
    el.async = true;
    el.dataset.webosPet = src;
    el.onload = () => resolve();
    el.onerror = () => {
      el.remove();
      reject(new Error(`pet script failed: ${src}`));
    };
    document.head.appendChild(el);
  });
}

async function ensureDesk() {
  const g = petGlobals();
  if (g.DeskSprite?.start) return;
  await loadScript(DESK_SRC);
  if (!g.DeskSprite?.start) throw new Error('DeskSprite global missing');
}

function ensureMount() {
  let el = document.getElementById('webos-pet-mount');
  if (el instanceof HTMLElement) return el;
  el = document.createElement('div');
  el.id = 'webos-pet-mount';
  el.className = 'webos-pet-mount';
  const desktop = document.getElementById('desktop');
  (desktop || document.body).appendChild(el);
  return el;
}

function themeAccent() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  return raw || '#ffb3e0';
}

export function syncDeskTheme() {
  const root = document.documentElement;
  const map = {
    '--ds-accent': 'var(--accent)',
    '--ds-bezel': 'var(--surface-strong)',
    '--ds-bezel-edge': 'var(--chrome)',
    '--ds-readout': 'var(--ok)',
    '--ds-working': 'var(--accent)',
    '--ds-done': 'var(--ok)',
    '--ds-error': 'var(--danger)',
    '--ds-cal-dim': 'var(--text-mute)',
    '--ds-today-bg': 'var(--accent)',
    '--ds-today-ink': 'var(--accent-text)',
    '--ds-bubble-bg': 'var(--surface-strong)',
    '--ds-bubble-ink': 'var(--text)',
  };
  for (const [k, v] of Object.entries(map)) {
    root.style.setProperty(k, v);
  }
}

function stopDesk() {
  try {
    deskPet?.destroy?.();
  } catch {
    /* ignore */
  }
  deskPet = null;
  document.getElementById('webos-pet-mount')?.replaceChildren();
}

/**
 * @param {{
 *   petEngine: string,
 *   petPixel: string,
 * }} prefs
 */
export async function applyPets(prefs) {
  const gen = ++applyGen;
  const engine = sanitizePetEngine(prefs.petEngine);
  const skinId = sanitizePixelPet(prefs.petPixel);

  // Drop leftover Live2D nodes from older sessions.
  document.querySelectorAll('.webos-live2d').forEach((el) => el.remove());

  if (engine !== 'desk') stopDesk();

  activeEngine = engine;
  if (engine === 'off') return;

  await ensureDesk();
  const skin = await resolveSkin(skinId);
  if (gen !== applyGen) return;
  stopDesk();
  syncDeskTheme();
  const mount = ensureMount();
  const g = petGlobals();
  const chk = g.DeskSprite.validateSkin?.(skin);
  if (skinId === 'anime-girl' && chk && !chk.ok) {
    throw new Error(`anime skin invalid: ${chk.errors?.join(', ')}`);
  }
  deskPet = g.DeskSprite.start({
    mount,
    desk: true,
    roam: true,
    lunch: true,
    clock: true,
    scale: 1.25,
    accent: themeAccent(),
    skin,
    status: 'idle',
    messages: {
      working: 'сек~',
      done: 'готово ♡',
      error: 'ээм…',
      seat: 'я тут!',
    },
  });
  if (!deskPet) throw new Error('DeskSprite.start failed');
  try {
    deskPet.say?.(skinId === 'anime-girl' ? 'にゃ〜' : 'привет!');
  } catch {
    /* ignore */
  }
}

export function getActivePetEngine() {
  return activeEngine;
}

/** Optional hook for radio / builds later. */
export function setDeskStatus(state, label) {
  try {
    deskPet?.setStatus?.(state, label);
  } catch {
    /* ignore */
  }
}
