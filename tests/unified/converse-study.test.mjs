import test from 'node:test';
import assert from 'node:assert/strict';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {allowance,projectTerms} from '../../src/gsa/knowledge/common/term-relations.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';
import {episode} from '../../scripts/unified/correspondence-episode.mjs';
import {design,original,arms} from '../../scripts/unified/converse-study.mjs';
import {decisions} from '../../scripts/unified/correspondence-revisit.mjs';

test('reversibility can affect admissibility independently of the work to justify an offer',()=>{
  const words=[0,1,0,1,0,1].map(kind=>({kind}));
  const request={relation:{words,links:[[0,1],[2,3]],focus:{word:0}},
    law:{free:[4,5],fixed:true,missing:[0,1,2,3]}};
  const values=[[0],[0],[1],[0],[0],[0]];
  const domains=values.map(word=>[{word,cost:0}]);
  domains[2].push({word:[0],cost:1});
  const run=noConverse=>{
    const bill=allowance(measure(initialEffort()));
    const data=projectTerms(request,values,domains,bill,{payConverse:true,noConverse});
    return {data,work:bill.used};
  };
  const a=run(false),b=run(true);
  assert.deepEqual(a.work,b.work);
  assert.deepEqual(a.data.valued,b.data.valued);
  assert.equal(a.data.rows.length,1);
  assert.equal(b.data.rows.length,2);
  assert(a.data.rows.every(t=>t.reversible));
  assert(b.data.rows.some(t=>!t.reversible));
});
test('changing only the question can change the action at equal grounding cost',async()=>{
  const {createCommon}=await detached('term-inquiry');
  const spec={...design(original.seed)[24].spec,control:'lag'};
  const play=(policy,audit=true)=>episode(spec,'horizontal',createCommon,policy,{audit});
  const {full,fullAsk,fullAct,fullBoth}=Object.fromEntries(
    ['full','fullAsk','fullAct','fullBoth'].map(k=>[k,play(arms[k])]));
  for(const row of [fullAsk,fullAct,fullBoth]){
    assert.deepEqual(row.work[0].grounding,full.work[0].grounding);
    assert.equal(row.work[0].purpose,'inquiry');
    assert.equal(row.initial,full.initial);
  }
  assert.notEqual(fullAsk.actions[0],full.actions[0]);
  assert.deepEqual(fullAct.actions,full.actions);
  assert.deepEqual(fullBoth.actions,fullAsk.actions);
  assert(!full.credit&&fullAsk.credit);
  const noDetails=play(arms.fullAsk,false);
  assert(!noDetails.work);
  assert.equal(decisions(fullAsk),decisions(noDetails));
});