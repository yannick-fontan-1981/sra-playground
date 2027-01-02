// Offline prospecting. This module has no access to past runs or a
// target list. The same contracts are used for any interchangeable labels.
import assert from 'node:assert/strict';
import {buildLineage} from '../../../src/gsa/knowledge/common/lineage.mjs';
import {domains,coherent,specialize} from '../../../src/gsa/knowledge/common/service-domains.mjs';

import {dimensions} from '../../../src/gsa/knowledge/common/service-properties.mjs';
const names={
  allocate:{choice:'bounded-offer',claim:'marginal-requirement',issuer:'source-class'},
  maintain:{service:'required-function',carrier:'eligible-provider',time:'use-window'}
};
function parent(domain){
  const roles=names[domain],d=domains[domain],key=d.consequence;
  const main=Object.keys(roles)[0];
  return {key,revision:1,category:'principle',origin:'declared',status:'candidate',
    functions:['description','reasoning'],roles,links:[],conditions:{
      necessary:d.requires.map(p=>[main,p,true]),sufficient:[],unknown:[],exclude:[],supposed:[]},
    invariants:[...d.requires,'same-units','explicit-observability'],effect:key,
    forecast:domain==='allocate'?'Every accepted plan satisfies all demands within the shared budget.':
      'Every necessary service and every required handover is warranted.',
    sideEffects:[domain==='allocate'?'consume-option':'invalidate-dependent-conclusion'],
    resources:['remaining-computation'],time:'one-bounded-query',holds:['unresolved-guards-stay-open'],
    release:'proof-or-disproof',failures:[d.exception,'insufficient-work'],
    operation:{effect:key,input:Object.values(roles),output:[key],form:'constraint',limit:32,
      interrupt:'unknown-on-cut',terms:[]},evidence:[],
    scope:{verified:[],assumed:['finite-domain'],open:['generalization'],exceptions:[d.exception]},
    revisionRule:'recheck the witness when a necessary condition changes'};
}
function restriction(p,axis,value,forecast){
  const c=structuredClone(p);
  c.key=p.key+'/'+axis+'/'+value;
  c.forecast=forecast;
  c.conditions.necessary.push([Object.keys(p.roles)[0],axis,value]);
  c.links=[{key:p.key,kind:'specializes',revision:p.revision,
    roles:Object.fromEntries(Object.keys(p.roles).map(k=>[k,k]))}];
  return c;
}

export function prospect(domain){
  const root=parent(domain),edges=[];
  for(const [k,values]of Object.entries(domains[domain].axes)){
    const assertions=dimensions(domain,k);
    assert.deepEqual(values,Object.keys(assertions));
    for(const v of values)edges.push(restriction(root,k,v,assertions[v]));
  }
  const catalog=[root,...edges],lineage=buildLineage(catalog);
  const {candidates,excluded,incomplete}=specialize(domain);
  assert(!incomplete);
  const conjunctions=candidates.map(terms=>{
    assert(coherent(domain,terms));
    const chosen=Object.entries(terms).map(([k,v])=>root.key+'/'+k+'/'+v);
    for(const id of chosen)assert(edges.some(c=>c.key===id));
    return {terms,requires:chosen,available:null,benefit:null};
  });
  return {domain,catalog,depth:catalog.map(t=>lineage.inspect(t).depth),excluded,conjunctions};
}
export function demand(domain,terms){
  if(!coherent(domain,terms))throw Error('Invalid combination');
  const {catalog}=prospect(domain);
  const c=structuredClone(catalog[0]);
  const equal=Object.fromEntries(Object.keys(c.roles).map(k=>[k,k]));
  const conditions=Object.keys(domains[domain].axes).map(axis=>[axis,terms[axis]]);
  c.key+='/'+conditions.map(([k,v])=>k+'='+v).join(',');
  for(const [axis,value]of conditions){
    c.conditions.necessary.push([Object.keys(c.roles)[0],axis,value]);
    c.links.push({key:c.effect+'/'+axis+'/'+value,revision:1,kind:'specializes',roles:equal});
  }
  buildLineage([...catalog,c]);
  return c;
}
