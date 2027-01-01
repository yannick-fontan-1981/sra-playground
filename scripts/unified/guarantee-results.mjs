import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {writeFileSync,existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {readData,totals,pairs,describe,overlap} from './redistribution-results.mjs';
import {verify,compareBase} from './guarantee-trials.mjs';

export const focal='docs/unified/evidence/U766b-service.json.gz';
export const external='docs/unified/evidence/U766b-cross.json.gz';
const revision='55f0ebfe975dea1804e664fde113c93d23f801bf';
const sum=(xs,f)=>xs.reduce((s,t,i)=>s+Number(f(t,i)),0);
const n=(xs,f)=>xs.filter(f).length;
const all=(p,k)=>p.y[k].every(t=>t.won);
const eq=(p,q)=>JSON.stringify(p)===JSON.stringify(q);
const spans=xs=>{
  const a=xs.slice().sort((u,v)=>u-v);
  return [.5,.95,1].map(p=>a[Math.ceil(p*a.length)-1]);
};
function activations(events){
  const examined=events.map(t=>t.assembly??t.joint).filter(Boolean);
  const hits=examined.filter(t=>t.unconditional);
  return {seen:examined.length,bounds:n(examined,t=>t.bound),
    separate:n(examined,t=>t.reason==='common-proof-unavailable'),
    protected:n(examined,t=>t.reason==='protect-existing-choice'),
    paid:sum(examined,t=>t.checked),applications:sum(examined,t=>t.projected),
    certified:hits.length,influence:n(hits,t=>t.used),
    across:n(hits,t=>t.transfers),screened:n(events,t=>t.impossible),
    noEndpoint:sum(events,t=>t.impossible??0)};
}
export function summary(data){
  const list=pairs(data),names=Object.keys(data.runs);
  const add=f=>Object.fromEntries(names.map(k=>[k,f(k)]));
  const stats=add(k=>{
    const {rows,stats}=data.runs[k];
    const items=rows.flat(2),events=items.flatMap(t=>t.log);
    return {...totals(list,k),...activations(events),...stats,
      sensing:spans(events.map(t=>t.sense)),planning:spans(events.map(t=>t.plan)),
      multi:n(events,t=>t.offers>1),acted:n(events,t=>t.offers>1&&t.command),
      cpuMs:(stats.cpu.user+stats.cpu.system)/1000};
  });
  const relative=add(k=>describe(list,'model',k));
  const interaction=(field,a='endpoints',b='joint',ab='model',base='prior')=>
    stats[ab][field]-stats[a][field]-stats[b][field]+stats[base][field];
  const groups=Array.from(Map.groupBy(list,t=>t.kind),([kind,ts])=>({
    kind,accessible:n(ts,t=>t.feasible),available:sum(data.groups.filter(g=>g.kind===kind),g=>g.bound.compatible),
    scores:add(k=>n(ts,t=>all(t,k)))}));
  return {version:data.version,bases:data.groups.length,similarity:overlap(data),total:list.length,
    feasible:n(list,t=>t.feasible),compatible:sum(data.groups,g=>g.bound.compatible),
    hard:n(data.groups,g=>g.bound.compatible<g.bound.possible),groups,
    interaction:{both:interaction('robust'),episodes:interaction('wins'),
      bare:interaction('robust','endpoints','jointUnbudgeted','unbudgeted'),
      restricted:interaction('wins','endpoints','jointUnbudgeted','unbudgeted'),
      strict:list.filter(t=>all(t,'model')&&['prior','endpoints','joint'].every(k=>t.y[k].every(r=>!r.won))).map(t=>t.id)},
    stats,relative};
}

// Additional families only for the replay of previously exposed C data.
const retained='3a314f1ac4009d5adbd442561b5ab0307bd5b3be';
const commands=x=>x.events.filter(t=>t.command).map(t=>t.command);
export function overview(batch){
  const before=batch.prior.rows;
  const info={};
  for(const [name,{cpu,peak,load,elapsed,rows}]of Object.entries(batch)){
    const events=rows.flatMap(t=>t.events);
    const gains=[],losses=[],changes=[];
    for(const [i,x] of rows.entries()){
      const b=before[i];
      assert.equal(x.opening,b.opening);
      if(x.credit!==b.credit)(x.credit?gains:losses).push(i);
      if(x.history!==b.history){
        const v=commands(x),z=commands(b);
        let k=0;while(k<Math.max(v.length,z.length)&&eq(v[k],z[k]))k++;
        assert(k<Math.max(v.length,z.length));
        changes.push({i,at:k+1,prior:z[k]??null,next:v[k]??null});
      }
    }
    const by=i=>Object.fromEntries([...Map.groupBy(rows,t=>t.base)].map(([b,vs])=>[b,n(vs,r=>r[i])]));
    info[name]={...activations(events),won:n(rows,t=>t.credit),games:rows.length,byBase:by('credit'),
      cuts:n(events,t=>t.cuts),actions:sum(rows,t=>t.commands),silent:n(rows,t=>!t.commands),
      development:sum(events,t=>t.spent.search),walks:sum(events,t=>t.spent.walks),
      edges:sum(events,t=>t.spent.edges),branches:sum(events,t=>t.branches),
      peakBranches:Math.max(...events.map(e=>e.branches)),possible:n(events,t=>t.options>1),
      cpuMs:(cpu.user+cpu.system)/1000,elapsed,peak,load,latency:spans(events.map(e=>e.ms)),
      gains,losses,changes};
  }
  assert.deepEqual(batch.direct.rows.map(t=>t.history),batch.model.rows.map(t=>t.history));
  return info;
}
async function cross(folder,out){
  const {verifyRun,comparisons}=await import('./guarantee-others.mjs');
  if(folder)assert(!existsSync(out));
  const data=folder?{}:readData(out),report={};
  for(const family of ['stock','placements','retained']){
    if(folder)data[family]={};
    for(const name of comparisons(family)){
      if(folder)data[family][name]=readData(folder+'/'+family+'-'+name+'.json.gz');
      const run=data[family][name];
      assert.equal(run.sha,family==='retained'?retained:revision);
      assert.equal(run.name,name);assert.equal(run.family,family);
      assert.equal(run.link,data.stock.prior.link);
      verifyRun(run);
    }
    const s=report[family]=overview(data[family]);
    console.log(family,s.prior.won,s.model.won,s.model.changes.length,s.model.actions);
  }
  if(folder)writeFileSync(out,gzipSync(JSON.stringify(data),{level:9}),{flag:'wx'});
  return report;
}
export function check(data){
  const old=readData();
  assert.equal(data.sha,revision);
  assert.equal(data.version,'U765b');
  verify(data,old.groups);
  compareBase(data,old);
  const r=summary(data);
  assert.equal(r.relative.direct.changed,0);
  assert.equal(r.relative.permuted.changed,0);
  return r;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const r=check(readData(process.argv[2]??focal));
  console.table(Object.fromEntries(Object.entries(r.stats).map(([k,t])=>
    [k,[t.wins,t.robust,t.command,t.blocked,t.cuts,t.influence,t.across]])));
  await cross(process.argv[3],process.argv[4]??external);
}
