// Scoreboard hằng ngày của Open BA, từ bằng chứng đang có — không lập sổ thứ hai.
//   node tools/scoreboard.mjs [--sources <thư mục chứa các repo, đã checkout đúng bản cần đo>] [--write]
// Nguồn số:
//   - bản đồ chủ đề: catalog/catalog.json (biên tập, không phải chứng nhận)
//   - Silk đã công bố + chữ ký: catalog/upstream-snapshot.json (tools/sync-sources.mjs)
//   - M1–M5: bizcity-platform tools/silk.mjs maturity --json (chạy trên từng repo nguồn)
//   - Failure Ledger: open-silk tools/kiem-loi-da-gap.mjs --tang-truong --json
//   - tra cứu: eval/golden-intents.json
//   - các đoạn vòng học LL1–LL7: bizcity-platform tools/silk.mjs loop --json (Silk Thread §1c, PHASE-003 FL-07) // [2026-12-24 10:08 PM Johnny Chu - Chu Hoàng Anh] EXP-LOOP Q-LL-1
// Thiếu nguồn ⇒ null (UNKNOWN), không bao giờ đoán. SKIP không phải PASS. Kỹ năng L2 không phải Silk M2; con trỏ không phải dùng lại;
// bản đồ lỗi không phải bài học Failure Ledger.
// [2026-12-22 01:26 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-INIT — scoreboard từ bằng chứng thật, tách mục tiêu với số đã kiểm
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { p, readJson, replaceBlock, today, pct, isMain } from './lib.mjs';
import { evalSearch } from './eval.mjs';
import { resolveDirs, SOURCE_REPOS } from './sync-sources.mjs';
import { inheritanceMarkdown, measureInheritance } from './inheritance.mjs';
import { measureSeamless, seamlessMarkdown } from './seamless.mjs'; // [2026-12-26 11:34 PM Johnny Chu - Chu Hoàng Anh] NIS-1 — Native Integration & Seamlessness Scoreboard // [2026-12-26 11:05 PM Johnny Chu - Chu Hoàng Anh] UIS-1 — Universal Inheritance Scoreboard

/** Mục tiêu do chủ dự án đặt. Là mục tiêu, không phải số đã đạt. */
export const TARGET = { vi: 'Hàng ngàn tình huống nghiệp vụ', en: 'Thousands of business cases', note: 'mục tiêu do chủ dự án đặt, chưa đạt; không phải số đã kiểm chứng' };

// [2026-12-24 10:08 PM Johnny Chu - Chu Hoàng Anh] EXP-LOOP Q-LL-1 — tóm tắt `learning_loop@1` cho scoreboard: số bài học đạt tới từng đoạn + từng bài học, đoạn, lý do chặn. Không đọc được ⇒ status UNKNOWN, không quay về số cũ.
const STAGES = ['LL1', 'LL2', 'LL3', 'LL4', 'LL5', 'LL6', 'LL7'];
export function loopSummary(r) {
  if (!r || r.schema !== 'learning_loop@1' || !r.summary?.reached) return { status: 'UNKNOWN', reached: null, lessons: null, items: [] };
  return { status: 'OK', measured_at: r.measured_at ?? {}, lessons: r.summary.lessons, reached: Object.fromEntries(STAGES.map((k) => [k, r.summary.reached[k] ?? 0])),
    items: r.items.map((x) => ({ failure_ref: x.failure_ref, stage: x.stage, next: x.next, next_state: x.next ? x.stages[x.next] : null, blocking: x.blocking ?? [] })) };
}

// [2026-12-27 11:12 AM Johnny Chu - Chu Hoàng Anh] EXP-LOOP LL4 — open-silk đọc gói biên nhận (docs/trust/bien-nhan) qua bản build @bizcity/testing/evidence; thiếu bản build thì
//   kiem-loi-da-gap chỉ báo ở stderr và đi tiếp không có biên nhận ⇒ LL4 ra 0 (NO_RUN_RECEIPT) như thể chưa có lượt nào (bảng 24–27/12). Thiếu ⇒ UNKNOWN có lý do, không đếm 0.
export function loopPrereq(silkDir) {
  if (!silkDir) return null;
  if (existsSync(join(silkDir, 'docs', 'trust', 'bien-nhan', 'runs')) && !existsSync(join(silkDir, 'packages', 'testing', 'dist', 'evidence', 'index.js'))) return 'EVIDENCE_LIB_NOT_BUILT';
  return null;
}

function runJson(cmd, argv, cwd) {
  try { return JSON.parse(execFileSync(cmd, argv, { cwd, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'], timeout: 300000 })); } catch { return null; }
}

export function measure({ sources = null } = {}) {
  const cat = readJson(p('catalog/catalog.json'));
  const snap = readJson(p('catalog/upstream-snapshot.json'), { published_silks: [], source_indexes: [] });
  const dirs = sources ? resolveDirs(sources) : {};
  const t = cat.topics; const P0 = t.filter((x) => x.p0);
  const covered = (x) => x.status !== 'backlog';

  const maturity = {};
  const platform = dirs['bizcity-platform'];
  for (const name of SOURCE_REPOS) {
    if (!platform || !dirs[name]) { maturity[name] = null; continue; }
    const m = runJson(process.execPath, [join(platform, 'tools', 'silk.mjs'), 'maturity', '--repo', dirs[name], '--json'], platform);
    const d = m?.summary?.level_distribution;
    maturity[name] = d ? {
      silks: m.summary.silks, business: m.summary.business, trust: m.summary.trust, levels: d,
      m2_plus: d.M2 + d.M3 + d.M4 + d.M5, m4_plus: d.M4 + d.M5, m5: d.M5,
      verified_cross_repo_reuse: m.summary.verified_cross_repo_reuse ?? null, commit: m.repos?.[0]?.commit ?? null,
    } : null;
  }
  const mats = Object.values(maturity);
  const allMat = mats.every(Boolean);
  const sumMat = (k) => (allMat ? mats.reduce((a, x) => a + x[k], 0) : null);

  let fl = null;
  if (dirs['open-silk']) {
    const g = runJson(process.execPath, [join(dirs['open-silk'], 'tools', 'kiem-loi-da-gap.mjs'), '--tang-truong', '--json'], dirs['open-silk']);
    const last = Array.isArray(g) ? g[g.length - 1] : null;
    if (last?.metrics) {
      const m = last.metrics;
      fl = { repo: 'hoanganh8389/open-silk', commit: last.commit, date: last.date, lessons: m.ledger?.ids ?? null,
        new_today: m.flow?.new ?? m.daily?.new ?? null, fixed_with_test: m.protection?.fixedWithTestRef ?? null, fixed: m.protection?.fixed ?? null,
        verified: m.protection?.verified ? { num: m.protection.verified.numerator, den: m.protection.verified.denominator } : null };
    }
  }

  // [2026-12-24 02:30 PM Johnny Chu - Chu Hoàng Anh] EXP-LOOP — vòng học: đếm từ con trỏ kinh nghiệm của snapshot (công cụ open-silk sinh); không có ⇒ null
  const ex = snap.experience && snap.experience.status === 'OK' ? snap.experience.items : null;
  const exCount = (f) => (ex ? ex.filter(f).length : null);
  const experience = { status: snap.experience?.status ?? 'UNKNOWN', commit: snap.experience?.commit ?? null,
    linked_to_silk: exCount(() => true), fixed_with_test: exCount((x) => x.loop.tested), red_green: exCount((x) => x.loop.proven),
    verified: exCount((x) => x.loop.verified), closed_loops: exCount((x) => x.loop.closed), with_property: exCount((x) => x.property_refs.length > 0),
    open: exCount((x) => !x.loop.closed), closed_refs: ex ? ex.filter((x) => x.loop.closed).map((x) => x.failure_ref) : null };
  // [2026-12-24 10:08 PM Johnny Chu - Chu Hoàng Anh] EXP-LOOP Q-LL-1 — đoạn LL1–LL7 do Platform tính (một định nghĩa cho mọi repo); Open BA chỉ đọc
  const silkDir = dirs['open-silk'];
  const loopArgs = silkDir ? ['loop', '--repo', silkDir, ...SOURCE_REPOS.filter((n) => n !== 'open-silk' && dirs[n]).flatMap((n) => ['--with', `hoanganh8389/${n}=${dirs[n]}`]), '--open-ba', p('.'), '--json'] : null;
  const loopWhy = loopPrereq(silkDir);
  experience.loop = loopWhy ? { ...loopSummary(null), why: loopWhy } : loopSummary(platform && loopArgs ? runJson(process.execPath, [join(platform, 'tools', 'silk.mjs'), ...loopArgs], platform) : null);
  const ev = evalSearch();
  // [2026-12-26 11:05 PM Johnny Chu - Chu Hoàng Anh] UIS-1 — kế thừa xuyên repo (open-kiot ← open-pos, open-ketoan, open-silk): đọc repo đã checkout + silk maturity --with; thiếu nguồn ⇒ null
  const inheritance = sources ? measureInheritance(dirs, { platform, runJson }) : null;
  const seamless = sources ? measureSeamless('open-kiot', dirs) : null;
  const idx = snap.source_indexes.filter((s) => s.status === 'OK');
  const idxKnown = idx.length === SOURCE_REPOS.length;
  // [2026-12-27 10:38 AM Johnny Chu - Chu Hoàng Anh] UIS-1 — snapshot (đã ký, chờ chủ) có thể chưa có repo nguồn mới (open-pos): khi đó đếm từ silk maturity của từng repo nguồn (đọc cùng chỉ mục Silk), có ghi nguồn
  const business = idxKnown ? idx.reduce((a, s) => a + s.kinds.business, 0) : sumMat('business');
  const trust = idxKnown ? idx.reduce((a, s) => a + s.kinds.trust, 0) : sumMat('trust');
  const indexSource = idxKnown ? 'upstream-snapshot' : (business === null ? null : 'silk maturity (snapshot thiếu repo nguồn)');
  const ageDays = snap.publisher?.generated_at ? Math.floor((Date.now() - Date.parse(snap.publisher.generated_at)) / 86400000) : null;

  return {
    schema: 'open_ba_scoreboard@1', date: today(), generated_at: new Date().toISOString().replace(/\.\d+Z$/, 'Z'),
    target: TARGET,
    topics: { slots: t.length, covered: t.filter(covered).length, by_status: cat.totals.by_status, coverage_pct: pct(t.filter(covered).length, t.length),
      p0: P0.length, p0_reviewed: P0.filter((x) => x.status === 'reviewed').length },
    silks: {
      source_index_business: business, source_index_trust: trust, source_index_from: indexSource,
      source_index_by_repo: Object.fromEntries(snap.source_indexes.map((s) => [s.repo, s.status === 'OK' ? { items: s.items, ...s.kinds, verification_declared: s.verification_declared, commit: s.commit } : s.status])),
      published_with_consent: snap.published_silks.length,
      published_hash_ok: snap.published_silks.filter((x) => x.hash_ok).length,
      m2_plus: sumMat('m2_plus'), m4_plus: sumMat('m4_plus'), m5: sumMat('m5'), maturity_by_repo: maturity,
      verified_cross_repo_reuse: allMat ? mats.reduce((a, x) => a + (x.verified_cross_repo_reuse ?? 0), 0) : null,
    },
    failure_ledger: fl,
    experience,
    search: { cases: ev.cases, passed: ev.passed, top5_hit_pct: ev.top5_hit_pct, note: 'bộ câu vàng nhỏ, do người duy trì soạn; chưa phải đánh giá độc lập' },
    inheritance,
    seamless,
    freshness: { publisher: snap.publisher?.repo ?? null, generation: snap.publisher?.generation ?? null, signature_state: snap.publisher?.signature_state ?? 'UNKNOWN',
      generated_at: snap.publisher?.generated_at ?? null, age_days: ageDays, stale: ageDays === null ? null : ageDays > 7, snapshot_at: snap.generated_at ?? null },
  };
}

export function withGrowth(sb, history) {
  const prev = [...history].reverse().find((h) => h.date < sb.date);
  const d = (a, b) => (a === null || a === undefined || b === null || b === undefined ? null : a - b);
  sb.growth = prev ? {
    since: prev.date,
    source_index_business: d(sb.silks.source_index_business, prev.silks?.source_index_business),
    source_index_trust: d(sb.silks.source_index_trust, prev.silks?.source_index_trust),
    published_with_consent: d(sb.silks.published_with_consent, prev.silks?.published_with_consent),
    m2_plus: d(sb.silks.m2_plus, prev.silks?.m2_plus),
    topics_covered: d(sb.topics.covered, prev.topics?.covered),
    fl_lessons: d(sb.failure_ledger?.lessons ?? null, prev.failure_ledger?.lessons ?? null),
    proven_ll3: d(sb.experience?.loop?.reached?.LL3 ?? null, prev.experience?.loop_reached?.LL3 ?? null), // [2026-12-24 10:08 PM Johnny Chu - Chu Hoàng Anh] EXP-LOOP Q-LL-1 — lần đo cũ đếm "khép kín" theo định nghĩa khác ⇒ không so (UNKNOWN)
    linked_to_silk: d(sb.experience?.linked_to_silk ?? null, prev.experience?.linked_to_silk ?? null),
  } : null;
  return sb;
}

const n = (v) => (v === null || v === undefined ? 'UNKNOWN' : String(v));
const sign = (v) => (v === null || v === undefined ? 'UNKNOWN' : v > 0 ? `+${v}` : String(v));

export function readmeBlock(sb, lang = 'vi') {
  const g = sb.growth;
  if (lang === 'en') {
    return [
      `**Scoreboard ${sb.date}** (generated by \`npm run scoreboard\` from source evidence; UNKNOWN = not measured):`,
      '',
      '| | Today | Since last run |',
      '|---|---:|---:|',
      `| Target | ${sb.target.en} | target, not reached |`,
      `| Business Silks in source repos | ${n(sb.silks.source_index_business)} | ${g ? sign(g.source_index_business) : '—'} |`,
      `| Trust Silks in source repos | ${n(sb.silks.source_index_trust)} | ${g ? sign(g.source_index_trust) : '—'} |`,
      `| Published with consent, signed library | ${n(sb.silks.published_with_consent)} (signature ${sb.freshness.signature_state}) | ${g ? sign(g.published_with_consent) : '—'} |`,
      `| Verified from evidence (M2+) | ${n(sb.silks.m2_plus)} | ${g ? sign(g.m2_plus) : '—'} |`,
      `| Failure Ledger lessons (open-silk) | ${n(sb.failure_ledger?.lessons)} | ${g ? sign(g.fl_lessons) : '—'} |`,
      `| Lessons linked to a Silk, indexed here | ${n(sb.experience?.linked_to_silk)} | ${g ? sign(g.linked_to_silk) : '—'} |`,
      `| Lessons proven by red/green control (LL3) | ${n(sb.experience?.loop?.reached?.LL3)} | ${g ? sign(g.proven_ll3) : '—'} |`,
      `| Learning loop beyond LL3: verified run · published · reused · adaptive | LL4 ${n(sb.experience?.loop?.reached?.LL4)} · LL5 ${n(sb.experience?.loop?.reached?.LL5)} · LL6 ${n(sb.experience?.loop?.reached?.LL6)} · LL7 ${n(sb.experience?.loop?.reached?.LL7)} | |`,
      `| Topic map covered | ${sb.topics.covered}/${sb.topics.slots} topic slots | ${g ? sign(g.topics_covered) : '—'} |`,
      `| Golden search intents | ${sb.search.passed}/${sb.search.cases} | |`,
      '',
      'Declared and verified are different columns on purpose: a Silk is counted as verified only when the Platform maturity tool finds evidence (M2+).',
    ].join('\n');
  }
  return [
    `**Scoreboard ${sb.date}** (sinh bằng \`npm run scoreboard\` từ bằng chứng ở repo nguồn; UNKNOWN = chưa đo):`,
    '',
    '| | Hôm nay | So với lần đo trước |',
    '|---|---:|---:|',
    `| Mục tiêu | ${sb.target.vi} | mục tiêu, chưa đạt |`,
    `| Business Silk ở các repo nghiệp vụ | ${n(sb.silks.source_index_business)} | ${g ? sign(g.source_index_business) : '—'} |`,
    `| Trust Silk ở các repo | ${n(sb.silks.source_index_trust)} | ${g ? sign(g.source_index_trust) : '—'} |`,
    `| Đã công bố kèm đồng ý, thư viện có ký | ${n(sb.silks.published_with_consent)} (chữ ký ${sb.freshness.signature_state}) | ${g ? sign(g.published_with_consent) : '—'} |`,
    `| Đã kiểm chứng bằng bằng chứng (M2+) | ${n(sb.silks.m2_plus)} | ${g ? sign(g.m2_plus) : '—'} |`,
    `| Bài học trong Failure Ledger (open-silk) | ${n(sb.failure_ledger?.lessons)} | ${g ? sign(g.fl_lessons) : '—'} |`,
    `| Bài học đã nối Silk, có trong chỉ mục này | ${n(sb.experience?.linked_to_silk)} | ${g ? sign(g.linked_to_silk) : '—'} |`,
    `| Bài học đã chứng minh đỏ/xanh (LL3) | ${n(sb.experience?.loop?.reached?.LL3)} | ${g ? sign(g.proven_ll3) : '—'} |`,
    `| Vòng học sau LL3: biên nhận chạy · công bố · dùng lại · thích nghi | LL4 ${n(sb.experience?.loop?.reached?.LL4)} · LL5 ${n(sb.experience?.loop?.reached?.LL5)} · LL6 ${n(sb.experience?.loop?.reached?.LL6)} · LL7 ${n(sb.experience?.loop?.reached?.LL7)} | |`,
    `| Bản đồ chủ đề đã có nội dung | ${sb.topics.covered}/${sb.topics.slots} ô | ${g ? sign(g.topics_covered) : '—'} |`,
    `| Câu tra vàng | ${sb.search.passed}/${sb.search.cases} | |`,
    '',
    'Số "có" và số "đã kiểm chứng" cố ý tách hai dòng: một Silk chỉ được tính là đã kiểm chứng khi công cụ trưởng thành của Platform thấy bằng chứng (M2 trở lên).',
  ].join('\n');
}

// [2026-12-24 10:08 PM Johnny Chu - Chu Hoàng Anh] EXP-LOOP Q-LL-1 — bảng đoạn LL1–LL7 (bizcity-platform `silk.mjs loop`): mỗi bài học một dòng, đoạn đạt + đoạn kế + lý do chặn
export function loopSection(l) {
  const head = ['### Các đoạn của vòng học (bizcity-platform `silk.mjs loop`, Silk Thread §1c)', ''];
  if (l?.why === 'EVIDENCE_LIB_NOT_BUILT') return [...head, 'UNKNOWN (`EVIDENCE_LIB_NOT_BUILT`) — open-silk chưa dựng `@bizcity/testing/evidence` nên không đọc được gói biên nhận; chạy `pnpm --filter @bizcity/testing run build:evidence` trong open-silk rồi đo lại.'];
  if (!l || l.status !== 'OK') return [...head, 'UNKNOWN — chưa chạy được `silk.mjs loop` (cần --sources có bizcity-platform và open-silk).'];
  const at = Object.entries(l.measured_at).map(([r, c]) => `${r.split('/').pop()} \`${String(c).slice(0, 10)}\``).join(', ');
  return [...head, `${l.lessons} bài học; đạt tới ${STAGES.map((k) => `${k} ${l.reached[k]}`).join(' · ')} (đo ở ${at || 'UNKNOWN'}).`, '',
    '| Bài học | Đoạn | Đoạn kế | Chặn bởi |', '|---|---|---|---|',
    ...l.items.map((x) => `| ${x.failure_ref} | ${x.stage ?? '—'} | ${x.next ? `${x.next} ${x.next_state}` : 'đủ bảy đoạn'} | ${x.blocking.length ? x.blocking.map((b) => `\`${b}\``).join(', ') : '—'} |`)];
}

export function scoreboardMarkdown(sb) {
  const L = [`# Scoreboard Open BA — ${sb.date}`, '', '<!-- Tệp sinh bằng `npm run scoreboard`. Không sửa tay. -->', '', readmeBlock(sb, 'vi'), '', '## Mức trưởng thành theo repo (bizcity-platform `silk.mjs maturity`)', '',
    '| Repo | Silk | Business | Trust | dưới M1 | M1 | M2 | M3 | M4 | M5 |', '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|'];
  for (const [r, m] of Object.entries(sb.silks.maturity_by_repo)) {
    L.push(m ? `| ${r} | ${m.silks} | ${m.business} | ${m.trust} | ${m.levels['below M1']} | ${m.levels.M1} | ${m.levels.M2} | ${m.levels.M3} | ${m.levels.M4} | ${m.levels.M5} |` : `| ${r} | UNKNOWN | | | | | | | | |`);
  }
  const f = sb.failure_ledger;
  L.push('', '## Failure Ledger (open-silk `kiem-loi-da-gap.mjs --tang-truong`)', '',
    f ? `${f.lessons} mã bài học; đã sửa có test ${f.fixed_with_test}/${f.fixed}; verified ${f.verified ? `${f.verified.num}/${f.verified.den}` : 'UNKNOWN'} (commit ${String(f.commit).slice(0, 10)}).` : 'UNKNOWN — chưa chạy được công cụ của open-silk.',
    '', '## Vòng học (Failure Ledger → test → Silk → Open BA)', '',
    sb.experience?.linked_to_silk === null || sb.experience?.linked_to_silk === undefined ? `UNKNOWN — kinh nghiệm ${sb.experience?.status ?? 'UNKNOWN'} (cần open-silk đúng --ref khi sync).`
      : `${sb.experience.linked_to_silk} bài học nối Silk; đã sửa có test ${sb.experience.fixed_with_test}; đối chứng đỏ/xanh ${sb.experience.red_green}; có property ${sb.experience.with_property}; verified bằng biên nhận chạy ${sb.experience.verified}; đối chứng còn hiệu lực ở ảnh chụp ${sb.experience.closed_loops}${sb.experience.closed_refs?.length ? ` (${sb.experience.closed_refs.join(', ')})` : ''}; còn mở ${sb.experience.open}. Ghi chú: "khép kín" chưa phải "đã dùng lại ở repo khác" (BA-REUSE).`,
    '', ...loopSection(sb.experience?.loop),
    '', '## Độ tươi', '',
    `Nơi công bố ${n(sb.freshness.publisher)}, thế hệ ${n(sb.freshness.generation)}, chữ ký ${sb.freshness.signature_state}, ký lúc ${n(sb.freshness.generated_at)} (${n(sb.freshness.age_days)} ngày${sb.freshness.stale ? ', CŨ' : ''}).`,
    '', '## Universal Inheritance Scoreboard (100 điểm)', '', '<!-- [2026-12-26 11:05 PM Johnny Chu - Chu Hoàng Anh] UIS-1 -->', '', sb.inheritance ? inheritanceMarkdown(sb.inheritance) : 'UNKNOWN — chưa chạy với --sources.',
    '', '## Native Integration & Seamlessness Scoreboard', '', '<!-- [2026-12-26 11:34 PM Johnny Chu - Chu Hoàng Anh] NIS-1 — Configure Once, Use Everywhere: bảy nguyên tắc One X (kiểm tĩnh) + bảy nghiệm thu NI-AT-1…7 -->', '', sb.seamless ? seamlessMarkdown(sb.seamless) : 'UNKNOWN — chưa chạy với --sources.',
    '', '## Chỉ số chưa đo', '',
    'BA-REUSE (biên nhận dùng lại xuyên repo đã kiểm), BA-REC (tái phát lỗi trên 1000 lượt), BA-COST: UNKNOWN cho tới khi có biên nhận / lượt chạy thật. Mục tiêu 10.000 cửa hàng và 100.000 đơn/ngày là mục tiêu, chưa đo.');
  return L.join('\n') + '\n';
}

if (isMain(import.meta.url)) {
  const i = process.argv.indexOf('--sources');
  const sb0 = measure({ sources: i > 0 ? process.argv[i + 1] : null });
  const histFile = p('catalog/history.jsonl');
  const history = existsSync(histFile) ? readFileSync(histFile, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
  const sb = withGrowth(sb0, history);
  if (process.argv.includes('--write')) {
    writeFileSync(p('catalog/scoreboard.json'), JSON.stringify(sb, null, 2) + '\n');
    writeFileSync(p('catalog/SCOREBOARD.md'), scoreboardMarkdown(sb));
    const keep = history.filter((h) => h.date !== sb.date);
    const slim = { date: sb.date, topics: { covered: sb.topics.covered }, silks: { source_index_business: sb.silks.source_index_business, source_index_trust: sb.silks.source_index_trust, published_with_consent: sb.silks.published_with_consent, m2_plus: sb.silks.m2_plus }, failure_ledger: sb.failure_ledger ? { lessons: sb.failure_ledger.lessons } : null, experience: { linked_to_silk: sb.experience?.linked_to_silk ?? null, closed_loops: sb.experience?.closed_loops ?? null, loop_reached: sb.experience?.loop?.reached ?? null }, search: { passed: sb.search.passed, cases: sb.search.cases }, inheritance: (sb.inheritance?.pairs ?? []).map((r) => ({ target: r.target, total: r.score?.total ?? null, points_measured: r.score?.points_measured ?? null, measured_weight: r.score?.measured_weight ?? null, kpi: r.kpi ? { mapped_to_target: r.kpi.mapped_to_target, verified_inherited: r.kpi.verified_inherited, native_intake_receipts: r.kpi.native_intake_receipts, stale: r.kpi.stale, propagation_lag_days_median: r.kpi.propagation_lag_days_median } : null })), seamless: sb.seamless?.principles ? { target: sb.seamless.target, principles_pass: sb.seamless.principles.pass, principles_decided: sb.seamless.principles.decided, review: sb.seamless.principles.review, acceptance_verified: sb.seamless.acceptance.verified } : null };
    writeFileSync(histFile, [...keep, slim].sort((a, b) => a.date.localeCompare(b.date)).map((h) => JSON.stringify(h)).join('\n') + '\n');
    for (const [f, lang] of [['README.md', 'vi'], ['README.en.md', 'en']]) if (existsSync(p(f))) writeFileSync(p(f), replaceBlock(readFileSync(p(f), 'utf8'), 'open-ba:scoreboard', readmeBlock(sb, lang)));
    console.log(`đã ghi scoreboard ${sb.date}`);
  } else console.log(JSON.stringify(sb, null, 2));
}
