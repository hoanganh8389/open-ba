// [2026-12-27 10:38 PM Johnny Chu - Chu Hoàng Anh] OBM-G4 — open-backend (tên mới của hoanganh8389/open-silk) và open-silk ra cùng mục; không ref / tệp thứ hai
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { aliasesOf, canonicalName, canonicalRef, canonicalSlug, canonicalText, REPO_ALIASES_FILE } from '../tools/repo-alias.mjs';
import { search } from '../tools/search.mjs';
import { resolveDirs } from '../tools/sync-sources.mjs';
import { contextFrom, deriveStatus } from '../tools/build-pages.mjs';
import { p } from '../tools/lib.mjs';

const S = 'hoanganh8389/open-silk'; const B = 'hoanganh8389/open-backend';

test('bảng bí danh: open-backend ⇒ open-silk, còn lại giữ nguyên', () => {
  assert.equal(canonicalSlug(B), S);
  assert.equal(canonicalSlug('HoangAnh8389/Open-Backend'), S);
  assert.equal(canonicalSlug(S), S);
  assert.equal(canonicalSlug('khac/open-backend'), 'khac/open-backend');
  assert.equal(canonicalName('open-backend'), 'open-silk');
  assert.equal(canonicalName('open-ketoan'), 'open-ketoan');
  assert.equal(canonicalRef(`${B}:trust.authorization`), `${S}:trust.authorization`);
  assert.equal(canonicalRef('open-backend:L-215'), 'open-silk:L-215');
  assert.equal(canonicalRef(`${B}:trust.authorization#R01`), `${S}:trust.authorization#R01`);
  assert.deepEqual(aliasesOf('open-silk'), ['open-backend']);
  assert.equal(canonicalText('lỗi open-backend:L-233 ở OPEN-BACKEND'), 'lỗi open-silk:L-233 ở open-silk');
  assert.equal(canonicalText('open-backend-kit'), 'open-backend-kit', 'tên dài hơn không bị đổi');
});

test('bảng bí danh cùng nội dung với bizcity-platform', (t) => {
  const plat = [process.env.BIZCITY_PLATFORM_DIR, resolve(p(), '..', 'bizcity-platform')].filter(Boolean).map((d) => join(d, 'schema', 'repo-alias', 'repo-aliases.json')).find(existsSync);
  if (!plat) return t.skip('không có bản sao bizcity-platform cạnh repo (đặt BIZCITY_PLATFORM_DIR)');
  const lf = (f) => readFileSync(f, 'utf8').replace(/\r\n/g, '\n'); // bản checkout Windows có thể là CRLF (autocrlf); so nội dung đã chuẩn hoá dòng
  assert.equal(lf(REPO_ALIASES_FILE), lf(plat), `${REPO_ALIASES_FILE} khác ${plat}`);
});

test('tra Open BA bằng hai tên ra cùng kết quả, không rỗng', () => {
  const a = search('open-silk:L-233'); const b = search('open-backend:L-233');
  assert.equal(a.status, 'FOUND');
  assert.ok(a.failures.some((f) => f.failure_ref === 'open-silk:L-233'));
  assert.deepEqual({ ...b, query: null }, { ...a, query: null });
  const c = search('open-silk trust.authorization'); const d = search('open-backend trust.authorization');
  assert.deepEqual({ ...d, query: null }, { ...c, query: null });
  assert.equal(d.failures.length, c.failures.length);
});

test('thư mục checkout mang tên mới và --src tên mới đều là nguồn của khoá chuẩn', () => {
  const root = mkdtempSync(join(tmpdir(), 'oba-alias-'));
  try {
    mkdirSync(join(root, 'open-backend', '.git'), { recursive: true });
    const d = resolveDirs(root);
    assert.equal(d['open-silk'], resolve(root, 'open-backend'));
    assert.equal(d['open-backend'], undefined, 'không có khoá thứ hai');
    const o = resolveDirs(null, ['open-backend=' + join(root, 'x')]);
    assert.deepEqual(Object.keys(o), ['open-silk']);
    mkdirSync(join(root, 'open-silk', '.git'), { recursive: true });
    assert.equal(resolveDirs(root)['open-silk'], resolve(root, 'open-silk'), 'tên chuẩn có thì dùng tên chuẩn');
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('trang: Silk ghi open-backend:… suy cùng trạng thái với open-silk:…', () => {
  const ctx = contextFrom({ publisher: { signature_state: 'VERIFIED' }, published_silks: [],
    source_indexes: [{ repo: S, commit: 'b'.repeat(40), status: 'OK', declared: { 'trust.authorization': { version: '1.0.0', implementation: 'implemented', verification: 'run' } } }] });
  const a = deriveStatus({ silk: `${S}:trust.authorization` }, ctx); const b = deriveStatus({ silk: `${B}:trust.authorization` }, ctx);
  assert.equal(a.status, 'VERIFIED');
  assert.deepEqual(b, a);
});

test('library/ đã chiếu không có tệp mang tên bí danh (dữ liệu dưới khoá chuẩn)', () => {
  const files = execFileSync('git', ['-C', p(), 'ls-files', 'library', 'catalog', 'trang'], { encoding: 'utf8' }).split('\n').filter(Boolean);
  assert.ok(files.length > 0);
  assert.deepEqual(files.filter((f) => f.split('/').some((seg) => seg.replace(/\.(json|jsonl|md|tsv)$/i, '').replace(/^_[a-z]+-/, '').toLowerCase() === 'open-backend')), []);
});
