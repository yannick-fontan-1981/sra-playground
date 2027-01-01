// An optional extension to the common model. Evidence enters before
// the ordinary agenda. An inquiry can exist without an admitted means.
// All modalities use the same comparison, cost and emission boundary.
import {validateLessons,permits} from './lesson-contract.mjs';
import {compileQuestion} from './question-methods.mjs';
import {generation} from './generation.mjs';
import * as incidence from './reflected-influence.mjs';

const implications=[
  ['linked-pairs','common-vocabulary','two-fields','correspondence'],
  ['basis','opposed-offsets','expression'],
  ['editable','local-interface','intervention'],
  ['contribution','linked-pairs','basis'],
  ['change-disagreement','contribution','aggregation','editable']
];
const answer=compileQuestion(implications);
const flags=['passive','unlinked','flat','reverse','direct','first','frozen','ignoreConflict',
  'enumerate','systematic','disable','late','unreserved'];
const domain={incidence};
export function admission({lessons,controls}){
  if(!controls||Object.keys(controls).some(t=>!flags.includes(t)||controls[t]!==true))
    throw Error('Invalid study controls');
  const options=Object.freeze({...controls});
  const validated=validateLessons(lessons),allows=permits(validated);
  if(options.disable)return;
  const known=[...new Set(validated.map(t=>t.proposition.kind))];
  let current,tried=false;
  function reset(){current=undefined;tried=false}
  function observe(state,menu,cost){
    const {available,scene}=state;
    if(!tried){
      // The generic contrast channel opens only where the more structured
      // models have no grounded explanation. Do not select a game or level.
      if(!options.systematic&&!available.has('response'))return;
      tried=true;
      const g=generation(cost,'observe-reference');
      current=incidence.perceive(scene,menu,g);
      if(!current)return {sense:g.stats,stop:'no-grounded-comparison'};
      available.set('registration',current);
      return {sense:g.stats,features:current.features};
    }
    if(!available.has('registration')){current=undefined;return}
    delete current.projection;
    return {continuing:true};
  }
  function prepare(requests,state,ctx,record){
    const x=state.available.get('registration');
    if(x!==current||!record||requests.length!==1)throw Error('Unbound discrepancy');
    const {cost,remaining}=ctx,r=requests[0];
    const g=generation(cost,'transmitted-relation');
    record.formation=g.stats;
    record.need=r.condition.condition;
    record.eligible=known;
    if(!g.spend('inspected',validated.length+known.length))return;
    const subject=r.ref;
    const facts=[...x.features,...known];
    const request={relation:'change-disagreement',subject,known:facts,remaining};
    const proof=answer(request,cost,{join:!options.first,equipped:options.direct,reverse:options.reverse,flat:options.flat},4);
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
    project:(x,...args)=>domain[x.mode].anticipate(x,...args),
    check:(x,before,after,t,cost)=>domain[x.mode].reflect(x,before,after,t,cost,options)
  };
}
