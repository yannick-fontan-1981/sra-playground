import assert from 'node:assert/strict';
import { read, publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { generate, contest, dynamic } from '../../../../../src/gsa/vector-laws.mjs';
import { rebuild, explain, identity, Atlas } from '../../../../../src/gsa/law-atlas.mjs';
import { Beliefs } from '../../../../../src/gsa/revisable-world.mjs';
const { programs, interrupted } = generate(read('AN349.json').budget.expressions);
assert.ok(!interrupted);
const events = [];
for (const g of unpack('AN352-history').filter((g) => g.split === 'development')) {
  for (const r of g.rows) {
    if (!dynamic(r)) continue;
    const { ref, prefix, relation } = r;
    events.push({ fold: g.fold, ref, prefix, relation, ...contest(r, programs) });
  }
}
const journal = { version: 1, programs, events };
const { rules, sourceCount } = rebuild(journal, null);
const tree = new Atlas(rules);
const candidate = rules.find((r) => r.induced && r.cost > 1) ?? rules.find((r) => r.induced);
assert.ok(candidate);
const model = explain(candidate);
const clone = new Beliefs(JSON.parse(JSON.stringify(model.log)));
assert.deepEqual(model.explain('question'), clone.explain('question'));
const ref = candidate.proofs[0].ref;
clone.apply({ kind: 'suspend', id: 'observed/w/' + ref });
assert.ok(clone.explain('question').valid);
const revised = rebuild(journal, null, new Set([ref]));
assert.ok(revised.rules.every((r) => r.proofs.every((p) => p.ref !== ref)));
const digest = store('AN357', journal);
publish('AN357.json', {
  digest,
  programs: programs.length,
  events: events.length,
  sourceCount,
  concepts: tree.ids.size,
  induced: rules.filter((r) => r.induced).length,
  example: { candidate, id: identity(candidate.meaning), after: clone.explain('question') },
  prior: rules,
  afterWithdrawal: revised.rules.length,
});
console.log(programs.length, events.length, sourceCount, rules.length, candidate.meaning.law);
