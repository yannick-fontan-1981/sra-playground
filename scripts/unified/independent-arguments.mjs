// Treat an input and its law as independently replaceable arguments.
// Exercise actual finite projections of the registry and the existing
// choice of an experiment. No effect requested by the evaluator enters
// generation. Synthetic evidence only.
import assert from 'node:assert/strict';
import {read,digest,evidence,save,sum} from './harness.mjs';
import {subjects} from './variation-book.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {convention} from '../../src/gsa/factors/relation-signatures.mjs';
import {encoded} from '../../src/gsa/factors/collections.mjs';
import {neighbours} from '../../src/gsa/factors/relation-neighbours.mjs';
import {relationTable,cross,question,checkQuestion,facts} from '../../src/gsa/factors/open-relations.mjs';

export function exercise({id,contract:{formula,method},samples}){
  const sets=convention(formula).output==='set';
  const anchors=[],stock=new Map(),single=new Map(),joint=new Map(),questions=[];
  for(const [j,anchor]of samples.entries()){
    const {values,rules}=neighbours(formula,samples,j);
    const table=relationTable(values,rules,(x,p)=>derive(formula,x,p));
    assert.deepEqual(table.read(0,0),derive(formula,anchor.values,anchor.law));
    const q=cross(table,sets);
    for(const [k,x]of q.independent)single.set(k,x);
    for(const [k,y]of table.witnesses)stock.set(k,y.effect);
    for(const trial of q.interactions){
      const k=encoded(trial.effect);
      if(!joint.has(k)||trial.silent&&!joint.get(k).silent)joint.set(k,{anchor:j,...trial});
    }
    for(let r=1;r<rules.length;r++){
      const prompt=question(table,method,r);
      if(!prompt)continue;
      if(prompt.status==='asked'){
        const x=values[prompt.i];
        assert.equal(checkQuestion(prompt,derive(formula,x,rules[0])),'stationary');
        assert.equal(checkQuestion(prompt,derive(formula,x,rules[r])),'changed');
        assert.equal(checkQuestion(prompt,undefined),'unknown');
        const closed=question(table,method,r,{left:0});
        assert.notEqual(closed?.status,'asked');
      }
      questions.push({anchor:j,rule:r,...prompt});
    }
    anchors.push({values,rules,initial:table.read(0,0),hash:digest(table.rows),
      contacts:q.interactions.length,possible:q.possible,checked:q.checked,open:q.openCells,
      computations:values.length*rules.length});
  }
  const prior=new Set([...single.values()].flatMap(y=>facts(y,sets)));
  const novel=[...joint].flatMap(([k,t])=>{
    if(single.has(k))return [];
    const elementary=t.unanticipated.filter(f=>!prior.has(f));
    return [{...t,elementary}];
  });
  const counts={
    calculations:sum(anchors,t=>t.computations),unknown:sum(anchors,t=>t.open),
    squares:sum(anchors,t=>t.possible),complete:sum(anchors,t=>t.checked),
    original:new Set(anchors.map(t=>encoded(t.initial))).size,
    isolated:single.size,distinct:stock.size,created:novel.length,
    unclassified:stock.size-single.size-novel.length,
    elementary:novel.filter(t=>t.elementary.length).length,
    silent:novel.filter(t=>t.silent).length,
    suspects:questions.length,separable:questions.filter(t=>t.status!=='unseparated').length,
    questions:questions.filter(t=>t.status==='asked').length
  };
  assert(counts.unclassified>=0);
  return {id,formula,method,counts,anchors,novel,questions};
}
export function summarize(records){
  const totals=list=>Object.fromEntries(Object.keys(records[0].counts).map(k=>[k,{
    items:sum(list,t=>t.counts[k]),subjects:list.filter(t=>t.counts[k]>0).length
  }]));
  const groups=field=>Object.fromEntries(Object.entries(Object.groupBy(records,r=>r[field])).map(([k,list])=>{
    const stats=totals(list);
    return [k,{subjects:list.length,...Object.fromEntries(['created','elementary','silent','separable','questions'].map(k=>[k,stats[k]]))}];
  }));
  const initial=records.filter(t=>Number(t.id.slice(1))<=207);
  return {all:totals(records),initial:totals(initial),formulas:groups('formula'),methods:groups('method')};
}
export function audit(){
  const book=subjects();
  const protocol=digest(read(evidence+'U456a-protocol.json'));
  const records=book.map(exercise),summary={protocol,source:digest(book.map(t=>[t.id,t.contract,t.samples])),
    proof:digest(records),...summarize(records)};
  return {records,summary};
}
if(import.meta.main){
  const {records,summary}=audit();
  save(evidence+'U456b-interactions.json.gz',{records,summary});
  save(evidence+'U456b-interactions.json',summary);
  console.log(JSON.stringify(summary.all));
  console.log(JSON.stringify(summary.initial));
}
