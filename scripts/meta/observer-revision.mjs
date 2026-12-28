import {ObserverMethod} from '../../src/gsa/observer-method.mjs';
import {design,evidence} from '../../src/gsa/observer-study.mjs';
import {make,path} from './criteria.mjs';
import {readStart,inventory} from './observer-design.mjs';
import {pack,play} from './observer-challenge.mjs';
import {save} from './principles.mjs';
import M65 from '../../docs/meta/M65-checkpoint.json' with {type:'json'};
import M68 from '../../docs/meta/M68.json' with {type:'json'};
import assert from 'node:assert/strict';

async function sequence(audit){
  let lab=new ObserverMethod(M65.observer);
  const steps=[],resets=[];
  for(const t of M68.rows){
    const create=await make(t);
    const run=play(t,create,lab);
    const decision=run.steps[1].decision;
    const suspended=lab.state().phase==='suspended';
    const outcome=audit&&await lab.auditFailure(async source=>{
      assert.equal(source,t.source);
      const row=await readStart(t);
      const replay=mode=>play(t,create,new ObserverMethod(M65.observer,{mode}));
      const usual=replay('usual'),alternative=replay('alternative');
      const refs=alternative.steps.at(-1).comparison.review.refs;
      resets.push({source,usual:path(usual),alternative:path(alternative)});
      return {row,usual:path(usual),alternative:path(alternative),refs};
    });
    steps.push({source:t.source,method:decision.method,suspended,outcome,path:path(run),score:run.score});
    if(suspended&&outcome){
      lab=new ObserverMethod(JSON.parse(JSON.stringify(lab.checkpoint())));
      const check=play(t,create,lab);
      assert.deepEqual(path(check),t.arms.base.path);
    }
  }
  const correct=steps.filter(s=>s.score.correct).length;
  const actions=steps.reduce((n,s)=>n+s.score.actions,0);
  console.log({audit,correct,actions,resets:resets.length,phase:lab.state().phase});
  return {steps,resets,correct,actions,checkpoint:lab.checkpoint()};
}

const frozen=await sequence(false),live=await sequence(true);
const {checkpoint:observer,...rows}=live;
save('M69',{uncorrected:frozen.steps,correct:frozen.correct,actions:frozen.actions,live:rows});
save('M69-checkpoint',pack(observer));

// Reopen induction only after the reserved scores are recorded.
const {opportunities}=await inventory(M68.rows);
const additional=opportunities.map(row=>{
  const {arms}=M68.rows.find(t=>t.source===row.source);
  return evidence({...row,usual:arms.base.path.slice(1),alternative:arms.forced.path.slice(1)});
});
const seed=[...observer.seed,...observer.events,...additional];
const result=design(seed);
console.log('second design',seed.length,JSON.stringify(result.search.winner));
save('M70',{additional,result});
