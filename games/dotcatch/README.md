# Dot Catch (tiny WASM, no Bevy)

`game.wasm` ≈ 300 bytes. Logic helpers in Rust (`../dotcatch-src`), UI + bridge in `main.js`.

Rebuild:

```bash
cd games/dotcatch-src
cargo build --release --target wasm32-unknown-unknown
copy target\wasm32-unknown-unknown\release\dotcatch.wasm ..\dotcatch\game.wasm
```

Controls: ← → / A D. Catch 5 dots → achievement via `postMessage`.
