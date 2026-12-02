// Chạy trong MAIN world của trang (document_start).
// Bọc XHR/fetch, chỉ bắt response của API RedeemCDKey và chuyển {cdkey, code, msg}
// sang content script. KHÔNG BAO GIỜ gửi URL (chứa token/openid).
(() => {
  // BEGIN extractResult
  function extractResult(url, bodyText) {
    if (!url || !/RedeemCDKey/i.test(url)) return null;
    let data;
    try { data = JSON.parse(bodyText); } catch (_) { return null; }
    if (!data || typeof data !== 'object' || !('code' in data)) return null;
    let cdkey = null;
    try { cdkey = new URL(url, 'https://x.invalid').searchParams.get('cdkey'); } catch (_) {}
    return { cdkey, code: Number(data.code), msg: String(data.msg || '') };
  }
  // END extractResult

  const post = (result) => {
    if (result) window.postMessage({ __dfar: 'result', ...result }, window.location.origin);
  };

  const origOpen = XMLHttpRequest.prototype.open;
  const origSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (method, url) {
    this.__dfarUrl = String(url);
    return origOpen.apply(this, arguments);
  };
  XMLHttpRequest.prototype.send = function () {
    if (this.__dfarUrl && /RedeemCDKey/i.test(this.__dfarUrl)) {
      this.addEventListener('loadend', () => {
        try {
          const body = (this.responseType === '' || this.responseType === 'text')
            ? this.responseText
            : JSON.stringify(this.response);
          post(extractResult(this.__dfarUrl, body));
        } catch (_) {}
      });
    }
    return origSend.apply(this, arguments);
  };

  const origFetch = window.fetch;
  window.fetch = function (input) {
    const p = origFetch.apply(this, arguments);
    try {
      const url = typeof input === 'string' ? input : input && input.url;
      if (url && /RedeemCDKey/i.test(url)) {
        p.then((res) => res.clone().text()).then((body) => post(extractResult(url, body))).catch(() => {});
      }
    } catch (_) {}
    return p;
  };
})();
