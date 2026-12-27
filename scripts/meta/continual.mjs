import {readFileSync,writeFileSync} from 'node:fs';
import {run} from './method-trials.mjs';
import {fixture} from './native-judge.mjs';
import {MethodMemory} from '../../src/gsa/method-memory.mjs';
import {MemoryEpisode} from '../../src/gsa/memory-episode.mjs';
import assert from 'node:assert/strict';

// No hand-picked source or memory injected. Same targets in opposite
// orders. These are repeated scenes, not another prospective panel.
const reference=JSON.parse(readFileSync('docs/meta/M22.json')).rows;
const results=[];
for(const [order,targets] of [['forward',reference],['reverse',reference.toReversed()]]){
  let memory=new MethodMemory();
  const rows=[];
  for(const {code,level,first,cold} of targets){
    const input=memory.checkpoint();
    memory=new MethodMemory(JSON.parse(JSON.stringify(input)));
    const create=await fixture(code,level-1);
    const trial=run(create,first,new MemoryEpisode(memory,true,true));
    assert.equal(trial.steps[0].source,cold.steps[0].source);
    const added=memory.checkpoint().records.slice(input.records.length);
    const delta=trial.score.correct-cold.score.correct;
    rows.push({code,level,first,delta,prior:input.records.length,added,trial});
  }
  const totals=Object.fromEntries(Object.keys(rows[0].trial.score).map(k=>[k,rows.reduce((n,r)=>n+r.trial.score[k],0)]));
  console.log(order,totals,rows.filter(r=>r.delta).map(r=>[r.code,r.first,r.delta]));
  results.push({order,totals,rows,checkpoint:memory.checkpoint()});
}
writeFileSync('docs/meta/M24.json',JSON.stringify(results)+'\n');
