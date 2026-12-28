// Alter a real stream by one rejected occurrence. Inspect the new
// question, not just a counter or the end of the episode.
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {reference} from './teaching-sources.mjs';
import {decode} from './distill-records.mjs';
import {read,save,digest,evidence} from './harness.mjs';
import {scan,contains} from '../../src/gsa/factors/scene.mjs';
import {progress} from '../../src/gsa/factors/symbols-in-use.mjs';
import {figuresOn,meters} from '../../src/gsa/factors/glyphs.mjs';
const path=evidence+'U212p-recovery.json.gz';
const select=([x,y])=>({action:6,point:{x,y}});
const simplify=t=>t.point?{action:t.action,point:t.point}:{action:t.action};
export async function recoveries({source:r,trace}){
  const h=dispatcher(r.seed),b=bench(h,r);
  const s=i=>scan(decode(trace.events[i].frame,trace.events[i].w));
  const rows=[];
  try{
    for(let level=1;level<=r.levels;level++){
      const start=r.steps.findIndex(t=>t.level===level),scale=meters(s(start))[0];
      for(const offset of [3,6,8]){
        const i=start+offset,step=r.steps[i],g=figuresOn(s(i),scale.area);
        const wrong=g.items.find(t=>!contains(t.bbox,[step.point.x,step.point.y]));
        const incorrect=select(wrong.p);
        let z=await b.prefix(i);
        const events=[];
        const call=async(kind,j)=>{
          z=await b.call(j);
          events.push({kind,step:simplify(j),hash:signature(z),frame:z.frame,
            position:progress(scan(z.frame),scale),credit:z.levelsCompleted>=level});
        };
        await call('miss',incorrect);
        if(z.canUndo)await call('undo',{action:'undo'});
        if(signature(z)!==b.expected(i))z=await b.prefix(i);
        await call('repeat',incorrect);
        await call('repair',r.steps[i-1]);
        await call('old-command',r.steps[i]);
        if(z.levelsCompleted<level){
          await call('reset',{action:'reset'});
          if(signature(z)===b.expected(start)){
            for(let j=start;j<=i;j++)await call('restart',r.steps[j]);
          }
        }
        rows.push({i,start,level,offset,events});
        console.log(level,offset,events.slice(0,6).map(t=>t.kind+'/'+t.position).join(' '),
          events.at(-1).hash===r.steps[i].after);
      }
    }
    return {origin:r.hash,rows,costs:b.costs};
  }finally{h.close()}
}
if(import.meta.main&&process.argv[2]==='--capture')save(path,await recoveries(reference('MEMO')));
import {Symbols} from '../../src/gsa/factors/symbols-in-use.mjs';
import {Quantity} from '../../src/gsa/factors/quantity.mjs';
import {delta} from './teaching-claims.mjs';
function walk(w,entry,steps){
  const {source:r,trace}=w;
  const t=new Symbols({glyphs:true,relative:true,reentryTests:true});
  const s=i=>scan(decode(trace.events[i].frame,trace.events[i].w));
  let counter,before;
  for(let i=0;i<entry;i++){
    if(!i||r.steps[i-1].level!==r.steps[i].level){t.boundary();counter=new Quantity()}
    before=s(i);
    const q=t.propose(before,[6],500,counter),n=s(i+1);
    const p=[r.steps[i].point.x,r.steps[i].point.y];
    assert.deepEqual(q.command.p,p);
    assert(t.observe(q,n,trace.events[i].credit,'s'+i));
    if(!trace.events[i].credit)counter.observe(delta(before,n,[6,...p]),'s'+i);
  }
  before=s(entry);
  const reports=[];
  for(const [step,v]of steps.entries()){
    const q=t.propose(before,[6],500,counter),n=scan(v.frame),p=[v.step.point.x,v.step.point.y];
    if(!q)return {blocked:true,reports};
    const old=same(q.command.p,p);
    const ref='t'+step;
    if(old)t.observe(q,n,false,ref);
    else q.share({d:6,p},n,false,ref);
    counter.observe(delta(before,n,[6,...p]),ref);before=n;
    reports.push({step,old,remaining:q.proof.remaining,identity:q.identity,reentry:q.proof.reentry});
  }
  const q=t.propose(before,[6],500,counter);
  return {reports,next:q?.command.p,proof:q?.proof.reentry};
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const branches=evidence+'U212p-rechosen.json.gz';
export async function repair(w,v=read(path)){
  const {source:r}=w;
  const h=dispatcher(r.seed),b=bench(h,r),cases=[];
  try{
    for(const {events,i,offset,start}of v.rows){
      const first=w.trace.events[start],scale=meters(scan(decode(first.frame,first.w)))[0];
      const part=events.filter(t=>['repeat','repair'].includes(t.kind));
      const test=walk(w,i,part);
      const row={i,offset,test};cases.push(row);
      if(!test.next)continue;
      let z=await b.prefix(i);
      for(const q of part){
        z=await b.call(q.step);
        assert.equal(signature(z),q.hash);
      }
      z=await b.call(select(test.next));
      row.outcome={step:select(test.next),frame:z.frame,hash:signature(z),
        position:progress(scan(z.frame),scale)};
      console.log(i,offset,row.outcome.position,test.reports[1]?.identity?.trace?.revision);
    }
    return {origin:v.origin,cases,costs:b.costs};
  }finally{h.close()}
}
if(import.meta.main&&process.argv[2]==='--repair')save(branches,await repair(reference('MEMO')));
function decisionSource(){
  const d=read(evidence+'U211c/decisions/MEMO.json.gz');
  return {source:{hash:d.head.origin,opening:d.events[0].proposal.before,
    steps:d.events.map(t=>({after:t.observation.after}))}};
}
export function memoryEvidence(v=read(path),replayed=read(branches),w=decisionSource()){
  assert.equal(v.origin,w.source.hash);assert.equal(v.origin,replayed.origin);
  const turns=[];
  for(const [j,{events,i,start,offset}]of v.rows.entries()){
    const [miss,undo,repeat,repair,old,reset]=events;
    const u=replayed.cases[j];
    assert.equal(u.i,i);
    assert.equal(undo.hash,w.source.steps[i-1].after);
    assert.equal(reset.hash,start?w.source.steps[start-1].after:w.source.opening);
    assert.equal(events.at(-1).hash,w.source.steps[i].after);
    assert.equal(repeat.hash,miss.hash);
    assert.equal(miss.position,offset-1);assert.equal(repair.position,offset);
    const screen=scan(reset.frame),scale=meters(screen)[0];
    assert.equal(progress(scan(u.outcome.frame),scale),u.outcome.position);
    assert.deepEqual(u.outcome.step,select(u.test.next));
    const [a,b]=u.test.reports;
    assert(a.identity.trace.regained.field&&a.identity.trace.regained.prerequisite);
    assert.equal(a.identity.trace.extra,2);assert(!b.reentry.reuse);
    assert.equal(b.identity.trace.revision,'revised');
    const visible=t=>figuresOn(scan(t.frame),scale.area).items.map(t=>[t.identity,t.bbox]);
    assert.notDeepEqual(visible(undo),visible(repair));
    turns.push({index:i+1,delta:old.position-offset,measured:a.identity.trace.regained.reserve===false,
      newDelta:u.outcome.position-offset});
  }
  return {source:v.origin,turns,proof:digest([v,replayed])};
}
export function recallPairs(){
  return read(evidence+'U212p-paired.json.gz').map(({decisions,row})=>{
    const results=decisions.map(t=>t.modeling?.question?.course??t.modeling?.question?.calculation);
    const active=results.filter(t=>t?.distinction);
    return {view:row.view,won:row.won,uses:active.length,price:row.steps.length,
      contrasts:active.filter(t=>t.distinction.distinguishable.length).length,
      matched:active.filter(t=>t.distinction.confirmed).length};
  });
}
