import assert from 'node:assert/strict';
import { supposer } from '../rs04/supposer.mjs';
import { anticipateUse } from '../../../../src/sic/inner-voice-prerequisite.ts';
export function register(scope, start, producer, condition, consumer) {
  const q = { scope, start, producer, condition, consumer };
  const facts = [
    ['produit', producer, condition],
    ['requiert', consumer, condition],
    ['manque', condition],
  ];
  const links = supposer(
    facts.map((fait, i) => ({ fait, ref: start + '#' + i, contexte: scope, instant: 0 })),
    { contexte: scope, instant: 0 },
  );
  const proposal = anticipateUse(q, links);
  assert.deepEqual(proposal.links, ['C21', 'C28']);
  for (const i of [0, 1]) assert.equal(anticipateUse(q, links, start + '#' + i), undefined);
  const partial = anticipateUse(q, links, start + '#2');
  assert.deepEqual(partial.links, ['C21']);
  assert.equal(partial.priorMissing, false);
  return proposal;
}
