// Same executable and same initial pixels. In addition to the historical
// controls, compare the receiver to itself with either bank withdrawn.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {evidence,read,save,digest,sum,matchSet} from './harness.mjs';
import {transferScore,verifyArm} from './transfer-score.mjs';
import {trainingPacket} from './panel.mjs';
import {partition} from './transfer-exposure.mjs';
import {interaction} from './factored-results.mjs';
import {checkReplication} from './transfer-progress.mjs';
import {studentPolicy,removed} from './teaching-removals.mjs';

const codes=a=>a.map(t=>t.code);
const total=(rows,key)=>[0,1,2,3,4,5].map(i=>sum(rows,t=>t[key][i]));
// Order: historical empty, historical taught, receiver empty,
// receiver with previous lessons, with new inferences, with both.
export function attribution(rows,target=10){
  assert(Number.isSafeInteger(target)&&target>0);
  matchSet(rows,codes(rows));
  for(const t of rows){
    assert.equal(typeof t.demonstrated,'boolean');
    assert.equal(t.levels.length,6);
    assert(Number.isSafeInteger(t.available)&&t.available>0);
    for(const [i,v] of t.levels.entries()){
      assert(Number.isSafeInteger(v)&&v>=0&&v<=t.available);
      assert.equal(t.games[i],+(v===t.available));
      assert(Number.isSafeInteger(t.actions[i])&&t.actions[i]>=0);
    }
  }
  const gains=rows.filter(t=>!t.demonstrated&&!t.games[1]&&t.games[5]);
  const qualifying=gains.filter(t=>![0,2,3].some(i=>t.games[i]));
  const decline=(group,i)=>codes(group.filter(t=>t.levels[5]<t.levels[i]));
  const lost=decline(rows,1);
  function count(group){
    const levels=total(group,'levels'),games=total(group,'games'),gestures=total(group,'actions');
    const synergy=x=>x[5]-x[4]-x[3]+x[2];
    return {size:group.length,levels,games,gestures,
      interaction:{games:synergy(games),levels:synergy(levels),gestures:synergy(gestures)},
      improved:codes(group.filter(t=>t.levels[5]>t.levels[1])),
      lost:decline(group,1),belowNoTransfer:decline(group,2),belowPreviousLessons:decline(group,3),
      moreActionsWithoutProgress:codes(group.filter(t=>t.levels[5]<=t.levels[1]&&t.actions[5]>t.actions[1]))};
  }
  return {target,met:qualifying.length>=target&&!lost.length,qualified:codes(qualifying),
    lost,allNewExternal:codes(gains),excluded:codes(gains.filter(t=>!qualifying.includes(t))),
    sufficientWithoutPreviousLessons:codes(qualifying.filter(t=>t.games[4])),
    bothNecessary:codes(qualifying.filter(t=>!t.games[4])),
    distinctKinGroups:new Set(qualifying.map(t=>t.kinship)).size,
    all:count(rows),outside:count(rows.filter(t=>!t.demonstrated)),
    teachers:count(rows.filter(t=>t.demonstrated)),notDescribed:count(rows.filter(t=>!t.described))};
}

export async function account(historical,replica,receiver){
  const bank=read(evidence+'U28-bank.json.gz');
  const previous=await transferScore(historical);
  const replicated=await transferScore(replica);
  assert.equal(previous.mentors,replicated.mentors);
  const verified=historical.arms.map((arm,i)=>checkReplication(arm,replica.arms[i]));
  const [empty,oldOnly,newOnly,full]=receiver.arms;
  assert.equal(receiver.arms.length,4);
  const score=partition(await transferScore({arms:[empty,full]}),
    read('docs/unified/distillation/sources.json'),bank);
  assert.equal(previous.partition,score.partition);
  const arms=[...replica.arms,...receiver.arms];
  const {source,fingerprint,node,policy}=score.manifest;
  for(const arm of arms){
    for(const k of ['source','fingerprint','node'])assert.equal(arm.manifest[k],score.manifest[k]);
  }
  for(const [i,arm] of [oldOnly,newOnly].entries()){
    assert.equal(removed(arm.manifest.policy)?.epoch,['exceptinferences','onlyinferences'][i]);
    assert.equal(studentPolicy(arm.manifest.policy),policy);
    verifyArm(arm);
  }
  const {perGame}=interaction(...receiver.arms);
  const indices=arms.map(a=>new Map(a.rows.map(t=>[t.code,t])));
  const labels=new Map(score.rows.map(t=>[t.code,t]));
  const rows=[];
  for(const t of perGame){
    const runs=indices.map(m=>m.get(t.code));
    const packets=[];
    for(const r of runs){
      for(const k of ['seed','levels','opening','view'])assert.equal(r[k],runs[0][k]);
      const p=await trainingPacket(r.policy,r.code);
      assert.equal(digest(p),r.memoryDigest);
      packets.push(p[0]);
    }
    // No silent change of pre-existing inputs across the upgrade.
    for(let i=2;i<6;i++){
      const {inferences,...rest}=packets[i];
      assert.deepEqual(rest,packets[i%2]);
      assert(Array.isArray(inferences));
      assert.deepEqual(inferences,i<4?[]:packets[5].inferences);
    }
    const {demonstrated,kinship,mentorKin,described,levels:available}=labels.get(t.code);
    rows.push({...t,demonstrated,kinship,mentorKin,described,available,
      games:runs.map(t=>Number(t.finished)),levels:runs.map(t=>t.won),actions:runs.map(t=>t.steps.length),
      firstDifference:runs.slice(0,5).map(r=>{
        const last=runs[5];
        let i=0;
        while(i<Math.min(r.steps.length,last.steps.length)&&digest(r.steps[i])===digest(last.steps[i]))i++;
        return i===r.steps.length&&i===last.steps.length?null:i+1;
      })});
  }
  const metrics=arms.map(({manifest,summary,proof})=>{
    const {finished,won,gestures,undo,reset,cpuUs,counters}=summary;
    return {policy:manifest.policy,finished,won,gestures,undo,reset,cpuUs,counters,proof};
  });
  return {historical:previous.manifest,verified,source,fingerprint,node,
    mentors:score.mentors,partition:score.partition,order:metrics.map(t=>t.policy),
    metrics,summary:attribution(rows),rows};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [replica,receiver,output]=process.argv.slice(2);
  const report=await account(read(evidence+'U134t-results.json.gz'),read(replica),read(receiver));
  if(output)save(output,report);
  console.log(report.summary);
  if(!report.summary.met)process.exitCode=1;
}
