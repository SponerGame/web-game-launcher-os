/** @typedef {Record<string, string>} ThemeVars */
/** @typedef {{ wall: string, surface: string, text: string, accent: string }} ThemePreview */

/** @type {Record<string, { id: string, label: string, hint: string, preview: ThemePreview, vars: ThemeVars }>} */
export const THEMES = {
  sage: {
    id: 'sage',
    label: 'Sage Watch',
    hint: 'шалфей / pixel-watch',
    preview: { wall: '#2a3d2a', surface: '#161e16', text: '#c8e6c8', accent: '#e6c84a' },
    vars: {
      '--wallpaper':
        'radial-gradient(ellipse 80% 60% at 70% 40%, #4a6b45 0%, transparent 55%), radial-gradient(ellipse 50% 40% at 20% 80%, #2f4a32 0%, transparent 50%), linear-gradient(160deg, #1c281c 0%, #2a3d2a 35%, #3d5a3a 70%, #1a2418 100%)',
      '--wallpaper-overlay': 'rgba(12, 18, 12, 0.18)',
      '--surface': 'rgba(22, 30, 22, 0.72)',
      '--surface-strong': 'rgba(18, 26, 18, 0.88)',
      '--surface-soft': 'rgba(40, 56, 40, 0.45)',
      '--glass-blur': '18px',
      '--text': '#c8e6c8',
      '--text-dim': '#8faf8f',
      '--text-mute': '#5f7a5f',
      '--accent': '#e6c84a',
      '--accent-soft': 'rgba(230, 200, 74, 0.22)',
      '--accent-text': '#1a2010',
      '--danger': '#e87878',
      '--ok': '#7dce7d',
      '--border': '1px solid rgba(200, 230, 200, 0.14)',
      '--border-strong': '2px solid rgba(20, 28, 20, 0.85)',
      '--shadow': '0 12px 40px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.06)',
      '--dock-bg': 'rgba(14, 20, 14, 0.78)',
      '--chrome': '#c8e6c8',
      '--scanline': 'transparent',
      '--font-ui': '"DM Sans", "Segoe UI", sans-serif',
      '--font-display': '"Outfit", "DM Sans", sans-serif',
      '--font-pixel': '"Pixelify Sans", "Outfit", sans-serif',
    },
  },
  sakura: {
    id: 'sakura',
    label: 'Sakura Dose',
    hint: 'nso / пастель',
    preview: { wall: '#f8bbd0', surface: '#fffafc', text: '#2a1a24', accent: '#ff4d8d' },
    vars: {
      '--wallpaper':
        'radial-gradient(ellipse 70% 50% at 75% 30%, #f7a8c4 0%, transparent 50%), radial-gradient(ellipse 40% 35% at 15% 70%, #c9b6f2 0%, transparent 45%), linear-gradient(165deg, #fce4ec 0%, #f8bbd0 40%, #e1bee7 75%, #f3e5f5 100%)',
      '--wallpaper-overlay': 'rgba(255, 240, 245, 0.12)',
      '--surface': 'rgba(255, 255, 255, 0.78)',
      '--surface-strong': 'rgba(255, 250, 252, 0.92)',
      '--surface-soft': 'rgba(255, 200, 220, 0.35)',
      '--glass-blur': '16px',
      '--text': '#2a1a24',
      '--text-dim': '#7a4a62',
      '--text-mute': '#b0889a',
      '--accent': '#ff4d8d',
      '--accent-soft': 'rgba(255, 77, 141, 0.2)',
      '--accent-text': '#fff8fb',
      '--danger': '#e04545',
      '--ok': '#3cb371',
      '--border': '2px solid #1a1a1a',
      '--border-strong': '2px solid #1a1a1a',
      '--shadow': '4px 4px 0 #1a1a1a',
      '--dock-bg': 'rgba(255, 255, 255, 0.85)',
      '--chrome': '#1a1a1a',
      '--scanline': 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)',
      '--font-ui': '"DM Sans", "Segoe UI", sans-serif',
      '--font-display': '"Pixelify Sans", "Outfit", sans-serif',
      '--font-pixel': '"Pixelify Sans", monospace',
    },
  },
  mint: {
    id: 'mint',
    label: 'Mint Glow',
    hint: 'мята / y2k',
    preview: { wall: '#b8f5e0', surface: '#ffffff', text: '#0f2e28', accent: '#00c896' },
    vars: {
      '--wallpaper':
        'radial-gradient(ellipse 60% 50% at 30% 20%, #7dffc8 0%, transparent 45%), radial-gradient(ellipse 50% 40% at 80% 70%, #a8f0ff 0%, transparent 50%), linear-gradient(150deg, #e8fff6 0%, #b8f5e0 45%, #d4f0ff 100%)',
      '--wallpaper-overlay': 'rgba(220, 255, 240, 0.1)',
      '--surface': 'rgba(240, 255, 250, 0.75)',
      '--surface-strong': 'rgba(255, 255, 255, 0.9)',
      '--surface-soft': 'rgba(120, 230, 190, 0.28)',
      '--glass-blur': '14px',
      '--text': '#0f2e28',
      '--text-dim': '#3a6e62',
      '--text-mute': '#7aa89c',
      '--accent': '#00c896',
      '--accent-soft': 'rgba(0, 200, 150, 0.22)',
      '--accent-text': '#042018',
      '--danger': '#e85a5a',
      '--ok': '#12a86a',
      '--border': '2px solid #0f2e28',
      '--border-strong': '2px solid #0f2e28',
      '--shadow': '3px 3px 0 #0f2e28',
      '--dock-bg': 'rgba(255, 255, 255, 0.82)',
      '--chrome': '#0f2e28',
      '--scanline': 'transparent',
      '--font-ui': '"DM Sans", "Segoe UI", sans-serif',
      '--font-display': '"Outfit", "DM Sans", sans-serif',
      '--font-pixel': '"Pixelify Sans", "Outfit", sans-serif',
    },
  },
  ink: {
    id: 'ink',
    label: 'Ink Night',
    hint: 'wear os / dark',
    preview: { wall: '#141a24', surface: '#12161c', text: '#e8ecf4', accent: '#8ab4ff' },
    vars: {
      '--wallpaper':
        'radial-gradient(ellipse 70% 50% at 60% 35%, #2a3548 0%, transparent 55%), linear-gradient(165deg, #0b0d12 0%, #141a24 50%, #0e1218 100%)',
      '--wallpaper-overlay': 'rgba(0, 0, 0, 0.25)',
      '--surface': 'rgba(28, 32, 40, 0.78)',
      '--surface-strong': 'rgba(18, 22, 28, 0.92)',
      '--surface-soft': 'rgba(50, 58, 72, 0.4)',
      '--glass-blur': '20px',
      '--text': '#e8ecf4',
      '--text-dim': '#9aa3b5',
      '--text-mute': '#5c6578',
      '--accent': '#8ab4ff',
      '--accent-soft': 'rgba(138, 180, 255, 0.22)',
      '--accent-text': '#0b1020',
      '--danger': '#ff8a80',
      '--ok': '#69f0ae',
      '--border': '1px solid rgba(255, 255, 255, 0.1)',
      '--border-strong': '1px solid rgba(255, 255, 255, 0.18)',
      '--shadow': '0 16px 48px rgba(0, 0, 0, 0.55)',
      '--dock-bg': 'rgba(12, 14, 18, 0.85)',
      '--chrome': '#e8ecf4',
      '--scanline': 'transparent',
      '--font-ui': '"DM Sans", "Segoe UI", sans-serif',
      '--font-display': '"Outfit", "DM Sans", sans-serif',
      '--font-pixel': '"Outfit", "DM Sans", sans-serif',
    },
  },
  lilac: {
    id: 'lilac',
    label: 'Lilac CRT',
    hint: 'сирень / ретро',
    preview: { wall: '#2a2040', surface: '#201834', text: '#efe6ff', accent: '#ffb3e0' },
    vars: {
      '--wallpaper':
        'radial-gradient(ellipse 55% 45% at 25% 40%, #c4a8e8 0%, transparent 50%), radial-gradient(ellipse 45% 40% at 80% 75%, #9ec4f0 0%, transparent 45%), linear-gradient(155deg, #1a1428 0%, #2a2040 40%, #3a2858 100%)',
      '--wallpaper-overlay': 'rgba(20, 12, 32, 0.2)',
      '--surface': 'rgba(42, 32, 64, 0.76)',
      '--surface-strong': 'rgba(32, 24, 52, 0.9)',
      '--surface-soft': 'rgba(120, 90, 180, 0.28)',
      '--glass-blur': '16px',
      '--text': '#efe6ff',
      '--text-dim': '#cbb6e8',
      '--text-mute': '#a690c4',
      '--accent': '#ffb3e0',
      '--accent-soft': 'rgba(255, 179, 224, 0.22)',
      '--accent-text': '#2a1030',
      '--danger': '#ff7a9a',
      '--ok': '#8dffc0',
      '--border': '2px solid #efe6ff',
      '--border-strong': '2px solid #1a1028',
      '--shadow': '0 0 0 1px #1a1028, 4px 4px 0 #1a1028',
      '--dock-bg': 'rgba(28, 20, 48, 0.88)',
      '--chrome': '#efe6ff',
      '--scanline': 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,255,255,0.03) 3px, rgba(255,255,255,0.03) 6px)',
      '--font-ui': '"DM Sans", "Segoe UI", sans-serif',
      '--font-display': '"Pixelify Sans", "Outfit", sans-serif',
      '--font-pixel': '"Pixelify Sans", monospace',
    },
  },
};

export const THEME_IDS = Object.keys(THEMES);

/**
 * @param {string} id
 */
export function applyTheme(id) {
  const theme = THEMES[id] || THEMES.sage;
  const root = document.documentElement;
  root.dataset.theme = theme.id;
  for (const [key, value] of Object.entries(theme.vars)) {
    root.style.setProperty(key, value);
  }
  // Lazy: avoid static cycle noise; cursors only need theme vars.
  void import('./cursors.js').then((m) => m.applyCursors(theme));
  return theme;
}
