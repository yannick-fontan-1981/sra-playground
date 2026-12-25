const key=s=>JSON.stringify([s.at,s.left,s.flipped,s.spent]);
const equal=(p,q)=>String(p)===String(q);
export function consequences(s,d,t){
  return {entered:d,arrived:t.at,via:!equal(d,t.at),picked:s.left.filter(k=>!t.left.includes(k)),
    changed:s.flipped!==t.flipped,lost:t.spent.filter(k=>!s.spent.includes(k))};
}

// Index physical states once, then work backwards from each completed
// state. Budget is a separate feasibility question. Excluding a landing
// from a route does not erase a real invitation from the observation.
export function indexJumps(model,{avoid=[],limit=30000}={}){
  const nodes=[],byKey=new Map(),goals=[],skip=new Set(avoid.map(String));
  function get(s){
    const k=key(s);
    if(!byKey.has(k)){
      const n={s,id:nodes.length,edges:[],parents:[],distance:Infinity};
      nodes.push(n);byKey.set(k,n);
      if(model.won(s)){goals.push(n);n.distance=0}
    }
    return byKey.get(k);
  }
  const opening=get(model.initial);
  let edges=0;
  for(const n of nodes){
    if(nodes.length>limit)return {cut:true};
    for(const d of model.choices(n.s)){
      if(skip.has(String(d)))continue;
      const t=model.step(n.s,d);
      if(!t)continue;
      const q=get(t);
      q.parents.push(n);
      n.edges.push({d,q});
      edges++;
    }
  }
  const queue=goals.slice();
  for(const n of queue){
    for(const p of n.parents)if(!Number.isFinite(p.distance)){
      p.distance=n.distance+1;queue.push(p);
    }
    n.parents=undefined;
  }
  const lookup=s=>byKey.get(key(s));
  const choices=(s,budget=Infinity)=>lookup(s)?.edges.map(({d,q})=>({
    d,next:q.s,cost:q.distance+1,viable:Number.isFinite(q.distance)&&q.distance+1<=budget
  }))??[];
  const route=(s,d)=>{
    let n=lookup(s);
    if(!Number.isFinite(n?.distance))return;
    const path=[];
    while(n.distance){
      const e=n.edges.find(t=>d?equal(t.d,d):t.q.distance+1===n.distance);
      if(!e||!Number.isFinite(e.q.distance))return;
      path.push(consequences(n.s,e.d,e.q.s));
      n=e.q;d=undefined;
    }
    return path;
  };
  return {opening,lookup,route,choices,nodes,edges,winning:goals.length,soluble:queue.length};
}

function distinguishes(c,d){
  const next=c.model.step(c.state,d);
  return next?key(next):'unchanged';
}
export function priorities(m,budget){
  const offers=m.offers,available=[];
  for(const t of m.live){
    t.atlas??=indexJumps(t.model);
    if(t.atlas.cut)continue;
    const choices=t.atlas.choices(t.state,budget).filter(p=>offers.some(d=>equal(d,p.d)));
    for(const p of choices)if(p.viable&&!m.denied.has(key(t.state)+'/'+p.d)){
      const changed=consequences(t.state,p.d,p.next);
      const distinct=new Set(m.live.map(c=>distinguishes(c,p.d))).size;
      const contribution=Number(!!changed.picked.length)+Number(changed.changed)+Number(changed.via);
      available.push({t,p,choices,distinct,contribution});
    }
  }
  // Prefer claims already corroborated on a matching motif. Resolve
  // uncertainty on a useful path, without paying for a longer probe.
  available.sort((a,b)=>b.t.support-a.t.support||b.t.prior-a.t.prior||a.p.cost-b.p.cost||
    b.distinct-a.distinct||b.contribution-a.contribution);
  const best=available[0];
  if(!best)return;
  return {...best,path:best.t.atlas.route(best.t.state,best.p.d)};
}
export const denial=(t,d)=>key(t.state)+'/'+d;
