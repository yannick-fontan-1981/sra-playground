import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
const load=key=>JSON.parse(readFileSync(join(process.argv[2],key+'.jsonl'),'utf8'));
const complete=load('ss11-cont');
const outcome=t=>[t.action,t.data??null,t.outcome.observation_ref.split(':frame:').at(-1)];
const firstDifference=(a,b)=>{
  const n=a.findIndex((ticket,i)=>i<b.length&&JSON.stringify(outcome(ticket))!==JSON.stringify(outcome(b[i])));
  return n<0?null:n+1;
};
const evidence=complete.executedTickets[35].outcome.observation_ref;
assert.match(evidence,/:epoch:1:revision:37:frame:/);
for(const level of [2,3])assert.ok(complete.executedTickets.find(t=>t.level===level).actorPlan.evidence.includes(evidence));
const results={};
for(const name of ['ss11-cont','access','memory','memory-l3','ss11-frontier']){
 const run=load(name);
 assert.ok(run.code==='SS11'&&run.solver==='sic'&&run.start===1&&run.initialCompleted===0&&run.cap===240&&run.parallelWorkers===1);
 assert.equal(run.issued,run.sic);
 const levels=run.levels.map(({level,won,actions})=>({level,won,actions}));
 assert.equal(levels.reduce((sum,l)=>sum+l.actions,0),run.executedTickets.length);
 const first=firstDifference(complete.executedTickets,run.executedTickets);
 results[name]={first,levels,trajectory:run.trajectory};
}
console.log(JSON.stringify(results,null,2));
