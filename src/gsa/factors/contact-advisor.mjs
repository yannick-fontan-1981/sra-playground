// A model always forms its own question first. The host may allow a
// proposal only after checking independent commitments. A command is
// learned from even if the candidate was not admitted or not selected.
import {PublicLearner,agrees} from './public-learner.mjs';
import {createContactReader} from './contact-world.mjs';
import {move} from './scene.mjs';
import {premise} from './prospects.mjs';

const keys='considered absent proposed probe inquiry placement undo reset consulted competing same withheld protected offered selected issued substituted failed restored matched thirdParty credits ownCredit complete learned discoveries narrowed contradictions unobserved';
export const advisoryCounts=()=>Object.fromEntries(keys.split(' ').map(k=>[k,0]));
export const inheritanceKeys='stored requested recognized changedScale mobileOnly arrangement experiments published selected effective displaced contradicted revoked repeatCredit forecastCredit';
export const inheritanceCounts=()=>Object.fromEntries(inheritanceKeys.split(' ').map(k=>[k,0]));
export class InheritedEvidence{
  constructor(){this.totals=inheritanceCounts()}
  open(proposal){
    const t=this.totals,r=proposal?.proof?.recall;
    this.fresh=!!r?.accepted;
    if(!r)return;
    t.requested++;
    if(!r.accepted)return;
    this.inUse=true;t.recognized++;
    if(r.scale[0]!==r.scale[1])t.changedScale++;
    if(!r.subject)t.mobileOnly++;
    if(proposal.proof.subject)t.arrangement++;
    else t.experiments++;
  }
  issued(admitted,selected,aligned){
    if(!this.fresh)return;
    if(admitted)this.totals.published++;
    if(selected)this.totals.selected++;
    if(aligned)this.totals.effective++;
  }
  receive(reply,credit){
    const t=this.totals;
    if(reply?.stored)t.stored++;
    if(reply?.analogy){
      const {check,revoked}=reply.analogy;
      if(check==='consistent displacement')t.displaced++;
      if(check==='counterexample'||check==='miss'||check==='insufficient')t.contradicted++;
      if(revoked){t.revoked++;this.inUse=false}
    }
    if(credit){
      if(this.inUse){
        t.repeatCredit++;
        if(reply?.outcome?.confirmed)t.forecastCredit++;
      }
      this.inUse=false;
    }
  }
  interrupt(){this.inUse=false;this.fresh=false}
}
function menu(o){return o.available_action_refs.map(v=>Number(v.slice(6)))}
function actual(decision){
  const a=decision?.action;
  if(!a)return;
  const d=Number(a.action_ref.slice(6));
  return {d,...d===6&&{p:[a.data.x,a.data.y]}};
}
export {menu as publicMenu,actual as issuedCommand};
export function transferGuard(plan,exhausted){
  if(!plan)return true;
  if(plan.trialInference||plan.study||plan.continued||plan.movement||plan.course||
    plan.sequence||plan.access||plan.calculation||plan.experiment)return false;
  return exhausted||plan.relation==='response'||plan.relation==='responseTo';
}
// A score is attached even when the predecessor test failed. Retain a
// positive assessment or an actual commitment, not a bookkeeping field.
export function sequenceSupport(plan){
  const s=plan?.sequence;
  if(!s)return false;
  return !!(s.accepted||s.verified||s.gain>0||plan.instrumental);
}
export function sameTrajectory(proof,last){
  if(!proof?.subject||!proof.continued||!last||last.subject!==proof.subject||
    last.steps!==proof.steps+1||last.relay!==proof.relay)return false;
  return !!last.target?.length&&last.target.length===proof.target?.length&&
    last.target.every((t,i)=>t===proof.target[i]);
}
// Can the route reach a visible destination? Would reaching it settle
// the objective? Consensus on the first claim cannot settle the second.
// Unknown premises, constructive programmes and established targets
// retain priority over a competing continuation.
export function destinationSupport(plan){
  const basis=premise(plan);
  const tentative=['observed convergence','distinctive candidate','coincident roles','contact candidate']
    .includes(basis)&&!plan.field?.corroborated&&!plan.instrumental;
  const {agreement,models}=plan.tested??{};
  const split=Number.isSafeInteger(models)&&Number.isSafeInteger(agreement)&&agreement>0&&agreement<models;
  return {basis,tentative,split,length:plan.route.length};
}
export function compareCommitment(plan,choice,options,previous,busy,exhausted){
  const p=choice.proof;
  const facts={relation:plan?.relation,busy:!!busy,exhausted:!!exhausted,
    scored:!!plan?.sequence,supported:sequenceSupport(plan),
    continued:sameTrajectory(p,previous),recovered:!!p.resumed?.match,
    ...options.corroborateContact&&{earlier:!!previous?.earlier}};
  if(options.compareStakes&&plan?.route?.length)facts.destination=destinationSupport(plan);
  const verdict=(accepted,cause)=>({...facts,accepted,cause});
  if(busy)return verdict(false,'prior investigation');
  if(transferGuard(plan,exhausted))return verdict(true,'available');
  const binding=['trialInference','study','continued','movement','course','access','calculation','experiment']
    .find(k=>plan?.[k]);
  if(binding)return verdict(false,binding);
  if(facts.supported)return verdict(false,'supported predecessor');
  if(options.weighSequence&&facts.scored&&transferGuard({...plan,sequence:undefined},exhausted))
    return verdict(true,'unsupported predecessor');
  // The previous public command must have advanced this exact plan.
  // Another proposal may have supplied that command. A verified return
  // can also re-establish the starting point of a paid plan.
  const predictive=options.corroborateContact&&facts.earlier&&facts.continued;
  if((predictive||options.pursueContact&&(facts.continued||facts.recovered))&&
     !plan?.inference&&!plan?.practice&&!plan?.transactionProof&&!plan?.delivery&&
     !plan?.classification&&!plan?.instrumental&&!plan?.receipt&&!plan?.ending&&
     (!plan?.route?.length||(options.compareStakes?
       facts.destination.tentative&&(!options.requireSplit||facts.destination.split):
       plan.relation==='contact')))
    return verdict(true,predictive?'credited relation and verified transition':'verified transition');
  return verdict(false,facts.scored?'score present':'other purpose');
}
export class ContactAdvisor{
  constructor(options,stats=advisoryCounts(),factory=createContactReader){
    this.options=options;this.stats=stats;
    if(options.borrowContacts)this.inheritance=new InheritedEvidence();
    this.channel=new PublicLearner(factory({restore:true,coexist:!options.soleGround,
      ...options.borrowContacts&&{inherit:options.passMarksOnly?'perception':'mechanism',
        fixedScale:!!options.fixedContact}}));
  }
  before({o,rows,left}){
    this.opportunity=this.admitted=this.baseline=this.choice=this.selected=this.review=undefined;
    if(this.inheritance)this.intervalStart=o.levels_completed;
    if(o.state==='GAME_OVER'||!Number.isSafeInteger(left)||left<1)return;
    const commands=menu(o);
    if(!commands.length||!commands.some(move)&&!this.started)return;
    if(!this.started&&![1,2,3,4].every(k=>commands.includes(k)))return;
    this.started=true;
    this.opportunity={completed:o.levels_completed};
    const t=this.stats;t.considered++;
    const choice=this.choice=this.channel.consider({frame:rows,menu:commands,remaining:left});
    this.inheritance?.open(choice);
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
    if(this.options.recordContact)this.review={incumbent:c,
      proposed:choice.command??choice.host,need:choice.proof.need,steps:choice.proof.steps,
      comparison:compareCommitment(plan,choice,this.options,this.progress,busy,exhausted)};
    if(c&&agrees(c,choice.command)){t.same++;return}
    if(c)t.competing++;
    if(!this.options.actContact||!this.options.tryContact&&!choice.proof.subject&&!choice.host){
      t.withheld++;return;
    }
    if(this.review?!this.review.comparison.accepted:busy||!transferGuard(plan,exhausted)){
      t.protected++;return;
    }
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
    const proof=this.choice?.proof;
    // A borrowed relation is a reason to compare futures, never a
    // licence to resume without observing that the intervening command
    // yielded the predicted state of this very arrangement.
    this.linked=!!(this.options.corroborateContact&&proof?.subject&&(
      proof.recall?.accepted&&proof.recall.subject===proof.subject||
      this.progress?.earlier&&sameTrajectory(proof,this.progress)));
    this.progress=undefined;
    if(this.review&&decision){
      const log=decision.modeling?.question??decision.restoration;
      if(log)log.contactReview={...this.review,admitted:!!this.admitted};
    }
    if(!this.opportunity){
      if(decision?.host){this.inheritance?.interrupt();this.channel.boundary();this.started=false}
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
    this.inheritance?.issued(selected,issued,agrees(c,this.choice?.command));
    this.channel.commit(c,{selected:issued,incumbent:this.baseline});
    if(issued){
      t.selected++;t.issued++;
      if(this.baseline&&!agrees(c,this.baseline))t.substituted++;
    }else t.thirdParty++;
  }
  receive({o,rows}){
    if(!this.opportunity){
      // An intervening episode with no movement still ends the
      // opportunity to apply the immediately preceding credit.
      if(this.inheritance&&o.levels_completed>this.intervalStart){
        this.inheritance.interrupt();this.channel.boundary();this.started=false;
      }
      return;
    }
    const t=this.stats;
    if(this.restoration){
      const {host,selected}=this.restoration;
      this.inheritance?.interrupt();
      this.channel.restore(host,{selected});
      this.restoration=this.opportunity=undefined;
      if(selected)t.restored++;
      return;
    }
    const credit=o.levels_completed>this.opportunity.completed;
    const reply=this.channel.receive({credit,frame:rows,menu:menu(o)});
    this.inheritance?.receive(reply,credit);
    if(this.options.recordContact&&reply?.outcome?.realized&&this.choice?.proof.subject)
      this.progress=this.linked&&!reply?.analogy?.revoked?
        {...this.choice.proof,earlier:true}:this.choice.proof;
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
