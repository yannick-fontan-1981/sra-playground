// Counterfactual attribution over two checkpoints of the common student.
// Evaluate the reference again in the same build, then compare every title
// (including teachers) before considering an aggregate target.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,evidence,sum,matchSet} from './harness.mjs';
import {interaction} from './factored-results.mjs';
import {transferScore} from './transfer-score.mjs';
import {partition} from './transfer-exposure.mjs';

const codes=rows=>rows.map(t=>t.code);
const delta=([s,a,b,ab])=>ab-a-b+s;
const total=(rows,key)=>[0,1,2,3].map(i=>sum(rows,t=>t[key][i]));

// The first factor is access to the lessons. The second is upgrading
// the engine. A win can be new versus the old taught student while also
// being reproducible without a single lesson on the upgraded engine.
export function progress(rows,target){
  assert(Number.isSafeInteger(target)&&target>0);
  matchSet(rows,codes(rows));
  const outside=rows.filter(r=>!r.demonstrated);
  const better=r=>r.levels[3]>r.levels[1],worse=r=>r.levels[3]<r.levels[1];
  const fresh=outside.filter(t=>!t.games[1]&&t.games[3]);
  const losses=rows.filter(worse);
  const count=group=>{
    const games=total(group,'games'),levels=total(group,'levels'),actions=total(group,'actions');
    return {size:group.length,games,levels,actions,
      interaction:{games:delta(games),levels:delta(levels),actions:delta(actions)},
      changed:codes(group.filter(t=>t.changed)),gained:codes(group.filter(better)),
      lost:codes(group.filter(worse)),broken:codes(group.filter(t=>t.games[1]&&!t.games[3])),
      higherCost:codes(group.filter(t=>t.actions[3]>t.actions[1])),
      higherCostWithoutProgress:codes(group.filter(t=>t.actions[3]>t.actions[1]&&!better(t))),
      jointLevels:sum(group,t=>t.required),jointLosses:sum(group,t=>t.broken),
      jointOnCommonOpenings:sum(group,t=>t.crossings.filter(v=>v.status==='joint'&&v.common).length)};
  };
  return {target,met:fresh.length>=target&&!losses.length,
    newlyCompleted:codes(fresh),retained:codes(outside.filter(t=>t.games[1]&&t.games[3])),
    newAlsoWithoutLessons:codes(fresh.filter(t=>t.games[2])),
    newOnlyInCombination:codes(fresh.filter(t=>!t.games[0]&&!t.games[2])),
    fullWinsLostWithoutLessons:codes(outside.filter(t=>!t.games[2]&&t.games[3])),
    winsLostByTeaching:codes(outside.filter(t=>t.games[2]&&!t.games[3])),
    all:count(rows),teachers:count(rows.filter(t=>t.demonstrated)),outside:count(outside),
    noMentorKin:count(outside.filter(t=>!t.mentorKin)),notDescribed:count(outside.filter(t=>!t.described))};
}

export function checkReplication(historical,replica){
  assert.equal(historical.manifest.policy,replica.manifest.policy);
  const old=new Map(historical.rows.map(t=>[t.code,t]));
  matchSet(replica.rows,codes(historical.rows));
  for(const row of replica.rows){
    for(const k of ['levels','seed','opening','memoryDigest','hash','physical','state','won']){
      assert.equal(row[k],old.get(row.code)[k],row.code+' changed '+k);
    }
  }
  return replica.rows.length;
}

export async function evaluate(reference,replica,student,target){
  const index=read('docs/unified/distillation/sources.json'),bank=read(evidence+'U28-bank.json.gz');
  const scores=[];
  for(const input of [reference,replica,student]){
    scores.push(partition(await transferScore(input),index,bank));
  }
  const [old,before,after]=scores;
  const replicated=reference.arms.map((arm,i)=>checkReplication(arm,replica.arms[i]));
  for(const k of ['source','fingerprint','node'])assert.equal(before.manifest[k],after.manifest[k]);
  const arms=[...replica.arms,...student.arms];
  const {order,perGame}=interaction(...arms);
  const indices=arms.map(a=>new Map(a.rows.map(r=>[r.code,r])));
  const labels=new Map(after.rows.map(t=>[t.code,t]));
  const rows=perGame.map(t=>{
    const runs=indices.map(m=>m.get(t.code));
    for(const i of [0,1])assert.equal(runs[i].memoryDigest,runs[i+2].memoryDigest);
    const {demonstrated,kinship,mentorKin,described,levels:available}=labels.get(t.code);
    const changed=runs[1].hash!==runs[3].hash;
    return {...t,available,demonstrated,kinship,mentorKin,described,changed};
  });
  const metrics=arms.map(({manifest,summary,proof})=>{
    const {finished,won,gestures,undo,reset,cpuUs,counters}=summary;
    return {policy:manifest.policy,finished,won,gestures,undo,reset,cpuUs,counters,proof};
  });
  return {historical:old.manifest,replicated,source:after.manifest.source,
    fingerprint:after.manifest.fingerprint,mentors:after.mentors,partition:after.partition,
    order,metrics,summary:progress(rows,target),rows};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [reference,replica,student,target,output]=process.argv.slice(2);
  const report=await evaluate(read(reference),read(replica),read(student),Number(target));
  if(output)save(output,report);
  console.log(report.summary);
  if(!report.summary.met)process.exitCode=1;
}
