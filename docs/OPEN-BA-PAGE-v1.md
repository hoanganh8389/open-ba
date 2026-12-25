# Hợp đồng trang nghiệp vụ Open BA v1

<!-- [2026-12-25 07:46 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES — bước 1: hợp đồng nguồn trang open_ba_page_source@1, phác mô hình open_ba_page@1 -->

Tài liệu này là hợp đồng của **nguồn trang** (`open_ba_page_source@1`), tức tệp `trang/<chủ đề>.json`. Lý do có hợp đồng này và các quyết định đi kèm nằm ở [TRANG-NGHIEP-VU.md](TRANG-NGHIEP-VU.md). Bộ kiểm là `tools/pages.mjs`, test ở `test/pages.test.mjs`, và `npm run check` chạy cả hai.

| Định dạng | Ai viết | Trạng thái |
|---|---|---|
| `open_ba_page_source@1` | Người viết nghiệp vụ, trong `trang/` | **Dùng được** (bước 1) |
| `open_ba_page@1` | Công cụ dựng (`npm run build`), từ nguồn trang + Silk + bằng chứng | Phác thảo, chốt ở bước 2 (sau CUTOVER C3) |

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

## 4. `open_ba_page@1` (phác thảo, chốt ở bước 2)

Công cụ dựng đọc nguồn trang, rồi thêm:

- `silks[]`: tên, phiên bản, `sharing`, ý định và nội dung quy tắc, nhưng **chỉ khi Silk có `sharing: library`**. Silk chưa đồng ý chỉ còn `ref` và nhãn "Silk chưa công khai". Mọi quy tắc trỏ vào Silk đó cũng chỉ còn mã, không có chữ.
- `progress[].status`: suy từ `evidence` theo bảng dưới (theo TRANG-NGHIEP-VU.md mục 5.4).

| Bằng chứng | Nhãn |
|---|---|
| Silk `implementation: complete` và có biên nhận LL4 | Đã có, đã kiểm |
| Silk `implementation: partial` hoặc `complete`, `verification: reported` | Đã có, chưa kiểm lại |
| `code` | Có mã, chưa có Silk |
| `plan` | Kế hoạch |
| không đọc được nguồn | Chưa đo |

- `built_from`: commit của open-ba và của mỗi repo nguồn, để dựng lại cho ra đúng bản đó.

Mô hình trang được ký cùng `library/` và plugin chỉ đồng bộ bản đã kiểm (ADR-0004). Plugin không bao giờ đọc thẳng `trang/*.json`.
