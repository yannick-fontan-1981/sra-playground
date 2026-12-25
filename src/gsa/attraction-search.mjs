import {reached,squareDistance,nearest,simulate,receiving,clip} from './attraction-dynamics.mjs';
import {burden} from './attraction-orders.mjs';

const rounded=v=>Math.round(v);
const mid=(a,b)=>({x:rounded((a.x+b.x)/2),y:rounded((a.y+b.y)/2)});
export const stamp=s=>String.fromCharCode(s.blocks.length,...s.blocks.flatMap(t=>[t.k,t.x,t.y]),
  ...s.mobiles.flatMap(t=>[t.k,t.x,t.y]));
export const outcome=(t,p)=>stamp(t)+'#'+p.x+'/'+p.y;
export function commands(m,s,rich=false){
  const points=[],known=new Set();
  const add=(x,y)=>{
    if(x<0||x>=m.w||y<m.top||y>=m.h)return;
    const q=y*m.w+x;
    if(!known.has(q)){known.add(q);points.push({x,y})}
  };
  function aim(t,z,mobile=false,away=false){
    const x=z.x-t.x,y=z.y-t.y,l=Math.hypot(x,y);
    if(!l)return;
    const length=away?-1:1;
    const reach=mobile?m.radius+2:m.radius+(m.sizes[t.k]>>1);
    for(let r=away?reach:Math.min(l,reach+1);r>0;r--){
      const q={x:clip(rounded(t.x+x*r/l*length),0,m.w-1),y:clip(rounded(t.y+y*r/l*length),m.top,m.h-1)};
      if(reached(m,t,q,mobile)){
        add(q.x,q.y);
        if(rich&&!away){
          add(q.x+Math.sign(y),q.y-Math.sign(x));
          add(q.x-Math.sign(y),q.y+Math.sign(x));
        }
        return;
      }
    }
  }
  function collection(mobile,bodies,order){
    const high=Math.max(...order);
    for(let i=0;i<bodies.length;i++){
      const t=bodies[i];
      if(order.includes(t.k)||order.length===1)for(const z of m.zones)aim(t,z,mobile);
      for(let j=i+1;j<bodies.length;j++){
        const u=bodies[j];
        if(u.k!==t.k||t.k>=high)continue;
        const v=mid(t,u);
        if(reached(m,t,v,mobile)&&reached(m,u,v,mobile)){
          add(v.x,v.y);
          // Shift a shared contact toward a future destination. The
          // intersection, rather than either single radius, is binding.
          for(const z of m.zones){
            const l=Math.hypot(z.x-v.x,z.y-v.y)||1;
            for(let r=m.radius;r>0;r--){
              const q={x:rounded(v.x+r*(z.x-v.x)/l),y:rounded(v.y+r*(z.y-v.y)/l)};
              if(reached(m,t,q,mobile)&&reached(m,u,q,mobile)){
                add(q.x,q.y);break;
              }
            }
          }
        }else{aim(t,u,mobile);aim(u,t,mobile)}
      }
    }
  }
  collection(false,s.blocks,m.orders[0]);
  collection(true,s.mobiles,m.orders[1]);
  const high=Math.max(...m.orders[0]);
  for(const a of s.mobiles){
    const b=nearest(a,s.blocks);
    if(!b)continue;
    if(b.k>high||rich){aim(a,b,true);aim(b,a)}
    if(!a.k){
      aim(a,b,true,true);
      if(squareDistance(a,b)<(2*m.radius)**2||rich){
        const x=Math.sign(a.x-b.x),y=Math.sign(a.y-b.y);
        add(a.x+x*m.radius,a.y);add(a.x,a.y+y*m.radius);
        for(const k of [-1,1])add(a.x+k*y*m.radius,a.y-k*x*m.radius);
      }
    }
  }
  if(s.mobiles.length){
    for(let y=m.top;y<m.h;y+=m.radius){
      let found=false;
      for(let x=0;x<m.w;x+=m.radius){
        const p={x,y};
        if(!s.blocks.some(t=>reached(m,t,p))&&!s.mobiles.some(t=>reached(m,t,p,true))){
          add(x,y);found=true;break;
        }
      }
      if(found)break;
    }
  }
  return points;
}
function category(m,s){
  let key='';
  for(const a of [s.blocks,s.mobiles]){
    for(const t of a)key+=String.fromCharCode(t.k*2+Number(receiving(m,t)>=0)+1);
    key+='|';
  }
  return key;
}
function reconstruct(node,tests){
  const path=[];
  for(let t=node;t.p;t=t.prev)path.push(t.p);
  return {path:path.reverse(),tests};
}
export function attractionSearch(m,limit,width=36,rich=false){
  const seen=new Set([stamp(m.s)]);
  let wave=[{s:m.s}],tests=0;
  for(let depth=1;depth<=limit;depth++){
    const next=[];
    for(const t of wave)for(const p of commands(m,t.s,rich)){
      if(m.banned?.has(outcome(t.s,p)))continue;
      const z=simulate(m,t.s,p);
      tests++;
      if(z.won)return reconstruct({p,prev:t},tests);
      if(z.s===t.s)continue;
      const key=stamp(z.s);
      if(seen.has(key))continue;
      seen.add(key);
      const loss=burden(m,z.s);
      if(!Number.isFinite(loss))continue;
      next.push({prev:t,s:z.s,p,loss});
    }
    if(!next.length)return;
    next.sort((a,b)=>a.loss-b.loss);
    const count=new Map();
    for(const t of next){
      const k=category(m,t.s),n=count.get(k)??0;
      count.set(k,n+1);
      t.loss+=n/width*1.7;
    }
    next.sort((a,b)=>a.loss-b.loss);
    wave=next.slice(0,width);
  }
}
