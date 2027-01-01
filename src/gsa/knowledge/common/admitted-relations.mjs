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
const flags=['passive','unlinked','flat','reverse','direct','first','frozen','ignoreConflict',
  'enumerate','systematic','disable','late','unreserved','ignoreStock','freshInvestigation','noMovement',
  'noRefocus','looseRefocus','observeRefocus','noRevision','noAffinity','invertMotion','unitary','speculative','noFactoring','noCross','noOrder','ignoreOrbit',
  'noTime','uniformTime','noSettlement','nearest','noOcclusion','tickOnRefusal','keepTransient','noFutureReserve','noVariation','noResourceGuide'];
const domain={incidence,carried,facets,meeting};
export function admission({lessons,controls}){
  if(!controls||Object.keys(controls).some(t=>!flags.includes(t)||controls[t]!==true))
    throw Error('Invalid study controls');
  const options=Object.freeze({...controls});
  const validated=validateLessons(lessons),allows=permits(validated);
  if(options.disable)return;
  const known=[...new Set(validated.map(t=>t.proposition.kind))];
  let current,initial,tried=false,sampled=false;
  function reset(){current=initial=undefined;tried=sampled=false}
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
      if(!current)return {sense:g.stats,stop:'no-grounded-comparison'};
      available.set('registration',current);
      return {sense:g.stats,features:current.features};
    }
    const h=available.get('response')?.law;
    if(!available.has('registration')&&!sampled&&!options.noMovement&&h?.mode==='move'){
      sampled=true;
      const g=generation(cost,'observe-inscription');
      current=carried.perceive(scene,menu,g,h,!options.noTime);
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
    const stable=meeting.occupancy(current,h,cost,options,allows);
    return {continuing:true,...stable&&{stable}};
  }
  function prepare(requests,state,ctx,record){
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
    const consult=x.mode==='meeting'?synchronization:x.mode==='carried'?passage:x.mode==='facets'?decomposition:answer;
    const proof=consult(request,cost,{join:!options.first,equipped:options.direct,reverse:options.reverse,flat:options.flat},4);
    record.consultation={request,proof};
    if(!proof.permission){record.stop='no-connected-means';return}
    if(options.unlinked){record.stop='binding-withheld';return}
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
  return {reset,observe,prepare,contribute,late:!!options.late,unreserved:!!options.unreserved,
    reconsider:(...args)=>reconsider(...args,options),
    project:(x,...args)=>domain[x.mode].anticipate(x,...args),
    check:(x,before,after,t,cost)=>domain[x.mode].reflect(x,before,after,t,cost,options)
  };
}
