// Phân loại kết quả JSON {code, msg} từ API RedeemCDKey.
// Gặp mã mới thì bổ sung vào KNOWN_CODES.
export const KNOWN_CODES = {
  0: 'success',
  400067: 'limit', // "current user has reached the redemption limit of cdkey group" — tài khoản đã đổi nhóm code này
  400068: 'exhausted', // "current cdkey has reached the redemption limit" — code đã hết lượt đổi
  400073: 'invalid', // "current cdkey present error" — code sai / không tồn tại
};

export const STATUS_LABELS = {
  success: '✅ Thành công',
  limit: '⚠️ Tài khoản đã đổi nhóm code này',
  exhausted: '❌ Code đã hết lượt đổi',
  invalid: '❌ Code không hợp lệ',
  rate: '⏳ Thao tác quá nhanh',
  unknown: '❓ Khác',
  timeout: '❓ Không phản hồi',
  error: '❌ Lỗi',
  unsure: '❓ Chưa rõ (có thể đã đổi — kiểm tra lại)',
};

// Nhóm dùng cho bộ lọc trên giao diện.
export const STATUS_GROUP = {
  success: 'ok',
  limit: 'used',
  exhausted: 'bad',
  invalid: 'bad',
  rate: 'other',
  unknown: 'other',
  timeout: 'other',
  error: 'other',
  unsure: 'other',
  pending: 'pending',
};

// Chữ ngắn hiển thị trong danh sách.
export const STATUS_SHORT = {
  success: 'Thành công',
  limit: 'Đã đổi rồi',
  exhausted: 'Hết lượt',
  invalid: 'Không hợp lệ',
  rate: 'Quá nhanh',
  unknown: 'Khác',
  timeout: 'Không phản hồi',
  error: 'Lỗi',
  unsure: 'Chưa rõ',
  pending: 'Chờ',
};

const RATE_MSG = /frequen|too many|too fast|busy|try again later|quá nhanh|thường xuyên|thử lại sau/i;

export function classify(res) {
  const code = Number(res && res.code);
  const msg = String((res && res.msg) || '');
  let status = KNOWN_CODES[code];
  if (!status) status = RATE_MSG.test(msg) ? 'rate' : 'unknown';
  const label = status === 'unknown' ? `❓ ${msg} (mã ${code})` : STATUS_LABELS[status];
  return { status, label };
}
