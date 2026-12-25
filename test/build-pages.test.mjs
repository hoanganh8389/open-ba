// [2026-12-25 07:55 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES — bước 2: vector cho trạng thái suy từ bằng chứng, luật Silk chưa công khai, dựng lại ra đúng byte
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deriveStatus, contextFrom, buildPage, buildAll, STATUS } from '../tools/build-pages.mjs';
import { p, readTsv } from '../tools/lib.mjs';

const K = 'hoanganh8389/open-ketoan';
const snap = (over = {}) => ({
  generated_at: '2026-12-25T00:00:00Z',
  publisher: { repo: 'hoanganh8389/bizcity-platform', commit: 'a'.repeat(40), generation: 42, signature_state: 'VERIFIED' },
  published_silks: [{ ref: `${K}:pub`, repo: K, id: 'pub', title: 'Công khai', intent: 'Ý định', version: '0.2.0', url: 'u', consent: ['c'], hash_ok: true }],
  source_indexes: [{ repo: K, commit: 'b'.repeat(40), status: 'OK', declared: {
    pub: { version: '0.3.0', implementation: 'partial', verification: 'reported' },
    priv: { version: '0.2.0', implementation: 'implemented', verification: 'run' },
    spec: { version: '0.1.0', implementation: 'spec-only', verification: 'none' },
    odd: { version: '0.1.0', implementation: 'abandoned', verification: 'none' },
  } }, { repo: 'hoanganh8389/open-cake', commit: null, status: 'UNKNOWN' }],
  code_refs: [{ ref: `${K}:a/co.tsx`, commit: 'c'.repeat(40), exists: true }, { ref: `${K}:a/mat.tsx`, commit: 'c'.repeat(40), exists: false }, { ref: `${K}:a/chua.tsx`, commit: null, exists: null }],
  ...over,
});

test('deriveStatus: bảng vector — mỗi bằng chứng ra đúng một trạng thái', () => {
  const ctx = contextFrom(snap());
  const V = [
    [{ plan: true }, 'PLAN'],
    [{ silk: `${K}:priv` }, 'VERIFIED'],
    [{ silk: `${K}:pub` }, 'BUILT'],
    [{ silk: `${K}:spec` }, 'SPEC'],
    [{ silk: `${K}:odd` }, 'UNKNOWN'],
    [{ silk: `${K}:khong-co` }, 'UNKNOWN'],
    [{ silk: 'hoanganh8389/open-cake:x' }, 'UNKNOWN'],
    [{ silk: 'hoanganh8389/open-kiot:x' }, 'UNKNOWN'],
    [{ code: `${K}:a/co.tsx` }, 'CODE'],
    [{ code: `${K}:a/mat.tsx` }, 'UNKNOWN'],
    [{ code: `${K}:a/chua.tsx` }, 'UNKNOWN'],
    [{ code: `${K}:a/chua-dong-bo.tsx` }, 'UNKNOWN'],
    [{}, 'UNKNOWN'],
    [undefined, 'UNKNOWN'],
  ];
  for (const [ev, want] of V) {
    const r = deriveStatus(ev, ctx);
    assert.equal(r.status, want, JSON.stringify(ev));
    assert.ok(STATUS[r.status], 'trạng thái có nhãn');
    assert.ok(r.why && r.why.length <= 200, 'có lý do ngắn');
  }
});

test('deriveStatus: "đã kiểm" chỉ khi nguồn khai implemented và verification run — partial + run vẫn là chưa kiểm lại', () => {
  const s = snap(); s.source_indexes[0].declared.pr = { version: '1', implementation: 'partial', verification: 'run' };
  assert.equal(deriveStatus({ silk: `${K}:pr` }, contextFrom(s)).status, 'BUILT');
});

const rows = readTsv(p('catalog/domains.tsv'));
const src = JSON.parse(readFileSync(p('trang/multi.internal.json'), 'utf8'));
const domain = rows.find((r) => r.topic === src.topic);
const withSilks = (s) => ({ ...src, silks: [{ ref: `${K}:pub`, role: 'a' }, { ref: `${K}:priv`, role: 'b' }], flow: [{ id: 's1', actor: 'x', action: 'y', result: 'z', rules: [`${K}:priv#R01`, `${K}:pub#R02`] }], ledgers: [], screens: [], progress: [], ...s });

test('Silk chưa công khai chỉ còn con trỏ: không tên, không ý định, không link; quy tắc của nó đánh dấu không công khai', () => {
  const page = buildPage(withSilks(), { ctx: contextFrom(snap()), domain, sourceBytes: Buffer.from('x'), snap: snap() });
  const pub = page.silks.find((s) => s.id === 'pub'); const priv = page.silks.find((s) => s.id === 'priv');
  assert.equal(pub.public, true); assert.equal(pub.title, 'Công khai'); assert.equal(pub.stale, true, 'bản công bố 0.2.0 cũ hơn nguồn 0.3.0');
  assert.equal(priv.public, false);
  for (const k of ['title', 'intent', 'url', 'consent', 'version_published']) assert.ok(!(k in priv), `Silk chưa công khai không có ${k}`);
  assert.deepEqual(page.flow[0].rules.map((r) => [r.rule, r.public]), [['R01', false], ['R02', true]]);
});

test('chữ ký thư viện không VERIFIED hoặc bản băm hỏng ⇒ không Silk nào được coi là công khai', () => {
  for (const s of [snap({ publisher: { ...snap().publisher, signature_state: 'UNKNOWN' } }), snap({ published_silks: [{ ...snap().published_silks[0], hash_ok: false }] })]) {
    const page = buildPage(withSilks(), { ctx: contextFrom(s), domain, sourceBytes: Buffer.from('x'), snap: s });
    assert.ok(page.silks.every((x) => x.public === false && !('title' in x)));
  }
});

test('dựng lại từ cùng nguồn ra đúng byte, khớp library/_ba đã commit', () => {
  const a = buildAll(); const b = buildAll();
  assert.deepEqual(a.errors, []);
  assert.deepEqual([...a.files], [...b.files]);
  for (const [f, s] of a.files) assert.equal(readFileSync(p('library/_ba', f), 'utf8'), s, f);
  const idx = JSON.parse(a.files.get('index.json'));
  assert.equal(idx.topics, rows.length);
  assert.equal(idx.domains.flatMap((d) => d.topics).filter((t) => t.page).length, idx.pages);
});

// [2026-12-25 10:25 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES chắt từ Silk — trang chắt không bịa nội dung, Silk kín chỉ còn con trỏ, backlog đủ chủ đề không Silk
test('buildDistilled: chỉ con trỏ + trạng thái, Silk kín không có tên / ý định, id tiến độ không trùng', async () => {
  const { buildDistilled } = await import('../tools/build-pages.mjs');
  const ctx = contextFrom(snap());
  const dom = { domain_vi: 'Miền', domain_en: 'Domain', topic_vi: 'Chủ đề', topic_en: 'Topic' };
  const pg = buildDistilled('gl.adjust', [`${K}:pub`, `${K}:priv`, `hoanganh8389/open-cake:priv`], { ctx, domain: dom, snap: snap(), mapBytes: Buffer.from('x') });
  assert.equal(pg.origin, 'silk'); assert.equal(pg.path, '/open-ba/gl/adjust/'); assert.equal(pg.title, 'Chủ đề');
  assert.deepEqual([pg.flow, pg.ledgers, pg.screens, pg.sources], [[], [], [], []]);
  const [pub, priv] = pg.silks;
  assert.equal(pub.public, true); assert.equal(pub.role, 'Công khai'); assert.equal(pub.stale, true);
  assert.equal(priv.public, false); assert.equal(priv.title, undefined); assert.equal(priv.intent, undefined);
  assert.deepEqual(pg.progress.map((g) => g.status), ['BUILT', 'VERIFIED', 'UNKNOWN']);
  assert.equal(new Set(pg.progress.map((g) => g.id)).size, 3);
  assert.ok(pg.progress.every((g) => /^[a-z0-9][a-z0-9-]{0,59}$/.test(g.id)));
  assert.ok(pg.summary.length <= 400 && pg.next.every((n) => n.length <= 400));
  assert.equal(pg.next.length, 1 + 2, 'một việc viết nguồn trang + mỗi Silk kín một việc xin đồng ý');
  assert.equal(pg.built_from.page_source, 'catalog/silk-map.tsv');
});

test('backlog: đủ mọi chủ đề không có Silk, không lẫn chủ đề có Silk', async () => {
  const { backlogMd } = await import('../tools/build-pages.mjs');
  const md = backlogMd(rows, new Map([['multi.internal', ['x']]]), [{ file: 'playbooks/inv.fefo.md' }]);
  const listed = [...md.matchAll(/\| `([a-z][a-z0-9-]*\.[a-z0-9-]+)` \|/g)].map((m) => m[1]);
  assert.equal(listed.length, rows.length - 1);
  assert.ok(!listed.includes('multi.internal'));
  assert.match(md, /\| `inv\.fefo` \| \[có\]\(\.\.\/playbooks\/inv\.fefo\.md\) \|/);
  const real = buildAll(); assert.match(real.backlog, /^# Silk backlog/);
});
