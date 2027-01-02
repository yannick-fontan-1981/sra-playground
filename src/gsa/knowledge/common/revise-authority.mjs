// Isolated reasoning episodes only. A received answer can favor a
// hypothesis without authorizing its use after the question changes.
import {generation} from './generation.mjs';
import {session} from './service-session.mjs';
import {recall} from './induce-services.mjs';
import {conjugate} from './transfer-successors.mjs';
import {interpret} from './receipt-orientation.mjs';
import {rethink} from './resume-inquiry.mjs';
import {relocate} from './unselected-forecasts.mjs';
import {partition,separation} from './relevant-partitions.mjs';
import {arrangements,reuse} from './evidence-preservation.mjs';
import {receiptModel} from './recover-measurements.mjs';

const same=(a,b)=>a.length===b.length&&a.every((t,i)=>t===b[i]);
const range=n=>Array.from({length:n},(_,i)=>i);
const restrict=(memory,indices)=>({...memory,maintain:indices.map(i=>memory.maintain[i])});

function claim(cost,charge){
  const {branches:n,spent}=charge;
  if(charge.calls!==1||charge.cuts||spent.tests<n||
    Object.keys(spent).some(k=>spent[k]>cost.budget[k])||
    !cost.assess(n,spent.edges)||!cost.test(spent.tests-n))throw Error('Unpaid assessment');
  for(const k of ['search','walks','investigations','probes'])cost.budget[k]-=spent[k];
}

// Establish the association from the statements themselves. Two
// occurrences of a proposition would make this transport ambiguous.
export function permutation(before,after,g){
  const n=before.length;
  if(!n||n!==after.length||!g.spend('links',8*n+n*n))return;
  const keys=terms=>terms.map(t=>JSON.stringify(Object.keys(t).sort().map(k=>[k,t[k]])));
  const a=keys(before),b=keys(after),map=a.map(t=>b.indexOf(t));
  if(new Set(map).size!==n||map.includes(-1))return;
  return map;
}

// The order of attention is provisional. A previously disfavored law
// may still matter, and reordering it cannot change its predicted effect.
function prepare(prior,opening,bit,trace,cost,g,options){
  const {predictions}=opening.choice;
  const matches=[0,1].filter(k=>predictions[k]===bit);
  if(!g.spend('constraints',4,1)||matches.length!==1)return;
  const old=opening.history.find(q=>q.used);
  const all=range(prior.maintain.length);
  const favored=all.filter(i=>Number(old.forecast[i])===matches[0]);
  if(!favored.length||!g.spend('comparisons',all.length*3))return;
  const initial=restrict(prior,favored);
  const rival=all.filter(i=>!favored.includes(i));
  const order=options.stationary?all:options.reverse?[...rival,...favored]:[...favored,...rival];
  const ranked=restrict(prior,order);
  const map=permutation(prior.maintain,ranked.maintain,g);
  if(!map)return;
  const live=options.trust?favored.map(i=>map[i]):range(order.length);
  trace.prior={decoded:matches[0],favored,order,map,reopened:live.length-favored.length};
  return {initial,ranked,map,live};
}

// Search only the previous inquiry's hypothetical returns. No credit
// is assigned to a forecast until its proposed test has actually run.
function contrasts(opening,frame,limits,cost,g,options){
  const n=frame.map.length,bank=[];
  for(const [id,q]of opening.history.entries()){
    if(options.chosen&&!q.used||options.none)continue;
    if(!g.spend('formed',2*n+3,1)||q.forecast.length!==n)return;
    const sample=relocate(q.sample,limits,g);
    if(!sample)continue;
    const forecast=options.direct?partition(frame.ranked,sample,cost):
      options.unbound?q.forecast:conjugate(frame.map,q.forecast);
    if(!forecast||forecast.length!==n)return;
    if(options.check){
      const measured=partition(frame.ranked,sample,cost);
      if(!measured||!same(measured,forecast))return;
    }
    bank.push({id,sample,forecast,used:q.used});
  }
  return bank;
}

function best(bank,live,demand,g,opts){
  let choice;
  const needed=demand&&live.map(i=>demand[i]);
  const open=!!needed?.some(t=>t!==needed[0]);
  if(!open&&!opts.learn)return;
  for(const item of bank){
    if(!g.spend('comparisons',live.length**2+live.length))return;
    const labels=live.map(i=>item.forecast[i]);
    const {gain,relevant}=separation(needed??labels.map(()=>false),labels);
    if(!gain||open&&!relevant)continue;
    // A distinction that affects the immediate decision comes first.
    // Only the residual ties have prospective value for another need.
    if(choice&&(choice.relevant>relevant||choice.relevant===relevant&&
      (choice.gain>gain||choice.gain===gain&&choice.item.sample.authority.length<=item.sample.authority.length)))continue;
    choice={item,gain,relevant,cause:open?'unresolved-conclusion':'unidentified-premise'};
  }
  return choice;
}

// Compile the discriminating test only after the request. The two
// calibration events must have an invariant answer across all live laws.
function issue(chosen,live,frame,query,policy,g,cost,opts){
  const {width}=query;
  if(!Number.isSafeInteger(width)||width<2||width>cost.budget.probes||
    !cost.budget.investigations)return {stop:'insufficient-receipts'};
  const forms=arrangements(width,policy,g,cost);
  if(!forms?.chosen)return {stop:'no-informative-report'};
  const choice=forms.chosen;
  const anchor=[],probe=chosen.item.sample;
  const start=probe.frames[0];
  for(const end of [start,start.map(()=>0)]){
    if(!g.spend('formed',2*start.length+2))return {stop:'limited-preparation'};
    const example={original:probe.original,frames:[start,end],authority:[]};
    const forecast=partition(restrict(frame.ranked,live),example,cost);
    if(!forecast)return {stop:'unverified-anchor'};
    if(forecast.every(t=>t===forecast[0]))anchor[Number(forecast[0])]=example;
  }
  if(!g.spend('links',width*(start.length*2+4)))return {stop:'limited-binding'};
  const proposal=choice.pattern.map(i=>i===null?probe:anchor[i]);
  if(proposal.some(t=>!t))return {stop:'inconsistent-anchor'};
  if(opts.withhold)return {stop:'withheld-report'};
  cost.budget.probes-=width;
  cost.budget.investigations--;
  return {choice,proposal,anchor};
}

export function reconsider(input){
  const prior=recall(input.memory),opts=input.settings??{},policy=receiptModel(input.model);
  const ledger=session();
  let first,frame,next,bank,active,orientation,phase=0;
  const result=r=>({...r,cost:ledger.cost()});
  function start(){
    if(phase!==0)throw Error('Repeated task');
    first=rethink({...input,settings:{}}).start();
    ledger.call(cost=>claim(cost,first.cost));
    phase=first.proposal?1:3;
    return result(first);
  }
  function decide(cost,g,trace){
    const {live}=frame;
    const terms=restrict(frame.ranked,live);
    const q=reuse({memory:terms,sample:next.sample,limits:next.limits});
    claim(cost,q.cost);
    const end=reason=>{
      phase=3;
      return {trace,state:q.state,plan:q.plan,reason,terms};
    };
    if(!bank||!bank.length)return end('no-contrast');
    if(q.reason&&q.reason!=='no-experiment'&&!['yes','no'].includes(q.state))return end(q.reason);
    const demand=Array(frame.map.length).fill(null);
    if(q.permission){
      if(q.permission.length!==live.length)return end('unknown-purpose');
      for(const [j,i]of live.entries())demand[i]=q.permission[j];
    }
    trace.live=live;trace.present=q.state;trace.demand=demand;
    const chosen=best(bank,live,demand,g,opts);
    if(!chosen)return end(q.reason);
    const {item,gain,relevant,cause}=chosen;
    trace.selection={id:item.id,formerChoice:item.used,gain,relevant,cause};
    const test=issue(chosen,live,frame,next,policy,g,cost,opts);
    if(test.stop)return end(test.stop);
    active={...test,forecast:item.forecast};
    phase=2;
    return {terms,trace,provisional:q.state,choice:test.choice,proposal:test.proposal};
  }
  function change(bit,request){
    if(phase!==1||![0,1].includes(bit)||!request)throw Error('Unexpected task');
    next=request;
    return result(ledger.call(cost=>{
      const g=generation(cost,'revise-authority'),trace={work:g.stats};
      frame=prepare(prior,first,bit,trace,cost,g,opts);
      if(!frame){phase=3;return {trace,terms:prior,state:'unknown',reason:'first-report'}}
      bank=contrasts(first,frame,next.limits,cost,g,opts);
      trace.bank=bank;
      trace.accepted=frame.initial;
      return decide(cost,g,trace);
    }));
  }
  function receive(bit){
    if(phase!==2||![0,1].includes(bit))throw Error('Unexpected receipt');
    return result(ledger.call(cost=>{
      const g=generation(cost,'reopen-local-proof'),trace={work:g.stats};
      const {forecast,choice}=active;
      let compatible;
      if(opts.reconsiderReading){
        const u=interpret(active,frame.live,bit,orientation,cost,g,trace,opts);
        orientation=u.remaining;
        if(u.reason){
          phase=3;
          return {trace,terms:restrict(frame.ranked,frame.live),state:'unknown',reason:u.reason};
        }
        if(u.issued){
          active=u.pending;
          return {trace,terms:restrict(frame.ranked,frame.live),proposal:u.issued};
        }
        compatible=u.kept;
      }else compatible=frame.live.filter(i=>choice.predictions[Number(forecast[i])]===bit);
      active=null;
      if(!g.spend('comparisons',frame.live.length*3,1)||!compatible.length||
        compatible.length>=frame.live.length||opts.forget){
        phase=3;
        return {trace,terms:restrict(frame.ranked,frame.live),state:'unknown',reason:'unverified-update'};
      }
      trace.receipt={bit,before:frame.live,after:compatible};
      frame.live=compatible;
      return decide(cost,g,trace);
    }));
  }
  return {start,change,receive};
}
