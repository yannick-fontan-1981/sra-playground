// Only admitted teaching episodes are inspectable here. Use the
// closed examiner instead of this program for the 138-title panel.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {bindings} from './compile-family-spans.mjs';
import {meterTotals} from './family-activity.mjs';

export function openEvidence(dir){
  const registered=read('docs/unified/distillation/active-hid.json');
  const cohort=registered.rows.filter(t=>t.cohort==='initial').map(t=>t.code).sort();
  assert.equal(cohort.length,60);
  const {manifest,rows,summary}=read(join(dir,'panel.json.gz'));
  assert.equal(manifest.view,'native');
  assert.deepEqual(rows.map(t=>t.code).sort(),cohort);
  const proof=read(join(dir,'checked.json.gz'));
  assert.equal(proof.executed,summary.gestures);
  assert.deepEqual(proof.runs.map(t=>t.code).sort(),cohort);
  const packets=[],relations={},groups={},members=[];
  const specs=bindings();
  const bump=(set,k,n=1)=>set[k]=(set[k]??0)+n;
  for(const row of rows){
    const {receipt:r,sha256}=read(join(dir,row.code+'.json.gz'));
    assert.equal(sha256,digest(r));
    assert.equal(r.code,row.code);
    const run=proof.runs.find(t=>t.code===r.code);
    assert.equal(run.hash,digest(r.steps));
    assert.equal(run.count,r.steps.length);
    assert.equal(run.hash,row.hash);
    const u=r.unified,f=u.knowledge.factored;
    packets.push({measurement:u.familyMeter,steps:r.steps.length});
    const roles=f.participants??{},demand=f.demand??{};
    const calls=u.familyMeter.totals.map((n,i)=>n?i:-1).filter(i=>i>=0);
    members.push({code:row.code,physical:run.physical,hash:run.hash,won:run.won,gestures:run.count,
      roles,demand,calls});
    for(const [k,v] of Object.entries(roles))bump(groups,k,v);
    for(const t of u.decisions){
      const q=t.modeling?.question,name=q?.relation??'unclassified';
      const r=relations[name]??={decisions:0,trajectory:0,verified:0,credit:0};
      r.decisions++;
      r.trajectory+=Number(q?.steps?.length>1);
      r.verified+=Number(t.outcome==='confirmed');
      r.credit+=Number(['credit','unexpected-credit'].includes(t.outcome));
    }
  }
  const counts=meterTotals(specs,packets,cohort.length);
  const learners=members.filter(t=>t.roles.learned).length;
  const calls=new Set(members.flatMap(t=>t.calls));
  return {scope:'initial admissions only, separate from held-out results',manifest,summary,groups,learners,
    invocation:{observed:calls.size,registered:specs.functions.length,counts},relations,members,
    proof:digest(proof),trajectory:digest(members.map(t=>[t.code,t.hash]).sort())};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [root,file]=process.argv.slice(2);
  assert(root&&file);
  const report=openEvidence(root);
  save(file,report);
  const {groups,learners,invocation:{observed,registered,counts}}=report;
  console.log({groups,learners,observed,registered,initial:counts.initial,extensions:counts.extra});
}
