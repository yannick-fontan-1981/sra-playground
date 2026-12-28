import {make,path} from './criteria.mjs';
import {project,compare,play,checkpoint} from './observations.mjs';
import {save} from './principles.mjs';
import {ObservationLab} from '../../src/gsa/observation-lab.mjs';
import {ObservationMemory,ObservationEpisode} from '../../src/gsa/observation-episode.mjs';
import {commands} from './native-judge.mjs';
import {board} from './method-trials.mjs';
import M50 from '../../docs/meta/M50.json' with {type:'json'};
import M51 from '../../docs/meta/M51-pool.json' with {type:'json'};
import assert from 'node:assert/strict';

export async function survey(t,data,measure){
  const create=await make(t),g=create(),b=board(g.frame,null,0);
  const s=new ObservationEpisode(new ObservationMemory(checkpoint(data),{mode:'withdraw',measure}));
  const first=s.suggest(b,commands,t.first).command;
  const o=g.send(+first.at(-1));
  const next=board(o.frame,o.frames,1);
  s.review(b,first,next,false);
  const {source,facts,view,detail}=s.suggest(next,commands,t.first).principle;
  assert.equal(source,t.source);
  assert.deepEqual(facts,t.facts);
  return {source,facts,view,detail};
}

export async function challenge(pool,seed){
  const menu=[];
  for(const t of pool)menu.push(await survey(t,seed));
  const rows=[];
  let lab=new ObservationLab(seed);
  for(;;){
    const choice=lab.choose(menu);
    if(!choice)break;
    const t=pool.find(t=>t.source===choice.source);
    const create=await make(t);
    const before=lab.checkpoint();
    const prediction=play(create,t,before,'trial');
    const usual=play(create,t,before,'usual');
    const alternative=play(create,t,before,'alternative');
    const pair=compare(usual,alternative);
    assert.deepEqual(pair.view,menu.find(r=>r.source===choice.source).view);
    assert.equal(project(prediction).strategy,choice.expected?'follow':'usual');
    assert.deepEqual(path(prediction),path(choice.expected?alternative:usual));
    const review=lab.record(pair);
    const {code,level,first,prefix}=t;
    rows.push({code,level,first,prefix,choice,review,trial:path(prediction),usual:usual.score,
      alternative:alternative.score,score:prediction.score});
    console.log(code,level,prefix.join(''),choice.split,choice.expected,usual.score.correct,
      alternative.score.correct,review.after.phase,review.changed);
    lab=new ObservationLab(JSON.parse(JSON.stringify(lab.checkpoint())));
    assert.deepEqual(lab.state(),review.after);
  }
  console.log('rule',JSON.stringify(lab.state().rule));
  return {rows,final:lab.checkpoint(),state:lab.state(),audit:lab.audit()};
}
if(process.argv.includes('--challenge')){
  const result=await challenge(M51.cases,M50.final);
  save('M51',result);
  save('M51-checkpoint',checkpoint(result.final));
}
