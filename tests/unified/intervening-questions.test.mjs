import test from 'node:test';
import assert from 'node:assert/strict';
import {investigations,separateConsequences,survivors} from '../../src/gsa/factors/intervening-questions.mjs';
import {generate,run} from '../../scripts/unified/hidden-consequences.mjs';
import {read,digest,evidence} from '../../scripts/unified/harness.mjs';

const protocol=read(evidence+'U430a-protocol.json');
test('study of assignment effects forbids showing a target or mutating the source',()=>{
  const initial={values:[1],law:{actions:[2]}},copy=structuredClone(initial);
  const f=generate('selection',initial,[],protocol);
  assert.deepEqual(initial,copy);assert(f.worlds.length<=protocol.maxEdits+1);
  assert(f.worlds.every(t=>t.responses.length===f.raw.length));
  assert(!f.permitted.some(i=>f.starts.includes(i)));
  assert.throws(()=>generate('selection',{...initial,contrast:[2]},[],protocol),/anonymous/);
});
test('the experiment separates alternatives even when the deciding factor is initially masked',()=>{
  const worlds=[
    {future:[2],responses:[[1],[2],[2]]},
    {future:[1,2],responses:[[1],[-1,2],[2]]}
  ];
  const record=[{input:0,observed:[1]}];
  const offers=investigations(worlds,record,[0,1,2]);
  assert.equal(offers.remaining.length,2);
  assert.deepEqual(offers.choices,[1]);
  assert.equal(offers.consequence,1);assert.equal(offers.information,1);
  assert.deepEqual(survivors(worlds,[...record,{input:1,observed:[-1,2]}]),[worlds[1]]);
  assert.equal(survivors(worlds,[{input:1,observed:null}]).length,2);
  assert.equal(survivors(worlds,[{input:1,observed:[4]}]).length,0);
});
test('counting separable pairs agrees with enumeration, including ties, nonconsequential and missing predictions',()=>{
  for(let n=1;n<=30;n++){
    const worlds=Array.from({length:n},(_,j)=>({future:j%4,
      responses:[j%3,j%2,j%7,j%9,j===0?null:j]}));
    const score=[0,1,2,3].map(i=>worlds.reduce((s,a,j)=>s+worlds.slice(0,j)
      .filter(b=>b.future!==a.future&&a.responses[i]!==b.responses[i]).length,0));
    const best=separateConsequences(worlds,[0,1,2,3,4]);
    if(n===1)assert.equal(best,undefined);
    else{
      assert.equal(best.pairs,Math.max(...score));
      assert.equal(best.index,score.indexOf(Math.max(...score)));
    }
    assert(!separateConsequences(worlds.map(x=>({...x,future:0})),[0,1,2,3]));
  }
});
test('the frozen masked comparison reproduces all conditions and all pre-registered controls',()=>{
  const data=run(protocol),prior=read(evidence+'U430b-experiments.json.gz');
  assert.equal(digest(data),digest(prior));
  assert.equal(data.summary.models,207);assert.equal(data.actual.contexts,207*protocol.starts);
  assert.equal(data.actual.first.asked,data.actual.information.asked);
  for(const r of data.details){
    assert.equal(r.cases.length,2*protocol.starts);
    for(const t of r.cases){
      assert.equal(t.outcomes.first.chosen,t.outcomes.information.chosen);
      if(t.hidden)assert(t.read&&!t.altered&&!t.control);
      for(const a of Object.values(t.outcomes)){
        if(a.chosen)assert(a.index>=protocol.starts&&a.index<r.edits);
        if(a.exact)assert(a.hit);
        if(t.control)assert(a.hit);
      }
    }
  }
});
