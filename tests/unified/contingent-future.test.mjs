import test from 'node:test';
import assert from 'node:assert/strict';
import {effectIndex,requestCounts} from '../../src/gsa/factors/effect-requests.mjs';
import {advancePolicy,futures} from '../../src/gsa/factors/contingent-future.mjs';
import {investigate} from '../../src/gsa/factors/reopen-question.mjs';
import {study} from '../../scripts/unified/future-scenes.mjs';
import {evaluate} from '../../scripts/unified/future-evaluation.mjs';

test('the effect index asks only reachable questions and shares cycles',()=>{
  const index=effectIndex([
    {effect:'access',*ask(){yield {need:{effect:'open'}};yield {need:{effect:'open'}}}},
    {effect:'open',*ask(_,scope){yield {need:{effect:'access'}};yield {command:scope[0]}}},
    {effect:'unrelated',*ask(){throw Error('unreachable')}}
  ]);
  for(const size of [1,101]){
    const stats=requestCounts();
    assert.deepEqual([...index.ask({effect:'access'},Array(size).fill(4),stats)],[4]);
    assert.equal(stats.questions,2);
    assert.equal(stats.shared,2);
    assert.equal(index.types,3);
  }
  const s=requestCounts();
  assert.deepEqual([...index.ask({effect:'access'},[],s,{questions:1})],[]);
  assert(s.cut);
});
test('a later missing condition may have to be prepared now or deferred',()=>{
  const early=study('early'),later=study('wait');
  assert(early.solved&&later.solved);
  assert.equal(early.outcomes[0].actions[0],'arm');
  assert.deepEqual(later.outcomes[0].actions.slice(0,3),['idle','idle','arm']);
  assert.deepEqual(later.report.rounds.map(t=>t.missing.map(q=>q.effect)),[['ready'],['time'],[]]);
  assert(!study('early',0,'immediate').solved);
  assert(!study('wait',0,'noReview').solved);
});
test('measure only when it buys a feasible continuation and pay for the return',()=>{
  const v=study('measure');
  assert(v.solved);
  assert.equal(v.price,4);
  assert.deepEqual(v.outcomes.map(t=>t.actions),[['read','back','a'],['read','back','b']]);
  assert(!study('measure',0,'noRead').solved);
  assert(!study('opaque').solved);
  assert(!study('short').solved);
  const optimistic=study('short',0,'noCharge');
  assert.equal(optimistic.report.verdict,'projected');
  assert(!optimistic.solved);
  assert(study('common').outcomes.every(t=>t.actions[0]==='safe'));
});
const separate=(hidden,extra={})=>futures({cases:[{law:0},{law:1}],remaining:2,offer:()=>[0,1,2],
  project:({law},a)=>a===2?
    {next:{law},signal:law?{p:1,x:hidden?2:3}:{x:2,p:1},goal:false}:
    a===law?{goal:true}:{stop:true},...extra});
test('an internal label, an unavailable reading and object order cannot identify the law',()=>{
  const t=separate(false);
  assert.equal(t.tree.command,2);
  assert.equal(advancePolicy(t.tree,{p:1,x:2}).command,0);
  assert.equal(advancePolicy(t.tree,{x:3,p:1}).command,1);
  assert.equal(advancePolicy(t.tree,{p:1}),undefined);
  assert.equal(advancePolicy(t.tree,null),undefined);
  assert(!separate(true).tree);
  assert(!separate(false,{read:false}).tree);
  const absent=separate(false,{project:s=>({next:s,goal:false,signal:null})});
  assert(!absent.tree&&absent.counts.unknown);
});
test('bounded alternatives, horizons, memory and forecast costs fail open',()=>{
  for(const parameter of ['nodes','depth','offers','cacheEntries','predictions']){
    const r=separate(false,{settings:{[parameter]:1}});
    assert.equal(r.verdict,'budget',parameter);
    assert(!r.tree);
  }
  assert.throws(()=>separate(false,{settings:{nodes:9000}}));
  assert.throws(()=>separate(false,{project:()=>({goal:true,cost:0})}));
  const index=effectIndex([{effect:'task',*ask(){yield {command:1}}}]);
  const answer=investigate({index,goal:{effect:'task'},cases:[0],remaining:4,
    project:()=>({stop:true,missing:[{effect:'unknown'}]})});
  assert.equal(answer.verdict,'open');assert.equal(answer.counts.unanswered,1);
});
test('revisions share a single forecast account and preserve imputed versus executed prices',()=>{
  const index=effectIndex(['start','later'].map((effect,command)=>({effect,*ask(){yield {command}}})));
  const answer=investigate({index,goal:{effect:'start'},cases:[0],remaining:2,
    settings:{predictions:1},project:()=>({stop:true,missing:[{effect:'later'}]})});
  assert.equal(answer.verdict,'budget');assert.equal(answer.cost.predictions,1);
  const {summary}=evaluate();
  assert.equal(summary.active.solved,4);assert.equal(summary.active.cuts,0);
  assert.equal(summary.noCharge.falsePositive,1);
});
