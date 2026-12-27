// Isolated decisions, no animations for the solver. Compare to an
// independently initialized component, including every displayed frame.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {trial,physical,summary} from './glyph-compact.mjs';
import {inspect} from './panel.mjs';
import {alternatives} from './glyph-factors.mjs';
import {catalog,lens} from './glyph-alphabets.mjs';
import {evidence,read,save,digest,sum} from './harness.mjs';

const base='counted-factoredexperiment',updated='counted-factoredattribution',inferred='counted-factoredcovariation';
export function design(reference){
  const {alphabets}=reference;
  if(reference.groups){
    assert.equal(digest(alphabets),digest(alternatives()));
    const paired=alphabets.flatMap((alphabet,i)=>alphabet.family==='interior'?[{alphabet,i}]:[]);
    return paired.flatMap(x=>[{...x,policy:inferred,arm:3},{...x,policy:inferred+'withoutvisualfactors',arm:1}]);
  }
  const policy=reference.scores[0].options.separate?updated:base;
  assert(reference.scores.every(t=>!!t.options.separate===(policy===updated)));
  assert.equal(digest(alphabets),digest(catalog()));
  const standard=alphabets.map((alphabet,i)=>({alphabet,i,policy}));
  // Counterpart for every sixth permutation, in each family.
  const control=standard.filter(t=>t.alphabet.index%6===0).map(t=>({...t,policy:policy+'withoutprofilelaw'}));
  return standard.concat(control);
}
export function compare(arm,reference,t){
  const {alphabet:{family,index,flip},policy,i}=arm;
  const v=summary(t,'reversible-signs');
  assert.equal(v.start,0);assert.equal(v.view,'native');assert.equal(v.policy,policy);
  const r=t.packet.receipt;
  assert(r.steps.every(s=>!s.film));
  const trace=(reference.groups?reference.groups[arm.arm]:reference).scores[i];
  const sameFrames=r.steps.length===trace.steps&&trace.entries.every((e,j)=>e.frame===t.record[j].seen);
  const sameRoute=r.steps.map(s=>s.action).join('')===trace.route;
  const checked=trace.entries.filter(e=>e.prediction);
  const sameForecasts=checked.length===v.forecasts&&checked.every((e,j)=>{
    const q=t.proof.forecasts[j];
    return trace.entries[q.at-1]===e&&digest(q.expected)===digest(e.prediction)&&
      digest(q.actual)===digest(e.actual)&&q.matches===e.match;
  });
  const early=[],bindings=[],rivals=[],probes=[];
  for(const [j,d]of r.unified.decisions.entries()){
    const q=d.modeling?.question?.inference;
    if(q?.law!=='viability')continue;
    const obs=d.modelReceipt.inference;
    for(const mark of q.used){
      const a=mark.reading?.analogy;
      if(!a)continue;
      assert([base,updated,inferred,inferred+'withoutvisualfactors'].includes(policy));
      assert.equal(mark.observations,0);
      const check=obs.analysis.readings?.find(t=>t.form===a.form);
      const matches=t.proof.forecasts.find(t=>t.at===j+1)?.matches;
      early.push({at:j+1,form:a.form,outcome:a.outcome,axes:a.readings.map(x=>x.profile?.axis??x.method),
        verified:check?.verified===true&&matches===true});
    }
    if(obs.discrimination){
      const {considered,consistent}=obs.discrimination;
      probes.push({at:j+1,considered,survivors:consistent.length});
    }
    for(const condition of obs.discrimination?.constraints??[]){
      if(condition.extrapolation)rivals.push({at:j+1,...condition.extrapolation});
      if(condition.individual.length<2||condition.individual.some(t=>t.free.length))continue;
      bindings.push({at:j+1,form:condition.form,effect:condition.individual.map(t=>t.offset)});
    }
  }
  return {...v,i,family,index,flip,sameFrames,sameRoute,sameForecasts,early,bindings,rivals,probes};
}
export function results(arms,ref){
  const planned=design(ref);
  const {source,fingerprint,node,code,memoryDigest}=arms[0].packet.receipt;
  assert.equal(arms.length,planned.length);
  const rows=arms.map((t,i)=>{
    for(const [k,v]of Object.entries({source,fingerprint,node,code,memoryDigest}))
      assert.equal(t.packet.receipt[k],v);
    return compare(planned[i],ref,t);
  });
  const summaries=Object.entries(Object.groupBy(rows,t=>t.policy+'/'+t.family)).map(([name,group])=>({
    name,n:group.length,won:group.filter(t=>t.levels===arms[0].packet.receipt.levels).length,
    exact:group.filter(t=>t.sameFrames&&t.sameRoute&&t.sameForecasts).length,
    sameRoute:group.filter(t=>t.sameRoute).length,physical:new Set(group.map(t=>t.physical)).size,
    steps:sum(group,t=>t.steps),changed:sum(group,t=>t.changed),correct:sum(group,t=>t.correct),
    forecasts:sum(group,t=>t.forecasts),predicted:sum(group,t=>t.early.length),
    verified:sum(group,t=>t.early.filter(x=>x.verified).length),
    verifiedParts:sum(group,t=>t.rivals.filter(x=>x.verified===true).length),
    refutedParts:sum(group,t=>t.rivals.filter(x=>x.verified===false).length),
    bindings:group.flatMap(t=>t.bindings.map(v=>v.effect.join('/'))).sort()
  }));
  return {source,fingerprint,node,code,memoryDigest,reference:digest(ref),trialDigest:digest(arms),
    rows,summaries,steps:sum(rows,t=>t.steps),cpuUs:sum(rows,t=>t.cpuUs)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,dir,code,from='0',stride='1',version='U185']=process.argv.slice(2);
  assert(['U185','U186','U187'].includes(version));
  const study=evidence+version+(version==='U187'?'a-parts':'a-variations')+'.json.gz';
  const archive=evidence+version+'b-trials.json.gz',out=evidence+version+'b-observations.json.gz';
  assert(['--run','--pack','--check','--replay'].includes(mode));
  const ref=read(study),spec=design(ref);
  const path=i=>join(dir,'run-'+i+'.json.gz');
  if(mode==='--run'){
    assert(Number.isSafeInteger(+from)&&+from>=0&&Number.isSafeInteger(+stride)&&+stride>0);
    for(let i=+from;i<spec.length;i+=+stride){
      const {alphabet,policy}=spec[i];
      const t=await trial(code,policy,0,'native',lens(alphabet));
      const r=compare(spec[i],ref,t);
      save(path(i),t);
      console.log(i,r.family,r.index,r.levels,r.steps,r.forecasts,r.correct,r.sameRoute,r.sameForecasts);
    }
  }else{
    const arms=mode==='--pack'?spec.map((_,i)=>read(path(i))):read(archive);
    const r=results(arms,ref);
    if(mode==='--pack'){save(archive,arms);save(out,r)}
    else{
      assert.equal(digest(r),digest(read(out)));
      if(mode==='--replay')for(const [i,t]of arms.entries()){
        const {record,proof,start,packet}=t;
        const expected=await physical(inspect(packet),record,start,packet.receipt.unified.decisions,lens(spec[i].alphabet));
        assert.deepEqual(expected,proof);
      }
    }
    console.table(r.summaries.map(({bindings,...t})=>({...t,bindings:bindings.length})));
  }
}
