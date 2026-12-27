import test from 'node:test';
import assert from 'node:assert/strict';
import {residuals,paired} from '../../scripts/unified/glyph-delay.mjs';
import {observations} from '../../scripts/unified/glyph-forks.mjs';
import {read,digest,evidence} from '../../scripts/unified/harness.mjs';
import {illustrate} from '../../scripts/unified/glyph-delay-chart.mjs';

test('matching two choices must preserve multiplicity, orientation and the ordered role bindings',()=>{
  const a={form:'left',roles:[0,1]},b={form:'left',roles:[1,0]},c={form:'right',roles:[0,1]};
  assert.deepEqual(residuals([[a,a,b],[b,c,a,b]]),{common:[a,b],extras:[[a],[c,b]]});
});
test('matched immediate quantities can conceal a different future under the same physical command',()=>{
  const proof=paired(read(observations),read(evidence+'U179-predictions.json.gz'));
  assert.equal(digest(proof),digest(read(evidence+'U183a-delayed.json')));
  assert.equal(proof.eligible,22);
  assert.equal(proof.equalNow,3);
  assert.equal(proof.isolated,2);
  assert.equal(proof.observable,1);
  assert.equal(proof.decisive,1);
  const pair=proof.results.find(t=>t.distinguishes);
  const [a,b]=pair.branches;
  assert.deepEqual(a.observed.actual,b.observed.actual);
  assert.notDeepEqual(a.first.rate,b.first.rate);
  for(const t of a.next){
    const rival=b.next.find(r=>r.action===t.action);
    assert(rival);
    assert.deepEqual(t.rival,rival.actual);
    assert.notDeepEqual(t.actual,rival.actual);
    assert.equal(t.advanced,t.safe);
    assert.equal(rival.advanced,rival.safe);
  }
  assert.match(illustrate(proof),/<svg/);
});
