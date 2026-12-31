// Bind a capacity to unfinished obligations, using the same public
// prefix composition as for exchange. No supplier can nominate an action.
import {canonical} from './knowledge.mjs';
import {compose} from './compose.mjs';
import {effect,calculator,naturals,reading,possibilities,control} from './endowment.mjs';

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
  const p=compose(rs,rows,context,options);
  p.attempts.unshift(need);
  return p;
}
