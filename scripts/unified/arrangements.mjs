// Separate environmental interventions from the policy. This script is
// offline. The player never receives an identity or an earlier trajectory.
import assert from 'node:assert/strict';
import { evidence, read, save, digest } from './harness.mjs';
import { pathFor,inspect } from './panel.mjs';
import { validate } from './replay.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';

const root=process.argv[2]==='--replay'?undefined:process.argv[2];
const name='U27-controls',key=evidence+name;
const cases=['contacts','discover','paired','coupled','oriented'].map(x=>[x,'native']);
cases.push(['coupled','combined'],['coupled','transpose']);
const raws=root?cases.map(([policy,view])=>read(pathFor(root,'counted-'+policy,view,'SS05'))):read(key+'.json.gz');
assert.equal(raws.length,cases.length);
const rows=raws.map((raw,i)=>{
  const r=inspect(raw);
  assert.equal(r.code,'SS05');
  assert.deepEqual([r.policy,r.view],['counted-'+cases[i][0],cases[i][1]]);
  return r;
});
assert.equal(new Set(rows.map(r=>r.fingerprint)).size,1);
assert.equal(new Set(rows.slice(0,5).map(r=>r.opening)).size,1);
const proof=root || process.argv.includes('--replay') ? await validate(rows) : read(key+'-replay.json.gz');
const balance=f=>f(rows[3])-f(rows[2])-f(rows[1])+f(rows[0]);
function trace({receipt:r}) {
  const k=new Knowledge(r.unified.knowledge.journal);
  const tests=[],surprises=[];
  const intentions={};
  const witnesses={};
  const log=r.unified.decisions;
  const byReturn=new Map(log.map((d,i)=>[d.receipt.after,i]));
  for(const [i,v] of log.entries()){
    const trigger=v.exchange.investigation;
    if(!trigger)continue;
    const {intent,span,other,coincide}=trigger;
    intentions[intent]=(intentions[intent]??0)+1;
    if(v.outcome==='refuted')surprises.push({step:i+1,intent,span,next:log[i+1]?.exchange.investigation?.intent});
    if(coincide || other || intent==='uncover-relation')tests.push({step:i+1,trigger,outcome:v.outcome});
  }
  for(const p of k.beliefs.proofs.values()) {
    const {kind,ref,before,action}=p.source;
    if(!['contact-contrast','projection','coincidence','discovery'].includes(kind))continue;
    const i=byReturn.get(ref);
    const {exchange}=log[i];
    assert.equal(exchange.source,before);
    assert.equal(exchange.command,action);
    const id=p.claim.replace('against/','');
    (witnesses[k.meaning(id).relation]??=[]).push([i+1,id,!p.claim.startsWith('against/')]);
  }
  return {intentions,surprises,tests,witnesses};
}
const target=rows[3], native=proof.runs[3];
const outcomes=rows.map((r,i)=>{
  const rec=proof.runs[i];
  assert.equal(r.hash,rec.hash);
  assert.equal(r.won,rec.won);
  assert.equal(r.steps.length,rec.count);
  return {view:r.view,policy:r.policy,won:r.won,finished:r.finished,cost:r.cost,gestures:rec.count,
    physical:rec.physical,matchNative:rec.physical===native.physical,ms:r.ms,cpuMs:r.cpuUs/1000,
    commonPrefix:commonPrefix(rows[3].steps,r.steps)};
});
function commonPrefix(a,b){
  let i=0;
  while(i<Math.min(a.length,b.length)&&a[i].after===b[i].after&&a[i].action===b[i].action&&
    digest(a[i].point??null)===digest(b[i].point??null))i++;
  return i;
}
const report={fingerprint:target.fingerprint,outcomes,interaction:{levels:balance(r=>r.won),games:balance(r=>+r.finished)},
  withoutContact:target.won-rows[4].won,native:trace(raws[3])};
if(root){
  save(key+'.json.gz',raws);
  save(key+'-replay.json.gz',proof);
  save(key+'.json',report);
}else assert.deepEqual(report,read(key+'.json'));
console.log(report.interaction,report.withoutContact,proof.records,proof.steps,proof.executed);
for(const q of outcomes)console.log(q.policy,q.view,q.won,q.gestures,q.commonPrefix,q.matchNative);
