import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {revise,removeEach} from './control.mjs';

const modes=['base','observe','active','withdraw','restore','mute','persistent','withoutEntry','withoutExternal'];
const url=file=>new URL(file,import.meta.url);
const file=url('ss11.json');
const read=async path=>JSON.parse(await readFile(path,'utf8'));
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const diff=(x,y)=>x.flatMap((v,i)=>!same(v,y[i])?[i+1]:[]);
const checkpoints=['at80','at160','final'];
const physical=['commands','tickets','fields','retrospective','count','credits','closed','unique','contradictions'];
function extract(all){
  const base=all[0],obs=all[1],active=all[2];
  const summaries=all.map((r,i)=>{
    assert.equal(r.mode,modes[i]);
    const changed=diff(base.order,r.order),transitions=diff(base.transitions,r.transitions);
    const moved=base.transitions.flatMap((x,i)=>{
      if(base.transitions.indexOf(x)!==i)return [];
      const j=r.transitions.indexOf(x);
      return i===j?[]:[{at:i+1,actual:j<0?null:j+1,transition:x}];
    });
    const firstPlan=r.series.find((s,i)=>!same(s,base.series[i]))?.[0]??null;
    if(r.mode!=='base')assert.deepEqual([r.events[0].source,r.events[0].at],[27,36]);
    const {series,transitions:steps,order,events,examples,tests,review,...summary}=r;
    return {...summary,firstPlan,firstCommand:changed[0]??null,changed,transitionDifferences:transitions.length,
      lastTransitionDifference:transitions.at(-1)??null,firstDelay:moved.find(x=>x.actual>x.at)??null,
      event:events[0]?{applied:events[0].applied,at:events[0].at,source:events[0].source,
        comparison:events[0].decision.map(x=>x.decision),remaining:events[0].rationale.test.remaining}:null};
  });
  const sample=r=>({event:r.events[0],contracts:r.tests,rows:r.examples,firstPlans:r.series.filter(([n])=>n<=80)});
  return {summaries,observation:sample(obs),active:sample(active),review:obs.review};
}
const dir=process.argv[2];
const data=dir?extract(await Promise.all(modes.map(async m=>(await read(join(dir,m+'.json'))).report))):await read(file);
const {summaries:all,review}=data;
const [b,o,a,w,r,m,p,left,right]=all;
const old=await read(url('../iv03/ss11.json'));
assert.deepEqual(all.map(s=>s.mode),modes);
for(const row of all){
  assert.equal(row.source,old.source);
  assert.ok(row.observerMs+row.probeMs<10000);
  assert.equal(row.final.count,240);
  assert.equal(row.firstCredit,null);
  if(row.mode!=='persistent'){
    const control=row.event?.applied?a:b;
    assert.equal(control.trace,row.trace);
    for(const stage of checkpoints)for(const key of physical)assert.deepEqual(row[stage][key],control[stage][key]);
  }
}
assert.deepEqual([o.at80.tickets,o.at80.fields,o.at80.closed],[old.base.tickets,old.base.fields,20]);
assert.deepEqual([p.at80.tickets,p.landmarks],[old.active.tickets,[43,74]]);
assert.deepEqual([b.landmarks,a.landmarks],[[61,70],[43,70]]);
assert.deepEqual(a.changed,[43,44,51,52,54,61]);
assert.equal(a.firstPlan,36);
assert.equal(a.lastTransitionDifference,61);
assert.equal(a.firstDelay.at,51);
assert.equal(a.firstDelay.actual,52);
assert.deepEqual(left.event.comparison,['keep','avoid']);
assert.deepEqual(right.event.comparison,['avoid','keep']);
for(const cut of [w,left,right]){
  assert.equal(cut.event.applied,false);
  assert.equal(cut.trace,b.trace);
  assert.equal(cut.event.remaining,a.event.remaining);
}
assert.deepEqual(w.event.comparison,['keep','keep']);
assert.deepEqual(a.event.comparison,['avoid','avoid']);
assert.deepEqual(a.event,r.event);
assert.deepEqual(m.questions,[]);
assert.deepEqual(review.review,revise(review.contract));
assert.deepEqual(review.ablations,removeEach(review.contract));
assert.ok(review.review.selective.includes('performed')&&review.review.retract.includes('entry'));
assert.ok(review.ablations.identified.suspend.includes('performed'));
assert.ok(review.ablations.identified.suspend.includes('entry'));
assert.ok(review.ablations.visible.selective.includes('performed'));
if(dir)await writeFile(file,JSON.stringify(data,null,1)+'\n');
console.log('SS11 L1 · 9 × 240 · 240 fields at A80 verified, temporary exclusion, withdrawal, restoration, suppression and persistent control');
