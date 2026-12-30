// Keep worlds distinct when the current reading loses information.
// Compare the future consequences of the same *experimental* assignment
// in each surviving world. Neither the law of the examiner nor its
// expected natural outcome is a candidate-selection input.
import {probe,revise} from './inquiry-methods.mjs';
import {encoded} from './collections.mjs';

const readable=value=>value!=null;
export const forecast=(h,i)=>h.responses[i];
export function survivors(worlds,record){
  const result=revise({hypotheses:worlds,record,project:forecast});
  const removed=new Set(result.refuted.map(t=>t.hypothesis));
  return worlds.filter(t=>!removed.has(t));
}
export function informative(worlds,choices){
  if(worlds.length<2)return [];
  return choices.filter(i=>{
    const values=worlds.map(t=>forecast(t,i));
    return values.every(readable)&&new Set(values.map(encoded)).size>1;
  });
}
export function separateConsequences(worlds,choices){
  if(worlds.length<2||!choices.length)return;
  // Value of an experiment = distinguishable pairs of hypotheses that
  // disagree on the future consequence the experiment is meant to settle.
  // A purely descriptive distinction supplies no such value.
  const count=(cache,k)=>{
    const size=cache.get(k)??0;
    cache.set(k,size+1);return size;
  };
  let best;
  for(const i of choices){
    let pairs=0,n=0,valid=true;
    const outcomes=new Map(),wanted=new Map(),both=new Map();
    for(const t of worlds){
      const observed=forecast(t,i);
      if(!readable(observed)||!readable(t.future)){valid=false;break}
      const a=encoded(observed),b=encoded(t.future);
      if(!both.has(a))both.set(a,new Map());
      pairs+=n-count(outcomes,a)-count(wanted,b)+count(both.get(a),b);
      n++;
    }
    if(valid&&pairs>0&&(!best||pairs>best.pairs))best={index:i,pairs};
  }
  return best;
}
export function investigations(worlds,record,allowed){
  const remaining=survivors(worlds,record);
  const choices=informative(remaining,allowed.filter(i=>!record.some(t=>t.input===i)));
  const separate=probe({hypotheses:remaining,choices:choices.map(index=>({index})),
    project:(t,c)=>forecast(t,c.index)});
  const future=separateConsequences(remaining,choices);
  return {remaining,choices,unassisted:undefined,first:choices[0],
    information:separate?.choice.index,consequence:future?.index};
}
