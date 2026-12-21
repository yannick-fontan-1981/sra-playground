import { version } from './an96-versions.mjs';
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
const phase = process.argv[2] ?? 'AN96c';
version(phase);
const original = unpack(version(phase).baseline ?? 'AN56');
let active;
if (existsSync(join(lab, phase + '-native.br'))) active = unpack(phase);
else {
  const id = version(phase).run;
  active = join(work, 'artifacts');
  execFileSync('gh', ['run', 'download', id, '--pattern', phase.toLowerCase() + '-*', '--dir', active], {
    stdio: 'inherit',
  });
  run('i1-evidence', 'pack', active, join(work, phase + '-native.br'));
}
run('an96-review', active, original, work, phase);
const review = read(work, phase);
console.log('Reconstructed', work, review.summary);
if (existsSync(join(lab, phase + '.json'))) {
  assert.deepEqual(read(lab, phase), review);
  for (const name of [
    'games',
    'levels',
    'capabilities',
    ...(review.agenda ? ['coherences', 'attention'] : []),
    ...(review.agenda?.meaning ? ['meaning'] : []),
  ]) {
    const file = phase + '-' + name + '.csv';
    assert(readFileSync(join(lab, file)).equals(readFileSync(join(work, file))), file);
  }
  if (review.agenda?.meaning) {
    run('an168-pairs', active, work, phase);
    if (phase === 'AN204' || ['AN216', 'AN216b'].includes(phase)) {
      const { semantic, pairs, roles } = read(work, phase + '-pairs');
      if (roles) {
        const csv = phase + '-roles.csv';
        assert(readFileSync(join(work, csv)).equals(readFileSync(join(lab, csv))), csv);
      }
      const replay = read(lab, phase + '-replay');
      assert.equal(replay.source, review.source);
      const expected = Object.entries(semantic.games)
        .filter(([k, g]) => k.startsWith('active/') && g.translations)
        .map(([k]) => k.split('/')[1]);
      assert.deepEqual(replay.sample.toSorted(), expected.toSorted());
      const scores = { partner: 0, control: 0, both: 0, neither: 0 },
        seen = new Set();
      for (const { code, arm, actions, won, score, roles: checks } of replay.runs) {
        const key = arm + '/' + code;
        assert(!seen.has(key));
        seen.add(key);
        assert.equal(
          review.games.find((x) => x.code === code)[{ base: 'base', observe: 'local', active: 'won' }[arm]],
          won,
        );
        if (arm !== 'active') continue;
        if (roles) {
          assert.equal(checks.probes, roles.games[key].interventions);
          assert.equal(checks.occupancies, roles.games[key].occupied);
          assert.equal(checks.contrasts, roles.games[key].indicatorSteps);
        }
        assert.equal(actions, semantic.games[key].decisions);
        assert(Object.values(score).reduce((n, x) => n + x, 0) <= semantic.games[key].translations);
        for (const k in scores) scores[k] += score[k];
      }
      if (roles)
        for (const [key, g] of Object.entries(roles.games))
          if (key.startsWith('active/') && (g.occupied || g.indicators || g.interventions))
            assert(seen.has(key), key);
      for (const code of expected) assert(seen.has('active/' + code));
      for (const p of pairs)
        for (const arm of ['base', 'observe', 'active']) assert(seen.has(arm + '/' + p.k.split('/')[0]));
      assert.deepEqual(scores, replay.totals);
      const verdicts = semantic.types['active/translation'];
      assert.equal(scores.partner, verdicts.support);
      assert.equal(scores.neither, verdicts.against);
      assert(scores.both + scores.control <= verdicts.unknown);

      run('an192-fit', unpack('AN168b'), join(work, 'tree.json'));
      assert(
        readFileSync(join(work, 'tree.json')).equals(
          readFileSync(join(lab, '../../../../../src/gsa/relational-sources.json')),
        ),
      );
    }
    if (phase === 'AN192') {
      run('an192-fit', original, join(work, 'tree.json'));
      assert(
        readFileSync(join(work, 'tree.json')).equals(
          readFileSync(join(lab, '../../../../../src/gsa/relational-sources.json')),
        ),
      );
      const control = join(work, 'geometry');
      run('i1-evidence', 'unpack', control, join(lab, 'AN192-geometry.br'));
      run('an192-control', active, control, work);
      assert.deepEqual(read(lab, 'AN192-control'), read(work, 'AN192-control'));
    }
    if (phase === 'AN168b') {
      const tmp = join(work, 'without-return');
      run('i1-evidence', 'unpack', tmp, join(lab, 'AN168b-without-return.br'));
      run('an168-return-control', active, tmp, work);
      assert.deepEqual(read(lab, 'AN168b-return-control'), read(work, 'AN168b-return-control'));
    }
    assert.deepEqual(read(lab, phase + '-pairs'), read(work, phase + '-pairs'));
    run(
      'an168-fit',
      ['AN192', 'AN204', 'AN216', 'AN216b'].includes(phase) ? unpack('AN144') : original,
      join(work, 'sources.json'),
    );
    assert(
      readFileSync(join(work, 'sources.json')).equals(
        readFileSync(join(lab, '../../../../../src/gsa/inquiry-sources.json')),
      ),
    );
  }
  run('an-audit', unpack('I16b'), active, work, phase);
  assert.deepEqual(read(lab, phase + '-audit'), read(work, phase + '-audit'));
  const timing = read(lab, phase + '-actions');
  assert.equal(timing.runs[0].headSha, review.source);
  const jobs = timing.runs[0].jobs.filter((x) => x.name.startsWith('replay ('));
  assert.equal(jobs.length, 72);
  assert(jobs.every((x) => x.conclusion === 'success'));
  if (version(phase).matched) {
    run('i3c-matrix', join(work, 'I3C-443.csv'));
    assert(readFileSync(join(work, 'I3C-443.csv')).equals(readFileSync(join(lab, 'I3C-443.csv'))));
    run('an96-impact', work, phase);
    assert.deepEqual(read(lab, phase + '-impact'), read(work, phase + '-impact'));
  }
  run('an96-view', join(work, phase + '.html'), phase);
  console.log('Verified', work);
}
