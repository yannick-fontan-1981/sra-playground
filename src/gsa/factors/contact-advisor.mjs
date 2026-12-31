// A model always forms its own question first. The host may allow a
// proposal only after checking independent commitments. A command is
// learned from even if the candidate was not admitted or not selected.
import {PublicLearner,agrees} from './public-learner.mjs';
import {createContactReader} from './contact-world.mjs';
import {move} from './scene.mjs';

const keys='considered absent proposed probe inquiry placement undo reset consulted competing same withheld protected offered selected issued substituted failed restored matched thirdParty credits ownCredit complete learned discoveries narrowed contradictions unobserved';
export const advisoryCounts=()=>Object.fromEntries(keys.split(' ').map(k=>[k,0]));
function menu(o){return o.available_action_refs.map(v=>Number(v.slice(6)))}
function actual(decision){
  const a=decision?.action;
  if(!a)return;
  const d=Number(a.action_ref.slice(6));
  return {d,...d===6&&{p:[a.data.x,a.data.y]}};
}
export function transferGuard(plan,exhausted){
  if(!plan)return true;
  if(plan.trialInference||plan.study||plan.continued||plan.movement||plan.course||
    plan.sequence||plan.access||plan.calculation||plan.experiment)return false;
  return exhausted||plan.relation==='response'||plan.relation==='responseTo';
}
export class ContactAdvisor{
  constructor(options,stats=advisoryCounts(),factory=createContactReader){
    this.options=options;this.stats=stats;
    this.channel=new PublicLearner(factory({restore:true,coexist:!options.soleGround}));
  }
  before({o,rows,left}){
    this.opportunity=this.admitted=this.baseline=this.choice=this.selected=undefined;
    if(o.state==='GAME_OVER'||!Number.isSafeInteger(left)||left<1)return;
    const commands=menu(o);
    if(!commands.length||!commands.some(move)&&!this.started)return;
    if(!this.started&&![1,2,3,4].every(k=>commands.includes(k)))return;
    this.started=true;
    this.opportunity={completed:o.levels_completed};
    const t=this.stats;t.considered++;
    const choice=this.choice=this.channel.consider({frame:rows,menu:commands,remaining:left});
    if(!choice){t.absent++;return}
    t.proposed++;
    t[choice.host??(choice.proof.subject?'placement':choice.proof.site?'inquiry':'probe')]++;
  }
  arbitrate(plan,input,{b,busy,exhausted,initial,previous}){
    const t=this.stats,choice=this.choice;
    if(!choice)return;
    t.consulted++;
    const c=plan?.command&&input(plan.command,plan);
    this.baseline=c;
    if(c&&agrees(c,choice.command)){t.same++;return}
    if(c)t.competing++;
    if(!this.options.actContact||!this.options.tryContact&&!choice.proof.subject&&!choice.host){
      t.withheld++;return;
    }
    if(busy||!transferGuard(plan,exhausted)){t.protected++;return}
    if(choice.host){
      const before=choice.host==='undo'?previous:initial;
      const allowed=choice.host==='undo'?b.canUndo:b.canReset;
      if(this.options.noRecovery||!before||!allowed||before.hash===b.o.frame_hash){
        t.protected++;return;
      }
      this.admitted=true;t.offered++;
      return {host:choice.host,before,proof:choice.proof};
    }
    this.admitted=true;t.offered++;
    const {d}=choice.command;
    return {d,proof:{continuous:choice.proof,actions:[d],alternatives:c?[c]:[]}};
  }
  commit(decision){
    const t=this.stats;
    if(!this.opportunity){
      if(decision?.host){this.channel.boundary();this.started=false}
      return;
    }
    const selected=!!this.admitted;
    if(decision?.host){
      const issued=selected&&this.choice?.host===decision.host;
      this.restoration={host:decision.host,selected:issued};
      if(issued)t.selected++;
      return;
    }
    const c=actual(decision);
    if(!c){this.channel.stop();this.opportunity=undefined;return}
    const issued=selected&&agrees(c,this.choice.command);
    this.selected=issued;
    this.channel.commit(c,{selected:issued,incumbent:this.baseline});
    if(issued){
      t.selected++;t.issued++;
      if(this.baseline&&!agrees(c,this.baseline))t.substituted++;
    }else t.thirdParty++;
  }
  receive({o,rows}){
    if(!this.opportunity)return;
    const t=this.stats;
    if(this.restoration){
      const {host,selected}=this.restoration;
      this.channel.restore(host,{selected});
      this.restoration=this.opportunity=undefined;
      if(selected)t.restored++;
      return;
    }
    const credit=o.levels_completed>this.opportunity.completed;
    const reply=this.channel.receive({credit,frame:rows,menu:menu(o)});
    if(credit){
      t.credits++;
      if(this.selected)t.ownCredit++;
      if(this.selected&&reply?.outcome?.confirmed)t.complete++;
      this.started=false;
    }
    if(reply?.status==='grounded')t.learned++;
    if(this.selected&&reply?.outcome?.realized)t.matched++;
    if(this.selected&&reply?.outcome?.realized===false)t.failed++;
    for(const item of reply?.reviews??[reply?.result]){
      if(!item?.report)continue;
      const r=item.report;
      t.discoveries+=r.born.length;
      t.unobserved+=r.stale;
      for(const m of r.measurements){
        if(m.contradiction)t.contradictions++;
        else if(m.narrowed)t.narrowed++;
      }
    }
    this.opportunity=undefined;
  }
}
