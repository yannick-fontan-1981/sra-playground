import test from 'node:test';
import assert from 'node:assert/strict';
import { observedLaws,assessEffect,quality } from '../../scripts/unified/movement-audit.mjs';

const decision=(n,actor,credit=false)=>({
  exchange:{command:'ACTION1',source:'frame/'+n,expectations:{world:{
    actor,investigation:{programs:[['p','C11']]}
  }}},
  receipt:{after:'frame/'+(n+1),credit,subscribers:{world:{investigation:{C11:true}}}},
});
function fixture(){
  const define=(id,subject)=>({kind:'define',id,body:{
    relation:'moves-by',subject,object:[0,1],when:{input:1}}});
  const proof=(claim,n)=>({kind:'justify',claim,id:claim+'/'+n,
    source:{kind:'displacement',action:'ACTION1',before:'frame/'+n,ref:'frame/'+(n+1)}});
  const r={code:'sample',unified:{
    decisions:[decision(1),decision(2,'old'),decision(3),decision(4,'new',true),decision(5)],
    knowledge:{journal:[define('a','old'),define('b','new'),
      proof('a',1),proof('b',1),proof('against/b',2),proof('b',3)]}}};
  const inputs=[['old','new'],['new'],['old','new'],['new'],['new']]
    .map(tracks=>({left:new Map(tracks.map(t=>[t,[2,2,2,2]])),frame:[[1]]}));
  return {r,inputs};
}

test('select only a prior law for a visible track, before accessing the response',()=>{
  const {r,inputs}=fixture();
  const [a,b,c,d,e]=[...observedLaws(r,inputs.values())];
  assert.equal(a.target,undefined);
  assert.equal(b.target.track,'new');
  assert.equal(b.measurement.match,false);
  assert.equal(b.actor,undefined);
  assert.equal(b.missing,true);
  // A response from just one of two possible tracks cannot identify
  // that track as the earlier intended object.
  assert.equal(c.target,undefined);
  assert.equal(d.measurement,undefined);
  assert.equal(e.target,undefined);
  r.unified.knowledge.journal[4].source.before='unrelated';
  assert.throws(()=>[...observedLaws(r,inputs.values())]);
});

test('a changed screen may conflict with the predicted displacement',()=>{
  const {r,inputs}=fixture();
  const exams=[2,3,4].map(at=>({at,coherence:'C11',value:true,expected:false,majority:true}));
  const a=assessEffect(r,{code:r.code,run:{exams}},inputs.values());
  const {announced,unresolved,measured:m}=quality([a]);
  assert.deepEqual([announced,unresolved,m.n,m.hit,m.frequency,m.changedWithoutExpectedVector],[3,2,1,1,0,1]);
});
