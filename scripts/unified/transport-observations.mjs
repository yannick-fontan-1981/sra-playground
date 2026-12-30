// Native before/after adapter for the HID symbolic cycle. There is no
// panel membership or transfer of the teacher's answers to another game.
import assert from 'node:assert/strict';
import {createPicoBackend} from '../../src/games/pico/backend.ts';
import {signature,transition} from '../hid/guided.mjs';
import {digest} from './harness.mjs';
import {begin,act,budget} from './transport-teacher.mjs';

export function instrument(record){
  const {steps,levels,opening,hash,runs}=record;
  assert.equal(hash,digest(steps));
  assert.equal(runs.length,levels);
  const live=createPicoBackend();
  let alternative=createPicoBackend(),b=begin(live),twin=begin(alternative);
  assert.equal(signature(b),opening);
  assert.equal(b.levelCount,levels);
  let cursor=0,pending,used=0;
  const accounting=()=>({commands:0,undo:0,reset:0,restarts:0,replayed:0,unchanged:0,recovered:0});
  const costs=runs.map(accounting);
  const identical=(u,v)=>{
    assert.equal(signature(u),signature(v));
    assert.deepEqual(u.enginePerceptions?.grid,v.enginePerceptions?.grid);
    assert.equal(u.canUndo,v.canUndo);
  };
  function prompt(_,i){
    assert.equal(i,cursor);
    assert(!pending);
    identical(b,twin);
    const step=steps[i],before=signature(b);
    assert.equal(before,i?steps[i-1].after:opening);
    assert.equal(step.level,b.level);
    const run=runs[b.level-1];
    if(!used)assert.equal(before,run.opening);
    assert(b.availableActionIds.includes(step.action)&&used<budget);
    const alternatives=b.availableActionIds.filter(d=>d!==step.action)
      .map(d=>({kind:'alternate-input',command:[d]}));
    pending={action:step.action,alternatives,before};
    // No trace suffix, destination validity, alternate outcomes, answer
    // hashes, receipt or level-specific goal is visible to the instrument.
    return structuredClone({index:i+1,level:b.level,before,grid:b.enginePerceptions.grid,
      menu:b.availableActionIds,frame:b.frame,command:[step.action],alternatives,
      message:{role:run.strategy,remaining:budget-used}});
  }
  function restore(i,cost,feedback){
    if(signature(feedback)===pending.before){
      cost.unchanged++;
      twin=feedback;
      identical(b,twin);
      return 'idle';
    }
    if(feedback.canUndo&&feedback.level===b.level){
      cost.undo++;
      twin=alternative.dispatch({type:'undo'});
      identical(b,twin);
      cost.recovered++;
      return 'undo';
    }
    // Terminal steps may prohibit undo. A fresh dispatcher and the true
    // prefix also restore the level history. Account for this separately.
    alternative=createPicoBackend();
    twin=begin(alternative);
    cost.restarts++;
    for(let k=0;k<i;k++){
      twin=act(alternative,steps[k].action);
      cost.replayed++;
    }
    identical(b,twin);
    cost.recovered++;
    return 'replay';
  }
  function open(_,i){
    assert.equal(i,cursor);
    assert(pending);
    const cost=costs[b.level-1];
    const alternatives=pending.alternatives.map(({kind,command})=>{
      const result=act(alternative,command[0]);
      cost.commands++;
      const observed=transition(twin,result);
      const recovery=restore(i,cost,result);
      return {kind,command,credit:observed.credit,hash:observed.after,film:observed.film,
        recovery,restored:signature(twin),frame:result.frames[0]};
    });
    const got=act(live,pending.action);
    const report=transition(b,got);
    const step=steps[i];
    assert.equal(report.after,step.after);
    assert.equal(report.film,step.film);
    assert.equal(report.credit,++used===runs[b.level-1].actions);
    if(report.credit)used=0;
    twin=act(alternative,pending.action);
    identical(got,twin);
    pending=undefined;
    cursor++;
    b=got;
    // At an advance, the first image still contains the old solved field.
    return {...report,alternatives,frame:b.frames[0]};
  }
  const test={source:{...record,receipt:digest(record)},kind:'observed-transport',
    trace:{proof:digest([opening,hash])},audit:{alternatives:'all other available inputs',restore:'checked'}};
  const citation=(code,range)=>{
    assert(!range?.length);
    return {file:code+'_description_raisonnement.md',available:false};
  };
  return {test,prompt,open,citation,costs};
}
