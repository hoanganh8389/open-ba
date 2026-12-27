// Kiểm nguồn trang nghiệp vụ trang/<chủ đề>.json theo open_ba_page_source@1 (docs/OPEN-BA-PAGE-v1.md).
//   node tools/pages.mjs           in lỗi của từng nguồn trang
//   node tools/pages.mjs --check   như trên, có lỗi ⇒ thoát mã 1 (CI)
// Bước 1 chỉ kiểm nguồn. Dựng mô hình trang open_ba_page@1 (trạng thái suy từ bằng chứng, nội dung Silk đã đồng ý) là bước 2.
// [2026-12-25 07:42 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES — bước 1: hợp đồng nguồn trang + bộ kiểm
import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { p, readTsv, isMain } from './lib.mjs';
import { canonicalRef } from './repo-alias.mjs'; // [2026-12-27 10:38 PM Johnny Chu - Chu Hoàng Anh] OBM-G4

export const SOURCE_SCHEMA = 'open_ba_page_source@1';
const BLOCKS = new Set(['kpi', 'table', 'note', 'steps']);
const TONES = new Set(['ok', 'warn', 'bad', 'info', 'mute']);
const SCREEN_KINDS = new Set(['existing', 'proposed']);
const SILK_REF = /^[A-Za-z0-9-]{1,39}\/[A-Za-z0-9._-]{1,100}:[a-z0-9][a-z0-9.-]{0,99}$/;
const RULE_REF = /^([A-Za-z0-9-]{1,39}\/[A-Za-z0-9._-]{1,100}:[a-z0-9][a-z0-9.-]{0,99})#(R\d{2,3})$/;
const CODE_REF = /^[A-Za-z0-9-]{1,39}\/[A-Za-z0-9._-]{1,100}:[A-Za-z0-9._/-]{1,200}$/;
const SOURCE_URL = /^https:\/\/github\.com\/[A-Za-z0-9-]{1,39}\/[A-Za-z0-9._-]{1,100}\/(blob|tree)\/[0-9a-f]{7,40}\/[^\s<>"']+$/;
// Chữ trên trang là dữ liệu: không thẻ HTML, không lược đồ chạy mã, không link (link chỉ ở `sources`).
const HTML = /<\s*[a-z!/?]|&#|javascript:|data:|vbscript:/i;
const LINK = /https?:\/\//i;
// Dấu hiệu dữ liệu khách: mã số thuế 10 số hoặc 10-3 số (AGENTS.md mục 7). Số tiền mẫu viết có dấu chấm nên không chạm.
const MST = /(^|[^0-9.,])\d{10}(-\d{3})?(?![0-9])/;
const MAX = { title: 120, text: 400, cell: 120 };

/** Lỗi của một nguồn trang (mảng rỗng = đạt). `topics` = tập mã chủ đề có trong catalog/domains.tsv. */
export function checkSource(src, { topics, file = 'trang' } = {}) {
  const errors = [];
  const at = (path, msg) => errors.push(`${file} ${path}: ${msg}`);
  const text = (v, path, max = MAX.text, { required = true } = {}) => {
    if (v === undefined || v === null) { if (required) at(path, 'thiếu'); return; }
    if (typeof v !== 'string' || !v.trim()) return at(path, 'phải là chuỗi khác rỗng');
    if (v.length > max) at(path, `dài quá ${max} ký tự`);
    if (HTML.test(v)) at(path, 'có HTML hoặc mã chạy; chữ trên trang là dữ liệu');
    if (LINK.test(v)) at(path, 'có link; link chỉ đặt ở `sources`');
    if (MST.test(v)) at(path, 'có số giống mã số thuế; không đưa dữ liệu khách');
  };
  const list = (v, path, { min = 0 } = {}) => {
    if (!Array.isArray(v)) { at(path, 'phải là mảng'); return []; }
    if (v.length < min) at(path, `cần ít nhất ${min} mục`);
    return v;
  };
  const ids = (arr, path) => {
    const seen = new Set();
    arr.forEach((x, i) => {
      if (!x || typeof x.id !== 'string' || !/^[a-z0-9][a-z0-9-]{0,40}$/.test(x.id)) at(`${path}[${i}].id`, 'mã chữ thường, số, gạch nối');
      else if (seen.has(x.id)) at(`${path}[${i}].id`, `trùng ${x.id}`); else seen.add(x.id);
    });
  };

  if (!src || typeof src !== 'object' || Array.isArray(src)) return [`${file}: không phải đối tượng JSON`];
  if (src.schema !== SOURCE_SCHEMA) at('schema', `phải là ${SOURCE_SCHEMA}`);
  if (typeof src.topic !== 'string' || !(topics ?? new Set()).has(src.topic)) at('topic', `không có trong catalog/domains.tsv: ${src.topic}`);
  if ('status' in src) at('status', 'không ghi trạng thái tay; trạng thái suy từ bằng chứng (mục 5.4)');
  text(src.title, 'title', MAX.title);
  text(src.summary, 'summary');
  if (src.sample_data !== true) at('sample_data', 'phải là true: số và tên trên trang là mẫu');

  const silks = list(src.silks, 'silks', { min: 1 });
  const silkRefs = new Set();
  silks.forEach((s, i) => {
    if (!s || !SILK_REF.test(s.ref ?? '')) return at(`silks[${i}].ref`, 'dạng owner/repo:silk-id');
    const ref = canonicalRef(s.ref); // [2026-12-27 10:38 PM Johnny Chu - Chu Hoàng Anh] OBM-G4 — open-backend:x và open-silk:x là một Silk: khai cả hai là trùng
    if (silkRefs.has(ref)) at(`silks[${i}].ref`, `trùng ${s.ref}`);
    silkRefs.add(ref);
    text(s.role, `silks[${i}].role`, MAX.cell);
  });
  const rules = (v, path) => {
    if (v === undefined) return;
    list(v, path).forEach((r, i) => {
      const m = RULE_REF.exec(r ?? '');
      if (!m) at(`${path}[${i}]`, 'dạng owner/repo:silk-id#R01');
      else if (!silkRefs.has(canonicalRef(m[1]))) at(`${path}[${i}]`, `Silk ${m[1]} chưa khai ở \`silks\``);
    });
  };

  list(src.next, 'next').forEach((n, i) => text(n, `next[${i}]`, MAX.text));

  const flow = list(src.flow, 'flow', { min: 1 });
  ids(flow, 'flow');
  flow.forEach((s, i) => {
    text(s?.actor, `flow[${i}].actor`, MAX.cell); text(s?.action, `flow[${i}].action`); text(s?.result, `flow[${i}].result`);
    rules(s?.rules, `flow[${i}].rules`);
  });

  const ledgers = list(src.ledgers, 'ledgers');
  ids(ledgers, 'ledgers');
  ledgers.forEach((l, i) => {
    text(l?.title, `ledgers[${i}].title`, MAX.title);
    list(l?.rows, `ledgers[${i}].rows`, { min: 1 }).forEach((r, j) => {
      const q = `ledgers[${i}].rows[${j}]`;
      text(r?.case, `${q}.case`, MAX.cell); text(r?.documents, `${q}.documents`); text(r?.entry, `${q}.entry`);
      if (!['silk', 'template'].includes(r?.basis)) at(`${q}.basis`, 'silk (có quy tắc Silk) hoặc template (từ tài liệu mẫu, chưa có Silk)');
      if (r?.basis === 'silk' && !(Array.isArray(r.rules) && r.rules.length)) at(`${q}.rules`, 'basis silk cần ít nhất một quy tắc');
      rules(r?.rules, `${q}.rules`);
    });
  });

  const cell = (c, path) => {
    if (typeof c === 'string') return text(c, path, MAX.cell);
    if (!c || typeof c !== 'object') return at(path, 'chuỗi, {badge, tone} hoặc {button}');
    const keys = Object.keys(c).sort().join(',');
    if (keys === 'badge,tone') { text(c.badge, `${path}.badge`, MAX.cell); if (!TONES.has(c.tone)) at(`${path}.tone`, [...TONES].join(' | ')); return; }
    if (keys === 'button') return text(c.button, `${path}.button`, 40);
    at(path, `khoá ô không cho phép: ${keys}`);
  };
  const screens = list(src.screens, 'screens');
  ids(screens, 'screens');
  screens.forEach((s, i) => {
    const q = `screens[${i}]`;
    text(s?.role, `${q}.role`, MAX.cell); text(s?.title, `${q}.title`, MAX.title);
    if (!SCREEN_KINDS.has(s?.kind)) at(`${q}.kind`, 'existing | proposed');
    if (s?.kind === 'existing') {
      if (!silkRefs.has(s.evidence)) at(`${q}.evidence`, 'màn "existing" phải trỏ một Silk đã khai; không có thì để proposed');
    } else if (s?.evidence !== undefined && !silkRefs.has(s.evidence)) at(`${q}.evidence`, 'Silk chưa khai ở `silks`');
    list(s?.blocks, `${q}.blocks`, { min: 1 }).forEach((b, j) => {
      const bq = `${q}.blocks[${j}]`;
      if (!BLOCKS.has(b?.type)) return at(`${bq}.type`, `chỉ cho phép ${[...BLOCKS].join(', ')}`);
      text(b.title, `${bq}.title`, MAX.title, { required: false });
      if (b.type === 'kpi') list(b.items, `${bq}.items`, { min: 1 }).forEach((k, n) => { text(k?.value, `${bq}.items[${n}].value`, 40); text(k?.label, `${bq}.items[${n}].label`, MAX.cell); if (k?.tone !== undefined && !TONES.has(k.tone)) at(`${bq}.items[${n}].tone`, [...TONES].join(' | ')); });
      if (b.type === 'table') {
        const cols = list(b.columns, `${bq}.columns`, { min: 1 });
        cols.forEach((c, n) => text(c, `${bq}.columns[${n}]`, 40));
        list(b.rows, `${bq}.rows`, { min: 1 }).forEach((row, n) => {
          if (!Array.isArray(row) || row.length !== cols.length) return at(`${bq}.rows[${n}]`, `cần đúng ${cols.length} ô`);
          row.forEach((c, m) => cell(c, `${bq}.rows[${n}][${m}]`));
        });
      }
      if (b.type === 'note') text(b.text, `${bq}.text`);
      if (b.type === 'steps') list(b.items, `${bq}.items`, { min: 1 }).forEach((t, n) => text(t, `${bq}.items[${n}]`, MAX.cell));
    });
  });

  const progress = list(src.progress, 'progress');
  ids(progress, 'progress');
  progress.forEach((g, i) => {
    const q = `progress[${i}]`;
    text(g?.item, `${q}.item`, MAX.title); text(g?.detail, `${q}.detail`);
    if ('status' in (g ?? {})) at(`${q}.status`, 'không ghi trạng thái tay');
    const ev = g?.evidence ?? {};
    const kinds = ['silk', 'code', 'plan'].filter((k) => k in ev);
    if (kinds.length !== 1 || Object.keys(ev).length !== 1) at(`${q}.evidence`, 'đúng một trong {silk: ref} | {code: owner/repo:đường dẫn} | {plan: true}');
    else if (kinds[0] === 'silk' && !silkRefs.has(ev.silk)) at(`${q}.evidence.silk`, 'Silk chưa khai ở `silks`');
    else if (kinds[0] === 'code' && (!CODE_REF.test(ev.code ?? '') || ev.code.includes('..'))) at(`${q}.evidence.code`, 'dạng owner/repo:đường/dẫn/tệp');
    else if (kinds[0] === 'plan' && ev.plan !== true) at(`${q}.evidence.plan`, 'phải là true');
  });

  list(src.sources ?? [], 'sources').forEach((s, i) => {
    text(s?.label, `sources[${i}].label`, MAX.cell);
    if (!SOURCE_URL.test(s?.url ?? '')) at(`sources[${i}].url`, 'link GitHub ghim commit (blob|tree/<sha>/…)');
  });
  const known = new Set(['schema', 'topic', 'title', 'summary', 'sample_data', 'silks', 'next', 'flow', 'ledgers', 'screens', 'progress', 'sources']);
  for (const k of Object.keys(src)) if (!known.has(k) && k !== 'status') at(k, 'khoá không có trong hợp đồng');
  return errors;
}

/** Đọc mọi trang/*.json, trả { pages, errors }. */
export function checkAll(dir = p('trang')) {
  const topics = new Set(readTsv(p('catalog/domains.tsv')).map((r) => r.topic));
  const errors = []; const pages = [];
  if (!existsSync(dir)) return { pages, errors };
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
    let src;
    try { src = JSON.parse(readFileSync(p('trang', f), 'utf8')); } catch (e) { errors.push(`trang/${f}: JSON lỗi: ${e.message}`); continue; }
    if (src?.topic && `${src.topic}.json` !== f) errors.push(`trang/${f}: tên tệp phải là ${src.topic}.json`);
    errors.push(...checkSource(src, { topics, file: `trang/${f}` }));
    pages.push(src?.topic);
  }
  return { pages, errors };
}

if (isMain(import.meta.url)) {
  const { pages, errors } = checkAll();
  for (const e of errors) console.error(`✘ ${e}`);
  console.log(`trang: ${pages.length} nguồn · ${errors.length} lỗi — ${errors.length ? 'KHÔNG ĐẠT' : 'ĐẠT'}`);
  if (errors.length && process.argv.includes('--check')) process.exit(1);
}
