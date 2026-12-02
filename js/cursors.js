/**
 * Build theme-colored SVG cursors (chunky NSO / watch vibe).
 * @param {string} fill
 * @param {string} stroke
 */
function arrowSvg(fill, stroke) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path fill="${fill}" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round" d="M4 2.5V25.5L11 18.2L16.2 29L20.5 27.2L15.2 16.5H26.5Z"/></svg>`;
}

/**
 * @param {string} fill
 * @param {string} stroke
 */
function pointerSvg(fill, stroke) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path fill="${fill}" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round" d="M10 3V21.5L14.2 17.5L17.5 26L21.2 24.5L17.8 16H26Z"/><circle cx="22" cy="10" r="3.2" fill="${fill}" stroke="${stroke}" stroke-width="2"/></svg>`;
}

/**
 * @param {string} fill
 * @param {string} stroke
 */
function grabSvg(fill, stroke) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><rect x="6" y="10" width="20" height="14" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/><path d="M11 10V7.5a2.5 2.5 0 0 1 5 0V10M16 10V6.5a2.5 2.5 0 0 1 5 0V10" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/></svg>`;
}

/**
 * @param {string} fill
 * @param {string} stroke
 */
function textSvg(fill, stroke) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path d="M10 6H22M16 6V26M11 26H21" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round"/><path d="M10 6H22M16 6V26M11 26H21" fill="none" stroke="${fill}" stroke-width="1.2" stroke-linecap="round"/></svg>`;
}

/**
 * @param {string} svg
 * @param {number} hx
 * @param {number} hy
 * @param {string} fallback
 */
function cursorUrl(svg, hx, hy, fallback) {
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${hx} ${hy}, ${fallback}`;
}

/**
 * @param {{ vars: Record<string, string> }} theme
 */
export function applyCursors(theme) {
  const stroke = theme.vars['--chrome'] || '#1a1a1a';
  const fill = theme.vars['--accent'] || '#e6c84a';
  const root = document.documentElement;
  root.style.setProperty('--cursor-default', cursorUrl(arrowSvg(fill, stroke), 4, 2, 'default'));
  root.style.setProperty('--cursor-pointer', cursorUrl(pointerSvg(fill, stroke), 10, 3, 'pointer'));
  root.style.setProperty('--cursor-grab', cursorUrl(grabSvg(fill, stroke), 16, 12, 'grab'));
  root.style.setProperty(
    '--cursor-grabbing',
    cursorUrl(grabSvg(stroke, fill), 16, 12, 'grabbing'),
  );
  root.style.setProperty('--cursor-text', cursorUrl(textSvg(fill, stroke), 16, 16, 'text'));
}
