// Offline comparison. Every native game is counted once in its original
// cohort, even when only a subset of the available mentors supplied a fact.
// Pair the same student with and without lessons before computing net gains.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {evidence,read,save,check,digest,matchSet,selected,totals,sum} from './harness.mjs';
import {studentPolicy,removed} from './teaching-removals.mjs';
import {trainingPacket} from './panel.mjs';

export function roster(teachers,bank,folds){
  const names=new Set(teachers.map(t=>t.code));
  assert.equal(names.size,teachers.length);
  assert.equal(digest(teachers),folds.mentors);
  assert.equal(digest(bank.identities),folds.partition);
  matchSet(bank.identities,selected.all);
  assert.equal(folds.folds.length,bank.cohorts.length);
  const members=new Map();
  for(const [i,{train,test}]of bank.cohorts.entries()){
    const f=folds.folds[i],donors=train.filter(c=>names.has(c));
    assert.deepEqual(f.test,test);
    assert.deepEqual(f.donors,donors);
    assert.deepEqual([...train,...test].sort(),selected.all.slice().sort());
    const kin=bank.identities.filter(r=>donors.includes(r.code));
    for(const identity of bank.identities.filter(t=>test.includes(t.code))){
      const {code}=identity;
      assert(!members.has(code));
      assert(!kin.some(t=>t.fold===identity.fold||t.shape===identity.shape),'Related donor');
      members.set(code,{demonstrated:names.has(code),fold:i,eligible:donors.length});
    }
  }
  assert.equal(members.size,selected.all.length);
  for(const m of teachers)assert(members.get(m.code)?.demonstrated);
  return members;
}

// One complete native replay per arm. The compact archive retains enough
// data to reproduce the digest of its independent replay receipt.
export function verifyArm(arm){
  return verifyBatches(arm,[selected.all]);
}

// A targeted run may be extended by an explicitly disjoint set. Verify
// each native receipt in its original order, then the combined totals.
// The complete reference above still requires a single 138-game receipt.
export function verifyBatches(arm,batches){
  return verifyReplay(arm,batches,'native');
}
export function verifyReplay({manifest,rows,summary,proof},batches,expectedView,projected){
  assert(expectedView);
  assert.equal(manifest.view,expectedView);
  assert(batches.length&&batches.every(list=>list.length));
  matchSet(rows,batches.flat());
  const runs=rows.map(row=>{
    const r=check(row);
    for(const k of ['view','policy','source','fingerprint'])assert.equal(r[k],manifest[k]);
    const physical=expectedView==='native'?digest(r.steps.map(t=>[t.action,t.point?.x,t.point?.y])):projected?.get(r.code);
    assert(physical);
    assert.equal(r.physical,physical);
    let cost=0;
    assert.deepEqual(r.reached,r.cost.slice(0,r.won).map(n=>cost+=n));
    return {code:r.code,view:r.view,hash:r.hash,count:r.steps.length,physical:r.physical,
      reached:r.reached,won:r.won,state:r.state,policy:r.policy};
  });
  const stats=totals(rows);
  for(const [k,v]of Object.entries(stats))assert.equal(summary[k],v);
  let offset=0;
  const receipts=batches.map(list=>{
    const part=runs.slice(offset,offset+list.length);
    matchSet(part,list);
    offset+=list.length;
    const records=part.length,steps=sum(part,t=>t.count);
    return digest({runs:part,records,distinct:records,steps,executed:steps});
  });
  assert.deepEqual(proof,receipts);
  return new Map(rows.map(t=>[t.code,t]));
}

function tally(rows){
  const actions=rows.flatMap(t=>t.steps);
  return {...totals(rows),progressed:rows.filter(r=>r.won>0).length,
    undo:actions.filter(t=>t.action==='undo').length,reset:actions.filter(t=>t.action==='reset').length,
    cpuUs:sum(rows,t=>t.cpuUs),completed:rows.filter(t=>t.finished).map(t=>t.code)};
}
export function compare(before,after,games){
  const a=tally(games.map(c=>before.get(c))),b=tally(games.map(c=>after.get(c)));
  const gained={},lost={};
  for(const c of games){
    const change=after.get(c).won-before.get(c).won;
    if(change>0)gained[c]=change;
    if(change<0)lost[c]=change;
  }
  return {without:a,with:b,delta:{games:b.finished-a.finished,levels:b.won-a.won,
    gestures:b.gestures-a.gestures,gained,lost,
    completed:b.completed.filter(c=>!a.completed.includes(c)),
    broken:a.completed.filter(c=>!b.completed.includes(c))}};
}

export async function transferScore({arms}){
  assert.equal(arms.length,2);
  const [base,full]=arms,control=base.manifest.policy;
  assert.equal(removed(control)?.epoch,'all');
  assert.equal(studentPolicy(control),full.manifest.policy);
  for(const k of ['source','fingerprint','node'])assert.equal(base.manifest[k],full.manifest[k]);
  const before=verifyArm(base),after=verifyArm(full);
  const teachers=read(evidence+'U60-mentors.json.gz');
  const folds=read(evidence+'U83-analogy.json.gz');
  const members=roster(teachers,read(evidence+'U28-bank.json.gz'),folds);
  for(const t of teachers){
    const r=before.get(t.code);
    for(const k of ['levels','seed','opening'])assert.equal(r[k],t[k]);
  }
  const rows=[];
  for(const code of selected.all){
    const a=before.get(code),b=after.get(code);
    for(const r of [a,b])assert.equal(digest(await trainingPacket(r.policy,code)),r.memoryDigest);
    const brief=r=>({won:r.won,gestures:r.steps.length,completed:r.finished,hash:r.hash});
    rows.push({code,...members.get(code),levels:a.levels,without:brief(a),with:brief(b)});
  }
  const subset=flag=>compare(before,after,rows.filter(r=>r.demonstrated===flag).map(r=>r.code));
  return {manifest:full.manifest,control,replay:[...base.proof,...full.proof],
    mentors:folds.mentors,partition:folds.partition,demonstrated:subset(true),outside:subset(false),
    total:compare(before,after,selected.all),rows};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [input,output]=process.argv.slice(2);
  const report=await transferScore(read(input));
  if(output)save(output,report);
  console.log(report.outside);
}
