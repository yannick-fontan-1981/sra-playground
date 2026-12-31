// Reconstruct only relations with a checkable geometrical witness.
// A missing run is not filled on the raster. It remains a hypothesis that
// part of the border is implicit. A displaced population may supply the
// missing contents only if the *whole* arrangement fits.
function charge(b,n){
  if(b.checks<n)return false;
  b.checks-=n;
  return true;
}
export function enclose(f,q,budget){
  if(f.repeats<2||f.mask.length<4||!charge(budget,2*f.mask.length))return;
  const spans=new Map();
  for(const [x,y]of f.mask){
    for(const [key,value]of [['x'+x,y],['y'+y,x]]){
      if(!spans.has(key))spans.set(key,[]);
      spans.get(key).push(value);
    }
  }
  const candidates=[];
  for(const [key,line] of spans){
    // Two collinear pieces are evidence for an interrupted stroke.
    // Do not join distant parallel walls merely because they face.
    if(line.length<4)continue;
    line.sort((a,b)=>a-b);
    for(let j=2;j<line.length-1;j++){
      const lo=line[j-1],hi=line[j];
      if(hi<=lo+1||hi-lo>Math.sqrt(line.length)+1||
        lo!==line[j-2]+1||hi+1!==line[j+1])continue;
      const added=[];
      for(let k=lo+1;k<hi;k++)
        added.push(key[0]==='x'?[Number(key.slice(1)),k]:[k,Number(key.slice(1))]);
      if(q.cost.branches>=18||!charge(budget,added.length))return;
      const holes=q.ask('appearance.holes',{'appearance.stroke':f.mask.concat(added)},
        'test-continuation-of-interrupted-boundary').value;
      if(holes?.length===1)candidates.push(added);
    }
  }
  if(candidates.length===1)return candidates[0];
}

export function alignPopulation(anchors,bodies,q,budget){
  if(anchors.length<2||anchors.length>bodies.length||bodies.length>32||
    !charge(budget,bodies.length*anchors.length))return;
  const groups=new Map();
  for(const [i,f] of anchors.entries())for(const [j,t] of bodies.entries()){
    const shift=[t.p[0]-f.p[0],t.p[1]-f.p[1]];
    const key=[t.shape,...shift].join('|');
    if(!groups.has(key))groups.set(key,{shift,partners:anchors.map(()=>[])});
    groups.get(key).partners[i].push(j);
  }
  const fits=[];
  for(const {shift,partners}of groups.values()){
    if(partners.some(t=>!t.length))continue;
    if(fits.length===2||q.cost.branches>=18)return;
    const match=q.ask('coupling.distinct',{'coupling.domains':partners},
      'preserve-whole-layout-without-reusing-a-body').value;
    if(match)fits.push({shift,links:match.map((j,i)=>[anchors[i].p,bodies[j].p])});
  }
  if(fits.length>1)return {lack:'ambiguous-population',alternatives:fits};
  return fits[0];
}
