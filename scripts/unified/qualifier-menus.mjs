// Separated from fitting. The enlarged menus must never be used to
// choose the transferred clauses. Verify original predictions exactly.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,digest,evidence} from './harness.mjs';
import {arms} from './bind-arguments.mjs';
import {admitted} from './observed-repertoire.mjs';
import {describe,result} from './transfer-conditions.mjs';
import {compile,choices,summarize} from './learn-qualifiers.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';

export function menuRows(items,rows,commands){
  assert.equal(items.length,rows.length);
  const map=new Map(items.map(({c},i)=>[opKey(c),i]));
  assert.equal(map.size,rows.length);
  const seen=new Set();
  return commands.map(c=>{
    const i=map.get(opKey(c));
    assert(i!==undefined&&!seen.has(i));seen.add(i);
    return {...rows[i],offered:true,point:!!c.p};
  });
}
export function select(lookup,q){
  const r=choices(lookup,q);
  const order=q.rows.map((_,i)=>-i);
  r.selected.menu=result(order,q.rows);
  // Defined for every question, including mixed control menus. Never
  // condition the prediction on the control actually used by the teacher.
  r.selected.pointFirst=result(q.rows.map((t,i)=>order[i]+(t.point?q.rows.length:0)),q.rows);
  return r;
}
export function replay(parent,extra,events,reference){
  const {code}=parent;
  assert.equal(extra.root,digest(parent));
  const {fold}=reference.records.find(t=>t.code===code);
  const model=reference.models.find(t=>t.fold===fold);
  assert(!model.sources.includes(code));
  const lookup=compile(model.rules);
  const cases=parent.cases.map(t=>{
    const more=extra.cases.find(r=>r.i===t.i)?.items.filter(r=>!r.teacher)??[];
    return {...t,items:t.items.concat(more)};
  });
  const seen=describe({cases},events);
  return seen.map((t,i)=>{
    const q=extra.questions.find(r=>r.i===t.i);
    assert.equal(t.i,cases[i].i);
    const menus={};
    for(const arm of arms){
      const rows=menuRows(cases[i].items,t.rows,q.menus[arm]);
      menus[arm]=select(lookup,{...t,rows});
    }
    const before=reference.records.find(r=>r.code===code&&r.i===t.i);
    const {menu,pointFirst,...original}=menus.original.selected;
    assert.deepEqual(original,before.selected);
    return {code,fold,level:t.level,i:t.i,source:q.source,menus};
  });
}
export function collect(records,summary){
  const report=(list,control)=>{
    const metrics={};
    for(const arm of arms){
      const rr=list.map(({menus,code,fold,level})=>({code,fold,level,...menus[arm]}));
      const t=summarize(rr),v=control.results[arm],all=t.all;
      assert.equal(v.offers,all.offers);
      assert.equal(v.reachable,all.attainable);
      assert.equal(v.first,all.methods.menu.earned);
      assert.equal(v.included,all.cases-t.absent.cases);
      metrics[arm]={all,absent:t.absent,initial:t.initial};
    }
    return metrics;
  };
  return {all:report(records,summary.groups.all),
    point:report(records.filter(t=>t.source!=='direct'),summary.groups.point)};
}
export function main(input,events){
  const {rows}=admitted(input);
  const parent=read(evidence+'U452b-substitutions.json.gz');
  const extra=read(evidence+'U454b-arguments.json.gz');
  const reference=read(evidence+'U458b-order.json.gz');
  assert.equal(digest(reference.models),reference.summary.modelProof);
  assert.equal(digest(reference.records),reference.summary.proof);
  assert.equal(digest(parent.list),parent.summary.proof);
  assert.equal(digest(extra.list),extra.summary.proof);
  assert.equal(extra.summary.source,parent.summary.proof);
  const records=[];
  for(const g of parent.list){
    const data=read(join(events,g.code+'.json.gz'));
    assert.equal(data.hash,rows.find(t=>t.code===g.code).hash);
    assert.equal(data.digest,digest(data.examples));
    const h=extra.list.find(t=>t.code===g.code);
    records.push(...replay(g,h,data.examples,reference));
    console.log(records.length);
  }
  const summary={source:extra.summary.proof,modelProof:reference.summary.modelProof,
    protocol:reference.summary.protocol,proof:digest(records),...collect(records,extra.summary)};
  save(evidence+'U458c-menus.json.gz',{records,summary});
  save(evidence+'U458c-menus.json',summary);
  for(const group of ['all','point']){
    console.log(group,...Object.keys(summary[group].original.all.methods));
    for(const arm of arms){
      const t=summary[group][arm].all;
      console.log(arm,t.attainable,...Object.values(t.methods).map(q=>q.earned.toFixed(2)));
    }
  }
}
if(import.meta.main)main(...process.argv.slice(2));
