// Offline projection of the two SS11 runs. No solver invocation.
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {publicActionLabels} from '../../../../src/sic/public-command-label.ts';
const path=name=>new URL(name,import.meta.url);
const select={
 observe:[16,17,18,27,36,43,44,51,52,53,54,61,62,63,70,71],
 full:[16,17,18,27,35,36,43,44,50,51,52,53,54,55,56,63]
};
const [folder,option]=process.argv.slice(2);
const from=async mode=>{
  const r=JSON.parse(await readFile(join(folder,mode+'.json'),'utf8'));
  assert.equal(r.mode,mode);
  const rows=select[mode].map(n=>{
    const i=n-1,{fields,phase,revision}=r.rows[i],d=r.events.find(e=>e.at===n);
    const initial=r.initial[i],closed=r.triplets[i];
    for(const k of ['why','check','observed'])assert.equal(fields[k].text,initial[k]);
    for(const k of ['why','check'])assert.equal(initial[k],closed[k]);
    const [start,plan]=r.series.findLast(([a])=>a<=n);
    assert.equal(plan[n-start],publicActionLabels['ACTION'+r.actions[i].id]);
    const enriched=r.snapshots.find(s=>s.changed.some(([a,text])=>a===n&&text===closed.observed))?.when;
    assert.equal(!!enriched,initial.observed!==closed.observed);
    // The legacy phase belongs to the prior voice. A rule replaces that
    // exchange at proposal time even when the returned move then failed.
    if(d)assert.equal(revision,d.applied?'applied':'proposed');
    const used=r.events.find(e=>e.applied&&e.sources.includes(n))?.at;
    const target=fields.usedAt.text?used??(n===17?18:null):null;
    if(target)assert.ok(fields.usedAt.text.startsWith('A'+target+' '));
    const failed=mode==='full'&&n===53;
    if(failed){
      assert.deepEqual(plan,['Up','Up']);
      assert.ok(r.horizons[0].contradictions.includes(n)&&r.series.some(([a])=>a===n+1));
      assert.ok(!r.contacts.some(c=>c.n===n));
    }
    return {n,fields,phase:d?'before':phase,revision,closed:closed.observed,enriched,target,
      plan:plan.slice(n-start),failed};
  });
  const {at,forecast,rival,alternative,original}=r.events[0];
  assert.equal(at,36); assert.equal(original.terminal,'ACTION4');assert.equal(alternative.terminal,'ACTION5');
  return {mode,trace:r.trace,rows,branches:{Right:forecast,Space:rival}};
};
const [template,old,data]=await Promise.all([readFile(path('reader.html'),'utf8'),
  option==='--write'?null:readFile(path('IV-06.html'),'utf8'),folder?Promise.all(Object.keys(select).map(from)):null]);
const payload=data??JSON.parse(old.match(/const data=(.*);\/\/ end data/)[1]);
for(const {mode,rows,branches} of payload){
  assert.deepEqual(rows.map(x=>x.n),select[mode]);
  for(const row of rows){
    assert.deepEqual(Object.keys(row.fields),['why','check','observed','question','answer','revision','usedAt']);
    for(const field of Object.values(row.fields))assert.equal(field.status,field.text?'orange':'missing');
    if(row.target)assert.ok(row.target>row.n&&select[mode].includes(row.target));
    assert.equal(!!row.target,!!row.fields.usedAt.text);
    assert.equal(!!row.phase,!!row.fields.question.text);
  }
  if(mode==='full')assert.deepEqual([branches.Right.entry.cost.total,branches.Space.stationary.cost.total],[16,15]);
}
const html=template.replace('/* RECEIPTS */',()=>JSON.stringify(payload).replaceAll('<','\\u003c'));
if(option==='--write')await writeFile(path('IV-06.html'),html);
else assert.equal(html,old);
console.log('32 decisions ·',payload.map(d=>d.trace.slice(0,12)),data?'from raw receipts':'from embedded excerpt');
