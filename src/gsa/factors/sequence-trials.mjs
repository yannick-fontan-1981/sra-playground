import {distinct} from './collections.mjs';
import {crossingLaws} from './crossing-laws.mjs';

// A local proposal may be contradicted at any visible later position.
// Keep gaps in the sequence, not in the numbering of observations.
export function placements(xs,choices,gap,rule){
  const before=xs.slice(0,gap);
  const values=rule(before,gap);
  return choices.flatMap((value,i)=>values.includes(value)?[{i,value,word:xs.with(gap,value)}]:[]);
}
export function suffixChecks(candidates,gap,rule){
  return candidates.map(({word,i})=>{
    const failure=word.findIndex((v,k)=>k>gap&&v!=null&&!rule(word.slice(0,k),k).includes(v));
    return {i,failure,accepted:failure<0};
  });
}
export function front(ws,row,width){
  const core=ws.flatMap((v,k)=>v?[k]:[]);
  const lost=core.filter(k=>!row[k]);
  const added=row.flatMap((v,k)=>v&&!ws[k]?[k]:[]);
  const outside=added.filter(k=>![k-width,k+width,k%width?k-1:-1,(k+1)%width?k+1:-1].some(i=>ws[i]));
  return {core:core.length,lost,added,outside};
}
export function contourGrowth(xs,choices,gap,width){
  if(!xs[gap-1]||!width||xs.filter(Boolean).length<3)return;
  const history=xs.flatMap((v,i)=>v&&xs[i-1]?[front(xs[i-1],v,width)]:[]);
  if(history.length<2||!history[0].added.length||history.some(t=>t.lost.length||t.outside.length||
    t.added.length!==history[0].added.length))return;
  const size=history[0].added.length;
  const valid=t=>!t.outside.length&&!t.lost.length&&t.added.length===size;
  const trials=choices.map(row=>{
    const change=front(xs[gap-1],row,width);
    const following=xs[gap+1]&&front(row,xs[gap+1],width);
    return {change,following,ok:valid(change)&&(!following||valid(following))};
  });
  return {size,checks:history.length,trials,allowed:trials.flatMap((t,i)=>t.ok?[i]:[])};
}
export function axes(xs,ys){
  const rows=xs.flatMap((x,i)=>x!=null&&ys[i]!=null?[[x,ys[i]]]:[]);
  return {rows,first:distinct(rows.map(t=>t[0])),second:distinct(rows.map(t=>t[1]))};
}
export function recombine(data,proposals){
  const {rows,first,second}=data;
  return proposals.map(([x,y])=>{
    const represented=first.includes(x)&&second.includes(y);
    const shared=rows.some(([a,b])=>a===x&&b===y);
    return {represented,shared,novel:represented&&!shared};
  });
}
export function balances(rows){
  const known=rows.flatMap((row,i)=>row?[{row,i}]:[]);
  if(known.length<3||known.some(({row})=>row.length!==known[0].row.length||
    row.some(v=>v<0||!Number.isSafeInteger(v))))return;
  const [a,b]=known;
  const rate=a.row.map((x,i)=>(b.row[i]-x)/(b.i-a.i));
  if(rate.some(v=>!Number.isInteger(v))||!rate.some(v=>v<0)||rate.reduce((s,v)=>s+v,0)!==0)return;
  if(known.some(({row,i})=>row.some((v,j)=>v!==a.row[j]+rate[j]*(i-a.i))))return;
  return {rate,base:a.row,start:a.i};
}
export function redistribute(model,row,capacity){
  const wanted=row.map((v,i)=>v+model.rate[i]);
  const debit=[],full=[];
  for(const [i,v]of wanted.entries()){
    if(v<0)debit.push(i);
    if(v>capacity[i])full.push(i);
  }
  return {debit,full,allowed:!debit.length&&!full.length,wanted};
}
export function images(xs,domain){
  const edges=new Map();
  for(let i=0;i<xs.length-1;i++)if(xs[i]!=null&&xs[i+1]!=null){
    if(!edges.has(xs[i]))edges.set(xs[i],new Set());
    edges.get(xs[i]).add(xs[i+1]);
  }
  // An unseen predecessor is unconstrained in this local hypothesis.
  const next=v=>[...(edges.get(v)??domain)];
  return {edges,next,domain};
}
export function preimages(xs,gap,relation){
  const {domain,next}=relation;
  let forward=domain;
  for(let i=0;i<gap;i++)forward=distinct((xs[i]==null?forward:forward.filter(v=>v===xs[i])).flatMap(next));
  let back=domain;
  for(let i=xs.length-1;i>gap;i--){
    if(xs[i]!=null)back=back.filter(v=>v===xs[i]);
    back=domain.filter(x=>next(x).some(v=>back.includes(v)));
  }
  return {forward,back,possible:forward.filter(x=>back.includes(x))};
}
export function collision(a,b,at,size,t){
  const model=crossingLaws(a,b,at,{size});
  if(!model)return [];
  // Symmetric paths can coincide at a given rank. Keep the alternative
  // explanations until a labelled return actually separates them.
  return ['pass','reverse','exchange','fusion'].map(law=>({law,points:model.predict(law,t)}));
}
export function returned(hypotheses,observed){
  const sorted=t=>t.slice().sort((a,b)=>a-b);
  const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  const candidates=hypotheses.filter(t=>same(sorted(t.points),sorted(observed)));
  return {unlabelled:candidates.map(t=>t.law),
    labelled:candidates.filter(t=>same(t.points,observed)).map(t=>t.law)};
}
