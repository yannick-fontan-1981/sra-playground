// Causal controls on the same build. Link every prediction to its
// public fork, including the boundary where the stable view has changed.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence,sum} from './harness.mjs';
import {verifyReplay} from './transfer-score.mjs';

const file=evidence+'U179g-comparisons.json';
export function evaluate(bundle,graph,forecast){
  assert.equal(forecast.source,digest(graph));
  const {arms}=bundle;
  const {source,fingerprint,node}=arms[0].manifest;
  const recipients=arms[0].rows.map(t=>t.code);
  assert.equal(recipients.length,2);
  assert.equal(arms[0].rows[0].opening,graph.rows[0].before);
  const index=new Map(graph.rows.map((r,i)=>[[r.before,r.action,r.after].join(),i]));
  const rows=[];
  for(const arm of arms){
    const {policy}=arm.manifest;
    assert.deepEqual(arm.manifest,{source,fingerprint,node,view:'native',policy});
    verifyReplay(arm,[recipients],'native');
    for(const [k,r]of arm.rows.entries()){
      const prior=arms[0].rows[k];
      for(const key of ['code','levels','seed','opening','memoryDigest'])assert.equal(r[key],prior[key]);
      assert.equal(r.intents.length,r.steps.length);
      const equal=prior.physical===r.physical;
      const readings=[],responses=[];
      let stable=0,isolated=0,matches=0;
      for(const [i,t]of r.intents.entries()){
        const f=t.inference;
        const s=r.steps[i];
        if(t.activation){
          assert.equal(t.activation.d,t.frame?.command?.action_ref?
            Number(t.frame.command.action_ref.replace('ACTION','')):s.action);
          assert(t.activation.witnesses.length>0);
          responses.push(i+1);
        }
        if(f?.law!=='viability')continue;
        const result=t.response??{};
        if(result.analysis?.paired)stable++;
        isolated+=result.analysis?.isolated.length??0;
        if(!f.projection)continue;
        if(result.matched)matches++;
        assert.notEqual(result.matched,false);
        const before=i?r.steps[i-1].after:r.opening;
        const key=index.get([before,s.action,s.after].join());
        const observed=key==null?undefined:forecast.records[key].actual;
        if(observed)assert.deepEqual(f.projection,observed);
        if(k===0&&equal)assert(observed);
        readings.push({at:i+1,fork:key,checked:!!observed,online:result.matched});
      }
      rows.push({policy,code:r.code,won:r.won,completed:r.finished,steps:r.steps.length,
        cpuUs:r.cpuUs,equal,stable,isolated,matches,readings,responses});
    }
  }
  const [a,b]=recipients;
  function paired(code,condition){
    const remove=s=>s?'without'+s:'';
    const order=['lexicon'+condition,condition,'lexicon',''].map(s=>'counted-factoredlexicon'+remove(s));
    const controls=order.map(p=>rows.find(r=>r.code===code&&r.policy===p));
    function measure(fn){
      const values=controls.map(fn);
      return {values,interaction:values[3]-values[2]-values[1]+values[0]};
    }
    return {code,condition,order,levels:measure(t=>t.won),games:measure(t=>+t.completed),steps:measure(t=>t.steps)};
  }
  return {source,fingerprint,node,results:digest(bundle),observations:forecast.source,steps:sum(rows,t=>t.steps),
    tests:[paired(a,'glyphfilm'),paired(b,'prefixmemory')],rows};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const mode=process.argv[2];
  assert(['--write','--check'].includes(mode));
  const t=evaluate(read(evidence+'U179g-results.json.gz'),read(evidence+'U179-forks.json.gz'),
    read(evidence+'U179-predictions.json.gz'));
  if(mode==='--check')assert.equal(digest(t),digest(read(file)));
  else save(file,t);
  for(const r of t.rows)console.log(r.code,r.policy,r.won,r.steps,r.readings.length,r.matches,r.responses.length);
}
