// A deliberately IN-SAMPLE control. Never feed these receipts to panel.mjs
// or to a transfer count. One anonymous bank, identical for every student.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {inputs,environment,trainingPacket} from './panel.mjs';
import {capture,digest,evidence,game,matchSet,read,save,sum,totals,check} from './harness.mjs';
import {mentors} from './distill-records.mjs';
import {replay} from './replay.mjs';

const policy='counted-factoredrelative';
export const teachers=mentors.map(m=>m.code);
const sorted=a=>a.slice().sort();
export async function intact(){
  const all=read(evidence+'U83-analogy.json.gz').folds.filter(f=>f.donors.length===teachers.length);
  assert(all.length>=2);
  const packets=[];
  for(const {donors,test} of all){
    assert.deepEqual(sorted(donors),sorted(teachers));
    assert(test.length&&!test.some(x=>teachers.includes(x)));
    packets.push(await trainingPacket(policy,test[0]));
  }
  for(const p of packets)assert.deepEqual(p,packets[0]);
  assert.equal(packets[0].length,1);
  return packets[0];
}

export async function exercise(codes,folder,variant,packetFor){
  environment();
  process.env.GSA_COMPOSE='all';
  process.env.GSA_UNIFIED=policy;
  const {run}=await import('../hid/transfer-run.mjs');
  const manifest=inputs();
  for(const code of codes){
    const {levels,group,fold,budgets}=game.get(code);
    const packet=await packetFor(code),memoryDigest=digest(packet);
    const r=await run({code,levels,group},fold,budgets,'native',packet);
    assert.equal(digest(packet),memoryDigest);
    assert(r.factorModules.includes('gsa/factors/agent.mjs'));
    assert.equal(r.modules,digest(r.factorModules));
    assert(!r.landingLoaded&&!r.separation);
    const row=capture(r,'native',variant+'-factoredrelative');
    const {decisions,cpu,peakKiB}=r.unified;
    assert.equal(decisions.length,row.steps.length);
    for(const [i,d] of decisions.entries()){
      assert.equal(d.ticket,'solo/'+(i+1));
      assert(d.after&&d.source&&d.outcome);
    }
    const checked=await replay(row);
    const receipt={...manifest,variant,memoryDigest,row,checked,cpuUs:cpu.user+cpu.system,
      peakKiB,modules:r.modules,audit:digest(decisions)};
    save(join(folder,code+'.json.gz'),{receipt,proof:digest(receipt)});
    console.log(variant,code,row.won+'/'+levels,checked.count);
  }
}
export function collect(codes,folder,variant,digestFor){
  const rows=codes.map(code=>{
    const {receipt:r,proof}=read(join(folder,code+'.json.gz'));
    assert.equal(digest(r),proof);
    assert.equal(r.variant,variant);
    assert.equal(r.memoryDigest,digestFor(code));
    assert.equal(r.row.policy,variant+'-factoredrelative');
    check(r.row);
    assert.deepEqual([r.checked.code,r.checked.hash,r.checked.won,r.checked.count,r.checked.view],
      [code,r.row.hash,r.row.won,r.row.steps.length,'native']);
    assert.equal(r.row.code,code);
    return r;
  });
  for(const key of ['source','fingerprint','node'])assert.equal(new Set(rows.map(r=>r[key])).size,1);
  matchSet(rows.map(r=>r.row),codes);
  return rows;
}
export function contrast(study,receipts){
  const pick=policy=>{
    const arms=study.arms.filter(a=>a.manifest.policy==='counted-'+policy);
    assert.equal(arms.length,1);
    const [arm]=arms;
    assert.equal(arm.manifest.fingerprint,receipts[0].fingerprint);
    assert.equal(arm.manifest.node,receipts[0].node);
    const wanted=receipts.map(r=>r.row.code);
    return matchSet(arm.rows.filter(r=>wanted.includes(r.code)),wanted);
  };
  const local=pick('factoredneutralallatrelative'),withheld=pick('factoredrelative');
  const rows=receipts.map(({row:r,memoryDigest})=>{
    const [a,b]=[local,withheld].map(c=>c.find(q=>q.code===r.code));
    for(const v of [a,b]){
      check(v);
      for(const k of ['opening','seed','levels','view'])assert.equal(r[k],v[k]);
    }
    return {code:r.code,levels:r.levels,local:a.won,held:b.won,observed:r.won,
      delta:r.won-b.won,changed:r.hash!==b.hash,gestures:r.steps.length-b.steps.length,
      samePacket:b.memoryDigest===memoryDigest};
  });
  return {local:totals(local),held:totals(withheld),observed:totals(receipts.map(r=>r.row)),
    cpuUs:sum(receipts,r=>r.cpuUs),changed:rows.filter(r=>r.changed).length,
    differences:rows.filter(r=>r.delta),rows};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [folder,batch,control,dest]=process.argv.slice(2);
  const bank=await intact();
  if(batch==='--compare'){
    const receipts=collect(teachers,folder,'retention',()=>digest(bank));
    const report=contrast(read(control),receipts);
    const result={kind:'in-sample retention only',donors:teachers,memoryDigest:digest(bank),report,receipts};
    save(dest,result);
    const {rows,...summary}=report;
    console.log(summary);
  }else{
    const codes=batch.split(',');
    assert(codes.every(c=>teachers.includes(c)));
    await exercise(codes,folder,'retention',()=>bank);
  }
}
