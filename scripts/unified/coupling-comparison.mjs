// Compare independent nominations, equal public starts and paid commands.
// This examiner can open only previously completed development games.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,save,sum,digest,totals} from './harness.mjs';
import {collect} from './factored-results.mjs';
import {subset} from './condition-admissions.mjs';
import {effort} from '../../src/gsa/factors/role-ensemble.mjs';

const restricted='withoutnominationrelative';
const versions=['coupledroles','operatordenials','passiveroles','unaskedroles','amnesicroles','coupledroles','operatordenials'];
export const sourceArms=Object.fromEntries(versions.map((name,i)=>['U610'+'abcdefg'[i],name+(i<5?restricted:'')]));
const subject=read('docs/unified/evidence/U606a-owners.json.gz').tasks;
export const cohort=subject.filter(x=>x.part==='development'&&x.owner==='relative').map(t=>t.code).sort();
const label=x=>x?.relation?.toLowerCase();
const local=step=>({level:step.level,action:step.action,point:step.point});
const input=t=>digest([t.code,t.levels,t.view,t.opening,t.seed,t.memoryDigest]);
const declared=t=>t?.inference?.law==='coupled';

export function pairing(a,b){
  assert.equal(input(a),input(b));
  let j=0;
  while(j<a.steps.length&&j<b.steps.length&&digest(local(a.steps[j]))===digest(local(b.steps[j]))){
    assert.equal(digest(a.steps[j]),digest(b.steps[j]));
    j++;
  }
  const action=t=>t.steps[j]&&{...local(t.steps[j]),owner:label(t.intents[j]),phase:t.intents[j]?.inference?.phase};
  const first=j===a.steps.length&&j===b.steps.length?null:j+1;
  return {code:a.code,from:a.won,to:b.won,delta:b.won-a.won,gestures:b.steps.length-a.steps.length,
    first,...first&&{before:action(a),after:action(b)}};
}
function review(row,hidden){
  const t=row.learning.coupled;
  const exposed=row.intents.filter(r=>label(r)==='relative').length;
  if(hidden)assert.equal(exposed,0);
  const used=row.intents.filter(r=>label(r)==='coupled');
  if(t){
    assert.equal(t.begun,t.missed+t.framed);
    assert.equal(t.predictions,t.clear+t.contrasts);
    assert.equal(t.observed,t.confirmed+t.refused);
    assert(t.projected<=effort.search*t.framed);
    assert(t.tests<=effort.tests*t.framed);
    assert(t.attempted<=effort.probes*t.framed);
    assert(t.onPlan<=t.goal&&t.goal<=row.won);
    assert.equal(t.used,used.length);
  }else assert.equal(used.length,0);
  const measurements=row.intents.flatMap((x,i)=>{
    const q=x.inference;
    if(!declared(x)||q.phase!=='experiment')return [];
    const {level}=row.steps[i];
    const next=row.intents[i+1];
    return [{i:i+1,level,candidates:q.candidates,role:q.role,fields:q.fields,
      op:q.operation,return:x.response?.roleTest,left:x.response?.remaining,
      ...row.steps[i+1]?.level===level&&declared(next)&&{next:next.inference.phase},
      won:row.won>=level}];
  });
  return {code:row.code,won:row.won,levels:row.levels,hash:row.hash,commands:row.steps.length,input:input(row),
    cpuUs:row.cpuUs,cost:row.cost,exposed,meter:t,measurements};
}
export function assessCouplings(root,arms=sourceArms,roster=cohort,{admitFull=false}={}){
  assert(roster.length);
  assert(roster.every(k=>subset('development').includes(k)));
  const rows=[],entries=Object.entries(arms);
  let source,fingerprint;
  for(const [tag,name]of entries){
    assert.match(tag,/^U\d+[a-z]+$/);assert.match(name,/^[a-z]+$/);
    const policy='counted-factored'+name;
    const folder=join(root,tag+'-development','native',policy);
    const panel=read(join(folder,'panel.json.gz'));
    const observed=panel.rows.map(t=>t.code).sort();
    const wider=admitFull&&observed.length>roster.length;
    assert.deepEqual(observed,(wider?subset('development'):roster).slice().sort());
    assert.equal(panel.manifest.view,'native');
    assert.equal(panel.manifest.policy,policy);
    source??=panel.manifest.source;fingerprint??=panel.manifest.fingerprint;
    assert.equal(panel.manifest.source,source);
    assert.equal(panel.manifest.fingerprint,fingerprint);
    const sample=collect(folder);
    if(wider){
      const selected=sample.rows.filter(t=>roster.includes(t.code));
      assert.equal(selected.length,roster.length);
      const steps=selected.flatMap(t=>t.steps);
      sample.rows=selected;
      sample.summary={...totals(selected),cpuUs:sum(selected,t=>t.cpuUs),
        undo:steps.filter(t=>t.action==='undo').length,reset:steps.filter(t=>t.action==='reset').length};
    }
    rows.push(sample);
  }
  const summaries=rows.map((sample,i)=>{
    const [tag,name]=entries[i];
    const hidden=name.endsWith(restricted);
    const records=sample.rows.map(t=>review(t,hidden));
    const stats=records.map(t=>t.meter).filter(Boolean);
    assert(!stats.length||stats.length===roster.length);
    const totals=Object.fromEntries(Object.keys(stats[0]??{}).map(k=>[k,sum(stats,v=>v[k])]));
    const {finished,won,levels,gestures,cpuUs,undo,reset}=sample.summary;
    return {tag,name,hidden,proof:sample.proof,finished,won,levels,gestures,cpuUs,undo,reset,totals,records};
  });
  const comparisons=[];
  for(const [i,a]of rows.entries())for(const [j,b]of rows.entries())if(j>i){
    const changes=a.rows.map(x=>pairing(x,b.rows.find(t=>t.code===x.code)));
    const delta=sum(changes,t=>t.delta);
    const positive=sum(changes,t=>Math.max(0,t.delta));
    comparisons.push({from:entries[i][0],to:entries[j][0],delta,positive,negative:delta-positive,
      different:changes.filter(t=>t.first).length,changes});
  }
  return {scope:'Public development only. Reconstruction after a withheld nomination is not independent transfer.',
    source,fingerprint,roster,summaries,comparisons};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [root,target]=process.argv.slice(2);
  const result=assessCouplings(root);
  if(target)save(target,result);
  for(const a of result.summaries){
    const t=a.totals;
    console.log(a.tag,a.finished,a.won,a.gestures,a.cpuUs,t.framed,t.offered,t.used,t.asked,t.fixed,t.onPlan);
  }
}
