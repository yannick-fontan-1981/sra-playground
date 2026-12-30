export function index(edges,reverse=false){
  const out=new Map();
  for(const [u,v] of edges){
    if(!out.has(u))out.set(u,new Set());
    if(!out.has(v))out.set(v,new Set());
    if(reverse)out.get(v).add(u);else out.get(u).add(v);
  }
  return out;
}
export function degrees(e){
  const g=index(e);
  for(const [u,v] of e)g.get(v).add(u);
  return g;
}
export function hops(g,starts,exclude=new Set()){
  const d=new Map(starts.filter(x=>!exclude.has(x)).map(x=>[x,0]));
  for(const [u,k] of d)for(const v of g.get(u)??[])
    if(!exclude.has(v)&&!d.has(v))d.set(v,k+1);
  return d;
}
export const distinct=xs=>[...new Set(xs)];
export function transpose(rows){
  if(!rows.length||rows.some(r=>r.length!==rows[0].length))return;
  return rows[0].map((_,i)=>rows.map(r=>r[i]));
}
export function ranks(e){
  const g=index(e),incoming=index(e,true),rank=new Map();
  for(const [u,p] of incoming)if(!p.size)rank.set(u,0);
  for(const [u,k] of rank)for(const v of g.get(u)){
    const p=incoming.get(v);p.delete(u);
    if(!p.size)rank.set(v,k+1);
  }
  return rank;
}
