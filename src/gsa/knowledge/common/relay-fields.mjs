// Look for a pair of populations connected through other inscriptions.
// A change at a receiver need not be a sum of effects on isolated inputs.
// No proposed operation enters this description.
const key=p=>p.join(',');
const group=(map,k,item)=>{
  if(!map.has(k))map.set(k,[]);
  map.get(k).push(item);
};
const uniform=xs=>xs.every(t=>t===xs[0]);

function borders(scene,g){
  const groups=new Map();
  if(!g.spend('inspected',scene.all.length))return [];
  for(const f of scene.all){
    if(f.encloses?.length!==1)continue;
    const [a]=f.encloses;
    if(!a.rectangular||f.area+a.area!==f.a*f.b||key(f.p)!==key(a.p))continue;
    for(const axis of [0,1])group(groups,[axis,f.p[axis],f.a,f.b].join('/'),{f,a,axis});
  }
  const banks=[...groups.values()];
  return banks.flatMap(input=>{
    if(input.length<2||input.length>8||!uniform(input.map(t=>t.a.color)))return [];
    const {axis}=input[0];
    const choices=[];
    for(const output of banks){
      if(output[0].axis!==axis||input===output)continue;
      if(!g.spend('comparisons',input.length+output.length))return [];
      const a=input[0].f,b=output[0].f;
      const depth=b.p[axis]-a.p[axis];
      if(Math.abs(depth)<=(axis?a.b+b.b:a.a+b.a)/2+2)continue;
      // A possible common inactive value, no commitment about its utility.
      if(new Set(output.map(t=>t.a.color)).size>2)continue;
      const order=(q,r)=>q.a.p[1-axis]-r.a.p[1-axis];
      choices.push({axis,sign:Math.sign(depth),input:input.slice().sort(order),
        output:output.slice().sort(order)});
    }
    return choices;
  });
}
function survey(scene,{axis,sign,input,output},g){
  // Normalize the local direction, including a reflected reading.
  const extent=axis?scene.h:scene.w,width=axis?scene.w:scene.h;
  const depth=y=>sign>0?y:extent-1-y;
  const at=(u,v)=>axis?[u,depth(v)]:[depth(v),u];
  const box=({f,a})=>{
    const [x,y,w,h]=f.bbox;
    const d=depth(axis?y:x),e=depth(axis?h:w);
    return {u:axis?x:y,r:axis?w:h,v:Math.min(d,e),s:Math.max(d,e),center:a.p};
  };
  const send=input.map(box),show=output.map(box);
  const start=send[0].s+1,end=show[0].v;
  if(end-start<3||!g.spend('inspected',(end-start)*width))return;
  const histogram=new Map(),rows=[];
  for(let y=start;y<end;y++){
    const row=rows[y]=[];
    for(let x=0;x<width;x++){
      const [u,v]=at(x,y),color=scene.rows[v][u];
      row.push(color);histogram.set(color,(histogram.get(color)??0)+1);
    }
  }
  const ranked=[...histogram].sort((a,b)=>b[1]-a[1]);
  if(ranked.length<2||ranked[0][1]===ranked[1][1])return;
  const paper=ranked[0][0];
  function ports(t,k){
    const y=k>0?t.s+1:t.v-1,p=[];
    for(let x=t.u;x<=t.r;x++){
      const c=rows[y][x];
      if(c!==paper)p.push({x,y,c,at:at(x,y)});
    }
    return p;
  }
  if(send.some(t=>!ports(t,1).length)||show.some(t=>ports(t,-1).length!==1))return;
  const found=[];
  // Closed outlines can share ink with incident strokes. Flood filling by
  // component alone would merge the glyph and its connectors.
  for(let y=start+1;y+3<end;y++)for(let x=0;x+2<width;x++){
    const c=rows[y][x];
    if(c===paper||rows[y][x+1]!==c||rows[y+1][x]!==c)continue;
    for(let r=x+2;r<width&&rows[y][r]===c;r++){
      if(!g.spend('comparisons',1))return;
      if(rows[y+1][r]!==c)continue;
      for(let s=y+2;s+1<end&&rows[s][x]===c&&rows[s][r]===c;s++){
        if(!g.spend('comparisons',r-x+(s-y)*(r-x)))return;
        if(!rows[s].slice(x,r+1).every(z=>z===c))continue;
        const t={u:x,r,v:y,s};
        if(!ports(t,-1).length||!ports(t,1).length)continue;
        const inside=rows.slice(y+1,s).flatMap(p=>p.slice(x+1,r));
        if(inside.some(d=>d!==paper&&d!==c))found.push(t);
      }
    }
  }
  if(!g.spend('comparisons',found.length**2))return;
  const middle=found.filter(t=>!found.some(b=>t!==b&&b.u<=t.u&&b.r>=t.r&&b.v<=t.v&&b.s>=t.s));
  if(!middle.length)return;
  const sequence=[...send,...middle,...show],emit=[],receive=[];
  for(const [index,t]of sequence.entries()){
    t.index=index;
    t.ends=[];
    if(index>=send.length)for(const p of ports(t,-1)){
      t.ends.push(receive.length);receive.push({...p,index});
    }
    if(index<sequence.length-show.length)for(const p of ports(t,1))emit.push({...p,index});
  }
  if(emit.length!==receive.length||!g.spend('formed',emit.length*receive.length,1))return;
  return {at,rows,paper,send,show,middle,emit,receive,start,end,width,
    off:input[0].a.color,targets:output.map(t=>t.a.color)};
}

export function traceFields(scene,menu,g){
  if(!menu.includes(6))return;
  const pairs=borders(scene,g);
  if(g.stats.cuts.length||!pairs.length||pairs.length>g.stats.start)return;
  const seen=[];
  for(const pair of pairs){
    const item=survey(scene,pair,g);
    if(g.stats.cuts.length)return;
    if(item)seen.push(item);
    if(seen.length>1)return;
  }
  return seen[0];
}

import {assign} from '../../factors/permutation.mjs';

const pixel=(s,[x,y])=>s.rows[y][x];
const unequal=(a,b)=>a.length!==b.length||a.some((v,i)=>v!==b[i]);
const sameInk=(s,t)=>t.map(r=>pixel(s,r.at));

// Fit a bent stroke even when another stroke hides its middle. The
// drawing is a prior. Only matching paints on later views can keep a
// correspondence alive. Leave room for multiple origins of the same ink.
function bends(l,p,q,g){
  if(p.y>q.y||p.c!==q.c||p.index>=q.index)return Infinity;
  const n=q.y-p.y+1,across=Math.abs(p.x-q.x);
  if(!g.spend('links',n*(across+4)))return Infinity;
  const loss=(u,v)=>l.rows[v][u]===p.c?0:l.rows[v][u]===l.paper?l.width:1;
  let best=Infinity,sum=0;
  for(let y=p.y;y<=q.y;y++)sum+=loss(q.x,y);
  for(let y=p.y;y<=q.y;y++){
    sum-=loss(q.x,y);
    let extra=0;
    for(let x=Math.min(p.x,q.x);x<=Math.max(p.x,q.x);x++)extra+=loss(x,y);
    best=Math.min(best,sum+extra);
    sum+=loss(p.x,y);
  }
  return best+(n+across)/(l.width+l.end);
}
export function associate(l,g,options={}){
  l.rates=l.receive.map(q=>l.emit.map(p=>options.noContours?
    p.c===q.c&&p.index<q.index&&p.y<=q.y?0:Infinity:bends(l,p,q,g)));
  if(g.stats.cuts.length)return;
  return resolve(l,g,options);
}

function resolve(l,g,options){
  const n=l.receive.length;
  if(!g.spend('constraints',n*n*n))return;
  const cap=n*(Math.max(0,...l.rates.flat().filter(Number.isFinite))+1);
  const fit=assign(l.rates.map(row=>row.map(v=>Number.isFinite(v)?v:cap)));
  if(fit.some((j,i)=>!Number.isFinite(l.rates[i][j])))return;
  l.rivals=l.rates.map(row=>[...new Set(row.flatMap((v,i)=>Number.isFinite(v)?[l.emit[i].index]:[]))]);
  l.ports=fit.map(i=>l.emit[i].index);
  l.parents=[...l.middle,...l.show].map(t=>t.ends.map(j=>l.ports[j]));
  l.contested=l.rivals.filter(a=>a.length>1).length;
  return true;
}
export function readField(l,s,g){
  const cells=l.send.length+l.show.length+l.receive.length+l.emit.length;
  if(!g.spend('inspected',cells))return;
  const read=a=>a.map(t=>pixel(s,t.center));
  const source=read(l.send),ends=read(l.show);
  const patches=[];
  for(const t of l.middle){
    if(!g.spend('inspected',(t.r+1-t.u)*(t.s+1-t.v)))return;
    const stamp=[];
    for(let y=t.v;y<=t.s;y++)for(let x=t.u;x<=t.r;x++)stamp.push(pixel(s,l.at(x,y)));
    patches.push(stamp);
  }
  return {source,ends,patches,emit:sameInk(s,l.emit),receive:sameInk(s,l.receive)};
}
export function refine(l,obs,g,options={}){
  const {emit,receive}=obs;
  if(!g.spend('comparisons',emit.length*receive.length))return;
  let excluded=0;
  for(const [j,row]of l.rates.entries())for(const [i,rate]of row.entries()){
    if(!Number.isFinite(rate)||emit[i]===receive[j])continue;
    row[i]=Infinity;excluded++;
  }
  const prior=l.ports;
  if(excluded&&!resolve(l,g,options))return;
  return {excluded,changed:unequal(prior,l.ports),contested:l.contested};
}
