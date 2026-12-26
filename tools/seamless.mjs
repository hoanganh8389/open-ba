// Native Integration & Seamlessness Scoreboard — "Configure Once, Use Everywhere": app Native dùng lõi chung, không tự giữ bản riêng.
// [2026-12-26 11:34 PM Johnny Chu - Chu Hoàng Anh] NIS-1 — chỉ ĐỌC repo đích ở ref đo:
//   (a) bảy nguyên tắc One X: kiểm tĩnh bảng do migration của đích tự tạo + cổng đăng nhập lõi có được gắn không;
//       bảng nghi trùng ⇒ REVIEW (UNKNOWN, chờ người xét / ADR), không tự kết luận FAIL; không thấy bảng trùng chỉ là "không thấy" (tĩnh).
//   (b) bảy phép nghiệm thu bắt buộc NI-AT-1…7 đọc từ docs/nghiem-thu/SR-ACCEPTANCE.json của đích (verified / partial / missing / blocked),
//       thời gian lan truyền (đổi phạm vi, thu hồi quyền) từ trường propagation_seconds. Chưa có mục ⇒ UNKNOWN.
//   Không đặt trọng số điểm (chủ chưa chốt) — chỉ tỉ lệ có tử / mẫu.
import { execFileSync } from 'node:child_process';

const git = (dir, args) => { try { return execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }).trim(); } catch { return null; } };
const OWNER = 'hoanganh8389';

/** Bảy nguyên tắc; `own` = tên bảng (bỏ tiền tố app) cho thấy app tự giữ bản riêng. */
export const PRINCIPLES = [
  { key: 'identity', vi: 'Một định danh người dùng', own: /^(users?|accounts?|nguoi_dung|nhan_vien|staffs?|employees?|logins?|sessions?)$/, core: /\bAUTH_ACTIONS\b/ },
  { key: 'tenant', vi: 'Một định danh đơn vị', own: /^(tenants?|don_vi|compan(y|ies))$/ },
  { key: 'organization', vi: 'Một tổ chức (chi nhánh, cửa hàng, kho, quầy)', own: /^(orgs?|organizations?|org_units?|branch(es)?|chi_nhanh|stores?|cua_hang|warehouses?|kho|quay|counters?)$/ },
  { key: 'authz', vi: 'Một khung phân quyền', own: /^(roles?|permissions?|vai_tro|quyen|grants?|role_assignments?)$/ },
  { key: 'workspace', vi: 'Một khung workspace', own: /^(workspaces?|khong_gian)$/ },
  { key: 'master_data', vi: 'Một nguồn dữ liệu chủ', own: /^(items?|products?|hang(_ban|_hoa)?|partners?|customers?|khach(_hang)?|suppliers?|gia|prices?|price_lists?|stock_(balance|move)s?|ton_kho)$/ },
  { key: 'accounting', vi: 'Một hạt nhân kế toán', own: /(ledger|journal|but_toan|so_cai|chart_of_accounts|tai_khoan)/ },
];
export const ACCEPTANCE = ['NI-AT-1', 'NI-AT-2', 'NI-AT-3', 'NI-AT-4', 'NI-AT-5', 'NI-AT-6', 'NI-AT-7'];

/** Tên bảng do SQL của đích tạo, bỏ tiền tố `<app>_`. */
export function ownTables(sqlTexts, app) {
  const names = new Set();
  for (const t of sqlTexts) for (const m of String(t).matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?(?:[a-z_]+\.)?"?([a-z0-9_]+)"?/gi)) names.add(m[1].toLowerCase());
  const pre = `${app.replace(/^open-/, '').replace(/-/g, '_')}_`;
  return [...names].sort().map((full) => ({ full, base: full.startsWith(pre) ? full.slice(pre.length) : full }));
}

export function principleRows(tables, codeText) {
  return PRINCIPLES.map((p) => {
    const hits = tables.filter((t) => p.own.test(t.base)).map((t) => t.full);
    const coreMissing = p.core ? !p.core.test(codeText) : false;
    const status = hits.length ? 'REVIEW' : coreMissing ? 'FAIL' : 'PASS';
    const why = hits.length ? `đích tự tạo bảng: ${hits.join(', ')} — cần ADR / người xét` : coreMissing ? 'không gắn cổng đăng nhập lõi (AUTH_ACTIONS) trong apps/api/src' : 'không thấy bảng riêng (kiểm tĩnh)';
    return { key: p.key, vi: p.vi, status, why, tables: hits };
  });
}

export function measureSeamless(target, dirs, { ref = 'HEAD' } = {}) {
  const dir = dirs[target];
  const T = `${OWNER}/${target}`;
  if (!dir) return { target: T, status: 'UNKNOWN', principles: null, acceptance: null };
  const head = git(dir, ['rev-parse', ref]);
  const files = (git(dir, ['ls-tree', '-r', '--name-only', ref]) ?? '').split('\n');
  const sql = files.filter((f) => /\.sql$/i.test(f) && !/(^|\/)test/.test(f)).map((f) => git(dir, ['show', `${ref}:${f}`]) ?? '');
  const code = files.filter((f) => /^apps\/api\/src\/.*\.[cm]?[jt]s$/.test(f) && !/dev-auth/.test(f)).map((f) => git(dir, ['show', `${ref}:${f}`]) ?? '').join('\n');
  const rows = principleRows(ownTables(sql, target), code);
  const pass = rows.filter((r) => r.status === 'PASS').length, decided = rows.filter((r) => r.status !== 'REVIEW').length;
  let acc = null;
  try { acc = JSON.parse(git(dir, ['show', `${ref}:docs/nghiem-thu/SR-ACCEPTANCE.json`]) ?? 'null'); } catch { acc = null; }
  const items = ACCEPTANCE.map((id) => {
    const x = (acc?.items ?? []).find((i) => i.id === id);
    return x ? { id, title: x.title ?? null, status: x.status ?? 'UNKNOWN', maps_to: x.maps_to ?? [], propagation_seconds: x.propagation_seconds ?? null, run_id: x.run_id ?? null, evidence: (x.evidence ?? []).length } : { id, title: null, status: 'UNKNOWN', maps_to: [], propagation_seconds: null, run_id: null, evidence: 0 };
  });
  const known = items.filter((i) => i.status !== 'UNKNOWN');
  return {
    target: T, commit: head, status: 'OK',
    principles: { rows, pass, decided, review: rows.length - decided, ratio: decided ? Math.round((pass / decided) * 1000) / 1000 : null, note: 'kiểm tĩnh; REVIEW không tính vào mẫu số' },
    acceptance: { items, verified: known.length ? items.filter((i) => i.status === 'verified').length : null, total: ACCEPTANCE.length, source: acc ? `${T}@${head?.slice(0, 7)}:docs/nghiem-thu/SR-ACCEPTANCE.json` : null },
  };
}

const v = (x) => (x === null || x === undefined ? 'UNKNOWN' : String(x));
export function seamlessMarkdown(s) {
  if (!s || s.status !== 'OK') return 'UNKNOWN — chưa đo được repo đích.';
  const out = [`### ${s.target} @ \`${String(s.commit).slice(0, 7)}\``, '',
    `Nguyên tắc One X: **${v(s.principles.pass)} / ${v(s.principles.decided)}** PASS (${s.principles.review} REVIEW không tính). Nghiệm thu bắt buộc: **${v(s.acceptance.verified)} / ${s.acceptance.total}** verified.`, '',
    '| Nguyên tắc | Trạng thái | Lý do |', '|---|---|---|', ...s.principles.rows.map((r) => `| ${r.vi} | ${r.status} | ${r.why} |`), '',
    '| Nghiệm thu | Trạng thái | Ứng với | Lan truyền (s) | run_id |', '|---|---|---|---|---|',
    ...s.acceptance.items.map((i) => `| ${i.id}${i.title ? ` ${i.title}` : ''} | ${i.status} | ${i.maps_to.join(', ') || '—'} | ${v(i.propagation_seconds)} | ${v(i.run_id)} |`), '',
    s.acceptance.source ? `Nguồn nghiệm thu: ${s.acceptance.source}` : 'Nguồn nghiệm thu: UNKNOWN (đích chưa có docs/nghiem-thu/SR-ACCEPTANCE.json)', ''];
  return out.join('\n');
}
