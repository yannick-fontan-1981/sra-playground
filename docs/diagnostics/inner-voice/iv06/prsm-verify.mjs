// Compact restart check. Original native sessions are never modified.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {inferScope} from '../iv05/control.mjs';
import {labels} from '../iv03/common.mjs';
import {response} from '../iv05/prsm-adapter.mjs';

const [p,r,obs,old]=await Promise.all(['prsm-results','prsm-rule','prsm-observe','../iv05/prsm']
  .map(async f=>JSON.parse(await readFile(new URL(f+'.json',import.meta.url)))));
assert.deepEqual(Object.keys(r).sort(),['full','negativeRemoved','positiveRemoved','proofRemoved']);
const find=(rows,m)=>rows.find(x=>x.mode===m);
assert.equal(p.report.length,9);
assert.equal(new Set(p.report.map(row=>row.mode)).size,9);
assert.deepEqual(p.rawAtContrast,old.training.complete.episodes);
assert.equal(obs.trace,find(old.report,'observe').trace);
assert.deepEqual(p.priorRegulatorWithdrawal,old.withdrawal);
// IV-05's constructed contrast. A failed switch within the acquired scope
// must revoke the preference. A missing identity must suspend attribution.
const failed=old.constructedRetirement.input;
assert.equal(response(failed,'selective',true,false),'retire');
const ambiguous=structuredClone(failed);
delete ambiguous.premises.identity;
assert.equal(response(ambiguous,'selective',true,false),'abstain');
for(const row of p.report) {
  const {mode,actions,returns,series,audit,time,fitAtContrast:t}=row;
  const active=['full','restore','mute'].includes(mode);
  const prior=find(old.report,active?'induce':'base');
  for(const k of ['credits','costs','actions','trace','summary'])assert.deepEqual(row[k],prior[k]);
  assert.equal(row.overhead,time.probes+time.monitoring+time.forecastMs);
  assert.ok(row.overhead<2000);
  assert.equal(returns,actions);
  assert.equal(series,actions);
  assert.equal(row.firstCredit,4);
  assert.equal(row.difference,active?24:null);
  if(['base','rollback'].includes(mode))continue;
  assert.deepEqual([...audit.boundaries,...audit.exact,...audit.kind,...audit.missed.map(x=>x.at)].sort((a,b)=>a-b),
    Array.from({length:actions},(_,i)=>i+1));
  assert.equal(audit.boundaries.length,6);
  assert.equal(row.confirmedMeasurements.length,12);
  assert.equal(row.replies.length,12);
  assert.deepEqual(row.links.filter(l=>l.from===17).map(l=>[l.to,l.grade]),active?[[24,'changed']]:[]);
  assert.deepEqual(Object.keys(row.fields),labels);
  for(const k of labels.slice(0,3))assert.equal(row.fields[k],actions);
  assert.equal(row.fields.question+row.silent,actions);
  if(mode==='mute')for(const k of labels.slice(3))assert.equal(row.fields[k],0);
  if(mode==='observe'){
    assert.deepEqual(row.committed,[]);
    for(const k of ['boundaries','kind','exact'])assert.deepEqual(audit[k],obs[k]);
    continue;
  }
  assert.equal(t.at,20);
  assert.deepEqual(t.learned,inferScope(t.sample));
  const literal=t.learned?{key:t.learned.key,value:t.learned.value}:null;
  assert.deepEqual(literal,active?{key:'empty',value:true}:null);
  if(Object.hasOwn(r,mode))assert.deepEqual(literal,r[mode]);
  assert.deepEqual(t.sample.map(x=>x.effect),active?[true,false]:
    mode==='positiveRemoved'?[false]:mode==='negativeRemoved'?[true]:[null,false]);
  assert.equal(t.restored,mode==='restore');
  assert.deepEqual(row.committed,active?[17,18,20,24]:[17,18]);
}
const at=n=>p.evidence.find(x=>x.n===n);
assert.equal(at(17).revision,'applied');
assert.equal(at(17).fields.usedAt.status,'orange');
assert.equal(at(18).link,null);
assert.equal(at(18).separation,'not-tested');
assert.equal(at(19).status,'confirmed');
assert.equal(at(20).separation,'contradicted');
assert.equal(at(24).link.evidence,at(17).retained);
assert.equal(at(24).separation,'confirmed');
assert.equal(at(24).fields.usedAt.status,'missing');
console.log('PRSM · 9 sessions, forecasts, interventions, training masks and isolated export OK');
