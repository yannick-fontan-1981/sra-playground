// A cheap, bounded certificate that a second layer might be unnecessary.
// It only defers assembly. It never proves a route, displaces a protected
// continuation, or tells the caller which action or supplier to use.
export function outlook(root,proof,meter,capacity,remaining,control){
  const summary=proof.outlook={examined:0,local:0,ready:0,collisions:0,checks:0,
    time:remaining,capacity,mode:control,depth:0};
  const deferred=()=>control!=='observe';
  const known=new Map(),dependencies=new Map();
  function pay(n){
    if(!meter.spend('comparisons',n))return false;
    summary.checks+=n;
    return true;
  }
  function register(item){
    // Work is triggered by one settled local request. Only the direct
    // parents of that variable are woken. A ready premise consumes zero.
    if(summary.reason)return false;
    if(item===root){
      for(const e of root.choices){
        if(!pay(1+e.needs.length))return false;
        for(const n of e.needs){
          if(n.proved?.base){known.set(n,null);continue}
          if(!dependencies.has(n))dependencies.set(n,[]);
          dependencies.get(n).push(e);
        }
      }
      summary.variables=dependencies.size;
    }else{
      if(!dependencies.has(item))return false;
      for(const edge of item.choices){
        if(!pay(1+edge.needs.length))return false;
        if(edge.needs.every(t=>t.proved?.base)){
          known.set(item,edge.body);
          summary.local++;
          break;
        }
      }
      if(!known.has(item))return false;
    }
    for(const edge of item===root?root.choices:dependencies.get(item)){
      if(!pay(1+edge.needs.length))return false;
      summary.examined++;
      const ready=edge.needs.filter(a=>known.has(a));
      summary.ready=Math.max(summary.ready,ready.length);
      const single=control==='partial'&&ready.length>0;
      if(!single&&ready.length!==edge.needs.length)continue;
      const claims=new Set(edge.body.resources);
      let price=edge.body.estimate;
      for(const a of ready){
        const e=known.get(a);
        if(!e)continue;
        if(!pay(e.resources.length+1))return false;
        for(const id of e.resources)claims.add(id);
        price+=e.estimate;
      }
      if(claims.size>capacity){summary.collisions++;continue}
      summary.depth=ready.some(x=>known.get(x))?1:0;
      summary.reason=ready.length===edge.needs.length?'local-support':'incomplete-support';
      summary.pending=edge.needs.length-ready.length;
      summary.optional=price;
      summary.stock=claims.size;
      summary.premises=ready.map(t=>t.fact);
      summary.trigger='without-a-valid-local-continuation';
      return deferred();
    }
    return false;
  }
  return register;
}
