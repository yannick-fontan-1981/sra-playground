import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,digest,sum} from './harness.mjs';
import {examine} from './role-retention.mjs';
import {effort} from '../../src/gsa/factors/role-ensemble.mjs';
import {receiverBudget} from '../../src/gsa/factors/latent-receiver.mjs';

export function probeRecord(row){
  const trials=[];
  let submitted=0;
  const stats=row.stats;
  assert(stats.projected<=stats.framed*effort.search);
  assert(stats.branches<=stats.framed*effort.branches);
  for(const [i,d]of row.decisions.entries()){
    const condition=d.q.condition;
    if(!condition)continue;
    submitted++;
    assert(condition.conditions.length);
    const r=d.answer.condition;
    if(condition.trials!=null){
      assert(condition.trials<=receiverBudget.trials);
      assert(condition.alternatives<=condition.trials);
      if(r?.matching)assert(r.matching<=condition.alternatives);
    }
    if(!r)continue;
    const {level}=row.steps[i];
    const changed=r.changed.length>0;
    const purposeful=d.proof.investigation==='condition';
    const recovered=!r.nominal&&r.matching>0;
    const following=row.decisions.slice(i+1,row.proof.reached[level-1]??row.steps.length);
    const resumed=following.findIndex(x=>!x.proof.investigation);
    const terminal=following.at(-1);
    const won=!!terminal?.credit&&terminal.terminal;
    trials.push({step:i+1,level,purposeful,changed,recovered,
      forecast:condition.distinct,exposed:r.exposed,depth:r.depth,
      won,resumed:resumed<0?null:resumed+1,after:following.length});
  }
  assert.equal(stats.formulated,submitted);
  assert.equal(stats.performed,trials.filter(t=>t.changed).length);
  assert.equal(stats.recovered,trials.filter(t=>t.recovered).length);
  return trials;
}
export function checkExposure(group){
  const arms=examine(group,'exposure');
  for(const arm of group.summaries)for(const [j,row]of arm.records.entries()){
    const ref=arms.base.records[j];
    assert.equal(row.seed,ref.seed);
    assert.equal(row.opening,ref.opening);
    assert.equal(row.levels,ref.levels);
  }
  const outcomes=group.summaries.map(s=>{
    const trials=s.records.flatMap(t=>probeRecord(t));
    const total=k=>sum(s.records,r=>r.stats[k]);
    const deltas=s.records.map((t,j)=>t.won-arms.base.records[j].won);
    return {name:s.name,finished:s.finished,won:s.won,moves:s.moves,wonLevels:deltas.filter(v=>v>0).reduce((n,v)=>n+v,0),
      lostLevels:deltas.filter(v=>v<0).reduce((n,v)=>n-v,0),
      projected:total('projected'),branches:total('branches'),imagined:total('imagined'),sought:total('seeking'),
      paths:total('approachedCondition'),paid:trials.filter(t=>t.purposeful&&t.changed).length,
      recovered:trials.filter(t=>t.recovered).length,unmasked:trials.filter(t=>t.exposed).length,
      resumed:trials.filter(t=>t.purposeful&&t.exposed&&t.resumed!=null).length,
      finishes:trials.filter(t=>t.purposeful&&t.exposed&&t.resumed!=null&&t.won).length};
  });
  const hashes=t=>t.records.map(r=>digest(r.steps));
  return {outcomes,total:sum(group.summaries,t=>t.moves),
    passiveAgreement:hashes(arms.change).every((v,i)=>v===hashes(arms.imagine)[i])};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const file=process.argv[2]??'docs/unified/evidence/U613d-isolated.json.gz';
  const {outcomes,total,passiveAgreement}=checkExposure(read(file));
  console.table(outcomes);
  console.log({total,passiveAgreement});
}
