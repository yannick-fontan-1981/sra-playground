// Examination after sealing. Read constructed C only. No new student play.
import '../readiness/closed.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {scene,shortest} from './stock-world.mjs';
import {budget,draw,mark,menu} from './stock-draw.mjs';
import {chamber,scratch,read,plan,save} from './stock-trial.mjs';
import {quote,receipt} from './cognitive-receipts.mjs';
import {initialEffort} from '../../../src/gsa/knowledge/atlas/projects.mjs';
const {reportCost}=await import('../reconstruct.mjs');

const revision='b55d0b6611a93107387ffd42b86377b23bfdfc6f';
const file='docs/unified/evidence/U930b-stock.json.gz';
const units=Object.keys(initialEffort());
const sum=(rows,f)=>rows.reduce((n,t)=>n+f(t),0);
const peak=(rows,f)=>rows.reduce((n,t)=>Math.max(n,f(t)),0);
const count=(rows,f)=>rows.filter(f).length;
const tally=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,a])=>[k,a.length]));
const debit=(x,y)=>Object.fromEntries(units.map(k=>[k,y[k]-x[k]]));
const zero=()=>Object.fromEntries(units.map(k=>[k,0]));
const work=rows=>Object.fromEntries(units.map(k=>[k,sum(rows,t=>t[k])]));
const image=(g,s)=>mark({frame:g.frame(s),menu:g.menu});

function validate(manifest,done){
  assert.equal(manifest.source,revision);
  assert.equal(mark(manifest),done.seal);
  assert.equal(mark(manifest.room.listing),chamber);
  assert.equal(manifest.room.seal,chamber);
  assert.equal(manifest.budget,budget);
  const entries=draw(revision);
  assert.equal(entries.length,60);
  assert.equal(manifest.entries,mark(entries));
  assert.deepEqual(manifest.tasks,plan(revision));
  assert.equal(manifest.tasks.length,600);
  assert.equal(done.checks.length,600);assert.equal(done.restored,0);
  return entries;
}
export function collect(){
  const manifest=read(scratch+'manifest.json.gz'),done=read(scratch+'done.json.gz');
  validate(manifest,done);
  const rows=manifest.tasks.map(t=>read(scratch+t.file));
  return {manifest,done,rows};
}
export function project(entry,result){
  return projectWorld(scene(entry.layout,{gaps:entry.law}),result);
}
export function projectWorld(g,result){
  const {records,stop,runtime}=result;
  let state=g.start,prior,expected=initialEffort(),end=null;
  assert(records.length>0&&records.length<=budget);
  const events=records.map(({image:view,remaining,event:e,commitment,prior:pre,profile,offerMs,responseMs},i)=>{
    assert.equal(end,null);assert.equal(view,image(g,state));
    assert.equal(remaining,budget-i);assert.equal(e.proof.remaining,remaining);
    assert.equal(typeof offerMs,'number');assert(offerMs>=0);
    assert.deepEqual(e.before,expected);
    const bill=reportCost(e);expected=bill.left;
    const q=quote({before:e.before,proof:e.proof},view,prior);
    const attempts=e.proof.attempts??[],m=attempts.map(a=>a.margin).filter(Boolean);
    const parts=attempts.map(a=>a.replacement).filter(Boolean);
    const total=(key)=>sum(parts,p=>p[key]??0);
    const row={at:i+1,image:view,action:e.proof.command??null,bill:bill.spent,
      priced:e.proof.cost.spent,branches:bill.branches,ms:offerMs+(responseMs??0),
      preview:mark(e.proof),course:mark(e.proof.project?.steps??null),
      expected:q.expected,again:q.repeat==='same',denied:q.denied,scant:q.scarce.length,
      replacements:parts.length,checks:total('checks'),near:total('near'),risks:total('risks'),
      distinct:total('distinct'),due:count(m,t=>t.due),deferred:count(m,t=>!t.due),
      margins:m,cut:e.proof.lack??null,effort:mark([e.before,e.proof.cost.spent])};
    if(!row.action){
      assert(q.reason&&!e.review&&!e.applied&&!commitment&&!pre&&!profile);
      end='abstention';return row;
    }
    assert(Number.isFinite(responseMs)&&responseMs>=0);
    assert.equal(pre,mark([e.before,e.proof,e.applied]));
    assert.match(commitment,/^[a-f0-9]{64}$/);
    assert.deepEqual(e.applied.actual,row.action);
    assert.deepEqual(e.applied.forecasts,e.proof.forecasts);
    const next=g.move(state,row.action),credit=g.win(next);
    assert.equal(credit,e.review.credit);
    const seen=receipt(q,e,credit?null:image(g,next));
    assert.equal(profile,mark([q,seen]));
    const delivery=debit(e.proof.cost.spent,bill.spent);
    const nominal=e.review.reads??[];
    Object.assign(row,{delivery,credit,receipt:seen.nextImage,conclusion:seen.progress,
      changed:!credit&&!seen.unchanged,missing:seen.missing,narrowed:seen.narrowed,revised:seen.revised,
      contradicted:seen.denied,active:seen.continued,empty:nominal.length===0,
      consumed:state.loads.length-next.loads.length,installed:next.planks.length-state.planks.length});
    state=next;prior=seen;
    if(credit)end='credit';
    return row;
  });
  if(!end)assert.equal(records.length,budget);
  assert.equal(stop,end??'limit');
  const chosen=events.filter(e=>e.action);
  const c=runtime.state.counts;
  assert.equal(c.opportunities,events.length);
  assert.equal(c.committed,chosen.length);assert.equal(c.observed,c.committed);
  assert.equal(c.credits,+(stop==='credit'));
  assert.deepEqual(debit(expected,initialEffort()),work(events.map(e=>e.bill)));
  return {events,stop,success:stop==='credit',commands:chosen.length,
    hash:mark(chosen.map(e=>[e.image,e.action,e.receipt])),trace:mark(records.map(t=>t.event)),
    cpu:runtime.state.cpu.user+runtime.state.cpu.system,peakKiB:runtime.state.peakKiB,
    initMs:runtime.bootMs,playingMs:result.playingMs};
}
// At the moment the two actions first disagree, both options have
// seen the same prefix. Different plans can agree on the next action.
export function compare(a,b){
  let first=null,project=null,price=null,earlier=null,common=0;
  const n=Math.min(a.events.length,b.events.length);
  for(let i=0;i<n;i++){
    const x=a.events[i],y=b.events[i];
    assert.equal(x.image,y.image);
    if(x.preview!==y.preview)earlier??=i+1;
    if(x.course!==y.course)project??=i+1;
    if(x.effort!==y.effort)price??=i+1;
    if(mark(x.action)!==mark(y.action)){
      first={at:i+1,from:x.action,to:y.action,fromCost:x.priced,toCost:y.priced,
        fromChecks:x.checks,toChecks:y.checks,fromMargins:x.margins,toMargins:y.margins};break;
    }
    assert.equal(x.receipt,y.receipt);if(x.action)common++;
  }
  if(!first)assert.equal(a.hash,b.hash);
  return {before:a.success,after:b.success,delta:+b.success-Number(a.success),earlier,project,price,
    first,common,commands:b.commands-a.commands,identical:a.hash===b.hash,full:a.trace===b.trace,
    effort:debit(work(a.events.map(e=>e.bill)),work(b.events.map(e=>e.bill)))};
}
export function twins(a,b){
  for(let j=0;j<Math.min(a.events.length,b.events.length);j++){
    const x=a.events[j],y=b.events[j];
    assert.equal(x.image,y.image);assert.equal(x.preview,y.preview);
    assert.deepEqual(x.action,y.action);
    if(x.receipt!==y.receipt){
      assert.equal(x.consumed,1);assert.equal(y.consumed,1);
      assert.equal(x.installed,1);assert.equal(y.installed,0);
      return {at:j+1,forecast:y.expected,missing:y.missing,contradicted:y.contradicted,changed:y.changed,
        revised:y.revised,continued:y.active,later:b.commands-j-1,stop:b.stop,
        followup:b.events[j+1]?.action??null};
    }
  }
  assert.equal(a.hash,b.hash);return null;
}
export function summary(cases){
  const events=cases.flatMap(r=>r.events);
  const times=events.map(t=>t.ms).sort((a,b)=>a-b);
  return {episodes:cases.length,won:count(cases,r=>r.success),commands:sum(cases,r=>r.commands),
    stops:tally(cases,r=>r.stop),attempts:events.length,
    priced:work(events.map(x=>x.priced)),reception:work(events.map(x=>x.delivery??zero())),
    spent:work(events.map(x=>x.bill)),maxBranches:peak(events,e=>e.branches),
    contradict:count(events,e=>e.contradicted),changed:count(events,e=>e.changed),
    missing:count(events,e=>e.missing),narrowed:count(events,e=>e.narrowed),
    revised:count(events,e=>e.revised),depleted:count(events,e=>e.scant>0),
    again:count(events,e=>e.again),denied:count(events,e=>e.denied),
    quoted:count(cases,x=>x.events.some(e=>e.checks>0)),
    actual:count(events,x=>x.checks>0),
    ...Object.fromEntries(['due','deferred','replacements','checks','near','risks','distinct'].map(k=>[k,sum(events,e=>e[k])])),
    peakKiB:peak(cases,x=>x.peakKiB),cpuUs:sum(cases,x=>x.cpu),
    startMs:sum(cases,x=>x.initMs),playingMs:sum(cases,x=>x.playingMs),
    p95Ms:times[Math.ceil(times.length*.95)-1],maxMs:times.at(-1)};
}
export function paired(pairs){
  return {won:count(pairs,x=>x.delta===1),lost:count(pairs,x=>x.delta===-1),
    decisions:count(pairs,x=>x.first),prefix:sum(pairs,x=>x.common),
    plans:count(pairs,x=>x.project),price:count(pairs,x=>x.price),sameTrace:count(pairs,x=>x.full),
    commands:sum(pairs,x=>x.commands),effort:work(pairs.map(x=>x.effort))};
}
const contrasts=menu.slice(1).map(k=>['live',k]).concat([['inspect','eager'],['quiet','near'],['quiet','risk']]);
export function evaluate({manifest,done,rows}){
  const entries=validate(manifest,done);
  assert.equal(rows.length,manifest.tasks.length);
  const cases=entries.map(({family,variant,law,id,extra},i)=>({i,id,family,variant,law,extra,runs:{}}));
  for(const [n,t] of manifest.tasks.entries()){
    const data=rows[n];
    assert.equal(data.n,n);assert.equal(data.seal,done.seal);
    assert.equal(data.receipt,done.checks[n]);
    assert.equal(data.receipt,mark([n,data.seal,data.result]));
    cases[t.i].runs[t.arm]=project(entries[t.i],data.result);
  }
  const raw=[],sibling=[];
  for(const {i,id,family,variant,law,extra,runs} of cases){
    const contrastsHere=Object.fromEntries(contrasts.map(([a,b])=>[a+'-'+b,compare(runs[a],runs[b])]));
    assert(contrastsHere['live-restart'].full);
    const factor=f=>f(runs.live)-f(runs.risk)-f(runs.near)+f(runs.quiet);
    const interactions={success:factor(x=>+x.success),commands:factor(x=>x.commands),
      search:factor(x=>sum(x.events,t=>t.bill.search)),edges:factor(x=>sum(x.events,t=>t.bill.edges))};
    if(law==='drain'){
      const other=cases.find(x=>x.law==='fill'&&x.id===id);
      assert(other);
      sibling.push({i,base:other.i,runs:Object.fromEntries(menu.map(k=>[k,twins(other.runs[k],runs[k])]))});
    }
    const g=scene(entries[i].layout,{gaps:law});
    const search=shortest(g);
    if(search.status==='impossible')assert(!Object.values(runs).some(x=>x.success));
    if(search.status==='reachable')for(const r of Object.values(runs))
      if(r.success)assert(search.length<=r.commands);
    raw.push({i,id,family,variant,law,extra,search,interactions,comparisons:contrastsHere});
  }
  assert.equal(sibling.length,12);
  const reports={};
  for(const law of ['fill','drain']){
    const subset=cases.filter(t=>t.law===law),exam=raw.filter(t=>t.law===law);
    const totals=Object.fromEntries(menu.map(k=>[k,summary(subset.map(r=>r.runs[k]))]));
    const costs=Object.fromEntries(contrasts.map(c=>c.join('-')).map(k=>[k,paired(exam.map(x=>x.comparisons[k]))]));
    const group=Object.fromEntries(Object.entries(Object.groupBy(subset,t=>t.family)).map(([f,results])=>[f,
      Object.fromEntries(menu.map(k=>[k,count(results,t=>t.runs[k].success)]))]));
    reports[law]={totals,costs,group,survey:tally(exam,x=>x.search.status),
      interacting:tally(exam,x=>x.interactions.success),
      interaction:Object.fromEntries(Object.keys(exam[0].interactions).map(k=>[k,sum(exam,x=>x.interactions[k])]))};
  }
  const commands=sum(cases,x=>sum(Object.values(x.runs),r=>r.commands));
  return {commands,reports,raw,sibling};
}
export function check(data){
  const v=evaluate(data);assert.deepEqual(JSON.parse(JSON.stringify(v)),data.report);return v;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(process.argv[2]==='--write'){
    const data=collect();data.report=evaluate(data);save(file,data);
  }
  const v=check(read(file));console.log(v.commands,v.sibling.length);
  for(const law of ['fill','drain']){
    const {totals,interaction,survey}=v.reports[law];console.log(law,interaction,survey);
    for(const k of menu){
      const t=totals[k];console.log(k,t.won,t.commands,t.spent.search,t.spent.edges,t.maxBranches);
    }
  }
}
