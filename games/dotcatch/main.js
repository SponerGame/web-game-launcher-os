const SOURCE = 'webos-game';
const HOST = 'webos-host';

/** @type {WebAssembly.Exports | null} */
let wasm = null;
let hostPoints = 0;
let score = 0;
let caught = 0;
let achieved = false;
let paused = false;

const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('c'));
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const wasmEl = document.getElementById('wasm');
const hintEl = document.querySelector('.hint');

const keys = new Set();
const player = { x: 200, y: 280, w: 56, h: 14, speed: 5 };
const dot = { x: 120, y: 20, w: 14, h: 14, speed: 3 };

function post(msg) {
  parent.postMessage({ source: SOURCE, ...msg }, '*');
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = Math.max(1, Math.floor(w * dpr));
  canvas.height = Math.max(1, Math.floor(h * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  player.y = h - 40;
  player.x = callSafe('move_player', player.x | 0, 0, 0, (w - player.w) | 0);
}

window.addEventListener('keydown', (e) => {
  keys.add(e.key);
  if (['ArrowLeft', 'ArrowRight', 'a', 'A', 'd', 'D', ' '].includes(e.key)) e.preventDefault();
  if (e.key === 'f' || e.key === 'F') {
    e.preventDefault();
    post({ type: 'TOGGLE_FULLSCREEN' });
  }
  if (e.key === 'p' || e.key === 'P' || e.key === ' ') {
    paused = !paused;
  }
  // Escape is left for the game / menus — exit browser FS with F again.
});
window.addEventListener('keyup', (e) => keys.delete(e.key));
window.addEventListener('resize', resize);
window.addEventListener('blur', () => {
  keys.clear();
});

window.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.source !== HOST) return;
  if (data.type === 'HOST_STATE') {
    hostPoints = Number(data.points) || 0;
    if (wasmEl) wasmEl.title = `профиль · ${data.profile || '?'} · очки OS ${hostPoints}`;
  }
  if (data.type === 'VISIBILITY') {
    paused = !data.visible || Boolean(data.minimized) || data.focused === false;
    if (!paused) resize();
  }
});

async function loadWasm() {
  const res = await fetch('./game.wasm');
  if (!res.ok) throw new Error('game.wasm ' + res.status);
  const { instance } = await WebAssembly.instantiateStreaming(res, {});
  wasm = instance.exports;
  if (wasmEl) wasmEl.textContent = 'ok';
}

function call(name, ...args) {
  if (!wasm || typeof wasm[name] !== 'function') {
    throw new Error('missing export ' + name);
  }
  return wasm[name](...args);
}

function callSafe(name, ...args) {
  try {
    return call(name, ...args);
  } catch {
    return args[0] ?? 0;
  }
}

function tick() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;

  if (!paused && wasm) {
    let dx = 0;
    if (keys.has('ArrowLeft') || keys.has('a') || keys.has('A')) dx -= player.speed;
    if (keys.has('ArrowRight') || keys.has('d') || keys.has('D')) dx += player.speed;

    player.x = call('move_player', player.x | 0, dx | 0, 0, (w - player.w) | 0);

    const packed = call('fall_dot', dot.y | 0, dot.speed | 0, (h + 20) | 0, 8) | 0;
    dot.y = packed >> 16;
    if (packed & 1) {
      dot.x = 20 + Math.floor(Math.random() * Math.max(20, w - 40));
    }

    const hit = call(
      'hit_test',
      player.x | 0,
      player.y | 0,
      player.w | 0,
      player.h | 0,
      dot.x | 0,
      dot.y | 0,
      dot.w | 0,
      dot.h | 0,
    );

    if (hit) {
      score = call('add_score', score | 0, 1) | 0;
      caught += 1;
      if (scoreEl) scoreEl.textContent = String(score);
      post({ type: 'POINTS', amount: 1 });
      dot.y = 8;
      dot.x = 20 + Math.floor(Math.random() * Math.max(20, w - 40));
      if (!achieved && caught >= 5) {
        achieved = true;
        post({ type: 'ACHIEVEMENT', id: 'dotcatch-5', title: 'Ловец точек' });
        post({ type: 'UNLOCK', id: 'dotcatch' });
      }
    }
  }

  draw(w, h);
  requestAnimationFrame(tick);
}

function draw(w, h) {
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(255, 122, 184, 0.9)';
  ctx.beginPath();
  ctx.arc(dot.x + dot.w / 2, dot.y + dot.h / 2, dot.w / 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f4e8ef';
  ctx.fillRect(player.x, player.y, player.w, player.h);
  ctx.fillStyle = '#ff4d8d';
  ctx.fillRect(player.x + 2, player.y + 2, player.w - 4, 4);

  if (paused) {
    ctx.fillStyle = 'rgba(10, 8, 14, 0.45)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffe6f0';
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('пауза', w / 2, h / 2);
  }
}

if (hintEl) {
  hintEl.textContent = '← → / A D · F полный экран (ещё раз — выход) · P пауза';
}

resize();
loadWasm()
  .then(() => {
    post({ type: 'READY' });
    requestAnimationFrame(tick);
  })
  .catch((err) => {
    console.error(err);
    if (wasmEl) wasmEl.textContent = 'fail';
    post({ type: 'READY' });
  });
