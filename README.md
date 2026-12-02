# DF Auto Redeem

Extension cho trình duyệt giúp đổi lần lượt cả danh sách gift code Delta Force trên trang
[redeem.df.garena.sg](https://redeem.df.garena.sg/vi/cdkgarena.html). Bạn dán code vào một lần,
extension tự nhập từng code và ghi lại kết quả. Trong lúc chạy, bạn vẫn dùng được các tab khác.

Dùng được trên Chrome, Edge, Cốc Cốc và Brave.

## Cài đặt

1. Tải file [df-auto-redeem.zip](https://github.com/derekz7/AutoRedeemGiftCode/releases/latest/download/df-auto-redeem.zip).
2. Giải nén vào một thư mục bạn sẽ giữ lâu dài, ví dụ `D:\DF-Auto-Redeem`. Trình duyệt chạy
   extension thẳng từ thư mục này, nên sau khi cài đừng xoá hay chuyển nó đi chỗ khác.
3. Gõ `chrome://extensions` vào thanh địa chỉ (Edge thì gõ `edge://extensions`).
4. Bật Developer mode ở góc trên bên phải.
5. Bấm Load unpacked, chọn thư mục vừa giải nén. Đó phải là thư mục có file `manifest.json` nằm
   ngay bên trong.
6. Bấm biểu tượng mảnh ghép 🧩 trên thanh công cụ và ghim DF Auto Redeem để lần sau bấm cho nhanh.

Thỉnh thoảng trình duyệt sẽ nhắc tắt các extension đang chạy ở chế độ developer. Bạn cứ bỏ qua
thông báo đó.

## Cập nhật bản mới

1. Tải lại file zip ở link trên. Link này luôn trỏ tới bản mới nhất.
2. Giải nén đè vào đúng thư mục cũ.
3. Vào `chrome://extensions`, bấm nút ↻ trên thẻ DF Auto Redeem.
4. Tải lại trang đổi code.

## Cách dùng

1. Mở trang đổi code và đăng nhập. Nếu trang đã mở từ trước khi cài extension, hãy tải lại trang.
2. Bấm biểu tượng extension để mở thanh bên.
3. Dán danh sách code, mỗi dòng một code hoặc cách nhau bằng dấu phẩy. Code bị trùng sẽ tự được bỏ.
4. Chọn thời gian nghỉ giữa hai code (mặc định 3 giây, ít nhất 1 giây) rồi bấm Bắt đầu.
5. Bạn có thể Tạm dừng, Tiếp tục hoặc Dừng bất cứ lúc nào. Đóng thanh bên thì việc đổi code vẫn
   chạy tiếp.
6. Để lấy lại một nhóm code, bấm nút lọc (✅ ⚠️ ❌ ❓ Chờ) hoặc gõ vào ô tìm, rồi bấm Copy. Bấm vào
   một dòng nếu chỉ cần copy code đó.

Nếu bạn đóng tab đổi code hoặc tab bị mất kết nối, extension sẽ dừng và báo lỗi. Mở hoặc tải lại
trang rồi bấm Tiếp tục.

## Ý nghĩa kết quả

| Kết quả | Nghĩa |
|---|---|
| ✅ Thành công | Đổi code thành công |
| ⚠️ Đã đổi rồi | Tài khoản của bạn đã đổi một code cùng loại trước đó |
| ❌ Hết lượt | Code đã hết lượt đổi |
| ❌ Không hợp lệ | Code sai hoặc không tồn tại |
| ⏳ Thao tác quá nhanh | Trang báo đổi quá nhanh. Extension tự nghỉ lâu hơn (tối đa 30 giây) và thử lại tối đa 3 lần |
| ❓ Không phản hồi | Đợi 15 giây vẫn không có kết quả, kể cả sau khi đã thử lại một lần |
| ❓ kèm một câu thông báo | Trang trả về một thông báo extension chưa biết. Rê chuột lên dòng đó để xem nguyên văn |
| ❓ Chưa rõ (có thể đã đổi) | Extension bị trình duyệt tắt đúng lúc đang gửi code này. Extension không tự gửi lại, bạn hãy kiểm tra trong game |

## Lưu ý

Extension không lưu thông tin đăng nhập của bạn. Dù vậy, đừng gửi cho ai ảnh chụp màn hình
DevTools (tab Network) khi đang mở trang đổi code, vì trong đó có mã đăng nhập tài khoản.
