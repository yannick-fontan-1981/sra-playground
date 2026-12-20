// Rebuild the I2 measurements without running any new games. Run from repository root.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { continuityCohorts } from '../../../../../scripts/verify-sic-continuity.mjs';
import { review } from './i2-review.mjs';

const lab = import.meta.dirname,
  tmp = mkdtempSync(join(tmpdir(), 'gsa-i2-'));
const read = (path) => readFileSync(join(lab, path));
const json = (path) => JSON.parse(path.endsWith('.gz') ? gunzipSync(read(path)) : read(path));
try {
  const raw = join(tmp, 'raw'),
    out = join(tmp, 'rebuilt');
  execFileSync(process.execPath, [join(lab, 'i1-evidence.mjs'), 'unpack', raw, join(lab, 'I2-native.br')]);
  const report = review(raw, out);
  for (const ext of ['.json', '.csv', '-levels.csv']) {
    assert.equal(
      readFileSync(out + ext, 'utf8'),
      read('I2-native' + ext)
        .toString()
        .replaceAll('\r\n', '\n'),
      ext,
    );
  }
  const trials = JSON.parse(gunzipSync(readFileSync(out + '.json.gz')));
  const receipts = json('I2-continuity.json.gz');
  const manifest = json('I2-continuity.json');
  const cohorts = continuityCohorts();
  assert.equal(manifest.length, cohorts.length);
  const files = cohorts.map(({ name, cohort, cap, end }, i) => {
    const m = manifest[i],
      file = name + '.jsonl';
    assert.deepEqual(
      [m.name, m.cohort, m.cap, m.end, m.file, m.sha],
      [name, cohort, cap, end, file, report.source],
    );
    assert(m.runId === '50573957433' || (m.runId === '50574485101' && name === 'context-roles'));
    const body = receipts[file];
    assert.equal(createHash('sha256').update(body).digest('hex'), m.sha256);
    const path = join(tmp, file);
    writeFileSync(path, body);
    return path;
  });
  const ss09 = JSON.parse(receipts['SS09-actor.jsonl']);
  const reference = json('I1-native.json.gz').games.find((g) => g.code === 'SS09').meter;
  assert.equal(ss09.trace, reference.trace);
  for (const code of ['SS09', 'SK48']) {
    const g = report.games.find((g) => g.code === code);
    assert(g.contrast.identical && g.direct.identical && g.control.identical);
    if (code === 'SS09') assert.equal(g.active.trace, ss09.trace);
  }
  execFileSync(process.execPath, ['scripts/verify-sic-continuity.mjs', ...files], {
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  console.log({
    cohorts: files.length,
    actorSS09: [ss09.levels, ss09.target],
    pending: trials.filter((t) => t.active.pending).map((t) => t.code),
  });
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
