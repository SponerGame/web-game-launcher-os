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
let volumeLevel = 0.75;
/** @type {Set<() => void>} */
const listeners = new Set();

function notify() {
  for (const fn of listeners) fn();
}

function applyVolume() {
  audio.volume = volumeLevel;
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
  applyVolume();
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
  applyVolume();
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
  volumeLevel = Math.min(1, Math.max(0, Number(value) || 0));
  applyVolume();
}

// Some browsers reset element.volume after src / buffer changes.
audio.addEventListener('loadstart', applyVolume);
audio.addEventListener('loadedmetadata', applyVolume);
audio.addEventListener('playing', applyVolume);

audio.addEventListener('play', () => {
  applyVolume();
  playing = true;
  notify();
});

audio.addEventListener('error', () => {
  playing = false;
  notify();
});

setIndex(0);
pause();
