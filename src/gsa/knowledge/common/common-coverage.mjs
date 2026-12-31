// The inherited calculation knows quantities and degrees of exposure.
// It cannot see the controls, slot positions, current plan or ranking.
// Its result is a set of role domains. The controller must still bind
// and simulate each execution, and may reject every such constraint.
import {protectSchedule} from '../atlas/protect-schedule.mjs';
import {record} from '../atlas/catalogue.mjs';
import {buildLineage} from './lineage.mjs';
import {records,requestType,methodType} from './possibility-family.mjs';
import {canonical} from './knowledge.mjs';
import {naturals} from './endowment.mjs';

const labels=['normal','flat','blocked','watch','parent','broken','misbound','swapped','withoutGuard',
  'all','specified','observer','renamed'];
const label=k=>k==='requires'?'exclude-linked':k==='opposite'?'requires-link':k;
const unchanged=(v,w)=>canonical(v)===canonical(w);

function protection(vector,pending,links,kinds,remaining,effects,q,reverse){
  const live=kinds.filter(t=>!['requires-link','exclude-linked'].includes(t));
  const contacts=[...new Set(links)].map(x=>({
    category:(reverse?!x:x)?'coincident':'independent',
    effects:live.map(kind=>({kind,next:effects.get(kind+'/'+x)})),
    get rank(){throw Error('No historical ranking is available')},
    set rank(v){throw Error('No historical ranking is allowed')}
  }));
  const input={pending:pending.map((state,i)=>({state:state===1?'partial':'vacant',links:links[i]})),vector};
  const response=protectSchedule(input,contacts,remaining,live,new Set(),
    {watchProtection:true,ignoreRefusal:!kinds.includes('exclude-linked'),
      symmetric:kinds.includes('requires-link')},q);
  if(response?.status!=='estimated')return;
  // No ranking, coordinates or elected action returned by this service.
  return {retained:response.retained.map(label),
    domains:contacts.map(t=>({linked:Number(t.category==='coincident')^Number(reverse),
      lost:t.consequences.lost.map(label)})),
    before:response.cases.map((kind,i)=>({law:label(kind),price:response.prior[i].remaining}))};
}

export function makeCoverage(options={}){
  record(options,[],['mode']);
  const mode=options.mode??'normal';
  if(!labels.includes(mode))throw Error('Unknown lineage intervention');
  const data=records({detached:mode==='broken',parent:mode==='parent',
    rename:mode==='renamed',unguarded:mode==='withoutGuard'});
  const graph=buildLineage(data);
  return function issue(rs,ctx,operation,summary,options){
    const {cost,remaining}=ctx;
    const v=rs[0].relation;
    const pending=naturals(v);
    const exposed=pending.filter(i=>v.links[i]).length;
    const available=v.vector[0];
    const independent=[...new Set(operation.map(t=>t.world))];
    const compatible=Math.max(0,...summary.offers.map(t=>t.scope.length));
    const contested=compatible<independent.length&&independent.length>1;
    const demand={effect:requestType,roles:['obligation','horizon','capacity','observation'],
      values:{claim:{open:!!pending.length,contested},time:{available:remaining>0},
        resource:{bounded:available>0,exposed:exposed>0},
        trial:{repeatable:v.other!==null&&v.partial,unfinished:v.states.includes(1),
          priced:v.other!==null&&v.partial}}};
    const item={obligations:pending,available,exposed,affordability:independent.length,compatible,
      lastTest:remaining-pending.length,trigger:contested,
      calls:0,certificates:0,proposals:0,used:false};
    function stop(reason){item.stop=reason;return {item}}
    const forced=mode==='all'||mode==='specified'&&contested;
    if(!contested&&!forced)return stop('no-coverage-gap');
    item.demand=demand;
    if(!cost.assess(0,rs.length+summary.offers.length+pending.length))return stop('reading-limit');
    if(mode==='blocked')return stop('read-disabled');
    if(mode==='misbound')demand.roles=demand.roles.filter(t=>t!=='capacity');
    const response=graph.request(demand,{flat:mode==='flat',limit:32});
    const work=response.examined+response.eligible*4;
    if(!cost.assess(0,work))return stop('index-cost');
    item.lookup={examined:response.examined,eligible:response.eligible,
      offers:response.offers.map(t=>t.effect),checks:response.trace.map(t=>t.status)};
    const special=response.offers.filter(t=>t.effect===methodType&&t.form==='constraint');
    if(!special.length&&!forced)return stop(response.reason??'general-only');
    const law=rs.map(r=>r.law.exchange);
    const links=pending.map(i=>v.links[i]),states=pending.map(i=>v.states[i]);
    if(!available||!exposed||states.includes(1)||!pending.length)return stop('unsupported-contrast');
    if(law.includes('unrelated'))return stop('unpriced-complement');
    const effects=new Map();
    for(const a of operation){
      const c=a.steps[0];
      if(c.d!==6)continue;
      const j=v.places.findIndex(p=>unchanged(p,c.p));
      if(j>=0)effects.set(law[a.world]+'/'+v.links[j],a.basis.stock[0]);
    }
    const missing=law.filter(t=>!['exclude-linked','requires-link'].includes(t)&&
      links.some(x=>!effects.has(t+'/'+x)));
    if(missing.length)return stop('incomplete-projection');
    // Reserve one common comparison. No effect is admitted on an unknown
    // cost. The historical query is charged even in the direct control.
    if(cost.available<4||!cost.assess(2,law.length*(1+links.length)))return stop('protected-budget');
    item.calls++;
    const report=protection(v.vector,states,links,law,remaining,effects,cost.q,mode==='swapped');
    if(!report)return stop('unavailable-protection');
    item.result=report;
    if(mode==='observer')return stop('diagnostic-only');
    const reachable=independent.map(i=>law[i]);
    if(!unchanged(reachable.slice().sort(),report.retained.slice().sort()))return stop('scope-conflict');
    const stable=links.flatMap((x,i)=>{
      const zone=report.domains.find(g=>g.linked===x);
      return zone&&!zone.lost.length?[pending[i]]:[];
    });
    const minimum=Math.max(0,2*pending.length-remaining);
    item.common={eligible:stable,minimum,maySpend:Math.min(stable.length,available)};
    if(!v.partial||v.other==null||stable.length<minimum||minimum>available||!stable.length)
      return stop('insufficient-common-capacity');
    if(!cost.assess(1,stable.length+pending.length))return stop('composition-cost');
    return {item,allocation:{members:stable,need:minimum,stock:available,worlds:independent},
      ignore:mode==='watch'};
  };
}
