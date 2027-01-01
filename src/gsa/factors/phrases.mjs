// Primitive measurements come from the same observed supports as
// the symbol reader. All object identities are local to the series.
import {indices as index,total as sum} from './collections.mjs';
import {form,orient} from './orbits.mjs';
import {crossingClaim} from './crossing-laws.mjs';
import {trendClaims} from './trends.mjs';
import {rankedGrowth} from './field-tests.mjs';
import {extend} from './interventions.mjs';
import {forecasts} from './credence.mjs';
import {studySeries,commonContinuation} from './series-study.mjs';
export const value=t=>form(t.patch)+'@'+t.colors.join();
const paint=t=>t.patch.tokens.map(v=>v?t.colors[v-1]:-1);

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
export function measurements(xs,choices,options,emit,contacts){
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
  if(options.crossingTests&&contacts){
    const ring=t=>t&&order.map(i=>layers.get(t)[i]);
    contacts.push(...crossingClaim(xs.map(ring),choices.map(ring),xs.indexOf(undefined)));
  }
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
// Infer a single relation on aligned binary fields. Need witnesses
// for every pair of inputs and dependence on both arguments. No
// answer tile is used for fitting the table.
export function combineFields(a,b,table){
  if(!a||!b||!table||a.length!==b.length||table.length!==4)return;
  return a.map((v,i)=>table[2*Number(!!v)+Number(!!b[i])]);
}
export function compositionRule(samples){
  const table=Array(4).fill(null),support=Array(4).fill(0);
  let checked=0;
  for(let i=2;i<samples.length;i++){
    const a=samples[i-2],b=samples[i-1],c=samples[i];
    if(!a||!b||!c)continue;
    if(!a.length||a.length!==b.length||a.length!==c.length)return;
    checked++;
    for(let j=0;j<a.length;j++){
      const pair=2*Number(!!a[j])+Number(!!b[j]);
      const observed=Number(!!c[j]);
      if(table[pair]!=null&&table[pair]!==observed)return;
      table[pair]=observed;support[pair]++;
    }
  }
  if(checked<2||support.includes(0))return;
  if(table[0]===table[2]&&table[1]===table[3])return;
  if(table[0]===table[1]&&table[2]===table[3])return;
  return {table,support,checked};
}
export function superposition(xs,choices){
  const all=xs.filter(Boolean).concat(choices);
  if(!all.length)return;
  const {a,b}=all[0].patch;
  if(!all.every(t=>t.patch.a===a&&t.patch.b===b))return;
  const fields=xs.map(t=>t?.patch.tokens);
  if(fields.filter(t=>!t).length!==1)return;
  const rule=compositionRule(fields);
  if(!rule)return;
  const k=fields.indexOf(undefined);
  if(k<0)return;
  const allowed=[];
  for(const [j,c]of choices.entries()){
    fields[k]=c.patch.tokens;
    let ok=true;
    for(let i=Math.max(2,k);i<fields.length&&i<=k+2;i++){
      const inferred=combineFields(fields[i-2],fields[i-1],rule.table);
      if(!inferred||inferred.some((v,u)=>v!==Number(!!fields[i][u]))){ok=false;break}
    }
    if(ok)allowed.push(j);
  }
  const checks=rule.checked-1;
  return {field:'occupancy',rule:'composition',meta:rule,checks,cost:1,confidence:.5,
    strength:checks-1/xs.length,allowed};
}
export function continuations(data,choices,options={},extension){
  const answers=[];
  const xs=data.includes(undefined)?data:[...data,undefined],gap=xs.indexOf(undefined);
  if(xs.filter(Boolean).length!==xs.length-1||xs.length<4||choices.length<2)return [];
  const estimates=[],parts=[],contacts=[];
  measurements(xs,choices,options,(field,read,meta={})=>{
    const values=xs.map(t=>t?read(t):undefined);
    if(options.trendTests||extension)parts.push({field,read,meta,values});
    const series=values.filter(v=>v!=null);
    const represented=new Set(series).size>=2&&series.length===values.length-1&&series.length<=7&&gap===values.length-1;
    const lesson=represented?options.credence:undefined;
    for(const proof of forecasts(values,gap,{...options,...meta,spatial:true},lesson)){
      if(meta.c!=null&&values.filter(x=>x===proof.wanted).length<2&&proof.rule==='period'&&
          xs.filter(t=>t?.colors.includes(meta.c)).length<2)continue;
      if(meta.partial&&proof.rule!=='translation')continue;
      estimates.push({...proof,field,meta,values,read,taught:!!lesson});
    }
  },contacts);
  for(const r of estimates){
    const {values,read,meta,...q}=r;
    if(meta.partial&&!justifyOverlap(r,estimates,xs))continue;
    if(meta.partial&&contacts.some(t=>t.labels.includes(meta.c)&&!t.live.includes('pass')))continue;
    const allowed=choices.flatMap((x,i)=>read(x)===q.wanted?[i]:[]);
    if(!allowed.length||allowed.length===choices.length)continue;
    const strength=q.checks-q.cost/xs.length+(q.confidence-.5);
    answers.push({...q,meta,strength,allowed});
  }
  for(const proof of contacts){
    if(!proof.wanted||!proof.tested.length)continue;
    const active=proof.options.filter(t=>proof.live.includes(t.law));
    const allowed=active[0].choices;
    if(!allowed.length||allowed.length===choices.length)continue;
    const checks=proof.tested.length+proof.controls.length;
    answers.push({field:'contact',rule:'reappearance',meta:proof,allowed,checks,cost:3,confidence:.5,
      strength:checks-3/xs.length});
  }
  if(extension)extension.study=studySeries(xs,choices,gap,parts,contacts);
  if(options.trendTests&&parts.length)answers.push(...trendClaims(parts,choices,gap,options));
  if(options.fieldTests&&!options.noFactor&&!options.noCardinality){
    const fill=rankedGrowth(xs,choices);
    if(fill)answers.push(fill);
  }
  const relation=options.relative===false||options.noFactor?undefined:superposition(xs,choices);
  if(relation?.allowed.length&&relation.allowed.length<choices.length)answers.push(relation);
  return answers.sort((a,b)=>b.strength-a.strength);
}
export function conclusion(xs,choices,options={}){
  const extension=options.sequenceTrials?{}:undefined;
  const answers=continuations(xs,choices,options,extension);
  if(!answers.length)return commonContinuation(extension?.study);
  let active=choices.map((_,i)=>i);
  for(const score of new Set(answers.map(t=>t.strength))){
    const peers=answers.filter(t=>t.strength===score);
    const candidates=active.filter(i=>peers.every(t=>t.allowed.includes(i)));
    if(!candidates.length)return;
    active=candidates;
    if(active.length===1){
      const index=active[0],rivals=answers.filter(t=>!t.allowed.includes(index));
      return {index,answers,rivals,score,...extension?.study&&{study:extension.study}};
    }
  }
}
