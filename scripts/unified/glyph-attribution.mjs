// Separate a repaired prediction, a change of deciding reasoner,
// a change of physical action and an additional solved level.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,save,digest,sum} from './harness.mjs';
import {results} from './glyph-permutations.mjs';

function evaluate(tag){
  const trials=read(evidence+tag+'b-trials.json.gz');
  const ref=read(evidence+tag+'a-variations.json.gz');
  const scores=results(trials,ref);
  assert.equal(digest(scores),digest(read(evidence+tag+'b-observations.json.gz')));
  return {trials,scores,ref};
}
const channel=d=>d.modeling?.question?.inference?.law??d.strategy;
export function contrast(){
  const a=evaluate('U185'),b=evaluate('U186');
  assert.equal(digest(a.ref.alphabets),digest(b.ref.alphabets));
  for(const k of ['source','node','code','memoryDigest','fingerprint'])assert.equal(a.scores[k],b.scores[k]);
  const rows=a.trials.map((x,i)=>{
    const y=b.trials[i],v=a.scores.rows[i],w=b.scores.rows[i];
    for(const k of ['i','family','index','flip'])assert.equal(v[k],w[k]);
    const ra=x.packet.receipt,rb=y.packet.receipt;
    const control=v.policy.endsWith('withoutprofilelaw');
    assert.equal(w.policy.endsWith('withoutprofilelaw'),control);
    const same=v.physical===w.physical;
    if(same)assert.deepEqual(x.record,y.record);
    const decisions=[];
    for(let j=0;j<Math.min(ra.steps.length,rb.steps.length);j++){
      if(x.record[j].seen!==y.record[j].seen)break;
      const old=channel(ra.unified.decisions[j]),now=channel(rb.unified.decisions[j]);
      const first=x.proof.forecasts.find(t=>t.at===j+1),last=y.proof.forecasts.find(t=>t.at===j+1);
      const probe=w.probes.find(t=>t.at===j+1);
      const different=ra.steps[j].action!==rb.steps[j].action;
      if(old!==now||different||first?.matches!==last?.matches||
          probe&&!v.probes.some(t=>t.at===probe.at))
        decisions.push({at:j+1,old,now,different,previous:first?.matches??null,current:last?.matches??null,probe});
      if(different)break;
    }
    return {i:v.i,family:v.family,index:v.index,control,same,levels:w.levels-v.levels,
      gestures:w.steps-v.steps,decisions,priorExact:v.sameRoute&&v.sameFrames&&v.sameForecasts,
      newExact:w.sameRoute&&w.sameFrames&&w.sameForecasts};
  });
  const summary=[false,true].map(control=>{
    const selected=rows.filter(t=>t.control===control);
    const d=selected.flatMap(t=>t.decisions);
    return {control,arms:selected.length,same:selected.filter(t=>t.same).length,
      levels:sum(selected,t=>t.levels),gestures:sum(selected,t=>t.gestures),regressions:selected.filter(t=>t.levels<0).length,
      priorExact:selected.filter(t=>t.priorExact).length,newExact:selected.filter(t=>t.newExact).length,
      changedReason:d.filter(t=>t.old!==t.now).length,
      falseToTest:d.filter(t=>t.previous===false&&t.current===null&&t.probe).length,
      trueToTest:d.filter(t=>t.previous===true&&t.current===null&&t.probe).length};
  });
  return {inputs:[a.scores.trialDigest,b.scores.trialDigest],summary,rows};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode]=process.argv.slice(2);
  assert(['--write','--check'].includes(mode));
  const r=contrast(),file=evidence+'U186b-comparison.json';
  if(mode==='--write')save(file,r);
  else assert.equal(digest(r),digest(read(file)));
  console.log(r.summary);
}
