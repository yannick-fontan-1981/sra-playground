// Synthetic C. Never imported by a reader. Compare complete episodes,
// including the configurations that cannot be distinguished on time.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from './harness.mjs';
import {archive as archive736,paired} from './exposed-verdict.mjs';
import {reproduce,report} from './exposed-comparison.mjs';
import {placements,arms} from './inquiry-study.mjs';

export const archive='docs/unified/evidence/U737b-exchange.json.gz';
const source='5ec037a9dbc5437e1fbf7eb9ea60ec763bf4bc98';
const n=(ts,f)=>ts.filter(f).length;
const sum=(ts,f)=>ts.reduce((s,t)=>s+f(t),0);
const kind=t=>t.truth.spare?(t.truth.cue==='initial'?'answer':'silence'):'tight';
const tally=values=>Object.fromEntries(Object.entries(Object.groupBy(values,t=>t)).map(([key,v])=>[key,v.length]));
const control=x=>digest([x.history,x.reason,x.events.map(({elapsed,used,forms,proof,...s})=>s)]);
const ids=rows=>rows.map(r=>digest([r.base,r.truth,r.opening]));
function time(ev,f){
  const sorted=ev.map(f).sort((a,b)=>a-b);
  return [.5,.95,1].map(q=>+sorted[Math.ceil(q*sorted.length)-1].toFixed(3));
}
export function scores(records,base){
  const ev=records.flatMap(r=>r.events);
  const considered=ev.filter(e=>e.tests.includes('distinguish-end'));
  const after=ev.flatMap(e=>e.updates??[]);
  return {...report(records).exchange,...paired(base,records),
    all:n(Object.values(Object.groupBy(records,t=>t.base)),ts=>ts.every(t=>t.credit)),
    risk:n(ev,t=>t.excluded.length>0),choices:n(ev,e=>e.options>1),
    total:sum(ev,e=>e.projects),allowed:sum(ev,e=>e.admissible),
    rejected:tally(ev.flatMap(e=>e.rejected)),
    measured:considered.length,responded:n(considered,e=>e.updates.some(x=>x.revision==='visible-end')),
    predictions:tally(after.map(o=>o.status)),revised:tally(after.flatMap(t=>t.revision??[])),
    outOfTime:n(records,t=>t.truth.spare===0&&t.events[0].tests.includes('distinguish-end')),
    budgets:Object.fromEntries(Object.keys(ev[0].spent).map(k=>[k,sum(ev,t=>t.spent[k])])),
    inner:time(ev,e=>sum(Object.values(e.used),v=>v)),
    detail:Object.fromEntries(Object.keys(ev[0].used).map(k=>[k,time(ev,e=>e.used[k]??0)])),
    subgroups:Object.fromEntries(Object.entries(Object.groupBy(records,kind)).map(([k,v])=>[k,{
      episodes:v.length,won:n(v,t=>t.credit),asked:n(v,t=>t.events[0].tests.includes('distinguish-end'))
    }]))};
}
function first(a,b){
  for(let i=0;i<a.events.length;i++){
    const l=a.events[i],r=b.events[i];
    assert.equal(l.input,r?.input);
    if(digest(l.command??null)!==digest(r.command??null))return {i,l,r};
  }
  assert.equal(a.history,b.history);
}
export function interaction(runs){
  const {neither:{rows:z},tail:{rows:a},question:{rows:b},model:{rows:c}}=runs;
  const patterns=tally(c.map((r,i)=>[z[i],a[i],b[i],r].map(t=>Number(t.credit)).join('')));
  const unique=[],loss=[];
  let total=0,divergent=0,comparable=0;
  for(const [i,r] of c.entries()){
    const ord=[z[i],a[i],b[i]].map(t=>t.credit);
    total+=Number(r.credit)-ord[1]-ord[2]+ord[0];
    if(r.credit&&ord.every(t=>!t))unique.push(i);
    if(!r.credit&&ord.every(t=>t))loss.push(i);
    const diff=first(r,runs.unlinked.rows[i]);
    if(!diff)continue;
    divergent++;
    const {l, r:q}=diff;
    assert.equal(l.preferred,q.preferred);
    if(l.width===q.width&&digest(l.before)===digest(q.before))comparable++;
  }
  return {patterns,unique,loss,total,divergent,comparable,
    exclusiveBases:[...new Set(unique.map(i=>c[i].base))]};
}
export function validate(runs,replay=true){
  const worlds=Array.from(placements()),model=runs.model.rows;
  const old=read(archive736).runs.model.rows.filter(t=>t.class==='exchange');
  assert.deepEqual(ids(old),ids(model));
  const summary={},ids0=ids(model);
  let episodes=0,commands=0;
  for(const [arm,config] of Object.entries(arms)){
    const run=runs[arm];
    assert.equal(run.source,source);
    assert.equal(run.arm,arm);
    assert.deepEqual(config,run.config);
    assert.deepEqual(run.receipt,runs.model.receipt);
    assert.deepEqual(run.summary,report(run.rows));
    assert.equal(run.rows.length,worlds.length);assert.deepEqual(ids(run.rows),ids0);
    const history=new Map();
    for(const [i,r] of run.rows.entries()){
      const {create,...meta}=worlds[i];
      for(const [key,v]of Object.entries(meta))assert.deepEqual(r[key],v);
      if(arm==='direct')assert.equal(control(r),control(model[i]),'direct '+i);
      if(arm==='permuted')assert.equal(r.history,model[i].history,'permutation '+i);
      assert.equal(r.commands,n(r.events,t=>t.command));
      assert(r.commands<=r.truth.budget);
      for(const e of r.events){
        assert(e.branches<=32&&e.width<=e.branches);
        const cmd=digest(e.command??null);
        if(history.has(e.input))assert.equal(history.get(e.input),cmd);
        else history.set(e.input,cmd);
      }
      if(replay)reproduce(create,r);
      episodes++;commands+=r.commands;
    }
    summary[arm]=scores(run.rows,old);
  }
  const bases=Object.values(Object.groupBy(model,t=>t.base));
  for(const records of bases)assert(n(records,t=>t.credit)<=records[0].bound.attainable);
  const bound=sum(bases,t=>t[0].bound.attainable);
  const joint=interaction(runs);
  return {summary,joint,bound,episodes,commands};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file=archive,prefix]=process.argv.slice(2);
  if(prefix)assert(!existsSync(file));
  const runs=prefix?Object.fromEntries(Object.keys(arms).map(k=>[k,read(prefix+'-'+k+'.json.gz')])):read(file).runs;
  const verdict=validate(runs);
  if(prefix)save(file,{runs,verdict});
  assert.deepEqual(read(file).verdict,JSON.parse(JSON.stringify(verdict)));
  for(const [k,s] of Object.entries(verdict.summary))console.log(k,s.won,s.gains,s.losses,
    s.commands,s.measured,s.responded,s.branches,s.cuts);
  const {total,divergent,comparable,unique,loss}=verdict.joint;
  console.log('interaction',total,unique.length,loss.length,'unlinked',divergent,comparable,verdict.commands);
}
