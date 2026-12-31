// Examiner only. Verifies historical controls against their
// archives and separates the rights, price and use of each computation.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from './harness.mjs';
import {paired} from './exposed-verdict.mjs';
import {validateRuns} from './endowment-verdict.mjs';
import {stocks} from './endowment-study.mjs';
import {reproduce} from './exposed-comparison.mjs';
import {controls,variants,example} from './lineage-comparison.mjs';

export const source='4d7a2489478e266c0cce10f27eceaa841e338433';
export const file='docs/unified/evidence/U742b-consultations.json.gz';
const keys=Object.keys;
const n=(xs,f)=>xs.filter(f).length;
const sum=(xs,f)=>xs.reduce((s,t)=>s+f(t),0);
const issue=e=>e.details.find(d=>Object.hasOwn(d,'trigger'));
const fingerprint=rows=>rows.map(r=>digest([r.history,r.reason]));
const pct=(v,q)=>v.slice().sort((a,b)=>a-b)[Math.ceil(q*v.length)-1];
export function altered(a,b){
  const out=[];
  for(const [i,r]of a.entries()){
    const s=b[i];
    const j=r.events.findIndex((e,h)=>digest(e.command??null)!==digest(s.events[h]?.command??null));
    if(j<0){assert.equal(r.history,s.history);continue}
    const l=r.events[j],p=s.events[j];
    assert.equal(l.input,p.input);
    out.push({i,j,from:l.command,to:p.command,earlier:r.credit,now:s.credit,
      spent:digest(l.before)===digest(p.before),width:l.width===p.width,
      candidates:digest(l.proof?.candidates??null)===digest(p.proof?.candidates??null)});
  }
  return out;
}
function original(report,model){
  assert.equal(report.source,source);
  const retained=read('docs/unified/evidence/U690e-protection.json.gz').records.filter(t=>t.v===0);
  const worlds=[...stocks()];
  const detail={};
  for(const [k,a]of Object.entries(report.rows)){
    const {probes:rows}=a;
    assert.equal(rows.length,worlds.length);
    const times=rows.flatMap(t=>t.bills);
    for(const [i,t]of rows.entries()){
      const expected=retained[i].arms[k];
      assert.equal(t.id,expected.id);
      assert.equal(digest(t.commands),expected.hash);
      const w=worlds[i].create();
      assert.equal(t.opening,digest(w.show()));
      let credit=false;
      for(const command of t.commands){
        assert(!credit);credit=!!w.send(command).credit;
      }
      assert.equal(credit,t.metrics.won);
      assert.equal(credit,expected.won);
      assert(t.metrics.branches<=32&&t.metrics.cost<=256);
    }
    const left=rows.map(t=>({credit:t.metrics.won,history:digest(t.commands),commands:t.commands.length}));
    const right=model.map(t=>({...t,history:digest(t.events.flatMap(e=>e.command?[e.command]:[]))}));
    detail[k]={...paired(left,right),wins:n(rows,t=>t.metrics.won),gestures:sum(rows,t=>t.commands.length),
      price:[.5,.95,1].map(q=>pct(times,q)),peak:a.peak,cpu:(a.cpu.user+a.cpu.system)/1000,
      admissions:rows.length,branches:Math.max(...rows.map(t=>t.metrics.branches))};
  }
  return detail;
}
export function validate(data){
  const {tests,strict,probe,old}=data;
  const result=validateRuns(tests,variants,source,true,true);
  const prior=read('docs/unified/evidence/U740b-continuations.json.gz').runs;
  const anchor={old:'before',cache:'reuse',strict:'model',uncached:'factorrank'};
  const worlds=[...stocks()];
  const directCheck={};
  for(const [name,settings]of Object.entries(controls)){
    const t=strict[name];
    assert.equal(t.source,source);assert.equal(t.arm,name);assert.deepEqual(t.config,settings);
    assert(!Object.keys(t.receipt).some(p=>/inventory-reader|protect-schedule/.test(p)));
    assert.deepEqual(fingerprint(t.rows),fingerprint(prior[anchor[name]].rows));
    for(const [i,r]of t.rows.entries()){
      reproduce(worlds[i].create,r);
      assert.equal(r.opening,tests.model.rows[i].opening);
      assert(r.events.every(e=>e.branches<=32));
    }
    directCheck[name]={...t.summary.stock,elapsed:t.elapsed,peak:t.memory,cpu:(t.cpu.user+t.cpu.system)/1000};
  }
  const model=tests.model.rows;
  const call={};
  for(const [name,arm]of Object.entries(tests)){
    const all=arm.rows.flatMap(t=>t.events);
    const s=all.flatMap(t=>issue(t)?[issue(t)]:[]);
    const d=altered(strict.strict.rows,arm.rows);
    call[name]={opportunities:s.length,triggers:n(s,t=>t.trigger),calls:sum(s,t=>t.calls),
      consulted:n(s,t=>!!t.lookup),examined:sum(s,t=>t.lookup?.examined??0),
      estimates:n(s,t=>!!t.result),proposals:sum(s,t=>t.proposals),
      used:n(s,t=>t.used),changes:d.length,delta:paired(strict.strict.rows,arm.rows),
      stops:Object.fromEntries(Object.entries(Object.groupBy(s,t=>t.stop??'submitted')).map(([k,a])=>[k,a.length]))};
  }
  const matrix={interaction:0,exclusive:[],loss:[],patterns:{}};
  for(const [i,x]of model.entries()){
    const bits=[strict.uncached,strict.strict,tests.nocache,tests.model].map(t=>Number(t.rows[i].credit));
    const [z,a,b,c]=bits;
    matrix.interaction+=c-a-b+z;
    if(c&&!a&&!b&&!z)matrix.exclusive.push(i);
    if(!c&&a&&b&&z)matrix.loss.push(i);
    const key=bits.join('');
    (matrix.patterns[key]??=[]).push(i);
  }
  const rights=altered(tests.right.rows,model);
  for(const d of rights){
    const from=tests.right.rows[d.i].events[d.j],to=model[d.i].events[d.j];
    assert(d.spent&&d.width&&d.candidates);
    assert.deepEqual(from.proof.cost,to.proof.cost);
    assert.equal(from.preferred,to.preferred);assert.equal(issue(to).proposals,1);
  }
  assert.deepEqual(probe.receipt,tests.model.receipt);assert.equal(probe.source,source);
  const exam=example(),prices={};
  for(const k of keys(variants)){
    const rows=probe.results[k];
    assert.equal(rows.length,exam.length);
    for(const [i,r]of rows.entries()){
      assert.equal(r.remaining,exam[i].remaining);assert.equal(r.law,exam[i].law);
      reproduce(exam[i].create,r);
      if(k==='direct'||k==='permuted')assert.equal(r.history,probe.results.model[i].history);
    }
    prices[k]=[5,7].map(budget=>{
      const group=rows.filter(t=>t.remaining===budget);
      assert.equal(new Set(group.map(r=>digest(r.events[0].command))).size,1);
      return {budget,command:group[0].events[0].command,scores:group.map(r=>Number(r.credit)),
        gestures:sum(group,t=>t.commands)};
    });
  }
  return {result,history:original(old,model),directCheck,rights,call,prices,matrix,
    selected:n(model.flatMap(t=>t.events),e=>e.proof?.project?.conditioned),
    baseline:altered(strict.strict.rows,model),flat:altered(tests.flat.rows,model)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=file,prefix]=process.argv.slice(2);
  if(prefix)assert(!existsSync(out));
  const fetch=k=>read(prefix+'-'+k+'.json.gz');
  const pack=vs=>Object.fromEntries(keys(vs).map(k=>[k,fetch(k)]));
  const data=prefix?{tests:pack(variants),strict:pack(controls),old:fetch('history'),probe:fetch('example')}:read(out);
  const verdict=validate(data);
  if(prefix)save(out,{...data,verdict});
  assert.deepEqual(read(out).verdict,JSON.parse(JSON.stringify(verdict)));
  for(const [k,t]of Object.entries(verdict.result.stats)){
    const b=verdict.call[k];
    console.log(k,t.won,t.commands,b.triggers,b.calls,b.proposals,b.changes,t.cuts);
  }
  console.log('rights',verdict.rights.length,'joint',verdict.matrix.interaction,verdict.matrix.exclusive.length);
}
