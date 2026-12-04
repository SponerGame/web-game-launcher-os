import {
  createProfile,
  deleteProfile,
  getState,
  listTimezones,
  renameProfile,
  setWidgetEdit,
  subscribe,
  switchProfile,
  update,
} from './state.js';
import { CODEX_PETS, ONEKO_SKINS, PET_ENGINES } from './pets.js';
import { THEMES } from './themes.js';
import { defaultLayout, WIDGETS } from './widgets.js';
import { createGameBoot } from './game-boot.js';
import { focusWindow, isOpen, loadGameFrame, openWindow } from './windows.js';

/**
 * @typedef {{
 *   id: string,
 *   title: string,
 *   icon: string,
 *   dock?: boolean,
 *   kind: 'native' | 'game',
 *   src?: string,
 *   width?: number,
 *   height?: number,
 *   open: () => void,
 * }} AppDef
 */

/** @type {AppDef[]} */
export const APPS = [
  {
    id: 'settings',
    title: 'Настройки',
    icon: '⚙',
    dock: true,
    kind: 'native',
    width: 420,
    height: 780,
    open: () =>
      openWindow({
        id: 'settings',
        title: 'Настройки',
        width: 460,
        height: 780,
        body: buildSettings(),
      }),
  },
  {
    id: 'notes',
    title: 'Заметки',
    icon: '✎',
    dock: true,
    kind: 'native',
    width: 400,
    height: 420,
    open: () =>
      openWindow({
        id: 'notes',
        title: 'Заметки',
        width: 400,
        height: 420,
        body: buildNotes(),
      }),
  },
  {
    id: 'trophies',
    title: 'Ачивки',
    icon: '★',
    dock: true,
    kind: 'native',
    width: 380,
    height: 420,
    open: () =>
      openWindow({
        id: 'trophies',
        title: 'Ачивки',
        width: 380,
        height: 420,
        body: buildTrophies(),
      }),
  },
  {
    id: 'games-folder',
    title: 'Игры',
    icon: '▶',
    dock: true,
    kind: 'native',
    width: 360,
    height: 280,
    open: () =>
      openWindow({
        id: 'games-folder',
        title: 'Игры',
        width: 360,
        height: 280,
        body: buildGamesFolder(),
      }),
  },
];

/** @param {string} id */
export function launchApp(id) {
  const app = APPS.find((a) => a.id === id);
  if (!app) return;
  app.open();
}

function buildSettings() {
  const root = document.createElement('div');
  root.className = 'app-pane';

  const render = () => {
    const s = getState();
    root.innerHTML = `
      <div class="field">
        <span>Профиль</span>
        <select class="field__input" id="profile-select">
          ${s.profiles
            .map(
              (name) =>
                `<option value="${escapeAttr(name)}"${name === s.profile ? ' selected' : ''}>${escapeHtml(name)}</option>`,
            )
            .join('')}
        </select>
        <div class="profile-actions">
          <input class="field__input" id="profile-name" maxlength="24" value="${escapeAttr(s.profile)}" />
          <button type="button" class="profile-btn" id="profile-rename">переименовать</button>
          <button type="button" class="profile-btn profile-btn--icon is-accent" id="profile-create" title="Создать" aria-label="Создать">+</button>
          <button type="button" class="profile-btn profile-btn--icon" id="profile-delete" title="Удалить" aria-label="Удалить" ${s.profiles.length <= 1 ? 'disabled' : ''}>×</button>
        </div>
      </div>

      <label class="field">
        <span>Часовой пояс</span>
        <select class="field__input" id="set-timezone">
          ${timezoneOptions(s.timezone)}
        </select>
      </label>

      <div class="field">
        <span>Цветовой профиль</span>
        <div class="theme-grid" id="theme-grid"></div>
      </div>

      <label class="field">
        <span>Скругление <em id="radius-label">${s.radius}</em></span>
        <input class="field__range" id="set-radius" type="range" min="0" max="100" value="${s.radius}" />
      </label>

      <div class="field">
        <span>Виджеты</span>
        <div class="toggle-grid" id="widget-grid"></div>
        <label class="widget-toggle${s.widgetEdit ? ' is-on' : ''}" style="margin-top:8px">
          <input type="checkbox" id="widget-edit" ${s.widgetEdit ? 'checked' : ''} />
          <span>Режим раскладки</span>
        </label>
        <button type="button" class="profile-btn" id="layout-reset" style="margin-top:8px;width:100%">сбросить раскладку</button>
        <p class="app-hint">«Режим раскладки»: пунктирные ячейки — свободные места. Соседи сами не сдвигаются.</p>
      </div>

      <div class="field">
        <span>Питомец</span>
        <select class="field__input" id="pet-engine">
          ${PET_ENGINES.map(
            (e) =>
              `<option value="${escapeAttr(e.id)}"${s.petEngine === e.id ? ' selected' : ''}>${escapeHtml(e.label)}</option>`,
          ).join('')}
        </select>
        <label class="field" style="margin-top:8px" id="pet-oneko-wrap" ${s.petEngine === 'oneko' ? '' : 'hidden'}>
          <span>Скин oneko</span>
          <select class="field__input" id="pet-oneko-skin">
            ${ONEKO_SKINS.map(
              (p) =>
                `<option value="${escapeAttr(p.id)}"${s.petPixel === p.id ? ' selected' : ''}>${escapeHtml(p.label)}</option>`,
            ).join('')}
          </select>
        </label>
        <label class="field" style="margin-top:8px" id="pet-codex-wrap" ${s.petEngine === 'codex' ? '' : 'hidden'}>
          <span>Codex pet</span>
          <select class="field__input" id="pet-codex-skin">
            ${CODEX_PETS.map(
              (p) =>
                `<option value="${escapeAttr(p.id)}"${s.petPixel === p.id ? ' selected' : ''}>${escapeHtml(p.label)} · ${escapeHtml(p.license)}</option>`,
            ).join('')}
          </select>
        </label>
        <p class="app-hint">По умолчанию выкл. Codex: drag, клик — машет, dblclick — прыжок, ПКМ — эмоция; idle умеет wait / review / wave / jump. oneko тоже можно таскать. Прячется в игре.</p>
      </div>

      <label class="field">
        <span>Громкость <em id="vol-label">${Math.round(s.volume * 100)}%</em></span>
        <input class="field__range" id="set-volume" type="range" min="0" max="100" value="${Math.round(s.volume * 100)}" />
      </label>

      <label class="field">
        <span>Яркость <em id="bri-label">${Math.round(s.brightness * 100)}%</em></span>
        <input class="field__range" id="set-brightness" type="range" min="40" max="100" value="${Math.round(s.brightness * 100)}" />
      </label>

      <p class="app-hint">Тема, виджеты, питомец, громкость, скругление и часовой пояс хранятся в активном профиле.</p>
    `;

    const grid = root.querySelector('#theme-grid');
    if (grid) {
      for (const theme of Object.values(THEMES)) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `theme-swatch${s.theme === theme.id ? ' is-active' : ''}`;
        btn.dataset.themeId = theme.id;
        const p = theme.preview;
        btn.innerHTML = `
          <div class="theme-swatch__preview" aria-hidden="true">
            <span style="background:${p.wall}"></span>
            <span style="background:${p.surface}"></span>
            <span style="background:${p.text}"></span>
            <span style="background:${p.accent}"></span>
          </div>
          <strong>${escapeHtml(theme.label)}</strong>
          <span>${escapeHtml(theme.hint)}</span>
        `;
        btn.addEventListener('click', () => update({ theme: theme.id }));
        grid.appendChild(btn);
      }
    }

    const widgetGrid = root.querySelector('#widget-grid');
    if (widgetGrid) {
      for (const widget of WIDGETS) {
        const label = document.createElement('label');
        label.className = `widget-toggle${s.widgets[widget.id] !== false ? ' is-on' : ''}`;
        label.innerHTML = `
          <input type="checkbox" data-widget-id="${widget.id}" ${s.widgets[widget.id] !== false ? 'checked' : ''} />
          <span>${escapeHtml(widget.label)}</span>
        `;
        label.querySelector('input')?.addEventListener('change', (e) => {
          const input = /** @type {HTMLInputElement} */ (e.target);
          update({
            widgets: {
              ...getState().widgets,
              [widget.id]: input.checked,
            },
          });
        });
        widgetGrid.appendChild(label);
      }
    }

    root.querySelector('#profile-select')?.addEventListener('change', (e) => {
      const t = /** @type {HTMLSelectElement} */ (e.target);
      switchProfile(t.value);
    });

    root.querySelector('#profile-rename')?.addEventListener('click', () => {
      const input = /** @type {HTMLInputElement | null} */ (root.querySelector('#profile-name'));
      if (!input) return;
      renameProfile(input.value);
    });

    root.querySelector('#profile-create')?.addEventListener('click', () => {
      const input = /** @type {HTMLInputElement | null} */ (root.querySelector('#profile-name'));
      const name = (input?.value || '').trim() || `профиль ${getState().profiles.length + 1}`;
      createProfile(name);
    });

    root.querySelector('#profile-delete')?.addEventListener('click', () => {
      deleteProfile(getState().profile);
    });

    root.querySelector('#set-timezone')?.addEventListener('change', (e) => {
      const t = /** @type {HTMLSelectElement} */ (e.target);
      update({ timezone: t.value });
    });

    root.querySelector('#widget-edit')?.addEventListener('change', (e) => {
      const input = /** @type {HTMLInputElement} */ (e.target);
      setWidgetEdit(input.checked);
    });

    root.querySelector('#layout-reset')?.addEventListener('click', () => {
      update({ layout: defaultLayout() });
    });

    const syncPetWraps = (engine) => {
      const onekoWrap = root.querySelector('#pet-oneko-wrap');
      const codexWrap = root.querySelector('#pet-codex-wrap');
      if (onekoWrap instanceof HTMLElement) onekoWrap.hidden = engine !== 'oneko';
      if (codexWrap instanceof HTMLElement) codexWrap.hidden = engine !== 'codex';
    };
    root.querySelector('#pet-engine')?.addEventListener('change', (e) => {
      const t = /** @type {HTMLSelectElement} */ (e.target);
      const engine = t.value;
      const fallback =
        engine === 'codex' ? CODEX_PETS[0].id : engine === 'oneko' ? ONEKO_SKINS[0].id : getState().petPixel;
      update({ petEngine: engine, petPixel: fallback });
      syncPetWraps(engine);
    });
    root.querySelector('#pet-oneko-skin')?.addEventListener('change', (e) => {
      const t = /** @type {HTMLSelectElement} */ (e.target);
      update({ petPixel: t.value });
    });
    root.querySelector('#pet-codex-skin')?.addEventListener('change', (e) => {
      const t = /** @type {HTMLSelectElement} */ (e.target);
      update({ petPixel: t.value });
    });

    root.querySelector('#set-radius')?.addEventListener('input', (e) => {
      const t = /** @type {HTMLInputElement} */ (e.target);
      update({ radius: Number(t.value) });
      const label = root.querySelector('#radius-label');
      if (label) label.textContent = t.value;
    });

    root.querySelector('#set-volume')?.addEventListener('input', (e) => {
      const t = /** @type {HTMLInputElement} */ (e.target);
      update({ volume: Number(t.value) / 100 });
      const label = root.querySelector('#vol-label');
      if (label) label.textContent = `${t.value}%`;
    });

    root.querySelector('#set-brightness')?.addEventListener('input', (e) => {
      const t = /** @type {HTMLInputElement} */ (e.target);
      update({ brightness: Number(t.value) / 100 });
      const label = root.querySelector('#bri-label');
      if (label) label.textContent = `${t.value}%`;
    });
  };

  render();
  const unsub = subscribe(() => {
    if (!root.isConnected) {
      unsub();
      return;
    }
    const active = document.activeElement;
    if (active && root.contains(active) && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) {
      const grid = root.querySelector('#theme-grid');
      if (!grid) return;
      const s = getState();
      grid.querySelectorAll('.theme-swatch').forEach((el) => {
        const btn = /** @type {HTMLElement} */ (el);
        btn.classList.toggle('is-active', btn.dataset.themeId === s.theme);
      });
      return;
    }
    render();
  });

  return root;
}

function buildNotes() {
  const root = document.createElement('div');
  root.className = 'app-pane app-pane--fill';
  const ta = document.createElement('textarea');
  ta.className = 'notes-area';
  ta.placeholder = 'мысли, пароли от сердца, тосты...';
  ta.value = getState().notes;
  ta.addEventListener('input', () => update({ notes: ta.value }));
  root.appendChild(ta);
  return root;
}

function buildTrophies() {
  const root = document.createElement('div');
  root.className = 'app-pane';

  const render = () => {
    const s = getState();
    if (!s.achievements.length) {
      root.innerHTML = `
        <div class="empty-state">
          <div class="empty-state__glyph">★</div>
          <p>Пока пусто. Ачивки прилетят из игр через шину сообщений.</p>
          <p class="app-hint">Очки: ${s.points}</p>
        </div>
      `;
      return;
    }
    root.innerHTML = `
      <div class="stat-pill">очки · ${s.points}</div>
      <ul class="trophy-list">
        ${s.achievements
          .map(
            (a) => `
          <li>
            <span class="trophy-list__icon">★</span>
            <div>
              <strong>${escapeHtml(a.title)}</strong>
              <small>${a.at ? new Date(a.at).toLocaleString() : ''}</small>
            </div>
          </li>`,
          )
          .join('')}
      </ul>
    `;
  };

  render();
  const unsub = subscribe(() => {
    if (!root.isConnected) {
      unsub();
      return;
    }
    render();
  });
  return root;
}

/** @type {{ id: string, title: string, icon: string, src: string, width?: number, height?: number, blurb?: string }[]} */
const GAME_CATALOG = [
  {
    id: 'dotcatch',
    title: 'Dot Catch',
    icon: '●',
    src: './games/dotcatch/index.html',
    width: 520,
    height: 400,
    blurb: 'мини-WASM · ← → · bridge',
  },
  {
    id: 'starskip',
    title: 'Star Skip',
    icon: '✦',
    src: './games/starskip/index.html',
    width: 520,
    height: 400,
    blurb: 'прыжки · лови жёлтые · bridge',
  },
];

function buildGamesFolder() {
  const root = document.createElement('div');
  root.className = 'app-pane';

  if (!GAME_CATALOG.length) {
    root.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__glyph">▶</div>
        <p>Игры появятся здесь позже.</p>
        <p class="app-hint">Каждая лежит в <code>games/&lt;id&gt;/</code> и открывается в iframe.</p>
      </div>
    `;
    return root;
  }

  root.innerHTML = `
    <div class="game-list" id="game-list"></div>
    <p class="app-hint">Запуск — отдельный boot-splash, потом окно игры (пет прячется). Dot Catch — WASM; Star Skip — canvas.</p>
  `;

  const list = root.querySelector('#game-list');
  for (const game of GAME_CATALOG) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'game-launch';
    btn.innerHTML = `
      <span class="game-launch__icon">${escapeHtml(game.icon)}</span>
      <span class="game-launch__meta">
        <strong>${escapeHtml(game.title)}</strong>
        <small>${escapeHtml(game.blurb || '')}</small>
      </span>
    `;
    btn.addEventListener('click', () => {
      void launchGame(game);
    });
    list?.appendChild(btn);
  }

  return root;
}

/**
 * Boot splash → load iframe → reveal game window (OS chrome stays behind the veil).
 * @param {{ id: string, title: string, icon: string, src: string, width?: number, height?: number }} game
 */
async function launchGame(game) {
  const id = `game-${game.id}`;
  if (isOpen(id)) {
    focusWindow(id);
    return;
  }

  const boot = createGameBoot({ title: game.title, icon: game.icon });
  boot.setStatus('preparing');

  try {
    const win = openWindow({
      id,
      title: game.title,
      width: game.width || 480,
      height: game.height || 360,
      game: true,
      deferFrame: true,
    });
    win.classList.add('is-awaiting-boot');
    boot.setStatus('loading rom');
    await loadGameFrame(id, game.src, { title: game.title });
    boot.setStatus('linking bridge');
    await new Promise((r) => setTimeout(r, 220));
    boot.setStatus('ready');
    await boot.finish({ ok: true });
    win.classList.remove('is-awaiting-boot');
    win.classList.add('is-game-reveal');
    focusWindow(id);
  } catch (err) {
    console.error(err);
    await boot.finish({ ok: false, message: 'load failed' });
  }
}

/** @param {string} current */
function timezoneOptions(current) {
  const choices = [...listTimezones()];
  if (current && !choices.some((c) => c.id === current)) {
    choices.push({ id: current, label: current });
  }
  return choices
    .map(
      (tz) =>
        `<option value="${escapeAttr(tz.id)}"${tz.id === current ? ' selected' : ''}>${escapeHtml(tz.label)}</option>`,
    )
    .join('');
}

/** @param {string} value */
function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/** @param {string} value */
function escapeAttr(value) {
  return escapeHtml(value).replaceAll("'", '&#39;');
}
