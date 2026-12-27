// Bí danh repo cho Open BA: tên GitHub mới trỏ về khoá chuẩn đang dùng cho Silk ID, snapshot, thư viện.
// [2026-12-27 10:38 PM Johnny Chu - Chu Hoàng Anh] OBM-G4 — open-backend (tên mới của hoanganh8389/open-silk) và open-silk cùng ra một mục; không sinh
// ref / tệp thứ hai. Bảng ở config/repo-aliases.json cùng nội dung với bizcity-platform schema/repo-alias/repo-aliases.json (test so khi có bản sao Platform).
import { readFileSync } from 'node:fs';
import { p } from './lib.mjs';

export const REPO_ALIASES_FILE = p('config', 'repo-aliases.json');
const table = JSON.parse(readFileSync(REPO_ALIASES_FILE, 'utf8'));
if (table.schema_version !== 'bizcity_repo_aliases@1') throw new Error('config/repo-aliases.json: schema_version phải là bizcity_repo_aliases@1');

const BY_SLUG = new Map(Object.entries(table.aliases).map(([a, c]) => [a.toLowerCase(), c]));
const BY_NAME = new Map(Object.entries(table.aliases).filter(([a, c]) => a.split('/')[0].toLowerCase() === c.split('/')[0].toLowerCase()).map(([a, c]) => [a.split('/')[1].toLowerCase(), c.split('/')[1]]));

/** 'owner/tên' ⇒ 'owner/khoá-chuẩn'; không phải bí danh ⇒ nguyên. */
export const canonicalSlug = (slug) => (typeof slug === 'string' && slug ? BY_SLUG.get(slug.toLowerCase()) ?? slug : slug);
/** 'tên' hoặc 'owner/tên' ⇒ dạng chuẩn. */
export const canonicalName = (name) => (typeof name !== 'string' || !name ? name : name.includes('/') ? canonicalSlug(name) : BY_NAME.get(name.toLowerCase()) ?? name);
/** 'owner/repo:id' hoặc 'repo:id' ⇒ phần repo chuẩn, id giữ nguyên (cả hậu tố #R01). */
export function canonicalRef(ref) {
  if (typeof ref !== 'string') return ref;
  const i = ref.indexOf(':'); if (i <= 0) return ref;
  return `${canonicalName(ref.slice(0, i))}${ref.slice(i)}`;
}
/** Tên ngắn của các bí danh của một khoá chuẩn (để tìm thư mục checkout mang tên mới). */
export const aliasesOf = (name) => [...BY_NAME.entries()].filter(([, c]) => c.toLowerCase() === String(name).toLowerCase()).map(([a]) => a);
/** Câu tra: tên bí danh (đứng riêng) ⇒ tên chuẩn, để tra bằng tên nào cũng ra cùng mục. */
export function canonicalText(s) {
  let t = String(s ?? '');
  for (const [a, c] of BY_NAME) t = t.replace(new RegExp(`(^|[^a-z0-9-])${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![a-z0-9-])`, 'gi'), (_, pre) => `${pre}${c}`);
  return t;
}
