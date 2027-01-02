// Least total number of public commands. A transition may consist of
// several commands. A prefix is returned for a diagnostic outcome only
// where the query explicitly competes with completion.
export function connect(start,rules,{id,complete,probe,remaining,cost,reserve=0}){
  const stats={expanded:0,attempts:0,accepted:0,peak:0,cut:false};
  const fail=stop=>({stop,stats});
  if(rules.some(t=>!Number.isSafeInteger(t.price)||t.price<=0))return fail('invalid-price');
  const cut=reason=>{stats.cut=true;return fail(reason)};
  if(!Number.isSafeInteger(remaining)||remaining<1||!cost.budget.walks||
     !cost.budget.search||cost.available<2||!cost.assess(1,1))return cut('unfunded-search');
  cost.budget.walks--;
  const layers=new Map(),best=new Map();
  let count=0,attempt;
  const enqueue=(to,depth,from,rule,leg)=>{
    const key=id(to);
    if((best.get(key)??Infinity)<=depth)return;
    best.set(key,depth);
    const list=layers.get(depth)??[];
    list.push({to,key,depth,from,rule,leg});layers.set(depth,list);
    stats.peak=Math.max(++count,stats.peak);
  };
  function result(q,kind){
    const path=[];
    for(let i=q;i?.rule;i=i.from)path.push({step:i.rule.action,leg:i.leg,after:i.to});
    return {path:path.reverse(),kind,stats};
  }
  enqueue(start,0);
  while(layers.size){
    const depth=Math.min(...layers.keys());
    const entries=layers.get(depth);
    layers.delete(depth);
    for(const u of entries){
      count--;
      if(best.get(u.key)<depth)continue;
      if(!cost.budget.search||cost.budget.edges<=reserve)return cut('unfunded-continuation');
      cost.budget.search--;stats.expanded++;
      if(complete(u.to))return result(u,'completion');
      if(!attempt&&probe){
        if(!cost.assess(0,1))return cut('unfunded-probe');
        const q=probe(u.to);
        if(q&&Number.isSafeInteger(q.price)&&q.price>0&&depth+q.price<=remaining)attempt={from:u,rule:q};
      }
      if(depth>=remaining)continue;
      for(const op of rules){
        if(op.price+depth>remaining)continue;
        if(cost.budget.edges<=reserve||!cost.assess(0,1))return cut('unfunded-edges');
        stats.attempts++;
        const v=op.apply(u.to);
        if(v){
          stats.accepted++;
          enqueue(v.state,depth+op.price,u,op,v.basis);
        }
      }
    }
  }
  if(attempt)return result(attempt,'probe');
  return fail('no-connected-future');
}
