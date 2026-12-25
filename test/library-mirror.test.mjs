// [2026-12-25 08:21 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-CUTOVER C3 — diff của bộ chiếu: thêm / đổi / thừa, bỏ qua manifest.json
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { diff, localFiles } from '../tools/library-mirror.mjs';

test('library-mirror: diff thấy tệp thêm, đổi, thừa; manifest.json không tính', () => {
  const root = mkdtempSync(join(tmpdir(), 'oba-mirror-'));
  try {
    mkdirSync(join(root, 'library/_silk'), { recursive: true });
    writeFileSync(join(root, 'library/manifest.json'), '{}');
    writeFileSync(join(root, 'library/index.json'), 'cu');
    writeFileSync(join(root, 'library/thua.json'), 'x');
    writeFileSync(join(root, 'library/_silk/a.json'), 'giu');
    mkdirSync(join(root, 'library/_ba'), { recursive: true }); // [2026-12-25 08:33 PM Johnny Chu - Chu Hoàng Anh] OPEN-BA-PAGES 2b — library/_ba/ của open-ba: không tính là thừa
    writeFileSync(join(root, 'library/_ba/index.json'), '{}');
    assert.deepEqual(localFiles(root), ['library/_silk/a.json', 'library/index.json', 'library/thua.json']);
    const want = new Map([['library/index.json', Buffer.from('moi')], ['library/_silk/a.json', Buffer.from('giu')], ['library/_silk/b.json', Buffer.from('b')]]);
    assert.deepEqual(diff(want, root), { add: ['library/_silk/b.json'], change: ['library/index.json'], remove: ['library/thua.json'] });
  } finally { rmSync(root, { recursive: true, force: true }); }
});
