import test from 'node:test';
import assert from 'node:assert/strict';
import {proposals,decision,score,summarize} from '../../scripts/unified/replay-timing.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';

const b={d:6,p:[1,2]},a={d:6,p:[4,2]};
const pair={a,b};
const history={free:{first:pair,target:pair,specific:true,unique:true,resolved:true},
  verdict:{free:{both:{same:false,initial:false}}}};
const label=(before,row,remaining,proof=history)=>{
  const q={i:0,proposed:proposals(proof,2),available:2,remaining};
  const trials=new Map([[opKey(b)+' '+opKey(a),{history:before,win:before.at(-1).credited}],[opKey(a),{win:false}]]);
  return decision(q,proof,{steps:row},trials,'free','both');
};
const steps=[{action:6,after:'old'},{action:6,after:'older'}];
test('an endpoint sooner than the trace can be observed even after a timing disagreement',()=>{
  const r=label([{after:'new'},{after:'done',credited:true}],steps,7);
  assert(r.novelState&&r.novel&&r.ordinary&&r.required&&r.shorter&&!r.reference);
  const record={code:'a',level:1,remaining:7,methods:{'free/both':r,'free/specific':r}};
  const t=summarize([record]);
  assert.equal(t.pairs,1);assert.equal(t.short,1);assert.equal(t.earlyLevels,1);
  assert.equal(t.methods['free/both'].earliest,5);
  const s=score([record,{...record,methods:{'free/both':{...r,reduction:3}}}],'free/both');
  assert.equal(s.earliest,5);assert.equal(s.earlyLevels,1);
});
test('an immediate win does not confirm a pair or certify a necessity',()=>{
  const r=label([{after:'done',credited:true}],steps,2);
  assert(r.early&&r.shorter&&!r.required&&!r.second&&!r.novel);
  assert.deepEqual(proposals(history,1),{});
});
test('an exact match must reproduce both steps and the outcome',()=>{
  const t={...history,verdict:{free:{both:{initial:true,same:true,win:true}}}};
  assert.throws(()=>label([{after:'old'},{after:'other',credited:true}],steps,2,t));
  assert.throws(()=>label([{after:'old'},{after:'older',credited:false}],steps,2,t));
  const r=label([{after:'old'},{after:'older',credited:true}],steps,2,t);
  assert(r.required&&r.known&&!r.novel&&!r.shorter);
});
