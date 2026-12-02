# DF Auto Redeem

Chrome extension tự động đổi lần lượt danh sách gift code Delta Force trên
`https://redeem.df.garena.sg/vi/cdkgarena.html`. Đang chạy vẫn có thể chuyển sang tab khác.

## Cài đặt

1. Mở `chrome://extensions`, bật **Developer mode**.
2. Bấm **Load unpacked**, chọn thư mục `extension/`.
3. Mở (hoặc **tải lại**) trang đổi code và đăng nhập.

## Sử dụng

1. Bấm icon extension để mở thanh bên.
2. Dán danh sách code (mỗi dòng 1 code, hoặc cách nhau bằng dấu phẩy). Code trùng tự bị bỏ.
3. Chọn độ trễ giữa các code (mặc định 3 giây, tối thiểu 1 giây), rồi bấm **Bắt đầu**.
4. Có thể **Tạm dừng / Tiếp tục / Dừng** bất kỳ lúc nào. Đóng thanh bên không làm dừng việc đổi code.
5. Bấm các nút lọc (✅ ⚠️ ❌ ❓ Chờ) hoặc gõ vào ô tìm, rồi bấm **Copy** để lấy các code đang hiện. Bấm vào 1 dòng để copy riêng code đó.

### Ý nghĩa kết quả

| Kết quả | Nghĩa |
|---|---|
| ✅ Thành công | Server trả mã `0` |
| ⚠️ Đã đổi rồi | Mã `400067`: tài khoản đã đổi một code thuộc nhóm này rồi |
| ❌ Hết lượt | Mã `400068`: code đã hết lượt đổi |
| ❌ Không hợp lệ | Mã `400073`: code sai hoặc không tồn tại |
| ⏳ Thao tác quá nhanh | Server báo đổi quá nhanh. Extension tự tăng độ trễ (tối đa 30 giây) và thử lại 3 lần |
| ❓ Không phản hồi | Sau 15 giây chưa có kết quả, đã thử lại 1 lần |
| ❓ *câu của server* (mã N) | Mã chưa được phân loại. Rê chuột lên để xem câu gốc |
| ❓ Chưa rõ (có thể đã đổi) | Extension bị Chrome tắt đúng lúc đang gửi code đó. Không tự gửi lại; hãy kiểm tra trong game |

Nếu tab đổi code bị đóng hoặc mất kết nối, extension dừng lại và báo lỗi. Mở lại hoặc tải lại
trang rồi bấm **Tiếp tục**.

### Bổ sung mã kết quả

Khi gặp mã mới (ví dụ mã cho "code hết hạn"), thêm vào `KNOWN_CODES` trong
`extension/lib/results.js`, rồi bấm nút tải lại extension trong `chrome://extensions`.

## ⚠️ Bảo mật

Request đổi code của trang có chứa `token` đăng nhập. Extension không lưu và không hiển thị nó.
Tuy vậy, **đừng chia sẻ** ảnh chụp tab Network/DevTools của trang đổi code.
