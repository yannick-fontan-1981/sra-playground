import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read, evidence } from '../../scripts/unified/harness.mjs';
import { subset, withdrawals } from '../../scripts/unified/withdrawals.mjs';
import { packet } from '../../scripts/unified/heritage.mjs';
import { divergence } from '../../scripts/unified/campaign.mjs';

test('the composition slice contains only permitted relational sources, with an opposite polarity control',()=>{
  const records=q=>q['gsa/relational-sources.json'].records;
  const sets=withdrawals();
  assert.deepEqual(sets,read(evidence+'U56-withdrawals.json'));
  for(const {test:[code]}of sets){
    const positive=subset('compositiononly',code);
    const reverse=subset('reversecomposition',code);
    const other=subset('compositionminus',code);
    const bank=packet('filtered',code);
    const path=p=>p.startsWith('compose/C28/');
    assert.deepEqual(records(positive),records(bank).filter(([p])=>path(p)));
    assert.deepEqual(records(other),records(bank).filter(([p])=>!path(p)));
    assert.deepEqual(records(reverse),records(positive).map(([p,f,y,n,u])=>[p,f,n,y,u]));
    assert.equal(records(subset('treeminus',code)).length,0);
    assert.deepEqual(records(subset('treeonly',code)),records(bank));
    for(const [k,v]of Object.entries(positive))if(!k.includes('relational-sources'))
      assert.deepEqual(v,packet('isolated',code)[k]);
  }
});
test('an action divergence is paired only on an identical public prefix',()=>{
  const act={level:1,action:1,after:'result'};
  const r={code:'one',seed:1,opening:'open',view:'native',steps:[act,act]};
  assert.equal(divergence(r,r),undefined);
  const s={...r,steps:[act,{...act,action:3}]};
  assert.deepEqual(divergence(r,s),{code:'one',decision:2,level:1,before:'result',left:[1],right:[3]});
  assert.throws(()=>divergence(r,{...r,opening:'other'}));
  assert.throws(()=>divergence(r,{...r,steps:[{...act,after:'different'}]}));
});
