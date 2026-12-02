// Tách danh sách code người dùng dán vào: khoảng trắng / phẩy / chấm phẩy.
// Giữ phân biệt hoa thường (code thật có chữ thường), bỏ trùng, giữ thứ tự.
export function parseCodes(text) {
  const seen = new Set();
  const out = [];
  for (const raw of String(text || '').split(/[\s,;]+/)) {
    const code = raw.trim();
    if (code && !seen.has(code)) {
      seen.add(code);
      out.push(code);
    }
  }
  return out;
}
