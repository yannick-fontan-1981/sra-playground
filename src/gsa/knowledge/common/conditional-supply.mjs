import {readOffers,readOutcome} from './nested-offers.mjs';
import {bundleMasks,coordinate,reportMask,dynamics} from './conditional-coverage.mjs';
import {generation} from './generation.mjs';

const same=(a,b)=>a.length===b.length&&a.every((t,i)=>t===b[i]);
const array=x=>x.vacancies.map((_,i)=>Number(!!(x.state&(1<<i))));
const valid=(x,y)=>!!y&&x.state===y.state&&x.left===y.left&&same(x.active,y.active);

export function perceive(scene,menu,g,options){
  const offers=readOffers(scene,menu,g);
  if(!offers)return;
  const terms=bundleMasks(offers.vacancies.map(t=>t.sign),offers.offers.map(t=>t.parts),g);
  const base=readOutcome(scene,offers,g);
  if(!terms||!base||base.state||!base.left||base.active.length!==offers.offers.length)return;
  const effects=dynamics(terms,g,options);
  if(!effects)return;
  const laws=effects.map((_,i)=>i);
  const x={...offers,...base,effects,target:terms.target,laws,mode:'supply',
    features:['parallel-scopes','shared-vocabulary','open-receivers','consumable-offers']};
  const report={relation:'registration',readings:array(x),requirements:x.vacancies.map(()=>1),
    witnesses:x.vacancies.map(v=>v.at),maintain:false};
  return {...x,report};
}

export function reanchor(x,scene,menu,cost){
  const g=generation(cost,'anchor-supply');
  if(!menu.includes(6)||!valid(x,readOutcome(scene,x,g)))x.failed='changed-scope';
  return {continuing:!x.failed,work:g.stats,...x.failed&&{stop:x.failed}};
}

export function construct(x,r,{remaining,cost},allows,g,options,why){
  if(!allows('faceting','parallel')||!allows('persistence','guarded'))return;
  if(x.failed||!x.laws.length||cost.available<5){why.stop=x.failed??'inactive-supply';return}
  const {active,effects,target,laws,state}=x;
  const left=Math.min(x.left,remaining);
  if(!g.spend('inspected',active.length+laws.length*2+3))return;
  const result=coordinate({active,effects,target,laws,state,left},g,cost,{
    reverseMenu:options.invertOffers,literalMenu:options.individualOffers,
    openLoop:options.fixedCourse,myopic:options.instantSupply,noContrast:options.indifferent});
  if(!result?.tree){why.stop=result?.stop??'no-supply';why.search=result?.stats;return}
  const {tree,depth,stats}=result;
  const {choice,after}=tree;
  const command={d:6,p:x.offers[choice].at.slice()};
  const finish=after.every(t=>t.state===target);
  const test=after.some(t=>t.state!==after[0].state);
  if(test&&(!cost.budget.investigations||!cost.budget.probes)){
    why.stop='measurement-limit';return;
  }
  if(!g.spend('formed',after.length*2+active.length+3+effects.length*3+
    x.offers.reduce((n,o)=>n+o.points.length,0)+x.vacancies.length,1))return;
  const effect='supply-known-receivers';
  const evidence={state,possible:after,consumed:choice,left:x.left-1,finish};
  why.planned={...evidence,laws:laws.slice(),target,active:active.slice(),depth,stats,test,
    tree,interpretations:effects.map(({field,change,units})=>({field,change,units})),
    roles:x.offers.map(t=>t.parts),signs:x.vacancies.map(t=>t.sign)};
  x.projection={effect,command,test,evidence,finish};
  return {ref:r.ref,scope:[r.id],effect:r.law.effect,steps:[command],earliest:1,shared:options.privateScope?1:Math.max(0,tree.worst),
    basis:[{id:r.id,operation:effect,remaining:r.law.missing,expected:evidence}],
    done:[r.law.missing],info:[{in:1,test:r.law.test}],
    ...test&&{measurement:{after:1,before:2,signal:effect,affects:[],alternative:'different-subset'}},
    exposure:test?1:0,sideEffects:['lose-offer','exhaust-stock'],
    terminal:finish,revalidated:!!why.rechecked};
}

export function anticipate(x,scene,command,cost){
  const p=x.projection;
  if(!p||p.command.d!==command.d||!same(command.p,p.command.p)||
    !cost.assess(0,p.evidence.possible.length+4))return;
  return {owned:true,test:p.test,inquiry:p.test,command,view:{
    change:p.finish?'credit':p.effect,expected:p.evidence,rival:'other-facet'}};
}

export function reflect(x,before,after,t,cost,options){
  const g=generation(cost,'measure-supply');
  const receipt=readOutcome(after,x,g),p=x.projection;
  function stop(reason){
    x.failed=reason;
    return {work:g.stats,status:receipt?'contradicted':'unmeasured',stop:reason,actual:receipt};
  }
  if(!receipt||!p)return stop('incomparable');
  const {consumed,left}=p.evidence;
  if(!g.spend('comparisons',x.active.length+2*x.laws.length+2*x.vacancies.length))
    return stop('observation-limit');
  if(left!==receipt.left||!same(receipt.active,x.active.filter(i=>i!==consumed)))
    return stop('unknown-consumption');
  const accepted=x.laws.filter(law=>reportMask(x.state,law,consumed,x.effects)===receipt.state);
  if(!accepted.length||receipt.state===x.target)return stop('unexplained-outcome');
  const old=x.laws.slice();
  if(!options.fixedFacets)x.laws=accepted;
  Object.assign(x,receipt);x.report.readings=array(x);
  return {work:g.stats,status:'confirmed',actual:receipt,
    revision:{old,accepted,laws:x.laws.slice()}};
}
