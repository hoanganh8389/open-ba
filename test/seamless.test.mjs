// [2026-12-26 11:34 PM Johnny Chu - Chu Hoàng Anh] NIS-1 — test Native Integration & Seamlessness: bảng trùng ⇒ REVIEW, không gắn đăng nhập lõi ⇒ FAIL, chưa có NI-AT ⇒ UNKNOWN
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { measureSeamless, ownTables, principleRows, seamlessMarkdown } from '../tools/seamless.mjs';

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
  assert.equal(s.acceptance.verified, 1);
  assert.equal(s.acceptance.items.find((i) => i.id === 'NI-AT-1').status, 'UNKNOWN');
  assert.equal(s.acceptance.items.find((i) => i.id === 'NI-AT-3').propagation_seconds, 4);
  assert.match(seamlessMarkdown(s), /NI-AT-3 thu hồi \| verified \| SR-AC-3 \| 4 \| r1/);
  const none = measureSeamless('open-kiot', { 'open-kiot': repo({ 'a.txt': 'x' }) });
  assert.equal(none.acceptance.verified, null);
  assert.equal(measureSeamless('open-kiot', {}).status, 'UNKNOWN');
});
