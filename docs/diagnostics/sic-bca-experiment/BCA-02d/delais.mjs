import assert from 'node:assert/strict';
import {id} from '../BCA-02b/indices.mjs';
import {horizons,recovery} from './prevision.mjs';
import {one,settings,trial,sameStart} from './chemins.mjs';

const rows=[],examples=[];
for(const config of settings) {
  const before=trial(config,one);
  const p=before.plan,estimate=horizons(p);
  const {all,assumingStable,assumingEarly,assumingRecoverable,assumingBoth,byDeadline}=estimate;
  assert.deepEqual([all,assumingStable,assumingEarly,assumingRecoverable,assumingBoth]
    .map(a=>a.worstOpening),[null,4,null,5,1]);
  assert.deepEqual([all,assumingStable,assumingEarly,assumingRecoverable].map(a=>a.minimax),
    Array(4).fill(p.action.control));
  assert.equal(assumingBoth.minimax,p.assumingStableRequest.control);
  assert.deepEqual(byDeadline.map(d=>!!d.possible),[false,true,true,true,true,true]);
  assert.deepEqual(byDeadline.map(d=>!!d.coversAll),[false,false,false,true,true,true]);
  const actual={};
  function check(label,params,path,row) {
    const run=trial({...config,...params},[...one,...path]);
    sameStart(before,run);
    assert.deepEqual(horizons(run.events[2].pre),estimate);
    const prediction=row===null?estimate.complete:estimate.routes[row].opening;
    assert.equal(prediction.possible,!!run.plan.conditionalCopy);
    if(prediction.possible) assert.equal(prediction.cost,run.events.length-one.length);
    const follow=recovery(),stages=[];
    for(const [i,e] of run.events.entries()) {
      const next=run.events[i+1]?.pre??run.plan;
      const result=follow(e.pre,e.send,e.out,next);
      if(result) stages.push(result.stage);
    }
    actual[label]={path,stages,seal:run.seal};
  }
  check('stable',{},['open'],0);
  for(const shift of [false,true]) {
    check('locked'+shift,{gate:'late',shift},['open','other','back','open'],shift?2:1);
    check('complete'+shift,{gate:'late',shift},['other','back','open'],null);
  }
  const test=['open','leave'];
  check('restored',{shift:true},[...test,'other','back','open'],3);
  check('frozen',{shift:true,exit:'frozen'},[...test,'other'],4);
  check('trap',{shift:true,exit:'trap'},test,4);
  check('inert',{shift:true,exit:'inert'},test,4);
  assert.deepEqual(actual.restored.stages,['missing','board_seen','sample_seen','returned_with_sample','match_recovered']);
  assert.deepEqual(actual.frozen.stages,['missing','board_seen','reader_unconfirmed']);
  assert.equal(actual.trap.stages.at(-1),'exit_unresolved');
  assert.equal(actual.inert.stages.at(-1),'no_exit_effect');
  if(!rows.length) examples.push({config,estimate,actual});
  rows.push(id({config,estimate,actual}));
}
console.log(JSON.stringify({conditions:rows.length,digest:id(rows),examples},null,2));
