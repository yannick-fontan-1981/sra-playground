// Rebuild the I4–I8 measurements without running any new games. Run from repository root.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { continuityCohorts } from '../../../../../scripts/verify-sic-continuity.mjs';

const suite = 'I3C';
const lab = import.meta.dirname,
  tmp = mkdtempSync(join(tmpdir(), 'gsa-i8-'));
const read = (path) => readFileSync(join(lab, path));
const json = (path) => JSON.parse(path.endsWith('.gz') ? gunzipSync(read(path)) : read(path));
const run = (file, ...args) =>
  execFileSync(process.execPath, [join(lab, file + '.mjs'), ...args], { windowsHide: true });
const unpack = (name) => {
  const dir = join(tmp, name);
  run('i1-evidence', 'unpack', dir, join(lab, name + '.br'));
  return dir;
};
function check(name) {
  const data = readFileSync(join(tmp, name), 'utf8');
  assert(data === read(name).toString().replaceAll('\r\n', '\n'), name + ' differs');
}
try {
  const report = json('I8.json');
  const primary = unpack('I8-primary'),
    relay = unpack('I8-relay');
  run('i8-review', primary, relay, join(tmp, 'I8'));
  for (const suffix of ['.json', '.csv', '-levels.csv', '-alternatives.csv']) check('I8' + suffix);
  for (const [file, input, output] of [
    ['i4-memory', unpack('I3B-native'), 'I4-memory.json'],
    ['i5-transfer', primary, 'I5-transfer.json'],
    ['i6-review', primary, 'I6-principles.json'],
    ['i3c-matrix', null, 'I3C-443.csv'],
  ]) {
    run(file, ...(input ? [input] : []), join(tmp, output));
    check(output);
    console.log('verified', output);
  }
  const receipts = json(suite + '-continuity.json.gz');
  const manifest = json(suite + '-continuity.json');
  const cohorts = continuityCohorts();
  assert.equal(manifest.length, cohorts.length);
  const files = cohorts.map(({ name, cohort, cap, end }, i) => {
    const m = manifest[i],
      file = name + '.jsonl';
    assert.deepEqual(
      [m.name, m.cohort, m.cap, m.end, m.file, m.sha],
      [name, cohort, cap, end, file, report.source],
    );
    assert.equal(m.runId, '50630210989');
    const body = receipts[file];
    assert.equal(createHash('sha256').update(body).digest('hex'), m.sha256);
    const path = join(tmp, file);
    writeFileSync(path, body);
    return path;
  });
  const ss09 = JSON.parse(receipts['SS09-actor.jsonl']);
  const reference = json('I1-native.json.gz').games.find((g) => g.code === 'SS09').meter;
  assert.equal(ss09.trace, reference.trace);
  assert.equal(report.games.find((g) => g.code === 'SS09').active.trace, ss09.trace);
  execFileSync(process.execPath, ['scripts/verify-sic-continuity.mjs', ...files], {
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  console.log({ cohorts: files.length, actorSS09: [ss09.levels, ss09.target], ...report.summary });
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
