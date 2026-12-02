import { APPS, launchApp } from './apps.js';
import { onBridgeMessage } from './bridge.js';
import { getState, subscribe, update } from './state.js';
import { applyTheme } from './themes.js';
import { focusWindow, isOpen, listOpen } from './windows.js';

let timerMs = 0;
let timerRunning = false;
/** @type {number | null} */
let timerRaf = null;
let timerStartedAt = 0;

export function bootDesktop() {
  applyTheme(getState().theme);
  applyBrightness(getState().brightness);
  renderDock();
  bindWidgets();
  tickClock();
  setInterval(tickClock, 1000);
  subscribe((s) => {
    applyTheme(s.theme);
    applyBrightness(s.brightness);
    syncControlPanel(s);
    const profileEl = document.getElementById('profile-chip');
    if (profileEl) profileEl.textContent = s.profile;
  });

  onBridgeMessage((msg) => {
    if (msg.type === 'ACHIEVEMENT') {
      toast(`ачивка · ${msg.title || msg.id}`);
    } else if (msg.type === 'POINTS') {
      toast(`+${msg.amount} очков`);
    }
  });

  document.addEventListener('webos:windows', () => renderDock());
}

function applyBrightness(value) {
  document.documentElement.style.setProperty('--brightness', String(value));
}

function renderDock() {
  const dock = document.getElementById('dock-apps');
  if (!dock) return;
  const open = new Set(listOpen().map((w) => w.id));
  dock.innerHTML = '';

  for (const app of APPS.filter((a) => a.dock)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `dock__btn${open.has(app.id) ? ' is-open' : ''}`;
    btn.title = app.title;
    btn.innerHTML = `<span>${app.icon}</span>`;
    btn.addEventListener('click', () => {
      if (isOpen(app.id)) {
        focusWindow(app.id); // also restores if minimized
        return;
      }
      launchApp(app.id);
    });
    dock.appendChild(btn);
  }
}

function bindWidgets() {
  document.getElementById('btn-play')?.addEventListener('click', () => {
    toast('плеер · демо (без трека)');
  });

  document.getElementById('btn-timer')?.addEventListener('click', toggleTimer);

  document.querySelectorAll('[data-launch]').forEach((el) => {
    el.addEventListener('dblclick', () => {
      const id = el.getAttribute('data-launch');
      if (id) launchApp(id);
    });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const id = el.getAttribute('data-launch');
        if (id) launchApp(id);
      }
    });
  });

  const wifi = document.getElementById('toggle-wifi');
  const bt = document.getElementById('toggle-bt');
  const vol = document.getElementById('slider-volume');
  const bri = document.getElementById('slider-brightness');

  wifi?.addEventListener('click', () => update({ wifi: !getState().wifi }));
  bt?.addEventListener('click', () => update({ bluetooth: !getState().bluetooth }));

  vol?.addEventListener('input', (e) => {
    const t = /** @type {HTMLInputElement} */ (e.target);
    update({ volume: Number(t.value) / 100 });
  });

  bri?.addEventListener('input', (e) => {
    const t = /** @type {HTMLInputElement} */ (e.target);
    update({ brightness: Number(t.value) / 100 });
  });

  syncControlPanel(getState());
}

/**
 * @param {ReturnType<typeof getState>} s
 */
function syncControlPanel(s) {
  document.getElementById('toggle-wifi')?.classList.toggle('is-on', s.wifi);
  document.getElementById('toggle-bt')?.classList.toggle('is-on', s.bluetooth);
  const vol = document.getElementById('slider-volume');
  const bri = document.getElementById('slider-brightness');
  if (vol instanceof HTMLInputElement && document.activeElement !== vol) {
    vol.value = String(Math.round(s.volume * 100));
  }
  if (bri instanceof HTMLInputElement && document.activeElement !== bri) {
    bri.value = String(Math.round(s.brightness * 100));
  }
}

function tickClock() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const time = document.getElementById('clock-time');
  const date = document.getElementById('clock-date');
  const dockTime = document.getElementById('dock-time');
  if (time) time.textContent = `${hh}:${mm}`;
  if (dockTime) dockTime.textContent = `${hh}:${mm}`;
  if (date) {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    date.textContent = `${now.getDate()} ${days[now.getDay()]}`;
  }
}

function toggleTimer() {
  const btn = document.getElementById('btn-timer');
  if (!timerRunning) {
    timerRunning = true;
    timerStartedAt = performance.now() - timerMs;
    if (btn) btn.textContent = 'pause';
    const loop = (t) => {
      if (!timerRunning) return;
      timerMs = t - timerStartedAt;
      paintTimer();
      timerRaf = requestAnimationFrame(loop);
    };
    timerRaf = requestAnimationFrame(loop);
  } else {
    timerRunning = false;
    if (timerRaf != null) cancelAnimationFrame(timerRaf);
    if (btn) btn.textContent = 'start';
  }
}

function paintTimer() {
  const el = document.getElementById('timer-readout');
  if (!el) return;
  const total = Math.floor(timerMs);
  const m = Math.floor(total / 60000);
  const s = Math.floor((total % 60000) / 1000);
  const cs = Math.floor((total % 1000) / 10);
  el.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

/**
 * @param {string} text
 */
export function toast(text) {
  const host = document.getElementById('toast-host');
  if (!host) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = text;
  host.appendChild(el);
  requestAnimationFrame(() => el.classList.add('is-in'));
  setTimeout(() => {
    el.classList.remove('is-in');
    el.classList.add('is-out');
    setTimeout(() => el.remove(), 280);
  }, 2600);
}
