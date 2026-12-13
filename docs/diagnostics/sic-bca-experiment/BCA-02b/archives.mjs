// Prediction stage only. Deduplicate public histories after independent runs.
import {replay} from './flux.mjs';
import {id} from './indices.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const report={files:[],histories:{}};
const detail=({trial,decision})=>!trial?null:{
  kind:trial.kind,source:trial.source,control:trial.control,
  gains:trial.alternatives.map(a=>[a.control,a.gain]),proposed:!!decision
};
function compress(journal) {
  const grids={},events=[];
  for(const [index,{plans,predictions,outcomes}] of journal.entries()) {
    const [plan,noGain,noRetention,noMatch]=plans;
    const [p]=predictions, [o]=outcomes;
    for(const x of predictions) assert.deepEqual(x,p);
    for(const x of outcomes) assert.equal(x.after,o.after);
    assert.deepEqual(noRetention.facts,[]);
    assert.deepEqual(noMatch.facts,plan.facts);
    assert.equal(noMatch.support,null);
    const refs=facts=>facts.map(f=>{
      const i=journal.slice(0,index+1).findIndex(j=>j.outcomes[0].write==='new' &&
        j.outcomes[0].after===f.returned && j.predictions[0].prior===f.prior &&
        String(j.predictions[0].xy)===String(f.command) && j.predictions[0].link.source===f.source);
      assert.ok(i>=0 && i<=index);
      return i+1;
    });
    assert.ok(refs(plan.facts).every(a=>a<index+1));
    grids[plan.frame]={board:plan.board,bank:plan.bank};
    events.push({n:index+1,view:plan.frame,compared:plan.compare,known:refs(plan.facts),support:plan.support??undefined,
      full:detail(plan),withoutGain:detail(noGain),withoutRetention:detail(noRetention),withoutValue:detail(noMatch),
      command:p.xy,prediction:p.link,link:o.link,measurement:o.measurement,
      evidence:o.evidence,after:o.after,write:o.write,saved:refs(o.facts)});
  }
  return {grids,events};
}
for(const name of ['A-all','B-all','A-without-value','B-without-value']) {
  const path=new URL('../BCA-02/recus/'+name+'.jsonl.gz',import.meta.url);
  const journal=await replay(path);
  const compressed=compress(journal);
  const hash=id(compressed);
  if(hash in report.histories) assert.deepEqual(report.histories[hash],compressed);
  report.histories[hash]=compressed;
  report.files.push({name,history:hash});
}
assert.equal(Object.keys(report.histories).length,2);
const result=JSON.stringify(report)+'\n';
if(process.argv.includes('--check')) assert.equal(result===readFileSync(new URL('archives.json',import.meta.url),'utf8'),true);
else process.stdout.write(result);
