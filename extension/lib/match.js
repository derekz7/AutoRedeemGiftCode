// Nguồn gốc của extractResult / matchesPending.
// inject.js và content.js là script cổ điển nên chứa bản sao y hệt;
// tests/match.test.mjs kiểm tra các bản sao không bị lệch.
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
// BEGIN matchesPending
function matchesPending(result, pendingCode) {
  return !!pendingCode && !!result && result.cdkey === pendingCode;
}
// END matchesPending

export { extractResult, matchesPending };
