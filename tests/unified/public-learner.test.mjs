import test from 'node:test';
import assert from 'node:assert/strict';
import {PublicLearner,agrees} from '../../src/gsa/factors/public-learner.mjs';
import {arbitrate,channelSummary,firstChange,play} from '../../scripts/unified/continuous-play.mjs';
import {subset} from '../../scripts/unified/condition-admissions.mjs';
import {read} from '../../scripts/unified/harness.mjs';

const opportunity=()=>({frame:[[1,1],[8,8]],menu:[4,6],remaining:2});
const offer=()=>({command:{d:6,p:[1,0]},proof:{choices:[{margin:2}]}});
function consumer(answer=offer){
  return {consider:answer,commit(){},receive(){},boundary(){}};
}

test('A reader may independently propose. Its only external signal before feedback is the chosen public command',()=>{
  const events=[],a=opportunity(),reply=opportunity(),proposal=offer();
  const r=new PublicLearner({
    consider(obs){
      events.push(['initial',Object.keys(obs).sort()]);
      obs.menu.splice(0);obs.frame[0][0]=-1;
      return proposal;
    },
    commit(x){
      events.push(['public',structuredClone(x)]);
      proposal.command.p[0]=0;proposal.proof.choices.length=0;
      x.command.d=1;
      return {attempt:1};
    },
    receive(x){
      events.push(['observation',Object.keys(x).sort()]);
      x.frame[1][1]=5;
    },
    boundary(){events.push('closed')}
  });
  const independent=r.consider({...a,identity:99,need:'hidden',level:7});
  assert.deepEqual(a,opportunity());
  assert.deepEqual(r.commit({d:4,owner:'hidden'},{incumbent:{d:4}}),{attempt:1});
  assert.deepEqual(independent,{...offer(),terminal:false});
  r.receive({...reply,credit:false,accepted:false});
  assert.deepEqual(reply,opportunity());
  assert.deepEqual(events,[
    ['initial',['frame','menu','remaining']],['public',{command:{d:4}}],
    ['observation',['credit','frame','menu']]]);
  assert.equal(r.counts.different,1);
  assert.equal(r.counts.outsider,1);
  assert.equal(r.counts.displaced,0);
  assert.equal(r.counts.declined,1);
  assert.equal(r.counts.selected,0);
});
test('A credit does not present the next opening as an effect. Reset and undo close outstanding predictions',()=>{
  const events=[];
  const c=new PublicLearner({...consumer(),receive:x=>events.push(x),boundary:()=>events.push('boundary')});
  const a=c.consider(opportunity());
  c.commit(a.command,{selected:true,incumbent:{d:4}});
  c.receive({...opportunity(),credit:true});
  assert.deepEqual(events,[{credit:true},'boundary']);
  assert.equal(c.counts.credits,1);
  assert.equal(c.counts.displaced,1);
  c.consider(opportunity());
  c.boundary();
  assert.equal(events.at(-1),'boundary');
  assert.throws(()=>c.receive({...opportunity(),credit:false}));
  assert.equal(c.counts.restored,1);
  assert.equal(c.counts.observed,1);
});
test('Abstention and a proposal that lost arbitration require the same paired return',()=>{
  const r=new PublicLearner(consumer(()=>undefined));
  assert.equal(r.consider(opportunity()),undefined);
  assert.throws(()=>r.consider(opportunity()));
  assert.throws(()=>r.commit({d:4},{selected:true}));
  assert.throws(()=>r.receive({...opportunity(),credit:false}));
  r.commit({d:4});
  assert.throws(()=>r.commit({d:4}));
  assert.throws(()=>r.stop());
  assert.throws(()=>r.boundary());
  assert.throws(()=>r.replace(consumer()));
  r.receive({...opportunity(),credit:false});
  r.consider(opportunity());r.stop();
  const s=channelSummary(r,{consider:[]});
  assert.equal(s.counts.silent,2);
  assert.equal(s.counts.stopped,1);
  assert.equal(s.counts.observed,1);
  assert.throws(()=>r.receive({credit:true}));
});
test('The learner has no authority to enlarge the menu, the budget or the data channel',async()=>{
  const wrong=command=>new PublicLearner(consumer(()=>({command,proof:{}})));
  for(const c of [{d:1},{d:4,p:[0,1]},{d:6},{d:6,p:[0,-1]},{d:6,p:[0,2]},{d:6,p:[.5,1]}])
    assert.throws(()=>wrong(c).consider(opportunity()));
  assert.throws(()=>new PublicLearner({}));
  assert.throws(()=>new PublicLearner(consumer(()=>({command:{d:4}}))).consider(opportunity()));
  assert.throws(()=>new PublicLearner(consumer()).consider({...opportunity(),remaining:0}));
  let invoked=false;
  await assert.rejects(()=>play(subset('confirmation')[0],{factory:()=>{invoked=true}}));
  assert.equal(invoked,false);
});
test('Observation, intervention, abstention and a genuine displacement remain distinguishable',()=>{
  const a=offer(),b={command:{d:4}};
  assert.equal(arbitrate('observe',b,a).plan,b);
  assert.equal(arbitrate('observe',undefined,a).plan,undefined);
  assert.equal(arbitrate('prefer',b,undefined).plan,b);
  assert.equal(arbitrate('prefer',b,a).plan,a);
  assert.equal(arbitrate('vacant',b,a).plan,b);
  assert.equal(arbitrate('vacant',undefined,a).plan,a);
  assert.equal(arbitrate('solo',b,undefined).plan,undefined);
  assert(agrees(a.command,offer().command));
  assert(!agrees(a.command,{d:6,p:[0,1]}));
  const one={opening:'initial',steps:[{action:4,after:'received'}],decisions:[]};
  assert.equal(firstChange(one,one),undefined);
  assert.equal(firstChange(one,{...one,steps:one.steps.concat({action:5})}).at,2);
  assert.throws(()=>firstChange(one,{...one,steps:[{action:4,after:'other'}]}));
});

test('Two independent readers recovered the same 1,352 public choices as the frozen single reference',()=>{
  const input=read('docs/unified/evidence/U614b-isolated.json.gz');
  const arm=input.summaries.find(x=>x.name==='ordinary');
  const replay=read('docs/unified/evidence/U617a-channel.json.gz');
  assert.equal(replay.steps,1352);assert.equal(replay.levels,29);
  assert.equal(replay.records.length,arm.records.length);
  for(const [i,r]of replay.records.entries()){
    const a=arm.records[i];
    assert.equal(a.code,r.code);
    assert.deepEqual(a.proof,r.proof);
    const c=r.challenger.counts,b=r.incumbent.counts;
    assert.equal(c.selected,0);
    assert.equal(c.aligned,r.proof.count);
    assert.equal(c.observed,r.proof.count);
    assert.equal(b.selected,c.observed);
    assert.equal(c.credits,r.proof.won);
  }
});
