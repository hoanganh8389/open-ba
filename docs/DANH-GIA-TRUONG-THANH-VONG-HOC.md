# Đánh giá trưởng thành vòng học kinh nghiệm — điểm nghẽn, việc cần làm cho M4, M5

<!-- [2026-12-24 07:38 PM Johnny Chu - Chu Hoàng Anh] EXP-LOOP — đánh giá thang M1–M5 sau pilot L-233, L-228 … L-232, L-242 -->

Đo ngày 2026-12-24 ở các commit main: open-silk `5c1a4d962`, open-ketoan `4292540bc`, bizcity-platform `45b4fde3c`, open-ba `9b62ad165`.
Thang M1–M5 là của chuẩn Silk Thread (bizcity-platform `docs/standard/BIZCITY-SILK-THREAD-v1.md` §7d): **tính ra từ bằng chứng, không khai**, cộng dồn (hụt mức dưới thì không có mức trên), UNKNOWN / STALE không bao giờ là PASS.

Vòng học đang xét: **Failure Ledger → Property Test → One Silk → Open BA → Agent Adoption → Failure Ledger**.

## 1. Tóm tắt

Bảng đánh giá trước đây đọc theo **năng lực** (công cụ đã có chưa). Đọc theo **mức tính ra** (bằng chứng có trên main chưa) thì kết quả khác hẳn:

| Mức | Năng lực (đã có công cụ?) | Mức tính ra hôm nay (`silk.mjs maturity`) | Ghi chú |
|---|---|---|---|
| M1 Mapped | Có — Failure Ledger, Silk, chỉ mục, pin commit | **0 / 58 Silk** (open-silk 31, open-ketoan 27) | Cổng M1 cần người rà phạm vi: chưa Silk nào có dòng `silk-review` |
| M2 Verified | Có — test tính chất có hạt giống, đối chứng đỏ/xanh | **0** — cổng M2 UNKNOWN | Bằng chứng chạy chỉ nằm trên máy (`.bizcity/` bị git-ignore), CI khoá |
| M3 Observable | Có — scoreboard, biên nhận, `posting_log` | **0** | Phép kiểm chưa nối vào Silk (`CHECK_NOT_BOUND`) |
| M4 Transferable | Một phần — Open BA tra được bài học | **0** — `NO_VERIFIED_REUSE` ở mọi Silk | Tái dùng chỉ ghi bằng dòng `Silk: REUSE` trong commit, công cụ không đọc được |
| M5 Adaptive | Chưa đủ | **0** — `LEARNING_LOOP_OPEN` ở mọi Silk | Chưa vòng nào chạy lại sau ≥ 3 ngày, chưa có vòng đối chứng NO-OP |

Hai cách đọc không mâu thuẫn: hệ thống **đã có đủ dụng cụ cho M1–M3**, nhưng **chưa Silk nào đi hết cổng M1**, nên theo chuẩn mọi mức phía trên đều chưa tính. Việc gấp nhất không phải viết thêm công cụ mà là **đưa bằng chứng và lượt rà của người lên main**.

## 2. Số đo hôm nay

| Chỉ số | Giá trị | Nguồn |
|---|---:|---|
| Bài học trong Failure Ledger | 219 mã · đã sửa 163 · đã sửa có test 151 · nợ test 12 | `kiem-loi-da-gap --tang-truong` |
| Verified (có biên nhận chạy PASS) / đã sửa + luật | 9 / 199 | như trên |
| Vòng học khép kín (sửa + test + đối chứng đỏ/xanh + Silk + chỉ mục) | 7 (L-228 … L-233, L-242) | Open BA `catalog/SCOREBOARD.md` |
| Vòng học khép kín theo chuẩn M5 | 0 / 6 ở open-ketoan · không có dữ liệu ở open-silk | `silk.mjs maturity` |
| Bài học nối Silk | Open BA: 11 · Failure Ledger cột "Nối Silk": 0 / 199 | hai cách đếm khác nhau, xem N5 |
| Quy tắc Silk có ca dương + âm đã nối | open-ketoan 0 / 219 quy tắc | `silk.mjs maturity` |
| Biên nhận intake (`docs/silk/intake/*.json`) | open-ketoan 4 (đều của pilot UIU-10, 2026-12-20) · open-silk 0 | git |
| Tái dùng có kiểm chứng (`verified_reuse`) | 0 | `silk.mjs maturity` |

Cổng chặn theo mã (đếm theo Silk / quy tắc):

| Cổng | open-silk (31 Silk) | open-ketoan (27 Silk, 219 quy tắc) |
|---|---|---|
| M1 | `SCOPE_NOT_REVIEWED` 31 · `INDEX_STALE` 30 · `SOURCE_CHANGED` 1 | `SCOPE_NOT_REVIEWED` 27 · `OPEN_CONFLICT` 13 · `SOURCE_CHANGED` 13 · `INDEX_STALE` 2 · `SILK-7` 3 |
| M2 | `CASE_UNKNOWN` 95 · `CASE_NOT_BOUND` 7 · `NEGATIVE_NOT_BOUND` 7 | `CASE_NOT_BOUND` 196 · `NEGATIVE_NOT_BOUND` 196 · `CASE_UNKNOWN` 54 · `RULE_NOT_IMPLEMENTED` 37 |
| M3 | `CHECK_NOT_BOUND` 37 · `DETECTION_NOT_PROVEN` 37 | `CHECK_NOT_BOUND` 196 · `DETECTION_NOT_PROVEN` 196 · `DETECT_UNKNOWN` 30 |
| M4 | `NO_VERIFIED_REUSE` 31 | `NO_VERIFIED_REUSE` 27 |
| M5 | `LEARNING_LOOP_OPEN` 31 | `LEARNING_LOOP_OPEN` 27 |

Mốc so sánh: ngày 2026-12-20 (open-silk PHASE-009 `60-SILK-MATURITY-SCOREBOARD.md`) phần lớn Trust Silk **qua cổng M2** khi đưa sổ bằng chứng vào, nhưng vẫn dưới M1. Vậy năng lực kiểm chứng có thật; thứ thiếu là cổng M1 và bằng chứng có mặt lúc đo.

## 3. Điểm nghẽn, xếp theo tác động

### N1 — Bằng chứng không lên main (chặn M2, M3, M4, M5)

- Sổ bằng chứng (`.bizcity/evidence`, `.bizcity/runs`) bị git-ignore và nằm rải ở từng thư mục làm việc trên máy; CI khoá vì billing. Lúc đo trên main, công cụ không thấy lượt chạy nào ⇒ M2 trở lên đều UNKNOWN.
- Biên nhận Trust (`docs/trust/trust-evidence.json`) có commit nhưng cũ đi mỗi khi tệp test đổi: verified giảm từ 11 xuống 9 (L-132, L-215) sau một lần sửa `kiem-loi-da-gap.test.mjs`. Chưa có lượt chạy lại định kỳ.
- Bằng chứng của các PR hôm nay (#2620, #2685, open-silk #949, #953) nằm trong mô tả PR và thư mục trên máy, không ở dạng công cụ đọc được.

### N2 — Cổng M1 cần người, chưa có người rà (chặn mọi mức)

- 58 / 58 Silk thiếu dòng `silk-review` trong `docs/silk/REVIEW.md` cho đúng version.
- open-ketoan có 13 Silk mâu thuẫn tài liệu ↔ mã (`OPEN_CONFLICT`) chờ chủ nghiệp vụ chốt, 13 Silk có nguồn đổi sau commit ghim (`SOURCE_CHANGED`).
- Đây là việc của người (chủ nghiệp vụ, người rà), agent không được tự ghi thay.

### N3 — Sinh Trust Silk không dựng lại chỉ mục (lỗi quy trình, sửa được bằng mã)

- `docs/silk/index.json` của open-silk sửa lần cuối 2026-12-20; mọi lần ghim lại 30 Trust Silk sau đó (kể cả các lần ghim của vòng học hôm nay) sinh lại tệp `.silk.md` mà không chạy `silk index` ⇒ `INDEX_STALE` 30 / 31. Đã đo: trước và sau các PR hôm nay đều 30, nên không phải do một PR mà do `tools/stability-silk.mjs` thiếu bước dựng chỉ mục.

### N4 — Quy tắc Silk chưa nối với ca kiểm (chặn M2, M3)

- open-ketoan: 196 / 219 quy tắc chưa nối ca dương, ca âm (`CASE_NOT_BOUND`, `NEGATIVE_NOT_BOUND`) và phép kiểm (`CHECK_NOT_BOUND`); 37 quy tắc ghi là chưa có mã (`RULE_NOT_IMPLEMENTED`).
- Các test tính chất viết hôm nay (P-L233, P-L233A, P-L228 … P-L232) chưa được `silk.mjs bind` vào mục `## Kiểm chứng` của Silk tương ứng, nên công cụ không biết chúng tồn tại.

### N5 — Hai thước đo vênh nhau

> **Đã xử lý (2026-12-24):** chủ duyệt bảy đoạn LL1–LL7 (bizcity-platform Silk Thread §1c, PHASE-003 FL-07). "Vòng khép kín" của Open BA nay là **LL3** (đối chứng đỏ/xanh), đo bằng `silk.mjs loop`; cột "Nối Silk" của Failure Ledger tính từ hai chiều (open-silk #962: 0/199 → 11/199). Số bên dưới giữ nguyên làm ảnh chụp. <!-- [2026-12-24 10:12 PM Johnny Chu - Chu Hoàng Anh] EXP-LOOP Q-LL-1 -->

- "Bài học nối Silk": Open BA đếm 11 (bài học có ghi `trust.<tên>` hoặc tên tệp kiểm), cột "Nối Silk" của Failure Ledger đếm 0 / 199 (theo định nghĩa khác).
- "Vòng học khép kín": Open BA đếm 7 (sửa + test + đối chứng + Silk + chỉ mục), chuẩn M5 đếm 0 (cần chạy lại sau ≥ 3 ngày và một vòng NO-OP).
- Cần một định nghĩa chung, nếu không mỗi bảng báo một con số và người đọc không biết tin bảng nào.

### N6 — Tái dùng không để lại biên nhận (chặn M4)

- Việc hôm nay ghi tái dùng bằng dòng `Silk: REUSE hoanganh8389/open-silk:trust.idempotency` trong commit; hook pre-push báo "không giải được qua thư viện ở commit ghim". M4 chỉ tính khi có **biên nhận intake** (`silk.mjs intake start` trước commit mã đầu tiên, `intake report` sau PR).
- 4 biên nhận hiện có đều từ pilot UIU-10; chưa việc nào từ Failure Ledger đi qua intake.
- Open BA chưa đo BA-REUSE: chưa biết câu tra nào dẫn tới một lần tái dùng thật.

### N7 — Phòng lỗi mới chỉ nhắc, chưa chặn (chặn M5)

- Cổng Silk ở hook pre-push là "chỉ nhắc, không chặn". Một việc chạm nguồn của Silk vẫn đẩy được khi không tra Silk.
- Phần còn lại của L-233 (đợt B: giữ nội dung cũ khi ghi đè cùng số phiên bản cần migration; `force` kèm lý do cho ~15 lời gọi nội bộ) đang chờ chủ dự án quyết; tới lúc đó bài học L-233 mới phòng được một nửa.

## 4. M4 Transferable — cần làm gì

Chuẩn: *một việc sau đó tra Silk trước khi viết mã, dùng đúng version và có lượt test PASS*.

| # | Việc | Ai | Đo bằng |
|---|---|---|---|
| 4.1 | Mỗi việc sửa lỗi từ Failure Ledger chạy `silk.mjs intake start --task <mã> --query "<ý định>" --decision REUSE|EVOLVE|CREATE|NO-OP` và commit biên nhận **trước** commit mã đầu tiên; sau PR chạy `intake report` | agent + người làm | số tệp `docs/silk/intake/*.json` theo việc |
| 4.2 | Đưa Trust Silk của open-silk vào thư viện có ký mà Open BA công bố, để `REUSE open-silk:trust.*` giải được ở commit ghim | lane giữ thư viện | hook pre-push hết cảnh báo "không giải được" |
| 4.3 | `silk.mjs bind` các test tính chất đã có (P-L228 … P-L233A) vào mục `## Kiểm chứng` của Silk tương ứng (`trust.idempotency`, `trust.data-invariants`, `trust.query-efficiency`, `trust.queue-stability`, `trust.regression-protection`) | agent, người rà duyệt | `CASE_NOT_BOUND` giảm |
| 4.4 | Lập cohort `bizcity_native_intake_cohort@1` đóng băng trước: ≥ 5 việc nghiệp vụ, có việc đối chứng NO-OP, người làm không phải chủ; chạy `silk.mjs intake-gate` | chủ dự án chốt cohort | `intake-gate` = PASS |
| 4.5 | Open BA đo BA-REUSE: mỗi câu tra Open BA dẫn tới biên nhận intake nào; thêm cột vào scoreboard | Open BA | tỉ lệ câu tra → tái dùng |

Điều kiện tiên quyết: N1 và N2 (M4 cộng dồn trên M1–M3).

## 5. M5 Adaptive — cần làm gì

Chuẩn: *hai vòng học đã khép (việc thật, quyết định, kiểm chứng, chạy lại ca sau ít nhất 3 ngày), có ít nhất một vòng khác NO-OP*.

| # | Việc | Đo bằng |
|---|---|---|
| 5.1 | Chạy lại các ca của 7 vòng đã khép (L-228 … L-233, L-242) **từ 2026-12-27** (đủ 3 ngày), ghi lượt vào sổ bằng chứng có commit | `learning_loop_closure` > 0 |
| 5.2 | Chọn một việc mà Silk đã có đủ (tra Open BA ra, quyết định NO-OP có lý do, người rà xác nhận) làm vòng đối chứng | một biên nhận NO-OP được duyệt |
| 5.3 | Lượt chạy lại định kỳ (dòng tăng trưởng Failure Ledger + `trust-scoreboard --run`) theo lịch, không chờ người nhớ — cần CI hoặc một máy chạy lịch | dòng tăng trưởng mỗi ngày, verified không tụt |
| 5.4 | Nâng cổng Silk ở hook pre-push từ "nhắc" lên "chặn" cho việc chạm nguồn của Silk đã ≥ M2 | số PR đẩy mà không có biên nhận = 0 |
| 5.5 | Đo tái phát: bài học "mở lại" trong Failure Ledger (hôm nay 0) và lỗi mới trùng nguyên nhân với bài học đã khép | tỉ lệ tái phát theo tháng |
| 5.6 | Chủ dự án quyết đợt B của L-233 để bài học đầu tiên phòng trọn | `core.documents.overwrite-same-version` kèm nội dung cũ được giữ |

## 6. Lộ trình bốn bước

1. **Mở cổng M1** — sửa `stability-silk.mjs` cho chạy `silk index` sau khi sinh; ghim lại Silk có nguồn đổi; người rà ghi `silk-review` cho các Silk của vòng học (bắt đầu từ 5 Trust Silk ở mục 4.3); chủ nghiệp vụ chốt 13 mâu thuẫn ở open-ketoan.
2. **Đưa bằng chứng lên main** — chọn một trong hai: mở lại CI, hoặc commit lượt chạy đã niêm phong (`bizcity-evidence`) cho các Silk của vòng học. Kèm định nghĩa chung cho "nối Silk" và "vòng khép kín" (N5).
3. **Pilot M4** — 5 việc tiếp theo từ Failure Ledger đi đủ intake (4.1 – 4.4), đo `intake-gate`.
4. **M5 từ 2026-12-27** — chạy lại 7 vòng, thêm một vòng NO-OP, nâng cổng Silk lên chặn.

## 7. Việc cần chủ dự án quyết

- Bằng chứng lên main bằng đường nào: mở lại CI hay commit lượt đã niêm phong (bước 2).
- Ai rà phạm vi Silk (`silk-review`) và chốt 13 mâu thuẫn tài liệu ↔ mã ở open-ketoan (bước 1).
- Cohort cho `intake-gate`: danh sách việc, người làm, việc đối chứng (4.4).
- Đợt B của L-233: migration giữ nội dung cũ + `force` kèm lý do cho các phân hệ (5.6).
- Định nghĩa chung cho "nối Silk" và "vòng khép kín" (N5).

## 8. Đo lại

```bash
# mức tính ra, mỗi repo (thêm --evidence <thư mục sổ có runs/> khi có sổ)
node <bizcity-platform>/tools/silk.mjs maturity --repo <open-silk> --json
node <bizcity-platform>/tools/silk.mjs maturity --repo <open-ketoan> --json
# Failure Ledger
node <open-silk>/tools/kiem-loi-da-gap.mjs --tang-truong
# Open BA (cần thư mục các bản main)
npm run scoreboard -- --sources <thư mục bản main>
```

Tài liệu này là ảnh chụp ngày 2026-12-24. Số liệu ở scoreboard sinh tự động mới là nguồn chính; khi hai chỗ lệch nhau, tin scoreboard.
