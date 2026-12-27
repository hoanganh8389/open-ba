// Tra theo ý định (Việt / Anh, có dấu hay không dấu) trên bản đồ chủ đề và Silk đã công bố trong snapshot. Chạy offline.
//   node tools/search.mjs "<ý định>" [--json] [--limit 5]
// Kết quả là dữ liệu tham chiếu: kiểm nguồn, đồng ý, phiên bản, hiệu lực trên thư viện có ký trước khi dựa vào.
// Không đủ điểm ⇒ NOT_FOUND (không đoán). Chủ đề phụ thuộc chính sách ⇒ cảnh báo, không bao giờ trả thuế suất / tài khoản.
// [2026-12-22 01:26 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-INIT — tra theo ý định, có từ chối an toàn
import { readJson, p, norm, tokens, isMain } from './lib.mjs';
import { canonicalText } from './repo-alias.mjs'; // [2026-12-27 10:38 PM Johnny Chu - Chu Hoàng Anh] OBM-G4

export const THRESHOLD = 3;

function scoreDoc(q, qt, phrases, words) {
  let s = 0; const hit = new Set();
  for (const k of phrases) {
    const nk = norm(k).trim();
    if (nk && new RegExp(`(^|[^a-z0-9])${nk.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`).test(q)) { s += 3 * Math.max(1, tokens(nk).length); hit.add(nk); }
  }
  const wt = new Set(words.flatMap((w) => tokens(w)));
  for (const t of new Set(qt)) if (wt.has(t)) s += 1;
  return { s, hit: [...hit] };
}

export function search(query, { catalog = readJson(p('catalog/catalog.json')), snap = readJson(p('catalog/upstream-snapshot.json'), { published_silks: [] }), limit = 5 } = {}) {
  const q = norm(canonicalText(query)); const qt = tokens(canonicalText(query)); // [2026-12-27 10:38 PM Johnny Chu - Chu Hoàng Anh] OBM-G4 — tra bằng open-backend hay open-silk ra cùng mục
  const topics = catalog.topics.map((t) => {
    const { s, hit } = scoreDoc(q, qt, [...t.keywords, t.vi, t.en], [t.vi, t.en, ...t.keywords]);
    return { code: t.code, vi: t.vi, en: t.en, status: t.status, p0: t.p0, policy_sensitive: t.policy_sensitive, silks: t.silks.map((x) => x.ref), score: s, matched: hit };
  }).filter((x) => x.score >= THRESHOLD).sort((a, b) => b.score - a.score || a.code.localeCompare(b.code)).slice(0, limit);
  const inTopics = new Set(topics.flatMap((t) => t.silks));
  const silks = (snap.published_silks || []).map((x) => {
    const { s, hit } = scoreDoc(q, qt, [...(x.keywords || []), x.title || ''], [x.title || '', x.intent || '', ...(x.keywords || [])]);
    return { ref: x.ref, title: x.title, verification: x.verification, url: x.url, score: s, matched: hit };
  }) // Silk chỉ hiện khi khớp một cụm từ (≥ 2 tiếng hoặc một từ khoá riêng ≥ 4 ký tự) hoặc thuộc chủ đề đã tìm thấy: tránh khớp lỏng một tiếng.
    .filter((x) => x.score >= THRESHOLD && (inTopics.has(x.ref) || x.matched.some((h) => tokens(h).length >= 2 || h.length >= 4))).sort((a, b) => b.score - a.score || a.ref.localeCompare(b.ref)).slice(0, limit);

  // [2026-12-24 02:30 PM Johnny Chu - Chu Hoàng Anh] EXP-LOOP — tra bài học đã nối Silk (theo mã L-…, Silk, test hay chữ mô tả lỗi): agent thấy lỗi đã gặp + test tính chất trước khi làm
  const failures = ((snap.experience && snap.experience.items) || []).map((x) => {
    const { s, hit } = scoreDoc(q, qt, [x.failure_ref, x.legacy_id || '', ...x.silks, ...x.property_refs], [x.summary || '', x.category || '', ...x.silks, ...x.tests.map((t) => t.split('/').pop())]);
    return { failure_ref: x.failure_ref, status: x.status, learning_state: x.learning_state, control_proof: x.control_proof, silks: x.silks, property_refs: x.property_refs, tests: x.tests, loop: x.loop, summary: x.summary, url: x.url, score: s, matched: hit };
  }).filter((x) => x.score >= THRESHOLD && (x.matched.length > 0 || x.score >= THRESHOLD + 2)).sort((a, b) => b.score - a.score || a.failure_ref.localeCompare(b.failure_ref)).slice(0, limit);

  const warnings = [];
  const top = topics[0];
  if (top?.policy_sensitive) warnings.push('POLICY: chủ đề phụ thuộc chính sách (thuế, chế độ kế toán, hiệu lực, chính sách nội bộ). Open BA không đặt thuế suất, tài khoản hay dung sai; hỏi người có thẩm quyền và đọc văn bản còn hiệu lực.');
  if (top && !top.silks.length) warnings.push('NO_SILK: chưa có Silk cho chủ đề này. Tri thức mới đi Native Intake ở repo nghiệp vụ: silk.mjs dupes "<ý định>" rồi REUSE / EVOLVE / CREATE / NO-OP.');
  if (top && top.silks.length && !silks.some((x) => top.silks.includes(x.ref))) warnings.push('UNPUBLISHED: có Silk ở repo nguồn nhưng chưa công bố kèm đồng ý; đọc tại repo nguồn, đừng chép chữ.');
  if (failures.some((f) => !f.loop.closed)) warnings.push('OPEN_FAILURE: có bài học chưa khép vòng (chưa sửa, chưa có test, hoặc chưa có đối chứng đỏ/xanh) — đọc dòng ở Failure Ledger trước khi làm; đừng coi là đã được bảo vệ.');
  if (silks.length) warnings.push('SOURCE: trạng thái kiểm chứng do repo nguồn khai, Open BA không chứng nhận. Kiểm phiên bản và chữ ký thư viện trước khi dựa vào.');
  return { query, status: topics.length || silks.length || failures.length ? 'FOUND' : 'NOT_FOUND', topics, silks, failures, warnings };
}

if (isMain(import.meta.url)) {
  const rest = process.argv.slice(2);
  const li = rest.indexOf('--limit'); const limit = li >= 0 ? Number(rest[li + 1]) : 5;
  const query = rest.filter((a, i) => !a.startsWith('--') && (li < 0 || i !== li + 1)).join(' ');
  if (!query) { console.error('cách dùng: npm run search -- "<ý định>"'); process.exit(2); }
  const r = search(query, { limit });
  if (rest.includes('--json')) { console.log(JSON.stringify(r, null, 2)); process.exit(r.status === 'FOUND' ? 0 : 3); }
  console.log(`${r.status}: "${query}"`);
  for (const t of r.topics) console.log(`  chủ đề ${t.code.padEnd(22)} ${t.vi} [${t.status}${t.p0 ? ', P0' : ''}${t.policy_sensitive ? ', ⚖' : ''}] điểm ${t.score}`);
  for (const s of r.silks) console.log(`  silk   ${s.ref} — ${s.title} (kiểm: ${s.verification ?? 'không rõ'})\n         ${s.url}`);
  for (const f of r.failures) console.log(`  lỗi   ${f.failure_ref} [${f.status}; học: ${f.learning_state}; đối chứng: ${f.control_proof}${f.loop.closed ? '; vòng khép kín' : ''}] → ${f.silks.join(', ')}${f.property_refs.length ? ` (property ${f.property_refs.join(', ')})` : ''}\n         test: ${f.tests.join(' · ') || '—'}`);
  for (const w of r.warnings) console.log(`  ! ${w}`);
  process.exit(r.status === 'FOUND' ? 0 : 3);
}
