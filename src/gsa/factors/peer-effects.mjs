// Relations within an observed scene, independent of the absolute
// pigment, orientation and scale. A common response and an identical
// consequence are separate predictions.
export const relations=['neither','form','material','both'];
export const relation=(a,b)=>relations[Number(a.shape===b.shape)+2*Number(a.color===b.color)];
export const responseClass=changed=>changed?'active':'inactive';
export function validatePeers(models){
  const exact=(t,keys)=>{
    if(!t||Array.isArray(t)||Object.keys(t).sort().join()!==keys.slice().sort().join())
      throw Error('Expected only replicated peer statistics');
  };
  exact(models,['active','inactive']);
  for(const m of Object.values(models)){
    exact(m,relations);
    for(const t of Object.values(m)){
      exact(t,['respond','distinct','sources']);
      if(!Number.isSafeInteger(t.sources)||t.sources<0||t.sources>10000||
        ![t.respond,t.distinct].every(p=>Number.isSafeInteger(p*1000)&&p>=0&&p<=1)||
        t.distinct>t.respond)throw Error('Invalid response frequencies');
    }
  }
  return models;
}

import {supportedAlternative} from './comparisons.mjs';
import {Evidence} from './evidence.mjs';

// The anchor is an intervention witnessed from exactly this public
// state. Any skill can provide it. It is never a command from a teacher.
// Two different representatives of the same component are not peers.
export class PeerEffects{
  constructor(model){
    this.model=validatePeers(model);
    this.history=new Evidence();
  }
  trial(scene,anchor){
    if(!anchor)return;
    const first=scene.label(anchor.p);
    if(!first?.bounded)return;
    const group=responseClass(anchor.active);
    const predict=command=>{
      if(!command?.p||anchor.tested(command))return;
      const t=scene.label(command.p);
      if(!t?.bounded||first===t)return;
      const name=relation(first,t),model=this.model[group][name];
      if(model.sources<3)return;
      const id=group+'/'+name;
      const respond=this.history.estimate(id+'/respond',model.respond);
      const distinct=this.history.estimate(id+'/distinct',model.distinct);
      return {from:anchor.ref,active:anchor.active,name,sources:model.sources,respond,distinct};
    };
    const compare=ranked=>{
      // A productive test is no evidence that a different objective
      // deserves to displace the current one. Use only a refusal for
      // intervention. Still evaluate forecasts after positive trials.
      if(anchor.active)return;
      const describe=plan=>{
        if(plan.relation!=='responseTo'||plan.route)return;
        const q=predict(plan.command);
        if(!q)return;
        const values=[];
        for(const t of [q.respond,q.distinct]){
          if(!(t.no+t.yes))return;
          values.push(t.prior,t.yes/(t.no+t.yes),t.value);
        }
        return {values,forecast:q};
      };
      // A gain in observable activity alone cannot overrule the incumbent
      // when the alternative tends to reproduce an already known outcome.
      const win=supportedAlternative(ranked,describe,.64);
      if(!win)return;
      const {p,initial,loss,gain,increase}=win;
      const peerChoice={before:ranked[0].command.p,forecast:initial.forecast,loss,gain,increase};
      return {...p,peerChoice,utility:p.utility+increase,margin:increase-loss};
    };
    return {predict,compare,anchor};
  }
  observe(q,respond,distinct,ref){
    if(distinct&&!respond)throw Error('A fresh reaction is a reaction');
    this.history.resolveTogether([{forecast:q.respond,truth:respond},{forecast:q.distinct,truth:distinct}],ref);
    return {respond,distinct,matched:(q.respond.value>.5)===respond,
      novelMatched:(q.distinct.value>.5)===distinct};
  }
}
