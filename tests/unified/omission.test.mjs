import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {Omission,response,stimulus} from '../../src/gsa/factors/omission.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {judgements,preparation} from '../../src/gsa/factors/precedence.mjs';
import {digest} from '../../scripts/unified/harness.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';

function sample(x=5,selection=false,tone=3,clock=false,product=false){
  const a=Array.from({length:24},()=>Array(24).fill(0));
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)a[i+8][x+j]=tone;
  if(selection)a[9][x+1]=tone+1;
  if(clock)a[0][0]=5;
  if(product)a[13][14]=9;
  return scan(a);
}
const x=sample(),y=sample(5,true),u=sample(5,false,3,true),z=sample(5,true,3,true,true);
const initial={d:6,p:[6,9]},testAct={d:5};
const board=(s,ref='q',more={})=>({o:{frame_hash:digest(s.rows),available_action_refs:['ACTION5','ACTION6'],
  observation_ref:ref,state:'NOT_FINISHED'},canReset:true,canUndo:true,left:10,...more});
const before={hash:board(x).o.frame_hash,menu:'ACTION5,ACTION6',status:'NOT_FINISHED'};
function history(confidence=.9){
  const previous={...preparation(x,initial,y,[5,6]),ref:'origin',base:'x'};
  const priors=Object.fromEntries(judgements.map(k=>[k,{belief:confidence,yes:10,no:3}]));
  return {previous,priors,trials:new Map()};
}
function begin(o,start=1,b=board(y),sequence=history(),top={}){
  return o.initiate(sequence,b,top,before,before,start);
}
function trial({outcome=z,alone=u,setup=new Omission(),start=1}={}){
  const source=board(x);
  const r=begin(setup,start);
  assert.equal(r.host,start===1?'reset':'undo');
  setup.restored(source);
  assert.deepEqual(setup.next(source).act,testAct);
  setup.receive('alone',{s:x,plan:{}},board(alone),false,alone);
  const back=setup.returnTo(board(alone),start);
  assert.equal(back.host,r.host);
  setup.restored(source);
  assert.deepEqual(setup.next(source).act,initial);
  assert.deepEqual(setup.receive('reproduce',{s:x,plan:{}},board(y),false,y),{reproduced:true});
  const t=setup.next(board(y));
  assert.deepEqual(t.act,testAct);
  const result=setup.receive(t.stage,{s:y,plan:{}},board(outcome),false,outcome);
  assert.equal(setup.branch,undefined);
  assert.equal(setup.measures.returned,2);
  assert.equal(setup.measures.complete,1);
  return {setup,result};
}
test('separate reversal, independently shared marks and new effects at the same location',()=>{
  assert.deepEqual(response(x,y,u,u),{novel:0,reverted:1,independent:1,peripheral:0,cancel:true});
  assert.equal(response(x,y,z,u).novel,1);
  assert.equal(response(x,y,z,z).novel,0);
  assert.equal(response(x,y,scan([[7]]) ),undefined);
  for(const start of [1,3]){
    const {setup,result}=trial({start});
    assert(result.peripheral);
    assert(!result.isolated);
    assert.equal(setup.methods.size,1);
    assert.equal(begin(setup),undefined);
  }
  const cancellation=trial({outcome:u});
  assert(cancellation.result.residue.cancel);
  assert.equal(cancellation.setup.methods.size,0);
  assert.equal(trial({alone:z}).setup.methods.size,0);
  assert(trial({alone:x}).result.isolated);
});
test('an intervention requires slack, available operations, a positive expectation and no observed control',()=>{
  for(const b of [board(y,'q',{left:5}),board(y,'q',{canReset:false,canUndo:false})]){
    assert.equal(begin(new Omission(),1,b),undefined);
  }
  assert(!begin(new Omission({noRecovery:true})));
  assert(!begin(new Omission(),1,board(y),history(.2)));
  assert(begin(new Omission({noSelect:true}),1,board(y),history(.2)));
  assert(!begin(new Omission(),1,board(y),history(),{agreement:{}}));
  const seen=history();seen.trials.set('x',new Map([['5',{}]]));
  assert(!begin(new Omission(),1,board(y),seen));
  const no=board(y);no.o.available_action_refs=['ACTION6'];
  assert(!begin(new Omission(),1,no));
});
test('a failed restoration, menu change, terminal result or nonrepeatable A interrupts the comparison',()=>{
  for(const key of ['frame_hash','state','available_action_refs']){
    const o=new Omission(),v=board(x);begin(o);
    v.o[key]=key==='available_action_refs'?['ACTION6']:'different';
    o.restored(v);
    assert(!o.next(board(x)));
    assert.equal(o.measures.failed,1);
  }
  for(const done of [true,false]){
    const o=new Omission();begin(o);o.restored(board(x));
    o.receive('alone',{s:x,plan:{}},board(u),done,done?undefined:u);
    if(done)assert.equal(o.measures.directCredit,1);
    else{
      assert(o.returnTo(board(u),1));o.restored(board(x));
      o.receive('reproduce',{s:x,plan:{}},board(z),false,z);
      assert.equal(o.measures.failed,1);
    }
    assert(!o.branch);
    assert.equal(o.methods.size,0);
  }
});
test('a local finding can travel across a change of shape position and hue and be retracted',()=>{
  const {setup}=trial();
  setup.boundary();
  const s=sample(10,false,7),n=sample(10,true,7);
  const moved=preparation(s,{d:6,p:[11,9]},n,[5,6]);
  assert.equal(stimulus(moved).kind,stimulus(history().previous).kind);
  const p={command:testAct,utility:0};
  setup.offer(moved,[p]);
  assert(p.utility>0);
  const feedback=setup.receive(null,{previous:s,plan:p,s:n},board(s),false,s);
  assert(!feedback.renewed);
  const rival={command:testAct,utility:0};
  setup.offer(moved,[rival]);
  assert.equal(rival.utility,0);
  assert.equal(setup.measures.contradicted,1);
});
test('no new teacher packet enters the probe or its controls',async()=>{
  const data=await trainingPacket('factoredorder','GLOB');
  for(const part of ['','withoutexperiments','withoutselection','withoutpractice']){
    const policy='factoredprobe'+part;
    assert.deepEqual(await trainingPacket(policy,'GLOB'),data);
    assert.equal(configuration(policy).probe,!part.includes('experiments'));
  }
  assert.equal(configuration('factoredorder').probe,false);
});
test('an operation with an extensive or remote displacement is not interrupted like a local mark',()=>{
  for(const condition of [{limited:false},{displaced:true,distantEffect:true}]){
    const h=history();
    Object.assign(h.previous.facts,condition);
    assert(!begin(new Omission(),1,board(y),h));
    assert(begin(new Omission(configuration('factoredprobewithoutlocality')),1,board(y),h));
  }
});
test('audit rejects a different B, a changed restoration and an unreproduced result',async()=>{
  const {experiments}=await import('../../scripts/unified/plan-results.mjs');
  const steps=[6,'reset',5,'reset',6,5].map((action,i)=>({level:1,action,
    after:['y','x','x','x','y','z'][i],...action===6&&{point:{x:3,y:8}}}));
  const record={steps,opening:'x',learning:{}};
  const decisions=steps.map((s,j)=>{
    const stage=({2:'alone',4:'reproduce',5:'together'})[j];
    const test=stage&&{source:'start',stage,tag:'test',question:{belief:.6}};
    return {source:j?'s'+j:'start',modeling:{question:{experiment:test}},
      modelReceipt:{experiment:{difference:{total:0},control:{total:0}}}};
  });
  // A complete, independently checked receipt supplies denominators.
  const row=structuredClone(record);
  row.learning.omissions={begun:1,complete:1,reuse:0,confirmed:0,cancel:0};
  assert.equal(experiments(row,decisions).experiments.evidence.length,1);
  for(const [i,update] of [[5,{action:4}],[1,{after:'y'}],[4,{after:'z'}],[4,{point:{x:1,y:8}}]]){
    const broken=structuredClone(row);
    Object.assign(broken.steps[i],update);
    assert.throws(()=>experiments(broken,decisions));
  }
});
