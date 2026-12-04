import { APPS, launchApp } from './apps.js';
import { onBridgeMessage } from './bridge.js';
import {
  getRadio,
  nextStation,
  pause,
  prevStation,
  setRadioVolume,
  subscribeRadio,
  toggle,
} from './radio.js';
import { applyPets, setPetsHidden } from './pets.js';
import { applyRadii } from './radii.js';
import { getState, subscribe, update } from './state.js';
import { applyTheme } from './themes.js';
import { formatClock } from './time.js';
import {
  applyWidgets,
  defaultLayout,
  enableWidgetDrag,
  ensureWidgetGrips,
} from './widgets.js';
import { createSlider } from './slider.js';
import { applyWeatherFx, paintWeatherWidget, refreshWeather } from './weather.js';
import { focusWindow, isMinimized, isOpen, listOpen, minimizeWindow } from './windows.js';

function hasVisibleGame() {
  return Boolean(document.querySelector('.os-window[data-game="1"]:not(.is-minimized)'));
}

let timerMs = 0;
let timerRunning = false;
/** @type {number | null} */
let timerRaf = null;
let timerStartedAt = 0;
let lastPetKey = '';
let lastWeatherKey = '';
/** @type {ReturnType<typeof createSlider> | null} */
let volumeSlider = null;
/** @type {ReturnType<typeof createSlider> | null} */
let brightnessSlider = null;

export function bootDesktop() {
  const initial = getState();
  applyTheme(initial.theme);
  applyRadii(initial.radius);
  ensureWidgetGrips();
  applyWidgets(initial.widgets, initial.layout);
  syncWidgetEditMode(initial.widgetEdit);
  applyBrightness(initial.brightness);
  setRadioVolume(initial.volume);
  syncPets(initial);
  renderDock();
  bindWidgets();
  bindRadio();
  bindWeather();
  enableWidgetDrag({
    getLayout: () => getState().layout || defaultLayout(),
    getVisibility: () => getState().widgets,
    isEditing: () => getState().widgetEdit,
    onCommit: (layout) => update({ layout }),
  });
  tickClock();
  setInterval(tickClock, 1000);
  void syncWeather(initial, false);
  setInterval(() => void syncWeather(getState(), true), 20 * 60 * 1000);
  subscribe((s) => {
    applyTheme(s.theme);
    applyRadii(s.radius);
    applyWidgets(s.widgets, s.layout);
    syncWidgetEditMode(s.widgetEdit);
    applyBrightness(s.brightness);
    setRadioVolume(s.volume);
    syncPets(s);
    syncControlPanel(s);
    const profileEl = document.getElementById('profile-chip');
    if (profileEl) profileEl.textContent = s.profile;
    const wKey = `${s.weatherMode}|${s.weatherCity}|${s.weatherFx}|${s.widgets.weather !== false}`;
    if (wKey !== lastWeatherKey) {
      lastWeatherKey = wKey;
      void syncWeather(s, true);
    }
  });

  onBridgeMessage((msg) => {
    if (msg.type === 'ACHIEVEMENT') {
      toast(`ачивка · ${msg.title || msg.id}`);
    } else if (msg.type === 'POINTS') {
      toast(`+${msg.amount} очков`);
    }
  });

  document.addEventListener('webos:windows', () => {
    renderDock();
    setPetsHidden(hasVisibleGame());
  });
  setPetsHidden(hasVisibleGame());
}

/**
 * @param {string} id
 */
function toggleApp(id) {
  if (!isOpen(id)) {
    launchApp(id);
    return;
  }
  if (isMinimized(id)) {
    focusWindow(id);
    return;
  }
  minimizeWindow(id);
}

function applyBrightness(value) {
  const n = Number(value);
  const safe = Number.isFinite(n) ? Math.min(1, Math.max(0.4, n)) : 1;
  document.documentElement.style.setProperty('--brightness', String(safe));
}

/**
 * @param {boolean} on
 */
function syncWidgetEditMode(on) {
  const stage = document.querySelector('.stage');
  if (stage instanceof HTMLElement) {
    stage.classList.toggle('is-widget-edit', Boolean(on));
  }
  const s = getState();
  applyWidgets(s.widgets, s.layout || defaultLayout());
}

/**
 * @param {ReturnType<typeof getState>} s
 */
function syncPets(s) {
  const key = `${s.petEngine}|${s.petPixel}`;
  if (key === lastPetKey) return;
  lastPetKey = key;
  void applyPets({
    petEngine: s.petEngine,
    petPixel: s.petPixel,
  }).catch((err) => {
    console.error(err);
    toast('питомец · не удалось загрузить');
  });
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
    btn.addEventListener('click', () => toggleApp(app.id));
    dock.appendChild(btn);
  }
}

function bindWidgets() {
  document.getElementById('btn-timer')?.addEventListener('click', toggleTimer);

  document.querySelectorAll('[data-launch]').forEach((el) => {
    el.addEventListener('click', () => {
      const id = el.getAttribute('data-launch');
      if (id) toggleApp(id);
    });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const id = el.getAttribute('data-launch');
        if (id) toggleApp(id);
      }
    });
  });

  const volHost = document.getElementById('slider-volume');
  const briHost = document.getElementById('slider-brightness');
  const s0 = getState();

  if (volHost instanceof HTMLElement) {
    volumeSlider?.destroy();
    volumeSlider = createSlider(volHost, {
      min: 0,
      max: 100,
      value: Math.round(s0.volume * 100),
      onInput: (v) => update({ volume: v / 100 }),
    });
  }
  if (briHost instanceof HTMLElement) {
    brightnessSlider?.destroy();
    brightnessSlider = createSlider(briHost, {
      min: 40,
      max: 100,
      value: Math.round(s0.brightness * 100),
      onInput: (v) => update({ brightness: v / 100 }),
    });
  }

  syncControlPanel(getState());
}

function bindRadio() {
  const playBtn = document.getElementById('btn-play');
  const prevBtn = document.getElementById('btn-prev');
  const nextBtn = document.getElementById('btn-next');

  playBtn?.addEventListener('click', () => {
    void toggle().catch(() => {
      toast('радио · не удалось запустить поток');
      pause();
      paintRadio();
    });
  });
  prevBtn?.addEventListener('click', () => prevStation());
  nextBtn?.addEventListener('click', () => nextStation());

  subscribeRadio(paintRadio);
  paintRadio();
}

function bindWeather() {
  const pill = document.querySelector('[data-widget="weather"]');
  pill?.addEventListener('click', () => {
    if (getState().widgetEdit) return;
    void syncWeather(getState(), true);
  });
}

/**
 * @param {ReturnType<typeof getState>} s
 * @param {boolean} force
 */
async function syncWeather(s, force) {
  lastWeatherKey = `${s.weatherMode}|${s.weatherCity}|${s.weatherFx}|${s.widgets.weather !== false}`;
  if (s.widgets.weather === false) {
    applyWeatherFx(null, false);
    return;
  }
  paintWeatherWidget(null, { status: 'loading' });
  try {
    const snap = await refreshWeather({
      mode: s.weatherMode,
      city: s.weatherCity,
      force,
    });
    paintWeatherWidget(snap);
    applyWeatherFx(snap, s.weatherFx !== false);
  } catch (err) {
    console.error(err);
    const msg = err instanceof Error && err.message ? err.message : 'проверь сеть / место';
    paintWeatherWidget(null, { status: 'empty', error: msg });
    applyWeatherFx(null, false);
  }
}

function paintRadio() {
  const { station, playing } = getRadio();
  const title = document.getElementById('radio-title');
  const genre = document.getElementById('radio-genre');
  const playBtn = document.getElementById('btn-play');
  const art = document.querySelector('.media__art');
  if (title) title.textContent = station.title;
  if (genre) genre.textContent = station.genre;
  if (playBtn) playBtn.textContent = playing ? '❚❚' : '▸';
  if (art instanceof HTMLElement) art.classList.toggle('is-playing', playing);
}

/**
 * @param {ReturnType<typeof getState>} s
 */
function syncControlPanel(s) {
  volumeSlider?.setValue(Math.round(s.volume * 100));
  brightnessSlider?.setValue(Math.round(s.brightness * 100));
}

function tickClock() {
  const { time, date, offset, label } = formatClock(new Date(), getState().timezone);
  const timeEl = document.getElementById('clock-time');
  const dateEl = document.getElementById('clock-date');
  const tzEl = document.getElementById('clock-tz');
  const dockTime = document.getElementById('dock-time');
  if (timeEl) timeEl.textContent = time;
  if (dateEl) dateEl.textContent = date;
  if (tzEl) tzEl.textContent = offset;
  if (dockTime) {
    dockTime.textContent = `${time} ${offset}`;
    dockTime.title = label === 'local' ? `local · ${offset}` : `${label} · ${offset}`;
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
