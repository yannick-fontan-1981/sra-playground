import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate } from '../../scripts/unified/score-probes.mjs';
const row=(code,v,last,first)=>({code,value:v,previous:last,majority:true,
  event:v==null?'unknown':v?'equal':'still',predictions:[first,true,null,false]});

test('a judgement is paired on available returns, with equal fallback elsewhere',()=>{
  const q=evaluate([row('a',false,true,false),row('b',true,false,null),
    row('a',false,false,true),row('b',null,true,false)]);
  assert.deepEqual([q.cases,q.games,q.measured],[4,2,3]);
  const [front,,silent]=q.grades;
  assert.deepEqual([front.announced,front.judged,front.correct,front.refused],[3,2,1,1]);
  assert.deepEqual(front.controls.previous,
    {paired:1,base:1,proposed:1,better:1,worse:1,delta:0,gains:[],losses:[],ties:['a']});
  assert.equal(front.controls.majority.delta,1);
  assert.equal(silent.controls.previous.delta,0);
  assert.equal(silent.controls.majority.delta,0);
});
test('an absent opportunity is not imputed as a perfect prediction',()=>{
  const t=evaluate([]);
  assert.equal(t.measured,0);
  for(const q of t.grades)assert.deepEqual([q.correct,q.judged,q.refused],[0,0,0]);
});
