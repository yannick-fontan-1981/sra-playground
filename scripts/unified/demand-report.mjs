// Post-run analysis of the two disclosed diagnostics only. The frame is
// captured where the proposal was made. No label or record returns to play.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {read,save,digest} from './harness.mjs';

export function examine(root,policy,code){
  assert(['M0R0','DC22'].includes(code));
  const dir=join(root,'native',policy);
  const {receipt:r,sha256}=read(join(dir,code+'.json.gz'));
  assert.equal(digest(r),sha256);
  const checked=read(join(dir,'checked.json.gz'));
  const run=checked.runs.find(t=>t.code===code&&t.policy===policy);
  assert.equal(run.count,r.steps.length);
  assert.equal(run.hash,read(join(dir,'panel.json.gz')).rows.find(t=>t.code===code).hash);
  assert.equal(checked.executed,checked.steps);
  const {decisions,knowledge,decisionUs}=r.unified;
  assert.equal(decisions.length,r.steps.length);
  assert.equal(digest(r.steps),run.hash);
  const moves=r.steps.map((s,i)=>[s.action,s.point?.x??null,s.point?.y??null]);
  const plans=decisions.flatMap(({modeling,outcome},i)=>{
    const p=modeling?.question?.participantPlan;
    if(!p)return [];
    return [{at:i+1,level:r.steps[i].level,played:moves[i],outcome,
      credit:run.reached.includes(i+1),after:r.steps[i].after,changed:r.steps[i].changed,...p}];
  });
  const attempts=plans.filter(p=>p.cost||p.invention);
  const episodes=attempts.map(p=>{
    const stop=attempts.find(t=>t.at>p.at)?.at??Infinity;
    const segment=plans.filter(t=>t.at>=p.at&&t.at<stop&&t.level===p.level);
    return {...p,reached:segment.at(-1).credit,through:segment.at(-1).at,
      controls:segment.filter(t=>t.selection!=null).map(t=>[t.at,t.selection])};
  });
  return {code,policy,source:r.source,fingerprint:r.fingerprint,library:r.memoryDigest,
    modules:r.factorModules.length,budgets:r.budgets,run,moves,participant:knowledge.factored.participants,
    episodes,demand:knowledge.factored.demand,
    feedback:plans.map(t=>[t.at,t.mode,t.selection??null,t.corrections,t.credit,t.changed,t.predicted,t.after]),
    profile:{cpuUs:r.unified.cpu,peakKiB:r.unified.peakKiB,peakDecisionUs:Math.max(...decisionUs)}};
}
export function compareTrial(base,test){
  assert.equal(base.code,test.code);
  assert.deepEqual(base.budgets,test.budgets);
  assert.equal(base.library,test.library);
  const a=base.moves,b=test.moves;
  const i=Array.from({length:Math.max(a.length,b.length)},(_,i)=>i).find(i=>String(a[i])!==String(b[i]));
  if(i==null)assert.equal(base.run.hash,test.run.hash);
  return {delta:test.run.won-base.run.won,gestures:b.length-a.length,
    first:i==null?null:{at:i+1,reference:a[i]??null,played:b[i]??null}};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [root,saveTo,policy='counted-factoredcreditagreement',codes='M0R0,DC22',reference]=process.argv.slice(2);
  const rows=codes.split(',').map(code=>{
    const row=examine(root,policy,code);
    if(reference)row.vs=compareTrial(read(reference).rows.find(t=>t.code===code),row);
    console.log(code,row.run.won,row.moves.length,row.participant.expanded,row.vs??'');
    return row;
  });
  save(saveTo,{rows});
}
