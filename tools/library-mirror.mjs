// Chiếu library/ đã ký của bizcity-platform sang library/ của open-ba (CUTOVER C3: công bố song song, docs/CUTOVER.md).
//   node tools/library-mirror.mjs --platform <bản sao bizcity-platform> [--ref origin/main]          chạy thử: in khác biệt
//   node tools/library-mirror.mjs --platform <…> [--ref origin/main] --write                       ghi library/ (trừ manifest.json)
//   node tools/library-mirror.mjs --check --platform <…> [--ref origin/main]                       library/ khớp đúng bản Platform đã ký?
// Chỉ chép tệp có trong manifest Platform, lấy ĐÚNG blob ở source_sha của manifest, so sha256 + cỡ với manifest; manifest Platform phải
// VERIFIED bằng config/trusted-keys.json (kiểm bằng chính công cụ Platform, không chép công cụ). Tệp thừa ở library/ bị xoá.
// Ký manifest của open-ba KHÔNG ở đây: dùng công cụ Platform (lệnh in ra cuối), máy có khoá riêng.
// [2026-12-25 08:20 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-CUTOVER C3 — chiếu thư viện Platform đã ký sang open-ba
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { p, isMain } from './lib.mjs';
import { signatureState } from './sync-sources.mjs';

const MANIFEST = 'library/manifest.json';
// [2026-12-25 08:33 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES 2b — library/_ba/ là của riêng open-ba (mô hình trang nghiệp vụ): bộ chiếu không đụng, Platform không được có
export const OWN = 'library/_ba/';
const PLATFORM = 'hoanganh8389/bizcity-platform';
const sha256 = (b) => createHash('sha256').update(b).digest('hex');
const git = (dir, args, enc = 'utf8') => execFileSync('git', ['-C', dir, ...args], { encoding: enc, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });

/** Tệp đang có ở library/ của open-ba (đường tương đối, trừ manifest.json). */
export function localFiles(root = p()) {
  const out = []; const base = join(root, 'library');
  if (!existsSync(base)) return out;
  const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const f = join(d, e.name); if (e.isDirectory()) walk(f); else out.push(relative(root, f).replace(/\\/g, '/')); } };
  walk(base);
  return out.filter((f) => f !== MANIFEST && !f.startsWith(OWN)).sort();
}

/** Đọc manifest Platform ở ref, kiểm chữ ký, lấy từng tệp ở source_sha và so băm. Trả { manifest, files: Map<đường, Buffer>, errors }. */
export function readPlatform(platformDir, ref = 'origin/main') {
  const errors = [];
  let mBytes;
  try { mBytes = git(platformDir, ['show', `${ref}:${MANIFEST}`], 'buffer'); } catch { return { errors: [`không đọc được ${MANIFEST} ở ${ref}`] }; }
  const m = JSON.parse(mBytes.toString('utf8'));
  if (m.repo_slug !== PLATFORM || m.publisher?.repo_slug !== PLATFORM || m.snapshot !== 'merged') errors.push(`manifest không phải bản merged của ${PLATFORM}`);
  const state = signatureState(platformDir, mBytes);
  if (state !== 'VERIFIED') errors.push(`chữ ký manifest Platform: ${state} (cần VERIFIED bằng config/trusted-keys.json)`);
  const files = new Map();
  for (const f of m.files ?? []) {
    if (f.path.startsWith(OWN)) { errors.push(`${f.path}: Platform không được công bố ${OWN} (của open-ba)`); continue; }
    if (!/^library\/[A-Za-z0-9._/-]+$/.test(f.path) || f.path.split('/').some((s) => s === '..' || s === '.' || s === '') || f.path === MANIFEST) { errors.push(`đường tệp lạ trong manifest: ${f.path}`); continue; }
    let b; try { b = git(platformDir, ['show', `${m.source_sha}:${f.path}`], 'buffer'); } catch { errors.push(`${f.path}: không có ở ${String(m.source_sha).slice(0, 8)}`); continue; }
    if (b.length !== f.size || sha256(b) !== f.sha256) { errors.push(`${f.path}: băm / cỡ khác manifest`); continue; }
    files.set(f.path, b);
  }
  return { manifest: m, files, errors };
}

/** So library/ của open-ba với bản Platform: { add, change, remove }. */
export function diff(files, root = p()) {
  const have = new Set(localFiles(root));
  const add = []; const change = [];
  for (const [f, b] of files) {
    if (!have.has(f)) add.push(f);
    else if (sha256(readFileSync(join(root, f))) !== sha256(b)) change.push(f);
  }
  const remove = [...have].filter((f) => !files.has(f));
  return { add, change, remove };
}

if (isMain(import.meta.url)) {
  const arg = (k, d = null) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
  const platformDir = arg('platform'); const ref = arg('ref', 'origin/main');
  if (!platformDir) { console.error('cần --platform <bản sao bizcity-platform>'); process.exit(2); }
  const r = readPlatform(platformDir, ref);
  if (r.errors.length) { for (const e of r.errors) console.error(`  ✘ ${e}`); console.error('KHÔNG CHIẾU: bản Platform chưa đủ tin'); process.exit(1); }
  const d = diff(r.files);
  const head = `Platform thế hệ ${r.manifest.generation} @ ${r.manifest.source_sha.slice(0, 8)} (${r.files.size} tệp, VERIFIED)`;
  if (process.argv.includes('--check')) {
    const n = d.add.length + d.change.length + d.remove.length;
    console.log(`${head}: library/ open-ba ${n ? `lệch (thêm ${d.add.length}, đổi ${d.change.length}, thừa ${d.remove.length})` : 'khớp'}`);
    process.exit(n ? 1 : 0);
  }
  console.log(`${head}: thêm ${d.add.length}, đổi ${d.change.length}, xoá ${d.remove.length}`);
  if (!process.argv.includes('--write')) { console.log('(chạy thử — thêm --write để ghi)'); process.exit(0); }
  for (const f of d.remove) rmSync(p(f));
  for (const f of [...d.add, ...d.change]) { mkdirSync(dirname(p(f)), { recursive: true }); writeFileSync(p(f), r.files.get(f)); }
  console.log('đã ghi library/. Commit dữ liệu trước, rồi ký trên máy có khoá (thế hệ lớn hơn Platform):');
  console.log(`  git show ${ref}:${MANIFEST} > ../platform-manifest.json   # chạy trong bản sao Platform`);
  console.log('  node <bizcity-platform>/tools/library-activity.mjs publish-library --publisher hoanganh8389/open-ba --root . --after ../platform-manifest.json --write');
}
