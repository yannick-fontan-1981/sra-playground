// Both readers receive the public stream before anybody arbitrates.
// Reading a possible goal and projecting a move do not by themselves
// justify cancelling a live experiment or a supported predecessor.
import {PublicLearner,agrees} from './public-learner.mjs';
import {createSurfaceReader} from './surface-intentions.mjs';
import {sequenceSupport,publicMenu,issuedCommand} from './contact-advisor.mjs';

const keys='considered absent proposed consultation agree withheld protected accepted issued substituted bypassed observations outside moved expected refused lost credits forecast credited own resumed signalled association revised corrected developments limited';
export const surfaceCounts=()=>Object.fromEntries(keys.split(' ').map(k=>[k,0]));
export function uncommitted(plan,busy){
  if(busy||sequenceSupport(plan)||plan?.instrumental||plan?.inference||
    plan?.transactionProof||plan?.delivery||plan?.ending||plan?.receipt)return false;
  return !(plan?.trialInference||plan?.study||plan?.continued||plan?.movement||
    plan?.course||plan?.access||plan?.calculation||plan?.experiment);
}
export function canTestRoute(plan,busy,exhausted){
  return uncommitted(plan,busy)&&(!plan||exhausted||plan.relation==='response'||plan.relation==='responseTo');
}
// Recording a forecast can be useful even when it contributes no
// positive preference. Unknown evidence stays protected. Evidence for
// a side effect and a commitment to obtain it have different scope.
export function forecastSupport(reading,renewed,share){
  if(reading==null)return {protect:false};
  const {available,vote,witness}=reading;
  const observed=witness?.occurred,denied=witness?.refused;
  const facts={available,vote,observed,denied};
  if(!Number.isFinite(available)||available<0||available>1||!Number.isFinite(vote)||
    !Number.isSafeInteger(observed)||observed<0||!Number.isSafeInteger(denied)||denied<0)
    return {...facts,protect:true,reason:'uncertain'};
  if(vote>0||observed>denied)return {...facts,protect:true,reason:'positive'};
  if(available<=.5)return {...facts,protect:false,reason:'no positive forecast'};
  if(share&&renewed&&vote===0&&!observed)
    return {...facts,protect:false,reason:'untried alternative'};
  return {...facts,protect:true,reason:'predicted'};
}
export function weighSurface(plan,r,past,context,options){
  const {busy,exhausted}=context;
  const p=r.proof;
  const renewed=!!(p.resumed&&past&&past.to===p.position&&past.length===p.length+1&&
    past.goal===p.goal&&p.sites===past.sites&&p.scope===past.scope);
  const support=forecastSupport(plan?.delivery,renewed,options.surfaceAlternative);
  if(options.checkDelivery&&plan?.delivery&&!support.protect)plan={...plan,delivery:undefined};
  const routed=!!(plan?.route?.length);
  const opening=!!p.contrast?.offered?.includes(p.to);
  const protectedBy=['trialInference','study','continued','movement','course','access','calculation',
    'experiment','instrumental','inference','transactionProof','delivery','ending','receipt'].find(k=>plan?.[k]);
  const facts={busy:!!busy,exhausted:!!exhausted,renewed,routed,opening,
    sequence:sequenceSupport(plan),predecessor:!!plan?.sequence,
    relation:plan?.relation,forecast:plan?.forecast?.probability,...support.reason&&{support}};
  const verdict=(allowed,reason)=>({...facts,allowed,reason});
  if(busy)return verdict(false,context.reason??'another experiment');
  if(canTestRoute(plan,false,exhausted))return verdict(true,'weak incumbent');
  if(protectedBy)return verdict(false,protectedBy);
  // A reliable expectation that a gesture will elicit a response is
  // distinct from evidence that it will make progress. Preserve a
  // rival plan with a justified end or a commitment to multiple steps.
  if(options.continueSurface&&renewed&&(!routed||plan.route.length===1)&&
    !plan?.possibleEnd&&!plan?.agreement&&!plan?.classification&&
    (plan?.relation==='responseTo'||plan?.relation==='response')){
    if(opening||p.memory==='released'||p.memory==='persistent')
      return verdict(true,'verified movement and continuation');
  }
  return verdict(false,facts.sequence?'positive predecessor':routed?'project':'other use');
}
export class SurfaceAdvisor{
  constructor(options,stats=surfaceCounts(),factory=createSurfaceReader){
    this.options=options;this.stats=stats;
    this.channel=new PublicLearner(factory({indicated:true,centred:true,layered:true,reconcile:true,
      checkSuffix:!!options.checkSurface}));
  }
  before({o,rows,left}){
    this.pending=this.choice=this.accepted=this.baseline=this.issued=this.review=undefined;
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
  arbitrate(plan,input,context){
    const t=this.stats,r=this.choice;
    if(!r)return;
    t.consultation++;
    const current=this.baseline=plan?.command&&input(plan.command,plan);
    const decision=weighSurface(plan,r,this.previous,context,this.options);
    const agreement=agrees(current,r.command);
    if(this.options.recordSurface)this.review={decision,agreement,incumbent:current,
      proposed:r.command,forecast:r.proof};
    if(agreement){t.agree++;return}
    if(!this.options.actSurface){t.withheld++;return}
    if(!decision.allowed){t.protected++;return}
    t.accepted++;this.accepted=true;
    return {...r.command,proof:{surface:r.proof,actions:[r.command.d],alternatives:current?[current]:[]}};
  }
  commit(decision){
    this.previous=undefined;
    const q=decision?.modeling?.question??decision?.restoration;
    if(q&&this.review)q.surfaceReview={...this.review,admitted:!!this.accepted};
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
      if(r.expected){
        t.expected++;
        if(this.choice&&this.choice.proof.to===r.to)this.previous=this.choice.proof;
      }
    }
    if(r?.status==='refused')t.refused++;
    if(r?.status==='lost')t.lost++;
    if(r?.revised)t.revised++;
    if(r?.revision)t.corrected++;
  }
}
