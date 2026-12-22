// Chấm tra cứu bằng câu tra vàng (eval/golden-intents.json): đúng phạm vi trong top 5, hoặc từ chối an toàn.
//   node tools/eval.mjs [--json]     thoát 1 khi có ca trượt
// [2026-12-22 01:26 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-INIT — chấm tra cứu BA-SEARCH
import { readJson, p, isMain } from './lib.mjs';
import { search } from './search.mjs';

export function evalSearch(opts = {}) {
  const g = readJson(p('eval/golden-intents.json'));
  const results = g.cases.map((c) => {
    const r = search(c.query, opts); const e = c.expect; const why = [];
    if (r.status !== e.status) why.push(`status ${r.status} ≠ ${e.status}`);
    if (e.topic && !r.topics.some((t) => t.code === e.topic)) why.push(`thiếu chủ đề ${e.topic} trong top 5`);
    if (e.silk && !r.silks.some((s) => s.ref === e.silk)) why.push(`thiếu Silk ${e.silk} trong top 5`);
    if (e.warning && !r.warnings.some((w) => w.startsWith(`${e.warning}:`))) why.push(`thiếu cảnh báo ${e.warning}`);
    return { id: c.id, query: c.query, pass: !why.length, why };
  });
  const passed = results.filter((x) => x.pass).length;
  return { cases: results.length, passed, top5_hit_pct: results.length ? Math.round((passed / results.length) * 1000) / 10 : null, results };
}

if (isMain(import.meta.url)) {
  const r = evalSearch();
  if (process.argv.includes('--json')) console.log(JSON.stringify(r, null, 2));
  else for (const x of r.results) console.log(`${x.pass ? 'ĐẠT ' : 'TRƯỢT'} ${x.id} ${x.query}${x.why.length ? ' — ' + x.why.join('; ') : ''}`);
  console.log(`BA-SEARCH: ${r.passed}/${r.cases} (${r.top5_hit_pct}%)`);
  process.exit(r.passed === r.cases ? 0 : 1);
}
