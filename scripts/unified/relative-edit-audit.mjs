// All forecasts are frozen before the next image is decoded.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,save,digest} from './harness.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {decode,inspect} from './distill-records.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {RelativeEdits,editCounts} from '../../src/gsa/factors/relative-edits.mjs';

export const arms={
  fixed:{shift:false,turn:false,rename:false},translated:{turn:false,rename:false},
  turned:{rename:false},bound:{turn:false},joint:{}
};
export function study(cases){
  const totals=Object.fromEntries(Object.keys(arms).map(k=>[k,editCounts()]));
  const paired=Object.fromEntries(Object.keys(arms).map(k=>[k,{both:0,added:0,lost:0,missed:0}]));
  const traces=[];
  const view=t=>scan(decode(t.frame,t.w));
  for(const {trace,source,audit}of cases){
    inspect(source,trace);traces.push(trace.proof);
    const pilots=Object.fromEntries(Object.entries(arms).map(([k,value])=>[k,new RelativeEdits(value)]));
    let previous;
    for(const [i,t]of trace.events.entries()){
      if(typeof t.d==='string'){
        previous=undefined;for(const p of Object.values(pilots))p.boundary();
        continue;
      }
      const s=previous??view(t),command={d:t.d,p:t.xy};
      const trials=Object.entries(pilots).map(([k,p])=>({k,p,q:p.predict(s,command)}));
      const next=trace.events[i+1];
      const n=!t.credit&&next&&audit.rows[i].after.state!=='GAME_OVER'?view(next):undefined;
      const outcomes=Object.fromEntries(trials.map(({k,p,q})=>[k,p.update(s,n,command,t.credit,q)]));
      if(n)for(const [k,val]of Object.entries(outcomes))
        paired[k][val?outcomes.fixed?'both':'added':outcomes.fixed?'lost':'missed']++;
      previous=n;
    }
    for(const [k,p]of Object.entries(pilots))for(const [stat,v]of Object.entries(p.counts))totals[k][stat]+=v;
  }
  const interaction=totals.joint.precise-totals.bound.precise-totals.turned.precise+totals.translated.precise;
  return {scope:'Admitted successes only. Each prediction precedes the corresponding event. No decision changed.',
    input:digest(traces),totals,paired,interaction};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const data=study(approved()),file=evidence+'U366b-supports.json';
  for(const [k,v]of Object.entries(data.totals))console.log(k,v.visible,v.precise,v.partial,v.wrong,
    v.transferredMeasured,v.transferredHits,v.allChanges,JSON.stringify(data.paired[k]));
  console.log('interaction',data.interaction);
  if(process.argv.includes('--save'))save(file,data);
  else assert.deepEqual(read(file),data);
}
