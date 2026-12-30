import assert from 'node:assert/strict';
import {read,evidence,digest,save,sum} from './harness.mjs';
import {subjects} from './variation-book.mjs';
import {encoded,sameEncoding} from '../../src/gsa/factors/collections.mjs';
import {orbit} from '../../src/gsa/factors/input-orbit.mjs';
import {interventions,change} from '../../src/gsa/factors/shared-conditions.mjs';
import {simultaneous} from '../../src/gsa/factors/joint-conditions.mjs';
import {investigations,chooseInvestigation} from '../../src/gsa/factors/relational-staging.mjs';
import {reconsider} from '../../src/gsa/factors/contrast-experiments.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';

function check(formula,method,laws,t){
  const [a,b]=t.changes;
  const apply=(h,g)=>change(h,g);
  const updated=laws.map(h=>apply(apply(h,a),b));
  assert.deepEqual(updated,laws.map(h=>apply(apply(h,b),a)));
  // Both single changes give the same material result in the rivals.
  for(const [i,h]of laws.entries()){
    for(const [j,q]of [h,apply(h,a),apply(h,b)].entries())
      assert.deepEqual(derive(formula,t.x,q),t.controls[j]);
    assert.deepEqual(derive(formula,t.x,updated[i]),t.result[i]);
    const restored=change(change(updated[i],{path:b.path,value:b.old}),{path:a.path,value:a.old});
    assert.deepEqual(h,restored);
  }
  const cost=3+Number(!!t.index),budget=cost+Number(method==='restore');
  const requests=investigations(formula,updated,[{values:t.x}],cost);
  assert.equal(requests.length,1);
  const q=chooseInvestigation(requests,method,budget);
  assert.equal(q,requests[0]);
  const dummy={before:q.before,after:q.after,cost,available:false};
  assert.equal(chooseInvestigation([dummy,q],method,budget),q);
  assert.equal(chooseInvestigation([q,dummy],method,budget),q);
  assert.equal(chooseInvestigation(requests,method,budget-1),undefined);
  assert.equal(reconsider(q,q.before),'stationary');
  assert.equal(reconsider(q,q.after),'changed');
  assert.equal(reconsider(q,undefined),'unknown');
  const other=[...q.before,...q.after,0];
  assert.equal(reconsider(q,other),'other');
  return {cost,budget};
}
export function compare(book,items,old,p){
  return old.map(({id,formula,method,pending,results},i)=>{
    const chosen=results.filter(t=>t.reason==='same'&&!t.witness);
    const out={id,formula,method,pending,former:results.some(t=>t.reason==='same'&&t.witness),questions:[]};
    assert.equal(book[i].id,id);
    for(const [j,t]of items[i].anchors.entries()){
      const queries=chosen.filter(r=>r.j===j);
      if(!queries.length)continue;
      const {nodes,stop}=orbit(formula,book[i].samples,j,t.values,p.limits);
      assert.equal(stop,'closed');
      for(const {rule,available}of queries){
        const laws=[t.rules[0],t.rules[rule]],pair=digest([formula,...laws.map(encoded).sort()]);
        for(const q of nodes){
          const y=laws.map(h=>derive(formula,q.values,h));
          assert(y[0]&&y[1]&&sameEncoding(...y));
        }
        const trial=simultaneous(formula,nodes,...laws,interventions(formula,book[i].samples,j));
        assert.equal(trial.available,available);
        const checks={};
        for(const f of ['best','separate','triple','silent'])if(trial[f]){
          const w=trial[f];
          checks[f]=check(formula,method,laws,w);
          if(w.triple){
            assert(w.index>0);
            const [a,b]=w.changes;
            for(const ds of [[],[a],[b],[a,b]]){
              const values=laws.map(h=>derive(formula,nodes[0].values,ds.reduce((r,d)=>change(r,d),h)));
              assert(values[0]&&values[1]&&sameEncoding(...values));
            }
          }
        }
        out.questions.push({j,rule,pair,...trial,checks});
      }
    }
    assert.equal(out.questions.length,chosen.length);
    return out;
  });
}
export function summarize(records){
  const all=records.flatMap(t=>t.questions);
  const count=f=>{
    const cases=all.filter(f),eligible=records.filter(r=>r.questions.some(f));
    return {cases:cases.length,laws:new Set(cases.map(t=>t.pair)).size,subjects:eligible.length,
      unresolved:eligible.filter(t=>t.pending&&!t.former).length,
      methods:new Set(eligible.map(t=>t.method)).size,formulas:new Set(eligible.map(t=>t.formula)).size};
  };
  const total=f=>sum(all,t=>t[f]);
  return {all:count(()=>true),pairs:total('pairs'),contrasts:total('contrasts'),evaluations:total('evaluations'),
    available:count(t=>t.available>=2),squares:count(t=>t.pairs>0),proven:count(t=>t.best),
    direct:count(t=>t.best?.index===0),input:count(t=>t.best?.index>0),triple:count(t=>t.triple),
    separate:count(t=>t.separate),silent:count(t=>t.silent),
    byFormula:Object.fromEntries([...new Set(records.map(t=>t.formula))].map(k=>{
      const r=records.filter(t=>t.formula===k).flatMap(t=>t.questions);
      return [k,[r.length,r.filter(t=>t.pairs).length,r.filter(t=>t.best).length,r.filter(t=>t.triple).length]];
    }))};
}
export function main(){
  const p=read(evidence+'U487a-protocol.json'),book=subjects();
  const old=read(evidence+'U473b-conditions.json.gz'),data=read(evidence+'U456b-interactions.json.gz');
  assert.equal(data.summary.source,digest(book.map(s=>[s.id,s.contract,s.samples])));
  assert.equal(digest(data.records),data.summary.proof);assert.equal(digest(old.records),old.summary.proof);
  const records=compare(book,data.records,old.records,p);
  const summary={protocol:digest(p),parent:old.summary.proof,proof:digest(records),
    all:summarize(records),initial:summarize(records.filter(t=>Number(t.id.slice(1))<=207))};
  for(const k of ['all','initial']){
    const b=old.summary[k].closed;
    assert.equal(summary[k].all.cases,b.all.questions-b.success.questions);
  }
  if(process.argv.includes('--save')){
    save(evidence+'U487b-joint.json',summary);
    save(evidence+'U487b-joint.json.gz',{summary,records});
  }
  console.log(JSON.stringify(summary.all));
}
if(import.meta.main)main();
