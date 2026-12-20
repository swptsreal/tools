# Useful Tools

Useful Tools là bộ công cụ web chạy offline, gom các tiện ích thường dùng vào một nơi để thao tác nhanh ngay trên trình duyệt.

## Mục Đích

Dự án giúp xử lý các tác vụ nhỏ hằng ngày mà không cần mở nhiều website khác nhau:

- Xem trước Mermaid diagram.
- Xem trước Markdown.
- Format, convert, encode/decode dữ liệu.
- Xử lý và chuyển đổi ảnh ngay trên trình duyệt.
- Tạo nhanh UUID, password, hash hoặc dữ liệu mẫu.
- Làm việc hoàn toàn cục bộ, không gửi dữ liệu ra ngoài.

## Tính Năng Chính

- Chạy offline sau khi mở app.
- Không cần backend, không gọi API ngoài.
- Giao diện đơn giản: header, sidebar, vùng làm việc và footer.
- Tool tách riêng theo từng nhóm, dễ tìm và dễ mở rộng.
- Hỗ trợ copy, tải file, kéo-thả file và lưu bản nháp cục bộ tùy từng tool.
- Các tool dùng split editor có thanh chức năng riêng trong panel trái; mọi xử lý vẫn chạy cục bộ trong trình duyệt.

## Cài Đặt

```bash
npm install
```

## Chạy Development

```bash
npm run dev
```

Mở app theo URL hiển thị trong terminal, thường là:

```text
http://localhost:5173
```

## Build Production

```bash
npm run build
```

Mặc định build sử dụng tên miền chính thức `https://tools.sonpt.dev` cho thẻ `canonical`, Open Graph, `sitemap.xml` và `robots.txt` (không bị ghi đè bởi preview URL của Cloudflare Pages). Có thể tùy biến bằng biến môi trường `VITE_SITE_URL`:

```bash
VITE_SITE_URL=https://tools.sonpt.dev npm run build
```

Lệnh build sẽ tự động sinh:
- `dist/sitemap.xml` và `dist/robots.txt` cho toàn bộ 37 công cụ.
- `dist/tools/<id>.html` (file phẳng để Cloudflare Pages phục vụ trực tiếp HTTP 200 tại `/tools/<id>` không redirect `308`) đã pre-render sẵn `<title>`, `<meta name="description">`, Open Graph, Twitter Card và JSON-LD riêng cho từng công cụ.

## Xem Bản Build

```bash
npm run preview
```

## Tools Hiện Có

### Mermaid Preview

Viết và xem trước Mermaid diagram trực tiếp trong trình duyệt.

Tác dụng:

- Preview flowchart, sequence diagram, class diagram, mindmap.
- Kiểm tra nhanh lỗi cú pháp Mermaid.
- Zoom, fullscreen và xuất kết quả khi cần.

### Markdown Preview

Viết Markdown và xem kết quả render ngay lập tức.

Tác dụng:

- Soạn README, note, tài liệu ngắn.
- Preview bảng, code block, heading, list.
- Hỗ trợ Mermaid block trong Markdown.
- Xuất bản preview trực tiếp ra PDF.

### Preview

- Mermaid Preview
- Markdown Preview
- YAML Preview: xem OpenAPI bằng Swagger UI hoặc cây YAML thường offline.

### Formatter

- JSON Formatter
- SQL Formatter
- HTML Formatter
- CSS Formatter
- XML Formatter
- JSON Compare

### Converter

- JSON YAML Converter: đổi JSON sang YAML và YAML đơn giản sang JSON.
- CSV JSON Converter: đổi CSV sang JSON array và JSON array sang CSV.
- Timestamp Converter: đổi Unix timestamp sang ngày giờ và ngược lại.
- Color Converter: đổi HEX, RGB, HSL và HSV.

### Image

- Image Converter: đổi PNG, JPEG, WebP và chỉnh quality, xem dung lượng trước/sau.
- Image Resizer: đổi kích thước ảnh, giữ tỉ lệ khung hình và chọn định dạng đầu ra.
- Image Base64: chuyển ảnh sang Base64 data URL và giải mã Base64 trở lại ảnh.

### Encoder / Decoder

- Base64 Encoder Decoder: mã hóa và giải mã Base64, hỗ trợ Unicode.
- URL Encoder Decoder: mã hóa, giải mã URL và xem nhanh query string.
- HTML Entity Encoder Decoder: mã hóa và giải mã HTML entities.
- JWT Decoder: đọc header/payload JWT offline, không xác minh chữ ký.

### Generator

- Hash Generator: tạo SHA-1, SHA-256, SHA-384 và SHA-512 từ text.
- UUID Generator: tạo một hoặc nhiều UUID v4 ngẫu nhiên offline.
- Password Generator: tạo mật khẩu theo độ dài và nhóm ký tự đã chọn.
- JWT Secret Generator: tạo secret base64url để dùng cho JWT signing.
- Fake Data Generator: tạo JSON records giả để dùng thử UI, demo hoặc test thủ công.

### Text

- Text Diff: so sánh 2 đoạn text và hiển thị dòng thêm/xóa.
- Sort Lines: sắp xếp dòng tăng/giảm, có tùy chọn trim, bỏ dòng rỗng, không phân biệt hoa thường.
- Remove Duplicate Lines: xóa dòng trùng, giữ lần xuất hiện đầu tiên.
- Case Converter: đổi lower/upper/title/sentence/camel/pascal/snake/kebab case.
- Word/Character Counter: đếm ký tự, từ, dòng, đoạn, byte.

### Developer Tools

- Regex Tester: test regex, highlight matches, groups, flags và replace preview.
- Cron Expression Helper: giải thích cron expression và preview các lần chạy tiếp theo.
- MIME Type Lookup: tra extension ↔ MIME type và copy header mẫu.
- URL Parser: tách protocol, host, path, query params, hash và rebuild URL.
- Unit Converter: đổi length, weight, temperature, storage, speed, area và volume.
- Number Base Converter: đổi binary, decimal, hex, octal và ASCII view.
- Escape / Unescape: escape JSON string, JavaScript string, regex và shell text.

## Tools Sẽ Có

### Security / Identity Tools

- QR Code Generator: tạo QR từ text, URL hoặc WiFi config và tải PNG/SVG.
- TOTP Generator: tạo mã OTP từ secret local để test luồng 2FA.

### Text

- Lorem Ipsum Generator: tạo words, sentences hoặc paragraphs theo số lượng.
- Text Extractor: lấy emails, URLs, phone numbers hoặc numbers từ văn bản.

## Nguyên Tắc Hoạt Động

- Dữ liệu được xử lý trên máy người dùng.
- Không upload nội dung lên server.
- Không yêu cầu đăng nhập.
- Không phụ thuộc internet cho các thao tác chính.
- Mỗi tool tập trung giải quyết một việc cụ thể thật nhanh.

## Định Hướng UI/UX

- Màu sắc cơ bản, dễ nhìn.
- Ít thao tác nhất có thể.
- Kết quả phản hồi nhanh.
- Nút copy/tải xuống đặt gần kết quả.
- Có ví dụ mặc định để dùng thử ngay.
