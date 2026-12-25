# Trang nghiệp vụ Open BA trên bizcity.vn

<!-- [2026-12-25 07:37 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES — phân tích và đề xuất: menu /open-ba/ và trang nghiệp vụ sinh tự động từ Silk -->

**Trạng thái: đã chốt** (chủ dự án 2026-12-25: "đồng ý theo đề xuất", cả sáu câu ở mục 9). Đang làm bước 1 (mục 8). Không đổi đường dẫn website, không triển khai tự động.

<!-- [2026-12-25 07:41 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES — chủ chốt cả sáu câu theo đề xuất -->

## 1. Yêu cầu

Chủ dự án (2026-12-25):

1. Merge open-ba #7 (scoreboard LL3 / LL4 = 11). **Đã làm** (`419b399c`).
2. Thêm menu và đường dẫn **Open BA** trên bizcity.vn, do plugin [tracking-open-library](https://github.com/hoanganh8389/tracking-open-library) phục vụ.
3. Từ Silk, **tự sinh** các trang nghiệp vụ chi tiết, giống tài liệu PDF mẫu mà chủ dự án gửi kèm.

Tài liệu mẫu là bản PDF 7 trang về chuyển kho nội bộ và loại trừ nội bộ, của một chuỗi bán lẻ có nhiều chi nhánh khác MST. Theo AGENTS.md mục 7, tên khách hàng, tên người lập và số liệu của tài liệu đó không chép vào repo này. Dưới đây chỉ mô tả cấu trúc của nó.

## 2. Hiện trạng (đọc ở `main` ngày 2026-12-25)

| Nơi | Đã có | Nguồn |
|---|---|---|
| Plugin tracking-open-library 0.21.3 | Tên hiển thị Open BA từ 0.21.2. Đường dẫn vẫn là `/open-library/…` (tra cứu, `silks/`, `silk/<owner>/<repo>/<id>/`, `repos/`, `agents/`, `impact/`, `benchmark/`, bản `vi/`) và `/tracking-open-library/…`. Trang Silk hiện ý định, cảnh báo, quy tắc kèm link nguồn | `CHANGELOG.md` 0.21.2; `includes/wp/class-tol-silk-page.php` |
| Dữ liệu trang Silk | `library/_silk/<repo>.json` do bizcity-platform công bố và ký. Plugin chỉ đọc bản đã kiểm (projection, có thể dựng lại; ADR-0004). open-ketoan có 12 sợi đã công bố, ghim ở commit `b68e8fe6`, cũ hơn Silk hiện hành (`inventory.stock-transfer` đã lên 0.3.0) | bizcity-platform `library/_silk/open-ketoan.json` |
| Open BA (repo này) | Bản đồ chủ đề (`catalog/domains.tsv`), bản đồ Silk (`catalog/silk-map.tsv`), 4 playbook nháp (trong đó có `multi.internal`, đúng chủ đề của tài liệu mẫu), tra cứu, scoreboard | `catalog/`, `playbooks/` |
| Chuyển nơi công bố | C0 xong. C1–C6 (Open BA tự ký và công bố `library/`, plugin 0.22.0 đọc nguồn open-ba) chưa làm. Q-OBA-3 (đường `/open-ba/`) còn mở | `docs/CUTOVER.md` |
| open-ketoan | Kỹ năng `business-specification`: khuôn 20 mục, xuất PDF (`xuat-pdf.mjs`, `mau-pdf.css`). Tài liệu luồng `docs/nghiep-vu/70-loai-tru-noi-bo.md`. Mã có ACC99L, ACC99H, BH32 | `skills/business-specification/`, `docs/nghiep-vu/` |

Ba Silk liên quan tới tài liệu mẫu:

| Silk | Phiên bản | Hiện thực · kiểm · nghiệm thu | Chia sẻ |
|---|---|---|---|
| `inventory.stock-transfer` | 0.3.0 | partial · reported · pending | `library`: nội dung được đăng công khai |
| `accounting.internal-unit-boundary` | 0.2.0 | partial · reported · not-recorded | `repo`: **chưa được đăng** |
| `cash.internal-transfer` | 0.2.0 | partial · reported · not-recorded | `repo`: **chưa được đăng** |

Bảng loại trừ nội bộ (ACC99L) và Lần hợp nhất (ACC99H) đã có trong mã nhưng **chưa có Silk** nào mô tả.

## 3. Tài liệu mẫu gồm những phần nào, lấy từ đâu

| Phần của trang mẫu | Trang cần gì | Nguồn hiện có | Còn thiếu |
|---|---|---|---|
| Đầu trang, một câu | Tên nghiệp vụ, ý định | `intent` của Silk, mục 1 của khuôn 20 mục | — |
| Hiện trạng · Đã có · Tiếp theo | Ba cột | "Đã có" suy được từ `implementation` / `verification` / `acceptance` của Silk và nghiệm thu | Chưa có trường "tiếp theo"; tài liệu mẫu gõ tay |
| Luồng 5 bước | Bước: ai, làm gì, sổ ghi gì | Silk chỉ có một dòng trạng thái (`draft → shipped → …`); luồng đủ nằm ở `docs/nghiep-vu/70-…` dạng chữ | Cần khối luồng có cấu trúc |
| Bảng sổ nội bộ / sổ thuế | Trường hợp · chứng từ · hạch toán | Quy tắc `R01…` của Silk (tài khoản theo khoá cấu hình, ghi số mặc định) | Chưa có bảng hai sổ dạng dữ liệu |
| Màn theo vai (HO, chi nhánh xuất, chi nhánh nhận) | Thẻ số, bảng, nhãn trạng thái, nút, ghi rõ "đã có" hay "mẫu đề xuất" | Mockup HTML trong tài liệu PDF | Chưa có định dạng màn an toàn để hiển thị trên web (mục 5.3) |
| Bảng tiến độ | Hạng mục, nội dung, trạng thái | Gõ tay trong tài liệu mẫu | Trạng thái phải suy từ bằng chứng (mục 5.4) |
| Ghi chú cuối trang | "Số liệu minh hoạ", màn nào là màn thật | Gõ tay | — |

Kết luận: Silk hiện chỉ đủ dữ liệu cho khoảng một phần ba trang mẫu (ý định, quy tắc, trạng thái). Phần còn lại (luồng có cấu trúc, bảng hai sổ, màn theo vai, tiến độ) cần thêm một lớp dữ liệu.

## 4. Khoảng trống

| Mã | Khoảng trống | Hệ quả nếu bỏ qua |
|---|---|---|
| G1 | Chưa có định dạng dữ liệu cho "trang nghiệp vụ" (luồng, bảng hai sổ, màn, tiến độ) | Không sinh tự động được; lại phải gõ tay như bản PDF |
| G2 | Hai trong ba Silk liên quan đang `sharing: repo`; ACC99L / ACC99H chưa có Silk | Trang công khai chỉ hiện được phần chuyển kho |
| G3 | Silk đã công bố ghim ở commit cũ (`b68e8fe6`) | Trang mới hiện quy tắc cũ (R01 trước 0.3.0) |
| G4 | Mockup trong PDF là HTML tự do | Đưa thẳng HTML lên bizcity.vn là lỗ XSS và có thể lọt dữ liệu khách |
| G5 | Trạng thái tiến độ gõ tay ("đã lên hệ thống") | Trái luật "trạng thái ghi đúng như mã nguồn", không kiểm được |
| G6 | Tài liệu mẫu có tên khách hàng, MST và số liệu thật hoặc gần thật | Không được đăng; AGENTS.md mục 7 |
| G7 | Nơi công bố đang chuyển (C1–C6) | Làm trên Platform bây giờ thì phải làm lại khi chuyển sang open-ba |

## 5. Thiết kế đề xuất

### 5.1 Ba cách sinh trang

| Cách | Mô tả | Đánh giá |
|---|---|---|
| A | Plugin đọc thẳng Markdown / HTML ở GitHub rồi hiện | Loại: bỏ qua bước kiểm chữ ký, trái ADR-0004 (WordPress chỉ giữ projection), lọt HTML |
| **B** | Nguồn trang nằm ở repo; bên công bố dựng **mô hình trang** dạng JSON, ký cùng `library/`; plugin đồng bộ bản đã kiểm rồi hiện bằng khuôn của chính nó | **Đề xuất.** Cùng đường với trang Silk hiện có, dựng lại được, không có HTML từ nguồn |
| C | Tải tệp PDF lên làm tệp đính kèm | Loại: không tự sinh, không tìm được, không cập nhật theo Silk |

### 5.2 Luồng dữ liệu (cách B)

```text
open-ketoan: Silk (.silk.md, sharing: library) + quy tắc + bằng chứng
open-ba:     trang/<topic>.json  (chủ đề, Silk dùng, luồng, bảng hai sổ, màn, ví dụ)  ── nguồn, người viết
                 │  npm run build (open-ba)
                 ▼
library/_ba/<topic>.json    open_ba_page@1  (sinh, không sửa tay; Silk chưa đồng ý ⇒ chỉ còn tên + link repo)
                 │  công bố có ký (bizcity-platform hiện nay; open-ba sau C3)
                 ▼
library/_ba/<topic>.json ──▶ plugin đồng bộ, kiểm chữ ký ──▶ /open-ba/<chủ đề>/  (+ bản /vi/ hoặc /en/ theo Q-BA-3)
```

Mô hình trang `open_ba_page@1` (đề xuất), mỗi khối nối về nguồn ở commit ghim:

| Khối | Nội dung | Nguồn |
|---|---|---|
| `header` | Tiêu đề, một câu, chủ đề, ngày dựng, thế hệ thư viện | playbook + Silk `intent` |
| `status` | Ba cột hiện trạng · đã có · tiếp theo | "Đã có" suy từ Silk; "Tiếp theo" từ nguồn trang |
| `flow` | Các bước: vai, việc, chứng từ, trạng thái sau bước | nguồn trang, mỗi bước trỏ quy tắc Silk |
| `ledgers` | Bảng sổ nội bộ / sổ thuế: trường hợp, chứng từ, hạch toán | quy tắc Silk; tài khoản ghi theo khoá cấu hình kèm "mặc định" |
| `screens` | Màn theo vai, ghép từ phần tử cho phép: thẻ số, bảng, nhãn, nút (chỉ nhãn), ghi chú | nguồn trang; mỗi màn gắn nhãn `existing` hoặc `proposed` |
| `progress` | Hạng mục, nội dung, trạng thái | suy từ bằng chứng (mục 5.4) |
| `sources` | Silk, phiên bản, commit, đồng ý | Silk front matter |

### 5.3 Màn hình: dữ liệu, không phải HTML

- Plugin chỉ vẽ các phần tử trong danh sách cho phép: `kpi`, `table`, `badge`, `button`, `note`, `flow-step`. Mọi chữ được thoát ký tự; không có HTML, script hay link từ nguồn.
- Mỗi màn ghi rõ một trong hai nhãn: **"Màn có trên phần mềm"** (chỉ khi Silk ghi có hiện thực và có test) hoặc **"Màn mẫu đề xuất"**.
- Số trên màn là số mẫu, có nhãn "Số liệu minh hoạ". Không dùng số của khách.

### 5.4 Trạng thái tiến độ suy từ bằng chứng

| Nhãn trên trang | Điều kiện | Nguồn |
|---|---|---|
| Đã có, đã kiểm | Silk `implementation: complete` và bài học / test có biên nhận (LL4) | Silk + `silk.mjs loop` |
| Đã có, chưa kiểm lại | `implementation: partial` hoặc `complete`, `verification: reported` | Silk |
| Đang làm | Có claim hoặc PR mở ở repo nguồn | CLAIMS của repo nguồn |
| Kế hoạch | Chỉ có trong nguồn trang | nguồn trang |
| Chưa đo | Không đủ dữ liệu | — |

Trang không bao giờ ghi "đã lên hệ thống" khi không có nguồn chứng minh.

### 5.5 Đường dẫn và menu

- Thêm nhánh mới `/open-ba/` cho trang nghiệp vụ: `/open-ba/` (danh sách chủ đề theo miền nghiệp vụ, lấy từ `catalog/domains.tsv`) và `/open-ba/<miền>/<chủ đề>/` (một trang nghiệp vụ, ví dụ `/open-ba/multi/internal/`).
- Không đổi các đường `/open-library/…` hiện có. Chuyển 301 hay không là Q-OBA-3, quyết riêng.
- Menu: plugin tạo trang gốc; mục **Open BA** trên menu chính của bizcity.vn thêm trong *Giao diện → Menu*. Chủ dự án tự làm khi triển khai.
- Luật đường dẫn làm như các trang hiện có của plugin (`add_rewrite_rule` theo trang gốc, chỉ làm mới luật khi danh sách luật đổi); có bản tiếng Việt và tiếng Anh.

## 6. Luật phải giữ

- Không đưa dữ liệu khách (tên, MST, số liệu thật) vào repo hay trang công khai. Tài liệu mẫu chỉ dùng làm khuôn.
- Silk chưa có đồng ý (`sharing: repo`) thì trang chỉ hiện tên và link về repo, không hiện nội dung.
- Không bịa tài khoản, thuế suất, tên màn. Tài khoản lấy từ quy tắc Silk, ghi "mặc định".
- Giọng OpenSilk (R-OPENSILK-VOICE): không con số hiệu quả khi chưa có benchmark. Không ghi "verified" cho Silk còn nháp.
- Trang là projection: xoá và dựng lại được từ dữ liệu đã ký.
- Không triển khai tự động. Chủ dự án tự đưa plugin lên bizcity.vn.

## 7. Áp vào tài liệu mẫu (chuyển kho nội bộ)

| Phần | Đăng được ngay | Cần gì trước |
|---|---|---|
| Ý định, quy tắc chuyển kho | Có (`inventory.stock-transfer` đã đồng ý) | Công bố lại ở commit mới (G3) |
| Ranh giới đơn vị, chuyển tiền nội bộ | Không | Người được ghi công đồng ý, đổi sang `sharing: library` |
| Bảng loại trừ ACC99L, Lần hợp nhất ACC99H | Không | Lập Silk ở open-ketoan (CREATE), qua Native Intake |
| Bot sổ thuế (hoá đơn bán buôn, phiếu nhập mua) | Chỉ ở dạng "Kế hoạch" | Silk khi có mã; Silk `inventory.stock-transfer` R06 hiện ghi "chưa có mã" |
| Ba màn theo vai | Chỉ ở dạng "Màn mẫu đề xuất", số mẫu mới | Viết lại số; bỏ tên chi nhánh, tên khách |

## 8. Kế hoạch (bốn bước, mỗi bước một PR)

| Bước | Việc | Repo | Kiểm |
|---|---|---|---|
| 1 | Hợp đồng `open_ba_page@1` (schema + ví dụ) và nguồn trang đầu tiên `trang/multi.internal.json`, dựng từ playbook có sẵn + Silk đã đồng ý; mockup HTML của trang `/open-ba/` và một trang chủ đề, đủ ca bình thường / thiếu dữ liệu / Silk chưa đồng ý | open-ba | `npm run check`; chủ duyệt mockup |
| 2a | `npm run pages` sinh `catalog/pages/*.json` (`open_ba_page@1`), trạng thái suy từ bằng chứng. **Xong 2026-12-25** <!-- [2026-12-25 07:56 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES — chủ duyệt mockup, làm bước 2 phần không cần C3 --> | open-ba | `npm run check` (`build-pages --check`, vector test) |
| 2b | Công bố có ký vào `library/_ba/`. **Xong 2026-12-25** <!-- [2026-12-25 08:33 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES 2b --> | open-ba (sau C3) | verify VERIFIED |
| 3 | Plugin: đồng bộ `_ba`, luật `/open-ba/…`, khuôn vẽ các phần tử cho phép, bản vi / en. **Xong 2026-12-25** (0.23.0, lên bizcity.vn). Trang chắt từ Silk cho mọi chủ đề có Silk: mục 4.4 của OPEN-BA-PAGE-v1 <!-- [2026-12-25 10:25 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES chắt từ Silk --> | tracking-open-library | `tests/run.php`; tự kiểm trên trình duyệt (bảng PASS / FAIL / SKIP) |
| 4 | Chủ dự án triển khai, thêm mục menu; ghi kết quả | bizcity.vn | kiểm từ ngoài: trang 200, không có HTML lạ, nhãn trạng thái đúng |

Song song, ở open-ketoan (lane nghiệp vụ, không thuộc việc này): đồng ý cho hai Silk còn `repo`, lập Silk cho ACC99L / ACC99H.

## 9. Điều đã quyết

Chủ dự án chốt ngày 2026-12-25: cả sáu câu theo cột Đề xuất.

| Mã | Câu hỏi | Đã chốt (theo đề xuất) | Chặn bước |
|---|---|---|---|
| Q-BA-1 | Có đăng nội dung nghiệp vụ dựa trên tài liệu của khách hàng không, và ở mức nào? | Chỉ dùng làm khuôn; trang công khai dùng số và tên mẫu | 1 |
| Q-BA-2 | Làm trước hay sau khi chuyển nơi công bố (C1–C4)? | Bước 1 làm ngay (chỉ ở open-ba); bước 2–3 sau C3, để không làm hai lần | 2 |
| Q-BA-3 | Ngôn ngữ mặc định của `/open-ba/`? Plugin hiện để tiếng Anh ở đường gốc, tiếng Việt ở `/vi/` | Trang nghiệp vụ tiếng Việt ở đường gốc (nội dung nguồn là tiếng Việt), tiếng Anh ở `/en/` khi có bản dịch | 3 |
| Q-BA-4 | Nguồn trang nằm ở open-ba (`trang/`) hay ở repo nghiệp vụ (open-ketoan `docs/dac-ta-nghiep-vu/`)? | open-ba cho trang trung lập theo chủ đề; repo nghiệp vụ giữ đặc tả 20 mục của app | 1 |
| Q-OBA-3 | `/open-library/` chuyển 301 sang `/open-ba/` hay giữ song song? (đã có ở CUTOVER.md) | Giữ song song tới sau C4 | không |
| Q-BA-5 | Mục menu Open BA đặt ở đâu trên menu chính? | Cạnh mục Open Library nếu menu đang có (chưa kiểm menu thật), hoặc thay nó sau Q-OBA-3 | 4 |

## 10. Nguồn

- Plugin: tracking-open-library `main` `a9ae6e4` (0.21.3) — `README.md`, `CHANGELOG.md`, `includes/wp/class-tol-silk-page.php`, `includes/wp/class-tol-projection.php`.
- bizcity-platform `main` — `library/_silk/open-ketoan.json`; ADR-0004.
- open-ketoan `main` `70de1a3ec` — `docs/silk/*.silk.md`, `docs/silk/CONSENT.md`, `docs/nghiep-vu/70-loai-tru-noi-bo.md`, `skills/business-specification/`.
- open-ba `main` `419b399c` — `docs/CUTOVER.md`, `playbooks/multi.internal.md`, `catalog/`.
- Tài liệu mẫu của chủ dự án (PDF, 7 trang, ngày 25/12/2026): không lưu trong repo.
