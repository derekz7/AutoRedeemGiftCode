// Content script: nhận lệnh "đổi code X" từ background, điền + bấm nút Đổi,
// trả lời khi inject.js báo kết quả RedeemCDKey của đúng code đó.
// Không dùng timer ở đây (tab ẩn bị throttle) — timeout do background quản.
(() => {
  const INPUT_SEL = 'input.exc-input';
  const BUTTON_SEL = 'a.btn-exchange';

  // BEGIN matchesPending
  function matchesPending(result, pendingCode) {
    return !!pendingCode && !!result && result.cdkey === pendingCode;
  }
  // END matchesPending

  let pending = null; // { code, respond }

  window.addEventListener('message', (e) => {
    if (e.source !== window || !e.data || e.data.__dfar !== 'result') return;
    if (pending && matchesPending(e.data, pending.code)) {
      const { respond } = pending;
      pending = null;
      respond({ code: e.data.code, msg: e.data.msg });
    }
  });

  function setValue(el, value) {
    el.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  chrome.runtime.onMessage.addListener((msg, _sender, respond) => {
    const input = document.querySelector(INPUT_SEL);
    const button = document.querySelector(BUTTON_SEL);

    if (msg.type === 'ping') {
      respond({ ok: true, hasForm: !!(input && button) });
      return;
    }
    if (msg.type === 'redeem') {
      if (!input || !button) {
        respond({ fatal: 'Không tìm thấy ô nhập code — đã đăng nhập chưa?' });
        return;
      }
      // Chỉ 1 code chờ tại một thời điểm; lệnh mới thay lệnh cũ (background đã timeout lệnh cũ).
      pending = { code: msg.code, respond };
      setValue(input, msg.code);
      button.click();
      return true; // trả lời bất đồng bộ
    }
  });
})();
