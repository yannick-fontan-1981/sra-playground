// An effect narrows the local domain of the actor who produced it.
// Other actors retain their alternatives. A route is consistent only
// if all of its steps have a single joint realization of their laws.
import {exercised} from './activation.mjs';
import {advance,command,controls,key} from './surface-facts.mjs';
import {destinations,reaches,ranker} from './motion-bounds.mjs';
import {frontier} from './proximity.mjs';
import {satisfied} from './means.mjs';

export function meter(cost,slice=false){
  const {edges,search,walks}=cost.budget;
  const floor=(amount)=>slice?amount-Math.floor(amount/Math.max(walks,1)):0;
  const margin=floor(edges),safety=floor(search);
  const stats={expanded:0,transitions:0,constraints:0,resumed:false};
  const fail=t=>{stats.cut??=t;return false};
  const pay=n=>!stats.cut&&(slice&&cost.budget.edges-n<margin?
    fail('limited-edges'):cost.assess(0,n)||fail('surface-budget'));
  const open=()=>{
    if(!cost.budget.walks||cost.available<5||!cost.open())return fail('search-budget');
    cost.budget.walks--;
    return true;
  };
  const expand=()=>{
    if(slice&&cost.budget.search<=safety)return fail('limited-expansions');
    if(!cost.budget.search)return fail('development-budget');
    cost.budget.search--;
    stats.expanded++;
    return true;
  };
  return {pay,open,expand,stats};
}

const stamp=(s,ids)=>key(s)+'/'+ids.join(',');
const possible=live=>live.map(t=>(1<<t.length)-1);
function next(g,s,d,live,ids,ledger,guard){
  const j=s.turn;
  const all=d<0||d===5?[{}]:live[j];
  const newMap=new Map();
  let before=0,loss;
  for(const [k,rule]of all.entries()){
    if(d>0&&d<=4&&!(ids[j]&(1<<k)))continue;
    if(!ledger.pay(1))return [];
    ledger.stats.transitions++;
    const rules=[];
    rules[j]=rule;
    const watch=guard?{}:undefined;
    const after=advance(g,s,d,rules,watch);
    if(!after&&watch?.risk)loss=watch.risk;
    before++;
    if(!after||key(s)===key(after))continue;
    const state=key(after);
    if(!newMap.has(state))newMap.set(state,{s:after,seen:state,bits:0,count:0});
    const v=newMap.get(state);
    v.bits|=1<<k;
    v.count++;
  }
  // A discarded forecast may encode an irreversible loss. Its sibling
  // cannot certify a usable continuation while that cause is still live.
  if(loss&&newMap.size){
    if(!ledger.pay(1))return [];
    const record=ledger.stats.mixed??={};
    record[loss]=(record[loss]??0)+1;
    if(guard==='protect')return [];
  }
  return Array.from(newMap.values(),v=>{
    const kept=ids.slice();
    if(d>0&&d<=4)kept[j]=v.bits;
    return {s:v.s,seen:v.seen,ids:kept,test:v.count!==before};
  });
}
function unfold(node){
  const legs=[];
  while(node.prev){
    legs.push({op:node.op,after:node.seen});
    node=node.prev;
  }
  return legs.reverse();
}

export function search(g,x,need,ctx,ledger,settings){
  if(!ledger.open())return;
  const live=need.match?.live??x.laws;
  const base=ranker(g,x,need,ctx,ledger,settings);
  if(!base)return;
  // Only an assessment of already simulated states. The ordinary
  // transition, completion and whole-route checks stay compulsory.
  const adjust=settings.obligations?.(g,x,need,ctx,ledger);
  if(ledger.stats.cut)return;
  const h=adjust?z=>adjust(z,base(z)):base;
  const found=explore(g,x,live,ctx,ledger,settings,h,s=>reaches(s,need.sites));
  return found?.legs;
}

// Only the order of exploration and the admissible control set change
// between the joint search and its conditional subproblems.
export function explore(g,x,live,ctx,ledger,settings,h,met,controller,provisional){
  const root={s:x.state,ids:possible(live),cost:0,tests:0};
  const todo=frontier(),done=new Map();
  todo.add(root,0);
  done.set(stamp(root.s,root.ids),0);
  for(let row;(row=todo.remove());){
    if(row.cost>done.get(stamp(row.s,row.ids)))continue;
    if(met(row.s))return {legs:unfold(row),state:row.s};
    if(provisional&&!provisional.first&&row.cost&&provisional.accept(row.s))
      provisional.first={legs:unfold(row),state:row.s};
    if(row.cost>=ctx.remaining)continue;
    if(!ledger.expand())return;
    const dirs=controls(ctx.menu,g,row.s);
    for(const op of dirs){
      if(op===5&&settings.noExchange)continue;
      if(controller==='single'){
        if(op<0&&row.cost)continue;
      }else if(controller!=null&&(row.s.turn===controller?op<0:op!==-1-controller))continue;
      const cont=next(g,row.s,op,live,row.ids,ledger,settings.guard);
      if(ledger.stats.cut)return;
      for(const t of cont){
        const price=row.cost+1,tests=row.tests+Number(t.test);
        const id=stamp(t.s,t.ids);
        if(price>=(done.get(id)??Infinity))continue;
        done.set(id,price);
        const rank=h(t.s);
        if(ledger.stats.cut)return;
        const score=price+3*rank+tests;
        todo.add({...t,op,cost:price,tests,prev:row},score);
      }
    }
  }
}

// Replay a proposed suffix against the current, unrestricted report.
// A previous scenario can fail even when its first command still exists.
export function checkRoute(g,x,legs,items,ctx,ledger,settings){
  if(!legs.length||legs.length>ctx.remaining)return;
  const done=[],steps=[],info=[],visits=new Map();
  const checks=settings.parallel&&!settings.noJoint?
    items.filter(t=>t.law.sample!=null):[];
  let s=x.state,ids=possible(x.laws);
  for(const {op,after}of legs){
    if(!controls(ctx.menu,g,s).includes(op)||(op===5&&settings.noExchange))return;
    const result=next(g,s,op,x.laws,ids,ledger,settings.guard).find(t=>t.seen===after);
    if(!result)return;
    if(result.test)info.push({test:'participant-effect',in:steps.length+1});
    steps.push(command(x,s,op));
    s=result.s;ids=result.ids;
    if(checks.length){
      if(!ledger.pay(checks.length*s.agents.length))return;
      for(const t of checks)if(!visits.has(t)&&s.agents.includes(t.law.sample))visits.set(t,steps.length);
    }
    done.push(satisfied(s,x.marks));
  }
  const valid=items.filter(t=>t.law.activate?
    settings.activateCuts&&!settings.noMilestone&&legs.length<ctx.remaining&&
    exercised(g,s,t.law.activate):reaches(s,destinations(x,t)));
  if(!valid.length)return;
  const satisfiedGoals=valid.filter(t=>t.law.sample==null&&!t.law.activate);
  // A projected experiment is useful even if the tester moves on to
  // a final mark. This asserts contact only, never a particular response.
  const active=satisfiedGoals.length?[...satisfiedGoals,...visits.keys()]:valid;
  if(satisfiedGoals.length)for(const [t,n]of visits)
    info.push({test:'unresolved-trigger',site:t.law.sample,in:n});
  const intermediate=!satisfiedGoals.length&&active.filter(t=>t.law.activate);
  const exercise=intermediate?.length?intermediate.map(t=>t.law.activate):null;
  if(exercise){
    if(!ctx.cost.budget.investigations||!ctx.cost.budget.probes)return;
    for(const due of exercise)info.push({test:'combined-effect',sites:due.gates,in:steps.length});
  }
  ledger.stats.constraints+=legs.length;
  const basis=active.map(t=>({id:t.id,remaining:t.law.missing,
    sites:t.law.activate?.plates??(t.law.sample==null?done.at(-1):[t.law.sample]),end:s.agents,
    ...visits.has(t)&&{contact:visits.get(t)}}));
  const plan={basis,scope:active.map(t=>t.id),steps,legs,done,info,exposure:info.length,earliest:1,
    ending:s,sideEffects:info.length?['uncertain-motion']:[],
    ...exercise&&{exercise},
    constraint:satisfiedGoals.length?'joint-access':exercise?'test-activation':'unexplained-contact'};
  if(!settings.withoutForecast)plan.premise={relation:x.relation,exact:{outcome:legs[0].after},contains:{}};
  return plan;
}
