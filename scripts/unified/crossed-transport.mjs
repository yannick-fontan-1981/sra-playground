// A comparison of authenticated aggregate verdicts. Never open or join
// individual runs in the masked panel. Counts of calls are descriptive.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {read,save,digest} from './harness.mjs';

export const crossed=['base','transport','resumption','joint'];
const root='docs/unified/evidence/';
const protocol=read(root+'U587a-protocol.json');
const {arms}=protocol;
const tags=['U587w','U587x','U587y','U587z'];
const metrics=['finished','won','gestures','undo','reset'];
const same=(source,target)=>({scores:source.footprint===target.footprint,
  trajectories:source.trajectory===target.trajectory});

export function interaction(t){
  const [base,a,b,both]=t;
  assert.equal(t.length,4);
  assert(t.every(Number.isSafeInteger));
  const first=a-base,second=b-base,joint=both-base;
  return {transport:first,resumption:second,total:joint,
    transportGivenResumption:both-b,resumptionGivenTransport:both-a,
    interaction:both-a-b+base};
}

export function checkGroup(results,anchor,source){
  assert.equal(results.length,4);
  const base=results[0];
  assert.equal(base.baseline.identical,true);
  assert.deepEqual(same(base,anchor),{scores:true,trajectories:true});
  const rows=[];
  const sha=/^[0-9a-f]{64}$/;
  assert.match(source,/^[0-9a-f]{40}$/);
  for(const [i,v] of results.entries()){
    const name=crossed[i],{totals:t,baseline:b,qualification:q,cost,code,families}=v;
    assert.equal(v.source,source);
    assert.equal(v.policy,'counted-factored'+arms[name]);
    assert.equal(v.examined,138);assert.equal(t.games,v.examined);assert.equal(t.levels,931);
    assert.equal(v.reference,base.reference);assert.equal(v.prior,base.prior);
    assert.equal(b.key,'U447z');assert.equal(b.base,anchor.footprint);assert.equal(b.baseSteps,anchor.trajectory);
    assert.equal(q.against,b.key);
    assert.equal(t.won,anchor.totals.won+b.gains-b.losses);
    assert.equal(t.finished,anchor.totals.finished+b.additions.length-b.lost);
    assert.equal(b.accepted,b.losses===0&&v.lostGames===0&&v.lostLevels===0);
    assert.equal(b.better+b.worse+b.unchanged,138);
    assert.equal(b.identical,v.trajectory===anchor.trajectory);
    assert.equal(code.literalMatches.length,0);
    assert.equal(code.manifest,base.code.manifest);
    assert.equal(families.schema,base.families.schema);
    assert.equal(families.panel,138);assert.equal(families.actions,t.gestures);
    assert(v.replay.length>0&&v.replay.every(h=>sha.test(h)));
    assert(sha.test(v.trajectory)&&sha.test(v.footprint));
    rows.push({tag:tags[i],name,policy:v.policy,finished:t.finished,won:t.won,gestures:t.gestures,
      cpuUs:cost.cpuUs,undo:cost.undo,reset:cost.reset,gainedLevels:b.gains,lostLevels:b.losses,
      gainedGames:b.additions.length,lostGames:b.lost,
      historicLosses:{games:v.lostGames,levels:v.lostLevels},
      eligible:q.eligible.length,paired:q.accepted,scoreHash:v.footprint,
      trajectoryHash:v.trajectory,receipt:digest(v)});
  }
  const comparisons=[];
  for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++)
    comparisons.push({first:rows[i].name,second:rows[j].name,...same(results[i],results[j])});
  return {source,protocol:digest(protocol),manifest:base.code.manifest,
    scope:'Aggregate experimental interaction on the historical native panel. No speed inference from one timing per arm. No independent transfer inferred from existing successes.',
    anchor:'U447z',trials:rows,replayed:rows.reduce((n,t)=>n+t.gestures,0),comparisons,
    effects:Object.fromEntries(metrics.map(k=>[k,interaction(rows.map(v=>v[k]))]))};
}
export function crossedTransport(){
  const evidence=k=>read(root+k+'-verdict.json');
  return checkGroup(tags.map(evidence),evidence('U447z'),read(root+'U587f-convergence.json').source);
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const out=crossedTransport();
  const file=root+'U587z-comparison.json';
  if(process.argv[2]==='--save')save(file,out);
  else assert.deepEqual(out,read(file));
  for(const t of out.trials)console.log(t.name,t.finished,t.won,t.gestures,t.undo,t.reset,t.lostLevels,t.gainedLevels,t.cpuUs);
  console.log(out.effects,out.replayed);
}
