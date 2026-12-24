// [2026-12-22 01:26 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-INIT — test khuôn bản đồ, tra cứu, snapshot, scoreboard
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildCatalog } from '../tools/build-catalog.mjs';
import { search } from '../tools/search.mjs';
import { experienceFrom } from '../tools/sync-sources.mjs';
import { readmeBlock, withGrowth, TARGET } from '../tools/scoreboard.mjs';
import { readJson, p, norm, playbooks, replaceBlock } from '../tools/lib.mjs';

test('bản đồ: 20 nhóm × 6 chủ đề, không lỗi khuôn', () => {
  const { catalog, errors } = buildCatalog();
  assert.deepEqual(errors, []);
  assert.equal(catalog.totals.domains, 20);
  assert.equal(catalog.totals.topic_slots, 120);
  for (const d of catalog.domains) assert.equal(d.topics.length, 6, d.code);
});

test('bản đồ: "mapped" chỉ khi có Silk đã công bố, không nâng trạng thái từ con trỏ chưa công bố', () => {
  const { catalog } = buildCatalog();
  for (const t of catalog.topics) {
    if (t.status === 'mapped') assert.ok(t.silks.some((s) => s.published), t.code);
    if (t.status === 'reviewed') assert.ok(t.playbook && t.review, t.code);
  }
});

test('playbook: chưa có biên bản duyệt thì không được ghi reviewed', () => {
  for (const pb of playbooks()) {
    assert.ok(pb.meta, pb.file);
    if (pb.meta.status === 'reviewed') assert.ok(pb.meta.review, pb.file);
  }
});

test('bỏ dấu: có dấu và không dấu ra cùng chủ đề đầu', () => {
  assert.equal(norm('Đối chiếu công nợ'), 'doi chieu cong no');
  assert.equal(search('đối chiếu công nợ').topics[0].code, search('doi chieu cong no').topics[0].code);
});

test('tra cứu: không đủ điểm thì NOT_FOUND, không đoán', () => {
  const r = search('lịch thi đấu bóng đá tuần này');
  assert.equal(r.status, 'NOT_FOUND');
  assert.equal(r.topics.length, 0);
});

test('tra cứu: chủ đề chính sách có cảnh báo và không trả con số thuế suất', () => {
  const r = search('thuế suất GTGT là bao nhiêu phần trăm');
  assert.ok(r.warnings.some((w) => w.startsWith('POLICY:')));
  assert.ok(!JSON.stringify(r).match(/\b\d{1,2}\s?%/), 'không được có con số phần trăm');
});

test('snapshot: chỉ con trỏ — không chép quy tắc / flow / ví dụ; link ghim commit; có link đồng ý', () => {
  const snap = readJson(p('catalog/upstream-snapshot.json'));
  assert.ok(snap.published_silks.length > 0);
  for (const s of snap.published_silks) {
    for (const k of ['content', 'rules', 'flow', 'example', 'sections']) assert.ok(!(k in s), `${s.ref} có ${k}`);
    assert.match(s.url, /\/blob\/[0-9a-f]{40}\//, s.ref);
    assert.ok(s.consent.length > 0, `${s.ref} thiếu đồng ý`);
  }
  assert.ok(['VERIFIED', 'UNKNOWN', 'UNSIGNED', 'UNTRUSTED_KEY', 'REVOKED_KEY', 'WRONG_PUBLISHER', 'BAD_SIGNATURE'].includes(snap.publisher.signature_state));
});

test('scoreboard: thiếu số thì in UNKNOWN; mục tiêu luôn ghi là mục tiêu', () => {
  const sb = {
    date: '2026-12-22', target: TARGET,
    topics: { covered: 1, slots: 120 },
    silks: { source_index_business: null, source_index_trust: null, published_with_consent: 13, m2_plus: null },
    failure_ledger: null, search: { passed: 1, cases: 1 }, freshness: { signature_state: 'UNKNOWN' }, growth: null,
  };
  const vi = readmeBlock(sb, 'vi'); const en = readmeBlock(sb, 'en');
  assert.match(vi, /UNKNOWN/); assert.match(vi, /mục tiêu, chưa đạt/);
  assert.match(en, /target, not reached/);
});

test('scoreboard: tăng trưởng so với ngày trước đó, không so với chính ngày đang đo', () => {
  const sb = { date: '2026-12-23', topics: { covered: 12 }, silks: { source_index_business: 30, source_index_trust: 32, published_with_consent: 14, m2_plus: 0 }, failure_ledger: { lessons: 210 } };
  const hist = [
    { date: '2026-12-22', topics: { covered: 10 }, silks: { source_index_business: 26, source_index_trust: 32, published_with_consent: 13, m2_plus: 0 }, failure_ledger: { lessons: 209 } },
    { date: '2026-12-23', topics: { covered: 99 }, silks: {}, failure_ledger: null },
  ];
  const g = withGrowth(sb, hist).growth;
  assert.equal(g.since, '2026-12-22');
  assert.equal(g.source_index_business, 4);
  assert.equal(g.published_with_consent, 1);
  assert.equal(g.fl_lessons, 1);
});

test('khối README: thay giữa marker, không có marker thì giữ nguyên', () => {
  assert.equal(replaceBlock('a\n<!-- x:start -->\ncũ\n<!-- x:end -->\nb', 'x', 'mới'), 'a\n<!-- x:start -->\nmới\n<!-- x:end -->\nb');
  assert.equal(replaceBlock('không marker', 'x', 'mới'), 'không marker');
});

// [2026-12-24 02:31 PM Johnny Chu - Chu Hoàng Anh] EXP-LOOP — vòng học Failure Ledger → test tính chất → Silk → Open BA: chỉ con trỏ, khép kín cần đối chứng đỏ/xanh
const REC = (o = {}) => ({ failureId: 'open-silk:L-233', legacyId: 'L-233', category: 'HD', status: 'đã sửa', learningState: 'candidate', controlProof: 'red-green', rootCauseStatus: 'hypothesis',
  silks: ['trust.idempotency'], testRefs: [{ name: 'open-ketoan:apps/api/test/l233-tinh-chat.test.ts', status: 'found', paths: ['apps/api/test/l233-tinh-chat.test.ts'] }],
  symptom: 'gửi lại một chứng từ cùng `docKey`, cùng `version` nhưng nội dung khác, cửa nạp trả `unchanged`. ' + 'x'.repeat(400), rootCause: 'BÍ MẬT không được chép', fix: 'không chép', ...o });

test('kinh nghiệm: chỉ bài học nối Silk; chỉ con trỏ; vòng khép kín cần đã sửa + test + đối chứng đỏ/xanh', () => {
  const ex = experienceFrom([REC(), REC({ failureId: 'open-silk:L-1', legacyId: 'L-1', silks: [] }), REC({ failureId: 'open-silk:L-2', legacyId: 'L-2', controlProof: 'none' }), REC({ failureId: 'open-silk:L-3', legacyId: 'L-3', status: 'mở' })],
    { commit: 'a'.repeat(40), silkProps: { 'trust.idempotency': ['TS-03'] } });
  assert.deepEqual(ex.map((x) => x.failure_ref), ['open-silk:L-2', 'open-silk:L-233', 'open-silk:L-3'], 'bài học chưa nối Silk không vào chỉ mục');
  const l233 = ex.find((x) => x.failure_ref === 'open-silk:L-233');
  assert.equal(l233.loop.closed, true); assert.deepEqual(l233.property_refs, ['TS-03']);
  assert.ok(l233.summary.length <= 200 && !l233.summary.includes('`'));
  for (const k of ['rootCause', 'fix', 'root_cause', 'symptom']) assert.ok(!(k in l233), `không chép ${k}`);
  assert.equal(ex.find((x) => x.failure_ref === 'open-silk:L-2').loop.closed, false, 'không có đối chứng đỏ/xanh ⇒ chưa khép');
  assert.equal(ex.find((x) => x.failure_ref === 'open-silk:L-3').loop.closed, false, 'chưa sửa ⇒ chưa khép');
  assert.equal(l233.loop.verified, false, 'verified chỉ khi có biên nhận chạy (learningState), không suy từ đối chứng');
});

test('tra cứu: agent tìm được lỗi đã gặp theo mã và theo mô tả, kèm Silk + test; lỗi chưa khép thì có cảnh báo', () => {
  const snap = { published_silks: [], experience: { status: 'OK', items: experienceFrom([REC(), REC({ failureId: 'open-silk:L-3', legacyId: 'L-3', status: 'mở', controlProof: 'none', symptom: 'chốt ngày bán khi còn ca chưa nộp tiền' })], { silkProps: { 'trust.idempotency': ['TS-03'] } }) } };
  const byId = search('L-233', { snap });
  assert.equal(byId.status, 'FOUND'); assert.equal(byId.failures[0].failure_ref, 'open-silk:L-233');
  assert.deepEqual(byId.failures[0].silks, ['trust.idempotency']); assert.ok(byId.failures[0].tests[0].startsWith('open-ketoan:'));
  const byText = search('gửi lại chứng từ cùng docKey cùng version nội dung khác', { snap });
  assert.equal(byText.failures[0]?.failure_ref, 'open-silk:L-233');
  const open = search('chốt ngày bán còn ca chưa nộp tiền', { snap });
  assert.ok(open.failures.some((f) => f.failure_ref === 'open-silk:L-3'));
  assert.ok(open.warnings.some((w) => w.startsWith('OPEN_FAILURE:')));
  assert.equal(search('lịch thi đấu bóng đá tuần này', { snap }).status, 'NOT_FOUND');
});
