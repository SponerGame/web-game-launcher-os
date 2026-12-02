/**
 * Desktop companions:
 * - oneko: classic 32×32 oneko.js skins
 * - codex: Codex-pet atlases (https://github.com/topics/codex-pets) via CDN
 */

import { startCodexPet } from './codex-pet-runtime.js';

export const PET_ENGINES = [
  { id: 'off', label: 'Выкл' },
  { id: 'oneko', label: 'oneko.js' },
  { id: 'codex', label: 'Codex Pets' },
];

export const ONEKO_SKINS = [
  { id: 'sakura', label: 'Sakura', file: 'sakura.gif' },
  { id: 'tomoyo', label: 'Tomoyo', file: 'tomoyo.gif' },
  { id: 'neko', label: 'Neko', file: 'neko.gif' },
  { id: 'tora', label: 'Tora', file: 'tora.gif' },
  { id: 'dog', label: 'Dog', file: 'dog.gif' },
  { id: 'bsd', label: 'BSD', file: 'bsd.gif' },
];

/**
 * Curated Codex pets from https://github.com/topics/codex-pets — CDN only, no atlases in git.
 * Prefer CC0/MIT originals; gallery / fan sheets marked CC-BY-NC (personal non-commercial use).
 */
export const CODEX_PETS = [
  // —— originals / permissive ——
  {
    id: 'desk-otter',
    label: 'Desk Otter',
    license: 'CC-BY-NC',
    sheet: 'https://cdn.jsdelivr.net/gh/legeling/awesome-codex-pet@main/pets/desk-otter--zihualiu1997/spritesheet.webp',
  },
  {
    id: 'corgi-companion',
    label: 'Corgi Companion',
    license: 'CC-BY-NC',
    sheet: 'https://cdn.jsdelivr.net/gh/legeling/awesome-codex-pet@main/pets/corgi-companion--cxian0928-afk/spritesheet.webp',
  },
  {
    id: 'apu',
    label: 'Apu',
    license: 'CC-BY-NC',
    sheet: 'https://cdn.jsdelivr.net/gh/legeling/awesome-codex-pet@main/pets/apu--xchangee/spritesheet.webp',
  },
  {
    id: 'bubu',
    label: 'Bubu',
    license: 'CC-BY-NC',
    sheet: 'https://cdn.jsdelivr.net/gh/legeling/awesome-codex-pet@main/pets/bubu--gbn666/spritesheet.webp',
  },
  {
    id: 'frankie',
    label: 'Frankie',
    license: 'CC-BY-NC',
    sheet: 'https://cdn.jsdelivr.net/gh/legeling/awesome-codex-pet@main/pets/frankie--aygunvarol/spritesheet.webp',
  },
  {
    id: 'maltese',
    label: 'Maltese (小白)',
    license: 'CC0',
    sheet: 'https://cdn.jsdelivr.net/gh/dogovo/Codex-pets@main/Maltese/spritesheet.png',
  },
  {
    id: 'golden-retriever',
    label: 'Golden Retriever (小黄)',
    license: 'CC0',
    sheet: 'https://cdn.jsdelivr.net/gh/dogovo/Codex-pets@main/GoldenRetriever/spritesheet.png',
  },
  {
    id: 'tsoi',
    label: 'Tsoi',
    license: 'MIT',
    sheet: 'https://cdn.jsdelivr.net/gh/ni032mas/codex-pets@main/pets/tsoi/spritesheet.webp',
  },
  {
    id: 'rubber-duck',
    label: 'Rubber Duck 2.0',
    license: 'MIT',
    sheet: 'https://cdn.jsdelivr.net/gh/gennadi-kuzmin/awesome-codex-pets@main/pets/rubber-duck-2-0/spritesheet.webp',
  },
  {
    id: 'review-owl',
    label: 'Review Owl',
    license: 'MIT',
    sheet: 'https://cdn.jsdelivr.net/gh/gennadi-kuzmin/awesome-codex-pets@main/pets/review-owl/spritesheet.webp',
  },
  // —— anime / cute gallery ——
  {
    id: 'bocchi',
    label: 'Bocchi',
    license: 'CC-BY-NC',
    sheet: 'https://cdn.jsdelivr.net/gh/legeling/awesome-codex-pet@main/pets/bocchi--lingxiaotian/spritesheet.webp',
  },
  {
    id: 'anya',
    label: 'Anya',
    license: 'CC-BY-NC',
    sheet: 'https://cdn.jsdelivr.net/gh/chenxin-dlut/codex-anime-pets@main/pets/anya/spritesheet.webp',
  },
  {
    id: 'chiikawa',
    label: 'Chiikawa',
    license: 'CC-BY-NC',
    sheet: 'https://cdn.jsdelivr.net/gh/legeling/awesome-codex-pet@main/pets/chiikawa--godxxy1229/spritesheet.webp',
  },
  {
    id: 'arona',
    label: 'Arona',
    license: 'CC-BY-NC',
    sheet: 'https://cdn.jsdelivr.net/gh/legeling/awesome-codex-pet@main/pets/arona--legeling/spritesheet.webp',
  },
  {
    id: 'capoo',
    label: 'Bugcat Capoo',
    license: 'CC-BY-NC',
    sheet: 'https://cdn.jsdelivr.net/gh/legeling/awesome-codex-pet@main/pets/capoo--lan-kehan/spritesheet.webp',
  },
  {
    id: 'hayasaka',
    label: 'Ai Hayasaka',
    license: 'CC-BY-NC',
    sheet: 'https://cdn.jsdelivr.net/gh/legeling/awesome-codex-pet@main/pets/ai-hayasaka--zhou-jianwen/spritesheet.webp',
  },
  {
    id: 'asuka-chibi',
    label: 'Asuka (chibi)',
    license: 'CC-BY-NC',
    sheet: 'https://cdn.jsdelivr.net/gh/legeling/awesome-codex-pet@main/pets/asuka--masashitoda1/spritesheet.webp',
  },
  {
    id: 'bond-forger',
    label: 'Bond Forger',
    license: 'CC-BY-NC',
    sheet: 'https://cdn.jsdelivr.net/gh/legeling/awesome-codex-pet@main/pets/bond-forger--legeling/spritesheet.webp',
  },
  {
    id: 'ace-taffy',
    label: 'Ace Taffy',
    license: 'CC-BY-NC',
    sheet: 'https://cdn.jsdelivr.net/gh/legeling/awesome-codex-pet@main/pets/ace-taffy--legeling/spritesheet.webp',
  },
  {
    id: 'capybara-lulu',
    label: 'Capybara Lulu',
    license: 'CC-BY-NC',
    sheet: 'https://cdn.jsdelivr.net/gh/legeling/awesome-codex-pet@main/pets/capybara-lulu--jiushu/spritesheet.webp',
  },
  {
    id: 'hu-tao',
    label: 'Hu Tao',
    license: 'CC-BY-NC',
    sheet: 'https://cdn.jsdelivr.net/gh/chenxin-dlut/codex-anime-pets@main/pets/hu-tao/spritesheet.webp',
  },
  {
    id: 'klee',
    label: 'Klee',
    license: 'CC-BY-NC',
    sheet: 'https://cdn.jsdelivr.net/gh/chenxin-dlut/codex-anime-pets@main/pets/klee/spritesheet.webp',
  },
  {
    id: 'furina',
    label: 'Furina',
    license: 'CC-BY-NC',
    sheet: 'https://cdn.jsdelivr.net/gh/chenxin-dlut/codex-anime-pets@main/pets/furina/spritesheet.webp',
  },
  {
    id: 'codi',
    label: 'Codi',
    license: 'CC-BY-NC',
    sheet: 'https://cdn.jsdelivr.net/gh/springtiger07/codex-chibi-girl-pets@main/Codi/spritesheet.webp',
  },
  {
    id: 'hina',
    label: 'Hina',
    license: 'CC-BY-NC',
    sheet: 'https://cdn.jsdelivr.net/gh/springtiger07/codex-chibi-girl-pets@main/Hina/spritesheet.webp',
  },
  {
    id: 'miyu',
    label: 'Miyu',
    license: 'CC-BY-NC',
    sheet: 'https://cdn.jsdelivr.net/gh/springtiger07/codex-chibi-girl-pets@main/Miyu/spritesheet.webp',
  },
  {
    id: 'nami',
    label: 'Nami',
    license: 'CC-BY-NC',
    sheet: 'https://cdn.jsdelivr.net/gh/springtiger07/codex-chibi-girl-pets@main/Nami/spritesheet.webp',
  },
];

const ONEKO_BASE = new URL('../vendor/oneko/', import.meta.url);
const ONEKO_JS = new URL('oneko.js', ONEKO_BASE).href;

const IDLE_PERCH_MS = 1400;
const PERCH_TICK_MS = 650;

/** @type {'off' | 'oneko' | 'codex'} */
let activeEngine = 'off';
let applyGen = 0;
/** @type {string | null} */
let onekoScriptSrc = null;
/** @type {{ destroy: () => void } | null} */
let codexRuntime = null;
/** @type {ReturnType<typeof setTimeout> | null} */
let perchTimer = null;
/** @type {((e: PointerEvent) => void) | null} */
let perchMove = null;
let lastPointerAt = 0;
/** @type {{ x: number, y: number } | null} */
let perchAim = null;

function petGlobals() {
  return /** @type {any} */ (globalThis);
}

/**
 * @param {unknown} value
 * @returns {'off' | 'oneko' | 'codex'}
 */
export function sanitizePetEngine(value) {
  let id = String(value || 'off');
  if (id === 'pixel' || id === 'desk' || id === 'live2d' || id === 'miku') id = 'oneko';
  return PET_ENGINES.some((e) => e.id === id) ? /** @type {'off' | 'oneko' | 'codex'} */ (id) : 'off';
}

/**
 * Skin / Codex pet id. Accepts either catalog.
 * @param {unknown} value
 */
export function sanitizePixelPet(value) {
  const id = String(value || 'bocchi');
  if (CODEX_PETS.some((p) => p.id === id)) return id;
  if (ONEKO_SKINS.some((s) => s.id === id)) return id;
  return 'bocchi';
}

/**
 * @param {string} engine
 * @param {string} skinId
 */
function skinForEngine(engine, skinId) {
  if (engine === 'codex') {
    return CODEX_PETS.some((p) => p.id === skinId) ? skinId : CODEX_PETS[0].id;
  }
  if (engine === 'oneko') {
    return ONEKO_SKINS.some((s) => s.id === skinId) ? skinId : ONEKO_SKINS[0].id;
  }
  return skinId;
}

/**
 * @returns {{ x: number, y: number }[]}
 */
function listPerchSpots() {
  /** @type {{ x: number, y: number }[]} */
  const spots = [];

  /**
   * @param {Element | null} el
   */
  const add = (el) => {
    if (!(el instanceof HTMLElement)) return;
    const r = el.getBoundingClientRect();
    if (r.width < 24 || r.height < 14) return;
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return;
    const x = r.left + r.width * (0.25 + Math.random() * 0.5);
    const y = r.top + 12;
    spots.push({
      x: Math.min(Math.max(20, x), innerWidth - 20),
      y: Math.min(Math.max(20, y), innerHeight - 20),
    });
  };

  document.querySelectorAll('[data-widget]').forEach((el) => {
    if (!(el instanceof HTMLElement)) return;
    if (el.hasAttribute('hidden') || el.classList.contains('is-widget-off')) return;
    if (el.classList.contains('widget-slot')) return;
    add(el);
  });
  document.querySelectorAll('.os-window:not(.is-minimized)').forEach((win) => {
    add(win.querySelector('.os-window__titlebar') || win);
  });
  add(document.querySelector('.dock'));
  return spots;
}

function clearPerchAim() {
  perchAim = null;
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
  clearPerchAim();
}

function startPerchLoop() {
  stopPerchLoop();
  lastPointerAt = Date.now();
  perchMove = () => {
    lastPointerAt = Date.now();
    clearPerchAim();
  };
  window.addEventListener('pointermove', perchMove, { passive: true });

  const tick = () => {
    perchTimer = window.setTimeout(tick, PERCH_TICK_MS);
    if (activeEngine !== 'oneko' && activeEngine !== 'codex') return;
    if (Date.now() - lastPointerAt < IDLE_PERCH_MS) {
      clearPerchAim();
      return;
    }
    const spots = listPerchSpots();
    if (!spots.length) {
      clearPerchAim();
      return;
    }
    const rotation = Math.floor(Date.now() / 4800);
    const spot = spots[rotation % spots.length];
    perchAim = spot;
    if (activeEngine === 'oneko') {
      petGlobals().__WEBOS_ONEKO_TARGET__ = { x: spot.x, y: spot.y };
    }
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

function stopCodex() {
  try {
    codexRuntime?.destroy();
  } catch {
    /* ignore */
  }
  codexRuntime = null;
  document.getElementById('webos-codex-pet')?.remove();
}

function stopAll() {
  stopPerchLoop();
  stopOneko();
  stopCodex();
  document.querySelectorAll('.webmeji-container, #webos-pet-mount').forEach((el) => el.remove());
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
  if (!document.getElementById('oneko')) throw new Error('oneko missing after load');
}

/**
 * @param {string} petId
 */
async function startCodex(petId) {
  stopCodex();
  const pet = CODEX_PETS.find((p) => p.id === petId) || CODEX_PETS[0];
  const runtime = startCodexPet(pet.sheet, {
    scale: 0.4,
    speed: 3.4,
    getAim: () => perchAim,
  });
  codexRuntime = runtime;
  await runtime.ready;
}

/**
 * @param {{ petEngine: string, petPixel?: string }} prefs
 */
export async function applyPets(prefs) {
  const gen = ++applyGen;
  const engine = sanitizePetEngine(prefs.petEngine);
  const skinId = skinForEngine(engine, sanitizePixelPet(prefs.petPixel));

  if (engine === 'off') {
    stopAll();
    activeEngine = 'off';
    return;
  }

  if (engine === 'oneko') {
    stopCodex();
    await startOneko(skinId);
    if (gen !== applyGen) {
      stopOneko();
      return;
    }
    activeEngine = 'oneko';
    startPerchLoop();
    return;
  }

  if (engine === 'codex') {
    stopOneko();
    try {
      await startCodex(skinId);
    } catch (err) {
      stopCodex();
      throw err;
    }
    if (gen !== applyGen) {
      stopCodex();
      return;
    }
    activeEngine = 'codex';
    startPerchLoop();
  }
}

export function getActivePetEngine() {
  return activeEngine;
}
