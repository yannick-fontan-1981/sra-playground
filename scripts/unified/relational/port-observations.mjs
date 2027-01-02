// C, examiner only. Isolated observations of a single operation.
// No goal, pair, success bit or ordered program is present in the evidence.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
export function random(seed){
  let i=0;
  return n=>parseInt(digest([seed,i++]).slice(0,11),16)%n;
}
export function shuffle(a,pick){
  const v=a.slice();
  for(let i=v.length;i>1;i--){
    const j=pick(i);[v[i-1],v[j]]=[v[j],v[i-1]];
  }
  return v;
}
export function law(seed){
  const next=random(['contact observations',seed]);
  const [a,b,c]=shuffle([0,1,2,3],next);
  const inverse=next(2),exchange=next(2);
  function property(marks){
    const input=marks[a]^inverse;
    const consume=marks[b]^marks[c]^marks[4]^exchange;
    return {input,consume};
  }
  function pulse(marks,before){
    const {input,consume}=property(marks),from=1<<input,to=3-from;
    if(!(before&from))return before;
    return consume?to:before|to;
  }
  // Fixed split before any law is chosen. Each coordinate varies, and
  // every pair agrees somewhere and differs somewhere.
  function split(context){
    const all=Array.from({length:16},(_,i)=>[0,1,2,3].map(j=>i>>j&1).concat(context));
    const test=[0,15,3,5].map(i=>all[i]);
    const train=all.filter(x=>!test.includes(x));
    assert.equal(train.length,12);
    assert.equal(new Set(test.map(m=>property(m).consume)).size,2);
    assert.equal(new Set(test.map(m=>property(m).input)).size,2);
    return {train,test};
  }
  function traces(context){
    const r=random([seed,'isolated',context]);
    return shuffle(split(context).train,r).map(marks=>({
      marks,trials:shuffle([0,1,2,3],r).map(before=>({before,after:pulse(marks,before)}))
    }));
  }
  return {property,pulse,split,traces};
}
