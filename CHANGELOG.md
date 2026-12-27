# Changelog

## Chưa phát hành

<!-- [2026-12-27 10:38 PM Johnny Chu - Chu Hoàng Anh] OBM-G4 -->
- Bí danh repo cho đợt đổi tên `hoanganh8389/open-silk` → `open-backend` (opensilk-growth `docs/OPEN-BACKEND-MIGRATION.md` §6, cổng G4): `config/repo-aliases.json` (cùng nội dung với `bizcity-platform/schema/repo-alias/repo-aliases.json`; test so khi có bản sao Platform) đọc qua `tools/repo-alias.mjs`. Tra (`npm run search`), `sync-sources` (thư mục checkout `open-backend`, `--src open-backend=…`, tệp `_silk/`, `code_refs`), `build-catalog`, `build-pages`, `pages` coi `open-backend` là `open-silk`: cùng mục, không ref hay tệp thứ hai; snapshot báo lỗi nếu hai tệp cùng ra một Silk. Khoá chuẩn `open-silk`, Silk ID, `library/` và lịch sử không đổi. Test: `test/repo-alias.test.mjs` (6 ca).

<!-- [2026-12-25 10:25 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES chắt từ Silk -->
- Trang chắt từ Silk (chủ chốt 2026-12-25): mỗi chủ đề có Silk trong `catalog/silk-map.tsv` mà chưa có `trang/` được dựng thành trang `origin: "silk"`, chỉ mang con trỏ Silk và trạng thái suy từ bằng chứng. 25 / 120 chủ đề có trang (1 viết tay, 24 chắt), 10 trong số đó có Silk đã công bố. Plugin cần bản đọc được `origin` (tracking-open-library 0.24.0). 95 chủ đề không có Silk ở `catalog/SILK-BACKLOG.md` (sinh, `--check`). Hợp đồng: `docs/OPEN-BA-PAGE-v1.md` mục 4.4.

<!-- [2026-12-25 08:33 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES 2b -->
- Trang nghiệp vụ, bước 2b: mô hình trang chuyển từ `catalog/pages/` vào `library/_ba/` và được ký cùng manifest của open-ba. `library-mirror` không đụng `library/_ba/` và từ chối nếu Platform có thư mục đó.

<!-- [2026-12-25 08:22 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-CUTOVER C3 -->
- CUTOVER C3: `library/` chiếu từ thư viện đã ký của Platform (thế hệ 42 @ `de9d3af9`, 82 tệp) bằng `tools/library-mirror.mjs` (`npm run mirror`); `library/manifest.json` của open-ba thế hệ 43, ký `open-ba-library-2026` bằng công cụ Platform. `.gitattributes`: `library/** -text`. Plugin vẫn đọc Platform tới C4.

<!-- [2026-12-25 08:17 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-CUTOVER C1 -->
- CUTOVER: ADR-0008 duyệt 2026-12-25, C1 ở bizcity-platform #316. Q-OBA-1 khoá cũ với `key_id` mới: `config/trusted-keys.json` thêm `open-ba-library-2026` (cùng khoá công khai, gắn `hoanganh8389/open-ba`). Q-OBA-2 theo đề xuất.

<!-- [2026-12-25 07:49 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES -->
- Trang nghiệp vụ, bước 1 (docs/TRANG-NGHIEP-VU.md mục 8): hợp đồng nguồn trang `open_ba_page_source@1` (docs/OPEN-BA-PAGE-v1.md), bộ kiểm `tools/pages.mjs` chạy trong `npm run check`, nguồn trang đầu tiên `trang/multi.internal.json` (chuyển kho nội bộ và loại trừ nội bộ, số liệu mẫu), mockup `docs/mockups/trang-nghiep-vu.html`. Chữ là dữ liệu (không HTML, không link ngoài `sources`), chặn số giống mã số thuế, không ghi trạng thái tay. Chưa dựng mô hình trang, chưa có gì trên bizcity.vn.

<!-- [2026-12-25 07:56 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES -->
- Trang nghiệp vụ, bước 2a (chủ duyệt mockup 2026-12-25): `npm run pages` (`tools/build-pages.mjs`) dựng `catalog/pages/<chủ đề>.json` theo `open_ba_page@1` và mục lục `catalog/pages/index.json`; `--check` nằm trong `npm run check`. Trạng thái tiến độ suy từ bằng chứng (Đã có, đã kiểm · Đã có, chưa kiểm lại · Mới có đặc tả · Có mã, chưa có Silk · Kế hoạch · Chưa đo), có câu lý do. Silk chỉ mang tên, ý định khi đã công bố kèm đồng ý và chữ ký VERIFIED; bản công bố cũ hơn nguồn bị đánh dấu `stale`. `sync-sources` ghi thêm trạng thái nguồn khai theo từng Silk (`declared`) và tệp mã có hay không (`code_refs`). Chưa ký `library/_ba/` (chờ CUTOVER C3).
- `sync-sources`: repo app (open-ketoan, open-cake, open-kiot) có cây làm việc không ở `--ref` ⇒ kinh nghiệm `REF_MISMATCH` kèm `repos_off_ref` (trước đó công cụ đọc nhầm nhánh, test thành "inaccessible", bài học tụt về candidate mà không báo); gọi công cụ open-silk bằng đường thật, chạy qua junction không còn ra rỗng.

## 0.2.0 — 2026-12-24

<!-- [2026-12-24 03:06 PM Johnny Chu - Chu Hoàng Anh] EXP-LOOP -->
- Vòng học kinh nghiệm: `sync-sources` chạy chính `kiem-loi-da-gap --json` của open-silk (khai repo app bằng `--kho`) và ghi con trỏ các bài học đã nối Silk: mã lỗi, trạng thái, mức học, đối chứng đỏ/xanh, Silk, property, test, tóm tắt ≤ 200 ký tự. open-silk không ở đúng `--ref` ⇒ `REF_MISMATCH`, không đoán.
- `search` trả thêm `failures`: tra được theo mã L-…, Silk, tên test hay chữ mô tả lỗi; bài học chưa khép vòng có cảnh báo `OPEN_FAILURE`.
- Scoreboard đo BA-CLOSE (trước là UNKNOWN): bài học nối Silk, đã sửa có test, đối chứng đỏ/xanh, có property, verified bằng biên nhận chạy, vòng khép kín, tăng trưởng theo ngày. "Khép kín" chưa phải "đã dùng lại ở repo khác" (BA-REUSE vẫn UNKNOWN).

## 0.1.0 — 2026-12-22

<!-- [2026-12-22 01:26 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-INIT -->
- Khởi tạo Open BA (Open Business Analysis), tách thư viện nghiệp vụ khỏi bizcity-platform thành repo độc lập (chủ chốt 2026-12-22: tách cả nơi ký, MIT, public).
- Bản đồ 20 nhóm × 6 chủ đề (120 ô, 35 P0 bán lẻ / đa đơn vị), ánh xạ 31 con trỏ Silk (13 đã công bố có ký).
- 4 playbook nháp: chốt ngày cửa hàng, giao dịch nội bộ, FEFO, đối chiếu công nợ. Chưa có chuyên gia duyệt.
- Công cụ: tra theo ý định có từ chối an toàn, câu tra vàng, đồng bộ con trỏ có kiểm chữ ký bằng công cụ Platform, scoreboard hằng ngày (M1–M5 từ Platform, Failure Ledger từ open-silk).
- Kế hoạch dời nơi công bố có ký sang open-ba: docs/CUTOVER.md (C0 xong; C1–C6 chờ ADR và chữ chốt).
