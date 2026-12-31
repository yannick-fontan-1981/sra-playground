import assert from 'node:assert/strict';
import test from 'node:test';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {PublicLearner} from '../../../src/gsa/factors/public-learner.mjs';
import {createLearner} from '../../../src/gsa/knowledge/atlas/learner.mjs';
import {obligationsFor,judgeProject,bindReading,updateBinding,readMeasurement} from '../../../src/gsa/knowledge/atlas/project-relevance.mjs';

const direct=()=>directAccount({limit:32});
const atlas=compileAtlas();
const necessary={id:'source',proofs:[[true,false]],due:2};
const probe={id:'contrast',at:1,readings:[[0],[1]]};
const planned={...probe,id:'on path',at:2,inPlan:true};

function check(facts,tests,options){
  const actual=judgeProject(account(atlas),2,facts,tests,options);
  assert.deepEqual(actual,judgeProject(direct(),2,facts,tests,options));
  return actual;
}
test('A planned measurement before the change makes the second question redundant',()=>{
  const r=check([necessary],[probe,planned]);
  assert.equal(r.status,'embedded');
  assert.deepEqual(r.installed,[1]);
  assert.equal(check([necessary],[probe,planned],{ignoreInstalled:true}).status,'measure');
});

test('Waiting for a shared command past the last opportunity is harmful',()=>{
  const r=check([{...necessary,due:1}],[probe,planned]);
  assert.equal(r.status,'measure');
  assert.equal(r.method,'contrast');
  assert.equal(r.deadline,1);
  assert.equal(check([{...necessary,due:1}],[planned]).status,'unavailable');
});

test('A distinction with no consequence, or an independent proof, preserves the shared step',()=>{
  assert.equal(check([{...necessary,proofs:[[true,true]]}],[probe]).status,'keep');
  const independent={...necessary,proofs:[[true,false],[false,true]]};
  assert.deepEqual(check([independent],[probe]).preserved,['source']);
  const revised={...necessary,proofs:[[false,false],[true,true]]};
  assert.equal(check([revised],[probe]).status,'keep');
  assert.equal(check([{...necessary,proofs:[[false,false]]}],[probe]).status,'repair');
  assert.equal(check([{...necessary,proofs:[[null,false]]}],[probe]).status,'unassessed');
});

test('A movement with overlapping possible responses fails to answer the question',()=>{
  const common={...planned,readings:[[1,2],[2]]};
  assert.equal(check([necessary],[common,probe]).method,'contrast');
  assert.deepEqual(readMeasurement(common.readings,2),[0,1]);
  assert.deepEqual(readMeasurement(common.readings,1),[0]);
  assert.equal(readMeasurement(common.readings,0),undefined);
  assert.equal(readMeasurement(common.readings,null),undefined);
});

test('Another proposer can pay for the scheduled test, without sharing its motive',()=>{
  const domain={members:[{site:5},{site:9}],options:[0,2]};
  const state={turn:0,agents:[2,9]};
  let actual;
  const channel=new PublicLearner({
    consider:()=>({command:{d:2},proof:{}}),
    commit:({command})=>{actual=bindReading(domain,state,command.d===6?-2:1)},
    receive:({frame})=>updateBinding(actual,frame[0][0]),boundary(){}
  });
  const frame=[[2,9]];
  channel.consider({frame,menu:[2,6],remaining:2});
  channel.commit({d:6,p:[1,0]},{selected:false,incumbent:{d:6,p:[1,0]}});
  const r=channel.receive({frame:[[9,2]],credit:false,menu:[2,6]});
  assert.deepEqual(r.event.options,[2]);
  assert.equal(r.event.left,1);
  assert.equal(r.event.status,'narrowed');
  assert.equal(channel.counts.selected,0);
  assert.equal(bindReading(domain,state,-1),undefined);
  assert.equal(updateBinding(actual,3).event.status,'unmeasured');
});

test('One observation can separate two needed conclusions, subject to the earlier deadline',()=>{
  const facts=[{id:'controlled',due:4,proofs:[[true,false]]},{id:'available',due:1,proofs:[[false,true]]}];
  const d=obligationsFor(2,facts);
  assert.equal(d.needs.length,1);
  assert.equal(d.needs[0].due,1);
  assert.equal(check(facts,[{...planned,at:1}]).status,'embedded');
  assert.equal(check(facts,[planned,probe]).status,'measure');
  assert.equal(obligationsFor(17,[necessary]),undefined);
});
test('Active review requires a full question and a projection',()=>{
  assert.throws(()=>createLearner({reviewProject:true}),/membership/);
  assert.throws(()=>createLearner({combineQuestions:true}),/project/);
});
