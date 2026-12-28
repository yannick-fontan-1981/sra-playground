// Generate the entire inventory without a nominated role or goal.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {prior} from './widening-prior.mjs';
import {timeLaws,parameterQuestions,relationsOf} from '../../src/gsa/factors/mutable-conditions.mjs';

export function generate(contracts){
  const {entries,requirements}=parameterQuestions(contracts);
  const relations=relationsOf(contracts);
  const active=entries.flatMap(t=>t.questions);
  const count=x=>x.filter(t=>t.bridges.length).length;
  const report={inputs:entries.length,joins:relations.length,settings:active.length,
    possible:count(active),membership:count(active.filter(t=>t.variesByMembership)),
    references:entries.filter(t=>count(t.questions)).length};
  return {report,entries,requirements,relations,time:timeLaws()};
}
export function possibilities(contracts){
  return {all:generate(contracts),noGoal:generate(contracts.filter(t=>t.from!=='goal'&&t.to!=='goal'))};
}
if(import.meta.main){
  const filename='docs/unified/evidence/U253a-parameters.json.gz';
  const r=possibilities(prior().contracts);
  if(process.argv[2]==='--write')writeFileSync(filename,gzipSync(JSON.stringify(r)+'\n',{level:9}));
  else assert.equal(process.argv[2],'--check');
  assert.deepEqual(r,JSON.parse(gunzipSync(readFileSync(filename))));
  console.log(r.all.report,r.noGoal.report);
}
