// Two answers may look the same and admit different continuations.
// Refine the partition until it is stable under all supplied operations.
// Missing successor information never gives a certificate of sameness.
// Values and operations are finite keys; a reported denial is a state
// with its own observation, not an omitted transition.
import {encoded,intern,indices} from './collections.mjs';

function classify(values){
  const keys=new Map();
  return values.map(x=>intern(keys,x));
}
export function distinctions({states,inputs,step,read,key=encoded,limit=1000000}){
  const index=new Map(states.map((s,i)=>[s,i]));
  if(!states.length||index.size!==states.length||!Number.isSafeInteger(limit)||limit<1)
    throw Error('Invalid finite domain');
  let work=0;
  const visible=states.map(s=>read(s));
  if(visible.some(v=>v==null))return {status:'unknown',rounds:[],work};
  const rounds=[classify(visible.map(v=>key(v)))],next=[];
  for(const s of states){
    const row=[];
    for(const a of inputs){
      if(work>=limit)return {status:'budget',rounds,work};
      work++;
      const target=step(s,a);
      if(target==null)return {status:'unknown',rounds,work};
      if(!index.has(target))throw Error('Successor outside the declared domain');
      row.push(index.get(target));
    }
    next.push(row);
  }
  for(;;){
    const now=rounds.at(-1),signatures=[];
    for(const [i,row] of next.entries()){
      if(work+row.length>limit)return {status:'budget',rounds,work};
      work+=row.length;
      signatures.push(encoded([now[i],...row.map(k=>now[k])]));
    }
    const classes=classify(signatures);
    if(classes.every((c,i)=>c===now[i]))break;
    rounds.push(classes);
  }
  return {status:'stable',rounds,work,next,inputs};
}
// Recover a shortest distinguishing continuation without a fresh search.
// No observable difference at a given depth is not a permanent identity.
export function distinction(proof,i,j){
  if(!proof.rounds.length)return {status:'open'};
  if(![i,j].every(x=>Number.isSafeInteger(x)&&x>=0&&x<proof.rounds[0].length))
    throw Error('Unknown hypothesis');
  const depth=proof.rounds.findIndex(row=>row[i]!==row[j]);
  if(depth<0)return {status:proof.status==='stable'?'equivalent':'open'};
  if(proof.status!=='stable'&&depth)return {status:'different',depth};
  const inputs=[];
  for(let n=depth;n>0;n--){
    const labels=proof.rounds[n-1],a=proof.next[i],b=proof.next[j];
    const k=a.findIndex((x,u)=>labels[x]!==labels[b[u]]);
    if(k<0)throw Error('Inconsistent certificate');
    inputs.push(proof.inputs[k]);i=a[k];j=b[k];
  }
  return {status:'different',depth,inputs};
}
// A discriminating preparation can itself depend on other conditions.
// Enumerate minimal *sets* of changes relative to a given context. Keep
// longer incomparable alternatives. An open context is never rejected.
export function contextsForContrast(pairs,base,width,{key=encoded,limit=65536}={}){
  if(!Number.isSafeInteger(width)||width<0||width>30||
     !Number.isSafeInteger(base)||base<0||base>=2**width||
     !Number.isSafeInteger(limit)||limit<1)throw Error('Invalid context space');
  const count=2**width;
  if(count>limit)return {status:'budget'};
  if(pairs.length!==count)throw Error('Incomplete context index');
  const open=[],possible=[];
  for(const [id,pair] of pairs.entries()){
    if(!pair||pair.length!==2||pair[0]==null||pair[1]==null){open.push(id);continue}
    if(key(pair[0])===key(pair[1]))continue;
    const changed=indices(width).filter(i=>(id^base)&(1<<i));
    possible.push({id,changed});
  }
  const minimal=[];
  for(const t of possible.sort((a,b)=>a.changed.length-b.changed.length)){
    if(!minimal.some(u=>u.changed.every(x=>t.changed.includes(x))))minimal.push(t);
  }
  return {status:open.length?'open':'complete',open,minimal,possible:possible.length};
}
