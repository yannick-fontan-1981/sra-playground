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
export function removed(policy){
  const name=clean(policy);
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
  assert(arms.includes(term)&&packet.length===1);
  const [before]=packet,after={...before};
  assert.deepEqual(Object.keys(before).sort(),Object.keys(families).sort());
  for(const name of inventory){
    const [family,k]=name.split('.');
    const tree=family==='methods'?before.methods:before[family][k];
    assert(tree&&Number.isFinite(tree.belief));
    if(term==='all'||term===family||term===name){
      if(family==='methods')after.methods=empty();
      else after[family]={...after[family],[k]:empty()};
    }
  }
  return [after];
}
