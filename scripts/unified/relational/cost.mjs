// Timings are observational. Correctness and resource bounds are checked
// separately. Same alternation over all three public table shapes.
import assert from 'node:assert/strict';
import {profile,table,firstInput,secondInput,run,exhaustive} from './comparison.mjs';
import {read,save} from '../harness.mjs';
const inputs=[firstInput(),secondInput(),table([[1,1,1],[1,1,1],[1,1,1]],[0,1,1],[2,2,5])];
const cost='docs/unified/evidence/U861b-cost.json.gz';
function measure(call){
  const cpu=process.cpuUsage(),time=performance.now();
  const value=call(),ms=performance.now()-time,{user,system}=process.cpuUsage(cpu);
  return {value,ms,cpu:user+system};
}
const stats=l=>{
  const a=l.map(t=>t.ms).sort((a,b)=>a-b),total=l.reduce((n,t)=>n+t.cpu,0);
  const q=p=>a[Math.ceil(a.length*p)-1];
  return {n:l.length,medianMs:q(.5),p95Ms:q(.95),peakMs:q(1),CPUus:total};
};
if(process.argv.includes('--write')){
  const start=process.memoryUsage(),setup=measure(profile),index=setup.value;
  const boot=measure(()=>run(index,inputs[0]));
  const after=process.memoryUsage();
  const methods={indexed:p=>run(index,p).report.value,limited:p=>run(index,p,{withdraw:[
    'reasoning.analogy.agreement','mobilization.relevance.partition']}).report.value,
    independent:exhaustive,withheld:p=>run(index,p,{noLinks:true}).report.value};
  const list=Object.keys(methods),calls=Object.fromEntries(list.map(k=>[k,[]]));
  for(let i=-12;i<300;i++){
    const input=inputs[(i+12)%inputs.length],answer=exhaustive(input);
    for(let j=0;j<list.length;j++){
      const k=list[(i+12+j)%list.length];
      const {value,...timing}=measure(()=>methods[k](input));
      assert.deepEqual(value,k==='withheld'?undefined:answer);
      if(i>=0)calls[k].push(timing);
    }
  }
  save(cost,{node:process.version,setupMs:setup.ms,coldMs:boot.ms,calls,start,after,
    peakKiB:process.resourceUsage().maxRSS});
}
const {calls,node,setupMs,coldMs,peakKiB}=read(cost);
for(const v of Object.values(calls))assert(v.length===300&&v.every(t=>t.ms>=0&&t.cpu>=0));
console.log({node,setupMs,coldMs,peakKiB},Object.fromEntries(Object.entries(calls).map(([k,v])=>[k,stats(v)])));
