// Invent hypotheses about the effects of continuations entirely
// outside any universe. Only anonymous operators and schemas enter.
import assert from 'node:assert/strict';
import {gzipSync,gunzipSync} from 'node:zlib';
import {readFileSync,writeFileSync} from 'node:fs';
import {prior} from './widening-prior.mjs';
import {withoutDestinations} from '../../src/gsa/factors/composed-questions.mjs';
import {opportunities,contextAtlas,memoryAtlas} from '../../src/gsa/factors/continuation-questions.mjs';

export function describe({rules,questions}){
  const count=f=>questions.filter(f).length;
  const report={signatures:questions.length,unique:new Set(questions.map(t=>t.code)).size,
    variables:rules.flatMap(t=>t.variables).length,rules:rules.length,
    hidden:rules.flatMap(t=>t.variables.filter(q=>q.hidden)).length,
    immediate:count(t=>t.immediate.length),settings:count(t=>t.additional.length),
    readoutOnly:count(t=>!t.immediate.length&&!t.additional.length),
    fixedEvidence:count(t=>!t.inquiry.mutable.length),
    inquiries:new Set(questions.map(t=>t.inquiry.operator)).size,
    operators:new Set(questions.map(t=>t.model.operator)).size};
  return {report,rules,questions};
}
export function continuations(contracts,patterns){
  const without=withoutDestinations(contracts,patterns);
  return {all:describe(opportunities(contracts,patterns)),
    noGoal:describe(opportunities(without.contracts,without.patterns)),
    changes:contextAtlas(),histories:memoryAtlas()};
}
if(import.meta.main){
  const {contracts,patterns}=prior();
  const data=continuations(contracts,patterns);
  const file='docs/unified/evidence/U254a-continuations.json.gz';
  if(process.argv[2]==='--write')writeFileSync(file,gzipSync(JSON.stringify(data)+'\n',{level:9}));
  else assert.equal(process.argv[2],'--check');
  assert.deepEqual(data,JSON.parse(gunzipSync(readFileSync(file))));
  console.log(JSON.stringify(data.all.report));
  console.log(JSON.stringify(data.noGoal.report));
  console.log(JSON.stringify(data.changes.at(-1)));
  console.log(data.histories.systems,data.histories.totals,data.histories.pairs);
}
