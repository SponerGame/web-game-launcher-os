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

const PERCH_TICK_MS = 700;
const ARRIVE_PX = 30;
const TRAVEL_TIMEOUT_MS = 14000;
const SIT_MIN_MS = 9000;
const SIT_MAX_MS = 22000;
const WANDER_CHANCE = 0.72;

/** @type {'off' | 'oneko' | 'codex'} */
let activeEngine = 'off';
let applyGen = 0;
/** @type {string | null} */
let onekoScriptSrc = null;
/** @type {{ destroy: () => void } | null} */
let codexRuntime = null;
/** @type {ReturnType<typeof setTimeout> | null} */
let perchTimer = null;
/** @type {{ x: number, y: number } | null} */
let perchAim = null;
/** @type {{ id: string, el: HTMLElement } | null} */
let currentPerch = null;
/** @type {'travel' | 'sit'} */
let perchPhase = 'travel';
let phaseSince = 0;
let nextDecisionAt = 0;
let petsHidden = false;
/** True while user drags / emotes the Codex pet — perch AI yields. */
let userBusy = false;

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
 * @returns {{ id: string, el: HTMLElement }[]}
 */
function listPerches() {
  /** @type {{ id: string, el: HTMLElement }[]} */
  const out = [];

  /**
   * @param {string} id
   * @param {Element | null} el
   */
  const add = (id, el) => {
    if (!(el instanceof HTMLElement)) return;
    if (el.hasAttribute('hidden') || el.classList.contains('is-widget-off')) return;
    const r = el.getBoundingClientRect();
    if (r.width < 28 || r.height < 14) return;
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return;
    out.push({ id, el });
  };

  document.querySelectorAll('[data-widget]').forEach((el, i) => {
    if (!(el instanceof HTMLElement)) return;
    if (el.classList.contains('widget-slot')) return;
    const wid = el.getAttribute('data-widget') || String(i);
    add(`widget:${wid}`, el);
  });
  document.querySelectorAll('.os-window:not(.is-minimized)').forEach((win) => {
    if (!(win instanceof HTMLElement)) return;
    if (win.dataset.game === '1') return;
    const id = win.dataset.id || 'win';
    add(`title:${id}`, win.querySelector('.os-window__titlebar') || win);
  });
  add('dock', document.querySelector('.dock'));
  return out;
}

/**
 * Point on a perch surface (top band). `wander` spreads a bit along the edge.
 * @param {HTMLElement} el
 * @param {'sit' | 'wander'} [kind]
 */
function pointOnPerch(el, kind = 'sit') {
  const r = el.getBoundingClientRect();
  const pad = Math.min(28, Math.max(10, r.width * 0.12));
  const span = Math.max(8, r.width - pad * 2);
  const x =
    kind === 'wander'
      ? r.left + pad + Math.random() * span
      : r.left + r.width * (0.3 + Math.random() * 0.4);
  const y = r.top + (kind === 'wander' ? 6 + Math.random() * 14 : 10);
  return {
    x: Math.min(Math.max(18, x), innerWidth - 18),
    y: Math.min(Math.max(18, y), innerHeight - 18),
  };
}

function publishAim() {
  if (!perchAim) {
    try {
      delete petGlobals().__WEBOS_ONEKO_TARGET__;
    } catch {
      petGlobals().__WEBOS_ONEKO_TARGET__ = undefined;
    }
    return;
  }
  if (activeEngine === 'oneko') {
    petGlobals().__WEBOS_ONEKO_TARGET__ = { x: perchAim.x, y: perchAim.y };
  }
}

/**
 * @returns {{ x: number, y: number } | null}
 */
function petAnchor() {
  const el =
    document.getElementById('webos-codex-pet') || document.getElementById('oneko');
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height * 0.82 };
}

/**
 * @param {{ id: string, el: HTMLElement }[]} perches
 * @param {string | null} [exceptId]
 */
function pickPerch(perches, exceptId = null) {
  const pool = exceptId ? perches.filter((p) => p.id !== exceptId) : perches;
  const list = pool.length ? pool : perches;
  return list[Math.floor(Math.random() * list.length)] || null;
}

/**
 * @param {{ id: string, el: HTMLElement }} perch
 * @param {'sit' | 'wander' | 'travel'} kind
 */
function setAimOn(perch, kind) {
  currentPerch = perch;
  perchAim = pointOnPerch(perch.el, kind === 'wander' ? 'wander' : 'sit');
  perchPhase = kind === 'sit' ? 'sit' : 'travel';
  phaseSince = Date.now();
  if (perchPhase === 'sit') {
    nextDecisionAt = phaseSince + SIT_MIN_MS + Math.random() * (SIT_MAX_MS - SIT_MIN_MS);
  }
  publishAim();
}

function stopPerchLoop() {
  if (perchTimer != null) {
    clearTimeout(perchTimer);
    perchTimer = null;
  }
  perchAim = null;
  currentPerch = null;
  perchPhase = 'travel';
  try {
    delete petGlobals().__WEBOS_ONEKO_TARGET__;
  } catch {
    petGlobals().__WEBOS_ONEKO_TARGET__ = undefined;
  }
}

function startPerchLoop() {
  stopPerchLoop();
  const boot = listPerches();
  if (boot.length) setAimOn(pickPerch(boot), 'travel');

  const tick = () => {
    perchTimer = window.setTimeout(tick, PERCH_TICK_MS);
    if (activeEngine !== 'oneko' && activeEngine !== 'codex') return;
    if (petsHidden || userBusy) return;

    const perches = listPerches();
    if (!perches.length) {
      perchAim = null;
      publishAim();
      return;
    }

    const alive = currentPerch && perches.find((p) => p.id === currentPerch.id);
    if (!alive) {
      setAimOn(pickPerch(perches), 'travel');
      return;
    }
    currentPerch = alive;

    // Re-stick only if the perch moved under the pet (layout / resize).
    if (perchPhase === 'sit' && perchAim) {
      const r = alive.el.getBoundingClientRect();
      const yTarget = r.top + 10;
      const offX = perchAim.x < r.left - 6 || perchAim.x > r.right + 6;
      const offY = Math.abs(perchAim.y - yTarget) > 18;
      if (offX || offY) {
        const t = r.width > 1 ? (perchAim.x - r.left) / r.width : 0.5;
        perchAim = {
          x: Math.min(
            Math.max(18, r.left + Math.min(0.85, Math.max(0.15, t)) * r.width),
            innerWidth - 18,
          ),
          y: Math.min(Math.max(18, yTarget), innerHeight - 18),
        };
        publishAim();
      }
    }

    const now = Date.now();
    const pos = petAnchor();

    if (perchPhase === 'travel') {
      const dist =
        pos && perchAim ? Math.hypot(pos.x - perchAim.x, pos.y - perchAim.y) : Infinity;
      if (dist <= ARRIVE_PX || now - phaseSince > TRAVEL_TIMEOUT_MS) {
        perchPhase = 'sit';
        phaseSince = now;
        nextDecisionAt = now + SIT_MIN_MS + Math.random() * (SIT_MAX_MS - SIT_MIN_MS);
        if (pos) {
          perchAim = { x: pos.x, y: pos.y };
          publishAim();
        }
      }
      return;
    }

    // sit — mostly idle; sometimes wander same perch, rarely switch
    if (now < nextDecisionAt) return;
    if (Math.random() < WANDER_CHANCE) {
      setAimOn(alive, 'wander');
    } else {
      setAimOn(pickPerch(perches, alive.id), 'travel');
    }
  };
  tick();
}

/**
 * Hide / show pet while a game is in the foreground.
 * @param {boolean} hidden
 */
export function setPetsHidden(hidden) {
  petsHidden = Boolean(hidden);
  for (const id of ['webos-codex-pet', 'oneko']) {
    const el = document.getElementById(id);
    if (el) el.style.visibility = petsHidden ? 'hidden' : '';
  }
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
  userBusy = false;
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
 * @param {{ x: number, y: number }} pos
 */
function adoptDropPoint(pos) {
  const perches = listPerches();
  let best = null;
  let bestD = 96;
  for (const p of perches) {
    const pt = pointOnPerch(p.el, 'sit');
    const d = Math.hypot(pt.x - pos.x, pt.y - pos.y);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  if (best) {
    setAimOn(best, 'sit');
    return;
  }
  currentPerch = null;
  perchAim = {
    x: Math.min(Math.max(18, pos.x), innerWidth - 18),
    y: Math.min(Math.max(18, pos.y), innerHeight - 18),
  };
  perchPhase = 'sit';
  phaseSince = Date.now();
  nextDecisionAt = Date.now() + SIT_MIN_MS + Math.random() * (SIT_MAX_MS - SIT_MIN_MS);
  publishAim();
}

/**
 * @param {string} petId
 */
async function startCodex(petId) {
  stopCodex();
  userBusy = false;
  const pet = CODEX_PETS.find((p) => p.id === petId) || CODEX_PETS[0];
  const runtime = startCodexPet(pet.sheet, {
    scale: 0.4,
    speed: 1.6,
    getAim: () => (userBusy ? null : perchAim),
    onBusyChange: (busy) => {
      userBusy = Boolean(busy);
    },
    onDrop: (pos) => {
      adoptDropPoint(pos);
      userBusy = false;
    },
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
    if (petsHidden) setPetsHidden(true);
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
    if (petsHidden) setPetsHidden(true);
  }
}

export function getActivePetEngine() {
  return activeEngine;
}
