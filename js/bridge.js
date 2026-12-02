import { addPoints, getState, unlockAchievement, update } from './state.js';
import {
  closeWindow,
  exitGameFullscreen,
  requestGameFullscreen,
  windowFromFrameSource,
} from './windows.js';

export const BRIDGE_SOURCE_OS = 'webos-host';
export const BRIDGE_SOURCE_GAME = 'webos-game';

/**
 * @typedef {{ type: string, [key: string]: unknown }} BridgeMessage
 */

/** @type {Set<(msg: BridgeMessage, event: MessageEvent) => void>} */
const handlers = new Set();

/**
 * @param {(msg: BridgeMessage, event: MessageEvent) => void} fn
 */
export function onBridgeMessage(fn) {
  handlers.add(fn);
  return () => handlers.delete(fn);
}

/**
 * @param {Window} target
 * @param {BridgeMessage} message
 */
export function postToFrame(target, message) {
  if (!target) return;
  target.postMessage({ source: BRIDGE_SOURCE_OS, ...message }, '*');
}

/**
 * Snapshot that games can request on boot.
 */
export function hostSnapshot() {
  const s = getState();
  return {
    type: 'HOST_STATE',
    theme: s.theme,
    radius: s.radius,
    volume: s.volume,
    timezone: s.timezone,
    widgets: s.widgets,
    layout: s.layout,
    profile: s.profile,
    points: s.points,
    achievements: s.achievements.map((a) => a.id),
    unlocked: s.unlocked,
  };
}

function handleIncoming(msg, event) {
  switch (msg.type) {
    case 'READY':
    case 'REQUEST_STATE':
      if (event.source && 'postMessage' in event.source) {
        postToFrame(/** @type {Window} */ (event.source), hostSnapshot());
      }
      break;
    case 'ACHIEVEMENT':
      unlockAchievement({
        id: String(msg.id || ''),
        title: String(msg.title || msg.id || ''),
      });
      break;
    case 'POINTS':
      addPoints(Number(msg.amount) || 0);
      break;
    case 'UNLOCK':
      if (typeof msg.id === 'string' && msg.id) {
        const unlocked = getState().unlocked;
        if (!unlocked.includes(msg.id)) update({ unlocked: [...unlocked, msg.id] });
      }
      break;
    case 'SET_VOLUME':
      update({ volume: Number(msg.value) });
      break;
    case 'REQUEST_FULLSCREEN':
    case 'TOGGLE_FULLSCREEN': {
      const win = windowFromFrameSource(event.source);
      const id = win?.dataset.id;
      if (!id) break;
      // F toggles browser fullscreen; Escape is not used (games-reserved).
      if (msg.type === 'TOGGLE_FULLSCREEN' && document.fullscreenElement) {
        void exitGameFullscreen(id, { restoreWindow: false });
      } else {
        void requestGameFullscreen(id);
      }
      break;
    }
    case 'EXIT_FULLSCREEN': {
      const win = windowFromFrameSource(event.source);
      const id = win?.dataset.id;
      if (id) void exitGameFullscreen(id, { restoreWindow: false });
      break;
    }
    case 'CLOSE': {
      const win = windowFromFrameSource(event.source);
      const id = win?.dataset.id;
      if (id) closeWindow(id);
      break;
    }
    default:
      break;
  }

  for (const fn of handlers) fn(msg, event);
}

window.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  if (data.source !== BRIDGE_SOURCE_GAME) return;
  handleIncoming(/** @type {BridgeMessage} */ (data), event);
});
