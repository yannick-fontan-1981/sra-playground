// A transmission is an explicit, defeasible assumption. A producer
// provides a prediction or a reading. It never manufactures a reading
// by knowing the answer that the receiver wants to obtain.
import {response,nextControl} from './variation-programs.mjs';

export function transfer({value,negative=false,usable=true}){
  if(!usable||value==null)return;
  if(value!==0&&value!==1)throw Error('A binary reading is required');
  return negative?1-value:value;
}

// Compare two matched interventions. Only the first factor changes.
// Keep both contexts if the sign of the contrast reverses.
export function contexts(bits){
  const pairs=[];
  for(const b of [0,1]){
    const low=response(bits,0,b),high=response(bits,1,b);
    if(low!==high)pairs.push({b,low,high});
  }
  return pairs;
}

// Evidence is admissible only when a single deterministic law remains
// after the probe. A withheld answer or conflict cannot open the gate.
export function evidence(record,input){
  const found=nextControl(record);
  if(found.identified&&Number.isInteger(input)&&input>=0&&input<4)
    return Number(found.identified[input]);
}

// Choose a discriminating continuation among accessible experiments.
// The proposed truth table is deliberately absent from the interface.
export function nextLinkedTest({condition,observations=[],remaining=2,reserve=1,prices=[1,1,1,1]}){
  if(condition!==0&&condition!==1)return;
  const order=[condition,condition+2];
  const result=nextControl(observations,{order,reserve,remaining,prices});
  if(!result.next)return;
  return {input:result.next.input,possible:result.possible.length,worst:result.guaranteedRemaining};
}

// Model -> model uses conditional predictions. Principle -> model
// gates them on evidence. With a principle downstream, independently
// select the next test after two observations in the other context.
const constructed=bits=>Array.from(bits,(v,input)=>({input,observed:Number(v)}));
export function demonstrate({source,target,role='MM',negative=false,leftB,rightB}){
  if(!/^[MP]{2}$/.test(role))throw Error('Unknown composition');
  const from=contexts(source),to=contexts(target);
  const left=leftB??from[0]?.b,right=rightB??to[0]?.b;
  if(!from.some(t=>t.b===left)||!to.some(t=>t.b===right))return;
  const observed=constructed(source);
  const prior=constructed(target).filter(t=>(t.input>>1)!==right);
  const project=(x,override)=>{
    const input=left*2+x;
    const value=role[0]==='M'?response(source,x,left):evidence(observed,input);
    const condition=override??transfer({value,negative});
    const forecast=response(target,condition,right);
    const test=role[1]==='P'?nextLinkedTest({condition,observations:prior}):undefined;
    const outcome=role[1]==='P'?test?.input:forecast;
    return {input,value,condition,forecast,outcome,...test&&{test}};
  };
  const runs=[0,1].map(x=>project(x));
  const fixed=[0,1].map(x=>project(x,runs[0].condition));
  const boundary=runs.map(t=>response(target,t.condition,1-right));
  const contrast=({0:a,1:b})=>b-a;
  const delta=contrast(runs.map(r=>r.forecast)),other=contrast(boundary);
  if(runs.some(t=>t.outcome==null)||runs[0].outcome===runs[1].outcome||
    fixed[0].outcome!==fixed[1].outcome||delta===0||other===delta)return;
  const input=runs[1].input;
  const unknown=evidence(observed.filter(t=>t.input!==input),input);
  if(transfer({value:unknown,negative})!=null||nextLinkedTest({condition:unknown}))return;
  return {role,left,right,runs,fixed,boundary,delta,other,
    status:'constructed',conditional:other===0?'vanishes':'reverses'};
}
