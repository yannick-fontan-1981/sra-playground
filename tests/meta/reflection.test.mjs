import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture,commands} from '../../scripts/meta/native-judge.mjs';
import {CriticalEpisode} from '../../src/gsa/critical-episode.mjs';
import {ReflectiveEpisode,composed} from '../../src/gsa/reflective-episode.mjs';
import {policy,deficit,residual} from '../../src/gsa/model-deficit.mjs';
import {pulse,temporalModels} from '../../src/gsa/temporal-episode.mjs';
import {orbitCandidates,OrbitSearch} from '../../src/gsa/representation-search.mjs';
import {Expectations} from '../../src/gsa/expectations.mjs';

const board=(rows,film)=>({rows,film,left:10,o:{frame_hash:JSON.stringify(rows),observation_ref:'f'}});
async function run(code,level,first,agent=new CriticalEpisode(),until=10){
  const game=(await fixture(code,level-1))(),steps=[];
  let b=board(game.frame);
  for(let i=0;i<until;i++){
    const offer=agent.suggest(b,commands,first);
    if(!offer)break;
    const packet=game.send(+offer.command.at(-1)),next=board(packet.frame,packet.frames);
    const review=agent.review(b,offer.command,next,!!packet.levelsCompleted);
    steps.push({offer,review,truth:game.position()});
    b=next;
  }
  return {agent,steps,b};
}
test('only exhausted, unresolved readings start search and work is bounded',()=>{
  const event=residual([[1,0]],[[0,1]],'ACTION1');
  assert(!deficit({status:'vary'},event));
  assert(!deficit({status:'end',diagnosis:{actor:{centre:[1,2]}}},event));
  assert.deepEqual(deficit({status:'end'},event).operators,['orbit','transport']);
  assert.equal(deficit({status:'end'},event,{...policy,budget:{maxDelta:1}}).limit,'delta budget');
});
test('fit a rotated command map at a previously unused scale and palette',()=>{
  const make=([dx,dy])=>{
    const a=Array.from({length:19},()=>Array(19).fill(23));
    a[8+dy][11+dx]=89;
    return a;
  };
  const start=make([0,-2]),right=make([2,0]);
  const models=orbitCandidates(residual(start,right,'ACTION1'),right,policy.budget);
  // Two diagonally opposed centres, each with two possible handednesses.
  assert.equal(models.length,4);
  const search=new OrbitSearch(models,'ACTION1');
  let old=right;
  const positions={ACTION2:[-2,0],ACTION3:[0,-2],ACTION4:[0,2]};
  for(let i=0;i<2;i++){
    const proposal=search.offer(commands,'source');
    const next=make(positions[proposal.command]);
    const v=search.review(proposal,residual(old,next,proposal.command));
    if(i===1)assert.deepEqual(v.centre,[11,8]);
    old=next;
  }
});
test('a fixed map can be falsified and composed with a translation',async()=>{
  const {steps}=await run('SS17',2,'ACTION1');
  assert.equal(steps.at(-2).review.status,'refuted');
  assert.equal(steps.at(-1).review.status,'moving-origin-supported');
  assert.deepEqual(steps.at(-1).review.centre,steps.at(-1).truth);
  const control=await run('SS17',2,'ACTION1',new ReflectiveEpisode({...composed,compose:false}));
  assert.equal(control.steps.at(-1).review.status,'refuted');
});
test('an override cannot confirm an experiment',async()=>{
  const {agent,b}=await run('SS13',3,'ACTION1',new CriticalEpisode(),2);
  const o=agent.suggest(b,commands,'ACTION1');
  assert.equal(o.stage,'orient');
  assert.equal(agent.review(b,commands.find(c=>c!==o.command),b,false).status,'interrupted');
  assert(!agent.representation);
});
test('missing or truncated intermediate frames are not evidence',()=>{
  const a=[[1,1],[1,1]],b=[[1,1],[2,1]];
  assert.equal(pulse(a,board(a)),undefined);
  assert.equal(pulse(a,board(a,[b])),undefined);
  assert.equal(pulse(a,board(b,[b])),undefined);
  assert.deepEqual(temporalModels([{command:'ACTION1',mask:b},{command:'ACTION1',mask:b}],policy.budget),[]);
});
test('time resolution determines if a stationary opening has a response',async()=>{
  const {steps}=await run('HDDM',4,'ACTION1');
  assert.equal(steps[1].review.timeGap.stableChanges,0);
  assert.equal(steps[3].review.status,'pulse-supported');
  assert.deepEqual(steps[3].review.centre,steps[3].truth);
});
test('independent footprint and distance estimates lead to a new prediction',async()=>{
  const {steps}=await run('SS15',4,'ACTION2');
  const model=steps[1].review.model;
  assert.notEqual(model.width,model.stride);
  assert.deepEqual(steps[2].offer.prediction,steps[2].truth);
});
test('failed colour segmentation is reconsidered using reversible changes',async()=>{
  const {steps}=await run('HDLE',4,'ACTION4');
  assert.equal(steps[1].review.status,'refuted');
  assert.equal(steps[2].review.status,'surface-supported');
  assert.deepEqual(steps[2].offer.prediction,steps[2].truth);
});
test('a contradicted passenger loses the role before the alternative is verified',async()=>{
  const {agent,steps,b}=await run('HDL2',5,'ACTION4',new CriticalEpisode(),3);
  assert.equal(steps[2].review.status,'role-suspended');
  assert.equal(agent.representation,undefined);
  assert(!agent.suggest({...b,left:0},commands,'ACTION1'));
  const full=await run('HDL2',5,'ACTION4');
  assert.equal(full.steps.at(-1).review.status,'role-revised');
  assert.deepEqual(full.agent.representation.current,full.steps.at(-1).truth);
});
test('a missed marker prediction does not keep a valid fixed-origin model',async()=>{
  const {agent,steps}=await run('SS21',5,'ACTION1');
  assert.equal(steps.at(-1).review.status,'marker-miss');
  assert.equal(agent.representation,undefined);
});
test('opt-in sessions share no episode state',()=>{
  const a=new Expectations('investigate-critical'),b=new Expectations('investigate-critical');
  assert(a.inquiry.identity instanceof CriticalEpisode);
  assert.notEqual(a.inquiry.identity,b.inquiry.identity);
  assert.equal(new Expectations('investigate').inquiry.identity,undefined);
});
