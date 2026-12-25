# Dời nơi công bố thư viện có ký: bizcity-platform → open-ba
<!-- [2026-12-22 01:26 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-CUTOVER — chủ chốt 2026-12-22: tách cả nơi ký sang open-ba; kế hoạch theo đợt, có đường lùi -->

**Trạng thái: kế hoạch.** Quyết định của chủ dự án ngày 2026-12-22: Open BA tách khỏi bizcity-platform **kể cả nơi ký và công bố** `library/`. Tài liệu này là đề xuất cách làm; thay đổi chuẩn và công cụ đi bằng ADR + PR ở bizcity-platform trước (R-PLAT-7), plugin đi bằng PR ở tracking-open-library. Không đợt nào chạy trên sản xuất khi chưa có chữ chốt của chủ.

## 1. Hiện trạng (đọc ngày 2026-12-22)

| Thứ | Giá trị | Ở đâu |
|---|---|---|
| Manifest thư viện | `bizcity_library_manifest@1`, thế hệ 41, ký 2026-12-16, `source_sha` 7d08a74 | bizcity-platform `library/manifest.json` (main bbb0e46) |
| Bên công bố | `publisher.repo_slug = hoanganh8389/bizcity-platform`, chuỗi cứng trong `buildManifest` | bizcity-platform `tools/library-activity.mjs` |
| Khoá | `bizcity-library-2026` (ed25519), khoá riêng ở máy chủ dự án `~/.bizcity-keys/`, ngoài repo | plugin `TOL_Config::BUILTIN_TRUSTED_KEYS` |
| Plugin đọc từ | `BOL_SOURCE_BASE` = raw.githubusercontent.com/hoanganh8389/bizcity-platform, `BOL_SOURCE_REPO` = hoanganh8389/bizcity-platform | tracking-open-library 0.21.1 (main 1683679) |
| Plugin chặn | `repo_slug` hoặc `publisher.repo_slug` ≠ `BOL_SOURCE_REPO` ⇒ QUARANTINED; thế hệ lùi ⇒ QUARANTINED; khoá gắn đúng một `publisher_repo_slug` ⇒ khác thì `WRONG_PUBLISHER` | `class-tol-sync.php::judge`, `class-tol-rules.php::signature_state` |

Kiểm lại hôm nay bằng công cụ của Platform: chữ ký thế hệ 41 **VERIFIED** với khoá công khai ở [config/trusted-keys.json](../config/trusted-keys.json); 6 tệp Silk khớp sha256 của manifest.

## 2. Giữ nguyên (không đổi trong mọi đợt)

Khuôn `bizcity_library_*@1`, định danh tài sản, `capability_key` Silk, đường `/open-library/…`, REST `/wp-json/bizcity-library/v1`, shortcode `[bizcity_open_library]`, bảng `bol_*`, HMAC webhook, slug plugin, khoá cũ `bizcity-library-2026` (không thu hồi khi chưa xong đợt C5). Không nhờ ai sửa `wp-config.php` của bizcity.vn.

## 3. Các đợt

| Đợt | Việc | Ai / ở đâu | Điều kiện qua |
|---|---|---|---|
| **C0** | Repo open-ba: bản đồ, playbook, tra cứu, scoreboard, con trỏ tới thư viện đang ký ở Platform | open-ba (xong) | `npm run check` ĐẠT |
| **C1** | ADR ở Platform: open-ba là nơi công bố `library/`. Công cụ publish nhận `--publisher <owner/repo>` và `--root <thư mục>` thay chuỗi cứng; vector test cho publisher khác; khuôn manifest không đổi. open-ba gọi công cụ Platform ghim SHA (không chép công cụ) | bizcity-platform PR (docs trước, code sau). **ADR-0008 duyệt 2026-12-25; mã: bizcity-platform #316** <!-- [2026-12-25 08:17 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-CUTOVER C1 --> | `npm test`, `silk.mjs --self-test`, `standard-check` ĐẠT |
| **C2** | Mục khoá tin cậy `open-ba-library-2026` gắn `publisher_repo_slug = hoanganh8389/open-ba`, **cùng khoá công khai và khoá riêng với Platform** (Q-OBA-1). Đã vào `config/trusted-keys.json` và `LIB_TRUSTED` của Platform; plugin nhận ở C4 <!-- [2026-12-25 08:17 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-CUTOVER C1 --> | chủ dự án chạy thử ký trên máy có khoá | `publish-library --publisher hoanganh8389/open-ba` ký ra VERIFIED |
| **C3** | Công bố song song: `open-ba/library/` chiếu từ cùng dữ liệu, manifest `repo_slug = hoanganh8389/open-ba` + `repo_id` thật, **thế hệ = thế hệ Platform đang hoạt động + 1**, ký khoá mới. Platform vẫn công bố, plugin vẫn đọc Platform | open-ba PR. **Dữ liệu chiếu từ Platform thế hệ 42 @ `de9d3af9` bằng `npm run mirror`, manifest open-ba thế hệ 43 ký `open-ba-library-2026` (2026-12-25)** <!-- [2026-12-25 08:22 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-CUTOVER C3 --> | verify VERIFIED; plugin `tests/run.php` chạy `judge` với nguồn open-ba trên staging (2026-12-25: `judge` thuần chạy trên máy, PHP 8.1 và 7.4, 5/5 ĐẠT; staging chưa chạy) |
| **C4** | Plugin 0.22.0: mặc định nguồn = open-ba, khoá nhúng có cả hai khoá; nhãn hiển thị Open BA | tracking-open-library PR; **chủ tự triển khai** | kiểm đường cũ, VI, ETag, chữ ký, phát lại, thế hệ, last-good, thu hồi, lùi bản |
| **C5** | Platform thôi công bố: `library/` đóng băng ở thế hệ cuối + `library/MOVED.md` trỏ open-ba; công cụ tra của Platform đọc open-ba; khối AGENTS chung đổi link | bizcity-platform PR | không agent nào còn đọc thế hệ cũ như bản mới (kiểm `INDEX_STALE`) |
| **C6** | Danh sách repo nhận webhook (`library/repos.json`) đi theo `library/` sang open-ba; thêm open-ba với `repo_id` thật và tệp đồng ý | open-ba PR | `npm run audit` (Growth) 0 lỗi |

## 4. Bẫy thế hệ và đường lùi

Plugin lưu **một** thế hệ đang hoạt động, không tách theo bên công bố. Sau C4, thế hệ đang hoạt động là của open-ba (N+1). Muốn lùi về Platform thì:

1. Platform ký một thế hệ **lớn hơn** thế hệ cao nhất của open-ba (khoá cũ vẫn active), rồi
2. cài lại plugin 0.21.1 (mặc định nguồn Platform).

Vì vậy trong lúc song song, **hai bên dùng chung một bộ đếm thế hệ**: lần công bố nào cũng lấy `max(thế hệ Platform, thế hệ open-ba) + 1`.

<!-- [2026-12-25 08:22 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-CUTOVER C3 --> **Bẫy đã thấy ở C3:** `publish-library` của Platform (mặc định, kể cả `library-refresh`) chưa biết thế hệ của open-ba, nên lần công bố kế tiếp của Platform cũng ra 43, cùng số với open-ba mà khác `scope_hash`. Plugin còn đọc Platform nên chưa hại; nhưng **trước khi triển khai C4**, chạy lại `npm run mirror -- --write` rồi ký open-ba với `--after <manifest Platform mới nhất>` để open-ba lớn hơn thế hệ cuối của Platform. Muốn chặn hẳn: Platform đọc manifest open-ba khi công bố (việc riêng ở Platform).

Đường lùi từng đợt:

| Đợt | Lùi | Mất dữ liệu? |
|---|---|---|
| C3 | Xoá `library/` ở open-ba; Platform vẫn là nguồn | không |
| C4 | Platform ký thế hệ cao hơn + cài lại plugin cũ. Lỗi đồng bộ trong lúc chờ ⇒ plugin giữ thế hệ tốt gần nhất, trang báo STALE sau 2 giờ | không |
| C5 | Bỏ `MOVED.md`, Platform công bố lại | không |

## 5. Trước khi triển khai C4 lên bizcity.vn

Chạy trên VPS (chỉ đọc), xem site có tự đặt nguồn hay khoá không. Có thì giá trị trong `wp-config.php` thắng mặc định của plugin; khi đó dừng và báo chủ, **không** tự sửa:

```bash
grep -nE "BOL_SOURCE_(BASE|REF|REPO)|BOL_TRUSTED_KEYS|BOL_ALLOWED_HOSTS" /www/wwwroot/huongnguyen.vibeyeu.com.vn/wp-config.php || echo "không đặt — dùng mặc định của plugin"
```

## 6. Câu hỏi còn mở cho chủ dự án

- Q-OBA-1: dùng khoá mới `open-ba-library-2026` (đề xuất: mỗi bên công bố một khoá) hay ký lại bằng khoá cũ với `key_id` mới? **Đã chốt 2026-12-25: khoá cũ, `key_id` mới** (ADR-0008 quyết định 4: lộ khoá riêng là mất cả hai bên). <!-- [2026-12-25 08:17 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-CUTOVER C1 -->
- Q-OBA-2: sau C5, `library/` ở Platform giữ đóng băng bao lâu trước khi xoá (đề xuất: ít nhất một bản phát hành open-silk)? **Đã chốt 2026-12-25: theo đề xuất.** <!-- [2026-12-25 08:17 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-CUTOVER C1 -->
- Q-OBA-3: đường `/open-ba/` trên bizcity.vn: thêm song song và chuyển 301 từ `/open-library/` theo từng đường sau khi đã kiểm đủ, hay giữ `/open-library/` làm đường chính? **Đã chốt 2026-12-25: giữ song song tới sau C4;** trang nghiệp vụ mới ở nhánh `/open-ba/` (docs/TRANG-NGHIEP-VU.md). <!-- [2026-12-25 07:41 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES — Q-OBA-3 chốt theo đề xuất -->
