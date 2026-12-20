import test from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { router } from '../../../../../src/sic/gsa-routing.ts';
const { gsa, routing, observationStream } = await import(
  process.env.I3_BUNDLE ? pathToFileURL(process.env.I3_BUNDLE).href : '../../../../../src/sic/gsa-catalog.mjs'
);

test('Each goal is addressable from its own roles. Removing a required role blocks execution', () => {
  assert.equal(routing.queries.length, 443);
  for (const q of routing.queries) {
    assert.equal(gsa.describe(q.id).name, q.goal);
    const facts = Object.fromEntries(q.required.map((k) => [k, 1]));
    assert.deepEqual(routing.candidates(facts, [q.goal]), [q]);
    for (const key of q.required) {
      const fewer = { ...facts };
      delete fewer[key];
      assert.equal(routing.solve(fewer, q.goal).status, 'missing', q.id + ' ' + key);
    }
  }
});
test('Inference without an ID, ambiguous relations, malformed evidence and injected goals', () => {
  const grouped = routing.solve({
    rows: [{ cells: ['a'], sources: ['sensor'] }],
    keys: [0],
    pattern: [null],
  });
  assert.deepEqual(grouped.steps, ['G02']);
  const facts = { domain: [0], R: [], S: [] };
  assert.equal(routing.solve(facts).status, 'ambiguous');
  assert.equal(
    routing.solve(facts, ['Variables partagées et témoins', 'Décomposer la scène en composantes']).status,
    'answer',
  );
  assert.equal(routing.solve({ 'out/E03': true }, 'Variables partagées et témoins').status, 'missing');
  assert.throws(() => routing.solve({ ...facts, R: [[1, 2]] }, 'Variables partagées et témoins'));
  assert.equal(routing.solve({}).status, 'missing');
  assert.throws(() => routing.solve({}, '__proto__'));
});
test('Select a chain from a goal and available observations, respect visibility and termination', () => {
  const archive = {
    ticks: [0, 1],
    asOf: 1,
    versions: [{ id: 'v', parents: [] }],
    head: 'v',
    scopes: ['board'],
    events: [{ id: 'e', scope: 'board', source: 'sensor', version: 'v', revision: 1, image: [[4, 4]] }],
  };
  const facts = { archive, id: 'e', palette: { background: 0 }, budget: 256 };
  const goal = 'Décomposer la scène en composantes';
  const result = routing.solve(facts, goal);
  assert.deepEqual(result.steps, ['D01', 'project/visibleEvents', 'B02', 'project/segmentationFrame', 'B01']);
  assert.ok(result.value.proof('Segmentation').length);
  const later = routing.solve({ ...facts, archive: { ...archive, asOf: 0 } }, goal);
  assert.equal(later.status, 'abstain');
  assert.deepEqual(later.refused, ['B02']);
  assert.deepEqual(routing.solve(facts, goal, 1).steps, []);
  assert.equal(routing.solve(facts, goal, 1).status, 'budget');
  assert.equal(routing.solve({ budget: 256 }, goal).status, 'missing');
});
test('Cycles stop, refusals replan, false is evidence, unused methods stay idle', () => {
  const solve = router([
    { id: 'loop', needs: ['a'], gives: 'a', apply: () => assert.fail() },
    { id: 'no', needs: ['x'], gives: 'z', apply: () => undefined },
    { id: 'other', needs: ['x'], gives: 'z', apply: (x) => !x },
    { id: 'irrelevant', needs: ['x'], gives: 'y', apply: () => assert.fail() },
  ]);
  const input = new Map([['x', true]]);
  assert.equal(solve(input, 'a').status, 'missing');
  const result = solve(input, 'z');
  assert.deepEqual(result.refused, ['no']);
  assert.equal(result.value, false);
  assert.deepEqual(result.steps, ['other']);
});

test('Predictions precede outcomes and compare only equally exposed methods', () => {
  const s = observationStream();
  assert.throws(() => s.observe('change'));
  assert.equal(s.predict('a', 'left').guess, undefined);
  assert.throws(() => s.predict('a', 'left'));
  s.observe('change');
  s.predict('b', 'left');
  s.observe('still');
  const first = s.predict('a', 'left');
  assert.equal(first.guess, undefined);
  assert.deepEqual(first.frontier.sort(), ['control', 'local', 'pair']);
  s.observe('change');
  s.predict('b', 'left');
  s.observe('still');
  const second = s.predict('a', 'left');
  assert.equal(second.guess, 'change');
  assert.deepEqual(second.frontier, ['local']);
  s.observe('credit');
  assert.equal(s.predict('a', 'left').guess, undefined);
  assert.deepEqual(Object.keys(s.counts()).sort(), ['D02', 'E5-14', 'K03', 'L01']);
});
