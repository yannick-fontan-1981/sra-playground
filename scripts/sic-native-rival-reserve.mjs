import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { habitat } from '../tests/support/sic-motion-habitat.ts';
import { seededDraw } from './p07-access/generator.mjs';
const [root,output]=process.argv.slice(2);
const {createObservedActorComposition}=await import(pathToFileURL(resolve(root,'src/sic/observed-actor-composition.ts')));
const seed=8012634, draw=seededDraw(seed), axes=[[0,-1],[0,1],[-1,0],[1,0]];
const commands=axes.map((axis,i)=>['ACTION'+(i+1),axis]);
const results=[];
for(let id=0;id<32;id++){
  const other=axes.slice();
  for(let i=3;i>0;i--){const j=draw(i+1);[other[i],other[j]]=[other[j],other[i]];}
  const goals=[[2+draw(4),2+draw(3)],[2+draw(4),6+draw(3)]];
  const game=habitat(5,[11,9],commands,'withdrawal',{loadPositions:[],peerDirections:id%4===0?axes:other,destinationGroups:[goals]});
  const family=createObservedActorComposition(undefined,true);
  let actions=0,probes=0;
  while(actions<48&&!game.bothAt(goals)){
    const b=await game.observed();
    const proposal=await family.propose(b.observation,b.packet.frame_rows,[],48-actions);
    if(!proposal)break;
    const start=actions;
    for(const [i,action] of proposal.actions.entries()){
      const before=await game.observed();
      if(!(await family.before(proposal,i,before.packet,before.observation)).admitted)break;
      game.perform(action);actions++;
      if(proposal.offer.kind==='distinguish_actor_motion_maps')probes++;
      const after=await game.observed();
      const reply=await family.after(proposal,i,before.observation,after.observation,before.packet.frame_rows,after.packet.frame_rows);
      await family.record(before.observation,after.observation,action,before.packet.frame_rows,after.packet.frame_rows,proposal,i,[]);
      if(reply.seal_prefix||actions===48||game.bothAt(goals))break;
    }
    if(start===actions)break;
  }
  results.push({id,won:game.bothAt(goals),actions,probes});
}
writeFileSync(output,JSON.stringify({seed,budget:48,results})+'\n',{flag:'wx'});
