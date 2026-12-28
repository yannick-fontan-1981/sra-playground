import test from 'node:test';
import assert from 'node:assert/strict';
import {ReliableEpisode} from '../../src/gsa/reliable-episode.mjs';
import {ReliabilityMemory} from '../../src/gsa/reliability-memory.mjs';
import {fixture,commands} from '../../scripts/meta/native-judge.mjs';
import {board} from '../../scripts/meta/method-trials.mjs';

async function start({code='SS05',first=0,level=1,memory=new ReliabilityMemory()}={}){
  const game=(await fixture(code,level-1))(),episode=new ReliableEpisode(memory,{recall:false});
  let b=board(game.frame,null,0),i=0;
  const step=()=>{
    const o=episode.suggest(b,commands,commands[first]);
    const out=game.send(+o.command.at(-1)),next=board(out.frame,out.frames,++i);
    const r=episode.review(b,o.command,next,!!out.levelsCompleted);
    b=next;
    return {o,r};
  };
  step();
  const {r}=step();
  return {r,step,episode,game,memory,board:()=>b};
}

test('a shared return suspends the claim before a held-out axis resolves it',async()=>{
  const {r,step,game,memory}=await start();
  assert.equal(r.status,'attribution-suspended');
  assert.equal(memory.rating(r.learned).role,'suspended');
  assert.equal(memory.rules('no-source').length,0);
  const test=step();
  assert.equal(test.o.question.id,'C13');
  assert.equal(test.r.hits.length,1);
  assert.equal(memory.rules('no-source').length,0);
  const final=step();
  assert.equal(final.o.question.id,'C17');
  assert.equal(final.r.status,'attribution-revised');
  assert.deepEqual(final.r.centre,game.position());
  const copy=new ReliabilityMemory(JSON.parse(JSON.stringify(memory.checkpoint())));
  assert.equal(copy.rating(r.learned).role,'withdrawn');
  assert.equal(copy.rating(final.r.proof).role,'contrasted');
  assert.deepEqual(copy.checkpoint().records[0],r.learned);
  assert.deepEqual(copy.rules('no-source').map(t=>t.layout),['01000']);
});

test('aborted or unavailable probes cannot teach or clear a disputed role',async()=>{
  const {episode,board:get,memory,r}=await start();
  const b=get();
  assert.equal(episode.suggest({...b,left:1},commands,commands[0]),undefined);
  assert.equal(memory.rating(r.learned).role,'suspended');
  for(const mode of ['override','credit','discontinuity']){
    const lab=await start();
    lab.step();
    const current=lab.board(),o=lab.episode.suggest(current,commands,commands[0]);
    const before=lab.memory.checkpoint();
    const source=mode==='discontinuity'?{...current,o:{...current.o,frame_hash:'other'}}:current;
    const review=lab.episode.review(source,mode==='override'?'ACTION6':o.command,current,mode==='credit');
    assert.equal(review.status,'interrupted');
    assert.deepEqual(lab.memory.checkpoint(),before);
  }
});

test('a local turn is inconclusive and an independent command must still return',async()=>{
  const {r,step,game,memory}=await start({first:3,level:5});
  assert.equal(r.status,'attribution-suspended');
  const turn=step().r;
  assert.equal(turn.stable,true);
  assert.equal(turn.status,'attribution-open');
  assert.equal(memory.rating(r.learned).role,'suspended');
  assert.equal(step().r.status,'attribution-testing');
  assert.deepEqual(step().r.centre,game.position());
});

test('withdrawal is scoped to a proof, not a layout, and replay cannot add votes',async()=>{
  const good=await start({code:'HDLE'});
  const memory=good.memory,record=good.r.learned;
  assert.equal(good.r.reliability.check.nested.length,1);
  const bad=await start({memory});
  assert.equal(bad.r.learned.layout,record.layout);
  bad.step(); bad.step();
  assert.equal(memory.rating(record).role,'provisional');
  assert.equal(memory.rating(bad.r.learned).role,'withdrawn');
  const check=memory.checkpoint();
  const duplicate=await start({memory});
  duplicate.step(); duplicate.step();
  assert.deepEqual(memory.checkpoint(),check);
  assert.deepEqual(memory.rules('no-source').find(g=>g.layout===record.layout).sources,{rebound:1});
  const old=new ReliabilityMemory({version:1,records:check.records});
  assert.equal(old.rules('no-source').length,0);
  assert.throws(()=>new ReliabilityMemory({...check,events:[{...check.events[0],refs:['x','y','z']}]}));
});

test('two complete responses on both axes keep both hypotheses open',async()=>{
  const lab=await start();
  const b=lab.board(),s=lab.episode;
  const command='ACTION4',pair=['ACTION3',command];
  // Exercise the less discriminating alternative in isolation.
  s.audit.tried.push('ACTION3');
  const o=s.suggest(b,pair,command);
  const control=(await fixture('SS05',0))();
  control.send(1);control.send(2);
  const n=board(control.send(4).frame,null,3);
  assert.equal(o.command,command);
  assert.equal(s.review(b,command,n,false).hits.length,2);
  const back=s.suggest(n,pair,command);
  const end=s.review(n,back.command,board(control.send(3).frame,null,4),false);
  assert.equal(end.status,'attribution-open');
  assert.equal(lab.memory.rules('no-source').length,0);
});
test('a contradiction reopens the dependent decision, not unrelated transport',async()=>{
  const {r,memory,step}=await start();
  step();
  const final=step().r;
  const rules=memory.rules('no-source',true);
  assert.equal(rules.find(x=>x.layout==='01000').license.kind,'two-axis');
  assert.equal(rules.find(x=>x.layout==='01111').adapted.from,'01000');
  const before=memory.checkpoint();
  memory.assess({...r.learned,state:'retained',rivals:1,witness:['a','b','c']});
  const resumed=new ReliabilityMemory(memory.checkpoint());
  assert.equal(resumed.rating(r.learned).role,'conflict');
  assert.equal(resumed.rating(final.proof).role,'dependency-open');
  assert.deepEqual(resumed.rules('no-source',true),[]);
  assert.deepEqual(resumed.checkpoint().records,before.records);
});

import {ConditionalEpisode,ConditionalMemory} from '../../src/gsa/conditional-episode.mjs';
import {run} from '../../scripts/meta/method-trials.mjs';

test('a missed return only qualifies the relevant patch and never counts as a successful prediction',async()=>{
  const {step,memory}=await start();
  step();step();
  const state=new ConditionalMemory(memory.checkpoint());
  const t=run(await fixture('SS03',7),commands[3],new ConditionalEpisode(state));
  assert.equal(t.score.confirmed,0);
  assert.equal(t.steps.at(-1).status,'local-response-supported');
  const saved=state.checkpoint();
  assert.equal(saved.conditions.length,1);
  const restored=new ConditionalMemory(JSON.parse(JSON.stringify(saved)));
  const other=run(await fixture('SS09',7),commands[3],new ConditionalEpisode(restored));
  assert.equal(other.steps[1].transfer.condition.refs.length,0);
  assert.equal(other.steps[1].status,'method-supported');
  const repeated=run(await fixture('SS13',7),commands[1],new ConditionalEpisode(restored));
  assert.equal(repeated.steps[1].transfer.alternative.question.id,'C13');
  assert.deepEqual(repeated.steps[1].transfer.alternative.centre,repeated.steps[1].after);
  assert.equal(repeated.score.confirmed,0);
  assert.throws(()=>new ConditionalMemory({...saved,conditions:[{key:'missing',patch:'01111'}]}));
});
