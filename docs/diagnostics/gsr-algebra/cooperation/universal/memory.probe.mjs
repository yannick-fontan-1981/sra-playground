import assert from 'node:assert/strict';
import { extreme, countMatching, difference, intersection } from '../../../../../src/logos-engine/kernel.ts';
import { ratio } from '../../../../../src/sic/algebra/exact.ts';
import { ancestry, convert } from '../../../../../src/sic/algebra/parts.ts';
import { episodes } from '../../../../../src/sic/algebra/episodes.ts';
import { monitor, relativeTime, due } from '../../../../../src/sic/algebra/timeline.ts';
import { worlds } from '../../../../../src/sic/algebra/causal-model.ts';
import { compose, reviewStep } from '../../../../../src/sic/algebra/transitions.ts';
export function run(probe) {
  probe(
    'A08 G01 G03 C06 C07',
    'Keep measurement units, ties and the identity of tracked parts through a split, loss and merge',
    () => {
      const pitch = { source: 'calibration', factor: ratio(1n, 3n), from: 'px', to: 'cell' };
      const cells = convert({ value: ratio(12n), unit: 'px' }, pitch);
      assert.deepEqual(cells.value, ratio(4n));
      assert.equal(convert({ value: ratio(1n), unit: 'piece' }, pitch), undefined);
      const grouped = [
        { name: 'A', cells: 2 },
        { name: 'B', cells: 1 },
        { name: 'C', cells: 2 },
      ];
      assert.equal(countMatching(grouped, [['cells', 2]]), 2);
      assert.deepEqual(
        extreme(grouped, 'cells', true).map((t) => t.name),
        ['A', 'C'],
      );
      const [a, c] = [grouped[0], grouped[2]];
      assert.deepEqual(intersection(a, c), { cells: 2 });
      assert.deepEqual(difference(a, c), { name: 'C' });
      const before = new Map([
        ['lion', [1, 2, 3]],
        ['owl', [4]],
        ['bear', [5, 6]],
      ]);
      const after = new Map([
        ['ant', [1]],
        ['wolf', [2, 3, 4]],
        ['bee', [5, 7]],
      ]);
      const changes = ancestry(before, after);
      assert.deepEqual(changes.edges.get('lion').get('wolf'), [2, 3]);
      assert.equal(changes.parents.get('wolf').size, 2);
      assert.deepEqual([...changes.continuation], [['bear', 'bee']]);
      assert.deepEqual(changes.lost, [6]);
      assert.deepEqual(changes.born, [7]);
      assert.equal(
        ancestry(
          before,
          new Map([
            ['a', [5]],
            ['b', [5]],
          ]),
        ),
        undefined,
      );
      return { split: [...changes.edges.get('lion')], retained: [...changes.continuation] };
    },
  );
  probe(
    'D06 D08 D09 D10 I01 I05',
    'Re-index an old event under a new concept and recall the last applicable intervention before the first opening',
    () => {
      const scope = 'room';
      const trace = [
        ['push', 1, false],
        ['touch', 2, false],
        ['touch', 1, false],
        ['view', 2, false],
        ['view', 1, true],
        ['touch', 1, true],
      ].map(([command, channel, open], i) => ({
        source: 'e' + i,
        scope,
        revision: i + 1,
        role: 'panel',
        command,
        before: { channel, open },
        outcome: i === 4 ? 'new' : 'unchanged',
      }));
      const lookup = episodes(trace);
      const intent = [{ id: 'go', since: 0, test: { open: true } }];
      assert.deepEqual(due(lookup, scope, 4, intent), []);
      assert.deepEqual(due(lookup, scope, 5, intent), [{ id: 'go', source: 'e4' }]);
      const first = lookup({ scope, asOf: 6, before: { open: true } }).trials[0];
      const recoded = episodes(
        trace.map((t) => ({
          ...t,
          before: { ...t.before, linked: first.before.channel === t.before.channel },
        })),
      );
      const q = { scope, asOf: first.revision - 1, command: 'touch', before: { linked: true } };
      const recent = recoded(q);
      assert.equal(recent.trials.at(-1).source, 'e2');
      assert.equal(lookup(q).trials.length, 0);
      assert.ok(recent.examined < q.asOf);
      assert.equal(recoded({ ...q, before: { linked: false } }).trials[0].source, 'e1');
      assert.equal(recoded({ ...q, asOf: 6 }).trials.at(-1).source, 'e5');
      return { predecessor: 'e2', candidateDelay: first.revision - recent.trials.at(-1).revision };
    },
  );
  probe(
    'I04 I09 P08',
    'Distinguish all thirteen ordered interval relations and incomplete temporal obligations',
    () => {
      const intervals = [];
      for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) intervals.push([i, j]);
      assert.equal(new Set(intervals.flatMap((a) => intervals.map((b) => relativeTime(a, b)))).size, 13);
      assert.equal(relativeTime([2, 4], [1, 5]), 'during');
      assert.equal(relativeTime([1, 5], [4, 6]), 'overlaps');
      assert.equal(relativeTime([0, 2], [2, 3]), 'meets');
      const goal = { kind: 'until', test: { safe: true }, end: { home: true } };
      const a = { safe: true, home: false },
        b = { safe: false, home: true };
      assert.equal(monitor([a, a], goal, false), null);
      assert.equal(monitor([a, a], goal, true), false);
      assert.equal(monitor([a, {}, b], goal, true), null);
      assert.equal(monitor([a, { safe: false, home: false }, b], goal, true), false);
      assert.equal(monitor([a, b], goal, true), true);
      assert.equal(monitor([a, b], { kind: 'always', test: goal.test }, true), false);
      assert.equal(monitor([a, b], { kind: 'eventually', test: goal.end }, false), true);
      return 13;
    },
  );
  probe(
    'J05 J06 J08 L03 L06 Z11',
    'Distinguish seeing an indicator from forcing it, abduce a hidden cause and propagate a downstream intervention',
    () => {
      const bit = [false, true],
        d = { timer: bit, gauge: bit, valve: bit, flow: bit, level: bit };
      const copy = (key) => ({ parents: [key], compute: (s) => s[key] });
      const m = new Map([
        ['gauge', copy('timer')],
        ['valve', copy('timer')],
        ['flow', copy('valve')],
        ['level', copy('flow')],
      ]);
      const see = (o = {}, a = {}) => worlds(d, m, o, a, 500).models;
      assert.deepEqual(
        see({ gauge: true }).map((s) => s.level),
        [true],
      );
      assert.deepEqual(
        see({}, { gauge: true }).map((s) => s.level),
        [false, true],
      );
      const prior = see({ level: true })[0];
      assert.ok(prior.timer);
      const revised = see({ timer: prior.timer }, { valve: false })[0];
      assert.deepEqual(difference(prior, revised), { valve: false, flow: false, level: false });
      assert.ok(revised.gauge);
      assert.throws(() => worlds(d, new Map([...m, ['timer', copy('level')]]), {}, {}, 100), /Cycles/);
      return { prior, revised };
    },
    'correctness',
    'simulation',
  );
  probe(
    'J02 J09 J10 S01 S02',
    'Saturation without input, then reject a distant error even if the local move matched',
    () => {
      const tick = {
        input: 'wait',
        when: { valve: true },
        preserve: ['valve', 'name'],
        evidence: ['trial'],
        effects: (s) => [{ depth: Math.min(3, s.depth + 1) }],
      };
      const result = compose('s0', { name: 'A', depth: 0, valve: true }, Array(5).fill(tick), 6);
      const depth = result.steps.map((s) => s.after.depth);
      assert.deepEqual(depth, [1, 2, 3, 3, 3]);
      assert.deepEqual(
        depth.slice(1).map((v, i) => Math.sign(v - depth[i])),
        [1, 1, 0, 0],
      );
      assert.equal(
        reviewStep(result, 0, 'wait', 's0', 's1', { depth: 1, name: 'B', valve: true }, false),
        'contradicted',
      );
      assert.equal(reviewStep(result, 0, 'wait', 's0', 's1', { depth: 1 }, false), 'unknown');
      assert.equal(compose('s0', { name: 'A', depth: 0, valve: false }, [tick], 3).status, 'contradicted');
      return depth;
    },
    'correctness',
    'simulation',
  );
}
