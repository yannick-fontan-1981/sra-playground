import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GAME_CATALOG} from '../../../../src/games/catalog.ts';
import {historicalReplayReferences,replayCampaignBudgets} from '../../../../scripts/sic-replay-budgets.mjs';
const read = path => JSON.parse(readFileSync(path,'utf8'));
const h=historicalReplayReferences(read('docs/architecture/sic-v8-level6-campaign-7bb9f152.json'));
const more=read('docs/architecture/sic-replay-reference-levels-20261126.json');
const ref=read(new URL('reference.json',import.meta.url));
const lots=read(new URL('lots.json',import.meta.url));
const games=lots.flatMap(x=>x.codes.split(',')).sort();
assert.equal(lots.length,26);
assert.deepEqual(games,Object.keys(ref).sort());
assert.deepEqual(games,GAME_CATALOG.filter(g=>g.group!=='custom_4'||/^SS0[1-9]$/.test(g.code)).map(g=>g.code).sort());
assert.equal(games.length,109);
assert.equal(Object.values(ref).flat().length,708);
for(const [code,arr] of Object.entries(ref)){
 assert.equal(GAME_CATALOG.find(g=>g.code===code).levels,arr.length,code);
 const expected=replayCampaignBudgets(code,arr.length,h,more);
 arr.forEach(([a,t,m,b],i)=>{assert.equal(expected[i].actions,m);assert.equal(expected[i].activeTimeMs,b);assert.equal(t.length,64)});
}
const [path,label,sha]=process.argv.slice(2);
if (!path) console.log(JSON.stringify({include:lots}));
else {
 const selection=label==='all'?lots:lots.filter(l=>l.label===label);
 assert.ok(selection.length);
 const runs=[];
 for(const lot of selection) {
  const dir=label==='all'?path+'/rs05b-'+lot.label:path;
  assert.equal(readFileSync(dir+'/source.sha','utf8').trim(),sha);
  const rows=readFileSync(dir+'/strict.jsonl','utf8').trim().split(/\r?\n/).map(line=>JSON.parse(line));
  assert.deepEqual(rows.map(r=>r.code),lot.codes.split(','));
  runs.push(...rows);
 }
 let total=0,delta=0,n=0;
 for(const r of runs){
  const target=ref[r.code];
  assert.equal(r.mode,'sic');assert.equal(r.parallelWorkers,1);
  assert.equal(r.reason,'target_levels_completed',r.code);assert.equal(r.target,target.length);
  assert.equal(r.levels,target.length);assert.equal(r.actions,r.authority);
  assert.equal(r.levelStats.length,target.length);
  for(const [i,l] of r.levelStats.entries()){
   const [actions,hash,cap,ms]=target[i];
   assert.ok(l.won&&l.level===i+1&&l.actions<=cap&&l.scoredMs<=ms);
   assert.equal(l.budget.actions,cap);assert.equal(l.budget.activeTimeMs,ms);
   total+=l.actions;delta+=l.actions-actions;n++;
   if(l.prefixHash!==hash || l.actions!==actions)console.log(r.code,l.level,actions,l.actions);
  }
 }
 console.log({games:runs.length,levels:n,total,delta});
}
