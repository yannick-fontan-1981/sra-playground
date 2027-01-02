// Infer the support of a field from repetitions only. A spacing between
// marks, a translation between crossings, and a move are distinct facts.
// No sign, actor, command or coordinate convention is needed here.
import {at,key,vector} from '../../factors/scene.mjs';

const det=([x,y],[u,v])=>x*v-y*u;
const mul=([x,y],k)=>[x*k||0,y*k||0];
const norm=([x,y])=>x*x+y*y;

// Neighbourhood vote, capped before looking for a pair of directions.
// Prefer short repeated separations, then require an independent witness
// (the same spacing between crossings) rather than accepting the vote.
export function intervals(marks,g){
  const n=marks.length,window=Math.min(n-1,16);
  if(n<4||n>512||!g.spend('inspected',n*(window+2)))return [];
  const order=marks.toSorted(([a,b],[x,y])=>b-y||a-x);
  const counts=new Map();
  for(let i=0;i<n;i++)for(let j=i+1;j<n&&j<=i+window;j++){
    const v=vector(order[i],order[j]),k=key(v);
    const item=counts.get(k)??{v,count:0};
    if(!norm(v))return [];
    item.count++;
    counts.set(k,item);
  }
  if(!g.spend('comparisons',counts.size*4))return [];
  const retained=[];
  for(const {v,count} of counts.values()){
    if(count<3||count*6<n)continue;
    const support=count*count/norm(v);
    let i=retained.findIndex(t=>support>t.support);
    if(i<0)i=retained.length;
    if(i<4)retained.splice(i,0,{support,v,count});
    if(retained.length>4)retained.pop();
  }
  return retained;
}

function periodic(xs,v,has,g){
  // Both sides of every crossing were seen. Infer the next crossing,
  // even if one is obscured. A shorter alignment is a contrary witness.
  for(let d=1;d<=xs.length;d++){
    if(!g.spend('comparisons',xs.length))return;
    let hits=0;
    for(const p of xs)if(has.has(key(at(p,v,d))))hits++;
    if(hits>=2)return d;
  }
}

export function coordinates(origin,[u,v],point){
  const d=det(u,v),r=vector(origin,point);
  if(!d)return;
  const pair=[det(r,v)/d,det(u,r)/d];
  if(pair.every(Number.isSafeInteger))return pair.map(n=>n||0);
}
export function project([u,v],origin,[i,j]){return at(at(origin,u,i),v,j)}

// Expand from supported intersections along a whole period. The outer
// row has no through-crossing, but may have visible end points. Retain
// absences in the interior as inferred locations rather than as facts.
function field(points,marks,spacings,crosses,g){
  const seen=new Set(crosses.map(key));
  const periods=spacings.map(v=>periodic(crosses,v,seen,g));
  if(periods.some(d=>!d||d<2))return;
  const basis=spacings.map((v,i)=>mul(v,periods[i]));
  const origin=crosses[0];
  if(!g.spend('constraints',points.length*5+crosses.length))return;
  if(crosses.some(p=>!coordinates(origin,basis,p)))return;
  const linked=new Map(crosses.map(p=>[key(p),p]));
  for(const p of linked.values())for(const v of basis)for(const k of [-1,1]){
    const q=at(p,v,k),id=key(q);
    if(marks.has(id)&&!linked.has(id))linked.set(id,q);
  }
  const indices=[...linked.values()].map(p=>coordinates(origin,basis,p));
  const bounds=[0,1].map(d=>[Math.min(...indices.map(t=>t[d])),Math.max(...indices.map(t=>t[d]))]);
  const [[l,r],[b,t]]=bounds;
  const count=(r-l)*(t-b);
  const [h,w]=periods;
  if(!count||count>linked.size*2||count>256||!g.spend('links',count*((h+1)*(w+1)+3)))return;
  const sites=[],lookup=new Map();
  let supported=0;
  for(let i=l;i<r;i++)for(let j=b;j<t;j++){
    const from=project(basis,origin,[i,j]),p=project(basis,origin,[i+.5,j+.5]);
    if(!p.every(Number.isSafeInteger))return;
    let edges=0,interior=0;
    for(let a=0;a<=h;a++)for(let c=0;c<=w;c++){
      if(!marks.has(key(project(spacings,from,[a,c]))))continue;
      if(!a||!c||a===h||c===w)edges++;else interior++;
    }
    const intact=edges===2*(h+w)&&!interior;
    supported+=Number(intact);
    lookup.set(key(p),sites.length);
    sites.push({p,edges,interior,intact});
  }
  if(supported<2)return;
  return {basis,spacings,periods,origin,bounds,sites,lookup,supported,crossings:crosses.length};
}

export function grids(points,g){
  const steps=intervals(points,g);
  if(steps.length<2||!g.spend('links',points.length*(steps.length*2+1)))return [];
  const marks=new Set(points.map(key));
  const passed=steps.map(({v})=>points.filter(p=>marks.has(key(at(p,v)))&&marks.has(key(at(p,v,-1)))));
  const out=[],sameSupport=new Set();
  for(const [i,{v:u}]of steps.entries()){
    if(!g.spend('links',passed[i].length*steps.length))return [];
    const first=new Set(passed[i].map(key));
    for(let j=0;j<i;j++){
      const v=steps[j].v;
      if(!det(u,v))continue;
      if(!g.spend('comparisons',passed[j].length))return [];
      const joint=passed[j].filter(p=>first.has(key(p)));
      if(joint.length<4)continue;
      const found=field(points,marks,[u,v],joint,g);
      if(!found)continue;
      // A coarser sample of the same strokes is not a second board.
      // Different bases spanning the same set may still have different
      // immediate neighbours, so preserve that distinction.
      const size=found.sites.length;
      if(!g.spend('comparisons',size*(1+Math.ceil(Math.log2(size)))+4))return [];
      const id=found.basis.map(key).sort().join('/')+':'+found.sites.map(t=>key(t.p)).sort().join('/');
      if(sameSupport.has(id))continue;
      sameSupport.add(id);
      out.push(found);
    }
  }
  return out.sort((a,b)=>b.supported-a.supported||b.crossings-a.crossings);
}
