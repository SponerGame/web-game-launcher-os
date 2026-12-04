/**
 * Live weather via Open-Meteo (no API key) + optional geolocation / city.
 * https://open-meteo.com/
 */

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const CACHE_KEY = 'webos_weather_cache';
const CACHE_TTL_MS = 20 * 60 * 1000;

/**
 * @typedef {{
 *   temp: number,
 *   feels: number,
 *   code: number,
 *   isDay: boolean,
 *   humidity: number,
 *   wind: number,
 *   precip: number,
 *   clouds: number,
 *   place: string,
 *   at: number,
 *   lat: number,
 *   lon: number,
 * }} WeatherSnapshot
 */

/** @typedef {{ label: string, name: string, lat: number, lon: number, country?: string }} CityHint */

/** @type {WeatherSnapshot | null} */
let last = null;
/** @type {Promise<WeatherSnapshot> | null} */
let inflight = null;
let lastFxMood = '';

/**
 * WMO weather interpretation → short RU label + glyph.
 * @param {number} code
 * @param {boolean} isDay
 */
export function describeWeather(code, isDay = true) {
  const n = Number(code) || 0;
  if (n === 0) return { label: 'ясно', icon: isDay ? '☀' : '☾' };
  if (n === 1) return { label: 'малооблачно', icon: isDay ? '🌤' : '☁' };
  if (n === 2) return { label: 'облачно', icon: '⛅' };
  if (n === 3) return { label: 'пасмурно', icon: '☁' };
  if (n === 45 || n === 48) return { label: 'туман', icon: '🌫' };
  if (n >= 51 && n <= 57) return { label: 'морось', icon: '🌦' };
  if (n >= 61 && n <= 67) return { label: 'дождь', icon: '🌧' };
  if (n >= 71 && n <= 77) return { label: 'снег', icon: '❄' };
  if (n >= 80 && n <= 82) return { label: 'ливень', icon: '🌧' };
  if (n >= 85 && n <= 86) return { label: 'снег', icon: '❄' };
  if (n >= 95 && n <= 99) return { label: 'гроза', icon: '⛈' };
  return { label: 'погода', icon: '☁' };
}

/**
 * Desktop FX mood from snapshot.
 * @param {WeatherSnapshot} snap
 * @returns {'clear'|'partly'|'clouds'|'fog'|'rain'|'snow'|'storm'|'clear-night'|'clouds-night'}
 */
export function weatherMood(snap) {
  const code = Number(snap.code) || 0;
  if (code >= 95) return 'storm';
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return 'snow';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if (code === 45 || code === 48) return 'fog';
  if (!snap.isDay) return code <= 1 ? 'clear-night' : 'clouds-night';
  if (code === 0) return 'clear';
  if (code <= 2) return 'partly';
  return 'clouds';
}

/**
 * @returns {WeatherSnapshot | null}
 */
export function getLastWeather() {
  return last;
}

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || !Number.isFinite(data.at)) return null;
    if (Date.now() - data.at > CACHE_TTL_MS) return null;
    // Drop pre-meta snapshots (no feels/humidity/wind).
    if (!Number.isFinite(data.feels) || !Number.isFinite(data.humidity) || !Number.isFinite(data.wind)) {
      localStorage.removeItem(CACHE_KEY);
      return null;
    }
    return /** @type {WeatherSnapshot} */ (data);
  } catch {
    return null;
  }
}

/** @param {WeatherSnapshot} snap */
function writeCache(snap) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(snap));
  } catch {
    /* ignore quota */
  }
}

/**
 * City autocomplete (Open-Meteo geocoding).
 * @param {string} query
 * @returns {Promise<CityHint[]>}
 */
export async function searchCities(query) {
  const q = String(query || '').trim();
  if (q.length < 2) return [];
  const url = `${GEOCODE_URL}?name=${encodeURIComponent(q)}&count=7&language=ru&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('geocode ' + res.status);
  const data = await res.json();
  const rows = Array.isArray(data?.results) ? data.results : [];
  return rows.map((hit) => {
    const name = String(hit.name || '');
    const label = [hit.name, hit.admin1, hit.country_code].filter(Boolean).join(', ');
    return {
      label,
      name,
      lat: Number(hit.latitude),
      lon: Number(hit.longitude),
      country: hit.country_code,
    };
  });
}

/**
 * @param {string} city
 * @returns {Promise<CityHint>}
 */
async function geocodeCity(city) {
  const hits = await searchCities(city);
  if (!hits.length) throw new Error('город не найден');
  return hits[0];
}

/**
 * @returns {Promise<{ name: string, lat: number, lon: number }>}
 */
function locateDevice() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('геолокация недоступна'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          name: 'рядом',
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        });
      },
      () => reject(new Error('гео недоступно')),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 10 * 60 * 1000 },
    );
  });
}

/**
 * @param {number} lat
 * @param {number} lon
 */
async function reverseLabel(lat, lon) {
  try {
    const url =
      `https://api.bigdatacloud.net/data/reverse-geocode-client` +
      `?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&localityLanguage=ru`;
    const res = await fetch(url);
    if (!res.ok) return 'рядом';
    const data = await res.json();
    return data.city || data.locality || data.principalSubdivision || 'рядом';
  } catch {
    return 'рядом';
  }
}

/**
 * @param {number} lat
 * @param {number} lon
 * @param {string} placeLabel
 */
async function fetchForecast(lat, lon, placeLabel) {
  const url =
    `${FORECAST_URL}?latitude=${encodeURIComponent(lat)}` +
    `&longitude=${encodeURIComponent(lon)}` +
    `&current=temperature_2m,apparent_temperature,weather_code,is_day,relative_humidity_2m,wind_speed_10m,precipitation,cloud_cover` +
    `&timezone=auto`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('сеть · forecast ' + res.status);
  const data = await res.json();
  const cur = data.current;
  if (!cur) throw new Error('пустой ответ API');
  /** @type {WeatherSnapshot} */
  const snap = {
    temp: Math.round(Number(cur.temperature_2m)),
    feels: Math.round(Number(cur.apparent_temperature)),
    code: Number(cur.weather_code) || 0,
    isDay: Boolean(cur.is_day),
    humidity: Math.round(Number(cur.relative_humidity_2m) || 0),
    wind: Math.round(Number(cur.wind_speed_10m) || 0),
    precip: Number(cur.precipitation) || 0,
    clouds: Math.round(Number(cur.cloud_cover) || 0),
    place: placeLabel || data.timezone || 'место',
    at: Date.now(),
    lat,
    lon,
  };
  last = snap;
  writeCache(snap);
  return snap;
}

/**
 * @param {{ mode?: string, city?: string, force?: boolean }} prefs
 * @returns {Promise<WeatherSnapshot>}
 */
export async function refreshWeather(prefs = {}) {
  const mode = prefs.mode === 'city' ? 'city' : 'geo';
  const city = String(prefs.city || '').trim();
  const force = Boolean(prefs.force);

  if (last && (!Number.isFinite(last.feels) || !Number.isFinite(last.humidity) || !Number.isFinite(last.wind))) {
    last = null;
  }

  if (!force) {
    const cached = last || readCache();
    if (cached) {
      last = cached;
      return cached;
    }
  }

  if (inflight) return inflight;

  inflight = (async () => {
    try {
      if (mode === 'city') {
        if (!city) throw new Error('укажи город');
        const place = await geocodeCity(city);
        return await fetchForecast(place.lat, place.lon, place.label || place.name);
      }
      try {
        const place = await locateDevice();
        const name = await reverseLabel(place.lat, place.lon);
        return await fetchForecast(place.lat, place.lon, name);
      } catch (geoErr) {
        if (city) {
          const place = await geocodeCity(city);
          return await fetchForecast(place.lat, place.lon, place.label || place.name);
        }
        throw geoErr instanceof Error ? geoErr : new Error('гео недоступно');
      }
    } finally {
      inflight = null;
    }
  })();

  return inflight;
}

/**
 * Toggle CSS weather atmosphere on the wallpaper.
 * @param {WeatherSnapshot | null} snap
 * @param {boolean} enabled
 */
export function applyWeatherFx(snap, enabled) {
  const wall = document.querySelector('.wallpaper');
  const layer = document.querySelector('.weather-fx');
  const on = Boolean(enabled && snap);
  document.documentElement.classList.toggle('weather-fx-on', on);
  if (!(wall instanceof HTMLElement)) return;

  if (!on || !snap) {
    wall.removeAttribute('data-wx');
    wall.style.removeProperty('--wx-wind');
    wall.style.removeProperty('--wx-clouds');
    wall.style.removeProperty('--wx-precip');
    if (layer) layer.innerHTML = '';
    lastFxMood = '';
    return;
  }

  const mood = weatherMood(snap);
  wall.dataset.wx = mood;
  wall.style.setProperty('--wx-wind', String(Math.min(1, snap.wind / 45)));
  wall.style.setProperty('--wx-clouds', String(Math.min(1, snap.clouds / 100)));
  wall.style.setProperty('--wx-precip', String(Math.min(1, snap.precip / 4 + (mood === 'rain' || mood === 'storm' ? 0.35 : 0))));

  if (!(layer instanceof HTMLElement)) return;
  if (mood === lastFxMood && layer.childElementCount) return;
  lastFxMood = mood;
  layer.innerHTML = '';

  if (mood === 'rain' || mood === 'storm') {
    for (let i = 0; i < 18; i++) {
      const d = document.createElement('span');
      d.className = 'wx-drop';
      d.style.left = `${Math.random() * 100}%`;
      d.style.animationDelay = `${Math.random() * 1.2}s`;
      d.style.animationDuration = `${0.55 + Math.random() * 0.55}s`;
      d.style.opacity = String(0.25 + Math.random() * 0.55);
      layer.appendChild(d);
    }
  }
  if (mood === 'snow') {
    for (let i = 0; i < 22; i++) {
      const f = document.createElement('span');
      f.className = 'wx-flake';
      f.style.left = `${Math.random() * 100}%`;
      f.style.animationDelay = `${Math.random() * 5}s`;
      f.style.animationDuration = `${6 + Math.random() * 7}s`;
      f.style.width = f.style.height = `${3 + Math.random() * 5}px`;
      layer.appendChild(f);
    }
  }
  if (mood === 'storm') {
    const flash = document.createElement('span');
    flash.className = 'wx-flash';
    layer.appendChild(flash);
  }
}

/**
 * Paint the desktop weather pill.
 * @param {WeatherSnapshot | null} snap
 * @param {{ status?: 'loading' | 'empty', error?: string }} [opts]
 */
export function paintWeatherWidget(snap, opts = {}) {
  const root = document.querySelector('[data-widget="weather"]');
  if (!(root instanceof HTMLElement)) return;
  const icon = root.querySelector('.pill__icon');
  const temp = root.querySelector('#weather-temp');
  const label = root.querySelector('#weather-label');
  const place = root.querySelector('#weather-place');
  const meta = root.querySelector('#weather-meta');

  root.classList.remove('is-weather-loading', 'is-weather-empty');

  if (opts.status === 'loading' || (!snap && !opts.error && opts.status !== 'empty')) {
    root.classList.add('is-weather-loading');
    if (icon) icon.textContent = '…';
    if (temp) temp.textContent = '—°';
    if (label) label.textContent = 'загрузка…';
    if (place) place.textContent = '';
    if (meta) meta.textContent = '';
    root.title = 'загрузка погоды';
    return;
  }

  if (opts.error || opts.status === 'empty' || !snap) {
    root.classList.add('is-weather-empty');
    if (icon) icon.textContent = '∅';
    if (temp) temp.textContent = '—°';
    if (label) label.textContent = 'нет данных';
    if (place) place.textContent = opts.error || 'проверь сеть / место';
    if (meta) meta.textContent = '';
    root.title = opts.error ? `нет данных · ${opts.error}` : 'нет данных';
    return;
  }

  const desc = describeWeather(snap.code, snap.isDay);
  const feels = Number.isFinite(snap.feels) ? snap.feels : snap.temp;
  const humidity = Number.isFinite(snap.humidity) ? snap.humidity : null;
  const wind = Number.isFinite(snap.wind) ? snap.wind : null;
  const clouds = Number.isFinite(snap.clouds) ? snap.clouds : null;
  const precip = Number.isFinite(snap.precip) ? snap.precip : 0;

  if (icon) icon.textContent = desc.icon;
  if (temp) temp.textContent = `${snap.temp}°`;
  if (label) label.textContent = desc.label;
  if (place) place.textContent = snap.place;
  if (meta) {
    const bits = [`ощущ. ${feels}°`];
    if (humidity != null) bits.push(`💧${humidity}%`);
    if (wind != null) bits.push(`🌬${wind}`);
    meta.textContent = bits.join(' · ');
  }
  root.title = [
    snap.place,
    desc.label,
    `${snap.temp}° (ощущ. ${feels}°)`,
    humidity != null ? `влажность ${humidity}%` : null,
    wind != null ? `ветер ${wind} км/ч` : null,
    precip > 0 ? `осадки ${precip} мм` : null,
    clouds != null ? `облачность ${clouds}%` : null,
    'Open-Meteo',
  ]
    .filter(Boolean)
    .join(' · ');
}
