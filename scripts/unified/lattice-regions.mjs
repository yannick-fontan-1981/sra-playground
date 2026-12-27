import assert from 'node:assert/strict';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {verifyBatches} from './transfer-score.mjs';
import {interaction} from './factored-results.mjs';
import {replay} from './replay.mjs';

const [op,tag='U200b']=process.argv.slice(2);
assert(['--write','--check','--replay'].includes(op)&&/^U\d+[a-z]+$/.test(tag));
const file=evidence+tag+'-',panel=read(file+'results.json.gz');
const {arms}=panel;
const all=arms.at(-1);
const order=['withoutgridframes','withoutsecondaryframes','withoutprimaryframes',''];
assert.deepEqual(arms.map(t=>t.manifest.policy),order.map(x=>all.manifest.policy+x));
const cohort=all.rows.map(t=>t.code);
assert.deepEqual(interaction(...arms),panel.factorial);
const sources=arms.map(t=>{
  for(const k of ['source','node','fingerprint','view'])assert.equal(t.manifest[k],all.manifest[k]);
  return verifyBatches(t,[cohort]);
});
const rows=[];
for(const code of cohort){
  const cases=sources.map(group=>group.get(code));
  const conditions=[];
  for(const [i,r]of cases.entries()){
    for(const k of ['opening','seed','levels','memoryDigest'])assert.equal(r[k],cases[0][k]);
    const a=r.learning.gridAudit;
    assert.equal(a.withhold,i===0);
    assert.equal(a.cut??0,[0,2,1,0][i]);
    if(i===0)assert.equal(a.returned,0);
    if(i===3)assert.equal(a.returned,a.positive);
    if(op==='--replay')assert.equal((await replay(r)).physical,r.physical);
    conditions.push({policy:r.policy,won:r.won,gestures:r.steps.length,cpuUs:r.cpuUs,
      physical:r.physical,reset:r.steps.filter(t=>t.action==='reset').length,
      undo:r.steps.filter(t=>t.action==='undo').length,measurement:a});
  }
  const [none,first,rest,both]=cases;
  rows.push({code,levels:both.levels,conditions,
    interaction:both.won-first.won-rest.won+none.won,paths:new Set(cases.map(t=>t.physical)).size});
}
const result={manifest:all.manifest,proof:digest(panel),gestures:sum(rows,t=>sum(t.conditions,c=>c.gestures)),rows};
if(op==='--write')save(file+'zones.json',result);
else assert.deepEqual(result,read(file+'zones.json'));
console.log(result.gestures);
for(const r of rows)console.log(r.code,r.conditions.map(t=>t.won+'@'+t.gestures).join(' '),r.interaction,r.paths);
