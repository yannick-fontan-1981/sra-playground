// Stable screens only. Count a subpart inference only when the sign has
// no fitted activation, its three witnesses predate it, and its consequence
// can be checked against a new observation, including actual retention.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {trial,physical,summary} from './glyph-compact.mjs';
import {inspect} from './panel.mjs';
import {projections} from '../hid/strategy-views.mjs';
import {evidence,read,save,digest,sum} from './harness.mjs';

const base='counted-factoredmorphology';
export const design=[null,0].flatMap(start=>[
  ...['withoutprofilelaw','withoutprofileagreement','withoutwholeglyph',''].map(rest=>
    ({start,policy:base+rest,view:'native'})),
  ...projections.map(view=>({start,policy:base,view}))]);
export function contributed(t){
  const v=summary(t);
  const r=t.packet.receipt;
  assert(r.steps.every(s=>!s.film));
  const hypotheses=[];
  for(const [i,d]of r.unified.decisions.entries()){
    const q=d.modeling?.question?.inference;
    if(q?.law!=='viability')continue;
    const result=d.modelReceipt?.inference;
    for(const x of q.used){
      const a=x.reading?.analogy;
      if(!a)continue;
      assert(a.conjecture);
      assert.equal(a.form,x.form);
      assert.equal(x.observations,0);
      assert.deepEqual(x.effect,a.outcome.effect);
      assert.equal(x.retained,a.outcome.kept);
      for(const candidate of a.readings){
        assert.equal(candidate.witnesses.length,3);
        const names=new Set();
        for(const {form,source}of candidate.witnesses){
          assert.notEqual(form,a.form);
          assert(source.installed.turn<=i&&source.installed.turn>0);
          for(const evidence of source.evidence.flat())assert(evidence.turn<=i&&evidence.turn>0);
          names.add(form);
        }
        assert.equal(names.size,3);
      }
      const verdict=result?.analysis?.readings?.find(w=>w.form===a.form);
      const replay=t.proof.forecasts.find(f=>f.at===i+1);
      if(verdict)assert.deepEqual(verdict.predicted,a.outcome);
      hypotheses.push({at:i+1,form:x.form,roles:x.roles,outcome:a.outcome,
        readings:a.readings,judged:verdict?.verified,projected:q.projection,actual:replay?.actual,
        matched:replay?.matches,winning:q.winning,suspended:result?.suspended?.includes(x.form)??false});
    }
  }
  return {...v,hypotheses};
}

export function report(arms){
  const {source,fingerprint,node,code,memoryDigest}=arms[0].packet.receipt;
  assert.equal(arms.length,design.length);
  const rows=arms.map((t,i)=>{
    const {start,policy,view}=design[i];
    for(const [k,v]of Object.entries({policy,view,source,fingerprint,node,code,memoryDigest}))
      assert.equal(t.packet.receipt[k],v);
    assert.equal(t.start,start);
    const row=contributed(t);
    if(policy!==base)assert.equal(row.hypotheses.length,0);
    return row;
  });
  const effects=[null,0].map(start=>{
    const group=rows.filter(t=>t.start===start);
    const full=group.filter(t=>t.policy===base),proposals=full.flatMap(t=>t.hypotheses);
    const controls=group.filter(t=>t.view==='native');
    const target=full.find(t=>t.view==='native');
    return {start,runs:full.length,won:full.filter(t=>t.levels===arms[0].packet.receipt.levels).length,
      gestures:sum(full,t=>t.steps),forecasts:sum(full,t=>t.forecasts),correct:sum(full,t=>t.correct),
      predictions:proposals.length,confirmed:proposals.filter(t=>t.judged&&t.matched).length,
      refuted:proposals.filter(t=>t.judged===false||t.matched===false).length,
      native:controls.map(t=>({policy:t.policy,steps:t.steps,levels:t.levels,match:t.physical===target.physical,
        forecasts:t.forecasts,correct:t.correct,guesses:t.hypotheses.length}))};
  });
  return {source,fingerprint,node,code,memoryDigest,digest:digest(arms),effects,rows,
    steps:sum(rows,t=>t.steps),cpuUs:sum(rows,t=>t.cpuUs)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,dir,code,from='0',stride='1']=process.argv.slice(2);
  assert(['--run','--pack','--check','--replay'].includes(mode));
  const archive=evidence+'U183c-trials.json.gz',out=evidence+'U183c-observations.json.gz';
  const path=i=>join(dir,'run-'+i+'.json.gz');
  if(mode==='--run'){
    assert(Number.isSafeInteger(+from)&&+from>=0&&Number.isSafeInteger(+stride)&&+stride>0);
    for(let i=+from;i<design.length;i+=+stride){
      const {start,policy,view}=design[i];
      const t=await trial(code,policy,start,view);
      const r=contributed(t);
      save(path(i),t);
      console.log(i,r.policy,r.view,start,r.levels,r.steps,r.forecasts,r.correct,r.hypotheses.length,
        r.hypotheses.filter(t=>t.judged&&t.matched).length);
    }
  }else{
    const arms=mode==='--pack'?design.map((_,i)=>read(path(i))):read(archive);
    const value=report(arms);
    if(mode==='--pack'){save(archive,arms);save(out,value)}
    else{
      assert.equal(digest(value),digest(read(out)));
      if(mode==='--replay')for(const t of arms){
        const {record,proof,start,packet}=t;
        assert.deepEqual(await physical(inspect(packet),record,start,packet.receipt.unified.decisions),proof);
      }
    }
    console.log(value.effects,value.steps,value.cpuUs);
  }
}
