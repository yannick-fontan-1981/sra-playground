import {vec,index,ordered} from './reflection-grid.mjs';
import {range,directions} from './law-program.mjs';

export function orbit(m,axes,p){
  const [x,y]=vec(m,p),[a,b]=axes;
  const out=new Set();
  for(const i of a==null?[x]:[x,a+a-x])
    for(const j of b==null?[y]:[y,b+b-y]){
      const q=index(m,i,j);if(q>=0)out.add(q);
    }
  return out;
}
export function layers(m,s){
  const source=new Set(s.parts.flat()),echo=new Set(),axes=[];
  for(const p of source)for(const q of orbit(m,s.axes,p))if(!source.has(q))echo.add(q);
  const uncovered=ordered([...m.goal].filter(p=>!source.has(p)&&!echo.has(p)));
  for(let q=0;q<m.w*m.h;q++){
    if(q%m.w!==s.axes[0]&&Math.floor(q/m.w)!==s.axes[1])continue;
    if(!source.has(q)&&!echo.has(q)&&!m.goal.has(q))axes.push(q);
  }
  return {source:ordered(source),echo:ordered(echo),uncovered,axes};
}
export function slide(m,s,id){
  // A local retraction concerns the last displacement. Selection has
  // its own history. Host Undo separately restores the whole input.
  if(id===7)return m.motion?{...m.motion.before,selected:s.selected}:s;
  if(id>4||id<1)return s;
  const d=directions[id],who=s.selected;
  if(who<2){
    const axes=s.axes.slice(),v=axes[who]+d[who];
    if(v<0||v>=(who?m.h:m.w))return s;
    axes[who]=v;
    return {...s,axes};
  }
  const i=who-2,parts=s.parts.slice();
  const t=parts[i].map(p=>{
    const [x,y]=vec(m,p);return index(m,x+d[0],y+d[1]);
  });
  if(t.includes(-1))return s;
  parts[i]=t;
  return {...s,parts};
}

// For two orthogonal reflections, absolute distances from their
// axes identify an orbit. One occupied representative covers the whole
// orbit. This remains valid on an axis and at its intersection.
export function representative(m,[a,b],q){
  const [x,y]=vec(m,q);
  return (a==null?x:Math.abs(x-a))+m.w*(b==null?y:Math.abs(y-b));
}
export function centers(m,s){
  const choices=s.axes.map((n,i)=>m.movable.includes(i)?range(i?m.h:m.w):[n]);
  const pairs=[];
  const capacity=s.parts.flat().length;
  for(const a of choices[0])for(const b of choices[1]){
    const axes=[a,b];
    const demand=new Set([...m.goal].map(p=>representative(m,axes,p)));
    if(demand.size<=capacity)pairs.push({axes,demand,
      price:Math.abs(s.axes[0]-a)+Math.abs(s.axes[1]-b)});
  }
  return pairs.sort((a,b)=>a.demand.size-b.demand.size||a.price-b.price);
}
export function placements(m,axes,demand,body,slack){
  const x=body.map(p=>p%m.w),y=body.map(p=>Math.floor(p/m.w)),out=[];
  for(let dx=-Math.min(...x);dx<m.w-Math.max(...x);dx++)
    for(let dy=-Math.min(...y);dy<m.h-Math.max(...y);dy++){
      const q=body.map(p=>p+dx+dy*m.w);
      const coverage=new Set(q.map(p=>representative(m,axes,p)).filter(p=>demand.has(p)));
      if(coverage.size<body.length-slack)continue;
      out.push({at:q[0],dx,dy,price:Math.abs(dx)+Math.abs(dy),coverage});
    }
  return out.sort((a,b)=>a.price-b.price);
}
export function composeCover(m,s,limit){
  let best,visits=0,cut=false;
  const pairs=centers(m,s),capacity=s.parts.flat().length;
  for(const {axes,demand,price} of pairs){
    if(price>limit||price>=(best?.price??Infinity))continue;
    const slack=capacity-demand.size;
    const domains=s.parts.map((body,id)=>({id,domain:placements(m,axes,demand,body,slack)}));
    if(domains.some(e=>!e.domain.length))continue;
    domains.sort((a,b)=>a.domain.length-b.domain.length);
    const remaining=domains.map((_,i)=>domains.slice(i).reduce((n,t)=>n+s.parts[t.id].length,0));
    const assignment=[];
    function admit(i,needed,cost){
      if(++visits>300000){cut=true;return}
      if(cost>limit||cost>=(best?.price??Infinity))return;
      if(i===domains.length){
        if(!needed.size)best={axes,price:cost,at:assignment.slice(),slack,required:demand.size,
          controls:domains.map(({id,domain})=>[id+2,domain.length])};
        return;
      }
      if(remaining[i]<needed.size)return;
      const {id,domain}=domains[i];
      for(const item of domain){
        if(cut||cost+item.price>=(best?.price??Infinity))break;
        assignment[id]=item.at;
        const residual=new Set([...needed].filter(q=>!item.coverage.has(q)));
        admit(i+1,residual,cost+item.price);
      }
    }
    admit(0,demand,price);
    if(cut)break;
  }
  if(best)return {...best,pairs:pairs.length,visits,cut};
}
export function residual(m,s,plan,id){
  if(id<2)return id?[0,plan.axes[1]-s.axes[1]]:[plan.axes[0]-s.axes[0],0];
  const a=vec(m,plan.at[id-2]),b=vec(m,s.parts[id-2][0]);
  return [a[0]-b[0],a[1]-b[1]];
}
