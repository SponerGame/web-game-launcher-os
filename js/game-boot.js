/**
 * Full-screen game boot splash — covers the OS until the game is ready.
 */

const MIN_BOOT_MS = 850;
const EXIT_MS = 260;

/**
 * @param {{ title: string, icon?: string }} meta
 */
export function createGameBoot(meta) {
  const startedAt = Date.now();
  document.documentElement.classList.add('is-game-booting');

  const root = document.createElement('div');
  root.id = 'game-boot';
  root.className = 'game-boot';
  root.setAttribute('role', 'status');
  root.setAttribute('aria-live', 'polite');
  root.innerHTML = `
    <div class="game-boot__veil"></div>
    <div class="game-boot__card">
      <div class="game-boot__icon">${escapeHtml(meta.icon || '▶')}</div>
      <p class="game-boot__title">${escapeHtml(meta.title || 'Game')}</p>
      <p class="game-boot__status">booting</p>
      <div class="game-boot__bar" aria-hidden="true"><i></i></div>
    </div>
  `;
  document.body.appendChild(root);
  requestAnimationFrame(() => root.classList.add('is-in'));

  const statusEl = root.querySelector('.game-boot__status');

  return {
    /** @param {string} text */
    setStatus(text) {
      if (statusEl) statusEl.textContent = text;
    },
    /** Hold the splash for a short minimum so the load never flashes. */
    async waitReady() {
      const left = Math.max(0, MIN_BOOT_MS - (Date.now() - startedAt));
      if (left) await wait(left);
      if (statusEl) statusEl.textContent = 'ready';
    },
    /**
     * @param {{ ok?: boolean, message?: string }} [opts]
     */
    async finish(opts = {}) {
      const ok = opts.ok !== false;
      if (!ok && statusEl) {
        statusEl.textContent = opts.message || 'boot failed';
        root.classList.add('is-fail');
        await wait(700);
      }

      root.classList.add('is-out');
      root.classList.remove('is-in');
      await wait(EXIT_MS);
      root.remove();
      document.documentElement.classList.remove('is-game-booting');
    },
  };
}

/** @param {number} ms */
function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

/** @param {string} s */
function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
