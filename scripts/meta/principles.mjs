import {fixture,commands} from './native-judge.mjs';
import {run} from './method-trials.mjs';
import {PrincipleMemory,PrincipleEpisode} from '../../src/gsa/principle-episode.mjs';
import {ConditionalMemory,ConditionalEpisode} from '../../src/gsa/conditional-episode.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

export const training=['SS05','SS03','SS14'];
export const save=(name,data)=>writeFileSync('docs/meta/'+name+'.json',JSON.stringify(data)+'\n');
export async function opening(code,level,prefix=[]){
  const start=await fixture(code,level-1);
  return ()=>{
    const g=start();
    for(const n of prefix){
      const o=g.send(n);
      if(o.levelsCompleted)throw Error('prefix crosses boundary');
      g.frame=o.frame;
    }
    return g;
  };
}
export function replayCase(create,first,memory){
  const before=memory.checkpoint();
  const ref=run(create,first,new ConditionalEpisode(new ConditionalMemory(before.methods)));
  const live=run(create,first,new PrincipleEpisode(memory));
  assert.deepEqual(ref.start,live.start);
  assert.deepEqual(ref.steps[0].source,live.steps[0].source);
  return {ref,live};
}

if(process.argv.includes('--acquire')){
  const acquisition={code:'SS05',level:1,prefix:[],first:'ACTION1'};
  const inputs=[acquisition];
  for(const level of [1,2])for(const prefix of [[],[1]])for(const code of training)
    for(const first of commands)inputs.push({level,prefix,code,first});
  let memory=new PrincipleMemory();
  const rows=[],transitions=[];
  for(const [index,t] of inputs.entries()){
    const before=memory.checkpoint();
    const {ref,live}=replayCase(await opening(t.code,t.level,t.prefix),t.first,memory);
    const snapshot=memory.checkpoint();
    const update=live.steps.find(s=>s.comparison?.review.change)?.comparison?.review;
    if(update){
      transitions.push({index,change:update.change,before,after:snapshot});
      console.log(index,t,update.change,update.state.rule.when,ref.score.actions,live.score.actions);
    }
    rows.push({index,...t,ref,live});
    memory=new PrincipleMemory(JSON.parse(JSON.stringify(snapshot)));
    assert.deepEqual(snapshot,memory.checkpoint());
  }
  console.log(memory.lab.state());
  save('M33',{rows,transitions,final:memory.checkpoint(),state:memory.lab.state()});
}
