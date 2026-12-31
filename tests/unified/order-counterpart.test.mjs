// Archive only the exposed development draw started before closure.
// No new seed, calibration, policy, native admission or held-out run.
import assert from 'node:assert/strict';
import test from 'node:test';
import {draw,world,witness,cases} from '../../scripts/unified/order-world.mjs';
import {ceiling} from '../../scripts/unified/order-ceiling.mjs';
import {createPlacementReader} from '../../src/gsa/knowledge/atlas/placement-reader.mjs';
import {PublicLearner} from '../../src/gsa/factors/public-learner.mjs';

const examples=draw('demo');
test('public feasibility can be strictly less than physical feasibility',()=>{
  let feasible=0,possible=0,n=0;
  for(const m of examples){
    const c=ceiling(m);
    possible+=c.attainable;
    const laws=cases(m);
    n+=laws.length;
    for(const r of laws.filter(t=>t.bar===1&&t.spare===1&&t.cue==='silent')){
      const simulator=world(m,r);
      let credit=false;
      for(const cmd of witness(m,r)){
        assert(!credit);
        credit=simulator.act(cmd).credit;
      }
      assert(credit);
      feasible++;
    }
  }
  assert.deepEqual({feasible,possible,n},{feasible:128,possible:1149,n:1536});
});

function follow(m,r){
  let last;
  const machine=world(m,r);
  const channel=new PublicLearner(createPlacementReader({compareOrder:true,trace:x=>last=x}));
  let input=machine.show();
  const commands=[];
  while(!input.credit&&input.remaining){
    const p=channel.consider(input);
    if(!p){channel.stop();break}
    const q=channel.commit(p.command,{selected:true});
    assert.deepEqual(q.receipt,p.proof.receipt);
    commands.push(p.command);
    input=machine.act(p.command);
    const response=channel.receive(input);
    assert(response.cost.branches<=32);
  }
  return {commands,sign:last.reading?.sign,won:!!input.credit};
}
test('same display movement with the opposite physical read order',()=>{
  const counts={call:[0,0],jump:[0,0],assumed:0,changed:0,gestures:0};
  for(const m of examples)for(const control of ['call','jump'])for(const bar of [1,-1]){
    const r={bar,control,spare:1,cue:'silent',budget:2*m.parts.length+2};
    const a={...r,sign:bar},b={...r,sign:-bar};
    assert.deepEqual(world(m,a).show(),world(m,b).show());
    const x=follow(m,a),y=follow(m,b);
    assert.deepEqual(x.commands,y.commands);
    counts[control][0]+=Number(x.won);
    counts[control][1]+=Number(y.won);
    counts.assumed+=Number(x.sign!=null);
    counts.changed+=Number(x.won!==y.won);
    counts.gestures+=x.commands.length+y.commands.length;
  }
  console.log(JSON.stringify(counts));
  assert(counts.changed>0);
});
