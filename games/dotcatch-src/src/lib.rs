//! Tiny WASM helpers for Dot Catch — no Bevy, no wasm-bindgen.
#![no_std]

#[panic_handler]
fn panic(_info: &core::panic::PanicInfo) -> ! {
    loop {}
}

/// Move player: `x + dx`, clamped to `[min_x, max_x]`.
#[no_mangle]
pub extern "C" fn move_player(x: i32, dx: i32, min_x: i32, max_x: i32) -> i32 {
    let next = x.saturating_add(dx);
    if next < min_x {
        min_x
    } else if next > max_x {
        max_x
    } else {
        next
    }
}

/// Advance falling dot by `speed`; wraps to `top` when past `bottom`.
/// Returns packed: high 16 bits = y, low 16 bits = 1 if wrapped (scored miss zone reset).
#[no_mangle]
pub extern "C" fn fall_dot(y: i32, speed: i32, bottom: i32, top: i32) -> i32 {
    let next = y.saturating_add(speed);
    if next > bottom {
        (top << 16) | 1
    } else {
        (next << 16) | 0
    }
}

/// AABB overlap test (1 = hit, 0 = miss).
#[no_mangle]
pub extern "C" fn hit_test(
    ax: i32,
    ay: i32,
    aw: i32,
    ah: i32,
    bx: i32,
    by: i32,
    bw: i32,
    bh: i32,
) -> i32 {
    let hit = ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
    i32::from(hit)
}

/// Score bump after catch.
#[no_mangle]
pub extern "C" fn add_score(score: i32, amount: i32) -> i32 {
    score.saturating_add(amount)
}
