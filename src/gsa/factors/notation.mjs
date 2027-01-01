// Partition a run by a size which is also attested in isolation.
// Looking inside the whole cell preserves offset and holes. Background
// identities and identities of the symbols inside them remain separate.
import {intern} from './collections.mjs';
import {key,midpoint,contains,period,by} from './scene.mjs';
import {form,orient} from './orbits.mjs';
const order=[0,3,5,6,1,2,4,7]; // first the orientation-preserving subgroup
export function ink(rows,box,remove){
  const [x,y,r,v]=box,w=r-x+1,h=v-y+1;
  const unit=period(w,h,(i,j)=>rows[y+j][x+i]);
  const tokens=[],colors=new Map();
  for(let j=y;j<=v;j+=unit)for(let i=x;i<=r;i+=unit){
    const c=rows[j][i];
    if(c===remove){tokens.push(0);continue}
    tokens.push(intern(colors,c,1));
  }
  const patch={a:w/unit,b:h/unit,tokens};
  const views=order.map(d=>form(orient(patch,d)));
  return {box,colors:[...colors.keys()],patch,mass:tokens.filter(Boolean).length,
    literal:views[0],orbit:views.slice(0,4).sort()[0],unoriented:views.slice().sort()[0],views};
}
export function bordered(rows,[x,y,r,b],c){
  for(let i=x;i<=r;i++)if(rows[y][i]!==c||rows[b][i]!==c)return false;
  for(let j=y+1;j<b;j++)if(rows[j][x]!==c||rows[j][r]!==c)return false;
  return true;
}
const start=(t,d)=>t.bbox[d],end=(t,d)=>t.bbox[d+2];
const span=(t,d)=>end(t,d)-start(t,d)+1;
const move=(b,d,u)=>b.map((v,i)=>i%2===d?v+u:v);
const middle=(t,d)=>start(t,d)+end(t,d);
export function divide(s,t,size,axis){
  const n=span(t,axis)/size[axis];
  if(!Number.isInteger(n)||span(t,1-axis)!==size[1-axis])return;
  const base=t.bbox.slice();
  base[axis+2]=base[axis]+size[axis]-1;
  const members=[];
  for(let i=0;i<n;i++){
    const box=move(base,axis,i*size[axis]);
    if(!bordered(s.rows,box,t.color))return;
    const shape=ink(s.rows,box,t.color);
    if(!shape.mass)return;
    members.push(shape);
  }
  return {index:t.i,bbox:t.bbox,kind:t.color,members};
}
export function contacts(s,list,axis){
  const map=new Map(list.map(t=>[t.index,t])),links=[];
  for(const t of s.objects){
    if(map.has(t.i))continue;
    const near=[...t.neighbors].map(i=>map.get(i)).filter(Boolean);
    if(near.length!==2)continue;
    const [a,b]=near.sort((x,y)=>start(x,axis)-start(y,axis));
    if(end(a,axis)>=start(b,axis)||middle(a,1-axis)!==middle(b,1-axis))continue;
    if(start(t,axis)<=end(a,axis)||end(t,axis)>=start(b,axis))continue;
    if(start(t,1-axis)<start(a,1-axis)||end(t,1-axis)>end(a,1-axis))continue;
    links.push({a,b,t});
  }
  return links;
}
export function scripts(s,options={}){
  const carriers=s.all.filter(t=>t.a>2&&t.b>2&&!t.rectangular&&bordered(s.rows,t.bbox,t.color));
  const proposals=[];
  for(const g of by(carriers,t=>key([t.a,t.b])).values()){
    if(g.length<2)continue;
    const size=[g[0].a,g[0].b];
    for(const axis of [0,1]){
      const words=carriers.map(t=>divide(s,t,size,axis)).filter(Boolean);
      if(words.length<4)continue;
      const pairs=contacts(s,words,axis);
      for(const chain of by(pairs,k=>k.t.kind).values()){
        if(chain.length<2)continue;
        const shown=new Set(chain.flatMap(q=>[q.a,q.b]));
        if(shown.size!==chain.length*2)continue;
        const types=new Set([...shown].map(t=>t.kind));
        const outside=words.filter(t=>!shown.has(t)&&types.has(t.kind));
        for(const a of outside)for(const b of outside){
          if(a.index>=b.index||Math.abs(middle(a,axis)-middle(b,axis))>Math.min(...size)/2)continue;
          if(end(a,1-axis)>=start(b,1-axis)&&end(b,1-axis)>=start(a,1-axis))continue;
          const studied=[...shown,a,b];
          const links=chain.map(p=>[studied.indexOf(p.a),studied.indexOf(p.b)]);
          proposals.push({axis,size,words:studied,links,question:[studied.length-2,studied.length-1],
            connectors:chain.map(k=>k.t.bbox)});
        }
      }
    }
  }
  return proposals;
}
export function attention(s,script){
  const {axis,words}=script,across=1-axis;
  const candidates=[];
  for(const [i,w]of words.entries()){
    const near=s.objects.filter(t=>!words.some(q=>contains(q.bbox,t.p))&&span(t,axis)<=span(w,axis)&&span(t,across)<span(w,across)&&
      start(t,axis)>=start(w,axis)&&end(t,axis)<=end(w,axis));
    for(const t of near){
      const gap=start(w,across)-end(t,across);
      if(gap<=0||gap>span(w,across))continue;
      const opposite=near.find(u=>u.color===t.color&&u.area===t.area&&
        start(u,across)-end(w,across)===gap&&start(u,axis)===start(t,axis)&&end(u,axis)===end(t,axis));
      if(!opposite)continue;
      const affected=w.members.flatMap(({box},j)=>{
        const k=midpoint(box)[axis];
        return k>=start(t,axis)&&k<=end(t,axis)?[j]:[];
      });
      if(affected.length)candidates.push({word:i,affected,marks:[t.bbox,opposite.bbox]});
    }
  }
  if(candidates.length===1)return candidates[0];
}
