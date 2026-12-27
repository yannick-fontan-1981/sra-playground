import {controller} from '../../src/gsa/controller.mjs';
import {geometricComponents} from '../../src/logos-engine/v6-native-observer.ts';
import {fixture,commands} from './native-judge.mjs';
import {writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const board=(rows,revision)=>({rows,left:6-revision,inputs:commands.map(action_ref=>({action_ref})),
  o:{revision,observation_ref:'o'+revision,frame_hash:createHash('sha256').update(JSON.stringify(rows)).digest('hex'),
    available_action_refs:commands,entities:geometricComponents(rows).map(p=>({...p,palette_value:p.color}))}});
const results=[];
const recovery=process.argv.includes('--recovery');
const cases=recovery?[['SS01',2],['SS06',3],['SS16',3],['HDDM',3]]:null;
for(const [code,level] of cases??['HDLE','HDL2','HDDM','SS03','SS06','SS23'].map(c=>[c,1])){
  const create=await fixture(code,level-1);
  for(const mode of [recovery?'investigate-recovery':'investigate-identity','investigate']){
    const agent=controller(true,true,true,true,mode),game=create(),steps=[];
    agent.boundary();
    let b=board(game.frame,0);
    const count=mode==='investigate'?results.at(-1).steps.length:6;
    for(let i=0;i<count;i++){
      await agent.propose(b,true);
      const {p,trace}=agent.arbitrate(b,{command:b.inputs[0],rule:'frontier',cost:1,support:1,operations:[]});
      const offer=trace.agenda.identity,action=Number(p.command.action_ref.at(-1));
      const before=game.position();
      const response=game.send(action);
      const next=board(response.frame,i+1);
      agent.feedback(b,p,next,!!response.levelsCompleted);
      const review=agent.returned.agenda.experiments.identity;
      const after=game.position();
      steps.push({action,offer,review,before,after,source:b.o.frame_hash,destination:next.o.frame_hash});
      b=next;
      if(review?.reuseSupport===false)break;
      if(review&&!['reverse','vary','rebound'].includes(review.status))break;
    }
    if(mode==='investigate')assert.equal(steps.length,results.at(-1).steps.length);
    console.log(code,mode,steps.map(t=>[t.action,t.review?.status,t.review?.diagnosis?.blocked]));
    results.push({code,mode,steps,...(recovery?{level}:{})});
  }
}
writeFileSync(recovery?'docs/meta/M08-controller.json':'docs/meta/M05.json',JSON.stringify(results,null,2)+'\n');
