// An optional extension to the common model. Evidence enters before
// the ordinary agenda. An inquiry can exist without an admitted means.
// All modalities use the same comparison, cost and emission boundary.
import {validateLessons,permits} from './extended-lessons.mjs';
import {compileQuestion} from './question-methods.mjs';
import {generation} from './generation.mjs';
import * as incidence from './reflected-influence.mjs';

import * as carried from './carried-discrepancy.mjs';
import * as facets from './separable-attributes.mjs';

import {reconsider} from './reconsider-motion.mjs';

import * as aperture from './recover-view.mjs';
import {intraRun} from './carry-affordance.mjs';
import * as meeting from './temporal-discrepancy.mjs';

const implications=[
  ['linked-pairs','common-vocabulary','two-fields','correspondence'],
  ['basis','opposed-offsets','expression'],
  ['editable','local-interface','intervention'],
  ['contribution','linked-pairs','basis'],
  ['change-disagreement','contribution','aggregation','editable']
];
const answer=compileQuestion(implications);
const passage=compileQuestion([
  ['local-scale','equivalence','comparable-extents'],
  ['indirect-effect','action','encounter','remote-edit'],
  ['possible-return','moving-entity','recurrence'],
  ['change-disagreement','local-scale','possible-return','indirect-effect']
]);
const decomposition=compileQuestion([
  ['compare-facets','equivalence','comparable-extents'],
  ['hypothesize-facet','independent-quantities','action','unresolved-attribute'],
  ['access-intervention','moving-entity','accessible-intervention','recurrence'],
  ['change-disagreement','compare-facets','access-intervention','hypothesize-facet']
]);
const synchronization=compileQuestion([
  ['pursuit','moving-entity','possible-coincidence','encounter'],
  ['current-reference','collection','distinct-references','equivalence'],
  ['test-access','action','accessible-intervention','recurrence'],
  ['change-disagreement','current-reference','test-access','pursuit']
]);
const recovery=compileQuestion([
  ['anchor','moving-entity','stable-anchor','equivalence'],
  ['other-view','visibility','changing-window'],
  ['edits','recurrence','action','unresolved-attribute'],
  ['change-disagreement','anchor','other-view','edits']
]);
import {populationDemand} from './response-populations.mjs';
import * as relays from './contextual-influence.mjs';
const propagate=compileQuestion([
  ['possible-dependence','coupling','possible-mediators','separated-banks'],
  ['recombine','dependence','repeated-addresses','intervention'],
  ['change-disagreement','possible-dependence','recombine']
]);
import * as categories from './applied-classes.mjs';
const inferLabel=compileQuestion([
  ['separate','distinction','labelled-groups','descriptive-attributes'],
  ['transfer','designation','comparable-query','labelled-groups'],
  ['change-disagreement','separate','transfer']
]);
import {possibleLabels} from './labelled-collections.mjs';
import {perceive as illustrations} from './illustrated-parts.mjs';
import * as surfaces from './staged-application.mjs';

import * as allocations from './trial-bindings.mjs';
const accountForReport=compileQuestion([
  ['populate','availability','parallel-fields','replaceable-contents'],
  ['compare-locally','allocation','separate-readout','common-slots'],
  ['change-disagreement','populate','compare-locally','repeatable-input']
]);
import * as networks from './collective-extent.mjs';
const conform=compileQuestion([
  ['size-bounds','projection','shared-contribution','crossed-tallies'],
  ['reached-part','extent','ordered-sites','one-origin'],
  ['change-disagreement','size-bounds','reached-part','comparable-extents']
]);
import * as streams from './sequence-coordination.mjs';
const covering=compileQuestion([
  ['bind-sign','succession','ordered-sites','active-border'],
  ['joint-effects','synchrony','finite-alphabet','discrete-control'],
  ['change-disagreement','bind-sign','joint-effects','bounded-row']
]);
import * as supply from './conditional-supply.mjs';
const replenish=compileQuestion([
  ['select-scope','faceting','parallel-scopes','shared-vocabulary'],
  ['maintain','persistence','open-receivers','consumable-offers'],
  ['change-disagreement','select-scope','maintain']
]);
import * as serial from './serial-exchange.mjs';
import {createBindings} from './conditional-signs.mjs';
const reciprocate=compileQuestion([
  ['orient-sign','expression','separate-repetitions','signed-changes'],
  ['read-order','succession','ordered-sites','active-border'],
  ['joint-reply','reciprocity','contact','other-series','common-vocabulary'],
  ['change-disagreement','orient-sign','read-order','joint-reply']
]);
import * as cohorts from './cohort-exchange.mjs';
const reconcile=compileQuestion([
  ['population-evidence','inventory','two-representations','separate-readout'],
  ['transfer-by-contact','passage','contact','aligned-sites'],
  ['recover-frame','equivalence','translated-subsets'],
  ['change-disagreement','population-evidence','transfer-by-contact','recover-frame']
]);
import * as patterns from './projected-sequences.mjs';
const extend=compileQuestion([
  ['consider-extension','repeated-groups','progression','parallel-examples'],
  ['consider-extension','repeated-groups','progression','confirmed-before'],
  ['possible-address','support','exposed-in-order'],
  ['change-disagreement','consider-extension','possible-address','comparable-extents']
]);
import * as scripts from './translated-actions.mjs';
import {exchange} from './measured-transformations.mjs';
const realize=compileQuestion([
  ['possible-translation','equivalence','aligned-scales'],
  ['possible-input','transcription','writable-support'],
  ['change-disagreement','possible-input','possible-translation','mobile-pair','opening']
]);
import * as transport from './transport-obligations.mjs';
import {continuity} from './transport-evidence.mjs';
const deliver=compileQuestion([
  ['compatible-site','reception','vacant-receiver'],
  ['mobile-command','directional-control','unassigned-mobile'],
  ['change-disagreement','compatible-site','mobile-command']
]);
import * as scoped from './scope-experiments.mjs';
const individuate=compileQuestion([
  ['common-alphabet','corresponding-vocabularies','point-command'],
  ['eligible-subset','partitioned-recipients','receptionWindow'],
  ['change-disagreement','common-alphabet','eligible-subset']
]);
import * as sustained from './sustained-operation.mjs';
const preserve=compileQuestion([
  ['timed-availability','repeated-gauges','duration'],
  ['body-in-motion','distinct-miniature','directional-control'],
  ['change-disagreement','body-in-motion','timed-availability','other-bodies']
]);
import * as indexed from './addressed-comparison.mjs';
const sampleView=compileQuestion([
  ['available-selector','point-command','comparable-order'],
  ['recognizable-reference','two-framed-scales','parallelView'],
  ['recognizable-reference','potential-succession','recurringWitness'],
  ['change-disagreement','available-selector','recognizable-reference']
]);
const flags=['noReframe','fixedHue','fixedScale','fixedPose','singleSource','unselectedOnly',
  'skipReference','oneStroke','allPast','reflection','freshScale','strictIndicator','smallestOnly',
  'ignoreCounter','outerWitness','blindMark','unmarkedOrder','freshView','directView','firstAtom','sequential','descending','onlyAdjacent','ignoreViewValue',
  'suppressView','inheritedView','reverseView',
  'noRecovery','noRefusal','fixedMargin','noDurationValue','withholdDuration','directDuration','inheritedDuration','reverseDuration','defaultDuration',
  'instantOnly','quiet','returnFree','constantRange','noMargin','reverseMotion','retainPlan',
  'individualOnly','spendReserve','noReceptionValue','directReception','inheritedReception','withholdReception','reverseReception',
  'noBreadth','noWider','noPoint','reverseMembership','ignoreSilence','silenceMeansOutside',
  'fallbackProjection','fixedProfiles','inheritedProjection','withholdProjection','reverseProfiles','pureReading','noOtherBoundary','indifferentSeat','solidBoundary','noTransportRevision','noTransportMemory',
  'noComparisons','oneImpulse','keepArrivals','noReflection','oneWayExtent','noResidual','unobstructedRay','unmarkedSeat','fixedUnit',
  'uncoupledActions','noAim','reverseInscription','noRetry','forgetChanges','literalMotif','loosePlacement','forgetConvention','laterExample','singleParticipant',
  'ignoreBlock','reverseEqual','oneRound','local','physicalAxes','blindToSignals','unboundedReach','commonReach','noLinkedExit','fixedAttribute',
  'reverseTraversal','noFocusPreference','firstPath','ignoreOpportunities','ignoreCoverage','oneContact','singleExposure','noSignLearning','forgetSign','noSilentSign','noRolePrior','ignoreWitnesses','ignoreHazards','onceOnlySequence','reverseSequence',
  'invertDirections','reverseKeys','firstSequence','withholdCategory','measureRank','firstInformative','lowestInformative','compareClassification','lateAbstention','lateLiteral','lateNeighbor','measureMultiplicity','unitContributions','rejectMultiple',
  'toggleOnly','cumulativeOnly','eachOccurrence','onceOnly','poolFields','firstField','lastField','mergedFields','privateScope','invertOffers','individualOffers','fixedCourse','instantSupply','indifferent','fixedFacets','oneLaw','initialAutonomy','overlapFirst','rigidLexicon','noLexicon','noWordRevision','independentWords','noProtection','separateWords','reverseWords','immediateWord','dropFirstAxis','dropSecondAxis','reverseExtent','onlyPoint','noDiscrimination','fixedExtent','priorOnly','nextOnly','withdrawPair','scopeOnly','noPairedProbe','noHorizon','firstPossible','fixedLocation','latestOnly','withoutPlace','withoutQuantity','withholdRanking','withholdContrast','noContrast','noJointTests','noInclusion','noSpare','noUnion','noRoleCheck','noRelevance','noReopen',
  'joinedOnly','onlyObjects','explicitOnly','neutralReadings','cutClassInfluence','noClassMeasure','atomic','noVariety','noFrequency','noSequence','noFacetOrder','noComparison','reestimate','noSharedTest','noReceipt','noProofCheck','noReserve','noOther','lowFirst','noContours','noPropagation','orderedOnly','keepFit','noLearnedRows','independentQueries','useConjectures','passive','unlinked','flat','reverse','direct','first','frozen','ignoreConflict',
  'enumerate','systematic','disable','late','unreserved','ignoreStock','freshInvestigation','noMovement',
  'noRefocus','looseRefocus','observeRefocus','noRevision','noAffinity','invertMotion','unitary','speculative','noFactoring','noCross','noOrder','ignoreOrbit',
  'noTime','uniformTime','noSettlement','nearest','noOcclusion','tickOnRefusal','keepTransient','noFutureReserve','noVariation','noResourceGuide','noCarry','noPriorRole','noPriorDisplacement','noPriorOrder','localOnly','noClock','routeSupply','noFinishBudget','solidEdge','noRangeRepair','separateGeometry','cancelOnDiscovery','eraseView','noSchema','ignoreNewArea'];
const domain={indexed,sustained,scoped,transport,scripts,patterns,cohorts,serial,supply,streams,networks,allocations,surfaces,categories,relays,incidence,carried,facets,meeting,aperture};
export function admission({lessons,controls}){
  if(!controls||Object.keys(controls).some(t=>!flags.includes(t)||controls[t]!==true))
    throw Error('Invalid study controls');
  const options=Object.freeze({...controls});
  const validated=validateLessons(lessons),allows=permits(validated);
  if(options.disable)return;
  const known=[...new Set(validated.map(t=>t.proposition.kind))];
  let current,initial,tried=false,sampled=false;
  const experience=allows('visibility','accumulate')&&!options.noCarry?intraRun():null;
  const matrix=known.includes('coupling')&&!options.noLearnedRows?relays.prepareInheritance():null;
  const dictionary=known.includes('succession')&&!options.noLexicon?streams.createLexicon():null;
  const inherited=known.includes('progression')&&!options.forgetConvention?patterns.convention():null;
  const effects=known.includes('transcription')&&!options.forgetChanges?exchange():null;
  const impulses=known.includes('reception')&&!options.noTransportMemory?continuity():null;
  const signs=known.includes('reciprocity')&&!options.noSignLearning?createBindings():null;
  function reset(revoked){
    impulses?.boundary(revoked);
    inherited?.boundary(revoked);
    effects?.boundary(revoked);
    signs?.boundary(revoked);
    dictionary?.boundary(revoked);
    matrix?.boundary(revoked);
    experience?.boundary(revoked);
    current=initial=undefined;tried=sampled=false;
  }
  function share(x,h,cost){
    if(x.mode!=='aperture'||!h||!allows('visibility','accumulate')||options.passive||options.unlinked||options.separateGeometry)return;
    const g=generation(cost,'visible-support');
    if(!g.spend('links',x.sites.size))return;
    const accessible=new Set(),transient=new Set();
    for(const [id,u]of x.sites)if(u.open){
      accessible.add(id);
      if(u.token&&x.labels.get(u.token)?.mobile)transient.add(id);
    }
    h.occupancy={accessible,transient};
    return {work:g.stats,known:accessible.size,moving:transient.size};
  }
  function observe(state,menu,cost){
    const {available,scene}=state;
    if(!tried){
      // The generic contrast channel opens only where the more structured
      // models have no grounded explanation. Do not select a game or level.
      if(!options.systematic&&!available.has('response'))return;
      tried=true;
      initial=scene;
      const g=generation(cost,'observe-reference');
      current=incidence.perceive(scene,menu,g);
      if(!current&&known.includes('coupling'))current=relays.perceive(scene,menu,g,matrix,options,allows);
      if(!current){
        const classify=known.includes('designation')||known.includes('distinction');
        const staged=known.includes('scope')||known.includes('binding');
        if(classify||staged){
          const palettes=possibleLabels(scene,menu,g);
          if(classify)current=categories.perceive(scene,menu,g,palettes);
          if(!current&&staged)current=illustrations(scene,menu,g,options,palettes);
        }
      }
      if(!current&&(known.includes('allocation')||known.includes('availability')))
        current=allocations.perceive(scene,menu,g);
      if(!current&&(known.includes('projection')||known.includes('extent')))
        current=networks.perceive(scene,menu,g);
      if(!current&&(known.includes('succession')||known.includes('synchrony')))
        current=streams.perceive(scene,menu,g,dictionary,options);
      if(!current&&(known.includes('faceting')||known.includes('persistence')))
        current=supply.perceive(scene,menu,g,options);
      if(!current&&(known.includes('reciprocity')||known.includes('contact')))
        current=serial.perceive(scene,menu,g,signs,options);
      if(!current&&(known.includes('inventory')||known.includes('passage')))
        current=cohorts.perceive(scene,menu,g,options);
      if(!current&&(known.includes('progression')||known.includes('support')))
        current=patterns.perceive(scene,menu,g,inherited,options);
      if(!current&&known.includes('transcription'))
        current=scripts.perceive(scene,menu,g,effects,options);
      if(!current&&known.includes('reception'))
        current=transport.perceive(scene,menu,g,impulses);
      if(!current&&known.includes('receptionWindow'))
        current=scoped.perceive(scene,menu,g);
      if(!current&&known.includes('duration'))
        current=sustained.perceive(scene,menu,g);
      if(!current&&known.includes('parallelView'))
        current=indexed.perceive(scene,menu,g,options,known.includes('recurringWitness'));
      if(!current)return {sense:g.stats,stop:'no-grounded-comparison'};
      available.set('registration',current);
      return {sense:g.stats,features:current.features};
    }
    const h=available.get('response')?.law;
    if(!available.has('registration')&&!sampled&&!options.noMovement&&h?.mode==='move'){
      sampled=true;
      const g=generation(cost,'observe-inscription');
      current=carried.perceive(scene,menu,g,h,!options.noTime);
      if(!current&&known.includes('visibility')){
        const prior=experience?.lookup(h,g);
        current=aperture.perceive(scene,initial,h,menu,prior,g,options);
        if(current){
          initial=undefined;
          available.set('registration',current);
          const shared=share(current,h,cost);
          return {sense:g.stats,features:current.features,aperture:current.support,prior:!!prior,...shared&&{shared}};
        }
      }
      if(!current)return {sense:g.stats,stop:'no-comparable-reading'};
      const facetsSeen=!options.noFactoring&&facets.factor(current,h,scene,g);
      const recurring=current.alternatives&&meeting.begin(current,scene,initial,g,options);
      initial=undefined;
      if(current.alternatives&&!recurring){
        current=undefined;return {sense:g.stats,stop:'competing-references'};
      }
      available.set('registration',current);
      const stable=meeting.occupancy(current,h,cost,options,allows);
      return {sense:g.stats,features:current.features,...stable&&{stable},...recurring&&{recurring},...facetsSeen&&{facets:facetsSeen}};
    }
    if(!available.has('registration')){current=undefined;return}
    delete current.projection;
    if(current.mode==='indexed'||current.mode==='sustained'||current.mode==='scoped'||current.mode==='transport'||current.mode==='scripts'||current.mode==='patterns'||current.mode==='cohorts'||current.mode==='serial'||current.mode==='supply'||current.mode==='streams'||current.mode==='networks'||current.mode==='allocations'||current.mode==='surfaces')return domain[current.mode].reanchor(current,scene,menu,cost);
    const stable=meeting.occupancy(current,h,cost,options,allows);
    const shared=share(current,h,cost);
    return {continuing:true,...stable&&{stable},...shared&&{shared}};
  }
  function prepare(requests,state,ctx,record,competing){
    const x=state.available.get('registration');
    if(x!==current||!record||requests.length!==1)throw Error('Unbound discrepancy');
    const {cost,remaining}=ctx,r=requests[0];
    const g=generation(cost,'transmitted-relation');
    record.formation=g.stats;
    record.need=r.condition.condition;
    record.eligible=known;
    if(x.mode==='carried'&&!x.services.size){record.stop='no-observed-influence';return}
    if(!g.spend('inspected',validated.length+known.length))return;
    const subject=r.ref;
    const facts=[...x.features,...known];
    const request={relation:'change-disagreement',subject,known:facts,remaining};
    const consult=x.mode==='indexed'?sampleView:x.mode==='sustained'?preserve:x.mode==='scoped'?individuate:x.mode==='transport'?deliver:x.mode==='scripts'?realize:x.mode==='patterns'?extend:x.mode==='cohorts'?reconcile:x.mode==='serial'?reciprocate:x.mode==='supply'?replenish:x.mode==='streams'?covering:x.mode==='networks'?conform:x.mode==='allocations'?accountForReport:x.mode==='categories'||x.mode==='surfaces'?inferLabel:x.mode==='relays'?propagate:x.mode==='aperture'?recovery:x.mode==='meeting'?synchronization:x.mode==='carried'?passage:x.mode==='facets'?decomposition:answer;
    const proof=consult(request,cost,{join:!options.first,equipped:options.direct,reverse:options.reverse,flat:options.flat},4);
    record.consultation={request,proof};
    if(!proof.permission){record.stop='no-connected-means';return}
    if(options.unlinked){record.stop='binding-withheld';return}
    if(competing&&relays.canObserve(x,competing,g,record))return;
    const offer=domain[x.mode].construct(x,r,ctx,allows,g,options,record);
    if(!offer){record.stop??='bounded-formation';return}
    return offer;
  }
  function contribute(offer,built){
    if(!offer)return;
    built.eligible++;
    if(built.offers.length){
      offer.conditioned=true;offer.watch=!!options.passive;
    }else if(options.passive)offer.measureOnly=true;
    built.offers.push(offer);
  }
  // A second address test can complete the previously pending comparison.
  // The pending population question has a separate check after the action.
  function pending(state){
    const x=state.available.get('registration');
    if(!x||x.mode!=='relays'||options.noReceipt||options.unlinked)return;
    const h=state.available.get('response');
    const compare=h?.firstScreen&&h.history&&!h.law;
    const room=x.verification??={};
    if(options.noProofCheck)delete room.prior;
    delete room.next;
    // One comparison, a read of an independently chosen command,
    // and the room previously charged for the corresponding return.
    room.keep=2+(compare&&!options.noReserve?populationDemand:0);
    return room;
  }
  function offeredTest(state){
    const x=state.available.get('registration');
    return !options.noSharedTest&&!options.noOther&&x?.mode==='relays'&&
      x.other&&!!state.available.get('response')?.law?.matrix;
  }
  return {reset,observe,prepare,contribute,pending,offeredTest,settle:(x,c)=>x.mode==='indexed'||x.mode==='sustained'||x.mode==='scoped'?undefined:x.mode==='transport'?impulses?.settle(x,c):x.mode==='scripts'?effects?.settle(x,c):x.mode==='patterns'?inherited?.settle(x,c):x.mode==='cohorts'?undefined:x.mode==='serial'?signs?.settle(x,c):x.mode==='supply'?undefined:x.mode==='streams'?dictionary?.settle(x,c):x.mode==='networks'||x.mode==='allocations'||x.mode==='categories'?undefined:x.mode==='relays'?matrix?.settle(x,c):experience?.settle(x,c),late:!!options.late,unreserved:!!options.unreserved,
    reconsider:(...args)=>reconsider(...args,options),
    project:(x,...args)=>domain[x.mode].anticipate(x,...args),
    check:(x,before,after,t,cost)=>domain[x.mode].reflect(x,before,after,t,cost,options)
  };
}
