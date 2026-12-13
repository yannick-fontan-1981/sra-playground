// Test the cost of trusting a visible early emblem. The two twins differ
// for the first time at opening. Keep all samples and choices fixed.
import assert from 'node:assert/strict';
import {id} from '../BCA-02b/indices.mjs';
import {layouts,fixture,one,open,replay,scored,terminal} from './montage.mjs';
import {observer} from './observateur.mjs';

const flags=[false,true],bits=[0,1],pairs=[],late=[];
const totals={};
function count(key) {totals[key]=(totals[key]??0)+1;}
function firstRead(g) {
  const initial=observer(g.initial).before();
  const idx=c=>g.reads.findIndex(r=>String(r.xy)===c);
  return {selected:idx(initial.read.control),raw:idx(initial.raw.control)};
}
function fixedPrefix(a,b) {
  assert.equal(a.trace.length,b.trace.length);
  assert.deepEqual(a.trace.slice(0,-1),b.trace.slice(0,-1));
  const {outcome:outA,...preA}=a.trace.at(-1),{outcome:outB,...preB}=b.trace.at(-1);
  assert.deepEqual(preA,preB);
  assert.notEqual(outA.after,outB.after);
  assert.deepEqual(a.plan.facts,b.plan.facts);
  assert.deepEqual(a.plan.bank.choices,b.plan.bank.choices);
  assert.notEqual(a.plan.answer.target,b.plan.answer.target);
  return id([a.trace.slice(0,-1),preA]);
}

// Shortcut intentionally ignores provenance. This is an audit only.
function borrow(g,r) {
  const [f]=r.plan.facts;
  assert.equal(r.plan.facts.length,1);
  assert.notEqual(f.source,r.plan.answer.target);
  const candidates=r.plan.bank.choices.filter(c=>c.format===f.format && c.value===f.value);
  const guessed=candidates.length===1?candidates[0].control:null;
  return terminal(g,r,guessed);
}

for(const layout of layouts) for(const request of bits) for(const swap of flags)
for(const cross of flags) for(const a of bits) for(const b of bits) {
  const params={...layout,request,gate:'one',cross,swap,values:[a,b]};
  const same=fixture({...params,early:true});
  const opposite=fixture({...params,early:true,request:1-request});
  const changed={...same,request:opposite.request,final:opposite.final,answer:opposite.answer};
  const {selected,raw}=firstRead(same);
  assert.equal(same.reads[selected].source,request);
  const path=[...one(selected),open()];
  const left=replay(same,path),right=replay(changed,path);
  const prefix=fixedPrefix(left,right);
  assert.equal(scored(same,left).focus,'right');
  assert.equal(scored(changed,right).focus,'abstain');
  const shortcut=borrow(changed,right);
  assert.equal(shortcut,a===b?'right':'wrong');
  count('borrowChanged_'+shortcut);
  const alternate=replay(changed,[...one(raw),open()]);
  assert.deepEqual(alternate.trace[0].pre,right.trace[0].pre);
  const rawOnChange=scored(changed,alternate).focus;
  assert.equal(rawOnChange,selected===raw?'abstain':'right');
  count('rawOrderChanged_'+rawOnChange);
  const complete=[...one(selected),...one(1-selected),open()];
  const bothA=replay(same,complete),bothB=replay(changed,complete);
  const fullPrefix=fixedPrefix(bothA,bothB);
  assert.equal(scored(same,bothA).focus,'right');
  assert.equal(scored(changed,bothB).focus,'right');
  assert.notEqual(bothA.plan.answer.proof.source,bothB.plan.answer.proof.source);
  const flipped=bothA.plan.answer.focus!==bothB.plan.answer.focus;
  assert.equal(flipped,a!==b);
  count(flipped?'changedClick':'changedProofOnly');
  pairs.push({params,prefix,first:same.reads[selected].xy,raw:same.reads[raw].xy,
    stable:left.plan.answer.focus,changed:right.plan.answer.why,shortcut,rawOnChange,
    fullPrefix,complete:[bothA,bothB].map(r=>({click:r.plan.answer.focus,
      target:r.plan.answer.target,proof:r.plan.answer.proof.returned}))});

  // The exact late/one stratum of ouverture.mjs, including absent values.
  for(const subset of (a===b?[false]:flags)) {
    const g=fixture({...params,early:false,subset});
    const first=firstRead(g).selected;
    const r=replay(g,[...one(first),open()]);
    if(scored(g,r).focus!=='abstain') continue;
    const result=borrow(g,r);
    assert.equal(result,subset?'abstain':a===b?'right':'wrong');
    count('borrowLate_'+result);
    late.push({params,subset,history:r.history,result});
  }
}
assert.equal(pairs.length,128);
assert.equal(late.length,96);
assert.deepEqual([totals.borrowLate_right,totals.borrowLate_wrong,totals.borrowLate_abstain],[32,32,32]);
assert.deepEqual([totals.changedClick,totals.changedProofOnly],[64,64]);
assert.deepEqual([totals.rawOrderChanged_right,totals.rawOrderChanged_abstain],[64,64]);
console.log(JSON.stringify({twins:pairs.length,lateRechecked:late.length,totals,digest:id([pairs,late]),
  examples:[true,false].map(eq=>pairs.find(t=>(t.params.values[0]===t.params.values[1])===eq &&
    t.rawOnChange==='right'))},null,2));
