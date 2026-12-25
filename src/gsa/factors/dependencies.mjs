// A single observed cause can suggest an experiment even if the next
// command has not yet been tried locally. Never use the old location as
// an action. Locate both participants afresh in the present scene.
import {locus} from './scene.mjs';
import {opKey} from './effects.mjs';
import {checkTree,predict} from './induction.mjs';
import {dyad,dyadFacts,relate,resemblance} from './dyads.mjs';

const count=m=>{let n=0;for(;m;m&=m-1)n++;return n};
export class Dependencies{
  constructor(model,options){
    this.model=checkTree(model,dyadFacts);
    this.options=options;
    this.acquired=[];
  }
  relation(scene,demand,source){
    if(!demand.p||!source.p)return;
    const a=locus(scene,demand.p),b=locus(scene,source.p);
    if(!a||!b||!a.bounded||!b.bounded)return;
    return dyad(scene,a,b);
  }
  remember(link,ref){
    if(link.relation)this.acquired.push({...link.relation,ref});
  }
  forecast(scene,command,history,except){
    if(!this.acquired.length||!command.p)return [];
    const stimulus=locus(scene,command.p);
    const effect=history.findLast(t=>opKey(t.command)===opKey(command));
    if(!stimulus?.bounded||!effect)return [];
    const prior=resemblance(this.acquired,stimulus);
    const guesses=[];
    for(const target of scene.objects){
      if(target===stimulus||except.has(opKey({d:6,p:target.point})))continue;
      const proposal=dyad(scene,stimulus,target);
      if(!proposal)continue;
      const mask=relate(prior,proposal,this.options.barePartners);
      const score=this.options.plainPartners ? .75:predict(this.model,mask,undefined,dyadFacts);
      if(score<=.5)continue;
      guesses.push({command:{d:6,p:target.point},effect:effect.ref,ref:prior.ref,ratio:score-.5,
        proposal:{score,mask,prior:prior.ref}});
    }
    return guesses.sort((a,b)=>b.ratio-a.ratio||(this.options.noTie?0:count(b.proposal.mask)-count(a.proposal.mask)));
  }
}
