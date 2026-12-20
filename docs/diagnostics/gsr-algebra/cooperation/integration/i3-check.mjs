// Rebuild the I3 measurements without running any new games. Run from repository root.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { continuityCohorts } from '../../../../../scripts/verify-sic-continuity.mjs';

const lab = import.meta.dirname,
  tmp = mkdtempSync(join(tmpdir(), 'gsa-i3-'));
const read = (path) => readFileSync(join(lab, path));
const json = (path) => JSON.parse(path.endsWith('.gz') ? gunzipSync(read(path)) : read(path));
try {
  const raw = join(tmp, 'raw'),
    out = join(tmp, 'rebuilt');
  execFileSync(process.execPath, [join(lab, 'i1-evidence.mjs'), 'unpack', raw, join(lab, 'I3-native.br')]);
  execFileSync(process.execPath, [join(lab, 'i3-review.mjs'), raw, out]);
  const report = json('I3-native.json');
  for (const ext of ['.json', '.csv', '-levels.csv']) {
    assert.equal(
      readFileSync(out + ext, 'utf8'),
      read('I3-native' + ext)
        .toString()
        .replaceAll('\r\n', '\n'),
      ext,
    );
  }
  const receipts = json('I3-continuity.json.gz');
  const manifest = json('I3-continuity.json');
  const cohorts = continuityCohorts();
  assert.equal(manifest.length, cohorts.length);
  const files = cohorts.map(({ name, cohort, cap, end }, i) => {
    const m = manifest[i],
      file = name + '.jsonl';
    assert.deepEqual(
      [m.name, m.cohort, m.cap, m.end, m.file, m.sha],
      [name, cohort, cap, end, file, report.summary.source],
    );
    assert.equal(m.runId, '50585159430');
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
    assert(Object.values(g.contrasts).every((c) => c.identical));
    if (code === 'SS09') assert.equal(g.active.trace, ss09.trace);
  }
  execFileSync(process.execPath, ['scripts/verify-sic-continuity.mjs', ...files], {
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  console.log({ cohorts: files.length, actorSS09: [ss09.levels, ss09.target], ...report.summary });
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
