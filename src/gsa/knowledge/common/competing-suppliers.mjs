// Look for a deficit even in a generous mobility model. Compare actors
// by their projected effects at a common demand. No command suggested by
// the contact calculation can be executed by the motion planner.
import {components} from './walking-regions.mjs';
import {advance} from './surface-facts.mjs';
import {substituteSurvey} from './survey-bounds.mjs';
import {reliability} from './reliability-services.mjs';

export function deficits(labels,sites,agents){
  const counts=new Map();
  for(const p of sites)if(labels[p]>=0)counts.set(labels[p],(counts.get(labels[p])??0)+1);
  for(const p of agents)if(counts.has(labels[p]))counts.set(labels[p],counts.get(labels[p])-1);
  return new Set([...counts].filter(([,n])=>n>0).map(([i])=>i));
}

// A proposed approach neither proves arrival nor teleports the actor in
// the search. Only the real simulator can authorize each step of a route.
function possibilities(g,x,labels,short,menu,ledger,report){
  const s=x.state,active=s.agents,choices=x.laws;
  const occupied=new Set([...active,...s.crates,...s.threats,...s.mirrors]);
  const operations=menu.filter(d=>d>0&&d<=4);
  const cover=new Map();
  if(!ledger.pay(g.count+occupied.size+menu.length))return;
  for(let origin=0;origin<g.count;origin++){
    const start=labels[origin];
    if(start<0)continue;
    for(const [i,p]of active.entries()){
      if(!ledger.pay(1))return;
      if(start!==labels[p]||p!==origin&&occupied.has(origin))continue;
      const state={...s,agents:active.slice(),turn:i};
      state.agents[i]=origin;
      for(const d of operations){
        const landed=new Map();
        for(const rule of choices[i]){
          if(!ledger.pay(1))return;
          report.projections++;ledger.stats.transitions++;
          const laws=[];laws[i]=rule;
          const after=advance(g,state,d,laws);
          if(!after)continue;
          const target=labels[after.agents[i]];
          if(target===start||!short.has(target))continue;
          landed.set(target,(landed.get(target)??0)+1);
        }
        for(const [target,count]of landed){
          if(!ledger.pay(1))return;
          if(!cover.has(target))cover.set(target,[]);
          cover.get(target).push({i,origin,d,possible:count,total:choices[i].length});
        }
      }
    }
  }
  return cover;
}

export function alternatives(cover,ledger){
  const found=new Map();
  for(const [target,records]of cover){
    // One witness per provider and geometry suffices. A capability
    // unanimous at a different approach is an alternative for that actor.
    const assured=records.filter(t=>t.possible===t.total);
    const available=new Set(assured.map(t=>t.i));
    if(!ledger.pay(1+2*records.length))return;
    for(const a of records){
      if(available.has(a.i))continue;
      const same=q=>q.origin===a.origin&&q.d===a.d;
      if(!ledger.pay(assured.length+1))return;
      const b=assured.find(same)??assured[0];
      if(!b)continue;
      const prior=found.get(a.i),shared=same(b);
      // Use the best supported option. A more material disagreement
      // cannot be manufactured by retaining a weaker approach.
      if(prior&&(prior.option.possible>a.possible||
        prior.option.possible===a.possible&&(prior.shared||!shared)))continue;
      found.set(a.i,{target,option:a,substitute:b,shared});
    }
  }
  return [...found.values()];
}

export function assess(g,x,need,ctx,ledger,o={}){
  const n=x.state.agents.length;
  if(o.noReliability||n<2||!ctx.menu.includes(6)||!need.sites?.length||
     !x.laws.some(rows=>rows.length>1))return;
  const report={projections:0,evaluations:0,applied:false};
  if(!ledger.pay(n+need.sites.length))return;
  // Flat comparison: skip all spatial and functional evidence, charge
  // the same number of alternatives for every uncertain participant.
  if(o.allUncertain){
    const debit=x.laws.map(t=>Math.max(t.length-1,0));
    const applied=!o.passive&&!o.unlinked;
    return {debit,applied,report:{...report,applied,debit,flat:true}};
  }
  const labels=components(g,x.state,ledger.pay);
  if(!labels)return;
  const missing=deficits(labels,need.sites,x.state.agents);
  report.short=missing.size;
  if(!missing.size)return;
  if(o.deficitOnly){
    const debit=x.laws.map(t=>Math.max(t.length-1,0));
    const applied=!o.passive&&!o.unlinked;
    return {debit,applied,report:{...report,applied,debit,gap:true}};
  }
  if(o.reduceSurvey){
    const procedure=substituteSurvey(labels,missing,x,ctx,ledger,o);
    if(ledger.stats.cut)return;
    if(procedure){
      report.procedure=procedure;
      if(procedure.applied)return {report,applied:false};
    }
  }
  // Use the same optimistic view as in the deficit test. Reopening an
  // obstacle here exposes a conditional provider, never a certified move.
  if(!ledger.pay(g.gates.length+g.count))return;
  const optimistic={...g,barrier:g.barrier.map(q=>q&&({...q,condition:null,open:true})),
    gates:[],conditions:[]};
  const cover=possibilities(o.presentOnly?g:optimistic,x,labels,missing,ctx.menu,ledger,report);
  if(!cover)return;
  const evidence=alternatives(cover,ledger);
  if(!evidence)return;
  const mixed=evidence.length>0,shared=evidence.some(t=>t.shared);
  const facts={'control-choice':ctx.menu.includes(6),'walking-deficit':!!missing.size,
    'alternate-source':mixed,'mixed-forecasts':mixed,'unanimous-witness':mixed,
    'common-contact':shared,'separate-contact':mixed&&!shared,unresolved:mixed};
  if(report.procedure?.substitute)report.procedure.checked=!mixed;
  const proof=reliability(facts,ctx.cost,o);
  if(!proof)return;
  const debit=Array(n).fill(0);
  for(const {option:a}of evidence)debit[a.i]=a.total-a.possible;
  if(!ledger.pay(n+evidence.length))return;
  const applied=proof.supported&&!o.passive&&!o.unlinked;
  Object.assign(report,{evidence,debit,proof,applied});
  return {report,applied,debit};
}

export function reserve(o={}){
  // The activation and full search can share the same paid comparison.
  const cache=new WeakMap();
  return (g,x,need,ctx,ledger,stage)=>{
    if(stage==='continuation')return;
    if(!cache.has(need))cache.set(need,assess(g,x,need,ctx,ledger,o));
    const witness=cache.get(need);
    if(!witness)return;
    const {report,applied,debit}=witness;
    ledger.stats.reliability=report;
    if(!applied)return;
    if(stage==='simultaneous')return o.priceReliability||o.isolatedFirst?undefined:{reliability:report};
    return (z,base)=>{
      if(!ledger.pay(1))return base;
      report.evaluations++;
      const price=debit[z.turn];
      if(o.priceReliability||o.deferOnly)return base;
      return base+(o.inverseReliability?-1:1)*(o.unitReliability?Number(price>0):price);
    };
  };
}
