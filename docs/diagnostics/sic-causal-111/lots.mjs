import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
const inventory=JSON.parse(readFileSync(new URL('repartition.json',import.meta.url)));
const i='docs/diagnostics/sic-raisonnement-symbolique/rs05i';
const {include,reference}=inventory;
const ids=include.flatMap(b=>b.codes.split(',')).sort();
const standard=JSON.parse(execFileSync(process.execPath,[i+'/campaign.mjs']));
assert.deepEqual(ids,standard.include.flatMap(b=>b.codes.split(',')).sort());
assert.equal(new Set(ids).size,111);
assert.deepEqual(ids,Object.keys(reference).sort());
const [dir,sha]=process.argv.slice(2);
if(!dir){console.log(JSON.stringify({include}));process.exit(0);}
const summary=[];
for(const b of include){
 const path=dir+'/causal-'+b.label+'/';
 assert.equal(readFileSync(path+'source.sha','utf8').trim(),sha);
 const rows=['non','oui'].map(k=>readFileSync(path+k+'.jsonl','utf8').trim().split(/\r?\n/).map(x=>JSON.parse(x)));
 for(const r of rows)assert.deepEqual(r.map(x=>x.code),b.codes.split(','));
 for(const [j,a] of rows[0].entries()){
  const c=a.code,z=rows[1][j],ref=reference[c];
  const valid=a.levels===1&&a.trace===ref.prefix&&a.actions===ref.actions;
  const checks=[a,z].every(t=>t.parallelWorkers===1&&t.mode==='sic'&&t.levelStats?.length===1&&t.levelStats[0].budget.actions===ref.budget.actions&&t.levelStats[0].budget.activeTimeMs===ref.budget.activeTimeMs);
  const removed=z.removed?.length===1&&z.removed[0].id===ref.primary&&z.removed[0].at===0&&!z.effects.some(e=>e[7]===ref.primary);
  const verdict=!valid||!checks||!removed||['error','harness_error'].includes(z.status)?'indetermine':z.levels!==1?(z.reason?.includes('time_budget')?'temps':'sans_credit'):z.trace===a.trace?'identique':z.actions<a.actions?'gain':z.actions>a.actions?'surcout':'autre';
  summary.push({code:c,lot:b.label,valid,checks,removed,verdict,reference:a.actions,withdrawn:z.actions,reason:z.reason,first:ref.primary,alternative:z.effects?.[0]?.[7],trace:z.trace});
 }
}
writeFileSync('bilan111.json',JSON.stringify(summary,null,2));
console.log(Object.entries(Object.groupBy(summary,x=>x.verdict)).map(([k,v])=>[k,v.length]));
