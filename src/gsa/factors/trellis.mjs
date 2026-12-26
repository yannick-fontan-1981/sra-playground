// Detect cells separated by strips, even when an external frame is
// missing. In that case the longer strokes can be followed through the
// intersections. Each shorter strip must reach both outermost cells.
import {by,midpoint,contains} from './scene.mjs';

const seq=n=>Array.from({length:n},(_,i)=>i);
function regular(lines){
  const runs=[];
  for(let i of lines){
    const prev=runs.at(-1);
    if(prev&&prev[1]===i)prev[1]++;
    else runs.push([i,i+1]);
  }
  return runs;
}
function spaces(start,end,lines){
  let a=start,open=[];
  for(const [i,r] of regular(lines)){
    if(i>a)open.push([a,i-1]);
    a=r;
  }
  if(a<=end)open.push([a,end]);
  if(open.length<3)return;
  const width=open[0][1]-open[0][0]+1,step=open[1][0]-open[0][0];
  if(width<2||step>2*width||open.some(([x,y],i)=>y-x+1!==width||x!==open[0][0]+i*step))return;
  return {open,width,step};
}

function layout(x,y,through,strips){
  const n=x.open.length,m=y.open.length,items=[];
  const p=i=>[i%n,Math.floor(i/n)];
  const index=([u,v])=>u>=0&&v>=0&&u<n&&v<m?u+n*v:undefined;
  for(const [j,[b,d]] of y.open.entries())for(const [i,[a,c]] of x.open.entries()){
    const bbox=[a,b,c,d],at=midpoint(bbox),label=index([i,j]);
    items.push({bbox,p:at,i:label});
  }
  const box=[...items[0].bbox.slice(0,2),...items.at(-1).bbox.slice(2)];
  return {items,box,n,m,through,strips,shape:[x.step,y.step],p,index,
    id:[...box,n,m].join('/'),hit:point=>point&&items.find(t=>contains(t.bbox,point))?.i,
    sample:s=>items.map(({bbox:[a,b,c,d]})=>{
      let word='';
      for(let j=b;j<=d;j++)for(let i=a;i<=c;i++)word+=s.rows[j][i].toString(16);
      return word;
    })};
}

function closed(s,r){
  let [a,b,c,d]=r.bbox;
  if(Math.min(r.a,r.b)<8||r.area<(r.a+r.b)*2)return;
  // Trim a tab or pointer outside the frame. The same endpoints
  // must occur on several well separated lines.
  function bounds(u,v,m,n,flip){
    const votes=new Map();
    for(let i=u;i<=v;i++){
      let l=n,j=m;
      for(let z=m;z<=n;z++)if((flip?s.rows[i][z]:s.rows[z][i])===r.color){
        l=Math.min(l,z);j=z;
      }
      if((j-l)*4<(n-m)*3)continue;
      const k=l+'-'+j;
      if(!votes.has(k))votes.set(k,{l,j,n:0});
      votes.get(k).n++;
    }
    const win=[...votes.values()].sort((p,q)=>q.n-p.n)[0];
    return win?.n>=2?[win.l,win.j]:[m,n];
  }
  [b,d]=bounds(a,c,b,d,false);
  [a,c]=bounds(b,d,a,c,true);
  function axes(u,v,m,n,flip){
    const bands=[];
    for(let i=u;i<=v;i++){
      let j=m;
      while(j<=n&&(flip?s.rows[i][j]:s.rows[j][i])===r.color)j++;
      if(j>n)bands.push(i);
    }
    return spaces(u,v,bands);
  }
  const x=axes(a,c,b,d,false);
  if(!x)return;
  const y=axes(b,d,a,c,true);
  if(!y)return;
  return layout(x,y,undefined,[r.color]);
}

function crossing(s,bars,flip){
  const [x,y,z,w]=flip?[1,0,3,2]:[0,1,2,3],lead=bars[0];
  const step=bars[1].bbox[x]-lead.bbox[x],size=step-lead.bbox[z]+lead.bbox[x]-1;
  const u=lead.bbox[x]-size,v=bars.at(-1).bbox[z]+size;
  if(size<2||u<0||v>=(flip?s.h:s.w))return;
  const a=spaces(u,v,bars.flatMap(t=>seq(step-size).map(i=>i+t.bbox[x])));
  if(!a)return;
  const b=lead.bbox[y],d=lead.bbox[w];
  const strips=new Map();
  for(let j=b;j<=d;j++){
    const get=i=>flip?s.rows[i][j]:s.rows[j][i],tone=get(u);
    if(tone===lead.color||get(v)!==tone)continue;
    let good=true;
    for(const [lo,hi] of a.open)for(let i=lo;i<=hi;i++)if(get(i)!==tone)good=false;
    if(good){
      if(!strips.has(tone))strips.set(tone,[]);
      strips.get(tone).push(j);
    }
  }
  for(const [other,lines] of strips){
    const q=spaces(b,d,lines);
    if(q&&q.step===step)return layout(flip?q:a,flip?a:q,flip?0:1,[lead.color,other]);
  }
}

export function trellises(s){
  if(s.trellises)return s.trellises;
  const found=new Map();
  function add(t){if(t)found.set(t.id,t)}
  for(const t of s.all)add(closed(s,t));
  for(const flip of [false,true]){
    const [x,y,w]=flip?[1,0,2]:[0,1,3];
    const stems=s.all.filter(t=>t.area===t.a*t.b&&(flip?t.a:t.b)>=Math.max(8,4*(flip?t.b:t.a)));
    for(const group of by(stems,t=>[t.color,t.bbox[y],t.bbox[w],flip?t.b:t.a].join('/')).values()){
      group.sort((a,b)=>a.bbox[x]-b.bbox[x]);
      for(let i=0;i+1<group.length;){
        const start=i,gap=group[i+1].bbox[x]-group[i].bbox[x];
        while(i+1<group.length&&group[i+1].bbox[x]-group[i].bbox[x]===gap)i++;
        add(crossing(s,group.slice(start,i+1),flip));
      }
    }
  }
  return s.trellises=[...found.values()];
}
