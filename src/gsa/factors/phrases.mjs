// Primitive measurements come from the same observed supports as
// the symbol reader. All object identities are local to the series.
import {form,orient} from './orbits.mjs';
import {extend} from './interventions.mjs';
import {forecasts} from './credence.mjs';
export const value=t=>form(t.patch)+'@'+t.colors.join();
const paint=t=>t.patch.tokens.map(v=>v?t.colors[v-1]:-1);
const index=n=>Array.from({length:n},(_,i)=>i);
const sum=xs=>xs.reduce((n,x)=>n+x,0);

function fill(patch){
  const {a,tokens}=patch,size=tokens.length;
  const adjacency=index(size).map(i=>[i%a?i-1:-1,i%a===a-1?-1:i+1,i-a,i+a].filter(k=>k>=0&&k<size));
  adjacency.push(index(size).filter(i=>i<a||i%a===0||i%a===a-1||i+a>=size));
  const outside=new Set(extend(size,adjacency,k=>!tokens[k]));
  return {...patch,tokens:tokens.map((v,i)=>Number(!outside.has(i)))};
}
const hue=t=>t.colors.slice().sort((a,b)=>a-b).join();
const directions=[0,3,6,5];
function phase(templates,p){
  const i=templates.indexOf(form(p));
  if(i!==-1)return i;
}
// Coordinates on the support around its centre. Non-injective angular
// projections (two points on the same ray) cannot justify an order.
function perimeter(p){
  const {a,b,tokens}=p;
  const sites=tokens.flatMap((v,i)=>{
    if(!v)return [];
    const x=(i%a)*2+1-a,y=Math.floor(i/a)*2+1-b;
    return x||y?[{angle:Math.atan2(y,x),i}]:[];
  }).sort((u,v)=>u.angle-v.angle);
  if(new Set(sites.map(t=>t.angle)).size!==sites.length)return [];
  return sites.map(x=>x.i);
}
const signature=p=>form({...p,tokens:p.tokens.map(x=>Number(!!x))});
function measurements(xs,choices,options,emit){
  const all=xs.filter(Boolean).concat(choices),observed=xs.filter(Boolean);
  const t=all[0],a=t.patch.a,b=t.patch.b;
  const layers=new Map(all.map(t=>[t,paint(t)]));
  const patch=t=>t.patch;
  const mask=t=>({...t.patch,tokens:t.patch.tokens.map(v=>Number(!!v))});
  emit('identity',value);
  if(!options.noFactor)emit('palette',hue);
  function spatial(read,field,meta={}){
    const pre=new Map(all.map(t=>[t,read(t)])),at=t=>pre.get(t);
    const p=at(t);
    emit(field,x=>form(at(x)),meta);
    if(!options.noCardinality)emit(field+'Amount',x=>sum(at(x).tokens),{...meta,numeric:true});
    if(options.noTurns)return;
    const orientations=directions.map(d=>form(orient(p,d)));
    if(new Set(orientations).size<orientations.length)return;
    const angle=x=>phase(orientations,at(x));
    if(observed.every(x=>angle(x)!=null))
      emit(field+'Angle',angle,{...meta,numeric:true,modulus:orientations.length});
  }
  spatial(mask,'shape');
  if(options.noFactor)return;
  const silhouettes=new Map(all.map(x=>[x,fill(mask(x))]));
  spatial(x=>silhouettes.get(x),'envelope');
  emit('hollow',x=>sum(silhouettes.get(x).tokens)>x.mass);
  if(!all.every(t=>t.patch.a===a&&t.patch.b===b)||a*b>512)return;
  const ids=index(a*b);
  const palette=new Set(observed.flatMap(t=>t.colors));
  if(palette.size>1)for(const c of palette){
    const occupied=x=>ids.filter(k=>layers.get(x)[k]===c);
    const sites=observed.flatMap(occupied);
    const dx=sites.map(i=>i%a),dy=sites.map(i=>Math.floor(i/a));
    const x=Math.min(...dx),y=Math.min(...dy),w=Math.max(...dx)-x+1,h=Math.max(...dy)-y+1;
    const take=ids.filter(i=>i%a>=x&&i%a<x+w&&Math.floor(i/a)>=y&&Math.floor(i/a)<y+h);
    spatial(t=>({a:w,b:h,tokens:take.map(i=>Number(layers.get(t)[i]===c))}),'layer',{c});
    if(!options.noCardinality)emit('count',t=>occupied(t).length,{numeric:true,c});
    for(const axis of [0,1]){
      const coordinate=t=>occupied(t).map(i=>axis?Math.floor(i/a):i%a);
      const centre=t=>{
        const coords=coordinate(t);
        if(coords.length)return Math.max(...coords)+Math.min(...coords);
      };
      if(observed.every(x=>centre(x)!=null&&occupied(x).length===occupied(t).length))emit('centre',centre,{c,axis,numeric:true});
    }
  }
  if(xs[0]&&xs.at(-1))for(const i of ids)emit('cell',x=>layers.get(x)[i],{i});
  if(options.noTurns||options.noRing||!observed.every(t=>signature(patch(t))===signature(patch(observed[0]))))return;
  const order=perimeter(mask(t));
  if(order.length<3)return;
  const modulus=order.length;
  for(const c of palette){
    const place=t=>{
      const loc=order.flatMap((k,i)=>layers.get(t)[k]===c?[i]:[]);
      if(loc.length===1)return loc[0];
    };
    const support=observed.filter(t=>place(t)!=null);
    if(support.length<3||support.length+1<observed.length)continue;
    emit('position',place,{c,modulus,numeric:true,partial:support.length!==observed.length,order});
  }
}

function justifyOverlap(t,all,xs){
  const {c,order}=t.meta;
  if(t.rule!=='translation')return false;
  const i=t.values.findIndex((v,i)=>v==null&&xs[i]);
  const where=(t,k)=>(t.wanted+k*t.rate+t.meta.modulus*xs.length)%t.meta.modulus;
  const k=where(t,i-xs.indexOf(undefined));
  const other=all.find(u=>u!==t&&u.meta.partial&&u.meta.c!==c&&u.rule==='translation'&&
    u.values[i]==null&&where(u,i-xs.indexOf(undefined))===k);
  if(!other)return false;
  const mixture=paint(xs[i])[order[k]];
  return mixture!==-1&&xs.filter(x=>x&&x!==xs[i]).every(x=>!x.colors.includes(mixture));
}
export function continuations(data,choices,options={}){
  const answers=[];
  const xs=data.includes(undefined)?data:[...data,undefined],gap=xs.indexOf(undefined);
  if(xs.filter(Boolean).length!==xs.length-1||xs.length<4||choices.length<2)return [];
  const estimates=[];
  measurements(xs,choices,options,(field,read,meta={})=>{
    const values=xs.map(t=>t?read(t):undefined);
    const series=values.filter(v=>v!=null);
    const represented=new Set(series).size>=2&&series.length===values.length-1&&series.length<=7&&gap===values.length-1;
    const lesson=represented?options.credence:undefined;
    for(const proof of forecasts(values,gap,{...options,...meta,spatial:true},lesson)){
      if(meta.c!=null&&values.filter(x=>x===proof.wanted).length<2&&proof.rule==='period'&&
          xs.filter(t=>t?.colors.includes(meta.c)).length<2)continue;
      if(meta.partial&&proof.rule!=='translation')continue;
      estimates.push({...proof,field,meta,values,read,taught:!!lesson});
    }
  });
  for(const r of estimates){
    const {values,read,meta,...q}=r;
    if(meta.partial&&!justifyOverlap(r,estimates,xs))continue;
    const allowed=choices.flatMap((x,i)=>read(x)===q.wanted?[i]:[]);
    if(!allowed.length||allowed.length===choices.length)continue;
    const strength=q.checks-q.cost/xs.length+(q.confidence-.5);
    answers.push({...q,meta,strength,allowed});
  }
  return answers.sort((a,b)=>b.strength-a.strength);
}
export function conclusion(xs,choices,options={}){
  const answers=continuations(xs,choices,options);
  if(!answers.length)return;
  let active=choices.map((_,i)=>i);
  for(const score of new Set(answers.map(t=>t.strength))){
    const peers=answers.filter(t=>t.strength===score);
    const candidates=active.filter(i=>peers.every(t=>t.allowed.includes(i)));
    if(!candidates.length)return;
    active=candidates;
    if(active.length===1){
      const index=active[0],rivals=answers.filter(t=>!t.allowed.includes(index));
      return {index,answers,rivals,score};
    }
  }
}
