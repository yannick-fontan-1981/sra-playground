// Interpret complete anonymous programmes. Reconstruct no missing segment,
// never reorder or amend a command. A failed check can only remove a plan.
import {record} from '../atlas/catalogue.mjs';
import {canonical} from './knowledge.mjs';
import {validPath} from './paths.mjs';

const same=(a,b)=>canonical(a)===canonical(b);
const endControl=menu=>menu.filter(d=>d!==6&&d!==7);
const where=(list,p)=>list.findIndex(q=>same(p,q));
const uniq=xs=>[...new Set(xs)];
const mapBase=r=>({id:r.id,remaining:r.law.missing});
const points=(x,steps)=>steps.map(t=>t.d===6?where(x.places,t.p):-1);

function trajectory(rs,steps,ctx){
  const x=rs[0].relation,legs=points(x,steps);
  if(legs.includes(-1))return;
  const live=rs.filter(r=>validPath(x,legs,r.law,ctx.remaining));
  if(!live.length)return;
  const info=live.flatMap(r=>{
    const when=r.law.contacts?legs.findIndex(i=>r.law.contacts.includes(i))+1:
      r.law.once&&x.residue==='possible'?1:0;
    return when>0&&when<legs.length?[{test:r.law.test,in:when}]:[];
  });
  const risk=x.visited.includes(legs[0]);
  return {scope:live.map(t=>t.id),steps,legs,done:legs.map(i=>[i]),earliest:1,info,exposure:Number(risk),
    revalidated:!!ctx.previous&&same(steps,ctx.previous.steps),
    basis:live.map(r=>({...mapBase(r),closedBy:legs.at(-1)})),
    sideEffects:risk?['revisit']:[],constraint:'same-incidence'};
}
function finished(rs,steps,{menu}){
  const keys=endControl(menu);
  if(keys.length!==1||steps.length!==1||steps[0].d!==keys[0])return;
  return {scope:rs.map(r=>r.id),steps,done:[[0]],earliest:1,info:[],terminal:true,
    exposure:0,basis:rs.map(r=>({id:r.id,remaining:[0]})),sideEffects:[],constraint:'no-unassigned-role'};
}
function transfer(rs,steps,{menu}){
  const x=rs[0].relation,keys=endControl(menu),end=keys.length===1;
  if(end&&steps.at(-1).d!==keys[0])return;
  const supply=new Set(x.bindings.map(t=>t[0])),dest=new Set(x.bindings.map(t=>t[1]));
  const pairs=[],done=[];
  let held=x.held;
  for(const c of (end?steps.slice(0,-1):steps)){
    if(c.d!==6)return;
    const i=where(x.loose,c.p),j=where(x.empty,c.p);
    if((i<0)===(j<0)||supply.has(i)||dest.has(j))return;
    const hit=i<0?[1,j]:[0,i];
    if(!held){held=hit;done.push([]);continue}
    if(held[0]===hit[0])return;
    const pair=held[0]?[i,held[1]]:[held[1],j];
    supply.add(pair[0]);dest.add(pair[1]);pairs.push(pair);done.push([pair[1]]);
    held=null;
  }
  if(!pairs.length||held||supply.size!==x.types.length||dest.size!==x.types.length)return;
  const all=x.bindings.concat(pairs);
  const live=rs.filter(r=>r.law.outcomes.some(t=>all.every(([i,j])=>x.types[i]===t[j])));
  if(!live.length)return;
  const first=pairs[0],[i,j]=first,p=x.loose[i],q=x.empty[j];
  if(end)done.push([]);
  return {scope:live.map(t=>t.id),steps,done,first,earliest:2-Number(!!x.held),shared:steps.length-Number(end),
    variants:live.map(r=>({id:r.id,pairs})),basis:live.map(mapBase),info:[],
    constraint:'one-carrier-per-destination',sideEffects:['consumes-a-carrier','reserves-a-destination'],
    exposure:Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1])};
}
function repair(rs,steps){
  const x=rs[0].relation,sites=points(x,steps);
  if(sites.includes(-1)||uniq(sites).length!==sites.length)return;
  const live=rs.filter(r=>r.law.missing.length===sites.length&&r.law.missing.every(i=>sites.includes(i)));
  if(!live.length)return;
  const site=sites[0],first=live[0].law.target[site];
  if(live.some(r=>r.law.target[site]!==first))return;
  const info=x.scopes.includes('contact')&&x.scopes.includes('global')&&sites.length>1?
    [{test:'affected-subset',in:1}]:[];
  return {scope:live.map(t=>t.id),steps,done:sites.map(i=>[i]),earliest:1,site,info,exposure:0,
    basis:live.map(r=>({...mapBase(r),sites})),constraint:'per-site-witness',sideEffects:['scope-may-exceed-contact']};
}

function canonicalPackets(packets){
  const issued=new Map();
  for(const steps of packets){
    if(!Array.isArray(steps)||!steps.length||Object.keys(steps).length!==steps.length)
      throw Error('Expected a complete schedule');
    for(const c of steps){
      record(c,c.d===6?['d','p']:['d']);
      if(!Number.isSafeInteger(c.d)||c.d===6&&(!Array.isArray(c.p)||c.p.length!==2||
        Object.keys(c.p).length!==2||!c.p.every(Number.isSafeInteger)))throw Error('Malformed command');
    }
    issued.set(canonical(steps),structuredClone(steps));
  }
  return [...issued].sort(([a],[b])=>a<b?-1:a>b?1:0).map(t=>t[1]);
}
const checks=Object.freeze({occupy:trajectory,fill:transfer,check:finished,conform:repair});
// A pair of already verified schedules may share a safe prefix. No
// transposition, search for a missing tail or vote is allowed here.
function linkVariants(offers,cost){
  const groups=Map.groupBy(offers.filter(p=>p.variants),p=>canonical([p.ref,p.first]));
  for(const group of groups.values()){
    const ids=uniq(group.flatMap(p=>p.scope)).sort();
    if(ids.length<2||group.length<2)continue;
    if(!cost.assess(0,group.length**2*group[0].steps.length))return false;
    const linked=group.map(t=>{
      const other=group.find(q=>q.scope.some(id=>!t.scope.includes(id)));
      if(!other)return;
      let span=0;
      while(span<Math.min(t.steps.length,other.steps.length)&&same(t.steps[span],other.steps[span]))span++;
      if(span<t.earliest)return;
      return {other,scope:uniq(t.scope.concat(other.scope)).sort(),shared:span,
        info:span<t.steps.length?[{test:'frontier-before-split',in:t.earliest}]:[],
        basis:t.basis.concat(other.basis),variants:t.variants.concat(other.variants)};
    });
    for(const [i,p] of group.entries()){
      if(!linked[i])continue;
      const {other,...evidence}=linked[i];
      Object.assign(p,evidence,{alternative:other.steps});
    }
  }
  return true;
}
export function inspectSchedules(requests,context,packets,connect=false){
  const {cost,remaining,menu}=context,offers=[],refusals=[],attempts=[];
  const rows=canonicalPackets(packets);
  const types=Map.groupBy(requests,r=>r.ref+'/'+r.law.effect);
  for(const steps of rows){
    const audit={steps,accepted:0,constraints:0};
    attempts.push(audit);
    if(steps.length>remaining||steps.some(t=>!menu.includes(t.d))){
      refusals.push({cause:'unavailable-or-over-budget'});continue;
    }
    for(const group of types.values()){
      const {ref,law:{effect},relation:x}=group[0];
      const size=x.places?.length??x.types?.length??1;
      if(!cost.assess(1,steps.length*group.length*(1+size)*2)){
        refusals.push({cause:'plan-verification-limit',cut:true});break;
      }
      audit.constraints+=group.length;
      const v=checks[effect]?.(group,steps,context);
      if(v){offers.push({...v,ref,effect});audit.accepted++}
    }
    if(!audit.accepted)refusals.push({cause:'supplied-plan-not-established'});
  }
  if(connect&&!linkVariants(offers,cost))refusals.push({cause:'prefix-budget',cut:true});
  if(requests.length&&!rows.length)refusals.push({cause:'no-supplied-plan'});
  return {offers,refusals,attempts,eligible:rows.length};
}