// Reusable two-factor symbolic interventions. No titles, cards, hidden
// states or prescribed responses enter the inference step. The grammar
// contains ten genuinely coupled laws and six simpler rivals.
import {calibrate,isolate} from './inquiry-methods.mjs';

export const mechanisms=Object.freeze({
  '0001':(a,b)=>a&&b, '0100':(a,b)=>a&&!b, '0010':(a,b)=>!a&&b,
  '1000':(a,b)=>!(a||b), '0111':(a,b)=>a||b, '1011':(a,b)=>!a||b,
  '1101':(a,b)=>a||!b, '1110':(a,b)=>!(a&&b), '0110':(a,b)=>a!==b,
  '1001':(a,b)=>a===b
});
export const cells=Object.freeze([[0,0],[1,0],[0,1],[1,1]].map(Object.freeze));
const family=Array.from({length:16},(_,n)=>n.toString(2).padStart(4,'0'));
export function response(bits,a,b){
  const law=Object.hasOwn(mechanisms,bits)&&mechanisms[bits];
  if(!law)throw Error('Missing coupled law');
  const read=v=>v===0||v===1||v===false||v===true;
  if(!read(a)||!read(b))return;
  return Number(law(Boolean(a),Boolean(b)));
}
export function describeEffects(bits){
  const values=cells.map(([a,b])=>response(bits,a,b));
  const pairs=isolate({cases:cells.map((factors,i)=>({factors,observed:values[i]}))});
  const effects=[0,1].map(factor=>pairs.filter(t=>t.factor===factor&&t.changed).map(t=>[t.i,t.j]));
  const [u,v,w,x]=values;
  return {values,effects,interaction:x-v-w+u};
}

// Blind to the identity of the fixture, to its truth table and to which
// outcome is desired. A missing reading is neither a failure nor a zero.
export function nextControl(record,{prices=[1,1,1,1],remaining=Infinity,reserve=0,order=[0,1,2,3]}={}){
  const seen=new Set();
  for(const {input,observed} of record){
    if(!Number.isInteger(input)||input<0||input>=4)throw Error('Unknown arm');
    if(observed!=null&&observed!==0&&observed!==1)throw Error('Expected a binary observation or unknown');
    if(observed!=null)seen.add(input);
  }
  if(!Number.isFinite(reserve)||reserve<0)throw Error('Bad reserve');
  const choices=order.filter(i=>Number.isInteger(i)&&cells[i]&&!seen.has(i)&&
    Number.isFinite(prices[i])&&prices[i]>0).map(input=>({input,cost:prices[input],reserve}));
  const study=calibrate({record,hypotheses:family,choices,project:(h,i)=>Number(h[i]),remaining});
  const possible=study.retained.concat(study.unresolved);
  return {possible,identified:study.identified?possible[0]:null,conflict:!possible.length,
    next:study.next?.choice,guaranteedRemaining:study.next?.worst};
}
export function trialSequence(read,settings={}){
  const record=[],asked=new Set();
  let spent=0;
  for(;;){
    const order=(settings.order??[0,1,2,3]).filter(i=>!asked.has(i));
    const outcome=nextControl(record,{...settings,order,remaining:(settings.remaining??Infinity)-spent});
    if(!outcome.next)return {record,spent,...outcome};
    const {input,cost}=outcome.next;
    const observed=read(input);
    asked.add(input);spent+=cost;
    record.push({input,cost,observed,before:outcome.possible.length,worst:outcome.guaranteedRemaining});
  }
}
