// [2026-12-25 07:42 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES — bước 1: nguồn trang thật đạt; mỗi luật của hợp đồng chặn đúng ca sai của nó
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkSource, checkAll } from '../tools/pages.mjs';
import { p, readTsv } from '../tools/lib.mjs';

const topics = new Set(readTsv(p('catalog/domains.tsv')).map((r) => r.topic));
const real = () => JSON.parse(readFileSync(p('trang/multi.internal.json'), 'utf8'));
const errs = (mut) => { const s = real(); mut(s); return checkSource(s, { topics, file: 't' }); };
const has = (list, part) => assert.ok(list.some((e) => e.includes(part)), `cần lỗi chứa "${part}", có: ${JSON.stringify(list)}`);

test('trang: mọi nguồn trong trang/ đạt, tên tệp đúng chủ đề', () => {
  const { pages, errors } = checkAll();
  assert.deepEqual(errors, []);
  assert.ok(pages.includes('multi.internal'));
});

test('trang: chữ là dữ liệu — HTML, mã chạy, link ngoài sources đều bị chặn', () => {
  has(errs((s) => { s.summary = 'Xem <b>đây</b>'; }), 'summary: có HTML');
  has(errs((s) => { s.flow[0].action = 'bấm <img src=x onerror=alert(1)>'; }), 'flow[0].action: có HTML');
  has(errs((s) => { s.screens[1].blocks[0].items[0].label = 'javascript:alert(1)'; }), 'có HTML hoặc mã chạy');
  has(errs((s) => { s.next[0] = 'đọc tại https://example.com'; }), 'next[0]: có link');
  has(errs((s) => { s.sources[0].url = 'https://example.com/x'; }), 'sources[0].url: link GitHub ghim commit');
  has(errs((s) => { s.sources[0].url = 'https://github.com/hoanganh8389/open-ketoan/blob/main/docs/x.md'; }), 'ghim commit');
});

test('trang: không dữ liệu khách — số giống mã số thuế bị chặn, số tiền mẫu có dấu chấm thì không', () => {
  has(errs((s) => { s.title = 'Chi nhánh MST 0101234567'; }), 'giống mã số thuế');
  has(errs((s) => { s.title = 'Đơn vị 0101234567-001'; }), 'giống mã số thuế');
  assert.deepEqual(errs((s) => { s.title = 'Tiền 400.000.000 đồng'; }), []);
  has(errs((s) => { s.sample_data = false; }), 'sample_data');
});

test('trang: không ghi trạng thái tay — trạng thái suy từ bằng chứng', () => {
  has(errs((s) => { s.status = 'đã lên hệ thống'; }), 'status: không ghi trạng thái tay');
  has(errs((s) => { s.progress[0].status = 'xong'; }), 'progress[0].status: không ghi trạng thái tay');
  has(errs((s) => { s.progress[0].evidence = { silk: s.silks[0].ref, plan: true }; }), 'đúng một trong');
  has(errs((s) => { s.progress[0].evidence = {}; }), 'đúng một trong');
  has(errs((s) => { s.progress[0].evidence = { silk: 'hoanganh8389/open-ketoan:chua-khai' }; }), 'evidence.silk: Silk chưa khai');
  has(errs((s) => { s.progress[3].evidence = { code: 'hoanganh8389/open-ketoan:../../etc/passwd' }; }), 'evidence.code');
});

test('trang: màn "existing" phải có Silk làm bằng chứng; chỉ khối và ô cho phép', () => {
  has(errs((s) => { delete s.screens[0].evidence; }), 'màn "existing" phải trỏ một Silk');
  has(errs((s) => { s.screens[1].kind = 'live'; }), 'existing | proposed');
  has(errs((s) => { s.screens[1].blocks[0].type = 'iframe'; }), 'chỉ cho phép');
  has(errs((s) => { s.screens[1].blocks[1].rows[0].pop(); }), 'cần đúng 4 ô');
  has(errs((s) => { s.screens[1].blocks[1].rows[0][1] = { badge: 'Khớp', tone: 'red' }; }), 'tone');
  has(errs((s) => { s.screens[1].blocks[2].rows[0][2] = { button: 'Nhắn', href: 'x' }; }), 'khoá ô không cho phép');
});

test('trang: quy tắc trỏ đúng Silk đã khai; chủ đề có trong bản đồ; khoá lạ bị chặn', () => {
  has(errs((s) => { s.flow[0].rules = ['hoanganh8389/open-ketoan:khac#R01']; }), 'chưa khai ở `silks`');
  has(errs((s) => { s.flow[0].rules = ['R01']; }), 'dạng owner/repo:silk-id#R01');
  has(errs((s) => { s.ledgers[0].rows[0].rules = []; }), 'basis silk cần ít nhất một quy tắc');
  has(errs((s) => { s.ledgers[0].rows[0].basis = 'đoán'; }), 'basis');
  has(errs((s) => { s.topic = 'multi.khong-co'; }), 'topic: không có trong catalog');
  has(errs((s) => { s.html = '<p>'; }), 'html: khoá không có trong hợp đồng');
  has(errs((s) => { s.silks.push({ ...s.silks[0] }); }), 'trùng');
});
