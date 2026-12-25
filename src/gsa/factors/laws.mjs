// A series can describe objects laid out in space or successive public
// states of one object. There is one unobserved position. No proposed
// completion is available when we form or check the equations.
import {coverage} from './regularities.mjs';
import {transduce} from './equations.mjs';

const indices=n=>Array.from({length:n},(_,i)=>i);
const mod=(x,n)=>n?(x%n+n)%n:x;
export function projectSequence(values,gap,options={}){
  const n=values.length,results=[];
  if(values[gap]!=null||gap<0||gap>=n||!Number.isInteger(gap))return results;
  const visible=indices(n).filter(i=>values[i]!=null);
  if(visible.length<3)return results;
  const alphabet=new Set(visible.map(i=>values[i]));
  function propose(rule,wanted,checks,cost,detail={}){
    if(wanted==null||checks<1)return;
    results.push({rule,wanted,checks,cost,...detail});
  }
  if(alphabet.size===1){
    if(!options.noPeriod)propose('constant',values[visible[0]],visible.length-1,1);
    return results;
  }
  if(!options.noPeriod){
    for(let lag=2;lag<=n/2;lag++){
      const groups=indices(lag).map(()=>[]);
      for(let i=0;i<n;i++)groups[i%lag].push(i);
      const proof=coverage(values,{operation:{repeat:[lag,1]},groups});
      if(!proof||proof.errors||proof.correct<2)continue;
      propose('period',proof.proposals[gap],proof.correct,lag,{lag});
    }
  }
  if(!options.noReflection&&gap===n-1&&gap>=5&&visible.length===gap){
    const pairs=Math.floor(gap/2);
    if(alphabet.size>=3&&indices(pairs).every(i=>values[i]===values[gap-1-i]))
      propose('return',values[1],pairs,Math.ceil(gap/2));
  }
  if(!options.noMapping){
    for(const step of [-1,1]){
      const start=values[gap-step];
      if(start==null)continue;
      const edges=visible.filter(i=>values[i+step]!=null).map(i=>[i,i+step]);
      const rules=new Map(edges.map(([i,j])=>[values[i],values[j]]));
      if(edges.some(([i,j])=>rules.get(values[i])!==values[j]))continue;
      if(!rules.has(start))continue;
      const lookup=transduce([start],[{edges}],i=>[values[i]]);
      if(lookup.cut||!lookup.answers.length)continue;
      const next=lookup.answers[0].word[0];
      if(values[gap+step]!=null&&rules.has(next)&&rules.get(next)!==values[gap+step])continue;
      const evidence=edges.length-rules.size;
      if(!evidence)continue;
      propose('substitution',next,evidence+1,rules.size+1,
        {step,edges:lookup.answers.map(a=>a.visits[0][0].edge)});
    }
  }
  if(!options.numeric||visible.some(i=>!Number.isSafeInteger(values[i])))return results;
  const m=options.modulus;
  if(!options.noPeriod&&visible.length>3){
    for(let lag=2;lag<=visible.length/2;lag++){
      const pairs=visible.filter(i=>values[i+lag]!=null);
      if(pairs.length<3)continue;
      const rate=mod(values[pairs[0]+lag]-values[pairs[0]],m);
      if(!rate||pairs.some(i=>mod(values[i+lag]-values[i],m)!==rate))continue;
      const a=values[gap-lag],b=values[gap+lag];
      if(a==null&&b==null)continue;
      const wanted=a!=null?mod(a+rate,m):mod(b-rate,m);
      if(b!=null&&mod(wanted+rate,m)!==b)continue;
      propose('translation',wanted,pairs.length-1,lag+1,{lag,rate,modulus:m});
    }
  }
  const adjacent=visible.filter(i=>values[i+1]!=null);
  if(!adjacent.length)return results;
  const start=adjacent[0],base=values[start],rate=values[start+1]-base;
  const compare=(formula)=>visible.every(i=>formula(i)===values[i]);
  const term=i=>mod(base+(i-start)*rate,m);
  if(rate&&compare(term))propose('translation',term(gap),visible.length-2,2,{rate,modulus:m});
  if(!options.noRate&&visible.length>=5){
    const i=adjacent.find(i=>values[i+2]!=null);
    if(i!=null){
      const first=values[i+1]-values[i],acc=mod(values[i+2]-values[i+1]-first,m);
      const predicted=j=>mod(values[i]+first*(j-i)+acc*(j-i)*(j-i-1)/2,m);
      if(acc&&compare(predicted))propose('acceleration',predicted(gap),visible.length-3,3,{rate:first,acc,modulus:m});
    }
  }
  if(!m&&!options.noReflection&&visible.length>=5&&rate){
    const points=visible.map(i=>values[i]);
    const low=Math.min(...points),high=Math.max(...points),distance=high-low;
    const bounce=i=>high-Math.abs(mod(term(i)-low,2*distance)-distance);
    if(compare(bounce)&&!compare(term))propose('reflection',bounce(gap),visible.length-3,3,{rate,low,high});
  }
  return results;
}
