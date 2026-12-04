# Игры в WebOS

Игра — это обычная страница в iframe внутри OS-окна. Никакого особого runtime: HTML/CSS/JS (и по желанию WASM), плюс `postMessage` к оболочке.

Каталог в UI: dock → **Игры**.

## Что даёт оболочка

| Фича | Поведение |
| --- | --- |
| Окно | Drag titlebar, resize, свернуть / закрыть / maximize |
| Старт игры | boot-splash → `game: true` maximize + iframe; `dataset.game = 1` |
| Immersive | При maximize / browser fullscreen dock прячется |
| Пет | Скрывается, пока есть несвернутая игра; после close / minimize возвращается |
| Fullscreen | Browser Fullscreen API по запросу из игры (`F` в примерах) |
| Escape | **Не** закрывает OS fullscreen — оставлен игре (меню / выход) |
| Bridge | Очки, ачивки, unlock, громкость, снимок профиля |
| Visibility | OS шлёт `VISIBILITY` при focus / minimize |

## Как добавить игру

### 1. Папка

```
games/<id>/
  index.html      # entry (обязательно)
  main.js         # логика (как удобно)
  …               # wasm, ассеты, README
```

Пути в iframe относительные к этой папке (`./main.js`, `./game.wasm`).

### 2. Запись в каталог

В `js/apps.js` — массив `GAME_CATALOG`:

```js
{
  id: 'mygame',
  title: 'My Game',
  icon: '◆',
  src: './games/mygame/index.html',
  width: 520,
  height: 400,
  blurb: 'короткое описание в списке',
}
```

`openWindow` вызывается так:

```js
openWindow({
  id: `game-${game.id}`,  // стабильный id окна
  title: game.title,
  width: game.width || 480,
  height: game.height || 360,
  iframeSrc: game.src,
  game: true,
});
```

После этого игра появляется в папке «Игры» без других правок.

### 3. Минимальный bridge

```js
const SOURCE = 'webos-game';
const HOST = 'webos-host';

function post(msg) {
  parent.postMessage({ source: SOURCE, ...msg }, '*');
}

window.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.source !== HOST) return;
  if (data.type === 'HOST_STATE') {
    // theme, profile, points, achievements, …
  }
  if (data.type === 'VISIBILITY') {
    // data.visible / focused / minimized / maximized
  }
});

post({ type: 'READY' });
// или: post({ type: 'REQUEST_STATE' });
```

Без `source: 'webos-game'` оболочка сообщение игнорирует.

---

## Протокол bridge

Реализация: `js/bridge.js` + visibility в `js/windows.js`.

### Игра → OS (`source: 'webos-game'`)

| `type` | Поля | Эффект |
| --- | --- | --- |
| `READY` | — | Ответ `HOST_STATE` |
| `REQUEST_STATE` | — | То же, что `READY` |
| `POINTS` | `amount: number` | `+amount` к очкам профиля |
| `ACHIEVEMENT` | `id`, `title?` | Ачивка в сейв + toast |
| `UNLOCK` | `id: string` | Флаг в `unlocked[]` |
| `SET_VOLUME` | `value: number` | Громкость профиля |
| `REQUEST_FULLSCREEN` | — | Browser fullscreen на iframe / окно |
| `TOGGLE_FULLSCREEN` | — | Вкл / выкл browser fullscreen |
| `EXIT_FULLSCREEN` | — | Только browser FS (окно maximize не трогает) |
| `CLOSE` | — | Закрыть окно игры |

### OS → игра (`source: 'webos-host'`)

| `type` | Поля | Когда |
| --- | --- | --- |
| `HOST_STATE` | `theme`, `radius`, `volume`, `timezone`, `widgets`, `layout`, `profile`, `points`, `achievements[]`, `unlocked[]` | Ответ на `READY` / `REQUEST_STATE` |
| `VISIBILITY` | `visible`, `focused`, `minimized`, `maximized` | Focus / minimize / restore |

Игра может подписаться на `onBridgeMessage` на стороне OS только из кода shell; из iframe доступен только `postMessage`.

---

## Fullscreen и клавиши

Рекомендуемый контракт (как в Dot Catch / Star Skip):

- **`F`** → `TOGGLE_FULLSCREEN`
- **`P` / пробел** → пауза внутри игры (не трогает OS)
- **`Escape`** → логика игры; оболочка его **не** перехватывает для выхода из FS

Browser может сам снять fullscreen по Esc — это ограничение браузера, не WebOS.

---

## Текущие игры

### Dot Catch (`games/dotcatch/`)

- Canvas UI + крошечный Rust→WASM (`game.wasm` ≈ сотни байт)
- Управление: ← → / A D, пауза P, fullscreen F
- Ловит точки → `POINTS`; 5 штук → `ACHIEVEMENT`
- Исходники WASM: `games/dotcatch-src/` (см. README рядом)

### Star Skip (`games/starskip/`)

- Чистый canvas, без WASM
- Платформы, прыжок (пробел / ↑ / W), жёлтые звёзды (+1), розовые — проигрыш
- Bridge: очки, ачивка на 12 звёзд, F / P; `R` после поражения

---

## WASM-игры

1. Клади `.wasm` рядом с `index.html` (в git — ок, см. `.gitignore`).
2. Грузи через `WebAssembly.instantiateStreaming(fetch('./game.wasm'), imports)`.
3. Тяжёлые `target/` не коммить; `Cargo.lock` — коммить для воспроизводимости.

Пример пересборки Dot Catch — в [README](../README.md#wasm-dot-catch) и `games/dotcatch/README.md`.

---

## Чеклист новой игры

- [ ] `games/<id>/index.html` открывается изолированно и в iframe
- [ ] Сообщения с `source: 'webos-game'`
- [ ] На старте `READY` (или `REQUEST_STATE`)
- [ ] Запись в `GAME_CATALOG`
- [ ] По желанию: `POINTS` / `ACHIEVEMENT`, реакция на `VISIBILITY`
- [ ] Fullscreen через bridge, не через голый `document` родителя
- [ ] Esc не обязан «выходить в OS»
- [ ] Короткие ассеты или CDN; не раздувать репо без нужды

---

## Отладка

1. Сервер из корня репо: `python -m http.server 8765`
2. DevTools → iframe игры отдельно в frame picker
3. Если bridge молчит — проверь `source` и что игра не на другом origin (same-origin к shell)
4. Пет не исчезает → окно должно быть с `data-game="1"` и не `is-minimized`
