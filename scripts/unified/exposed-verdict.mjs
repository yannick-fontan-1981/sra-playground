import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from './harness.mjs';
import {developmentWorlds} from './exposed-worlds.mjs';
import {versions,reproduce,report} from './exposed-comparison.mjs';

export const archive='docs/unified/evidence/U736b-exposed.json.gz';
const count=(arr,f)=>arr.filter(f).length;
export const sign=r=>digest([r.history,r.reason,r.events.map(({elapsed,forms,...s})=>s)]);
export function paired(a,b){
  assert.equal(a.length,b.length);
  return {gains:count(a,(r,i)=>!r.credit&&b[i].credit),losses:count(a,(r,i)=>r.credit&&!b[i].credit),
    changed:count(a,(r,i)=>r.history!==b[i].history),
    recovered:count(a,(r,i)=>!r.commands&&b[i].credit),
    stayed:count(a,(r,i)=>r.credit&&b[i].credit),
    silent:count(b,r=>!r.credit&&!r.commands)};
}
export function evidence(run,base=run){
  const cases=Object.groupBy(run.rows,t=>t.class),control=Object.groupBy(base.rows,t=>t.class);
  const parts={};
  for(const [k,xs] of Object.entries(cases)){
    const stats=report(xs)[k],change=paired(control[k],xs);
    const start=xs.map(t=>t.events[0]);
    parts[k]={...stats,...change,
      forms:[...new Set(xs.flatMap(t=>t.events.flatMap(u=>u.forms)))].sort(),
      intent:count(start,t=>t.needs.length),grounded:count(start,t=>t.facts.length),
      initialChoice:count(start,t=>t.admissible>1),
      completeBase:count(Object.values(Object.groupBy(xs,t=>t.base)),a=>a.every(r=>r.credit))};
  }
  return parts;
}
export function validate(runs,{replay=true}={}){
  const worlds=Array.from(developmentWorlds());
  const summary={};
  let steps=0,episodes=0;
  for(const [k,v] of Object.entries(versions)){
    const r=runs[k];
    assert.equal(k,r.arm);assert.deepEqual(v,r.config);
    assert.deepEqual(r.receipt,runs.model.receipt);
    assert.equal(r.rows.length,worlds.length);
    assert.deepEqual(r.summary,report(r.rows));
    const trace=new Map();
    for(const [i,t] of r.rows.entries()){
      const {create,...meta}=worlds[i];
      assert.deepEqual(JSON.parse(JSON.stringify(meta)),Object.fromEntries(Object.keys(meta).map(z=>[z,t[z]])));
      assert.equal(t.opening,runs.model.rows[i].opening);
      assert.equal(t.commands,count(t.events,e=>e.command));
      if(k==='direct')assert.equal(sign(t),sign(runs.model.rows[i]));
      if(replay)reproduce(create,t);
      episodes++;steps+=t.commands;
      for(const e of t.events){
        assert(e.branches<=32);
        const cmd=JSON.stringify(e.command??null);
        if(trace.has(e.input))assert.equal(cmd,trace.get(e.input));
        else trace.set(e.input,cmd);
      }
    }
    summary[k]=evidence(r,runs.model);
  }
  const exchanges=worlds.filter(t=>t.class==='exchange');
  const bound=Object.values(Object.groupBy(exchanges,t=>t.base)).reduce((s,t)=>s+t[0].bound.attainable,0);
  return {summary,episodes,steps,bound};
}
export function compile(prefix){
  const runs=Object.fromEntries(Object.keys(versions).map(k=>[k,read(prefix+'-'+k+'.json.gz')]));
  return {runs,verdict:validate(runs)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const t=process.argv[2]?compile(process.argv[2]):read(archive);
  const result=process.argv[2]?t.verdict:validate(t.runs);
  assert.deepEqual(t.verdict,result);
  if(process.argv[3]){assert(!existsSync(process.argv[3]));save(process.argv[3],t)}
  const {summary,...rest}=result;
  console.log(JSON.stringify(rest));
  for(const [k,s] of Object.entries(summary))console.log(k,s.contact.won,s.exchange.won,
    s.exchange.gains,s.exchange.losses,s.stock.won);
}
