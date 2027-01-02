// Study C. A model offers predictions, a service contract establishes
// access and a receipt establishes which continuation still exists.
// No future observation, execution order or fallback is supplied.
import {generation} from './generation.mjs';
import {measure} from '../atlas/address-effort.mjs';

const axes=['time','investigations','probes','search','edges','tests'];
const vector=f=>Object.fromEntries(axes.map(k=>[k,f(k)]));
const zero=()=>vector(()=>0);
const add=(a,b)=>vector(k=>a[k]+b[k]);
const max=(a,b)=>vector(k=>Math.max(a[k],b[k]));
const minus=(a,b)=>vector(k=>a[k]-b[k]);
const enough=(a,b)=>axes.every(k=>a[k]>=b[k]);
const compare=(a,b)=>a.reduce((r,n,j)=>r||n-b[j],0);
const facts=xs=>[...new Set(xs)].sort((a,b)=>a-b);
const identical=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const available=(wanted,have)=>wanted.every(k=>have.includes(k));
const fee=(time,probes=0,investigations=0,search=0,edges=0,tests=0)=>
  ({time,probes,investigations,search,edges,tests});

// Times are durations on the task clock. Search debits are shared with
// reasoning about the operations. No simulation restarts an allowance.
function emission(tool){
  return fee(tool.duration,Number(tool.reads),Number(tool.reads),0,
    1+tool.needs.length+tool.consumes.length,1);
}
function receipt(branch,live){
  return fee(branch.lag,0,0,0,2+live.length+branch.gives.length+branch.loses.length,1);
}
function review(next,tool){
  return fee(0,0,0,0,next.live.length+next.rights.length+tool.needs.length+2,1);
}
const answerCost=live=>fee(1,0,0,0,live.length+1,1);
const closed=(models,live)=>models[live[0]].accept.filter(t=>live.every(i=>models[i].accept.includes(t)));
const action=(tool,state)=>!state.tried.includes(tool.id)&&available(tool.needs,state.rights);

// Invalidating the prediction language of a device does not grant a
// positive observation. Keep the verified alternatives for another test.
export function updateView(state,tool,branch,options={}){
  const possible=branch.visible&&!branch.terminal?state.live.filter(i=>tool.readings[i].includes(branch.value)):state.live;
  const outside=branch.visible&&!branch.terminal&&possible.length===0;
  const live=outside?state.live:possible;
  const spent=options.ignoreLoss?tool.consumes:[...tool.consumes,...branch.loses];
  const rights=facts([...state.rights.filter(k=>!spent.includes(k)),...branch.gives]);
  return {next:{live,rights,tried:facts([...state.tried,tool.id])},outside,
    dropped:state.live.filter(i=>!live.includes(i)),lost:state.rights.filter(k=>!rights.includes(k)),
    gained:rights.filter(k=>!state.rights.includes(k))};
}

function forecast(state,tool,branch,options){
  const projection=updateView(state,tool,branch,options);
  const {next}=projection;
  const receive=receipt(branch,state.live),check=review(next,tool);
  const price=options.skipReception?zero():add(receive,check);
  return {...projection,receive,check,price};
}

function investment(frame,state,tool,options,g){
  if(!g.spend('links',1+tool.outcomes.length*state.live.length))return;
  if(options.immediate&&!tool.reads&&!state.tried.length)return false;
  if(tool.reads)return true;
  // Direct alternative enumerates all accessible preparations even
  // when no untried service mentions the promised evidence.
  if(options.direct)return true;
  const support=tool.outcomes.flatMap(t=>t.gives).filter(t=>!state.rights.includes(t));
  // Connect a preparation to a consumer by missing facts. The reverse
  // edge is only an indication of potential use, never a fixed sequence.
  if(!g.spend('inspected',frame.tools.length*(support.length+1)))return;
  return frame.tools.some(t=>t!==tool&&!state.tried.includes(t.id)&&t.needs.some(x=>support.includes(x)));
}
function order(plan,options){
  const {price,guaranteed,settled,ambiguity}=plan;
  if(options.fixed)return [0];
  const local=[ambiguity,-settled,plan.start.time,plan.start.probes];
  if(options.quick)return local;
  return guaranteed?[-1,price.time,price.probes,...local,price.edges]:[0,...local,price.time];
}

export function build(frame,state,cost,options={}){
  const g=generation(cost,'continuation-before-consultation');
  const log={work:g.stats,compared:0,developed:0,transitions:0,preparations:0,
    discarded:[],stage:[],risk:0};
  const limit=options.depth??4;
  const actual=()=>vector(k=>k==='time'?frame.remaining:cost.budget[k]);
  const space=actual();
  // Each simulated continuation has its own facts and disposable rights.
  // Count alternative successor records retained together, independently
  // from the (stricter) allowance of all debited branch developments.
  let held=0;
  function visit(s,saldo,depth){
    const mark=held;
    const p=explore(s,saldo,depth);
    held=mark+(p?.size??0);
    return p;
  }
  function explore(s,saldo,depth){
    if(!g.spend('inspected',1+s.live.length*(1+frame.models[s.live[0]].accept.length)))return;
    const answers=closed(frame.models,s.live);
    if(answers.length){
      const price=answerCost(s.live);
      if(!enough(saldo,price))return;
      return {action:{answer:answers[0]},guaranteed:true,price,depth:0,state:s};
    }
    if(options.noTest||depth>=limit||!saldo.time)return;
    const proposals=[],tools=options.reverse?[...frame.tools].reverse():frame.tools;
    if(!cost.budget.search){g.cut('search');return}
    if(!g.spend('inspected',tools.length,1))return;
    cost.budget.search--;log.developed++;
    for(const t of tools){
      if(!g.spend('inspected',t.needs.length+s.tried.length+1))break;
      if(!action(t,s))continue;
      if(!investment(frame,s,t,options,g))continue;
      const start=emission(t);
      if(!enough(saldo,start))continue;
      if(!t.reads)log.preparations++;
      let extra=zero(),guaranteed=true,settled=0,ambiguity=0,farthest=0,cut=false;
      const anchor=held;
      const next=minus(saldo,start),outcomes=[];
      for(const b of t.outcomes){
        if(!g.spend('constraints',1+t.needs.length+s.live.length*2+s.rights.length+
          b.loses.length+b.gives.length,1)){cut=true;break}
        log.transitions++;
        const v=forecast(s,t,b,options);
        // A reading supported only by an eliminated scenario is no longer
        // offered. A failure of the entire language is a separate return.
        if(v.outside&&t.readings.some(row=>row.includes(b.value)))continue;
        g.held(++held);
        const remaining=minus(next,v.price);
        const resolved=!b.terminal&&closed(frame.models,v.next.live).length>0;
        const permit=!b.terminal&&(!options.quick||!t.reads||resolved);
        const child=enough(next,v.price)&&permit?visit(v.next,remaining,depth+1):undefined;
        const holds=child?.guaranteed===true;
        if(!holds){guaranteed=false;log.risk++}
        const tail=child?.price??zero();
        const end=add(v.price,tail);
        // Branches are mutually exclusive. Exploration of every branch
        // is paid above, however, and is not an exclusive expense.
        extra=max(extra,end);
        farthest=Math.max(farthest,child?.depth??0);
        if(resolved)settled++;
        else ambiguity=Math.max(ambiguity,v.next.live.length);
        outcomes.push({value:b.value,visible:b.visible,terminal:!!b.terminal,...v,remaining,
          through:child?.depth??null,first:child?.action??null,holds,tail,child});
      }
      if(cut||!outcomes.length){held=anchor;continue}
      const plan={state:s,action:{use:t.id},needs:t.needs,goals:s.live,price:add(start,extra),start,
        size:held-anchor,branches:outcomes,settled,ambiguity,guaranteed,depth:1+farthest};
      if(!depth)log.stage.push({action:plan.action,settled,ambiguity,guaranteed,price:plan.price});
      if(options.strict&&!guaranteed){held=anchor;continue}
      proposals.push(plan);
      if(options.fixed)break;
    }
    // Calculate both rankings at the point where their use is tested.
    const passes=depth?1:2;
    if(!g.spend('comparisons',1+passes*proposals.length*9))return;
    log.compared+=proposals.length;
    proposals.sort((a,b)=>compare(order(a,options),order(b,options)));
    if(!depth&&proposals.length){
      log.recommended=proposals[0].action;
      const local=proposals.slice().sort((a,b)=>compare(order(a,{quick:true}),order(b,{quick:true})));
      log.local=local[0].action;
      if(options.withhold)proposals.splice(0,proposals.length,...local);
    }
    for(const p of proposals.slice(1))log.discarded.push({depth,id:p.action.use,why:
      p.guaranteed===proposals[0].guaranteed?'preference':'unverified-continuation'});
    return proposals[0];
  }
  const plan=visit(state,space,0);
  if(plan&&!g.spend('formed',1+6*(log.stage.length?g.stats.peak:0)))return {log,left:actual(),reason:'bookkeeping'};
  const left=actual();
  if(!plan)return {log,left,reason:g.stats.cuts.length?'computation':'unproved'};
  if(!enough(left,plan.price))return {log,left,reason:'cost-of-enquiry'};
  return {plan,log,left};
}

function promised(plan,actual){
  if(!plan?.branches)return;
  for(const b of plan.branches){
    // Attribute the cost of ALL earlier simulations to every actual path.
    // Do not refund rival calculations or charge the common prefix twice.
    b.remaining=minus(minus(actual,plan.start),b.price);
    if(b.child)promised(b.child,b.remaining);
  }
}
export function enquiry(input,initial,options={}){
  const frame=structuredClone(input),budget={...initial};
  let state={live:frame.models.map((_,i)=>i),rights:facts(frame.rights),tried:[]};
  let pending,carried,terminated=false,step=0;
  const left=()=>vector(k=>k==='time'?frame.remaining:budget[k]);
  function pay(price){
    if(!enough(left(),price))return false;
    frame.remaining-=price.time;
    for(const k of axes)if(k!=='time')budget[k]-=price[k];
    return true;
  }
  function issue(){
    if(pending||terminated)throw Error('Missing receipt');
    const before=left(),cost=measure(budget,options);
    const reuse=!!carried;
    const {plan,log,reason}=carried?{plan:carried}:build(frame,state,cost,options);
    carried=undefined;
    const afterSearch=left();
    const v={step:step++,before,afterSearch,state,log,branches:cost.report().branches,reuse};
    function stop(reason){
      terminated=true;return {...v,stopped:reason,after:left()};
    }
    if(!plan)return stop(reason);
    if(!identical(plan.state,state))return stop('changed-premise');
    if(!enough(afterSearch,plan.price))return stop('no-reserve');
    if(!reuse)promised(plan,afterSearch);
    if(plan.action.answer!=null){
      if(!pay(answerCost(state.live)))return stop('terminal-budget');
      terminated=true;
    }else{
      const tool=frame.tools.find(t=>t.id===plan.action.use);
      if(!tool||!action(tool,state))return stop('missing-premise');
      if(!pay(emission(tool)))return stop('issue-budget');
      pending={tool,plan};
    }
    return {...v,decision:plan.action,plan,after:left()};
  }
  function receive(value){
    if(!pending||terminated)throw Error('No outstanding enquiry');
    const {tool,plan}=pending;
    pending=undefined;
    const b=tool.outcomes.find(x=>x.value===value);
    const pre=plan.branches.find(x=>x.value===value);
    const before=left();
    // Unknown labels cannot justify reconstructing the predicted state.
    if(!b||!pre){
      const paid=pay(fee(b?.lag??0,0,0,0,1+tool.outcomes.length,1));
      terminated=true;
      return {before,value,status:paid?'unknown-channel':'unfunded',after:left()};
    }
    const got=updateView(state,tool,b);
    const report={before,value,got,expected:pre.holds};
    if(!pay(receipt(b,state.live))||!pay(review(got.next,tool))){
      terminated=true;
      return {...report,status:'unfunded',after:left()};
    }
    if(b.terminal){
      terminated=true;
      return {...report,status:'terminal',after:left()};
    }
    state=got.next;
    const after=left();
    const offered=pre.child;
    const feasible=!!offered&&identical(state,offered.state)&&enough(after,offered.price)&&
      (offered.action.answer!=null||action(frame.tools.find(t=>t.id===offered.action.use),state));
    const keep=feasible&&!options.rebuild&&!(options.withhold&&tool.reads&&offered.action.use!=null);
    if(keep)carried=offered;
    return {...report,after,feasible,status:keep?'as-planned':offered?'revise':'improvise'};
  }
  return {issue:()=>structuredClone(issue()),receive:value=>structuredClone(receive(value))};
}
