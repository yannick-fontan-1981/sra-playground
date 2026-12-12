import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {historicalReplayReferences,replayCampaignBudgets} from './scripts/sic-replay-budgets.mjs';
const json=p=>JSON.parse(readFileSync(p,'utf8'));
const h=historicalReplayReferences(json('docs/architecture/sic-v8-level6-campaign-7bb9f152.json'));
const more=json('docs/architecture/sic-replay-reference-levels-20261126.json');
const ref=json('qualification/ref396.json');
const games=json('qualification/lots.json').flatMap(x=>x.codes.split(',')).sort();
assert.deepEqual(games,Object.keys(ref).sort());
assert.equal(games.length,109);
assert.equal(Object.values(ref).flat().length,708);
for(const [code,arr] of Object.entries(ref)){
 const expected=replayCampaignBudgets(code,arr.length,h,more);
 arr.forEach(([a,t,m,b],i)=>{assert.equal(expected[i].actions,m);assert.equal(expected[i].activeTimeMs,b);assert.equal(t.length,64)});
}
if(process.argv[2]){
 const codes=process.argv[2].split(',');
 const results=readFileSync('receipts/strict.jsonl','utf8').trim().split('\n').map(x=>JSON.parse(x));
 assert.deepEqual(results.map(r=>r.code),codes);
 for(const r of results){
  const target=ref[r.code];
  console.log(r.code,r.reason,r.levels,r.actions,r.trace);
  assert.equal(r.target,target.length);
  assert.equal(r.mode,'sic');
  assert.equal(r.parallelWorkers,1);
  assert.equal(r.reason,'target_levels_completed');
  assert.equal(r.levels,target.length);
  assert.equal(r.actions,r.authority);
  assert.equal(r.levelStats.length,target.length);
  for(const [i,l] of r.levelStats.entries()){
   const [actions,hash,cap,ms]=target[i];
   assert.ok(l.won&&l.level===i+1&&l.actions<=cap&&l.scoredMs<=ms);
   assert.equal(l.budget.actions,cap);
   assert.equal(l.budget.activeTimeMs,ms);
   assert.equal(l.actions,actions);
   assert.equal(l.prefixHash,hash,r.code+' L'+l.level);
  }
 }
}
