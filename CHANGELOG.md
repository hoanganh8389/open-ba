# Changelog

## Chưa phát hành

<!-- [2026-12-25 07:49 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES -->
- Trang nghiệp vụ, bước 1 (docs/TRANG-NGHIEP-VU.md mục 8): hợp đồng nguồn trang `open_ba_page_source@1` (docs/OPEN-BA-PAGE-v1.md), bộ kiểm `tools/pages.mjs` chạy trong `npm run check`, nguồn trang đầu tiên `trang/multi.internal.json` (chuyển kho nội bộ và loại trừ nội bộ, số liệu mẫu), mockup `docs/mockups/trang-nghiep-vu.html`. Chữ là dữ liệu (không HTML, không link ngoài `sources`), chặn số giống mã số thuế, không ghi trạng thái tay. Chưa dựng mô hình trang, chưa có gì trên bizcity.vn.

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
