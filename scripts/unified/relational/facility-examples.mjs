// Examiner only. The four combinations of two Boolean facts give
// sixteen possible consumption laws. Nothing here enters the reader.
import {population} from './measurement-series.mjs';
import {contexts,first,observe} from './lease-controls.mjs';
import {quality,expected} from './service-workshop.mjs';
import {rules} from './prior-receipts.mjs';

export const laws=Array.from({length:16},(_,i)=>i);
export const nominal=12;
export function apparatus(bench,rule){
  const links=Array.from({length:bench.width},(_,i)=>i);
  const readers=bench.readers.map(d=>({...d,consumes:links.filter(i=>
    (rule&(1<<(2*Number(d.consumes.includes(i))+Number(d.requires===i))))!==0)}));
  return {...bench,readers};
}

const root=contexts().slice(0,16).map(t=>t.bench);
export function samples(){
  // No assigned instrument. Cover exposure, absence and competing claims.
  const rows=[0,15,1,14,6,9,3,12];
  return rows.map((v,i)=>({bench:root[v],task:i}));
}
export function failures(){
  return contexts().filter(c=>c.kind==='mismatch');
}
export function applications(){
  const tails=contexts().slice(0,64).filter((b,j)=>j>=16);
  const changed=[];
  for(const [j,{bench:c}]of tails.entries()){
    // Reassign an instrument's local index and add a differently
    // placed alternative. Give no hint which one to use.
    const n=j%2,d=c.readers[n];
    const a={...d,requires:2,consumes:[(n+1)%2,2]};
    const readers=[a,...c.readers.slice().reverse()];
    changed.push({kind:'alternative',bench:{width:3,readers,temporary:c.temporary}});
  }
  return [...tails,...changed];
}
export function cohort(){
  const tasks=population();
  return tasks.map(task=>({task,truth:expected(task.next.sample,task.next.origins,
    rules('allocate')[task.current.a],rules('maintain')[task.current.b])}));
}
export function opening(job,bench){return first(job.task,bench,{})}
export function receive(job,actual,live,proposal){
  return observe(job.task,actual,live,proposal);
}
export function verdict(job,result){return quality(result,job.truth)}
