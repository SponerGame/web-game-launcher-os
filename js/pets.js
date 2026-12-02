/**
 * Desktop companion: adryd325/oneko.js
 * Skins: classic oneko pack (neko/sakura/tomoyo/tora/dog/bsd).
 * When the pointer idles, the pet walks onto widgets, window chrome, and the dock.
 */

export const PET_ENGINES = [
  { id: 'off', label: 'Выкл' },
  { id: 'oneko', label: 'oneko.js' },
];

/** All vendored oneko character sheets. */
export const ONEKO_SKINS = [
  { id: 'sakura', label: 'Sakura', file: 'sakura.gif' },
  { id: 'tomoyo', label: 'Tomoyo', file: 'tomoyo.gif' },
  { id: 'neko', label: 'Neko', file: 'neko.gif' },
  { id: 'tora', label: 'Tora', file: 'tora.gif' },
  { id: 'dog', label: 'Dog', file: 'dog.gif' },
  { id: 'bsd', label: 'BSD', file: 'bsd.gif' },
];

const ONEKO_BASE = new URL('../vendor/oneko/', import.meta.url);
const ONEKO_JS = new URL('oneko.js', ONEKO_BASE).href;

const IDLE_PERCH_MS = 1400;
const PERCH_TICK_MS = 650;

/** @type {'off' | 'oneko'} */
let activeEngine = 'off';
let applyGen = 0;
/** @type {string | null} */
let onekoScriptSrc = null;
/** @type {ReturnType<typeof setTimeout> | null} */
let perchTimer = null;
/** @type {((e: PointerEvent) => void) | null} */
let perchMove = null;
let lastPointerAt = 0;

function petGlobals() {
  return /** @type {any} */ (globalThis);
}

/**
 * @param {unknown} value
 * @returns {'off' | 'oneko'}
 */
export function sanitizePetEngine(value) {
  let id = String(value || 'off');
  if (id === 'pixel' || id === 'desk' || id === 'live2d' || id === 'miku') id = 'oneko';
  return PET_ENGINES.some((e) => e.id === id) ? /** @type {'off' | 'oneko'} */ (id) : 'off';
}

/**
 * @param {unknown} value
 */
export function sanitizePixelPet(value) {
  const id = String(value || 'sakura');
  if (ONEKO_SKINS.some((s) => s.id === id)) return id;
  return 'sakura';
}

/**
 * @returns {{ x: number, y: number }[]}
 */
function listPerchSpots() {
  /** @type {{ x: number, y: number }[]} */
  const spots = [];

  /**
   * @param {Element | null} el
   * @param {'top' | 'mid'} mode
   */
  const add = (el, mode) => {
    if (!(el instanceof HTMLElement)) return;
    const r = el.getBoundingClientRect();
    if (r.width < 24 || r.height < 14) return;
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return;
    const x = r.left + r.width * (0.25 + Math.random() * 0.5);
    const y = mode === 'top' ? r.top + 10 : r.top + Math.min(24, r.height * 0.4);
    spots.push({
      x: Math.min(Math.max(20, x), innerWidth - 20),
      y: Math.min(Math.max(20, y), innerHeight - 20),
    });
  };

  document.querySelectorAll('[data-widget]').forEach((el) => {
    if (!(el instanceof HTMLElement)) return;
    if (el.hasAttribute('hidden') || el.classList.contains('is-widget-off')) return;
    if (el.classList.contains('widget-slot')) return;
    add(el, 'top');
  });

  document.querySelectorAll('.os-window:not(.is-minimized)').forEach((win) => {
    add(win.querySelector('.os-window__titlebar') || win, 'top');
  });

  add(document.querySelector('.dock'), 'top');
  return spots;
}

function clearPerchTarget() {
  try {
    delete petGlobals().__WEBOS_ONEKO_TARGET__;
  } catch {
    petGlobals().__WEBOS_ONEKO_TARGET__ = undefined;
  }
}

function stopPerchLoop() {
  if (perchTimer != null) {
    clearTimeout(perchTimer);
    perchTimer = null;
  }
  if (perchMove) {
    window.removeEventListener('pointermove', perchMove);
    perchMove = null;
  }
  clearPerchTarget();
}

function startPerchLoop() {
  stopPerchLoop();
  lastPointerAt = Date.now();
  perchMove = () => {
    lastPointerAt = Date.now();
    clearPerchTarget();
  };
  window.addEventListener('pointermove', perchMove, { passive: true });

  const tick = () => {
    perchTimer = window.setTimeout(tick, PERCH_TICK_MS);
    if (activeEngine !== 'oneko') return;
    if (Date.now() - lastPointerAt < IDLE_PERCH_MS) {
      clearPerchTarget();
      return;
    }
    const spots = listPerchSpots();
    if (!spots.length) {
      clearPerchTarget();
      return;
    }
    const rotation = Math.floor(Date.now() / 4800);
    const spot = spots[rotation % spots.length];
    petGlobals().__WEBOS_ONEKO_TARGET__ = { x: spot.x, y: spot.y };
  };
  tick();
}

/**
 * @param {string} src
 * @param {{ forceReload?: boolean }} [opts]
 */
function loadScript(src, opts = {}) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-webos-pet="${CSS.escape(src)}"]`);
    if (existing && !opts.forceReload) {
      resolve();
      return;
    }
    existing?.remove();
    const el = document.createElement('script');
    el.src = opts.forceReload ? `${src}${src.includes('?') ? '&' : '?'}t=${Date.now()}` : src;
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

function stopOneko() {
  stopPerchLoop();
  document.getElementById('oneko')?.remove();
  if (onekoScriptSrc) {
    document.querySelector(`script[data-webos-pet="${CSS.escape(onekoScriptSrc)}"]`)?.remove();
  }
  document.querySelectorAll('script[data-webos-pet*="oneko.js"]').forEach((el) => el.remove());
  onekoScriptSrc = null;
  try {
    delete petGlobals().__WEBOS_ONEKO_CAT__;
  } catch {
    petGlobals().__WEBOS_ONEKO_CAT__ = undefined;
  }
  document.querySelectorAll('.webmeji-container').forEach((el) => el.remove());
  document.querySelectorAll('link[data-webos-webmeji]').forEach((el) => el.remove());
}

/**
 * @param {string} skinId
 */
async function startOneko(skinId) {
  stopOneko();
  const skin = ONEKO_SKINS.find((s) => s.id === skinId) || ONEKO_SKINS[0];
  const catUrl = new URL(skin.file, ONEKO_BASE).href;
  const g = petGlobals();
  g.__WEBOS_ONEKO_CAT__ = catUrl;
  g.__WEBOS_ONEKO_PERSIST__ = false;
  onekoScriptSrc = ONEKO_JS;
  await loadScript(ONEKO_JS, { forceReload: true });
  if (!document.getElementById('oneko')) {
    throw new Error('oneko element missing after load');
  }
  startPerchLoop();
}

/**
 * @param {{ petEngine: string, petPixel?: string }} prefs
 */
export async function applyPets(prefs) {
  const gen = ++applyGen;
  const engine = sanitizePetEngine(prefs.petEngine);
  const skinId = sanitizePixelPet(prefs.petPixel);

  document.querySelectorAll('.webos-live2d, #pixel-pets, #webos-pet-mount').forEach((el) => el.remove());
  document.querySelectorAll('.desksprite-desk, .desksprite-free, .desksprite-bubble').forEach((el) => el.remove());
  document.querySelectorAll('.webmeji-container').forEach((el) => el.remove());

  if (engine !== 'oneko') {
    stopOneko();
    activeEngine = 'off';
    return;
  }

  await startOneko(skinId);
  if (gen !== applyGen) {
    stopOneko();
    return;
  }
  activeEngine = 'oneko';
}

export function getActivePetEngine() {
  return activeEngine;
}
