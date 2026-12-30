export const axes=[[1,0],[0,1],[-1,0],[0,-1]];
export const corners=[[1,1],[-1,1],[-1,-1],[1,-1]];
export const around=[...axes,...corners];
export const plus=([x,y],[u,v])=>[x+u,y+v];
export const diff=([x,y],[u,v])=>[x-u,y-v];
export const taxicab=([x,y],[u,v])=>Math.abs(x-u)+Math.abs(y-v);
export const same=([x,y],[u,v])=>x===u&&y===v;
export const get=(g,[x,y])=>g[y]?.[x];
export const all=(g,test=()=>true)=>g.flatMap((row,y)=>row.flatMap((v,x)=>test(v,x,y)?[[x,y]]:[]));
export function setsOf(cells,dirs=axes){
  const seen=new Map(cells.map(p=>[String(p),p])),result=[];
  for(const [k,p] of seen){
    seen.delete(k);
    const group=[p];
    for(const q of group)for(const d of dirs){
      const id=String(plus(q,d));
      if(seen.has(id)){group.push(seen.get(id));seen.delete(id)}
    }
    result.push(group);
  }
  return result;
}
export function distances(grid,starts,allowed,dirs=axes){
  const depth=grid.map(row=>row.map(()=>-1)),queue=[];
  function add(p,n){
    if(get(depth,p)!==-1||!allowed(get(grid,p),p))return;
    depth[p[1]][p[0]]=n;
    queue.push(p);
  }
  for(const p of starts)add(p,0);
  for(const p of queue)for(const d of dirs)add(plus(p,d),get(depth,p)+1);
  return depth;
}
export function rectangle(cells){
  if(!cells.length)return;
  const xs=cells.map(p=>p[0]),ys=cells.map(p=>p[1]);
  return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
}
