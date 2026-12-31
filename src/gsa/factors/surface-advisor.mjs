// Both readers receive the public stream before anybody arbitrates.
// Reading a possible goal and projecting a move do not by themselves
// justify cancelling a live experiment or a supported predecessor.
import {PublicLearner,agrees} from './public-learner.mjs';
import {createSurfaceReader} from './surface-intentions.mjs';
import {transferGuard,sequenceSupport,publicMenu,issuedCommand} from './contact-advisor.mjs';

const keys='considered absent proposed consultation agree withheld protected accepted issued substituted bypassed observations outside moved expected refused lost credits forecast credited own resumed signalled association revised corrected developments limited';
export const surfaceCounts=()=>Object.fromEntries(keys.split(' ').map(k=>[k,0]));
export function canTestRoute(plan,busy,exhausted){
  if(busy||sequenceSupport(plan)||plan?.instrumental||plan?.inference||
    plan?.transactionProof||plan?.delivery||plan?.ending||plan?.receipt)return false;
  return transferGuard(plan?.sequence?{...plan,sequence:undefined}:plan,exhausted);
}
export class SurfaceAdvisor{
  constructor(options,stats=surfaceCounts(),factory=createSurfaceReader){
    this.options=options;this.stats=stats;
    this.channel=new PublicLearner(factory({indicated:true,centred:true,layered:true,reconcile:true}));
  }
  before({o,rows,left}){
    this.pending=this.choice=this.accepted=this.baseline=this.issued=undefined;
    if(o.state==='GAME_OVER'||!Number.isSafeInteger(left)||left<1)return;
    const menu=publicMenu(o);
    if(!menu.length)return;
    this.pending={completed:o.levels_completed};
    const t=this.stats;t.considered++;
    const r=this.choice=this.channel.consider({frame:rows,menu,remaining:left});
    if(!r){t.absent++;return}
    const p=r.proof;
    t.proposed++;t.developments+=p.calculations.expanded;
    if(p.calculations.limited)t.limited++;
    if(p.resumed)t.resumed++;
    if(p.contrast)t.signalled++;
    if(p.scope==='association')t.association++;
  }
  arbitrate(plan,input,{busy,exhausted}){
    const t=this.stats,r=this.choice;
    if(!r)return;
    t.consultation++;
    const current=this.baseline=plan?.command&&input(plan.command,plan);
    if(agrees(current,r.command)){t.agree++;return}
    if(!this.options.actSurface){t.withheld++;return}
    if(!canTestRoute(plan,busy,exhausted)){t.protected++;return}
    t.accepted++;this.accepted=true;
    return {...r.command,proof:{surface:r.proof,actions:[r.command.d],alternatives:current?[current]:[]}};
  }
  commit(decision){
    if(!this.pending){
      if(decision?.host)this.channel.boundary();
      return;
    }
    if(decision?.host){this.pending.host=decision.host;return}
    const c=issuedCommand(decision);
    if(!c){this.channel.stop();this.pending=undefined;return}
    const selected=!!this.accepted&&agrees(c,this.choice?.command);
    this.channel.commit(c,{selected,incumbent:this.baseline});
    const t=this.stats;
    this.issued=selected;
    if(selected){
      t.issued++;
      if(this.baseline&&!agrees(c,this.baseline))t.substituted++;
    }else if(this.choice)t.bypassed++;
    if(this.choice?.terminal&&agrees(c,this.choice.command))t.forecast++;
  }
  receive({o,rows}){
    if(!this.pending)return;
    const {host,completed}=this.pending;
    this.pending=undefined;
    if(host){this.channel.restore(host);return}
    const credit=o.levels_completed>completed;
    const r=this.channel.receive({credit,frame:rows,menu:publicMenu(o)});
    const t=this.stats;t.observations++;
    if(!this.issued)t.outside++;
    if(credit){
      t.credits++;
      if(r?.predicted)t.credited++;
      if(this.issued)t.own++;
    }
    if(r?.status==='moved'){
      t.moved++;
      if(r.expected)t.expected++;
    }
    if(r?.status==='refused')t.refused++;
    if(r?.status==='lost')t.lost++;
    if(r?.revised)t.revised++;
    if(r?.revision)t.corrected++;
  }
}
