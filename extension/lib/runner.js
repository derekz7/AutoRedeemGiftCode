// Hàng đợi đổi code: trễ, timeout + retry, chậm lại khi bị rate-limit,
// tạm dừng / tiếp tục / dừng, khôi phục sau khi service worker khởi động lại.
import { classify, STATUS_LABELS } from './results.js';

const MIN_DELAY = 1000;
const MAX_DELAY = 30000;
const MAX_RATE_RETRIES = 3;
const TIMEOUT = Symbol('timeout');

const copy = (o) => JSON.parse(JSON.stringify(o));

export function createRunner({ redeem, sleep, save, timeoutMs = 15000 }) {
  let state = { status: 'idle', delayMs: 3000, items: [], index: 0, error: null };
  let gen = 0; // mỗi lần start() có "thế hệ" riêng; vòng lặp cũ tự thoát
  let current = null; // { gen, promise } của vòng lặp đang sống (kể cả đang chờ khi tạm dừng)

  const persist = () => Promise.resolve(save(copy(state))).catch(() => {});

  // Tiếp tục vòng lặp hiện có nếu nó vẫn đang chờ (tránh gửi trùng code), nếu không thì tạo mới.
  function run({ fresh }) {
    if (fresh) gen++;
    if (current && current.gen === gen) return current.promise;
    const my = gen;
    const promise = loop(my).finally(() => { if (current && current.promise === promise) current = null; });
    current = { gen: my, promise };
    return promise;
  }

  async function loop(my) {
    const alive = () => state.status === 'running' && gen === my;

    while (alive()) {
      const i = state.items.findIndex((it) => it.status === 'pending');
      if (i < 0) {
        state.status = 'done';
        state.index = state.items.length;
        await persist();
        return;
      }
      state.index = i;
      const item = state.items[i];
      let timeouts = 0;
      let rates = 0;

      // Đánh dấu "đang gửi" trước khi gửi: nếu service worker chết giữa chừng,
      // restore() biết code này có thể đã được đổi và không gửi lại.
      item.sending = true;
      await persist();

      for (;;) {
        // Tạm dừng có thể đã xảy ra rồi được tiếp tục trong lúc chờ; chỉ gửi khi vòng lặp còn sống.
        if (!alive()) return;
        const res = await Promise.race([redeem(item.code), sleep(timeoutMs).then(() => TIMEOUT)]);

        if (res === TIMEOUT) {
          if (!alive()) return;
          if (++timeouts < 2) continue;
          Object.assign(item, { status: 'timeout', label: STATUS_LABELS.timeout });
          break;
        }
        if (res && res.fatal) {
          if (!alive()) return; // đã dừng/tạm dừng thì giữ trạng thái người dùng chọn
          state.status = 'error';
          state.error = res.fatal;
          await persist();
          return;
        }
        // Có kết quả thật từ server → luôn ghi lại, kể cả khi vừa bấm tạm dừng/dừng.
        const { status, label } = classify(res);
        if (status === 'rate' && !alive()) { delete item.sending; return; } // chưa đổi được → để pending cho lần tiếp tục
        if (status === 'rate' && rates < MAX_RATE_RETRIES) {
          rates++;
          state.delayMs = Math.min(state.delayMs * 2, MAX_DELAY);
          await persist();
          await sleep(state.delayMs);
          if (!alive()) return;
          continue;
        }
        Object.assign(item, { status, label, msg: String(res.msg || '') });
        break;
      }
      delete item.sending;

      await persist();
      if (!alive()) return;
      if (state.items.some((it) => it.status === 'pending')) await sleep(state.delayMs);
    }
  }

  return {
    start(codes, delayMs) {
      state = {
        status: 'running',
        delayMs: Math.max(MIN_DELAY, Number(delayMs) || 3000),
        items: codes.map((code) => ({ code, status: 'pending', label: '' })),
        index: 0,
        error: null,
      };
      persist();
      return run({ fresh: true });
    },
    pause() {
      if (state.status !== 'running') return;
      state.status = 'paused';
      persist();
    },
    resume() {
      if (state.status !== 'paused' && state.status !== 'error') return Promise.resolve();
      state.status = 'running';
      state.error = null;
      persist();
      return run({ fresh: false });
    },
    stop() {
      if (state.status !== 'running' && state.status !== 'paused' && state.status !== 'error') return;
      state.status = 'stopped';
      persist();
    },
    restore(saved) {
      if (!saved || !Array.isArray(saved.items)) return;
      state = copy(saved);
      if (state.status === 'running') state.status = 'paused';
      for (const it of state.items) {
        if (it.sending && it.status === 'pending') Object.assign(it, { status: 'unsure', label: STATUS_LABELS.unsure });
        delete it.sending;
      }
      gen++; // vòng lặp cũ (nếu còn) tự thoát
    },
    getState() {
      return copy(state);
    },
  };
}
