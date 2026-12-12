import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const dir=process.argv[2], read=p=>readFileSync(join(dir,p),'utf8');
const sha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const expected=JSON.parse(readFileSync(new URL('../campaign-2/baseline.json',import.meta.url))).rows;
const left=new Set(expected.map(x=>x.game)), results=[], receipts=[];
for(const name of readdirSync(dir).filter(x=>/^strict-\d+\.jsonl$/.test(x)).sort()){
  assert.equal(read(name+'.sha').trim(),sha);
  const raw=read(name);
  receipts.push([name,createHash('sha256').update(raw).digest('hex')]);
  for(const row of raw.trim().split('\n')){
    const r=JSON.parse(row), code=r.code;
    assert.ok(left.delete(code),code);
    const ref=JSON.parse(readFileSync('docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/'+code+'.json'));
    assert.deepEqual([r.mode,r.parallelWorkers,r.reason,r.authority,r.actions,r.levels,r.target,r.recoveries],
      ['sic',1,'target_levels_completed',ref.actions,ref.actions,ref.target,ref.target,{reset:0,undo:0}],code);
    assert.equal(r.trace,ref.trace,code);
    for (const key of ['series','pathKinds','decisions','resumes']) assert.deepEqual(r[key],ref[key],code+' '+key);
    assert.equal(r.effects.length,r.actions);
    let richer=0;
    for(const [i,e] of r.effects.entries()){
      const prior=ref.effects[i], at=code+' A'+(i+1);
      assert.equal(e.length,10,at);
      assert.deepEqual(e.slice(0,9),prior.slice(0,9),at);
      assert.ok(e[9]===prior[9] || (Number.isInteger(e[9]) && Number.isInteger(prior[9]) && e[9]>prior[9]),at+' evidence');
      if(e[9]>prior[9]) richer++;
    }
    assert.equal(r.levelStats.length,ref.target);
    const levels=r.levelStats.map(({level,actions,won,scoredMs,activeMs,prefixHash,budget,ms},i)=>{
      const original=ref.levelStats[i];
      assert.deepEqual([level,actions,won,prefixHash,budget.actions,budget.activeTimeMs],
        [i+1,original.actions,true,original.prefixHash,original.budget.actions,original.budget.activeTimeMs],code+' L'+level);
      assert.deepEqual(budget,original.budget,code+' L'+level+' budget');
      assert.ok([activeMs,ms,scoredMs].every(n=>Number.isFinite(n)&&n>=0));
      assert.ok(actions<=budget.actions && activeMs<=budget.activeTimeMs && scoredMs<=budget.activeTimeMs,code+' L'+level);
      return {level,actions,scoredMs,activeMs,ms,cap:budget.activeTimeMs,limit:budget.actions,prefixHash};
    });
    results.push({code,richer,trace:r.trace,levels});
  }
}
assert.equal(left.size,0,[...left].join(','));
const all=results.flatMap(x=>x.levels);
const totals={games:results.length,levels:all.length,actions:all.reduce((s,x)=>s+x.actions,0),ms:all.reduce((s,x)=>s+x.ms,0)};
assert.deepEqual([totals.games,totals.levels,totals.actions],[22,143,3888]);
writeFileSync(join(dir,'strict-summary.json'),JSON.stringify({sha,receipts,totals,results})+'\n');
console.log(totals);
