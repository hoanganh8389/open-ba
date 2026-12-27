// Universal Inheritance Scoreboard (100 điểm) + số đo port OpenPOS → OpenKiot — chỉ ĐỌC bằng chứng đã có, không lập sổ thứ hai.
// [2026-12-26 11:05 PM Johnny Chu - Chu Hoàng Anh] UIS-1 — tám trụ cột, mỗi trụ: công thức, tử số, mẫu số, nguồn, điều kiện PASS, bằng chứng truy được.
//   Nguồn: repo đích (docs/CAPABILITY-MAP.md, docs/silk/index.json, docs/silk/intake/*.json, opensilk.lock.json, package.json,
//          docs/nghiem-thu/SR-ACCEPTANCE.json), Git của repo nguồn / đích, library/_uses/<đích>/ (bizcity_library_uses@1),
//          bizcity-platform tools/silk.mjs maturity --with (M4 proven_cross_repo — một định nghĩa dùng lại cho mọi repo).
//   Thiếu mẫu số / nguồn ⇒ null (UNKNOWN), điểm trụ đó không cộng; không ước lượng. Thời gian và token AI chỉ lấy từ biên nhận
//   đã ghi ở opensilk-benchmarks (chưa có ⇒ UNKNOWN). Kế thừa tri thức (Silk), mã (ký hiệu dùng) và test (vector) đếm riêng.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { p } from './lib.mjs';
import { LEDGER, runProof } from './seamless.mjs';

export const OWNER = 'hoanganh8389';
/** Cặp kế thừa đang đo: đích ← các repo nguồn. Thêm cặp mới ở đây (một chỗ). */
export const INHERITANCE_PAIRS = [{ target: 'open-kiot', sources: ['open-pos', 'open-ketoan', 'open-silk'] }];
/** Trọng số do chủ dự án chốt (tổng 100). */
export const PILLARS = [
  { key: 'framework', weight: 15, vi: 'Kế thừa framework', en: 'Framework Inheritance' },
  { key: 'code_ui', weight: 15, vi: 'Dùng lại mã & UI', en: 'Code & UI Reuse' },
  { key: 'business_silk', weight: 15, vi: 'Kế thừa Business Silk', en: 'Business Silk Inheritance' },
  { key: 'trust_silk', weight: 15, vi: 'Kế thừa Trust Silk', en: 'Trust Silk Inheritance' },
  { key: 'contract', weight: 10, vi: 'Tương thích hợp đồng', en: 'Contract Compatibility' },
  { key: 'native_intake', weight: 10, vi: 'Native Contributor Intake', en: 'Native Contributor Intake' },
  { key: 'continuous', weight: 10, vi: 'Kế thừa liên tục', en: 'Continuous Inheritance' },
  { key: 'three_less', weight: 10, vi: 'Three Less', en: 'Three Less' },
];
/** Quyết định kế thừa của Open BA ↔ biên nhận intake (chủ duyệt 26/12: không đổi khuôn intake). DEFER chỉ có ở đây. */
export const DECISION_MAP = { REUSE: 'REUSE', ADAPT: 'EVOLVE', NOT_APPLICABLE: 'NO-OP', DEFER: null };

const git = (dir, args) => { try { return execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }).trim(); } catch { return null; } };
const show = (dir, ref, path) => git(dir, ['show', `${ref}:${path}`]);
const json = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const ratio = (num, den) => (num === null || den === null || !den ? null : num / den);
const DAY = 86400000;
const median = (xs) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** Một trụ: điểm chỉ có khi mẫu số > 0. */
export function pillar(def, { num, den, formula, source, pass, evidence = [], note = '' }) {
  const r = ratio(num, den);
  return { key: def.key, vi: def.vi, en: def.en, weight: def.weight, formula, num, den, ratio: r === null ? null : Math.round(r * 1000) / 1000,
    points: r === null ? null : Math.round(def.weight * r * 10) / 10, pass: r === null ? null : pass(r, num, den), source, evidence, note };
}

/** Bảng Markdown → hàng (mảng ô). Lấy bảng đầu tiên có cột `col`. */
export function tableRows(md, col) {
  const lines = String(md ?? '').split(/\r?\n/);
  for (let i = 0; i < lines.length - 1; i++) {
    if (!lines[i].startsWith('|') || !/^\|\s*-/.test(lines[i + 1])) continue;
    const head = lines[i].split('|').slice(1, -1).map((x) => x.trim());
    const at = head.findIndex((h) => h.toLowerCase() === col.toLowerCase());
    if (at < 0) continue;
    const rows = [];
    for (let j = i + 2; j < lines.length && lines[j].startsWith('|'); j++) rows.push(lines[j].split('|').slice(1, -1).map((x) => x.trim()));
    return { at, rows };
  }
  return null;
}

/** Trụ 1: hàng CAPABILITY-MAP của đích quyết REUSE / ADAPT ÷ hàng đã quyết. */
export function frameworkFrom(md) {
  const t = tableRows(md, 'Quyết định');
  if (!t) return { num: null, den: null, undecided: null };
  const dec = t.rows.map((r) => (r[t.at] ?? '').replace(/<!--.*?-->/g, '').trim().split(/[\s/·,]+/)[0].toUpperCase());
  const decided = dec.filter((d) => ['REUSE', 'ADAPT', 'EVOLVE', 'A', 'B', 'C', 'CREATE', 'NEW'].includes(d));
  return { num: decided.filter((d) => ['REUSE', 'ADAPT', 'EVOLVE'].includes(d)).length, den: decided.length, undecided: dec.length - decided.length };
}

/** Sợi của đích và liên kết sang repo khác (extends / derived_from / requires / composed_of). */
export function silkLinks(index, targetRepo) {
  const items = index?.items ?? [];
  return items.map((it) => {
    const rel = it.relations ?? {};
    const links = ['extends', 'derived_from', 'requires', 'composed_of'].flatMap((k) => (rel[k] ?? []).map((ref) => ({ kind: k, ref })))
      .filter((l) => l.ref.includes(':') && !l.ref.toLowerCase().startsWith(`${targetRepo.toLowerCase()}:`));
    return { id: it.id, kind: it.kind === 'trust' ? 'trust' : 'business', version: it.version ?? null, path: it.path ?? `docs/silk/${it.id}.silk.md`, links };
  });
}

/** Đo một cặp. dirs: tên repo → thư mục đã checkout đúng `ref`. */
// [2026-12-27 10:34 AM Johnny Chu - Chu Hoàng Anh] UIS-1 — mẫu số Native Intake: từng PR đã merge vào đích, silk.mjs gate (Platform, một định nghĩa "PR nghiệp vụ") cho cờ business;
//   tử = PR nghiệp vụ có commit biên nhận intake (chỉ chạm docs/, có docs/silk/intake/<việc>.json) đứng TRƯỚC commit mã đầu tiên của PR. gate không chạy được ⇒ null (UNKNOWN), không đoán.
export function intakeByPr(tgt, ref, { platform, runJson }) {
  if (!platform || !runJson) return null;
  const rows = (git(tgt, ['log', '--merges', '--grep=Merge pull request', '--format=%H%x09%P%x09%s%x09%cI', ref]) ?? '').split('\n').filter(Boolean);
  const out = [];
  for (const row of rows) {
    const [sha, parents, subject, at] = row.split('\t'); const [p1, p2] = parents.split(' ');
    if (!p2 || /from [^\s/]+\/((dev|main|master)$|sync\/)/.test(subject)) continue;
    const g = runJson(process.execPath, [join(platform, 'tools', 'silk.mjs'), 'gate', '--repo', tgt, '--base', p1, '--head', p2, '--json'], platform);
    if (!g || typeof g.business !== 'boolean') return null;
    if (!g.business) continue;
    const commits = (git(tgt, ['rev-list', '--reverse', '--topo-order', `${p1}..${p2}`]) ?? '').split('\n').filter(Boolean);
    let receipt = -1, code = -1;
    commits.forEach((c, i) => {
      const files = (git(tgt, ['diff-tree', '--no-commit-id', '--name-only', '-r', c]) ?? '').split('\n').filter(Boolean);
      if (receipt < 0 && files.length && files.every((x) => x.startsWith('docs/')) && files.some((x) => /^docs\/silk\/intake\/[^/]+\.json$/.test(x) && !/\.(scaffold|evolve)\./.test(x))) receipt = i;
      if (code < 0 && files.some((x) => !x.startsWith('docs/'))) code = i;
    });
    out.push({ pr: Number(/#(\d+)/.exec(subject)?.[1]) || null, merge: sha.slice(0, 7), at, pre_code: receipt >= 0 && (code < 0 || receipt < code) });
  }
  return out.reverse();
}

export function measurePair(pair, dirs, { ref = 'HEAD', platform = null, now = Date.now(), runJson = null } = {}) {
  const tgt = dirs[pair.target];
  const T = `${OWNER}/${pair.target}`;
  if (!tgt) return { target: T, status: 'UNKNOWN', reason: 'thiếu thư mục repo đích', pillars: PILLARS.map((d) => pillar(d, { num: null, den: null, formula: '', source: '', pass: () => false })) };
  const head = git(tgt, ['rev-parse', ref]);
  const ev = (path) => `${T}@${head?.slice(0, 7)}:${path}`;

  // 1. Framework
  const fw = frameworkFrom(show(tgt, ref, 'docs/CAPABILITY-MAP.md'));
  // 2. Mã & UI: cạnh ký hiệu đã giải trong bản library-use mới nhất (bizcity_library_uses@1); mẫu số chưa có nguồn
  const usesDir = p(`library/_uses/${pair.target}`);
  const uses = (existsSync(usesDir) ? readdirSync(usesDir) : []).filter((f) => f.endsWith('.json')).map((f) => json(readFileSync(join(usesDir, f), 'utf8'))).filter(Boolean).sort((a, b) => String(a.generated_at).localeCompare(String(b.generated_at))).pop() ?? null;
  // 3–4. Silk
  const index = json(show(tgt, ref, 'docs/silk/index.json'));
  const links = silkLinks(index, T);
  const kindOf = (k) => links.filter((s) => s.kind === k);
  // 5. Hợp đồng: lock lõi = ghim trong package.json
  const lock = json(show(tgt, ref, 'opensilk.lock.json'));
  const pkg = show(tgt, ref, 'package.json') ?? '';
  const pins = [...pkg.matchAll(/releases\/download\/v(\d+\.\d+\.\d+[\w.-]*)\//g)].map((m) => m[1]);
  const pinVersions = [...new Set(pins)];
  const lockOk = lock?.version ? (pinVersions.length ? pinVersions.every((v) => v === lock.version) : null) : null;
  const silkTag = dirs['open-silk'] ? git(dirs['open-silk'], ['describe', '--tags', '--abbrev=0', ref]) : null;
  // 6. Intake: biên nhận được commit riêng (commit thêm biên nhận chỉ chạm docs/) — mẫu số PR nghiệp vụ cần gate trên PR thật
  const receiptPaths = (git(tgt, ['ls-tree', '-r', '--name-only', ref, 'docs/silk/intake']) ?? '').split('\n').filter((f) => f.endsWith('.json'));
  const receipts = receiptPaths.map((path) => {
    const r = json(show(tgt, ref, path));
    const added = (git(tgt, ['log', '--diff-filter=A', '--format=%H %cI', ref, '--', path]) ?? '').split('\n').filter(Boolean).pop()?.split(' ');
    const files = added ? (git(tgt, ['diff-tree', '--no-commit-id', '--name-only', '-r', added[0]]) ?? '').split('\n').filter(Boolean) : [];
    const ids = [...(r?.initial_decision?.ids ?? []), ...(r?.asset_decisions ?? []).map((a) => a.ref ?? a.id)];
    return { path, task: r?.task_id ?? null, decision: r?.initial_decision?.decision ?? null, cross_repo_ids: ids.filter((x) => String(x).includes(':')), alone: !!added && files.every((f) => f.startsWith('docs/')), at: added?.[1] ?? null, commit: added?.[0]?.slice(0, 7) ?? null };
  });
  const prAll = intakeByPr(tgt, ref, { platform, runJson });
  const firstReceipt = receipts.map((x) => x.at).filter(Boolean).sort()[0] ?? null;
  const prIntake = prAll ? { all: prAll, from: firstReceipt, since: firstReceipt ? prAll.filter((x) => x.at >= firstReceipt) : [] } : null;
  // 7. Liên tục: sợi đích liên kết sợi nguồn — đích sửa sau lần đổi cuối của nguồn ⇒ FRESH; ngược lại STALE
  const flows = [];
  for (const s of links) for (const l of s.links) {
    const [repo, id] = l.ref.split(':'); const name = repo.split('/').pop(); const src = dirs[name];
    const up = src ? git(src, ['log', '-1', '--format=%cI %H', ref, '--', `docs/silk/${id}.silk.md`]) : null;
    const down = git(tgt, ['log', '-1', '--format=%cI %H', ref, '--', s.path]);
    if (!up || !down) { flows.push({ target_silk: s.id, source: l.ref, relation: l.kind, state: 'UNKNOWN' }); continue; }
    const [ua, uh] = up.split(' '), [da, dh] = down.split(' ');
    const lag = (Date.parse(da) - Date.parse(ua)) / DAY;
    flows.push({ target_silk: s.id, source: l.ref, relation: l.kind, state: lag >= 0 ? 'FRESH' : 'STALE', upstream_changed: ua, upstream_commit: uh.slice(0, 7), downstream_changed: da, downstream_commit: dh.slice(0, 7), lag_days: Math.round(lag * 10) / 10 });
  }
  const known = flows.filter((f) => f.state !== 'UNKNOWN');
  // 8. Three Less: dùng lại xuyên repo đã chứng minh (M4 proven_cross_repo) ÷ lượt dùng lại xuyên repo đã khai qua biên nhận
  let reuse = { uses: null, proven: null, by_source: {} };
  const provenRefs = new Set(); // sợi nguồn đã được đích dùng lại có chứng minh (owner/repo:id, chữ thường)
  if (platform && runJson) {
    let uses = 0, proven = 0, ok = true;
    for (const name of pair.sources) {
      if (!dirs[name]) { ok = false; continue; }
      // [2026-12-27 09:47 AM Johnny Chu - Chu Hoàng Anh] UIS-1 — sổ bằng chứng đã commit (docs/trust/bien-nhan) của nguồn và đích vào maturity: bản clone sạch không có .bizcity/evidence, thiếu sổ thì lượt dùng lại có biên nhận cũng không bao giờ thành proven
      const led = (d) => join(d, LEDGER);
      const ev = [...(existsSync(led(dirs[name])) ? ['--evidence', led(dirs[name])] : []), ...(existsSync(led(tgt)) ? ['--evidence', `${T}=${led(tgt)}`] : [])];
      const m = runJson(process.execPath, [join(platform, 'tools', 'silk.mjs'), 'maturity', '--repo', dirs[name], '--with', `${T}=${tgt}`, ...ev, '--json'], platform);
      if (!m?.repos) { reuse.by_source[name] = null; ok = false; continue; }
      const silks = m.repos[0]?.silks ?? [];
      const u = silks.reduce((a, s) => a + (s.gates?.M4?.uses ?? []).filter((x) => x.cross_repo).length, 0);
      const pr = silks.reduce((a, s) => a + (s.gates?.M4?.proven_cross_repo ?? 0), 0);
      for (const s of silks) if ((s.gates?.M4?.proven_cross_repo ?? 0) > 0) provenRefs.add(`${OWNER}/${name}:${s.id}`.toLowerCase());
      const declared = silks.flatMap((s) => (s.gates?.M4?.declared ?? []).filter((d) => d.toLowerCase().startsWith(T.toLowerCase())).map((d) => `${s.id} ← ${d}`));
      reuse.by_source[name] = { uses: u, proven_cross_repo: pr, declared };
      uses += u; proven += pr;
    }
    reuse = { ...reuse, uses: ok ? uses : null, proven: ok ? proven : null };
  }
  // Nghiệm thu thay thế (SR) nếu đích đã có
  const sr = json(show(tgt, ref, 'docs/nghiem-thu/SR-ACCEPTANCE.json'));
  // [2026-12-26 11:48 PM Johnny Chu - Chu Hoàng Anh] UIS-1 — nghiệm thu thay thế chỉ đếm mục SR (bỏ NI-AT / NI-X thuộc bảng Seamless)
  if (sr?.items) sr.items = sr.items.filter((x) => !/^NI-/.test(String(x.id ?? '')));
  // [2026-12-26 11:34 PM Johnny Chu - Chu Hoàng Anh] OBS-1 — token / thời gian AI: tệp quan sát của opensilk-benchmarks có target = đích; gán theo phiên, không phải benchmark
  const bench = dirs['opensilk-benchmarks'];
  const obs = bench ? (git(bench, ['ls-tree', '--name-only', ref, 'observations/']) ?? '').split('\n').filter((f) => f.endsWith('.json')).map((f) => ({ f, c: json(show(bench, ref, f)) })).find((x) => x.c?.schema === 'silk_port_observation@1' && x.c.target === T) : null;
  // [2026-12-27 10:46 AM Johnny Chu - Chu Hoàng Anh] OBS-1 — thêm active_seconds (thời gian hoạt động, bỏ quãng nghỉ) bên cạnh wall_seconds (đầu-cuối)
  const ai = obs?.c?.totals ? { source: `${OWNER}/opensilk-benchmarks@${git(bench, ['rev-parse', '--short', ref])}:${obs.f}`, attribution: 'session', sessions: obs.c.sessions.length, total_tokens: obs.c.totals.total_tokens, uncached_tokens: obs.c.totals.uncached_tokens, output_tokens: obs.c.totals.output_tokens, wall_seconds: obs.c.totals.wall_seconds, active_seconds: obs.c.totals.active_seconds ?? null, measured_through: obs.c.sessions.map((s) => s.measured?.last).filter(Boolean).sort().pop() ?? null } : null;
  const firstCommit = (git(tgt, ['log', '--reverse', '--format=%cI', ref]) ?? '').split('\n')[0] || null;

  // Kế thừa sợi = liên kết sang sợi nguồn ĐÃ được chứng minh dùng lại (M4 xuyên repo); liên kết chỉ khai báo là "đã map", không tính điểm
  const inherited = (k) => (reuse.uses === null ? null : kindOf(k).filter((s) => s.links.some((l) => provenRefs.has(l.ref.toLowerCase()))).length);
  const mappedNote = (k) => { const m = kindOf(k).filter((s) => s.links.length); return m.length ? `${m.length} sợi đã map (tự khai: ${m.map((s) => s.id).join(', ')}), chưa có lượt dùng lại chứng minh` : ''; };
  const P = Object.fromEntries(PILLARS.map((d) => [d.key, d]));
  const pillars = [
    pillar(P.framework, { ...fw, formula: 'hàng CAPABILITY-MAP quyết REUSE / ADAPT ÷ hàng đã quyết', source: 'docs/CAPABILITY-MAP.md cột "Quyết định"', pass: (r) => r >= 0.8, evidence: [ev('docs/CAPABILITY-MAP.md')], note: fw.undecided ? `${fw.undecided} hàng chưa quyết` : '' }),
    pillar(P.code_ui, { num: uses ? uses.counts?.resolved ?? 0 : null, den: null, formula: 'ký hiệu nguồn được gọi ÷ ký hiệu đích có thể dùng lại', source: `library/_uses/${pair.target}/ (bizcity_library_uses@1)`, pass: (r) => r >= 0.5, evidence: uses ? [`${T}@${String(uses.head_sha).slice(0, 7)} (library-use ${uses.generated_at})`] : [], note: `mẫu số chưa có nguồn đo${uses && uses.head_sha !== head ? '; bản library-use cũ hơn HEAD đích' : ''}` }),
    pillar(P.business_silk, { num: inherited('business'), den: kindOf('business').length, formula: 'Business Silk của đích kế thừa sợi repo khác có chứng minh (M4 proven_cross_repo) ÷ Business Silk của đích', source: 'docs/silk/index.json › relations + silk maturity --with', note: inherited('business') ? '' : mappedNote('business'), pass: (r) => r >= 0.5, evidence: kindOf('business').filter((s) => s.links.length).map((s) => `${ev(s.path)} → ${s.links.map((l) => l.ref).join(', ')}`) }),
    pillar(P.trust_silk, { num: inherited('trust'), den: kindOf('trust').length, formula: 'Trust Silk của đích kế thừa sợi repo khác có chứng minh (M4 proven_cross_repo) ÷ Trust Silk của đích', source: 'docs/silk/index.json › relations + silk maturity --with', pass: (r) => r >= 0.5, note: kindOf('trust').length ? '' : 'đích chưa có Trust Silk' }),
    pillar(P.contract, { num: lockOk === null ? null : lockOk ? 1 : 0, den: lockOk === null ? null : 1, formula: 'opensilk.lock.json = mọi ghim lõi trong package.json', source: 'opensilk.lock.json, package.json', pass: (r) => r === 1, evidence: [ev('opensilk.lock.json')], note: `lock ${lock?.version ?? 'UNKNOWN'} · ghim ${pinVersions.join(', ') || 'UNKNOWN'} · open-silk mới nhất ${silkTag ?? 'UNKNOWN'}` }),
    pillar(P.native_intake, { num: prIntake ? prIntake.since.filter((x) => x.pre_code).length : receipts.filter((r) => r.alone).length, den: prIntake ? prIntake.since.length : null, formula: 'PR nghiệp vụ có biên nhận intake commit trước mã ÷ PR nghiệp vụ (silk.gate)', source: 'docs/silk/intake/*.json + Git', pass: (r) => r >= 0.8, evidence: receipts.map((r) => `${ev(r.path)} (${r.decision}, commit ${r.commit}${r.alone ? ', riêng' : ''})`), note: prIntake ? `PR nghiệp vụ từ biên nhận đầu tiên (${prIntake.from ?? '—'}); tính từ đầu port: ${prIntake.all.filter((x) => x.pre_code).length}/${prIntake.all.length}` : 'chưa chạy được silk.gate trên PR (cần Platform)' }),
    pillar(P.continuous, { num: known.filter((f) => f.state === 'FRESH').length, den: known.length, formula: 'liên kết sợi đích → nguồn đang FRESH (đích sửa sau lần đổi cuối của nguồn) ÷ liên kết đọc được', source: 'Git của repo nguồn và đích', pass: (r) => r === 1, evidence: flows.map((f) => `${f.target_silk} → ${f.source}: ${f.state}${f.lag_days !== undefined ? ` (${f.lag_days} ngày)` : ''}`) }),
    pillar(P.three_less, { num: reuse.proven, den: reuse.uses, formula: 'dùng lại xuyên repo đã chứng minh (M4 proven_cross_repo) ÷ dùng lại xuyên repo có biên nhận', source: 'bizcity-platform silk.mjs maturity --with', pass: (r) => r >= 0.8, evidence: Object.entries(reuse.by_source).filter(([, v]) => v?.declared?.length).map(([k, v]) => `${k}: ${v.declared.join('; ')} (tự khai, không tính)`), note: reuse.uses === 0 ? 'chưa có biên nhận dùng lại xuyên repo nào' : '' }),
  ];
  const measured = pillars.filter((x) => x.points !== null);
  const kpi = {
    inheritable_assets: null,
    mapped_to_target: links.reduce((a, s) => a + s.links.length, 0),
    verified_inherited: reuse.proven,
    native_intake_receipts: receipts.length,
    cross_repo_receipts: receipts.filter((r) => r.cross_repo_ids.length).length,
    stale: flows.filter((f) => f.state === 'STALE').length,
    propagation_lag_days_median: median(known.filter((f) => f.state === 'FRESH').map((f) => f.lag_days)),
    port_started_at: firstCommit,
    port_elapsed_days: firstCommit ? Math.floor((now - Date.parse(firstCommit)) / DAY) : null,
    acceptance: sr?.items ? { verified: sr.items.filter((x) => x.status === 'verified' && runProof(tgt, ref, x.run_id, { platform, repo: pair.target }).ok).length, claimed_verified: sr.items.filter((x) => x.status === 'verified').length, total: sr.items.length, cutover_seconds: sr.items.every((x) => x.status === 'verified') ? sr.items.reduce((a, x) => (a === null || x.cutover_seconds === null ? null : a + x.cutover_seconds), 0) : null } : null,
    // [2026-12-27 10:20 AM Johnny Chu - Chu Hoàng Anh] UIS-1 — tương đương nguồn tới từng chức năng nhỏ nhất: đích tự kiểm kê (kiot_pos_parity_summary@1); "đã chạy" chỉ có bằng chứng khi biên nhận last_run hợp lệ
    parity: (() => { const pj = json(show(tgt, ref, 'docs/nghiem-thu/pos-parity-summary.json')); const o = pj?.schema === 'kiot_pos_parity_summary@1' ? pj.overall : null; if (!o || !Number.isInteger(o.total) || o.total <= 0) return null;
      const proof = runProof(tgt, ref, pj.last_run?.run_id, { platform, repo: pair.target });
      return { baseline: `${pj.baseline?.repo ?? '?'}@${pj.baseline?.sha ?? '?'}`, total: o.total, done: o.done ?? null, ran: o.ran ?? null, silk: o.silk ?? null, dropped: o.dropped ?? null, run_id: pj.last_run?.run_id ?? null, proof: proof.ok ? 'PASS' : proof.why }; })(),
    ai, // opensilk-benchmarks observations/ — chưa có hoặc có phiên chưa đo ⇒ null (UNKNOWN)
  };
  for (const name of pair.sources) {
    const idx = dirs[name] ? json(show(dirs[name], ref, 'docs/silk/index.json')) : null;
    if (!idx) { kpi.inheritable_assets = null; break; }
    kpi.inheritable_assets = (kpi.inheritable_assets ?? 0) + (idx.items ?? []).length;
  }
  return {
    target: T, sources: pair.sources.map((n) => `${OWNER}/${n}`), commit: head, status: 'OK',
    score: { measured_weight: measured.reduce((a, x) => a + x.weight, 0), points_measured: Math.round(measured.reduce((a, x) => a + x.points, 0) * 10) / 10, total: measured.length === pillars.length ? Math.round(measured.reduce((a, x) => a + x.points, 0) * 10) / 10 : null },
    pillars, kpi, receipts, flows,
  };
}

export function measureInheritance(dirs, opts = {}) {
  return { schema: 'open_ba_inheritance@1', decision_map: DECISION_MAP, pairs: INHERITANCE_PAIRS.map((pair) => measurePair(pair, dirs, opts)) };
}

const v = (x) => (x === null || x === undefined ? 'UNKNOWN' : String(x));
export function inheritanceMarkdown(inh) {
  const out = [];
  for (const r of inh?.pairs ?? []) {
    out.push(`### ${r.target} ← ${(r.sources ?? []).join(', ')}${r.commit ? ` @ \`${r.commit.slice(0, 7)}\`` : ''}`, '');
    out.push(`Điểm: **${v(r.score?.total)}** / 100 — đã đo ${v(r.score?.measured_weight)} / 100 trọng số, được ${v(r.score?.points_measured)} điểm. Trụ thiếu mẫu số ghi UNKNOWN, không cộng.`, '');
    out.push('| Trụ | Trọng số | Tử / mẫu | Điểm | PASS | Công thức · nguồn | Ghi chú |', '|---|---:|---|---:|---|---|---|');
    for (const x of r.pillars) out.push(`| ${x.vi} | ${x.weight} | ${v(x.num)} / ${v(x.den)} | ${v(x.points)} | ${x.pass === null ? 'UNKNOWN' : x.pass ? 'PASS' : 'chưa'} | ${x.formula} · ${x.source} | ${x.note || ''} |`);
    const k = r.kpi ?? {};
    out.push('', '| KPI | Giá trị |', '|---|---|',
      `| Tài sản có thể kế thừa (sợi ở repo nguồn) | ${v(k.inheritable_assets)} |`,
      `| Đã map sang đích (liên kết sợi) | ${v(k.mapped_to_target)} |`,
      `| Đã kế thừa và kiểm chứng (M4 xuyên repo) | ${v(k.verified_inherited)} |`,
      `| Biên nhận intake ở đích · có id xuyên repo | ${v(k.native_intake_receipts)} · ${v(k.cross_repo_receipts)} |`,
      `| Liên kết STALE | ${v(k.stale)} |`,
      `| Độ trễ truyền thừa (trung vị, ngày) | ${v(k.propagation_lag_days_median)} |`,
      `| Port: bắt đầu · đã trôi (ngày) | ${v(k.port_started_at)} · ${v(k.port_elapsed_days)} |`,
      `| Nghiệm thu thay thế (SR) | ${k.acceptance ? `${k.acceptance.verified}/${k.acceptance.total} verified có biên nhận lượt chạy${k.acceptance.claimed_verified > k.acceptance.verified ? ` (${k.acceptance.claimed_verified} tự ghi)` : ''} · cutover ${v(k.acceptance.cutover_seconds)} s` : 'UNKNOWN'} |`,
      `| Tương đương nguồn (chức năng nhỏ nhất) | ${k.parity ? `${k.parity.done}/${k.parity.total} có test (${Math.round((k.parity.done / k.parity.total) * 1000) / 10}%) · đã chạy ${k.parity.ran} · có Silk ${k.parity.silk} · mốc ${k.parity.baseline} · biên nhận ${k.parity.run_id ?? '—'}: ${k.parity.proof}` : 'UNKNOWN'} |`,
      `| Thời gian / token AI (quan sát, gán theo phiên) | ${k.ai ? `${k.ai.sessions} phiên · ${k.ai.total_tokens} token (không cache ${k.ai.uncached_tokens}, output ${k.ai.output_tokens}) · hoạt động ${k.ai.active_seconds ?? 'UNKNOWN'} s (đầu-cuối ${k.ai.wall_seconds} s) · đến ${k.ai.measured_through} · ${k.ai.source}` : 'UNKNOWN (chưa có số đo ở opensilk-benchmarks observations/)'} |`, '');
    const evs = r.pillars.flatMap((x) => x.evidence.map((e) => `- ${x.vi}: ${e}`));
    if (evs.length) out.push('Bằng chứng:', '', ...evs, '');
  }
  return out.join('\n');
}
