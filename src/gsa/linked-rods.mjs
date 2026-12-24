// A command addresses a color class, while a mechanical transformation
// propagates only along the directed attachment tree. The final placement
// is tested as a whole, including displaced passive objects.
export function wiring(m){
  const children=m.rods.map(()=>[]);
  for(const [i,b] of m.rods.entries())if(b.parent!==-1)children[b.parent].push(i);
  m.chain=m.rods.map((_,i)=>{
    const group=new Set([i]);
    for(const j of group)for(const k of children[j])group.add(k);
    return [...group];
  });
  for(const [j,op] of m.operations.entries()){
    op.idx=j;
    op.sources=m.rods.flatMap((t,k)=>t.ink===op.ink?[k]:[]);
    if(!op.sources.length)return;
    op.affected=[...new Set(op.sources.flatMap(k=>m.chain[k]))];
    if(op.sources.some(k=>op.sources.some(j=>j!==k&&m.chain[j].includes(k))))return;
    op.direct=op.affected.some(i=>m.rods[i].marked);
  }
  // A freely pivoting assembly may rotate out of the view. A guided
  // assembly may instead have a hard stop. This is a defeasible prior
  // per attachment tree, never a property of its ink or its neighbors.
  const turning=new Set(m.operations.filter(o=>!o.sign).flatMap(o=>o.sources));
  m.visibleTips=true;
  m.mount=[];
  m.protected=new Set();
  for(const [i,rod] of m.rods.entries())if(rod.parent===-1){
    const free=rod.hub||m.chain[i].every(j=>turning.has(j));
    for(const j of m.chain[i]){
      m.mount[j]=i;
      if(!free)m.protected.add(j);
    }
  }
  if(m.rods.some((_,j)=>m.mount[j]==null))return;
  m.turn=1;m.flip=false;
  m.channels=[...m.channels];
  m.families=m.channels.map(ink=>m.operations.filter(o=>o.ink===ink));
  m.index=m.rods.flatMap((t,i)=>t.marked?[i]:[]);
  m.zero=m.rods.map(t=>({...t}));
  return m;
}
export const end=(m,t)=>[t.x+(t.len-1)*m.n*t.dx,t.y+(t.len-1)*m.n*t.dy];
export const tips=(m,s)=>m.index.map(i=>end(m,s[i]));
export const matching=(m,s)=>tips(m,s).every(([x,y])=>m.targets.some(([a,b])=>x===a&&y===b));
export function segments(m,t){
  const [x,y]=end(m,t);
  return [Math.min(t.x,x),Math.min(t.y,y),Math.max(t.x,x),Math.max(t.y,y)];
}
export function overlap(m,a,b){
  return Math.max(a[0],b[0])-Math.min(a[2],b[2])<m.n&&Math.max(a[1],b[1])-Math.min(a[3],b[3])<m.n;
}
export function collision(m,s,op){
  const seg=s.map(t=>segments(m,t));
  for(const i of op.affected){
    const t=s[i];
    if(m.visibleTips&&m.protected.has(i)){
      const [x,y]=end(m,t);
      if(x<m.r||x>=m.width-m.r||y<m.r||y>=m.height-m.r)return {category:'lost',i};
    }
    for(let k=0;k<t.len;k++){
      const x=t.x+k*m.n*t.dx,y=t.y+k*m.n*t.dy;
      if(m.blocked.has(y*1000+x))return {category:'wall',i,x,y};
    }
    for(let j=0;j<s.length;j++)if(i!==j&&!m.ignored?.has(j)&&overlap(m,seg[i],seg[j]))return {category:'body',i,j};
  }
}
export function turnAt(m,s,op,turn=m.turn){
  const v=s.slice();
  for(const i of op.sources){
    const a=s[i];
    for(const j of m.chain[i]){
      const t=s[j];
      v[j]={...t,x:a.x+turn*(t.y-a.y),y:a.y-turn*(t.x-a.x),dx:turn*t.dy,dy:-turn*t.dx};
    }
  }
  return v;
}

export function increment(m,s,op,k){
  const v=s.slice();
  for(const i of op.sources){
    const a=s[i],len=a.len+k;
    if(len<1)return;
    v[i]={...a,len};
    for(const j of m.chain[i])if(j!==i){
      const t=s[j];
      v[j]={...t,x:t.x+m.n*k*a.dx,y:t.y+m.n*k*a.dy};
    }
  }
  return v;
}
export function response(m,s,op){
  if(op.sign){
    const k=m.flip&&op.axis==='x'?-op.sign:op.sign;
    const v=increment(m,s,op,k);
    if(!v)return {s,blocked:{category:'short'}};
    const blocked=collision(m,v,op);
    return blocked?{s,blocked}:{s:v,delta:k};
  }
  let v=s;
  for(let i=0;i<3;i++){
    v=turnAt(m,v,op);
    // Even a one-cell segment has a direction. Its cap cannot turn back
    // into the incoming attachment, independently of visible overlap.
    if(op.sources.some(k=>{
      const a=s[s[k].parent];
      return a&&v[k].dx===-a.dx&&v[k].dy===-a.dy;
    }))continue;
    const blocked=collision(m,v,op);
    if(!blocked)return {s:v,quarters:i+1};
    if(blocked.category!=='body'||!op.sources.some(k=>s[k].parent===blocked.j))return {s,blocked};
  }
  return {s,blocked:{category:'self'}};
}
// Contrast a projected exit with a hard stop. Only revise when the
// alternate changes the predicted image and matches what was retained.
export function reviseBorder(m,s,op,accept){
  const free=response({...m,visibleTips:false},s,op);
  if(free.blocked)return;
  const outside=new Set(op.affected.filter(k=>{
    const [x,y]=end(m,free.s[k]);
    return x<m.r||x>=m.width-m.r||y<m.r||y>=m.height-m.r;
  }).map(k=>m.mount[k]));
  if(outside.size!==1)return;
  const [root]=outside;
  const was=m.protected.has(root);
  const alt=was?free.s:s;
  if(!accept(alt))return;
  for(const i of m.chain[root]){
    if(was)m.protected.delete(i);
    else m.protected.add(i);
  }
  return {s:alt,root,open:was};
}
export function nearest(m,x,y){
  const diff=t=>Math.max(Math.abs(t.x-x),Math.abs(t.y-y));
  return m.operations.filter(t=>diff(t)<=3).sort((a,b)=>diff(a)-diff(b))[0];
}
export const stateId=s=>s.map(t=>[t.x,t.y,t.dx,t.dy,t.len].join()).join('/');
