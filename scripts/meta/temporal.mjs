import {TemporalEpisode} from '../../src/gsa/temporal-episode.mjs';
import {fixture,commands} from './native-judge.mjs';
import {project,projections} from '../hid/strategy-views.mjs';
import {controller} from '../../src/gsa/controller.mjs';
import {geometricComponents} from '../../src/logos-engine/v6-native-observer.ts';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const create=await fixture('HDDM',3);
const board=(packet,i,arm)=>({rows:packet.frame,left:4-i,inputs:commands.map(action_ref=>({action_ref})),
  film:arm==='stable'?undefined:packet.frames,o:{revision:i,observation_ref:'f'+i,
    frame_hash:createHash('sha256').update(JSON.stringify(packet.frame)).digest('hex'),
    available_action_refs:commands,entities:geometricComponents(packet.frame).map(p=>({...p,palette_value:p.color}))}});
const results=[];
for(const mode of ['native',...projections])for(const first of commands)for(const arm of ['film','stable','substitution']){
  const g=create(),truth=g.position();
  const raw={async send(req){
    const p=req.type==='load'?{frame:g.frame}:g.send(req.actionId);
    return {...p,availableActionIds:[1,2,3,4]};
  }};
  const env=mode==='native'?raw:project(raw,mode);
  const agent=mode==='native'?controller(true,true,true,true,'investigate-temporal'):null;
  const module=agent?null:new TemporalEpisode();
  agent?.boundary();
  let b=board(await env.send({type:'load'}),0,arm);
  const steps=[];
  for(let i=0;i<4;i++){
    let offer,p;
    if(agent){
      await agent.propose(b,true);
      const result=agent.arbitrate(b,{command:b.inputs.find(c=>c.action_ref===first),rule:'frontier',cost:1,support:1,operations:[]});
      p=result.p;
      offer=result.trace.agenda.identity;
      assert.equal(p.command.action_ref,offer.command);
    }else offer=module.suggest(b,commands,first);
    const actionId=+offer.command.at(-1);
    const issued=arm==='substitution'&&i>=2?[0,2,1,4,3][actionId]:actionId;
    const next=board(await env.send({type:'action',actionId:issued}),i+1,arm);
    assert.equal(b.o.frame_hash,next.o.frame_hash);
    assert.deepEqual(g.position(),truth);
    if(agent)agent.feedback(b,p,next,false);
    const review=agent?agent.returned.agenda.experiments.identity:module.review(b,offer.command,next,false);
    steps.push({actionId,issued,status:review.status,centre:review.centre,
      ...(mode==='native'?{offer,evidence:review.evidence,discovery:review.timeGap}:{})});
    if(mode==='native'&&review.centre)assert.deepEqual(review.centre,truth);
    b=next;
    if(review.status==='transient-refuted')break;
  }
  results.push({mode,first,arm,steps});
}
for(const arm of ['film','stable','substitution']){
  const subset=results.filter(r=>r.arm===arm);
  const steps=subset.flatMap(t=>t.steps);
  console.log(arm,subset.length,steps.length,steps.filter(t=>t.status==='pulse-supported').length,steps.filter(t=>t.status==='transient-refuted').length);
}
writeFileSync('docs/meta/M13.json',JSON.stringify(results,null,2)+'\n');
