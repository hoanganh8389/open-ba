# Open BA trong hệ Bizcity Open: định hướng và đồng bộ
<!-- [2026-12-22 01:26 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-INIT — định hướng toàn hệ, từ bản nháp v0.1 ngày 2026-12-21, cập nhật theo quyết định 2026-12-22 -->

## 0. Quyết định của chủ dự án (2026-12-22)

| Câu hỏi | Chốt |
|---|---|
| Tên | **Open BA**, diễn giải **Open Business Analysis**; tên cũ Open Library giữ làm tên gọi khác. Không nhầm với Business Accountability (nguyên tắc chốt trách nhiệm theo ngày của ERP, chủ đề `multi.daily-close`) |
| Tách khỏi bizcity-platform | **Tách cả nơi ký và công bố** `library/` sang open-ba, theo đợt ở [CUTOVER.md](CUTOVER.md) |
| Giấy phép | MIT cho nội dung viết mới; tài sản nguồn giữ giấy phép nguồn ([NOTICE](../NOTICE)) |
| Hiển thị | Public |
| Định vị | Thư viện BA mã nguồn mở cho dev viết phần mềm quản trị doanh nghiệp; hướng tới hàng ngàn tình huống nghiệp vụ, tích luỹ hằng ngày; số công bố lấy từ scoreboard thật, tách mục tiêu với số đã kiểm chứng |

Câu định vị: *Open BA — open-source business analysis library: developers and AI stop rediscovering business logic that is already solved.* / *Open BA — thư viện BA mã nguồn mở: dev và AI không phải nghiên cứu lại nghiệp vụ đã được giải quyết.*

Thứ bậc thông điệp không đổi: hero kinh nghiệm (AI có trí thông minh. Silks trao cho AI kinh nghiệm.) → Silks (Business + Trust) → ví dụ ERP cụ thể → ba Less (Agent Less; Open BA phục vụ **Less Rediscovery**) → Open Neuralese → Dual Trust → bằng chứng công khai.

## 1. Hiện trạng đọc ngày 2026-12-22

| Repo | `origin/main` | Quan sát |
|---|---|---|
| bizcity-platform | bbb0e46cd3 | `library/` có ký, thế hệ 41 (ký 2026-12-16), VERIFIED; 12 card open-ketoan + 1 card open-kiot đã công bố; công cụ `silk.mjs`, `library-*.mjs` |
| open-ketoan | ccc96571ab | index Silk 25 mục (24 business, 1 trust); `silk.mjs maturity`: cả 25 dưới M1 |
| open-silk | aa083c63d0 | index 31 mục (30 trust, 1 business); Failure Ledger 209 mã, 142/154 đã sửa có test, verified 11/190 |
| open-cake | dad846a6e5 | 1 trust Silk; chưa có Business Silk CRM |
| open-kiot | c3ff81b107 | 1 business Silk (`retail.line-money`) |
| tracking-open-library | 1683679a12 | plugin 0.21.1; nguồn, khoá, `repo_slug` gắn với bizcity-platform |
| opensilk-growth | 62de15f509 | 22 repo đăng ký; `brand/messaging.json › openLibrary`, `registry/entities.json` id `open-library` |
| awesome-ke-toan | 87ad4a2bb1 | 100 mục skill (25 L2, 75 L0); L2 không đồng nghĩa Silk M2 |

## 2. Ai giữ gì (không đổi khi đổi tên)

| Vai | Repo | Không làm |
|---|---|---|
| Cửa tra tri thức nghiệp vụ, bản đồ, playbook, scoreboard; nơi công bố có ký sau C3–C5 | **open-ba** | Không chép mọi `.silk.md`, không ghi nháp là đã kiểm, không cấp mã Silk |
| Chuẩn, Open Neuralese, schema, công cụ (`silk.mjs`, `library-*.mjs`), ca học năng lực | bizcity-platform | Sau C5 không còn công bố `library/`; công cụ vẫn một bộ, open-ba gọi ghim SHA |
| Runtime, Trust Silk, property test, Failure Ledger | open-silk | Không nhúng nghiệp vụ vào lõi |
| Kế toán: chứng từ, kho, giá vốn, công nợ, sổ cái, kỳ | open-ketoan | Chỉ lõi kế toán ghi sổ |
| Nghiệp vụ miền | open-pos, open-kiot, open-cake, open-crm | Không nhân bản framework / sổ cái |
| Kỹ năng | awesome-ke-toan, opensilk-skills, kit, AgentLess, Open Agent | Engine, skill, biên nhận ở nguồn |
| Website | tracking-open-library (plugin trên bizcity.vn) | Không đổi DB, khoá, REST namespace khi đổi tên |
| Thông điệp, GEO / SEO, registry, bộ sinh khối README | opensilk-growth | Không tuyên bố đủ nghiệp vụ / 100.000 đơn khi chưa đo |
| Bằng chứng | opensilk-benchmarks, Evidence Ledger | Không đếm lượt tra hay token ước lượng là bằng chứng |

## 3. Vòng tìm – hiểu – dùng – chứng minh – học

1. Tra theo ý định ở Open BA; đọc card / essence / context từ thư viện có ký, kiểm độ tươi và đồng ý.
2. Trước khi code: `silk.mjs find`, `dupes`; open-silk `tim-loi`, `kiem-loi-da-gap --tra`; ghi Native Intake REUSE / EVOLVE / CREATE / NO-OP.
3. BusinessSpec 20 mục theo khuôn của repo nghiệp vụ.
4. Test nghiệp vụ + property + ca âm; lỗi vào Failure Ledger: tái hiện → sửa → test hồi quy; nối Silk / property, run ID.
5. Rà nguồn, đồng ý, công bố thế hệ có ký; Open BA cập nhật con trỏ; Growth nhận số đã kiểm. Dùng lại xuyên repo chỉ tính khi repo đích có biên nhận và tự chạy test ĐẠT.

## 4. Các làn đồng bộ

| Làn | Việc | Phụ thuộc |
|---|---|---|
| A. opensilk-growth | `messaging.json › openLibrary` đổi tên hiển thị Open BA (giữ khoá), entity `open-library` giữ id + thêm alias, đăng ký repo `open-ba`, từ khoá / GEO; sinh lại khối README, sitemap, llms.txt | repo open-ba có `repo_id` thật |
| B. bizcity-platform | Tên hiển thị trong canon / chuẩn / khối AGENTS chung (alias Open Library); ADR dời nơi công bố (C1); đăng ký open-ba vào `library/repos.json` khi có đồng ý | A (tên), ADR trước code |
| C. open-silk | Lối vào nghiệp vụ trỏ Open BA; khối AGENTS sinh lại từ mẫu Platform | B merge |
| D. repo nghiệp vụ / kỹ năng | Sinh lại khối AGENTS (Platform) và khối README (Growth); link tra cứu trỏ Open BA; không đổi đường kỹ thuật, định danh, link lịch sử hàng loạt | A, B merge |
| E. tracking-open-library | Nhãn Open BA (giữ slug, REST, shortcode, DB, HMAC); C4 đổi nguồn mặc định | C1–C3 |

## 5. Scoreboard

Hằng ngày, từ bằng chứng có sẵn, không lập sổ thứ hai ([catalog/SCOREBOARD.md](../catalog/SCOREBOARD.md)). Chỉ số đề xuất (mục tiêu, không phải sự thật):

| Mã | Công thức | Nguồn | Hôm nay |
|---|---|---|---|
| BA-COV | chủ đề có Silk công bố / playbook / duyệt ÷ 120 | catalog | đo |
| BA-REVIEW | chủ đề P0 có biên bản duyệt ÷ P0 | playbook | đo (0) |
| BA-M2 / M4 / M5 | Silk đạt mức ÷ Silk trong phạm vi | `silk.mjs maturity` | đo |
| BA-FL | bài học mới / ngày, đã sửa có test | `kiem-loi-da-gap --tang-truong` | đo |
| BA-SEARCH | câu tra vàng đạt top 5 hoặc từ chối đúng | eval | đo (bộ nhỏ, tự soạn) |
| BA-STALE | tuổi thế hệ có ký, trạng thái chữ ký | snapshot | đo |
| BA-REUSE, BA-REC, BA-CLOSE, BA-COST | biên nhận dùng lại, tái phát, chốt, chi phí | chưa có nguồn | UNKNOWN |

Không đếm kỹ năng L2 là Silk M2, 11 bản đồ lỗi là bài học, tệp là Silk, lượt đọc link là dùng lại.
