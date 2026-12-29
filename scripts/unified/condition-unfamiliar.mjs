// Independent manufactured conditions. A carrier alone, material
// alone, their counts jointly, time and absence are held apart.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {save,read,evidence,digest} from './harness.mjs';
import {compareQuestions} from './condition-returns.mjs';

const joint={
  both:(a,b)=>a>0&&b>0,
  exclusive:(a,b)=>(a>0)!==(b>0),
  matched:(a,b)=>a>0&&a===b,
  unequal:(a,b)=>a!==b,
  dominant:(a,b)=>a>b,
  solitary:(a,b)=>a===1&&b===0,
  veto:(a,b)=>a>0&&b===0,
  occupiedPair:(a,b,k)=>a>0&&a+b===k
};
const counted={
  enough:(a,b,k)=>2*a+b>=k,
  sumHalf:(a,b,k)=>a+2*b===k,
  repeated:(a,b)=>a+2*b>0&&(a+2*b)%3===0,
  difference:(a,b)=>Math.abs(a-b)>=2
};
const late={arrival:(a,b)=>a>0,filled:(a,b,k)=>a+b===k};
const passive={silent:()=>false};

export const casesByKind={joint,counted,late,passive};
export function* specimens(kind){
  for(const predicate of Object.keys(casesByKind[kind]))for(const subject of ['active','material']){
    for(const lag of kind==='late'?[2]:kind==='passive'?[0]:[0,1])yield {subject,predicate,lag};
  }
}
export function signal(secret,prefix,q,k){
  const {subject,predicate,lag}=secret;
  const run=prefix.concat(q.input),evaluate=joint[predicate]??counted[predicate]??late[predicate]??passive[predicate];
  const check=x=>evaluate(x[subject],x[subject==='material'?'active':'material'],k);
  return q.input.map((_,i)=>{
    const j=prefix.length+i-lag;
    return check(run[Math.max(0,j)])!==check(run[Math.max(0,j-1)]);
  });
}
export function measure(options={}){
  const groups={},signatures=[];
  for(const kind of Object.keys(casesByKind)){
    const set=groups[kind]={},cache=new Map();
    for(const k of [2,3,4,5,6])for(const strategy of ['short','dispute','decision'])
      for(const useBack of [false,true]){
        const selector=options.estimate?'rank':'coverage';
        const design={op:'all',selector,strategy,useBack,limit:k+1};
        const {t,proof}=compareQuestions(k,design,cache,{cases:()=>specimens(kind),judge:signal,...options});
        const key=strategy+(useBack?'/both':'/out');
        const target=set[key]??={};
        for(const [n,v]of Object.entries(t))target[n]=(target[n]??0)+v;
        signatures.push(digest(proof));
      }
  }
  return {scope:'Constructed challenge. Joint predicates, weighted multiplicity, a two-step lag, and a null response. Some responses are observationally equivalent. No game outcomes.',
    groups,proof:digest(signatures)};
}
export function report(result){
  for(const [kind,data]of Object.entries(result.groups)){
    const row=data['decision/both'];
    console.log(kind,row.trials,row.solvable,row.right,row.wrong,row.optimistic,row.skipped,
      data['decision/out'].right,data['short/both'].right,data['dispute/both'].right);
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=measure(),f=evidence+'U387f-unfamiliar.json';
  if(process.argv.includes('--save'))save(f,r);else assert.deepEqual(read(f),r);
  report(r);
}
