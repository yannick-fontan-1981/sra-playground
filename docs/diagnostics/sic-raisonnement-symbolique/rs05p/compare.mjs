// Use the actual former policy from Git as an independent oracle. No copy of
// the obsolete decision rule remains available to the shipping controller.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { registerHooks } from 'node:module';
import { chooseConfiguration } from '../../../../src/sic/visible-configuration-coverage.ts';
import { coverageEdits } from '../../../../src/sic/relation-hypotheses.ts';
const base = 'c3d97120e';
const hook = registerHooks({
  load(url, context, next) {
    const r = next(url, context);
    if (url.endsWith('?historical')) {
      const file = decodeURIComponent(new URL(url).pathname).split('/').at(-1);
      r.source = execFileSync('git', ['show', base + ':src/sic/' + file], { encoding: 'utf8' });
    }
    return r;
  },
});
const { chooseConfiguration: prior } = await import(
  '../../../../src/sic/visible-configuration-coverage.ts?historical'
);
const { coverageEdits: old } = await import('../../../../src/sic/relation-hypotheses.ts?historical');
hook.deregister();
assert.notEqual(chooseConfiguration.toString(), prior.toString());
const results = [];
let seed = 14;
const rand = () => {
  seed = (1664525 * seed + 1013904223) >>> 0;
  return seed / 4294967296;
};
for (const sizes of [
  [2, 2],
  [2, 3],
  [3, 2],
  [2, 2, 2],
  [2, 3, 2],
  [4, 4],
  [3, 4, 5],
  [2, 2, 2, 2, 2, 2],
]) {
  const cycles = sizes.map((n, i) => Array.from({ length: n }, (_, j) => i * 13 + 2 * (n - j)));
  const cards = cycles
    .reduce((table, cycle) => table.flatMap((p) => cycle.map((v) => [...p, v])), [[]])
    .map((values) => ({ values }))
    .reverse();
  const actions = sizes.map((_, i) => 'op' + i);
  let count = 0,
    edits = 0,
    indirect = 0,
    ties = 0;
  const exhaustive = cards.length <= 12;
  const cases = exhaustive ? 2 ** cards.length : 100;
  for (const current of cards)
    for (let bits = 0; bits < cases; bits++) {
      const known = cards.filter((c, i) => (exhaustive ? bits & (1 << i) : c === current || rand() < 0.6));
      if (!known.includes(current)) continue;
      const visited = known.map((x) => x.values.join());
      const scene = {
        cards,
        current: current.values,
        visited,
        factors: cycles.map((values) => ({ values })),
      };
      const answer = chooseConfiguration(scene);
      assert.deepEqual(answer, prior(scene));
      if (answer?.distance > 1) indirect++;
      if (answer?.nearestCards > 1) ties++;
      count++;
      const missing = new Set(cards.filter((c) => !known.includes(c)).map((x) => x.values.join()));
      const args = [scene.current, cycles, actions, missing, exhaustive ? 1400 : 80];
      const options = coverageEdits(...args);
      assert.deepEqual(options, old(...args));
      edits += options.length;
    }
  results.push({ sizes, exhaustive, count, edits, indirect, ties });
}
console.log(JSON.stringify({ base, results }, null, 2));
