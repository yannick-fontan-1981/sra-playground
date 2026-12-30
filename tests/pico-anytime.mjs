import test from 'node:test';
import assert from 'node:assert/strict';
import { anytimeTrial } from '../src/gsa/anytime-trial.ts';
import { featureCells } from '../src/gsa/feature-cells.ts';
import { finish } from '../src/gsa/search-coordinator.ts';
import { evacuationPlan, anytimePacking } from '../src/gsa/packing-trial.ts';
import { board } from '../src/games/pico/board.ts';
import { transportGraph } from '../src/gsa/push-portfolio.ts';

test('A completed plan restarts with only the remaining expansions, releasing the provisional queue', () => {
  const log = [];
  const run = anytimeTrial(
    function* (start, target, cap, bytes) {
      assert.deepEqual([cap, bytes], [4, 20]);
      yield 1;
      return { expanded: 3, plan: 'new' };
    },
    (plan) =>
      function* (start, target, cap, lease) {
        log.push([plan, cap, lease.bytes]);
        if (!plan)
          try {
            yield { expanded: 2, stored: 20, request: 60, witnesses: [] };
          } finally {
            log.push('released');
          }
        return { status: 'solved', expanded: 3, actions: [plan] };
      },
    { initial: 1 },
  );
  const it = run(0, undefined, 20, { bytes: 100, mail: [] });
  assert.deepEqual(it.next().value, { expanded: 3, stored: 40, request: 80, witnesses: [] });
  assert.deepEqual(finish(it), { status: 'solved', expanded: 8, actions: ['new'] });
  assert.deepEqual(log, [[undefined, 16, 80], 'released', ['new', 15, 100]]);
});
test('An incomplete plan keeps the provisional frontier alive', () => {
  let calls = 0;
  const run = anytimeTrial(
    function* () {
      yield 1;
      return { expanded: 2 };
    },
    () =>
      function* () {
        calls++;
        yield { expanded: 1, stored: 0, request: 4, witnesses: [] };
        return { status: 'solved', expanded: 2, actions: ['original'] };
      },
    { initial: 1 },
  );
  assert.deepEqual(finish(run(0, undefined, 20, { bytes: 100, mail: [] })), {
    status: 'solved',
    expanded: 4,
    actions: ['original'],
  });
  assert.equal(calls, 1);
});
test('New feature cells go first on the diversity turn without losing older work', () => {
  const queue = featureCells(true);
  queue.push('low', 0, 'a', 1);
  queue.push('old', 1, 'a', 2);
  queue.push('new', 2, 'b', 1);
  assert.deepEqual([queue.pop(), queue.pop(), queue.pop(), queue.pop()], ['low', 'new', 'old', undefined]);
});
test('Sink deletions remain planning advice, playback contains only legal transfers', () => {
  const b = board('#########\n#   .   #\n#  $  $ #\n# @   . #\n#       #\n#########');
  for (const parkMode of [0, 1, 2, 3]) {
    const plan = evacuationPlan(b, b.start, 512, {
      noGate: true,
      weighted: true,
      newCell: true,
      parkMode,
      bestPast: true,
      multiSink: true,
      parkAdvisor: true,
    });
    assert.ok(plan.complete);
    assert.deepEqual(new Set(plan.order), new Set(b.goals));
  }
  const result = finish(anytimePacking(b)(b.start, undefined, 3000, { bytes: 16 * 1024 * 1024, mail: [] }));
  assert.equal(result.status, 'solved');
  let state = b.start;
  const graph = transportGraph(b);
  for (const p of result.actions)
    state = [...graph.edges(state, false)].find(([a]) => a.from === p.from && a.delta === p.delta)[1];
  assert.ok(b.solved(state));
});
