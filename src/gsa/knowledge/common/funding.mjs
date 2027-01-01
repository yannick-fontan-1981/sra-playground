// Bind a capacity to unfinished obligations, using the same public
// prefix composition as for exchange. No supplier can nominate an action.
import {canonical} from './knowledge.mjs';
import {compose} from './compose.mjs';
import {effect,calculator,naturals,reading,possibilities,control,operation} from './endowment.mjs';

const out=Symbol('exhausted');
const unknown=Symbol('unverified');
const stepCost=t=>t.length;
const stamp=s=>canonical(s.map(i=>i.command));
const comparison=(a,b)=>stepCost(a)-stepCost(b)||(stamp(a)<stamp(b)?-1:1);

function choices(q){
  const seen=new Set();
  // Preserve one representative of each possible effect class including
  // the first vacancy and the partially occupied vessel.
  const head=naturals(q)[0];
  return possibilities(q).filter(i=>{
    const key=i<0?'other':canonical([q.states[i],q.links[i],i===head]);
    if(seen.has(key))return false;
    seen.add(key);return true;
  });
}
export function capacity(rs,context,options){
  const {cost,remaining}=context;
  const q=rs[0].relation,apply=calculator(cost,options.factor),rows=[];
  const {reuse}=options;
  const stored=reuse?(context.memo.residual??=new Map()):new Map();
  const origin=canonical([q.places,q.other,q.partial]);
  const paidBefore=reuse?new Set(stored.keys()):new Set();
  const missing=naturals(q);
  const need={deficit:Math.max(0,missing.length-q.vector[0]),
    work:missing.length,horizon:remaining,
    exposed:missing.filter(t=>q.links[t]===1),available:q.vector[0],
    transferred:q.recall?.kind??null,developed:0,transitions:0,reused:0};
  let started=false;
  if(reuse){need.carried=0;need.validations=0}
  function start(){
    if(started)return true;
    if(!cost.budget.walks||!cost.open())return false;
    started=true;cost.budget.walks--;
    return true;
  }
  if(!reuse&&!start())return {offers:[],cut:'capacity-budget'};
  function validate(v,kind,steps){
    if(!steps)return true;
    let state=v;
    for(const step of steps){
      const j=step.index;
      const {w,observed,command}=project(state,j,kind);
      need.validations++;
      if(!sameReading(command,step.command)||!sameReading(observed,step.observed))return false;
      state=w;
    }
    return naturals(state).length===0;
  }
  function sameReading(x,y){return canonical(x)===canonical(y)}
  function project(v,index,kind){
    if(!cost.assess(0,1+2*v.states.length))throw out;
    need.transitions++;
    const w=effect(v,index,kind,apply);
    if(!w)throw unknown;
    return {command:control(v,index),index,w,observed:reading(w)};
  }
  // Dynamic programming per intact law. Do not splice a future release
  // under one law into the balance of another. Each productive operation
  // either prepares the vacancy or closes it. Refusal can be a probe only
  // at the root, where its price is subtracted from the residual budget.
  function suffix(v,kind,left){
    const pending=naturals(v);
    if(!pending.length)return [];
    if(pending.length>left)return;
    const key=canonical([origin,reading(v),v.stalled,kind,left]);
    if(stored.has(key)){
      const plan=stored.get(key);
      const carried=paidBefore.has(key);
      if(!carried||validate(v,kind,plan)){
        if(carried){need.carried++;paidBefore.delete(key)}
        need.reused++;return plan;
      }
      stored.delete(key);
    }
    if(!start())throw out;
    if(cost.budget.search<1)throw out;
    cost.budget.search--;need.developed++;
    const feasible=[];
    for(const i of choices(v)){
      const a=project(v,i,kind);
      if(v===a.w)continue;
      const tail=suffix(a.w,kind,left-1);
      if(tail)feasible.push([a,...tail]);
    }
    const best=feasible.sort(comparison)[0];
    stored.set(key,best);
    return best;
  }
  try{
    const keys=choices(q);
    for(const [world,r] of rs.entries()){
      const kind=r.law.exchange;
      for(const i of keys){
        if(remaining<missing.length)break;
        const start=project(q,i,kind);
        if(q===start.w&&rs.length===1)continue;
        const rest=suffix(start.w,kind,remaining-1);
        if(!rest)continue;
        const path=[start,...rest],done=[];
        let before=q;
        for(const a of path){
          const left=naturals(a.w);
          done.push(naturals(before).filter(i=>!left.includes(i)));
          before=a.w;
        }
        const read=path.slice(0,-1).map(t=>t.observed);
        rows.push({world,steps:path.map(a=>a.command),read,done,
          basis:{sites:done.flat(),law:kind,stock:path.map(a=>a.w.vector)},
          assumptions:['one-unit-for-a-binding',...path.some(a=>a.index<0)?
            ['visible-vacancy-order','repeat-partial-operation']:[]],
          info:rs.length>1?[{test:'remaining-quantity',in:1}]:[],
          sideEffects:['consumes-or-releases-a-unit',...q===start.w?['refusal-probe']:[]]});
      }
    }
  }catch(e){
    if(e!==out&&e!==unknown)throw e;
    return {offers:[],attempts:[need],cut:e===out?'capacity-work-limit':'unavailable-quantity-effect'};
  }
  // Reproject a candidate from a different quantity law before accepting
  // it as a common witness. A repeated control must still be possible at
  // its own date. It must discharge all outstanding obligations.
  function replay(world,commands){
    const kind=rs[world].law.exchange,steps=[],done=[],read=[],stock=[];
    let state=q;
    try{
      for(const command of commands){
        const i=operation(state,command);
        if(!possibilities(state).includes(i))return;
        const next=project(state,i,kind);
        if(next.w===state||!sameReading(command,next.command))return;
        const left=naturals(next.w);
        steps.push(next.command);
        done.push(naturals(state).filter(j=>!left.includes(j)));
        stock.push(next.w.vector);
        state=next.w;
        if(!left.length)return {world,steps,read,done,
          basis:{sites:done.flat(),law:kind,stock},
          assumptions:['one-unit-for-a-binding',...steps.some(s=>s.d!==6)?
            ['visible-vacancy-order','repeat-partial-operation']:[]],
          info:[],sideEffects:['consumes-or-releases-a-unit']};
        read.push(next.observed);
      }
    }catch(e){
      if(e!==out&&e!==unknown)throw e;
    }
  }
  const p=compose(rs,rows,context,options.joint?
    {...options,joint:{...options.joint,replay}}:options);
  p.attempts.unshift(need);
  if(options.consult&&p.offers.length&&!p.cut){
    const proposal=options.consult(rs,context,rows,p,options);
    const item=proposal.item;
    p.attempts.push(item);
    if(!proposal.allocation)return p;
    const {members,need:minimum,stock,worlds}=proposal.allocation;
    const fast=members.slice(0,Math.min(stock,members.length));
    if(fast.length<minimum)throw Error('Insufficient affordable progress');
    const plan=fast.concat(Array((missing.length-fast.length)*2).fill(-2));
    if(plan.length>remaining){item.stop='unfunded-composition';return p}
    const projected=[];
    try{
      for(const world of worlds){
        const kind=rs[world].law.exchange,steps=[],done=[],read=[],stock=[];
        let state=q;
        for(const id of plan){
          if(!possibilities(state).includes(id))break;
          const result=project(state,id,kind);
          const left=naturals(result.w);
          if(state===result.w)break;
          steps.push(result.command);
          stock.push(result.w.vector);
          done.push(naturals(state).filter(i=>!left.includes(i)));
          state=result.w;
          read.push(result.observed);
        }
        if(naturals(state).length||steps.length!==plan.length)continue;
        projected.push({world,steps,done,read:read.slice(0,-1),
          basis:{sites:done.flat(),law:kind,stock},
          assumptions:['jointly-affordable','visible-vacancy-order','repeat-partial-operation'],
          sideEffects:['committed-units','recovery-before-deadline']});
      }
    }catch(e){
      if(e!==out&&e!==unknown)throw e;
      item.stop='unavailable-verification';return p;
    }
    item.certificates=projected.length;
    if(projected.length!==worlds.length){item.stop='incomplete-common-future';return p}
    const extra=compose(rs,projected,context,{...options,singleRank:true});
    item.verified=extra.attempts;
    if(!extra.offers.length){item.stop='common-future-unavailable';return p}
    for(const t of extra.offers){
      p.offers.push({...t,conditioned:true,...proposal.ignore&&{watch:true}});
      item.proposals++;
    }
    item.used=!proposal.ignore;
  }
  return p;
}
