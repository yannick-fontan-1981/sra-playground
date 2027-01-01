// From a current obligation to a complete, testable schedule. Independent
// contacts, propagated changes and overlapping effects share the same
// construction. Nothing here is called by the historical policy.
import {repetitions,increments} from './repetitions.mjs';
import {nextValues} from './conditional-field.mjs';
import {defects} from './conventions.mjs';

const at=(x,j)=>({d:6,p:x.places[j].slice()});
const index=(x,t)=>t.d===6?x.places.findIndex(p=>t.p[0]===p[0]&&t.p[1]===p[1]):-1;
const sum=a=>a.reduce((s,t)=>s+t,0);

// Use the inclusive effect as a provisional scenario. A tie between
// incomparable maximal footprints is not resolved by enumeration order.
function complete(scopes){
  const union=new Set(scopes.flat());
  return scopes.find(t=>t.length===union.size);
}
function validate(x,indices,masks,sign,cost){
  if(!indices.length||indices.includes(-1)||!cost.assess(0,indices.length*3*x.values.length))return;
  let projected=x.values;
  const changes=[];
  for(const i of indices){
    projected=nextValues(projected,masks[i],x.vocabulary,sign);
    changes.push(defects(x.permitted,projected).length);
  }
  if(changes.at(-1)!==0)return;
  return {projected,changes};
}
function plan(r,indices,masks,sign,proof,continued){
  const x=r.relation;
  const uncertain=indices.findIndex(i=>x.footprints[i].length>1||x.orders.length>1);
  const scope=[r.id];
  const info=uncertain<0?[]:[{test:'effect-and-reference',in:uncertain+1}];
  const touched=indices.map(i=>masks[i]);
  const witness={id:r.id,remaining:r.law.missing,sites:[...new Set(touched.flat())],
    direction:sign,steps:indices,affected:touched,disagreements:proof.changes,projected:proof.projected};
  return {scope,steps:indices.map(i=>at(x,i)),done:touched,earliest:1,site:indices[0],info,
    exposure:Math.max(0,...proof.changes.map(t=>t-r.law.missing.length)),basis:[witness],
    constraint:'joint-membership',sideEffects:uncertain<0?[]:['order-or-scope-may-change'],
    ...continued&&{revalidated:true}};
}
function orders(counts,x){
  const ids=counts.flatMap((n,j)=>Array(n).fill(j)),known=new Set(),out=[];
  // Inspect the two ends of the set of possible first experiments:
  // most alternative outcomes and least exposure to an unknown effect.
  const sorted=[...new Set(ids)].sort((a,b)=>x.footprints[b].length-x.footprints[a].length||a-b);
  for(const i of [sorted[0],sorted.at(-1)]){
    if(i==null||known.has(i))continue;
    known.add(i);
    const rest=ids.slice();rest.splice(rest.indexOf(i),1);
    out.push([i,...rest]);
  }
  return out;
}
export function compose(rs,{cost,menu,remaining,previous},options={}){
  const [r]=rs,x=r.relation;
  const offers=[],attempts=[];
  if(!menu.includes(6)||rs.length!==1)return {offers,lack:'no-unique-field'};
  if(!cost.assess(0,6*x.values.length+sum(x.footprints.map(t=>t.flat().length))))
    return {offers,cut:'influence-budget'};
  const masks=x.footprints.map(complete);
  if(masks.some(t=>!t))return {offers,lack:'incomparable-effects'};
  const tried=new Set();
  let unfunded=false;
  const consider=(ids,order,old)=>{
    const key=JSON.stringify(ids);
    if(tried.has(key))return;
    if(cost.available<4){unfunded=true;return}
    const proof=validate(x,ids,masks,order,cost);
    if(!proof||options.descent&&proof.changes.some((t,j)=>t>=(j?proof.changes[j-1]:r.law.missing.length)))return;
    if(!cost.open())return;
    offers.push(plan(r,ids,masks,order,proof,old));tried.add(key);
  };
  if(!options.rebuild&&previous?.steps?.length&&previous.steps.length<=remaining){
    const suffix=previous.steps.map(t=>index(x,t));
    if(!suffix.includes(-1)){
      for(const sign of x.orders)consider(suffix,sign,true);
      if(offers.length)return {offers,attempts:[{operation:'revalidate',checked:suffix.length}]};
    }
  }
  for(const sign of x.orders){
    const allowed=increments(x.values,x.permitted,x.vocabulary,sign);
    const result=repetitions(masks,allowed,x.vocabulary.length,remaining,cost);
    const {counts,cut,visited,branches}=result;
    attempts.push({operation:'repetitions',direction:sign,visited,branches,
      ...cut&&{cut},...counts&&{counts}});
    if(!counts)continue;
    for(const ids of orders(counts,x))consider(ids,sign,false);
  }
  if(!offers.length&&unfunded)return {offers,attempts,cut:'unfunded-witness'};
  return {offers,attempts,...!offers.length&&{lack:'no-witnessed-combination'}};
}
