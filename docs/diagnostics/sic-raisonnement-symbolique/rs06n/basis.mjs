import assert from 'node:assert/strict';
import { inferRelations, triggers } from '../../../../src/sic/relation-hypotheses.ts';
import { review } from '../../../../src/sic/inner-voice-common.ts';

// Boolean equivalence of the admission gate, holding the existence of a candidate fixed.
// Every row comes from the native reader. Independent withdrawals of a derived claim
// are outside this domain because the underlying facts may still imply that claim.
const ids = Object.keys(triggers);
const facts = [...new Set(Object.values(triggers).flat())];
const subsets = (xs) =>
  Array.from({ length: 2 ** xs.length }, (_, mask) => xs.filter((_, i) => mask & (1 << i)));
const states = subsets(facts).map((xs) =>
  inferRelations(Object.fromEntries(facts.map((x) => [x, xs.includes(x)]))),
);
const covers = (xs, ys) => ys.every((y) => xs.includes(y));
const equivalent = subsets(ids).filter((xs) => states.every((s) => covers(s, xs) === covers(s, ids)));
const minimal = equivalent.filter((xs) => !equivalent.some((ys) => ys.length < xs.length && covers(xs, ys)));
assert.deepEqual(minimal, [['C02', 'C11', 'C13', 'C25']]);
const [basis] = minimal;
const derived = ids
  .filter((x) => !basis.includes(x))
  .map((id) => ({
    id,
    from: basis.filter((b) => states.every((s) => !s.includes(b) || s.includes(id))),
  }));
assert.ok(derived.every((x) => x.from.length));
function admit(active, needs, witness) {
  const result = review({
    goal: 'probe',
    boundary: true,
    handled: false,
    premises: Object.fromEntries(active.map((x) => [x, true])),
    claims: [{ id: 'probe', tested: true, witness, needs }],
  });
  return result.propose.keep.includes('probe');
}
for (const s of states) for (const w of [true, false]) assert.equal(admit(s, ids, w), admit(s, basis, w));
for (const key of basis)
  assert.ok(
    states.some(
      (s) =>
        admit(
          s,
          basis.filter((i) => i !== key),
          true,
        ) && !admit(s, ids, true),
    ),
  );
const independent = subsets(ids).filter((s) => admit(s, basis, true) !== admit(s, ids, true));
assert.equal(independent.length, 7);
console.log(
  JSON.stringify({
    factPatterns: states.length,
    contracts: equivalent.length,
    minimal,
    derived,
    independentMismatches: independent.length,
  }),
);
