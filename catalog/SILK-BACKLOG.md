# Silk backlog: chủ đề chưa có Silk

<!-- Tệp sinh bằng `npm run pages` từ catalog/domains.tsv và catalog/silk-map.tsv. Không sửa tay. -->

95 / 120 chủ đề chưa có Silk nào, nên chưa có trang nghiệp vụ trên bizcity.vn/open-ba/ (trang không bịa luồng hay trạng thái khi không có nguồn).

Cách đưa một chủ đề lên trang: viết Silk ở repo nghiệp vụ (ví dụ open-ketoan `docs/silk/`, qua Native Intake), thêm dòng `silk_ref` → `topic` vào `catalog/silk-map.tsv`, chạy `npm run sync` rồi `npm run pages`. Lần công bố kế tiếp có trang chắt từ Silk; Silk được đồng ý công bố thì trang hiện nội dung.

## Sổ cái và khoá sổ (gl)

| Chủ đề | Mã | Playbook |
|---|---|---|
| Hệ thống tài khoản và chế độ kế toán | `gl.coa` | — |
| Khoá sổ kỳ và kết chuyển | `gl.close` | — |
| Ngoại tệ và chênh lệch tỷ giá | `gl.fx` | — |
| Báo cáo tài chính | `gl.report` | — |

## Công nợ (debt)

| Chủ đề | Mã | Playbook |
|---|---|---|
| Công nợ phải thu khách hàng | `debt.ar` | — |
| Công nợ phải trả nhà cung cấp | `debt.ap` | — |
| Tuổi nợ và dự phòng nợ khó đòi | `debt.aging` | — |
| Hạn mức tín dụng khách hàng | `debt.credit` | — |
| Thu nợ và nhắc nợ | `debt.collection` | — |

## Quỹ và ngân hàng (cash)

| Chủ đề | Mã | Playbook |
|---|---|---|
| Phiếu thu, phiếu chi tiền mặt | `cash.receipt-payment` | — |
| Đối chiếu sao kê ngân hàng | `cash.bank-reconcile` | — |
| Dự báo dòng tiền | `cash.forecast` | — |
| Thanh toán theo lô và duyệt chi | `cash.payment-batch` | — |
| Đối soát thanh toán thẻ, ví, QR | `cash.pos-settlement` | — |
| Quỹ tạm ứng và quỹ nhỏ | `cash.petty` | — |

## Hoá đơn và thuế (tax)

| Chủ đề | Mã | Playbook |
|---|---|---|
| Thuế GTGT đầu vào, đầu ra | `tax.vat` | — |
| Thuế thu nhập doanh nghiệp | `tax.cit` | — |
| Thuế TNCN khấu trừ | `tax.pit` | — |
| Gói chính sách thuế theo nước và hiệu lực | `tax.country-pack` | — |

## Mua hàng (p2p)

| Chủ đề | Mã | Playbook |
|---|---|---|
| Đề nghị mua hàng | `p2p.requisition` | — |
| Khớp ba chiều đơn mua, nhận hàng, hoá đơn | `p2p.three-way-match` | — |
| Chi phí mua hàng và phân bổ vào giá nhập | `p2p.landed-cost` | — |
| Bảng giá và chiết khấu nhà cung cấp | `p2p.supplier-price` | — |

## Kho và giá vốn (inv)

| Chủ đề | Mã | Playbook |
|---|---|---|
| Nhập, xuất kho | `inv.receipt-issue` | — |
| Kiểm kê và xử lý chênh lệch | `inv.count` | — |
| Lô, serial, IMEI | `inv.lot-serial` | — |

## Dữ liệu gốc (md)

| Chủ đề | Mã | Playbook |
|---|---|---|
| Khách hàng, nhà cung cấp, đối tượng công nợ | `md.partner` | — |
| Đơn vị tính và quy đổi | `md.uom` | — |
| Phân loại lại, đổi bản chất danh mục | `md.reclassify` | — |

## Bán lẻ tại cửa hàng (pos)

| Chủ đề | Mã | Playbook |
|---|---|---|
| Ca bán hàng, giao ca, tiền đầu ca | `pos.shift` | — |
| Ngày bán hàng của cửa hàng (Store-Day) và chốt ngày | `pos.store-day` | [có](../playbooks/pos.store-day.md) |
| Trả hàng, hoàn tiền | `pos.return-refund` | — |
| Khuyến mãi, voucher, tích điểm tại quầy | `pos.promotion` | — |
| Kiểm toán doanh thu bán lẻ (Retail Sales Audit) | `pos.sales-audit` | — |

## Bán hàng đa kênh (omni)

| Chủ đề | Mã | Playbook |
|---|---|---|
| Đơn sàn TMĐT và phí sàn | `omni.marketplace` | — |
| Đối soát COD với đơn vị vận chuyển | `omni.cod` | — |
| Tồn kho theo kênh và giữ hàng | `omni.channel-stock` | — |
| Giao hàng, hoàn hàng, thất lạc | `omni.delivery-return` | — |
| Thanh toán trực tuyến và đối soát cổng | `omni.online-payment` | — |

## Đa đơn vị và nội bộ (multi)

| Chủ đề | Mã | Playbook |
|---|---|---|
| Cây tổ chức: công ty, chi nhánh, cửa hàng, kho | `multi.org-tree` | — |
| Giao dịch giữa các công ty trong nhóm | `multi.intercompany` | — |
| Hợp nhất và loại trừ nội bộ | `multi.consolidation` | — |
| Business Accountability Daily Close: chốt trách nhiệm theo ngày | `multi.daily-close` | — |

## Kiểm soát và kiểm toán (ctl)

| Chủ đề | Mã | Playbook |
|---|---|---|
| Phê duyệt nhiều cấp | `ctl.approval` | — |
| Truy vết từ báo cáo về chứng từ | `ctl.trace` | — |
| Đối soát giữa các hệ thống | `ctl.reconciliation` | — |

## Kế hoạch tài chính và quản trị (fpa)

| Chủ đề | Mã | Playbook |
|---|---|---|
| Ngân sách | `fpa.budget` | — |
| Lãi gộp theo mặt hàng, cửa hàng, kênh | `fpa.margin` | — |
| Chỉ số vận hành cửa hàng | `fpa.kpi` | — |
| Dự báo doanh thu | `fpa.forecast` | — |
| Báo cáo quản trị | `fpa.management-report` | — |

## Khách hàng (CRM) (crm)

| Chủ đề | Mã | Playbook |
|---|---|---|
| Định danh khách hàng, gộp khách trùng | `crm.identity` | — |
| Lịch sử giao dịch và chăm sóc | `crm.history` | — |
| Cam kết phục vụ (SLA) và ticket | `crm.sla` | — |
| Khách hàng doanh nghiệp, hợp đồng khung | `crm.b2b` | — |
| Chiến dịch và đồng ý nhận tin | `crm.campaign` | — |

## Nhân sự và lương (hr)

| Chủ đề | Mã | Playbook |
|---|---|---|
| Hồ sơ nhân viên | `hr.employee` | — |
| Chấm công, ca làm | `hr.timesheet` | — |
| Bảo hiểm bắt buộc | `hr.insurance` | — |
| Hoa hồng bán hàng | `hr.commission` | — |
| Tạm ứng nhân viên | `hr.advance` | — |

## Tài sản và chi phí trả trước (fa)

| Chủ đề | Mã | Playbook |
|---|---|---|
| Sổ tài sản cố định | `fa.register` | — |
| Khấu hao | `fa.depreciation` | — |
| Thanh lý, nhượng bán tài sản | `fa.disposal` | — |
| Chi phí chờ phân bổ | `fa.prepaid` | — |
| Thuê mặt bằng, hợp đồng thuê | `fa.lease` | — |
| Công cụ dụng cụ, cấp phát và thu hồi | `fa.tools` | — |

## Chuỗi cung ứng (scm)

| Chủ đề | Mã | Playbook |
|---|---|---|
| Dự báo nhu cầu | `scm.demand` | — |
| Đánh giá nhà cung cấp | `scm.vendor` | — |
| Vận tải nội bộ | `scm.logistics` | — |
| Vận hành kho: vị trí, lấy hàng, đóng gói | `scm.warehouse-ops` | — |
| Kiểm tra chất lượng hàng nhập | `scm.quality` | — |

## Sản xuất (mfg)

| Chủ đề | Mã | Playbook |
|---|---|---|
| Định mức nguyên vật liệu (BOM) | `mfg.bom` | — |
| Lệnh sản xuất | `mfg.work-order` | — |
| Giá thành sản phẩm | `mfg.costing` | — |
| Sản phẩm dở dang | `mfg.wip` | — |
| Phế liệu, sản phẩm phụ | `mfg.byproduct` | — |
| Bếp trung tâm, chế biến cho cửa hàng | `mfg.central-kitchen` | — |

## Dự án và dịch vụ (proj)

| Chủ đề | Mã | Playbook |
|---|---|---|
| Hợp đồng dự án | `proj.contract` | — |
| Xuất hoá đơn theo mốc | `proj.milestone` | — |
| Thời gian và chi phí dự án | `proj.time-expense` | — |
| Ghi nhận doanh thu theo tiến độ | `proj.revenue` | — |
| Phiếu dịch vụ, bảo hành, sửa chữa | `proj.service` | — |
| Thuê bao, thu phí định kỳ | `proj.subscription` | — |

## Quản trị doanh nghiệp (gov)

| Chủ đề | Mã | Playbook |
|---|---|---|
| Chính sách hạch toán của doanh nghiệp | `gov.posting-policy` | — |
| Ma trận thẩm quyền | `gov.authority` | — |
| Rủi ro và kiểm soát nội bộ | `gov.risk` | — |
| Lưu trữ chứng từ và dữ liệu | `gov.retention` | — |
| Dữ liệu cá nhân | `gov.privacy` | — |
| Mở, khoá, mở lại kỳ và người chịu trách nhiệm | `gov.period-governance` | — |

## Triển khai (impl)

| Chủ đề | Mã | Playbook |
|---|---|---|
| Chuyển dữ liệu từ phần mềm cũ | `impl.migration` | — |
| Ngày chuyển hệ thống | `impl.cutover` | — |
| Nghiệm thu nghiệp vụ | `impl.uat` | — |
| Đào tạo người dùng | `impl.training` | — |
| Hỗ trợ sau triển khai | `impl.support` | — |
