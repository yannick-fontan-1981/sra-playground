// A controlled connection between two experiments. The receiving experiment
// knows only the measurement, its calibration and its own local alternatives.
import {sameEncoding as same} from './collections.mjs';
import {observe} from './variations/collection.mjs';
import {distinguish,reconsider} from './contrast-experiments.mjs';
import {prepareIntervention,predictControls} from './variation-interventions.mjs';
import {bindRelation} from './relation-transport.mjs';

const known=v=>typeof v==='boolean'||Number.isFinite(v)||typeof v==='string';
const setting=v=>v===0||v===1;
const slot=(v,i)=>i>=v.length?{absent:true}:known(v[i])?{at:v[i]}:null;
export function calibration(a,b){
  if(!Array.isArray(a)||!Array.isArray(b))return;
  const features=[];
  for(let i=0;i<Math.max(a.length,b.length);i++){
    const pair=[slot(a,i),slot(b,i)];
    if(pair.includes(null)||same(...pair))continue;
    features.push({i,pair});
  }
  if(!features.length)return;
  return features;
}
export function sendMeasurement(features,values,{mask=[],single=false}={}){
  if(!Array.isArray(values)||!features)return;
  return (single?features.slice(0,1):features).map(t=>mask.includes(t.i)?null:slot(values,t.i));
}
export function interpret(features,message,invert=false){
  if(!features||!message||message.length>features.length)return;
  let signal;
  for(const [j,reading] of message.entries()){
    if(reading==null)continue;
    const candidate=features[j].pair.findIndex(x=>same(x,reading));
    if(candidate<0||signal!=null&&signal!==candidate)return;
    signal=candidate;
  }
  if(signal!=null)return signal^Number(invert);
}

export function instrument({formula,method,samples,axis,index,context={}},size){
  const binding=bindRelation(formula,samples,size);
  const experiment=prepareIntervention(axis,index,{size,context});
  const predictions=predictControls(binding,experiment);
  const measure=(cell)=>{
    const t=observe(axis,index,cell,{size,context});
    return {cell,value:t.value,quantity:t.actual,reading:binding.apply(t.value)};
  };
  return {binding,experiment,predictions,measure,method};
}

// A method must find an actual intervention. If the selected experiment
// does not reproduce the predicted change, it cannot authorize a handoff.
export function initiate(source,context,{budget=4,exclude=[],freeze=false}={}){
  const {method,measure,predictions}=source;
  const trials=predictions.edges.slice(0,2).map(t=>({...t,available:!exclude.includes(t.slot)}));
  const edge=method?distinguish(method,trials,{left:budget}):trials[context];
  if(!edge?.available)return;
  const initial=measure(edge.i),final=measure(freeze?edge.i:edge.j);
  if(method&&(reconsider(edge,initial.reading)!=='stationary'||
      reconsider(edge,final.reading)!=='changed'))return;
  return {context:edge.slot,initial,final};
}
export function receive(target,context,condition,{budget=4,freeze=false}={}){
  if(!setting(condition)||!setting(context))return;
  const cell=2*context+condition;
  const result=target.measure(cell);
  if(!target.method)return result;
  const more=cell^2;
  const step={before:target.predictions.states[cell],after:target.predictions.states[more]};
  if(!same(step.before,result.reading))return;
  const probe=distinguish(target.method,[step],{left:budget});
  if(!probe)return {...result,action:'keep'};
  const observed=target.measure(freeze?cell:more);
  return {...result,action:'probe',test:observed,verdict:reconsider(probe,observed.reading)};
}
export function composition(source,target,{left,right,invert=false,budget=4}){
  const route=initiate(source,left,{budget});
  if(!route)return;
  const features=calibration(source.binding.apply(0),source.binding.apply(1));
  if(!features)return;
  const send=(observed,options)=>sendMeasurement(features,observed.reading,options);
  const deliver=(message,context=right,options={})=>
    receive(target,context,interpret(features,message,invert),{budget,...options});
  const messages=[send(route.initial),send(route.final)];
  const transfer=(messages,context)=>messages.map(t=>deliver(t,context));
  return {route,features,messages,deliver,
    active:transfer(messages,right),fixed:transfer([messages[0],messages[0]],right),
    other:transfer(messages,1-right)};
}
