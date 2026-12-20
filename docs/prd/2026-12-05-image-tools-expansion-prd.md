# PRD: Mở rộng bộ công cụ xử lý ảnh offline

- **Trạng thái:** Draft đề xuất, chưa triển khai
- **Ngày:** 2026-12-05
- **Sản phẩm:** Useful Tools
- **Nhóm tính năng:** Image
- **Mục tiêu tài liệu:** Đề xuất danh mục tool ảnh mới, mức ưu tiên, phạm vi MVP và roadmap triển khai.

---

## 1. Tóm tắt điều hành

Useful Tools đã có 3 tool ảnh nền tảng: **Image Converter**, **Image Resizer**, **Image Base64**. Cả ba chạy offline bằng Canvas API, không upload dữ liệu.

Nghiên cứu thị trường cho thấy nhóm tool ảnh phổ biến tập trung vào 6 nhu cầu:

1. Nén ảnh, đặc biệt là nén theo dung lượng đích (100 KB, 500 KB, 1 MB).
2. Crop, resize, rotate và xuất ảnh theo preset mạng xã hội.
3. Tạo favicon / app icon / PWA icon cho developer.
4. Kiểm tra và xóa EXIF/GPS để bảo vệ quyền riêng tư.
5. So sánh ảnh trước/sau, tìm khác biệt pixel.
6. Chuyển ảnh sang PDF và các định dạng tài liệu.

Điểm khác biệt của Useful Tools không phải là chỉnh ảnh chuyên nghiệp như Photoshop/Canva, mà là **giải quyết một tác vụ ảnh cụ thể thật nhanh, không upload, không đăng nhập, không giới hạn server**.

PRD đề xuất 12 tool/nâng cấp, chia làm 3 release:

- **Release 1 — Quick wins:** Image Compressor nâng cấp, Crop & Rotate, Social Image Kit, Color Palette Extractor.
- **Release 2 — Developer & privacy:** Favicon & App Icon Generator, EXIF Viewer & Cleaner, Image Compare, Batch Optimizer.
- **Release 3 — Content & document:** Watermark & Overlay, Image Splitter, Image to PDF, Redact & Blur.

Ưu tiên trước mắt: **Image Compressor nâng cấp, Crop & Rotate, Social Image Kit, Favicon & App Icon Generator**.

---

## 2. Bối cảnh và vấn đề

### 2.1 Hiện trạng sản phẩm

Đã có:

- Upload ảnh, kéo-thả, preview.
- Convert PNG/JPEG/WebP.
- Resize theo kích thước, khóa tỉ lệ.
- Encode/decode Base64.
- Download file, hiển thị dung lượng trước/sau.
- Chạy local, không backend, có PWA.

Chưa có:

- Nén theo dung lượng đích.
- Batch nhiều ảnh.
- Crop trực quan.
- Preset kích thước mạng xã hội.
- Favicon/app icon.
- EXIF/metadata.
- So sánh ảnh.
- Watermark, split ảnh, PDF.
- Xóa/blur vùng nhạy cảm.

### 2.2 Khoảng trống thị trường

Các tool phổ biến như TinyPNG, iLoveIMG, Compressor.io, FreeConvert, Smallpdf và Canva thường:

- Upload ảnh lên server.
- Có giới hạn dung lượng/batch ở bản free.
- Cần đăng nhập hoặc trả phí cho batch lớn.
- Không phù hợp với ảnh riêng tư như giấy tờ, ảnh gia đình, ảnh có GPS.

Một số tool local-first như Squoosh, BulkPicTools, các EXIF viewer offline và PWA icon generator đã chứng minh nhu cầu **xử lý tại thiết bị**. Tuy nhiên chúng thường chỉ mạnh ở một nhóm chức năng.

Cơ hội của Useful Tools:

> Một bộ tool ảnh offline, giao diện thống nhất, xử lý nhanh các tác vụ phổ biến, không upload, không tài khoản, có batch và preset cho developer/content creator.

### 2.3 Tín hiệu nhu cầu từ nghiên cứu

- **Nén ảnh:** nhu cầu lớn nhất; người dùng thường cần "ảnh dưới 100 KB" cho form, visa, hồ sơ, website.
- **Privacy:** nhu cầu xóa GPS/EXIF trước khi chia sẻ ảnh ngày càng rõ.
- **Developer assets:** favicon, PWA icon, maskable icon, manifest snippet là tác vụ lặp lại.
- **Content creator:** preset OG image, Instagram, YouTube thumbnail, story.
- **Thiết kế/QA:** so sánh ảnh trước/sau, diff pixel.
- **Tài liệu:** ghép nhiều ảnh thành PDF vẫn là workflow phổ biến.

---

## 3. Mục tiêu và không phải mục tiêu

### 3.1 Mục tiêu

- Tăng độ phủ nhóm tool ảnh từ 3 lên 10–12 tool trong 3 release.
- Giữ nguyên nguyên tắc offline-first: ảnh không rời khỏi trình duyệt.
- Tái sử dụng pipeline Canvas hiện có, hạn chế dependency mới.
- Mỗi tool giải quyết một job rõ ràng, hoàn thành trong 1–3 bước chính.
- Hỗ trợ mobile/tablet/desktop, không tràn ngang.
- Có batch cho các tác vụ nén/chuyển đổi phổ biến.
- Có đường nâng cấp lên Web Worker/OffscreenCanvas khi ảnh lớn.

### 3.2 Không phải mục tiêu

- Không thay thế Photoshop, Canva, Lightroom.
- Không làm AI background remover/upscaler trong giai đoạn này.
- Không hỗ trợ HEIC/RAW/AVIF encoding ngay từ đầu nếu cần WASM nặng.
- Không đảm bảo ảnh thẻ/passport đúng tiêu chuẩn từng quốc gia.
- Không upload, không lưu ảnh người dùng trên server.
- Không xây hệ thống tài khoản, cloud storage, API công khai.

---

## 4. Người dùng và Jobs-to-be-Done

### 4.1 Persona chính

| Persona | Nhu cầu chính | Tool ưu tiên |
|---|---|---|
| Developer / designer | Favicon, PWA icon, OG image, so sánh asset | Favicon, Social Kit, Compare |
| Content creator | Ảnh đúng tỉ lệ, watermark, tách ảnh | Social Kit, Watermark, Splitter |
| Người dùng phổ thông | Nén ảnh, crop, đổi định dạng, gửi form | Compressor, Crop, Resizer |
| Người cần bảo mật | Xóa GPS/EXIF, blur thông tin | EXIF Cleaner, Redact |
| QA / reviewer | So sánh ảnh, kiểm tra khác biệt pixel | Image Compare |
| Nhân viên văn phòng | Ghép ảnh thành PDF | Image to PDF |

### 4.2 Jobs-to-be-Done

- "Tôi cần nén ảnh xuống dưới 100 KB nhưng vẫn đủ nét để upload form."
- "Tôi cần crop ảnh vuông 1080×1080 cho Instagram mà không bị méo."
- "Tôi cần bộ favicon và PWA icon từ một logo duy nhất."
- "Tôi cần kiểm tra ảnh có GPS trước khi gửi cho khách."
- "Tôi cần so sánh hai bản export để chắc chắn không lỗi."
- "Tôi cần ghép 5 ảnh thành một PDF gửi đi nhanh."

---

## 5. Nguyên tắc sản phẩm và ràng buộc

### 5.1 Nguyên tắc

1. **Local-first:** mọi xử lý ảnh diễn ra trong browser.
2. **Task-first:** mở tool là thấy ngay vùng upload và hành động chính.
3. **Một màn hình:** không bắt người dùng đi qua nhiều bước nếu không cần.
4. **Preview trước khi tải:** luôn cho thấy kết quả và dung lượng.
5. **Không làm mất dữ liệu âm thầm:** nếu re-encode làm mất metadata, phải cảnh báo.
6. **Tái sử dụng:** ưu tiên mở rộng `shared/utils/image.js` và component ảnh chung.
7. **Không upload:** không gọi API ngoài, không analytics chứa nội dung ảnh.

### 5.2 Ràng buộc kỹ thuật

- Canvas `toBlob()` hỗ trợ chắc chắn PNG; JPEG/WebP phụ thuộc browser.
- AVIF encode từ Canvas chưa phổ biến; cần WASM nếu muốn hỗ trợ.
- HEIC/RAW thường không decode được trực tiếp trong browser.
- Ảnh lớn có thể gây tốn RAM; cần giới hạn kích thước và batch.
- File ảnh không nên lưu vào `localStorage`; chỉ lưu settings/preset.
- Mobile cần thao tác crop/redact bằng touch.

### 5.3 Giới hạn đề xuất

- Tối đa **25 MB/ảnh** cho MVP.
- Tối đa **50 ảnh/batch** hoặc tổng **200 MB/batch**, tùy tool.
- Cạnh tối đa sau xử lý: **12.000 px** (giữ nhất quán với Image Resizer hiện tại).
- Nếu vượt giới hạn: báo lỗi rõ, không treo tab.

---

## 6. Kết quả nghiên cứu đối thủ

| Nhóm | Đại diện | Điểm mạnh | Hạn chế / khoảng trống |
|---|---|---|---|
| Nén & convert | TinyPNG, Squoosh, iLoveIMG, Compressor.io | Nén tốt, quen thuộc, có batch | Phần lớn upload; Squoosh mạnh nhưng thiên kỹ thuật, một ảnh |
| Resize/crop/social | iLoveIMG, Canva, fwip | Nhiều preset, dễ dùng | Upload; Canva quá nặng cho tác vụ nhỏ |
| Metadata/EXIF | Online EXIF Viewer, ExifTools | Xem/xóa GPS, có local | Ít tool tích hợp thành suite; parser phức tạp |
| Favicon/PWA icon | RealFaviconGenerator, PWA Builder | Đúng nhu cầu dev, có manifest | Thường upload; ít tool local đầy đủ |
| So sánh ảnh | DiffChecker, TwinLens | Slider, diff pixel, trực quan | Ít tích hợp với workflow resize/export |
| Palette | Adobe Color, Coolors | Trích màu đẹp, copy nhanh | Upload; ít preset CSS/dev |
| Ảnh → PDF | Smallpdf, Adobe, PDF24 | Ghép nhiều ảnh, page size | Upload; tool nặng, nhiều quảng cáo |

### Bài học rút ra

- **Privacy là lợi thế cạnh tranh rõ ràng** vì phần lớn đối thủ upload ảnh.
- **Batch và preset dung lượng** là tính năng người dùng thực sự tìm kiếm.
- **Developer assets** (favicon/PWA/OG) rất phù hợp với định vị "useful tools".
- **Không cần AI** để tạo giá trị; các tác vụ deterministic như crop, palette, EXIF, PDF đủ hữu ích.
- **Kết hợp nhiều tool nhỏ** trong cùng một app giúp người dùng quay lại.

---

## 7. Danh mục tool đề xuất và ưu tiên

### 7.1 Bảng ưu tiên RICE

Thang điểm 1–5. RICE = (Reach × Impact × Confidence) / Effort.

| # | Tool / nâng cấp | Reach | Impact | Confidence | Effort | RICE | Release |
|---|---|---:|---:|---:|---:|---:|---|
| 1 | Image Compressor nâng cấp (target size + batch nhẹ) | 5 | 5 | 5 | 2 | 62.5 | R1 |
| 2 | Crop & Rotate | 5 | 4 | 5 | 2 | 50.0 | R1 |
| 3 | Social Image Kit | 4 | 4 | 5 | 2 | 40.0 | R1 |
| 4 | Favicon & App Icon Generator | 4 | 4 | 5 | 2 | 40.0 | R2 |
| 5 | Color Palette Extractor | 4 | 3 | 5 | 2 | 30.0 | R1 |
| 6 | EXIF Viewer & Cleaner | 4 | 5 | 4 | 3 | 26.7 | R2 |
| 7 | Batch Optimizer (queue + ZIP) | 5 | 5 | 4 | 4 | 25.0 | R2 |
| 8 | Image Compare | 3 | 3 | 5 | 2 | 22.5 | R2 |
| 9 | Image Splitter | 3 | 3 | 5 | 2 | 22.5 | R3 |
| 10 | Watermark & Overlay | 4 | 4 | 4 | 3 | 21.3 | R3 |
| 11 | Image to PDF | 4 | 4 | 4 | 4 | 16.0 | R3 |
| 12 | Redact & Blur | 3 | 5 | 3 | 3 | 15.0 | R3 |

### 7.2 Khuyến nghị

**Làm ngay trong Release 1:**

- Nâng cấp Image Converter thành **Image Compressor** có preset dung lượng.
- Thêm **Crop & Rotate** vì tái sử dụng gần như toàn bộ pipeline Canvas.
- Thêm **Social Image Kit** vì phủ nhu cầu content creator và dev.
- Thêm **Color Palette Extractor** vì effort thấp, giá trị design/dev tốt.

**Release 2:**

- **Favicon & App Icon** tạo khác biệt cho developer.
- **EXIF Viewer & Cleaner** là tool privacy có impact cao.
- **Image Compare** và **Batch Optimizer** hoàn thiện workflow QA + xử lý nhiều ảnh.

**Release 3:**

- **Watermark**, **Image Splitter**, **Image to PDF**, **Redact & Blur**.
- Các tool này nặng hơn về UI/canvas hoặc cần dependency PDF/ZIP.

---

## 8. Đặc tả chi tiết từng tool

## 8.1 Image Compressor (nâng cấp Image Converter)

### Vấn đề

Người dùng thường không biết chọn quality bao nhiêu. Họ có một ràng buộc rõ ràng: "ảnh phải dưới 100 KB", "dưới 500 KB", hoặc "nhỏ hơn 1 MB".

### Người dùng

Người dùng phổ thông, ứng viên làm hồ sơ/visa, content creator, dev cần tối ưu ảnh web.

### MVP

- Upload 1–10 ảnh.
- Preset:
  - Balanced (quality ~80).
  - High quality (~90).
  - Smallest (~60).
  - Target size: 50 KB, 100 KB, 200 KB, 500 KB, 1 MB.
- Tự động giảm quality theo binary search để đạt target size.
- Chọn output: JPEG, WebP, giữ PNG nếu cần trong suốt.
- Hiển thị:
  - Dung lượng gốc.
  - Dung lượng sau nén.
  - % giảm.
  - Dimensions.
  - Quality đã dùng.
- Preview before/after bằng slider.
- Download từng ảnh hoặc ZIP.
- Cảnh báo nếu không thể đạt target size.

### UX flow

1. Kéo ảnh vào.
2. Chọn preset hoặc target size.
3. Xem preview và % giảm.
4. Bấm "Compress".
5. Download.

### Acceptance criteria

- Upload 3 ảnh PNG, chọn target 100 KB, tất cả output ≤ 100 KB hoặc có cảnh báo rõ.
- Output giữ đúng tỉ lệ và dimensions gốc.
- ZIP chứa đủ số file, tên file không trùng.
- Không có network request chứa dữ liệu ảnh.
- Ảnh 5 MP xử lý xong trong ≤ 2 giây trên desktop tầm trung.

### Kỹ thuật / rủi ro

- Binary search quality tối đa 5–7 lần thử.
- Nếu ảnh đã quá nhỏ, không nén thêm; hiển thị "Already optimized".
- WebP không hỗ trợ trên browser cũ: fallback JPEG và thông báo.
- Batch lớn cần Web Worker để không block UI.

### Effort

M. Ưu tiên cao nhất.

---

## 8.2 Crop & Rotate

### Vấn đề

Người dùng cần cắt ảnh theo tỉ lệ cụ thể, xoay ảnh bị nghiêng hoặc sai hướng, lật ảnh trước khi đăng/gửi.

### MVP

- Khung crop kéo-thả trên ảnh.
- Aspect ratio preset:
  - Free.
  - Original.
  - 1:1.
  - 4:3.
  - 3:4.
  - 16:9.
  - 9:16.
- Rotate 90° trái/phải.
- Flip ngang/dọc.
- Reset.
- Hiển thị kích thước vùng crop.
- Output format + quality.
- Preview kết quả và download.

### UX flow

1. Upload ảnh.
2. Kéo/resize khung crop.
3. Chọn tỉ lệ hoặc xoay/lật.
4. Bấm "Crop Image".
5. Download.

### Acceptance criteria

- Crop vùng 100×100 từ ảnh 400×300 cho output đúng 100×100.
- Rotate 90° đổi chiều rộng/cao đúng.
- Flip không làm thay đổi kích thước.
- Khôi phục được trạng thái ban đầu bằng Reset.
- Thao tác được bằng touch trên mobile.

### Kỹ thuật / rủi ro

- Canvas transform cho rotate/flip.
- Pointer events cho crop box.
- Cần chuẩn hóa EXIF orientation trước khi crop.
- Mobile handles cần vùng chạm tối thiểu 24–32 px.

### Effort

M. Ưu tiên cao.

---

## 8.3 Social Image Kit

### Vấn đề

Mỗi nền tảng có tỉ lệ/kích thước khác nhau. Người dùng phải nhớ 1200×630, 1080×1080, 1080×1920… hoặc tự crop thủ công.

### MVP

Preset:

- Open Graph / Facebook share: 1200×630.
- X/Twitter: 1200×675.
- Instagram post: 1080×1080.
- Instagram story/reel: 1080×1920.
- YouTube thumbnail: 1280×720.
- LinkedIn post: 1200×627.
- Avatar: 400×400.

Tính năng:

- Fit mode: Cover (crop) hoặc Contain (pad).
- Chọn background color cho Contain.
- Kéo ảnh để chọn focal point.
- Overlay safe area.
- Xuất một preset hoặc tất cả preset.
- Download từng file hoặc ZIP.

### Acceptance criteria

- Chọn OG 1200×630 cho output đúng 1200×630.
- Cover không méo ảnh; Contain giữ đủ ảnh và pad đúng màu.
- Focal point thay đổi vùng crop đúng.
- Xuất "all presets" tạo đủ file với tên rõ ràng.

### Kỹ thuật / rủi ro

- Tái sử dụng logic crop/resize.
- Cần giới hạn số preset xuất cùng lúc để tránh RAM.
- Có thể gộp vào Crop & Rotate dưới dạng "Preset" thay vì tool riêng; PRD đề xuất tool riêng vì UX và SEO rõ hơn.

### Effort

S–M.

---

## 8.4 Color Palette Extractor

### Vấn đề

Designer/dev cần lấy màu chủ đạo từ ảnh để làm brand palette, CSS variables, theme.

### MVP

- Upload ảnh.
- Trích 3–10 màu chủ đạo.
- Hiển thị HEX, RGB, HSL.
- Copy từng màu hoặc copy toàn bộ.
- Xuất CSS variables và JSON.
- Eyedropper: click lên ảnh để lấy màu chính xác.
- Bỏ qua pixel trong suốt.

### Acceptance criteria

- Ảnh có 3 màu rõ ràng trả về các swatch gần đúng.
- Copy CSS tạo danh sách `--color-1`, `--color-2`…
- Eyedropper trả đúng màu tại pixel click.
- Palette ổn định giữa các lần chạy cùng ảnh.

### Kỹ thuật / rủi ro

- Downscale ảnh về khoảng 100×100 trước khi quantize.
- Dùng median-cut hoặc k-means nhẹ; tránh loop quá lớn.
- Với ảnh gradient, cần giới hạn số màu để không nhiễu.

### Effort

S. Ưu tiên cao vì effort thấp.

---

## 8.5 Favicon & App Icon Generator

### Vấn đề

Developer cần nhiều kích thước icon cho browser, iOS, Android, PWA và manifest. Làm thủ công dễ thiếu file hoặc sai kích thước.

### MVP

- Upload logo/ảnh vuông.
- Preview trên các khung mask khác nhau.
- Generate:
  - favicon 16×16, 32×32, 48×48.
  - Apple touch icon 180×180.
  - PWA 192×192, 512×512.
  - Maskable 192×192, 512×512.
- Tùy chọn padding/safe zone cho maskable.
- Tùy chọn background color.
- Xuất file PNG và `favicon.ico` (PNG-in-ICO).
- Copy manifest snippet và HTML link tags.
- Download từng file hoặc ZIP.

### Acceptance criteria

- Ảnh 512×512 tạo đủ các kích thước trên.
- Maskable icon có safe zone, không cắt mất logo.
- `favicon.ico` mở được trong browser.
- Snippet manifest hợp lệ JSON.
- Không upload ảnh.

### Kỹ thuật / rủi ro

- ICO container có thể đóng gói PNG; không cần encode ICO bitmap phức tạp.
- ZIP cần dependency hoặc ZIP writer tối giản.
- Nếu ảnh gốc không vuông: yêu cầu crop hoặc pad.
- Có thể tách "Favicon" và "PWA Icon" thành 2 tab.

### Effort

M. Giá trị cao cho developer.

---

## 8.6 EXIF Viewer & Cleaner

### Vấn đề

Ảnh từ điện thoại thường chứa GPS, model máy, thời gian, serial. Người dùng có thể vô tình chia sẻ vị trí nhà/công ty.

### MVP

- Upload JPEG/PNG/WebP.
- Đọc metadata phổ biến:
  - Camera make/model.
  - Lens.
  - Date/time.
  - Exposure, ISO, aperture, focal length.
  - GPS (lat/long), nếu có.
  - Software.
  - Orientation.
- Privacy check:
  - Có GPS?
  - Có serial?
  - Có author/owner?
- Xóa metadata:
  - JPEG: strip APP segments, giữ pixel gốc nếu có thể.
  - PNG/WebP: re-encode hoặc strip chunk nếu hỗ trợ.
- Tùy chọn giữ color profile.
- Batch xóa metadata.
- Download file sạch + báo cáo metadata trước/sau.

### Acceptance criteria

- Ảnh JPEG có GPS hiển thị đúng tọa độ.
- File sau khi xóa không còn GPS/camera metadata.
- Ảnh sau xóa mở được và không thay đổi kích thước pixel.
- Có cảnh báo nếu re-encode làm giảm quality.
- Không upload.

### Kỹ thuật / rủi ro

- Đọc EXIF đầy đủ cần parser; có thể dùng `exifr` lazy-load.
- Strip JPEG bằng cách bỏ APP1/APP2… an toàn hơn re-encode.
- HEIC không decode được trực tiếp; ghi rõ ngoài phạm vi.
- Orientation: cần xử lý để ảnh không bị quay sau khi strip.

### Effort

M–L. Impact privacy cao.

---

## 8.7 Image Compare

### Vấn đề

Designer/QA cần so sánh hai phiên bản ảnh, kiểm tra khác biệt sau nén/export.

### MVP

- Upload 2 ảnh.
- Chế độ:
  - Side-by-side.
  - Slider reveal.
  - Fade.
  - Difference (pixel diff).
  - Onion skin.
- Sync zoom/pan.
- Similarity score.
- Highlight pixel khác biệt.
- Download ảnh diff PNG.
- Xử lý ảnh khác kích thước: cảnh báo hoặc pad.

### Acceptance criteria

- Hai ảnh giống nhau cho similarity 100% và diff rỗng.
- Một pixel khác cho diff được highlight.
- Slider kéo mượt trên desktop/mobile.
- Không upload.

### Kỹ thuật / rủi ro

- So sánh bằng ImageData; ảnh lớn cần downscale hoặc worker.
- Cần xử lý alpha channel.
- Không yêu cầu AI.

### Effort

S–M.

---

## 8.8 Batch Optimizer

### Vấn đề

Người dùng có nhiều ảnh cần resize/nén/convert cùng lúc; làm từng ảnh rất chậm.

### MVP

- Queue nhiều ảnh.
- Global settings: format, quality, max width/height, target size.
- Per-file override cho các trường hợp đặc biệt.
- Progress bar, trạng thái từng file.
- Cancel/retry.
- Download từng file hoặc ZIP.
- Rename pattern: `{name}-{width}x{height}.{ext}`.
- Giữ metadata? Mặc định không; có tùy chọn.

### Acceptance criteria

- 10 ảnh đầu vào tạo đủ 10 output.
- Một file lỗi không làm dừng cả batch; hiển thị lỗi riêng.
- Cancel dừng xử lý và không tạo file dở.
- ZIP đúng tên, đúng số lượng.
- UI không treo khi xử lý batch lớn.

### Kỹ thuật / rủi ro

- Web Worker + OffscreenCanvas.
- Giới hạn concurrency 1–2 để tránh OOM.
- ZIP dependency (ví dụ `fflate`) lazy-load.
- Cần dọn object URL sau mỗi file.

### Effort

L. Nên làm sau khi Compressor ổn định.

---

## 8.9 Watermark & Overlay

### Vấn đề

Content creator/e-commerce cần đóng watermark hoặc thêm text lên ảnh trước khi đăng.

### MVP

- Text watermark:
  - Nội dung.
  - Font family, size, color.
  - Opacity.
  - Rotate.
  - Shadow/stroke.
- Image watermark:
  - Upload logo.
  - Scale, opacity.
- Vị trí 9-grid hoặc kéo tự do.
- Tile watermark.
- Preview realtime.
- Output format/quality.
- Batch watermark (phase sau).

### Acceptance criteria

- Watermark hiển thị đúng vị trí/opacity.
- Text dài không tràn ra ngoài ảnh nếu chọn fit.
- Image watermark giữ tỉ lệ.
- Output không làm mất watermark sau khi download.

### Kỹ thuật / rủi ro

- Canvas text metrics.
- Font hệ thống khác nhau giữa máy; cần preview đúng.
- Batch + ảnh lớn cần worker.

### Effort

M.

---

## 8.10 Image Splitter

### Vấn đề

Người dùng cần tách ảnh thành lưới cho Instagram, puzzle, mockup hoặc in ấn.

### MVP

- Chọn rows/cols.
- Preset 2×2, 3×3, 1×3, 3×1.
- Gap và overlap.
- Preview đường cắt.
- Download từng tile hoặc ZIP.
- Tên file theo `{name}-r{row}-c{col}.png`.

### Acceptance criteria

- Ảnh 900×900, 3×3 tạo 9 tile 300×300.
- Gap/overlap thay đổi kích thước tile đúng.
- Tổng tile khớp rows × cols.
- ZIP đúng thứ tự.

### Kỹ thuật / rủi ro

- Canvas crop loop.
- ZIP dependency.
- Ảnh lẻ không chia hết cần xử lý phần dư.

### Effort

S.

---

## 8.11 Image to PDF

### Vấn đề

Người dùng cần ghép nhiều ảnh thành một PDF để gửi hồ sơ, hợp đồng, portfolio.

### MVP

- Upload nhiều ảnh.
- Sắp xếp thứ tự (kéo-thả).
- Chọn page size:
  - A4.
  - Letter.
  - Fit to image.
- Orientation: portrait/landscape/auto.
- Margin.
- Image fit: contain/cover.
- Quality/compression.
- Preview page.
- Download PDF.
- Tùy chọn metadata PDF (title/author).

### Acceptance criteria

- 3 ảnh tạo PDF 3 trang đúng thứ tự.
- Page size/margin/orientation đúng.
- Ảnh không bị méo khi chọn contain.
- PDF mở được trên Chrome/Edge/Acrobat.
- Không upload.

### Kỹ thuật / rủi ro

- Cần thư viện PDF (`pdf-lib`, `jspdf`) hoặc PDF writer tối giản.
- PNG transparency cần xử lý nền trắng.
- Dung lượng PDF có thể lớn; cần nén ảnh trước khi nhúng.
- Lazy-load thư viện để không tăng bundle chính.

### Effort

M–L.

---

## 8.12 Redact & Blur

### Vấn đề

Người dùng cần che mặt, biển số, số tài khoản, địa chỉ trước khi chia sẻ ảnh.

### MVP

- Upload ảnh.
- Vẽ vùng chọn hình chữ nhật.
- Chế độ:
  - Blur.
  - Pixelate.
  - Solid color.
- Kéo/resize vùng chọn.
- Undo/redo.
- Zoom/pan.
- Export ảnh đã che.
- Cảnh báo: đây là che thủ công, không phải AI detection.

### Acceptance criteria

- Vùng che không thể phục hồi chi tiết gốc từ file export.
- Undo/redo hoạt động.
- Nhiều vùng che cùng lúc.
- Export giữ đúng kích thước ảnh.

### Kỹ thuật / rủi ro

- Canvas filter blur có thể không đủ mạnh; pixelate an toàn hơn.
- History stack cần giới hạn.
- Không hứa "auto detect face".

### Effort

M.

---

## 9. Trải nghiệm và luồng chung

### 9.1 Layout

Mỗi tool ảnh giữ pattern hiện tại:

- Header: tên tool, mô tả, action chính, Download, Reset.
- Function bar: preset/format/quality.
- Left panel: upload + preview + metadata.
- Right panel: kết quả + so sánh dung lượng + download.

Với tool có editor (crop, redact), right panel có thể là canvas preview lớn; settings nằm ở toolbar hoặc panel trái.

### 9.2 Interaction

- Kéo-thả file.
- Click để chọn file.
- Keyboard:
  - Arrow để nudge crop/redaction.
  - Esc để hủy thao tác.
  - Ctrl/Cmd+Z undo nếu có editor.
- Mobile:
  - Handle lớn hơn.
  - Toolbar wrap.
  - Không tràn ngang.
  - Preview cao tối đa ~30–35vh.

### 9.3 Feedback

- Loading spinner khi xử lý.
- Progress cho batch.
- Toast success/error.
- Cảnh báo khi:
  - Không đạt target size.
  - Mất metadata.
  - Browser không hỗ trợ format.
  - Ảnh quá lớn.
  - Canvas export fallback PNG.

### 9.4 Empty states

- "Kéo ảnh vào đây hoặc chọn ảnh".
- Gợi ý định dạng hỗ trợ.
- Nêu rõ ảnh không được upload.

---

## 10. Yêu cầu phi chức năng

### 10.1 Hiệu năng

- Ảnh 5 MP: xử lý ≤ 2 giây cho resize/convert/nén.
- Ảnh 12 MP: ≤ 5 giây hoặc có progress.
- Batch 10 ảnh 5 MP: không treo UI; có progress/cancel.
- Palette extraction: ≤ 1 giây cho ảnh 5 MP (sau downscale).
- Không giữ object URL quá lâu; revoke khi thay ảnh/reset.

### 10.2 Bộ nhớ

- Giới hạn 25 MB/ảnh.
- Giới hạn batch theo tổng dung lượng, không chỉ số file.
- Cảnh báo trước khi xử lý ảnh > 50 MP.
- Dọn canvas/bitmap sau khi export.

### 10.3 Tương thích

- Chrome/Edge/Firefox/Safari phiên bản hiện hành.
- PNG/JPEG/WebP là core.
- GIF: chỉ frame đầu cho các tool canvas, trừ khi có tool GIF riêng.
- SVG: hỗ trợ convert nếu browser decode được; cảnh báo với SVG phức tạp.
- AVIF/HEIC: ngoài phạm vi trừ khi bổ sung WASM.

### 10.4 Bảo mật & riêng tư

- Không upload ảnh.
- Không ghi ảnh vào localStorage/IndexedDB.
- Không log nội dung file.
- Service worker không cache blob ảnh người dùng.
- Nếu thêm analytics, chỉ ghi event ẩn danh (tool id, success/fail), không ghi file name/path.

### 10.5 Accessibility

- Mọi input có label/aria-label.
- Upload hoạt động bằng keyboard.
- Crop/redaction có thao tác bàn phím cơ bản.
- Màu swatch có text HEX/RGB, không chỉ dựa vào màu.
- Contrast đạt WCAG AA cho text chính.

### 10.6 Chất lượng

- Default quality không làm ảnh bị artifact rõ.
- Khi nén theo target size, nếu không đạt thì báo rõ thay vì âm thầm vượt.
- Khi re-encode làm mất EXIF, phải thông báo.
- Không tự ý đổi orientation làm ảnh bị quay.

---

## 11. Kiến trúc kỹ thuật đề xuất

### 11.1 Mở rộng shared image utilities

`src/shared/utils/image.js` hiện có:

- `loadImageFile`, `loadImageUrl`
- `renderImageBlob`
- `downloadBlob`
- `dataUrlToBlob`
- format/size helpers

Đề xuất bổ sung:

- `createCanvas`
- `cropImage`
- `rotateImage`
- `flipImage`
- `fitImage` (cover/contain)
- `renderImageBlob` mở rộng cho crop/transform
- `stripJpegMetadata`
- `extractPalette`
- `buildIco`
- `createZip`
- `createPdf`

### 11.2 Shared components

- `ImageEditorCanvas`: crop/redact, handles, zoom/pan, touch.
- `ImagePresetPicker`: preset social/favicon.
- `ImageBatchQueue`: danh sách file, trạng thái, progress.
- `ImageSizeComparison`: before/after size.
- `ImageExportPanel`: format, filename pattern, download.

### 11.3 Hooks

- `useImageSource`: load/revoke object URL, metadata.
- `useImageJob`: trạng thái idle/processing/done/error.
- `useObjectUrl`: tự động revoke.
- `useBatchQueue`: queue, concurrency, cancel.

### 11.4 Web Worker

Chỉ thêm khi cần:

- Batch compression.
- Palette extraction.
- Image diff.
- PDF generation.

Worker dùng `OffscreenCanvas` nếu browser hỗ trợ; fallback main thread cho Safari cũ.

### 11.5 Dependency đề xuất

| Nhu cầu | Phương án | Ghi chú |
|---|---|---|
| ZIP | `fflate` | Nhỏ, nhanh, lazy-load |
| EXIF | `exifr` | Lazy-load; hoặc parser nội bộ nếu muốn no-deps |
| PDF | `pdf-lib` hoặc `jspdf` | Lazy-load; cần cân nhắc bundle |
| ICO | Tự viết PNG-in-ICO | Không cần dependency |
| Palette | Tự viết median-cut | Không cần dependency |
| Crop/watermark | Canvas API | Không cần dependency |

Nguyên tắc: **không thêm dependency vào bundle chính**; chỉ dynamic import trong tool tương ứng.

---

## 12. Kế hoạch phát hành

### Release 1 — Quick wins (dự kiến 2 tuần)

1. Nâng cấp Image Compressor.
2. Crop & Rotate.
3. Social Image Kit.
4. Color Palette Extractor.

**Kết quả:** tăng ngay độ hữu dụng cho người dùng phổ thông, creator và dev; không cần dependency mới.

### Release 2 — Developer & privacy (dự kiến 2–3 tuần)

1. Favicon & App Icon Generator.
2. EXIF Viewer & Cleaner.
3. Image Compare.
4. Batch Optimizer.

**Kết quả:** phủ nhóm developer asset + privacy + workflow nhiều ảnh.

### Release 3 — Content & document (dự kiến 3–4 tuần)

1. Watermark & Overlay.
2. Image Splitter.
3. Image to PDF.
4. Redact & Blur.

**Kết quả:** hoàn thiện bộ tool cho content creator, văn phòng và chia sẻ an toàn.

---

## 13. Đo lường thành công

### 13.1 Product metrics

- Tỷ lệ hoàn thành: file selected → export ≥ 70%.
- Tỷ lệ quay lại dùng tool ảnh trong 30 ngày ≥ 25%.
- Số tool ảnh được dùng/người dùng ≥ 2.
- Tỷ lệ lỗi xử lý < 2%.

### 13.2 Quality metrics

- Default compression giảm ≥ 40% với ảnh chụp, không artifact rõ.
- Target-size success rate ≥ 90% với ảnh thông thường.
- Crop/resize cho kết quả đúng pixel 100%.
- PDF mở được trên Chrome/Edge/Acrobat.
- EXIF cleaner loại bỏ 100% GPS/camera metadata đã nhận diện.

### 13.3 Performance metrics

- Median processing time cho ảnh 5 MP ≤ 2 giây.
- Không crash với batch 10 ảnh 5 MP.
- Không rò rỉ object URL sau 20 lần upload/reset.

### 13.4 Privacy metrics

- 0 network request chứa image blob/data URL trong E2E.
- Không có dữ liệu ảnh trong localStorage/IndexedDB.
- Không có telemetry chứa file name.

---

## 14. Rủi ro và giảm thiểu

| Rủi ro | Mức độ | Giảm thiểu |
|---|---|---|
| Ảnh lớn gây OOM | Cao | Giới hạn file/batch, worker, cảnh báo, giải phóng canvas |
| Browser không encode WebP/AVIF | Trung bình | Fallback PNG/JPEG, thông báo; AVIF để sau |
| Crop trên mobile khó dùng | Trung bình | Handle lớn, touch action, test Playwright mobile |
| EXIF parser phức tạp | Trung bình | Dùng `exifr` lazy-load; giới hạn format |
| PDF library tăng bundle | Trung bình | Lazy import, chỉ tải khi mở tool |
| ZIP library tăng bundle | Thấp | `fflate` nhỏ, lazy import |
| Người dùng hiểu nhầm Redact là AI | Cao | Ghi rõ "manual redaction"; không hứa auto detect |
| Watermark font khác nhau | Thấp | Preview bằng font hệ thống; cho chọn font phổ biến |
| Metadata bị mất khi convert | Trung bình | Cảnh báo rõ; tùy chọn giữ metadata nếu khả thi |
| Batch làm treo UI | Cao | Worker + progress + cancel + concurrency thấp |
| Target size không đạt | Trung bình | Báo rõ; gợi ý giảm dimensions hoặc đổi format |

---

## 15. Câu hỏi mở / quyết định cần chốt

1. Có chấp nhận thêm dependency lazy-load `fflate`, `exifr`, `pdf-lib` không?
2. Batch tối đa bao nhiêu ảnh và có cần ZIP ngay từ Release 1 không?
3. Có cần `favicon.ico` thật hay chỉ cần PNG + manifest snippet?
4. Có cần giao diện song ngữ Việt/Anh không?
5. Có cần lưu preset gần đây vào localStorage không?
6. Có cần PWA share target / file handler để mở ảnh trực tiếp từ hệ điều hành?
7. Có cần analytics privacy-safe để đo completion rate không?
8. Có cần hỗ trợ HEIC/AVIF trong 6–12 tháng tới không?
9. Giới hạn file/batch chính thức là bao nhiêu?
10. Có cần tool "Photo/ID Size Helper" riêng không, hay chỉ coi là preset của Crop + Compressor?

---

## 16. Nguồn tham khảo

- iLoveIMG — danh mục tool ảnh phổ biến: <https://www.iloveimg.com/>
- Squoosh — xử lý ảnh local, codec WASM: <https://squoosh.app/> và <https://web.dev/blog/squoosh-v2>
- MDN — `HTMLCanvasElement.toBlob()`: <https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob>
- Can I Use — AVIF: <https://caniuse.com/AVIF>
- Can I Use — WebCodecs: <https://caniuse.com/webcodecs>
- RealFaviconGenerator — favicon/PWA icon: <https://realfavicongenerator.net/>
- Online EXIF Viewer — xem/xóa metadata local: <https://onlineexifviewer.com/>
- ExifTools — metadata remover: <https://exiftools.com/metadata-remover>
- DiffChecker — so sánh ảnh: <https://www.diffchecker.com/image-compare/>
- Adobe Color — palette từ ảnh: <https://color.adobe.com/create/image>
- Smallpdf — image to PDF: <https://smallpdf.com/image-pdf>
- BulkPicTools — nén local, preset dung lượng: <https://bulkpictools.com/blog/best-free-image-compressors-no-upload>
- Compresso — so sánh công cụ nén local/upload: <https://www.compresso.xyz/blog/best-free-image-compressors>

---

## 17. Phụ lục: Tiêu chí “Definition of Done” cho mỗi tool

Một tool ảnh chỉ được coi là hoàn thành khi:

- [ ] Có E2E test cho luồng upload → xử lý → download.
- [ ] Có test cho lỗi file không hợp lệ/không hỗ trợ.
- [ ] Có test responsive mobile 390×844, tablet 768×1024, desktop 1280×800.
- [ ] Không tràn ngang, không overlap control.
- [ ] Có preview kết quả và dung lượng.
- [ ] Có reset/clear và cleanup object URL.
- [ ] Không upload/network request chứa ảnh.
- [ ] Có empty state và hướng dẫn ngắn.
- [ ] Có xử lý fallback format khi browser không hỗ trợ.
- [ ] README và registry được cập nhật.
- [ ] `npm run build` và `npm run test:e2e` pass.
