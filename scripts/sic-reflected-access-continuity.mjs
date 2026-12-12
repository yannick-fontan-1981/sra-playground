// Test-only replay from the delivered tickets. No author route is used.
import assert from 'node:assert/strict';
import * as pressure from '../experiments/sinking-star-ss10/src/core.ts';
import * as exchange from '../experiments/sinking-star-ss11/src/core.ts';
import {SS10_LEVELS} from '../experiments/sinking-star-ss10/src/levels.ts';
import {SS11_LEVELS} from '../experiments/sinking-star-ss11/src/levels.ts';

export function measureReflectedAccess(code, level, tickets) {
  const api = code==='SS10' ? pressure : exchange;
  const world = api.compileLevel((code==='SS10' ? SS10_LEVELS : SS11_LEVELS)[level-1]);
  const effects=[];
  let state=api.initialState(world), previous=[];
  for(const [i,t] of tickets.entries()){
    const {state:next,phases}=api.stepDetailed(world,state,Number(t.action.slice(6)),t.data);
    assert.ok(t.outcome?.matched && !next.failed, code+' unexpected physical disagreement at '+(i+1));
    const pushes=phases.filter(p=>p.kind==='push').flatMap(p=>p.moves);
    const continues=i>0 && t.planId===tickets[i-1].planId && t.actionIndex===tickets[i-1].actionIndex+1;
    for(const m of pushes){
      if(!continues || !['mirror','stone'].includes(m.actor))continue;
      if(previous.some(p=>p.actor===m.actor&&p.to.x===m.from.x&&p.to.y===m.from.y)){
        effects.push({kind:m.actor+' push',first:i,last:i+1});
      }
    }
    if(next.supports.length>state.supports.length)effects.push({kind:'new support',first:i+1,last:i+1});
    if(phases.some(p=>p.kind==='reflect'&&p.moves.some(m=>m.actor==='hero'))){
      effects.push({kind:continues?'prepared reflection':'reflection',first:i+1-t.actionIndex,last:i+1});
    }
    previous=pushes;
    state=next;
  }
  assert.ok(state.complete);
  const count=kind=>effects.filter(p=>p.kind===kind).length;
  const refs=tickets[0].actorPlan.evidence;
  assert.ok(refs.some(r=>r.includes(':epoch:1:')),code+' missing initial evidence');
  if(code==='SS11'){
    assert.ok(count('mirror push')>=3 && count('prepared reflection')>=3);
  }else{
    assert.ok(refs.some(r=>r.includes(':epoch:5:')));
    assert.ok(count('stone push')>=2 && count('new support')>=3 && count('prepared reflection')>=1);
  }
  return effects;
}
