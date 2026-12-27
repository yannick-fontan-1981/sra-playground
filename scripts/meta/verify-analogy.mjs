import {controller} from '../../src/gsa/controller.mjs';
import {replay} from './method-controller.mjs';
import {fixture,commands} from './native-judge.mjs';
import {MemoryEpisode} from '../../src/gsa/memory-episode.mjs';
import {board} from './method-trials.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=name=>JSON.parse(readFileSync('docs/meta/'+name+'.json'));
const load=(checkpoint,adapt=true)=>controller(true,true,true,true,
  adapt?'investigate-analogy':'investigate-memory',undefined,checkpoint);

// Judge the roles attributed by the source learner only after recording.
const audit=[];
for(const {code,level,first,checkpoint,actions} of read('M17').filter(t=>t.checkpoint.records.length)){
  const g=(await fixture(code,level-1))(),s=new MemoryEpisode(undefined,false);
  let b=board(g.frame,null,0);
  for(let i=0;i<actions;i++){
    const offer=s.suggest(b,commands,first);
    const out=g.send(+offer.command.at(-1)),next=board(out.frame,out.frames,i+1);
    const r=s.review(b,offer.command,next,!!out.levelsCompleted);
    if(r.learned){
      const found=r.centre??r.actor;
      audit.push({code,level,first,found,actual:g.position(),layout:r.learned.layout,
        correct:found.join()===g.position().join()});
    }
    b=next;
  }
  assert.deepEqual(s.memory.checkpoint(),checkpoint);
}
const sources={};
for(const [code,level] of [['HDLE',1],['SS01',2]]){
  const agent=load(),runs=[];
  for(const first of [commands[0],commands[3]]){
    const run=await replay(agent,{code,level,first},2);
    const t=run.steps.at(-1);
    assert.equal(t.status,'rebound');
    assert.deepEqual(t.after,run.start);
    assert.deepEqual(t.actor,t.after);
    runs.push(run);
  }
  const checkpoint=JSON.parse(JSON.stringify(agent.methodCheckpoint()));
  assert.equal(checkpoint.records.length,2);
  sources[code]={runs,checkpoint};
}
const cases=[];
for(const t of read('M22').rows.filter(r=>r.analogy.score.revised||r.exact.score.lost||r.exact.score.wrong)){
  const source=t.code.startsWith('SS')?'HDLE':'SS01';
  const {checkpoint}=sources[source];
  const adapted=await replay(load(checkpoint),t,t.analogy.steps.length);
  const empty=await replay(load(),t,t.cold.steps.length);
  const direct=await replay(load(checkpoint,false),t,t.cold.steps.length);
  const item={source,adapted,empty,direct};
  cases.push(item);
  for(const [actual,expected] of [[adapted,t.analogy],[empty,t.cold]]){
    for(const key of ['command','source','after','status'])
      assert.deepEqual(actual.steps.map(s=>s[key]),expected.steps.map(s=>s[key]),[t.code,t.first,key].join('/'));
  }
  const final=adapted.steps.at(-1);
  if(t.analogy.score.revised){
    assert(final.offer.transfer.adapted);
    assert.deepEqual(final.centre,adapted.start);
    assert.deepEqual(final.centre,final.after);
    assert.deepEqual(final.offer.transfer.h.dest,adapted.steps.at(-2).after);
  }
  if(t.analogy.score.revised){
    assert.notEqual(direct.steps.at(-1).status,'method-supported');
  }else{
    assert.equal(direct.steps.at(-1).status,'method-supported');
    assert.notDeepEqual(direct.steps.at(-1).centre,direct.start);
  }
  console.log(source,t.code,t.first,final.status,direct.steps.at(-1).status);
}
console.log('sources',audit.length,'misassigned',audit.filter(t=>!t.correct).length);
writeFileSync('docs/meta/M23.json',JSON.stringify({audit,sources,cases})+'\n');
