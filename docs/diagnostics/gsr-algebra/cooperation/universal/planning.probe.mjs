import assert from 'node:assert/strict';
import { uniqueConnector } from '../../../../../src/sic/motion-subjects.ts';
import { relaySingleSteps, relayReflectionTargets } from '../../../../../src/sic/observed-relay-plan.ts';
import { motionVariant } from '../../../../../src/sic/visible-motion-experiments.ts';
import { suffixFrontier, viableSuffix } from '../../../../../src/sic/inner-voice-viability.ts';
import { fact, witnesses } from '../../../../../src/sic/algebra/inference.ts';
import { modelsOf } from '../../../../../src/sic/algebra/finite.ts';
import { decompose, interchangeable } from '../../../../../src/sic/algebra/decomposition.ts';
const bound = { gestures: 24, width: 64, nodes: 512 };
const controls = [-64, 64, -1, 1].map((axis, n) => ({ action: 'ACTION' + (n + 1), axis }));
const base = {
  floor: new Set([64, 65, 66, 67, 68, 69, 130, 194]),
  water: new Set(),
  plate: null,
  gates: [],
  goals: [68],
  arms: [],
  capacity: [],
  controls: [controls],
  trigger: '',
};
const seed = { actors: [65], loads: [66], reflectors: [], supports: [] };

export function run(probe) {
  probe(
    'H02 H11 Q05',
    'Reduce a disconnected crossing to single vertex cuts, then verify the connector in both directions',
    () => {
      const ends = new Set([65, 67, 129, 131]),
        sites = [66, 130];
      assert.equal(uniqueConnector(ends, new Set(sites), 65, [131]), undefined);
      const available = new Set([66]);
      assert.equal(uniqueConnector(ends, available, 65, [131]), 66);
      assert.equal(uniqueConnector(ends, available, 131, [65], [66]), undefined);
      const network = [...ends, 66];
      // Minimum cut via an independent adjacency traversal, fixing the terminals.
      const separates = (removed) => {
        const q = new Set([65]);
        for (const v of q)
          for (const w of network) if (!removed.includes(w) && [1, 64].includes(Math.abs(w - v))) q.add(w);
        return !q.has(131);
      };
      assert.equal(separates([]), false);
      const cuts = network.filter((i) => ![65, 131].includes(i) && separates([i]));
      assert.deepEqual(
        cuts.sort((a, b) => a - b),
        [66, 67],
      );
      assert.deepEqual(
        cuts.filter((i) => !ends.has(i)),
        [66],
      );
      return cuts;
    },
  );
  probe(
    'H03 H10 R10 S05 S07',
    'Recompute continuation after moving a load, detect the irreversible end and interrupt a line of sight',
    () => {
      const model = motionVariant(base, ['push']);
      const view = {
        key: JSON.stringify,
        goal: (s) => s.loads.includes(68),
        rank: (s) => Math.abs(68 - s.loads[0]),
        expand: (s) =>
          relaySingleSteps(model, s).map((t) => ({ after: t.after, command: t.action, cost: 1 })),
      };
      const plan = viableSuffix(seed, view, bound);
      assert.equal(plan.cost, Math.abs(68 - seed.loads[0]));
      const shifted = plan.path[0].after;
      assert.equal(shifted.loads[0], 67);
      assert.equal(viableSuffix(shifted, view, bound).cost, 1);
      const dead = relaySingleSteps(model, plan.path[1].after).find((s) => s.after.loads.includes(69)).after;
      const search = viableSuffix(dead, view, bound);
      assert.equal(search.status, 'unknown');
      assert.equal(search.overBudget + search.trimmed, 0);
      const pose = { ...seed, actors: [64], loads: [], reflectors: [66] };
      const mirror = { ...base, arms: [[-1, 64]] };
      assert.deepEqual(relayReflectionTargets(mirror, pose), [194]);
      const floor = new Set(base.floor);
      floor.delete(65);
      assert.deepEqual(relayReflectionTargets({ ...mirror, floor }, pose), []);
      return { pushes: plan.cost, afterPush: 1, cutoff: search.overBudget };
    },
    'correctness',
    'simulation',
  );
  probe(
    'H08 H09 S06',
    'Enumerate labelled graph automorphisms and quotient only under a symmetry fixing the goal',
    () => {
      const edges = [
        ['s', 'a'],
        ['s', 'b'],
        ['a', 'g'],
        ['b', 'g'],
      ];
      const facts = edges.map(([from, to], i) => fact('edge', { from, to }, String(i)));
      const match = (renamed) =>
        witnesses(
          renamed,
          edges.map(([a, b]) => ({
            predicate: 'edge',
            pattern: { from: { variable: a }, to: { variable: b } },
          })),
          500,
          { distinct: ['s', 'a', 'b', 'g'] },
        );
      const autos = match(facts).value.map((w) => w.values);
      assert.equal(autos.length, 2);
      const names = { s: 'in', g: 'out', a: 'A', b: 'B' };
      assert.equal(
        match(edges.map(([a, b], i) => fact('edge', { from: names[a], to: names[b] }, String(i)))).value
          .length,
        2,
      );
      assert.equal(match(facts.slice(1)).value.length, 0);
      const graph = {
        goal: (v) => v === 'g',
        rank: () => 0,
        expand: (v) => edges.filter(([a]) => v === a).map(([, b]) => ({ after: b, cost: 1, command: b })),
      };
      const full = viableSuffix('s', { ...graph, key: (v) => v }, bound);
      const folded = viableSuffix('s', { ...graph, key: (v) => autos.map((a) => a[v]).sort()[0] }, bound);
      assert.equal(full.cost, folded.cost);
      assert.equal(folded.expanded, full.expanded - 1);
      return { full: full.expanded, folded: folded.expanded };
    },
    'influence',
    'simulation',
  );
  probe(
    'S04 S06 S09 S10',
    'Resume a frontier at its exact interruption and expose a false merge of two identically visible states',
    () => {
      const visits = [];
      const line = {
        key: String,
        goal: (n) => n === 90,
        rank: () => 0,
        expand: (n) => {
          visits.push(n);
          return [{ command: 'right', cost: 1, after: n + 1 }];
        },
      };
      const cursor = suffixFrontier(0, line, { ...bound, gestures: 100 });
      assert.equal(cursor.next().done, false);
      assert.equal(cursor.next().done, false);
      assert.equal(visits.length, 64);
      const result = cursor.next();
      assert.ok(result.done);
      assert.equal(result.value.cost, 90);
      assert.equal(new Set(visits).size, visits.length);
      const edges = { '0x': ['1x', '-1x'], '1x': ['0x'], '-1x': ['0y'], '0y': ['1y'], '1y': ['2y'] };
      const task = {
        key: (x) => x,
        goal: (s) => s === '2y',
        rank: (s) => 2 - parseInt(s, 10),
        expand: (s) => (edges[s] ?? []).map((after) => ({ after, command: after, cost: 1 })),
      };
      assert.equal(viableSuffix('0x', task, { ...bound, nodes: 3 }).status, 'truncated');
      assert.equal(viableSuffix('0x', task, { ...bound, width: 1 }).status, 'truncated');
      assert.equal(
        viableSuffix('0x', { ...task, key: (x) => String(parseInt(x, 10)) }, bound).status,
        'unknown',
      );
      const recovered = viableSuffix('0x', task, bound);
      assert.equal(recovered.cost, 4);
      return recovered.path.map((s) => s.after);
    },
    'influence',
    'simulation',
  );
  probe(
    'R05 S07 R08 U07 P04',
    'Replace a failed abstract crossing by another decomposition and require restoration before the parent finishes',
    () => {
      const primitive = [
        { id: 'open', needs: ['key'], adds: ['clear'], removes: ['closed'] },
        { id: 'go', needs: ['clear'], adds: ['across'] },
        { id: 'lock', needs: ['across'], adds: ['closed'], removes: ['clear'] },
        { id: 'boat', needs: ['water'], adds: ['across'] },
      ];
      const methods = [
        { task: 'cross', requires: [], steps: ['go'], ensures: ['across'] },
        { task: 'cross', requires: ['key'], steps: ['open', 'go', 'lock'], ensures: ['across', 'closed'] },
        { task: 'cross', requires: ['water'], steps: ['boat'], ensures: ['across'] },
        { task: 'deliver', requires: [], steps: ['cross'], ensures: ['closed', 'across'] },
      ];
      const plan = (surface, ops = primitive) =>
        decompose(['closed', surface], ['deliver'], ops, methods, bound);
      assert.deepEqual(plan('key').commands, ['open', 'go', 'lock']);
      assert.deepEqual(plan('water').commands, ['boat']);
      const liar = primitive.map((p) => (p.id === 'lock' ? { ...p, adds: [] } : p));
      assert.equal(plan('key', liar).status, 'unknown');
      return plan('key').commands;
    },
    'correctness',
    'simulation',
  );
  probe(
    'I04 R07 Z06',
    'Schedule two continuous tasks with release times, deadlines and an exclusive resource',
    () => {
      const start = [0, 1, 2, 3, 4, 5];
      const result = modelsOf(
        { a: start, b: start },
        [
          { id: 'window-a', scope: ['a'], accepts: (s) => s.a + 3 <= 5 },
          { id: 'window-b', scope: ['b'], accepts: (s) => s.b >= 2 && s.b + 2 <= 5 },
          { id: 'mutex', scope: ['a', 'b'], accepts: (s) => s.a + 3 <= s.b || s.b + 2 <= s.a },
        ],
        512,
      );
      assert.deepEqual(result.models, [{ a: 0, b: 3 }]);
      return result.models;
    },
  );
  probe(
    'U09 I08 S06',
    'Allow cancellation only on the full state and under an explicit observation convention',
    () => {
      const machine = {
        states: [0, 1].map((i) => ({
          edges: [{ input: 'flip', output: 'pulse', next: 1 - i, receipt: 'e' + i }],
        })),
      };
      const pair = ['flip', 'flip'];
      assert.equal(interchangeable(machine, pair, [], new Set(['pulse'])), true);
      assert.equal(interchangeable(machine, pair, [], new Set()), false);
      assert.equal(interchangeable(machine, ['flip'], [], new Set(['pulse'])), false);
      assert.equal(interchangeable(machine, ['other'], [], new Set()), undefined);
      return pair;
    },
  );
}
