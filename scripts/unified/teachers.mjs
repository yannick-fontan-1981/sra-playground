// Archival analysis only. No action or solver internals leave this script.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { evidence, read, save, sum, game } from './harness.mjs';

const revision='9c10ff97d6c2c4fd4253fddbfe3b6817598c5489';
const gsa='U43-native';
const learners=new Map(read(evidence+gsa+'-runs.json.gz').rows.map(r=>[r.code,r]));
const sources={};
function results(folder,base) {
  const path='docs/architecture/sic-public-'+folder+'-20261127/'+base+'-native.jsonl.gz';
  const data=execFileSync('git',['show',revision+':'+path],{maxBuffer:128<<20});
  sources[path]=createHash('sha256').update(data).digest('hex');
  return gunzipSync(data).toString().trim().split('\n').map(line=>{
    const {code,mode,levelStats:levels,target,authority,actions,reason,levels:won}=JSON.parse(line);
    assert.equal(mode,'sic');
    assert.equal(authority,actions);
    assert.equal(levels.at(-1).acquiredRecords,actions);
    assert.equal(sum(levels,t=>t.actions),actions);
    assert.equal(levels.filter(t=>t.won).length,won);
    assert.equal(target,game.get(code).levels);
    const budgets=levels.map((t,i)=>{
      assert.equal(t.level,i+1);
      assert.equal(t.won,i<won);
      assert(t.actions<=t.budget.actions);
      return t.budget.actions;
    });
    return {code,target,won,actions,budgets,reason,activeMs:sum(levels,t=>t.activeMs)};
  });
}
const rows=[];
for(const [folder,name]of [['completion','baseline'],['outlet','baseline-spor'],
  ['mixtures','baseline-trcp'],['surface-passages','baseline-etag']]){
  for(const before of results(folder,name)){
    const {code}=before;
    const [after]=results(folder,code.toLowerCase());
    const learner=learners.get(code);
    assert.equal(after.code,code);
    assert.deepEqual(after.budgets.slice(0,before.budgets.length),before.budgets);
    const sameCaps=after.budgets.every((n,i)=>n===game.get(code).budgets[i]);
    rows.push({folder,code,before,after,change:after.won-before.won,
      learner:{won:learner.won,actions:learner.steps.length,sameCaps}});
  }
}
const report={revision,sources,gsa,rows};
const output=evidence+'U48-teachers.json';
if(process.argv.includes('--write'))save(output,report);
else assert.deepEqual(report,read(output));
for(const {code,before,after,change,learner}of rows)console.log(code,before.won,after.won,change,learner);
