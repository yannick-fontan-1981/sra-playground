import test from 'node:test';
import assert from 'node:assert/strict';
import { componentTrial } from '../src/gsa/component-trial.ts';
import { componentSchedule } from '../src/gsa/component-schedule.ts';
import { finish } from '../src/gsa/search-coordinator.ts';
import { transportGraph } from '../src/gsa/push-portfolio.ts';
import { board } from '../src/games/pico/board.ts';

test('Choice of local plan is committed after its first step and free resources can be restored', () => {
  const work = ['open', 'load', 'switch', 'release', 'close'];
  const result = componentSchedule(
    0,
    [
      [
        ['load', 'reject'],
        ['load', 'release'],
      ],
      [['switch']],
    ],
    {
      key: String,
      solved: (s) => s === 5,
      apply: (s, a) => (work[s] === a ? s + 1 : undefined),
      free: () => ['open', 'close'],
    },
    30,
  );
  assert.deepEqual(result.actions, work);
});
test('A blocked local operation names its conflicting component', () => {
  const r = componentSchedule(
    0,
    [[['write']], []],
    { key: String, solved: () => false, apply: () => undefined, free: () => [], blocker: () => 1 },
    10,
  );
  assert.deepEqual(r.conflict, [0, 1]);
});
for (const size of [5, 19])
  test('Independent cargo tracks of length ' + size + ' replay with a single operator', () => {
    const track = '  $' + ' '.repeat(size) + '. #';
    const border = '#'.repeat(track.length + 2);
    const b = board([border, '#@' + track, '# ' + border.slice(2), '# ' + track, border].join('\n'));
    const trial = finish(componentTrial(b)(b.start, undefined, 10000, { bytes: 32 * 1024 * 1024, mail: [] }));
    assert.equal(trial.status, 'solved');
    assert.ok(trial.expanded <= 10000);
    let state = b.start;
    const graph = transportGraph(b);
    for (const push of trial.actions)
      state = [...graph.edges(state, false)].find(([a]) => a.from === push.from && a.delta === push.delta)[1];
    assert.ok(b.solved(state));
  });
