import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { expectedCoherences, expectationFor } from '../../../../src/sic/expected-coherences.ts';
const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const { witnesses, total, controls } = read('temoins.json');
const catalogue = read('../rs04/catalogue.json');
assert.equal(catalogue.length, 28);
assert.deepEqual(
  witnesses.map((w) => w.question.id),
  catalogue.map((r) => r.id),
);
assert.equal(
  witnesses.reduce((n, w) => n + w.count, 0),
  total,
);
let cuts = 0;
for (const { question: q } of witnesses) {
  const { source, id, evidence } = q;
  const terms = evidence.map((f) => f.terms);
  assert.deepEqual(expectationFor(id, source, ...terms), q);
  assert.ok([...expectedCoherences(source, evidence)].some((h) => JSON.stringify(h) === JSON.stringify(q)));
  for (const j of evidence.keys()) {
    assert.equal(expectationFor(id, source, ...terms.filter((_, i) => i !== j)), undefined);
    assert.deepEqual(
      [
        ...expectedCoherences(
          source,
          evidence.map((f, i) => (i === j ? { ...f, source: 'elsewhere' } : f)),
          id,
        ),
      ],
      [],
    );
    cuts++;
  }
}
assert.equal(cuts, 75);
assert.equal(controls.flatMap((r) => r.local).length, 5);
console.log({ witnesses: witnesses.length, cuts, total });
