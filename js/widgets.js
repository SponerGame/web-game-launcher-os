/** @typedef {{ id: string, label: string, defaultOn?: boolean }} WidgetDef */
/** @typedef {{ x: number, y: number }} WidgetPos */
/** @typedef {Record<string, WidgetPos>} WidgetLayout */

export const GRID_COLS = 2;
/** Extra empty drop rows shown at the bottom while editing. */
const EDIT_EXTRA_ROWS = 2;
/** Spacer height for reserved empty cells (px). */
const HOLE_MIN_PX = 88;

/** @type {WidgetDef[]} */
export const WIDGETS = [
  { id: 'radio', label: 'Радио' },
  { id: 'clock', label: 'Часы' },
  { id: 'weather', label: 'Погода' },
  { id: 'shortcuts', label: 'Ярлыки' },
  { id: 'timer', label: 'Таймер' },
  { id: 'panel', label: 'Панель' },
];

export const WIDGET_IDS = WIDGETS.map((w) => w.id);

/** @type {Map<string, WidgetDef>} */
const byId = new Map(WIDGETS.map((w) => [w.id, w]));

/** Park inactive widget nodes here so columns stay clean. */
let park = null;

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
 * Packed left / right stacks (no holes).
 * @returns {WidgetLayout}
 */
export function defaultLayout() {
  return {
    radio: { x: 0, y: 0 },
    clock: { x: 0, y: 1 },
    weather: { x: 0, y: 2 },
    shortcuts: { x: 0, y: 3 },
    timer: { x: 1, y: 0 },
    panel: { x: 1, y: 1 },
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
  let looksForeign = false;
  /** @type {Set<string>} */
  const taken = new Set();

  for (const id of WIDGET_IDS) {
    const raw = src[id];
    if (!raw || typeof raw !== 'object') continue;
    const item = /** @type {Record<string, unknown>} */ (raw);
    const x = Number(item.x);
    const y = Number(item.y);
    if (Number.isFinite(x) && x > GRID_COLS - 1) looksForeign = true;
    const nx = Number.isFinite(x) ? clamp(Math.round(x), 0, GRID_COLS - 1) : base[id].x;
    const ny = Number.isFinite(y) ? Math.max(0, Math.round(y)) : base[id].y;
    out[id] = { x: nx, y: ny };
  }

  if (looksForeign) return base;

  for (const id of WIDGET_IDS) {
    const pos = out[id];
    const key = `${pos.x},${pos.y}`;
    if (taken.has(key)) return base;
    taken.add(key);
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

function ensurePark() {
  if (park && park.isConnected) return park;
  park = document.createElement('div');
  park.id = 'widget-park';
  park.hidden = true;
  document.body.appendChild(park);
  return park;
}

/**
 * @param {WidgetLayout} layout
 * @param {number} col
 * @param {boolean} editing
 */
function columnMaxY(layout, col, editing) {
  let max = -1;
  for (const id of WIDGET_IDS) {
    const pos = layout[id];
    if (!pos || pos.x !== col) continue;
    max = Math.max(max, pos.y);
  }
  if (editing) max += EDIT_EXTRA_ROWS;
  return Math.max(max, editing ? EDIT_EXTRA_ROWS - 1 : -1);
}

/**
 * @param {Record<string, boolean>} widgets
 * @param {WidgetLayout} layout
 */
export function applyWidgets(widgets, layout) {
  const board = sanitizeLayout(layout);
  const stage = document.querySelector('.stage');
  const left = document.querySelector('.col[data-col="0"]');
  const right = document.querySelector('.col[data-col="1"]');
  if (!(stage instanceof HTMLElement) || !(left instanceof HTMLElement) || !(right instanceof HTMLElement)) {
    return;
  }

  const editing = stage.classList.contains('is-widget-edit');
  const hold = ensurePark();

  /** @type {Map<string, HTMLElement>} */
  const nodes = new Map();
  document.querySelectorAll('[data-widget]').forEach((node) => {
    if (!(node instanceof HTMLElement)) return;
    const id = node.dataset.widget;
    if (!id) return;
    nodes.set(id, node);
    node.style.position = '';
    node.style.left = '';
    node.style.top = '';
    node.style.width = '';
    node.style.zIndex = '';
    node.style.margin = '';
    node.style.gridColumn = '';
    node.style.gridRow = '';
  });

  left.innerHTML = '';
  right.innerHTML = '';

  for (const col of [0, 1]) {
    const host = col === 0 ? left : right;
    const maxY = columnMaxY(board, col, editing);

    /** @type {Map<number, string>} */
    const at = new Map();
    for (const id of WIDGET_IDS) {
      const pos = board[id];
      if (!pos || pos.x !== col) continue;
      at.set(pos.y, id);
    }

    for (let y = 0; y <= maxY; y += 1) {
      const id = at.get(y);
      if (id) {
        const el = nodes.get(id);
        if (!el) continue;
        const on = widgets[id] !== false;
        el.hidden = !on;
        el.classList.toggle('is-widget-off', !on);
        el.style.display = on ? '' : 'none';
        el.dataset.gridX = String(col);
        el.dataset.gridY = String(y);

        if (on) {
          host.appendChild(el);
        } else {
          // Hidden: keep a visible hole so neighbors do not collapse.
          hold.appendChild(el);
          host.appendChild(makeSlot(col, y, editing, true));
        }
      } else {
        // Empty reserved / drop cell — never auto-filled by neighbors.
        host.appendChild(makeSlot(col, y, editing, false));
      }
    }
  }

  // Park any widgets not placed (shouldn't happen).
  for (const [id, el] of nodes) {
    if (!el.parentElement || el.parentElement === left || el.parentElement === right) continue;
    void id;
  }
  for (const id of WIDGET_IDS) {
    const el = nodes.get(id);
    if (!el) continue;
    if (el.parentElement === left || el.parentElement === right || el.parentElement === hold) continue;
    hold.appendChild(el);
  }

  const dockClock = document.getElementById('dock-time');
  if (dockClock instanceof HTMLElement) {
    const on = widgets.clock !== false;
    dockClock.hidden = !on;
    dockClock.style.display = on ? '' : 'none';
  }
}

/**
 * @param {number} x
 * @param {number} y
 * @param {boolean} editing
 * @param {boolean} reservedHidden
 */
function makeSlot(x, y, editing, reservedHidden) {
  const slot = document.createElement('div');
  slot.className = 'grid-slot';
  if (editing) slot.classList.add('is-edit');
  if (reservedHidden) slot.classList.add('is-reserved');
  slot.dataset.slotX = String(x);
  slot.dataset.slotY = String(y);
  slot.style.minHeight = `${HOLE_MIN_PX}px`;
  slot.setAttribute('aria-hidden', 'true');
  return slot;
}

/**
 * Move without shifting others. Target occupied → keep previous spot.
 * @param {string} id
 * @param {number} x
 * @param {number} y
 * @param {WidgetLayout} layout
 * @param {Record<string, boolean>} visibility
 * @returns {WidgetLayout}
 */
export function moveWidget(id, x, y, layout, visibility) {
  if (!byId.has(id)) return sanitizeLayout(layout);
  /** @type {WidgetLayout} */
  const next = { ...sanitizeLayout(layout) };
  const nx = clamp(Math.round(x), 0, GRID_COLS - 1);
  const ny = Math.max(0, Math.round(y));
  const prev = { ...(next[id] || defaultLayout()[id]) };

  for (const other of WIDGET_IDS) {
    if (other === id) continue;
    // Occupied by another widget's saved cell (even if hidden) blocks the drop.
    const pos = next[other];
    if (!pos) continue;
    if (pos.x === nx && pos.y === ny) {
      next[id] = prev;
      return next;
    }
  }
  void visibility;

  next[id] = { x: nx, y: ny };
  return next;
}

/** @deprecated slots are rebuilt in applyWidgets */
export function syncGridSlots() {
  /* no-op: applyWidgets owns slots */
}

/**
 * @param {{
 *   getLayout: () => WidgetLayout,
 *   getVisibility: () => Record<string, boolean>,
 *   isEditing: () => boolean,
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
  /** @type {string} */
  let dragId = '';

  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    if (!api.isEditing()) return;
    const target = e.target;
    if (!(target instanceof Element)) return;
    const grip = target.closest('[data-drag-widget]');
    if (!grip) return;
    const card = grip.closest('[data-widget]');
    if (!(card instanceof HTMLElement) || card.hidden) return;

    e.preventDefault();
    e.stopPropagation();
    dragging = card;
    dragId = card.dataset.widget || '';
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
    card.style.position = 'fixed';
    card.style.left = `${startRect.left}px`;
    card.style.top = `${startRect.top}px`;
    card.style.width = `${startRect.width}px`;
    card.style.zIndex = '40';
    card.style.margin = '0';

    // Show a hole under the lifted widget.
    const layout = api.getLayout();
    const pos = layout[dragId];
    if (pos) {
      const col = document.querySelector(`.col[data-col="${pos.x}"]`);
      if (col instanceof HTMLElement) {
        const hole = makeSlot(pos.x, pos.y, true, false);
        hole.classList.add('is-source');
        const next = card.nextSibling;
        col.insertBefore(hole, next);
      }
    }
  });

  stage.addEventListener('pointermove', (e) => {
    if (!dragging || e.pointerId !== pointerId || !startRect) return;
    dragging.style.left = `${e.clientX - grabX}px`;
    dragging.style.top = `${e.clientY - grabY}px`;

    stage.querySelectorAll('.grid-slot.is-target').forEach((el) => el.classList.remove('is-target'));
    const hit = slotFromPoint(e.clientX, e.clientY);
    hit?.classList.add('is-target');
  });

  const endDrag = (e) => {
    if (!dragging || e.pointerId !== pointerId) return;
    const card = dragging;
    const id = dragId;

    card.classList.remove('is-dragging-widget');
    card.style.position = '';
    card.style.left = '';
    card.style.top = '';
    card.style.width = '';
    card.style.zIndex = '';
    card.style.margin = '';
    stage.querySelectorAll('.grid-slot.is-target, .grid-slot.is-source').forEach((el) => {
      el.classList.remove('is-target', 'is-source');
    });
    dragging = null;
    startRect = null;
    dragId = '';

    if (!id) {
      applyWidgets(api.getVisibility(), api.getLayout());
      return;
    }

    const hit = slotFromPoint(e.clientX, e.clientY);
    if (!hit) {
      applyWidgets(api.getVisibility(), api.getLayout());
      return;
    }
    const x = Number(hit.dataset.slotX);
    const y = Number(hit.dataset.slotY);
    const layout = moveWidget(id, x, y, api.getLayout(), api.getVisibility());
    api.onCommit(layout);
  };

  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
}

/**
 * @param {number} clientX
 * @param {number} clientY
 * @returns {HTMLElement | null}
 */
function slotFromPoint(clientX, clientY) {
  const stack = document.elementsFromPoint(clientX, clientY);
  for (const el of stack) {
    if (el instanceof HTMLElement && el.classList.contains('grid-slot')) return el;
  }
  // Fallback: nearest column + y by geometry.
  const left = document.querySelector('.col[data-col="0"]');
  const right = document.querySelector('.col[data-col="1"]');
  if (!(left instanceof HTMLElement) || !(right instanceof HTMLElement)) return null;
  const mid = (left.getBoundingClientRect().right + right.getBoundingClientRect().left) / 2;
  const col = clientX < mid ? left : right;
  const slots = [...col.querySelectorAll(':scope > .grid-slot')];
  if (!slots.length) {
    // Drop below last child as new trailing slot index from dataset of last item.
    const kids = [...col.children];
    const last = kids[kids.length - 1];
    if (last instanceof HTMLElement) {
      // synthesize by finding max y in column from children
    }
    return null;
  }
  for (const slot of slots) {
    if (!(slot instanceof HTMLElement)) continue;
    const r = slot.getBoundingClientRect();
    if (clientY < r.bottom) return slot;
  }
  return slots[slots.length - 1] instanceof HTMLElement
    ? /** @type {HTMLElement} */ (slots[slots.length - 1])
    : null;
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
