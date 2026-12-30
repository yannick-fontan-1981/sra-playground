// A producer must be able to make the condition, not merely describe
// the right kind of input. All premises are synthetic and local here.
import assert from 'node:assert/strict';
import {subjects} from './variation-book.mjs';
import {read,save,digest,evidence,sum} from './harness.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {encoded,sameEncoding as same} from '../../src/gsa/factors/collections.mjs';
import {extendInputs} from '../../src/gsa/factors/relation-neighbours.mjs';
import {materialize,join,investigations,chooseInvestigation} from '../../src/gsa/factors/relational-staging.mjs';
import {reconsider} from '../../src/gsa/factors/contrast-experiments.mjs';

const measures=['local','second','loose','anchored'];
function check(book,items,current,laws,offers,method,cost,strict,origin){
  const formula=current.contract.formula;
  const proposals=investigations(formula,laws,offers,cost);
  const selected=chooseInvestigation(proposals,method);
  if(!selected)return {available:proposals.length};
  const use=offers[selected.i];
  assert(!chooseInvestigation(proposals,method,cost-1));
  let values=use.values;
  if(use.index!=null){
    const from=book[use.index].contract;
    assert.equal(from.to,current.contract.from);
    const a=items[use.index].anchors[use.j],h=a.rules[use.k];
    values=derive(from.formula,a.values[use.i],h);
    assert.deepEqual(values,use.values);
    if(strict){
      assert.notEqual(use.initial,use.i);
      assert.deepEqual(derive(from.formula,a.values[use.initial],h),origin);
      assert(!same(origin,values));
    }
  }
  const y=laws.map(h=>derive(formula,values,h));
  assert.equal(reconsider(selected,y[0]),'stationary');
  assert.equal(reconsider(selected,y[1]),'changed');
  assert.equal(reconsider(selected,undefined),'unknown');
  const base=derive(formula,origin,laws[0]);
  assert.deepEqual(base,derive(formula,origin,laws[1]));
  return {available:proposals.length,receipt:{use,...selected,silent:same(base,y[0]),
    empty:!origin.length||!values.length}};
}
export function run(book,items){
  const nodes=book.map(({contract,id},i)=>{
    assert.equal(items[i].id,id);
    return materialize(contract,items[i].anchors);
  });
  return items.map((t,i)=>{
    const current=book[i];
    const anchors=t.anchors.map(({values,rules},j)=>{
      const merged=join(nodes,nodes[i],values);
      const {loose,anchored,...counts}=merged;
      const local=values.map(values=>({values}));
      const second=extendInputs(t.formula,current.samples,j,values);
      const inputs={local,second,loose,anchored};
      const queries=t.questions.filter(q=>q.anchor===j).map(q=>{
        const laws=[rules[0],rules[q.rule]],origin=values[0];
        const by=Object.fromEntries(measures.map(k=>[k,check(book,items,current,laws,
          inputs[k],t.method,k==='local'?1:2,k==='anchored',origin)]));
        assert.equal(!!by.local.receipt,q.status==='asked');
        if(by.anchored.receipt)assert(by.loose.available);
        const before=new Set(values.map(encoded));
        const known=new Set([...values,...second.map(t=>t.values)].map(encoded));
        const transported=by.anchored.receipt?.use.values;
        return {rule:q.rule,...by,extra:!!transported&&!before.has(encoded(transported)),
          further:!!transported&&!known.has(encoded(transported))};
      });
      return {j,counts,sizes:Object.fromEntries(measures.map(k=>[k,inputs[k].length])),queries};
    });
    return {id:t.id,formula:t.formula,method:t.method,anchors};
  });
}
export function summarize(records){
  const groups=records.map(r=>r.anchors.flatMap(t=>t.queries));
  const flat=groups.flat(),issued=k=>q=>!!q[k].receipt,baseline=issued('local');
  const any=q=>measures.some(k=>issued(k)(q));
  const both=q=>baseline(q)||issued('anchored')(q);
  const fn=f=>({tasks:flat.filter(f).length,subjects:groups.filter(t=>t.some(f)).length});
  const recovery=f=>({newTasks:flat.filter(q=>!baseline(q)&&f(q)).length,
    newSubjects:groups.filter(t=>!t.some(baseline)&&t.some(f)).length});
  const pairs={};
  for(const k of ['roles','formats','mapped','contrasts'])pairs[k]=sum(records,t=>t.anchors[0].counts[k]);
  return {n:records.length,pairs,questions:fn(()=>true),methods: new Set(records.map(t=>t.method)).size,
    ...Object.fromEntries(measures.map(k=>[k,{...fn(issued(k)),...recovery(issued(k)),
      silent:fn(q=>!!q[k].receipt?.silent),nonempty:fn(q=>q[k].receipt&&!q[k].receipt.empty)}])),
    newSituation:fn(q=>q.extra),beyondTwo:fn(q=>q.further),localOrAnchored:fn(both),
    possible:fn(any),missing:fn(q=>!any(q)),notApplicable:groups.filter(t=>!t.length).length,
    pending:groups.filter(t=>t.length&&!t.some(any)).length};
}
export function main(){
  const book=subjects(),t=read(evidence+'U456b-interactions.json.gz');
  assert.equal(t.summary.source,digest(book.map(s=>[s.id,s.contract,s.samples])));
  assert.equal(digest(t.records),t.summary.proof);
  const records=run(book,t.records);
  const summary={protocol:digest(read(evidence+'U470a-protocol.json')),source:t.summary.proof,
    proof:digest(records),all:summarize(records),initial:summarize(records.filter(t=>Number(t.id.slice(1))<=207))};
  assert.equal(summary.all.local.tasks,t.summary.all.questions.items);
  assert.equal(summary.all.local.subjects,t.summary.all.questions.subjects);
  save(evidence+'U470b-staging.json.gz',{records,summary});
  save(evidence+'U470b-staging.json',summary);
  console.log(JSON.stringify(summary.all));
  console.log(JSON.stringify(summary.initial));
}
if(import.meta.main)main();
