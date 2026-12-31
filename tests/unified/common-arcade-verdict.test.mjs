import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {sha} from '../../scripts/unified/continuing-draw.mjs';
import {tasks} from '../../scripts/unified/access-arcade-draw.mjs';
import {asset,archive,verified} from '../../scripts/unified/access-arcade-verdict.mjs';

const raw=read(asset),cases=tasks(raw.bases);
const {rows,replay}=raw.runs.model;
const j=16;
test('feasible means under a hidden change and its matched abstention',()=>{
  const row=rows[j],w=verified(row,cases[j],replay.rows[j]);
  assert(w.within&&row.result.credit);
  assert.equal(row.events[1].viable,'one');
  assert.equal(row.events[1].withheld,1);
  const other=raw.runs.unscreened.rows[j];
  assert.equal(row.events[1].view,other.events[1].view);
  assert.equal(other.events[1].command,null);
  assert.deepEqual(row.steps[1].p,[40,7]);
});
test('a different reading, zero-priced extra branch or fake score cannot pass even with updated seals',()=>{
  for(const alter of [x=>x.events[0].view='unseen',x=>x.events[0].branches=33,
    x=>x.events[0].spent.walks=9,x=>x.result.credit=false,x=>x.initial='learned']){
    const x=structuredClone(rows[j]);
    alter(x);
    const {first,events,steps,result,stopped,initial}=x;
    x.hash=sha({first,events,steps,result,stopped,initial});
    assert.throws(()=>verified(x,cases[j],{...replay.rows[j],hash:x.hash}),assert.AssertionError);
  }
  assert.throws(()=>verified(rows[j],cases[j],replay.rows[j+1]),assert.AssertionError);
});
test('pair-level losses survive grouping, neither view nor law counts as a new geometry',()=>{
  const v=read(archive);
  assert.equal(sha(raw),v.seal);
  assert.equal(v.actions,43282);
  assert.deepEqual(v.bounds.all,{n:160,within:110,late:17,blocked:33});
  assert.deepEqual(v.versus.prior.pairs,{gains:2,losses:20});
  assert.deepEqual(v.versus.unscreened.pairs,{gains:36,losses:3});
  assert.equal(v.versus.parts.commands,0);
  assert.equal(v.factors[0].pairs,22);
  assert.equal(v.factors[0].exclusive.length,20);
  assert.equal(v.factors[0].bases,11);
  assert(v.directProofEquality);
});
