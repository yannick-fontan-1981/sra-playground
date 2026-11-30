
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const row=JSON.parse(readFileSync(process.argv[2],'utf8').trim());
const {audit,checkpoints,effects}=row;
assert.equal(audit.length,row.actions);
assert.deepEqual(audit.map((x,i)=>x[0]-(i+1)),audit.map(()=>0));
const counts=xs=>Object.fromEntries([...new Map(xs.map(x=>[x,0])).keys()].map(x=>[x,xs.filter(y=>y===x).length]).sort((a,b)=>b[1]-a[1]));
const visited=new Map(); const examples=[];
for(const [t,level,id,data,before,after,packet,frames,stationary,family,strategy] of audit){
 const k=JSON.stringify([before,id,data,after,packet]);
 if(visited.has(k)) visited.get(k).turns.push(t);
 else visited.set(k,{turns:[t],id,strategy});
}
for(const value of visited.values()) if(value.turns.length>1) examples.push(value);
const top=examples.sort((a,b)=>b.turns.length-a.turns.length).slice(0,3);
const decoded=checkpoints.filter(x=>x.kind==='decoded');
const pair=x=>x.actors+'/'+x.goals;
const indexByRevision=new Map(checkpoints.map(x=>[Number(/revision:(\d+)/.exec(x.ref)?.[1]),x]));
const first=checkpoints[0]??{};
const compact=x=>{const {ref,...y}=x; return y;};
const changed=Object.entries(counts(effects.map(x=>x[2]===0?'stationary':'changed')));
const report={code:row.code,sha:process.env.GITHUB_SHA,actions:row.actions,wins:row.levels,hash:row.levelStats[0].prefixHash,
  reasons:row.reason,recoveries:row.recoveries,frames:new Set(audit.map(x=>x[4])).size,
  same:audit.filter(x=>x[8]).length,repeated:audit.length-visited.size,
  firstRepeat:top.length?Math.min(...examples.map(x=>x.turns[1])):null,
  variants:top, families:counts(audit.map(x=>x[9])),strategies:counts(audit.map(x=>x[10])),tail:counts(audit.slice(-30).map(x=>x[10])),
  first12:audit.slice(0,12).map(x=>[x[0],x[2],x[8],x[10]]),checkpointCount:checkpoints.length,
  gates:counts(checkpoints.map(x=>x.kind)),roster:counts(decoded.map(pair)),
  firstDecoded:decoded[0]?compact(decoded[0]):null,opening:compact(first),
  lastDecoded:decoded.length?compact(decoded.at(-1)):null,
  planned:counts(decoded.map(x=>x.planned)),offers:counts(decoded.map(x=>x.offer)),
  maxDirections:Math.max(0,...decoded.map(x=>x.directions.filter(n=>n>0).length)),
  direct:decoded.filter(x=>x.oneActorGoalRoute).length,
  withRelay:decoded.filter(x=>x.relay).length,reflected:decoded.filter(x=>x.reflected).length,
  changed,
  reacquisitions:counts(audit.filter(x=>x[10]==='calibrate_actor_action').map(x=>x[2])),
  sizes:counts(audit.map(x=>x[11]?.planned??null))};
writeFileSync(process.argv[3],JSON.stringify(report)+'\n');
