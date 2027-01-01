import test from 'node:test';
import assert from 'node:assert/strict';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {validate,inspect} from '../../scripts/unified/exposed-matrix.mjs';
import {options} from '../../scripts/unified/unit-results.mjs';

test('all previous decisions match their archive and the full exposed comparison replays',()=>{
  const data=read(options.asset);
  const t=validate(data,options);
  assert.equal(t.witnesses,728);
  assert.equal(t.episodes,4752);
  assert.equal(t.principal.score.previous.losses,0);
  assert.equal(t.principal.score.previous.gains,40);
  assert.equal(t.principal.score.single.extra.sameActions,400);
  assert.equal(t.control.score.single.pairs,0);
  assert.equal(t.control.score.model.pairs,24);
  assert.equal(t.control.score.timing.pairs,18);
  // Even resealing a forged trace with the correct trial fingerprint
  // cannot turn it into the reference decision.
  const item=data.entries[0];
  const earlier=item.outcomes[0].cases[0].results.previous;
  earlier.trace=digest(earlier.trace);
  item.fingerprint=options.campaign.fingerprint(item.outcomes);
  assert.throws(()=>inspect(data,options),/reproduction/);
});