// Independent audit of the complete pilot. All interventions here were
// actually paid for in the trace, including both host restarts.
import assert from 'node:assert/strict';
import {replay} from './replay.mjs';
import {evidence,read,digest,save,sum} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {ground} from '../../src/gsa/factors/setting-grounding.mjs';
import {stateOf} from '../../src/gsa/factors/setting-pairs.mjs';

const key='U194g';
const raw=read(evidence+key+'-results.json.gz');
const path=evidence+key+'-comparison.json';
const rows=raw.arms.map(arm=>{
  assert.equal(arm.rows.length,1);
  return arm.rows[0];
});
const policies=['commands','settingswithoutlexicon','settingswithoutsettinglinks',
  'settingswithoutsettingroles','settingswithoutsettingmemory','settingswithoutsettingplan',
  'settingswithoutsettingbatch','settingswithoutexperiments','settings'];
assert.deepEqual(rows.map(r=>r.policy),policies.map(s=>'counted-factored'+s));
assert.equal(new Set(rows.map(r=>digest([r.seed,r.opening,r.code,r.levels,r.source]))).size,1);
const full=rows.at(-1);
const samples=[];
const rolls=[];
for(const r of rows){
  const proof=await replay(r,r===full?(b,n,i,t,frames)=>samples.push({b,n,t,images:frames?.length}):undefined);
  assert.equal(proof.physical,r.physical);
  assert.deepEqual(proof.reached,r.reached);
  const intents=r.intents.filter(t=>t.inference?.law==='delayedSettings');
  const actions=r.steps.map(s=>s.action);
  const first=r.steps.findIndex((s,i)=>!full.steps[i]||digest(s)!==digest(full.steps[i]));
  const byLevel=Array.from({length:r.levels},(_,j)=>r.steps.filter(s=>s.level===j+1).length);
  rolls.push({policy:r.policy,won:r.won,gestures:r.steps.length,byLevel,
    clicks:actions.filter(x=>x===6).length,turns:actions.filter(x=>x===5).length,
    resets:actions.filter(x=>x==='reset').length,undos:actions.filter(x=>x==='undo').length,
    firstDifference:first<0?null:first+1,
    claims:intents.length,commits:intents.filter(t=>t.inference.commit).length,
    supported:intents.filter(t=>t.response?.ok).length,cpuUs:r.cpuUs,physical:proof.physical});
}
const indices=samples.flatMap(({t},i)=>t.action==='reset'?[i]:[]);
assert.equal(indices.length,2);
const [a,b]=indices;
assert.equal(a+2,b);
const pair=samples.slice(a-1,b+3);
assert.deepEqual(pair.map(s=>s.t.action),[6,'reset',5,'reset',6,5]);
assert.deepEqual(pair[0].t.point,pair[4].t.point);
assert.equal(digest(pair[0].b),digest(pair[1].n));
assert.equal(digest(pair[0].b),digest(pair[3].n));
assert.equal(digest(pair[0].n),digest(pair[4].n));
const records=[];
let memory;
for(const {b:before,n,t,images} of samples.slice(0,b+3)){
  const scene=ground(scan(before.frame),memory);
  assert(scene);
  memory=scene.memory;
  if(n.level!==before.level)memory={...memory,live:false};
  if(records.length>=a-1){
    const next=ground(scan(n.frame),memory);
    assert(next);
    records.push({step:records.length+1,level:t.level,action:t.action,point:t.point,images,
      before:digest(before),after:digest(n),start:stateOf(scene),end:stateOf(next),
      observed:next.owners.map(owner=>owner.p)});
  }else records.push(null);
}
const contrast=records.slice(a-1);
const start=contrast[0].start;
for(const t of contrast)assert.deepEqual(t.start,start);
for(const t of contrast.slice(0,-1))assert.deepEqual(t.end,start);
const withChoice=contrast.at(-1).end;
assert.notDeepEqual(withChoice.places,start.places);
assert.notDeepEqual(withChoice.bags,start.bags);
assert.deepEqual(withChoice,full.intents[b+3].inference.state);
const out={source:full.source,code:full.code,levels:full.levels,rolls,replayed:sum(rolls,x=>x.gestures),
  contrast,experiment:full.learning.omissions};
const canonical=JSON.parse(JSON.stringify(out));
if(process.argv[2]==='--write')save(path,canonical);
else assert.equal(process.argv[2],'--check');
assert.deepEqual(read(path),canonical);
console.log(out.replayed,contrast.map(t=>t.step),rolls.map(r=>r.won));
