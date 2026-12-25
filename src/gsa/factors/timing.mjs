// Read an orientation from public transitions, ignoring the replacement
// image after credit. A simultaneous flash supplies no order.
export function chronology(rows,film,sites,axis){
  if(!film?.length||sites.length<2)return;
  const ordered=sites.slice().sort((a,b)=>a.p[axis]-b.p[axis]);
  if(ordered.some((s,i)=>i&&s.p[axis]===ordered[i-1].p[axis]))return;
  const first=ordered.map(()=>undefined);
  let old=rows;
  for(let i=0;i+1<film.length;i++){
    const n=film[i];
    if(n.length!==old.length||n[0]?.length!==old[0]?.length)return;
    for(const [j,{box:[x,y,u,v]}] of ordered.entries()){
      if(first[j]!=null)continue;
      search:for(let h=y;h<=v;h++)for(let w=x;w<=u;w++){
        if(n[h]?.[w]!==old[h]?.[w]){
          first[j]=i;break search;
        }
      }
    }
    if(first.every(t=>t!=null))break;
    old=n;
  }
  if(first.some(t=>t==null))return;
  const sign=Math.sign(first[1]-first[0]);
  if(!sign||first.some((t,i)=>i&&Math.sign(t-first[i-1])!==sign))return;
  return {sign,first};
}
