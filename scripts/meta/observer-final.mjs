import {save} from './principles.mjs';
import {controlled,check} from './observer-check.mjs';
import {play} from './observer-challenge.mjs';
import {ObserverMethod} from '../../src/gsa/observer-method.mjs';
import {make,path} from './criteria.mjs';
import snapshot from '../../docs/meta/M72-checkpoint.json' with {type:'json'};
import first from '../../docs/meta/M74-pool.json' with {type:'json'};
import prior from '../../docs/meta/M65-checkpoint.json' with {type:'json'};
import assert from 'node:assert/strict';
const siblings=process.argv.includes('--siblings');
const fresh=siblings?(await import('../../docs/meta/M75-pool.json',{with:{type:'json'}})).default:first;
const {seed,events}=snapshot.observer;
assert.ok(fresh.cases.every(t=>![...seed,...events].some(e=>e.source===t.source)));
const result=await controlled(fresh.cases,snapshot);
const lab=new ObserverMethod(snapshot.observer);
const earlier=new ObserverMethod(prior.observer,{mode:'frozen'});
const noSecond=new ObserverMethod(snapshot.observer,{mode:'frozen',omit:1});
const sequential=[];
for(const t of result.rows){
  const create=await make(t);
  const run=play(t,create,lab);
  const old=play(t,create,earlier);
  const masked=play(t,create,noSecond);
  assert.deepEqual(path(masked),t.arms.base.path);
  sequential.push({source:t.source,live:path(run),score:run.score,previous:path(old),previousScore:old.score,
    masked:path(masked),suspended:lab.state().phase==='suspended'});
}
const checks=await check(result.rows,snapshot);
save(siblings?'M75':'M74',{...result,sequential,checks});
console.log('sequential',sequential.filter(t=>t.score.correct).length,'earlier',
  sequential.filter(t=>t.previousScore.correct).length,'end',lab.state().phase);
