// [2026-12-26 11:05 PM Johnny Chu - Chu Hoàng Anh] UIS-1 — test Universal Inheritance Scoreboard trên repo Git giả: điểm chỉ từ bằng chứng, tự khai không tính, thiếu mẫu số ⇒ UNKNOWN
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { frameworkFrom, inheritanceMarkdown, intakeByPr, measurePair, PILLARS, tableRows } from '../tools/inheritance.mjs';

const MAP = `# Bản đồ\n\n| Năng lực | Quyết định | Lý do |\n|---|---|---|\n| server | REUSE | lõi |\n| quyền | REUSE <!-- dấu --> | |\n| bán | C | riêng |\n| hoàn | chưa quyết | |\n`;

function repo(root, name, files, at) {
  const dir = join(root, name); mkdirSync(dir, { recursive: true });
  const g = (...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  g('init', '-q'); g('config', 'user.email', 't@example.invalid'); g('config', 'user.name', 't'); g('config', 'core.autocrlf', 'false');
  const commit = (fs, date, msg = 'x') => {
    for (const [f, t] of Object.entries(fs)) { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), t); }
    g('add', '-A'); execFileSync('git', ['-C', dir, 'commit', '-q', '-m', msg], { env: { ...process.env, GIT_COMMITTER_DATE: date, GIT_AUTHOR_DATE: date }, stdio: 'ignore' });
  };
  commit(files, at);
  return { dir, commit };
}
const index = (items) => JSON.stringify({ schema_version: 'bizcity_silk_index@1', items });
const kiotSilk = { id: 'retail.line-money', version: '0.2.0', path: 'docs/silk/retail.line-money.silk.md', relations: { extends: ['hoanganh8389/open-ketoan:sales.pos-line-money'], derived_from: [], requires: [], composed_of: [] } };

function lab() {
  const root = mkdtempSync(join(tmpdir(), 'oba-inh-'));
  const src = repo(root, 'open-ketoan', { 'docs/silk/sales.pos-line-money.silk.md': 'v1', 'docs/silk/index.json': index([{ id: 'sales.pos-line-money' }, { id: 'catalog.combo-identity' }]) }, '2026-12-10T00:00:00Z');
  const pos = repo(root, 'open-pos', { 'docs/silk/index.json': index([]) }, '2026-12-10T00:00:00Z');
  const silk = repo(root, 'open-silk', { 'docs/silk/index.json': index([{ id: 'trust.idempotency', kind: 'trust' }]) }, '2026-12-10T00:00:00Z');
  const tgt = repo(root, 'open-kiot', {
    'docs/CAPABILITY-MAP.md': MAP, 'docs/silk/index.json': index([kiotSilk]), 'docs/silk/retail.line-money.silk.md': 'x',
    'opensilk.lock.json': JSON.stringify({ version: '0.9.15' }), 'package.json': '{"dependencies":{"@bizcity/server":"https://github.com/hoanganh8389/open-silk/releases/download/v0.9.15/server.tgz"}}',
  }, '2026-12-01T00:00:00Z');
  tgt.commit({ 'docs/silk/intake/R0-MONEY.json': JSON.stringify({ task_id: 'R0-MONEY', initial_decision: { decision: 'EVOLVE', ids: [] } }) }, '2026-12-16T00:00:00Z', 'intake');
  tgt.commit({ 'docs/silk/retail.line-money.silk.md': 'y', 'src/a.ts': '1' }, '2026-12-17T00:00:00Z', 'code');
  const dirs = { 'open-kiot': tgt.dir, 'open-ketoan': src.dir, 'open-pos': pos.dir, 'open-silk': silk.dir };
  return { root, dirs, src };
}
const maturityOf = (proven) => (cmd, argv) => {
  const name = argv[argv.indexOf('--repo') + 1].split(/[\\/]/).pop();
  const silks = name === 'open-ketoan' ? [{ id: 'sales.pos-line-money', gates: { M4: { uses: proven ? [{ cross_repo: true }] : [], proven_cross_repo: proven ? 1 : 0, declared: ['hoanganh8389/open-kiot:retail.line-money'] } } }] : [];
  return { repos: [{ silks }] };
};
const PAIR = { target: 'open-kiot', sources: ['open-pos', 'open-ketoan', 'open-silk'] };
const at = (r, k) => r.pillars.find((x) => x.key === k);

test('trọng số tám trụ cộng 100', () => assert.equal(PILLARS.reduce((a, x) => a + x.weight, 0), 100));

test('framework: hàng REUSE ÷ hàng đã quyết; bỏ chú thích; hàng chưa quyết không vào mẫu số', () => {
  assert.deepEqual(frameworkFrom(MAP), { num: 2, den: 3, undecided: 1 });
  assert.equal(tableRows('không có bảng', 'Quyết định'), null);
  assert.deepEqual(frameworkFrom(''), { num: null, den: null, undecided: null });
});

test('Silk tự khai extends chỉ là "đã map": 0 điểm khi chưa có lượt dùng lại chứng minh; có M4 xuyên repo ⇒ tính', () => {
  const { root, dirs } = lab();
  try {
    const said = measurePair(PAIR, dirs, { platform: '/p', runJson: maturityOf(false) });
    assert.equal(at(said, 'business_silk').num, 0); assert.equal(at(said, 'business_silk').den, 1); assert.equal(at(said, 'business_silk').points, 0);
    assert.match(at(said, 'business_silk').note, /đã map/);
    assert.equal(at(said, 'three_less').ratio, null, 'không có lượt dùng lại có biên nhận ⇒ UNKNOWN, không phải 0%');
    assert.equal(said.kpi.mapped_to_target, 1);
    const ok = measurePair(PAIR, dirs, { platform: '/p', runJson: maturityOf(true) });
    assert.equal(at(ok, 'business_silk').points, 15);
    assert.equal(at(ok, 'three_less').points, 10);
    assert.equal(ok.kpi.verified_inherited, 1);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('không chạy được maturity ⇒ trụ Silk và Three Less UNKNOWN, tổng UNKNOWN; không đoán', () => {
  const { root, dirs } = lab();
  try {
    const r = measurePair(PAIR, dirs, {});
    assert.equal(at(r, 'business_silk').num, null); assert.equal(at(r, 'business_silk').points, null);
    assert.equal(r.score.total, null);
    assert.equal(at(r, 'trust_silk').den, 0); assert.equal(at(r, 'trust_silk').points, null, 'mẫu số 0 ⇒ UNKNOWN');
    assert.equal(at(r, 'code_ui').points, null, 'mẫu số chưa có nguồn');
    assert.equal(at(r, 'native_intake').den, null);
    assert.equal(at(r, 'native_intake').num, 1, 'biên nhận commit riêng, trước mã');
    assert.equal(at(r, 'contract').points, 10);
    assert.equal(at(r, 'framework').num, 2);
    assert.match(inheritanceMarkdown({ pairs: [r] }), /UNKNOWN/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('kế thừa liên tục: nguồn đổi sau đích ⇒ STALE; đích sửa sau ⇒ FRESH với độ trễ', () => {
  const { root, dirs, src } = lab();
  try {
    const fresh = measurePair(PAIR, dirs, {});
    assert.equal(fresh.flows[0].state, 'FRESH'); assert.equal(fresh.flows[0].lag_days, 7);
    src.commit({ 'docs/silk/sales.pos-line-money.silk.md': 'v2' }, '2026-12-20T00:00:00Z');
    const stale = measurePair(PAIR, dirs, {});
    assert.equal(stale.flows[0].state, 'STALE'); assert.equal(stale.kpi.stale, 1); assert.equal(at(stale, 'continuous').points, 0);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

// [2026-12-26 11:34 PM Johnny Chu - Chu Hoàng Anh] OBS-1 — token / thời gian AI chỉ từ tệp quan sát đã đo; có phiên chưa đo ⇒ UNKNOWN
test('token / thời gian AI: đọc observations/ của opensilk-benchmarks đúng đích; totals null ⇒ UNKNOWN', () => {
  const { root, dirs } = lab();
  try {
    const obs = (totals) => JSON.stringify({ schema: 'silk_port_observation@1', kind: 'observational', target: 'hoanganh8389/open-kiot', sessions: [{ session: 's', measured: totals ? { last: '2026-12-26T16:00:00Z' } : null }], totals });
    const b = repo(root, 'opensilk-benchmarks', { 'observations/open-kiot-port.json': obs(null), 'observations/khac.json': JSON.stringify({ schema: 'silk_port_observation@1', target: 'o/khac', totals: { total_tokens: 1 } }) }, '2026-12-26T00:00:00Z');
    const d = { ...dirs, 'opensilk-benchmarks': b.dir };
    assert.equal(measurePair(PAIR, d, {}).kpi.ai, null);
    b.commit({ 'observations/open-kiot-port.json': obs({ total_tokens: 100, uncached_tokens: 10, output_tokens: 5, wall_seconds: 60, active_seconds: 40 }) }, '2026-12-26T01:00:00Z');
    const ai = measurePair(PAIR, d, {}).kpi.ai;
    assert.equal(ai.total_tokens, 100); assert.equal(ai.active_seconds, 40); assert.equal(ai.attribution, 'session'); assert.equal(ai.measured_through, '2026-12-26T16:00:00Z');
    assert.match(ai.source, /opensilk-benchmarks@\w+:observations\/open-kiot-port\.json/);
    assert.equal(measurePair(PAIR, dirs, {}).kpi.ai, null, 'không có repo benchmarks ⇒ UNKNOWN');
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('thiếu repo đích ⇒ UNKNOWN cả bảng', () => {
  const r = measurePair(PAIR, {}, {});
  assert.equal(r.status, 'UNKNOWN');
  assert.ok(r.pillars.every((x) => x.points === null));
});

test('nghiệm thu thay thế chỉ đếm mục SR, bỏ NI-AT / NI-X của bảng Seamless', () => {
  const { root, dirs } = lab();
  try {
    writeFileSync(join(dirs['open-kiot'], 'x.txt'), '1');
    mkdirSync(join(dirs['open-kiot'], 'docs/nghiem-thu'), { recursive: true });
    writeFileSync(join(dirs['open-kiot'], 'docs/nghiem-thu/SR-ACCEPTANCE.json'), JSON.stringify({ items: [{ id: 'SR-AC-1', status: 'verified' }, { id: 'SR-AC-2', status: 'missing' }, { id: 'NI-AT-1', status: 'verified' }, { id: 'NI-X-1', status: 'missing' }] }));
    execFileSync('git', ['-C', dirs['open-kiot'], 'add', '-A'], { stdio: 'ignore' });
    execFileSync('git', ['-C', dirs['open-kiot'], 'commit', '-q', '-m', 'sr'], { stdio: 'ignore' });
    const r = measurePair(PAIR, dirs, { platform: '/p', runJson: maturityOf(false) });
    assert.equal(r.kpi.acceptance.verified, 0, 'tự ghi verified, không có biên nhận lượt chạy ⇒ không tính');
    assert.equal(r.kpi.acceptance.claimed_verified, 1);
    assert.equal(r.kpi.acceptance.total, 2);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('resolveDirs trả đường dẫn tuyệt đối (công cụ con chạy với cwd khác)', async () => {
  const { resolveDirs } = await import('../tools/sync-sources.mjs');
  const { isAbsolute } = await import('node:path');
  const rel = join('test', '.tmp-resolve');
  mkdirSync(join(rel, 'open-kiot', '.git'), { recursive: true });
  try {
    const d = resolveDirs(rel, ['x=some/rel/dir']);
    assert.ok(isAbsolute(d['open-kiot']), d['open-kiot']);
    assert.ok(isAbsolute(d.x), d.x);
  } finally { rmSync(rel, { recursive: true, force: true }); }
});

test('maturity nhận sổ bằng chứng đã commit (docs/trust/bien-nhan) của nguồn và đích', () => {
  const { root, dirs } = lab();
  try {
    for (const n of ['open-ketoan', 'open-kiot']) mkdirSync(join(dirs[n], 'docs/trust/bien-nhan/runs'), { recursive: true });
    const seen = [];
    measurePair(PAIR, dirs, { platform: '/p', runJson: (cmd, argv) => { seen.push(argv); return maturityOf(false)(cmd, argv); } });
    const ketoan = seen.find((a) => a[a.indexOf('--repo') + 1] === dirs['open-ketoan']);
    const evs = ketoan.flatMap((x, i) => (x === '--evidence' ? [ketoan[i + 1]] : []));
    assert.equal(evs.length, 2);
    assert.ok(evs[0].endsWith(join('docs', 'trust', 'bien-nhan')));
    assert.ok(evs[1].startsWith('hoanganh8389/open-kiot='));
    const pos = seen.find((a) => a[a.indexOf('--repo') + 1] === dirs['open-pos']);
    assert.deepEqual(pos.filter((x) => x === '--evidence').length, 1, 'open-pos không có sổ ⇒ chỉ sổ của đích');
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('tương đương nguồn: đọc kiot_pos_parity_summary@1; biên nhận last_run không có ⇒ ghi lý do, không giả là PASS', () => {
  const { root, dirs } = lab();
  try {
    const d = dirs['open-kiot'];
    mkdirSync(join(d, 'docs/nghiem-thu'), { recursive: true });
    writeFileSync(join(d, 'docs/nghiem-thu/pos-parity-summary.json'), JSON.stringify({ schema: 'kiot_pos_parity_summary@1', baseline: { repo: 'hoanganh8389/open-pos', sha: '104b3075' }, last_run: { run_id: '20261227T031239667Z-2cd3ffdf816d2c15' }, overall: { total: 1351, done: 25, ran: 25, silk: 14, dropped: 0 } }));
    execFileSync('git', ['-C', d, 'add', '-A'], { stdio: 'ignore' }); execFileSync('git', ['-C', d, 'commit', '-q', '-m', 'p'], { stdio: 'ignore' });
    const r = measurePair(PAIR, dirs, { platform: '/p', runJson: maturityOf(false) });
    assert.equal(r.kpi.parity.total, 1351);
    assert.equal(r.kpi.parity.done, 25);
    assert.equal(r.kpi.parity.proof, 'NO_RECEIPT');
    assert.match(inheritanceMarkdown({ pairs: [r] }), /25\/1351 có test \(1\.9%\).*NO_RECEIPT/);
    writeFileSync(join(d, 'docs/nghiem-thu/pos-parity-summary.json'), JSON.stringify({ schema: 'khac@1', overall: { total: 5 } }));
    execFileSync('git', ['-C', d, 'commit', '-qam', 'q'], { stdio: 'ignore' });
    assert.equal(measurePair(PAIR, dirs, { platform: '/p', runJson: maturityOf(false) }).kpi.parity, null);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('Native Intake theo PR: PR nghiệp vụ (gate) có biên nhận commit trước mã mới tính; gate không chạy ⇒ null', () => {
  const root = mkdtempSync(join(tmpdir(), 'oba-pr-'));
  try {
    const { dir } = repo(root, 'open-kiot', { 'README.md': 'x' }, '2026-12-01T00:00:00Z');
    const g = (...a) => execFileSync('git', ['-C', dir, ...a], { stdio: 'ignore' });
    const put = (f, t) => { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), t); };
    const pr = (n, steps) => {
      g('checkout', '-q', '-b', `f${n}`, 'master');
      for (const files of steps) { for (const [f, t] of Object.entries(files)) put(f, t); g('add', '-A'); g('commit', '-q', '-m', `s${n}`); }
      g('checkout', '-q', 'master'); g('merge', '-q', '--no-ff', `f${n}`, '-m', `Merge pull request #${n} from o/f${n}`);
    };
    g('branch', '-M', 'master');
    pr(1, [{ 'src/a.ts': '1' }]);
    pr(2, [{ 'docs/silk/intake/T2.json': '{}' }, { 'src/a.ts': '2' }]);
    pr(3, [{ 'src/a.ts': '3' }, { 'docs/silk/intake/T3.json': '{}' }]);
    pr(4, [{ 'docs/x.md': 'y' }]);
    const notBiz4 = (cmd, argv) => { const head = argv[argv.indexOf('--head') + 1]; const files = execFileSync('git', ['-C', dir, 'diff', '--name-only', `${argv[argv.indexOf('--base') + 1]}..${head}`], { encoding: 'utf8' }); return { business: /src\//.test(files) }; };
    const rows = intakeByPr(dir, 'HEAD', { platform: '/p', runJson: notBiz4 });
    assert.deepEqual(rows.map((r) => [r.pr, r.pre_code]), [[1, false], [2, true], [3, false]]);
    assert.equal(intakeByPr(dir, 'HEAD', { platform: '/p', runJson: () => null }), null);
    assert.equal(intakeByPr(dir, 'HEAD', {}), null);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
