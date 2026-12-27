// Relabel signs at a visible transition. The pupil never receives
// the schedule, current assignment, number of changes or simulation.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {archive} from './glyph-variations.mjs';
import {assay} from './glyph-bindings.mjs';
import {dye,table} from './glyph-dyes.mjs';
import {LinkedReserves} from '../../src/gsa/factors/glyph-linking.mjs';

export function schedules(n,keys){
  const shifted=keys.flatMap((t,i)=>t.kind==='misleading'?[i]:[]);
  const control=[{kind:'fixed',schedule:Array(n).fill(0)}];
  const single=[],double=[],frequent=[];
  for(const a of shifted){
    for(let k=1;k<n;k++)single.push({kind:'once',schedule:Array.from({length:n},(_,j)=>j>=k?a:0)});
    for(const b of shifted)if(a!==b)double.push({kind:'twice',
      schedule:Array.from({length:n},(_,j)=>3*j>=2*n?b:3*j>=n?a:0)});
    for(const d of [1,-1]){
      const k=shifted.indexOf(a);
      const next=Array.from({length:n-1},(_,j)=>shifted[(k+d*j+shifted.length*n)%shifted.length]);
      frequent.push({kind:'every',schedule:[0,...next]});
    }
  }
  return control.concat(single,double,frequent);
}
export function changing(keys,schedule,stage=p=>p.levelsCompleted){
  const lenses=keys.map(dye),key=packet=>schedule[stage(packet)]??schedule.at(-1);
  return {kind:'reassigned',
    answer:packet=>keys[key(packet)],
    render:packet=>lenses[key(packet)].render(packet),
    pixels:(frame,g,packet)=>lenses[key(packet)].pixels(frame,g)};
}

export function score(rows){
  return Object.entries(Object.groupBy(rows,t=>t.kind)).map(([kind,group])=>{
    const total=k=>sum(group,t=>t[k]);
    return {kind,n:group.length,finished:group.filter(t=>t.solved).length,
      ...Object.fromEntries(['levels','steps','forecasts','correct','wrong','probes','revised','unresolved',
        'wrongNew','correctNew','stale','hidden'].map(k=>[k,total(k)]))};
  });
}

export function audit(history,exposures){
  let revised=0,probes=0,wrongNew=0,correctNew=0,unresolved=0,stale=0,hidden=0;
  const changes=[];
  for(const [i,h]of history.entries()){
    const b=h.binding,at=i+1,q=h.hypothesis;
    const record=exposures[i],m=new Map(b?.links??b?.maintained);
    const valid=m.size>0&&record.labels.every((k,j)=>m.get(k)===record.actual[j]);
    if(q?.alternatives&&q.provisional)probes++;
    if(b?.links){
      if(valid)correctNew++;else wrongNew++;
    }
    if(b?.maintained&&!valid)stale++;
    if(b?.routes&&b.changed){
      assert(b.routes.every(v=>v.every((r,i)=>r.start<=at&&(!i||r.start>v[i-1].start))));
      revised++;
      if(!b.matched)unresolved++;
      changes.push({at,cost:b.cost,paths:b.rivals,mappings:b.after});
    }
    if(q?.alternatives){
      const first=q.proposals[0],cases=first.cases;
      assert.equal(cases.length,q.alternatives.length);
      if(h.forecast){
        for(const choice of cases)assert.deepEqual(choice.values,h.forecast);
      }else if(new Set(cases.map(t=>digest(t.values??null))).size>1)hidden++;
    }
  }
  return {probes,revised,unresolved,wrongNew,correctNew,stale,hidden,changes};
}
export function study(mode='stable'){
  const a=archive(),keys=table(a.visible.get(a.start));
  const contexts=new Map([...a.visible].map(([k,p])=>[p,a.states[k].completed]));
  const design=schedules(a.levels,keys);
  const conditions=mode==='movie'?[{revise:true}]:[
    {revise:false},{revise:true,noRevisionProbe:true},{revise:true}];
  const runs=conditions.map(setting=>{
    const options={stableOnly:mode!=='movie',...setting};
    const rows=design.flatMap(({kind,schedule})=>{
      if(mode==='movie'&&kind!=='once')return [];
      const display=changing(keys,schedule,p=>contexts.get(p));
      const result=assay(a,keys[0],options,116,o=>new LinkedReserves(o),display);
      const exposed=result.history.map(t=>display.answer(a.visible.get(a.rows[t.index].before)));
      return [{kind,schedule,...result,...audit(result.history,exposed)}];
    });
    return {options,rows,totals:score(rows)};
  });
  if(mode==='stable')for(const [i,test]of runs.at(-1).rows.entries()){
    const before=runs[0].rows[i];
    assert.deepEqual(test.schedule,before.schedule);
    const n=Math.min(before.steps,test.steps);
    for(let j=0;j<n;j++){
      assert.equal(test.history[j].hash,before.history[j].hash);
      if(test.history[j].action!==before.history[j].action)break;
    }
    if(test.kind==='fixed')assert.deepEqual(test.history,before.history);
  }
  return {source:digest(a.rows),keys,runs};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op,mode='stable']=process.argv.slice(2);
  assert(['--write','--check'].includes(op)&&['stable','movie'].includes(mode));
  const file=evidence+'U192a-'+mode+'.json.gz',data=study(mode);
  if(op==='--write')save(file,data);
  else assert.equal(digest(data),digest(read(file)));
  for(const run of data.runs)for(const q of run.totals)
    console.log(q.kind,q.finished,q.n,q.levels,q.steps,q.correct,q.wrong,q.probes,q.revised,q.wrongNew,q.stale);
}
