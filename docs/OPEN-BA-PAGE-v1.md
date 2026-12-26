# Hợp đồng trang nghiệp vụ Open BA v1

<!-- [2026-12-25 07:46 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES — bước 1: hợp đồng nguồn trang open_ba_page_source@1, phác mô hình open_ba_page@1 -->

Tài liệu này là hợp đồng của **nguồn trang** (`open_ba_page_source@1`), tức tệp `trang/<chủ đề>.json`. Lý do có hợp đồng này và các quyết định đi kèm nằm ở [TRANG-NGHIEP-VU.md](TRANG-NGHIEP-VU.md). Bộ kiểm là `tools/pages.mjs`, test ở `test/pages.test.mjs`, và `npm run check` chạy cả hai.

| Định dạng | Ai viết | Trạng thái |
|---|---|---|
| `open_ba_page_source@1` | Người viết nghiệp vụ, trong `trang/` | **Dùng được** (bước 1) |
| `open_ba_page@1` | `npm run pages` (`tools/build-pages.mjs`), từ nguồn trang + `catalog/upstream-snapshot.json` | **Dùng được** (bước 2); chưa ký, ký cùng `library/` khi có CUTOVER C3 |

## 1. Nguyên tắc

1. **Chữ là dữ liệu.** Mọi giá trị chữ là văn bản thuần. Không có thẻ HTML, thực thể `&#…`, `javascript:` / `data:` / `vbscript:`. Link chỉ được đặt ở `sources`. Plugin thoát ký tự khi vẽ và chỉ vẽ các khối trong danh sách cho phép.
2. **Không dữ liệu khách** (AGENTS.md mục 7). Số và tên trên trang đều là số mẫu, và `sample_data` phải là `true`. Bộ kiểm chặn chuỗi giống mã số thuế (10 số, hoặc 10-3 số). Số tiền mẫu viết có dấu chấm (`400.000.000`).
3. **Không ghi trạng thái tay.** Không có khoá `status`, ở đầu tệp cũng như trong từng mục tiến độ. Mỗi mục tiến độ trỏ đúng một bằng chứng; nhãn trạng thái do bước 2 suy ra (mục 4).
4. **Mọi quy tắc trỏ về Silk đã khai.** Quy tắc viết `owner/repo:silk-id#Rnn`, và Silk đó phải có trong `silks`.
5. **Màn "có trên phần mềm" phải có Silk làm bằng chứng.** Không có Silk thì màn là `proposed` ("Màn mẫu đề xuất"), kể cả khi mã đã có màn đó.

## 2. `open_ba_page_source@1`

Tệp: `trang/<topic>.json`. Tên tệp phải trùng `topic`, và `topic` phải có trong `catalog/domains.tsv`.

| Khoá | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `schema` | `"open_ba_page_source@1"` | có | |
| `topic` | chuỗi | có | mã chủ đề, ví dụ `multi.internal` |
| `title` | chữ ≤ 120 | có | |
| `summary` | chữ ≤ 400 | có | một đoạn: trang giải quyết việc gì |
| `sample_data` | `true` | có | |
| `silks` | mảng ≥ 1 `{ref, role}` | có | `ref` = `owner/repo:silk-id`, không trùng; `role` = Silk này lo phần nào |
| `next` | mảng chữ | có | việc kế tiếp, viết như câu |
| `flow` | mảng ≥ 1 `{id, actor, action, result, rules?}` | có | các bước nghiệp vụ theo thứ tự |
| `ledgers` | mảng `{id, title, rows}` | có | bảng sổ (ví dụ sổ nội bộ, sổ thuế) |
| `screens` | mảng `{id, role, title, kind, evidence?, blocks}` | có | màn theo vai |
| `progress` | mảng `{id, item, detail, evidence}` | có | bảng tiến độ |
| `sources` | mảng `{label, url}` | không | link GitHub ghim commit (`blob` hoặc `tree` / sha) |

Khoá khác bị từ chối. `id` là chữ thường, số và gạch nối, và không trùng trong cùng một mảng.

### 2.1 Dòng sổ

`{case, documents, entry, basis, rules?}`

- `basis: "silk"`: dòng này lấy từ quy tắc Silk, và cần ít nhất một `rules`.
- `basis: "template"`: dòng này lấy từ tài liệu mẫu, chưa có Silk. Trang hiện nhãn "Theo tài liệu mẫu". Được kèm `rules` để chỉ quy tắc gần nhất.

Tài khoản ghi bằng khoá cấu hình kèm số mặc định (ví dụ `goods_in_transit`, mặc định 1579), không ghi cứng số tài khoản như sự thật của mọi đơn vị.

### 2.2 Màn và khối

`kind`:

- `existing` → nhãn **"Màn có trên phần mềm"**; bắt buộc có `evidence` là một Silk đã khai.
- `proposed` → nhãn **"Màn mẫu đề xuất"**.

Mỗi khối có `type` là một trong bốn loại dưới đây, và có thể kèm `title`:

| `type` | Nội dung |
|---|---|
| `kpi` | `items`: `{value ≤ 40, label, tone?}` |
| `table` | `columns` (chữ ≤ 40), `rows`: mỗi hàng có đúng số ô bằng số cột |
| `note` | `text` |
| `steps` | `items`: mảng chữ |

Ô của bảng là một trong: chữ ≤ 120 · `{badge, tone}` · `{button}`. `button` chỉ là nhãn minh hoạ: không có `href`, không có hành động. `tone` thuộc `ok | warn | bad | info | mute`; mỗi ứng dụng tự gắn tone với màu trong brandbook của mình.

### 2.3 Bằng chứng tiến độ

Mỗi mục `progress` có `evidence` là **đúng một** trong:

| Dạng | Nghĩa |
|---|---|
| `{ "silk": "owner/repo:silk-id" }` | Silk đã khai; trạng thái đọc từ Silk |
| `{ "code": "owner/repo:đường/dẫn/tệp" }` | Có mã nhưng chưa có Silk; không có `..` |
| `{ "plan": true }` | Chỉ là kế hoạch |

## 3. Ví dụ

[`trang/multi.internal.json`](../trang/multi.internal.json): chuyển kho nội bộ và loại trừ nội bộ. Trang này lấy cấu trúc của một tài liệu nghiệp vụ khách hàng gửi (quyết định Q-BA-1: tài liệu khách chỉ làm khuôn); toàn bộ số, tên đơn vị và số phiếu đều là mẫu mới.

Mockup cách trang hiện trên bizcity.vn: [`docs/mockups/trang-nghiep-vu.html`](mockups/trang-nghiep-vu.html).

## 4. `open_ba_page@1`

<!-- [2026-12-25 07:55 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES — bước 2: chốt open_ba_page@1 theo bản dựng thật -->

Tệp: `library/_ba/<topic>.json` và mục lục `library/_ba/index.json` <!-- [2026-12-25 08:33 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES 2b --> (trước 2b ở `catalog/pages/`) (`open_ba_pages_index@1`: 20 miền, mọi chủ đề, `page` là đường dẫn hoặc `null`). Dựng bằng `npm run pages`; `node tools/build-pages.mjs --check` (trong `npm run check`) báo lỗi khi bản đã commit lệch bản dựng lại. Bản dựng không chứa giờ chạy: cùng nguồn ra cùng byte.

Đầu vào duy nhất ngoài nguồn trang là snapshot do `npm run sync` ghi. Bộ dựng không đọc repo nguồn, không gọi mạng.

| Khoá | Lấy từ |
|---|---|
| `path` | `/open-ba/<miền>/<phần sau dấu chấm>/`, ví dụ `/open-ba/multi/internal/` |
| `domain`, `topic_title` | `catalog/domains.tsv` (vi, en) |
| `title`, `summary`, `flow`, `ledgers`, `screens`, `next`, `sources` | nguồn trang, đã kiểm |
| `silks[]` | `ref`, `repo`, `id`, `role`, `public`, `version_source`; khi `public` thêm `title`, `intent`, `version_published`, `url`, `consent`, `stale` |
| `…rules[]` | `{ref, rule, public}` |
| `progress[].status`, `status_label`, `why` | suy từ `evidence` (mục 4.2) |
| `*_label` | chữ nhãn vi / en, một chỗ duy nhất trong `tools/build-pages.mjs` |
| `built_from` | sha256 nguồn trang, giờ snapshot, bên công bố (commit, thế hệ, chữ ký), commit từng repo nguồn |

### 4.1 Silk công khai

Silk là `public` khi nằm trong thư viện có ký, chữ ký `VERIFIED` và bản băm khớp manifest. Thiếu một điều kiện thì mọi Silk của trang đều không công khai. Silk không công khai chỉ còn con trỏ và phiên bản nguồn khai; không có tên, ý định, link.

`stale: true` khi bản đã công bố khác phiên bản nguồn đang khai (ví dụ công bố 0.2.0, nguồn 0.3.0). Trang nên báo "bản thư viện cũ hơn nguồn".

**Khác bản phác:** mô hình không chép chữ quy tắc. Quy tắc chỉ mang mã (`R04`) và cờ `public`. Plugin lấy chữ quy tắc của Silk công khai từ bản Silk có ký nó đã đồng bộ (`library/_silk/`), để chữ quy tắc chỉ có một nguồn và `sync-sources` giữ đúng luật "chỉ con trỏ, không chép nội dung".

### 4.2 Trạng thái tiến độ

| Bằng chứng | Điều kiện (nguồn khai trong `docs/silk/index.json`) | `status` | Nhãn |
|---|---|---|---|
| `silk` | `implementation: implemented` và `verification: run` | `VERIFIED` | Đã có, đã kiểm |
| `silk` | `implemented` hoặc `partial`, trường hợp còn lại | `BUILT` | Đã có, chưa kiểm lại |
| `silk` | `spec-only` | `SPEC` | Mới có đặc tả |
| `code` | tệp có ở commit nguồn (`code_refs` của snapshot) | `CODE` | Có mã, chưa có Silk |
| `plan` | — | `PLAN` | Kế hoạch |
| mọi dạng | không đọc được index, không có id, tệp không có, chưa đồng bộ, giá trị lạ | `UNKNOWN` | Chưa đo |

`why` ghi lý do bằng một câu (ví dụ "Nguồn khai implementation partial, verification reported."). Vector: `test/build-pages.test.mjs`.

**Khác bản phác:** điều kiện "đã kiểm" dùng `verification: run` do nguồn khai, không dùng biên nhận LL4. Biên nhận LL4 gắn với bài học và tệp test, chưa gắn với Silk; khi có liên kết đó thì thêm thành điều kiện chặt hơn, không nới.

### 4.4 Trang chắt từ Silk

<!-- [2026-12-25 10:25 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES chắt từ Silk — chủ chốt 2026-12-25: mọi chủ đề có Silk đều có trang; chủ đề không có Silk vào backlog -->

Chủ đề có ít nhất một Silk trong `catalog/silk-map.tsv` mà chưa có nguồn trang viết tay thì `npm run pages` dựng **trang chắt từ Silk**. Trang này dùng cùng khuôn `open_ba_page@1`, thêm khoá `origin: "silk"` (trang dựng từ `trang/` không có khoá này, nghĩa là `"source"`).

| Khoá | Trang chắt |
|---|---|
| `title`, `summary` | tên chủ đề; một câu sinh sẵn nói số Silk, số Silk đã công bố, và việc chưa có luồng theo vai, bảng sổ, màn hình |
| `silks` | như mục 4.1; `role` = tên Silk khi công bố, không thì `Silk <id> của <repo>` |
| `flow`, `ledgers`, `screens`, `sources` | rỗng: không bịa |
| `progress` | mỗi Silk một mục, bằng chứng `{silk}`, trạng thái suy như mục 4.2 |
| `next` | viết nguồn trang; mỗi Silk chưa công bố thêm một việc xin đồng ý |
| `built_from.page_source` | `catalog/silk-map.tsv`, băm các dòng của chủ đề |

Nội dung (quy tắc, luồng, ví dụ, giới hạn, nghiệm thu) không chép vào mô hình: plugin đọc từ bản Silk có ký đã đồng bộ (`library/_silk/`), chỉ cho Silk công khai. Khi có `trang/<chủ đề>.json` thì trang viết tay thay trang chắt.

Chủ đề không có Silk nào nằm ở [`catalog/SILK-BACKLOG.md`](../catalog/SILK-BACKLOG.md) (sinh cùng `npm run pages`, `--check` báo lệch). Trang của chúng vẫn là "chưa có trang".

### 4.3 Chưa có

- ~~Ký và công bố `library/_ba/`~~: xong ở 2b <!-- [2026-12-25 08:33 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES 2b -->: `library/_ba/` nằm trong manifest có ký của open-ba. Plugin đọc được từ C4 (đổi nguồn sang open-ba); trước đó nó vẫn đọc Platform.
- Bản tiếng Anh của nội dung trang: nguồn trang chỉ có tiếng Việt (`language: "vi"`). Nhãn và tên miền / chủ đề đã có tiếng Anh. Trang `/en/` hiện nội dung tiếng Việt kèm thông báo cho tới khi nguồn trang có bản dịch.
