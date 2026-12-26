# Scoreboard Open BA — 2026-12-27

<!-- Tệp sinh bằng `npm run scoreboard`. Không sửa tay. -->

**Scoreboard 2026-12-27** (sinh bằng `npm run scoreboard` từ bằng chứng ở repo nguồn; UNKNOWN = chưa đo):

| | Hôm nay | So với lần đo trước |
|---|---:|---:|
| Mục tiêu | Hàng ngàn tình huống nghiệp vụ | mục tiêu, chưa đạt |
| Business Silk ở các repo nghiệp vụ | UNKNOWN | UNKNOWN |
| Trust Silk ở các repo | UNKNOWN | UNKNOWN |
| Đã công bố kèm đồng ý, thư viện có ký | 13 (chữ ký VERIFIED) | 0 |
| Đã kiểm chứng bằng bằng chứng (M2+) | 0 | 0 |
| Bài học trong Failure Ledger (open-silk) | 227 | +1 |
| Bài học đã nối Silk, có trong chỉ mục này | 11 | 0 |
| Bài học đã chứng minh đỏ/xanh (LL3) | 11 | 0 |
| Vòng học sau LL3: biên nhận chạy · công bố · dùng lại · thích nghi | LL4 0 · LL5 0 · LL6 0 · LL7 0 | |
| Bản đồ chủ đề đã có nội dung | 12/120 ô | 0 |
| Câu tra vàng | 12/12 | |

Số "có" và số "đã kiểm chứng" cố ý tách hai dòng: một Silk chỉ được tính là đã kiểm chứng khi công cụ trưởng thành của Platform thấy bằng chứng (M2 trở lên).

## Mức trưởng thành theo repo (bizcity-platform `silk.mjs maturity`)

| Repo | Silk | Business | Trust | dưới M1 | M1 | M2 | M3 | M4 | M5 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| open-ketoan | 28 | 27 | 1 | 28 | 0 | 0 | 0 | 0 | 0 |
| open-silk | 31 | 1 | 30 | 31 | 0 | 0 | 0 | 0 | 0 |
| open-cake | 1 | 0 | 1 | 1 | 0 | 0 | 0 | 0 | 0 |
| open-kiot | 3 | 3 | 0 | 3 | 0 | 0 | 0 | 0 | 0 |
| open-pos | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

## Failure Ledger (open-silk `kiem-loi-da-gap.mjs --tang-truong`)

227 mã bài học; đã sửa có test 155/167; verified 9/203 (commit e52271f78e).

## Vòng học (Failure Ledger → test → Silk → Open BA)

11 bài học nối Silk; đã sửa có test 11; đối chứng đỏ/xanh 11; có property 11; verified bằng biên nhận chạy 11; đối chứng còn hiệu lực ở ảnh chụp 11 (open-silk:L-211, open-silk:L-212, open-silk:L-213, open-silk:L-228, open-silk:L-229, open-silk:L-230, open-silk:L-231, open-silk:L-232, open-silk:L-233, open-silk:L-234, open-silk:L-242); còn mở 0. Ghi chú: "khép kín" chưa phải "đã dùng lại ở repo khác" (BA-REUSE).

### Các đoạn của vòng học (bizcity-platform `silk.mjs loop`, Silk Thread §1c)

11 bài học; đạt tới LL1 11 · LL2 11 · LL3 11 · LL4 0 · LL5 0 · LL6 0 · LL7 0 (đo ở open-silk `e52271f78e`, open-ketoan `6de919e24b`, open-cake `3b254a02f8`, open-kiot `c1e3a50a9b`, open-pos `104b3075b3`).

| Bài học | Đoạn | Đoạn kế | Chặn bởi |
|---|---|---|---|
| open-silk:L-211 | LL3 | LL4 UNKNOWN | `NO_RUN_RECEIPT` |
| open-silk:L-212 | LL3 | LL4 UNKNOWN | `NO_RUN_RECEIPT` |
| open-silk:L-213 | LL3 | LL4 UNKNOWN | `NO_RUN_RECEIPT` |
| open-silk:L-228 | LL3 | LL4 UNKNOWN | `NO_RUN_RECEIPT` |
| open-silk:L-229 | LL3 | LL4 UNKNOWN | `NO_RUN_RECEIPT` |
| open-silk:L-230 | LL3 | LL4 UNKNOWN | `NO_RUN_RECEIPT` |
| open-silk:L-231 | LL3 | LL4 UNKNOWN | `NO_RUN_RECEIPT` |
| open-silk:L-232 | LL3 | LL4 UNKNOWN | `NO_RUN_RECEIPT` |
| open-silk:L-233 | LL3 | LL4 UNKNOWN | `NO_RUN_RECEIPT` |
| open-silk:L-234 | LL3 | LL4 UNKNOWN | `NO_RUN_RECEIPT` |
| open-silk:L-242 | LL3 | LL4 UNKNOWN | `NO_RUN_RECEIPT` |

## Độ tươi

Nơi công bố hoanganh8389/bizcity-platform, thế hệ 42, chữ ký VERIFIED, ký lúc 2026-12-22T13:23:29Z (4 ngày).

## Universal Inheritance Scoreboard (100 điểm)

<!-- [2026-12-26 11:05 PM Johnny Chu - Chu Hoàng Anh] UIS-1 -->

### hoanganh8389/open-kiot ← hoanganh8389/open-pos, hoanganh8389/open-ketoan, hoanganh8389/open-silk @ `c1e3a50`

Điểm: **UNKNOWN** / 100 — đã đo 50 / 100 trọng số, được 33 điểm. Trụ thiếu mẫu số ghi UNKNOWN, không cộng.

| Trụ | Trọng số | Tử / mẫu | Điểm | PASS | Công thức · nguồn | Ghi chú |
|---|---:|---|---:|---|---|---|
| Kế thừa framework | 15 | 13 / 15 | 13 | PASS | hàng CAPABILITY-MAP quyết REUSE / ADAPT ÷ hàng đã quyết · docs/CAPABILITY-MAP.md cột "Quyết định" |  |
| Dùng lại mã & UI | 15 | 0 / UNKNOWN | UNKNOWN | UNKNOWN | ký hiệu nguồn được gọi ÷ ký hiệu đích có thể dùng lại · library/_uses/open-kiot/ (bizcity_library_uses@1) | mẫu số chưa có nguồn đo; bản library-use cũ hơn HEAD đích |
| Kế thừa Business Silk | 15 | 0 / 3 | 0 | chưa | Business Silk của đích kế thừa sợi repo khác có chứng minh (M4 proven_cross_repo) ÷ Business Silk của đích · docs/silk/index.json › relations + silk maturity --with | 1 sợi đã map (tự khai: retail.line-money), chưa có lượt dùng lại chứng minh |
| Kế thừa Trust Silk | 15 | 0 / 0 | UNKNOWN | UNKNOWN | Trust Silk của đích kế thừa sợi repo khác có chứng minh (M4 proven_cross_repo) ÷ Trust Silk của đích · docs/silk/index.json › relations + silk maturity --with | đích chưa có Trust Silk |
| Tương thích hợp đồng | 10 | 1 / 1 | 10 | PASS | opensilk.lock.json = mọi ghim lõi trong package.json · opensilk.lock.json, package.json | lock 0.9.15 · ghim 0.9.15 · open-silk mới nhất v0.9.15 |
| Native Contributor Intake | 10 | 8 / UNKNOWN | UNKNOWN | UNKNOWN | PR nghiệp vụ có biên nhận intake commit trước mã ÷ PR nghiệp vụ (silk.gate) · docs/silk/intake/*.json + Git | mẫu số = PR nghiệp vụ, cần chạy silk.gate --shadow trên PR thật; chưa nối |
| Kế thừa liên tục | 10 | 1 / 1 | 10 | PASS | liên kết sợi đích → nguồn đang FRESH (đích sửa sau lần đổi cuối của nguồn) ÷ liên kết đọc được · Git của repo nguồn và đích |  |
| Three Less | 10 | 0 / 0 | UNKNOWN | UNKNOWN | dùng lại xuyên repo đã chứng minh (M4 proven_cross_repo) ÷ dùng lại xuyên repo có biên nhận · bizcity-platform silk.mjs maturity --with | chưa có biên nhận dùng lại xuyên repo nào |

| KPI | Giá trị |
|---|---|
| Tài sản có thể kế thừa (sợi ở repo nguồn) | 59 |
| Đã map sang đích (liên kết sợi) | 1 |
| Đã kế thừa và kiểm chứng (M4 xuyên repo) | 0 |
| Biên nhận intake ở đích · có id xuyên repo | 8 · 0 |
| Liên kết STALE | 0 |
| Độ trễ truyền thừa (trung vị, ngày) | 6.9 |
| Port: bắt đầu · đã trôi (ngày) | 2026-12-01T21:33:53+07:00 · 25 |
| Nghiệm thu thay thế (SR) | 0/8 verified · cutover UNKNOWN s |
| Thời gian / token AI (quan sát, gán theo phiên) | 2 phiên · 316156262 token (không cache 7471005, output 890196) · 12037 s · đến 2026-12-26T16:40:10.328Z · hoanganh8389/opensilk-benchmarks@2e7f85d:observations/open-kiot-port.json |

Bằng chứng:

- Kế thừa framework: hoanganh8389/open-kiot@c1e3a50:docs/CAPABILITY-MAP.md
- Dùng lại mã & UI: hoanganh8389/open-kiot@933b564 (library-use 2026-12-11T06:29:16Z)
- Kế thừa Business Silk: hoanganh8389/open-kiot@c1e3a50:docs/silk/retail.line-money.silk.md → hoanganh8389/open-ketoan:sales.pos-line-money
- Tương thích hợp đồng: hoanganh8389/open-kiot@c1e3a50:opensilk.lock.json
- Native Contributor Intake: hoanganh8389/open-kiot@c1e3a50:docs/silk/intake/R0-MONEY.json (EVOLVE, commit 562bbe3, riêng)
- Native Contributor Intake: hoanganh8389/open-kiot@c1e3a50:docs/silk/intake/SR-K1.json (NO-OP, commit 0364c77, riêng)
- Native Contributor Intake: hoanganh8389/open-kiot@c1e3a50:docs/silk/intake/SR-K3.json (CREATE, commit 887d18f, riêng)
- Native Contributor Intake: hoanganh8389/open-kiot@c1e3a50:docs/silk/intake/SR-K3.scaffold.retail.counter-scope.json (null, commit 6e4e5aa, riêng)
- Native Contributor Intake: hoanganh8389/open-kiot@c1e3a50:docs/silk/intake/SR-K4.json (CREATE, commit d08d23b, riêng)
- Native Contributor Intake: hoanganh8389/open-kiot@c1e3a50:docs/silk/intake/SR-K4.scaffold.retail.store-cutover.json (null, commit 674aca6, riêng)
- Native Contributor Intake: hoanganh8389/open-kiot@c1e3a50:docs/silk/intake/SR-K4B.evolve.retail.store-cutover.json (null, commit 3ee44f1, riêng)
- Native Contributor Intake: hoanganh8389/open-kiot@c1e3a50:docs/silk/intake/SR-K4B.json (EVOLVE, commit 7cde931, riêng)
- Kế thừa liên tục: retail.line-money → hoanganh8389/open-ketoan:sales.pos-line-money: FRESH (6.9 ngày)


## Native Integration & Seamlessness Scoreboard

<!-- [2026-12-26 11:34 PM Johnny Chu - Chu Hoàng Anh] NIS-1 — Configure Once, Use Everywhere: bảy nguyên tắc One X (kiểm tĩnh) + bảy nghiệm thu NI-AT-1…7 -->

### hoanganh8389/open-kiot @ `c1e3a50`

Nguyên tắc One X: **5 / 5** PASS (2 REVIEW không tính). Nghiệm thu bắt buộc: **0 / 7** verified.

| Nguyên tắc | Trạng thái | Lý do |
|---|---|---|
| Một định danh người dùng | PASS | không thấy bảng riêng (kiểm tĩnh) |
| Một định danh đơn vị | PASS | không thấy bảng riêng (kiểm tĩnh) |
| Một tổ chức (chi nhánh, cửa hàng, kho, quầy) | REVIEW | đích tự tạo bảng: kiot_quay — cần ADR / người xét |
| Một khung phân quyền | PASS | không thấy bảng riêng (kiểm tĩnh) |
| Một khung workspace | PASS | không thấy bảng riêng (kiểm tĩnh) |
| Một nguồn dữ liệu chủ | REVIEW | đích tự tạo bảng: kiot_gia, kiot_hang_ban, kiot_stock_balance, kiot_stock_move — cần ADR / người xét |
| Một hạt nhân kế toán | PASS | không thấy bảng riêng (kiểm tĩnh) |

| Nghiệm thu | Trạng thái | Ứng với | Lan truyền (s) | run_id |
|---|---|---|---|---|
| NI-AT-1 Tạo người dùng một lần, cấp quyền Kiot, đăng nhập và bán được | partial | SR-AC-1 | UNKNOWN | UNKNOWN |
| NI-AT-2 Đổi phạm vi cửa hàng một lần là có hiệu lực | missing | SR-AC-2 | UNKNOWN | UNKNOWN |
| NI-AT-3 Thu hồi một lần là bị chặn ở API | missing | SR-AC-3 | UNKNOWN | UNKNOWN |
| NI-AT-4 Danh mục hàng lấy từ nguồn chính | missing | — | UNKNOWN | UNKNOWN |
| NI-AT-5 Giao dịch Kiot hiện trong chứng từ và Store Day | missing | SR-AC-6 | UNKNOWN | UNKNOWN |
| NI-AT-6 Ghi sổ qua Accounting Kernel đúng một lần (idempotency) | missing | SR-AC-6 | UNKNOWN | UNKNOWN |
| NI-AT-7 Tắt Open POS, Kiot thay mà không cấu hình lại | missing | SR-AC-5 | UNKNOWN | UNKNOWN |

Nguồn nghiệm thu: hoanganh8389/open-kiot@c1e3a50:docs/nghiem-thu/SR-ACCEPTANCE.json


## Chỉ số chưa đo

BA-REUSE (biên nhận dùng lại xuyên repo đã kiểm), BA-REC (tái phát lỗi trên 1000 lượt), BA-COST: UNKNOWN cho tới khi có biên nhận / lượt chạy thật. Mục tiêu 10.000 cửa hàng và 100.000 đơn/ngày là mục tiêu, chưa đo.
