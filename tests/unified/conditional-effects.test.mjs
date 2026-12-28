import {test} from 'node:test';
import assert from 'node:assert/strict';
import {induceResponse,inferConsequences,reviewConsequences} from '../../src/gsa/factors/conditional-effects.mjs';
import {learnPanel,changePanel} from '../../scripts/unified/transfer-induction.mjs';

const sample=(n=8)=>Array.from({length:n},(_,ref)=>{
  const a=ref%2,b=(ref>>1)%2,c=(ref>>2)%2;
  return {ref,facts:{a,b,c},effects:{moves:Boolean(a^b),gain:1+c}};
});
const rows=s=>s.map(({ref,facts,effects})=>({ref,facts,value:effects.moves}));
test('finds a joint explanation and witnesses against both simpler explanations',()=>{
  const q=inferConsequences(sample());
  const m=q.models.get('moves');
  assert.deepEqual(m.rules.map(t=>t.keys),[['a','b']]);
  assert.equal(m.rules[0].groups,4);
  for(const {omit,conflict:[i,j]} of m.rules[0].contrasts){
    const a=sample()[i],b=sample()[j];
    assert.notEqual(a.facts[omit],b.facts[omit]);
    assert.notEqual(a.effects.moves,b.effects.moves);
  }
  assert.deepEqual(q.forecast({a:0,b:1}),{moves:true});
  assert.deepEqual(q.forecast({a:1,b:1,c:1}),{moves:false,gain:2});
  assert.deepEqual(q.forecast({c:2}),{});
  assert.equal(induceResponse(rows(sample()),{width:1}).rules.length,0);
});
test('competing projections wait for a discriminating observation',()=>{
  const data=rows(sample()).map(t=>({...t,facts:{x:+t.value,y:+t.value}}));
  const q=induceResponse(data);
  assert.equal(q.rules.length,2);
  assert.equal(q.forecast({x:1,y:0}).status,'disputed');
  assert.equal(q.forecast({x:1}).status,'unknown');
  const w={facts:{x:1,y:0},value:true,ref:9};
  assert.equal(induceResponse(data.concat(w)).forecast(w.facts).value,true);
  assert.equal(induceResponse(data.concat(w,{...w,value:false,ref:10})).rules.length,0);
  assert.equal(q.forecast({x:1,y:0}).status,'disputed');
});
test('no certainty from interrupted search, repeated identities, hidden terms or a single effect',()=>{
  const r=rows(sample());
  assert.throws(()=>induceResponse(r.concat(r[0])));
  const q=induceResponse(r,{limit:5});
  assert(q.cut);
  assert.equal(q.forecast(r[0].facts).status,'unfinished');
  assert.equal(induceResponse(r.filter(t=>!t.value)).rules.length,0);
  assert.equal(induceResponse([]).forecast({}).status,'insufficient');
  assert.throws(()=>induceResponse(r,{width:-1}));
  assert.deepEqual(inferConsequences(sample().map(t=>({...t,effects:{moves:null}}))).forecast({}),{});
});
test('a local reversal of one relation need not reset the others',()=>{
  const observations=sample(),prior=inferConsequences(observations);
  const flipped=observations.map(t=>({...t,effects:{...t.effects,moves:!t.effects.moves}}));
  const r=reviewConsequences(prior,flipped);
  const f=flipped[0].facts;
  assert.equal(r.read(f,'moves').source,'local');
  assert.equal(r.read(f,'gain').source,'transfer');
  assert.equal(r.reviews.get('moves').contradictions.length,8);
  assert.deepEqual(r.calibrated(f),flipped[0].effects);
  assert.deepEqual(prior.forecast(f),observations[0].effects);
  const changed=observations.map(t=>({...t,effects:{moves:!!t.facts.c}}));
  assert.equal(reviewConsequences(prior,changed).calibrate(f,'moves').status,'unidentified');
  assert.deepEqual(reviewConsequences(prior,flipped.slice(0,1)).calibrated(f),{});
});
test('whole tuples do not buy recombination, and familiar labels can lie',()=>{
  const {summary:s}=learnPanel({decks:3,worlds:48});
  const {factored,whole,relabelled,relearned,newLetters}=s.byMode;
  assert.equal(factored.minimal,s.recipients);
  assert(factored.solved>whole.solved&&s.unseen>0);
  assert.equal(newLetters.solved,0);
  assert(relabelled.invalid>0);
  assert.equal(relearned.invalid,0);
  const {summary:t}=changePanel({decks:4,worlds:32,steps:[16,32]});
  assert(t.every(q=>!q.calibrated.invalid));
});
