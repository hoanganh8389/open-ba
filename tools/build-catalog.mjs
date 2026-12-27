// Sinh catalog/catalog.json + catalog/CATALOG.md từ domains.tsv, silk-map.tsv, playbooks/ và upstream-snapshot.json.
//   node tools/build-catalog.mjs          ghi tệp sinh
//   node tools/build-catalog.mjs --check  kiểm khuôn + tệp sinh khớp nguồn (CI), không ghi
// Taxonomy là bản đồ biên tập, không phải sổ tài sản: không cấp mã Silk, không nâng trạng thái từ số đếm.
// [2026-12-22 01:26 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-INIT — bản đồ 20 nhóm × 6 chủ đề
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { p, readTsv, readJson, playbooks, isMain } from './lib.mjs';
import { canonicalRef } from './repo-alias.mjs'; // [2026-12-27 10:38 PM Johnny Chu - Chu Hoàng Anh] OBM-G4

const STATUS_ORDER = ['backlog', 'mapped', 'draft-playbook', 'reviewed'];

export function buildCatalog() {
  const errors = [];
  const rows = readTsv(p('catalog/domains.tsv'));
  const map = readTsv(p('catalog/silk-map.tsv'));
  const snap = readJson(p('catalog/upstream-snapshot.json'), { published_silks: [] });
  const silkByRef = new Map((snap.published_silks || []).map((s) => [s.ref, s]));
  const pbs = playbooks();

  const domains = new Map();
  const topics = new Map();
  for (const r of rows) {
    if (!/^[a-z0-9]+$/.test(r.domain)) errors.push(`domains.tsv:${r._line} mã nhóm không hợp lệ: ${r.domain}`);
    if (!r.topic.startsWith(`${r.domain}.`)) errors.push(`domains.tsv:${r._line} chủ đề ${r.topic} phải bắt đầu bằng ${r.domain}.`);
    if (topics.has(r.topic)) errors.push(`domains.tsv:${r._line} trùng chủ đề ${r.topic}`);
    for (const k of ['domain_vi', 'domain_en', 'topic_vi', 'topic_en', 'keywords']) if (!r[k]) errors.push(`domains.tsv:${r._line} thiếu ${k}`);
    if (!['0', '1'].includes(r.p0) || !['0', '1'].includes(r.policy)) errors.push(`domains.tsv:${r._line} p0 / policy phải là 0 hoặc 1`);
    if (!domains.has(r.domain)) domains.set(r.domain, { code: r.domain, vi: r.domain_vi, en: r.domain_en, topics: [] });
    const t = {
      code: r.topic, domain: r.domain, vi: r.topic_vi, en: r.topic_en,
      keywords: r.keywords.split(';').map((x) => x.trim()).filter(Boolean),
      p0: r.p0 === '1', policy_sensitive: r.policy === '1',
      silks: [], playbook: null, review: null, status: 'backlog',
    };
    topics.set(r.topic, t);
    domains.get(r.domain).topics.push(r.topic);
  }
  for (const d of domains.values()) if (d.topics.length !== 6) errors.push(`nhóm ${d.code} có ${d.topics.length} chủ đề, cần 6`);

  for (const m of map) {
    const t = topics.get(m.topic);
    if (!t) { errors.push(`silk-map.tsv:${m._line} chủ đề không có: ${m.topic}`); continue; }
    if (!/^[\w.-]+\/[\w.-]+:[\w.-]+$/.test(m.silk_ref)) errors.push(`silk-map.tsv:${m._line} silk_ref sai khuôn owner/repo:id`);
    const ref = canonicalRef(m.silk_ref); const s = silkByRef.get(ref); // [2026-12-27 10:38 PM Johnny Chu - Chu Hoàng Anh] OBM-G4 — silk-map ghi open-backend:… vẫn khớp Silk đã công bố của open-silk
    t.silks.push({ ref, published: Boolean(s), title: s?.title ?? null, verification: s?.verification ?? null, url: s?.url ?? null });
  }
  for (const pb of pbs) {
    const t = pb.meta && topics.get(pb.meta.topic);
    if (!t) { errors.push(`${pb.file}: đầu tệp thiếu topic hợp lệ`); continue; }
    if (!['draft-playbook', 'reviewed'].includes(pb.meta.status)) errors.push(`${pb.file}: status phải là draft-playbook hoặc reviewed`);
    if (pb.meta.status === 'reviewed' && !pb.meta.review) errors.push(`${pb.file}: reviewed mà không có review (đường dẫn biên bản duyệt)`);
    t.playbook = pb.file; t.review = pb.meta.review;
  }
  for (const t of topics.values()) {
    let s = 'backlog';
    if (t.silks.some((x) => x.published)) s = 'mapped';
    if (t.playbook) s = 'draft-playbook';
    if (t.playbook && t.review) s = 'reviewed';
    t.status = s;
  }
  const list = [...topics.values()];
  const count = (s) => list.filter((t) => t.status === s).length;
  const catalog = {
    schema: 'open_ba_catalog@1',
    note: 'Bản đồ biên tập. Không cấp mã Silk; trạng thái chủ đề không phải chứng nhận nghiệp vụ.',
    totals: {
      domains: domains.size, topic_slots: list.length, p0: list.filter((t) => t.p0).length,
      by_status: Object.fromEntries(STATUS_ORDER.map((s) => [s, count(s)])),
    },
    domains: [...domains.values()],
    topics: list,
  };
  return { catalog, errors };
}

const LABEL = { backlog: 'chưa có', mapped: 'đã có Silk', 'draft-playbook': 'playbook nháp', reviewed: 'đã duyệt' };

export function catalogMarkdown(c) {
  const out = [
    '# Bản đồ nghiệp vụ Open BA',
    '',
    '<!-- Tệp sinh bằng `npm run catalog` từ catalog/domains.tsv, silk-map.tsv và playbooks/. Không sửa tay. -->',
    '',
    `${c.totals.domains} nhóm, ${c.totals.topic_slots} chủ đề (ô trống để lấp dần, không phải ${c.totals.topic_slots} nghiệp vụ đã xong). ` +
      `Ưu tiên P0 (bán lẻ, đa đơn vị, chốt ngày): ${c.totals.p0} chủ đề.`,
    '',
    `Trạng thái: ${STATUS_ORDER.map((s) => `${LABEL[s]} ${c.totals.by_status[s]}`).join(' · ')}.`,
    '',
    '- **đã có Silk**: có ít nhất một Silk đã công bố kèm đồng ý của repo nguồn. Trạng thái kiểm chứng là do repo nguồn khai.',
    '- **playbook nháp**: có bản mô tả nghiệp vụ để rà, chưa có chuyên gia duyệt.',
    '- **đã duyệt**: playbook có biên bản duyệt dẫn được.',
    '- ⚖ chủ đề phụ thuộc chính sách (thuế, chế độ kế toán, hiệu lực): không tự đặt thuế suất, tài khoản hay dung sai; hỏi người có thẩm quyền.',
    '',
  ];
  for (const d of c.domains) {
    out.push(`## ${d.vi} · ${d.en} (\`${d.code}\`)`, '', '| Chủ đề | Topic | P0 | Trạng thái | Silk / playbook |', '|---|---|---|---|---|');
    for (const code of d.topics) {
      const t = c.topics.find((x) => x.code === code);
      const links = [
        ...t.silks.map((s) => (s.url ? `[${s.ref.split(':')[1]}](${s.url})` : `\`${s.ref}\` (chưa công bố)`)),
        ...(t.playbook ? [`[playbook](../${t.playbook})`] : []),
      ];
      out.push(`| ${t.vi}${t.policy_sensitive ? ' ⚖' : ''} | \`${t.code}\` ${t.en} | ${t.p0 ? 'P0' : ''} | ${LABEL[t.status]} | ${links.join(' · ')} |`);
    }
    out.push('');
  }
  return out.join('\n');
}

if (isMain(import.meta.url)) {
  const { catalog, errors } = buildCatalog();
  const json = JSON.stringify(catalog, null, 2) + '\n';
  const md = catalogMarkdown(catalog) + '\n';
  if (process.argv.includes('--check')) {
    if (!existsSync(p('catalog/catalog.json')) || readFileSync(p('catalog/catalog.json'), 'utf8').replace(/\r/g, '') !== json) errors.push('catalog/catalog.json lệch nguồn — chạy npm run catalog');
    if (!existsSync(p('catalog/CATALOG.md')) || readFileSync(p('catalog/CATALOG.md'), 'utf8').replace(/\r/g, '') !== md) errors.push('catalog/CATALOG.md lệch nguồn — chạy npm run catalog');
    if (errors.length) { console.error('CATALOG KHÔNG ĐẠT\n- ' + errors.join('\n- ')); process.exit(1); }
    console.log(`CATALOG ĐẠT: ${catalog.totals.domains} nhóm, ${catalog.totals.topic_slots} chủ đề`);
  } else {
    if (errors.length) { console.error('- ' + errors.join('\n- ')); process.exit(1); }
    writeFileSync(p('catalog/catalog.json'), json);
    writeFileSync(p('catalog/CATALOG.md'), md);
    console.log(`đã ghi catalog: ${JSON.stringify(catalog.totals)}`);
  }
}
