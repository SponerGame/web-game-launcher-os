/** @typedef {{ id: string, title: string, genre: string, url: string }} Station */

/** @type {Station[]} */
export const STATIONS = [
  {
    id: 'lofi',
    title: 'CLIAMP Lofi',
    genre: 'lofi · chill',
    url: 'https://radio.cliamp.stream/lofi/stream',
  },
  {
    id: 'rock',
    title: 'SomaFM Indie Pop Rocks',
    genre: 'rock · indie',
    url: 'https://ice6.somafm.com/indiepop-128-mp3',
  },
  {
    id: 'jpop',
    title: 'J-Pop Powerplay',
    genre: 'j-pop',
    url: 'https://kathy.torontocast.com:3560/;',
  },
  {
    id: 'jrock',
    title: 'J-Rock Powerplay',
    genre: 'j-rock',
    url: 'https://kathy.torontocast.com:3340/stream',
  },
];

const audio = new Audio();
audio.preload = 'none';

let index = 0;
let playing = false;
/** Absolute user volume 0..1. Never derived from audio.volume. */
let volumeLevel = 0.75;
/** @type {number | null} */
let volumeGuard = null;
/** @type {Set<() => void>} */
const listeners = new Set();

function notify() {
  for (const fn of listeners) fn();
}

/**
 * UI 0..1 → HTMLMediaElement gain (perceptual / log-ish).
 * Linear amp feels “stuck” quiet until the top of the slider.
 * @param {number} ui
 */
function uiToGain(ui) {
  const x = Math.min(1, Math.max(0, ui));
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  // ~60 dB range: gain = 10^((x-1)*3) ≈ silent at 0, full at 1
  return 10 ** ((x - 1) * 3);
}

function applyVolume() {
  const next = uiToGain(volumeLevel);
  // Force absolute level; do not read audio.volume back into state.
  if (audio.muted) audio.muted = false;
  if (Math.abs(audio.volume - next) > 0.0005) {
    audio.volume = next;
  }
}

function stopVolumeGuard() {
  if (volumeGuard != null) {
    clearInterval(volumeGuard);
    volumeGuard = null;
  }
}

/** Re-assert volume for a while after src/play changes (browsers may reset it). */
function armVolumeGuard() {
  stopVolumeGuard();
  applyVolume();
  let ticks = 0;
  volumeGuard = window.setInterval(() => {
    applyVolume();
    ticks += 1;
    if (ticks >= 60) stopVolumeGuard();
  }, 50);
}

/**
 * @param {number} next
 */
function setIndex(next) {
  index = ((next % STATIONS.length) + STATIONS.length) % STATIONS.length;
  const station = STATIONS[index];
  const wasPlaying = playing;
  audio.pause();
  playing = false;
  audio.src = station.url;
  armVolumeGuard();
  notify();
  if (wasPlaying) {
    void play().catch(() => {
      playing = false;
      notify();
    });
  }
}

export function getRadio() {
  return {
    station: STATIONS[index],
    index,
    playing,
    volume: volumeLevel,
    elementVolume: audio.volume,
    stations: STATIONS,
  };
}

/**
 * @param {() => void} fn
 */
export function subscribeRadio(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export async function play() {
  if (!audio.src) audio.src = STATIONS[index].url;
  armVolumeGuard();
  await audio.play();
  applyVolume();
  playing = true;
  notify();
}

export function pause() {
  audio.pause();
  playing = false;
  notify();
}

export async function toggle() {
  if (playing) {
    pause();
    return;
  }
  await play();
}

export function nextStation() {
  setIndex(index + 1);
}

export function prevStation() {
  setIndex(index - 1);
}

/**
 * @param {number} value 0..1
 */
export function setRadioVolume(value) {
  const n = Number(value);
  // Reject non-finite; keep previous level instead of collapsing to 0.
  if (!Number.isFinite(n)) {
    applyVolume();
    return;
  }
  volumeLevel = Math.min(1, Math.max(0, n));
  applyVolume();
}

audio.addEventListener('loadstart', applyVolume);
audio.addEventListener('loadedmetadata', applyVolume);
audio.addEventListener('loadeddata', applyVolume);
audio.addEventListener('canplay', applyVolume);
audio.addEventListener('playing', () => {
  applyVolume();
  armVolumeGuard();
});

audio.addEventListener('play', () => {
  applyVolume();
  playing = true;
  notify();
});

audio.addEventListener('volumechange', () => {
  // If the browser resets volume on stream swap, push our level back.
  if (Math.abs(audio.volume - uiToGain(volumeLevel)) > 0.001) {
    applyVolume();
  }
});

audio.addEventListener('error', () => {
  playing = false;
  notify();
});

setIndex(0);
pause();
