import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [folder,destination]=process.argv.slice(2);
const read=name=>readFileSync(join(folder,name),'utf8');
const json=name=>JSON.parse(read(name));
const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
function nativeTarget(a,b,isolated){
  const rows=[a,b].map(key=>json(key+'.jsonl'));
  for(const row of rows){
    assert.equal(row.code,'SS08');
    assert.equal(row.authority,row.actions);
    assert.equal(row.isolated,isolated);
    assert.equal(row.target,isolated?1:8);
    assert.equal(row.levelStats.reduce((s,l)=>s+l.actions,0),row.actions);
    assert.equal(row.levels,row.levelStats.filter(l=>l.won).length);
    for(const l of row.levelStats){
      assert.equal(l.budget.actions,160);assert.equal(l.budget.activeTimeMs,180000);
    }
  }
  return {equalTrajectory:rows[0].trace===rows[1].trace,arms:rows.map(row=>({
    levelsWon:row.levels,actions:row.actions,reason:row.reason,trajectory:row.trace,
    levels:row.levelStats.map(l=>({level:isolated??l.level,won:l.won,actions:l.actions,prefixHash:l.prefixHash})),
    lastStrategies:row.effects.slice(-row.levelStats.at(-1).actions).reduce((t,e)=>{t[e[6]]=(t[e[6]]??0)+1;return t;},{}),
  }))};
}
function habitat(){
  const a=json('native-previous.json'),b=json('native-candidate.json');
  assert.equal(a.seed,b.seed);assert.equal(a.budget,b.budget);assert.equal(a.results.length,32);
  assert.deepEqual(a.results.map(x=>x.id),b.results.map(x=>x.id));
  const gains=[],losses=[];
  for(const [i,x] of a.results.entries()){
    const y=b.results[i];assert.ok(x.actions<=a.budget && y.actions<=a.budget);
    if(x.won!==y.won)(y.won?gains:losses).push(x.id);
  }
  return {arms:[a,b].map(v=>({wins:v.results.filter(x=>x.won).length,actions:v.results.reduce((s,x)=>s+x.actions,0),
    probes:v.results.reduce((s,x)=>s+x.probes,0),hash:hash(v.results)})),gains,losses,seed:a.seed,budget:a.budget};
}
const historicalArms=['2af85797','dc0ac236'].map(tag=>{
  const summary=json(tag+'/summary.json'),plan=json(tag+'/plan.json');
  assert.ok(summary.source.startsWith(tag));assert.equal(summary.matrixResult,'success');assert.equal(summary.rawResults,107);
  assert.equal(summary.categories.harness_error+summary.categories.missing,0);
  const rows=new Map(read(tag+'/results.jsonl').trim().split(/\r?\n/).map(s=>{const x=JSON.parse(s);return [x.code,x];}));
  assert.deepEqual([...rows.keys()].sort(),[...plan.codes].sort());assert.equal(rows.size,107);
  return {summary,rows};
});
const historical={arms:[],lost:[],gained:[],changedActions:[],changedTrajectory:[],missingFullTrajectory:[],unsettled:[]};
for(const {summary,rows} of historicalArms)historical.arms.push({
  sha:summary.source,run:summary.runId,categories:summary.categories,
  levels:[...rows.values()].reduce((s,x)=>s+x.levels,0),actions:[...rows.values()].reduce((s,x)=>s+x.actions,0)
});
for(const [code,x] of historicalArms[0].rows){
  const y=historicalArms[1].rows.get(code);
  assert.equal(y.target,x.target);assert.equal(x.authority,x.actions);assert.equal(y.authority,y.actions);
  for(let i=0;i<Math.min(x.levelStats.length,y.levelStats.length);i++)assert.deepEqual(x.levelStats[i].budget,y.levelStats[i].budget);
  if(y.levels!==x.levels)historical[y.levels<x.levels?'lost':'gained'].push({code,from:x.levels,to:y.levels});
  if(y.actions!==x.actions)historical.changedActions.push({code,from:x.actions,to:y.actions});
  if(!x.trace||!y.trace)historical.missingFullTrajectory.push(code);
  else if(y.trace!==x.trace)historical.changedTrajectory.push(code);
  if(y.levels!==y.target||x.levels!==x.target)historical.unsettled.push({code,prior:x.reason,candidate:y.reason});
}
const archivePath='0f787d8f:docs/diagnostics/sic-coexistence-703cd1c3/qualification.json';
const archive=JSON.parse(execFileSync('git',['show',archivePath],{encoding:'utf8'}));
historical.previousCertified={sha:archive.candidate,run:archive.run,levels:0,actions:0,changedLevelCounts:[],changedActionCounts:[]};
for(const [code,old] of Object.entries(archive.games)){
  const current=historicalArms[1].rows.get(code);
  historical.previousCertified.levels+=old.levels;historical.previousCertified.actions+=old.actions;
  if(current.levels!==old.levels)historical.previousCertified.changedLevelCounts.push({code,from:old.levels,to:current.levels});
  if(current.actions!==old.actions)historical.previousCertified.changedActionCounts.push({code,from:old.actions,to:current.actions});
}
const paired=nativeTarget('base','challenger'),cold=nativeTarget('coldbase','coldchallenger',8),native=habitat();
const reserve=json('audit.json');assert.deepEqual(reserve.families,json('reserve.json').families);
const repeated={};
for(const [key,name,comparison] of [['n7','cycles',paired],['n8','cycles8',cold]]){
  const row=json(name+'.jsonl');assert.equal(row.trace,comparison.arms[1].trajectory);
  repeated[key]=row.publicRecurrence.at(-1);
}
const wa=['wa-prior','wa-candidate'].map((name,i)=>{
  const row=json(name+'.jsonl'),official=historicalArms[i].rows.get('WA30');
  assert.equal(row.code,'WA30');assert.equal(row.actions,row.authority);assert.equal(row.target,9);
  for(const [j,l] of row.levelStats.entries())assert.deepEqual(l.budget,official.levelStats[j].budget);
  return {levels:row.levels,actions:row.actions,reason:row.reason,trajectory:row.trace,
    prefixHashes:row.levelStats.map(l=>l.prefixHash)};
});
historical.wallTimeReplays=wa;
const failures=[];
if([paired,cold].some(r=>r.arms[1].levelsWon<r.arms[0].levelsWon))failures.push('target_regression');
if(wa[0].levels>wa[1].levels)failures.push('isolated_historical_regression');
if(Object.values(reserve.families).some(f=>f.active.lost))failures.push('previously_solved_reserved_episode_lost');
if(native.losses.length||historical.lost.length)failures.push('native_or_historical_regression');
const report={candidate:historical.arms[1].sha,promotable:!failures.length,failures,paired,cold,native,reserve,historical,repeated};
writeFileSync(destination,JSON.stringify(report,null,2)+'\n',{flag:'wx'});
