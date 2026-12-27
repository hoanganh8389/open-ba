// Native Integration & Seamlessness Scoreboard — "Configure Once, Use Everywhere": app Native dùng lõi chung, không tự giữ bản riêng.
// [2026-12-26 11:34 PM Johnny Chu - Chu Hoàng Anh] NIS-1 — chỉ ĐỌC repo đích ở ref đo:
//   (a) bảy nguyên tắc One X: kiểm tĩnh bảng do migration của đích tự tạo + cổng đăng nhập lõi có được gắn không;
//       bảng nghi trùng ⇒ REVIEW (UNKNOWN, chờ người xét / ADR), không tự kết luận FAIL; không thấy bảng trùng chỉ là "không thấy" (tĩnh).
//   (b) bảy phép nghiệm thu bắt buộc NI-AT-1…7 đọc từ docs/nghiem-thu/SR-ACCEPTANCE.json của đích (verified / partial / missing / blocked),
//       thời gian lan truyền (đổi phạm vi, thu hồi quyền) từ trường propagation_seconds. Chưa có mục ⇒ UNKNOWN.
//   Không đặt trọng số điểm (chủ chưa chốt) — chỉ tỉ lệ có tử / mẫu.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const git = (dir, args) => { try { return execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }).trim(); } catch { return null; } };
const OWNER = 'hoanganh8389';
export const LEDGER = 'docs/trust/bien-nhan';
export const RUN_ID = /^[0-9]{8}T[0-9]{9}Z-[0-9a-f]{16}$/;

// [2026-12-27 12:03 AM Johnny Chu - Chu Hoàng Anh] NIS-1 — "verified" chỉ được tính khi có biên nhận lượt chạy bizcity_verification_run@1 (khuôn của Platform, không tự đặt khuôn):
//   item.run_id → docs/trust/bien-nhan/runs/<run_id>/manifest.json ở cùng ref; qua tools/verification-run-check.mjs của Platform; status PASS, provenance machine (R-VR-3);
//   repo đúng đích; source.commit là tổ tiên của ref đo. Thiếu một điều ⇒ ok=false kèm lý do; không có Platform ⇒ UNCHECKED (không tính).
export function runProof(dir, ref, runId, { platform, repo } = {}) {
  if (!runId) return { ok: false, why: 'NO_RUN_ID' };
  if (!RUN_ID.test(String(runId))) return { ok: false, why: 'BAD_RUN_ID' };
  // [2026-12-27 09:46 AM Johnny Chu - Chu Hoàng Anh] NIS-1 — sổ bằng chứng chuẩn đã commit (như open-silk; Platform maturity --evidence đọc cùng khuôn): docs/trust/bien-nhan/runs/<run_id>/manifest.json — không mở sổ thứ hai
  const path = `${LEDGER}/runs/${runId}/manifest.json`;
  const text = git(dir, ['show', `${ref}:${path}`]);
  if (text === null) return { ok: false, why: 'NO_RECEIPT', path };
  let m; try { m = JSON.parse(text); } catch { return { ok: false, why: 'RECEIPT_NOT_JSON', path }; }
  if (m.schema !== 'bizcity_verification_run@1') return { ok: false, why: 'NOT_VERIFICATION_RUN', path };
  if (m.run_id !== runId) return { ok: false, why: 'RUN_ID_MISMATCH', path };
  if (repo && m.repo !== repo) return { ok: false, why: 'WRONG_REPO', path };
  if (m.status !== 'PASS') return { ok: false, why: `RUN_${m.status ?? 'UNKNOWN'}`, path };
  if (m.provenance?.type !== 'machine') return { ok: false, why: 'NOT_MACHINE', path };
  const c = m.source?.commit;
  if (!c || git(dir, ['merge-base', '--is-ancestor', c, ref]) === null) return { ok: false, why: 'RUN_COMMIT_NOT_IN_REF', path };
  if (!platform) return { ok: false, why: 'UNCHECKED', path };
  const tmp = mkdtempSync(join(tmpdir(), 'oba-vr-'));
  try {
    const file = join(tmp, 'run.json'); writeFileSync(file, text);
    let out;
    try { out = execFileSync(process.execPath, [join(platform, 'tools', 'verification-run-check.mjs'), '--file', file, '--json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { out = e.stdout ?? ''; }
    let res; try { res = JSON.parse(out); } catch { return { ok: false, why: 'CHECKER_FAILED', path }; }
    return res.valid ? { ok: true, why: null, path, commit: c, finished_at: m.finished_at ?? null } : { ok: false, why: `INVALID:${(res.errors ?? []).map((x) => x.rule).join(',')}`, path };
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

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

export function measureSeamless(target, dirs, { ref = 'HEAD', platform = dirs['bizcity-platform'] } = {}) {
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
    return x ? { id, title: x.title ?? null, status: x.status ?? 'UNKNOWN', maps_to: x.maps_to ?? [], propagation_seconds: x.propagation_seconds ?? null, run_id: x.run_id ?? null, evidence: (x.evidence ?? []).length, proof: x.status === 'verified' ? runProof(dir, ref, x.run_id, { platform, repo: target }) : null } : { id, title: null, status: 'UNKNOWN', maps_to: [], propagation_seconds: null, run_id: null, evidence: 0, proof: null };
  });
  const known = items.filter((i) => i.status !== 'UNKNOWN');
  return {
    target: T, commit: head, status: 'OK',
    principles: { rows, pass, decided, review: rows.length - decided, ratio: decided ? Math.round((pass / decided) * 1000) / 1000 : null, note: 'kiểm tĩnh; REVIEW không tính vào mẫu số' },
    acceptance: { items, verified: known.length ? items.filter((i) => i.status === 'verified' && i.proof?.ok).length : null, claimed_verified: items.filter((i) => i.status === 'verified').length, total: ACCEPTANCE.length, source: acc ? `${T}@${head?.slice(0, 7)}:docs/nghiem-thu/SR-ACCEPTANCE.json` : null },
  };
}

const v = (x) => (x === null || x === undefined ? 'UNKNOWN' : String(x));
export function seamlessMarkdown(s) {
  if (!s || s.status !== 'OK') return 'UNKNOWN — chưa đo được repo đích.';
  const out = [`### ${s.target} @ \`${String(s.commit).slice(0, 7)}\``, '',
    `Nguyên tắc One X: **${v(s.principles.pass)} / ${v(s.principles.decided)}** PASS (${s.principles.review} REVIEW không tính). Nghiệm thu bắt buộc: **${v(s.acceptance.verified)} / ${s.acceptance.total}** verified có biên nhận lượt chạy${s.acceptance.claimed_verified > (s.acceptance.verified ?? 0) ? ` (${s.acceptance.claimed_verified} tự ghi verified)` : ''}.`, '',
    '| Nguyên tắc | Trạng thái | Lý do |', '|---|---|---|', ...s.principles.rows.map((r) => `| ${r.vi} | ${r.status} | ${r.why} |`), '',
    '| Nghiệm thu | Trạng thái | Ứng với | Lan truyền (s) | run_id | Biên nhận |', '|---|---|---|---|---|---|',
    ...s.acceptance.items.map((i) => `| ${i.id}${i.title ? ` ${i.title}` : ''} | ${i.status} | ${i.maps_to.join(', ') || '—'} | ${v(i.propagation_seconds)} | ${v(i.run_id)} | ${i.proof ? (i.proof.ok ? 'PASS' : i.proof.why) : '—'} |`), '',
    s.acceptance.source ? `Nguồn nghiệm thu: ${s.acceptance.source}` : 'Nguồn nghiệm thu: UNKNOWN (đích chưa có docs/nghiem-thu/SR-ACCEPTANCE.json)', ''];
  return out.join('\n');
}
