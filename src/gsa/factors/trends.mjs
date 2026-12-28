// Time held by one observable is distinct from a period of the scene.
// Infer the phase from witnessed changes; do not count an unobserved
// endpoint as a change, nor an incomplete initial run as a full run.
import {indices,distinct,modulo,sameSequence,encoded} from './collections.mjs';
import {projectSequence} from './laws.mjs';
import {applyRule} from './material-flow.mjs';

export function cadence(values,gap,context={}){
  if(values.length<5||gap<0||gap>=values.length||values.length>256)return;
  const v=values.slice();v[gap]=undefined;
  const changes=indices(v.length).filter(i=>i&&v[i-1]!=null&&v[i]!=null&&v[i]!==v[i-1]);
  if(changes.length<2)return;
  const answers=[];
  for(let duration=2;duration<=changes[1]-changes[0];duration++){
    const phase=modulo(-changes[0],duration),group=i=>Math.floor((i+phase)/duration);
    if(changes.some(i=>group(i-1)===group(i)))continue;
    const runs=indices(group(v.length-1)+1).map(()=>[]),terms=[];
    let conflict=false;
    for(const [i,val]of v.entries())if(val!=null){
      const j=group(i);
      if(terms[j]!=null&&terms[j]!==val||j>0&&terms[j-1]===val){conflict=true;break}
      runs[j].push(i);terms[j]=val;
    }
    if(conflict||!runs.some(t=>t.length===duration))continue;
    const j=group(gap),witness=runs[j],seen=terms[j];
    const forecasts=j=>projectSequence(terms.slice(0,j).concat([undefined]),j,context);
    const rule=forecasts(j);
    const possible=distinct(rule.map(t=>t.wanted));
    const wanted=seen??(possible.length===1?possible[0]:undefined);
    if(wanted==null||wanted===terms[j-1]||wanted===terms[j+1])continue;
    const next=terms.length>=3?forecasts(terms.length):[];
    const direct=changes.slice(1).filter((x,i)=>x-changes[i]===duration).length;
    answers.push({duration,phase,runs,terms,changes,group:j,witness,wanted,direct,
      next:next.map(t=>({rule:t.rule,wanted:t.wanted,rate:t.rate}))});
  }
  if(answers.length===1)return answers[0];
}

// Each observed stock is an aligned integer measure. Constant total
// and equal opposite changes support a flux hypothesis, not a causal
// verdict. A source-only intervention can separate it from two clocks.
export function flux(a,b,gap){
  if(a.length!==b.length||gap<0||gap>=a.length)return;
  const at=indices(a.length).filter(i=>i!==gap&&a[i]!=null&&b[i]!=null);
  if(at.length<4||!at.every(i=>[a[i],b[i]].every(x=>Number.isSafeInteger(x)&&x>=0)))return;
  const [i,j]=at,total=a[i]+b[i],da=(a[j]-a[i])/(j-i);
  if(!Number.isSafeInteger(da)||!da||Math.abs(da)>512)return;
  if(!at.every(k=>a[k]+b[k]===total&&a[k]-a[i]===da*(k-i)))return;
  const rate=Math.abs(da),from=Number(da>0),to=1-from;
  const after=a[i]+da*(gap-i);
  if(after>total||after<0)return;
  const wanted=[after,total-after];
  const change={from:Array(rate).fill(from),to:Array(rate).fill(to)};
  const previous=[a[j]-da,b[j]+da];
  const attempt=previous.slice();attempt[from]=rate-1;
  const forecast=applyRule(new Map(attempt.entries()),change);
  const independent=attempt.slice();independent[to]+=rate;
  return {total,rate,from,to,at,wanted,checks:at.length-2,
    experiment:{previous,attempt,coupled:forecast?[...forecast.values()]:attempt,independent,status:'open'}};
}

export function trendClaims(parts,choices,gap,options){
  const claims=[],unique=new Map(),stocks=parts.filter(t=>t.field==='count');
  const select=(field,rule,meta,wanted,allowed,checks,cost)=>{
    if(!allowed.length||allowed.length===choices.length)return;
    claims.push({field,rule,meta,wanted,allowed,checks,cost,confidence:.5,strength:checks-cost/(parts[0].values.length)});
  };
  if(!options.noPeriod)for(const {field,meta,read,values}of parts){
    const fitted=cadence(values,gap,{...options,...meta});
    if(!fitted)continue;
    const allowed=choices.flatMap((t,j)=>read(t)===fitted.wanted?[j]:[]);
    if(!allowed.length||allowed.length===choices.length)continue;
    const id=encoded([values,allowed,fitted.wanted,fitted.duration,fitted.phase]);
    if(unique.has(id)){unique.get(id).push({field,...meta});continue}
    const sources=[{field,...meta}];
    unique.set(id,sources);
    select(field,'holding',{...meta,...fitted,sources},fitted.wanted,allowed,
      fitted.direct?fitted.changes.length:1,3);
  }
  for(let i=0;i<stocks.length;i++)for(let j=0;j<i;j++){
    const x=stocks[j],y=stocks[i],model=flux(x.values,y.values,gap);
    if(!model)continue;
    const projections=choices.map(t=>[x.read(t),y.read(t)]);
    const allowed=projections.flatMap((v,k)=>sameSequence(model.wanted,v)?[k]:[]);
    const rivals=projections.flatMap(([a,b],j)=>a+b===model.total&&!allowed.includes(j)?[j]:[]);
    select('count','flux',{...model,colors:[x.meta.c,y.meta.c],rivals},model.wanted,allowed,model.checks,3);
  }
  return claims;
}
