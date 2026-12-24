// Test that independently executed, unablated controls reproduce the
// campaign. Policy, library, public trajectory, result, physical commands
// and the full decision journal are compared separately from costs.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { evidence, digest, read, save, sum } from './harness.mjs';
import { armSummary, checked } from './campaign.mjs';
import { inspect } from './panel.mjs';

export function replicate(run,expected){
  for(const r of [run,expected])for(const k of ['hash','physical','audit'])assert.match(r[k],/^[0-9a-f]{64}$/);
  const fields=['code','view','policy','levels','seed','opening','hash','physical',
    'state','cost','won','finished','audit','separation','methods','feedback','revisions','simulations'];
  for(const k of fields)assert.deepEqual(run[k],expected[k],run.code+' '+run.view+' '+k);
  return {code:run.code,hash:run.hash,physical:run.physical,decisions:run.audit,
    levels:run.won,actions:run.steps.length};
}
export function repetition(label,panels){
  const prefix=evidence+label;
  const data=read(prefix+'.json.gz'),proof=read(prefix+'-replay.json.gz');
  const reference=read(prefix+'.json');
  assert.equal(data.length,proof.records);
  assert.equal(data.length,reference.comparisons.length);
  const rows=data.map((packet,i)=>{
    const row=inspect(packet),p=proof.runs[i],q=reference.comparisons[i];
    assert.equal(row.source,reference.source);
    assert.equal(row.fingerprint,reference.fingerprint);
    assert.deepEqual([p.hash,p.code,p.policy,p.view,p.count,p.won,p.state],
      [row.hash,row.code,row.policy,row.view,row.steps.length,row.won,row.state]);
    assert.deepEqual([q.code,q.view,q.policy,q.won,q.gestures,q.physical],
      [p.code,p.view,p.policy,p.won,p.count,p.physical]);
    return {...row,physical:p.physical};
  });
  const matches=panels.map(name=>{
    const panel=checked(name);
    const staged=rows.filter(r=>r.view===panel.view&&r.policy===panel.policy);
    assert(staged.length>0);
    assert.equal(new Set(staged.map(x=>x.code)).size,staged.length);
    const verified=staged.map(row=>{
      const ref=panel.rows.find(p=>p.code===row.code);
      assert(ref);
      return replicate(row,ref);
    });
    return {panel:armSummary(panel),verified,gestures:sum(verified,a=>a.actions)};
  });
  return {label,source:reference.source,fingerprint:reference.fingerprint,
    comparisons:digest(reference),matches};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [name,saveFlag]=process.argv.slice(2);
  const setups={
    U59j:['U59j-controls',['U59j-native','U59j-combined']],
    U59r:['U59r-discoveries',['U59r-native','U59r-combined']],
    U59u:['U59u-access',['U59u-native','U59u-combined']],
    U59w:['U59w-margins',['U59w-native','U59w-combined']],
    U58b:['U58b-controls',['U57e-native','U58-combined']],
    U59e:['U59e-controls',['U59f-native','U59f-combined']],
  };
  const result=repetition(...setups[name]);
  const out=evidence+name+'-replication.json';
  if(saveFlag==='--write')save(out,result);
  assert.deepEqual(result,read(out));
  for(const {panel,verified,gestures}of result.matches)
    console.log(panel.label,verified.length,gestures);
}
