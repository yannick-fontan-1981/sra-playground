// Typed conditions for the loss of effective capacity. Knowledge of
// the consumer or the identity of a participant is not part of a port.
import {indexServices,seek} from './service-properties.mjs';
import {immutable} from './knowledge.mjs';
import {generation} from './generation.mjs';

export const capability=(kind,unit)=>({
  kind,type:'constraint',unit,space:'obligation@'+unit,meaning:'same-scope',
  phase:'before allocation',select:'whole'});
const available=capability('possibly sufficient supports','decision');
const incidence=capability('allowed contributions','relation');
const occupancy=capability('overlap of obligations','relation');
const independence=capability('origin of a contribution','relation');
const sources=capability('grounded observation','assertion');
export const needs=immutable({available,incidence,occupancy,independence,sources});

const premise=['named-roles','same-scope'];
const contract=(id,parents,effect,requires,adds,exceptions,difference,separator,alternative)=>({
  id,version:1,parents,origin:'supplied',effect,requires,assumptions:[...premise,...adds],
  exceptions,change:difference,subscriptions:[...new Set([...adds,...exceptions])],
  circumstances:{subject:'open-obligation',service:effect.kind,unit:effect.unit,
    roles:['resource','beneficiary','target','window'],keep:'ability to discharge outstanding roles',
    contrast:separator,near:alternative,unknown:'request the missing relation',
    expires:'change of coverage, role, scope, supply, or relevant time window',
    falseTransfer:'same labels without service for the same beneficiary',
    threat:'double counting, simultaneous occupation, destructive test',
    exchange:'only with equivalent guarantees and valid rights',
    invariance:'consistent renaming, reordering and lossless change of reference',
    brokenBy:'lossy registration or change of beneficiary',
    operation:'acquire missing relation or compare warranted support domains',
    cost:'one index lookup, charged premises and dependent tests',
    fallback:'preserve the earlier justification while its premises remain true'},
  inherits:premise,adds,withdraws:exceptions,review:'local revalidation on changed premise',
  replaces:'only proofs over identical assumptions, capability and horizon',
  authority:'evidence only'
});
const present=contract('presence',[],available,[sources],['complete-roles'],
  ['scarce-stock'],'compare occupied and vacant roles','one more vacancy','sharing across time');
const reported=contract('binding',['presence'],incidence,[sources],['role-relation'],
  ['wrong-recipient','unknown-coverage'],'bind resource, target, beneficiary and proviso',
  'replace the beneficiary only','matching material but unusable contact');
const concurrent=contract('coexistence',['presence'],occupancy,[sources],['dated-roles'],
  ['inconsistent-times'],'compare closed service windows','separate successive demands','same resource after release');
const independent=contract('lineage',['binding'],independence,[sources],['named-origins'],
  ['dependent-reports'],'contract citations with a shared origin',
  'duplicate a single reading','two independently observed readings');
const relational=contract('compatible-resources',['binding','coexistence'],available,
  [incidence,occupancy],['role-relation','dated-roles','complete-roles'],
  ['double-use','wrong-recipient','occupation-overlap'],'test capacity within each overlap and across windows',
  'switch one possible contact without changing the stock','one holder serving two consecutive roles');
const reflective=contract('independent-support',['compatible-resources','lineage'],available,
  [incidence,occupancy,independence],['role-relation','dated-roles','named-origins','complete-roles'],
  ['dependent-reports','double-use'],'use independent origins in place of visible labels',
  'change the source of one report','several deductions citing one measurement');
export const profiles=immutable([present,reported,concurrent,independent,relational,reflective]);
export function catalog(cost,opts={}){
  const selected=opts.inherited?[present]:opts.reverse?[...profiles].reverse():profiles;
  return indexServices(selected,cost);
}
export function retrieve(port,scope,cost,options={}){
  const {index,work}=catalog(cost,options);
  const out={indexing:work};
  if(!index)return out;
  const inquiry=seek(index,{...port,context:scope},cost);
  out.inquiry=inquiry;
  if(!inquiry.complete)return out;
  const selected=inquiry.supported.map(v=>index.claim(v.producer));
  const g=generation(cost,'compare-obligations');
  out.comparison=g.stats;
  if(!g.spend('comparisons',1+selected.length))return out;
  // The output of a consultation is an obligation to check. A claim
  // does not itself supply either evidence or permission to act.
  out.required=[...new Set(selected.flatMap(t=>t.requires.map(x=>x.kind)))];
  out.maximum=selected.filter(t=>!selected.some(v=>v.parents.includes(t.id)));
  out.complete=true;
  return out;
}
