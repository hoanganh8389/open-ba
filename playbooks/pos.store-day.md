---
topic: pos.store-day
status: draft-playbook
review: null
jurisdiction: VN
---
# Chốt ngày cửa hàng (Store-Day) khi có thể thiếu dữ liệu

> **Playbook nháp.** Chưa có chuyên gia duyệt, chưa có Silk nguồn. Dùng làm bản đồ để viết BusinessSpec 20 mục ở repo nghiệp vụ, không dùng làm quy tắc chạy thật.

## 1. Ý định

Cuối ngày kinh doanh, quản lý cửa hàng và kế toán cần biết: **ngày hôm nay của cửa hàng này đã đủ dữ liệu để chốt chưa**, nếu chưa thì thiếu gì, ai chịu trách nhiệm bổ sung, và chốt rồi thì số nào không được sửa nữa.

## 2. Phạm vi và giả định

- Một **Store-Day** = (cửa hàng, ngày kinh doanh). Ngày kinh doanh có thể khác ngày dương lịch (cửa hàng mở qua nửa đêm): giờ cắt ngày là **chính sách của doanh nghiệp**, phải khai, không đoán.
- Trong một Store-Day có nhiều **ca**; mỗi ca có quầy, người bán, tiền đầu ca, tiền cuối ca.
- Store-Day **không** phải ranh giới tách dữ liệu giữa đơn vị (tenant) và **không** phải kỳ kế toán. Ba thứ khác nhau: tách biệt đơn vị, cây tổ chức, phạm vi hạch toán (xem `multi.scope`).
- Ghi sổ kế toán do lõi kế toán làm. POS chỉ kể sự việc (đơn bán, trả hàng, thu tiền); playbook này không viết bút toán.

## 3. Vai trò

| Vai | Việc |
|---|---|
| Thu ngân | Đóng ca, đếm tiền, khai chênh lệch |
| Quản lý cửa hàng | Rà đủ ca, duyệt chênh lệch trong ngưỡng, bấm chốt Store-Day |
| Kế toán | Đối chiếu doanh thu ↔ tiền ↔ kho, mở lại khi có lý do |
| Chủ / kiểm soát | Đặt ngưỡng chênh lệch, giờ cắt ngày, người được mở lại |

## 4. Luồng

```text
Mở Store-Day ─► các ca bán ─► đóng từng ca ─► kiểm đủ dữ liệu ─┬─ đủ ─► chốt Store-Day ─► kế toán đối soát
                                                               └─ thiếu ─► danh sách thiếu + người chịu trách nhiệm ─► bổ sung ─┘
```

## 5. Quy tắc gợi ý (cần quyết)

1. Không chốt Store-Day khi còn ca chưa đóng.
2. Không chốt khi còn đơn POS **đã thu tiền** mà chưa đồng bộ về (thiếu dữ liệu là lý do chặn, không âm thầm bỏ qua).
3. Chênh lệch tiền mặt trong ngưỡng ⇒ quản lý duyệt; ngoài ngưỡng ⇒ kế toán duyệt. **Ngưỡng do doanh nghiệp đặt** — playbook không đề xuất con số.
4. Đơn đến muộn sau khi đã chốt (late arrival) ⇒ không sửa Store-Day đã chốt; ghi vào Store-Day kế tiếp hoặc mở lại có lý do — chọn một, ghi thành chính sách.
5. Mở lại Store-Day đã chốt cần người có quyền, lý do, và để lại nhật ký.

## 6. Ngoại lệ

Mất mạng giữa ca · máy POS hỏng, đơn nhập tay sau · đơn trả hàng của ngày trước · thanh toán QR báo thành công muộn · ca kéo qua giờ cắt ngày.

## 7. Kiểm soát và đối soát

- Tổng thu theo phương thức (tiền mặt, thẻ, QR, ví) ↔ báo cáo cổng thanh toán (`cash.pos-settlement`).
- Số lượng bán ↔ xuất kho của Store-Day.
- Số đơn POS phát sinh ↔ số đơn đã về lõi kế toán: lệch ⇒ "thiếu dữ liệu", không chốt.

## 8. Ví dụ số (tổng hợp, không phải dữ liệu thật)

Cửa hàng A, ngày 15: ca 1 đóng, ca 2 đóng, ca 3 **chưa đóng**. POS ghi 182 đơn, lõi kế toán nhận 179 đơn. ⇒ Trạng thái: **CHƯA CHỐT ĐƯỢC** — thiếu: ca 3 chưa đóng; 3 đơn chưa đồng bộ (liệt kê mã đơn). Người chịu trách nhiệm: thu ngân ca 3, quản lý cửa hàng.

## 9. Ca nghiệm thu

| Ca | Kết quả mong đợi |
|---|---|
| Đủ ca, đủ đơn, chênh lệch 0 | Chốt được |
| Còn một ca chưa đóng | Không chốt, nêu ca thiếu |
| Lệch số đơn POS ↔ lõi | Không chốt, nêu mã đơn thiếu |
| Chênh lệch tiền ngoài ngưỡng, người duyệt không đủ quyền | Từ chối, nêu quyền cần |
| Đơn đến sau khi chốt | Theo chính sách đã chọn ở quy tắc 4, không sửa ngày đã chốt |
| Hai người cùng bấm chốt | Một lần chốt, lần sau báo đã chốt |

## 10. Điều chưa biết, cần người có thẩm quyền quyết

Giờ cắt ngày · ngưỡng chênh lệch · xử lý đơn đến muộn · ai được mở lại · Store-Day có bắt buộc trước khi khoá kỳ không.

## 11. Đi tiếp

- Chưa có Silk: tri thức này đi **Native Intake** ở repo nghiệp vụ (open-kiot / open-pos / open-ketoan): `silk.mjs dupes "chốt ngày cửa hàng"` rồi REUSE / EVOLVE / CREATE.
- Liên quan: `pos.shift`, `pos.sales-audit`, `multi.daily-close`, `cash.pos-settlement`, `omni.order-to-ledger`.
