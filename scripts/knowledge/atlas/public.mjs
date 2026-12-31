// Examiner entry point. Never import from the pilot. Only public events
// cross into the readers and all reference joins occur after prediction.
import {execFileSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {digest} from '../../unified/harness.mjs';
import {samples} from '../replay.mjs';
import {inspect} from '../returns.mjs';
import {observer} from '../../../src/gsa/knowledge/observer.mjs';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {readOnly} from '../../../src/gsa/knowledge/atlas/episode.mjs';
import {contactProjection,measurable,auditAssignments,historyReader} from '../../../src/gsa/knowledge/atlas/readers.mjs';

const revision='e62722ec53e169929978090980c2504d3e57f409';
function evidence(file,hash){
  const bytes=execFileSync('git',['show',revision+':docs/unified/evidence/'+file],{maxBuffer:32*1024*1024});
  const parsed=JSON.parse(file.endsWith('.gz')?gunzipSync(bytes):bytes);
  assert.equal(digest(parsed),hash);
  return parsed;
}
const count=(rows,predicate)=>rows.filter(predicate).length;
const distribution=values=>{
  const sorted=values.slice().sort((a,b)=>a-b),n=sorted.length;
  return {n,median:sorted[Math.ceil(n/2)-1],p95:sorted[Math.ceil(n*0.95)-1],max:sorted.at(-1)};
};
export function contactAudit(book){
  const hit=[],called=new Set(),project=contactProjection(book),scan=contactProjection(book,{strategy:'scan'});
  const removed=contactProjection(book,{withdraw:['world.control.shield']});
  const runs=inspect((p,c,b)=>{
    const start=performance.now(),f=project(p,c,b);
    if(f){
      hit.push(performance.now()-start);
      const exhaustive=scan(p,c,b);
      assert.deepEqual(f.items,exhaustive.items);
      assert.equal(f.diagnostics.opportunity,exhaustive.diagnostics.opportunity);
      assert.equal(removed(p,c,b).diagnostics.status,'missing');
      for(const s of f.diagnostics.called)called.add(s);
    }
    return f;
  });
  for(const run of runs){
    assert.deepEqual(run.rows.map(r=>r.id),run.verified);
    for(const r of run.rows){
      assert.equal(r.expected,r.alternative);
      assert.equal(r.diagnostics.opportunity,Number(r.held>0));
      assert.equal(r.diagnostics.cost.actions,0);
    }
  }
  const rows=runs.flatMap(r=>r.rows);
  return {commands:runs.reduce((n,t)=>n+t.count,0),trials:rows.length,
    free:count(rows,r=>r.free),direct:count(rows,r=>r.expected),atlas:count(rows,r=>r.alternative),
    passive:count(rows,r=>r.diagnostics.opportunity===1),
    noContrast:count(rows,r=>r.diagnostics.opportunity===0),
    called:[...called],queryMs:distribution(hit),withdrawnWithheld:rows.length,
    maxBranches:Math.max(...rows.map(r=>r.diagnostics.cost.branches)),
    byRun:runs.map(r=>({arm:r.group,steps:r.count,matched:r.verified,
      diagnostic:r.rows.filter(x=>!x.free).map(x=>x.id)}))};
}

function replayAssignments(book,events){
  const base=observer(),rows=[],physical=[],ms=[];
  for(let i=0;i<events.length;i+=3){
    const before=events[i],chosen=events[i+1],{command}=chosen;
    assert.deepEqual(before.rights,readOnly);
    base.before(before);
    const start=performance.now(),q=base.chosen(chosen);
    let branches=q.cost.branches;
    const frozen=[];
    for(const reading of q.readings){
      if(!reading.predictions)continue;
      const forecast=measurable(book,reading,before.rights,32-branches);
      branches+=forecast.branches;
      const possibilities=reading.predictions[0].vectors.map((_,i)=>
        new Set(reading.predictions.flatMap(r=>r.vectors[i])));
      if(forecast.status==='found'){
        assert.equal(forecast.contrast,possibilities.some(s=>s.size>1));
        assert.equal(forecast.possibleValues,Math.max(...possibilities.map(s=>s.size)));
      }
      frozen.push({reading,forecast});
    }
    ms.push(performance.now()-start);
    assert(branches<=32);
    physical.push([command.d??command.host,...command.p??[null,null]]);
    const results=base.after(events[i+2]);
    assert.equal(frozen.length,results.length);
    const tests=frozen.map(({reading,forecast},j)=>{
      const {reading:id,status,values,removed,surviving}=results[j];
      assert.equal(reading.reading,id);
      const check=values&&auditAssignments(book,reading,values,before.rights);
      if(check){
        assert.equal(check.status,'found');
        assert.deepEqual(check.joint,surviving);
      }
      return {status,forecast,measured:!!values,removed:removed??0,
        jointRejects:check?check.individual.length-check.joint.length:0,
        auditBranches:check?.branches??0};
    });
    rows.push({id:q.id,branches,tests});
  }
  return {physical,rows,ms};
}
export function assignmentAudit(book,path){
  const all=[],times=[];
  const runs=samples(path);
  for(const {events,audit} of runs){
    const {rows,physical,ms}=replayAssignments(book,events);
    assert.equal(digest(physical),audit.physical);
    assert.equal(digest(events),audit.events);
    assert.equal(rows.length,audit.count);
    times.push(...ms);
    for(const r of rows)all.push({...r,active:audit.assignments.includes(r.id)});
  }
  const tests=all.flatMap(r=>r.tests);
  const stats=t=>({
    forecasts:t.length,contrast:count(t,x=>x.forecast.contrast),budget:count(t,x=>x.forecast.status==='budget'),
    measured:count(t,x=>x.measured),contradicted:count(t,x=>x.status==='contradicted'),
    narrowed:count(t,x=>x.removed>0),rejectedOnlyJointly:t.reduce((a,b)=>a+b.jointRejects,0),
    contrastAndNarrowed:count(t,x=>x.forecast.contrast&&x.removed>0)
  });
  return {runs:runs.length,commands:all.length,active:count(all,r=>r.active),
    all:stats(tests),outsideActivation:stats(all.flatMap(r=>r.active?[]:r.tests)),
    maxBranches:Math.max(...all.map(x=>x.branches)),maxChecksAfter:Math.max(...tests.map(x=>x.auditBranches)),
    called:[...new Set(tests.flatMap(t=>[...t.forecast.called??[],...t.measured?['reasoning.constraints.inject']:[]]))],
    chosenMs:distribution(times)};
}

// Mirror the event and receipt checks of HID public-revisions.mjs at the
// frozen revision without loading other admissions or the native runner.
export function historyAudit(book){
  const data=evidence('U601c-public.json.gz','2d379415e21855dcf006f0cd6d9e4e2b2b94df3b40461c187282ca7fb09e44f6');
  const receipts=evidence('U601c-examiner.json','3b45fd79ba6aed70549b27eff58a5c963c2360e70226e371234dbd3af77c8b20');
  assert.equal(data.version,'AC/v1');
  assert.equal(receipts.length,data.samples.length);
  const rows=[],times=[],records=[];
  for(const [j,{events,audit}] of data.samples.entries()){
    const history=historyReader(book),actions=[],reached=[],local=[];
    for(let i=0;i<events.length;i+=3){
      const before=events[i],chosen=events[i+1],cmd=chosen.command;
      const id=i/3;
      assert.equal(before.id,id);assert.equal(chosen.id,id);
      assert.deepEqual(Object.keys(before),['id','phase','observation','rights']);
      assert.deepEqual(Object.keys(chosen),['id','phase','command']);
      assert.deepEqual(before.rights,readOnly);
      if(i)assert.deepEqual(events[i-1].observation,before.observation);
      if(cmd.host){
        assert.deepEqual(Object.keys(cmd),['host']);assert(['undo','reset'].includes(cmd.host));
      }else{
        assert(before.observation.menu.includes(cmd.d));
        assert.deepEqual(Object.keys(cmd),cmd.p?['d','p']:['d']);
        if(cmd.p)assert(cmd.p.length===2&&cmd.p.every(Number.isSafeInteger));
      }
      actions.push([cmd.host??cmd.d,cmd.p?.[0],cmd.p?.[1]]);
      const start=performance.now(),q=history.choose(before,chosen);
      times.push(performance.now()-start);
      if(!q.host){
        assert.equal(q.plain.value,q.control);
        assert.equal(q.context.value,q.matched);
      }
      const after=events[i+2];
      assert.equal(after.id,id);
      assert.deepEqual(Object.keys(after),['id','phase','observation','credit']);
      for(const o of [before.observation,after.observation])assert.deepEqual(Object.keys(o),['rows','menu','state']);
      assert.equal(typeof after.credit,'boolean');
      if(after.credit)reached.push(id+1);
      const verdict=history.observe(after);
      const r={id,...q,...verdict};
      rows.push(r);local.push(r);
    }
    const receipt=receipts[j];
    assert.equal(receipt.code,audit.code);assert.equal(receipt.hash,audit.hash);
    assert.equal(receipt.count,audit.count);assert.equal(events.length,3*audit.count);
    assert.equal(receipt.physical,audit.physical);assert.equal(digest(actions),audit.physical);
    assert.deepEqual(reached,receipt.reached);assert.equal(digest(events),audit.events);
    assert.equal(receipt.view,'native');assert.equal(receipt.state,'WIN');
    assert.equal(events.at(-1).observation.state,'WIN');
    records.push({code:audit.code,hash:audit.hash,rows:local});
  }
  const t=rows.filter(r=>!r.host);
  const spoke=(r,k)=>r[k].status==='found';
  const common=t.filter(r=>spoke(r,'context')&&spoke(r,'plain'));
  const extra=t.filter(r=>spoke(r,'context')&&!spoke(r,'plain'));
  const stats=(data,k)=>({n:data.length,found:count(data,r=>spoke(r,k)),correct:count(data,r=>r[k].value===r.changed),
    ambiguous:count(data,r=>r[k].status==='ambiguous'),unseen:count(data,r=>r[k].status==='unseen')});
  return {records,summary:{runs:records.length,commands:rows.length,host:rows.length-t.length,
    silent:count(t,r=>!r.changed),plain:stats(t,'plain'),context:stats(t,'context'),
    common:stats(common,'context'),different:count(common,r=>r.context.value!==r.plain.value),
    onlyContext:stats(extra,'context'),onlyPlain:stats(t.filter(r=>!spoke(r,'context')&&spoke(r,'plain')),'plain'),
    commitmentWithheld:count(t,r=>r.commitment==='unknown'),utilityWithheld:count(t,r=>r.utility==='unknown'),
    maxBranches:Math.max(...t.map(x=>x.stats.branches)),called:[...new Set(t.flatMap(x=>x.stats.called))],
    queryMs:distribution(times)}};
}
export function evaluate(){
  const t=performance.now(),book=compileAtlas(),compileMs=performance.now()-t;
  const contacts=contactAudit(book),assignments=assignmentAudit(book),waiting=assignmentAudit(book,'retainedWait');
  const history=historyAudit(book).summary;
  return {contacts,assignments,waiting,history,compileMs,peakProcessKiB:process.resourceUsage().maxRSS};
}
if(process.argv[1]===fileURLToPath(import.meta.url))console.log(JSON.stringify(evaluate(),null,2));
