// Hypothesize a directed network between two banks of readouts. A
// crossing is neither a junction nor a break until there is evidence.
// All points retained by the model are in the observer's frame.
import {pixel as at} from './geometry.mjs';
import {distinct as values} from './collections.mjs';
import {basis} from './basis.mjs';
import {grain,midpoint,taxicab} from './scene.mjs';
import {assign} from './permutation.mjs';

const contains=(g,t)=>g!==t&&g.x<=t.x&&g.r>=t.r&&g.y<=t.y&&g.s>=t.s;
function ports(v,t,k){
 const y=k>0?t.s+1:t.y-1;
 return v.rows[y]?.slice(t.x,t.r+1).flatMap((c,i)=>c===v.bg?[]:[[t.x+i,y]])??[];
}
function boxes(v){
 const {rows:r,w,bg}=v;
 const candidates=[];
 for(let y=v.top;y<v.bottom-2;y++)for(let x=1;x<w-2;x++){
   const c=r[y][x];
   if(c===bg||r[y][x+1]!==c||r[y+1][x]!==c)continue;
   for(let z=x+2;z<w&&z-x<=v.max&&r[y][z]===c;z++){
     if(r[y+1][z]!==c)continue;
     for(let b=y+2;b<v.bottom&&b-y<=v.max&&r[b][x]===c&&r[b][z]===c;b++){
       if(r[b].slice(x,z+1).some(t=>t!==c))continue;
       const q={x,y,r:z,s:b};
       if(!ports(v,q,1).length||!ports(v,q,-1).length)continue;
       if(r.slice(y+1,b).every(a=>a.slice(x+1,z).every(t=>t===c||t===bg)))continue;
       candidates.push(q);
     }
   }
 }
 return candidates.filter(t=>!candidates.some(g=>contains(g,t))).sort((a,b)=>b.y-a.y||a.x-b.x);
}
function frame(s,inputs,feedback){
 const r=inputs.map(midpoint),q=feedback.map(midpoint);
 const horizontal=r.every(t=>t[1]===r[0][1]);
 const sign=Math.sign(r[0][+horizontal]-q[0][+horizontal]);
 if(!sign)return;
 const axes={facing:horizontal?4:2,cross:horizontal?(sign>0?2:1):(sign>0?4:3)};
 const b=basis(axes,s.w,s.h),m=grain(s),w=b.w/m,h=b.h/m;
 const point=([x,y])=>b.point([x*m,y*m]);
 const rows=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>at(s,point([x,y]))));
 const paint=new Map();
 for(const row of rows)for(const c of row)paint.set(c,1+(paint.get(c)??0));
 const bg=[...paint].sort((a,b)=>b[1]-a[1])[0][0];
 const rect=([x,y,z,k])=>{
   const [a,f]=b.internal([x,y]),[u,v]=b.internal([z,k]);
   return {x:Math.floor(Math.min(a,u)/m)-1,y:Math.floor(Math.min(f,v)/m)-1,
     r:Math.floor(Math.max(a,u)/m)+1,s:Math.floor(Math.max(f,v)/m)+1};
 };
 const a=inputs.map(rect),d=feedback.map(rect);
 const top=d[0].s+1,bottom=a[0].y;
 if(top>=bottom)return;
 const max=Math.max(...a.concat(d).flatMap(t=>[t.r-t.x+1,t.s-t.y+1]))*2;
 return {w,h,rows,bg,top,bottom,max,point,a,d};
}

// Compare continuations at crossings. Allow an occluding paint, but
// prefer a connected trace. No colour identifies a type of wire.
function distances(v,t,receivers){
 const {w,h,bg,rows}=v;
 const index=([x,y])=>x+w*y;
 const cost=new Float64Array(w*h).fill(Infinity);
 const start=index(t.xy),queue=[start];cost[start]=0;
 const ink=at(v,t.xy),pending=new Uint8Array(w*h);
 for(let j=0;j<queue.length;j++){
   const i=queue[j],x=i%w,y=(i-x)/w;pending[i]=0;
   for(const k of [x?i-1:-1,x+1<w?i+1:-1,y?i-w:-1,y+1<h?i+w:-1]){
     if(k<0)continue;
     const c=rows[Math.floor(k/w)][k%w];
     const d=cost[i]+(c===ink?1:c===bg?w+h:Math.sqrt(w+h));
     if(cost[k]<=d)continue;
     cost[k]=d;
     if(!pending[k]){queue.push(k);pending[k]=1}
   }
 }
 return receivers.map(r=>cost[index(r.xy)]);
}
function stamp(v,g){
 const [u,z]=g.read;
 return v.rows.slice(g.y,g.s+1).map((a,j)=>a.slice(g.x,g.r+1).map((c,i)=>
   j+g.y===z&&i+g.x===u?'*':c).join('.')).join('/');
}
export function wiring(s,{inputs,feedback}){
 if(!inputs?.length||!feedback?.length)return;
 const v=frame(s,inputs,feedback);
 if(!v)return;
 const {a,d}=v,b=boxes(v);
 if(!b.length||b.length>v.w||!b.every(t=>(t.r-t.x)%2===0))return;
 const off=at(s,midpoint(inputs[0]));
 if(!inputs.every(t=>at(s,midpoint(t))===off))return;
 const tags=[...a,...b,...d];
 const sources=[],sinks=[];
 for(const [i,t]of tags.entries()){
   t.i=i;
   if(i<a.length+b.length)for(const xy of ports(v,t,-1))sources.push({xy,i,p:v.point(xy)});
   if(i>=a.length)for(const xy of ports(v,t,1))sinks.push({xy,i,p:v.point(xy)});
 }
 if(sources.length!==sinks.length||!sources.length||sources.length>Math.min(2*v.w,64))return;
 for(const t of tags){
   t.in=sinks.flatMap((r,j)=>r.i===t.i?[j]:[]);
   if(t.i>=a.length&&!t.in.length||t.i<a.length+b.length&&!sources.some(q=>q.i===t.i))return;
 }
 if(d.some(t=>t.in.length!==1))return;
 // The mark closest to the source bank is a candidate readout.
 // Gate type is the remaining pattern; changes elsewhere revoke it.
 for(const t of b){
   t.read=[(t.x+t.r)/2,t.s-1];t.kind=stamp(v,t)+'#'+t.in.length;
   t.face=[];
   for(let y=t.y;y<=t.s;y++)for(let x=t.x;x<=t.r;x++){
     if(x!==t.read[0]||y!==t.read[1])t.face.push([v.point([x,y]),v.rows[y][x]]);
   }
 }
 const bits=b.map(t=>v.point(t.read));
 if(values(bits.map(p=>at(s,p))).length>2)return;
 const distancesTo=sources.map(x=>distances(v,x,sinks));
 const costs=sinks.map((u,i)=>sources.map((t,j)=>t.xy[1]>u.xy[1]&&t.i<u.i&&at(s,t.p)===at(s,u.p)?
   distancesTo[j][i]+taxicab(t.xy,u.xy)/(v.w+v.h):Infinity));
 const spec={off,inputs:inputs.map(midpoint),feedback:feedback.map(midpoint),bits,
   gates:b.map(({i,kind,face})=>({i,kind,face})),incoming:tags.slice(a.length).map(t=>t.in),
   sources,sinks,costs,dimensions:[s.w,s.h]};
 return evidence(spec,s)?spec:undefined;
}

export function evidence(g,s){
 if(!s||s.w!==g.dimensions[0]||s.h!==g.dimensions[1])return;
 if(g.gates.some(t=>t.face.some(([p,c])=>at(s,p)!==c)))return;
 return {input:g.inputs.map(p=>at(s,p)),output:g.feedback.map(p=>at(s,p)),
   inside:g.bits.map(p=>at(s,p)),source:g.sources.map(t=>at(s,t.p)),sink:g.sinks.map(t=>at(s,t.p))};
}

// Preserve the competing causes admitted by all observations. Alternating
// cycles of a perfect matching describe the other feasible assignments.
export function links(g,history){
 const n=g.costs.length;
 const cost=g.costs.map((row,j)=>row.map((c,i)=>history.every(t=>t.source[i]===t.sink[j])?c:Infinity));
 if(cost.some(r=>r.every(t=>!Number.isFinite(t))))return;
 const limit=n*(1+Math.max(...cost.flat().filter(Number.isFinite)));
 const best=assign(cost.map(r=>r.map(t=>Number.isFinite(t)?t:limit)));
 if(best.some((x,i)=>!Number.isFinite(cost[i][x])))return;
 const reach=cost.map(r=>best.map(j=>Number.isFinite(r[j])));
 for(let k=0;k<n;k++)for(let i=0;i<n;i++)if(reach[i][k]){
   for(let j=0;j<n;j++)if(reach[k][j])reach[i][j]=true;
 }
 const options=reach.map((r,i)=>values(r.flatMap((yes,j)=>yes&&reach[j][i]?[g.sources[best[j]].i]:[])));
 const parents=g.incoming.map(slots=>slots.map(k=>g.sources[best[k]].i));
 return {parents,options,ambiguous:options.filter(t=>t.length>1).length};
}
