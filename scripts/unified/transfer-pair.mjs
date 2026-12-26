// Offline 2 x 2 x 2 intervention on two lesson families and everything
// else. Select the winners from a complete native run, never from the
// removals. A separate run of the remaining recipients tests selection bias.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,sum} from './harness.mjs';
import {trainingPacket} from './panel.mjs';
import {studentPolicy,removed} from './teaching-removals.mjs';
import {interaction} from './factored-results.mjs';
import {transferScore,verifyBatches,compare} from './transfer-score.mjs';

export function changes(a,b){
  assert(a!==b&&[a,b].every(k=>/^[a-z]+$/.test(k)&&!k.includes('plus')));
  const pair=[a,b].sort().join('plus');
  return ['all','except'+a,'except'+b,'except'+pair,'only'+pair,'only'+b,'only'+a,undefined];
}
function facts(rows){
  return rows.map(r=>({won:r.won,gestures:r.steps.length,trajectory:rows.findIndex(t=>t.hash===r.hash)}));
}
export async function analyze(full,targeted,reduced,a,b){
  const report=await transferScore(full);
  const {manifest}=report;
  const outside=report.rows.filter(t=>!t.demonstrated).map(t=>t.code);
  const winners=report.outside.with.completed;
  const rest=outside.filter(k=>!winners.includes(k));
  const base=new Map(full.arms[0].rows.map(r=>[r.code,r]));
  const complete=new Map(full.arms[1].rows.map(r=>[r.code,r]));
  const epochs=changes(a,b);
  assert(winners.length>0&&rest.length>0);
  const keys=Object.keys((await trainingPacket(manifest.policy,winners[0]))[0]);
  assert(keys.includes(a)&&keys.includes(b));
  async function inspect(arm,i,batches){
    const policy=arm.manifest.policy;
    for(const k of ['source','fingerprint','node'])assert.equal(arm.manifest[k],manifest[k]);
    assert.equal(studentPolicy(policy),manifest.policy);
    assert.equal(removed(policy)?.epoch,epochs[i]);
    const rows=verifyBatches(arm,batches);
    assert.equal(arm.summary.cpuUs,sum(arm.rows,t=>t.cpuUs));
    const steps=arm.rows.flatMap(t=>t.steps);
    for(const k of ['undo','reset'])assert.equal(arm.summary[k],steps.filter(t=>t.action===k).length);
    for(const [code,row] of rows){
      const reference=complete.get(code);
      for(const k of ['levels','opening','seed'])assert.equal(row[k],reference[k]);
      const packet=await trainingPacket(policy,code);
      assert.equal(digest(packet),row.memoryDigest);
      const trained=(await trainingPacket(manifest.policy,code))[0];
      const empty=(await trainingPacket(report.control,code))[0];
      const use=k=>i&(k===a?1:k===b?2:4);
      assert.deepEqual(Object.keys(trained),keys);
      for(const k of keys)assert.deepEqual(packet[0][k],(use(k)?trained:empty)[k]);
      if(i===0)assert.equal(row.hash,base.get(code).hash);
      if(i===7)assert.equal(row.hash,reference.hash);
    }
    return rows;
  }
  assert.equal(targeted.arms.length,8);
  assert.equal(reduced.arms.length,1);
  const arms=[];
  for(const [i,arm] of targeted.arms.entries())arms.push(await inspect(arm,i,[winners]));
  const both=await inspect(reduced.arms[0],3,[winners,rest]);
  for(const c of winners)assert.equal(both.get(c).hash,arms[3].get(c).hash);
  const effects=[];
  for(const [i,j] of [[1,2],[1,4],[2,4]])for(const z of [0,7-i-j]){
    const indices=[z,z+i,z+j,z+i+j];
    const {games,levels,actions,jointWins,jointLosses}=interaction(...indices.map(k=>targeted.arms[k]));
    effects.push({indices,games,levels,actions,jointWins,jointLosses});
  }
  const totals=targeted.arms.map((t,i)=>{
    const {finished,won,gestures,cpuUs,undo,reset}=t.summary;
    return {i,policy:t.manifest.policy,finished,won,gestures,cpuUs,undo,reset,proof:t.proof};
  });
  return {manifest,dimensions:[a,b,'other'],families:keys.length,
    selected:{totals,effects,rows:winners.map(code=>({code,levels:complete.get(code).levels,
      results:facts(arms.map(t=>t.get(code)))}))},
    outside:{proof:reduced.arms[0].proof,reference:report.replay,
      addingPair:compare(base,both,outside),addingOther:compare(both,complete,outside)}};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [full,targeted,reduced,a,b,out]=process.argv.slice(2);
  const report=await analyze(read(full),read(targeted),read(reduced),a,b);
  if(out)save(out,report);
  console.log(report.outside.addingPair.delta,report.outside.addingOther.delta);
}
