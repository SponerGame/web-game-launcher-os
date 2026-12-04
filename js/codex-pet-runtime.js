/**
 * Codex-pet atlas player for the browser.
 * Spec: https://codexpet.xyz/spec/ · https://github.com/topics/codex-pets
 * v1 1536×1872 (8×9), v2 1536×2288 (8×11 + look rows).
 */

const COLS = 8;
const CELL_W = 192;
const CELL_H = 208;

/** @type {Record<string, { row: number, frames: number, ms: number }>} */
const ANIMS = {
  idle: { row: 0, frames: 6, ms: 160 },
  'running-right': { row: 1, frames: 8, ms: 120 },
  'running-left': { row: 2, frames: 8, ms: 120 },
  waving: { row: 3, frames: 4, ms: 140 },
  jumping: { row: 4, frames: 5, ms: 140 },
  failed: { row: 5, frames: 8, ms: 140 },
  waiting: { row: 6, frames: 6, ms: 150 },
  running: { row: 7, frames: 6, ms: 120 },
  review: { row: 8, frames: 6, ms: 150 },
};

/**
 * @param {string} sheetUrl
 * @param {{
 *   scale?: number,
 *   speed?: number,
 *   zIndex?: number,
 *   getAim?: () => { x: number, y: number } | null,
 *   onBusyChange?: (busy: boolean) => void,
 *   onDrop?: (pos: { x: number, y: number }) => void,
 * }} [opts]
 */
export function startCodexPet(sheetUrl, opts = {}) {
  const scale = opts.scale ?? 0.42;
  const speed = opts.speed ?? 1.55;
  const zIndex = opts.zIndex ?? 45;
  const displayW = Math.round(CELL_W * scale);
  const displayH = Math.round(CELL_H * scale);

  const el = document.createElement('div');
  el.id = 'webos-codex-pet';
  el.className = 'webos-codex-pet';
  el.title = 'перетащи · клик — помахать · двойной клик — прыжок';
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', 'Desktop pet');
  Object.assign(el.style, {
    position: 'fixed',
    width: `${displayW}px`,
    height: `${displayH}px`,
    left: '40px',
    top: '40px',
    zIndex: String(Math.max(zIndex, 80)),
    pointerEvents: 'auto',
    cursor: 'grab',
    touchAction: 'none',
    backgroundRepeat: 'no-repeat',
    backgroundSize: `${COLS * displayW}px auto`,
    imageRendering: 'auto',
    userSelect: 'none',
  });
  document.body.appendChild(el);

  let destroyed = false;
  let imgW = COLS * CELL_W;
  let imgH = 9 * CELL_H;
  let isV2 = false;
  let x = 80;
  let y = 120;
  let mouseX = x + displayW / 2;
  let mouseY = y + displayH / 2;
  let frame = 0;
  let frameAcc = 0;
  let lastTs = performance.now();
  /** @type {keyof typeof ANIMS | 'look'} */
  let state = 'idle';
  /** One-shot emote; blocks locomotion until done. */
  /** @type {keyof typeof ANIMS | null} */
  let emote = null;
  let emoteLoops = 0;
  let nextIdleEmoteAt = performance.now() + 4000 + Math.random() * 6000;
  let dragging = false;
  let dragDx = 0;
  let dragDy = 0;
  let dragMoved = false;
  let clickArmed = false;
  /** @type {number | null} */
  let raf = null;

  const img = new Image();
  img.decoding = 'async';
  const ready = new Promise((resolve, reject) => {
    img.onload = () => {
      imgW = img.naturalWidth || imgW;
      imgH = img.naturalHeight || imgH;
      isV2 = imgH >= CELL_H * 11 - 4;
      el.style.backgroundImage = `url("${sheetUrl}")`;
      el.style.backgroundSize = `${(imgW / CELL_W) * displayW}px ${(imgH / CELL_H) * displayH}px`;
      resolve();
    };
    img.onerror = () => reject(new Error(`codex sheet failed: ${sheetUrl}`));
  });
  img.src = sheetUrl;

  function setBusy(busy) {
    opts.onBusyChange?.(busy);
  }

  function playEmote(/** @type {keyof typeof ANIMS} */ name, loops = 1) {
    if (dragging) return;
    emote = name;
    emoteLoops = Math.max(1, loops);
    frame = 0;
    frameAcc = 0;
    state = name;
    setBusy(true);
  }

  function clearEmote() {
    emote = null;
    emoteLoops = 0;
    setBusy(false);
  }

  /**
   * V2 look: 16 directions, 0° = up, clockwise. Rows 9–10.
   * @param {number} deg
   */
  function paintLook(deg) {
    const idx = ((Math.round(deg / 22.5) % 16) + 16) % 16;
    const row = idx < 8 ? 9 : 10;
    const col = idx % 8;
    el.style.backgroundPosition = `-${col * displayW}px -${row * displayH}px`;
  }

  function paintAnim(name) {
    const def = ANIMS[name] || ANIMS.idle;
    const col = frame % def.frames;
    el.style.backgroundPosition = `-${col * displayW}px -${def.row * displayH}px`;
  }

  function clampPos() {
    x = Math.min(Math.max(0, x), window.innerWidth - displayW);
    y = Math.min(Math.max(0, y), window.innerHeight - displayH);
    el.style.left = `${Math.round(x)}px`;
    el.style.top = `${Math.round(y)}px`;
  }

  const onWinMove = (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  };
  window.addEventListener('pointermove', onWinMove, { passive: true });

  el.addEventListener('pointerdown', (e) => {
    if (e.button != null && e.button !== 0) return;
    dragging = true;
    dragMoved = false;
    clickArmed = true;
    dragDx = e.clientX - x;
    dragDy = e.clientY - y;
    el.style.cursor = 'grabbing';
    el.setPointerCapture?.(e.pointerId);
    clearEmote();
    setBusy(true);
    state = 'jumping';
    frame = 0;
    e.preventDefault();
    e.stopPropagation();
  });

  el.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const nx = e.clientX - dragDx;
    const ny = e.clientY - dragDy;
    if (Math.hypot(nx - x, ny - y) > 4) dragMoved = true;
    x = nx;
    y = ny;
    clampPos();
    state = 'jumping';
  });

  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    el.style.cursor = 'grab';
    try {
      if (e && 'pointerId' in e) el.releasePointerCapture?.(/** @type {PointerEvent} */ (e).pointerId);
    } catch {
      /* ignore */
    }
    clampPos();
    const feet = { x: x + displayW / 2, y: y + displayH * 0.85 };
    opts.onDrop?.(feet);

    if (!dragMoved && clickArmed) {
      playEmote('waving', 2);
    } else {
      playEmote('idle', 1);
      clearEmote();
      state = 'idle';
      setBusy(false);
    }
    clickArmed = false;
  }

  el.addEventListener('pointerup', endDrag);
  el.addEventListener('pointercancel', endDrag);
  el.addEventListener('dblclick', (e) => {
    e.preventDefault();
    e.stopPropagation();
    playEmote('jumping', 2);
  });
  el.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    playEmote(Math.random() > 0.5 ? 'review' : 'failed', 1);
  });

  function pickIdleEmote() {
    const roll = Math.random();
    if (roll < 0.28) playEmote('waving', 1);
    else if (roll < 0.48) playEmote('waiting', 3);
    else if (roll < 0.68) playEmote('review', 2);
    else if (roll < 0.82) playEmote('jumping', 1);
    else if (roll < 0.92) playEmote('running', 2);
    else playEmote('failed', 1);
  }

  function loop(ts) {
    if (destroyed) return;
    raf = requestAnimationFrame(loop);
    const dt = Math.min(48, ts - lastTs);
    lastTs = ts;
    frameAcc += dt;

    if (dragging) {
      paintAnim('jumping');
      const def = ANIMS.jumping;
      if (frameAcc >= def.ms) {
        frameAcc = 0;
        frame = (frame + 1) % def.frames;
      }
      return;
    }

    const aim = opts.getAim?.() || null;
    const hasAim = Boolean(aim && Number.isFinite(aim.x) && Number.isFinite(aim.y));
    const tx = hasAim ? /** @type {{ x: number, y: number }} */ (aim).x : x + displayW / 2;
    const ty = hasAim ? /** @type {{ x: number, y: number }} */ (aim).y : y + displayH * 0.85;
    const cx = x + displayW / 2;
    const cy = y + displayH * 0.85;
    const dx = tx - cx;
    const dy = ty - cy;
    const dist = Math.hypot(dx, dy);

    if (emote) {
      state = emote;
      const def = ANIMS[emote] || ANIMS.idle;
      if (frameAcc >= def.ms) {
        frameAcc = 0;
        frame += 1;
        if (frame >= def.frames) {
          frame = 0;
          emoteLoops -= 1;
          if (emoteLoops <= 0) {
            clearEmote();
            state = dist > 40 ? (dx >= 0 ? 'running-right' : 'running-left') : 'idle';
            nextIdleEmoteAt = performance.now() + 5000 + Math.random() * 9000;
          }
        }
      }
      paintAnim(/** @type {keyof typeof ANIMS} */ (state));
      return;
    }

    if (hasAim && dist > 36) {
      const step = Math.min(speed * (dt / 16.67), dist);
      x += (dx / dist) * step;
      y += (dy / dist) * step;
      state = dx >= 0 ? 'running-right' : 'running-left';
      // Trot variant when far
      if (dist > 220 && Math.random() < 0.002) state = 'running';
    } else if (hasAim && dist > 14) {
      x += dx * 0.1;
      y += dy * 0.1;
      state = 'waiting';
    } else {
      // Settled — look at cursor (v2) or idle / random emotes
      if (performance.now() >= nextIdleEmoteAt) {
        nextIdleEmoteAt = performance.now() + 7000 + Math.random() * 12000;
        pickIdleEmote();
      } else if (isV2) {
        const lx = mouseX - cx;
        const ly = mouseY - cy;
        const lookDist = Math.hypot(lx, ly);
        if (lookDist > 28) {
          // 0° up, clockwise; screen y grows down → invert
          let deg = (Math.atan2(lx, -ly) * 180) / Math.PI;
          if (deg < 0) deg += 360;
          state = 'look';
          clampPos();
          paintLook(deg);
          return;
        }
        state = 'idle';
      } else {
        state = 'idle';
      }
    }

    const animName = /** @type {keyof typeof ANIMS} */ (state === 'look' ? 'idle' : state);
    const def = ANIMS[animName] || ANIMS.idle;
    if (frameAcc >= def.ms) {
      frameAcc = 0;
      frame = (frame + 1) % def.frames;
    }
    clampPos();
    paintAnim(animName);
  }

  ready.then(() => {
    if (destroyed) return;
    paintAnim('idle');
    lastTs = performance.now();
    raf = requestAnimationFrame(loop);
  });

  return {
    ready,
    isBusy: () => dragging || Boolean(emote),
    destroy() {
      destroyed = true;
      if (raf != null) cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onWinMove);
      el.remove();
    },
  };
}
