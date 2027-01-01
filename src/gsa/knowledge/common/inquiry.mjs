// Same interface and emission point as the autonomous controller.
// Changes are opt-in, applied to measured relations regardless of origin.
import {record} from '../atlas/catalogue.mjs';
import {decisionCycle} from './decision-cycle.mjs';
import {construct} from './alternatives.mjs';
import {relations,expect,revise} from './binding-evidence.mjs';
import {enterprises} from './enterprises.mjs';

import {recognizeStock,transfer,expect as revenue,revise as reconcile} from './endowment.mjs';
import {capacity} from './funding.mjs';

export function createInquiry(input={}){
  return assembleInquiry(input);
}
export function assembleInquiry({variation={},resources,...settings}={},consult,settlement,roles,layer){
  const options={obligations:false,independent:true,question:true,visible:true,permitRisk:true,
    joint:false,project:true,showOnly:false,reserve:true,...variation};
  record(variation,[],['obligations','independent','question','visible','permitRisk','joint','project','showOnly','reserve']);
  if(Object.values(options).some(v=>typeof v!=='boolean'))throw Error('Unsupported intervention');
  options.joint=options.joint&&{project:options.project,showOnly:options.showOnly,reserve:options.reserve};
  const effects={fill:(r,c,ordinary)=>enterprises(r,c,ordinary,options)};
  const extensions={roles,extend:relations,measurements:{exchange:[expect,revise]}};
  if(resources!=null){
    record(resources,[],['full','partial','memory','reuse','factor','singleRank']);
    const {full=false,partial=true,memory=null,reuse=false,factor=false,singleRank=false}=resources;
    if([full,partial,reuse,factor,singleRank].some(t=>typeof t!=='boolean'))throw Error('Invalid induction settings');
    const recall=transfer(memory);
    extensions.extend=(v,m,c)=>{
      relations(v,m,c);
      recognizeStock(v,m,c,{full,partial},recall);
    };
    extensions.measurements.reserve=[revenue,reconcile];
    effects.settle=(r,c)=>capacity(r,c,{...options,reuse,factor,singleRank,consult});
  }
  if(settlement){
    const prior=extensions.extend;
    extensions.extend=(v,m,c)=>{prior(v,m,c);settlement.recognize(v,m,c)};
    extensions.measurements.commitment=settlement.observation;
    effects['use-available']=settlement.project;
    effects['resolve-hold']=settlement.resolve;
    effects.reclaim=settlement.reclaim;
  }
  if(layer){
    const prior=extensions.extend;
    extensions.extend=(v,m,c)=>{prior(v,m,c);layer.activate(v,m,c)};
    Object.assign(extensions.measurements,layer.measurements);
    Object.assign(effects,layer.effects);
  }
  return decisionCycle(settings,(r,c)=>construct(r,c,effects),undefined,extensions);
}
