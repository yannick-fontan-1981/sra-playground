import {panel,fixture,commands} from './native-judge.mjs';
import {run} from './method-trials.mjs';
import {MemoryEpisode} from '../../src/gsa/memory-episode.mjs';
import {MethodMemory} from '../../src/gsa/method-memory.mjs';
import {ReliableEpisode} from '../../src/gsa/reliable-episode.mjs';
import {ReliabilityMemory} from '../../src/gsa/reliability-memory.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const {acquisitions,partial}=JSON.parse(readFileSync('docs/meta/M27.json'));
const {snapshot,trace}=acquisitions[0];
const raw={version:1,records:snapshot.records.slice(0,1)};
const modes={
  baseline:()=>new MemoryEpisode(undefined,false),
  prior:()=>new MemoryEpisode(new MethodMemory(raw),true,true),
  empty:()=>new ReliableEpisode(),
  unlinked:()=>new ReliableEpisode(new ReliabilityMemory(partial)),
  revised:()=>new ReliableEpisode(new ReliabilityMemory(snapshot))
};
const codes=panel.filter(c=>c.startsWith('SS')?Number(c.slice(2))%2:c!=='HDDM');
const rows=[];
for(const code of codes){
  const create=await fixture(code,7);
  for(const first of commands){
    const trials={};
    for(const [name,make] of Object.entries(modes)){
      const t=run(create,first,make());
      assert.equal(t.steps[0].command,first);
      assert.equal(t.steps[0].source,(trials.baseline??t).steps[0].source);
      assert.deepEqual(t.start,(trials.baseline??t).start);
      trials[name]=t;
    }
    const scores=Object.values(trials).map(t=>[t.score.correct,t.score.wrong,t.score.open].join(''));
    if(new Set(scores).size>1||trials.empty.steps.some(t=>t.audit))console.log(code,first,scores.join('/'));
    rows.push({code,level:8,first,trials});
  }
}
const totals={};
for(const [group,items] of [['other',rows.filter(t=>t.code!==trace.code)],['same',rows.filter(t=>t.code===trace.code)]]){
  totals[group]={};
  for(const name of Object.keys(modes)){
    const metrics=items.map(t=>t.trials[name].score);
    const count=Object.fromEntries(Object.keys(metrics[0]).map(k=>[k,metrics.reduce((n,r)=>n+r[k],0)]));
    for(const k of ['baseline','prior']){
      count['lost_'+k]=items.filter(t=>t.trials[k].score.correct&&!t.trials[name].score.correct).length;
      count['gained_'+k]=items.filter(t=>!t.trials[k].score.correct&&t.trials[name].score.correct).length;
    }
    totals[group][name]=count;
  }
  console.log(group,JSON.stringify(totals[group].revised));
}
writeFileSync('docs/meta/M28.json',JSON.stringify({totals,rows})+'\n');
