// Paired nested subsets. Each item is included in exactly k/5 of the
// twenty rotations of a k-item subset, in every question independently.
import {questions} from './variations/collection.mjs';
import {rankMeasurements,elementary} from './variations/analogy.mjs';

export const widths=[5,10,25,50,75,100];
export const repeats=20;
function permutation(order){
  const ids=Array.from({length:100},(_,i)=>i);
  let x=order+1;
  for(let i=99;i;i--){
    x=(Math.imul(x,1664525)+1013904223)>>>0;
    const j=Math.floor((x/4294967296)*(i+1));
    [ids[i],ids[j]]=[ids[j],ids[i]];
  }
  return ids;
}
const orders=new Map(questions.map((a,i)=>[a,permutation(i)]));
export function point(axis,index,fold){
  return (orders.get(axis)[index-1]+5*fold)%100;
}
const groups=new WeakMap();
function subsample(group,width,fold){
  const key=width*repeats+fold;
  let sets=groups.get(group.sources);
  if(!sets)groups.set(group.sources,sets=new Map());
  if(!sets.has(key)){
    const kept=new Map();
    for(const s of group.sources){
      if(point(s.axis,s.index,fold)>=width)continue;
      // Exactly one vote per axis. Retain a quantitative witness in
      // preference to a nominal one. Never use the unseen outcome.
      if(!kept.has(s.axis)||kept.get(s.axis).field==='equality')kept.set(s.axis,s);
    }
    sets.set(key,[...kept.values()]);
  }
  const sources=sets.get(key);
  return sources.length?{sources}:undefined;
}
export function subset(answers,width,fold){
  if(width===100)return answers;
  const result=[];
  for(const {value,groups} of answers){
    const kept=groups.map(g=>subsample(g,width,fold)).filter(Boolean);
    if(kept.length)result.push({value,groups:kept});
  }
  return result;
}
export const measures=['pairs','supported','covered','first','simple','gained','lost','newCases','newCovered','newFirst','newSimple','answers','different','more','less'];
export const curveCounts=()=>Object.fromEntries(widths.flatMap(w=>measures.map(k=>[k+w,0])));
export function anticipateCurve(answers,values,cell,maximum=Infinity){
  const simple=elementary(values,cell).simple;
  const predictions=[];
  for(const width of widths){
    const cases=[];
    for(let fold=0;fold<(width===100?1:repeats);fold++){
      const present=subset(answers,width,fold);
      const ranking=present.length?rankMeasurements(present,values,cell,{maximum}):[];
      const first=ranking[0]?.value??simple;
      cases.push({first,options:present.map(t=>t.value)});
    }
    predictions.push({width,cases});
  }
  return {simple,predictions,seen:values.filter((_,i)=>i!==cell)};
}
export function gradeCurve(t,prepared,actual,weight=1){
  if(!prepared||!Number.isSafeInteger(actual))return;
  const {predictions,seen,simple}=prepared;
  const novel=!seen.includes(actual),baseline=actual===simple;
  const full=predictions.at(-1).cases[0].first,complete=full===actual;
  for(const {width,cases}of predictions){
    const n=weight*repeats/cases.length;
    for(const {first,options}of cases){
      const right=first===actual,covered=options.includes(actual);
      const marks=[1,Number(!!options.length),covered,right,baseline,right&&!baseline,baseline&&!right,
        novel,novel&&covered,novel&&right,novel&&baseline,options.length,
        full!==first,complete&&!right,!complete&&right];
      for(let i=0;i<marks.length;i++)if(marks[i])t[measures[i]+width]+=Number(marks[i])*n;
    }
  }
  return t;
}
