// Compartments separated by thin walls. A symmetric insert in the wall
// is a possible gate. Identify its normal, its two endpoints and the
// contents of the regions before considering any action.
const axes=[1,-1,64,-64];
export const near=p=>axes.map(d=>p+d).filter(q=>q>=0&&q<4096&&
  Math.abs(q%64-p%64)+Math.abs((q>>6)-(p>>6))===1);
function search(seed,allowed) {
  const seen=new Set([seed]);
  for(const p of seen)for(const q of near(p))if(!seen.has(q)&&allowed(q))seen.add(q);
  return seen;
}
const add=(m,k,v)=>{
  if(!m.has(k))m.set(k,[]);
  m.get(k).push(v);
};
export function chambers(rows) {
  const grid=rows.flat();
  const motifs=new Map();
  if(grid.length!==4096)return;
  for(let p=0;p<grid.length;p++)for(const axis of [1,64]){
    const normal=65-axis;
    const ink=grid[p],stripe=grid[p+axis];
    if(ink===stripe||stripe==null||grid[p-axis]!==stripe)continue;
    let r=1;
    while(grid[p+r*axis]===stripe&&grid[p-r*axis]===stripe)r++;
    const trim=grid[p+r*axis];
    const sides=[grid[p+(r+1)*axis],grid[p-(r+1)*axis]];
    if(trim==null||trim!==grid[p-r*axis]||
      [ink,stripe].includes(trim)||
      (axis===1&&((p+r)>>6)!==((p-r)>>6)))continue;
    const insert=Array.from({length:2*r-1},(_,i)=>p+(i-r+1)*axis);
    const flank=d=>insert.map(k=>grid[k+d]);
    const [a,b]=[flank(normal),flank(-normal)];
    const floor=a.every(v=>v===a[0])?a[0]:b.every(v=>v===b[0])?b[0]:undefined;
    if(floor==null||[ink,stripe,trim].includes(floor)||!a.includes(floor)||!b.includes(floor))continue;
    add(motifs,[ink,stripe,trim,floor].join(),{p,axis,normal,insert,r,ink,stripe,border:sides,floor,trim});
  }
  const layouts=[];
  for(const gates of motifs.values()){
    if(gates.length<2||gates.length>64)continue;
    const {floor,ink,stripe}=gates[0];
    const votes=new Map();
    for(const q of gates.flatMap(g=>g.border)){
      if(q!=null&&![ink,stripe,floor].includes(q))votes.set(q,(votes.get(q)??0)+1);
    }
    const [best,other]=[...votes].sort((a,b)=>b[1]-a[1]);
    if(!best||best[1]===other?.[1])continue;
    const wall=best[0];
    const blocked=new Set(gates.flatMap(g=>[...g.insert,g.p+g.r*g.axis,g.p-g.r*g.axis]));
    const ids=new Map(),rooms=[];
    let ok=true;
    for(const g of gates){
      g.sides=[];
      for(const k of [g.p-g.normal,g.p+g.normal]){
        if(!ids.has(k)){
          const region=search(k,q=>!blocked.has(q)&&grid[q]!==wall);
          const pixels=[...region];
          if(pixels.some(p=>near(p).length!==4)||
            pixels.filter(q=>grid[q]===floor).length<region.size/2){ok=false;break}
          const id=rooms.length;
          rooms.push(pixels);
          for(const p of region)ids.set(p,id);
        }
        g.sides.push(ids.get(k));
      }
      if(g.sides[0]===g.sides[1])ok=false;
      if(!ok)break;
    }
    if(ok&&rooms.length>2){
      const edges=rooms.map(()=>[]);
      for(const [i,g]of gates.entries())for(const r of g.sides)
        edges[r].push({gate:i,to:g.sides.find(q=>q!==r)});
      const reachable=new Set([0]);
      for(const r of reachable)for(const e of edges[r])reachable.add(e.to);
      if(reachable.size===rooms.length)layouts.push({floor,wall,edges,rooms,gates,ids});
    }
  }
  if(layouts.length===1)return layouts[0];
}
export function population(m,rows) {
  const grid=rows.flat(),opened=new Set(),remaining=new Set(m.ids.keys()),bodies=[];
  for(const [i,g]of m.gates.entries()){
    if(grid[g.p]===m.floor)opened.add(i);
    else if(grid[g.p]!==g.ink)return;
    // End markers extend into the regions when a gate is selected.
    for(const d of [g.r*g.axis,-g.r*g.axis]){
      if(grid[g.p+d]===m.wall)continue;
      for(const a of [g.normal,-g.normal]){
        let n=g.p+d+a;
        while(remaining.has(n)&&grid[n]===grid[g.p+d]){
          remaining.delete(n);
          n+=a;
        }
      }
    }
  }
  for(const p of remaining){
    if(grid[p]===m.floor||grid[p]===m.gates[0].trim)continue;
    const seen=search(p,q=>remaining.has(q)&&grid[q]===grid[p]);
    for(const t of seen)remaining.delete(t);
    bodies.push({room:m.ids.get(p),ink:grid[p],size:seen.size,p});
  }
  return {bodies,opened};
}
