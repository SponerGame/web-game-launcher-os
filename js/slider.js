/**
 * Custom slider — value changes only while the pointer is pressed (or keyboard).
 * Drag tracking is bound to window so release outside the widget always ends the drag.
 */

/**
 * @param {HTMLElement} host
 * @param {{
 *   min?: number,
 *   max?: number,
 *   step?: number,
 *   value?: number,
 *   onInput?: (value: number) => void,
 * }} opts
 */
export function createSlider(host, opts = {}) {
  const min = Number(opts.min ?? 0);
  const max = Number(opts.max ?? 100);
  const step = Math.max(0.0001, Number(opts.step ?? 1));
  let value = snap(clamp(Number(opts.value ?? min), min, max), min, step);
  let dragging = false;
  /** @type {number | null} */
  let activePointer = null;

  host.classList.add('wslider');
  host.setAttribute('role', 'slider');
  host.setAttribute('aria-valuemin', String(min));
  host.setAttribute('aria-valuemax', String(max));
  host.tabIndex = 0;
  host.innerHTML = `
    <div class="wslider__track" part="track">
      <div class="wslider__fill" part="fill"></div>
      <div class="wslider__thumb" part="thumb"></div>
    </div>
  `;

  const track = /** @type {HTMLElement} */ (host.querySelector('.wslider__track'));
  const fill = /** @type {HTMLElement} */ (host.querySelector('.wslider__fill'));
  const thumb = /** @type {HTMLElement} */ (host.querySelector('.wslider__thumb'));

  function paint() {
    const t = max === min ? 0 : (value - min) / (max - min);
    const pct = `${Math.round(t * 1000) / 10}%`;
    fill.style.width = pct;
    thumb.style.left = pct;
    host.setAttribute('aria-valuenow', String(value));
  }

  /**
   * @param {number} clientX
   */
  function setFromX(clientX) {
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;
    const raw = ((clientX - rect.left) / rect.width) * (max - min) + min;
    const next = snap(clamp(raw, min, max), min, step);
    if (next === value) return;
    value = next;
    paint();
    opts.onInput?.(value);
  }

  function unbindWindow() {
    window.removeEventListener('pointermove', onWindowMove, true);
    window.removeEventListener('pointerup', onWindowUp, true);
    window.removeEventListener('pointercancel', onWindowUp, true);
  }

  function endDrag() {
    if (!dragging) return;
    dragging = false;
    activePointer = null;
    host.classList.remove('is-dragging');
    document.documentElement.classList.remove('is-sliding');
    unbindWindow();
  }

  /**
   * @param {PointerEvent} e
   */
  function onWindowMove(e) {
    if (!dragging || e.pointerId !== activePointer) return;
    setFromX(e.clientX);
  }

  /**
   * @param {PointerEvent} e
   */
  function onWindowUp(e) {
    if (!dragging) return;
    if (activePointer != null && e.pointerId !== activePointer) return;
    endDrag();
  }

  /**
   * @param {PointerEvent} e
   */
  function onPointerDown(e) {
    if (e.button != null && e.button !== 0) return;
    if (dragging) endDrag();

    dragging = true;
    activePointer = e.pointerId;
    host.classList.add('is-dragging');
    document.documentElement.classList.add('is-sliding');

    // Window capture: release works even outside the widget / over pointer-events:none.
    window.addEventListener('pointermove', onWindowMove, true);
    window.addEventListener('pointerup', onWindowUp, true);
    window.addEventListener('pointercancel', onWindowUp, true);

    try {
      host.setPointerCapture?.(e.pointerId);
    } catch {
      /* optional */
    }

    setFromX(e.clientX);
    e.preventDefault();
  }

  /**
   * @param {KeyboardEvent} e
   */
  function onKeyDown(e) {
    let next = value;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = value - step;
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = value + step;
    else if (e.key === 'Home') next = min;
    else if (e.key === 'End') next = max;
    else if (e.key === 'PageDown') next = value - step * 10;
    else if (e.key === 'PageUp') next = value + step * 10;
    else return;
    e.preventDefault();
    next = snap(clamp(next, min, max), min, step);
    if (next === value) return;
    value = next;
    paint();
    opts.onInput?.(value);
  }

  host.addEventListener('pointerdown', onPointerDown);
  host.addEventListener('keydown', onKeyDown);

  paint();

  return {
    getValue: () => value,
    /**
     * @param {number} next
     */
    setValue(next) {
      if (dragging) return;
      const v = snap(clamp(Number(next), min, max), min, step);
      if (v === value) return;
      value = v;
      paint();
    },
    destroy() {
      endDrag();
      host.removeEventListener('pointerdown', onPointerDown);
      host.removeEventListener('keydown', onKeyDown);
      host.classList.remove('wslider', 'is-dragging');
      host.innerHTML = '';
    },
  };
}

/**
 * @param {number} n
 * @param {number} lo
 * @param {number} hi
 */
function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, n));
}

/**
 * @param {number} n
 * @param {number} min
 * @param {number} step
 */
function snap(n, min, step) {
  const steps = Math.round((n - min) / step);
  const v = min + steps * step;
  const decimals = String(step).includes('.') ? String(step).split('.')[1].length : 0;
  return Number(v.toFixed(decimals));
}
