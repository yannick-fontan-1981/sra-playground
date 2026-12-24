// Test the earlier decision deferral independently from the shared frame.
import assert from 'node:assert/strict';
import { read, save, evidence, selected, digest, check } from './harness.mjs';
import { inspect, pathFor } from './panel.mjs';
const [source,metered]=process.argv.slice(2);
const root=evidence+'U16-controls.json.gz';
const prior=read(evidence+'U05-runs.json.gz').rows.filter(r=>r.policy==='defer');
const ordinary=read(evidence+'U17-active-runs.json.gz').rows;
const probe=['REWI','CAVA','PORT'];
if(source&&metered) {
  const fresh=(p,k,mode,view)=>{
    const raw=read(pathFor(p,mode,view,k));
    const {cpu,peakKiB,...info}=raw.receipt.unified;
    return {...inspect(raw),...info};
  };
  const deferred=prior.map(r=>fresh(source,r.code,'defer',r.view));
  const counted=probe.map(c=>fresh(metered,c,'counted-ranked','native'));
  save(root,{deferred,counted});
}
const {deferred,counted}=read(root);
assert.equal(deferred.length,2*selected.probe.length);
assert.equal(counted.length,probe.length);
for(const r of [...deferred,...counted]){
  check(r);
  assert.equal(r.audit,digest(r.decisions));
  const prev=prior.find(x=>r.policy===x.policy&&x.code===r.code&&x.view===r.view) ??
    ordinary.find(x=>r.policy==='counted-ranked'&&x.code===r.code&&x.view===r.view);
  assert(prev);
  for(const k of ['hash','opening','revisions','simulations','cost','methods','feedback'])
    assert.deepEqual(r[k],prev[k],r.code+' '+k);
  if(r.policy==='counted-ranked'){
    assert.deepEqual(r.audit,prev.audit);
    assert.deepEqual(r.decisions,prev.decisions);
    assert(r.algebra);
  }
}
const delays=ordinary.flatMap(r=>r.decisions.filter(x=>x.exchange.arbitration?.deferred)
  .map(d=>[r.code,d.ticket,d.exchange.arbitration.previous.series,d.strategy]));
assert.equal(delays.length,1);
assert.equal(delays[0][2],10);
assert(counted.some(r=>Object.keys(r.algebra).length>0));
assert(counted.some(r=>Object.keys(r.algebra).length===0));
console.log('Exact historical deferrals',deferred.length,'neutral counters',counted.length,delays);
