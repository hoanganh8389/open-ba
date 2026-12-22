---
topic: multi.internal
status: draft-playbook
review: null
jurisdiction: VN
---
# Giao dịch nội bộ giữa đơn vị (phải thu / phải trả nội bộ)

> **Playbook nháp.** Chưa có chuyên gia duyệt. Chủ đề phụ thuộc chế độ kế toán và chính sách hạch toán của doanh nghiệp: playbook **không** viết bút toán, không chọn tài khoản. Tài khoản do lõi kế toán tra theo chính sách (ở open-ketoan: `AccountResolver`).

## 1. Ý định

Công ty có trụ sở và các chi nhánh / cửa hàng hạch toán phụ thuộc. Khi một bên giao hàng, chuyển tiền hoặc chi hộ bên kia, hai bên phải ghi **cùng một sự việc ở hai phía**, cuối kỳ khớp nhau, và khi lập báo cáo toàn công ty thì phần nội bộ được loại trừ.

## 2. Phạm vi và giả định

- Phạm vi hạch toán (đơn vị nào có sổ riêng) **khác** cây tổ chức và **khác** tách biệt dữ liệu giữa khách hàng phần mềm. Xác định trước: đơn vị nào là "bên" của giao dịch nội bộ.
- Chỉ lõi kế toán ghi sổ. App (kho, quỹ, POS) kể sự việc: "chi nhánh B nhận 50 thùng từ kho tổng", "trụ sở chi hộ tiền điện cho cửa hàng C".

## 3. Silk nguồn có sẵn

- `hoanganh8389/open-ketoan:accounting.internal-unit-boundary` — ranh giới đơn vị nội bộ (chưa công bố: đọc tại repo nguồn).
- `hoanganh8389/open-ketoan:cash.internal-transfer` — chuyển tiền nội bộ (chưa công bố).
- `hoanganh8389/open-ketoan:inventory.stock-transfer` — điều chuyển kho (đã công bố).

## 4. Luồng

```text
Bên gửi lập chứng từ nội bộ ─► bên nhận xác nhận (đủ / thiếu) ─► hai phía cùng mang một mã tham chiếu
        └─ cuối kỳ: đối chiếu số dư nội bộ theo cặp đơn vị ─► lệch ⇒ danh sách chứng từ một phía ─► xử lý ─► loại trừ khi hợp nhất
```

## 5. Quy tắc gợi ý

1. Mỗi giao dịch nội bộ có **một mã tham chiếu chung** cho cả hai phía.
2. Bên nhận xác nhận số thực nhận; nhận thiếu là sự việc riêng (xem `p2p.receipt`, `inv.transfer`), không sửa chứng từ bên gửi.
3. Không cho một phía tự ghi thay phía kia khi chưa có quyền ở đơn vị đó.
4. Cuối kỳ: số dư phải thu nội bộ của A với B = số dư phải trả nội bộ của B với A. Lệch thì không khoá kỳ khi chưa có giải trình (ngưỡng do doanh nghiệp đặt).

## 6. Ví dụ số (tổng hợp)

Kho tổng chuyển 50 thùng (giá vốn 12.000.000 đ) cho cửa hàng C. C xác nhận nhận 48 thùng. ⇒ Hai phía khớp ở 48 thùng; 2 thùng thiếu thành một sự việc chờ xử lý (thất thoát / gửi bù), không tự cộng trừ.

## 7. Ca nghiệm thu

Đủ hai phía, khớp · một phía chưa xác nhận ⇒ hiện trong danh sách chờ · nhận thiếu ⇒ sự việc thiếu riêng · cuối kỳ lệch ⇒ không khoá kỳ, nêu chứng từ một phía · người không có quyền ở đơn vị B ghi thay B ⇒ từ chối.

## 8. Cần quyết

Đơn vị nào có sổ riêng · giá chuyển nội bộ (giá vốn hay giá nội bộ) · ngưỡng lệch · ai duyệt giải trình · loại trừ khi hợp nhất làm ở đâu (`multi.consolidation`).
