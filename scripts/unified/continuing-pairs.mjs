// The key includes the convention. A local base name alone names a
// template, not an independent world. Never count the reversed order twice.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {load} from './continuing-study.mjs';
import {pathOf} from './continuing-verdict.mjs';

function collect(data,k,views){
  const dict=new Map();
  for(const t of data){
    const run=t.runs[k];
    assert.equal(run.rows.length,run.scores.length);
    for(const [i,r] of run.rows.entries()){
      const id=t.system+'/'+r.base;
      if(!dict.has(id))dict.set(id,{id,family:run.scores[i].family,reachable:run.scores[i].reachable,appearances:[]});
      const v=dict.get(id);
      assert.equal(v.family,run.scores[i].family);
      assert.equal(v.reachable,run.scores[i].reachable);
      assert(!v.appearances.some(t=>t.view===r.view));
      v.appearances.push({view:r.view,credit:r.credit,step:r.commands,outcome:r.end,opening:r.opening});
    }
  }
  for(const v of dict.values()){
    assert.equal(v.appearances.length,views);
    v.all=v.appearances.every(t=>t.credit);
    v.some=v.appearances.some(t=>t.credit);
    assert(!v.some||v.reachable);
  }
  return dict;
}
const tally=(rows,f)=>rows.filter(f).length;
function count(entries){
  const a=Array.from(entries);
  return {bases:a.length,both:tally(a,t=>t.all),partial:tally(a,t=>t.some&&!t.all),neither:tally(a,t=>!t.some),
    reachable:tally(a,t=>t.reachable),wins:tally(a.flatMap(t=>t.appearances),t=>t.credit)};
}
export function paired(data,ref,arm,views=2){
  const x=collect(data,ref,views),y=collect(data,arm,views);
  assert.equal(x.size,y.size);
  const changes={gains:[],losses:[]};
  for(const [id,v] of x){
    const w=y.get(id);
    assert.equal(v.reachable,w.reachable);
    assert.equal(v.family,w.family);
    assert.deepEqual(v.appearances.map(t=>[t.view,t.opening]),w.appearances.map(t=>[t.view,t.opening]));
    if(v.all!==w.all)changes[w.all?'gains':'losses'].push(id);
  }
  const families=Object.groupBy([...y.values()],t=>t.family);
  return {...count(y.values()),...changes,byFamily:Object.fromEntries(
    Object.entries(families).map(([k,a])=>[k,count(a)]))};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const units=load(pathOf('confirmation')).records.filter(t=>t.rotation==='xy');
  assert.equal(units.length,2);
  for(const k of Object.keys(units[0].runs)){
    const s=paired(units,'cold',k);
    console.log(k,s.bases,s.wins,s.both,s.partial,s.neither,s.reachable,s.gains.length,s.losses.length);
    if(k==='three')console.log(s.losses,s.byFamily);
  }
}
