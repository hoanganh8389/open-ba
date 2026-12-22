// Phần dùng chung của công cụ Open BA. Chỉ thư viện chuẩn Node (>= 22), không gọi mạng.
// [2026-12-22 01:26 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-INIT — khởi tạo công cụ Open BA
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const p = (...a) => join(ROOT, ...a);

/** Bỏ dấu tiếng Việt, chữ thường; "đ" → "d". Cùng ý với cách `silk.mjs find` của Platform so không dấu. */
export const norm = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase();

const STOP = new Set('va cua cho the la co khong nhu theo mot cac nhung de trong voi khi nao gi sao lam toi minh ban hay duoc bi tai tu ra vao den a an of for and to in on is are how what with by or'.split(' '));
export const tokens = (s) => norm(s).split(/[^a-z0-9]+/).filter((t) => t && !STOP.has(t));

/** TSV có dòng đầu là tên cột. Dòng trống bỏ qua. */
export function readTsv(file) {
  const lines = readFileSync(file, 'utf8').replace(/\r/g, '').split('\n').filter((l) => l.trim());
  const head = lines.shift().split('\t');
  return lines.map((l, i) => {
    const cells = l.split('\t');
    const row = Object.fromEntries(head.map((h, j) => [h, (cells[j] ?? '').trim()]));
    row._line = i + 2;
    return row;
  });
}

export const readJson = (file, fallback = null) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : fallback);

/** Đầu YAML tối giản của playbook: chỉ `khoá: giá trị` một dòng; giá trị `null` / rỗng ⇒ null. */
export function frontMatter(text) {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(text.replace(/\r/g, ''));
  if (!m) return null;
  const out = {};
  for (const line of m[1].split('\n')) {
    const k = /^([a-z_]+):\s*(.*)$/.exec(line);
    if (k) out[k[1]] = k[2] === '' || k[2] === 'null' ? null : k[2];
  }
  return out;
}

export function playbooks() {
  const dir = p('playbooks');
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'README.md').sort().map((f) => {
    const text = readFileSync(join(dir, f), 'utf8');
    return { file: `playbooks/${f}`, meta: frontMatter(text), title: (/^# (.+)$/m.exec(text) || [])[1] || f };
  });
}

/** Thay khối giữa hai marker `<!-- name:start -->` … `<!-- name:end -->`; không có marker ⇒ giữ nguyên. */
export function replaceBlock(text, name, body) {
  const a = `<!-- ${name}:start -->`; const b = `<!-- ${name}:end -->`;
  const i = text.indexOf(a); const j = text.indexOf(b);
  if (i < 0 || j < i) return text;
  return text.slice(0, i + a.length) + '\n' + body.trim() + '\n' + text.slice(j);
}

export const today = (tz = 'Asia/Ho_Chi_Minh') => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
export const pct = (num, den) => (den ? Math.round((num / den) * 1000) / 10 : null);

/** Tệp đang chạy trực tiếp bằng `node <tệp>` (không phải bị import). */
export const isMain = (url) => Boolean(process.argv[1]) && url === pathToFileURL(process.argv[1]).href;
