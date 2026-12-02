/**
 * Minimal Codex-pet atlas player for the browser.
 * Contract: https://github.com/topics/codex-pets
 * v1 atlas 1536×1872 (8×9 × 192×208), v2 1536×2288 (8×11).
 */

const COLS = 8;
const CELL_W = 192;
const CELL_H = 208;

/** @type {Record<string, { row: number, frames: number }>} */
const ROWS_V1 = {
  idle: { row: 0, frames: 6 },
  'running-right': { row: 1, frames: 8 },
  'running-left': { row: 2, frames: 8 },
  waiting: { row: 6, frames: 6 },
};

/**
 * @param {string} sheetUrl
 * @param {{
 *   scale?: number,
 *   speed?: number,
 *   zIndex?: number,
 *   getAim?: () => { x: number, y: number } | null,
 * }} [opts]
 */
export function startCodexPet(sheetUrl, opts = {}) {
  const scale = opts.scale ?? 0.42;
  const speed = opts.speed ?? 1.55;
  const zIndex = opts.zIndex ?? 45;
  /** Sprite frame hold in rAF ticks (~60Hz). Idle is slower than run. */
  const frameHoldIdle = opts.frameHoldIdle ?? 11;
  const frameHoldRun = opts.frameHoldRun ?? 8;
  const displayW = Math.round(CELL_W * scale);
  const displayH = Math.round(CELL_H * scale);

  const el = document.createElement('div');
  el.id = 'webos-codex-pet';
  el.className = 'webos-codex-pet';
  el.setAttribute('aria-hidden', 'true');
  Object.assign(el.style, {
    position: 'fixed',
    width: `${displayW}px`,
    height: `${displayH}px`,
    left: '40px',
    top: '40px',
    zIndex: String(zIndex),
    pointerEvents: 'none',
    backgroundRepeat: 'no-repeat',
    backgroundSize: `${COLS * displayW}px auto`,
    imageRendering: 'auto',
  });
  document.body.appendChild(el);

  let destroyed = false;
  let imgW = COLS * CELL_W;
  let imgH = 9 * CELL_H;
  let x = 80;
  let y = 120;
  let mouseX = x;
  let mouseY = y;
  let frame = 0;
  let tick = 0;
  let state = 'idle';
  /** @type {number | null} */
  let raf = null;

  const img = new Image();
  img.decoding = 'async';
  const ready = new Promise((resolve, reject) => {
    img.onload = () => {
      imgW = img.naturalWidth || imgW;
      imgH = img.naturalHeight || imgH;
      el.style.backgroundImage = `url("${sheetUrl}")`;
      el.style.backgroundSize = `${(imgW / CELL_W) * displayW}px ${(imgH / CELL_H) * displayH}px`;
      resolve();
    };
    img.onerror = () => reject(new Error(`codex sheet failed: ${sheetUrl}`));
  });
  img.src = sheetUrl;

  const onMove = (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  function setFrame(row, col) {
    el.style.backgroundPosition = `-${col * displayW}px -${row * displayH}px`;
  }

  function paint() {
    const def = ROWS_V1[state] || ROWS_V1.idle;
    const col = frame % def.frames;
    setFrame(def.row, col);
  }

  function loop() {
    if (destroyed) return;
    raf = requestAnimationFrame(loop);
    tick += 1;

    // Desk mode: follow perch aim. Mouse only if no aim yet (boot).
    const aim = opts.getAim?.() || null;
    const hasAim = Boolean(aim && Number.isFinite(aim.x) && Number.isFinite(aim.y));
    const tx = hasAim ? /** @type {{x:number,y:number}} */ (aim).x : mouseX;
    const ty = hasAim ? /** @type {{x:number,y:number}} */ (aim).y : mouseY;
    const dx = tx - (x + displayW / 2);
    const dy = ty - (y + displayH * 0.85);
    const dist = Math.hypot(dx, dy);

    if (dist > 36) {
      const step = Math.min(speed, dist);
      x += (dx / dist) * step;
      y += (dy / dist) * step;
      state = dx >= 0 ? 'running-right' : 'running-left';
    } else if (dist > 14) {
      // Creep the last few pixels, then settle — avoids aim thrash.
      x += dx * 0.12;
      y += dy * 0.12;
      state = 'waiting';
    } else {
      state = 'idle';
    }

    const hold = state === 'idle' || state === 'waiting' ? frameHoldIdle : frameHoldRun;
    if (tick % hold === 0) frame += 1;

    x = Math.min(Math.max(0, x), window.innerWidth - displayW);
    y = Math.min(Math.max(0, y), window.innerHeight - displayH);
    el.style.left = `${Math.round(x)}px`;
    el.style.top = `${Math.round(y)}px`;
    paint();
  }

  ready.then(() => {
    if (destroyed) return;
    paint();
    raf = requestAnimationFrame(loop);
  });

  return {
    ready,
    destroy() {
      destroyed = true;
      if (raf != null) cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      el.remove();
    },
  };
}
