// The generator knows the motion and the wall policy. Only a visible
// prefix and two candidate pictures are passed to the series solver.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {conclusion} from '../../src/gsa/factors/phrases.mjs';

const range=n=>Array.from({length:n},(_,k)=>k);
const key=pair=>pair.join('/');
const order=(a,b)=>a[0]-b[0]||a[1]-b[1];
export function limits(width,previous,[a,b]){
  if(a>=0&&b<width)return {straight:[a,b]};
  const offset=a<0?-a:width-1-b;
  const clipped=(x,y)=>[Math.max(0,x),Math.min(width-1,y)];
  return {clipped:clipped(a,b),halt:previous,slide:clipped(a+offset,b+offset)};
}
export function picture(width,[lo,hi],vertical=false){
  const tokens=range(width).map(i=>Number(i>=lo&&i<=hi));
  return {patch:{a:vertical?1:width,b:vertical?width:1,tokens},colors:[1],mass:hi-lo+1};
}
export function* designs(widths,novel=false){
  for(const width of widths)for(let start=1;start<width-1;start++)for(const gap of [3,4]){
    for(const amount of [1,2])for(const growLeft of range(amount+1)){
      const band=t=>[start-t*growLeft,start+t*(amount-growLeft)];
      const prefix=range(gap).map(band);
      const prev=prefix.at(-1);
      if(prev[0]<0||prev[1]>=width)continue;
      const outcomes=limits(width,prev,band(gap));
      if(novel){
        if(outcomes.straight)continue;
        yield {width,prefix,outcomes:{recoil:prefix.at(-2)}};
      }else yield {width,prefix,outcomes};
    }
  }
}

const tally=()=>({trials:0,correct:0,wrong:0,silent:0});
function score(t,answer,correct){
  t.trials++;
  if(answer==null)t.silent++;
  else if(answer===correct)t.correct++;
  else t.wrong++;
}
export function seriesControls(widths,methods,vertical=false,novel=false){
  const scores={},variants=Object.keys(methods);
  const record=()=>Object.fromEntries(variants.map(k=>[k,tally()]));
  const totals={prefixes:0,atEdge:0,pairs:0,unambiguous:0,ambiguous:0};
  const choices=Object.fromEntries(variants.map(k=>[k,{stable:0,unstable:0,conflictAnswer:0}]));
  const prefixes=new Set();
  for(const {width,prefix,outcomes}of designs(widths,novel)){
    const sig=JSON.stringify([width,prefix]);
    assert(!prefixes.has(sig));prefixes.add(sig);
    totals.prefixes++;
    if(!outcomes.straight)totals.atEdge++;
    const pictures=prefix.map(b=>picture(width,b,vertical));
    const known=new Map();
    for(const [law,pair]of Object.entries(outcomes)){
      scores[law]??=record();
      if(!known.has(key(pair)))known.set(key(pair),[]);
      known.get(key(pair)).push(law);
    }
    const targets=Object.values(outcomes).filter((p,i,xs)=>xs.findIndex(q=>key(p)===key(q))===i);
    for(let i=0;i<width;i++)for(let j=i;j<width;j++)for(const target of targets){
      const q=[i,j];
      if(!order(q,target)||known.has(key(q))&&order(q,target)<0)continue;
      const options=[target,q].sort(order),marks=options.map(p=>known.get(key(p))??[]);
      const ambiguous=marks.every(xs=>xs.length);
      const presented=options.map(p=>picture(width,p,vertical));
      totals.pairs++;
      if(ambiguous)totals.ambiguous++;
      else totals.unambiguous++;
      for(const [method,choose]of Object.entries(methods)){
        const a=choose(pictures,presented),b=choose(pictures,presented.toReversed());
        const other=b==null?undefined:1-b;
        if(a!==other)choices[method].unstable++;
        else choices[method].stable++;
        if(ambiguous&&a!=null)choices[method].conflictAnswer++;
        for(const [index,laws]of marks.entries())for(const law of laws)
          score(scores[law][method],a,index);
      }
    }
  }
  return {widths,vertical,novel,totals,choices,scores};
}
export function policies(){
  const policy=k=>{
    const options=configuration('factored'+k);
    return (pictures,choices)=>conclusion(pictures,choices,options)?.index;
  };
  const expanded=policy('coupledchecks');
  return {original:policy('coupledcheckswithoutsequencetrials'),expanded,conditional:(history,offered)=>{
    const rule=byLimits(history,offered);
    return rule?rule.index:expanded(history,offered);
  }};
}

// Discover a constant velocity for each face of a solid rectangle from
// observations only. Project movement along both axes. At a new limit,
// consider local clipping, complete arrest and displacement of the extent.
// An unobserved wall policy cannot be identified by regular growth alone.
function extent(patch){
  const {a,b,tokens}=patch;
  if(!Number.isSafeInteger(a)||a<=0||!Number.isSafeInteger(b)||b<=0||a*b!==tokens.length)return;
  let x=a,y=b,r=-1,s=-1,count=0;
  for(let k=0;k<tokens.length;k++){
    if(!tokens[k])continue;
    count++;
    const i=k%a,j=Math.floor(k/a);
    x=Math.min(x,i);r=Math.max(r,i);y=Math.min(y,j);s=Math.max(s,j);
  }
  if(count&&count===(r-x+1)*(s-y+1))return [x,r,y,s];
}
export function futureExtents(xs){
  if(xs.length<3||xs.some(x=>!x?.patch))return;
  const {a,b}=xs[0].patch;
  if(xs.some(x=>x.patch.a!==a||x.patch.b!==b))return;
  const boxes=xs.map(x=>extent(x.patch));
  if(boxes.some(v=>!v))return;
  const previous=boxes.at(-1);
  const velocity=previous.map((v,k)=>v-boxes.at(-2)[k]);
  if(!velocity.some(Boolean)||boxes.slice(1).some((box,i)=>box.some((v,k)=>v-boxes[i][k]!==velocity[k])))return;
  const next=previous.map((v,k)=>v+velocity[k]);
  const edges=[a,a,b,b];
  if(next.every((v,k)=>v>=0&&v<edges[k]))return;
  if(next[0]>next[1]||next[2]>next[3])return;
  const clip=(v,k)=>Math.max(0,Math.min(v,edges[k]-1));
  // A wholly disjoint projection is not a partial intersection.
  const hasArea=next[0]<a&&next[1]>=0&&next[2]<b&&next[3]>=0;
  const candidates=[previous];
  if(hasArea)candidates.push(next.map(clip));
  const fit=[];
  for(const left of [0,2]){
    const span=next[left+1]-next[left]+1;
    const start=Math.max(0,Math.min(next[left],edges[left]-span));
    fit.push(start,Math.min(start+span,edges[left])-1);
  }
  candidates.push(fit);
  return {a,b,velocity,candidates};
}

export function byLimits(xs,choices){
  const model=futureExtents(xs);
  if(!model)return;
  const allowed=[];
  for(const [i,x]of choices.entries()){
    if(x.patch?.a!==model.a||x.patch?.b!==model.b)return;
    const box=extent(x.patch);
    if(!box)return;
    if(model.candidates.some(t=>t.every((v,k)=>v===box[k])))allowed.push(i);
  }
  return {model,allowed,...allowed.length===1&&{index:allowed[0]}};
}

if(import.meta.main){
  const [mode,tag]=process.argv.slice(2);
  assert(['--save','--check'].includes(mode)&&/^U\d+a$/.test(tag));
  const path='docs/unified/evidence/'+tag+'-series.json';
  const methods=policies();
  const data={scope:'constructed regular growth, no native score',
    horizontal:seriesControls([9,11,13],methods),
    vertical:seriesControls([8,10,12],methods,true),
    unmodelled:seriesControls([8,10,12],methods,true,true)};
  if(mode==='--save')writeFileSync(path,JSON.stringify(data)+'\n');
  else assert.deepEqual(data,JSON.parse(readFileSync(path,'utf8')));
  for(const t of [data.horizontal,data.vertical,data.unmodelled])
    console.log(t.widths,t.totals.pairs,t.totals.ambiguous,t.choices.conditional.unstable);
}
