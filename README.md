# WebOS

Статический shell в духе ретро / cyber-pastel: окна, виджеты, профили, радио, desktop pets и мини-игры в iframe. Без npm и без сборщика — открыл через HTTP и играешь.

Репозиторий: [SponerGame/web-game-launcher-os](https://github.com/SponerGame/web-game-launcher-os).

**Demo (GitHub Pages):** [https://sponergame.github.io/web-game-launcher-os/](https://sponergame.github.io/web-game-launcher-os/)

Pages без сборки: корень `master` (файл `.nojekyll` уже есть). Один раз в репо:

1. [Settings → Pages](https://github.com/SponerGame/web-game-launcher-os/settings/pages)
2. **Build and deployment → Source** → *Deploy from a branch*
3. Branch: **`master`** / folder: **`/ (root)`** → Save

Дальше каждый push в `master` обновляет сайт.

## Быстрый старт

Нужен любой статический сервер (модули ES не работают с `file://`):

```bash
cd WebOS
python -m http.server 8765
```

Открой [http://127.0.0.1:8765/](http://127.0.0.1:8765/).

## Что умеет

| Область | Возможности |
| --- | --- |
| **Окна** | Drag, resize, свернуть / развернуть, maximize; у игр — ещё browser fullscreen (`F`) |
| **Виджеты** | Колонки на рабочем столе, перестановка в режиме правки (настройки), layout на профиль |
| **Профили** | Несколько сейвов в `localStorage` (v2), тема / радиусы / громкость / TZ / питомец |
| **Темы** | Sage, Sakura, Mint, Ink, Lilac + шкала скругления |
| **Радио** | Поток + громкость профиля |
| **Pets** | `oneko.js` (скины) или **Codex Pets** (атласы с CDN); сидят на виджетах / dock, прячутся в игре |
| **Игры** | Каталог в папке «Игры», iframe + `postMessage` bridge к OS |

Подробно про игры, bridge и как добавить свою: **[docs/games.md](docs/games.md)**.

## Структура

```
index.html          boot splash → подгружает shell
shell.html          разметка рабочего стола
css/os.css          тема / окна / dock / виджеты
js/
  main.js           точка входа
  desktop.js        связка UI ↔ state
  windows.js        окна + fullscreen
  bridge.js         postMessage host ↔ game
  apps.js           настройки, заметки, ачивки, каталог игр
  state.js          профили / localStorage
  pets.js           движки питомцев
  codex-pet-runtime.js
  …
games/
  dotcatch/         WASM-мини (~300 B) + bridge
  dotcatch-src/     Rust-исходники Dot Catch
  starskip/         canvas-прыгалка + bridge
vendor/
  oneko/            oneko.js + gif-скины
  codex-pets/       NOTICE (атласы с CDN, не в git)
docs/
  games.md          гайд по играм
```

## Pets

- **Codex Pets** — каталог в настройках; спрайтшиты тянутся с jsDelivr (MIT / CC0 / CC-BY-NC — метка у каждого пета). В репозиторий атласы не коммитятся.
- **oneko.js** — классика, локальные скины в `vendor/oneko/`.
- Поведение: сидит на виджете, иногда ходит по краю, редко меняет насест; при открытой (не свёрнутой) игре скрывается.

См. также `vendor/codex-pets/NOTICE.md`.

## Игры (кратко)

1. Положи игру в `games/<id>/` с `index.html`.
2. Добавь запись в `GAME_CATALOG` в `js/apps.js`.
3. Общайся с OS через `postMessage` (`source: 'webos-game'`).

Игры открываются с `game: true` → maximize, dock прячется в immersive, пет скрыт. **Escape** зарезервирован игре; выход из browser fullscreen — снова `F` / кнопка □.

Полный протокол и шаблон: [docs/games.md](docs/games.md).

## WASM (Dot Catch)

Готовый `games/dotcatch/game.wasm` лежит в git. Пересборка:

```bash
cd games/dotcatch-src
cargo build --release --target wasm32-unknown-unknown
# Windows:
copy target\wasm32-unknown-unknown\release\dotcatch.wasm ..\dotcatch\game.wasm
```

`**/target/` в `.gitignore`; `Cargo.lock` и `.wasm` — нет.

## Стек

- Vanilla HTML / CSS / ES modules
- `localStorage` для сейвов
- Опционально Rust → `wasm32-unknown-unknown` для крошечной логики
- Без React, без bundler, без обязательного Node

## Лицензия

Код и оригинальные ассеты этого репозитория — **[CC0 1.0](LICENSE)** (максимально свободно: без ограничений и без требования атрибуции).

Стороннее остаётся под своими условиями:

- oneko / скины — см. `vendor/oneko/`
- Codex Pets — метка у каждого пета в настройках; community-галерея часто CC BY-NC
- CDN-атласы не входят в этот репозиторий (только ссылки)
