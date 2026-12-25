// The student is unchanged in all teacher interventions. This module
// runs only in the parent. Neither the name nor the position of the
// removed lesson is an argument supplied to the student.
import assert from 'node:assert/strict';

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
export function removed(policy){
  const name=clean(policy);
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
  return removed(policy)?policy.replace(clean(policy),'factoredtransaction'):policy;
}
function empty(){return {belief:.5,yes:0,no:0}}
export function neutral(packet,term){
  if(!term)return packet;
  assert.equal(packet.length,1);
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
