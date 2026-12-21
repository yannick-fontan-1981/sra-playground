import assert from 'node:assert/strict';
import { inventRelation, agrees } from '../../../../../src/sic/algebra/relational-concept.ts';
import { fitClock, consensus, stateOf } from '../../../../../src/gsa/event-state.mjs';
import { discoveryEpisode } from './an313-input.mjs';
import { replays } from './an289-receipts.mjs';
import { hash } from './an313-receipts.mjs';
import { publish, read } from './an316-io.mjs';
const subjects = read('AN315.json').games.filter((g) => g.revisited?.length && g.split === 'development');
const natural = [];
for await (const g of replays()) {
  const spec = subjects.find((s) => s.code === g.code);
  if (!spec) continue;
  const inputs = new Map();
  let i = 0;
  const steps = read('AN313.json')
    .games.find((s) => s.code === g.code)
    .episodes.flatMap(([a, b]) => Array.from({ length: b - a }, (_, j) => a + j));
  for (const input of discoveryEpisode(g)) inputs.set(steps[i++], input);
  for (const event of spec.revisited) {
    const symbols = new Map();
    const trials = event.refs.map((j) => {
      const history = inputs
        .get(j)
        .actions.slice(0, -1)
        .map((a) => {
          const key = hash(a);
          if (!symbols.has(key)) symbols.set(key, symbols.size);
          return symbols.get(key);
        });
      return { history, outcome: hash(g.packets[j + 1][0]) };
    });
    const rivals = fitClock(trials, [...symbols.values()]);
    const best = rivals.filter((p) => p.score === trials.length);
    natural.push({
      code: g.code,
      refs: event.refs,
      histories: trials.map((t) => t.history),
      equalLast: trials[0].history.at(-1) === trials[1].history.at(-1),
      distinctReturns: new Set(trials.map((t) => t.outcome)).size,
      fitted: best.map(({ mode, symbol }) => ({ mode, symbol })),
      status: 'unidentified',
    });
  }
}
// Independent tiny world. A passing gate toggles on one event. The reset state
// belongs to the fixture, never assumed for the archived native pair.
const words = (n) =>
  Array.from({ length: 2 ** n }, (_, m) => Array.from({ length: n }, (_, i) => (m >> i) & 1));
const oracle = (history) => history.filter((x) => x === 1).length % 2 === 1;
const train = [...words(1), ...words(2)].map((history) => ({ history, outcome: oracle(history) }));
const clocks = fitClock(train, [0, 1]);
const best = clocks.filter((p) => p.score === clocks[0].score);
const test = words(3);
const facts = (history) => ({ latent: stateOf(best[0], history) });
const models = inventRelation(
  train.map(({ history, outcome }, i) => ({ facts: facts(history), source: String(i), outcome })),
);
const judge = test.map((history, i) => ({
  history,
  actual: oracle(history),
  predicted: consensus(clocks, history),
  swapped: consensus(clocks, test[(i + 1) % test.length]),
  last: history.at(-1) === 1,
  reused: !!models && agrees(models, { facts: facts(history), source: 'test' + i, outcome: oracle(history) }),
}));
const score = (key) => judge.filter((j) => j.actual === j[key]).length;
const challenge = {
  best,
  train: train.length,
  test: test.length,
  correct: score('predicted'),
  swapped: score('swapped'),
  last: score('last'),
  constant: judge.filter((j) => !j.actual).length,
  reused: judge.filter((j) => j.reused).length,
  first: judge.find((j) => j.predicted !== j.last),
  unknown: consensus(clocks, [null, 1]),
};
assert.equal(challenge.correct, 8);
assert.equal(challenge.unknown, null);
publish('AN321.json', { natural, challenge });
console.log(
  JSON.stringify(challenge),
  natural.map((n) => n.fitted.length),
);
