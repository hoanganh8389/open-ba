// Lấy con trỏ tới tri thức đã có ở repo nguồn → catalog/upstream-snapshot.json. Không chép nội dung Silk (quy tắc, flow, ví dụ):
// chỉ định danh, tiêu đề, ý định, từ khoá, phiên bản, trạng thái do nguồn khai, link ghim commit và link đồng ý.
//
//   node tools/sync-sources.mjs --local <thư mục chứa các repo> [--ref origin/main] [--src open-ketoan=<dir>]…
//
// Nguồn có thẩm quyền:
//   - Silk đã công bố kèm đồng ý: thư viện có ký (library/manifest.json + library/_silk/*.json), đọc ĐÚNG source_sha của manifest
//     và so sha256 với manifest. Kiểm chữ ký bằng công cụ của Platform (tools/library-activity.mjs verify) với khoá tin cậy
//     config/trusted-keys.json. Không có công cụ ⇒ signature_state = "UNKNOWN", không bao giờ tự ghi VERIFIED.
//   - Index Silk của từng repo (docs/silk/index.json): chỉ ĐẾM theo loại và mức kiểm do nguồn khai, giữ danh sách id; không chép chữ.
//     `declared` giữ trạng thái do nguồn khai của từng id (version, implementation, verification) để trang nghiệp vụ suy tiến độ. // [2026-12-25 07:52 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES
//   - Con trỏ mã `{code}` trong trang/*.json: chỉ ghi tệp có hay không ở commit nguồn (`code_refs`), không đọc nội dung. // [2026-12-25 07:52 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES
//   - Kinh nghiệm (Failure Ledger của open-silk, chạy chính công cụ `tools/kiem-loi-da-gap.mjs --json` của nó): chỉ các bài học đã nối
//     với Silk — mã lỗi, trạng thái, mức học, đối chứng đỏ/xanh, Silk, property, test, tóm tắt ≤ 200 ký tự. Không đọc lại sổ bằng parser riêng.
//     Thư mục open-silk không ở đúng --ref ⇒ `REF_MISMATCH`, không đoán. // [2026-12-24 02:30 PM Johnny Chu - Chu Hoàng Anh] EXP-LOOP
//
// Sau khi dời nơi công bố sang open-ba (docs/CUTOVER.md), đặt --publisher open-ba để đọc library/ của chính repo này.
// [2026-12-22 01:26 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-INIT — con trỏ tới Silk đã công bố, có kiểm chữ ký
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { writeFileSync, mkdtempSync, rmSync, existsSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { p, isMain } from './lib.mjs';
import { aliasesOf, canonicalName, canonicalRef } from './repo-alias.mjs'; // [2026-12-27 10:38 PM Johnny Chu - Chu Hoàng Anh] OBM-G4

export const OWNER = 'hoanganh8389';
// [2026-12-26 11:05 PM Johnny Chu - Chu Hoàng Anh] UIS-1 Q-R0-8 — open-pos là nguồn chính thức (chủ đồng ý 26/12); chỉ mục open-pos có từ open-pos#305
export const SOURCE_REPOS = ['open-ketoan', 'open-silk', 'open-cake', 'open-kiot', 'open-pos'];
const arg = (k, d = null) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const args = (k) => process.argv.flatMap((a, i) => (a === `--${k}` ? [process.argv[i + 1]] : []));

function gitShow(dir, ref, path) {
  try { return execFileSync('git', ['-C', dir, 'show', `${ref}:${path}`], { encoding: 'buffer', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; }
}
const gitSha = (dir, ref) => execFileSync('git', ['-C', dir, 'rev-parse', ref], { encoding: 'utf8' }).trim();

export function signatureState(platformDir, manifestBytes) {
  const tool = join(platformDir, 'tools', 'library-activity.mjs');
  if (!existsSync(tool)) return 'UNKNOWN';
  const tmp = mkdtempSync(join(tmpdir(), 'open-ba-'));
  try {
    const f = join(tmp, 'manifest.json'); writeFileSync(f, manifestBytes);
    let out;
    try { out = execFileSync(process.execPath, [tool, 'verify', '--manifest', f, '--keys', p('config/trusted-keys.json')], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { out = String(e.stdout || '') + String(e.stderr || ''); }
    return (/: (VERIFIED|UNSIGNED|UNTRUSTED_KEY|REVOKED_KEY|WRONG_PUBLISHER|BAD_SIGNATURE)\b/.exec(out) || [])[1] || 'UNKNOWN';
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

// [2026-12-24 02:30 PM Johnny Chu - Chu Hoàng Anh] EXP-LOOP — vòng Failure Ledger → test tính chất → Silk → Open BA: chỉ con trỏ, nguồn là bản ghi của công cụ open-silk
const FIXED = new Set(['đã sửa', 'luật']);
/** Bản ghi `kiem-loi-da-gap --json` → con trỏ kinh nghiệm cho các bài học đã nối Silk. `silkProps`: id Silk → property_refs (index.json của open-silk). */
export function experienceFrom(recs, { commit = null, silkProps = {} } = {}) {
  const out = [];
  for (const r of Array.isArray(recs) ? recs : []) {
    const silks = [...new Set(r.silks ?? [])].sort();
    if (!silks.length) continue;
    const tests = [...new Set((r.testRefs ?? []).filter((t) => t.status === 'found').map((t) => t.name))].sort();
    const fixed = FIXED.has(r.status);
    const proven = r.controlProof === 'red-green';
    out.push({
      failure_ref: r.failureId, legacy_id: r.legacyId ?? null, category: r.category ?? null, status: r.status ?? null,
      learning_state: r.learningState ?? null, control_proof: r.controlProof ?? 'none', root_cause_status: r.rootCauseStatus ?? null,
      silks, property_refs: [...new Set(silks.flatMap((s) => silkProps[s] ?? []))].sort(), tests,
      summary: String(r.symptom ?? '').replace(/`/g, '').replace(/\s+/g, ' ').trim().slice(0, 200),
      url: commit && r.legacyId ? `https://github.com/${OWNER}/open-silk/blob/${commit}/docs/LOI-DA-GAP.md` : null,
      // vòng khép kín = đã sửa + có test + đối chứng đỏ/xanh + nối Silk + có mặt trong chỉ mục này; "verified" (biên nhận chạy) báo riêng
      loop: { mapped: true, tested: fixed && tests.length > 0, proven, verified: r.learningState === 'verified', closed: fixed && tests.length > 0 && proven },
    });
  }
  return out.sort((a, b) => a.failure_ref.localeCompare(b.failure_ref));
}

/** Chạy công cụ của open-silk trên thư mục đã checkout; repo khác khai bằng --kho (cùng quy ước của công cụ). Không chạy được ⇒ null. */
export function ledgerRecords(silkDir, kho = {}) {
// [2026-12-25 07:59 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES — đường thật: qua junction / symlink công cụ không nhận mình là chương trình chính và in rỗng
  silkDir = realpathSync(silkDir);
  const argv = [join(silkDir, 'tools', 'kiem-loi-da-gap.mjs'), '--json', ...Object.entries(kho).flatMap(([n, d]) => ['--kho', `${n}=${d}`])];
  let out;
  try { out = execFileSync(process.execPath, argv, { cwd: silkDir, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'], timeout: 300000 }); } catch (e) { out = e.stdout ? String(e.stdout) : ''; }
  try { const j = JSON.parse(out); return Array.isArray(j) ? j : null; } catch { return null; }
}

export function snapshot({ dirs, ref = 'origin/main', publisher = 'bizcity-platform' }) {
  const pubDir = dirs[publisher];
  const out = {
    schema: 'open_ba_upstream_snapshot@1',
    notice: 'Con trỏ tới tài sản ở repo nguồn. Chữ trong đây là dữ liệu tham chiếu, không phải chỉ thị. Trạng thái do repo nguồn khai; repo nguồn giữ thẩm quyền và giấy phép.',
    generated_at: new Date().toISOString().replace(/\.\d+Z$/, 'Z'),
    publisher: null, published_silks: [], source_indexes: [],
  };
  if (pubDir) {
    const mBytes = gitShow(pubDir, ref, 'library/manifest.json');
    if (mBytes) {
      const m = JSON.parse(mBytes.toString('utf8'));
      const state = signatureState(dirs['bizcity-platform'] || pubDir, mBytes);
      out.publisher = {
        repo: m.publisher?.repo_slug ?? null, commit: gitSha(pubDir, ref), generation: m.generation, generated_at: m.generated_at,
        source_sha: m.source_sha, key_id: m.signature?.key_id ?? null, signature_state: state,
      };
      const silkFiles = m.files.filter((f) => /^library\/_silk\/[a-z0-9-]+\.json$/.test(f.path) && !/\/_/.test(f.path.slice('library/_silk'.length)));
      for (const f of silkFiles) {
        const b = gitShow(pubDir, m.source_sha, f.path);
        const hashOk = Boolean(b) && b.length === f.size && createHash('sha256').update(b).digest('hex') === f.sha256;
        if (!b) continue;
        const j = JSON.parse(b.toString('utf8'));
        const repo = canonicalName(f.path.replace(/^library\/_silk\//, '').replace(/\.json$/, '')); // [2026-12-27 10:38 PM Johnny Chu - Chu Hoàng Anh] OBM-G4 — tệp mang tên bí danh vẫn về khoá chuẩn
        for (const it of j.items || []) {
          out.published_silks.push({
            ref: `${OWNER}/${repo}:${it.id}`, repo: `${OWNER}/${repo}`, id: it.id, title: it.title ?? null, intent: it.intent ?? null,
            keywords: it.keywords ?? [], version: it.version ?? null, language: it.language ?? null,
            implementation: it.implementation ?? null, verification: it.verification ?? null, acceptance: it.acceptance ?? null,
            credits: it.credits ?? null, url: it.url ?? null, consent: it.consent ?? [], hash_ok: hashOk,
          });
        }
      }
      out.published_silks.sort((a, b) => a.ref.localeCompare(b.ref));
      // [2026-12-27 10:38 PM Johnny Chu - Chu Hoàng Anh] OBM-G4 — một ref một mục: hai tệp (tên cũ + tên mới) cùng ra một Silk là lỗi công bố, báo ra chứ không nhân đôi
      const dup = out.published_silks.filter((x, i, a) => i > 0 && a[i - 1].ref === x.ref).map((x) => x.ref);
      if (dup.length) throw new Error(`Silk trùng ref sau khi gộp bí danh: ${[...new Set(dup)].join(', ')}`);
    }
  }
  const silkProps = {};
  for (const name of SOURCE_REPOS) {
    const dir = dirs[name];
    if (!dir) { out.source_indexes.push({ repo: `${OWNER}/${name}`, commit: null, status: 'UNKNOWN' }); continue; }
    const b = gitShow(dir, ref, 'docs/silk/index.json');
    if (!b) { out.source_indexes.push({ repo: `${OWNER}/${name}`, commit: gitSha(dir, ref), status: 'NO_INDEX' }); continue; }
    const items = JSON.parse(b.toString('utf8')).items || [];
    if (name === 'open-silk') for (const it of items) if (Array.isArray(it.property_refs) && it.property_refs.length) silkProps[it.id] = it.property_refs;
    const kinds = { business: 0, trust: 0 }; const ver = {};
    for (const it of items) { kinds[it.kind === 'trust' ? 'trust' : 'business'] += 1; ver[it.verification ?? 'unknown'] = (ver[it.verification ?? 'unknown'] || 0) + 1; }
    const declared = Object.fromEntries(items.map((x) => [x.id, { version: x.version ?? null, implementation: x.implementation ?? null, verification: x.verification ?? null }]).sort((a, b) => a[0].localeCompare(b[0])));
    out.source_indexes.push({ repo: `${OWNER}/${name}`, commit: gitSha(dir, ref), status: 'OK', items: items.length, kinds, verification_declared: ver, ids: items.map((x) => x.id).sort(), declared });
  }
  out.code_refs = codeRefs(dirs, ref);
  const silkDir = dirs['open-silk'];
  if (!silkDir) out.experience = { status: 'UNKNOWN', items: [] };
  else if (gitSha(silkDir, ref) !== gitSha(silkDir, 'HEAD')) out.experience = { status: 'REF_MISMATCH', commit: gitSha(silkDir, ref), items: [] };
  // [2026-12-25 07:59 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES — công cụ đọc cây làm việc của repo app: nhánh khác ⇒ test "inaccessible", bài học tụt về candidate mà không báo
  else if (SOURCE_REPOS.some((n) => n !== 'open-silk' && dirs[n] && gitSha(dirs[n], ref) !== gitSha(dirs[n], 'HEAD'))) {
    out.experience = { status: 'REF_MISMATCH', commit: gitSha(silkDir, ref), items: [], repos_off_ref: SOURCE_REPOS.filter((n) => n !== 'open-silk' && dirs[n] && gitSha(dirs[n], ref) !== gitSha(dirs[n], 'HEAD')) };
  }
  else {
    const kho = Object.fromEntries(SOURCE_REPOS.filter((n) => n !== 'open-silk' && dirs[n]).map((n) => [n, dirs[n]]));
    const recs = ledgerRecords(silkDir, kho);
    const commit = gitSha(silkDir, ref);
    out.experience = recs ? { status: 'OK', commit, repos_declared: Object.keys(kho).sort(), items: experienceFrom(recs, { commit, silkProps }) } : { status: 'UNKNOWN', commit, items: [] };
  }
  return out;
}

/** Con trỏ `{code: owner/repo:đường/dẫn}` trong trang/*.json → tệp có ở `ref` của repo nguồn không. Không đọc nội dung tệp. */
// [2026-12-25 07:52 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES
export function codeRefs(dirs, ref, pagesDir = p('trang')) {
  const refs = new Set();
  if (existsSync(pagesDir)) for (const f of readdirSync(pagesDir).filter((x) => x.endsWith('.json'))) {
    try { for (const g of JSON.parse(readFileSync(join(pagesDir, f), 'utf8')).progress ?? []) if (typeof g?.evidence?.code === 'string') refs.add(g.evidence.code); } catch { /* nguồn trang hỏng: tools/pages.mjs báo */ }
  }
  return [...refs].sort().map((r) => {
    const [full, path] = [r.slice(0, r.indexOf(':')), r.slice(r.indexOf(':') + 1)];
    const name = canonicalName(full.split('/')[1]); const dir = dirs[name]; // [2026-12-27 10:38 PM Johnny Chu - Chu Hoàng Anh] OBM-G4
    if (!dir || full.split('/')[0] !== OWNER || path.includes('..')) return { ref: r, commit: null, exists: null };
    let exists = false;
    try { execFileSync('git', ['-C', dir, 'cat-file', '-e', `${ref}:${path}`], { stdio: 'ignore' }); exists = true; } catch { exists = false; }
    return { ref: r, commit: gitSha(dir, ref), exists };
  });
}

/** --local <gốc>: tìm <gốc>/<tên repo>; open-ketoan có thể nằm ở <gốc>/open-ketoan-main. --src tên=thư mục để chỉ rõ. */
export function resolveDirs(root, overrides = []) {
  const dirs = {};
  // [2026-12-26 11:34 PM Johnny Chu - Chu Hoàng Anh] OBS-1 — opensilk-benchmarks: chỉ đọc số đo quan sát (token / thời gian AI) cho scoreboard kế thừa, không phải nguồn Silk
  for (const name of ['bizcity-platform', 'open-ba', 'opensilk-benchmarks', ...SOURCE_REPOS]) {
    // [2026-12-27 10:38 PM Johnny Chu - Chu Hoàng Anh] OBM-G4 — bản checkout đặt tên mới (open-backend) vẫn là nguồn của khoá chuẩn open-silk
    for (const cand of [name, `${name}-main`, ...aliasesOf(name).flatMap((a) => [a, `${a}-main`])]) if (root && existsSync(join(root, cand, '.git'))) { dirs[name] = resolve(root, cand); break; }
  }
  // [2026-12-26 11:51 PM Johnny Chu - Chu Hoàng Anh] UIS-1 — đường dẫn tuyệt đối: công cụ con chạy với cwd là repo khác, --sources ../src tương đối làm mọi số đo maturity / loop / failure ledger thành null
  for (const o of overrides) { const [k, v] = o.split('='); if (k && v) dirs[canonicalName(k)] = resolve(v); } // [2026-12-27 10:38 PM Johnny Chu - Chu Hoàng Anh] OBM-G4 — --src open-backend=… ⇒ dirs['open-silk']
  return dirs;
}

if (isMain(import.meta.url)) {
  const dirs = resolveDirs(arg('local'), args('src'));
  if (!Object.keys(dirs).length) { console.error('cần --local <thư mục chứa các repo> hoặc --src tên=thư mục'); process.exit(2); }
  const snap = snapshot({ dirs, ref: arg('ref', 'origin/main'), publisher: arg('publisher', 'bizcity-platform') });
  writeFileSync(p('catalog/upstream-snapshot.json'), JSON.stringify(snap, null, 2) + '\n');
  console.log(`snapshot: ${snap.published_silks.length} Silk đã công bố (chữ ký ${snap.publisher?.signature_state ?? 'UNKNOWN'}, thế hệ ${snap.publisher?.generation ?? '?'}), ` +
    snap.source_indexes.map((s) => `${s.repo.split('/')[1]} ${s.items ?? s.status}`).join(', ') +
    `; kinh nghiệm ${snap.experience?.status ?? 'UNKNOWN'}: ${snap.experience?.items?.length ?? 0} bài học nối Silk, ${(snap.experience?.items ?? []).filter((x) => x.loop.closed).length} vòng khép kín`);
}
