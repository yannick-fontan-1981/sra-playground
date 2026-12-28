// Shortest open walk touching all requested locations on a cyclic
// selector. A full walk without a reversal already covers the circle.
// For any smaller arc, visit its extremes in either order. In between,
// passing a location more than once is allowed and is charged.
import {modulo,distinct,ascending,encoded,sameSequence} from './collections.mjs';

export function visits(size,start,target,{plus=1,minus=1}={}){
  const index=x=>Number.isSafeInteger(x)&&x>=0&&x<size;
  if(!Number.isSafeInteger(size)||size<=0||!index(start)||!target.every(index)||
      !(plus>0)||!(minus>0))return;
  const ordered=distinct(target.map(i=>modulo(i-start,size))).filter(Boolean).sort(ascending);
  const cost=(n,x)=>n?n*x:0;
  let best;
  function consider(a,b,sign){
    const forward=sign>0?plus:minus,backward=sign>0?minus:plus;
    const total=cost(a,forward)+cost(a&&b?a+b:b,backward);
    if(!Number.isFinite(total)||best&&best.cost<=total)return;
    const parts=[];
    if(a)parts.push({sign,length:a});
    if(b)parts.push({sign:-sign,length:a+b});
    best={cost:total,parts};
  }
  for(let j=0;j<=ordered.length;j++){
    const right=j?ordered[j-1]:0,left=j<ordered.length?size-ordered[j]:0;
    consider(right,left,1);
    consider(left,right,-1);
  }
  return best;
}

// A recurrence on observations cannot justify removing actions when
// a competing state representation still distinguishes the two visits.
// The optional record names the particular transition witnesses.
export function recurrence(initial,advance,{limit=128,identify=encoded}={}){
  const index=new Map(),samples=[],states=[];
  let state=initial;
  while(states.length<=limit){
    const key=identify(state);
    if(index.has(key)){
      const transient=index.get(key);
      return {transient,period:states.length-transient,states,samples};
    }
    if(states.length===limit)return;
    index.set(key,states.length);states.push(state);
    const step=advance(state);
    if(!step)return;
    samples.push(step.witness);
    state=step.next;
  }
}
export function residue(cycle,count){
  if(!cycle||!Number.isSafeInteger(count)||count<0)return;
  const {transient,period}=cycle;
  if(!Number.isSafeInteger(period)||period<1||!Number.isSafeInteger(transient)||transient<0)return;
  return count<transient?count:transient+modulo(count-transient,period);
}
export function trim(cycles,count){
  if(!cycles.length||!Number.isSafeInteger(count)||count<0)return;
  // Be conservative when two known models have different periods.
  // The combined period must return every hypothesis to its own state.
  let start=0,period=1;
  for(const cycle of cycles){
    if(residue(cycle,count)==null)return;
    start=Math.max(start,cycle.transient);
    let a=period,b=cycle.period;
    while(b)[a,b]=[b,a%b];
    period=period/a*cycle.period;
    if(!Number.isSafeInteger(period))return;
  }
  const retain=residue({transient:start,period},count);
  return {start,period,retain,removed:count-retain};
}
export function phase(cycle){
  if(!cycle||cycle.transient)return;
  const values=cycle.states.map(v=>v[0]);
  if(distinct(values).length!==values.length)return;
  const shifts=cycle.states[0].map(x=>values.indexOf(x));
  if(shifts.includes(-1))return;
  return cycle.states.every((v,k)=>sameSequence(v,shifts.map(s=>values[(k+s)%values.length])))?shifts:undefined;
}
