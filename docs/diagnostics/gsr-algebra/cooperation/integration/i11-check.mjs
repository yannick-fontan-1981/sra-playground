// Rebuild I9, I11 or I12 from compressed public receipts without running any new games. Run from repository root.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { continuityCohorts, checkRun } from '../../../../../scripts/verify-sic-continuity.mjs';

const suite = process.argv[2];
assert(['I9', 'I11', 'I12'].includes(suite));
const strict = suite === 'I11';
const lab = import.meta.dirname,
  tmp = mkdtempSync(join(tmpdir(), 'gsa-goal-'));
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
function verify() {
  try {
    const report = json(suite + '.json');
    const timing = json(suite + '-actions.json');
    const training = join(tmp, 'I9-training.json');
    const model = join(tmp, 'memory.json');
    run('i9-train', unpack('I8-primary'), model, training);
    check('I9-training.json');
    assert(
      readFileSync(model, 'utf8') ===
        readFileSync('src/sic/gsa-goal-memory.json', 'utf8').replaceAll('\r\n', '\n'),
    );
    const input = unpack(suite + '-native');
    for (const sub of strict ? ['', '-recent'] : ['']) {
      const stem = suite + sub;
      const flags = strict ? [sub ? '--recent' : '--strict'] : suite === 'I12' ? ['--prepared'] : [];
      run('i9-review', input, join(tmp, stem), report.source, ...flags);
      for (const suffix of ['.json', '.csv', '-levels.csv', '-votes.csv']) check(stem + suffix);
    }
    const name = suite === 'I9' ? 'I10-pairs' : suite + '-pairs';
    run('i10-pairs', join(tmp, suite + '.json'), join(tmp, name));
    check(name + '.csv');
    check(name + '.json');
    assert(timing.runs.length === (strict ? 1 : 2) && timing.runs.every((x) => x.headSha === report.source));
    if (strict) {
      console.log(report.summary);
      return;
    }
    const control = timing.runs.find((x) => x.name === 'SIC continuity');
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
      assert.equal(m.runId, String(control.id));
      const body = receipts[file];
      assert.equal(createHash('sha256').update(body).digest('hex'), m.sha256);
      const path = join(tmp, file);
      writeFileSync(path, body);
      return path;
    });
    const ss09 = JSON.parse(receipts['SS09-actor.jsonl']);
    const reference = json('I1-native.json.gz').games.find((g) => g.code === 'SS09').meter;
    console.log({ identicalToI1: ss09.trace === reference.trace });
    console.log({ sameActorTrace: report.games.find((g) => g.code === 'SS09').active.trace === ss09.trace });
    if (suite === 'I9') {
      const failures = [];
      for (const m of manifest)
        for (const line of receipts[m.file].trim().split('\n')) {
          const row = JSON.parse(line);
          try {
            checkRun(row);
          } catch (error) {
            assert(m.origin.includes('failed job'));
            assert.match(error.message, /lost (its executed native|acquired-control) continuity/);
            failures.push(row.code);
          }
        }
      assert.deepEqual(failures.sort(), ['DC22', 'SK48']);
      console.log('Reproduced regressions in I9', failures);
      return;
    }
    execFileSync(process.execPath, ['scripts/verify-sic-continuity.mjs', ...files], {
      stdio: ['ignore', 'ignore', 'inherit'],
    });
    console.log({ cohorts: files.length, actorSS09: [ss09.levels, ss09.target], ...report.summary });
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}
verify();
