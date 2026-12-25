// Dựng mô hình trang nghiệp vụ open_ba_page@1 từ trang/<chủ đề>.json + catalog/upstream-snapshot.json (docs/OPEN-BA-PAGE-v1.md mục 4).
//   node tools/build-pages.mjs           ghi library/_ba/<chủ đề>.json và library/_ba/index.json (công bố có ký cùng library/, 2b)
//   node tools/build-pages.mjs --check   chỉ so: bản đã ghi lệch bản dựng lại ⇒ thoát mã 1 (CI)
// Trạng thái tiến độ suy từ bằng chứng (deriveStatus), không ai gõ tay. Nội dung Silk không chép: trang chỉ mang con trỏ,
// tên và ý định của Silk đã công bố kèm đồng ý; plugin lấy chữ quy tắc từ bản Silk có ký nó đã giữ.
// Bản dựng không chứa giờ chạy: cùng nguồn ⇒ cùng byte.
// [2026-12-25 07:54 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES — bước 2: mô hình trang, trạng thái suy từ bằng chứng
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { p, readTsv, readJson, isMain } from './lib.mjs';
import { checkSource } from './pages.mjs';

export const PAGE_SCHEMA = 'open_ba_page@1';
export const INDEX_SCHEMA = 'open_ba_pages_index@1';
// [2026-12-25 08:33 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES 2b — mô hình trang nằm trong library/ của open-ba (ký cùng manifest), không còn bản ở catalog/pages
const OUT = p('library/_ba');

/** Một chỗ duy nhất cho chữ của nhãn: plugin không tự đặt chữ khác. */
export const STATUS = {
  VERIFIED: { vi: 'Đã có, đã kiểm', en: 'Built, verified' },
  BUILT: { vi: 'Đã có, chưa kiểm lại', en: 'Built, not re-verified' },
  SPEC: { vi: 'Mới có đặc tả', en: 'Specified only' },
  CODE: { vi: 'Có mã, chưa có Silk', en: 'Code exists, no Silk yet' },
  PLAN: { vi: 'Kế hoạch', en: 'Planned' },
  UNKNOWN: { vi: 'Chưa đo', en: 'Not measured' },
};
export const SCREEN_LABEL = {
  existing: { vi: 'Màn có trên phần mềm', en: 'Screen in the software' },
  proposed: { vi: 'Màn mẫu đề xuất', en: 'Proposed sample screen' },
};
export const BASIS_LABEL = {
  silk: { vi: 'Silk', en: 'Silk' },
  template: { vi: 'Theo tài liệu mẫu', en: 'From the sample document' },
};

const splitRef = (ref) => { const i = ref.indexOf(':'); return { repo: ref.slice(0, i), id: ref.slice(i + 1) }; };

/** Ngữ cảnh tra từ snapshot: Silk đã công bố, trạng thái nguồn khai theo repo, con trỏ mã. */
export function contextFrom(snap) {
  const published = new Map((snap?.published_silks ?? []).filter((s) => s.hash_ok).map((s) => [s.ref, s]));
  const indexes = new Map((snap?.source_indexes ?? []).map((s) => [s.repo, s]));
  const codes = new Map((snap?.code_refs ?? []).map((c) => [c.ref, c]));
  const signed = snap?.publisher?.signature_state === 'VERIFIED';
  return { published: signed ? published : new Map(), indexes, codes };
}

/** Trạng thái một mục tiến độ từ bằng chứng của nó. Trả { status, why }. Hàm thuần: vector ở test/build-pages.test.mjs. */
export function deriveStatus(evidence, ctx) {
  if (evidence?.plan === true) return { status: 'PLAN', why: 'Chỉ có trong nguồn trang.' };
  if (typeof evidence?.code === 'string') {
    const c = ctx.codes.get(evidence.code);
    if (!c || c.exists === null) return { status: 'UNKNOWN', why: 'Chưa đồng bộ repo chứa mã.' };
    if (!c.exists) return { status: 'UNKNOWN', why: `Không thấy tệp ở commit ${c.commit.slice(0, 8)}.` };
    return { status: 'CODE', why: `Tệp có ở commit ${c.commit.slice(0, 8)}; chưa có Silk mô tả.` };
  }
  if (typeof evidence?.silk === 'string') {
    const { repo, id } = splitRef(evidence.silk);
    const idx = ctx.indexes.get(repo);
    if (!idx || idx.status !== 'OK') return { status: 'UNKNOWN', why: `Chưa đọc được index Silk của ${repo}.` };
    const d = idx.declared?.[id];
    if (!d) return { status: 'UNKNOWN', why: `Index Silk của ${repo} không có ${id}.` };
    const said = `Nguồn khai implementation ${d.implementation ?? '?'}, verification ${d.verification ?? '?'}.`;
    if (d.implementation === 'spec-only') return { status: 'SPEC', why: said };
    if (d.implementation === 'implemented' && d.verification === 'run') return { status: 'VERIFIED', why: said };
    if (d.implementation === 'implemented' || d.implementation === 'partial') return { status: 'BUILT', why: said };
    return { status: 'UNKNOWN', why: said };
  }
  return { status: 'UNKNOWN', why: 'Không có bằng chứng.' };
}

/** Silk của trang: chỉ Silk đã công bố kèm đồng ý mới mang tên, ý định, link. Silk khác chỉ còn con trỏ. */
function silkOf(s, ctx) {
  const { repo, id } = splitRef(s.ref);
  const pub = ctx.published.get(s.ref);
  const d = ctx.indexes.get(repo)?.declared?.[id] ?? null;
  const base = { ref: s.ref, repo, id, role: s.role, public: Boolean(pub), version_source: d?.version ?? null };
  if (!pub) return base;
  return {
    ...base, title: pub.title, intent: pub.intent, version_published: pub.version, url: pub.url, consent: pub.consent,
    stale: Boolean(d?.version && pub.version && d.version !== pub.version),
  };
}

const ruleOf = (r, silks) => {
  const [ref, rule] = r.split('#');
  return { ref, rule, public: silks.find((s) => s.ref === ref)?.public ?? false };
};

export function buildPage(src, { ctx, domain, sourceBytes, snap }) {
  const silks = src.silks.map((s) => silkOf(s, ctx));
  const rules = (list) => (list ?? []).map((r) => ruleOf(r, silks));
  const [dom, slug] = src.topic.split('.');
  return {
    schema: PAGE_SCHEMA,
    topic: src.topic,
    path: `/open-ba/${dom}/${slug}/`,
    language: 'vi',
    domain: { id: dom, vi: domain.domain_vi, en: domain.domain_en },
    topic_title: { vi: domain.topic_vi, en: domain.topic_en },
    title: src.title,
    summary: src.summary,
    sample_data: true,
    silks,
    flow: src.flow.map((s) => ({ id: s.id, actor: s.actor, action: s.action, result: s.result, rules: rules(s.rules) })),
    ledgers: src.ledgers.map((l) => ({
      id: l.id, title: l.title,
      rows: l.rows.map((r) => ({ case: r.case, documents: r.documents, entry: r.entry, basis: r.basis, basis_label: BASIS_LABEL[r.basis], rules: rules(r.rules) })),
    })),
    screens: src.screens.map((s) => ({ id: s.id, role: s.role, title: s.title, kind: s.kind, kind_label: SCREEN_LABEL[s.kind], evidence: s.evidence ?? null, blocks: s.blocks })),
    progress: src.progress.map((g) => {
      const { status, why } = deriveStatus(g.evidence, ctx);
      return { id: g.id, item: g.item, detail: g.detail, evidence: g.evidence, status, status_label: STATUS[status], why };
    }),
    next: src.next,
    sources: src.sources ?? [],
    built_from: {
      page_source: `trang/${src.topic}.json`,
      page_source_sha256: createHash('sha256').update(sourceBytes).digest('hex'),
      snapshot_generated_at: snap?.generated_at ?? null,
      publisher: snap?.publisher ? { repo: snap.publisher.repo, commit: snap.publisher.commit, generation: snap.publisher.generation, signature_state: snap.publisher.signature_state } : null,
      sources: [...new Set(silks.map((s) => s.repo))].sort().map((repo) => ({ repo, commit: ctx.indexes.get(repo)?.commit ?? null })),
    },
  };
}

/** Dựng mọi trang + mục lục. Trả { files: Map<tên tệp, chuỗi>, errors }. */
export function buildAll({ pagesDir = p('trang'), snapFile = p('catalog/upstream-snapshot.json') } = {}) {
  const rows = readTsv(p('catalog/domains.tsv'));
  const topics = new Set(rows.map((r) => r.topic));
  const snap = readJson(snapFile, null);
  const ctx = contextFrom(snap);
  const files = new Map(); const errors = []; const built = new Map();
  const names = existsSync(pagesDir) ? readdirSync(pagesDir).filter((f) => f.endsWith('.json')).sort() : [];
  for (const f of names) {
    const bytes = readFileSync(join(pagesDir, f));
    let src; try { src = JSON.parse(bytes.toString('utf8')); } catch (e) { errors.push(`trang/${f}: JSON hỏng`); continue; }
    const errs = checkSource(src, { topics, file: `trang/${f}` });
    if (`${src.topic}.json` !== f) errs.push(`trang/${f}: tên tệp phải là <topic>.json`);
    if (errs.length) { errors.push(...errs); continue; }
    const page = buildPage(src, { ctx, domain: rows.find((r) => r.topic === src.topic), sourceBytes: bytes, snap });
    built.set(src.topic, page.path);
    files.set(`${src.topic}.json`, JSON.stringify(page, null, 2) + '\n');
  }
  const domains = [];
  for (const r of rows) {
    let d = domains.find((x) => x.id === r.domain);
    if (!d) domains.push(d = { id: r.domain, vi: r.domain_vi, en: r.domain_en, topics: [] });
    d.topics.push({ topic: r.topic, vi: r.topic_vi, en: r.topic_en, page: built.get(r.topic) ?? null });
  }
  files.set('index.json', JSON.stringify({ schema: INDEX_SCHEMA, pages: built.size, topics: rows.length, domains }, null, 2) + '\n');
  return { files, errors };
}

if (isMain(import.meta.url)) {
  const check = process.argv.includes('--check');
  const { files, errors } = buildAll();
  if (errors.length) { for (const e of errors) console.error(e); console.error(`TRANG KHÔNG ĐẠT: ${errors.length} lỗi nguồn`); process.exit(1); }
  const onDisk = existsSync(OUT) ? readdirSync(OUT).filter((f) => f.endsWith('.json')) : [];
  const drift = [...files].filter(([f, s]) => !existsSync(join(OUT, f)) || readFileSync(join(OUT, f), 'utf8') !== s).map(([f]) => f);
  const extra = onDisk.filter((f) => !files.has(f));
  if (check) {
    if (drift.length || extra.length) {
      for (const f of drift) console.error(`library/_ba/${f}: lệch bản dựng lại`);
      for (const f of extra) console.error(`library/_ba/${f}: không có nguồn trang`);
      console.error('MÔ HÌNH TRANG KHÔNG ĐẠT: chạy node tools/build-pages.mjs, commit, rồi ký lại manifest (docs/CUTOVER.md)'); process.exit(1);
    }
    console.log(`MÔ HÌNH TRANG ĐẠT: ${files.size - 1} trang`);
  } else {
    mkdirSync(OUT, { recursive: true });
    for (const f of extra) rmSync(join(OUT, f));
    for (const [f, s] of files) writeFileSync(join(OUT, f), s);
    console.log(`đã dựng ${files.size - 1} trang, mục lục ${JSON.parse(files.get('index.json')).topics} chủ đề`);
  }
}
