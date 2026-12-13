// Only a winning trace from the synchronized commit can replace the historical
// route in the browser. Original budgets and the F reference remain immutable.
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
export const head='563bdab7d91f5842d562db03939baeca4e0ebb85';
export function synchronized(f,dir) {
  if(!dir) return f;
  const read=n=>readFileSync(join(dir,n),'utf8').trim();
  const reports=readdirSync(dir).filter(n=>/^strict-\d+\.jsonl$/.test(n)).flatMap(n=>{
    assert.equal(read(n+'.sha'), head);
    return read(n).split('\n').map(x=>JSON.parse(x));
  });
  assert.equal(new Set(reports.map(x=>x.code)).size,reports.length);
  assert.equal(reports.filter(x=>x.code===f.code).length,1);
  const r=reports.find(x=>x.code===f.code);
  assert.deepEqual([r.mode,r.parallelWorkers,r.reason,r.authority,r.levels,r.target,r.recoveries,r.effects.length],
    ['sic',1,'target_levels_completed',r.actions,f.target,f.target,{reset:0,undo:0},r.actions]);
  assert.equal(r.levelStats.length,f.target);
  for(const [i,l] of r.levelStats.entries()){
    const prev=f.levelStats[i];
    assert.deepEqual([l.level,l.won,l.budget],[i+1,true,prev.budget]);
    assert.ok(l.actions<=prev.budget.actions && l.activeMs<=prev.budget.activeTimeMs && l.scoredMs<=prev.budget.activeTimeMs);
  }
  const old=JSON.parse(read(f.code+'-ordinary.json'));
  assert.equal(old.sha,head);
  if(old.verified) {
    assert.deepEqual([r.actions,r.trace],[f.actions,f.trace]);
    return f;
  }
  assert.notEqual(r.trace,f.trace);
  assert.equal(old.solved,r.target);
  assert.equal(old.actions,r.actions);
  return {...r,sourceSha:head,previousTrace:f.trace};
}
