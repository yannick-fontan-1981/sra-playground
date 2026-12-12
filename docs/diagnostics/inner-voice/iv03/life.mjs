// node --max-old-space-size=512 docs/diagnostics/inner-voice/iv03/life.mjs [--write]
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {fields} from './common.mjs';
import {capture} from './life-native.mjs';
import {observer,hash} from './life-observe.mjs';
import {controls,historical} from './life-controls.mjs';

const path=new URL('./life.json',import.meta.url);
const baseline=await capture();
const monitor=observer(), run=await capture(monitor.hook);
const {episodes,uses,first,ms}=monitor.report();
assert.deepEqual(run.series,baseline.series);
assert.deepEqual(run.plans,baseline.plans);
assert.deepEqual(run.fields,baseline.fields);
assert.deepEqual(run.series.map(l=>l.actions),[14,14,18]);
assert.ok(run.plans.every(([family,,steps,dependency])=>family==='sic_material_assembly' && steps===1 && !dependency));
assert.deepEqual(episodes.map(e=>e.summary.n),[35,36,37,38,45,46]);
assert.deepEqual(episodes.filter(e=>e.summary.trigger).map(e=>e.summary.n),[37,45]);
assert.deepEqual(uses,[{from:37,to:38,status:'used'},{from:45,to:46,status:'used'}]);
for(const {summary:s,pre} of episodes) {
  // Earlier text is rendered from the actual proposal before the game is called.
  const {why,check}=run.fields[s.n-1];
  assert.deepEqual(pre,{why,check});
  assert.ok(!s.trigger || (s.verdicts.fit==='confirmed' && s.verdicts.delivery==='not-tested'));
  if(!s.measured) assert.equal(s.verdicts.delivery,'confirmed');
}
const mutations=await controls(first);
const history=await historical();
const counts={};
for(const field of ['why','check','observed']) {
  counts[field]={};
  for(const f of run.fields) counts[field][f[field].status]=(counts[field][f[field].status]??0)+1;
}
const rows=episodes.map(({summary:s,pre,dialogue})=>{
  const use=uses.find(u=>u.from===s.n && u.status==='used');
  const native={...pre,observed:run.fields[s.n-1].observed};
  const display=fields({...dialogue,usedAt:use?'A'+use.to+' compares the selected marks with the earlier delivery before choosing the frame.':null});
  // The laboratory adds no admission. Carry native qualified phrases and their certificates intact.
  for(const [name,value] of Object.entries(native)) display[name]=value.status==='composed_qualified'?value:
    fields({[name]:value.text})[name];
  return {...s,criterion:run.plans[s.n-1][1],origin:run.fields[s.selected-1],display,
    revision:dialogue.revision?'proposed only':null};
});
const result={schema:'iv03.life.v1',runtime:'SIC, L1 to L3, Python game bridge',series:run.series,
  actions:run.fields.length,plans:run.plans.length,family:run.plans[0][0],planDigest:hash(run.plans),
  fieldDigest:hash(run.fields),counts,changes:{actions:0,returns:0,plans:0,summary:0},
  audit:{eligible:episodes.length,questions:episodes.filter(e=>e.summary.trigger).length,
    silent:episodes.filter(e=>!e.summary.trigger).length,unnecessaryVetoes:0,causalGain:0},
  uses,rows,mutations,history};
const timing={node:process.version,baselineMs:baseline.ms,observedMs:run.ms,observerMs:+ms.toFixed(3)};
if(process.argv.includes('--write')) await writeFile(path,JSON.stringify({...result,timing},null,2)+'\n');
else {
  const {timing:archived,...expected}=JSON.parse(await readFile(path));
  assert.deepEqual(result,expected);
}
console.log(JSON.stringify({series:result.series,counts,uses,audit:result.audit,timing}));
