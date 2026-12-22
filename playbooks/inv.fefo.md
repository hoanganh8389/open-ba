---
topic: inv.fefo
status: draft-playbook
review: null
jurisdiction: any
---
# Xuất kho theo hạn dùng (FEFO)

> **Playbook nháp** — bản đồ đọc nhanh. Quy tắc có thẩm quyền nằm ở Silk nguồn; đọc Silk trước khi viết mã.

## Silk nguồn

- [`hoanganh8389/open-ketoan:inventory.fefo-picking`](https://github.com/hoanganh8389/open-ketoan/blob/main/docs/silk/inventory.fefo-picking.silk.md) — chọn lô hết hạn trước. Trạng thái kiểm do repo nguồn khai; xem scoreboard để biết mức trưởng thành tính từ bằng chứng.
- Liên quan: `inventory.fifo-picking`, `inventory.fifo-costing` (chủ đề `inv.fifo`).

## Câu hỏi phải trả lời trước khi viết

1. Mặt hàng nào bắt buộc FEFO, mặt hàng nào FIFO? (chính sách theo nhóm hàng, không suy từ mã hàng)
2. Lô **quá hạn** có được bán không? Cận hạn bao nhiêu ngày thì cảnh báo? (ngưỡng do doanh nghiệp đặt)
3. Hai lô cùng hạn dùng thì lấy lô nào trước?
4. FEFO quyết định **lô xuất**; giá vốn đi theo phương pháp tính giá của doanh nghiệp. Đừng trộn chọn lô với tính giá vốn.

## Ca nghiệm thu tối thiểu

Hai lô khác hạn ⇒ xuất lô hạn sớm · lô quá hạn ⇒ theo chính sách (chặn / cảnh báo) · không đủ một lô ⇒ tách sang lô kế tiếp theo hạn · trả hàng ⇒ về đúng lô đã xuất.

## Không có ở đây

Thuế suất, tài khoản, giá vốn cụ thể. Không tự đặt.
