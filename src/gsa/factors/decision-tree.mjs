// A question is useful if it changes which action can be justified.
// Concealed states need not have different names, distinct observations,
// or disjoint sets of acceptable actions. Outcomes may overlap. Every
// retained branch must still permit a safe completion.
//
// travel is the shortest cost of reaching a test site, including the
// measurement there. Transit that gives no information belongs in this
// cost. Terminal costs include binding/returning and actually committing.
// Only strict refinements are considered. The tree is exact in this
// finite, stationary model with nonnegative costs and reusable sensors.
import {encoded,distinct} from './collections.mjs';

export function inquiry({allow,tests,travel=()=>1,commit=()=>1,priceLimit=Infinity},
  {limit=16000,branches=80000}={}){
  const n=allow.length;
  if(!n||allow.some(a=>!a.length))return {incomplete:'empty'};
  const valid=v=>typeof v==='number'&&v>=0;
  if(!valid(priceLimit))throw Error('Invalid budget');
  const memo=new Map(),start=allow.map((_,j)=>j);
  const experiments=tests.map(rows=>{
    if(rows.length!==n||rows.some(a=>!a.length))throw Error('A reading is required for each state');
    return rows.map(a=>distinct(a.map(x=>{
      const key=encoded(x);
      if(key==null||typeof x==='number'&&!Number.isFinite(x))throw Error('Invalid reading');
      return key;
    })));
  });
  let work=0,stopped;
  function plan(ids,at){
    const key=at+'/'+ids.join(',');
    if(memo.has(key))return memo.get(key);
    if(memo.size>=limit){stopped='states';return}
    memo.set(key,undefined);
    const common=allow[ids[0]].filter(a=>ids.every(j=>allow[j].includes(a)));
    let best;
    for(const a of common){
      const price=commit(at,a);
      if(!valid(price))throw Error('Invalid commitment cost');
      if(Number.isFinite(price)&&(!best||price<best.price))
        best={price,action:a,remaining:ids.length};
    }
    if(ids.length>1)for(const [test,rows]of experiments.entries()){
      if(++work>branches){stopped='branches';return}
      const fee=travel(at,test);
      if(!valid(fee))throw Error('Invalid measurement cost');
      if(!Number.isFinite(fee)||fee>=best?.price)continue;
      const groups=new Map();
      for(const j of ids)for(const reading of rows[j]){
        if(!groups.has(reading))groups.set(reading,[]);
        groups.get(reading).push(j);
      }
      if([...groups.values()].some(a=>a.length===ids.length))continue;
      const replies=[];
      let worst=0;
      for(const [answer,keep]of groups){
        const policy=plan(keep,test);
        if(stopped)return;
        if(!policy){worst=Infinity;break}
        worst=Math.max(worst,policy.price);
        if(fee+worst>=best?.price)break;
        replies.push({answer:JSON.parse(answer),keep,policy});
      }
      const price=fee+worst;
      if(Number.isFinite(price)&&(!best||price<best.price))
        best={price,test,fee,replies};
    }
    memo.set(key,best);
    return best;
  }
  const policy=plan(start,-1);
  const counts={states:memo.size,work};
  if(stopped)return {incomplete:stopped,...counts};
  return {...counts,possible:!!policy,within:!!policy&&policy.price<=priceLimit,policy};
}
