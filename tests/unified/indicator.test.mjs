import test from 'node:test';
import assert from 'node:assert/strict';
import {machine,development} from '../../scripts/unified/indicator-world.mjs';
import {pair,play,calibrate} from '../../scripts/unified/indicator-study.mjs';
import {createIndicatorReader} from '../../src/gsa/knowledge/atlas/indicator-reader.mjs';
import {relation,learnIndicator} from '../../src/gsa/knowledge/atlas/indicator-memory.mjs';
import {PublicLearner} from '../../src/gsa/factors/public-learner.mjs';

const roots=development(),memory=relation(1);
const tight=t=>({...t,budget:t.places?5:9});
const execute=(x,options)=>play(tight(x),options,true);

test('the physical law changes the necessary role, not the opening or any source',()=>{
  for(const world of roots){
    const [left,right]=pair(tight(world));
    assert.deepEqual(machine(left).show(),machine(right).show());
    const a=execute(left,{memory}),b=execute(right,{memory});
    assert.equal(a.observation.step,b.observation.step);
    assert.equal(a.observation.sign,-b.observation.sign);
    const j=a.observation.step;
    assert.deepEqual(a.commands.slice(0,j),b.commands.slice(0,j));
    assert.deepEqual(a.log[j-1].before,b.log[j-1].before);
    assert.notDeepEqual(a.commands[j],b.commands[j]);
    assert.equal(a.credit&&b.credit,true);
    assert(!a.cuts&&!b.cuts);
    const repair=[a,b].find(x=>x.commands[j].host);
    assert(repair.log[j+1].before.offer.restored.exact);
    assert(!repair.log[j+1].before.offer.cost.spent.walks);
  }
});

test('induce on a first population and verify on another without transferring an address',()=>{
  for(const polarity of [1,-1]){
    const worlds=roots.map(t=>({...t,polarity}));
    for(const target of worlds){
      const sources=worlds.filter(t=>t!==target).map(pair);
      const {fit,runs}=calibrate(sources);
      assert.deepEqual(fit.memory,relation(polarity));
      assert.deepEqual(fit.memory,calibrate(sources,{direct:true}).fit.memory);
      assert(runs.every(pop=>pop.every(s=>s.samples.length===1)));
      const denied=calibrate(sources,{withdraw:['reasoning.induction.threshold']});
      assert(!denied.fit.memory);
      for(const m of pair(target)){
        const x=execute(m,{memory:fit.memory});
        const direct=execute(m,{memory:fit.memory,direct:true});
        assert.deepEqual(direct.commands,x.commands);
        assert.deepEqual(direct.samples,x.samples);
        assert(!direct.calls.length);
        assert(x.credit);
        assert(!execute(m,{memory:relation(-polarity)}).credit);
        assert.deepEqual(execute(m,{memory:fit.memory,passive:true}).commands,execute(m).commands);
      }
    }
  }
});

test('no learning without a positive and a negative and an out-of-sample check',()=>{
  const yes={credit:true,response:1},no={credit:false,response:-1};
  assert.equal(learnIndicator([yes],[yes,no]).lack,'missing-class');
  assert.equal(learnIndicator([yes,no],[yes,no,{credit:true,response:-1}]).lack,'contradicted');
  assert.equal(learnIndicator([yes,no,{credit:true,response:-1}],[yes,no]).lack,'no-consistent-direction');
  assert.throws(()=>learnIndicator([yes,{...no,id:0}],[yes,no]));
  assert.throws(()=>createIndicatorReader({memory:{...memory,point:[1,1]}}));
});

test('an absent signal gives neither a positive nor a negative training label',()=>{
  for(const t of roots){
    const w=pair({...t,silent:true}).map(m=>execute(m,{memory}));
    assert(w.every(v=>!v.samples.length&&!v.observation.sign));
    assert.equal(w.filter(v=>v.credit).length,1);
    assert.deepEqual(w[0].commands,w[1].commands);
    const pooled=pair(t).map(m=>execute(m,{memory,total:true}));
    assert.deepEqual(pooled[0].commands,pooled[1].commands);
  }
});

test('decline an unaffordable attempt and revise a contrary analogy when recovery remains possible',()=>{
  for(const m of roots){
    const denied=play({...m,budget:1},{memory});
    assert(!denied.commands.length);
    assert.equal(denied.lack,'insufficient-time');
    const revoked=pair({...m,polarity:-1,budget:22}).map(x=>play(x,{memory},true));
    assert(revoked.every(t=>t.credit&&t.retracted===1&&t.commands.some(a=>a.host==='reset')));
    for(const t of revoked){
      assert(t.samples.some(s=>!s.credit));
      assert(t.samples.some(s=>s.credit));
    }
  }
});

test('verify restoration before reusing a measurement, including the allowance',()=>{
  for(const kind of ['pixel','allowance','menu']){
    const learner=new PublicLearner(createIndicatorReader({memory}));
    const game=machine({...tight(roots[2]),cause:1});
    const offer=learner.consider(game.show());
    learner.commit(offer.command);
    const next=game.send(offer.command);
    learner.receive(next);
    const request=learner.consider(next);
    assert.equal(request.host,'undo');
    learner.restore(request.host,{selected:true});
    const restored=game.send(request);
    if(kind==='pixel')restored.frame[0][0]++;
    if(kind==='allowance')restored.remaining++;
    if(kind==='menu')restored.menu.pop();
    assert.equal(learner.consider(restored),undefined);
    learner.stop();
  }
});

test('an outside operation is predicted from its own address and will not bind the abandoned route',()=>{
  const world=tight(roots[2]);
  const learner=new PublicLearner(createIndicatorReader({memory})),game=machine(world);
  const offer=learner.consider(game.show());
  const action={d:6,p:[39,5]};
  assert.notDeepEqual(offer.command,action);
  const receipt=learner.commit(action);
  assert.notEqual(receipt.receipt.target,offer.proof.at);
  const after=game.send(action);
  assert.equal(learner.receive(after).lack,'different-commitment');
  assert.equal(learner.consider(after),undefined);
  learner.stop();
});

test('no moving actor is required for the direct-controls reading',()=>{
  assert.equal(execute(roots[2],{memory}).law,'direct');
  assert(!execute(roots[2],{memory,noRemote:true}).commands.length);
  assert.equal(execute(roots[0],{memory}).law,'contact');
  assert.equal(execute(roots[1],{memory}).law,'orientation');
});
