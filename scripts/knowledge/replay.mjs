import {execFileSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {read,digest,save} from '../unified/harness.mjs';
import {observer} from '../../src/gsa/knowledge/observer.mjs';
import {compile,forms} from '../../src/gsa/knowledge/catalog.mjs';

export const fixture='docs/unified/evidence/U595c-public.json.gz';
export function samples(path=fixture){
  const file=path==='retainedWait'?fixture.replace('595c','595e'):path;
  const x=existsSync(file)?read(file):JSON.parse(gunzipSync(execFileSync('git',
    ['show','5b5f72cff55fb48a41024530629b6814df43ad57:'+file])));
  assert.equal(x.version,'AC/v1');
  assert.equal(digest(x),x.arm==='retainedWait'?
    'bd14d4e4939e03fc00ba73b3960af0184a0d65069723d5e315ab7fe5ed37f64f':'b63b1d013033387e39e222af14d45649b4bd6a8ce511c4d56b5cf3f8b10322c6');
  return x.samples;
}
const distribution=xs=>{
  xs.sort((a,b)=>a-b);
  return {n:xs.length,median:xs[Math.ceil(xs.length/2)-1],p95:xs[Math.ceil(xs.length*.95)-1],max:xs.at(-1)};
};
export function replay({events,audit},arm,options,timing){
  assert.equal(digest(events),audit.events);
  const commands=[],rows=[];
  const reader=options&&observer(options);
  let row;
  for(const event of events){
    const {phase,id}=event;
    if(phase==='before'){
      assert.equal(id,rows.length);
      row={id};
      reader?.before(event);
    }else if(phase==='chosen'){
      const c=event.command;
      const start=performance.now();
      if(reader)row.query=reader.chosen(event);
      if(arm!=='A')commands.push([c.d??c.host,...(c.p??[null,null])]);
      timing.push(performance.now()-start);
    }else{
      assert.equal(phase,'after');
      if(reader)row.results=reader.after(event);
      rows.push(row);
    }
  }
  assert.equal(rows.length,audit.count);
  assert.equal(digest(events),audit.events);
  if(arm!=='A')assert.equal(digest(commands),audit.physical);
  // Examiner join only after all forecasts are sealed.
  for(const r of rows)r.activated=audit.assignments.includes(r.id);
  const results=rows.flatMap(t=>t.results??[]);
  const attempts=rows.flatMap(t=>t.query?.readings??[]);
  const summary={arm,code:audit.code,palette:audit.salt,steps:rows.length,active:audit.assignments.length,
    credit:events.filter(t=>t.credit).length,undo:events.filter(t=>t.command?.host==='undo').length,
    forecasts:results.length,peer:rows.filter(t=>!t.activated&&t.results?.length).length,
    peerMeasured:rows.filter(t=>!t.activated&&t.results?.some(x=>x.values)).length,
    peerNarrowed:rows.filter(t=>!t.activated&&t.results?.some(x=>x.removed)).length,
    measurable:results.filter(t=>t.values).length,contradicted:results.filter(t=>t.status==='contradicted').length,
    narrowed:results.filter(t=>t.removed>0).length,removed:results.reduce((n,t)=>n+(t.removed??0),0),
    withHistory:attempts.filter(t=>t.predictions&&t.samples&&options.memory!==false).length,
    capped:attempts.filter(t=>t.status==='budget').length,
    branches:rows.reduce((n,t)=>n+(t.query?.cost.branches??0),0)};
  return {summary,rows,stats:reader?.stats};
}

export function compare(path=fixture){
  const data=samples(path);
  const start=performance.now(),catalog=compile();
  const compileMs=performance.now()-start;
  const waiting=structuredClone(forms);
  waiting.find(t=>t.operator==='match').guards.push('measured');
  const arms={A:null,B:null,C:{catalog},E:{catalog,local:true,joint:false},
    restore:{catalog,restore:true},direct:{catalog,local:true},independent:{catalog,joint:false},forget:{catalog,memory:false},wait:{catalog:compile(waiting)},
    noMatch:{catalog:compile(forms.filter(t=>t.operator!=='match'))},small:{catalog,limit:4}};
  const reports={};
  for(const [arm,options] of Object.entries(arms)){
    const timing=[],begin=performance.now();
    const runs=data.map(t=>replay(t,arm,options,timing));
    reports[arm]={runs,chosenMs:distribution(timing),totalMs:performance.now()-begin};
  }
  for(const [i,run] of reports.C.runs.entries()){
    for(const r of run.rows){
      const predictions=t=>t.query.readings.map(x=>x.predictions);
      const direct=reports.direct.runs[i].rows[r.id];
      assert.deepEqual(predictions(r),predictions(direct));
      assert.deepEqual(r.results,direct.results);
      const forget=reports.forget.runs[i].rows[r.id];
      r.historyChangedProjection=digest(predictions(r))!==digest(predictions(forget));
      const saturation=t=>t.query.readings.filter(x=>x.predictions).map(x=>{
        const v=x.predictions.map(p=>p.saturation);
        return v.every(y=>y==='guaranteed')?'guaranteed':v.every(y=>y==='refused')?'refused':'possible';
      });
      r.saturation=saturation(r);
      r.withoutHistory=saturation(forget);
      r.saturationChanged=digest(r.saturation)!==digest(r.withoutHistory);
    }
    run.summary.saturationChanged=run.rows.filter(r=>r.saturationChanged).length;
    run.summary.historyChangedProjection=run.rows.filter(r=>r.historyChangedProjection).length;
  }
  return {compileMs,reports,peakProcessKiB:process.resourceUsage().maxRSS};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const result=compare(process.argv[2]);
  for(const [arm,{runs,chosenMs,totalMs}] of Object.entries(result.reports)){
    const totals={};
    for(const {summary} of runs)for(const [k,v] of Object.entries(summary))
      if(typeof v==='number')totals[k]=(totals[k]??0)+v;
    console.log(arm,JSON.stringify(totals),JSON.stringify(chosenMs),totalMs);
  }
  console.log('compileMs',result.compileMs,'peakProcessKiB',result.peakProcessKiB);
  if(process.argv[3])save(process.argv[3],result);
}
