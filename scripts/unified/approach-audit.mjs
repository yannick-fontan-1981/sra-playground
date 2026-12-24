// Recalculate the matched decision after the last common return. No
// decision from the inspected history is ever passed into another play.
import assert from 'node:assert/strict';
import { compare,casesFor } from './contrasts.mjs';
import { evidence,digest,read,save,sum } from './harness.mjs';

const label='U58e-controls',prefix=evidence+label;
const views=['native','combined'];
const arms=['recording','relativewalk','relativepose','relativeapproach'].map(p=>'filtered-'+p);
const cases=views.flatMap(v=>casesFor(['SS06'],arms,v));
const tests=views.map(v=>['SS06',v,arms]);
const audit=r=>{
  const routes=[];
  let prev;
  for(const [i,d]of r.unified.decisions.entries()){
    const e=d.exchange.inference;
    if(!e){prev=undefined;continue;}
    const key=digest(e);
    if(prev!==key){
      const {method,tests,basis,request,prefix}=e;
      routes.push({step:i+1,level:r.steps[i].level,method,tests,basis,request,prefix});
      prev=key;
    }
  }
  return {routes};
};
await compare(label,cases,arms.at(-1),tests,audit,{allTraces:true});
const report=read(prefix+'.json'),packets=read(prefix+'.json.gz');
const comparisons=report.comparisons;
assert(packets.every(r=>r.receipt.source===report.source));
const armsByView=views.map(view=>comparisons.filter(r=>r.view===view));
const records=packets.filter(p=>p.receipt.view==='combined').map(p=>p.receipt);
const [left,right]=records;
const index=left.steps.findIndex((t,i)=>digest(t)!==digest(right.steps[i]));
assert(index>0);
const decisions=records.map(q=>{
  const original=q.unified.decisions[index];
  const {source,command,inference:e}=original.exchange;
  assert.equal(source,original.source);
  const dates=[];
  for(const d of q.unified.decisions.slice(index)){
    if(!d.exchange.inference||digest(d.exchange.inference)!==digest(e))break;
    dates.push(d.outcome);
  }
  const {method,tests,basis,request,prefix}=e;
  return {policy:q.policy,source,command,method,tests,basis,request,prefix,
    duration:dates.length,verdict:dates.at(-1)};
});
assert.equal(new Set(decisions.map(x=>x.source)).size,1);
const [a,b]=armsByView;
const paths=comparisons.map(x=>comparisons.findIndex(y=>x.physical===y.physical));
const replay=read(prefix+'-replay.json.gz');
const out={source:report.source,paths,decision:index+1,level:left.steps[index].level,decisions,
  unchangedNative:a.every(x=>x.physical===a[0].physical),
  recovery:b.map(x=>x.physical===a[0].physical),
  ms:sum(comparisons,r=>r.ms),cpuMs:Math.round(sum(comparisons,r=>r.cpuMs)),
  distinct:replay.distinct,replayed:replay.executed,steps:replay.steps};
const path=prefix+'-decision.json';
if(process.argv[2]&&process.argv[2]!=='--replay')save(path,out);
assert.deepEqual(read(path),JSON.parse(JSON.stringify(out)));
const {decisions:detail,...compact}=out;
console.log(compact);
