import {assign} from './source-allocation.mjs';
import {maintain} from './service-window.mjs';

// Evaluate the selected dependency graph by demand. No operator can
// invoke another calculator or pick its name. The inherited comparator
// can also fill a missing port after an explicit refusal.
export function realize({task,components,ports,sources,goal,cost,g}){
  const providers=new Map(components.map(c=>[c.effect.kind,c]));
  const values=new Map(ports);
  const trace={order:[],calls:[],recovered:[]};
  const visiting=new Set();
  function get(k){
    if(values.has(k))return values.get(k);
    const p=providers.get(k);
    if(!p||visiting.has(k)||!g.spend('links',p.requires.length+2))return;
    visiting.add(k);
    const args={};
    for(const v of p.requires){
      const binding=get(v.kind);
      if(binding===undefined)return;
      args[v.kind]=binding;
    }
    const make=operations[p.effect.type];
    const data=make?make(p,args,task,cost,trace,sources,g):p.value;
    visiting.delete(k);
    if(data===undefined)return;
    trace.order.push(p.id);
    values.set(k,data);
    return data;
  }
  const result=get(goal.kind);
  return {...trace,...result??{state:'unknown',reason:g.stats.cuts.length?'budget':'unbound-input'}};
}

function coverage(p,args,task,cost,trace){
  const series=args['observed-bearers'];
  if(!series||!args.window||!task.hold)return;
  // Unrestricted raw observations are available even without the
  // corresponding published requirement (inherited control).
  const answer=maintain({frames:series,
    original:args['initial-role']??task.hold.original,
    authority:args.authorization??task.hold.authority},p.terms,cost);
  trace.calls.push({calculation:p.id,state:answer.state,reason:answer.reason??null});
  return answer;
}

function release(p,args,task,cost,trace,sources,g){
  if(!g.spend('inspected',task.offers.length*3))return;
  const condition=p.requires.length?args[p.requires[0].kind]:{state:'yes'};
  const withheld=new Set(task.hold?.affected);
  return {condition,permitted:condition.state==='yes'?task.offers:
    task.offers.map((v,i)=>withheld.has(i)?[]:v),possible:task.offers};
}

function allocation(p,args,task,cost,trace,sources,g){
  const {requirements:need,allowance:budget,incidences:{condition,permitted,possible}}=args;
  const stop=reason=>({state:'unknown',reason});
  if(condition.reason==='limit')return stop('budget');
  let origins=args.origins??sources.find(t=>t.method==='ledger')?.value;
  const run=(offers,optimistic=false)=>{
    const a=assign({need,budget,offers,origins},p.terms,cost);
    trace.calls.push({calculation:p.id,state:a.state,reason:a.reason??null,optimistic});
    return a;
  };
  let a=run(permitted);
  if(a.reason==='missing-provenance'&&sources.length){
    if(!g.spend('formed',sources.length+possible.length,1))return stop('budget');
    const recovered=sources.toSorted((a,b)=>a.price-b.price)[0];
    origins=recovered.value;
    trace.recovered.push(recovered.method);
    a=run(permitted);
  }
  if(a.state==='unknown')return stop(a.reason);
  // First look for a common realization on unquestioned offers. To
  // certify failure check the upper bound too, at the real cost.
  if(a.state==='no'&&condition.state==='unknown'){
    const b=run(possible,true);
    if(b.state!=='no')return stop(b.state==='unknown'?'budget':'open-service');
  }
  if(!g.spend('comparisons',a.plans.length*(possible.length+4)))return stop('budget');
  const used=p=>p.filter(Boolean).length;
  const best=a.plans.reduce((r,p)=>!r||used(p)<used(r)?p:r,null);
  return {state:a.state,warrant:condition.state,reason:null,plan:best};
}

const operations={truth:coverage,contributions:release,plans:allocation};
