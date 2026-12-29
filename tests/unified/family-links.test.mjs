import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {pairTrials,receive} from '../../scripts/unified/return-cargo.mjs';
import {bindings} from '../../scripts/unified/compile-family-spans.mjs';
import {routing} from '../../scripts/unified/family-routes.mjs';

test('a missing incoming reference breaks every structural assignment to that address',()=>{
  const marks=bindings(),root='factors/agent#agent',key=marks.functions[marks.pairs[0].M.slot];
  const graph=new Map([[root,new Set(marks.functions)],...marks.functions.map(k=>[k,new Set()])]);
  const data={graph,targets:new Map()};
  assert.equal(routing(data,[root]).missing.length,0);
  graph.get(root).delete(key);
  const r=routing(data,[root]);
  assert.deepEqual(r.missing,[key]);
  assert(r.pairsMissing.includes(marks.pairs[0].id+'.M'));
});
test('the restoration controls charge only real host commands and verify the complete receipt',()=>{
  const a={hash:'shape',status:'live',menu:'x',level:1};
  const snapshot={o:{frame_hash:'different'},start:{...a,hash:'origin'},canUndo:true,canReset:true};
  assert.deepEqual(receive(snapshot,a,a,2),{spent:1,observed:true,host:'undo'});
  assert(!receive(snapshot,a,a,1).observed);
  for(const k of ['status','hash','menu','level']){
    const mismatch=receive(snapshot,a,{...a,[k]:null},2);
    assert.equal(mismatch.spent,1);
    assert.equal(mismatch.observed,false);
  }
  const onlyReset={...snapshot,canUndo:false};
  assert(!receive(onlyReset,a,a,2).observed);
  assert.equal(receive({...onlyReset,start:a},a,a,2).host,'reset');
  assert(!receive({...onlyReset,start:{...a,level:0}},a,a,2).observed);
});
test('two indistinguishable loads give a finite independent search for return paths',()=>{
  const t=pairTrials([[3,3]]);
  assert.equal(t.possible,t.declined+t.admitted);
  assert(t.risk>0&&t.admitted>0);
  assert.equal(t.acceptedRisk,0);assert.equal(t.followed,6*t.admitted);
  const data=read('docs/unified/evidence/U328a-cargo.json');
  assert.equal(data.host.paid.chains,data.separatesChains);
  assert(data.host.paid.chains>data.admittedChains);
  assert.equal(data.host.paid.spent,data.host.paid.attempts*6+data.host.paid.applied);
  assert.equal(data.host.changedMenu.spent,data.host.paid.spent);
  for(const k of ['changedMenu','wrongOrigin','tooLate'])assert.equal(data.host[k].accepted,0);
});
