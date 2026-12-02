/** @typedef {{ id: string, label: string, w: number, h: number, defaultOn?: boolean }} WidgetDef */
/** @typedef {{ x: number, y: number }} WidgetPos */
/** @typedef {Record<string, WidgetPos>} WidgetLayout */

export const GRID_COLS = 6;

/** @type {WidgetDef[]} */
export const WIDGETS = [
  { id: 'radio', label: 'Радио', w: 2, h: 5 },
  { id: 'clock', label: 'Часы', w: 2, h: 2 },
  { id: 'weather', label: 'Погода', w: 2, h: 1 },
  { id: 'shortcuts', label: 'Ярлыки', w: 2, h: 2 },
  { id: 'timer', label: 'Таймер', w: 2, h: 2 },
  { id: 'panel', label: 'Панель', w: 2, h: 3 },
];

export const WIDGET_IDS = WIDGETS.map((w) => w.id);

/** @type {Map<string, WidgetDef>} */
const byId = new Map(WIDGETS.map((w) => [w.id, w]));

/**
 * @returns {Record<string, boolean>}
 */
export function defaultWidgets() {
  /** @type {Record<string, boolean>} */
  const out = {};
  for (const w of WIDGETS) out[w.id] = w.defaultOn !== false;
  return out;
}

/**
 * Default board: left stack + right stack.
 * @returns {WidgetLayout}
 */
export function defaultLayout() {
  return {
    radio: { x: 0, y: 0 },
    clock: { x: 0, y: 5 },
    weather: { x: 0, y: 7 },
    shortcuts: { x: 0, y: 8 },
    timer: { x: 4, y: 0 },
    panel: { x: 4, y: 2 },
  };
}

/**
 * @param {unknown} value
 * @returns {Record<string, boolean>}
 */
export function sanitizeWidgets(value) {
  const base = defaultWidgets();
  if (!value || typeof value !== 'object') return base;
  const src = /** @type {Record<string, unknown>} */ (value);
  /** @type {Record<string, boolean>} */
  const out = { ...base };
  for (const id of WIDGET_IDS) {
    if (id in src) out[id] = Boolean(src[id]);
  }
  return out;
}

/**
 * @param {unknown} value
 * @returns {WidgetLayout}
 */
export function sanitizeLayout(value) {
  const base = defaultLayout();
  if (!value || typeof value !== 'object') return base;
  const src = /** @type {Record<string, unknown>} */ (value);
  /** @type {WidgetLayout} */
  const out = { ...base };
  for (const id of WIDGET_IDS) {
    const raw = src[id];
    if (!raw || typeof raw !== 'object') continue;
    const item = /** @type {Record<string, unknown>} */ (raw);
    const def = byId.get(id);
    if (!def) continue;
    const x = Number(item.x);
    const y = Number(item.y);
    out[id] = {
      x: Number.isFinite(x) ? clamp(Math.round(x), 0, GRID_COLS - def.w) : base[id].x,
      y: Number.isFinite(y) ? Math.max(0, Math.round(y)) : base[id].y,
    };
  }
  return out;
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

/**
 * @param {string} id
 */
export function getWidgetDef(id) {
  return byId.get(id);
}

/**
 * @param {Record<string, boolean>} widgets
 * @param {WidgetLayout} layout
 */
export function applyWidgets(widgets, layout) {
  const board = sanitizeLayout(layout);
  document.querySelectorAll('[data-widget]').forEach((el) => {
    if (!(el instanceof HTMLElement)) return;
    const id = el.dataset.widget;
    if (!id) return;
    const on = widgets[id] !== false;
    el.hidden = !on;
    el.classList.toggle('is-widget-off', !on);
    el.style.display = on ? '' : 'none';
    placeElement(el, id, board[id] || defaultLayout()[id]);
  });

  const dockClock = document.getElementById('dock-time');
  if (dockClock instanceof HTMLElement) {
    const on = widgets.clock !== false;
    dockClock.hidden = !on;
    dockClock.style.display = on ? '' : 'none';
  }
}

/**
 * @param {HTMLElement} el
 * @param {string} id
 * @param {WidgetPos} pos
 */
function placeElement(el, id, pos) {
  const def = byId.get(id);
  if (!def || !pos) return;
  const x = clamp(pos.x, 0, GRID_COLS - def.w);
  const y = Math.max(0, pos.y);
  el.style.gridColumn = `${x + 1} / span ${def.w}`;
  el.style.gridRow = `${y + 1} / span ${def.h}`;
  el.dataset.gridX = String(x);
  el.dataset.gridY = String(y);
}

/**
 * @param {string} id
 * @param {number} x
 * @param {number} y
 * @param {WidgetLayout} layout
 * @param {Record<string, boolean>} visibility
 * @returns {WidgetLayout}
 */
export function moveWidget(id, x, y, layout, visibility) {
  const def = byId.get(id);
  if (!def) return sanitizeLayout(layout);
  /** @type {WidgetLayout} */
  const next = { ...sanitizeLayout(layout) };
  const nx = clamp(Math.round(x), 0, GRID_COLS - def.w);
  const ny = Math.max(0, Math.round(y));
  const prev = { ...(next[id] || defaultLayout()[id]) };

  const blocker = findOverlap(id, nx, ny, next, visibility);
  if (blocker) {
    next[blocker] = { x: prev.x, y: prev.y };
  }
  next[id] = { x: nx, y: ny };

  const still = findOverlap(id, nx, ny, next, visibility);
  if (still) {
    next[still] = { x: next[still].x, y: ny + def.h };
  }
  return next;
}

/**
 * @param {string} id
 * @param {number} x
 * @param {number} y
 * @param {WidgetLayout} layout
 * @param {Record<string, boolean>} visibility
 */
function findOverlap(id, x, y, layout, visibility) {
  const a = byId.get(id);
  if (!a) return null;
  for (const other of WIDGET_IDS) {
    if (other === id) continue;
    if (visibility[other] === false) continue;
    const b = byId.get(other);
    const pos = layout[other];
    if (!b || !pos) continue;
    const hit = x < pos.x + b.w && x + a.w > pos.x && y < pos.y + b.h && y + a.h > pos.y;
    if (hit) return other;
  }
  return null;
}

/**
 * @param {{
 *   getLayout: () => WidgetLayout,
 *   getVisibility: () => Record<string, boolean>,
 *   onCommit: (layout: WidgetLayout) => void,
 * }} api
 */
export function enableWidgetDrag(api) {
  const stage = document.querySelector('.stage');
  if (!(stage instanceof HTMLElement) || stage.dataset.dragReady === '1') return;
  stage.dataset.dragReady = '1';

  /** @type {HTMLElement | null} */
  let dragging = null;
  /** @type {DOMRect | null} */
  let startRect = null;
  let pointerId = 0;
  let grabX = 0;
  let grabY = 0;

  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const target = e.target;
    if (!(target instanceof Element)) return;
    const grip = target.closest('[data-drag-widget]');
    if (!grip) return;
    const card = grip.closest('[data-widget]');
    if (!(card instanceof HTMLElement) || card.hidden) return;

    e.preventDefault();
    e.stopPropagation();
    dragging = card;
    pointerId = e.pointerId;
    startRect = card.getBoundingClientRect();
    grabX = e.clientX - startRect.left;
    grabY = e.clientY - startRect.top;

    try {
      grip.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }

    card.classList.add('is-dragging-widget');
    stage.classList.add('is-editing-widgets');
    card.style.position = 'fixed';
    card.style.left = `${startRect.left}px`;
    card.style.top = `${startRect.top}px`;
    card.style.width = `${startRect.width}px`;
    card.style.zIndex = '40';
    card.style.margin = '0';
    card.style.gridColumn = 'auto';
    card.style.gridRow = 'auto';
  });

  stage.addEventListener('pointermove', (e) => {
    if (!dragging || e.pointerId !== pointerId || !startRect) return;
    dragging.style.left = `${e.clientX - grabX}px`;
    dragging.style.top = `${e.clientY - grabY}px`;
  });

  const endDrag = (e) => {
    if (!dragging || e.pointerId !== pointerId) return;
    const card = dragging;
    const id = card.dataset.widget || '';
    const stageRect = stage.getBoundingClientRect();
    const styles = getComputedStyle(stage);
    const padL = Number.parseFloat(styles.paddingLeft) || 0;
    const padT = Number.parseFloat(styles.paddingTop) || 0;
    const gap = Number.parseFloat(styles.columnGap || styles.gap) || 16;
    const rowGap = Number.parseFloat(styles.rowGap || styles.gap) || 16;
    const row = Number.parseFloat(styles.gridAutoRows) || 96;
    const innerW = stageRect.width - padL - (Number.parseFloat(styles.paddingRight) || 0);
    const cellW = (innerW - gap * (GRID_COLS - 1)) / GRID_COLS;
    const cellH = row + rowGap;

    const left = e.clientX - grabX - stageRect.left - padL;
    const top = e.clientY - grabY - stageRect.top - padT;
    const x = Math.round(left / (cellW + gap));
    const y = Math.round(top / cellH);

    card.classList.remove('is-dragging-widget');
    card.style.position = '';
    card.style.left = '';
    card.style.top = '';
    card.style.width = '';
    card.style.zIndex = '';
    card.style.margin = '';
    stage.classList.remove('is-editing-widgets');
    dragging = null;
    startRect = null;

    if (!id) return;
    const layout = moveWidget(id, x, y, api.getLayout(), api.getVisibility());
    api.onCommit(layout);
  };

  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
}

export function ensureWidgetGrips() {
  document.querySelectorAll('[data-widget]').forEach((el) => {
    if (!(el instanceof HTMLElement)) return;
    if (el.querySelector('[data-drag-widget]')) return;
    const grip = document.createElement('button');
    grip.type = 'button';
    grip.className = 'widget-grip';
    grip.dataset.dragWidget = '';
    grip.title = 'Переместить';
    grip.setAttribute('aria-label', 'Переместить виджет');
    grip.textContent = '⠿';
    el.prepend(grip);
  });
}
