// The current model infers its own questions, supplies and objectives.
// The host knows the other reader and its commitments. The model sees
// only pixels, the public menu, the remaining budget and actual feedback.
import {PublicLearner,agrees} from './public-learner.mjs';
import {publicMenu,issuedCommand,sequenceSupport} from './contact-advisor.mjs';
import {canTestRoute} from './surface-advisor.mjs';
import {AccessArbiter} from './access-arbiter.mjs';
import {sight} from './access-facts.mjs';
import {futureFor} from './access-future.mjs';
import {createLearner} from '../knowledge/atlas/learner.mjs';
import {assessOutcome,openingFor,renewal,continuationOf,canResume,pledge,
  tentative,inquiryWarrant,carryFinding,samePurpose,peerForecast,peerReceipt} from './model-outcome.mjs';
import {answerToTest} from '../knowledge/atlas/project-evidence.mjs';
import {initialEffort} from '../knowledge/atlas/projects.mjs';
import {reviewField} from './field-review.mjs';
import {compareObligations} from './compatible-projects.mjs';

export const modelPolicy=Object.freeze({
  revalidate:true,diverse:true,bindInquiry:true,reserve:true,carryProof:true,actionable:true,
  coalesce:true,supports:true,recruit:true,silhouettes:true,exportPlan:true,exportEvidence:true,
  exportAccess:true,composeAccess:true,functional:true,recoverFunctions:true,
  reportEffort:true,conserveEffort:true
});
// Capabilities only. Bindings, goals, order, future actions and revisions
// come from the reader. Keep this profile independent of the examiners.
export const constructivePolicy=Object.freeze({
  exploreRoles:true,examineBindings:true,priceRevision:true,recordPremises:true,
  reviewProject:true,combineQuestions:true,reopenQuestion:true,confirmedDynamics:true,
  effectAccess:true,jointReads:true,axisBands:true,reverseContact:true,
  recruit:false,deriveSources:true,supports:false,inferNeed:true,fromDefect:true,
  warrant:true,supplyAccess:true,allocationFree:true,supplyStage:true,
  finishSupply:true,reviseSupply:true,reviseScope:true,spanInquiry:true,
  carrySupply:true,frontierScope:true,poolExtent:true,bridgeNeed:true,
  priceBank:true,reviseControl:true,unclaimedControl:true,reviewGates:true,
  repairSurface:true,reorderProject:true,testProjection:true,reviseFrame:true,
  reviewReach:true,priceRealized:true,reviewOrdering:true,mixStocks:true,commonEffect:true
});
export function publicPolicy(options){
  const mode=options.deriveModel?{recoverFunctions:false,projectFunctions:true,staticSchedule:true}:{};
  return {...modelPolicy,...mode,direct:!!options.directModel,
    groundInquiry:!!options.groundInquiry,publishInquiry:!!options.explainProbe,
    ...(options.constructMeans&&constructivePolicy),
    ...(options.bindShortfall&&{bindShortfall:true}),
    ...(options.reviseArrival&&{reconsiderPopulation:true,repriceAccess:true,
      deferDefect:true,extendArrival:true,afterExhaustion:true}),
    ...(options.interpretEffects&&options.reviseArrival&&{
      positionStudy:true,retainLaws:true,distinguishSource:true,mobileSupport:true}),
    ...(options.reserveChoice&&options.constructMeans&&{
      priceStock:true,...(options.skipReuseTest&&{uncostedReuse:true})}),
    ...(options.relinkMeans&&{relateFrames:true,relateReadings:true}),
    ...(options.carryArrival&&{carryArrival:true}),
    ...(options.trackDischarge&&{trackDischarge:true}),
    ...(options.addressMode&&{interpretAddresses:true,noAddressProtection:!!options.noAddressProtection,
      noAddressConditions:!!options.noAddressConditions,noAddressReuse:!!options.noAddressReuse}),
    ...(options.fieldMode&&{interpretFields:true,comparePlaces:true,withdrawScope:!!options.dropFieldEvidence}),
    ...(options.rigidModel&&{fixedDynamics:true})};
}
const fields='observations absent unbound open limited unsupported repeated offers complete partial reconstructed held asks paired confirmed disagreed nominations agreements eligible withheld protected chosen issued displaced missed restored received outside aligned revised continued credits own solved inferences checks expansions transitions walks queries inferenceLimited measured crossed released obscured corrected';
export const modelCounts=()=>Object.fromEntries(fields.split(' ').map(k=>[k,0]));
const scale={search:'expansions',edges:'transitions',walks:'walks',tests:'checks',investigations:'queries'};
const kindOf=reason=>{
  if(reason==='unrecognized-scene')return 'absent';
  if(['missing-frame-of-reference','unbound-target','no-supported-goal'].includes(reason))return 'unbound';
  if(reason==='search-limit'||reason==='unfunded')return 'limited';
  if(reason==='unavailable-or-repeated')return 'repeated';
  if(reason==='no-supported-project'||reason==='unmet-conditions')return 'open';
  return 'unsupported';
};

// The model's simulated contact is not itself a certificate of
// completion. Only a continuous sequence to its own stated objective
// may compete with an existing project.
export function completeProjection(r,left){
  const {project:p,evidence:e}=r?.proof??{};
  return !!(p?.intent==='complete'&&Number.isSafeInteger(p.length)&&p.length>0&&p.length<=left&&
    e?.scope?.horizon===p.length&&e.scope.states?.length===p.length&&
    r.proof.trajectory?.ops?.length===p.length);
}

export function allowProposal(plan,context,ready,shared,options){
  if(context.busy||plan?.continued||plan?.study||plan?.trialInference||sequenceSupport(plan))return false;
  if(!plan)return true;
  if(!canTestRoute(plan,false,context.exhausted))return false;
  if(context.exhausted)return true;
  if(!options.preferModel||!ready)return false;
  if(plan.agreement||plan.possibleEnd||plan.classification||plan.route?.length>1)return false;
  return !!(shared?.nomination||context.verified);
}

// Opt-in receipt for the disclosed examiner. It is constructed after
// consideration. Neither the model nor arbitration consumes a receipt.
function proposalRecord(r,reason){
  if(!r)return {reason:reason??'unknown'};
  const p=r.proof;
  if(p.field)return {proposed:r.command,reason:'offered',intent:p.field.project.intent,
    field:p.field,effort:p.effort};
  const {intent,length,role,control,pressure,support,phases}=p.project;
  return {proposed:r.command,reason:'offered',continuing:!!p.continuing,
    intent,length,role,control,support,pressure,remaining:p.remaining,effort:p.effort,
    ...(p.means&&{means:p.means}),...(p.response&&{response:p.response}),
    ...(p.generated&&{generated:p.generated}),
    ...(phases&&{phases}),position:p.evidence?.prior,goal:p.evidence?.scope?.goal,
    forecasts:p.evidence?.alternatives,
    terms:p.calculations?.map(({source,term,status,used})=>({source,term,status,used}))};
}
export class ModelAdvisor{
  constructor(options,make=createLearner){
    this.options=options;
    this.stats=modelCounts();
    this.last=initialEffort();
    this.channel=new PublicLearner(make(publicPolicy(options)));
    this.comparison=new AccessArbiter({bindEntry:true,nominate:!!options.preferModel,
      noFacts:!!options.privateModel,noObligation:!!options.undatedModel});
  }
  count(){
    const data=this.channel.reader.effort();
    for(const [key,field]of Object.entries(scale)){
      const v=this.last[key]-data.effort[key];
      if(!Number.isSafeInteger(v)||v<0||data.effort[key]<0)throw Error('Broken model accounting');
      this.stats[field]+=v;
    }
    this.last=data.effort;
    return data;
  }
  before({o,rows,left}){
    this.sponsored=false;
    this.common=undefined;
    this.pending=this.suggestion=this.incumbent=this.selected=this.review=this.issued=this.record=undefined;
    if(o.state==='GAME_OVER'||!Number.isSafeInteger(left)||left<1)return;
    const menu=publicMenu(o);
    if(!menu.length)return;
    const t=this.stats;
    t.observations++;
    this.pending={menu,remaining:left,completed:o.levels_completed};
    const r=this.suggestion=this.channel.consider({frame:rows,menu,remaining:left});
    const bill=this.count();
    if(this.options.constructMeans&&this.options.recordModel)
      this.provenance=proposalRecord(r,bill.reason);
    if(!r){t[kindOf(bill.reason)]++;return}
    t.offers++;
    const p=r.proof;
    this.ready=completeProjection(r,left);
    t[this.ready?'complete':'partial']++;
    if(p.project?.protocol?.report?.conditional?.status==='verified')t.reconstructed++;
    if(p.project?.obligation?.phase==='maintain')t.held++;
    if(p.access?.items.length)t.asks+=p.access.items.length;
  }
  compare(peer,trial){
    const t=this.stats,{menu,remaining}=this.pending;
    // Only a local representation bound to the present public image
    // is admissible. A passive comparison cannot spend its peer's budget.
    const base=peer&&{model:peer.model,offered:trial,budget:{...peer.budget}};
    const ordinary=this.incumbent&&{command:this.incumbent};
    const input={ordinary,candidate:this.suggestion,menu,remaining};
    const review=this.comparison.before(input,addresses=>sight(peer?.model,peer?.accessMap,addresses,trial),
      base?((x,q,cost,n)=>futureFor(base,x,q,cost,Math.min(n,this.last.edges))):undefined);
    for(const row of review.rows){
      if(row.fact)t.paired++;
      if(row.evidence==='confirmed')t.confirmed++;
      if(row.disjoint)t.disagreed++;
    }
    if(review.nomination)t.nominations++;
    if(review.cost.transitions){
      this.channel.reader.debit(review.cost.transitions);
      this.count();
    }
    this.review=review;
    return review;
  }
  considerField(plan,context){
    const r=this.suggestion,t=this.stats,p=r.proof.field.project;
    const field=reviewField({candidate:r,incumbent:this.incumbent,plan,
      context:{...context,measuredByPeer:this.measuredByPeer},
      mode:this.options.fieldMode,remaining:this.pending.remaining});
    const {same,eligible}=field;
    if(this.options.recordModel)this.record={incumbent:this.incumbent,proposed:r.command,eligible,same,
      busy:!!context.busy,exhausted:context.exhausted,route:plan?.route?.length??0,
      sequence:sequenceSupport(plan),owner:plan?.relation,project:p.intent,field};
    if(same){t.agreements++;return}
    if(!eligible){t.protected++;return}
    t.eligible++;
    if(!this.options.actModel||this.options.holdField){t.withheld++;return}
    t.chosen++;
    this.selected=true;
    return {...r.command,proof:{model:{intent:p.intent,horizon:1,complete:false,field},
      actions:[r.command.d],alternatives:this.incumbent?[this.incumbent]:[]}};
  }
  arbitrate(plan,realize,context,peer,scene){
    if(!this.pending)return;
    const t=this.stats,r=this.suggestion;
    this.incumbent=plan?.command&&realize(plan.command,plan);
    const local=scene&&peer?.accessScene===scene?peer:undefined;
    const trial=local&&plan?.study===local?plan.trialInference:undefined;
    const review=this.compare(local,trial);
    if(!r)return;
    if(r.proof.field)return this.considerField(plan,context);
    const verified=!!(this.verified&&r.proof.continuing);
    const inquiry=this.options.explainProbe&&inquiryWarrant(r,this.pending.remaining);
    // A possible measurement can still be taken when nobody else acts.
    // Require a connection to an unmet goal to displace a live alternative.
    const conditional=(!this.options.groundInquiry||inquiry?.obstruction)&&inquiry;
    const supported=conditional||(this.options.openModel||this.options.recordModel?
      assessOutcome(r,this.ready):undefined);
    const viable=!!conditional||supported?.status==='supported'&&this.ready;
    const retained=this.previous&&this.previous.length===r.proof.project.length+1&&
      r.proof.trajectory?.ops.every((v,i)=>v===this.previous[i+1]);
    const renew=renewal(plan,{verified:!!(retained&&verified)},this.options);
    const surface=!!this.options.compareProjects&&tentative(renew.plan,context);
    const opening=!!this.options.openModel&&!!viable&&(surface||
      openingFor(renew.plan,context,true,supported));
    const admitted=allowProposal(renew.plan,{...context,verified},this.ready,review,this.options);
    const continued=this.options.honourModel&&verified&&continuationOf(this.owned,r);
    const inherited=!!this.finding&&samePurpose(this.finding.goal,r.proof.evidence?.scope?.goal);
    const confirmed=!!(continued||inherited)&&!!viable;
    const authorized=canResume(plan,{...context,confirmed,continued,
      compareClaims:this.options.compareClaims},supported);
    // A complete live project may have a cheaper implementation.
    // The reader receives no competing goal, choice, price or plan.
    // Test only the fixed suffix already generated at this point.
    let comparison;
    if(this.options.compareProjectsByGoal&&!this.options.silentRelay&&!admitted&&!opening&&!authorized){
      comparison=compareObligations(plan,r,{
        incumbent:this.incumbent,assessment:supported,busy:context.busy,verified,retained,
        menu:this.pending.menu,remaining:this.pending.remaining,allowance:this.last.edges
      },{requirePrefix:!this.options.allowFresh,matchOnly:this.options.matchOnly,
        requireConsensus:this.options.consensusOnly});
      if(comparison?.cost){
        this.channel.reader.debit(comparison.cost);
        this.count();
      }
    }
    const competing=!!comparison?.prefer&&!this.options.retainIncumbent;
    // A strict relay may not displace even a low-utility incumbent.
    const eligible=this.options.silentRelay?!plan&&!context.busy&&admitted:
      admitted||opening||authorized||competing;
    this.sponsored=authorized||eligible&&!!viable;
    const same=agrees(this.incumbent,r.command);
    if(this.options.peerEvidence&&this.options.actModel&&!this.options.silentRelay)
      this.common=peerForecast(supported,this.ready,same,this.sponsored,this.options.anyPeer);
    if(this.options.recordModel){
      const guards=['continued','study','trialInference','movement','access','course','experiment',
        'delivery','receipt','classification','possibleEnd','instrumental','inference','agreement',
        'transactionProof','calculation'].filter(k=>plan?.[k]);
      this.record={incumbent:this.incumbent,proposed:r.command,eligible,admitted,opening,verified,same,
        busy:!!context.busy,exhausted:context.exhausted,route:plan?.route?.length??0,guards,
        sequence:sequenceSupport(plan),owner:plan?.relation,...(comparison&&{comparison}),
        confirmed,authorized,renewed:!!retained,advice:renew.advice,
        ...(this.options.groundInquiry&&inquiry&&{inquiry}),
        ...(this.common&&{peerForecast:this.common}),
        surface,continued:!!continued,finding:inherited?this.finding.basis:undefined,
        project:r.proof.project.intent,length:r.proof.project.length,assessment:supported};
    }
    if(same){t.agreements++;return}
    if(!eligible){t.protected++;return}
    t.eligible++;
    if(!this.options.actModel){t.withheld++;return}
    t.chosen++;
    this.selected=true;
    const p=r.proof;
    const rationale={intent:p.project.intent,horizon:p.project.length,
      continuing:p.continuing,verified:!!verified,complete:this.ready,
      obligation:p.project.obligation,review:review.reason,gap:p.gap?.kind,
      ...(opening&&!admitted&&{origin:supported}),
      ...(competing&&{comparison}),
      ...(authorized&&continued&&{fulfilledPrefix:true}),
      ...(authorized&&inherited&&{finding:this.finding.basis}),
      ...(conditional&&{question:conditional.checks}),
      ...(renew.advice&&!renew.advice.protect&&{renewal:renew.advice.reason})};
    return {...r.command,proof:{model:rationale,actions:[r.command.d],
      alternatives:this.incumbent?[this.incumbent]:[]}};
  }
  commit(decision){
    if(this.pending&&this.options.constructMeans&&this.options.recordModel&&decision?.modeling?.question)
      decision.modeling.question.modelReview={...this.record,chosen:!!this.selected,
        compared:!!this.record,derivation:this.provenance};
    else if(this.record&&decision?.modeling?.question)
      decision.modeling.question.modelReview={...this.record,chosen:!!this.selected};
    this.previous=this.owned=this.finding=undefined;
    this.verified=false;
    if(decision?.host){
      if(!this.pending){
        this.channel.boundary({host:decision.host});this.comparison.boundary();this.stats.restored++;
      }else this.pending.host=decision.host;
      return;
    }
    if(!this.pending)return;
    const command=issuedCommand(decision),t=this.stats;
    if(!command){
      this.channel.stop();this.comparison.boundary();this.pending=undefined;
      return;
    }
    if(!this.review)this.compare();
    this.comparison.commit(command);
    this.issued=!!this.selected&&agrees(command,this.suggestion.command);
    if(this.issued){
      t.issued++;
      if(this.incumbent&&!agrees(command,this.incumbent))t.displaced++;
    }else if(this.selected)t.missed++;
    else t.outside++;
    const actual=this.channel.commit(command,{selected:this.issued,incumbent:this.incumbent});
    const record=decision.modeling?.question?.modelReview;
    if(actual?.field&&record)record.actualField={command,issued:this.issued,forecast:actual.field};
  }
  receive({o,rows}){
    if(!this.pending)return;
    this.measuredByPeer=false;
    const {host,completed}=this.pending,t=this.stats;
    this.pending=undefined;
    if(host){
      this.channel.restore(host);this.comparison.boundary();t.restored++;
      return;
    }
    const credit=o.levels_completed>completed;
    const r=this.channel.receive({credit,frame:rows,menu:publicMenu(o)});
    const readings=this.comparison.receive(r?.accessReview,credit);
    const meter=this.count();
    t.inferences+=meter.branches+this.review.cost.branches;
    if(meter.branches+this.review.cost.branches>32)throw Error('Unfunded comparison');
    if(meter.branches===32)t.inferenceLimited++;
    t.received++;
    if(credit){
      this.last=initialEffort();
      t.credits++;
      if(this.issued)t.own++;
      if(this.issued&&r?.predicted)t.solved++;
    }
    if(r?.aligned)t.aligned++;
    if(r?.revised||r?.revision)t.revised++;
    if(r?.continued)t.continued++;
    for(const v of readings){
      if(v.test&&v.test!=='unmeasured')t.measured++;
    }
    for(const v of r?.accessReview?.items??[])if(v.status==='crossed')t.crossed++;
    for(const v of r?.functions??[]){
      if(v.status==='released')t.released++;
      if(v.status==='unknown')t.obscured++;
    }
    if(this.issued&&(r?.revised||r?.revision))t.corrected++;
    this.verified=!!(r?.aligned&&r?.continued&&r?.explained&&!credit);
    if(this.options.renewModel&&this.verified&&this.ready)this.previous=this.suggestion?.proof.trajectory.ops;
    const supportedByPeer=this.common&&!this.issued&&peerReceipt(this.common,r,credit);
    if(this.options.honourModel&&this.verified&&
       (this.sponsored||supportedByPeer&&!this.options.observePeer))
      this.owned=pledge(this.suggestion);
    if(this.options.reconsiderModel&&this.sponsored&&!credit&&!this.verified)
      this.finding=carryFinding(this.suggestion,r);
    // The no-retention control settles the same actual public return,
    // then removes all its reader state, including the arbiter's warrants.
    // Do not replenish search or evidence budgets between decisions.
    if(this.options.forgetModel&&!credit){
      this.channel.reader.boundary({forget:true});
      this.comparison.boundary();
      this.previous=this.owned=this.finding=undefined;
      this.verified=false;
    }
    if(r?.field){
      this.measuredByPeer=!!(!this.issued&&!credit&&r.field.kind==='address'&&r.field.displaced);
      const withdrawn=!!(this.options.dropFieldEvidence&&!this.issued&&!credit&&
        this.channel.reader.dropLastInference());
      if(this.options.recordModel)return {field:r.field,withdrawn,credit,issued:this.issued,
        branches:meter.branches+this.review.cost.branches};
      return;
    }
    if(this.options.recordModel&&this.options.groundInquiry&&this.suggestion){
      const scope=this.suggestion.proof?.evidence?.scope;
      return {status:r?.status,aligned:r?.aligned,explained:r?.explained,prior:r?.prior,left:r?.left,
        changed:r?.changed,links:r?.newLinks,revision:r?.revision,credit,continued:r?.continued,
        check:answerToTest(scope,r),finding:this.finding?.basis,
        ...(this.common&&{peerReceipt:{confirmed:!!supportedByPeer,retained:!!(this.owned&&supportedByPeer)}}),
        ...(this.options.constructMeans&&{actual:r?.actual,scope:r?.scope,
          updates:r?.calculations?.map(({source,term,status,used})=>({source,term,status,used}))})};
    }
  }
}
