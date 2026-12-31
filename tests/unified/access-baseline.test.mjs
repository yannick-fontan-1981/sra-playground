import assert from 'node:assert/strict';
import test from 'node:test';
import {archive,commonPlaces,sealed,totals} from '../../scripts/unified/access-baseline.mjs';
import {read} from '../../scripts/unified/harness.mjs';
import {composeObligations} from '../../src/gsa/knowledge/atlas/causal-order.mjs';
import {passage,terms,phased} from '../../src/gsa/knowledge/atlas/turnstile.mjs';
import {compileAtlas} from '../../src/gsa/knowledge/atlas/catalogue.mjs';
import {account} from '../../src/gsa/knowledge/atlas/consult.mjs';

test('A renewal is required for a future obligation, not for every revoked premise',()=>{
  const operators=[{name:'leave',needs:['door'],gives:['clear'],takes:['door']},
    {name:'restore',needs:['clear'],gives:['door'],takes:[]}];
  const q=account(compileAtlas());
  const r=composeObligations(q,['door'],operators,['door','clear']);
  assert.deepEqual(r.schedule.map(s=>s.restore),[['door'],[]]);
  assert.deepEqual(composeObligations(q,['door'],operators,['clear']).schedule.map(s=>s.restore),[[]]);
  assert.equal(composeObligations(q,['door'],operators.slice(0,1),['door','clear']),undefined);
  assert.equal(composeObligations(q,Array.from({length:13},(_,i)=>String(i)),operators,['clear']),undefined);
  assert.equal(q.cost.actions,0);
  for(const term of ['reasoning.planning.strips','mobilization.continuity.obligations']){
    const z=account(compileAtlas(),{withdraw:[term]});
    assert.equal(composeObligations(z,['door'],operators,['door','clear']),undefined);
  }
});
test('The isolated two-gate hypothesis requires an unambiguous target and a project',()=>{
  const g={conditions:[{plates:[6],linked:[{i:1,dir:1,reversed:false},{i:2,dir:2,reversed:true}]}],
    step:[[],[-1,2,3],[]],sites:[3]};
  assert.equal(passage(g).first,1);
  assert.equal(passage({...g,sites:[5]}),undefined);
  assert.equal(passage({...g,conditions:g.conditions.concat(g.conditions)}),undefined);
  assert.equal(terms({g,state:{agents:[1]}},null),undefined);
  assert.equal(phased({g},[6],100,{walks:8},undefined),undefined);
});
test('A changed commitment, charge or reply breaks identity even with identical commands',()=>{
  const row={decisions:[{before:{q:{budget:1}},replyA:{continued:false}}],proof:{count:1}};
  const exposed=structuredClone(row);
  exposed.decisions[0].before.q.access={items:[]};
  assert.deepEqual(sealed(row),sealed(exposed,['access']));
  exposed.decisions[0].before.q.budget=0;
  assert.notDeepEqual(sealed(row),sealed(exposed,['access']));
  exposed.decisions[0].before.q.budget=1;
  exposed.decisions[0].replyA.continued=true;
  assert.notDeepEqual(sealed(row),sealed(exposed,['access']));
});
test('Both frozen isolated readers, the observer and the relay from the public opening',()=>{
  const {rows}=read('docs/unified/evidence/C2a-access.json.gz'),ref=archive();
  const group=mode=>rows.filter(r=>r.mode===mode);
  for(const k of ['reference','solo','observe','vacant']){
    assert.deepEqual(group(k).map(x=>x.code),commonPlaces);
    for(const x of group(k)){
      const old=ref.get(x.code),a=k==='solo'?old.model:old.ordinary;
      assert.equal(x.opening,old.opening);
      assert.equal(x.receipts.length,x.replay);
      assert.equal(x.replay,x.cost.reduce((v,w)=>v+w,0));
      if(k!=='vacant')assert.equal(x.hash,a.hash);
    }
  }
  assert.equal(totals(group('reference')).levels,29);
  assert.equal(totals(group('solo')).levels,40);
  assert.equal(totals(group('observe')).counters.different,12);
});
