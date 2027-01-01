// Episode records are archived separately from the operational parent.
// Neither actor identifiers nor commands survive projection. Records
// from one episode are counted as a single group in a contrast.
import {predicates} from './service-interval.mjs';
import {empty,induce} from './temporal-induction.mjs';
import {immutable} from './knowledge.mjs';

const keep=(x,fields)=>Object.fromEntries(fields.map(k=>[k,x[k]]));
function project(receipt){
  const {structure,keys,features,predicted,success,cost}=receipt;
  return {structure,keys:keep(keys,['ring','bar','dot']),features:keep(features,predicates),
    predicted,success,cost};
}
export const blank=immutable({revision:0,batches:[]});
function abstract(episodes){
  return episodes.flatMap((episode,group)=>episode.map(r=>({...project(r),group})));
}
function pool(children){
  // Keep the measurements of the descendants, including contrary
  // measurements and unclassified gaps, when generalizing them. Only
  // local training requires the structural address of a descendant.
  return children.flatMap(({measurements})=>measurements.map(t=>({...t,structure:'0.0.0'})));
}
export function reconstruct(log,{noGuards=false}={}){
  const {revision,batches}=log;
  if(!Array.isArray(batches)||revision!==batches.length)throw Error('Partial chronology');
  if(!revision)return {parent:empty,local:empty};
  const measurements=abstract(batches.flat());
  const local=induce(measurements,revision,{shape:true,noGuards});
  const children=local.entries.map(entry=>({entry,
    measurements:measurements.filter(t=>t.structure===entry.scope)}));
  const parent=induce(pool(children),revision,{noGuards});
  return {local,parent};
}
export function update(prior,episodes,options={}){
  if(!Array.isArray(episodes)||!episodes.length)throw Error('Empty acquisition');
  const log=immutable({revision:prior.revision+1,batches:[
    ...structuredClone(prior.batches),episodes.map(row=>row.map(project))
  ]});
  return {log,...reconstruct(log,options)};
}
export function withoutBatch(log,id){
  if(!Number.isSafeInteger(id)||id<0||id>=log.batches.length)throw RangeError('Unknown batch');
  const batches=structuredClone(log.batches);
  batches.splice(id,1);
  return immutable({revision:log.revision-1,batches});
}
