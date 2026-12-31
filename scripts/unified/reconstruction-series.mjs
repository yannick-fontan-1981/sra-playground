// Summarize registered public arms without changing the underlying driver.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest,read,save} from './harness.mjs';
import {settings} from './access-baseline.mjs';
import {play} from './continuous-play.mjs';
import {createLearner} from '../../src/gsa/knowledge/atlas/learner.mjs';
import {summarize,verifyComparison} from './project-comparison.mjs';
import {policies} from './project-occasions.mjs';

export const waves={
  replenishment:{
    prior:'U682',reference:'linkedContact',primary:'relayStores',direct:'plainStores',
    general:['linkedContact','deposit','physicalExtent','closedStores','nearbyOnly','unrankedStores','relayStores','plainStores'],
    series:['linkedContact','deposit','physicalExtent','stockAudit','closedStores','nearbyOnly',
      'unrankedStores','relayStores','plainStores','quietStores'],
    checkAllNative:true,paired:['deposit','physicalExtent','closedStores','nearbyOnly','unrankedStores']
  },
  instruments:{
    prior:'U677',reference:'stock',primary:'linkedContact',direct:'rawContact',
    general:['stock','visibleAgain','resituate','watchContact','plainRoute','firstOnly','shortContact',
      'noSupportContact','provisionalOpen','joinedContact','linkedContact','rawContact'],
    series:['stock','visibleAgain','resituate','watchContact','unprotectedContact','unboundContact',
      'singleContact','plainRoute','firstOnly','shortContact','noSupportContact','entryOnly',
      'provisionalOpen','alwaysOpen','joinedContact','linkedContact','rawContact','quietContact'],
    checkAllNative:true,paired:['visibleAgain','resituate','plainRoute','firstOnly','shortContact',
      'noSupportContact','joinedContact']
  },
  anticipation:{
    prior:'U679',reference:'stock',primary:'immediateAnalogy',direct:'plainAnalogy',
    general:['stock','materialShift','aloneAnalogy','watchAnalogy','lateAnalogy','quickAnalogy',
      'priorLaw','combinedAnalogy','immediateAnalogy','plainAnalogy'],
    series:['stock','materialShift','aloneAnalogy','watchAnalogy','lateAnalogy','quickAnalogy',
      'priorLaw','combinedAnalogy','immediateAnalogy','plainAnalogy','quietAnalogy'],
    checkAllNative:true,paired:['materialShift','aloneAnalogy','watchAnalogy','lateAnalogy',
      'quickAnalogy','priorLaw','combinedAnalogy']
  },
  reception:{
    prior:'U677',reference:'stock',primary:'transferable',direct:'plainTransfer',
    general:['stock','receiver','materialShift','readReceipt','withholdOrigin','visibleTone','transferable','plainTransfer'],
    series:['stock','receiver','materialShift','readReceipt','withholdOrigin','visibleTone','weakMark',
      'transferable','plainTransfer','quietTransfer'],
    checkAllNative:true,paired:['receiver','materialShift','readReceipt','withholdOrigin','visibleTone']
  },
  stock:{
    prior:'U674',reference:'relocate',primary:'stock',direct:'stockDirect',
    general:['relocate','removePressure','pricedShift','holdStudy','stock','stockDirect','noThreat','stockSimple'],
    series:['relocate','earlyRoles','removePressure','pricedShift','holdStudy','stock','stockDirect',
      'noThreat','stockSimple','quietStock'],
    checkAllNative:true,paired:['removePressure','pricedShift','holdStudy','noThreat','stockSimple']
  },
  mobility:{
    prior:'U673',reference:'projectedRole',primary:'relocate',direct:'directRelocation',
    general:['projectedRole','handOnly','stageOnly','relocate','directRelocation','omitJoints','trySelection'],
    series:['projectedRole','handOnly','stageOnly','relocate','directRelocation',
      'omitJoints','trySelection','quietRelocation','dropReach',
      'immediateDelivery','lateDelivery','unfilteredDelivery'],
    checkAllNative:true,paired:['handOnly','stageOnly','omitJoints','trySelection']
  },
  casting:{
    prior:'U672',reference:'possibleStudy',primary:'projectedRole',direct:'directRoleFrame',
    general:['possibleStudy','groundOnly','geometryOnly','projectedRole','directRoleFrame'],
    series:['possibleStudy','groundOnly','geometryOnly','projectedRole','directRoleFrame',
      'originalLinks','passiveRole','quietRole','untestedRole'],
    checkAllNative:true,paired:['groundOnly','geometryOnly']
  },
  laboratory:{
    prior:'U670',reference:'regionPlan',primary:'possibleStudy',direct:'directStudy',
    general:['regionPlan','positionStudy','retainedLaws','possibleStudy','directStudy'],
    series:['regionPlan','positionStudy','retainedLaws','possibleStudy','directStudy',
      'exactStudy','entryStudy','quietStudy'],
    checkAllNative:true,paired:['positionStudy','retainedLaws']
  },
  region:{
    prior:'U668',reference:'population',primary:'regionPlan',direct:'directRegion',
    general:['population','deferredSpan','regionOnly','regionPlan','directRegion'],
    series:['population','collectiveSpan','deferredSpan','regionOnly','regionPlan','directRegion',
      'earlyRegion','aloneRegion','exactRegion','freeRegion','observeRegion','quietRegion',
      'upfrontRegion','longWalk'],
    checkAllNative:true,paired:['deferredSpan','regionOnly']
  },
  spans:{
    prior:'U668',reference:'population',primary:'collectiveSpan',direct:'directSpan',
    general:['population','individualSpan','collectiveSpan','directSpan'],
    series:['population','measuredSpan','individualSpan','collectiveSpan',
      'directSpan','usualOrder','quietSpan','dropDemolition'],
    checkAllNative:true,paired:['individualSpan']
  },
  population:{
    prior:'U664',reference:'jointRanking',primary:'population',direct:'directPopulation',
    general:['jointRanking','population','directPopulation'],
    series:['jointRanking','traceOnly','dryPopulation','population','directPopulation',
      'quietPopulation','separateSites','dropComponent','dropShortage'],
    checkAllNative:true,paired:['traceOnly','dryPopulation']
  },
  ranking:{
    prior:'U663',reference:'otherMeans',primary:'jointRanking',direct:'directRanking',
    paired:['thirdDistance','onlyFacts','onlyTime','givenFeatures'],
    special:'means',series:['otherMeans','jointRanking','directRanking','thirdDistance','onlyFacts','onlyTime',
      'oneFact','noDelivery','noInstalled','partitionStocks','firstLaw','firstCost','flatGoal','seenOnly',
      'givenFeatures','blockedAlias','quickRanking']
  },
  means:{
    prior:'U662',reference:'projectedSigns',primary:'otherMeans',direct:'directMeans',
    paired:['alternativeOnly','pricesOnly','measureOnly','earlySupply'],
    special:'means',series:['projectedSigns','otherMeans','directMeans','alternativeOnly','pricesOnly',
      'measureOnly','earlySupply','oldSurface','allOpen','oneTarget','unitCost','quickMeans']
  },
  signs:{
    prior:'U661',reference:'revisedOrder',primary:'projectedSigns',direct:'directSigns',
    paired:['oldFrame','frameOnly','ignoreImage','visibleCore'],
    special:'signs',series:['revisedOrder','projectedSigns','directSigns','oldFrame','frameOnly',
      'ignoreImage','visibleCore','allAssignments','withoutPrediction']
  },
  revision:{
    prior:'U659',reference:'rebound',primary:'revisedOrder',direct:'directOrder',
    paired:['restored','methodOnly','repeatOrder','orderedOnly','formation'],
    special:'revision',series:['rebound','revisedOrder','directOrder','restored','methodOnly',
      'exactly','allColours','formation','orderedOnly','repeatOrder','noIsolation','noApproach','oneGroup']
  },
  control:{
    prior:'U658',reference:'banking',primary:'rebound',direct:'directRebound',
    paired:['reassign','leftAsIs'],
    special:'control',series:['banking','rebound','directRebound','reassign','leftAsIs',
      'unlinkedMarks','noAnalogy']
  },
  consume:{
    prior:'U657',reference:'retained',primary:'banking',direct:'directBanking',
    general:['retained','banking','directBanking','consume'],paired:['consume','saturateOnce'],
    special:'banks',series:['retained','banking','directBanking','consume','anyBank','remainingRoute',
      'saturateOnce','lostMethod','onlyPrices']
  },
  span:{
    prior:'U656',reference:'extent',primary:'retained',direct:'directRetained',
    general:['extent','retained','directRetained','hiddenRange','directHiddenRange'],
    paired:['hiddenRange','firstExtent','smallestExtent'],
    special:'span',series:['extent','retained','directRetained','hiddenRange','directHiddenRange',
      'firstExtent','smallestExtent','noMode','genericTest','dryOnly','noCarry','afterLimit']
  },
  extend:{
    prior:'U655',reference:'actors',primary:'extent',direct:'directExtent',
    general:['actors','extent','directExtent','conjecture','directConjecture'],paired:['conjecture','mute','switchOnly'],
    special:'extent',series:['actors','extent','directExtent','mute','conjecture','directConjecture',
      'switchOnly','switchMute','withhold','smaller','larger','immediateExtent']
  },
  activation:{
    prior:'U654',reference:'warranted',primary:'actors',direct:'directActors',
    special:'activation',series:['warranted','actors','directActors','whole','oneAtOnce','terminal',
      'staged','multiple','geometric','unchanged','assigned','priced','unpriced'],paired:['staged','assigned','priced']
  },
  defect:{
    reuse:['frame','induced'],
    prior:'U653',reference:'induced',primary:'warranted',direct:'directWarranted',
    general:['frame','induced','warranted','directWarranted'],paired:['frame'],
    special:'needs',series:['frame','induced','freeNeed','defect','warranted','directWarranted']
  },
  supply:{
    prior:'U652',reference:'frame',primary:'induced',direct:'directInduced',
    special:'support',series:["frame","noSource","source","induced","directInduced","eager","admissible","proximity","noJoint","noTeam","noSwapMotion","singleSource"]
  }
};

async function actualObservations(w,a,sequence){
  const opt={...settings,composeAccess:true,exportAccess:true,functional:true,
    recoverFunctions:true,publishInquiry:true,groundInquiry:true,...policies[w.primary]};
  const row=await play(a.code,{view:a.view,mode:'solo',factory:()=>createLearner(opt)});
  assert.equal(row.hash,a.hash);
  assert.deepEqual(row.steps,sequence);
  const samples=[];
  let tracking=false;
  for(const [i,d] of row.decisions.entries()){
    const p=d.before.candidate.proof,t=d.replyA;
    if(!p.continuing)tracking=!!(p.project.phases?.ordering||p.project.phases?.reconsideration||p.project.phases?.valuation||
      p.project.phases?.supply?.impasse?.route);
    if(!p.means&&!p.rivals&&!p.world?.surface?.registration&&!tracking&&!t.reinterpretation&&t.prior===t.left&&!t.revision&&!t.revised&&!t.revealed&&!t.scope&&!d.credit&&!t.extent&&!t.blindExtent&&!t.dependencies&&!t.control)continue;
    const prior={state:i?sequence[i-1].after:row.opening,forecast:p.evidence?.alternatives,
      ...(p.means&&{means:p.means}),
      ...(p.rivals&&{rivals:p.rivals}),
      ...(p.world?.surface?.registration&&{registration:p.world.surface.registration}),
      ...(tracking&&{priorPosition:p.evidence?.prior,tracking}),
      ...(p.project.control&&{control:p.project.control}),
      ...(p.project.dependencyTest&&{dependencyTest:p.project.dependencyTest}),
      proposed:d.before.candidate.command,turn:p.at,role:p.role,laws:p.laws,plan:p.project.intent};
    const {calculations,cost,accessReview,...result}=t;
    samples.push({i:i+1,prior,seal:digest(prior),result});
  }
  return {code:a.code,view:a.view,hash:a.hash,proof:row.proof,samples};
}

export async function records(wave,root,set,earlier){
  const w=waves[wave];
  assert(w&&['native','extended',w.special].includes(set));
  const keys=set===w.special||set==='native'&&w.checkAllNative?w.series:w.general??[w.reference,w.primary,w.direct];
  const reused=k=>earlier&&(w.reuse??[w.reference]).includes(k);
  const defs=Object.fromEntries(keys.map(k=>[k,{root:reused(k)?earlier:root}]));
  const report=summarize(wave,set,defs,[w.reference,w.primary,...w.paired??[]]);
  for(const [k,v]of Object.entries(report.sources)){
    const ref=reused(k)?report.sources[w.reference]:report.sources[w.primary];
    assert.equal(v,ref);
  }
  if(set===w.special){
    report.details=[];
    for(const a of report.arms[w.primary].records)
      report.details.push(await actualObservations(w,a,report.sequences[a.hash]));
  }else if(w.prior){
    const before=read('docs/unified/evidence/'+w.prior+(set==='native'?'b':'d')+'-projects.json.gz');
    const reference=before.arms[w.reference].records;
    for(const [i,v] of report.arms[w.reference].records.entries()){
      const old=reference[i];
      assert.deepEqual([v.code,v.view,v.hash,v.opening],[old.code,old.view,old.hash,old.opening]);
    }
  }
  verifyComparison(report);
  return report;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [wave,root,set,output,earlier]=process.argv.slice(2);
  assert(Object.hasOwn(waves,wave)&&output&&!existsSync(output));
  const report=await records(wave,root,set,earlier);
  for(const [k,v]of Object.entries(report.arms))
    console.log(k,v.metrics.won,v.metrics.actions,v.metrics.maxBranches);
  save(output,report);
}
