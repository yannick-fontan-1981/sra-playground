import assert from 'node:assert/strict';
import { revise, arbitrate } from '../../../../../src/sic/algebra/revision.ts';
import {
  inferDisplacement,
  projectDisplacement,
  observeContinuation,
  recallContinuation,
  sameImage,
} from '../../../../../src/sic/algebra/displacement.ts';
import { learnField, sampleField } from '../../../../../src/sic/algebra/field-memory.ts';

function frames(along, reverse, delta) {
  const d = reverse ? -1 : 1;
  const cell = (i, j) => (along ? [8 + i * d, 8 + j] : [8 + j, 8 + i * d]);
  const blank = () => Array.from({ length: 17 }, () => Array(17).fill(delta));
  const base = blank();
  const patch = [
    [0, 0, 3],
    [0, 2, 7],
    [1, 0, 4],
  ];
  for (const [i, j] of patch) {
    const [x, y] = cell(i + 3, j);
    base[y][x] = delta + 9 + i + j;
  }
  function at(n) {
    const frame = base.map((row) => row.slice());
    for (const [i, j, c] of patch) {
      const [x, y] = cell(i + 3 * n, j);
      frame[y][x] = delta + c;
    }
    return frame;
  }
  return [at(0), at(1), at(2)];
}

export function run(probe) {
  probe(
    'B08 B09 C01 C02 C03 C08 G08 H04 H06 V03 O01 O02 O06 N02 N06 N09',
    'Induce a hidden field from a partial reveal then rotate, recolour and reverse without a new example',
    () => {
      let model, bank;
      for (const [i, [a, b, c]] of [
        frames(true, false, 0),
        frames(false, true, 20),
        frames(true, true, 40),
      ].entries()) {
        const motion = inferDisplacement(a, b, 'action' + i, 'obs' + i);
        assert.equal(motion.patch.length, 3);
        const scene = projectDisplacement(motion, b);
        const query = { frames: [a, b], sites: motion.patch.map((p) => [p.x, p.y]), step: motion.offset };
        assert.equal(sameImage(scene.slide(false).frame, c), false);
        if (i === 0) {
          const data = {
            sample: query,
            source: 'before',
            after: 'after',
            input: 'apply',
            provenance: 'observation',
            value: JSON.stringify(query.sites.map(([x, y]) => c[y][x])),
          };
          assert.equal(learnField([data], 2, 17).status, 'incomplete');
          model = learnField([data], 2, 18);
          assert.deepEqual(model.candidates, [{ lag: 1, along: 0, across: 0 }]);
          bank = recallContinuation(observeContinuation(scene, c, 'donor', 'transition'));
        } else {
          const guess = bank(scene, 64);
          assert.equal(guess.kind, 'slide');
          assert.equal(guess.prediction.values.input, 'action' + i);
          const values = model.forecast(query);
          assert.ok(values);
          assert.deepEqual(scene.slide(values).frame, c);
          const contradictory = recallContinuation([
            ...observeContinuation(scene, c, 'a', 'yes'),
            ...observeContinuation(scene, b, 'b', 'no'),
          ]);
          assert.equal(contradictory(scene, 50).status, 'conflict');
          assert.equal(model.forecast({ ...query, frames: [b] }), undefined);
        }
      }
      return model.candidates;
    },
    'transfer',
    'simulation',
  );
  probe(
    'B04 B06 B09 C04 K02 O09',
    'Refuse ambiguous colour swaps, partial motion and a field contradicted after a law switch',
    () => {
      assert.equal(inferDisplacement([[1, 2]], [[2, 1]], 'u', 's'), undefined);
      const [a, b] = frames(true, false, 0);
      const corrupted = b.map((r) => [...r]);
      corrupted[0][0] = 8;
      assert.equal(inferDisplacement(a, corrupted, 'i', 'j'), undefined);
      const sample = {
        frames: [a, b],
        step: [3, 0],
        sites: [
          [0, 0],
          [1, 0],
        ],
      };
      const entry = {
        sample,
        source: 's',
        input: 'i',
        after: 't',
        value: '[0,0]',
        provenance: 'observation',
      };
      const model = learnField([entry], 2, 36);
      assert.ok(model.candidates.length > 1);
      assert.equal(model.forecast({ ...sample, sites: [[8, 8]] }), undefined);
      assert.equal(learnField([entry, { ...entry, after: 'v', value: '[4,4]' }], 2, 36).status, 'outside');
      assert.equal(sampleField(sample, { lag: 5, along: 0, across: 0 }), undefined);
      return model.candidates.length;
    },
    'robustness',
    'simulation',
  );
  probe(
    'W03 W05 W06 W07 V01 V02 V05 V07 M08',
    'Inject track and law failures separately, replay old measurements, deduplicate and roll back',
    () => {
      const versions = [
        { id: 'base', replaces: 'none', predict: (t) => String(t.left + t.dx) },
        { id: 'track', replaces: 'identity', predict: (t) => String(t.right + t.dx) },
        { id: 'reverse', replaces: 'law', predict: (t) => String(t.left - t.dx) },
      ];
      const a = {
        sample: { left: 0, right: 0, dx: 0 },
        source: 'a',
        input: 'test',
        after: 'b',
        provenance: 'observation',
        value: '0',
      };
      const b = { ...a, sample: { left: 1, right: 8, dx: 2 }, source: 'b', after: 'c', value: '10' };
      const c = { ...b, value: '-1' };
      const run = (history) => revise('position', versions, history, 20);
      const predicted = { ...c, provenance: 'projection' };
      const identity = run([a, a, predicted, b]);
      assert.equal(identity.observations, 2);
      assert.equal(identity.revisions[0].repair, 'identity');
      assert.equal(run([a, b, c]).status, 'contradiction');
      assert.equal(run([a, c]).revisions[0].repair, 'law');
      assert.equal(run([a, predicted]).active, 'base');
      assert.equal(run([a, b, { ...c, after: 'd' }]).status, 'outside');
      assert.equal(run([a, { ...c, value: null }]).status, 'undecided');
      return { track: identity.revisions, law: run([a, c]).revisions };
    },
    'autonomy',
    'simulation',
  );
  probe(
    'K03 K04 W01 W02 W09 S11',
    'Spend on the cheapest distinguishing observation, keep the last step for the goal and preserve the minority',
    () => {
      const versions = Array.from({ length: 9 }, (_, i) => ({
        id: 'v' + i,
        replaces: 'law',
        predict: (x) => (x === 'tell' && i === 8 ? 'odd' : 'same'),
      }));
      const ids = versions.map((t) => t.id);
      const tests = [
        { input: 'cheap', sample: 'noise', cost: 1 },
        { input: 'long', sample: 'tell', cost: 4 },
        { input: 'short', sample: 'tell', cost: 2 },
      ];
      const plan = (budget, limit = 30, all = false) =>
        arbitrate(
          versions,
          ids,
          tests,
          new Map(ids.map((id, i) => [id, all || i !== 8 ? 'a' : 'b'])),
          budget,
          1,
          limit,
        );
      assert.equal(plan(6).input, 'short');
      assert.equal(plan(6).worst, 8);
      assert.equal(plan(3).input, 'short');
      assert.equal(plan(2).status, 'abstain');
      assert.equal(plan(1, 1, true).status, 'act');
      assert.equal(plan(3, 9).status, 'incomplete');
      return [plan(6), plan(1, 1, true)];
    },
    'autonomy',
    'simulation',
  );
}
