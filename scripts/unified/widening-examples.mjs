// Hand specified contrasts in the coordinates of an abstract relation.
// Never give the target, answer or names to the interpreter.
import assert from 'node:assert/strict';
import {read,digest} from './harness.mjs';
import {curricula} from './widening-sources.mjs';
import {derive,formulas,ports} from '../../src/gsa/factors/finite-relations.mjs';

const examples=()=>read('docs/unified/distillation/widening-examples.json');
export function exercises(cases=examples()){
  const lessons=curricula();
  const bySource=new Map(cases.map(t=>[t.origin,t]));
  assert.equal(bySource.size,cases.length);assert.equal(lessons.length,cases.length);
  const problems=lessons.map(row=>{
    const {contract:c,origin}=row;
    assert(ports.includes(c.from)&&ports.includes(c.to)&&Object.hasOwn(formulas,c.formula));
    const t=bySource.get(origin);
    assert(t?.test&&t.variation);
    const {values=t.values,...other}=t.variation;
    const samples=[{values:t.values,law:t.law},{values,law:{...t.law,...other}}];
    const expected=[t.expected,t.contrast];
    assert.notDeepEqual(...samples);assert.notDeepEqual(...expected);
    return {...row,description:t.test,samples,expected};
  });
  assert.deepEqual(new Set(problems.map(t=>t.contract.formula)),new Set(Object.keys(formulas)));
  return problems;
}
export function runCases(problems=exercises()){
  const observations=problems.map(({contract,samples,expected,origin})=>{
    const input=digest(samples);
    const actual=samples.map(s=>derive(contract.formula,s.values,s.law));
    assert.equal(digest(samples),input);
    return {origin,input,paired:actual.map((v,i)=>({match:digest(v??null)===digest(expected[i]),
      confounded:digest(v??null)===digest(expected[1-i])}))};
  });
  const rows=observations.flatMap(t=>t.paired);
  return {cases:rows.length,correct:rows.filter(t=>t.match).length,
    confused:rows.filter(t=>t.confounded).length,proof:digest(observations)};
}
if(import.meta.main)console.log(runCases());
