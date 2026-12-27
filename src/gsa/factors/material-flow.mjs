// Shared consumptive planning and balance equations. No pixel reader or
// control policy is imported. Each planner supplies its search procedure.
function insert(counts,tokens,amount=1) {
  for(const t of tokens)counts.set(t,(counts.get(t)??0)+amount);
  return counts;
}
export function multiset(tokens){
  return insert(new Map(),tokens);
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

const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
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
