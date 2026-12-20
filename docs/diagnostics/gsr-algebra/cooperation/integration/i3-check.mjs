// Rebuild the I3 measurements without running any new games. Run from repository root.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { continuityCohorts } from '../../../../../scripts/verify-sic-continuity.mjs';

const routing = process.argv.includes('--routing');
const suite = routing ? 'I3B' : 'I3';
const lab = import.meta.dirname,
  tmp = mkdtempSync(join(tmpdir(), 'gsa-i3-'));
const read = (path) => readFileSync(join(lab, path));
const json = (path) => JSON.parse(path.endsWith('.gz') ? gunzipSync(read(path)) : read(path));
try {
  const raw = join(tmp, 'raw'),
    out = join(tmp, 'rebuilt');
  execFileSync(process.execPath, [
    join(lab, 'i1-evidence.mjs'),
    'unpack',
    raw,
    join(lab, suite + '-native.br'),
  ]);
  execFileSync(process.execPath, [join(lab, routing ? 'i3b-review.mjs' : 'i3-review.mjs'), raw, out]);
  const report = json(suite + '-native.json');
  for (const ext of ['.json', '.csv', '-levels.csv']) {
    assert.equal(
      readFileSync(out + ext, 'utf8'),
      read(suite + '-native' + ext)
        .toString()
        .replaceAll('\r\n', '\n'),
      ext,
    );
  }
  if (routing) {
    const probe = join(tmp, 'local');
    const local = json('I3B-local.json');
    const root = (manifestFile) => join(raw, manifestFile.slice(0, -5));
    const match = readdirSync(raw, { recursive: true }).filter(
      (f) => f.endsWith('/' + local.code + '.active.json') || f.endsWith('\\' + local.code + '.active.json'),
    );
    assert.equal(match.length, 1);
    execFileSync(process.execPath, [
      join(lab, 'i1-evidence.mjs'),
      'unpack',
      probe,
      join(lab, 'I3B-local.br'),
    ]);
    execFileSync(process.execPath, [
      join(lab, 'i3b-local.mjs'),
      local.code,
      root(match[0]),
      probe,
      out + '.local',
    ]);
    assert.deepEqual(JSON.parse(readFileSync(out + '.local')), local);
    const target = out + '.stream.json';
    execFileSync(process.execPath, [join(lab, 'i3b-stream.mjs'), raw, target]);
    const stream = JSON.parse(readFileSync(target));
    assert.deepEqual(stream, json('I3B-stream.json'));
    execFileSync(process.execPath, [join(lab, 'i3b-forecast.mjs'), out + '.predictions']);
    assert.equal(
      readFileSync(out + '.predictions', 'utf8'),
      read('I3B-forecast.csv').toString().replaceAll('\r\n', '\n'),
    );
    assert.equal(stream.counts.actions, report.controls.active.actions);
    const pilot = new Set(json('I3B-pilot.json').reports.map((g) => g.code));
    const holdout = stream.reports.filter((g) => !pilot.has(g.code));
    assert.equal(pilot.size, 40);
    assert.equal(holdout.length, 97);
    console.log(
      '97 games after pilot',
      Object.fromEntries(
        ['conflicts', 'accepted', 'correct', 'controlCorrect'].map((k) => [
          k,
          holdout.reduce((s, g) => s + g[k], 0),
        ]),
      ),
    );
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
      [name, cohort, cap, end, file, report.summary.source],
    );
    assert.equal(m.runId, routing ? '50605263514' : '50585159430');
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
