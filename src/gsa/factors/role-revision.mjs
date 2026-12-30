// Reconsider a role, not the entire world. Each alternative binding
// must make its own prediction from the old image before the action.
import {remember} from './grounds.mjs';
import {move} from './scene.mjs';
import {registration,RoleDynamics,codeOf} from './role-dynamics.mjs';

export function carry(m){
  const priors=new Map();
  for(const [i,list]of m.live.entries()){
    if(list.length<m.candidates[i].length)
      priors.set(m.g.tones[i],list.map(codeOf));
  }
  return {layout:remember(m.g),priors};
}

export function recoverLayout(s,menu,record,{freshLayout=false,freshLaws=false}={}){
  if(record){
    const {layout,priors}=record;
    const known=registration(s,menu,undefined,freshLayout?undefined:layout);
    if(known&&known.floor===layout.floor&&known.goal===layout.goal&&
      known.tones.some(t=>layout.tones.includes(t)))return {g:known,prior:freshLaws?undefined:priors,recalled:!freshLayout};
    if(freshLayout)return {g:known};
  }
  return {g:registration(s,menu)};
}

// A supposed second actor lying in the path of the current one might
// be a feature of the ground. Reuse the same segmentation and exclude
// the disputed binding. This is still a hypothesis, even if it tracks.
export function alternativeBinding(s,menu,m,op,options){
  const {g,state}=m;
  if(!s||!move(op)||state.agents.length<2)return;
  const target=g.step[op][state.agents[state.turn]];
  const other=state.agents.indexOf(target);
  if(other<0||other===state.turn)return;
  const ink=g.tones[other];
  const revised=registration(s,menu,undefined,{link:ink});
  if(!revised||revised.tones.length!==g.tones.length||
     revised.tones.includes(ink)||revised.tones[0]!==g.tones[state.turn]||
     revised.base.agents[0]!==state.agents[state.turn]||
     revised.w!==g.w||revised.h!==g.h||revised.floor!==g.floor||
     revised.goal!==g.goal||revised.m.stride!==g.m.stride||
     revised.m.phase.some((x,i)=>x!==g.m.phase[i]))return;
  const {priors}=carry(m);
  const model=new RoleDynamics(revised,{prior:priors,separate:options.separate,calibrate:options.calibrate});
  return {model,forecast:model.forecast(model.state,op),ink};
}
export function bindingReply(alternative,n){
  if(!alternative||!n)return;
  const {model,forecast}=alternative;
  const observation=model.read(n);
  if(!observation)return;
  const {turn,agents}=observation.state;
  if(turn!==model.state.turn||!forecast.indices.some(i=>{
    const p=forecast.projections[i].state;
    return p.turn===turn&&p.agents.every((k,j)=>k===agents[j]);
  }))return;
  return {model,forecast,observation};
}
