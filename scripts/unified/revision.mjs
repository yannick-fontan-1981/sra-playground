// Prospective test of the procedure editor, separate from the game panel.
// No hidden preference goes to MethodStudy. The visible result of each
// training round supplies only the index of the chosen alternative.
import assert from 'node:assert/strict';
import { MethodStudy } from '../../src/gsa/method-study.mjs';
import { digest, evidence, save, read, sum } from './harness.mjs';

const fields=['delay','capacity','exposure'];
const directions=[-1,1];
const families=['ordinal','additive'];
const seed=324205;
function orders(xs){
  return xs.length?xs.flatMap(x=>orders(xs.filter(y=>x!==y)).map(z=>[x,...z])):[[]];
}
const cases=orders(fields).flatMap(order=>directions.flatMap(a=>directions.flatMap(b=>
  directions.map(c=>order.map((field,i)=>({field,sign:[a,b,c][i]}))))));
function data(){
  let state=seed;
  const draw=n=>{
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return Math.floor(state/4294967296*n);
  };
  const keys=new Set();
  return Array.from({length:128},(_,i)=>{
    const width=i<64?3+draw(2):5+draw(4);
    for(;;){
      const pool=Array.from({length:27},(_,i)=>i),r=[];
      while(r.length<width)r.push(pool.splice(draw(pool.length),1)[0]);
      const key=r.slice().sort((a,b)=>a-b).join();
      if(keys.has(key))continue;
      keys.add(key);
      return r.map(v=>Object.fromEntries(fields.map((x,j)=>[x,Math.floor(v/3**j)%3])));
    }
  });
}
const rows=data();
// The additive family permits compensation. No term within an ordinal
// ranking can implement it exactly on all possible rows.
function reference(order,kind,row){
  const bases=kind==='ordinal'?[9,3,1]:[4,3,2];
  const merit=row.map(t=>sum(order.map(({field,sign},i)=>t[field]*sign*bases[i])));
  const best=Math.max(...merit);
  return merit.flatMap((s,i)=>s===best?[i]:[]);
}
const train=rows.slice(0,64),held=rows.slice(64);
const evaluate=(spec,part,gold)=>sum(part.map((r,i)=>Number(gold[i].includes(spec(r)))));
const unit=fields.flatMap(field=>directions.map(sign=>row=>{
  const scores=row.map(r=>r[field]*sign);
  return scores.indexOf(Math.max(...scores));
}));
function run(order,kind){
  const labels=train.map(row=>reference(order,kind,row));
  const fit=unit.map(f=>evaluate(f,train,labels));
  const best=fit.indexOf(Math.max(...fit));
  const methods=[0,1,2,3].map(cap=>{
    const m=new MethodStudy(fields,cap);
    for(const [i,row]of train.entries()){
      const f=m.forecast('before/'+i,'task/'+i,row);
      m.settle(f.ref,'after/'+i,labels[i]);
    }
    return m;
  });
  const final=methods.at(-1);
  const learned=final.current();
  const history=final.report();
  for(const event of history.changes){
    if(event.accepted==null)continue;
    const p=history.programs[event.accepted];
    assert(!p.scopes.includes(event.scope));
    assert(!p.from.includes(event.after));
    assert.equal(p.parent,event.version);
    assert.equal(p.terms.length,history.programs[p.parent].terms.length+1);
  }
  // Compute held answers only after all methods are frozen.
  const next=held.map(row=>reference(order,kind,row));
  const scores=methods.map(m=>evaluate(r=>m.preview(r).pick,held,next));
  const single=evaluate(unit[best],held,next);
  const choices=held.map(r=>final.preview(r).pick);
  final.checkout(0,'root control');
  assert.equal(evaluate(r=>final.preview(r).pick,held,next),scores[0]);
  final.checkout(learned.id,'reinstatement');
  assert.deepEqual(held.map(r=>final.preview(r).pick),choices);
  return {order,single,best,scores,terms:learned.terms,history:digest(history),
    accepted:history.changes.filter(t=>t.accepted!=null).length,
    revoked:history.changes.filter(t=>t.revoked!=null).length};
}
const report={seed,training:train.length,held:held.length,inputs:digest(rows),results:{}};
for(const kind of families){
  const details=cases.map(o=>run(o,kind));
  const total=f=>sum(details,f);
  const summary={laws:details.length,test:held.length*details.length,
    scores:[0,1,2,3].map(k=>total(d=>d.scores[k])),single:total(d=>d.single),
    improved:total(d=>+(d.scores[3]>d.scores[1])),
    regressed:total(d=>+(d.scores[3]<d.scores[1])),
    recursive:total(d=>+(d.terms.length>=2)),revoked:total(d=>d.revoked),
    exact:total(d=>+(d.scores[3]===held.length))};
  report.results[kind]={summary,details};
  console.log(kind,summary);
}
const output=evidence+'U54-revision.json';
if(process.argv.includes('--write'))save(output,report);
else assert.deepEqual(report,read(output));
