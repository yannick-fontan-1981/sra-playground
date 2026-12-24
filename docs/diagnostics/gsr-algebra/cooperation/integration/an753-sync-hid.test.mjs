import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { path, panel } from './an752-audit.mjs';
const name = 'AN753-SYNC-HID13';
const report = JSON.parse(readFileSync(path(name + '.json')));
test('HID-13 and AN753 share 138 native openings and retain both sets of completions', () => {
  // Rebuild both outputs from the archived arms and the independent replay.
  execFileSync(process.execPath, [path('an753-sync-hid.mjs')]);
  const { comparison: c, totals: t, interactions: i } = report;
  assert.equal(report.archiveGames + report.addedControls.length, panel.length);
  for (const arm of Object.values(t)) assert.equal(arm.games, panel.length);
  assert.equal(report.recordsReplayed, t.joint.steps);
  assert.deepEqual(
    Object.values(t).map((v) => [v.complete, v.levels]),
    [
      [20, 195],
      [30, 236],
      [30, 259],
      [40, 300],
    ],
  );
  assert.deepEqual(new Set(c.combined.gained), new Set([...c.hid.gained, ...c.composition.gained]));
  for (const comparison of [...Object.values(c), report.previousJoint]) {
    assert.deepEqual(comparison.regressions, []);
    assert.deepEqual(comparison.lost, []);
  }
  for (const key of [
    'aboveBest',
    'belowBest',
    'additionalWins',
    'effectOnCompletion',
    'effectOnLevels',
    'commonGain',
  ])
    assert.deepEqual(i[key], []);
  assert.equal(report.previousJoint.net, 4);
  assert.equal(report.previousJoint.moreLevels, 29);
  assert.equal(report.previousJoint.sameTrajectories, 133);
});
test('Shared successes isolate costs, while the same visual skill can help and interfere', () => {
  const { interactions: i, matchedWins, withdrawals } = report;
  assert.deepEqual(matchedWins.hid, { levels: 259, before: 6757, after: 6619, faster: 10, slower: 2 });
  assert.deepEqual(i.mixed, ['HDL2']);
  assert.deepEqual(i.effectOnActions, i.mixed);
  const penalty = withdrawals.find((t) => t.stepsWith > t.stepsWithout);
  assert.equal(penalty.code, i.mixed[0]);
  assert.equal(penalty.wonWith, penalty.wonWithout);
  assert.equal(penalty.view, penalty.refuted);
  assert.equal(penalty.stepsWith - penalty.stepsWithout, 3);
  assert.equal(penalty.rejoin.after - penalty.rejoin.before, 3);
  assert.equal(penalty.suffix + penalty.prefix, penalty.stepsWithout);
  assert.equal(penalty.stepsWith - penalty.suffix + 1, penalty.rejoin.after);
  assert.equal(penalty.stepsWithout - penalty.suffix + 1, penalty.rejoin.before);
  const gain = withdrawals.find((t) => t.wonWith > t.wonWithout);
  assert.equal(gain.code, 'REWI');
  assert.equal(gain.wonWith - gain.wonWithout, 4);
});

test('A skill learns from the base pilot even with HID-13 role revision disabled', () => {
  execFileSync(process.execPath, [path('an753-handoff.mjs')]);
  const { cohort, changes, records } = JSON.parse(readFileSync(path(name + '-feedback.json')));
  assert.deepEqual(cohort, report.interactions.usedComposition);
  assert.equal(records.length, 15);
  assert.deepEqual(changes, [
    { code: 'PORT', prefix: 16, contacts: [5, 8], withFeedback: 6, without: 3, proposals: 94 },
  ]);
});
