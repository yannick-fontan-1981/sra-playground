// Only previously admitted teaching runs. Reconstruct changes of
// destination, repeated commitments and immediately adjacent attempts.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {digest,read,save} from './harness.mjs';
import {successes} from './admitted-games.mjs';

export function inspectAgenda(r){
  assert(successes.includes(r.code));
  const questions=r.unified.decisions.map(t=>t.modeling?.question?.receiver);
  const repeated=new Set(),summary={decisions:0,duplicates:0,approaches:0,lastApproaches:0,retained:0,
    redirected:0,interrupted:0,switchedNear:0,contacts:0,credits:0};
  let level;
  for(const [i,t] of questions.entries()){
    if(!t)continue;
    const step=r.steps[i],next=questions[i+1];
    if(level!==step.level){repeated.clear();level=step.level}
    const f=i?r.steps[i-1].after:r.opening;
    const id=JSON.stringify([f,t.arrival,t.projected,step.action,step.point]);
    if(repeated.has(id))summary.duplicates++;
    repeated.add(id);summary.decisions++;
    if(t.projected===1)summary.contacts++;
    else{
      summary.approaches++;
      if(t.projected===2)summary.lastApproaches++;
      if(i+1<questions.length&&step.level===r.steps[i+1].level){
        if(next?.arrival===t.arrival)summary.retained++;
        else{
          summary[next?'redirected':'interrupted']++;
          summary.switchedNear+=+(t.projected===2);
        }
      }
    }
    summary.credits+=+(r.unified.decisions[i].outcome==='credit');
  }
  return summary;
}
export function diagnose(root){
  const panel=read(join(root,'panel.json.gz')),checked=read(join(root,'checked.json.gz')),rows=[],totals={};
  assert(panel.rows.every(row=>successes.includes(row.code)));
  assert.equal(checked.executed,panel.summary.gestures);
  for(const row of panel.rows){
    const {receipt:r,sha256}=read(join(root,row.code+'.json.gz'));
    assert.equal(sha256,digest(r));assert.equal(r.code,row.code);
    assert(checked.runs.some(t=>t.code===r.code&&t.hash===row.hash&&t.count===r.steps.length));
    const stats=inspectAgenda(r),effects=r.unified.knowledge.factored.functionContacts;
    assert.equal(stats.decisions,effects.issued);
    for(const [key,n]of Object.entries(stats))totals[key]=(totals[key]??0)+n;
    rows.push({code:r.code,proof:sha256,stats,effects});
  }
  return {scope:'Admitted development teachers only. Repeated public frame, destination, planned distance, action and point within an episode. Recurrences do not establish equality of latent state. An omitted proposal can still be executed independently by another skill.',rows,totals};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const result=diagnose(process.argv[2]);save(process.argv[3],result);console.log(result.totals);
}
