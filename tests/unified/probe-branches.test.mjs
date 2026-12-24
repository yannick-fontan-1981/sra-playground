import assert from 'node:assert/strict';
import test from 'node:test';
import { digest } from '../../scripts/unified/harness.mjs';
import { branch } from '../../scripts/unified/probe-branches.mjs';
import { gridPermanence } from '../../src/sic/algebra/grid-permanence.ts';

function setup(){
  const image=x=>{
    const frame=Array.from({length:18},()=>Array(20).fill(0));
    for(const y of [6,7,8])for(let i=0;i<3;i++)frame[y][x+i]=2;
    return {frame,level:1,levelsCompleted:0,state:'NOT_FINISHED',availableActionIds:[1,2,3]};
  };
  const first=image(3),prefix=image(6),counter=image(9);
  const stamp=b=>'obs:frame:'+digest(b.frame).slice(0,16);
  const tracker=gridPermanence();
  tracker.begin(first.frame);
  const positions=tracker.locate(prefix.frame);
  const track=[...positions].find(([,a])=>a[0]===6)?.[0];
  assert(track);
  const decisions=[
    {exchange:{source:stamp(first),command:'ACTION1'},receipt:{after:stamp(prefix),credit:false}},
    {exchange:{source:stamp(prefix),command:'ACTION3'}},
  ];
  const row={code:'fixture',opening:digest(first),view:'native',steps:[
    {level:1,action:1,after:digest(prefix)},{level:1,action:3},
  ]};
  const plan={at:2,prefix:digest(prefix),chosen:'ACTION3',source:stamp(prefix),level:1};
  const option={command:'ACTION1',physical:1,priorAt:1,predictions:[true,null],vector:[3,0],track};
  const calls=[];
  const start=()=>({send(req){
    calls.push(req);
    if(req.type==='load')return first;
    if(calls.length===2&&req.actionId===1)return prefix;
    if(req.actionId===1)return counter;
    throw Error('Should not execute the discarded factual action');
  },close(){calls.push('closed')}});
  return {row,decisions,plan,option,calls,start,prefix,counter};
}
test('a fresh branch pays for the original opening and prefix and replaces just one action',async()=>{
  const {row,decisions,plan,option,calls,start}=setup();
  const {answer}=await branch(row,decisions,plan,option,start);
  assert.deepEqual(calls.map(t=>t.actionId??t.type??t),['load',1,1,'closed']);
  assert.equal(answer.used,2);
  assert.equal(answer.aspects.matches,true);
  assert.deepEqual(answer.vector,[3,0]);
});
test('a legal alternative requires the same prefix, an actual offer and a distinct control',async()=>{
  for(const payload of [{command:'ACTION3',physical:3},{physical:3},{priorAt:2},{predictions:[null]}]){
    const {row,decisions,plan,option,calls,start}=setup();
    await assert.rejects(branch(row,decisions,plan,{...option,...payload},start));
    assert.deepEqual(calls,[]);
  }
  const {row,decisions,plan,option,calls,start,prefix}=setup();
  prefix.availableActionIds=[2,3];
  await assert.rejects(branch(row,decisions,plan,option,start));
  assert.deepEqual(calls.map(t=>t.actionId??t.type??t),['load',1,'closed']);
});
test('a new level supplies no displacement proof for the previous scene',async()=>{
  const {row,decisions,plan,option,start,counter}=setup();
  counter.level=2;
  counter.levelsCompleted=1;
  const {answer}=await branch(row,decisions,plan,option,start);
  assert.equal(answer.credit,1);
  assert.equal(answer.vector,null);
  assert.equal(answer.aspects.matches,null);
});
