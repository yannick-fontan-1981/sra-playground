import {sameEncoding as equal} from './collections.mjs';
// Shared consumptive planning and balance equations. No pixel reader or
// control policy is imported. Each planner supplies its search procedure.
function insert(counts,tokens,amount=1) {
  for(const t of tokens)counts.set(t,(counts.get(t)??0)+amount);
  return counts;
}
export function multiset(tokens){
  return insert(new Map(),tokens);
}

// Cancel common occurrences without losing the original records, their
// order or repeated labels. Prefer the first equal occurrence in a tie.
// A visible residual is weaker evidence than physical object identity.
export function residuals(before,after,name=x=>x){
  const a=before.map(x=>name(x)),b=after.map(x=>name(x));
  function remainder(row,names,counts){
    return row.filter((_,i)=>{
      const k=names[i],n=counts.get(k);
      if(!n)return true;
      counts.set(k,n-1);
      return false;
    });
  }
  return {removed:remainder(before,a,multiset(b)),added:remainder(after,b,multiset(a))};
}

// Backtracking on available material. A candidate may reserve several
// units atomically, even several units of one resource. An empty demand
// is reusable. Restore the whole reservation on every iterator exit,
// including early acceptance, cancellation and an exception.
const one=x=>[x];
export class ResourcePool{
  constructor(stock){
    this.available=multiset(stock);
    this.remaining=[...this.available.values()].reduce((s,n)=>s+n,0);
  }
  *reservable(domain,demand=one,equivalent){
    const seen=equivalent&&new Set();
    for(const option of domain){
      const group=equivalent?.(option);
      if(seen?.has(group))continue;
      const required=demand(option);
      if(!Array.isArray(required))throw TypeError('Expected a list of required units');
      const tokens=demand===one?required:required.slice();
      if(tokens.length===1){
        if(!this.available.get(tokens[0]))continue;
      }else if(tokens.length&&!covers(this.available,multiset(tokens)))continue;
      seen?.add(group);
      insert(this.available,tokens,-1);this.remaining-=tokens.length;
      try{yield option}finally{
        insert(this.available,tokens);this.remaining+=tokens.length;
      }
    }
  }
}

// Lazy ordered product for exact enumeration. For signed constraints,
// lower bounds and propagation over future domains use balance.solve.
// Independent caps on work and returned tuples distinguish a truncated
// search from an exhausted one. The empty tuple counts as a candidate.
export function* allocations(domains,stock,{demand=one,equivalent,limit=Infinity,
    nodes=Infinity,report={}}={}){
  const pool=new ResourcePool(stock),row=[];
  Object.assign(report,{examined:0,emitted:0,cut:false});
  function* visit(i){
    if(report.examined>=nodes){report.cut=true;return}
    report.examined++;
    if(i===domains.length){
      if(report.emitted>=limit){report.cut=true;return}
      report.emitted++;
      yield row.slice();return;
    }
    for(const choice of pool.reservable(domains[i],demand,equivalent)){
      row.push(choice);
      yield* visit(i+1);
      row.pop();
      if(report.cut)return;
    }
  }
  let exhausted=false;
  try{yield* visit(0);exhausted=true}
  finally{if(!exhausted)report.cut=true}
}

// Preimage of an upward closed target under a consumptive rule.
// Required = inputs + max(0,required - outputs). Adding the inputs
// last prevents a rule from satisfying its own precondition.
export function preimage(required,from,to){
  const before=new Map(required);
  for(const t of to){
    const n=before.get(t)??0;
    if(n>1)before.set(t,n-1);
    else before.delete(t);
  }
  return insert(before,from);
}

export function applyRule(stock,{from,to}){
  const after=insert(new Map(stock),from,-1);
  for(const n of after.values())if(n<0)return;
  return insert(after,to);
}

// A collection of local rewrites makes one indivisible transition.
// Each input belongs to the preceding state and may be spent only once.
// Output order is explicit. Capacity is checked after all withdrawals.
// Sites omitted by the caller are unchanged. Reject an unknown site.
// A stack requires removals in top-first order, a bag permits any order.
export function batch(changes,contents,capacity,stack){
  const groups=new Map();
  for(const {site,from=[],to=[]} of changes){
    const rule=groups.get(site);
    if(rule){rule.from.push(...from);rule.to.push(...to)}
    else groups.set(site,{from:from.slice(),to:to.slice()});
  }
  const touched=new Map();
  for(const [site,rule]of groups){
    const before=contents(site),limit=capacity(site);
    if(!Array.isArray(before)||!(limit===Infinity||Number.isSafeInteger(limit)&&limit>=0))return;
    const {from,to}=rule;
    if(before.length<from.length||before.length-from.length+to.length>limit)return;
    let after;
    if(stack?.(site)){
      if(from.some((v,i)=>v!==before[before.length-1-i]))return;
      after=before.slice(0,before.length-from.length);
      after.push(...to);
    }else{
      const counts=applyRule(multiset(before),rule);
      if(!counts)return;
      after=[];
      for(const [token,n]of counts)for(let i=0;i<n;i++)after.push(token);
    }
    touched.set(site,after);
  }
  return touched;
}

export function covers(stock,required){
  for(const [k,n]of required)if((stock.get(k)??0)<n)return false;
  return true;
}

export function schedule(bestFirst,stock,goal,rules,budget,options={}){
  const active=[];
  const types=new Set([...stock.keys(),...goal.keys()]);
  let unit=Infinity;
  for(const [i,{from,to,price}]of rules.entries()){
    if(!to.length||!(price>0)||!Number.isFinite(price))continue;
    if(options.noSplit&&from.length<to.length)continue;
    if(options.noJoin&&from.length>to.length)continue;
    for(const t of [...from,...to])types.add(t);
    // Counterfactual with no shared products. Grant the planner one
    // output of its choice and still pay the full cost of production.
    const variants=options.oneProduct?[...new Set(to)].map(t=>[t]):[to];
    for(const out of variants){
      active.push({from,out,i,price});
      unit=Math.min(unit,price/out.length);
    }
  }
  const tokens=[...types],key=a=>tokens.map(t=>a.get(t)??0).join(',');
  const lower=a=>{
    let missing=0;
    for(const [t,n]of a)missing+=Math.max(0,n-(stock.get(t)??0));
    return missing?missing*unit:0;
  };
  let expanded=0,generated=0;
  const complete=a=>covers(stock,a);
  const prior=a=>{
    expanded++;
    const q=[];
    for(const {from,out,i,price}of active){
      if(!out.some(t=>a.get(t)>0))continue;
      const pose=preimage(a,from,out);
      if(covers(pose,a)||options.immediate&&!complete(pose))continue;
      generated++;
      q.push({pose,step:i,price});
    }
    return q;
  };
  const route=bestFirst(goal,key,lower,complete,prior,budget,options.limit??15000);
  if(!route)return;
  route.reverse();
  const cost=route.reduce((n,i)=>n+rules[i].price,0);
  return {route,cost,expanded,generated};
}

export const empty=s=>s.hand===null&&s.loads.every(xs=>xs.every(x=>x===null));

export function allocate(produce,scene,state,left,options={}){
  if(!empty(state))return;
  const required=scene.goals.flatMap(({c},i)=>state.given[i]?[]:[c]);
  if(!required.length||required.length*2>left)return;
  const stock=new Map(state.stock);
  const search=produce(stock,multiset(required),scene.rules,left-2*required.length,options);
  if(!search)return;
  const actions=[];
  let current=stock;
  for(const rule of search.route){
    const r=scene.rules[rule];
    current=applyRule(current,r);
    if(!current||r.to.some(c=>!stock.has(c)))return;
    for(const [seat,c]of r.from.entries()){
      actions.push({op:'take',c},{op:'place',c,rule,seat});
    }
    actions.push({op:'operate',rule});
  }
  for(const [i,{c}]of scene.goals.entries()){
    if(state.given[i])continue;
    current=applyRule(current,{from:[c],to:[]});
    if(!current)return;
    actions.push({op:'take',c},{op:'deliver',c,i});
  }
  if(actions.length!==search.cost+required.length*2)return;
  return {search,actions};
}

export function predictBalance(scene,state,act){
  const {op,c,rule,i,seat}=act;
  const r=scene.rules[rule],next=structuredClone(state);
  const counts=new Map(state.stock);
  if(op==='take'){
    if(state.hand!==null||!(counts.get(c)>0))return;
    counts.set(c,counts.get(c)-1);
    next.hand=c;
  }else if(op==='place'){
    if(state.hand!==c||r?.from[seat]!==c||state.loads[r.slots][seat]!==null)return;
    next.hand=null;
    next.loads[r.slots][seat]=c;
  }else if(op==='operate'){
    if(state.hand!==null||!r||!equal(state.loads[r.slots],r.from))return;
    next.loads[r.slots].fill(null);
    for(const t of r.to){
      if(!counts.has(t))return;
      counts.set(t,counts.get(t)+1);
    }
  }else if(op==='deliver'){
    if(state.hand!==c||scene.goals[i]?.c!==c||state.given[i])return;
    next.hand=null;
    next.given[i]=true;
  }else return;
  next.stock=[...counts];
  return next;
}

// Reserve identities independently of interchangeable types. A matching
// assigns a physical unit only once, regardless of the names of its uses.
export function reserveRoles(units,roles,match=(x,y)=>x===y,limit=2048){
  const domains=roles.map((role,i)=>({i,choices:units.flatMap((u,j)=>match(u,role)?[j]:[])}));
  domains.sort((a,b)=>a.choices.length-b.choices.length);
  const report={};
  const [witness]=allocations(domains.map(t=>t.choices),units.map((_,i)=>i),{limit:1,nodes:limit,report});
  if(!witness)return {status:report.cut?'unknown':'infeasible',examined:report.examined};
  const assigned=Array(roles.length);
  for(const [i,d] of domains.entries())assigned[d.i]=witness[i];
  return {status:'reserved',assigned,order:domains.map(t=>t.i),examined:report.examined};
}

// Is the balance debited at selection, on transfer, or at consumption?
// Preserve origin through intermediate custody, including a cancellation.
export function custody(state,action,{debit='select'}={}){
  if(!['select','transfer','consume'].includes(debit))return;
  const {account,kind,owner}=action;
  const stock=state.stock.map(t=>({...t}));
  let held=state.held&&{...state.held};
  if(action.op==='select'){
    if(held||!stock.some(t=>t.owner===account&&t.kind===kind&&t.count>0))return;
    held={origin:account,owner:account,kind,debited:false};
  }else if(!held)return;
  const row=stock.find(t=>t.owner===held.origin&&t.kind===held.kind);
  if(!row)return;
  if(action.op==='return'){
    if(held.debited)row.count++;
    return {stock,held:null};
  }
  if(action.op==='transfer'){
    if(owner==null)return;
    held.owner=owner;
  }else if(action.op!=='select'&&action.op!=='consume')return;
  if(!held.debited&&(action.op===debit||action.op==='consume')){
    if(!row.count)return;
    row.count--;held.debited=true;
  }
  return {stock,held:action.op==='consume'?null:held};
}

export function netProducts(initial,route,rules,goals,follow=[]){
  let after=new Map(initial),cost=0;
  const stages=[];
  for(const id of route){
    const rule=rules[id];
    if(!rule||!(after=applyRule(after,rule)))return;
    cost+=rule.price;
    stages.push([...after]);
  }
  const remaining=applyRule(after,{from:goals,to:[]});
  if(!remaining)return;
  return {cost,stages,remaining:[...remaining],usable:follow.map(t=>!!applyRule(remaining,t))};
}

// Finish a transaction seen halfway through. Only the unfilled seats
// may be assigned. Then delegate to the ordinary backwards producer.
export function resumeBatch(g,state,left,complete,limit=1200){
  let best,count=0,cut=false;
  const seen=new Map(),prefix=[];
  function visit(s){
    if(count>=limit){cut=true;return}
    const remaining=Math.min(left,best?best.path.length-1:Infinity)-prefix.length;
    if(remaining<0)return;
    const code=JSON.stringify(s);
    if((seen.get(code)??Infinity)<=prefix.length)return;
    seen.set(code,prefix.length);
    count++;
    if(empty(s)){
      const suffix=s.given.every(Boolean)?{path:[],search:{route:[],expanded:0}}:complete(g,s,remaining);
      if(suffix&&suffix.path.length<=remaining){
        const path=prefix.concat(suffix.path);
        best={path,search:{...suffix.search,route:path.filter(t=>t.action.op==='operate').map(t=>t.action.rule),
          resumed:prefix.length}};
      }
      return;
    }
    function tryAction(action){
      const expected=predictBalance(g,s,action);
      if(!expected)return;
      prefix.push({action,state:s,expected});
      visit(expected);
      prefix.pop();
    }
    if(s.hand!==null)for(const [i,{c}] of g.goals.entries())if(c===s.hand&&!s.given[i])tryAction({op:'deliver',c,i});
    for(const [rule,r] of g.rules.entries()){
      const seats=s.loads[r.slots];
      if(seats.length!==r.from.length||seats.some((x,j)=>x!=null&&x!==r.from[j]))continue;
      if(s.hand===null&&seats.every(x=>x===null))continue;
      const missing=seats.flatMap((x,j)=>x==null?[j]:[]);
      if(!missing.length&&s.hand===null)tryAction({op:'operate',rule});
      else if(s.hand!==null){
        for(const seat of missing)if(r.from[seat]===s.hand)tryAction({op:'place',c:s.hand,rule,seat});
      }else tryAction({op:'take',c:r.from[missing[0]]});
      if(cut)break;
    }
  }
  visit(state);
  if(best)Object.assign(best.search,{cut,resumeStates:count});
  return best;
}
