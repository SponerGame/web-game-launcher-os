/**
 * Desktop companions for WebOS:
 * - desk: MIT desksprite — grab/throw/seat on its CRT desk, roam the page
 * - live2d: corner mascot; grip to move, canvas click-through
 */

export const PET_ENGINES = [
  { id: 'off', label: 'Выкл' },
  { id: 'desk', label: 'DeskSprite' },
  { id: 'live2d', label: 'Live2D' },
];

/** Built-in desksprite skins (plus aliases from old pixel-pets prefs). */
export const DESK_SKINS = [
  { id: 'cat', label: 'Cat' },
  { id: 'blue-boy', label: 'Blue Boy' },
];

/** @deprecated kept as alias for settings imports */
export const PIXEL_PETS = DESK_SKINS;

/** @type {{ id: string, label: string, path: string }[]} */
export const LIVE2D_MODELS = [
  {
    id: 'cat-black',
    label: 'Cat Black (демо)',
    path: 'https://model.hacxy.cn/cat-black/model.json',
  },
  {
    id: 'cat-white',
    label: 'Cat White (демо)',
    path: 'https://model.hacxy.cn/cat-white/model.json',
  },
];

const DESK_SRC = new URL('../vendor/desksprite/desksprite.js', import.meta.url).href;
const LIVE2D_SRC = 'https://unpkg.com/l2d-widget/dist/index.min.js';

/** @type {'off' | 'desk' | 'live2d'} */
let activeEngine = 'off';
/** @type {{ destroy?: () => void, setStatus?: Function, say?: Function, el?: HTMLElement | null } | null} */
let deskPet = null;
/** @type {{ destroy?: () => void } | null} */
let live2dWidget = null;
/** @type {HTMLElement | null} */
let live2dRoot = null;
let live2dLoaded = false;
let applyGen = 0;

function petGlobals() {
  return /** @type {any} */ (globalThis);
}

/**
 * @param {unknown} value
 * @returns {'off' | 'desk' | 'live2d'}
 */
export function sanitizePetEngine(value) {
  let id = String(value || 'off');
  if (id === 'pixel') id = 'desk'; // migrate from pixel-pets
  return PET_ENGINES.some((e) => e.id === id) ? /** @type {'off' | 'desk' | 'live2d'} */ (id) : 'off';
}

/**
 * @param {unknown} value
 */
export function sanitizePixelPet(value) {
  const id = String(value || 'cat');
  if (DESK_SKINS.some((s) => s.id === id)) return id;
  // old pixel-pets character ids → closest desksprite skin
  return 'cat';
}

/** @deprecated alias */
export const sanitizeDeskSkin = sanitizePixelPet;

/**
 * @param {unknown} value
 */
export function sanitizeLive2dModel(value) {
  const id = String(value || 'cat-black');
  return LIVE2D_MODELS.some((m) => m.id === id) ? id : 'cat-black';
}

/**
 * @param {string} src
 */
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-webos-pet="${CSS.escape(src)}"]`);
    if (existing) {
      if (src === DESK_SRC && !petGlobals().DeskSprite) {
        existing.remove();
      } else if (src === LIVE2D_SRC && !petGlobals().L2D_WIDGET) {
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

async function ensureLive2d() {
  const g = petGlobals();
  if (live2dLoaded && g.L2D_WIDGET?.createWidget) return;
  await loadScript(LIVE2D_SRC);
  live2dLoaded = true;
  if (!g.L2D_WIDGET?.createWidget) throw new Error('L2D_WIDGET missing');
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
 * Live2D canvas steals a big hit-rect; make it click-through and add a drag grip.
 * @param {HTMLElement} root
 */
function enhanceLive2d(root) {
  live2dRoot = root;
  root.classList.add('webos-live2d');
  const canvas = root.querySelector('canvas');
  if (canvas instanceof HTMLElement) {
    canvas.style.pointerEvents = 'none';
  }

  root.querySelector('.webos-live2d__grip')?.remove();
  const grip = document.createElement('button');
  grip.type = 'button';
  grip.className = 'webos-live2d__grip';
  grip.title = 'Перетащить кота';
  grip.setAttribute('aria-label', 'Перетащить Live2D');
  grip.textContent = '⠿';
  root.appendChild(grip);

  let dragging = false;
  let ox = 0;
  let oy = 0;

  const onMove = (e) => {
    if (!dragging) return;
    const w = root.offsetWidth;
    const h = root.offsetHeight;
    const left = Math.min(Math.max(0, e.clientX - ox), window.innerWidth - w);
    const top = Math.min(Math.max(0, e.clientY - oy), window.innerHeight - h);
    root.style.left = `${left}px`;
    root.style.top = `${top}px`;
    root.style.right = 'auto';
    root.style.bottom = 'auto';
  };

  const onUp = () => {
    dragging = false;
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
  };

  grip.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const r = root.getBoundingClientRect();
    dragging = true;
    ox = e.clientX - r.left;
    oy = e.clientY - r.top;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  });
}

function findLatestLive2dRoot() {
  const candidates = [...document.body.children].filter(
    (el) =>
      el instanceof HTMLElement &&
      el.style.position === 'fixed' &&
      el.querySelector('canvas') &&
      !el.id.includes('pixel') &&
      !el.classList.contains('webos-pet-mount'),
  );
  return /** @type {HTMLElement | null} */ (candidates[candidates.length - 1] || null);
}

function stopLive2d() {
  try {
    live2dWidget?.destroy?.();
  } catch {
    /* ignore */
  }
  live2dWidget = null;
  if (live2dRoot?.isConnected) {
    try {
      live2dRoot.remove();
    } catch {
      /* ignore */
    }
  }
  live2dRoot = null;
  document.querySelectorAll('.webos-live2d').forEach((el) => el.remove());
}

/**
 * @param {{
 *   petEngine: string,
 *   petPixel: string,
 *   petLive2d: string,
 * }} prefs
 */
export async function applyPets(prefs) {
  const gen = ++applyGen;
  const engine = sanitizePetEngine(prefs.petEngine);
  const skinId = sanitizePixelPet(prefs.petPixel);
  const liveId = sanitizeLive2dModel(prefs.petLive2d);

  if (engine !== 'desk') stopDesk();
  if (engine !== 'live2d') stopLive2d();

  activeEngine = engine;
  if (engine === 'off') return;

  if (engine === 'desk') {
    await ensureDesk();
    if (gen !== applyGen) return;
    stopDesk();
    syncDeskTheme();
    const mount = ensureMount();
    const g = petGlobals();
    deskPet = g.DeskSprite.start({
      mount,
      desk: true,
      roam: true,
      lunch: true,
      clock: true,
      scale: 1,
      accent: themeAccent(),
      skin: skinId,
      status: 'idle',
      messages: {
        working: 'на связи',
        done: 'готово ✓',
        error: 'ой…',
        seat: 'за работу!',
      },
    });
    if (!deskPet) throw new Error('DeskSprite.start failed');
    try {
      deskPet.say?.('привет!');
    } catch {
      /* ignore */
    }
    return;
  }

  if (engine === 'live2d') {
    await ensureLive2d();
    if (gen !== applyGen) return;
    stopLive2d();
    const g = petGlobals();
    const model = LIVE2D_MODELS.find((m) => m.id === liveId) || LIVE2D_MODELS[0];
    live2dWidget = g.L2D_WIDGET.createWidget({
      model: {
        path: model.path,
        tips: {
          welcomeMessage: ['мяу~', 'я тут'],
          messages: ['поиграй со мной', 'не забудь сохранить', 'радио качает'],
          duration: 3200,
          interval: 12000,
        },
      },
      position: 'bottom-right',
      size: 220,
      transitionType: 'fade',
      menus: { disable: true },
    });
    const root = findLatestLive2dRoot();
    if (root) enhanceLive2d(root);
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
