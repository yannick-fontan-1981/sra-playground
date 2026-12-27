import {controller} from '../../src/gsa/controller.mjs';
import {geometricComponents} from '../../src/logos-engine/v6-native-observer.ts';
import {fixture,commands} from './native-judge.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const reflection=process.argv.includes('--reflection');
const capacity=reflection?10:6;
const board=(rows,revision)=>({rows,left:capacity-revision,inputs:commands.map(action_ref=>({action_ref})),
  o:{revision,observation_ref:'o'+revision,frame_hash:createHash('sha256').update(JSON.stringify(rows)).digest('hex'),
    available_action_refs:commands,entities:geometricComponents(rows).map(p=>({...p,palette_value:p.color}))}});
const results=[];
const recovery=process.argv.includes('--recovery');
const records=reflection?JSON.parse(readFileSync('docs/meta/M11.json')).rows.filter(r=>r.outcomes.full.gap):[];
const cases=reflection?records.map(r=>[r.code,r.level]):recovery?[['SS01',2],['SS06',3],['SS16',3],['HDDM',3]]:null;
for(const [code,level] of cases??['HDLE','HDL2','HDDM','SS03','SS06','SS23'].map(c=>[c,1])){
  const create=await fixture(code,level-1);
  for(const mode of reflection?['investigate-reflection','investigate-recovery']:[recovery?'investigate-recovery':'investigate-identity','investigate']){
    const agent=controller(true,true,true,true,mode),game=create(),steps=[];
    agent.boundary();
    let b=board(game.frame,0);
    const count=mode==='investigate'?results.at(-1).steps.length:capacity;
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
      if(review?.continueSearch)continue;
      if(review?.reuseSupport===false)break;
      if(review&&!['reverse','vary','rebound'].includes(review.status))break;
    }
    if(mode==='investigate')assert.equal(steps.length,results.at(-1).steps.length);
    if(reflection){
      const record=records.find(r=>r.code===code&&r.level===level);
      const ref=record.outcomes.full.steps.slice(0,mode==='investigate-recovery'?record.baseline.actions:undefined);
      assert.deepEqual(steps.map(s=>[s.action,s.review.status,s.after]),ref.map(s=>[+s.command.at(-1),s.status,s.after]));
    }
    console.log(code,mode,steps.map(t=>[t.action,t.review?.status,t.review?.diagnosis?.blocked]));
    results.push({code,mode,steps,...(recovery||reflection?{level}:{})});
  }
}
writeFileSync(reflection?'docs/meta/M11-controller.json':recovery?'docs/meta/M08-controller.json':'docs/meta/M05.json',JSON.stringify(results,null,2)+'\n');
