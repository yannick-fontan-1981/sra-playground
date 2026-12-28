import {play} from './observer-challenge.mjs';
import {ObserverMethod} from '../../src/gsa/observer-method.mjs';
import {controller} from '../../src/gsa/controller.mjs';
import {replay} from './method-controller.mjs';
import {path,make} from './criteria.mjs';
import {save} from './principles.mjs';
import snapshot from '../../docs/meta/M65-checkpoint.json' with {type:'json'};
import pool from '../../docs/meta/M65-pool.json' with {type:'json'};
import assert from 'node:assert/strict';

const variants={base:{mode:'base'},blind:{mode:'frozen',omit:0},frozen:{mode:'frozen'},
  conditional:{mode:'winner'},forced:{mode:'alternative'}};

export async function controlled(cases,snapshot){
  const labs=Object.fromEntries(Object.entries(variants).map(([k,o])=>[k,new ObserverMethod(snapshot.observer,o)]));
  const rows=[],totals={};
  for(const t of cases){
    const create=await make(t);
    const arms={};
    for(const [name,lab] of Object.entries(labs)){
      const trace=play(t,create,lab);
      const decision=trace.steps[1]?.decision;
      assert.equal(decision?.source,t.source);
      const {score}=trace;
      const sum=totals[name]??={correct:0,wrong:0,open:0,actions:0,gains:0,lost:0,changed:0,measures:0};
      for(const k of ['correct','wrong','open','actions'])sum[k]+=score[k];
      if(name!=='base'){
        sum.gains+=Number(!arms.base.score.correct&&score.correct);
        sum.lost+=Number(arms.base.score.correct&&!score.correct);
        sum.changed+=Number(arms.base.path[1].command!==trace.steps[1].command);
        sum.measures+=decision.method?.trace.filter(s=>s.value!==null).length??0;
      }
      arms[name]={score,path:path(trace),method:decision.method,positions:trace.steps.map(s=>s.after)};
    }
    assert.deepEqual(arms.blind.path,arms.base.path);
    rows.push({...t,arms});
  }
  console.table(totals);
  return {rows,totals};
}
export async function check(rows,snapshot){
  const checks=[];
  for(const t of rows){
    if(!t.arms.frozen.method?.switchRoute&&t.arms.base.score.correct)continue;
    for(const name of ['base','frozen']){
      const base=name==='base';
      const data=base?{version:6,methods:snapshot.methods,observations:snapshot.observer.parent}:snapshot;
      const mode=base?'investigate-observations':'investigate-observers';
      const agent=controller(true,true,true,true,mode,undefined,data);
      assert.deepEqual(agent.methodCheckpoint(),data);
      const expected=t.arms[name];
      const trace=await replay(agent,t,expected.path.length);
      assert.deepEqual(path(trace),expected.path);
      assert.deepEqual(trace.steps.map(s=>s.after),expected.positions);
      const last=trace.steps.at(-1);
      if(last.centre)assert.deepEqual(last.centre,last.after);
      checks.push({source:t.source,name,path:path(trace),positions:expected.positions,method:trace.steps[1].offer?.principle?.method,
        suspended:!!agent.methodCheckpoint().observer?.failure});
    }
  }
  console.log('native',checks.length);
  return checks;
}
if(process.argv.includes('--check-observers')){
  const data=await controlled(pool.cases,snapshot);
  save('M66',{...data,checks:await check(data.rows,snapshot)});
}
if(process.argv.includes('--observer-held')){
  const fresh=(await import('../../docs/meta/M68-pool.json',{with:{type:'json'}})).default;
  const known=new Set([...snapshot.observer.seed,...pool.cases].map(e=>e.source));
  assert.ok(fresh.cases.every(t=>!known.has(t.source)));
  const data=await controlled(fresh.cases,snapshot);
  save('M68',{...data,checks:await check(data.rows,snapshot)});
}
