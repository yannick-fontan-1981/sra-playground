// Named imports expose measurements, never the choice routines of the
// historical controllers. The test host also severs those routines at load.
// These closures keep pixel correspondence data on the observation side.
import {scan} from '../../factors/scene.mjs';
import {exploreSpace,offers} from '../atlas/address-space.mjs';
import {begin} from '../atlas/address-intent.mjs';
import {reserveFor} from './operation-recall.mjs';
import {discover} from '../atlas/address-conditions.mjs';
import {inspectFields} from '../atlas/coherent-field.mjs';
import {emphasis,observeExpressions,opposite,sequences,gauges} from '../atlas/correspondence-facts.mjs';
import {packet,distinct} from './relations.mjs';

function codes(){
  const symbols=new Map();
  return t=>{
    if(!symbols.has(t))symbols.set(t,symbols.size);
    return symbols.get(t);
  };
}

// Keep both senses even in the presence of some common solutions.
// Collapse only identical terminal assignments in the same sense.
// A type, rather than an individual, occupies each destination.
function images(scene,e,cost,options,d){
  const p=e.problem;
  if(!cost.assess(0,scene.objects.length*p.groups.length*4))return;
  const anchor=emphasis(scene,e);
  if(anchor!=null)p.roots=[anchor];
  const linked=p.supply.some(t=>t.reference!=null)||p.groups.some(g=>g.body.some(t=>t.reference!=null));
  const code=codes(),types=e.members.map(t=>code(t.kind)),targets=[];
  const orders=[p,opposite(e,d)];
  const opaque=options.exportAssignments?{lists:[],backward:orders[1]}:undefined;
  for(const [i,layout] of orders.entries()){
    const res=sequences(layout,cost,linked,{});
    if(!res)return;
    if(opaque)opaque.lists.push(res.solutions);
    if(!cost.assess(0,res.solutions.length*e.members.length))return;
    for(const t of res.solutions){
      const contents=Array(types.length);
      for(const [j,site] of t.bindings.entries())contents[site]=types[j];
      targets.push({sense:i?-1:1,contents});
    }
  }
  if(!targets.length)return false;
  if(!cost.assess(1,scene.all.length*(e.sample.length+e.members.length+e.holes.length)))return;
  const read=distinct(targets);
  const pending=read.some(t=>t.sense!==read[0].sense);
  return {e,types,...opaque&&{opaque},targets:read,indicators:pending?gauges(scene,e,d):[],reading:{status:pending?'pending':'deduced'}};
}
function substitution(scene,cost,capture){
  const result=observeExpressions(scene,cost,{exportAssignments:!!capture},images);
  if(!result.plan)return {lack:result.lack};
  const {e,axis,types,targets,indicators,reading}=result.plan;
  if(capture)capture('bindings',result.plan.opaque);
  return {value:{e,axis,types,targets,indicators,reading,bindings:[],held:null,response:null}};
}
function incidence(scene,cost,capture,consult){
  const r=exploreSpace(scene,cost,{},consult);
  if(!r.field)return {lack:r.lack};
  const state=begin(r.field);
  discover(state,scene,cost,{});
  return {value:state};
}
function repetitions(scene,cost,capture,consult,correspondence={}){
  if(cost.available<6)return {lack:'branch-limit'};
  const {audit,...withdrawals}=correspondence;
  const r=inspectFields(scene,cost.budget,cost.q,{...withdrawals,capacity:cost.available});
  const bill=(r.considered??0)+(r.guesses??0);
  if(!cost.assess(bill))return {lack:'branch-limit'};
  if(r.lack)return {lack:r.lack};
  // Only O keeps the opaque residual order for its plan supplier.
  // K receives target relations without the priorities or discrepancies.
  if(capture)capture('edits',r.alternatives);
  const alternatives=distinct(r.alternatives.map(t=>t.target));
  // Keep the experimenter's provenance separate from the field sent to
  // the reasoner. It supplies no order, suggested role or click address.
  const formation=audit&&{cells:r.field.sites.length,explanations:r.considered,
    versions:r.alternatives.map(t=>({operation:t.operation,disagreement:t.discrepancies.length,
      masked:t.excluded.length,weakest:Math.min(...t.strength)}))};
  return {value:{field:r.field,alternatives,scopes:['contact','same-reading','global','unchanged']},
    ...formation&&{formation}};
}
const sensors=Object.freeze({contact:incidence,exchange:substitution,match:repetitions});
export function recognize(frame,menu,cost,{reverseSensors=false,correspondence,opportunity}={},capture,consult,memory){
  const scene=scan(frame),missing={},available=new Map();
  if(!menu.includes(6))return {scene,available,missing:{address:'no-public-address'}};
  const pending=opportunity?.reserveForRecall&&reserveFor(memory,scene,cost);
  const fields=Object.entries(sensors);
  let formation;
  for(const [k,read] of reverseSensors?fields.toReversed():fields){
    if(k==='match'&&(pending?.reserve||opportunity?.alwaysReserve)){
      missing[k]='investigation-deferred';
      continue;
    }
    const {value,lack,formation:seen}=read(scene,cost,capture,consult,correspondence);
    if(seen)formation=seen;
    if(value)available.set(k,value);
    else missing[k]=lack;
  }
  if(pending)formation={...formation,prior:pending};
  return {scene,available,missing,...formation&&{formation}};
}
function relation(key,v,scene){
  if(key==='registration'||key==='response'||key==='reserve'||key==='commitment'||key==='mobility'||key==='constraint'||key==='expression')return v.report;
  if(key==='contact'){
    const {points,edges,goals}=v.field;
    const a=v.dependency;
    const links=edges.map((es,i)=>es.filter(e=>!e.barrier&&!v.forbidden.get(i)?.has(e.to)).map(e=>e.to));
    return {relation:key,places:points.map(t=>t.p),at:v.where,links,outlets:goals,
      open:offers(scene,v.field,v.where).filter(j=>links[v.where].includes(j)),
      visited:[...v.visited],residue:v.scope,effects:v.tracks.length,accepted:v.links,
      ...v.access&&{access:v.access},...v.redirects&&{redirects:v.redirects},...v.covered!=null&&{covered:v.covered},
      association:a&&!a.invalid?{receiver:a.receiver,members:a.parts,touched:[...a.observed],
        released:a.released,bounds:[a.low,a.high],constant:a.constant}:null};
  }
  if(key==='exchange'){
    const {e,axis,bindings,held,targets,types,response}=v;
    const changes=v.indicators.filter(t=>t.gone>0).map(t=>({
      direction:t.d[axis],length:t.gone,changes:t.changes
    }));
    return {relation:key,axis,loose:e.members.map(t=>t.p),empty:e.holes.map(t=>t.p),
      types,targets,bindings,held,changes,response,...v.syntax&&{syntax:v.syntax}};
  }
  if(key==='match'&&v.report?.incidence)return v.report;
  if(key==='match'){
    const code=codes();
    return {relation:key,places:v.field.sites,values:v.field.values.map(code),
      alternatives:v.alternatives.map(t=>t.map(code)),scopes:v.scopes};
  }
  throw Error('Unknown measurement');
}
export function publish(observation,{invert=false,repeat=false}={}){
  const {available,scene}=observation;
  const facts=Array.from(available,([k,v])=>relation(k,v,scene));
  if(invert)facts.reverse();
  return packet(repeat?[...facts,...facts]:facts);
}
