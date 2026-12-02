/** @typedef {{ id: string, label: string, defaultOn?: boolean }} WidgetDef */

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
 * @param {Record<string, boolean>} widgets
 */
export function applyWidgets(widgets) {
  document.querySelectorAll('[data-widget]').forEach((el) => {
    if (!(el instanceof HTMLElement)) return;
    const id = el.dataset.widget;
    if (!id) return;
    const on = widgets[id] !== false;
    el.hidden = !on;
    el.classList.toggle('is-widget-off', !on);
    el.style.display = on ? '' : 'none';
  });

  // Keep dock clock in sync with the clock widget.
  const dockClock = document.getElementById('dock-time');
  if (dockClock instanceof HTMLElement) {
    const on = widgets.clock !== false;
    dockClock.hidden = !on;
    dockClock.style.display = on ? '' : 'none';
  }

  document.querySelectorAll('.col').forEach((col) => {
    if (!(col instanceof HTMLElement)) return;
    const items = [...col.querySelectorAll('[data-widget]')];
    if (!items.length) return;
    const anyVisible = items.some((el) => el instanceof HTMLElement && !el.hidden);
    col.hidden = !anyVisible;
    col.style.display = anyVisible ? '' : 'none';
  });
}
