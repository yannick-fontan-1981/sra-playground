// Experiment on deliberately impaired development admissions. A rescue
// here is never a newly solved game or an independent transfer.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {read,save,digest} from './harness.mjs';
import {trainingPacket,execute} from './panel.mjs';
import {validate} from './replay.mjs';

const initial=read('docs/unified/evidence/U588a-protocol.json');
export const arms=[["U588g","creditagreement","intact"],["U588h","creditagreement","withdrawn"],["U588i","cohortreview","passive"],["U588j","cohortprobe","probe"],["U588k","cohortclosure","pursuit"],["U588l","cohortclosure","full"]];
export const policies=arms.map(([tag,name,mode])=>({tag,mode,
  policy:'counted-factored'+name+(['intact','full'].includes(mode)?'':'withoutnominationreconciliation')}));
const considered=[...initial.open,...initial.reserved].sort();
export async function audit(root,variants=policies){
  const inputs=new Map();
  let source,fingerprint;
  let replayed=0;
  const checks=[];
  for(const {tag,mode,policy}of variants){
    const folder=join(root,'diag-'+tag,'native',policy);
    const {manifest,summary,rows}=read(join(folder,'panel.json.gz'));
    const receipt=read(join(folder,'checked.json.gz'));
    source??=manifest.source;fingerprint??=manifest.fingerprint;
    assert.equal(manifest.source,source);assert.equal(manifest.fingerprint,fingerprint);
    assert.equal(manifest.policy,policy);assert.equal(manifest.view,'native');
    assert.deepEqual(rows.map(t=>t.code).sort(),considered);
    assert.deepEqual(receipt.runs.map(t=>t.code).sort(),considered);
    const results=[];
    for(const row of rows){
      const {code,hash,opening,won,levels,finished,steps}=row;
      const {receipt:q}=read(join(folder,code+'.json.gz'));
      assert.equal(q.policy,policy);assert.equal(q.source,source);
      assert.equal(digest(steps),hash);assert.equal(digest(q.steps),hash);
      const evidence=receipt.runs.find(r=>r.code===code);
      assert.equal(evidence.hash,hash);assert.equal(evidence.count,steps.length);
      assert.equal(evidence.won,won);assert.equal(evidence.policy,policy);
      assert.equal(q.memoryDigest,digest(await trainingPacket(policy,code)));
      const condition={opening,seed:q.seed,budgets:q.budgets,memory:q.memoryDigest};
      if(!inputs.has(code))inputs.set(code,condition);
      assert.deepEqual(condition,inputs.get(code));
      const group=initial.open.includes(code)?'open':'reserved';
      const counts=q.unified.knowledge.factored.jointPurpose??q.unified.knowledge.factored.peerPurpose??q.unified.knowledge.factored.cohortPurpose;
      const roles=q.unified.knowledge.factored.meaningAssignment;
      const witnesses=q.unified.knowledge.factored.guardedLearning;
      const choices=[],assignments=[];
      for(const [i,t]of q.unified.decisions.entries()){
        const {cohort:proof,assignment}=t.modeling?.question?.access??{};
        if(assignment)assignments.push({i,level:steps[i].level,...assignment});
        if(!proof)continue;
        const r=steps[i];
        choices.push({i,level:r.level,prior:proof.prior,actual:[r.action,r.point?.x,r.point?.y],
          remaining:proof.remaining,hypothesis:proof.goal,expected:proof.expected,before:i?steps[i-1].after:opening,after:r.after,
          ...proof.priorObservations&&{priorObservations:proof.priorObservations}});
      }
      if(roles)assert.equal(assignments.length,roles.active);
      if(counts)assert.equal(choices.length,counts.acted);
      if(witnesses)assert.equal(choices.filter(t=>t.priorObservations).length,witnesses.fromOther);
      results.push({code,group,hash,physical:evidence.physical,won,levels,finished,paid:steps.length,
        reached:evidence.reached,counts,choices,...roles&&{roles,assignments},...witnesses&&{witnesses}});
    }
    assert.equal(summary.gestures,results.reduce((n,t)=>n+t.paid,0));
    assert.equal(summary.won,results.reduce((n,t)=>n+t.won,0));
    assert.equal(summary.gestures,receipt.executed);
    const levels=group=>results.filter(t=>t.group===group).reduce((n,t)=>n+t.won,0);
    checks.push({tag,mode,policy,summary,open:levels('open'),reserved:levels('reserved'),results,
      receipt:digest(receipt)});
    replayed+=receipt.executed;
  }
  function compare(a,b){
    const left=checks.find(x=>x.mode===a),right=checks.find(x=>x.mode===b);
    if(!left||!right)return;
    return Object.fromEntries(considered.map(code=>{
      const x=left.results.find(t=>t.code===code),y=right.results.find(t=>t.code===code);
      return [code,{same:x.hash===y.hash,levels:y.won-x.won,gestures:y.paid-x.paid}];
    }));
  }
  const passive=compare('withdrawn','passive');
  if(passive)assert(Object.values(passive).every(t=>t.same));
  return {scope:'Native admissions on one pilot source. Withholding nomination is only a diagnostic. No independent success.',
    inputs:Object.fromEntries(inputs),source,fingerprint,replayed,checks,passive,
    effect:compare('withdrawn','pursuit'),continuation:compare('probe','pursuit'),portfolio:compare('intact','full')};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [root,out,...args]=process.argv.slice(2);
  const extra=args.find(t=>t!=='--run');
  const variants=extra?read(extra):policies;
  if(args.includes('--run')){
    assert(!process.env.HID_VIEW);
    for(const {policy,tag}of variants){
      assert(/^counted-factored[a-z]+$/.test(policy)&&/^U[0-9]+[a-z]+$/.test(tag));
      const folder=join(root,'diag-'+tag);
      const {rows}=await execute(folder,policy,'native',considered,3);
      save(join(folder,'native',policy,'checked.json.gz'),await validate(rows));
    }
  }
  const v=await audit(root,variants);
  save(out,v);
  for(const t of v.checks)console.log(t.mode,t.summary.finished,t.open,t.reserved,t.summary.gestures,
    t.results.map(q=>q.code+'/'+q.won+'/'+(q.counts?.acted||0)).join(' '));
  console.log(v.replayed);
}
