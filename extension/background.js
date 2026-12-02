// Service worker: giữ vòng lặp đổi code (không bị throttle như tab ẩn),
// lưu trạng thái vào chrome.storage.local, giao tiếp với side panel và content script.
import { createRunner } from './lib/runner.js';
import { parseCodes } from './lib/codes.js';

const TAB_URL = 'https://redeem.df.garena.sg/*';
const MSG_NO_TAB = 'Không tìm thấy tab đổi code — hãy mở và đăng nhập.';
const MSG_LOST = 'Mất kết nối với tab — tải lại trang rồi bấm Tiếp tục.';

chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});

// Service worker bị tắt sau ~30s không có hoạt động extension API.
// Ngủ theo từng đoạn ≤ 20s và gọi 1 API nhẹ giữa các đoạn để giữ nó sống.
async function sleep(ms) {
  let left = ms;
  while (left > 0) {
    const step = Math.min(left, 20000);
    await new Promise((r) => setTimeout(r, step));
    left -= step;
    if (left > 0) await chrome.runtime.getPlatformInfo();
  }
}

async function findTab() {
  const tabs = await chrome.tabs.query({ url: TAB_URL });
  return tabs[0] || null;
}

async function redeem(code) {
  const tab = await findTab();
  if (!tab) return { fatal: MSG_NO_TAB };
  try {
    const res = await chrome.tabs.sendMessage(tab.id, { type: 'redeem', code });
    return res || { fatal: MSG_LOST };
  } catch (_) {
    return { fatal: MSG_LOST };
  }
}

async function save(state) {
  await chrome.storage.local.set({ state });
  chrome.runtime.sendMessage({ type: 'state', state }).catch(() => {});
}

const runner = createRunner({ redeem, sleep, save });
const ready = chrome.storage.local.get('state').then(({ state }) => runner.restore(state));

const EMPTY = { status: 'idle', delayMs: 3000, items: [], index: 0, error: null };

const PANEL_TYPES = new Set(['start', 'pause', 'resume', 'stop', 'clear', 'getState']);

chrome.runtime.onMessage.addListener((msg, _sender, respond) => {
  if (!msg || !PANEL_TYPES.has(msg.type)) return false;
  (async () => {
    await ready;
    const status = runner.getState().status;
    switch (msg.type) {
      case 'start': {
        if (status === 'running' || status === 'paused') break;
        const codes = parseCodes(msg.text);
        if (!codes.length) return respond({ error: 'Chưa có code nào.' });
        runner.start(codes, msg.delayMs);
        break;
      }
      case 'pause': runner.pause(); break;
      case 'resume': runner.resume(); break;
      case 'stop': runner.stop(); break;
      case 'clear':
        if (status !== 'running' && status !== 'paused') {
          runner.restore({ ...EMPTY, delayMs: runner.getState().delayMs });
          await save(runner.getState());
        }
        break;
      default: break; // getState
    }
    respond({ state: runner.getState() });
  })();
  return true;
});
