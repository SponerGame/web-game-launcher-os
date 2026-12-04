let zCounter = 40;
/** @type {Map<string, HTMLElement>} */
const openWindows = new Map();
/** @type {Map<string, { left: string, top: string, width: string, height: string }>} */
const restoreBoxes = new Map();

/**
 * @param {string} id
 */
export function isOpen(id) {
  return openWindows.has(id);
}

/**
 * @param {string} id
 */
export function isMinimized(id) {
  const win = openWindows.get(id);
  return Boolean(win?.classList.contains('is-minimized') || win?.classList.contains('is-minimizing'));
}

/**
 * @param {string} id
 */
export function isMaximized(id) {
  return Boolean(openWindows.get(id)?.classList.contains('is-maximized'));
}

/**
 * @param {Window | MessageEventSource | null} source
 * @returns {HTMLElement | null}
 */
export function windowFromFrameSource(source) {
  if (!source) return null;
  for (const win of openWindows.values()) {
    const frame = win.querySelector('iframe');
    if (frame instanceof HTMLIFrameElement && frame.contentWindow === source) return win;
  }
  return null;
}

/**
 * Notify game iframe about focus / minimize.
 * @param {HTMLElement} win
 * @param {boolean} visible
 */
function postVisibility(win, visible) {
  const frame = win.querySelector('iframe');
  if (!(frame instanceof HTMLIFrameElement) || !frame.contentWindow) return;
  frame.contentWindow.postMessage(
    {
      source: 'webos-host',
      type: 'VISIBILITY',
      visible,
      focused: win.classList.contains('is-focused'),
      minimized: win.classList.contains('is-minimized'),
      maximized: win.classList.contains('is-maximized'),
    },
    '*',
  );
}

/**
 * @param {HTMLElement} win
 * @param {(event?: AnimationEvent) => void} fn
 */
function onWindowAnimationEnd(win, fn) {
  const handler = (event) => {
    if (event.target !== win) return;
    win.removeEventListener('animationend', handler);
    fn(event);
  };
  win.addEventListener('animationend', handler);
}

/**
 * @param {HTMLElement} win
 */
function markReady(win) {
  win.classList.remove('is-minimizing', 'is-restoring');
  win.classList.add('is-ready');
}

/**
 * @param {string} id
 */
export function minimizeWindow(id) {
  const win = openWindows.get(id);
  if (!win) return;
  if (win.classList.contains('is-minimized') || win.classList.contains('is-minimizing')) return;

  win.classList.remove('is-focused', 'is-restoring', 'is-ready');
  win.classList.add('is-minimizing');
  postVisibility(win, false);

  onWindowAnimationEnd(win, () => {
    win.classList.remove('is-minimizing');
    win.classList.add('is-minimized');
    syncShellChrome();
    document.dispatchEvent(new CustomEvent('webos:windows', { detail: listOpen() }));
  });
}

/**
 * Layout box for maximized windows (dock hidden → fuller height).
 */
function maximizedBox() {
  const pad = 8;
  return {
    left: `${pad}px`,
    top: `${pad}px`,
    width: `${Math.max(280, window.innerWidth - pad * 2)}px`,
    height: `${Math.max(180, window.innerHeight - pad * 2)}px`,
  };
}

/**
 * Hide dock while a window is maximized or browser-fullscreen is active.
 */
export function syncShellChrome() {
  const immersive =
    Boolean(document.fullscreenElement) ||
    [...openWindows.values()].some(
      (win) => win.classList.contains('is-maximized') && !win.classList.contains('is-minimized'),
    );
  document.documentElement.classList.toggle('is-shell-immersive', immersive);
}

/**
 * Fill the desktop. Saves previous box for restore. Hides the dock.
 * @param {string} id
 */
export function maximizeWindow(id) {
  const win = openWindows.get(id);
  if (!win || win.classList.contains('is-maximized')) return;

  restoreBoxes.set(id, {
    left: win.style.left,
    top: win.style.top,
    width: win.style.width,
    height: win.style.height,
  });
  win.classList.add('is-maximized');
  const box = maximizedBox();
  win.style.left = box.left;
  win.style.top = box.top;
  win.style.width = box.width;
  win.style.height = box.height;
  syncMaxButton(win);
  syncShellChrome();
  postVisibility(win, true);
  document.dispatchEvent(new CustomEvent('webos:windows', { detail: listOpen() }));
}

/**
 * @param {string} id
 */
export function restoreWindowSize(id) {
  const win = openWindows.get(id);
  if (!win || !win.classList.contains('is-maximized')) return;
  const box = restoreBoxes.get(id);
  win.classList.remove('is-maximized');
  if (box) {
    win.style.left = box.left;
    win.style.top = box.top;
    win.style.width = box.width;
    win.style.height = box.height;
  }
  restoreBoxes.delete(id);
  syncMaxButton(win);
  syncShellChrome();
  postVisibility(win, true);
  document.dispatchEvent(new CustomEvent('webos:windows', { detail: listOpen() }));
}

/**
 * @param {string} id
 */
export function toggleMaximize(id) {
  if (isMaximized(id)) restoreWindowSize(id);
  else maximizeWindow(id);
}

/**
 * Browser Fullscreen API on the game iframe (or the window shell).
 * Exit is via F / TOGGLE again — not Escape (games-reserved).
 * @param {string} id
 */
export async function requestGameFullscreen(id) {
  const win = openWindows.get(id);
  if (!win) return;
  focusWindow(id);
  if (!win.classList.contains('is-maximized')) maximizeWindow(id);
  const frame = win.querySelector('iframe');
  const target = frame instanceof HTMLIFrameElement ? frame : win;
  try {
    if (!document.fullscreenElement) {
      await target.requestFullscreen?.({ navigationUI: 'hide' });
    }
  } catch {
    /* OS maximize already applied as fallback */
  }
  syncShellChrome();
}

/**
 * Leave browser fullscreen only (keep OS maximize unless restoreSize).
 * @param {string} id
 * @param {{ restoreWindow?: boolean }} [opts]
 */
export async function exitGameFullscreen(id, opts = {}) {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
  } catch {
    /* ignore */
  }
  if (opts.restoreWindow && isMaximized(id)) restoreWindowSize(id);
  syncShellChrome();
}

/**
 * @param {HTMLElement} win
 */
function syncMaxButton(win) {
  const btn = win.querySelector('[data-action="max"]');
  if (!(btn instanceof HTMLElement)) return;
  const on = win.classList.contains('is-maximized');
  btn.textContent = on ? '❐' : '□';
  btn.setAttribute('aria-label', on ? 'Восстановить' : 'На весь экран');
  btn.title = on ? 'Восстановить' : 'На весь экран';
}

/**
 * @param {string} id
 */
export function focusWindow(id) {
  const win = openWindows.get(id);
  if (!win) return;
  const wasMinimized =
    win.classList.contains('is-minimized') || win.classList.contains('is-minimizing');
  win.classList.remove('is-minimized', 'is-minimizing');
  if (wasMinimized) {
    win.classList.remove('is-ready', 'is-restoring');
    void win.offsetWidth;
    win.classList.add('is-restoring');
    onWindowAnimationEnd(win, () => markReady(win));
  } else {
    win.classList.add('is-ready');
  }
  zCounter += 1;
  win.style.zIndex = String(zCounter);
  win.classList.add('is-focused');
  for (const [otherId, other] of openWindows) {
    if (otherId !== id) {
      other.classList.remove('is-focused');
      if (other.querySelector('iframe')) postVisibility(other, !other.classList.contains('is-minimized'));
    }
  }
  const frame = win.querySelector('iframe');
  if (frame instanceof HTMLIFrameElement) {
    try {
      frame.contentWindow?.focus();
    } catch {
      /* cross-origin safe */
    }
  }
  postVisibility(win, true);
  syncShellChrome();
  document.dispatchEvent(new CustomEvent('webos:windows', { detail: listOpen() }));
}

/**
 * @returns {{ id: string, title: string }[]}
 */
export function listOpen() {
  return [...openWindows.entries()].map(([id, el]) => ({
    id,
    title: el.dataset.title || id,
    game: el.dataset.game === '1',
    minimized: el.classList.contains('is-minimized'),
  }));
}

/** True when a game window is open and not minimized. */
export function hasVisibleGame() {
  for (const el of openWindows.values()) {
    if (el.dataset.game === '1' && !el.classList.contains('is-minimized')) return true;
  }
  return false;
}

/**
 * @param {string} title
 */
function createGameFrame(title) {
  const iframe = document.createElement('iframe');
  iframe.title = title;
  iframe.className = 'os-window__frame';
  iframe.allow = 'autoplay; gamepad; fullscreen; keyboard-map';
  iframe.setAttribute('allowfullscreen', '');
  return iframe;
}

/**
 * Attach / reload a game iframe after the boot splash.
 * @param {string} id
 * @param {string} src
 * @param {{ title?: string }} [opts]
 * @returns {Promise<HTMLIFrameElement>}
 */
export function loadGameFrame(id, src, opts = {}) {
  const win = openWindows.get(id);
  if (!win) return Promise.reject(new Error('window missing'));
  const body = win.querySelector('.os-window__body');
  if (!(body instanceof HTMLElement)) return Promise.reject(new Error('body missing'));

  let iframe = win.querySelector('iframe');
  if (!(iframe instanceof HTMLIFrameElement)) {
    iframe = createGameFrame(opts.title || win.dataset.title || id);
    body.appendChild(iframe);
  }
  body.classList.remove('is-game-pending');
  win.classList.add('is-game-loading');

  return new Promise((resolve, reject) => {
    const onLoad = () => {
      iframe.removeEventListener('load', onLoad);
      win.classList.remove('is-game-loading');
      win.classList.add('is-game-live');
      resolve(iframe);
    };
    iframe.addEventListener('load', onLoad);
    iframe.addEventListener(
      'error',
      () => {
        iframe.removeEventListener('load', onLoad);
        win.classList.remove('is-game-loading');
        reject(new Error('game frame failed'));
      },
      { once: true },
    );
    iframe.src = src;
  });
}

/**
 * @param {{
 *   id: string,
 *   title: string,
 *   body?: HTMLElement | string,
 *   width?: number,
 *   height?: number,
 *   x?: number,
 *   y?: number,
 *   iframeSrc?: string,
 *   game?: boolean,
 *   deferFrame?: boolean,
 * }} opts
 */
export function openWindow(opts) {
  const existing = openWindows.get(opts.id);
  if (existing) {
    focusWindow(opts.id);
    return existing;
  }

  const layer = document.getElementById('window-layer');
  if (!layer) throw new Error('window-layer missing');

  const win = document.createElement('section');
  win.className = 'os-window is-focused';
  win.dataset.id = opts.id;
  win.dataset.title = opts.title;
  if (opts.game || opts.iframeSrc) win.dataset.game = '1';
  const width = Math.min(opts.width || 420, Math.max(280, window.innerWidth - 24));
  const height = Math.min(opts.height || 320, Math.max(180, window.innerHeight - 96));
  const left =
    opts.x ??
    Math.max(12, Math.min(window.innerWidth - width - 12, Math.round((window.innerWidth - width) / 2) + openWindows.size * 18));
  const top =
    opts.y ??
    Math.max(12, Math.min(window.innerHeight - height - 72, 56 + openWindows.size * 20));
  win.style.width = `${width}px`;
  win.style.height = `${height}px`;
  win.style.left = `${left}px`;
  win.style.top = `${top}px`;
  zCounter += 1;
  win.style.zIndex = String(zCounter);

  win.innerHTML = `
    <header class="os-window__titlebar" data-drag>
      <span class="os-window__title">${escapeHtml(opts.title)}</span>
      <div class="os-window__controls">
        <button type="button" class="os-window__btn" data-action="min" aria-label="Свернуть" title="Свернуть">–</button>
        <button type="button" class="os-window__btn" data-action="max" aria-label="На весь экран" title="На весь экран">□</button>
        <button type="button" class="os-window__btn" data-action="close" aria-label="Закрыть" title="Закрыть">×</button>
      </div>
    </header>
    <div class="os-window__body"></div>
    <div class="os-window__resizers" aria-hidden="true">
      <span data-resize="se"></span>
    </div>
  `;

  const body = win.querySelector('.os-window__body');
  if (!(body instanceof HTMLElement)) throw new Error('body missing');

  if (opts.iframeSrc) {
    const iframe = createGameFrame(opts.title);
    iframe.src = opts.iframeSrc;
    body.appendChild(iframe);
  } else if (opts.game && opts.deferFrame) {
    // Frame attached later by loadGameFrame (boot splash).
    body.classList.add('is-game-pending');
  } else if (typeof opts.body === 'string') {
    body.innerHTML = opts.body;
  } else {
    body.appendChild(opts.body);
  }

  win.addEventListener('pointerdown', () => focusWindow(opts.id));

  win.querySelector('[data-action="close"]')?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeWindow(opts.id);
  });

  win.querySelector('[data-action="min"]')?.addEventListener('click', (e) => {
    e.stopPropagation();
    minimizeWindow(opts.id);
  });

  win.querySelector('[data-action="max"]')?.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMaximize(opts.id);
  });

  win.querySelector('[data-drag]')?.addEventListener('dblclick', (e) => {
    if (e.target instanceof HTMLElement && e.target.closest('button')) return;
    toggleMaximize(opts.id);
  });

  onWindowAnimationEnd(win, () => markReady(win));

  enableDrag(win, win.querySelector('[data-drag]'));
  enableResize(win);
  layer.appendChild(win);
  openWindows.set(opts.id, win);

  for (const [otherId, other] of openWindows) {
    if (otherId !== opts.id) other.classList.remove('is-focused');
  }

  if (opts.game || opts.iframeSrc) {
    // Games open maximized so canvas has room; user can restore via □.
    maximizeWindow(opts.id);
  }

  document.dispatchEvent(new CustomEvent('webos:windows', { detail: listOpen() }));
  return win;
}

/**
 * @param {string} id
 */
export function closeWindow(id) {
  const win = openWindows.get(id);
  if (!win) return;
  if (document.fullscreenElement) {
    const frame = win.querySelector('iframe');
    if (document.fullscreenElement === win || document.fullscreenElement === frame) {
      void document.exitFullscreen?.();
    }
  }
  win.remove();
  openWindows.delete(id);
  restoreBoxes.delete(id);
  syncShellChrome();
  document.dispatchEvent(new CustomEvent('webos:windows', { detail: listOpen() }));
}

/**
 * Escape is reserved for games. Leave immersive modes via □ or F.
 * (Browsers may still exit *browser* fullscreen on Esc — we don't hook it.)
 */
window.addEventListener('resize', () => {
  for (const win of openWindows.values()) {
    if (!win.classList.contains('is-maximized')) continue;
    const box = maximizedBox();
    win.style.left = box.left;
    win.style.top = box.top;
    win.style.width = box.width;
    win.style.height = box.height;
  }
});

document.addEventListener('fullscreenchange', () => {
  syncShellChrome();
});

/**
 * @param {HTMLElement} win
 * @param {Element | null} handle
 */
function enableDrag(win, handle) {
  if (!(handle instanceof HTMLElement)) return;
  let dragging = false;
  let ox = 0;
  let oy = 0;

  handle.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    if (e.target instanceof HTMLElement && e.target.closest('button')) return;
    if (win.classList.contains('is-maximized')) return;
    dragging = true;
    handle.setPointerCapture(e.pointerId);
    const rect = win.getBoundingClientRect();
    ox = e.clientX - rect.left;
    oy = e.clientY - rect.top;
    win.classList.add('is-dragging');
  });

  handle.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const maxX = window.innerWidth - 80;
    const maxY = window.innerHeight - 48;
    const x = Math.min(maxX, Math.max(-40, e.clientX - ox));
    const y = Math.min(maxY, Math.max(0, e.clientY - oy));
    win.style.left = `${x}px`;
    win.style.top = `${y}px`;
  });

  const end = (e) => {
    if (!dragging) return;
    dragging = false;
    win.classList.remove('is-dragging');
    try {
      handle.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  };

  handle.addEventListener('pointerup', end);
  handle.addEventListener('pointercancel', end);
}

const MIN_W = 280;
const MIN_H = 180;

/**
 * @param {HTMLElement} win
 */
function enableResize(win) {
  win.querySelectorAll('[data-resize]').forEach((handle) => {
    if (!(handle instanceof HTMLElement)) return;
    let resizing = false;
    let dir = 'se';
    let startX = 0;
    let startY = 0;
    let startW = 0;
    let startH = 0;
    let startL = 0;
    let startT = 0;

    handle.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      if (win.classList.contains('is-maximized')) return;
      e.preventDefault();
      e.stopPropagation();
      focusWindow(win.dataset.id || '');
      resizing = true;
      dir = handle.dataset.resize || 'se';
      const rect = win.getBoundingClientRect();
      startX = e.clientX;
      startY = e.clientY;
      startW = rect.width;
      startH = rect.height;
      startL = rect.left;
      startT = rect.top;
      win.classList.add('is-resizing');
      handle.setPointerCapture(e.pointerId);
    });

    handle.addEventListener('pointermove', (e) => {
      if (!resizing) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      const maxW = window.innerWidth - startL - 12;
      const maxH = window.innerHeight - startT - 72;

      let nextW = startW;
      let nextH = startH;

      if (dir.includes('e')) {
        nextW = Math.min(maxW, Math.max(MIN_W, startW + dx));
      }
      if (dir.includes('s')) {
        nextH = Math.min(maxH, Math.max(MIN_H, startH + dy));
      }

      win.style.width = `${Math.round(nextW)}px`;
      win.style.height = `${Math.round(nextH)}px`;
    });

    const end = (e) => {
      if (!resizing) return;
      resizing = false;
      win.classList.remove('is-resizing');
      try {
        handle.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    };

    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  });
}

/** @param {string} value */
function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
