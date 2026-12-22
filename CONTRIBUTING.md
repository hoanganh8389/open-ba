# Đóng góp kinh nghiệm nghiệp vụ

Cảm ơn anh em. Open BA lớn lên nhờ những nghiệp vụ đã có người giải thật. Có ba cách góp, từ dễ tới khó:

1. **Báo một câu tra trượt.** Anh em tra mà không ra, hoặc ra sai chủ đề: mở issue, ghi câu tra và chủ đề đúng theo anh em. Không ghi dữ liệu khách. Câu đó sẽ vào [eval/golden-intents.json](eval/golden-intents.json).
2. **Viết hoặc sửa playbook nháp** ở `playbooks/<topic>.md` (đầu tệp `topic`, `status: draft-playbook`, `review: null`). Một ca thật đã làm sạch: ý định, vai trò, luồng, quy tắc (kèm nước và hiệu lực nếu có), ngoại lệ, kiểm soát, ví dụ số tổng hợp, ca nghiệm thu dương / âm, điều còn chưa biết, quyền chia sẻ.
3. **Ghi Silk ở repo nghiệp vụ của anh em** (open-ketoan, open-kiot, open-pos, open-cake… hoặc repo riêng đã đồng ý tham gia), rồi thêm một dòng vào `catalog/silk-map.tsv`. Silk sống ở repo nguồn, Open BA chỉ trỏ tới.

## Luật

- Chủ đề mới là **backlog**; playbook dùng được là **draft-playbook**. Cả hai không có nghĩa là đã kiểm chứng.
- Duyệt chuyên môn và test chạy được làm ở **repo có thẩm quyền**; mức M1–M5 lấy từ `silk.mjs maturity` của bizcity-platform, bài học lỗi ở Failure / Evidence Ledger hiện có.
- Không chép nội dung chưa được phép; chỉ giữ siêu dữ liệu hợp lệ và link ghim nguồn. Đồng ý đổi thì tham chiếu có thể bị gỡ.
- Chỉ dữ liệu giả. Không tên khách, giao dịch thật, bảng lương, sao kê, chi tiết triển khai riêng, mật khẩu.
- Chạy `npm run check` (và `npm run eval` nếu đổi tra cứu), ghi bước không chạy được là `UNKNOWN`, rồi mở PR.

## Giấy phép

Nội dung viết mới trong repo này theo [MIT](LICENSE). Tài sản ở repo nguồn giữ giấy phép của repo đó ([NOTICE](NOTICE)).
