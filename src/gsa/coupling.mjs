import { rays } from './compass.mjs';

// A lattice world has a closed perimeter. Coordinates are row-major. The
// attributes below are variables in a hypothesis, never pigment constants.
// The simulator can be used with no selector, no exposure and no peers.
export function mechanics(g,law,{aperture=Math.PI/rays.length,shadows=true}={}) {
  const {w,h,walls}=g;
  const vectors=rays.map(([x,y])=>x+w*y);
  const open=k=>walls[k]===0;
  const adjacent=(k,t)=>Math.abs(k-t)===1||Math.abs(k-t)===w;
  const cache=new Map();
  const slope=Math.tan(aperture);

  // Supercover of a segment between centres. An exact corner crossing
  // touches both neighbours. Cache static occluders, never moving objects.
  function cast(a,k,d) {
    const id=(a*w*h+k)*rays.length+d;
    if(cache.has(id))return cache.get(id);
    const dx=k%w-a%w,dy=Math.floor(k/w)-Math.floor(a/w);
    const [u,v]=rays[d];
    const forward=dx*u+dy*v;
    if(forward<=0||Math.abs(dx*v-dy*u)>slope*forward+1e-10){
      cache.set(id,false);
      return false;
    }
    const x=Math.abs(dx),y=Math.abs(dy),vx=Math.sign(dx),vy=Math.sign(dy)*w;
    const line=[];
    let i=0,j=0,p=a;
    while(p!==k){
      const delta=(2*i+1)*y-(2*j+1)*x;
      if(!delta)line.push(p+vx,p+vy);
      if(delta<=0){p+=vx;i++}
      if(delta>=0){p+=vy;j++}
      if(p!==k)line.push(p);
    }
    const free=line.every(open)&&line;
    cache.set(id,free);
    return free;
  }
  const lit=(a,k,d,p)=>{
    if(d<0||a===k)return false;
    const line=cast(a,k,d);
    if(!line)return false;
    if(shadows)for(const t of line)if(p.includes(t))return false;
    return true;
  };

  // Direct contact is compulsory. A blocked distant peer may be unable
  // to follow without preventing a nearer contact from succeeding.
  function push(p,c,together,v,actor) {
    const linked=new Set();
    for(let z=0;z<together.length;z++){
      const i=together[z];
      if(law[c[i]].sync)linked.add(c[i]);
      const k=p[i]+v,r=p.indexOf(k);
      if(!open(k)||k===actor)return false;
      if(r>=0&&!together.includes(r))together.push(r);
    }
    if(linked.size)for(let i=0;i<p.length;i++){
      if(together.includes(i)||!linked.has(c[i]))continue;
      let r=i;
      const train=[];
      while(r>=0&&!together.includes(r)){
        train.push(r);
        const k=p[r]+v;
        if(!open(k)||k===actor){train.length=0;break}
        r=p.indexOf(k);
      }
      for(const j of train)together.push(j);
    }
    for(const i of together)p[i]+=v;
    return true;
  }

  // Four translations, an optional tick and rotations in the measured basis.
  // A new array per successor keeps all competing explanations independent.
  function step(s,t) {
    const p=s.p.slice(),c=s.c.slice();
    let a=s.a;
    const d=t>=5?t-5:s.d;
    if(t<4){
      const v=vectors[t],b=a+v;
      if(!open(b))return;
      const group=[];
      for(let i=0;i<p.length;i++)if(p[i]===b||law[c[i]].anchor&&adjacent(a,p[i]))group.push(i);
      for(let j=0;j<group.length;j++){
        const u=group[j];
        if(!law[c[u]].anchor)continue;
        for(let i=0;i<p.length;i++)if(c[i]===c[u]&&adjacent(p[u],p[i])&&!group.includes(i))group.push(i);
      }
      if(group.length&&!push(p,c,group,v,b))return;
      a=b;
    }

    // Exposure is measured simultaneously before any spontaneous motion.
    const prior=p.slice();
    for(let i=0;i<p.length;i++){
      const r=law[c[i]];
      if(r.effect==null&&r.dark==null&&!r.repel)continue;
      if(!lit(a,prior[i],d,prior)){
        c[i]=r.dark??c[i];
        continue;
      }
      c[i]=r.effect??c[i];
      if(law[c[i]].repel){
        const dx=p[i]%w-a%w,dy=Math.floor(p[i]/w)-Math.floor(a/w);
        if(!dx||!dy)push(p,c,[i],Math.sign(dx)+w*Math.sign(dy),a);
      }
    }
    // A local encounter can restore a class whose members move together.
    for(let i=0;i<p.length;i++)if(law[c[i]].pair!=null)for(let j=i+1;j<p.length;j++){
      if(c[i]!==c[j]||!adjacent(p[i],p[j]))continue;
      c[i]=c[j]=law[c[i]].pair;
      break;
    }
    return {a,p,c,d};
  }
  return {g,law,lit,step,vectors};
}

// Ignore arbitrary names for interchangeable objects. The raster palette is
// bounded to 16 inks. Sort by site before ink to preserve relabelling symmetry.
export const fieldKey=s=>String.fromCharCode(s.a,s.d+1,...s.p.map((p,i)=>16*p+s.c[i]).sort((a,b)=>a-b));
export const filled=(g,s)=>g.goals.length===s.p.length&&g.goals.every(({k,c})=>s.c[s.p.indexOf(k)]===c);
