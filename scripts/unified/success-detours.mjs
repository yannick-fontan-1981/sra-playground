import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,digest,evidence} from './harness.mjs';
import {inspect} from './panel.mjs';
import {verify} from './teaching-views.mjs';

const data=evidence+'U213b-';
const tests=['LS19','LS20'];
const concept=t=>t?.modeling?.question?.calculation?.detour;
export function report(trials){
  const forecasts=trials.filter(t=>t.route);
  return {tests:trials.length,projected:forecasts.length,
    supported:trials.filter(t=>t.priorSeen).length,
    source:forecasts.filter(t=>t.basisSeen).length,
    extended:trials.filter(t=>t.prefix.length>1).length,
    returned:forecasts.filter(t=>t.exact).length,
    confirmation:forecasts.filter(t=>t.exact&&t.seen).length,
    restored:forecasts.filter(t=>t.restored).length,
    missing:trials.filter(t=>t.missing).length,
    paid:forecasts.reduce((n,t)=>n+t.returns.length,0)};
}
if(import.meta.main&&process.argv[2]==='--replay'){
  const dir=join(process.argv[3],'native','counted-factoreddetours');
  const rows=[];
  for(const code of tests){
    const raw=read(join(dir,code+'.json.gz'));
    const row=inspect(raw,read(join(dir,'panel.json.gz')).manifest);
    const sample={row,decisions:raw.receipt.unified.decisions};
    const record=await verify(sample,{detour:true});
    rows.push({code,audit:row.audit,hash:row.hash,...record});
    console.log(code,report(record.trials),record.costs);
  }
  save(data+'repairs.json.gz',rows);
}

export function detourEvidence(){
  const panel=read(data+'paired.json.gz'),results=read(data+'paired.json');
  const paid=read(data+'repairs.json.gz');
  assert.equal(results.chain,digest(panel));
  return tests.map(code=>{
    const runs=panel.filter(t=>t.row.code===code);
    const counts=runs.map(t=>{
      assert.equal(t.row.hash,t.proof.hash);
      const tests=t.decisions.map(concept).filter(Boolean);
      return {view:t.row.view,n:tests.length,complete:t.row.won===t.row.levels,
        extended:tests.filter(q=>q.through.length>1).length,
        sources:tests.filter(q=>q.provenance&&q.witness?.proof).length,
        influenced:tests.filter(q=>q.gain!==0).length};
    });
    const source=runs.find(t=>t.row.view==='native'&&t.decisions.some(concept));
    const r=paid.find(t=>t.code===code);
    assert.equal(r.hash,source.row.hash);
    assert.equal(r.audit,source.row.audit);
    assert.deepEqual(r.trials.map(t=>t.i),source.decisions.flatMap((d,i)=>concept(d)?[i]:[]));
    for(const q of r.trials){
      const trial=concept(source.decisions[q.i]),v=trial.witness;
      assert.equal(trial.provenance,q.prior);
      assert.deepEqual(trial.through,q.prefix);
      assert.deepEqual(v?.commands,q.route);
      if(q.route){
        assert.equal(q.returns[0].hash,source.row.steps[q.i].after);
        assert.equal(q.restored,q.i?source.row.steps[q.i-1].after:source.row.opening);
        assert.equal(q.seen,q.found.includes(q.want));
        if(q.exact)assert.deepEqual(q.returns.at(-1).at,v.at);
      }
    }
    return {code,chain:results.chain,replay:digest(r),counts,costs:r.costs,controls:report(r.trials)};
  });
}
