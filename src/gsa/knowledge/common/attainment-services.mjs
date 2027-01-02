// A search order is defeasible. A receipt about two bodies licenses
// neither control of the other body nor a promise that it will stay put.
import {immutable} from './knowledge.mjs';
import {generation} from './generation.mjs';
import {indexServices} from './service-properties.mjs';
import {assemble} from './obligation-profiles.mjs';

function port(kind,unit,phase='after'){
  return {kind,unit,phase,select:'whole',type:'estimate',
    space:'one-episode@'+unit,meaning:'relative'};
}
export const request=port('residual','effort','projected');
const atRisk=port('exposure','participant');
const satisfied=port('satisfaction','obligation','projected');
const register=port('correspondence','participant');
const comparable=port('motion','participant');
const definitions=[
  ['reversible',request,[satisfied,atRisk],['joint-end','open-restoration'],2,
    'value a satisfied part without closing any successor','restoration after detour',
    'temporary aim','compare to the same search with no partial credit'],
  ['membership',satisfied,[],['distinct-places','interchangeable'],1,
    'count covered sites once','transfer of a site between holders',
    'identity owed','exchange the occupants'],
  ['assignment',satisfied,[],['distinct-places','specific','observed-assignment'],2,
    'count covered sites with the required holders','a role-specific commitment',
    'unproven assignment','exchange two incompatible holders'],
  ['registered',register,[],['same-support','indexed-actors'],1,
    'relate identities across consecutive readings','stable participants',
    'new view','swap the reading order without a correspondence'],
  ['variation',comparable,[register],['observed-change'],1,
    'compare displacements on one support','same reference',
    'moving frame','translate the view without moving an object'],
  ['shared',atRisk,[comparable],['joint-translation'],1,
    'expose two beneficiaries of one displacement','separate identities',
    'motion of only one participant','hold one of the actors fixed'],
  ['loss',atRisk,[comparable],['third-party-release'],2,
    'detect loss by another holder during intervention','same final obligation',
    'replacement already in place','keep the vacated site covered'],
  ['contact',port('exposure','participant','during'),[register],['observed-change'],1,
    'mark proximity during travel','instant of encounter',
    'contact ended','inspect the configuration after the gesture']
];

const parent=['do not certify a plan from its priority','retain a path to undo a result',
  'confirm the state after each gesture'];
export function profiles({inherited=false}={}){
  return definitions.map(([id,effect,requires,conditions,order,operation,keep,risk,contrast])=>{
    const generic=inherited&&effect!==request;
    const assumptions=generic?[]:conditions;
    return immutable({id,subject:'shared partial result',parent:'conditional effect',
      effect:generic?{...effect,meaning:'unspecialized'}:effect,requires,assumptions,
      inherits:{roles:['requirement','holder','interfering actor','observer'],unit:effect.unit,guarantees:parent},
      precise:generic?[]:[{operation,phase:effect.phase}],adds:assumptions,
      invalidates:[risk,'change of support','lost registration','boundary'],
      protects:[...parent,keep],threatens:[risk],exceptions:[risk],
      hints:generic?[]:[operation],authority:'order of search only',
      order:'establish comparability then assess each predicted resting state',
      conversion:'scale contributions in the same distance unit as remaining effort',
      complementary:requires,substitutes:'any producer with compatible scope, time, evidence and unit',
      horizon:'same episode and frame until a contradictory observation',
      contrast,price:{order,unit:'ordinal on admissible alternatives, shared account'},
      risk:'mistaking a reversible local success for an invariant'});
  });
}

function direct(f){
  const i=f.interchangeable?'membership':f.specific&&f['observed-assignment']?'assignment':null;
  const k=f['joint-translation']?'shared':f['third-party-release']?'loss':null;
  if(!i||!k||!f['distinct-places']||!f['same-support']||!f['indexed-actors']||
    !f['observed-change']||!f['joint-end']||!f['open-restoration'])return [];
  return [i,'registered','variation',k,'reversible'];
}

export function consult(facts,cost,options={}){
  const g=generation(cost,'assess-residual');
  const context=Object.fromEntries(Object.entries(facts).map(([k,v])=>[k,
    v==null?'unknown':v?'established':'contradicted']));
  if(!g.spend('formed',Object.keys(context).length+definitions.length))return;
  if(options.directAttainment){
    const selected=direct(facts);
    return {direct:true,request,context,supported:!!selected.length,selected,work:g.stats};
  }
  const rows=profiles({inherited:options.inheritedAttainment});
  if(options.reverseAttainment)rows.reverse();
  const pool=indexServices(rows,cost);
  if(!pool.index)return;
  const proof=assemble(pool.index,request,context,cost,g);
  if(options.withholdAttainment){
    proof.suppressed=proof.selected;proof.selected=[];proof.supported=false;
  }
  return {...proof,request,context,work:g.stats,indexWork:pool.work};
}
