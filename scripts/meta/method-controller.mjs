import {geometricComponents} from '../../src/logos-engine/v6-native-observer.ts';
import {fixture,commands} from './native-judge.mjs';
import {board} from './method-trials.mjs';
function view(rows,film,i){
  const b=board(rows,film,i);
  b.inputs=commands.map(action_ref=>({action_ref}));
  Object.assign(b.o,{revision:i,available_action_refs:commands,
    entities:geometricComponents(rows).map(p=>({...p,palette_value:p.color}))});
  return b;
}
export async function replay(agent,{code,level,first,prefix=[]},count){
  const game=(await fixture(code,level-1))(),steps=[];
  for(const n of prefix){
    const out=game.send(n);
    if(out.levelsCompleted)throw Error('prefix crosses boundary');
    game.frame=out.frame;
  }
  const start=game.position();
  agent.boundary();
  let b=view(game.frame,undefined,0);
  for(let i=0;i<count;i++){
    await agent.propose(b,true);
    const {p,trace}=agent.arbitrate(b,{command:b.inputs.find(c=>c.action_ref===first),
      rule:'frontier',cost:1,support:1,operations:[]});
    const command=p.command.action_ref,offer=trace.agenda.identity;
    const response=game.send(+command.at(-1));
    const next=view(response.frame,response.frames,i+1);
    agent.feedback(b,p,next,!!response.levelsCompleted);
    const review=agent.returned.agenda.experiments.identity;
    steps.push({command,source:b.o.frame_hash,offer,after:game.position(),status:review?.status,
      ...(review?.response?{response:review.response}:{}),
      ...(review?.status?.startsWith('local-')||review?.scope?.patch?{local:review}:{}),
      ...(review?.status?.startsWith('attribution-')?{audit:review}:{}),
      ...(review?.principleReview?{principleReview:review.principleReview}:{}),
      actor:review?.actor,centre:review?.centre,recall:review?.recall,learned:review?.learned,transfer:review?.transfer});
    if(review?.status==='method-supported')break;
    b=next;
  }
  return {code,level,first,start,steps};
}
