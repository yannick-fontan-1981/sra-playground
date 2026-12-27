// The student is unchanged in all teacher interventions. This module
// runs only in the parent. Neither the name nor the position of the
// removed lesson is an argument supplied to the student.
import assert from 'node:assert/strict';
import {edition} from '../../src/gsa/factors/editions.mjs';

export const families={
  roles:['translated','addressed','approached','reached','responded'],
  methods:['family'],
  sites:['point','shift','source','destination'],
  purposes:['visit','finish','activate'],
  precedence:['enabled','progress','retracted','choice'],
  delivery:['delivery','receiver','release','transport'],
  rewrite:['effect','insert','copy','remote','necessary','preferred']
};
const inventory=Object.entries(families).flatMap(([group,terms])=>terms.map(k=>group+'.'+k));
export const individual=inventory.slice();
export const groups=Object.keys(families).filter(k=>families[k].length>1);
export const arms=[...individual,...groups,'all'];
export const keyOf=k=>'factoredmute'+k.replace('.','');
const intervention=new Map(arms.map(k=>[keyOf(k),k]));
assert.equal(intervention.size,arms.length);
const clean=policy=>policy.replace(/^counted-/,'');
const membership=term=>inventory.filter(t=>term==='all'||term===t||t.split('.')[0]===term);
function selections(terms){
  assert(terms.length>0&&terms.every(k=>arms.includes(k)),'Unknown lesson');
  const picked=terms.flatMap(membership);
  assert(picked.length===new Set(picked).size,'Overlapping lesson sets');
  return picked;
}
export function combine(terms,method='omit'){
  assert(['omit','keep','flat'].includes(method));
  selections(terms);
  return 'factored'+method+terms.map(k=>k.replace('.','')).sort().join('plus');
}
// A contemporary student must retain its full machinery in the
// counterfactual. Only the anonymous evidence supplied by the parent
// changes. Retain the original 27-tree boundary used in U80.
const newer=['recurrence','pair','mobility','relationship','judges','autonomy','credence',
  'orientation','discrimination','contacts','effects','partners','layout','transport'];
function baseline(name){
  if(!name.startsWith('factoredneutral'))return;
  // Both a group and a checkpoint may themselves contain "at".
  const choices=[];
  for(let i=name.indexOf('at');i>=0;i=name.indexOf('at',i+1)){
    const epoch=name.slice('factoredneutral'.length,i),pilot='factored'+name.slice(i+2);
    if(/^(all|early|recent|means|only[a-z]+|except[a-z]+|omit[a-z]+)$/.test(epoch)&&edition(pilot).orientGoals)
      choices.push({epoch,pilot});
  }
  assert(choices.length<=1,'Ambiguous removal');
  return choices[0];
}
export function removed(policy){
  const name=clean(policy);
  const control=baseline(name);
  if(control)return control;
  const group=/^factored(omit|keep|flat)(.*)$/.exec(name);
  if(group){
    const [,method,list]=group;
    const terms=list.split('plus').map(s=>intervention.get('factoredmute'+s));
    assert.equal(name,combine(terms,method),'Use canonical order');
    return {method,terms};
  }
  if(!name.startsWith('factoredmute'))return;
  assert(intervention.has(name),'Unknown lesson');
  return intervention.get(name);
}
export function studentPolicy(policy){
  const q=removed(policy);
  return q?policy.replace(clean(policy),q.pilot??'factoredtransaction'):policy;
}
function empty(){return {belief:.5,yes:0,no:0}}
// Block a learned operator in the packet, keeping the same runtime,
// all model-building facilities and every other family's evidence.
function exclude(given,names){
  const allowed=['relative','cohort','transverse','occupy','syntax','reference'];
  assert(Array.isArray(given.inferences));
  assert.deepEqual(names,[...new Set(names)].sort(),'Use distinct operations in alphabetical order');
  assert(names.every(x=>allowed.includes(x)),'Unknown learned operation');
  assert(!names.includes('relative')||!names.includes('transverse'),'Overlapping interventions');
  const inferences=given.inferences.filter(t=>!names.includes(t.op)).map(t=>{
    if(t.op!=='relative'||!names.includes('transverse'))return t;
    return {...t,contacts:t.contacts.filter(x=>!x.from[1])};
  });
  return [{...given,inferences}];
}
function neutralized(packet,{epoch,pilot}){
  if(epoch.startsWith('omit'))return exclude(packet[0],epoch.slice(4).split('plus'));
  const subset=/^(only|except)([a-z]+)$/.exec(epoch);
  assert(subset||['all','recent','early','means'].includes(epoch));
  const [given]=packet;
  const keys=[...Object.keys(families),...newer.filter(k=>k!=='transport'||pilot!=='factoredlandmarks')];
  const {tracking,coupled,entries:destination}=edition(pilot);
  if(edition(pilot).inferences)keys.push('inferences');
  if(tracking)keys.push('identity');
  if(coupled)keys.push('coupling');
  if(destination)keys.push('entry');
  assert.deepEqual(Object.keys(given).sort(),keys.sort());
  const names=subset?.[2].split('plus')??[];
  for(const k of names)assert(keys.includes(k),'Unknown lesson group');
  assert.deepEqual(names,[...new Set(names)].sort(),'Use distinct groups in alphabetical order');
  function flatten(x){
    if(Number.isFinite(x.belief))return epoch==='means'?{belief:x.belief,yes:x.yes,no:x.no}:empty();
    assert(!Array.isArray(x));
    return Object.fromEntries(Object.entries(x).map(([k,t])=>[k,flatten(t)]));
  }
  const entries=Object.entries(given).map(([k,v])=>{
    if(subset&&(names.includes(k)!==(subset[1]==='only')))return [k,v];
    const early=Object.hasOwn(families,k);
    if(epoch==='early'&&!early||epoch==='recent'&&early)return [k,v];
    if(k==='discrimination'||k==='inferences')return [k,[]];
    if(k==='transport')return [k,v.map(()=>500)];
    return [k,flatten(v)];
  });
  return [Object.fromEntries(entries)];
}
export function neutral(packet,term){
  if(!term)return packet;
  assert.equal(packet.length,1);
  if(term.epoch)return neutralized(packet,term);
  const {method,terms}=typeof term==='string'?{method:'omit',terms:[term]}:term;
  assert(['omit','keep','flat'].includes(method));
  const selected=new Set(selections(terms));
  const [before]=packet,after={...before};
  assert.deepEqual(Object.keys(before).sort(),Object.keys(families).sort());
  for(const name of inventory){
    const [family,k]=name.split('.');
    const tree=family==='methods'?before.methods:before[family][k];
    assert(tree&&Number.isFinite(tree.belief));
    if(selected.has(name)!==(method==='keep')){
      const {belief,yes,no}=tree;
      const replacement=method==='flat'?{belief,yes,no}:empty();
      if(family==='methods')after.methods=replacement;
      else after[family]={...after[family],[k]:replacement};
    }
  }
  return [after];
}
