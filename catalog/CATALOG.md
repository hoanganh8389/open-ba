# Bản đồ nghiệp vụ Open BA

<!-- Tệp sinh bằng `npm run catalog` từ catalog/domains.tsv, silk-map.tsv và playbooks/. Không sửa tay. -->

20 nhóm, 120 chủ đề (ô trống để lấp dần, không phải 120 nghiệp vụ đã xong). Ưu tiên P0 (bán lẻ, đa đơn vị, chốt ngày): 35 chủ đề.

Trạng thái: chưa có 108 · đã có Silk 8 · playbook nháp 4 · đã duyệt 0.

- **đã có Silk**: có ít nhất một Silk đã công bố kèm đồng ý của repo nguồn. Trạng thái kiểm chứng là do repo nguồn khai.
- **playbook nháp**: có bản mô tả nghiệp vụ để rà, chưa có chuyên gia duyệt.
- **đã duyệt**: playbook có biên bản duyệt dẫn được.
- ⚖ chủ đề phụ thuộc chính sách (thuế, chế độ kế toán, hiệu lực): không tự đặt thuế suất, tài khoản hay dung sai; hỏi người có thẩm quyền.

## Sổ cái và khoá sổ · General ledger and close (`gl`)

| Chủ đề | Topic | P0 | Trạng thái | Silk / playbook |
|---|---|---|---|---|
| Hệ thống tài khoản và chế độ kế toán ⚖ | `gl.coa` Chart of accounts and accounting regime |  | chưa có |  |
| Bút toán, chứng từ gốc và truy vết | `gl.journal` Journal entries, source documents and traceability |  | đã có Silk | [accounting.posting-traceability](https://github.com/hoanganh8389/open-ketoan/blob/ab6ba412685ef1c1e2b17b74d0ade8f4567a8e3e/docs/silk/accounting.posting-traceability.silk.md) |
| Điều chỉnh chứng từ đã ghi sổ, bút toán đảo | `gl.adjust` Adjusting posted documents, reversals | P0 | chưa có | `hoanganh8389/open-ketoan:accounting.document-adjustment` (chưa công bố) |
| Khoá sổ kỳ và kết chuyển | `gl.close` Period close and closing entries | P0 | chưa có |  |
| Ngoại tệ và chênh lệch tỷ giá ⚖ | `gl.fx` Foreign currency and exchange differences |  | chưa có |  |
| Báo cáo tài chính ⚖ | `gl.report` Financial statements |  | chưa có |  |

## Công nợ · Receivables and payables (`debt`)

| Chủ đề | Topic | P0 | Trạng thái | Silk / playbook |
|---|---|---|---|---|
| Công nợ phải thu khách hàng | `debt.ar` Accounts receivable | P0 | chưa có |  |
| Công nợ phải trả nhà cung cấp | `debt.ap` Accounts payable |  | chưa có |  |
| Đối trừ, đối chiếu và khớp công nợ | `debt.reconcile` Debt netting, confirmation and reconciliation | P0 | playbook nháp | [accounting.debt-reconciliation](https://github.com/hoanganh8389/open-ketoan/blob/ab6ba412685ef1c1e2b17b74d0ade8f4567a8e3e/docs/silk/accounting.debt-reconciliation.silk.md) · [playbook](../playbooks/debt.reconcile.md) |
| Tuổi nợ và dự phòng nợ khó đòi ⚖ | `debt.aging` Aging and doubtful debt provision |  | chưa có |  |
| Hạn mức tín dụng khách hàng | `debt.credit` Customer credit limits |  | chưa có |  |
| Thu nợ và nhắc nợ | `debt.collection` Collections and dunning |  | chưa có |  |

## Quỹ và ngân hàng · Cash and treasury (`cash`)

| Chủ đề | Topic | P0 | Trạng thái | Silk / playbook |
|---|---|---|---|---|
| Phiếu thu, phiếu chi tiền mặt | `cash.receipt-payment` Cash receipts and payments |  | chưa có |  |
| Đối chiếu sao kê ngân hàng | `cash.bank-reconcile` Bank statement reconciliation | P0 | chưa có |  |
| Dự báo dòng tiền | `cash.forecast` Cash flow forecast |  | chưa có |  |
| Thanh toán theo lô và duyệt chi | `cash.payment-batch` Payment batches and approval |  | chưa có |  |
| Đối soát thanh toán thẻ, ví, QR | `cash.pos-settlement` Card, wallet and QR settlement | P0 | chưa có |  |
| Quỹ tạm ứng và quỹ nhỏ | `cash.petty` Petty cash and advances |  | chưa có |  |

## Hoá đơn và thuế · Invoices and tax (`tax`)

| Chủ đề | Topic | P0 | Trạng thái | Silk / playbook |
|---|---|---|---|---|
| Hoá đơn điện tử ⚖ | `tax.einvoice` E-invoices | P0 | chưa có | `hoanganh8389/open-ketoan:sales.no-invoice-lines` (chưa công bố) |
| Thuế GTGT đầu vào, đầu ra ⚖ | `tax.vat` VAT input and output |  | chưa có | `hoanganh8389/open-kiot:retail.tax-rate-by-date` (chưa công bố) |
| Thuế thu nhập doanh nghiệp ⚖ | `tax.cit` Corporate income tax |  | chưa có |  |
| Thuế TNCN khấu trừ ⚖ | `tax.pit` Personal income tax withholding |  | chưa có |  |
| Điều chỉnh, thay thế hoá đơn ⚖ | `tax.invoice-adjust` Invoice adjustment and replacement |  | chưa có | `hoanganh8389/open-ketoan:sales.pos-einvoice-hold-adjustment` (chưa công bố) |
| Gói chính sách thuế theo nước và hiệu lực ⚖ | `tax.country-pack` Tax country packs and effective periods |  | chưa có |  |

## Mua hàng · Procure to pay (`p2p`)

| Chủ đề | Topic | P0 | Trạng thái | Silk / playbook |
|---|---|---|---|---|
| Đề nghị mua hàng | `p2p.requisition` Purchase requisition |  | chưa có |  |
| Đơn mua hàng | `p2p.po` Purchase orders |  | chưa có | `hoanganh8389/open-ketoan:purchasing.purchase-policy` (chưa công bố) |
| Nhận hàng, nhận thiếu, trả lại nhà cung cấp | `p2p.receipt` Goods receipt, short receipt and supplier return | P0 | đã có Silk | [inventory.short-receipt-return](https://github.com/hoanganh8389/open-ketoan/blob/ab6ba412685ef1c1e2b17b74d0ade8f4567a8e3e/docs/silk/inventory.short-receipt-return.silk.md) |
| Khớp ba chiều đơn mua, nhận hàng, hoá đơn | `p2p.three-way-match` Three-way match |  | chưa có |  |
| Chi phí mua hàng và phân bổ vào giá nhập | `p2p.landed-cost` Landed cost allocation |  | chưa có |  |
| Bảng giá và chiết khấu nhà cung cấp | `p2p.supplier-price` Supplier price lists and rebates |  | chưa có |  |

## Kho và giá vốn · Inventory and costing (`inv`)

| Chủ đề | Topic | P0 | Trạng thái | Silk / playbook |
|---|---|---|---|---|
| Nhập, xuất kho | `inv.receipt-issue` Stock receipts and issues |  | chưa có |  |
| FIFO: xuất theo lô nhập trước, giá vốn FIFO | `inv.fifo` FIFO picking and costing | P0 | đã có Silk | [inventory.fifo-costing](https://github.com/hoanganh8389/open-ketoan/blob/ab6ba412685ef1c1e2b17b74d0ade8f4567a8e3e/docs/silk/inventory.fifo-costing.silk.md) · [inventory.fifo-picking](https://github.com/hoanganh8389/open-ketoan/blob/ab6ba412685ef1c1e2b17b74d0ade8f4567a8e3e/docs/silk/inventory.fifo-picking.silk.md) |
| FEFO: xuất theo hạn dùng | `inv.fefo` FEFO: first expired, first out | P0 | playbook nháp | [inventory.fefo-picking](https://github.com/hoanganh8389/open-ketoan/blob/ab6ba412685ef1c1e2b17b74d0ade8f4567a8e3e/docs/silk/inventory.fefo-picking.silk.md) · [playbook](../playbooks/inv.fefo.md) |
| Điều chuyển kho, yêu cầu điều chuyển | `inv.transfer` Stock transfer and transfer requests | P0 | đã có Silk | [inventory.stock-transfer](https://github.com/hoanganh8389/open-ketoan/blob/ab6ba412685ef1c1e2b17b74d0ade8f4567a8e3e/docs/silk/inventory.stock-transfer.silk.md) · [inventory.transfer-request](https://github.com/hoanganh8389/open-ketoan/blob/ab6ba412685ef1c1e2b17b74d0ade8f4567a8e3e/docs/silk/inventory.transfer-request.silk.md) |
| Kiểm kê và xử lý chênh lệch | `inv.count` Stock count and variance | P0 | chưa có |  |
| Lô, serial, IMEI | `inv.lot-serial` Lots, serials and IMEI |  | chưa có |  |

## Dữ liệu gốc · Master data (`md`)

| Chủ đề | Topic | P0 | Trạng thái | Silk / playbook |
|---|---|---|---|---|
| Định danh mặt hàng, mã có phiên bản | `md.item-identity` Item identity and versioned codes | P0 | đã có Silk | [catalog.item-identity](https://github.com/hoanganh8389/open-ketoan/blob/ab6ba412685ef1c1e2b17b74d0ade8f4567a8e3e/docs/silk/catalog.item-identity.silk.md) |
| Combo, bộ sản phẩm | `md.combo` Combos and bundles |  | đã có Silk | [catalog.combo-identity](https://github.com/hoanganh8389/open-ketoan/blob/ab6ba412685ef1c1e2b17b74d0ade8f4567a8e3e/docs/silk/catalog.combo-identity.silk.md) |
| Khách hàng, nhà cung cấp, đối tượng công nợ | `md.partner` Customers, suppliers and counterparties |  | chưa có |  |
| Đơn vị tính và quy đổi | `md.uom` Units of measure and conversion |  | chưa có |  |
| Bảng giá, giá bán cố định theo tỷ lệ lãi | `md.price` Price lists and fixed selling prices | P0 | đã có Silk | [pricing.fixed-selling-price](https://github.com/hoanganh8389/open-ketoan/blob/ab6ba412685ef1c1e2b17b74d0ade8f4567a8e3e/docs/silk/pricing.fixed-selling-price.silk.md) |
| Phân loại lại, đổi bản chất danh mục ⚖ | `md.reclassify` Reclassification of master data |  | chưa có |  |

## Bán lẻ tại cửa hàng · Retail point of sale (`pos`)

| Chủ đề | Topic | P0 | Trạng thái | Silk / playbook |
|---|---|---|---|---|
| Tiền trên dòng bán: giá, chiết khấu, thuế, làm tròn | `pos.line-money` Sales line money: price, discount, tax, rounding | P0 | đã có Silk | [sales.pos-line-money](https://github.com/hoanganh8389/open-ketoan/blob/ab6ba412685ef1c1e2b17b74d0ade8f4567a8e3e/docs/silk/sales.pos-line-money.silk.md) · [retail.line-money](https://github.com/hoanganh8389/open-kiot/blob/a4fa8c7927bcfb70274addc9accf22639d05f5cf/docs/silk/retail.line-money.silk.md) |
| Ca bán hàng, giao ca, tiền đầu ca | `pos.shift` Shifts, handover and opening float | P0 | chưa có |  |
| Ngày bán hàng của cửa hàng (Store-Day) và chốt ngày | `pos.store-day` Store-Day and daily store close | P0 | playbook nháp | `hoanganh8389/open-ketoan:sales.pos-store-day-realtime` (chưa công bố) · [playbook](../playbooks/pos.store-day.md) |
| Trả hàng, hoàn tiền | `pos.return-refund` Returns and refunds | P0 | chưa có |  |
| Khuyến mãi, voucher, tích điểm tại quầy | `pos.promotion` Promotions, vouchers and points at the till |  | chưa có |  |
| Kiểm toán doanh thu bán lẻ (Retail Sales Audit) | `pos.sales-audit` Retail Sales Audit | P0 | chưa có |  |

## Bán hàng đa kênh · Omnichannel (`omni`)

| Chủ đề | Topic | P0 | Trạng thái | Silk / playbook |
|---|---|---|---|---|
| Từ đơn hàng đến sổ cái | `omni.order-to-ledger` Order to ledger | P0 | chưa có | `hoanganh8389/open-ketoan:sales.manual-sale-doc` (chưa công bố) |
| Đơn sàn TMĐT và phí sàn | `omni.marketplace` Marketplace orders and fees |  | chưa có |  |
| Đối soát COD với đơn vị vận chuyển | `omni.cod` COD settlement with carriers | P0 | chưa có |  |
| Tồn kho theo kênh và giữ hàng | `omni.channel-stock` Channel inventory and reservations |  | chưa có |  |
| Giao hàng, hoàn hàng, thất lạc | `omni.delivery-return` Delivery, returns to sender and loss |  | chưa có |  |
| Thanh toán trực tuyến và đối soát cổng | `omni.online-payment` Online payments and gateway reconciliation |  | chưa có |  |

## Đa đơn vị và nội bộ · Multi-unit and intercompany (`multi`)

| Chủ đề | Topic | P0 | Trạng thái | Silk / playbook |
|---|---|---|---|---|
| Cây tổ chức: công ty, chi nhánh, cửa hàng, kho | `multi.org-tree` Organization tree: company, branch, store, warehouse | P0 | chưa có |  |
| Giao dịch nội bộ (136/336) ⚖ | `multi.internal` Internal transactions (136/336) | P0 | playbook nháp | `hoanganh8389/open-ketoan:accounting.internal-unit-boundary` (chưa công bố) · `hoanganh8389/open-ketoan:cash.internal-transfer` (chưa công bố) · [playbook](../playbooks/multi.internal.md) |
| Giao dịch giữa các công ty trong nhóm ⚖ | `multi.intercompany` Intercompany transactions |  | chưa có |  |
| Hợp nhất và loại trừ nội bộ ⚖ | `multi.consolidation` Consolidation and eliminations | P0 | chưa có |  |
| Phạm vi hạch toán, tách biệt đơn vị dữ liệu | `multi.scope` Accounting scope versus tenant isolation | P0 | chưa có | `hoanganh8389/open-silk:trust.tenant-isolation` (chưa công bố) |
| Business Accountability Daily Close: chốt trách nhiệm theo ngày | `multi.daily-close` Business Accountability Daily Close | P0 | chưa có |  |

## Kiểm soát và kiểm toán · Control and audit (`ctl`)

| Chủ đề | Topic | P0 | Trạng thái | Silk / playbook |
|---|---|---|---|---|
| Phê duyệt nhiều cấp | `ctl.approval` Multi-level approval |  | chưa có | `hoanganh8389/open-ketoan:purchasing.document-approval` (chưa công bố) |
| Phân quyền, tách nhiệm | `ctl.authz` Permissions and segregation of duties | P0 | chưa có | `hoanganh8389/open-ketoan:trust.action-authorization` (chưa công bố) · `hoanganh8389/open-cake:trust.action-authorization` (chưa công bố) · `hoanganh8389/open-silk:trust.authorization` (chưa công bố) · `hoanganh8389/open-kiot:retail.counter-access` (chưa công bố) · `hoanganh8389/open-cake:trust.chat-file-access` (chưa công bố) |
| Truy vết từ báo cáo về chứng từ | `ctl.trace` Drill-down from report to document | P0 | chưa có |  |
| Điều tra sai lệch số liệu | `ctl.investigation` Investigating data discrepancies | P0 | chưa có | `hoanganh8389/open-silk:trust.failure-learning` (chưa công bố) |
| Đối soát giữa các hệ thống | `ctl.reconciliation` Cross-system reconciliation | P0 | chưa có |  |
| Nhật ký thay đổi và bằng chứng | `ctl.audit-log` Audit log and evidence |  | chưa có | `hoanganh8389/open-silk:trust.evidence-integrity` (chưa công bố) · `hoanganh8389/open-kiot:trust.capability-evidence` (chưa công bố) |

## Kế hoạch tài chính và quản trị · FP&A and BI (`fpa`)

| Chủ đề | Topic | P0 | Trạng thái | Silk / playbook |
|---|---|---|---|---|
| Ngân sách | `fpa.budget` Budgeting |  | chưa có |  |
| Trung tâm chi phí, phân bổ chi phí | `fpa.cost-center` Cost centers and allocation |  | chưa có | `hoanganh8389/open-ketoan:accounting.shared-cost-allocation` (chưa công bố) |
| Lãi gộp theo mặt hàng, cửa hàng, kênh | `fpa.margin` Gross margin by item, store and channel | P0 | chưa có |  |
| Chỉ số vận hành cửa hàng | `fpa.kpi` Store operating KPIs |  | chưa có |  |
| Dự báo doanh thu | `fpa.forecast` Revenue forecast |  | chưa có |  |
| Báo cáo quản trị | `fpa.management-report` Management reporting |  | chưa có |  |

## Khách hàng (CRM) · Customer relationship (`crm`)

| Chủ đề | Topic | P0 | Trạng thái | Silk / playbook |
|---|---|---|---|---|
| Định danh khách hàng, gộp khách trùng | `crm.identity` Customer identity and duplicate merge | P0 | chưa có |  |
| Lịch sử giao dịch và chăm sóc | `crm.history` Customer history and care |  | chưa có |  |
| Cam kết phục vụ (SLA) và ticket | `crm.sla` SLA and tickets |  | chưa có |  |
| Khách hàng doanh nghiệp, hợp đồng khung | `crm.b2b` B2B accounts and framework contracts |  | chưa có |  |
| Thành viên, hạng, điểm thưởng ⚖ | `crm.loyalty` Membership, tiers and loyalty points |  | chưa có | `hoanganh8389/open-ketoan:loyalty.sale-doc-points` (chưa công bố) · `hoanganh8389/open-kiot:retail.point-redemption` (chưa công bố) |
| Chiến dịch và đồng ý nhận tin ⚖ | `crm.campaign` Campaigns and consent |  | chưa có |  |

## Nhân sự và lương · People and payroll (`hr`)

| Chủ đề | Topic | P0 | Trạng thái | Silk / playbook |
|---|---|---|---|---|
| Hồ sơ nhân viên | `hr.employee` Employee records |  | chưa có |  |
| Chấm công, ca làm | `hr.timesheet` Timesheets and shifts |  | chưa có |  |
| Tính lương ⚖ | `hr.payroll` Payroll |  | chưa có | `hoanganh8389/open-ketoan:hr.payroll` (chưa công bố) |
| Bảo hiểm bắt buộc ⚖ | `hr.insurance` Statutory insurance |  | chưa có |  |
| Hoa hồng bán hàng | `hr.commission` Sales commission |  | chưa có |  |
| Tạm ứng nhân viên | `hr.advance` Employee advances |  | chưa có |  |

## Tài sản và chi phí trả trước · Assets and prepaid (`fa`)

| Chủ đề | Topic | P0 | Trạng thái | Silk / playbook |
|---|---|---|---|---|
| Sổ tài sản cố định | `fa.register` Fixed asset register |  | chưa có |  |
| Khấu hao ⚖ | `fa.depreciation` Depreciation |  | chưa có |  |
| Thanh lý, nhượng bán tài sản | `fa.disposal` Asset disposal |  | chưa có |  |
| Chi phí chờ phân bổ ⚖ | `fa.prepaid` Prepaid expense allocation |  | chưa có |  |
| Thuê mặt bằng, hợp đồng thuê ⚖ | `fa.lease` Leases |  | chưa có |  |
| Công cụ dụng cụ, cấp phát và thu hồi | `fa.tools` Tools and equipment issue and return |  | chưa có |  |

## Chuỗi cung ứng · Supply chain (`scm`)

| Chủ đề | Topic | P0 | Trạng thái | Silk / playbook |
|---|---|---|---|---|
| Bổ sung hàng cho cửa hàng | `scm.replenishment` Store replenishment | P0 | chưa có | `hoanganh8389/open-ketoan:inventory.replenishment-transfer` (chưa công bố) |
| Dự báo nhu cầu | `scm.demand` Demand planning |  | chưa có |  |
| Đánh giá nhà cung cấp | `scm.vendor` Vendor management |  | chưa có |  |
| Vận tải nội bộ | `scm.logistics` Internal logistics |  | chưa có |  |
| Vận hành kho: vị trí, lấy hàng, đóng gói | `scm.warehouse-ops` Warehouse operations: bins, picking, packing |  | chưa có |  |
| Kiểm tra chất lượng hàng nhập | `scm.quality` Incoming quality control |  | chưa có |  |

## Sản xuất · Manufacturing (`mfg`)

| Chủ đề | Topic | P0 | Trạng thái | Silk / playbook |
|---|---|---|---|---|
| Định mức nguyên vật liệu (BOM) | `mfg.bom` Bill of materials |  | chưa có |  |
| Lệnh sản xuất | `mfg.work-order` Work orders |  | chưa có |  |
| Giá thành sản phẩm ⚖ | `mfg.costing` Product costing |  | chưa có |  |
| Sản phẩm dở dang ⚖ | `mfg.wip` Work in progress |  | chưa có |  |
| Phế liệu, sản phẩm phụ | `mfg.byproduct` Scrap and by-products |  | chưa có |  |
| Bếp trung tâm, chế biến cho cửa hàng | `mfg.central-kitchen` Central kitchen and store production |  | chưa có |  |

## Dự án và dịch vụ · Projects and services (`proj`)

| Chủ đề | Topic | P0 | Trạng thái | Silk / playbook |
|---|---|---|---|---|
| Hợp đồng dự án | `proj.contract` Project contracts |  | chưa có |  |
| Xuất hoá đơn theo mốc ⚖ | `proj.milestone` Milestone billing |  | chưa có |  |
| Thời gian và chi phí dự án | `proj.time-expense` Project time and expenses |  | chưa có |  |
| Ghi nhận doanh thu theo tiến độ ⚖ | `proj.revenue` Revenue recognition over time |  | chưa có |  |
| Phiếu dịch vụ, bảo hành, sửa chữa | `proj.service` Service tickets, warranty and repair |  | chưa có |  |
| Thuê bao, thu phí định kỳ ⚖ | `proj.subscription` Subscriptions and recurring billing |  | chưa có |  |

## Quản trị doanh nghiệp · Governance (`gov`)

| Chủ đề | Topic | P0 | Trạng thái | Silk / playbook |
|---|---|---|---|---|
| Chính sách hạch toán của doanh nghiệp ⚖ | `gov.posting-policy` Company accounting policies |  | chưa có |  |
| Ma trận thẩm quyền | `gov.authority` Authority matrix |  | chưa có |  |
| Rủi ro và kiểm soát nội bộ | `gov.risk` Risk and internal control |  | chưa có |  |
| Lưu trữ chứng từ và dữ liệu ⚖ | `gov.retention` Record and data retention |  | chưa có |  |
| Dữ liệu cá nhân ⚖ | `gov.privacy` Personal data protection |  | chưa có |  |
| Mở, khoá, mở lại kỳ và người chịu trách nhiệm | `gov.period-governance` Opening, locking and reopening periods | P0 | chưa có |  |

## Triển khai · Implementation (`impl`)

| Chủ đề | Topic | P0 | Trạng thái | Silk / playbook |
|---|---|---|---|---|
| Số dư đầu kỳ | `impl.opening-balance` Opening balances | P0 | chưa có | `hoanganh8389/open-ketoan:inventory.opening-stock-import` (chưa công bố) |
| Chuyển dữ liệu từ phần mềm cũ | `impl.migration` Data migration |  | chưa có |  |
| Ngày chuyển hệ thống | `impl.cutover` Go-live cutover |  | chưa có |  |
| Nghiệm thu nghiệp vụ | `impl.uat` User acceptance testing |  | chưa có |  |
| Đào tạo người dùng | `impl.training` User training |  | chưa có |  |
| Hỗ trợ sau triển khai | `impl.support` Post go-live support |  | chưa có |  |

