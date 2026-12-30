// A held-out teaching experiment must not select its own question.
// Compare three uses of the very same conditional partitioner.
import assert from 'node:assert/strict';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {library,sources} from './assumption-comparison.mjs';
import {investigate} from './widening-inquiry.mjs';
import {inventory,speculate,retain,consequenceFacts} from '../../src/gsa/factors/portable-assumptions.mjs';
import {fitCircumstances} from '../../src/gsa/factors/learn-circumstances.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {effectsOf,commonEdits} from '../../src/gsa/factors/argument-invention.mjs';
import {sameEncoding as same} from '../../src/gsa/factors/collections.mjs';

function donor(q){
  const {formula}=q.c,baseline=derive(formula,q.first.values,q.first.law);
  assert.deepEqual(baseline,q.expected);
  const all=inventory(formula,q.first);
  const effect=[],cause=[],after=[];
  for(const t of all){
    const values=derive(formula,t.model.values,t.model.law);
    const correct=same(values,q.contrast);
    effect.push({facts:t.facts,correct});
    cause.push({facts:t.facts,correct:same(t.model,q.second)});
    if(values!=null&&!same(values,baseline)){
      const facts=consequenceFacts(q.first,baseline,{...t,values});
      after.push({facts,correct});
    }
  }
  return {effect,cause,after,edits:effectsOf(formula,q.first,q.second)};
}
function train(sources,p){
  const groups=[...Map.groupBy(sources,t=>t.source).values()];
  const result={};
  for(const kind of ['effect','cause','after']){
    const baskets=groups.map(g=>g.map(r=>r.data[kind]));
    result[kind]=fitCircumstances(baskets,{depth:Math.max(...p.depths),minimum:p.minimum});
  }
  return result;
}
export function goals(method,baseline,outputs){
  const all=[baseline,...outputs],sets=[];
  if(!outputs.length)return {n:0,sets};
  for(let shift=0;shift<all.length;shift++){
    sets.push(outputs.map(target=>{
      const k=investigate(method,all,baseline,target,shift);
      return k==null?null:k;
    }));
  }
  const exact=sets.map(choices=>choices.filter((k,j)=>k===j+1).length);
  return {n:outputs.length,sets,obey:sum(exact),total:all.length*outputs.length,
    sensitive:sets.some(choices=>new Set(choices).size>1),
    reordered:sets.some(choices=>!same(choices,sets[0])),
    follows:exact.every(v=>v===outputs.length)};
}
export function propose(formula,method,opening,models,history,p){
  const ranked=inventory(formula,opening,commonEdits(history));
  const records={};
  const compact=(s,opts)=>({calls:s.entries.length,
    options:opts.map(({model,values,term,edit})=>({model,values,term,edit})),
    inquiry:goals(method,s.baseline,opts.map(t=>t.values))});
  const run=(key,tree,d)=>{
    const cases=speculate(formula,opening,ranked,p.calls,tree,d);
    records[key]=compact(cases,retain(cases,p.keep));
    // Both policies receive exactly the same consequences.
    records[key+'Then']=compact(cases,retain(cases,p.keep,models.after,d));
  };
  run('frequency',undefined,Math.max(...p.depths));
  for(const d of p.depths){
    run('effect'+d,models.effect,d);run('cause'+d,models.cause,d);
  }
  return records;
}
function score(q,arm){
  const {options,calls,inquiry}=arm;
  const at=options.findIndex(t=>same(t.values,q.contrast));
  const exact=options.findIndex(t=>same(t.model,q.second));
  if(exact>=0)assert.equal(exact,at);
  return {calls,n:options.length,at,exact,first:at===0,hit:at>=0,operation:exact>=0,
    decision:at>=0?inquiry.sets.filter(y=>y[at]===at+1).length/inquiry.sets.length:0,
    blind:at>=0?inquiry.sets.filter(y=>y[0]===at+1).length/inquiry.sets.length:0};
}
export function aggregate(rows){
  const arms={},comparison={};
  const first=Object.keys(rows[0].scores);
  for(const key of first){
    const cases=rows.map(q=>q.scores[key]);
    arms[key]=Object.fromEntries(['calls','n','first','hit','operation','decision','blind'].map(k=>[k,sum(cases,t=>+t[k])]));
    const eligible=rows.map(r=>r.arms[key].inquiry).filter(t=>t.n>=2);
    const sumCase=k=>sum(eligible,t=>+t[k]);
    const methods=rows.flatMap(r=>r.arms[key].inquiry.n>=2?[{method:r.method,...r.arms[key].inquiry}]:[]);
    const split=[...Map.groupBy(methods,t=>t.method)].map(([name,group])=>
      [name,group.length,group.filter(t=>t.sensitive).length,group.filter(t=>t.reordered).length,group.filter(t=>t.follows).length]);
    arms[key].inquiry={n:eligible.length,sensitive:sumCase('sensitive'),reordered:sumCase('reordered'),
      obey:sumCase('obey'),total:sumCase('total'),follows:sumCase('follows'),split};
    comparison[key]={};
    for(const metric of ['first','hit','operation']){
      const diff=rows.map(t=>+t.scores[key][metric]-Number(t.scores.frequency[metric]));
      comparison[key][metric]=[diff.filter(t=>t===1).length,diff.filter(t=>t===-1).length];
    }
  }
  return {n:rows.length,arms,comparison};
}
export function main(){
  const p=read(evidence+'U520a-protocol.json'),lib=library(),original=digest(lib);
  const base=read(evidence+'U427c-contrasts.json.gz').equal;
  assert.equal(original,base.problem);
  const examples=new Map(lib.map((q,i)=>[q.id,{i,source:q.code,data:donor(q)}]));
  const archive=new Map(),pending=[];
  for(const q of lib){
    const inputs=sources(lib,q),allowed=inputs.map(r=>examples.get(r.id));
    assert(inputs.every(t=>q.fold!==t.fold&&q.code!==t.code&&
      !same([q.c.from,q.c.to].sort(),[t.c.from,t.c.to].sort())));
    const subset=digest(allowed.map(t=>t.i));
    if(!archive.has(subset)){
      const models=train(allowed,p);
      archive.set(subset,{subset,donors:inputs.map(t=>t.id),models});
    }
    const {models}=archive.get(subset),history=allowed.flatMap(t=>t.data.edits);
    const arms=propose(q.c.formula,q.c.method,structuredClone(q.first),models,history,p);
    pending.push({id:q.id,method:q.c.method,formula:q.c.formula,subset,arms});
    if(!(pending.length%25))console.log(pending.length,archive.size);
  }
  const frozen=digest(pending);
  const rows=pending.map((r,i)=>{
    const q=lib[i],scores=Object.fromEntries(Object.entries(r.arms).map(([k,t])=>[k,score(q,t)]));
    assert.equal(r.id,q.id);
    const expected=base.results.find(t=>t.id===q.id).arms.experience;
    for(const s of Object.values(scores))assert.equal(s.calls,expected.tested);
    const control=scores.frequency;
    assert.equal(control.n,expected.offered);assert.equal(+control.hit,expected.hit);
    assert.equal(+control.first,expected.first);assert.equal(+control.operation,expected.exact);
    const t=examples.get(q.id).data;
    const ceiling={possible:t.effect.some(t=>t.correct),exact:t.cause.some(t=>t.correct)};
    return {...r,ceiling,scores};
  });
  assert.equal(frozen,digest(pending));assert.equal(original,digest(lib));
  const records={rows,rules:[...archive.values()]};
  const summary={protocol:digest(p),parent:original,frozen,proof:digest(records),pools:archive.size,
    edits:sum([...examples.values()],t=>t.data.effect.length),
    trainingEntries:sum([...archive.values()],g=>sum(g.donors,id=>examples.get(id).data.effect.length)),
    possible:sum(rows,t=>+t.ceiling.possible),exact:sum(rows,t=>+t.ceiling.exact),...aggregate(rows)};
  if(process.argv.includes('--save')){
    save(evidence+'U520b-reconstruction.json.gz',{summary,records});save(evidence+'U520b-reconstruction.json',summary);
  }
  for(const [k,t]of Object.entries(summary.arms))console.log(k,t.first,t.hit,t.operation,
    t.blind.toFixed(1),t.decision.toFixed(1),t.inquiry.n,t.inquiry.sensitive,t.inquiry.reordered);
}
if(import.meta.main)main();
