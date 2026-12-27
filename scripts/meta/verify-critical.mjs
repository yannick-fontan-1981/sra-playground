import {controller} from '../../src/gsa/controller.mjs';
import {geometricComponents} from '../../src/logos-engine/v6-native-observer.ts';
import {fixture,commands} from './native-judge.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const board=(rows,film,i)=>({rows,film,left:10-i,inputs:commands.map(action_ref=>({action_ref})),
  o:{revision:i,observation_ref:'r'+i,frame_hash:createHash('sha256').update(JSON.stringify(rows)).digest('hex'),
    available_action_refs:commands,entities:geometricComponents(rows).map(p=>({...p,palette_value:p.color}))}});
const rows=JSON.parse(readFileSync('docs/meta/M16.json')).flatMap(t=>t.rows);
const results=[];
for(const r of rows.filter(t=>t.final.challenged||(t.level===4&&t.steps.some(s=>s.status==='surface-supported')))){
  const {code,level,first}=r,create=await fixture(code,level-1);
  for(const mode of ['investigate-critical','investigate-revision']){
    const agent=controller(true,true,true,true,mode),game=create(),steps=[];
    agent.boundary();
    let b=board(game.frame,undefined,0);
    const count=mode==='investigate-critical'?r.steps.length:r.prior.actions;
    for(let i=0;i<count;i++){
      await agent.propose(b,true);
      const {p,trace}=agent.arbitrate(b,{command:b.inputs.find(c=>c.action_ref===first),rule:'frontier',cost:1,support:1,operations:[]});
      const offer=trace.agenda.identity;
      const response=game.send(+p.command.action_ref.at(-1));
      const next=board(response.frame,response.frames,i+1);
      agent.feedback(b,p,next,!!response.levelsCompleted);
      const review=agent.returned.agenda.experiments.identity;
      const expected=r.steps[i];
      assert.equal(p.command.action_ref,expected.command);
      assert.equal(review.status,mode==='investigate-revision'&&expected.status==='role-suspended'?'unverified':expected.status);
      assert.deepEqual(game.position(),expected.after);
      if(review.status==='role-revised')assert.deepEqual(review.centre,game.position());
      steps.push({offer,review,after:game.position()});
      b=next;
    }
    console.log(code,level,first,mode,steps.at(-1).review.status);
    results.push({code,level,first,mode,steps});
  }
}
writeFileSync('docs/meta/M16-controller.json',JSON.stringify(results,null,2)+'\n');
