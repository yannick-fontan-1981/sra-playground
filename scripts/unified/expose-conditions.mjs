import assert from 'node:assert/strict';
import {read,save,digest,evidence} from './harness.mjs';
import {subjects} from './variation-book.mjs';
import {total} from '../../src/gsa/factors/collections.mjs';
import {orbit} from '../../src/gsa/factors/input-orbit.mjs';
import {interventions,sharedContexts,expose,change} from '../../src/gsa/factors/shared-conditions.mjs';
import {investigations,chooseInvestigation} from '../../src/gsa/factors/relational-staging.mjs';
import {reconsider} from '../../src/gsa/factors/contrast-experiments.mjs';

function check(formula,method,laws,t){
  if(!t)return;
  const {x,delta,before,rival,left,right,depth}=t;
  const updated=laws.map(h=>change(h,delta));
  for(const [i,h]of updated.entries())assert.deepEqual(change(h,{path:delta.path,value:delta.old}),laws[i]);
  assert.deepEqual(before,rival);
  const question=investigations(formula,updated,[{values:x}],depth+2);
  // Recover pays a public undo or a reset before starting the new plan.
  const needed=depth+2+Number(method==='restore');
  const q=chooseInvestigation(question,method,needed);
  assert(q,JSON.stringify({formula,method,t,question}));
  assert(!chooseInvestigation(question,method,needed-1));
  assert.deepEqual(q.before,left);assert.deepEqual(q.after,right);
  assert.equal(reconsider(q,left),'stationary');
  assert.equal(reconsider(q,right),'changed');
  assert.equal(reconsider(q,undefined),'unknown');
}
export function study(record,current,old,limits){
  const {id,formula,method}=record;
  assert.equal(id,old.id);assert.equal(id,current.id);
  const results=[];
  let pending=true,has=false;
  for(const {j,keys,missing}of old.anchors){
    if(!missing)continue;
    has=true;
    if(missing.length!==keys.length-1)pending=false;
    if(!missing.length)continue;
    const {rules,values}=record.anchors[j],a=rules[0];
    const {nodes}=orbit(formula,current.samples,j,values,limits);
    const generate=interventions(formula,current.samples,j);
    for(const {rule,reason}of missing){
      const b=rules[rule],choices=sharedContexts(a,b,generate);
      const result=expose(formula,nodes,a,b,choices);
      for(const k of ['witness','independent','constituent','silent','direct'])
        check(formula,method,[a,b],result[k]);
      results.push({j,rule,reason,...result});
    }
  }
  return {id,formula,method,pending:pending&&has,results};
}
function counts(records,filter){
  const cards=records.map(r=>({...r,results:r.results.filter(filter)}));
  const a=cards.flatMap(t=>t.results);
  const count=f=>({questions:a.filter(f).length,recipients:cards.filter(t=>t.results.some(f)).length,
    newRecipients:cards.filter(t=>t.pending&&t.results.some(f)).length});
  const sum=f=>total(a.map(f));
  return {all:count(()=>true),choices:sum(t=>t.available),attempts:sum(t=>t.attempts),
    unreadable:sum(t=>t.unreadable),eligible:count(t=>t.available),
    independent:count(t=>t.independent),constituent:count(t=>t.constituent),
    silent:count(t=>t.silent),direct:count(t=>t.direct),
    combined:count(t=>t.witness&&!t.direct),success:count(t=>t.witness)};
}
export function summarize(records){
  const all=counts(records,()=>true),closed=counts(records,t=>t.reason==='same');
  const categories=Object.fromEntries(Object.entries(Object.groupBy(records,r=>r.formula)).map(([name,a])=>{
    const b=counts(a,t=>t.reason==='same');
    return [name,[b.all.questions,b.direct.questions,b.combined.questions,b.independent.questions]];
  }));
  return {all,closed,categories};
}
function literalCoverage(records,source){
  const entries=records.flatMap(t=>{
    const data=source.find(s=>s.id===t.id);
    return t.results.filter(x=>x.reason==='same').map(r=>{
      const a=data.anchors[r.j],key=JSON.stringify([t.formula,
        [a.rules[0],a.rules[r.rule]].map(l=>JSON.stringify(l)).sort()]);
      return {key,anchor:JSON.stringify([key,a.values[0]]),formula:t.formula,r};
    });
  });
  const coverage=items=>({all:items.length,formulas:new Set(items.map(t=>t.formula)).size,
    withAnchor:new Set(items.map(t=>t.anchor)).size,rules:new Set(items.map(t=>t.key)).size});
  return {offered:coverage(entries),won:coverage(entries.filter(t=>t.r.witness)),
    independent:coverage(entries.filter(t=>t.r.independent))};
}
export function main(){
  const protocol=read(evidence+'U473a-protocol.json');
  const t=read(evidence+'U456b-interactions.json.gz'),u=read(evidence+'U472b-probes.json.gz');
  const book=subjects();
  assert.equal(t.summary.source,digest(book.map(s=>[s.id,s.contract,s.samples])));
  assert.equal(t.summary.proof,digest(t.records));
  assert.equal(u.summary.proof,digest(u.records));
  const records=t.records.map((q,i)=>study(q,book[i],u.records[i],protocol.limits));
  const summary={protocol:digest(protocol),source:u.summary.proof,proof:digest(records),
    literal:literalCoverage(records,t.records),all:summarize(records),initial:summarize(records.filter(t=>Number(t.id.slice(1))<=207))};
  for(const k of ['all','initial']){
    assert.equal(summary[k].closed.all.questions,u.summary[k].overflow.same);
    assert.equal(summary[k].all.all.questions,total(Object.values(u.summary[k].overflow)));
  }
  save(evidence+'U473b-conditions.json.gz',{summary,records});
  save(evidence+'U473b-conditions.json',summary);
  console.log(JSON.stringify(summary.all));
}
if(import.meta.main)main();
