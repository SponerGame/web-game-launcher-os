# Dot Catch

Крошечный catcher: canvas + Rust→WASM (~300 B) + bridge к WebOS.

Управление: ← → / A D · P пауза · F fullscreen. Поймай 5 точек — ачивка.

Общий гайд по играм и протоколу: [docs/games.md](../../docs/games.md).

## Пересборка WASM

```bash
cd ../dotcatch-src
cargo build --release --target wasm32-unknown-unknown
copy target\wasm32-unknown-unknown\release\dotcatch.wasm ..\dotcatch\game.wasm
```

На Unix вместо `copy`:  
`cp target/wasm32-unknown-unknown/release/dotcatch.wasm ../dotcatch/game.wasm`
