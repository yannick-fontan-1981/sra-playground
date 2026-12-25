// Cover the changes, not the cells. A cyclic action may also involve
// unchanged witnesses. Keep its entire footprint exclusive when composing
// it with another simultaneous effect, even when two colours are equal.
export function disjointEffects(before,after,rings,limit=128){
  if(before.length!==after.length)return [];
  const changed=before.flatMap((v,i)=>v===after[i]?[]:[i]);
  if(!changed.length)return [];
  const byIndex=new Map(changed.map(i=>[i,[]]));
  const seen=new Set();
  const candidates=changed.length===2?rings.concat([changed]):rings;
  for(const group of candidates){
    if(!group.some(i=>byIndex.has(i)))continue;
    for(const delta of [-1,1]){
      const edges=group.map((i,k)=>[i,group[(k+delta+group.length)%group.length]]);
      if(edges.some(([i,j])=>after[i]!==before[j]))continue;
      const key=edges.slice().sort(([i],[j])=>i-j).flat().join();
      if(seen.has(key))continue;
      seen.add(key);
      for(const i of group)byIndex.get(i)?.push(edges);
    }
  }
  const indices=changed.sort((i,j)=>byIndex.get(i).length-byIndex.get(j).length);
  const assignments=before.map((_,i)=>i),used=new Set(),out=[];
  let visited=0,cut=false;
  function cover(){
    if(cut||++visited>limit*64){cut=true;return}
    const i=indices.find(k=>!used.has(k));
    if(i==null){
      if(out.length>=limit){cut=true;return}
      out.push(assignments.slice());return;
    }
    for(const edges of byIndex.get(i)){
      if(edges.some(([j])=>used.has(j)))continue;
      for(const [j,k] of edges){used.add(j);assignments[j]=k}
      cover();
      for(const [j] of edges){used.delete(j);assignments[j]=j}
    }
  }
  cover();
  // Never mistake an arbitrary prefix for unanimous support.
  return cut?[]:out;
}
