// Operational hypotheses learned from streams in other environments.
// The proposer has no notion of trial arm, donor, recipient or level.
import {PreparedVisits} from './prepared-visits.mjs';
import {ConcurrentReadings} from './concurrent-readings.mjs';
import {MaskStudy} from './mask-study.mjs';
import {ObligationStudy} from './obligation-study.mjs';
import {TransportStudy} from './transport-study.mjs';
import {PrerequisiteStudy} from './conditioned-contact.mjs';
import {ContactIntent} from './contact-destination.mjs';
import {ContactExperiments} from './contact-experiments.mjs';
import {bounded} from './collections.mjs';
import {unitCounts} from './register-units.mjs';
import {locus} from './scene.mjs';
import {token} from './pursuit.mjs';
import {Attendance,arrangements,orbit} from './constellations.mjs';
import {Sequences} from './sequences.mjs';
import {syntaxRule} from './syntax.mjs';
import {validCohort} from './cohorts.mjs';
import {KeyedMotion} from './keyed-motion.mjs';
import {Survival} from './survival.mjs';
import {Reserves} from './rates.mjs';
import {LinkedReserves} from './glyph-linking.mjs';
import {Formation} from './joining.mjs';
import {Relative} from './relational-motion.mjs';
import {validRelations} from './relativity.mjs';
import {References,validReferences} from './referents.mjs';
import {OrderedExchange} from './ordered-exchange.mjs';
import {Diagnosis} from './diagnosis.mjs';
import {Calibration} from './calibration.mjs';
import {Contributions} from './superposition.mjs';
import {Occupation} from './occupation.mjs';
import {FieldStudy} from './field-study.mjs';
import {Writing} from './writing.mjs';
import {MaterialStudy} from './material-study.mjs';
import {SettingStudy} from './setting-study.mjs';
import {viewCounts} from './lattice-views.mjs';
import {LatticeStudy} from './lattice-study.mjs';
import {ContactStudy} from './contact-study.mjs';
import {RegisterStudy} from './register-study.mjs';
import {MaskedChoice} from './partial-figures.mjs';

const array=(a,n)=>Array.isArray(a)&&a.length>0&&a.length<=n;
function shape(form){
  return array(form,5)&&form.length>1&&form.every(p=>Array.isArray(p)&&p.length===2&&
    p.every(v=>bounded(v,form.length-1)))&&new Set(form.map(p=>p.join('.'))).size===form.length&&
    JSON.stringify(form)===JSON.stringify(orbit(form)[0]);
}
function valid(v){
  if(v?.op==='reference')return validReferences(v);
  if(v?.op==='cohort')return validCohort(v);
  if(v?.op==='relative')return validRelations(v);
  if(v?.op==='syntax')return syntaxRule(v);
  if(v?.op==='occupy')return Object.keys(v).length===4&&bounded(v.n,1000)&&v.n>=2&&
    bounded(v.reply,1)&&array(v.forms,6)&&v.forms.every(shape);
  return false;
}
export function checkInferences(inferences){
  if(!Array.isArray(inferences)||inferences.length>64||!inferences.every(valid))throw Error('Invalid inference');
  return inferences;
}

import {ReturnStudy} from './sufficient-return.mjs';
import {CoupledOperations,coupledCounts} from './role-ensemble.mjs';
import {coveredByTest} from './study-need.mjs';
export class Inferences{
  constructor(received,options){
    this.lessons=checkInferences(received);
    if(options.distributedContacts)this.distribution={asked:0,filtered:0,pivotal:0,directional:0,predicted:0,
      experiments:0,selected:0,chosen:0,terminal:0,supported:0,denied:0,uncertain:0,uncovered:0,mistaken:0};
    if(this.distribution)this.confirmations={retained:0,discarded:0,reevaluated:0};
    if(options.layerLaws){
      this.layerCounts={steps:0,mixed:0,onlyPoint:0,contrast:0,exposed:0,uncertain:0,endurance:0,remote:0,rechecked:0,delayed:0,exhausted:0,credit:0};
      options={...options,layerCounts:this.layerCounts};
    }
    if(options.surveyLaws){
      this.surveyCounts={asked:0,commits:0,restored:0,transient:0,rebound:0,returned:0,attested:0,informed:0,rejected:0,credit:0};
      options={...options,surveyCounts:this.surveyCounts,
        sight:{...options.sight,surveyLaws:true,surveyCounts:this.surveyCounts}};
    }
    if(options.stockLaws){
      this.stockCounts={attempted:0,resumed:0,recyclable:0,immediate:0,delayed:0,reductions:0,reversed:0,removed:0,credit:0};
      options={...options,stockCounts:this.stockCounts,
        flowStudy:{...options.flowStudy,stockLaws:true,stockCounts:this.stockCounts}};
    }
    this.options=options;
    this.attendance=new Attendance(options);
    this.occupation=new Occupation({handoverTests:options.handoverTests,roundLaws:options.roundLaws,coupledChecks:options.coupledChecks});
    if(options.syntax)this.sequences=new Sequences(this.lessons,options);
    this.probes=[];
    if(options.preparedVisits)this.probes.push(this.visits=new PreparedVisits(options));
    if(options.contactExperiments)this.probes.push(this.contactExperiments=new ContactExperiments({
      order:options.deferredQuestions?'late':undefined,surface:options.surfaceInquiry,
      extend:options.extendSupport,terrain:options.imagineSurface,detours:options.routeDetours}));
    if(options.measureRoute)this.readings=new ConcurrentReadings({learn:options.learnRoute});
    if(options.contactIntent)this.probes.push(this.intentStudy=options.conditionalArrival?
      new PrerequisiteStudy({opportunity:options.arrivalOpportunity,reserve:options.reserveArrival}):new ContactIntent());
    if(options.actionTransport)this.probes.push(this.actionTransport=new TransportStudy({contrast:options.effectContrast}));
    if(options.obligationTours)this.probes.push(this.obligationStudy=new ObligationStudy());
    if(options.supportPlans)this.probes.push(this.maskStudy=new MaskStudy());
    if(options.lattice&&options.latticeViews)this.views=viewCounts();
    if(options.lattice)this.probes.push(new LatticeStudy({...options.latticeStudy,faceTests:options.faceTests,
      scaffolds:options.scaffolds,views:this.views}));
    if(options.crossing)this.probes.push(this.contactStudy=new ContactStudy({...options.crossingStudy,contactLaws:options.contactLaws,focusTests:options.focusTests,
      residualTests:options.attritionTests,stationTests:options.stationTests}));
    if(options.registers&&options.tapeTests&&options.unitChecks)this.unitCounts=unitCounts();
    if(this.unitCounts&&options.partialUnits)this.partialCounts={proposed:0,compared:0,marked:0,ambiguous:0,recovered:0,overturned:0};
    if(options.registers)this.probes.push(new RegisterStudy({...options.registerStudy,tapeTests:options.tapeTests,registerTests:options.registerTests,
      unitChecks:options.unitChecks,unitCounts:this.unitCounts,
      partialUnits:options.partialUnits,partialCounts:this.partialCounts,
      occlusionTests:options.occlusionTests,backwardPush:options.backwardPush,
      suffixTests:options.suffixTests}));
    if(options.settings&&options.lexicon)this.probes.push(new SettingStudy({...options.settingsStudy,reservations:options.reservations,performerTests:options.performerTests,correctionTests:options.correctionTests}));
    if(options.material)this.probes.push(new MaterialStudy(options.flowStudy));
    if(options.inscription)this.probes.push(new Writing({...options.writing,scopedPrograms:options.scopedPrograms,strokeTests:options.strokeTests,financeTests:options.financeTests}));
    if(options.reveal)this.probes.push(new MaskedChoice(options.sight));
    if(options.field)this.probes.push(this.fieldStudy=new FieldStudy(options.cellField));
    if(options.indication){
      if(!options.noContributions)this.probes.push(this.contributions=new Contributions(options));
      if(!options.noCalibration)this.probes.push(new Calibration());
      this.reference=new References(this.lessons);
      if(!options.noDiagnosis)this.probes.push(new Diagnosis(this.reference,options));
      if(!options.noAssignmentOrder)this.probes.push(new OrderedExchange(this.reference,this.lessons,options));
    }
    if(options.relative){
      const Reader=options.lexicon&&options.glyphStudy?.links?LinkedReserves:Reserves;
      if(options.resumeEffect)this.resumption=new ReturnStudy(options);
      const relative=new Relative(this.lessons,options);
      if(this.resumption)relative.resumption=this.resumption;
      if(relative.returnCounts)this.returnCounts=relative.returnCounts;
      if(relative.vacancyCounts)this.vacancyCounts=relative.vacancyCounts;
      if(relative.motionView)this.motionView=relative.motionView.counts;
      if(relative.movingCounts)this.movingCounts=relative.movingCounts;
      if(relative.motifs)this.motifs=relative.motifs.counts;
      if(relative.activation)this.activationCounts=relative.activation.counts;
      if(relative.queryCounts)this.queryCounts=relative.queryCounts;
      if(relative.routeStudy)this.routeStudy=relative.routeStudy;
      if(relative.circuitStudy)this.circuitStudy=relative.circuitStudy;
      if(relative.activation?.pairs)this.pairStudy=relative.activation.pairs;
      if(relative.activation?.validations)this.conditionChecks=relative.activation.validations;
      if(relative.prefixStudy)this.prefixStudy=relative.prefixStudy;
      if(relative.signalStudy)this.signalStudy=relative.signalStudy;
      if(relative.contingencies)this.contingencies=relative.contingencies;
      this.probes.push(relative,new KeyedMotion(this.lessons,options),
        new Formation(this.lessons,this.distribution,options.preserveConfirmation,this.confirmations,this.resumption),new Reader({...options.glyphStudy,timeTests:options.timeTests,enabled:options.lexicon,checkpointTests:options.checkpointTests,contingent:options.contingent}),new Survival({intervalTests:options.intervalTests,layerCounts:options.layerCounts}));
    }
    if(options.rolePrograms)this.probes.push(this.coupled=new CoupledOperations(this.coupledCounts=coupledCounts(),{
      passive:options.readOnlyRoles,noProbe:options.unaskedRoles,forget:options.forgetRoles,
      defer:options.deferRoles,separate:options.reviseRoles,calibrate:options.reviseRoles,
      rebind:options.reviseRoles,carry:options.keepRoles,compose:options.composeRoles,
      seek:options.seekCondition?'change':undefined,retry:options.retryCondition,
      shareAccess:options.readModel,reconsider:options.stageCondition?'joint':undefined}));
    this.boundary();
  }
  boundary(restoring=false){
    this.resumption?.boundary(restoring);
    this.attendance.pending=undefined;
    this.readings?.boundary();this.nominee=undefined;
    this.occupation.boundary();
    this.sequences?.boundary();
    for(const study of this.probes)study.boundary();
    this.count=0;
    this.verified=undefined;this.progress=undefined;
  }
  // Only a recently tested trajectory can challenge another skill's
  // suggestion to undo. A stale proposal or a partial path is insufficient.
  continuation(menu,left,previous,trial){
    const seen=this.verified;
    if(!seen||!previous||seen.ref!==previous.ref||trial?.ref!==seen.ref||
       this.options.noRecoveryContest||!trial.commands?.length)return;
    const estimate=seen.study.continuation?.(menu);
    if(!estimate?.complete||!(estimate.cost>0&&estimate.cost<=left&&estimate.cost<=1+trial.commands.length))return;
    return {law:seen.law,source:seen.ref,remaining:estimate.cost,next:estimate.next,
      insteadOf:'undo',restorationCost:1+trial.commands.length};
  }
  recovery(b,initial,previous){
    for(const study of this.probes){
      const action=study.recovery?.(b,initial,previous);
      if(action)return action;
    }
  }
  restore(exact=false,host){
    const observations=exact&&host==='reset'?this.probes.flatMap(study=>{
      const snapshot=study.memoryForReset?.();
      return snapshot?[{study,snapshot}]:[];
    }):[];
    const saved=exact&&this.probes.find(study=>study.resume);
    const context=saved?.resume;
    this.boundary(true);
    if(context)saved.restored(context);
    for(const {study,snapshot}of observations)if(study!==saved)study.restoreRecords(snapshot);
  }
  concurrent(s,chosen,realize){
    const current=this.nominee;
    this.nominee=undefined;
    if(current?.s!==s)return;
    return this.readings.prepare(this.intentStudy,current.proposal,chosen,realize);
  }
  offer(s,menu,left,plans,permitted){
    this.nominee=undefined;
    if(left<1||this.options.noPlan)return;
    for(const study of this.probes){
      const input=s.raw??s;
      const test=study===this.coupled&&permitted?
        study.propose(input,menu,left,!coveredByTest(permitted(),menu,left)):
        study.propose(input,menu,left);
      if(!test)continue;
      // The observer retains the proposal made before the action even
      // if it cannot enter the pool of competing plans.
      if(study===this.contactExperiments&&this.admitRoute&&!this.admitRoute(study,menu))continue;
      const {command,proof,utility,terminal}=test,t=command.p&&locus(s,command.p);
      const previous=this.progress;
      const continued=previous?.study===study&&test.suffix===previous.remaining-1&&test.suffix<=left
        ?{ref:previous.ref,remaining:test.suffix}:undefined;
      plans.push({command,terms:t?[t]:[],relation:proof.law,route:[token(command)],utility,continued,
        inference:{...proof,terminal},trialInference:test,study});
      if(this.readings&&study===this.intentStudy){
        const proposal=plans.at(-1);
        this.nominee={s,proposal};
        const support=this.readings.support(study,test);
        if(support){
          proposal.parallelSupport=support;
          proposal.utility+=.35*Math.min(3,Math.log2(1+support));
        }
      }
    }
    const entry=this.sequences?.propose(s,menu,left);
    if(entry){
      const {command,proof}=entry,t=command.p&&locus(s,command.p);
      const utility=2+Math.log2(1+proof.k)+Math.log2(1+proof.guess.length)+
        (proof.prior?proof.verb.advantage:0)+(proof.accepted?1:0);
      plans.push({command,terms:t?[t]:[],relation:'binding',route:[token(command)],utility,
        inference:{...proof,terminal:entry.terminal},trialInference:entry});
    }
    if(menu.includes(6)){
      for(const [i,rule] of [...this.lessons,...(this.local??[])].entries()){
        if(rule.op!=='occupy')continue;
        const trial=this.occupation.offer(s,menu,rule,this.attendance.pending);
        if(!trial)continue;
        const {command,proof}=trial,t=locus(s,command.p);
        const prior=i<this.lessons.length;
        const utility=1+Math.log2(1+proof.examples)+Math.log2(1+proof.instances)+Math.log2(1+this.count);
        plans.push({command,terms:t?[t]:[],relation:'occupation',route:[token(command)],utility,
          inference:{...proof,prior,terminal:trial.terminal},trialInference:trial});
      }
    }
  }
  bind(plan,project,ask,facts){
    const trial=plan.trialInference;
    if(!trial)return;
    if(trial.terminal){
      ask('allObligations',plan.terms[0],true,'another arrangement is required',()=>false);
      facts.at(-1).credit=true;
    }else if(plan.study){
      project('predictedChange',plan.terms[0],true,'the hypothesized relation fails on a new observation',
        n=>plan.study.effect(n.raw??n,trial));
    }else if(trial.proof.law==='binding'){
      project('argumentAccepted',plan.terms[0],true,'the edit is refused or the collection remains unchanged',
        n=>this.sequences.effect(n,trial));
    }else{
      project('retainedPlacement',plan.terms[0],true,'the site rejects or redirects the material',
        n=>this.occupation.effect(trial,n)?.placed);
      project('followingPlacement',null,trial.proof.ready?0:trial.rule.reply,
        'the number of concurrent replies differs',n=>this.occupation.effect(trial,n)?.others);
    }
  }
  observe(p,n,credit,film,left){
    // Use the same inducer locally, including in an empty-bank trial.
    this.attendance.see(p.s,p.c.p,n,credit,p.ref);
    if(credit)this.local=arrangements(this.attendance.samples);
    const trial=p.plan.trialInference;
    if(p.c.d===6)this.reference?.see(p.s.raw??p.s,p.c,
      credit||n&&p.s.rows.some((row,y)=>row.some((v,x)=>v!==n.rows[y]?.[x])));
    const binding=trial?.proof.law==='binding';
    const edited=this.sequences?.observe(p.s,n,p.c,credit,binding,p.ref,left);
    let result;
    this.verified=undefined;this.progress=undefined;
    for(const study of this.probes){
      const chosen=p.plan.study===study;
      const command=study===this.coupled&&p.meaning?{...p.c,d:p.meaning.pressed}:p.c;
      const change=study.observe(p.s.raw??p.s,n?.raw??n,command,credit,chosen?trial:undefined,film);
      if(chosen)result=change;
    }
    if(p.plan.study){
      this.resumption?.observe(trial?.proof?.resumption,result,credit);
      if(!credit&&result?.ok&&!trial?.terminal&&Number.isSafeInteger(trial?.suffix)&&trial.suffix>1)
        this.progress={ref:p.ref,study:p.plan.study,remaining:trial.suffix};
      if(!credit&&result?.ok&&trial?.future&&trial.proof.phase==='projection'&&!trial.terminal)
        this.verified={ref:p.ref,study:p.plan.study,law:trial.proof.law};
      return result;
    }
    if(binding)return edited;
    if(!trial)return;
    const feedback=this.occupation.observe(trial,n,credit,film);
    if(feedback.ok)this.count++;
    return feedback;
  }
}
