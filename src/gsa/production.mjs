import { bestFirst } from './best-first.ts';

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

export function produce(stock,goal,rules,budget,options={}){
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
