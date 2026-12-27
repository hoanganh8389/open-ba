// [2026-12-26 11:34 PM Johnny Chu - Chu Hoàng Anh] NIS-1 — test Native Integration & Seamlessness: bảng trùng ⇒ REVIEW, không gắn đăng nhập lõi ⇒ FAIL, chưa có NI-AT ⇒ UNKNOWN
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { measureSeamless, ownTables, principleRows, runProof, seamlessMarkdown } from '../tools/seamless.mjs';

function repo(files) {
  const dir = mkdtempSync(join(tmpdir(), 'oba-nis-'));
  const g = (...a) => execFileSync('git', ['-C', dir, ...a], { stdio: 'ignore' });
  g('init', '-q'); g('config', 'user.email', 't@example.invalid'); g('config', 'user.name', 't');
  for (const [f, t] of Object.entries(files)) { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), t); }
  g('add', '-A'); g('commit', '-q', '-m', 'x');
  return dir;
}

test('ownTables bỏ tiền tố app, đọc IF NOT EXISTS và schema', () => {
  const t = ownTables(['CREATE TABLE IF NOT EXISTS kiot_users (id int);', 'create table public."kiot_sale" ()'], 'open-kiot');
  assert.deepEqual(t.map((x) => x.base), ['sale', 'users']);
});

test('bảng trùng ⇒ REVIEW; không có AUTH_ACTIONS ⇒ identity FAIL; có ⇒ PASS', () => {
  const rows = principleRows([{ full: 'kiot_roles', base: 'roles' }], '');
  assert.equal(rows.find((r) => r.key === 'authz').status, 'REVIEW');
  assert.equal(rows.find((r) => r.key === 'identity').status, 'FAIL');
  assert.equal(principleRows([], 'import { AUTH_ACTIONS } from "x"').find((r) => r.key === 'identity').status, 'PASS');
});

test('repo đích: NI-AT đọc từ SR-ACCEPTANCE.json, thiếu mục ⇒ UNKNOWN, không có tệp ⇒ verified null', () => {
  const dir = repo({
    'migrations/001.sql': 'CREATE TABLE kiot_sale (id int); CREATE TABLE kiot_hang_ban (id int);',
    'apps/api/src/app.ts': 'export const a = AUTH_ACTIONS;',
    'docs/nghiem-thu/SR-ACCEPTANCE.json': JSON.stringify({ items: [{ id: 'NI-AT-3', title: 'thu hồi', status: 'verified', maps_to: ['SR-AC-3'], propagation_seconds: 4, run_id: 'r1', evidence: ['x'] }] }),
  });
  const s = measureSeamless('open-kiot', { 'open-kiot': dir });
  assert.equal(s.principles.review, 1);
  assert.equal(s.principles.pass, 6);
  assert.equal(s.acceptance.verified, 0, 'run_id r1 không phải biên nhận ⇒ không tính');
  assert.equal(s.acceptance.claimed_verified, 1);
  assert.equal(s.acceptance.items.find((i) => i.id === 'NI-AT-1').status, 'UNKNOWN');
  assert.equal(s.acceptance.items.find((i) => i.id === 'NI-AT-3').propagation_seconds, 4);
  assert.match(seamlessMarkdown(s), /NI-AT-3 thu hồi \| verified \| SR-AC-3 \| 4 \| r1 \| BAD_RUN_ID/);
  const none = measureSeamless('open-kiot', { 'open-kiot': repo({ 'a.txt': 'x' }) });
  assert.equal(none.acceptance.verified, null);
  assert.equal(measureSeamless('open-kiot', {}).status, 'UNKNOWN');
});

const RID = '20261227T000100123Z-0123456789abcdef';
const manifest = (commit, over = {}) => ({ schema: 'bizcity_verification_run@1', run_id: RID, repo: 'open-kiot', status: 'PASS', exit_code: 0,
  started_at: '2026-12-27T00:01:00.123Z', finished_at: '2026-12-27T00:02:00.000Z', duration_ms: 59877, source: { commit }, provenance: { type: 'machine' }, ...over });
function fakePlatform(valid) {
  const dir = mkdtempSync(join(tmpdir(), 'oba-plat-'));
  mkdirSync(join(dir, 'tools'));
  writeFileSync(join(dir, 'tools', 'verification-run-check.mjs'), `console.log(JSON.stringify({ valid: ${valid}, errors: ${valid ? '[]' : '[{"rule":"R-VR-3"}]'} })); process.exit(${valid ? 0 : 1});`);
  return dir;
}

test('biên nhận lượt chạy: chỉ tính verified khi manifest máy PASS, đúng repo, commit trong ref và qua bộ kiểm Platform', () => {
  const dir = repo({ 'apps/api/src/app.ts': 'AUTH_ACTIONS' });
  const c0 = execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const add = (files) => { for (const [f, t] of Object.entries(files)) { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), t); } execFileSync('git', ['-C', dir, 'add', '-A']); execFileSync('git', ['-C', dir, 'commit', '-q', '-m', 'y']); };
  const ok = fakePlatform(true), bad = fakePlatform(false);
  assert.equal(runProof(dir, 'HEAD', RID, { platform: ok, repo: 'open-kiot' }).why, 'NO_RECEIPT');
  add({ [`docs/trust/bien-nhan/runs/${RID}/manifest.json`]: JSON.stringify(manifest(c0)),
    'docs/nghiem-thu/SR-ACCEPTANCE.json': JSON.stringify({ items: [{ id: 'NI-AT-1', status: 'verified', run_id: RID }, { id: 'NI-AT-2', status: 'verified', run_id: null }] }) });
  assert.equal(runProof(dir, 'HEAD', RID, { platform: ok, repo: 'open-kiot' }).ok, true);
  assert.equal(runProof(dir, 'HEAD', RID, { repo: 'open-kiot' }).why, 'UNCHECKED');
  assert.match(runProof(dir, 'HEAD', RID, { platform: bad, repo: 'open-kiot' }).why, /^INVALID:R-VR-3/);
  assert.equal(runProof(dir, 'HEAD', RID, { platform: ok, repo: 'open-pos' }).why, 'WRONG_REPO');
  const s = measureSeamless('open-kiot', { 'open-kiot': dir, 'bizcity-platform': ok });
  assert.equal(s.acceptance.verified, 1);
  assert.equal(s.acceptance.claimed_verified, 2);
  assert.equal(s.acceptance.items[1].proof.why, 'NO_RUN_ID');
  add({ [`docs/trust/bien-nhan/runs/${RID}/manifest.json`]: JSON.stringify(manifest(c0, { provenance: { type: 'manual' } })) });
  assert.equal(runProof(dir, 'HEAD', RID, { platform: ok, repo: 'open-kiot' }).why, 'NOT_MACHINE');
  add({ [`docs/trust/bien-nhan/runs/${RID}/manifest.json`]: JSON.stringify(manifest('f'.repeat(40))) });
  assert.equal(runProof(dir, 'HEAD', RID, { platform: ok, repo: 'open-kiot' }).why, 'RUN_COMMIT_NOT_IN_REF');
  add({ [`docs/trust/bien-nhan/runs/${RID}/manifest.json`]: JSON.stringify(manifest(c0, { status: 'FAIL' })) });
  assert.equal(runProof(dir, 'HEAD', RID, { platform: ok, repo: 'open-kiot' }).why, 'RUN_FAIL');
});
