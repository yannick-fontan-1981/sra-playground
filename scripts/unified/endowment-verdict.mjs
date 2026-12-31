// Public inventory and selection controls only, no target labels in the actor.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest,read,save} from './harness.mjs';
import {report,reproduce} from './exposed-comparison.mjs';
import {paired} from './exposed-verdict.mjs';
import {arms,stocks} from './endowment-study.mjs';
import {maximumJoint} from './reserve-risk.mjs';
export const path='docs/unified/evidence/U739b-reserve.json.gz';
const source='3b6d2b84dd2d652553b94a2169586536f86544cc';
const count=(ts,f)=>ts.filter(f).length;
const sum=(ts,f)=>ts.reduce((n,t)=>n+f(t),0);
const tally=ts=>Object.fromEntries(Object.entries(Object.groupBy(ts,x=>x)).map(([k,v])=>[k,v.length]));
const moment=r=>digest([r.history,r.reason,r.events.map(({elapsed,used,forms,proof,...s})=>s)]);
function ticks(rows,metric){
  const values=rows.map(metric).sort((a,b)=>a-b);
  return [.5,.95,1].map(q=>+values[Math.ceil(q*values.length)-1].toFixed(3));
}

export function validateRuns(runs,versions,source,full=true,projection=false){
  const list=Array.from(stocks());
  const stock=read('docs/unified/evidence/U690e-protection.json.gz').records.filter(r=>r.v===0);
  const groups=Object.values(Object.groupBy(stock,r=>r.group));
  const ceilings=groups.map(rows=>maximumJoint(rows[0].spec));
  const model=runs.model.rows;
  const history=Object.fromEntries(Object.keys(stock[0].arms).map(k=>{
    const xs=stock.map(t=>t.arms[k]);
    const {gains,losses,stayed}=paired(xs.map(t=>({credit:t.won})),model);
    return [k,{won:count(xs,t=>t.won),initial:count(xs.slice(0,36),t=>t.won),gains,losses,stayed}];
  }));
  const stats={};
  let motions=0;
  for(const [arm,config]of Object.entries(versions)){
    const run=runs[arm],xs=run.rows;
    assert.equal(run.arm,arm);
    assert.deepEqual(run.config,config);
    assert.equal(run.source,source);
    assert.deepEqual(run.receipt,runs.model.receipt);
    assert(!Object.keys(run.receipt).some(k=>/inventory-reader/.test(k)));
    const schedule=run.receipt['gsa/knowledge/atlas/protect-schedule.mjs'];
    if(projection)assert.deepEqual(schedule?.parts,[[1,37],[39,41]]);
    else assert(!schedule);
    assert.equal(xs.length,list.length);
    assert.deepEqual(run.summary,report(xs));
    const issued=new Map();
    for(const [i,row]of xs.entries()){
      const {create,...meta}=list[i];
      for(const [k,v]of Object.entries(meta))assert.deepEqual(row[k],v);
      if(full)reproduce(create,row);
      assert.equal(row.opening,model[i].opening);
      assert.equal(row.commands,count(row.events,e=>!!e.command));
      motions+=row.commands;
      if(row.credit)assert(row.bound.feasible&&row.commands>=row.bound.floor);
      if(arm==='direct')assert.equal(moment(row),moment(model[i]),'direct '+i);
      if(arm==='permuted')assert.equal(row.history,model[i].history,'permutation '+i);
      for(const e of row.events){
        assert(e.branches<=32&&e.width<=e.branches);
        const key=digest(e.command??null);
        if(issued.has(e.input))assert.equal(issued.get(e.input),key);
        else issued.set(e.input,key);
      }
    }
    const selected=Object.values(Object.groupBy(xs,t=>t.opening));
    assert.equal(selected.length,ceilings.length);
    selected.forEach((g,i)=>assert(count(g,t=>t.credit)<=ceilings[i].public));
    const ev=xs.flatMap(r=>r.events),updates=ev.flatMap(e=>e.updates??[]);
    const pauses=xs.filter(t=>t.bound.feasible&&!t.credit).map(t=>
      t.events.at(-1).proof?.refusals[0]?.cause??t.reason);
    const out=stats[arm]={...run.summary.stock,initial:count(xs.slice(0,36),r=>r.credit),
      opposite:count(xs.slice(36),r=>r.credit),amongFeasible:tally(pauses),
      withdrawals:count(updates,t=>t.withdrawn),afterWithdrawal:count(xs,t=>t.credit&&
        t.events.some(e=>e.updates?.some(u=>u.withdrawn))),
      denied:count(updates,t=>t.refused),forecasts:tally(updates.map(t=>t.status)),
      distinctRoots:count(ev,t=>t.options>1),plans:sum(ev,e=>e.projects),
      p:paired(runs.cold.rows,xs),versus:paired(xs,model),
      costs:Object.fromEntries(Object.keys(ev[0].spent).map(k=>[k,sum(ev,e=>e.spent[k])])),
      timing:ticks(ev,e=>sum(Object.values(e.used),t=>t)),
      details:Object.fromEntries(Object.keys(ev[0].used).map(k=>[k,ticks(ev,e=>e.used[k])])),
      cpu:(run.cpu.user+run.cpu.system)/1000,elapsed:run.elapsed,peak:run.memory};
    assert.equal(out.initial+out.opposite,out.won);
  }
  return {stats,history,motions,physical:sum(ceilings,v=>v.individual),attainable:sum(ceilings,v=>v.public)};
}
export function main(file,prefix,versions,source,extra){
  if(prefix)assert(!existsSync(file));
  const runs=prefix?Object.fromEntries(Object.keys(versions).map(k=>
    [k,read(prefix+'-'+k+'.json.gz')])):read(file).runs;
  const verdict=validateRuns(runs,versions,source);
  if(extra)verdict.other=extra(runs);
  if(prefix)save(file,{runs,verdict});
  assert.deepEqual(read(file).verdict,JSON.parse(JSON.stringify(verdict)));
  for(const [k,t]of Object.entries(verdict.stats))
    console.log(k,t.won,t.initial,t.opposite,t.commands,t.p.gains,t.p.losses,t.branches,t.cuts);
  console.log('limits',verdict.physical,verdict.attainable,'gestures',verdict.motions);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file=path,prefix]=process.argv.slice(2);
  main(file,prefix,arms,source);
}
