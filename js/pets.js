/**
 * Desktop companions:
 * - miku: webmeji Hatsune Miku (drag / climb edges)
 * - oneko: adryd325/oneko.js cursor follower (+ sakura/tomoyo skins)
 */

export const PET_ENGINES = [
  { id: 'off', label: 'Выкл' },
  { id: 'miku', label: 'Miku (webmeji)' },
  { id: 'oneko', label: 'oneko.js' },
];

/** Skins for the oneko engine only. */
export const ONEKO_SKINS = [
  { id: 'neko', label: 'Neko', file: 'oneko.gif' },
  { id: 'sakura', label: 'Sakura', file: 'sakura.gif' },
  { id: 'tomoyo', label: 'Tomoyo', file: 'tomoyo.gif' },
];

const WEBMEJI_BASE = new URL('../vendor/webmeji/', import.meta.url);
const WEBMEJI_JS = new URL('webmeji.js', WEBMEJI_BASE).href;
const WEBMEJI_CSS = new URL('webmeji.css', WEBMEJI_BASE).href;
const MIKU_DIR = new URL('miku/', WEBMEJI_BASE).href;

const ONEKO_BASE = new URL('../vendor/oneko/', import.meta.url);
const ONEKO_JS = new URL('oneko.js', ONEKO_BASE).href;

/** @type {'off' | 'miku' | 'oneko'} */
let activeEngine = 'off';
let applyGen = 0;
let cssReady = false;
/** @type {string | null} */
let onekoScriptSrc = null;

function petGlobals() {
  return /** @type {any} */ (globalThis);
}

/**
 * @param {unknown} value
 * @returns {'off' | 'miku' | 'oneko'}
 */
export function sanitizePetEngine(value) {
  let id = String(value || 'off');
  if (id === 'pixel' || id === 'desk' || id === 'live2d') id = 'miku';
  return PET_ENGINES.some((e) => e.id === id) ? /** @type {'off' | 'miku' | 'oneko'} */ (id) : 'off';
}

/**
 * @param {unknown} value
 */
export function sanitizePixelPet(value) {
  const id = String(value || 'sakura');
  if (ONEKO_SKINS.some((s) => s.id === id)) return id;
  if (id === 'miku' || id === 'anime-girl' || id === 'cat' || id === 'blue-boy') return 'sakura';
  return 'sakura';
}

/**
 * @param {Record<string, any>} config
 */
function withMikuPaths(config) {
  /** @type {Record<string, any>} */
  const out = { ...config };
  for (const [key, val] of Object.entries(config)) {
    if (!val || typeof val !== 'object' || !Array.isArray(val.frames)) continue;
    out[key] = {
      ...val,
      frames: val.frames.map((src) => {
        const name = String(src).split('/').pop();
        return new URL(name, MIKU_DIR).href;
      }),
    };
  }
  return out;
}

function mikuConfig() {
  return withMikuPaths({
    ALLOWANCES: ['pet', 'drag', 'bottom', 'top', 'left', 'right'],
    walkspeed: 50,
    fallspeed: 150,
    jumpspeed: 200,
    gettingupspeed: 3500,
    walk: {
      frames: ['miku/shime1.png', 'miku/shime2.png', 'miku/shime3.png', 'miku/shime2.png'],
      interval: 175,
      loops: 6,
    },
    stand: { frames: ['miku/shime1.png'], interval: 1000, loops: 1 },
    sit: {
      frames: ['miku/shime11.png'],
      interval: 1000,
      loops: 1,
      randomizeDuration: true,
      min: 3000,
      max: 11000,
    },
    spin: { frames: ['miku/shime1.png'], interval: 150, loops: 3 },
    dance: {
      frames: ['miku/shime5.png', 'miku/shime6.png', 'miku/shime1.png'],
      interval: 200,
      loops: 2,
    },
    trip: {
      frames: ['miku/shime18.png', 'miku/shime19.png', 'miku/shime19.png'],
      interval: 250,
      loops: 1,
    },
    forcewalk: { loops: 6 },
    forcethink: {
      frames: ['miku/shime27.png', 'miku/shime28.png'],
      interval: 500,
      loops: 2,
    },
    pet: {
      frames: ['miku/shime15.png', 'miku/shime16.png', 'miku/shime17.png'],
      interval: 400,
    },
    drag: {
      frames: ['miku/shime7.png', 'miku/shime5.png', 'miku/shime8.png', 'miku/shime6.png'],
      interval: 210,
    },
    falling: {
      frames: ['miku/shime10.png', 'miku/shime18.png'],
      interval: 200,
      loops: 2,
    },
    fallen: {
      frames: ['miku/shime9.png', 'miku/shime4.png', 'miku/shime19.png'],
      interval: 250,
      loops: 1,
    },
    ORIGINAL_ACTIONS: [
      'walk',
      'walk',
      'walk',
      'walk',
      'walk',
      'walk',
      'spin',
      'spin',
      'spin',
      'sit',
      'sit',
      'dance',
      'dance',
      'dance',
      'dance',
      'dance',
      'trip',
    ],
    EDGE_ACTIONS: ['hang', 'hang', 'climb', 'climb', 'climb', 'climb', 'climb', 'fall'],
    JUMP_CHANCE: 0.1,
    climbSide: {
      frames: ['miku/shime13.png', 'miku/shime14.png'],
      interval: 200,
      loops: 2,
    },
    hangstillSide: {
      frames: ['miku/shime12.png'],
      interval: 200,
      loops: 2,
      randomizeDuration: true,
      min: 3000,
      max: 11000,
    },
    climbTop: {
      frames: ['miku/shime24.png', 'miku/shime25.png'],
      interval: 200,
      loops: 8,
    },
    hangstillTop: {
      frames: ['miku/shime23.png'],
      interval: 200,
      loops: 2,
      randomizeDuration: true,
      min: 3000,
      max: 11000,
    },
    jump: { frames: ['miku/shime22.png'], interval: 200 },
  });
}

function ensureCss() {
  if (cssReady || document.querySelector('link[data-webos-webmeji]')) {
    cssReady = true;
    return;
  }
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = WEBMEJI_CSS;
  link.dataset.webosWebmeji = '1';
  document.head.appendChild(link);
  cssReady = true;
}

/**
 * @param {string} src
 * @param {{ forceReload?: boolean, beforeAppend?: (el: HTMLScriptElement) => void }} [opts]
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
    opts.beforeAppend?.(el);
    el.onload = () => resolve();
    el.onerror = () => {
      el.remove();
      reject(new Error(`pet script failed: ${src}`));
    };
    document.head.appendChild(el);
  });
}

async function ensureWebmeji() {
  ensureCss();
  const g = petGlobals();
  if (g.Webmeji?.start) return;
  await loadScript(WEBMEJI_JS);
  if (!g.Webmeji?.start) throw new Error('Webmeji.start missing');
}

function stopMiku() {
  try {
    petGlobals().Webmeji?.stop?.();
  } catch {
    /* ignore */
  }
  document.querySelectorAll('.webmeji-container').forEach((el) => el.remove());
}

function stopOneko() {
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

  if (engine !== 'miku') stopMiku();
  if (engine !== 'oneko') stopOneko();

  activeEngine = engine;
  if (engine === 'off') return;

  if (engine === 'miku') {
    await ensureWebmeji();
    if (gen !== applyGen) return;
    const g = petGlobals();
    g.SPAWNING = [{ id: 'webos-miku', config: 'MIKU_CONFIG' }];
    g.MIKU_CONFIG = mikuConfig();
    await g.Webmeji.start();
    if (gen !== applyGen) {
      stopMiku();
      return;
    }
    return;
  }

  if (engine === 'oneko') {
    await startOneko(skinId);
    if (gen !== applyGen) {
      stopOneko();
    }
  }
}

export function getActivePetEngine() {
  return activeEngine;
}
