import assert from 'node:assert/strict';
import test from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {verify,packet} from '../../scripts/unified/public-questions.mjs';
import {MeaningAssignment,visibleDemand} from '../../src/gsa/factors/assignment-questions.mjs';

const movement={d:6,p:[2,3]};
const s={frame:[[0]],state:'NOT_FINISHED',levelsCompleted:0,availableActionIds:[6]};
const view=()=>read('docs/unified/evidence/U595c-public.json.gz');

test('Only the reception contains a consequence, with no label supplied by the examiner',()=>{
  const x=packet(0,s,{action:6,point:{x:2,y:3},level:4},{...s,frame:[[1]],levelsCompleted:1});
  const y=packet(0,s,{action:6,point:{x:2,y:3}},s);
  assert.deepEqual(x.slice(0,2),y.slice(0,2));assert.deepEqual(x[1].command,movement);
  assert.equal(x[0].rights.act,false);assert.equal(x[0].rights.propose,false);
  assert(!('levelsCompleted'in x[0].observation));assert(x[2].credit);
});
test('Development archive binds six native replays, command order and independent assignment indices',()=>{
  const v=view();
  assert(verify(v));assert.equal(v.samples.reduce((s,t)=>s+t.audit.count,0),136);
  assert.equal(v.samples.reduce((s,t)=>s+t.audit.assignments.length,0),96);
  const a=v.samples[0].events[0];a.credit=true;assert.throws(()=>verify(v));
});
test('An assignment gate names the first refusal and never gives access by observing',()=>{
  const q=new MeaningAssignment(undefined,{inspect:true,active:true});
  const assess=(views,guard,menu=[6],main=null)=>{
    assert.equal(q.consider(views,{},menu,main,()=>false,c=>c,guard,false,10),undefined);
    return q.gate.entrance;
  };
  assert.equal(assess([],true),'no-view');
  assert.equal(assess([{}],true,[]),'guarded');
  assert.equal(assess([{}],false,[]),'menu');
  assert.equal(assess([{}],false),'non-ordinary');
  assert.equal(assess([{}],false,[6],{relation:'response'}),'open');
  assert.equal(q.gate.probes[0].reason,'sources');
  assert.equal(q.stats.calls,0);
  const z=new MeaningAssignment();z.consider([],{},[],null,null,null,true,false,1);
  assert(!z.gate);
});
test('Admission to a method and binding one of its readings are separate gates',()=>{
  const q={sources:[],reusable:new Set([2])};
  let d={};visibleDemand(q,null,1,null,d);assert.equal(d.reason,'reusable');
  q.reusable.clear();q.controls=[];q.first={active:[0]};
  d={};visibleDemand(q,null,1,null,d);assert.equal(d.reason,'inactive-at-start');
  q.controls.push({});q.state=()=>({values:[1],active:[0]});
  d={};visibleDemand(q,null,0,null,d);assert.equal(d.reason,'budget');
});
test('Waiting trajectories are additional interventions on admitted transformations only',()=>{
  const v=read('docs/unified/evidence/U595e-public.json.gz');
  assert.equal(v.arm,'retainedWait');assert(verify(v));
  assert.equal(v.samples.length,4);
  assert.equal(v.samples.reduce((s,t)=>s+t.audit.count,0),234);
  assert.equal(v.samples.reduce((s,t)=>s+t.audit.assignments.length,0),58);
  delete v.arm;
  assert.throws(()=>verify(v));
});
