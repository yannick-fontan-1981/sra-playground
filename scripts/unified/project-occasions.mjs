// Examiner only. Plans, review and actual results live in separate
// records. The learner never receives the name of a case or its view.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {digest,sum,read,save,game,baseline} from './harness.mjs';
import {commonPlaces,settings} from './access-baseline.mjs';
import {play,firstChange} from './continuous-play.mjs';
import {variants} from './role-formation.mjs';
import {createLearner} from '../../src/gsa/knowledge/atlas/learner.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';

export const views=['native','palette','mirror','vertical','halfturn','transpose','clockwise',
  'counterclockwise','anti','combined','shift'];
const base={...settings,composeAccess:true,exportAccess:true,functional:true,
  recoverFunctions:true,publishInquiry:true,groundInquiry:true};
const passive={...variants.selective,recordPremises:true};
const protect={...passive,reviewProject:true};
const deliberation={...protect,combineQuestions:true,reopenQuestion:true,confirmedDynamics:true};
const act={...deliberation,effectAccess:true};
const joint={...act,jointReads:true};
const frame={...joint,axisBands:true,reverseContact:true};
const source={...frame,recruit:false,deriveSources:true};
const induced={...source,supports:false,inferNeed:true};
const defect={...induced,fromDefect:true};
const warranted={...defect,warrant:true};
const supply={...warranted,supplyAccess:true,allocationFree:true};
const staged={...supply,supplyStage:true};
const terminal={...staged,finishSupply:true};
const actors={...terminal,reviseSupply:true};
const assigned={...actors,allocationFree:false};
const extent={...actors,reviseScope:true};
const mute={...extent,maskExtent:true};
const conjecture={...mute,guessExtent:true};
const structural={...extent,spanInquiry:true,carrySupply:true,frontierScope:true};
const retained={...structural,poolExtent:true};
const hiddenRange={...retained,maskExtent:true,guessExtent:true};
const consume={...retained,bridgeNeed:true};
const banking={...consume,priceBank:true};
const reassign={...banking,reviseControl:true,unclaimedControl:true};
const rebound={...reassign,reviewGates:true};
const restored={...rebound,repairSurface:true};
const revisedOrder={...restored,reorderProject:true};
const projectedSigns={...revisedOrder,testProjection:true,reviseFrame:true};
const otherMeans={...projectedSigns,reviewReach:true,priceRealized:true};
const jointRanking={...otherMeans,reviewOrdering:true,mixStocks:true,commonEffect:true};
const population={...jointRanking,reconsiderPopulation:true,traceProjections:true};
const measuredSpan={...population,repriceAccess:true};
const collectiveSpan={...measuredSpan,serveDefect:true};
const deferredSpan={...measuredSpan,deferDefect:true};
const upfrontRegion={...deferredSpan,extendArrival:true};
const regionPlan={...upfrontRegion,afterExhaustion:true};
const positionStudy={...regionPlan,positionStudy:true};
const possibleStudy={...positionStudy,retainLaws:true};
const projectedRole={...possibleStudy,distinguishSource:true};
const relocate={...projectedRole,mobileSupport:true};
const stock={...relocate,priceStock:true};
const receiver={...stock,studyReception:true};
const transferable={...receiver,traceConversion:true};
const immediateAnalogy={...stock,traceConversion:true,seekEarlier:true};
const resituate={...stock,realign:true};
const linkedContact={...resituate,reviewOcclusion:true};
const deposit={...linkedContact,replenish:true};
const physicalExtent={...linkedContact,testContactExtent:true};
const relayStores={...deposit,testContactExtent:true};
export const policies={
  deposit,physicalExtent,relayStores,plainStores:{...relayStores,direct:true},
  stockAudit:{...relayStores,observeInvestment:true},
  closedStores:{...relayStores,fixedStock:true},
  nearbyOnly:{...relayStores,localDeposit:true},
  unrankedStores:{...relayStores,unpricedDeposit:true},
  quietStores:{...relayStores,traceProjections:false},
  resituate,visibleAgain:{...stock,reviewOcclusion:true},
  linkedContact,rawContact:{...linkedContact,direct:true},
  watchContact:{...linkedContact,auditRoles:true},
  unprotectedContact:{...linkedContact,spendReserved:true},
  unboundContact:{...linkedContact,allowUnbound:true},
  singleContact:{...linkedContact,singlePartner:true},
  plainRoute:{...linkedContact,basicOrder:true},firstOnly:{...linkedContact,omitAssignment:true},
  shortContact:{...linkedContact,nearOnly:true},noSupportContact:{...linkedContact,skipSupport:true},
  entryOnly:{...linkedContact,pointsOnly:true},
  provisionalOpen:{...linkedContact,forecastOnly:true},alwaysOpen:{...linkedContact,continuousRead:true},
  joinedContact:{...transferable,realign:true,reviewOcclusion:true},
  quietContact:{...linkedContact,traceProjections:false},
  immediateAnalogy,plainAnalogy:{...immediateAnalogy,direct:true},
  aloneAnalogy:{...stock,seekEarlier:true},watchAnalogy:{...immediateAnalogy,auditEarlier:true},
  lateAnalogy:{...immediateAnalogy,untimed:true},quickAnalogy:{...immediateAnalogy,durationFirst:true},
  priorLaw:{...immediateAnalogy,sameLawFirst:true},combinedAnalogy:{...transferable,seekEarlier:true},
  quietAnalogy:{...immediateAnalogy,traceProjections:false},
  transferable,plainTransfer:{...transferable,direct:true},
  receiver,materialShift:{...stock,traceConversion:true},
  readReceipt:{...transferable,observeOrigins:true},
  withholdOrigin:{...transferable,noMaterialPremise:true},
  visibleTone:{...stock,preferSupport:true},
  weakMark:{...stock,relaxMark:true},quietTransfer:{...transferable,traceProjections:false},
  stock,stockDirect:{...stock,direct:true},
  noThreat:{...stock,withdraw:['reasoning.planning.threats']},
  stockSimple:{...stock,uncostedReuse:true},
  earlyRoles:{...relocate,priceMembership:true},removePressure:{...relocate,priceRevision:false},
  pricedShift:{...stock,priceAnyShift:true},holdStudy:{...stock,auditStock:true},
  quietStock:{...stock,traceProjections:false},
  relocate,directRelocation:{...relocate,direct:true},
  handOnly:{...relocate,noRelocation:true},stageOnly:{...relocate,noScopeSearch:true},
  omitJoints:{...relocate,withoutJoints:true},trySelection:{...relocate,switchOnly:true},
  quietRelocation:{...relocate,traceProjections:false},
  immediateDelivery:{...relocate,alwaysReprice:true},
  lateDelivery:{...relocate,postponePricing:true},
  unfilteredDelivery:{...relocate,priceAllMobility:true,alwaysReprice:true},
  dropReach:{...relocate,withholdOperation:true},
  projectedRole,directRoleFrame:{...projectedRole,direct:true},
  groundOnly:{...projectedRole,dropGeometry:true},
  geometryOnly:{...projectedRole,dropFooting:true},
  originalLinks:{...projectedRole,holdContext:true},
  passiveRole:{...projectedRole,observeCasting:true},
  quietRole:{...projectedRole,traceProjections:false},
  untestedRole:{...projectedRole,noSignTest:true},
  positionStudy,possibleStudy,directStudy:{...possibleStudy,direct:true},
  retainedLaws:{...regionPlan,retainLaws:true},
  exactStudy:{...possibleStudy,requireExact:true},
  entryStudy:{...possibleStudy,unattended:true},
  quietStudy:{...possibleStudy,traceProjections:false},
  upfrontRegion,longWalk:{...upfrontRegion,longProjection:true},
  deferredSpan,regionPlan,directRegion:{...regionPlan,direct:true},
  regionOnly:{...population,extendArrival:true,afterExhaustion:true},
  earlyRegion:{...collectiveSpan,extendArrival:true,afterExhaustion:true},
  aloneRegion:{...regionPlan,personalPrices:true},
  exactRegion:{...regionPlan,pointsOnly:true},
  freeRegion:{...regionPlan,noHolders:true},
  observeRegion:{...regionPlan,observePassage:true},
  quietRegion:{...regionPlan,traceProjections:false},
  measuredSpan,collectiveSpan,directSpan:{...collectiveSpan,direct:true},
  individualSpan:{...collectiveSpan,personalPrices:true},
  usualOrder:{...measuredSpan,retainDefect:true},
  quietSpan:{...collectiveSpan,traceProjections:false},
  dropDemolition:{...collectiveSpan,withdraw:['reasoning.navigation.demolish']},
  population,directPopulation:{...population,direct:true},
  traceOnly:{...jointRanking,traceProjections:true},
  separateSites:{...population,individualOnly:true},
  dryPopulation:{...population,observePopulation:true},
  dropComponent:{...population,withdraw:['world.network.component']},
  dropShortage:{...population,withdraw:['reasoning.constraints.hall']},
  quietPopulation:{...population,traceProjections:false},
  jointRanking,directRanking:{...jointRanking,direct:true},
  thirdDistance:{...jointRanking,commonEffect:false,sameDistance:true},
  onlyFacts:{...jointRanking,commonEffect:false},onlyTime:{...jointRanking,sameDistance:true},
  oneFact:{...jointRanking,singleFacts:true},noDelivery:{...jointRanking,noOutlets:true},
  noInstalled:{...jointRanking,noInstallation:true},partitionStocks:{...jointRanking,mixStocks:false},
  firstLaw:{...jointRanking,keepLaw:true},firstCost:{...jointRanking,keepScore:true},
  flatGoal:{...jointRanking,noDirection:true},seenOnly:{...jointRanking,justMonitor:true},
  givenFeatures:{...jointRanking,fixedFeatures:true},
  blockedAlias:{...jointRanking,withdraw:['mobilization.relevance.ambiguity']},
  quickRanking:{...jointRanking,preferSupport:true},
  otherMeans,directMeans:{...otherMeans,direct:true},
  alternativeOnly:{...otherMeans,priceRealized:false},pricesOnly:{...otherMeans,reviewReach:false},
  measureOnly:{...otherMeans,observeReach:true},earlySupply:{...otherMeans,alwaysSubstitute:true},
  oldSurface:{...otherMeans,staleSupport:true},allOpen:{...otherMeans,freeAccess:true},
  oneTarget:{...otherMeans,repeatTarget:true},unitCost:{...otherMeans,unweighted:true},
  quickMeans:{...otherMeans,preferSupport:true},
  projectedSigns,directSigns:{...projectedSigns,direct:true},
  oldFrame:{...projectedSigns,reviseFrame:false},frameOnly:{...revisedOrder,reviseFrame:true},
  ignoreImage:{...projectedSigns,ignoreEvidence:true},visibleCore:{...projectedSigns,preferSupport:true},
  allAssignments:{...projectedSigns,anyAssignment:true},withoutPrediction:{...projectedSigns,relaxMark:true},
  restored,revisedOrder,directOrder:{...revisedOrder,direct:true},methodOnly:{...rebound,reorderProject:true},
  exactly:{...revisedOrder,strictBinding:true},allColours:{...revisedOrder,enumerateBindings:true},
  formation:{...revisedOrder,previousOrder:true},orderedOnly:{...revisedOrder,originalQueue:true},
  repeatOrder:{...revisedOrder,previousOrder:true,originalQueue:true},
  noIsolation:{...revisedOrder,ignoreIsolation:true},noApproach:{...revisedOrder,ignoreApproach:true},
  oneGroup:{...revisedOrder,singleGroup:true},
  rebound,directRebound:{...rebound,direct:true},reassign,
  unlinkedMarks:{...rebound,unclaimedControl:false},
  leftAsIs:{...banking,reviewGates:true},
  noAnalogy:{...rebound,withdraw:['reasoning.analogy.agreement']},
  consume,banking,directBanking:{...banking,direct:true},
  anyBank:{...banking,anyBank:true},remainingRoute:{...banking,fullBank:true},
  lostMethod:{...consume,forgetBank:true},onlyPrices:{...banking,localBank:true},
  saturateOnce:{...banking,forgetBank:true},
  retained,directRetained:{...retained,direct:true},
  hiddenRange,directHiddenRange:{...hiddenRange,direct:true},
  firstExtent:{...hiddenRange,poolExtent:false},
  smallestExtent:{...hiddenRange,poolExtent:false,minimumExtent:true},
  noMode:{...hiddenRange,withdraw:['reasoning.induction.mode']},
  genericTest:{...retained,tryUnseen:true},
  dryOnly:{...retained,spanInquiry:false},
  noCarry:{...retained,carrySupply:false},
  afterLimit:{...retained,frontierScope:false},
  extent,directExtent:{...extent,direct:true},
  switchOnly:{...extent,tryUnseen:true},switchMute:{...mute,tryUnseen:true},mute,
  withhold:{...extent,rejectExtent:true},
  conjecture,directConjecture:{...conjecture,direct:true},
  smaller:{...conjecture,underReach:true},larger:{...conjecture,overReach:true},
  immediateExtent:{...extent,reviseSupply:false},
  actors,directActors:{...actors,direct:true},terminal,staged,assigned,
  multiple:{...terminal,coupledSupply:true},
  unpriced:{...assigned,priceSupply:true,withdraw:['reasoning.constraints.matchingCosts']},
  priced:{...assigned,priceSupply:true},
  whole:{...actors,supplyStage:false,finishSupply:false},
  oneAtOnce:{...actors,finishSupply:false},
  geometric:{...actors,plainSupply:true},
  unchanged:{...actors,permanent:true},
  warranted,directWarranted:{...warranted,direct:true},
  defect,directDefect:{...defect,direct:true},freeNeed:{...induced,unlinked:true},
  T0:{},T1:variants.selective,T2:passive,T3:protect,T4:act,T5:{...act,direct:true},
  noTransfer:deliberation,noBundle:{...act,combineQuestions:false},
  noSchedule:{...act,forgetSchedule:true},noRecovery:{...act,reopenQuestion:false},
  U647:variants.effects,U648:variants.deferred,
  induced,directInduced:{...induced,direct:true},eager:{...induced,eagerSources:true},
  noTeam:{...induced,withdraw:['reasoning.factor.join']},
  noJoint:{...induced,withdraw:['reasoning.constraints.hitting']},
  source,directSource:{...source,direct:true},noSource:{...frame,recruit:false},
  singleSource:{...induced,oneCapability:true},admissible:{...induced,unspecified:true},
  proximity:{...induced,swapPriority:true},noSwapMotion:{...induced,noExchangeMotion:true},
  retry:{...joint,axisBands:true,swapAfterFailure:true},
  longer:{...joint,axisBands:true,extendFailure:true},
  framedFlat:{...frame,globalOnly:true,functional:false,recoverFunctions:false,sustained:true},
  frame,directFrame:{...frame,direct:true},axis:{...joint,axisBands:true},
  reverse:{...joint,reverseContact:true},local:{...frame,localContact:true},
  permissive:{...frame,freeSupport:true},noStripes:{...frame,noBands:true},
  joint,directJoint:{...joint,direct:true},alone:{...joint,singleReading:true},
  noPosition:{...joint,noPosition:true},noTrace:{...joint,noDisplaced:true},
  noProvision:{...joint,detach:['samePlacement']},
  noOperation:{...joint,withdraw:['reasoning.constraints.hitting']}
};
const focus=['SS08','SS10'];
const bare=({prepared,...p})=>p;
const metric=(a,p)=>a.length?a[Math.max(0,Math.ceil(p*a.length)-1)]:null;
export function distribution(a){
  const ordered=a.toSorted((x,y)=>x-y);
  return {n:a.length,total:sum(a),median:metric(ordered,.5),p95:metric(ordered,.95),max:ordered.at(-1)??null};
}
const clockNames=['sensors','projection','consultation','search','arbitration','description','total','other'];
function countResources(measurements,decisions,reason){
  const clocks=Object.fromEntries(clockNames.map(n=>[n,[]]));
  const used=Object.fromEntries(Object.keys(initialEffort()).map(k=>[k,0]));
  let left=initialEffort(),branches=0,peaks=0;
  const failures=new Set(),stints=[];
  const costs=[];
  for(const [i,d] of measurements.entries()){
    if(i>0&&decisions[i-1].credit)left=initialEffort();
    assert(d.branches>=0&&d.branches<=32);
    branches=Math.max(branches,d.branches);
    peaks+=Number(d.branches===32);
    for(const name of clockNames){
      const k=name==='other'?Math.max(0,d.total-d.sensors-d.search):d[name]??0;
      assert(Number.isFinite(k)&&k>=0);
      clocks[name].push(k);
    }
    for(const name of Object.keys(used)){
      const n=left[name]-d.effort[name];
      assert(Number.isSafeInteger(n)&&n>=0&&d.effort[name]>=0,name);
      used[name]+=n;
      if(d.effort[name]===0)failures.add(name);
    }
    costs.push([d.branches,d.effort]);
    left=d.effort;
    if(decisions[i]?.credit||i===measurements.length-1){
      stints.push([...failures]);
      failures.clear();
    }
  }
  return {used,branches,peaks,logical:digest(costs),stints,clocks,
    exhaustedAtStop:['search-limit','unfunded'].includes(reason)};
}
function diagnostic(p){
  const s=p?.project;
  return p?.extent||s?.phases?.resources||p?.comparison||p?.casting||p?.sign||s?.phases?.ordering||s?.phases?.enableMeasurement||p?.retention||p?.price||p?.population||p?.means||s?.phases?.valuation||p?.rivals||p?.at===0&&(p.world?.surface?.registration||p.world?.surface?.distinction)||
    s?.role||s?.control||s?.dependencyTest||p?.response||p?.prepared?.windows?.length||s?.pressure||
    s?.phases?.reconsideration||s?.phases?.effect||s?.phases?.supply||p?.generated||p?.world?.orientation||!p?.continuing&&s?.enlisted;
}
// Decode only already planned gestures. For a selection the address
// depends on the simulated identity's position before that gesture.
// No subsequent frame or actual command enters this record.
export function forecastDelivery(p){
  if(p.project?.phases?.valuation?.kind!=='change-support-location')return;
  const {ops,centers}=p.trajectory??{};
  const {scope,prior}=p.evidence??{};
  if(!ops?.length||ops.length!==scope?.states?.length)return;
  return ops.map((op,i)=>{
    const before=i?scope.states[i-1]:prior,after=scope.states[i];
    const target=op<0?centers[before.agents[-1-op]]:null;
    const command=op<0?{d:6,p:target}:{d:op};
    return {command,agents:after.agents,bridges:after.bridges,crates:after.crates};
  });
}
function beforeRecord(p,b){
  return {proposed:b.candidate.command,selected:b.selected,issued:b.q?.command,remaining:p.remaining,
    effort:p.effort,goal:p.goals,gap:p.gap,position:p.evidence?.prior,
    ...(p.means&&{means:p.means}),
    ...(p.population&&{population:p.population}),
    ...(p.price&&{price:p.price}),
    ...(p.retention&&{retention:p.retention}),
    ...(p.commitment&&{commitment:p.commitment}),
    ...(p.project?.phases?.valuation?.kind==='change-support-location'&&{delivery:forecastDelivery(p)}),
    ...(p.casting&&{casting:p.casting}),
    ...(p.extent&&{contactExtent:p.extent}),
    ...(p.sign&&{sign:p.sign}),
    ...(p.rivals&&{rivals:p.rivals}),
    ...(p.comparison&&{comparison:p.comparison}),
    ...((p.world?.surface?.registration||p.world?.surface?.distinction)&&{surface:p.world.surface}),
    project:p.project,prepared:p.prepared,response:p.response,generated:p.generated,
    ...(p.world?.orientation&&{orientation:p.world.orientation,signs:p.world.signs,preferred:p.preferred}),
    live:p.laws,source:p.source,recourse:p.trajectory?.ops,
    forecast:p.evidence?.alternatives,questions:p.calculations?.map(({source,term,status,used})=>
      ({source,term,status,used}))};
}
function compact(row,r){
  const {code,view,steps,decisions,hash,won,finished,cost,stopped,cpuUs,elapsedMs,proof,opening,seed}=row;
  const review=[],tokens=[],traces=[],roles=new Set();
  let epoch=0;
  for(const [i,d]of decisions.entries()){
    const b=d.before,p=b.candidate.proof,t=d.replyA;
    const before=i?steps[i-1].after:opening;
    tokens.push(digest([{...b,candidate:{...b.candidate,proof:bare(p)}},t]));
    for(const q of [...p.calculations??[],...t.calculations??[]])
      for(const k of q.used??[])roles.add(k);
    const diagnosticEvent=diagnostic(p)||p.commitment||t.receivers||t.reinterpretation||t.control||t.dependencies||t.observation||t.revision||t.revised||t.extent||t.blindExtent;
    if(diagnosticEvent){
      const prior=beforeRecord(p,b);
      const {calculations,cost:accounted,accessReview,...receipt}=t;
      traces.push({i:i+1,episode:epoch,id:before,prior,seal:digest(prior),
        after:{action:steps[i],credit:d.credit,receipt}});
    }
    review.push([before,p.project.intent,p.project.length,p.project.role?.site,p.continuing,
      t.status,t.prior,t.left,!!t.aligned,!!t.explained,!!d.credit]);
    if(d.credit)epoch++;
  }
  assert.equal(proof.hash,hash);
  assert.equal(proof.count,steps.length);
  assert.equal(won,epoch);
  const effort=countResources(r.diagnostics,decisions,r.reason);
  return {code,view,seed,opening,hash,won,finished,cost,stopped,cpuUs,elapsedMs,proof,
    heap:process.memoryUsage().heapUsed,peakKiB:process.resourceUsage().maxRSS,
    ...(r.orientation&&{lastOrientation:r.orientation}),
    ...(r.effects?.some(x=>x.bank)&&{banks:r.effects.filter(x=>x.bank)}),
    ...(r.effects?.some(x=>x.cuts)&&{cuts:r.effects.filter(x=>x.cuts).map(x=>{
      const {at,observation,status,cuts,cost,changes,roles,supply,impasse,alias}=x;
      return {at,observation,status,cuts,cost,changes,roles,impasse,...(alias&&{alias}),price:supply?.cover?.price};
    })}),
    remaining:r.budget,counts:effort,stop:r.reason,terms:[...roles].sort(),
    choices:digest(tokens),review:digest(review),traces,steps};
}

// Pure examiner-side remapping. Preserve the occasions including abstentions.
// The learner never reads the dictionary or the file containing it.
export function packRequests(requests){
  const ids=new Map(),definitions=[],calls=[];
  for(const {order,...item}of requests){
    const entry=JSON.stringify(item);
    if(!ids.has(entry)){ids.set(entry,ids.size);definitions.push(JSON.parse(entry))}
    calls.push([order,ids.get(entry)]);
  }
  return {definitions,calls};
}

export async function examine(code,key,view='native'){
  assert(commonPlaces.includes(code)&&Object.hasOwn(policies,key)&&views.includes(view));
  let reader;
  const options={...base,...policies[key]};
  const row=await play(code,{mode:'solo',view,factory:()=>reader=createLearner(options)});
  const report=reader.report(),data=compact(row,report);
  if(report.requests)data.audit=packRequests(report.requests);
  if(report.projections)data.projections=report.projections;
  const config={key,optionsHash:digest(options),allowed:game.get(code).budgets,
    seed:baseline.find(x=>x.code===code).seed};
  assert.equal(data.seed,config.seed);
  for(const [i,n] of data.cost.entries())assert(n<=config.allowed[i]);
  return {...data,config};
}

function runCase(code,key,view,output,runner){
  assert(!existsSync(output));
  execFileSync(process.execPath,['--max-old-space-size=2048',runner,
    'once',code,key,view,output],{timeout:600000,stdio:['ignore','pipe','inherit']});
}
export function catalog(set) {
  if(set==='means')return ['SS06','SS10','SS18'].flatMap(code=>views.map(view=>({code,view})));
  if(set==='signs')return ['SS06','SS08','SS10'].flatMap(code=>views.map(view=>({code,view})));
  if(set==='revision')return ['SS03','SS06','SS08'].flatMap(code=>views.map(view=>({code,view})));
  if(set==='control')return ['SS08','SS09','SS10'].flatMap(code=>views.map(view=>({code,view})));
  if(set==='banks')return ['SS06','SS07','SS10'].flatMap(code=>views.map(view=>({code,view})));
  if(set==='span')return ['SS09','SS10','SS18'].flatMap(code=>views.map(view=>({code,view})));
  if(set==='extent')return ['SS09','SS10','SS18'].flatMap(code=>views.map(view=>({code,view})));
  if(set==='activation')return ['SS03','SS04','SS09','SS10','SS18'].flatMap(code=>views.map(view=>({code,view})));
  if(set==='needs')return ['SS04','SS07','SS09','SS10'].flatMap(code=>views.map(view=>({code,view})));
  if(set==='support')return views.map(view=>({code:'SS07',view}));
  if(set==='diagrams')return views.map(view=>({code:'DIM6',view}));
  assert(['pair','native','views','rest','extended'].includes(set));
  const codes=['pair','views'].includes(set)?focus:
    set==='rest'?commonPlaces.filter(x=>!focus.includes(x)):commonPlaces;
  const projected=['views','extended'].includes(set)?views.slice(1):['native'];
  return codes.flatMap(code=>projected.map(view=>({code,view})));
}
export const sourceRevision=()=>execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();

export function sweep(root,set,arms,part=0,total=1,runner=fileURLToPath(import.meta.url)){
  const cases=catalog(set);
  assert(Number.isInteger(total)&&total>0&&Number.isInteger(part)&&part>=0&&part<total);
  const source=sourceRevision();
  for(const key of arms){
    assert(Object.hasOwn(policies,key));
    const indices=cases.map((_,i)=>i).filter(i=>i%total===part);
    for(const i of indices){
      const {code,view}=cases[i];
      const target=join(root,key,code+'-'+view+'.json.gz');
      if(!existsSync(target))runCase(code,key,view,target,runner);
      const t=read(target);
      assert.equal(t.source,source);
      assert.equal(t.code,code);
      assert.equal(t.view,view);
      assert.equal(t.config.key,key);
      assert.equal(t.config.optionsHash,digest({...base,...policies[key]}));
      console.log(key,code,view,t.won,t.steps.length,t.counts.branches,t.stop??t.stopped);
    }
  }
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [command,...args]=process.argv.slice(2);
  if(command==='once'){
    const [code,key,view,output]=args;
    assert(output&&!existsSync(output));
    const source=sourceRevision(),data=await examine(code,key,view);
    assert.equal(sourceRevision(),source);
    save(output,{source,...data});
  }else if(command==='run'){
    const [root,set,keys,part='0',total='1']=args;
    sweep(root,set,keys.split(','),+part,+total);
  }else throw Error('Expected once or run');
}
