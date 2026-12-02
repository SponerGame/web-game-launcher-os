const SOURCE = 'webos-game';
const HOST = 'webos-host';

const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('c'));
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');

let score = 0;
let best = Number(localStorage.getItem('webos-starskip-best') || 0);
let hostPoints = 0;
let paused = false;
let achieved = false;
let alive = true;
let spawnAcc = 0;

const keys = new Set();
const player = { x: 200, y: 0, w: 28, h: 22, vx: 0, vy: 0, onGround: false };
/** @type {{ x: number, y: number, r: number, vy: number, lit: boolean }[]} */
let stars = [];
/** @type {{ x: number, y: number, w: number, h: number }[]} */
let pads = [];

if (bestEl) bestEl.textContent = String(best);

function post(msg) {
  parent.postMessage({ source: SOURCE, ...msg }, '*');
}

function viewSize() {
  return { w: canvas.clientWidth, h: canvas.clientHeight };
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const { w, h } = viewSize();
  canvas.width = Math.max(1, Math.floor(w * dpr));
  canvas.height = Math.max(1, Math.floor(h * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  resetWorld(false);
}

function resetWorld(keepScore) {
  const { w, h } = viewSize();
  player.x = w * 0.5 - player.w * 0.5;
  player.y = h - 70;
  player.vx = 0;
  player.vy = 0;
  player.onGround = false;
  pads = [
    { x: 16, y: h - 36, w: w - 32, h: 18 },
    { x: w * 0.15, y: h * 0.62, w: w * 0.28, h: 14 },
    { x: w * 0.55, y: h * 0.42, w: w * 0.28, h: 14 },
  ];
  stars = [];
  spawnAcc = 0;
  alive = true;
  if (!keepScore) {
    score = 0;
    achieved = false;
    if (scoreEl) scoreEl.textContent = '0';
  }
}

function spawnStar() {
  const { w } = viewSize();
  stars.push({
    x: 24 + Math.random() * Math.max(8, w - 48),
    y: -20,
    r: 7 + Math.random() * 5,
    vy: 1.4 + Math.random() * 1.8,
    lit: Math.random() > 0.35,
  });
}

window.addEventListener('keydown', (e) => {
  keys.add(e.key);
  if (['ArrowLeft', 'ArrowRight', 'a', 'A', 'd', 'D', ' '].includes(e.key)) e.preventDefault();
  if (e.key === 'f' || e.key === 'F') {
    e.preventDefault();
    post({ type: 'TOGGLE_FULLSCREEN' });
  }
  if (e.key === 'p' || e.key === 'P') paused = !paused;
  if ((e.key === 'r' || e.key === 'R') && !alive) resetWorld(false);
  if ((e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') && player.onGround && alive) {
    player.vy = -9.2;
    player.onGround = false;
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.key));
window.addEventListener('resize', resize);
window.addEventListener('blur', () => keys.clear());

window.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.source !== HOST) return;
  if (data.type === 'HOST_STATE') {
    hostPoints = Number(data.points) || 0;
  }
  if (data.type === 'FOCUS' && data.focused === false) paused = true;
});

post({ type: 'READY' });
post({ type: 'REQUEST_STATE' });

function bumpScore(n) {
  score += n;
  if (scoreEl) scoreEl.textContent = String(score);
  post({ type: 'POINTS', amount: n });
  if (score > best) {
    best = score;
    localStorage.setItem('webos-starskip-best', String(best));
    if (bestEl) bestEl.textContent = String(best);
  }
  if (!achieved && score >= 12) {
    achieved = true;
    post({ type: 'ACHIEVEMENT', id: 'starskip-12', title: 'звёздный дождь' });
  }
}

function step() {
  if (paused || !alive) return;
  const { w, h } = viewSize();
  const left = keys.has('ArrowLeft') || keys.has('a') || keys.has('A');
  const right = keys.has('ArrowRight') || keys.has('d') || keys.has('D');
  player.vx = left ? -4.6 : right ? 4.6 : 0;
  player.vy += 0.38;
  player.x += player.vx;
  player.y += player.vy;
  player.x = Math.min(Math.max(0, player.x), w - player.w);

  player.onGround = false;
  for (const p of pads) {
    const withinX = player.x + player.w > p.x && player.x < p.x + p.w;
    const feet = player.y + player.h;
    if (withinX && player.vy >= 0 && feet >= p.y && feet <= p.y + p.h + 8 && player.y < p.y) {
      player.y = p.y - player.h;
      player.vy = 0;
      player.onGround = true;
    }
  }

  if (player.y > h + 40) {
    alive = false;
    return;
  }

  spawnAcc += 1;
  if (spawnAcc > 42) {
    spawnAcc = 0;
    spawnStar();
  }

  stars = stars.filter((s) => {
    s.y += s.vy;
    if (s.y - s.r > h) return false;
    const cx = player.x + player.w / 2;
    const cy = player.y + player.h / 2;
    if (Math.hypot(cx - s.x, cy - s.y) < s.r + 12) {
      if (s.lit) bumpScore(1);
      else {
        alive = false;
      }
      return false;
    }
    return true;
  });
}

function draw() {
  const { w, h } = viewSize();
  ctx.clearRect(0, 0, w, h);

  // soft sky dust
  ctx.fillStyle = 'rgba(180,210,255,0.12)';
  for (let i = 0; i < 18; i++) {
    const x = ((i * 97) % w) + (score % 7);
    const y = ((i * 53) % h) * 0.9;
    ctx.fillRect(x, y, 2, 2);
  }

  for (const p of pads) {
    ctx.fillStyle = '#2a3d5c';
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = '#6ea8ff55';
    ctx.fillRect(p.x, p.y, p.w, 3);
  }

  for (const s of stars) {
    ctx.beginPath();
    ctx.fillStyle = s.lit ? '#ffe08a' : '#ff6b8a';
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
    if (s.lit) {
      ctx.fillStyle = '#fff6c4';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = '#9ad0ff';
  ctx.fillRect(player.x, player.y, player.w, player.h);
  ctx.fillStyle = '#e8f4ff';
  ctx.fillRect(player.x + 6, player.y + 5, 6, 6);
  ctx.fillRect(player.x + 16, player.y + 5, 6, 6);

  if (paused) {
    ctx.fillStyle = 'rgba(8,12,20,0.45)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#dce9ff';
    ctx.font = '16px Segoe UI, sans-serif';
    ctx.fillText('пауза', w / 2 - 28, h / 2);
  }

  if (!alive) {
    ctx.fillStyle = 'rgba(8,12,20,0.55)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffd0dc';
    ctx.font = '15px Segoe UI, sans-serif';
    ctx.fillText('упс · R заново', w / 2 - 52, h / 2);
    ctx.fillStyle = '#a8bdd8';
    ctx.font = '12px Segoe UI, sans-serif';
    ctx.fillText(`собрано ${score} · OS очки ${hostPoints}`, w / 2 - 70, h / 2 + 22);
  }
}

function loop() {
  step();
  draw();
  requestAnimationFrame(loop);
}

resize();
requestAnimationFrame(loop);
