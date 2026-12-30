// Attribution for the already public diagnostic. Do not accept a
// different, partly overlapping, or masked population here.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {digest,read,save} from './harness.mjs';

const root='docs/unified/evidence/';
const {open,reserved}=read(root+'U588a-protocol.json');
const codes=[...open,...reserved].sort();
const variants=read(root+'U592a-arms.json');
const report=()=>read(root+'U592o-diagnostic.json.gz');
const action=s=>s.point?[s.action,s.point.x,s.point.y]:[s.action];

function onset(left,right){
  const a=left.steps,b=right.steps;
  let i=0;
  for(;i<a.length&&i<b.length;i++){
    if(action(a[i]).join()!==action(b[i]).join())break;
    assert.equal(a[i].after,b[i].after);
  }
  if(i===a.length&&i===b.length)return null;
  assert(i<a.length&&i<b.length);
  assert.equal(a[i].level,b[i].level);
  const prior=i?a[i-1].after:left.opening;
  assert.equal(prior,i?b[i-1].after:right.opening);
  return {i,level:a[i].level,prior,left:action(a[i]),right:action(b[i]),
    firstResult:a[i].after,secondResult:b[i].after};
}

export function compare(input,pack=report()){
  const byMode=new Map();
  assert.equal(pack.checks.length,variants.length);
  const totals=[];
  for(const [i,t]of pack.checks.entries()){
    const {mode,tag,policy}=variants[i];
    assert.deepEqual([t.mode,t.tag,t.policy],[mode,tag,policy]);
    const dir=join(input,'diag-'+tag,'native',policy);
    const {manifest,rows}=read(join(dir,'panel.json.gz'));
    assert.equal(manifest.source,pack.source);
    assert.equal(manifest.fingerprint,pack.fingerprint);
    assert.deepEqual(rows.map(x=>x.code).sort(),codes);
    assert.deepEqual(t.results.map(x=>x.code).sort(),codes);
    const data=[];
    for(const row of rows){
      const r=t.results.find(v=>v.code===row.code);
      assert.equal(row.opening,pack.inputs[row.code].opening);
      assert.equal(row.hash,r.hash);assert.equal(digest(row.steps),r.hash);
      const actions=row.steps.map(x=>x.action);
      const count=k=>actions.filter(v=>v===k).length;
      const assigned=r.assignments??[];
      for(const q of assigned){
        const got=row.steps[q.i];
        assert(got.point&&got.action===6);
        assert.equal(q.proposal,got.action+'@'+[got.point.x,got.point.y]);
        assert(q.cost<=q.remaining&&q.supported>0&&q.worlds>=q.supported);
        assert.equal(got.level,q.level);
      }
      data.push({code:row.code,hash:r.hash,paid:r.paid,won:r.won,finished:+r.finished,undo:count('undo'),
        reset:count('reset'),acts:r.roles?.active??0,actual:assigned.length,latent:r.roles?.latent??0,
        disputed:r.roles?.conflicts??0,open:r.roles?.possible??0,cut:r.roles?.capped??0});
    }
    const fields=Object.keys(data[0]).slice(2);
    const result=Object.fromEntries(fields.map(k=>[k,data.reduce((n,v)=>n+v[k],0)]));
    assert.equal(result.paid,t.summary.gestures);assert.equal(result.won,t.summary.won);
    assert.equal(result.actual,result.acts);
    totals.push({mode,...result,data});
    byMode.set(mode,rows);
  }
  const contrast=(x,y)=>codes.map(code=>{
    const row=k=>byMode.get(k).find(t=>t.code===code);
    const l=row(x),r=row(y);
    return {code,same:l.hash===r.hash,levels:r.won-l.won,
      gestures:r.steps.length-l.steps.length,first:onset(l,r)};
  });
  return {source:pack.source,receipt:digest(pack),replayed:pack.replayed,totals,
    purpose:contrast('degraded','adaptive'),withoutNames:contrast('adaptive','anonymousExclusive'),
    effect:contrast('anonymousIndependent','anonymousExclusive'),
    relabel:contrast('anonymousExclusive','anonymousRenamed'),
    prior:contrast('named','adaptive'),portfolio:contrast('intact','full')};
}
export function check(proof,source=report()){
  assert.equal(proof.source,source.source);assert.equal(proof.receipt,digest(source));
  assert.equal(proof.replayed,proof.totals.reduce((n,t)=>n+t.paid,0));
  for(const [i,t]of proof.totals.entries()){
    const v=source.checks[i];
    assert.equal(t.mode,v.mode);
    for(const row of v.results){
      const spent=t.data.find(q=>q.code===row.code);
      assert.equal(row.hash,spent.hash);assert.equal(row.won,spent.won);
      assert.equal(row.paid,spent.paid);assert.equal(spent.acts,row.roles?.active??0);
    }
  }
  assert(proof.relabel.every(t=>t.same&&t.first===null));
  assert(proof.effect.every(t=>t.same===(t.first==null)));
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const f=root+'U592p-effects.json';
  const proof=process.argv[2]?compare(process.argv[2]):read(f);
  check(proof);
  if(process.argv[2])save(f,proof);
  for(const t of proof.totals)console.log(t.mode,t.won,t.paid,t.acts,t.undo,t.reset,t.latent,t.disputed,t.cut);
  for(const k of ['effect','relabel','portfolio','prior'])console.log(k,proof[k].filter(x=>!x.same)
    .map(t=>[t.code,t.levels,t.gestures,t.first?.i].join('/')).join(' '));
}
