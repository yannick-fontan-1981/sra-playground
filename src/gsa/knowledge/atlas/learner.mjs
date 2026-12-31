// Continuous model. No named task, requested predicate, incumbent plan,
// game identifier, previous solution or knowledge of the next observation.
import {correspondences} from './effect-carriers.mjs';
import {proposeEffects,prepareEffects,receiveEffects} from './observed-actions.mjs';
import {createJointFieldReader} from './address-cooperation.mjs';
import {createFieldReader} from './field-reader.mjs';
import { inferSurface, raster, reconsiderSupport, revisePopulation } from './surfaces.mjs';
import { reconsiderProject } from './project-revision.mjs';
import { proposeFrame, competingImages, previewReadings, compareReadings } from './projected-signs.mjs';
import {preferTransfer} from './role-reception.mjs';
import {distinguishSource,anticipateSign,verifySign} from './reflected-agents.mjs';
import { residuals,rebindSurface } from './surface-revision.mjs';
import { coalesce } from './predictions.mjs';
import {seekEarlier,analogy} from './earlier-test.mjs';
import {recoverOrder} from './order-recovery.mjs';
import { revalidate } from './commitments.mjs';
import { scan } from '../../factors/scene.mjs';
import { commandOf, publicOperation } from '../../factors/role-dynamics.mjs';
import { identify } from '../../factors/processes.mjs';
import { compileAtlas, record, restrictAtlas } from './catalogue.mjs';
import { account } from './consult.mjs';
import {passage} from './landing-region.mjs';
import {realign} from './instrument-roles.mjs';
import {testExtent} from './contact-extent.mjs';
import {invest} from './replenishment.mjs';
import {receiverReview} from './receiver-review.mjs';
import {reconsiderMobility} from './mobile-support.mjs';
import {reprice} from './shared-span.mjs';
import {attachComparison} from './pair-composition.mjs';
import { directAccount } from './direct.mjs';
import { parseWorld, profiles, purposes, discrepancy } from './habitat.mjs';
import {readComposite} from './joint-effects.mjs';
import {chooseQuestion,bindReading,updateBinding} from './project-relevance.mjs';
import { sharedPremises } from './project-premises.mjs';
import { dependsOnMembers, selectionQuestion, prepareSelection, reviseSelection, bindings, actionableBinding, motionSensor,
  transferTrial,reviewTransfer,dependencyTest,readDependencies } from './role-experiment.mjs';
import { realizeTransfer } from './effect-access.mjs';
import { initialEffort, stateKey, candidates, compose, unresolved, diversify, experiment,
  positionForTest, retainedLaws } from './projects.mjs';
import { terms, phased } from './turnstile.mjs';
import { anticipate, absorb } from './learning.mjs';
import {evaluateRange} from './reach-witness.mjs';
import {priceExperiment} from './experiment-cost.mjs';
import { finance, inquiry, frontier } from './opportunities.mjs';
import {reviewReach,priceRealized}from './route-alternatives.mjs';
import { supplyAccess } from './supply-access.mjs';
import { enableApproach, inaccessible } from './motion-supply.mjs';
import { supportProblem, recruit, resourceDeficit } from './supports.mjs';
import { combineLayers, proposeLayers, actualLayer, absorbLayers } from './layered-plans.mjs';
import { AccessWindows } from './access-window.mjs';
import { updateVisits } from './function-duration.mjs';
import { currentEvidence, layeredEvidence, reasonToTest } from './project-evidence.mjs';

const fullAtlas = compileAtlas();
function sameImage(a, b) {
  if (a?.length !== b.length) return false;
  for (let i = 0; i < b.length; i++) {
    const row = a[i],
      next = b[i];
    if (row.length !== next.length) return false;
    for (let j = 0; j < row.length; j++) if (row[j] !== next[j]) return false;
  }
  return true;
}
const permitted = (menu, d) => menu.includes(d < 0 ? 6 : d);
// The returned evidence is a tree of plain records and arrays. Copy it
// once here so a reader outside the public host cannot mutate episode data.
// The host then seals its own audit copy, accounted for separately.
function plain(value) {
  if (value == null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(plain);
  if (Object.getPrototypeOf(value) !== Object.prototype || Object.hasOwn(value, '__proto__'))
    return structuredClone(value);
  const copy = {};
  for (const k of Object.keys(value)) copy[k] = plain(value[k]);
  return copy;
}
const booleanOptions = [
  'interpretFields',
  'interpretAddresses',
  'trackDischarge',
  'carryArrival',
  'noAddressProtection',
  'noAddressConditions',
  'noAddressReuse',
  'comparePlaces',
  'withdrawScope',
  'noStage',
  'noInvestigation',
  'noProbe',
  'noRebinding',
  'direct',
  'fixedDynamics',
  'revalidate',
  'recoverOrder',
  'rejoinOnly',
  'auditRecovery',
  'separateReads',
  'separateOnly',
  'essentialOnly',
  'diverse',
  'bindInquiry',
  'reserve',
  'carryProof',
  'actionable',
  'coalesce',
  'unlinked',
  'supports',
  'recruit',
  'exportPlan',
  'exportEvidence',
  'exportAccess',
  'composeAccess',
  'noRecovery',
  'noExchange',
  'noPreparatoryTest',
  'keepUntilConflict',
  'silhouettes',
  'noConfirmContact',
  'noBands',
  'uniformPush',
  'agentOnly',
  'cargoOnly',
  'globalOnly',
  'sustained',
  'staticSchedule',
  'noSubstitute',
  'noReservation',
  'reportEffort',
  'conserveEffort',
  'publishInquiry',
  'groundInquiry',
  'bindShortfall',
  'exploreRoles',
  'priceMembership',
  'reviewOcclusion','continuousRead','forecastOnly',
  'testContactExtent','replenish','unpricedDeposit','localDeposit','fixedStock','observeInvestment',
  'scopeEffect','instanceOnly','allocateControls','cutControls','byExtent','reviseControls','sharePlaces',
  'observedActions','uniformControl','oneStepOnly','requireContours','invertOcclusion',
  'realign','singlePartner','spendReserved','allowUnbound','basicOrder','omitAssignment','skipSupport','nearOnly','auditRoles',
  'priceStock','seekEarlier','auditEarlier','untimed','durationFirst','sameLawFirst',
  'priceAnyShift',
  'auditStock',
  'uncostedReuse',
  'weighDoubt',
  'examineBindings',
  'priceRevision',
  'effectAccess',
  'serialEffects',
  'flatEffects',
  'resumeQuestion',
  'reopenQuestion',
  'confirmedDynamics',
  'recordPremises',
  'reviewProject',
  'combineQuestions',
  'forgetSchedule',
  'axisBands',
  'reverseContact',
  'swapAfterFailure',
  'extendFailure',
  'localContact',
  'freeSupport',
  'deriveSources',
  'eagerSources',
  'inferNeed',
  'fromDefect',
  'warrant',
  'noExchangeMotion',
  'swapPriority',
  'unspecified',
  'oneCapability',
  'supplyAccess',
  'supplyStage',
  'finishSupply',
  'coupledSupply',
  'reviseSupply',
  'spanInquiry',
  'bridgeNeed',
  'reviseControl',
  'unclaimedControl',
  'reviewGates',
  'repairSurface',
  'testProjection',
  'distinguishSource','studyReception','observeOrigins','traceConversion','noMaterialPremise',
  'mobileSupport',
  'priceAllMobility',
  'alwaysReprice',
  'postponePricing',
  'withholdOperation',
  'switchOnly',
  'withoutJoints',
  'noScopeSearch',
  'noRelocation',
  'dropGeometry',
  'dropFooting',
  'observeCasting',
  'holdContext',
  'noSignTest',
  'preferSupport',
  'relaxMark',
  'ignoreEvidence',
  'anyAssignment',
  'reviseFrame',
  'relateFrames',
  'relateReadings',
  'flatRelations',
  'traceProjections',
  'reconsiderPopulation',
  'observePopulation',
  'individualOnly',
  'extendArrival',
  'positionStudy',
  'retainLaws',
  'requireExact',
  'unattended',
  'afterExhaustion',
  'longProjection',
  'noHolders',
  'pointsOnly',
  'observePassage',
  'repriceAccess',
  'personalPrices',
  'serveDefect',
  'deferDefect',
  'retainDefect',
  'reviewOrdering',
  'commonEffect',
  'fixedFeatures',
  'noOutlets',
  'noInstallation',
  'mixStocks',
  'sameDistance',
  'singleFacts',
  'keepScore',
  'noDirection',
  'keepLaw',
  'justMonitor',
  'reviewReach',
  'priceRealized',
  'freeAccess',
  'staleSupport',
  'repeatTarget',
  'unweighted',
  'alwaysSubstitute',
  'observeReach',
  'strictBinding',
  'enumerateBindings',
  'reorderProject',
  'previousOrder',
  'ignoreIsolation',
  'ignoreApproach',
  'singleGroup',
  'originalQueue',
  'anyBank',
  'fullBank',
  'priceBank',
  'localBank',
  'forgetBank',
  'frontierScope',
  'poolExtent',
  'minimumExtent',
  'carrySupply',
  'reviseScope',
  'tryUnseen',
  'maskExtent',
  'rejectExtent',
  'guessExtent',
  'underReach',
  'overReach',
  'plainSupply',
  'allocationFree',
  'permanent',
  'priceSupply',
  'jointReads',
  'singleReading',
  'noPosition',
  'noDisplaced',
  'functional',
  'recoverFunctions',
  'projectFunctions',
  'givenRequirements'
];
const knownParents = new Set(fullAtlas.parents.classes.map((c) => c.id));

// Optional output for the open examiner. Capture values from the
// current interpretation, never the simulator behind the public screen.
// No answer or future event is supplied by this inspection.
function sighting(m,focus,gap,open,menu,remaining,avoid,budget){
  const {g,state}=m;
  const locations=field=>Array.from({length:g.count},(_,i)=>i).filter(i=>g[field]?.[i]);
  return {width:g.w,height:g.h,menu:menu.slice(),remaining,avoid:[...avoid??[]],
    state:{agents:state.agents.slice(),turn:state.turn,crates:state.crates.slice(),
      mirrors:state.mirrors.slice(),threats:state.threats.slice(),bridges:state.bridges.slice(),
      occupied:state.covered?.slice()},walls:locations('wall'),water:locations('water'),
    sites:g.sites?.slice(),gates:g.gates.map(({i,open,reversed,submerged,condition})=>
      ({i,open,reversed,submerged,condition:g.conditions.indexOf(condition)})),
    conditions:g.conditions.map(c=>({plates:c.plates.slice(),op:c.op})),
    focus,gap,open,laws:m.live.map((list,i)=>list.map(rule=>({id:m.candidates[i].indexOf(rule),
      from:rule.from,to:rule.to,range:rule.range,area:rule.area,chain:rule.chain}))),
    allowance:{...budget},trials:[]};
}

export function createLearner(options = {}) {
  return instantiate(options);
}

// Opt-in coexistence experiment. The counter is born in this learner,
// never supplied by the host. A normal learner has no extra interface.
export function createPooledLearner(options) {
  if (!options?.conserveEffort || !options.reportEffort)
    throw Error('A common account must survive restoration');
  let balance;
  const reader = instantiate(options, costs => { balance = costs });
  return Object.freeze({ reader, get balance() { return balance } });
}

function instantiate(options, attach) {
  record(options, [], ['withdraw', 'without', 'limit', 'contactSearch', 'detach', 'repertoire', 'recordRequests', ...booleanOptions]);
  const settings = structuredClone(options);
  if((settings.unpricedDeposit||settings.localDeposit||settings.fixedStock||settings.observeInvestment)&&!settings.replenish)
    throw Error('Missing reconstruction of disposable resources');
  if((settings.scopeEffect||settings.allocateControls)&&!settings.observedActions||
    settings.instanceOnly&&!settings.scopeEffect||
    (settings.cutControls||settings.byExtent||settings.reviseControls||settings.sharePlaces)&&!settings.allocateControls||settings.cutControls&&settings.byExtent)
    throw Error('Missing premise for effect recovery');
  if((settings.uniformControl||settings.oneStepOnly||settings.requireContours||settings.invertOcclusion)&&!settings.observedActions)
    throw Error('Missing action induction');
  if((settings.continuousRead||settings.forecastOnly)&&!settings.reviewOcclusion)
    throw Error('Missing receiver review');
  if((settings.singlePartner||settings.spendReserved||settings.allowUnbound||settings.basicOrder||settings.omitAssignment||settings.skipSupport||settings.nearOnly||settings.auditRoles)&&!settings.realign)
    throw Error('Missing contact reconstruction');
  if(settings.direct&&settings.repertoire!==undefined)
    throw Error('A direct control cannot use an atlas subset');
  const atlas=settings.repertoire===undefined?fullAtlas:restrictAtlas(settings.repertoire);
  if(settings.recordRequests!==undefined&&typeof settings.recordRequests!=='boolean')
    throw Error('Invalid request audit');
  const requests=settings.recordRequests?[]:undefined;
  let stageName;
  // Only the catalogue contains the selected rules. No subsets or audit
  // labels are passed into the representation, search or arbitration.
  delete settings.repertoire;
  delete settings.recordRequests;
  if(settings.alwaysReprice&&settings.postponePricing||
    (settings.withholdOperation||settings.alwaysReprice||settings.postponePricing)&&!settings.mobileSupport)
    throw Error('Incompatible acquisition policy');
  if(settings.mobileSupport&&!settings.reviseScope||
    (settings.switchOnly||settings.noScopeSearch||settings.noRelocation||settings.withoutJoints||settings.priceAllMobility)&&!settings.mobileSupport)
    throw Error('Missing support mobility hypothesis');
  if(settings.studyReception&&(!settings.testProjection||settings.preferSupport)||
     (settings.observeOrigins||settings.noMaterialPremise)&&!settings.studyReception)throw Error('Missing or conflicting reception models');
  if((settings.dropGeometry||settings.dropFooting||settings.observeCasting||settings.holdContext||
      settings.noSignTest)&&!settings.distinguishSource)throw Error('Expected an active role comparison');
  if((settings.requireExact||settings.unattended)&&!settings.positionStudy||
    settings.positionStudy&&!settings.deferDefect)throw Error('Missing question to prepare');
  if(settings.longProjection&&(settings.afterExhaustion||settings.observePassage))
    throw Error('Keep the longer direct trial separate');
  if((settings.noHolders||settings.pointsOnly||settings.observePassage||settings.afterExhaustion||settings.longProjection)&&!settings.extendArrival)
    throw Error('Missing expansion of the terminal effect');
  if(settings.deferDefect&&(settings.serveDefect||settings.retainDefect))
    throw Error('Competing schedules');
  if((settings.deferDefect||settings.serveDefect||settings.personalPrices||settings.retainDefect)&&!settings.repriceAccess)
    throw Error('Missing collective comparison');
  if((settings.observePopulation||settings.individualOnly)&&!settings.reconsiderPopulation)
    throw Error('Missing population review');
  if((settings.relateFrames&&!settings.reviewOrdering)||
    (settings.flatRelations&&!settings.relateFrames&&!settings.relateReadings))throw Error('No comparison demand');
  if(settings.reviewOrdering&&!settings.supplyAccess||
    (settings.commonEffect||settings.fixedFeatures||settings.noOutlets||settings.noInstallation||settings.mixStocks||settings.sameDistance||
      settings.singleFacts||settings.keepScore||settings.noDirection||settings.keepLaw||
      settings.justMonitor)&&!settings.reviewOrdering)throw Error('Missing ordering review');
  if((settings.observeReach||settings.alwaysSubstitute)&&!settings.reviewReach||
    settings.reviewReach&&!settings.bridgeNeed)throw Error('Missing competing access means');
  if((settings.freeAccess||settings.staleSupport||settings.repeatTarget||settings.unweighted)&&
    !settings.priceRealized)throw Error('Missing price control');
  if((settings.ignoreEvidence||settings.anyAssignment||settings.preferSupport||settings.relaxMark||settings.traceConversion)&&!settings.testProjection||
    settings.preferSupport&&(settings.ignoreEvidence||settings.anyAssignment))
    throw Error('Incompatible projection controls');
  if ([settings.reverseContact,settings.swapAfterFailure,settings.extendFailure].filter(Boolean).length>1)
    throw Error('Choose one layer transformation');
  if ((settings.swapAfterFailure||settings.extendFailure)&&!settings.silhouettes)
    throw Error('Missing layer model');
  if ((settings.localContact||settings.freeSupport)&&!settings.reverseContact)throw Error('Missing effect reconstruction');
  if (settings.jointReads&&!settings.combineQuestions)throw Error('Missing optional measurements');
  if (settings.reviewProject && !(settings.exploreRoles&&settings.examineBindings&&settings.publishInquiry))
    throw Error('A membership review requires rival readings and published projections');
  if ((settings.combineQuestions||settings.forgetSchedule)&&!settings.reviewProject)
    throw Error('Missing project review');
  if (settings.functional && (!settings.silhouettes || settings.globalOnly))
    throw Error('Functional interpretation requires an enabled layer model');
  if ((settings.givenRequirements || settings.recoverFunctions || settings.projectFunctions || settings.detach) && !settings.functional)
    throw Error('Missing functional interpretation');
  if ((settings.recoverFunctions && settings.projectFunctions) ||
      ((settings.projectFunctions || settings.recoverFunctions) && settings.givenRequirements))
    throw Error('Conflicting origins for the same need');
  const detachable = ['samePlacement','indispensable','substitute','reservation','shortage','support',
    'protect','trigger','compatible','sideEffects','realization','interference','duration','capacity',
    'concurrent','temporary','carried','reconnect','residual','coeffect'];
  if (settings.detach && (!Array.isArray(settings.detach) || settings.detach.some(t => !detachable.includes(t))))
    throw Error('Unknown functional relation');
  if (settings.sustained && !settings.globalOnly)
    throw Error('Continuous direct frontier requires joint search');
  if ((settings.agentOnly && settings.cargoOnly) || (settings.globalOnly && settings.staticSchedule))
    throw Error('Contrary layer controls');
  if (
    !settings.silhouettes &&
    [
      'axisBands',
      'reverseContact',
      'noConfirmContact',
      'noBands',
      'uniformPush',
      'agentOnly',
      'cargoOnly',
      'globalOnly',
      'sustained',
      'staticSchedule',
      'noSubstitute',
      'noReservation'
    ].some((k) => settings[k])
  )
    throw Error('Layer control without a layer model');
  if (!settings.composeAccess && (settings.noExchange || settings.noRecovery || settings.noPreparatoryTest))
    throw Error('Missing access composition');
  if (settings.examineBindings && !settings.exploreRoles) throw Error('Reclassification needs an alternative');
  if((settings.previousOrder||settings.ignoreIsolation||settings.ignoreApproach||settings.singleGroup||settings.originalQueue)&&!settings.reorderProject)
    throw Error('Missing method revision');
  if((settings.strictBinding||settings.enumerateBindings)&&!settings.repairSurface)
    throw Error('Missing surface revision');
  if(settings.reviewGates&&!settings.examineBindings)throw Error('Missing role comparison');
  if(settings.unclaimedControl&&!settings.reviseControl)throw Error('Missing transfer test');
  if(settings.reviseControl&&!settings.examineBindings)throw Error('Missing role membership');
  if(settings.priceMembership&&!settings.examineBindings)throw Error('Expected open memberships');
  if([settings.auditEarlier,settings.untimed,settings.durationFirst,settings.sameLawFirst].filter(Boolean).length>1)
    throw Error('One comparison policy at a time');
  if((settings.auditEarlier||settings.untimed||settings.durationFirst||settings.sameLawFirst)&&!settings.seekEarlier)
    throw Error('Missing speculative plan comparison');
  if((settings.priceAnyShift||settings.auditStock||settings.uncostedReuse)&&!settings.priceStock)throw Error('Expected experiment valuation');
  if (settings.priceRevision && !settings.exploreRoles) throw Error('A price requires a rival');
  if((settings.underReach||settings.overReach)&&(!settings.guessExtent||settings.underReach&&settings.overReach))
    throw Error('Missing unique trial radius');
  if(settings.minimumExtent&&(!settings.reviseScope||settings.poolExtent))throw Error('Ambiguous extent policy');
  if((settings.tryUnseen||settings.poolExtent||settings.frontierScope||settings.maskExtent||settings.rejectExtent||settings.guessExtent)&&!settings.reviseScope)
    throw Error('Missing reach test');
  if((settings.fullBank||settings.anyBank||settings.priceBank||settings.localBank||settings.forgetBank)&&!settings.bridgeNeed)throw Error('Missing bank objective');
  if((settings.carrySupply||settings.spanInquiry||settings.bridgeNeed)&&!settings.supplyAccess)throw Error('Missing reachability inquiry');
  if(settings.finishSupply&&!settings.supplyStage)throw Error('Missing intermediate goals');
  if(settings.plainSupply&&!settings.allocationFree)throw Error('Missing preimage for role assignment');
  if ((settings.supplyStage||settings.coupledSupply||settings.reviseSupply||settings.reviseScope||settings.allocationFree||settings.permanent||settings.priceSupply)&&!settings.supplyAccess)
    throw Error('Missing projected access');
  if (settings.warrant&&!settings.fromDefect)throw Error('Missing source of information need');
  if (settings.fromDefect&&!settings.inferNeed)throw Error('Missing origin of need');
  if (settings.inferNeed&&settings.supports)throw Error('Redundant source of contact needs');
  if (settings.deriveSources&&(!(settings.supports||settings.inferNeed)||settings.recruit))throw Error('Conflicting origins of access');
  if ((settings.inferNeed||settings.eagerSources||settings.swapPriority||settings.noExchangeMotion||settings.unspecified||settings.oneCapability)
    &&!settings.deriveSources)throw Error('No resource allocation');
  if (settings.recruit && !settings.supports) throw Error('A division of work requires a proposed support');
  if (
    settings.contactSearch !== undefined &&
    (!settings.recruit || !['joint', 'useful', 'opposite', 'single'].includes(settings.contactSearch))
  )
    throw Error('Invalid contact control');
  const { withdraw = [], without = [], limit = 32 } = settings;
  if (
    !Array.isArray(without) ||
    without.some((id) => !knownParents.has(id)) ||
    booleanOptions.some((k) => settings[k] !== undefined && typeof settings[k] !== 'boolean')
  )
    throw Error('Invalid model control');
  const config = { withdraw, limit };
  if (settings.separateOnly&&!settings.separateReads||settings.rejoinOnly&&settings.separateReads||
      (settings.separateReads||settings.rejoinOnly||settings.auditRecovery)&&!settings.recoverOrder||
      settings.recoverOrder&&!settings.revalidate)throw Error('Missing continuity premise');
  if (settings.keepUntilConflict && settings.revalidate) throw Error('Incompatible continuity controls');
  if (settings.essentialOnly && !settings.revalidate) throw Error('Missing revalidation');
  if (settings.revalidate && without.length)
    config.withdraw = [
      ...new Set([...withdraw, ...without.flatMap((k) => atlas.find('parent', k).map((f) => f.id))])
    ];
  if (settings.direct && (withdraw.length || without.length))
    throw Error('The direct control has no atlas withdrawals');
  account(atlas, config); // validate the removals before the first observation
  let imageMenu, m, frameSeen, image, trail, goal, plan, ledger, pending, suggestion, clock, reason;
  let receivers, memory, seen, refuted, learned, resume, budget, turn, inspected, sealed, extension;
  const effects = [];
  const projections=settings.traceProjections?[]:undefined;
  let carriers, memo, layer, roleCells, testedRoles, undecided, acquired, deferred;
  let reviewGroup,tracking,choiceReport,contrast,readings,heldLaws,acquisition;
  const windows = settings.exportAccess && new AccessWindows({direct:settings.direct,limit});
  // An interpretation of a previously unreadable public image. Its account,
  // scene, remaining investigations, checks and edges belong to this reader.
  let fieldActive=false,fieldTried=false;
  const secondary=settings.interpretAddresses?createJointFieldReader:createFieldReader;
  const fieldReader=settings.interpretFields&&secondary({
    ...(settings.carryArrival&&{carryArrival:true}),
    ...(settings.trackDischarge&&{trackDischarge:true}),
    ...(settings.interpretAddresses&&{noProtection:!!settings.noAddressProtection,
      noConditions:!!settings.noAddressConditions,noReuse:!!settings.noAddressReuse}),
    sharePlaces:settings.comparePlaces,withdrawScope:settings.withdrawScope,
    direct:!!settings.direct,charge(kind,ms){
      clock[kind==='analysis'?'search':kind==='revision'?'consultation':kind]+=ms;
    }
  });
  const diagnostics = []; // Output only. No decision reads the measurements.
  function renew() {
    roleCells = undecided = acquired = deferred = undefined;
    reviewGroup = tracking = choiceReport = contrast = heldLaws = acquisition = undefined;
    carriers = readings = imageMenu = m = layer = frameSeen = image = plan = goal = undefined;
    memo = settings.carryProof ? {} : undefined;
    memory = new Set();
    if(settings.reviewOcclusion)receivers=new WeakMap();
    if(settings.reviseScope)inspected=new Set();
    if(settings.maskExtent)sealed=new Set();
    extension=undefined;
    seen = new Map();
    refuted = new Map();
    learned = resume = false;
    trail = [];
  }
  function boundary(change) {
    if(fieldReader)fieldReader.boundary(change);
    fieldActive=fieldTried=false;
    if (windows) windows.boundary();
    renew();
    turn = 0;
    testedRoles = new Set();
    if (!settings.conserveEffort || !(change?.host || change?.forget) || !budget) budget = initialEffort();
    attach?.(budget);
    pending = suggestion = reason = ledger = clock = undefined;
  }
  boundary();
  function measured(name, body) {
    const t = performance.now();
    try {
      return body();
    } finally {
      clock[name] += performance.now() - t;
    }
  }
  function stage(body) {
    const t = performance.now();
    try {
      return body();
    } finally {
      clock.total += performance.now() - t;
    }
  }
  function read(input) {
    return measured('sensors', () => scan(input.map((row) => Array.from(row))));
  }
  function forecast(op) {
    const extent=settings.testContactExtent&&!settings.fixedDynamics&&testExtent(m,op,budget);
    const outcome=settings.coalesce ? coalesce(m, op) : m.forecast(m.state, op);
    if(extent)outcome.extent=extent;
    return outcome;
  }
  function abstain(cause) {
    reason = cause;
    plan = undefined;
    return undefined;
  }
  function propose({ frame, menu, remaining }) {
    if (!sameImage(frameSeen, frame)) {
      renew();
      image = read(frame);
      frameSeen = image.rows;
    }
    imageMenu = menu.slice();
    let profile;
    ledger = settings.direct
      ? directAccount(config)
      : account(atlas, config, (id) =>
          profile ? profile.assess(id) : atlas.parents.assess(id, raster, without)
        );
    const consult = ledger.ask;
    ledger.ask = (...args) => measured('consultation', () => consult(...args));
    if(requests){
      const find=ledger.lookup,ask=ledger.ask;
      ledger.lookup=(output,inputs,available)=>{
        const answer=find(output,inputs,available);
        requests.push({order:diagnostics.length,kind:'lookup',stage:stageName,output,inputs:inputs.slice(),term:answer?.output});
        return answer;
      };
      ledger.ask=(...args)=>{
        const answer=ask(...args);
        const {source,term,status,reason,used,branches,absent}=ledger.records.at(-1);
        requests.push({order:diagnostics.length,kind:'question',stage:stageName,source,term,status,
          reason,used,branches,absent});
        return answer;
      };
    }
    if(settings.relateFrames||settings.relateReadings)
      attachComparison(ledger,settings,budget,()=>limit-(clock.accessBranches??0),
        requests?(event)=>requests.push({order:diagnostics.length,stage:stageName,...event}):undefined);
    if(fieldActive)return;
    if (settings.silhouettes && !m && !layer && !carriers)
      layer = combineLayers(image, menu, ledger, (body) => measured('sensors', body), settings);
    if (layer) {
      profile = profiles(atlas, layer, menu, without);
      const result = proposeLayers(
        layer,
        profile,
        ledger,
        budget,
        settings,
        menu,
        remaining,
        turn,
        measured
      );
      if (!result.proposal) return abstain(result.reason);
      suggestion = result;
      if (settings.exportEvidence)
        result.proposal.proof.evidence = layeredEvidence(layer, turn, result.expected, true);
      return result.proposal;
    }
    const entering=!m;
    if (!m && !carriers)
      m = settings.noRebinding
        ? measured('sensors', () => parseWorld(image, menu))
        : inferSurface(image, menu, ledger, (body) => measured('sensors', body),
          settings.reviseFrame?()=>proposeFrame(image,ledger,budget,settings,limit):undefined);
    if(entering&&m&&settings.testProjection&&!settings.fixedDynamics){
      const study=measured('sensors',()=>competingImages(m,ledger,budget,settings,limit));
      if(study){
        const choice=settings.studyReception&&measured('projection',()=>
          preferTransfer(study,menu,ledger,budget,limit,settings));
        m=choice?.primary??study.primary;
        readings=choice?.alternatives??study.alternatives;
      }
    }
    if (!m && settings.observedActions) {
      if(!carriers){
        const before=clock.consultation,diagnosis={};
        carriers=measured('sensors',()=>correspondences(image,menu,ledger,budget,settings,diagnosis));
        clock.sensors-=clock.consultation-before;
        if(!carriers&&diagnosis.reason)return abstain(diagnosis.reason);
      }
      if(carriers){
        profile={assess:id=>atlas.parents.assess(id,carriers.support,without)};
        suggestion=proposeEffects(carriers,menu,ledger,budget,settings,remaining,turn,measured);
        return suggestion.proposal??abstain(suggestion.reason);
      }
    }
    // A failed interpretation has no private coordinate system. Keep
    // the public raster (reference and coordinates only) for a later
    // reading. Do not replace it with the premises of an absent world.
    if (!m && settings.interpretAddresses) return abstain('unrecognized-scene');
    profile = profiles(atlas, m, menu, without);
    if (!m) return abstain('unrecognized-scene');
    if (!profile.positioned) return abstain('missing-frame-of-reference');
    let casting;
    if(entering&&settings.distinguishSource&&!settings.fixedDynamics&&!settings.noRebinding&&!readings?.length){
      const trial=measured('sensors',()=>distinguishSource(
        m,menu,unresolved(m,memory,profile),ledger,budget,settings,limit));
      casting=trial?.proof;
      if(trial?.selected){
        m=trial.selected;
        profile=profiles(atlas,m,menu,without);
      }
    }
    if(inspected)inspected.add(m.state.turn);
    const { focus, hypotheses } = purposes(m, ledger, turn, refuted);
    if (!focus) return abstain('no-supported-goal');
    if (focus.role !== goal?.role) plan = undefined;
    goal = focus;
    let gap = discrepancy(m, focus, ledger, profile, memo);
    if (!settings.noRebinding) {
      const alternative = reconsiderSupport(
        m,
        focus,
        gap,
        ledger,
        (body) => measured('sensors', body),
        atlas,
        menu,
        without
      );
      if (alternative) {
        readings=undefined;
        ({ m, gap, profile } = alternative);
      }
    }
    let population;
    if(settings.reconsiderPopulation&&!turn){
      const change=revisePopulation(m,focus,gap,ledger,body=>measured('sensors',body),
        atlas,menu,without,budget,limit,settings);
      population=change?.record;
      if(change?.m){
        readings=undefined;
        ({m,gap,profile}=change);
      }
    }
    const open = unresolved(m, memory, profile);
    const beliefs = { open, gap, learned, resume, conditional: profile.dynamicAccess };
    if(heldLaws){
      beliefs.retained=retainedLaws(m,heldLaws.prior,focus,heldLaws.reading);
      heldLaws=undefined;
    }
    const avoid = seen.get(stateKey(m));
    const legal = (p) =>
      p?.path.length && permitted(menu, p.path[0]) && !avoid?.has(p.path[0]) && p.path.length <= remaining;
    let continuing = !!legal(plan), means;
    function relevant(group,cells) {
      const record=sharedPremises(m,focus,plan,group,remaining);
      if (settings.combineQuestions && plan?.path[0] && group.readings &&
          record.windows.some(x=>x.variable&&x.first===1&&!x.embedded)) {
        contrast=measured('projection',()=>motionSensor(
          m,cells,group,plan.path[0],budget,ledger,limit,settings));
      }
      choiceReport=measured('arbitration',()=>chooseQuestion(
        ledger,record,group,contrast,{ignoreInstalled:settings.forgetSchedule}));
      return choiceReport.preserve;
    }
    function askRole(role, cells) {
      suggestion = { role, cells, open, prepared:plan };
      plan = undefined;
      return {command:role.command, terminal:false, proof:{
        at:turn, gap, goals:hypotheses, open, continuing:false,
        project:{intent:'identify', length:1, role},
        calculations:ledger.records.slice(),cost:{...ledger.cost},remaining,effort:{...budget}
      }};
    }
    if (reviewGroup) {
      const group=reviewGroup;
      reviewGroup=undefined;
      if (continuing && group.missing.some(site=>goal.missing.includes(site)) &&
          relevant(group,roleCells??m.g.cells)) {
        tracking=group;
        if(settings.reopenQuestion)deferred=group;
      } else {
        undecided=group;
        continuing=false;
        plan=undefined;
      }
    }
    if (!continuing && deferred && remaining>2 && !settings.noInvestigation &&
        !settings.noProbe && ledger.cost.branches+3<=limit) {
      const cells=roleCells??m.g.cells;
      const price=actionableBinding(m,cells,deferred,goal,menu,testedRoles,budget);
      if (price) {
        const exclude=new Set(testedRoles);
        for (const x of deferred.members)
          if (!price.checks.some(t=>t.site===x.site)) exclude.add(x.site);
        const next=bindings(m,cells,deferred,ledger,exclude,budget,limit);
        if (next) return askRole({...next,reopened:price},cells);
      }
    }
    if (!continuing && undecided) {
      const group = undecided;
      undecided = undefined;
      if (menu.includes(6) && remaining>1 && !settings.noInvestigation &&
          group.missing.some(site=>goal.missing.includes(site))) {
        const cells = roleCells ?? m.g.cells;
        const next = bindings(m,cells,group,ledger,testedRoles,budget,limit);
        if (next) {
          if(settings.reviewProject&&!choiceReport)choiceReport={choice:{status:'repair'},
            reason:'prior assignment changed',options:next.options};
          return askRole(next,cells);
        }
      }
    }
    if(!continuing&&settings.priceMembership&&!settings.noInvestigation&&!settings.noProbe){
      const cells=roleCells??m.g.cells;
      const need=measured('arbitration',()=>dependsOnMembers(m,cells,open,goal,menu,remaining,
        ledger,testedRoles,budget,limit));
      if(need)return askRole(need,cells);
    }
    if (!continuing) {
      if(projections){
        const inspection=sighting(m,focus,gap,open,menu,remaining,avoid,budget);
        projections.push(inspection);
        inspection.at=diagnostics.length;
        inspection.turn=turn;
        if(population)inspection.population=population;
        if(beliefs.retained)inspection.retention=beliefs.retained.proof;
        beliefs.inspection=inspection;
      }
      if (!settings.noInvestigation) {
        // A missing consequence is a reason to investigate. Being able to
        // build a path concerns the means of that inquiry. Neither implies
        // the other. Only spend a joint search on an actual open question.
        const defect=settings.fromDefect&&frontier(open,gap,ledger,true,true);
        const needsAccess=gap.kind==='conditional'||gap.kind==='combined';
        const deficit=defect&&settings.warrant&&!needsAccess&&gap.kind!=='connected'&&
          resourceDeficit(m,gap,ledger);
        if(settings.repriceAccess&&defect&&!deficit&&gap.kind==='support'){
          const bound=reprice(m,focus,ledger,budget,limit,settings);
          if(beliefs.inspection)beliefs.inspection.accessPrice=bound;
          if(bound?.status==='shortage'){
            beliefs.price=bound;
            beliefs.unknown=open.filter(t=>defect.missing.includes(t.i)&&!t.receivers.length);
            if(settings.positionStudy)
              beliefs.position=()=>positionForTest(m,beliefs.unknown,remaining,menu,avoid,budget,ledger,limit,settings);
          }
        }
        const demand=defect&&(!settings.warrant||needsAccess||deficit||settings.retainDefect&&beliefs.price)?defect:undefined;
        if(deficit)beliefs.support=deficit.explanation;
        const query = settings.inferNeed ?
          inaccessible(m,settings.fromDefect?(demand?[demand.subject]:[]):open) : undefined;
        const question = query || settings.supports && supportProblem(m, gap, open, ledger);
        beliefs.frontier = settings.fromDefect?demand:
          query ? {subject:query.subject,missing:query.explanation.alternatives}
            : frontier(open, gap, ledger, settings.unlinked || !!question);
        if (question && beliefs.frontier) {
          beliefs.support = deficit ? {...question.explanation,shortage:deficit.explanation} : question.explanation;
          if(settings.deriveSources)
            beliefs.recruit=()=>enableApproach(m,question,beliefs.frontier.subject,ledger,budget,settings);
          if (settings.recruit)
            beliefs.recruit = () =>
              recruit(m, question, beliefs.frontier.subject, ledger, budget, settings.contactSearch);
        }
      }
      if (settings.diverse) beliefs.alternative = () => diversify(m, gap, menu, ledger);
      const before = clock.consultation;
      plan = measured('search', () => {
        if(settings.serveDefect&&beliefs.price&&beliefs.unknown?.length&&
          budget.walks>1&&budget.edges>0&&budget.search>0){
          const result=experiment(m,beliefs.unknown,remaining,menu,avoid,budget,false,settings.publishInquiry);
          if(result)return {...result,priority:beliefs.unknown.map(t=>t.i),
            phases:{dependency:beliefs.price}};
        }
        if(settings.reviewReach&&focus.role==='agents'&&budget.walks&&budget.probes&&
          profile.dynamicAccess&&settings.supplyAccess){
          const route=reviewReach(m,gap,ledger,budget,settings,limit);
          if(route){
            const record={at:turn,observation:diagnostics.length,impasse:{route}};
            means=route;
            if(!settings.observeReach&&route.status==='alternative'){
              const attempt=supplyAccess(m,focus,remaining,menu,avoid,budget,ledger,settings,record,inspected);
              if(!settings.reportEffort)effects.push(record);
              if(attempt)return attempt;
            }else if(!settings.reportEffort)effects.push(record);
          }
        }
        if(settings.mobileSupport&&!settings.noInvestigation&&!settings.noProbe){
          const mobility=reconsiderMobility(m,focus,menu,inspected,remaining,avoid,budget,
            ledger,settings,limit,gap);
          if(mobility){
            if(beliefs.inspection)beliefs.inspection.mobility=mobility.record;
            if(mobility.plan)return mobility.plan;
            if(mobility.value){
              // Spend the first trial on the operation just acquired for
              // this demand. For an old ability, try the ordinary route
              // before using a different estimate on the very same laws.
              const update=acquisition?.model===m&&acquisition.until===turn&&
                acquisition.sites.length===mobility.record.sites.length&&
                acquisition.sites.every((site,i)=>mobility.record.sites[i]===site);
              const immediate=settings.alwaysReprice||(!settings.postponePricing&&!!update);
              mobility.record.priority=immediate?'now':'after-cut';
              if(update)mobility.record.from=turn-1;
              if(immediate)beliefs.current=mobility.value;
              else beliefs.retryDelivery=mobility.value;
            }
          }
        }
        if (settings.composeAccess && profile.dynamicAccess) {
          const proposal = terms(m, focus, open, ledger, settings);
          if (proposal?.inspect?.length && !settings.noInvestigation && !settings.noPreparatoryTest) {
            const test = experiment(m, proposal.inspect, remaining, menu, avoid, budget,false,settings.publishInquiry);
            if (test) return { ...test, phases: { gate: proposal.gate, traps: proposal.traps,
              inspect: proposal.inspect.map((t) => t.i) } };
          }
          const arranged = phased(m, menu, remaining, budget, proposal, settings, avoid);
          if (arranged) return arranged;
        }
        // If the live joint dynamics no longer fit the remaining searches,
        // a safe separating command can be cheaper than planning once per
        // assignment. Do not replace an already affordable complete plan.
        const unidentified = settings.priceRevision && acquired?.includes(m.state.turn) &&
          m.live[m.state.turn].length>1;
        if ((unidentified || settings.weighDoubt && !open.length) && !settings.noProbe && budget.walks &&
            budget.search && budget.edges && ledger.cost.branches+5<=limit) {
          const assignments = m.live.reduce((v,row)=>v*row.length,1);
          if (assignments>budget.walks) {
            let observation;
            const probe = inquiry(m, menu, avoid, remaining, ledger, budget,settings.priceStock?f=>{observation=f}:undefined);
            if (probe) {
              const pressure={assignments,walks:budget.walks};
              if(settings.priceStock){
                const answer=priceExperiment(m,{...focus,access:gap.kind},probe,observation,menu,avoid,budget,ledger,settings,()=>
                  compose(m,{gap,open,inspection:beliefs.inspection,oneTrial:true},remaining,menu,avoid,budget,settings),remaining);
                if(answer){
                  beliefs.commitment=answer.record;
                  if(beliefs.inspection)beliefs.inspection.commitment=answer.record;
                  if(answer.proposal)return {...answer.proposal,pressure};
                }
              }
              return {...probe,pressure};
            }
          }
        }
        if (settings.effectAccess && (!open.length || learned || open.every(t=>t.receivers.length)) &&
            ledger.cost.branches+6<=limit) {
          const rules = candidates(m,gap).next().value;
          const record = {at:turn,observation:diagnostics.length};
          const joint = realizeTransfer(m,focus,rules,remaining,menu,avoid,budget,ledger,settings,record);
          if (record.key && !settings.reportEffort) effects.push(record);
          if (joint) return joint;
        }
        if(settings.supplyAccess){
          let triedBank=false;
          const build=impasse=>{
            if(triedBank||ledger.cost.branches+8>limit)return;
            const record={at:turn,observation:diagnostics.length,impasse};
            const project=supplyAccess(m,focus,remaining,menu,avoid,budget,ledger,settings,record,inspected);
            if(record.bank)triedBank=true;
            if((record.cuts||record.bank)&&!settings.reportEffort)effects.push(record);
            return project;
          };
          if(settings.reviseSupply&&!extension){
            if(settings.frontierScope){
              const inquiry=build({lookFor:'disconnected'});
              if(inquiry)return inquiry;
            }
            if(settings.priceBank&&!m.g.conditions.length){
              const purchase=build({lookFor:'consumption'});
              if(purchase)return purchase;
            }
            beliefs.blocked=build;
          }
          else{
            const project=build(extension);
            if(project)return project;
          }
        }
        if(settings.reorderProject){
          const prior=beliefs.blocked;
          beliefs.blocked=cause=>{
            const record={at:turn};
            const result=reconsiderProject(m,focus,remaining,menu,avoid,budget,cause,settings,record);
            if(record.scope&&!settings.reportEffort)effects.push(record);
            return result??prior?.(cause);
          };
        }
        if(settings.priceRealized)beliefs.current=priceRealized(m,focus,ledger,budget,settings,limit)??beliefs.current;
        if(settings.extendArrival&&!beliefs.current&&gap.kind==='support'&&budget.walks&&
          budget.search&&budget.edges&&open.every(t=>t.receivers.length)){
          const revise=()=>{
            const replacement=passage(m,focus,menu,ledger,budget,limit,settings);
            if(beliefs.inspection&&replacement)beliefs.inspection.passage=replacement.proof;
            if(replacement&&!settings.observePassage)return replacement;
          };
          if(settings.afterExhaustion)beliefs.reconsiderArrival=revise;
          else if(settings.longProjection)beliefs.longTrial=!!revise();
          else beliefs.current=revise();
        }
        if(beliefs.retryDelivery&&!beliefs.current)beliefs.reconsiderArrival=()=>beliefs.retryDelivery;
        if(settings.sameLawFirst&&!beliefs.retained&&budget.walks&&budget.edges&&budget.search){
          const laws=candidates(m,gap).next().value;
          if(laws){
            const candidate=analogy(m,laws,ledger,budget,limit);
            if(candidate){
              beliefs.firstChoice=candidate.changed;
              beliefs.comparison={...candidate.record,status:'try before projecting'};
              if(beliefs.inspection)beliefs.inspection.comparison=beliefs.comparison;
            }
          }
        }
        // The debtor of a pending measurement still needs the same
        // finite checks to evaluate its reply, even if this attempt fails.
        if(settings.realign&&!beliefs.retained&&!beliefs.firstChoice&&!beliefs.current&&
          (settings.spendReserved||!beliefs.unknown?.length)){
          const revision=realign(m,focus,menu,ledger,budget,limit,settings);
          if(revision){
            if(beliefs.inspection)beliefs.inspection.instrument=revision.proof;
            if(!settings.auditRoles){
              if(!settings.omitAssignment)beliefs.firstChoice=revision.laws;
              if(!settings.basicOrder)beliefs.trialPrice=revision;
            }
          }
        }
        if(settings.replenish&&gap.kind==='support'&&!beliefs.current&&!beliefs.retained&&
          !beliefs.firstChoice&&!beliefs.unknown?.length){
          const possible=invest(m,focus,menu,remaining,avoid,budget,ledger,limit,settings,beliefs.inspection);
          if(possible)return possible;
        }
        const primary=compose(m, beliefs, remaining, menu, avoid, budget, settings);
        if(settings.seekEarlier&&!settings.sameLawFirst&&primary){
          const next=seekEarlier(m,primary,ledger,budget,limit,settings,assume=>
            compose(m,{gap,open:[],assume,oneTrial:true,inspection:beliefs.inspection},
              remaining,menu,avoid,budget,settings));
          if(next){
            beliefs.comparison=next.proof;
            if(beliefs.inspection)beliefs.inspection.comparison=next.proof;
            if(next.plan)return next.plan;
          }
        }
        return primary;
      });
      clock.search -= clock.consultation - before;
      if(beliefs.inspection){
        const row=beliefs.inspection;
        row.after={...budget};
        if(plan)row.product={intent:plan.intent,length:plan.path.length,first:plan.path[0]};
      }
      if (plan && beliefs.support) plan.support = beliefs.support;
      resume = false;
      const width = menu.filter((d) => d <= 5).length + (menu.includes(6) ? m.live.length : 0);
      const usable = budget.search && budget.walks && budget.edges >= width;
      if (!plan && !settings.noProbe && (!settings.actionable || usable))
        plan = inquiry(m, menu, avoid, remaining, ledger, budget);
    }
    if (!plan)
      return abstain(
        !budget.walks || !budget.search || !budget.edges ? 'search-limit' : 'no-supported-project'
      );
    if (!legal(plan)) return abstain('unavailable-or-repeated');
    if (!finance(ledger, plan, remaining)) return abstain('unfunded');
    if (settings.exploreRoles && !continuing) {
      const cells = roleCells ?? m.g.cells;
      const role = measured('arbitration',()=>selectionQuestion(m, cells, open, goal, plan, menu, remaining,
        ledger, testedRoles, budget, limit, settings.examineBindings));
      if (role) {
        if(!settings.reviewProject||!relevant(role,cells))return askRole(role,cells);
        const {members,options,missing,alternative}=role;
        tracking={members,options,missing,alternative};
      }
    }
    const op = plan.path[0],
      f = measured('projection',()=>forecast(op));
    const expected = measured('projection',()=>anticipate(m, f, open));
    const { preview, terminal } = expected;
    const sign=settings.distinguishSource&&!settings.noSignTest&&m.surface?.casting&&
      measured('projection',()=>anticipateSign(m,f,budget,image.rows));
    if (settings.groundInquiry && plan.intent === 'expose')
      plan.obstruction = reasonToTest(plan, focus, open,settings.bindShortfall);
    const selection=settings.reviseControl&&op<0&&remaining>1&&
      transferTrial(m,roleCells??m.g.cells,op,goal,plan,ledger,testedRoles,budget,limit,settings.unclaimedControl);
    const inquiryKind = plan.intent === 'contrast' ? 'dedicated' : preview.shared ? 'none' : 'on-path';
    const proof = {
      at: turn,
      source: settings.direct ? 'direct' : 'model',
      world: {
        surface: m.surface,
        dimensions: [m.g.w, m.g.h],
        grid: profile.spatial.status,
        automaton: profile.condition.status,
        mixed: profile.mixed.status,
        ...(!continuing && {
          evidence: profile.evidence,
          mechanisms: m.candidates.map((row) =>
            row.map(({ from, to, range, area, chain }) => ({ from, to, range, area, chain }))
          )
        })
      },
      goals: hypotheses,
      refuted: [...refuted],
      gap,
      open,
      learned,
      role: m.state.turn,
      ...(means&&{means}),
      ...(population&&{population}),
      ...(casting&&{casting}),
      ...(sign&&{sign}),
      ...(beliefs.price&&{price:beliefs.price}),
      ...(beliefs.commitment&&{commitment:beliefs.commitment}),
      ...(beliefs.comparison&&{comparison:beliefs.comparison}),
      ...(plan.recovery&&{recovery:plan.recovery}),
      ...(beliefs.retained&&{retention:beliefs.retained.proof}),
      laws: m.live.map((row, i) => row.map((r) => m.candidates[i].indexOf(r))),
      priorChanges: trail.slice(-3),
      continuing,
      project: {
        intent: plan.intent,
        ...(selection&&{control:selection}),
        length: plan.path.length,
        assumptions: plan.assumptions,
        ...(plan.coverage && { coverage: plan.coverage }),
        ...(plan.support && { support: plan.support }),
        ...(plan.phases && !continuing && { phases: plan.phases }),
        ...(plan.enlisted && { enlisted: plan.enlisted, investigation: plan.investigation }),
        ...(plan.assigned && { assigned: plan.assigned }),
        ...(plan.pressure && {pressure:plan.pressure}),
        tests: plan.tests,
        intermediate: plan.intermediate,
        priority: plan.priority,
        conditions: plan.conditions,
        ...(plan.checkedAt != null && { checkedAt: plan.checkedAt })
      },
      inquiry: inquiryKind,
      ...(f.extent&&{extent:f.extent}),
      preview,
      calculations: ledger.records.slice(),
      cost: { ...ledger.cost },
      remaining,
      effort: { ...budget }
    };
    // Output only. A selection refers to a local participant at the time
    // of that operation. No replay, extra forecast or search is performed.
    if (settings.exportPlan)
      proof.trajectory = {
        ops: plan.path,
        agents: m.state.agents,
        centers: m.g.cells.map((t) => t.source),
        turn: m.state.turn,
        lawDomains: proof.laws,
        pending: open,
        goal: focus
      };
    if (settings.exportEvidence) proof.evidence = currentEvidence(m, turn, expected, plan, focus, open);
    const depends=dependencyTest(m,f);
    if(depends)proof.project.dependencyTest=depends;
    const rivals=readings?.length&&measured('projection',()=>previewReadings(
      m,readings,commandOf(m.g,m.state,op),budget,ledger,limit,image.rows,settings));
    if(rivals){
      proof.rivals=rivals.map(t=>t.proof);
      proof.effort={...budget};
      proof.cost={...ledger.cost};
    }
    suggestion = { op, expected, open, selection, depends, rivals, sign };
    return { command: commandOf(m.g, m.state, op), terminal, proof };
  }
  function consider(input) {
    if(requests)stageName='consider';
    record(input, ['frame', 'menu', 'remaining']);
    if (clock || !Number.isSafeInteger(input.remaining) || input.remaining < 1)
      throw Error('Out of order consideration or invalid remaining budget');
    choiceReport = contrast = undefined;
    reason = suggestion = pending = undefined;
    clock = { total: 0, projection:0, arbitration:0, sensors: 0, search: 0, consultation: 0, before: 0, actual: 0, after: 0 };
    diagnostics.push(clock);
    const proposed = stage(() => measured('before', () => {
      let proposal = propose(input);
      if(fieldReader&&!proposal&&(fieldActive||!fieldTried&&reason==='unrecognized-scene'&&!m&&!layer&&!carriers)){
        fieldTried=true;
        const capacity=limit-ledger.cost.branches;
        const offer=fieldReader.consider(input,{scene:image,ledger,budget,capacity});
        if(offer){
          fieldActive=true;
          reason=undefined;
          proposal={command:offer.command,proof:{field:offer.proof,at:turn,
            effort:{...budget},cost:{...ledger.cost}}};
        }else if(fieldActive)reason='field-without-continuation';
      }
      if (proposal && choiceReport) proposal.proof.response=choiceReport;
      if (proposal && settings.recordPremises && !layer && m && goal) {
        clock.description = 0;
        const q = suggestion?.role;
        proposal.proof.prepared = measured('description', () =>
          sharedPremises(m,goal,q?suggestion.prepared:plan,q,input.remaining));
      }
      if (windows) {
        clock.access = 0;
        const packet = measured('access', () => windows.before(
          layer ?? m, turn, proposal?.command, suggestion?.expected,
          layer ? layer.plan?.program.map(t => t.state) : plan?.foreseen, ledger.cost.branches
        ));
        clock.accessBranches = windows.spent.branches;
        clock.accessChecks = windows.spent.checks;
        if (packet) proposal.proof.access = packet;
      }
      return plain(proposal);
    }));
    clock.reason = reason;
    clock.effort = { ...budget };
    clock.branches = ledger.cost.branches + (clock.accessBranches ?? 0);
    return proposed;
  }
  function commit(input) {
    if(requests)stageName='commit';
    record(input, ['command']);
    if (!clock || pending) throw Error('Unpaired command');
    const projection = stage(() =>
      measured('actual', () => {
        const { command } = input;
        pending = { command: plain(command) };
        if(fieldActive){
          pending.field=fieldReader.commit({command});
          return plain({at:turn,field:pending.field,reason});
        }
        if (layer) {
          Object.assign(pending, actualLayer(layer, command, suggestion, ledger, settings));
          return plain({
            at: turn,
            aligned: pending.aligned,
            reason,
            forecast: pending.expected?.preview,
            ...(settings.exportEvidence &&
              pending.expected && {
                evidence: layeredEvidence(layer, turn, pending.expected, pending.aligned)
              })
          });
        }
        if (carriers) {
          Object.assign(pending,measured('projection',()=>
            prepareEffects(carriers,image,suggestion,command,turn,budget)));
          return plain({...pending,reason});
        }
        if (!m) return { at: turn, reason };
        const role = suggestion?.role;
        if (role && command.d === role.command.d && command.p?.length === 2 &&
            command.p.every((v,i)=>v===role.command.p[i])) {
          pending.aligned = true;
          pending.selection = prepareSelection(m, suggestion.cells, role);
          if (settings.resumeQuestion||settings.reviewProject) pending.prepared = suggestion.prepared;
          tracking=deferred=undefined;
          testedRoles.add(role.site);
          return plain({at:turn, aligned:true, role});
        }
        const op = publicOperation(m.g, m.state, command);
        if (op == null) return { at: turn, reason: 'unmodeled-command' };
        if(settings.reviewProject){
          const group=tracking??suggestion?.role;
          pending.probe=bindReading(group,m.state,op,contrast);
        }
        pending.aligned = op === suggestion?.op;
        if(readings?.length)
          pending.rivals=pending.aligned?suggestion.rivals:
            previewReadings(m,readings,command,budget,ledger,limit-(clock.accessBranches??0),image.rows,settings);
        if(pending.aligned&&settings.retainLaws&&plan?.intent==='complete'&&
          plan.path.length>1&&plan.assumptions&&goal?.sites)
          pending.priorLaws={model:m,role:goal.role,places:goal.sites.slice(),
            laws:m.candidates.map((rows,i)=>rows[plan.assumptions[i]])};
        if(pending.aligned&&suggestion.selection)pending.control=suggestion.selection;
        if(pending.aligned&&suggestion.depends)pending.depends=suggestion.depends;
        if(settings.carrySupply){
          const step=pending.aligned&&plan?.phases?.supply;
          extension=step?.impasse&&!(step.bank&&settings.forgetBank)?
            {from:step.impasse.from??step.observation,reviewedAt:turn}:undefined;
        }
        if(pending.aligned&&settings.reviseScope)pending.range=plan?.phases?.supply?.question;
        const open = suggestion?.open ?? unresolved(m, memory, profiles(atlas, m, imageMenu, without));
        const expected = (pending.expected = pending.aligned
          ? suggestion.expected
          : anticipate(m, forecast(op), open));
        const f = expected.forecast;
        if(settings.distinguishSource&&!settings.noSignTest&&m.surface?.casting)
          pending.sign=pending.aligned?suggestion.sign:
            measured('projection',()=>anticipateSign(m,f,budget,image.rows));
        return plain({
          ...(pending.sign&&{sign:pending.sign}),
          at: turn,
          aligned: pending.aligned,
          reason,
          forecast: expected.preview,
          ...(f.extent&&{extent:f.extent}),
          ...(pending.rivals&&{rivals:pending.rivals.map(t=>t.proof)}),
          ...(settings.exportEvidence && {
            evidence: currentEvidence(m, turn, expected, pending.aligned ? plan : undefined, goal, open)
          }),
          // Freeze the non-survivors as well. Reopening one after a
          // contradiction never uses a prediction fitted to this return.
          all: f.question.different?.length
            ? {
                columns: f.question.different,
                readings: f.question.rows.map((r) => f.question.different.map((k) => r[k]))
              }
            : undefined
        });
      })
    );
    if (windows) {
      const access = stage(() => measured('actual', () => measured('access', () =>
        windows.commit(pending.command,pending.expected,pending.aligned))));
      if (access) {
        projection.access = plain(access);
        clock.accessChecks += access.cost.checks;
      }
    }
    return projection;
  }
  function learn({ frame, credit }) {
    if(fieldActive){
      if(!credit)frameSeen=frame;
      const field=fieldReader.receive({frame,credit});
      return {field,status:field.status};
    }
    if (carriers) {
      const current=credit?undefined:read(frame);
      const result=receiveEffects(carriers,image,current,suggestion,pending,ledger,settings,budget,turn);
      if(!credit){image=current;frameSeen=current.rows;}
      return result;
    }
    if (layer) {
      const plan = layer.plan, prior = layer.state;
      const result = absorbLayers(layer, pending, { credit, frame }, ledger, settings, turn, measured);
      if (settings.functional) {
        if (settings.recoverFunctions || settings.projectFunctions) {
          layer.residual = undefined;
          if (result.aligned && result.revision && plan?.construction) {
            layer.residual = layer.state.agents.map((_,i)=>plan.program
              .filter(t=>t.d>0&&t.task.i===i).map(t=>t.d));
          }
        }
        const updates = updateVisits(layer,plan,turn,result,prior);
        if (updates) result.functions=updates;
      }
      if (!credit) frameSeen = frame.map((row) => Array.from(row));
      return result;
    }
    const { command, expected, aligned } = pending;
    if (credit) return { status: 'credit', predicted: expected?.terminal, goal: goal?.role };
    const current = read(frame);
    if (pending.selection) {
      readings=undefined;
      const result = measured('sensors', () =>
        reviseSelection(m, pending.selection, current, image.rows, ledger, settings.reviewGates?imageMenu:undefined));
      if (!result) {
        renew();
        image = current;
        frameSeen = image.rows;
        return {status:'unresolved-role',aligned:true};
      }
      if (result.model !== m) {
        // Local identifiers of conditions and participants may have changed.
        // Retain budgets, tested marks and the inherited laws kept by the rival.
        renew();
        m = result.model;
      }
      roleCells = result.cells;
      const stable = pending.prepared && !result.receipt.revised && !result.receipt.scope &&
        result.receipt.status==='retained' && sameImage(frameSeen,frame);
      if (stable) {
        // No assignment has changed, so avoid a second intervention and
        // resume at the unconsumed first step. Legality, budget and the
        // goal are rechecked on the next public observation.
        plan = pending.prepared;
        if(settings.reviewProject&&result.next){
          reviewGroup=result.next;
          result.receipt.pendingReview=result.next.options;
        }else{
          if (settings.reopenQuestion && result.next) deferred=result.next;
          result.receipt.deferred = result.next?.members.length;
          result.receipt.resumed = true;
        }
      } else undecided = result.next;
      acquired = result.bound ?? (result.receipt.revision?.kind==='participant'?[result.receipt.revision.role]:[]);
      if (settings.confirmedDynamics && result.receipt.status==='selected' && !acquired.includes(m.state.turn))
        acquired=acquired.concat(m.state.turn);
      image = current;
      frameSeen = image.rows;
      return result.receipt;
    }
    const sign=pending.sign&&measured('sensors',()=>verifySign(m,pending.sign,current.rows));
    const observation = m && measured('sensors', () => m.read(current, command.p ? image.rows : undefined));
    if (!observation || !expected) {
      const status = observation ? 'unmodeled-command' : 'unreadable';
      renew();
      image = current;
      frameSeen = image.rows;
      return { status, ...(sign&&{sign}) };
    }
    if (settings.exploreRoles) roleCells = observation.map?.cells;
    const key = stateKey(m),
      op = expected.preview.op;
    if (!seen.has(key)) seen.set(key, new Set());
    seen.get(key).add(op);
    const chosen =
      plan?.intent === 'complete' || plan?.intent === 'stage'
        ? plan.assumptions?.[m.state.turn]
        : plan?.assigned?.[m.state.turn];
    if (windows) pending.accessMap = observation.map;
    const position=observation.state?.agents?.[observation.state.turn];
    const reading=pending.probe?.fields?
      readComposite(pending.probe.fields,position,observation.map?.cells):position;
    const measuredRole=pending.probe&&updateBinding(pending.probe,reading);
    if(sealed&&pending.range)sealed.add(pending.range.who.index);
    const masking=sealed?.has(observation.state.turn);
    const received=masking?{...observation,outline:undefined}:observation;
    const dependent=readDependencies(m,pending.depends,received);
    const transfer=pending.control&&reviewTransfer(m,pending.control,received,ledger);
    const start=m.state;
    const revision=receivers&&!settings.fixedDynamics&&receiverReview(m,received,receivers,budget,settings);
    const result = absorb(m, expected, revision?.observation??received, ledger, memory, settings.fixedDynamics);
    revision?.reconcile(result);
    if(readings?.length){
      const checked=pending.rivals&&measured('sensors',()=>compareReadings(
        pending.rivals,current,command.p?image.rows:undefined,m,received,result,settings));
      readings=checked?.options;
      if(checked){
        result.distinction=checked.review;
        if(checked.selected){
          m=checked.selected;
          result.revised=true;
          memory.clear();
          tracking=deferred=reviewGroup=undecided=extension=undefined;
          if(settings.carryProof)memo={};
        }
      }
    }
    if(settings.repairSurface&&!settings.fixedDynamics&&!result.explained&&!result.scope&&
      result.distinction?.selected==null&&image&&imageMenu){
      const missing=residuals(m,start,expected.forecast,received);
      if(missing.length){
        const revision=measured('sensors',()=>rebindSurface(m,image,{start,op,point:command.p,after:current},
          missing,imageMenu,budget,ledger,settings,limit-(clock.accessBranches??0)));
        if(revision){
          result.reinterpretation={status:revision.status,...revision.trace};
          if(revision.model){
            m=revision.model;
            memory.clear();
            tracking=deferred=reviewGroup=undecided=extension=undefined;
            if(settings.carryProof)memo={};
            result.revised=true;
          }
        }
      }
    }
    if(dependent)result.dependencies=dependent;
    if(transfer){
      result.control=transfer.event;
      if(transfer.next){
        testedRoles.add(pending.control.site);
        undecided=transfer.next;
      }
    }
    if(pending.range){
      const demand=settings.mobileSupport&&plan?.phases?.supply?.demand;
      const control=demand&&settings.withholdOperation?{...settings,rejectExtent:true}:settings;
      result.extent=evaluateRange(m,result,pending.range,received,control);
      if(demand&&result.extent?.registered&&result.extent.live>0)
        acquisition={model:m,until:turn+1,sites:demand.sites.slice()};
    }
    if(masking)result.blindExtent=true;
    if(measuredRole){
      result.observation=measuredRole.event;
      if(measuredRole.event.status!=='unmeasured'){
        tracking=measuredRole.remaining;
        if(settings.reopenQuestion)deferred=tracking;
        if(pending.probe.id!=='selection'&&measuredRole.event.status==='narrowed')
          for(const [i,x]of pending.probe.group.members.entries())
            if(!x.original&&measuredRole.event.options.every(k=>!(k&(1<<i))))testedRoles.add(x.site);
      }
    }
    const retained =
      chosen != null &&
      expected.forecast.indices.includes(chosen) &&
      identify(expected.forecast.projections[chosen].state) === identify(m.state);
    if (result.learned) learned = true;
    if(pending.priorLaws&&result.learned&&!result.explained)
      heldLaws={prior:pending.priorLaws,reading:result};
    if (tracking && (result.scope || result.revised || result.status==='reopened' ||
        tracking.members.some(t=>t.original && !m.state.agents.includes(t.site)))) tracking=undefined;
    if (deferred && (result.scope || result.revised || result.status==='reopened' ||
        deferred.members.some(t=>t.original && !m.state.agents.includes(t.site)))) deferred=undefined;
    if (
      result.scope ||
      result.revised ||
      result.revealed ||
      result.left !== result.prior ||
      result.status === 'reopened'
    ) {
      trail.push({
        at: turn,
        status: result.status,
        role: result.actor,
        left: result.left,
        revealed: result.revealed,
        revised: result.revised,
        scope: result.scope
      });
    }
    const relevant =
      aligned &&
      result.explained &&
      !expected.terminal &&
      result.status !== 'reopened' &&
      plan.path.length > 1;
    const changed = result.revealed || result.revised;
    if (
      settings.revalidate &&
      relevant &&
      changed &&
      !result.scope &&
      (retained || expected.preview.shared)
    ) {
      result.recheck = revalidate(m, plan, budget, ledger, measured, settings.essentialOnly);
      if (result.recheck.keep) plan.checkedAt = turn;
    }
    // Separate control. Delay reconsideration until a forecast actually fails.
    const unchecked = settings.keepUntilConflict && !result.scope && plan?.intent === 'complete';
    const accepted = relevant && (!changed || result.recheck?.keep === true || unchecked);
    const progress = !!accepted && (expected.preview.shared || retained);
    const recovery = settings.recoverOrder&&!aligned&&result.explained&&!changed&&!result.scope&&
      result.status!=='reopened'&&plan&&measured('search',()=>recoverOrder(
        m,start,plan,op,budget,ledger,settings,limit-(clock.accessBranches??0)));
    if(recovery?.proof)result.recovery=recovery.proof;
    if(recovery?.renewed){
      plan=recovery.renewed;
      resume=false;
    }else if (progress) {
      if(plan.recovery)delete plan.recovery;
      plan.path.shift();
      plan.footprint?.shift();
      plan.foreseen?.shift();
      plan.probeStates?.shift();
      if (plan.intent === 'expose')
        plan.assumptions = plan.assumptions
          .filter((a) => a.step > 0)
          .map((a) => ({ ...a, step: a.step - 1 }));
    } else {
      resume =
        !!accepted && plan.intent === 'expose' && !result.changed.length && result.left < result.prior;
      plan = undefined;
    }
    image = current;
    frameSeen = image.rows;
    return { ...result, ...(sign&&{sign}), continued: progress, resume, aligned };
  }
  function receive(input) {
    if(requests)stageName='receive';
    record(input, ['credit'], ['frame', 'menu']);
    if (!pending || typeof input.credit !== 'boolean' || (!input.credit && !input.frame))
      throw Error('Unpaired observation');
    const start = ledger.records.length;
    const answer = stage(() =>
      measured('after', () => {
        const result = learn(input);
        if (windows) {
          const review = measured('access', () => windows.after(layer ?? m, {
            credit: input.credit, readable: layer ? !!result.actual : !!pending.accessMap,
            map: pending.accessMap, latent: result.latent, invalidated: result.status === 'reference'
          }));
          if (review) result.accessReview = review;
        }
        return plain({ ...result, at: turn, calculations: ledger.records.slice(start), cost: ledger.cost });
      })
    );
    clock.branches = ledger.cost.branches + (clock.accessBranches ?? 0);
    if (windows && clock.branches > limit) throw Error('Access exceeded shared query budget');
    clock.effort = { ...budget };
    clock = pending = suggestion = ledger = undefined;
    turn++;
    return answer;
  }
  function report() {
    return plain({
      reason,
      turn,
      budget,
      diagnostics,
      ...(requests&&{requests}),
      ...(projections&&{projections}),
      latest: ledger?.records,
      ...(settings.effectAccess && {effects}),
      ...(layer
        ? { layered: true, laws: layer.rules.laws, revisions: layer.changes,
          ...(layer.orientation&&{orientation:layer.orientation}),
          ...(settings.functional && { attempt: layer.attempt }) }
        : { laws: m?.live.map((row, i) => row.map((r) => m.candidates[i].indexOf(r))) }),
      refuted: [...refuted],
      goal,
      learned,
      trail
    });
  }
  // A read-only copy of the public cost counters. No objective or
  // candidate inputs can enter. An external comparison may only debit
  // additional transitions before the actual operation is committed.
  function effort(){
    const last=diagnostics.at(-1);
    return {reason:last?.reason,branches:last?.branches??0,
      effort:{...(clock?budget:last?.effort??budget)}};
  }
  function debit(count){
    if(!clock||pending||!Number.isSafeInteger(count)||count<1||count>budget.edges)
      throw Error('Invalid comparison cost');
    budget.edges-=count;
    clock.effort.edges=budget.edges;
  }
  return Object.freeze({ consider, commit, receive, boundary, report,
    ...(settings.reportEffort && {effort,debit}),
    ...(fieldReader?.dropLastInference&&{dropLastInference:fieldReader.dropLastInference}),
    ...(windows && { access: () => windows.read() }) });
}
