import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const local = (s) => fileURLToPath(new URL(s, import.meta.url));
const capture = process.argv[2] === '--capture';
const root = process.argv[3] ?? local('../rs05v/');
const fixtures = capture ? [] : JSON.parse(readFileSync(local('baseline.json')));
const rows = [];
for (const code of ['SS13', 'SS15']) {
  for (const mode of [
    'complete',
    'cut',
    'hide',
    'flip',
    'straight',
    ...(code === 'SS15' ? ['NoCargoTransfer'] : []),
  ]) {
    const args = [local('capture.mjs'), root, code, mode];
    const sample = JSON.parse(
      execFileSync(process.execPath, args, {
        env: { ...process.env, RS_REUSE: 'complete' },
        encoding: 'utf8',
      }),
    );
    assert.equal(sample.policy, 'complete');
    if (!capture) assert.deepEqual(sample, fixtures[rows.length]);
    rows.push(sample);
  }
}
if (!capture) assert.equal(rows.length, fixtures.length);
console.log(capture ? JSON.stringify(rows, null, 2) : rows.length + ' identical traces');
