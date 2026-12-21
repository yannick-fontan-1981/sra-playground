// All four arms from the very same frozen pilot. No network access or game required.
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdtempSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';
const root = mkdtempSync(join(tmpdir(), 'an228-')),
  lab = import.meta.dirname;
const phase = process.argv.includes('--model') ? 'AN228c' : 'AN228b';
const delivery = JSON.parse(readFileSync(join(lab, phase + '-actions.json'), 'utf8'));
const { createHash } = await import('node:crypto');
assert.equal(
  delivery.receipts_sha256,
  createHash('sha256')
    .update(readFileSync(join(lab, phase + '-native.br')))
    .digest('hex'),
);
assert.equal(delivery.artifacts.length, 96);
assert.equal(delivery.batches.length, 97);
assert(delivery.batches.every((job) => job.conclusion === 'success'));
const run = (file, ...args) =>
  execFileSync(process.execPath, [join(lab, file + '.mjs'), ...args], { stdio: 'inherit' });
run('an217');
for (const archived of new Set([phase, 'AN228b', 'AN216b', 'AN204']))
  run('i1-evidence', 'unpack', join(root, archived), join(lab, archived + '-native.br'));
const raw = join(root, phase);
run('an96-review', raw, join(root, phase === 'AN228c' ? 'AN228b' : 'AN216b'), root, phase);
run('an228-audit', raw, join(root, 'AN204'), root, phase, join(root, 'AN228b'));
const outputs = readdirSync(root).filter((f) => /\.(csv|json)$/.test(f));
assert(outputs.includes(phase + '-ontology.json') && outputs.includes(phase + '-levels.csv'));
for (const f of outputs) {
  const read = (dir) => readFileSync(join(dir, f), 'utf8').replaceAll('\r\n', '\n');
  assert(read(lab) === read(root), f + ' mismatch');
}
const report = JSON.parse(readFileSync(join(root, phase + '.json'), 'utf8'));
assert.equal(report.source, delivery.source);
if (process.argv.includes('--replay')) {
  for (const code of new Set(delivery.replays.map((r) => r.code))) {
    const expected = delivery.replays.filter((r) => r.code === code);
    const lines = execFileSync(
      process.execPath,
      [join(lab, 'an-replay.mjs'), raw, code, phase, ...expected.map((r) => r.arm)],
      { encoding: 'utf8' },
    );
    assert.deepEqual(
      lines
        .trim()
        .split(/\r?\n/)
        .filter((l) => l.startsWith('{'))
        .map((l) => JSON.parse(l)),
      expected,
    );
  }
}
console.log('Reconstructed', outputs.length, 'outputs in', root);
