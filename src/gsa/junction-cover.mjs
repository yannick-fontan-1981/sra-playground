import {body,at} from './port-lattice.mjs';
import {directions} from './law-program.mjs';

export function rotate(p,spin=1){
  const cells=p.cells.map(([x,y,t])=>spin>0?[p.h-1-y,x,t]:[y,p.w-1-x,t]);
  return {...body(p.x,p.y,cells,p.seen),ink:p.ink};
}
export function displaced(p,d,spin){
  if(d===5)return rotate(p,spin);
  return {...p,x:p.x+directions[d][0],y:p.y+directions[d][1]};
}
export const fits=(m,p)=>p.x>=0&&p.y>=0&&p.x+p.w<=m.w&&p.y+p.h<=m.h;
export function junctions(m,parts){
  const ports=new Map(),bodies=new Set();
  let conflicts=0;
  for(const p of parts){
    for(const cell of p.cells){
      const q=at(m,p,cell);
      if(bodies.has(q)||cell[2]!=='port'&&ports.has(q))conflicts++;
      if(cell[2]==='port')ports.set(q,(ports.get(q)??0)+1);
      else bodies.add(q);
    }
  }
  const joined=[],open=[];
  for(const [q,n] of ports){
    if(n>2)conflicts++;
    if(n===2)joined.push(q);else open.push(q);
  }
  const all=parts.every(p=>p.seen);
  return {open:open.sort((a,b)=>a-b),joined:joined.sort((a,b)=>a-b),conflicts,
    complete:all&&ports.size>0&&!open.length&&!conflicts};
}

// A terminal match and an accidental contact are different relations.
// Exact matches that also have lateral body contact need their own
// experiment. Both successes and failures exist at such configurations.
export function lateralContacts(m,parts){
  const solid=new Map(),out=[];
  for(const [i,p]of parts.entries())for(const t of p.cells)if(t[2]!=='port'){
    const q=at(m,p,t);
    for(const d of [-1,1,-m.w,m.w]){
      if(Math.abs(d)===1&&Math.floor(q/m.w)!==Math.floor((q+d)/m.w))continue;
      const j=solid.get(q+d);
      if(j!=null&&j!==i)out.push([i,j,q,q+d]);
    }
    solid.set(q,i);
  }
  return out;
}

// Fix a high-degree body at the origin. Every open terminal must meet
// a terminal of a body still to be placed. This generates the relative
// translations directly, avoiding enumeration of absolute screen poses.
export function connect(m,limit,strict=false,accept){
  const parts=m.parts;
  if(parts.some(p=>!p.seen||p.ports.length===0))return;
  const total=parts.reduce((a,p)=>a+p.ports.length,0);
  if(total%2)return;
  const n=parts.length;
  const pivot=parts.reduce((k,p,i)=>p.ports.length>parts[k].ports.length?i:k,0);
  const stride=4*m.w+1;
  const variants=parts.map(p=>{
    const a=[];
    if(p.handle||p.morph)return [{...p,d:0}];
    for(let d=0;d<4;d++){
      a.push({...p,d});
      p=rotate(p,m.spin);
    }
    return a;
  });
  const poses=Array(n),placed=new Set(),covered=new Map();
  let complete=0,best,nodes=0;
  function evaluate(x0,y0,x1,y1){
    complete++;
    // A minimum of Manhattan travel plus selection lies at a breakpoint
    // or the edge of the admissible rectangle.
    const offsets=(axis,lo,hi)=>new Set(parts.map((p,i)=>Math.max(lo,Math.min(hi,p[axis]-poses[i][axis]))));
    for(const dx of offsets('x',-x0,m.w-x1))for(const dy of offsets('y',-y0,m.h-y1)){
      let price=0;
      const jobs=[];
      for(let i=0;i<n;i++){
        const p=parts[i],z=poses[i],x=z.x+dx,y=z.y+dy;
        const cost=Math.abs(x-p.x)+Math.abs(y-p.y)+z.d;
        if(cost){
          price+=cost+Number(i!==m.active);
          jobs.push({i,x,y,d:z.d,cost});
        }
      }
      if(price>limit||price>=(best?.price??Infinity))continue;
      if(jobs.some(j=>j.i===m.active))jobs.unshift(...jobs.splice(jobs.findIndex(j=>j.i===m.active),1));
      const candidate={price,jobs,poses:poses.map(p=>({...p,x:p.x+dx,y:p.y+dy}))};
      if(!accept||accept(candidate))best=candidate;
    }
  }
  function extend(i,p,remaining,x0,y0,x1,y1){
    if(++nodes>220000)return;
    x0=Math.min(x0,p.x);x1=Math.max(x1,p.x+p.w);
    y0=Math.min(y0,p.y);y1=Math.max(y1,p.y+p.h);
    if(x1-x0>m.w||y1-y0>m.h)return;
    const paint=[];
    for(const [x,y,t]of p.cells){
      const u=p.x+x,v=p.y+y,q=u+v*stride;
      const old=covered.get(q),port=t==='port';
      if(old!=null&&(!port||old!==1))return;
      if(strict&&!port&&[1,-1,stride,-stride].some(d=>covered.get(q+d)===0))return;
      paint.push([q,port,old]);
    }
    for(const [q,port,old]of paint)covered.set(q,port?old?2:1:0);
    poses[i]=p;placed.add(i);
    const free=[];
    for(const [q,v]of covered)if(v===1)free.push(q);
    if(!free.length&&!remaining)evaluate(x0,y0,x1,y1);
    else if(free.length&&free.length<=remaining){
      const q=free[0],x=((q+m.w)%stride+stride)%stride-m.w,y=(q-x)/stride;
      for(let j=0;j<n;j++){
        if(placed.has(j))continue;
        for(const z of variants[j])for(const [a,b]of z.ports)
          extend(j,{...z,x:x-a,y:y-b},remaining-z.ports.length,x0,y0,x1,y1);
      }
    }
    placed.delete(i);
    for(const [q,,old]of paint)if(old==null)covered.delete(q);else covered.set(q,old);
  }
  for(const p of variants[pivot])extend(pivot,{...p,x:0,y:0},total-p.ports.length,0,0,0,0);
  if(best)return {...best,nodes,complete,strict};
}
