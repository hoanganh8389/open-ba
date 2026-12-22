---
topic: debt.reconcile
status: draft-playbook
review: null
jurisdiction: VN
---
# Đối trừ, đối chiếu và khớp công nợ

> **Playbook nháp** — bản đồ đọc nhanh. Quy tắc có thẩm quyền ở Silk nguồn.

## Silk nguồn

- [`hoanganh8389/open-ketoan:accounting.debt-reconciliation`](https://github.com/hoanganh8389/open-ketoan/blob/main/docs/silk/accounting.debt-reconciliation.silk.md)

Silk này tách **ba việc khác nhau** mà anh em hay gộp làm một:

| Việc | Câu hỏi | Ai làm |
|---|---|---|
| Đối trừ | Khoản trả này trừ vào khoản nợ nào? | Kế toán công nợ |
| Đối chiếu với đối tác | Hai bên có cùng số dư không? Biên bản hai bên ký | Kế toán + đối tác |
| Khớp sổ | Sổ chi tiết công nợ có khớp sổ cái không? | Phép kiểm của hệ thống |

## Câu hỏi phải trả lời trước khi viết

1. Đối trừ theo hoá đơn cụ thể hay theo thứ tự cũ trước? (chính sách)
2. Biên bản đối chiếu lưu ở đâu, ai ký? (Silk nguồn ghi: chữ ký đối chiếu của bên kia **chưa** được lưu trong phần mềm.)
3. Lệch với đối tác thì xử lý thế nào trước khi khoá kỳ?

## Ca nghiệm thu tối thiểu

Trả một phần ⇒ còn nợ đúng phần còn lại · trả dư ⇒ thành khoản trả trước, không âm nợ · dòng công nợ thiếu đối tượng ⇒ bị từ chối · sổ chi tiết lệch sổ cái ⇒ phép kiểm báo lỗi, không tự sửa.
