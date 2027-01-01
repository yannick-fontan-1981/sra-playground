// An observed succession can orient an otherwise unoriented adjacency
// graph in a public symbol. No colour, handedness or cardinality is fixed.
// Only a single closed component of mutually equivalent neighbours is
// actionable. Inconsistent transitions invalidate its orientation.
export function inferOrder(box,values,background,changes,g){
  const w=box[2]-box[0]+1,h=box[3]-box[1]+1;
  if(!changes.length||w*h!==values.length||!g.spend('inspected',4*values.length))return;
  const cells=new Map();
  for(const [i,v]of values.entries()){
    if(v===background)continue;
    if(!cells.has(v))cells.set(v,{n:0,adj:new Set()});
    const t=cells.get(v);
    t.n++;
    for(const j of [i>=w?i-w:-1,i%w?i-1:-1]){
      const u=values[j];
      if(u===undefined||u===v||u===background)continue;
      t.adj.add(u);cells.get(u).adj.add(v);
    }
  }
  const [start,next]=changes[0];
  if(!cells.has(start)||!cells.get(start).adj.has(next))return;
  const mass=cells.get(start).n;
  const visited=new Map();
  let v=start,u=next;
  do{
    if(!g.spend('links',cells.get(v).adj.size+1)||visited.has(v))return;
    const adjacent=[...cells.get(v).adj].filter(k=>cells.get(k).n===mass);
    if(adjacent.length!==2||!adjacent.includes(u))return;
    visited.set(v,u);
    const prior=v;
    v=u;
    u=[...cells.get(v).adj].find(k=>cells.get(k).n===mass&&k!==prior);
  }while(v!==start);
  if(u!==next||!g.spend('comparisons',changes.length)||changes.some(([a,b])=>visited.get(a)!==b))return;
  return visited;
}
