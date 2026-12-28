import test from 'node:test';
import assert from 'node:assert/strict';
import {prior} from '../../scripts/unified/widening-prior.mjs';
import {folds} from '../../scripts/unified/widening-holdout.mjs';
import {typed} from '../../src/gsa/factors/prior-possibilities.mjs';
import {transfer} from '../../src/gsa/factors/possible-analogies.mjs';
import {recombine,budget} from '../../src/gsa/factors/separate-roles.mjs';

const rows=prior().contracts;
const label=t=>[t.from,t.to].sort().join('/');
test('every addition is new, traceable, correctly typed, and does not modify any original concept',()=>{
  const before=structuredClone(rows);
  const extra=recombine(rows),known=new Set(rows.map(label));
  const contracts=new Set(rows.map(t=>[t.from,t.to,t.formula,t.method].join('/')));
  assert.deepEqual(before,rows);
  assert.deepEqual(extra,recombine(rows.toReversed()));
  assert.equal(extra.length,new Set(extra.map(t=>t.law)).size);
  for(const t of extra){
    assert(!known.has(label(t.contract)));
    assert.equal(t.status,'possible');
    assert.deepEqual(typed(t.contract),[t.x,t.y]);
    assert(t.support.combined>0&&t.support.combined>=t.support.separated&&t.support.separated>=t.support.joint);
    for(const path of Object.values(t.proofs).flat())for(const law of path.split('|'))assert(contracts.has(law));
  }
});
test('the joint comparison preserves the old proposer for every withheld family',()=>{
  for(const {training} of folds(rows)){
    const before=new Set(training.map(label));
    const direct=[...transfer(training),...transfer(training,{inverse:true})];
    const retained=direct.filter(t=>!before.has(label(t.contract))).map(t=>t.law);
    const after=recombine(training).filter(t=>t.support.joint);
    assert.deepEqual(after.map(t=>t.law).sort(),[...new Set(retained)].sort());
  }
});
test('ties have no alphabetical winner and all available roles compete in the overall budget',()=>{
  const candidates=Array.from({length:4},(_,i)=>({
    law:String(i),contract:{from:i===3?'a':'b',to:'c'},support:{separated:i===3?2:1}
  }));
  for(const source of [candidates,candidates.toReversed()]){
    for(const {law} of source.slice().filter(t=>t.law!=='3')){
      assert.equal(budget(source,law,'separated',1,true).share,1/3);
      assert.equal(budget(source,law,'separated',1,false).share,0);
      assert.equal(budget(source,law,'separated',3,false).share,2/3);
      assert.equal(budget(source,law,'separated',3,true).guaranteed,true);
    }
  }
});
