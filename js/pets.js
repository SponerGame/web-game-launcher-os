/**
 * Desktop companions for WebOS:
 * - pixel: MIT pixel-pets — drag/throw + perch on widgets when idle
 * - live2d: corner mascot (eyes follow cursor); grip to move, canvas click-through
 */

export const PET_ENGINES = [
  { id: 'off', label: 'Выкл' },
  { id: 'pixel', label: 'Pixel Pets (чиби)' },
  { id: 'live2d', label: 'Live2D' },
];

/** @type {{ id: string, label: string, color: string }[]} */
export const PIXEL_PETS = [
  { id: 'magical-girl', label: 'Magical Girl', color: 'pink' },
  { id: 'neko-girl', label: 'Neko Girl', color: 'orange' },
  { id: 'little-witch', label: 'Little Witch', color: 'purple' },
  { id: 'kitsune', label: 'Kitsune', color: 'white' },
  { id: 'shrine-maiden', label: 'Shrine Maiden', color: 'classic' },
  { id: 'student', label: 'Student', color: 'navy' },
  { id: 'dragon-princess', label: 'Dragon Princess', color: 'red' },
  { id: 'cat', label: 'Cat', color: 'orange' },
  { id: 'corgi', label: 'Corgi', color: 'red' },
];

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

const PIXEL_SRC = new URL('../vendor/pixel-pets/pets.min.js', import.meta.url).href;
const LIVE2D_SRC = 'https://unpkg.com/l2d-widget/dist/index.min.js';
const IDLE_PERCH_MS = 1600;
const PERCH_TICK_MS = 700;

/** @type {'off' | 'pixel' | 'live2d'} */
let activeEngine = 'off';
/** @type {{ destroy?: () => void } | null} */
let live2dWidget = null;
/** @type {HTMLElement | null} */
let live2dRoot = null;
let live2dLoaded = false;
let applyGen = 0;
/** @type {ReturnType<typeof setTimeout> | null} */
let perchTimer = null;
/** @type {((e: PointerEvent) => void) | null} */
let perchMouseMove = null;
let lastPointerAt = 0;

/**
 * @returns {{
 *   PixelPets?: {
 *     add: (opts: object) => PetLike,
 *     pets: PetLike[],
 *     destroy: () => void,
 *     reset?: () => void,
 *     setNightSleep?: (on: boolean) => void,
 *     setLang?: (lang: string) => void,
 *     setScroll?: (mode: string) => void,
 *   },
 *   L2D_WIDGET?: { createWidget: (opts: object) => { destroy?: () => void } },
 * }}
 */
function petGlobals() {
  return /** @type {any} */ (globalThis);
}

/**
 * @typedef {{
 *   remove?: () => void,
 *   playTarget?: { x: number, y: number, stop?: number, webosPerch?: boolean } | null,
 *   treat?: unknown,
 *   dragging?: boolean,
 *   px?: number,
 *   x?: number,
 *   y?: number,
 * }} PetLike
 */

/**
 * @param {unknown} value
 * @returns {'off' | 'pixel' | 'live2d'}
 */
export function sanitizePetEngine(value) {
  const id = String(value || 'off');
  return PET_ENGINES.some((e) => e.id === id) ? /** @type {'off' | 'pixel' | 'live2d'} */ (id) : 'off';
}

/**
 * @param {unknown} value
 */
export function sanitizePixelPet(value) {
  const id = String(value || 'magical-girl');
  return PIXEL_PETS.some((p) => p.id === id) ? id : 'magical-girl';
}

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
      if (src === PIXEL_SRC && !petGlobals().PixelPets) {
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

async function ensurePixel() {
  const g = petGlobals();
  if (g.PixelPets?.add) return;
  await loadScript(PIXEL_SRC);
  if (!g.PixelPets?.add) throw new Error('PixelPets global missing');
}

async function ensureLive2d() {
  const g = petGlobals();
  if (live2dLoaded && g.L2D_WIDGET?.createWidget) return;
  await loadScript(LIVE2D_SRC);
  live2dLoaded = true;
  if (!g.L2D_WIDGET?.createWidget) throw new Error('L2D_WIDGET missing');
}

function clearPixelPets() {
  const pp = petGlobals().PixelPets;
  if (!pp?.pets) return;
  for (const pet of [...pp.pets]) {
    try {
      pet.remove?.();
    } catch {
      /* ignore */
    }
  }
}

function stopPerchLoop() {
  if (perchTimer != null) {
    clearTimeout(perchTimer);
    perchTimer = null;
  }
  if (perchMouseMove) {
    window.removeEventListener('pointermove', perchMouseMove);
    perchMouseMove = null;
  }
  const pets = petGlobals().PixelPets?.pets || [];
  for (const pet of pets) {
    if (pet.playTarget?.webosPerch) pet.playTarget = null;
  }
}

/**
 * @returns {{ x: number, y: number, stop: number }[]}
 */
function listPerchSpots() {
  /** @type {{ x: number, y: number, stop: number }[]} */
  const spots = [];

  /**
   * @param {Element | null} el
   * @param {'top' | 'shelf'} mode
   */
  const add = (el, mode) => {
    if (!(el instanceof HTMLElement)) return;
    const r = el.getBoundingClientRect();
    if (r.width < 28 || r.height < 18) return;
    if (r.bottom < 8 || r.top > innerHeight - 8) return;
    if (r.right < 8 || r.left > innerWidth - 8) return;
    const x = r.left + r.width * (0.28 + Math.random() * 0.44);
    const y =
      mode === 'top'
        ? r.top - 6
        : Math.min(r.bottom - 8, r.top + Math.min(28, r.height * 0.35));
    spots.push({
      x: Math.min(Math.max(24, x), innerWidth - 24),
      y: Math.min(Math.max(24, y), innerHeight - 24),
      stop: 12,
    });
  };

  document.querySelectorAll('[data-widget]').forEach((el) => {
    if (!(el instanceof HTMLElement)) return;
    if (el.hasAttribute('hidden') || el.classList.contains('is-widget-off')) return;
    if (el.classList.contains('widget-slot')) return;
    add(el, 'top');
    add(el, 'shelf');
  });

  document.querySelectorAll('.window:not(.is-minimized)').forEach((win) => {
    add(win.querySelector('.window__chrome') || win.querySelector('.window__title') || win, 'top');
  });

  add(document.querySelector('.dock'), 'top');
  return spots;
}

function startPerchLoop() {
  stopPerchLoop();
  lastPointerAt = Date.now();
  perchMouseMove = () => {
    lastPointerAt = Date.now();
    const pets = petGlobals().PixelPets?.pets || [];
    for (const pet of pets) {
      if (pet.playTarget?.webosPerch) pet.playTarget = null;
    }
  };
  window.addEventListener('pointermove', perchMouseMove, { passive: true });

  const tick = () => {
    perchTimer = window.setTimeout(tick, PERCH_TICK_MS);
    if (activeEngine !== 'pixel') return;
    if (Date.now() - lastPointerAt < IDLE_PERCH_MS) return;

    const pets = [...(petGlobals().PixelPets?.pets || [])];
    const spots = listPerchSpots();
    if (!pets.length || !spots.length) return;

    const rotation = Math.floor(Date.now() / 5500);
    pets.forEach((pet, i) => {
      if (pet.dragging || pet.treat) return;
      const spot = spots[(i + rotation) % spots.length];
      pet.playTarget = {
        x: spot.x,
        y: spot.y,
        stop: spot.stop,
        webosPerch: true,
      };
    });
  };
  tick();
}

function stopPixel() {
  stopPerchLoop();
  clearPixelPets();
  try {
    petGlobals().PixelPets?.destroy?.();
  } catch {
    /* ignore */
  }
  document.querySelector(`script[data-webos-pet="${CSS.escape(PIXEL_SRC)}"]`)?.remove();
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
      !el.id.includes('pixel'),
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
  const pixelId = sanitizePixelPet(prefs.petPixel);
  const liveId = sanitizeLive2dModel(prefs.petLive2d);

  if (engine !== 'pixel') stopPixel();
  if (engine !== 'live2d') stopLive2d();

  activeEngine = engine;
  if (engine === 'off') return;

  if (engine === 'pixel') {
    await ensurePixel();
    if (gen !== applyGen) return;
    const g = petGlobals();
    const def = PIXEL_PETS.find((p) => p.id === pixelId) || PIXEL_PETS[0];
    try {
      g.PixelPets?.reset?.();
    } catch {
      /* ignore */
    }
    clearPixelPets();
    const pet = g.PixelPets?.add({
      type: def.id,
      color: def.color,
      size: 'L',
      speed: 'normal',
      talk: true,
    });
    if (!pet) throw new Error('PixelPets.add failed');
    g.PixelPets?.setNightSleep?.(false);
    g.PixelPets?.setLang?.('en');
    g.PixelPets?.setScroll?.('screen');
    startPerchLoop();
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
