// Declarative contracts for provisional estimates. The host pays for
// lookup, failed alternatives and verification from its current account.
import {immutable} from './knowledge.mjs';
import {generation} from './generation.mjs';
import {indexServices} from './service-properties.mjs';
import {assemble} from './obligation-profiles.mjs';

export function port(kind,unit,phase='after'){
  return {kind,unit,phase,select:'whole',type:'estimate',
    space:'one-episode@'+unit,meaning:'relative'};
}

export function publish(spec,{inherited=false}={}){
  const {request,definitions,parent,roles,subject,orderOfProof,conversion,horizon,riskOfUse}=spec;
  return definitions.map(([id,effect,requires,conditions,order,operation,keep,risk,contrast])=>{
    const generic=inherited&&effect!==request;
    const assumptions=generic?[]:conditions;
    return immutable({id,subject,parent:'conditional effect',
      effect:generic?{...effect,meaning:'unspecialized'}:effect,requires,assumptions,
      inherits:{roles,unit:effect.unit,guarantees:parent},
      precise:generic?[]:[{operation,phase:effect.phase}],adds:assumptions,
      invalidates:[risk,...spec.invalidate,'boundary'],
      protects:[...parent,keep],threatens:[risk],exceptions:[risk],
      hints:generic?[]:[operation],authority:'order of search only',
      order:orderOfProof,
      conversion,
      complementary:requires,substitutes:'any producer with compatible scope, time, evidence and unit',
      horizon,
      contrast,price:{order,unit:'ordinal on admissible alternatives, shared account'},
      risk:riskOfUse});
  });
}

export function derive(spec,facts,cost,options={}){
  const {request,definitions,direct,tag}=spec;
  const g=generation(cost,tag);
  const context=Object.fromEntries(Object.entries(facts).map(([k,v])=>[k,
    v==null?'unknown':v?'established':'contradicted']));
  if(!g.spend('formed',Object.keys(context).length+definitions.length))return;
  if(options.direct){
    const selected=direct(facts);
    return {direct:true,request,context,supported:!!selected.length,selected,work:g.stats};
  }
  const rows=publish(spec,{inherited:options.inherited});
  if(options.reverse)rows.reverse();
  const pool=indexServices(rows,cost);
  if(!pool.index)return;
  const proof=assemble(pool.index,request,context,cost,g,options.inquiry);
  if(options.withhold){
    proof.suppressed=proof.selected;proof.selected=[];proof.supported=false;
  }
  return {...proof,request,context,work:g.stats,indexWork:pool.work};
}
