// A local interval borrows identities from the current representation.
// Only the identity-free predicates may leave the episode.
import {sampleService,startService} from './service.mjs';

export const predicates=Object.freeze(['available','continuous','linked','constant','returns','fresh','shared']);
const all=a=>Array.isArray(a)&&a.every(i=>(typeof i==='string'&&i.length)||Number.isSafeInteger(i))&&new Set(a).size===a.length;
const intersects=(x,y)=>x.some(i=>y.includes(i));
const contained=(x,y)=>x.every(i=>y.includes(i));
const novel=(x,y)=>x.some(i=>!y.includes(i));
function sample(observation){
  const [low,high]=Array.isArray(observation)?[observation,observation]:
    [observation?.certain,observation?.possible];
  if(!all(low)||!all(high)||!contained(low,high))throw TypeError('Invalid interval of witnesses');
  const local=i=>typeof i==='number'?'n'+i:'s'+i;
  const a=low.map(local);
  return {low:a,high:high===low?a:high.map(local)};
}
function update(previous,list){
  const service=sampleService(previous?.service??startService(),list);
  return {service,first:previous?.first??service.now,last:service.now,
    continuous:service.missing===null,
    linked:!!list.length&&(!previous||previous.linked&&intersects(previous.last,list)),
    throughout:service.common,shared:list.length>1||!!previous?.shared};
}
export function observe(previous,observation){
  const {low,high}=sample(observation);
  const a=update(previous?.low,low);
  const b=low===high&&previous?.low===previous?.high?a:update(previous?.high,high);
  return {length:(previous?.length??0)+1,low:a,high:b};
}
const bounds=(low,high)=>low?true:high?null:false;
export function describe(span){
  if(!span?.length)throw new Error('Missing interval');
  const {low:x,high:y}=span;
  return {
    available:bounds(x.last.length,y.last.length),
    continuous:bounds(x.continuous,y.continuous),
    linked:bounds(x.linked,y.linked),
    constant:bounds(x.throughout.length,y.throughout.length),
    returns:bounds(intersects(x.last,x.first),intersects(y.last,y.first)),
    fresh:span.length===1?false:bounds(novel(x.last,y.first),novel(y.last,x.first)),
    shared:bounds(x.shared,y.shared)
  };
}
export function profile(series){
  return describe(series.reduce(observe,undefined));
}

// The same end state may have been reached without a gap, through a
// substitution, or following an interruption. Remember only distinctions
// that can affect the requested test under extension of the history.
// Caller already keys the initial and current states.
export function residual(span,needs){
  const out=[];
  for(const t of ['continuous','linked','shared']){
    if(needs.includes(t))out.push(+span.low[t],+span.high[t]);
  }
  if(needs.includes('constant')){
    const normalize=items=>items.map(v=>JSON.stringify(v)).sort();
    out.push(normalize(span.low.throughout),normalize(span.high.throughout));
  }
  return JSON.stringify(out);
}
