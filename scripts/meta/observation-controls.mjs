import {make,path} from './criteria.mjs';
import {play,project,checkpoint} from './observations.mjs';
import {replay} from './method-controller.mjs';
import {controller} from '../../src/gsa/controller.mjs';
import {save} from './principles.mjs';
import M48 from '../../docs/meta/M48-checkpoint.json' with {type:'json'};
import M49 from '../../docs/meta/M49.json' with {type:'json'};
import M51 from '../../docs/meta/M51-checkpoint.json' with {type:'json'};
import pool from '../../docs/meta/M51-pool.json' with {type:'json'};
import assert from 'node:assert/strict';

const modes=['withdraw','usual','alternative','trial','live'];
export async function compareFrozen(cases,data){
  const totals={},rows=[];
  for(const t of cases){
    const {code,level,prefix,first}=t;
    const create=await make(t);
    const arms={};
    for(const mode of modes){
      const result=play(create,t,data,mode);
      const decision=project(result);
      assert.equal(decision.source,t.source);
      assert.deepEqual(decision.facts,t.facts);
      const {score}=result;
      const total=totals[mode]??={correct:0,wrong:0,open:0,actions:0,gains:0,lost:0,interventions:0};
      for(const key of ['correct','wrong','open','actions'])total[key]+=score[key];
      total.interventions+=Number(decision.strategy==='follow');
      if(mode!=='withdraw'){
        total.gains+=Number(!arms.withdraw.score.correct&&score.correct);
        total.lost+=Number(arms.withdraw.score.correct&&!score.correct);
      }
      arms[mode]={score,path:path(result),strategy:decision.strategy,evidence:decision.observation,
        positions:result.steps.map(s=>s.after)};
    }
    rows.push({code,level,prefix,first,source:t.source,arms});
  }
  console.table(totals);
  return {rows,totals};
}

export async function native(rows,data){
  const checks=[];
  for(const row of rows){
    if(row.arms.live.strategy!=='follow'&&row.arms.withdraw.score.correct)continue;
    for(const mode of ['withdraw','live']){
      const base=mode==='withdraw';
      const input=base?M48:checkpoint(data);
      const agent=controller(true,true,true,true,base?'investigate-criteria':'investigate-observations',undefined,input);
      assert.deepEqual(agent.methodCheckpoint(),input);
      const expected=row.arms[mode];
      const trace=await replay(agent,row,expected.path.length);
      assert.deepEqual(path(trace),expected.path);
      assert.deepEqual(trace.steps.map(s=>s.after),expected.positions);
      const last=trace.steps.at(-1);
      if(last.status==='follow-supported')assert.deepEqual(last.centre,last.after);
      checks.push({source:row.source,mode,path:path(trace),centre:last.centre,after:last.after,
        observation:trace.steps[1].offer?.principle?.observation});
    }
  }
  console.log('controller checks',checks.length);
  return checks;
}

if(process.argv.includes('--controls-observations')){
  const cases=M49.rows.map(t=>({...t,source:t.event.source,facts:t.event.facts})).concat(pool.cases);
  const results=await compareFrozen(cases,M51.observations);
  save('M52',results);
  save('M53',{checks:await native(results.rows,M51.observations)});
}
if(process.argv.includes('--held-observations')){
  const fresh=(await import('../../docs/meta/M54-pool.json',{with:{type:'json'}})).default.cases;
  assert.ok(fresh.every(t=>!M51.observations.events.some(e=>e.source===t.source)));
  const result=await compareFrozen(fresh,M51.observations);
  save('M54',{...result,checks:await native(result.rows,M51.observations)});
}
