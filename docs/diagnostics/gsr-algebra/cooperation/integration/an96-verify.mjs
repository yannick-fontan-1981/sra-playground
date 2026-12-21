// Regenerate all claims from archived receipts, without loading a game or accessing the network.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const lab = import.meta.dirname,
  work = mkdtempSync(join(tmpdir(), 'an96-'));
const run = (name, ...args) =>
  execFileSync(process.execPath, [join(lab, name + '.mjs'), ...args], {
    stdio: ['ignore', 'pipe', 'inherit'],
  });
const read = (dir, name) => JSON.parse(readFileSync(join(dir, name + '.json')));
const unpack = (id) => {
  const dest = join(work, id);
  run('i1-evidence', 'unpack', dest, join(lab, id + '-native.br'));
  return dest;
};
const original = unpack('AN56');
let active;
if (existsSync(join(lab, 'AN96-native.br'))) active = unpack('AN96');
else {
  const id = '50796614949';
  active = join(work, 'artifacts');
  execFileSync('gh', ['run', 'download', id, '--pattern', 'an96-*', '--dir', active], { stdio: 'inherit' });
  run('i1-evidence', 'pack', active, join(work, 'AN96-native.br'));
}
run('an96-review', active, original, work);
const review = read(work, 'AN96');
console.log('Reconstructed', work, review.summary);
if (existsSync(join(lab, 'AN96.json'))) {
  assert.deepEqual(read(lab, 'AN96'), review);
  for (const name of ['games', 'levels', 'capabilities']) {
    const file = 'AN96-' + name + '.csv';
    assert(readFileSync(join(lab, file)).equals(readFileSync(join(work, file))), file);
  }
  run('an-audit', unpack('I16b'), active, work, 'AN96');
  assert.deepEqual(read(lab, 'AN96-audit'), read(work, 'AN96-audit'));
  const timing = read(lab, 'AN96-actions');
  assert.equal(timing.runs[0].headSha, review.source);
  const jobs = timing.runs[0].jobs.filter((x) => x.name.startsWith('replay ('));
  assert.equal(jobs.length, 72);
  assert(jobs.every((x) => x.conclusion === 'success'));
  run('an96-view', join(work, 'AN96.html'));
  console.log('Verified', work);
}
