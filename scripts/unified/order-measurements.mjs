import assert from 'node:assert/strict';
import {exclusions} from './partition.mjs';
import {read,evidence,save,digest,sum} from './harness.mjs';
import {compare,include,summaryOf} from './predict-order.mjs';
import {assessOrders} from '../../src/gsa/factors/order-contrast.mjs';
import {subtract} from '../../src/gsa/factors/order-readings.mjs';
import {sameEncoding as same} from '../../src/gsa/factors/collections.mjs';

function output(side,variant){
  const tags=[],models=variant==='open'?['measured']:side.models;
  for(const model of models){
    const predicted=side.predicted.find(t=>t.model===model)?.delta??[];
    const delta=variant==='kept'?predicted:side.measured;
    if(delta.length)tags.push(model+'/some');
    for(const [k,v]of delta){
      const fact=(v===1?'enable/':'lose/')+k;
      tags.push(fact,model+'/'+fact);
    }
  }
  return tags;
}
export function revise(record,sides,variant){
  const effect=subtract(...sides.map(t=>output(t,variant)));
  const possible=variant==='open'?[]:record.contrast.possible;
  return {...record,projected:variant==='open'?2:record.projected,changed:effect.length>0,
    contrast:{...record.contrast,possible,effect}};
}
function explain(sides){
  const entries=side=>side.models.map(model=>{
    const truth=new Set(side.measured.map(x=>JSON.stringify(x)));
    const delta=side.predicted.find(t=>t.model===model)?.delta??[];
    return {model,exact:same(delta,side.measured),predicted:delta.length,observed:truth.size,
      overlap:delta.filter(t=>truth.has(JSON.stringify(t))).length};
  });
  const t=sides.flatMap(entries);
  const report=items=>({n:items.length,exact:items.filter(t=>t.exact).length,
    predicted:sum(items,t=>t.predicted),observed:sum(items,t=>t.observed),overlap:sum(items,t=>t.overlap),
    nonempty:items.filter(t=>t.predicted).length,matched:items.filter(t=>t.exact&&t.predicted).length});
  return Object.fromEntries([...Map.groupBy(t,q=>q.model)].map(([k,z])=>[k,report(z)]));
}
export function evaluate(worlds,cache,sets,p){
  const subset=[],sides=[],decisive=[];
  for(const w of worlds){
    const d=cache.find(t=>t.code===w.code);
    const items=d.items.filter(t=>t.sides);
    const examples=[];
    for(const x of w.examples){
      const views=items.find(t=>t.i===x.i)?.sides;
      if(!views)continue;
      const orig=revise(x.record,views,'kept');
      assert.deepEqual(orig,x.record);
      sides.push(...views);if(x.required)decisive.push(...views);
      examples.push({...x,views});
    }
    subset.push({code:w.code,examples,weights:w.weights});
  }
  const variants={};
  for(const variant of ['kept','material','open']){
    const group=subset.map(t=>{
      const examples=t.examples.map(x=>({...x,record:revise(x.record,x.views,variant)}));
      return {code:t.code,examples,weights:assessOrders(examples)};
    });
    variants[variant]=compare(group,sets,p);
    if(variant!=='open')variants[variant+'OriginalWeights']=compare(group.map((w,i)=>
      ({...w,weights:worlds[i].weights})),sets,p);
  }
  const reports=Object.fromEntries(Object.entries(variants).map(([k,z])=>{
    const r=summaryOf(z);
    return [k,{all:r.all,worlds:r.worlds.effect,changed:r.projected.all,
      byChannel:Object.fromEntries(Object.entries(r.byChannel).map(([kind,c])=>[kind,c.table.effect]))}];
  }));
  const material=variants.materialOriginalWeights.flatMap(t=>t.forecasts);
  const forecast=variants.keptOriginalWeights.flatMap(t=>t.forecasts);
  const transitions={};
  for(const [i,t]of forecast.entries())if(t.required){
    const a=t.results.possible,b=t.results.effect,c=material[i].results.effect;
    const key=[a,b,c].join('/');
    transitions[key]=(transitions[key]??0)+1;
  }
  return {variants,reports,measurements:explain(sides),required:explain(decisive),transitions};
}
export function main(){
  const a=read(evidence+'U496b-readings.json.gz'),b=read(evidence+'U493c-adjacent.json.gz');
  const r=read(evidence+'U499b-material.json.gz'),p=read(evidence+'U496a-protocol.json');
  assert.deepEqual([digest(a.records),digest(b.all)],r.summary.parents);
  assert.equal(digest(r.data),r.summary.proof);
  assert.equal(digest(read(evidence+'U499a-protocol.json')),r.summary.protocol);
  assert.equal(digest(p),a.summary.protocol);
  const bank=read(evidence+'U28-bank.json.gz'),{sets}=exclusions(bank.identities);
  const worlds=include(a.records,b.all);
  const {variants,...result}=evaluate(worlds,r.data,sets,p);
  const summary={protocol:r.summary.protocol,parent:r.summary.proof,costs:r.summary.costs,proof:digest(variants),...result};
  if(process.argv.includes('--save')){
    save(evidence+'U499c-order-effects.json',summary);
    save(evidence+'U499c-order-effects.json.gz',{summary,variants});
  }
  console.log(JSON.stringify(summary.required));
}
if(import.meta.main)main();
