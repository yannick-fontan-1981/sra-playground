// Extension of the common autonomous emitter, fed only the public screen,
// menu and remaining gestures. No contact or goal is nominated by a host.
import {compound} from './compound-marks.mjs';
import {noteActivation} from './contact-status.mjs';
import {induction} from './service-history.mjs';
import {availableMotion} from './motion-message.mjs';
import {record} from '../atlas/catalogue.mjs';
import {combine} from './constraint-inquiry.mjs';
import {surfaceMeasures} from './reachable.mjs';
import {interference} from './access-cuts.mjs';
import {geometry,key} from './surface-facts.mjs';
import {alternatives,distinguish} from './material-reading.mjs';
import {inspectWindow} from './evidence-window.mjs';
import {inspectSupport} from './covered-support.mjs';
import {supportHistory} from './support-history.mjs';
import {capabilities} from './capability-recall.mjs';
import {realize} from './surface-program.mjs';
import {resemblance,forecastMembership,readMembership} from './membership-evidence.mjs';
import {considerPopulation} from './membership-projects.mjs';
import {contacts,experimentalAccess} from './contact-diagnostic.mjs';

function mark(x){
  const {pool,state}=x.report;
  x.encountered??=new Set();
  for(const p of pool.conditions.flatMap(c=>c.plates))
    if(state.agents.includes(p)||state.crates.includes(p)||state.mirrors.includes(p)||
      state.threats.includes(p)||state.covered?.includes(p))x.encountered.add(p);
  pool.encountered=[...x.encountered].sort((a,b)=>a-b);
}

export const createInquiry=settings=>withEvidence(settings);
export function withEvidence({surface={},...settings}={},additional){
  record(surface,[],['disabled','passive','noSampling','pooled','depleted','unbound',
    'withoutForecast','noExchange','noContinuation','noSupport','single','noRight',
    'watch','lateOnly','noReturn','continuous','parallel','noJoint','withhold','retain','forget','withoutUse','twice','rotate','distinct',
    'split','inverted','jointEstimate','noProvision','abandonEarlier','payOnly','risk','services','temporary',
    'mixActors','withoutCut','observeOnly','defer','materials','refuseReading',
    'substrates','refuseMaterial','corroborate','localOnly','interim','refuseInterim','transport','arrays','fixedOptics',
    'ignoreCrossing','separateControl','atOnce','observeTransport','oldTariff','covers','noCarry',
    'supplyAccess','ignoreLoad','ignoreStance','simpleApproach',
    'provision','broadStock','permanentLoad','noRenewal','noReservation','noOutlook',
    'reverseNeeds','omitSide','omitSupport','omitArrival','independentStores',
    'jointSupply','firstMatch','sharedMarks','lendHolders','omitEntry','noDryAssignment','omitTurns',
    'learnOrder','forcedOrder','observeOrder','exactGeometry','flatStudy','forgetStudy',
    'onlyCargo','priorEvidence','ignorePayment','ignorePassage','plainOrder',
    'checkMissing','reconsider','preferSample','observeMissing',
    'activateCuts','noMilestone','omitOccupancy','omitApproach','transientHolders','earlyMilestone',
    'remote','ignoreBank','ignoreColumn','ignoreRun','ignoreReuse','plainCause',
    'compound','noBinding','observeCompound',
    'indirect','afterOrdinary','noPreparation','noDiscovery','withoutSwitch','withoutTrain',
    'withoutCause','withoutAssembly','traceOnly',
    'marginal','uncut','localGate','omitMarginal',
    'membership','withoutAlias','aliasOnly','keepClaimants','withoutRebinding',
    'noReclassification','singleControl','flatControl','concurrentControl',
    'probePotential','observePotential','partialPotential','methods','givenLink','givenOrder','detachLink','hideStock','hideDoubt','hideRoles','hideTime',
    'systematic','unprotected','cheapProof','reverseProviders','matchTypesOnly',
    'prepareInput','flatService','sumService','withoutInputLink','immediateOnly','retainInput','certainOnly','serialService','freeAssignment',
    'discriminate','unlinkContact','ignoreResources','broadContrast','openContrast','myopic','ignoreReduction','observeContrast']);
  if(Object.values(surface).some(v=>typeof v!=='boolean')||surface.pooled&&surface.depleted)
    throw Error('Unknown mobility control');
  if(surface.methods&&surface.prepareInput)throw Error('Choose a single composition source');
  if(surface.disabled)return combine(settings,undefined,additional);
  // Optional constructor of a price for unresolved obligations. No
  // preference, control, selected destination or route crosses this seam.
  const controls=Object.freeze({...surface,direct:!!settings.direct,
    ...settings.registration?.guard&&{guard:settings.registration.guard},
    ...settings.registration?.composition&&{composition:settings.registration.composition,
      deferBinding:settings.registration.deferBinding},
    ...settings.registration?.obligations&&{obligations:settings.registration.obligations}});
  const experience=controls.learnOrder?induction(controls):undefined;
  const memory=controls.retain?capabilities(controls,settings.registration?.recover):undefined;
  function assess(x,cost){
    const r=x.report;
    if(controls.discriminate)contacts(r,cost);
    if(controls.activateCuts)noteActivation(x,r);
    if(controls.risk&&r.state.threats.length&&r.pool.conditions.some(c=>c.gates.length&&
      c.plates.some(p=>!r.pool.encountered.includes(p)))){
      const stamp=JSON.stringify([r.pool.w,r.places.length,r.state.threats,r.pool.walls,r.marks]);
      if(!cost.assess(0,r.pool.walls.length+r.state.threats.length+3*(r.state.agents.length+r.marks.length)))return;
      if(x.interruption?.stamp!==stamp&&cost.assess(0,r.places.length*12)){
        const blocked=interference(geometry(r),r.state,r.marks.map(t=>t.site));
        x.interruption={stamp,blocked};
      }
      if(x.interruption?.stamp===stamp&&x.interruption.blocked(r.state.agents))r.pool.interference=true;
    }
  }
  const surfaces=controls.substrates?supportHistory(controls):undefined;
  let current,applied,assignment;
  const model=combine(settings,{
    measure(v,menu,cost,lack){
      surfaceMeasures.measure(v,menu,cost,lack);
      const x=v.available.get('mobility');
      current=x;
      if(x?.report?.pool){
        if(controls.compound)compound(x,menu,cost,controls);
        if(controls.membership)resemblance(x,menu,cost,controls);
        surfaces?.apply(x,cost);
        // Corrections of apparent membership precede all witnesses
        // derived from the corrected roster and its possible contacts.
        if(settings.registration?.membership)
          x.distinction=settings.registration.membership(x,menu,cost);
        mark(x);
        assess(x,cost);
        memory?.before(x,cost);
        experience?.begin(x,cost);
      }
    },
    forecast(x,scene,command,cost){
      if(controls.membership&&x.report.appearance){
        const recipient=forecastMembership(x,command,cost,controls);
        if(recipient)return recipient;
      }
      const prediction=surfaceMeasures.forecast(x,scene,command,cost);
      if(prediction&&controls.materials)alternatives(x.m.g,prediction.view,cost);
      if(prediction?.view.ways.length>1)prediction.test=true;
      return prediction;
    },
    inspect(x,before,after,ticket,cost,ordinary,menu){
      if(ticket.view.change==='control-recipient'){
        const t=readMembership(x,before,after,ticket,cost,menu,controls);
        settings.registration?.reclassify?.(x,t,after,menu,cost);
        if(!t.stop){mark(x);assess(x,cost)}
        return t;
      }
      let reading;
      const examine=(v,r,c)=>{
        if(controls.materials)reading=distinguish(v.m.g,r,ticket.view,c,controls);
        if(controls.watch)return inspectWindow(v,r,c,controls);
      };
      const t=surfaceMeasures.inspect(x,before,after,ticket,cost,examine,
        controls.covers?((...args)=>inspectSupport(...args,controls)):undefined);
      if(reading)t.reading=reading;
      if(!t.stop&&x.report){mark(x);assess(x,cost)}
      if(t.actual)t.outcome=key(t.actual);
      if(controls.discriminate&&t.left!=null)t.reduced=t.left<t.prior;
      if(!t.obscured?.some(q=>q.used))surfaces?.observe(x,ticket,t,cost);
      memory?.after(x,ticket,t,cost);
      experience?.observe(x,before,after,ticket,t,cost);
      return t;
    },
    project(items,context){
      if(controls.passive)return {offers:[],lack:'measurement-only'};
      const config=experience?.preferred()?{...controls,decomposeFirst:true}:controls;
      const produce=controls.discriminate?(rs,c,o)=>experimentalAccess(rs,c,o,realize):realize;
      const r=controls.membership?considerPopulation(items,context,config,produce):produce(items,context,config);
      if(current?.compound&&current.m.version===0)r.attempts[0].compound=current.compound;
      if(controls.noRight)for(const p of r.offers)p.measureOnly=true;
      return r;
    }
  },additional);
  if(!memory&&!surfaces&&!experience)return model;
  return Object.freeze({...model,
    consider(input){
      const response=model.consider(input);
      experience?.choice(response?.proof);
      applied=current?.focus;
      assignment=current?.m.version===0?current?.material:undefined;
      return response;
    },
    commit(input){
      const transfer=model.commit(input);
      experience?.commit(transfer.aligned);
      return transfer;
    },
    receive(out){
      const feedback=model.receive(out);
      experience?.feedback(feedback);
      if(out.credit){memory?.credit();surfaces?.credit()}
      return feedback;
    },
    boundary(change){
      model.boundary(change);
      memory?.boundary();surfaces?.boundary();experience?.boundary();
      current=applied=assignment=undefined;
    },
    transferable(){
      const trace=model.trace();
      if(!trace?.proof.lack||trace.proof.command||trace.applied||trace.review)return;
      return availableMotion(current,applied);
    },
    trace(){
      const observation=model.trace(),study=experience?.receipt();
      return observation&&(applied||assignment||study)?{...observation,...study&&{study},
        ...applied&&{recall:structuredClone(applied)},
        ...assignment&&{material:structuredClone(assignment)}}:observation;
    }
  });
}
