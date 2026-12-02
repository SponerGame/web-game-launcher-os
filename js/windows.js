let zCounter = 40;
/** @type {Map<string, HTMLElement>} */
const openWindows = new Map();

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

  onWindowAnimationEnd(win, () => {
    win.classList.remove('is-minimizing');
    win.classList.add('is-minimized');
    document.dispatchEvent(new CustomEvent('webos:windows', { detail: listOpen() }));
  });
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
    if (otherId !== id) other.classList.remove('is-focused');
  }
  const frame = win.querySelector('iframe');
  if (frame instanceof HTMLIFrameElement) {
    try {
      frame.contentWindow?.focus();
    } catch {
      /* cross-origin safe */
    }
  }
  document.dispatchEvent(new CustomEvent('webos:windows', { detail: listOpen() }));
}

/**
 * @returns {{ id: string, title: string }[]}
 */
export function listOpen() {
  return [...openWindows.entries()].map(([id, el]) => ({
    id,
    title: el.dataset.title || id,
  }));
}

/**
 * @param {{
 *   id: string,
 *   title: string,
 *   body: HTMLElement | string,
 *   width?: number,
 *   height?: number,
 *   x?: number,
 *   y?: number,
 *   iframeSrc?: string,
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
        <button type="button" class="os-window__btn" data-action="min" aria-label="Свернуть">–</button>
        <button type="button" class="os-window__btn" data-action="close" aria-label="Закрыть">×</button>
      </div>
    </header>
    <div class="os-window__body"></div>
    <div class="os-window__resizers" aria-hidden="true">
      <span data-resize="e"></span>
      <span data-resize="s"></span>
      <span data-resize="se"></span>
    </div>
  `;

  const body = win.querySelector('.os-window__body');
  if (!(body instanceof HTMLElement)) throw new Error('body missing');

  if (opts.iframeSrc) {
    const iframe = document.createElement('iframe');
    iframe.src = opts.iframeSrc;
    iframe.title = opts.title;
    iframe.className = 'os-window__frame';
    iframe.allow = 'autoplay; gamepad; fullscreen';
    body.appendChild(iframe);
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

  onWindowAnimationEnd(win, () => markReady(win));

  enableDrag(win, win.querySelector('[data-drag]'));
  enableResize(win);
  layer.appendChild(win);
  openWindows.set(opts.id, win);

  for (const [otherId, other] of openWindows) {
    if (otherId !== opts.id) other.classList.remove('is-focused');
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
  win.remove();
  openWindows.delete(id);
  document.dispatchEvent(new CustomEvent('webos:windows', { detail: listOpen() }));
}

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
