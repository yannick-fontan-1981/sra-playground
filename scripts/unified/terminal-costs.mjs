// Pair interventions *before* acting. Separate rule construction costs,
// votes and achieved ranks. Timings exclude archive loading.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,digest,evidence,save} from './harness.mjs';
import {TerminalMemory} from '../../src/gsa/factors/terminal-conditions.mjs';
import {selectTerminal} from '../../src/gsa/factors/terminal-choice.mjs';
const sum=(a,f)=>a.reduce((n,t)=>n+f(t),0);
export function evaluate(data,folds,always,limit=30){
  const start=process.cpuUsage(),time=performance.now();
  const r={always,limit,choices:0,warm:0,partial:0,wide:0,opportunities:0,
    generated:0,unique:0,votes:0,highest:0,terminal:0,correct:0,vsPrior:0,better:0,worse:0,draw:0};
  for(const game of data){
    const memory=new TerminalMemory(),held=folds.find(t=>t.test.includes(game.code));
    assert(!held.donors.includes(game.code));
    const prior=held.models;
    let change=0;
    for(const episode of game.episodes)for(const options of episode){
      const high=Math.max(...options.map(t=>t.value));
      if(high>Math.min(...options.map(t=>t.value))){
        const proposals=options.map(({mask,values})=>({mask,values}));
        const answer=selectTerminal(memory,proposals,prior,{always,limit});
        const fixed=selectTerminal({cases:0},proposals,prior);
        const quality=scores=>{
          const winners=options.filter((t,i)=>Math.abs(scores[i]-Math.max(...scores))<1e-9);
          return sum(winners,t=>Number(t.value===high))/winners.length;
        };
        r.choices++;r.warm+=Number(!!memory.cases);
        r.partial+=Number(answer.tested>0&&!answer.wide);
        r.wide+=Number(answer.wide);r.opportunities+=Number(answer.opportunity);
        r.generated+=answer.tested;r.unique+=answer.count;r.votes+=answer.votes;
        const success=quality(answer.scores);
        r.highest+=success;
        if(high===2){
          r.terminal++;r.correct+=success;
          change+=success-quality(fixed.scores);
        }
      }
      memory.record(options[0],options[0].value===2);
    }
    r[change>1e-6?'better':change< -1e-6?'worse':'draw']++;r.vsPrior+=change;
  }
  const cpu=process.cpuUsage(start);
  return {...r,cpuUs:cpu.user+cpu.system,elapsedMs:Math.round(performance.now()-time)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const data=read(evidence+'U350a-observations.json.gz');
  const {folds,inputs}=read(evidence+'U350a-learning.json.gz');assert.equal(inputs,digest(data));
  const runs=[];
  for(const always of [false,true]){
    const report=evaluate(data,folds,always);
    runs.push(report);console.log(JSON.stringify(report));
  }
  if(process.argv[2]==='--save')save(evidence+'U351b-costs.json',{inputs,runs});
}
