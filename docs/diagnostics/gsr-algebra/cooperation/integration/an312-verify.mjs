// Read-only qualification. Each stage checks the published receipts and the
// following stage consumes exactly those receipts. Node 24, repository root.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const url = (n) => new URL(n, import.meta.url);
for (const [n, h] of Object.entries(JSON.parse(readFileSync(url('AN312-receipts.json'), 'utf8'))))
  assert.equal(
    createHash('sha256')
      .update(readFileSync(url(n)))
      .digest('hex'),
    h,
    n,
  );
for (const stage of ['an217', 'an292', 'an294', 'an297', 'an303', 'an306', 'an309', 'an312', 'an312-extra']) {
  console.log('Checking', stage);
  execFileSync(process.execPath, [fileURLToPath(url(stage + '.mjs'))], { stdio: 'inherit' });
}
console.log('All stages verified');
