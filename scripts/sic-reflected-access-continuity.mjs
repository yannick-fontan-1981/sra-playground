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
  const conditional=level===(code==='SS10'?7:5);
  const cell=p=>p.x+64*p.y;
  const holder=(s,c)=>s.stones.some(x=>cell(x)===c)?'load':s.heroes.some(h=>cell(h.at)===c)?'actor':undefined;
  const rules=new Set();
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
    if(conditional){
      const claims=t.actorPlan?.coherences??[];
      if(t.action!=='ACTION6')assert.ok(claims.length);
      for(const {rule,sites:[c,g]} of claims){
        rules.add(rule);
        const gate=world.gates.findIndex(x=>cell(x.at)===g);
        if(rule==='C11')assert.ok(gate>=0 && state.gateClosed[gate]!==next.gateClosed[gate]);
        if(rule==='C17')assert.ok(state.gateClosed[gate]&&!next.gateClosed[gate]);
        if(rule==='C19')assert.ok(holder(state,c)&&holder(next,c)&&holder(state,c)!==holder(next,c)
          &&state.gateClosed[gate]===next.gateClosed[gate]);
        if(rule==='C18')assert.ok(phases.some(p=>p.kind==='piston'&&p.moves.some(m=>m.actor==='hero'&&cell(m.to)===c)
          &&p.moves.some(m=>m.actor==='stone'&&cell(m.to)===g)));
        if(rule==='C22'){
          assert.ok(phases.some(p=>p.kind==='piston'&&p.moves.some(m=>cell(m.from)===c)&&p.moves.some(m=>cell(m.to)===g)));
          effects.push({kind:'piston',first:i+1-t.actionIndex,last:i+1});
        }
        if(rule==='C08')assert.ok(!state.platformActive.some(Boolean)&&next.platformActive.every(Boolean)&&holder(next,c));
        if(rule==='C26'){
          assert.ok(holder(next,c)&&next.platformActive[world.platforms.findIndex(x=>cell(x.at)===g)]
            &&next.heroes.some(h=>cell(h.at)===g));
          effects.push({kind:'crossing',first:i+1-t.actionIndex,last:i+1});
        }
      }
    }
    previous=pushes;
    state=next;
  }
  assert.ok(state.complete);
  const count=kind=>effects.filter(p=>p.kind===kind).length;
  const refs=tickets[0].actorPlan.evidence;
  assert.ok(refs.some(r=>r.includes(':epoch:1:')),code+' missing initial evidence');
  if(conditional){
    const absent=code==='SS11'?[18,23]:[3,10,16,19,20];
    for(let n=1;n<=28;n++)if(!absent.includes(n))assert.ok(rules.has('C'+String(n).padStart(2,'0')),code+' missing rule '+n);
    assert.ok(refs.some(r=>r.includes(':epoch:'+(level-1)+':')));
    assert.ok(count('piston')>=3 && count('crossing')>=(code==='SS11'?2:4));
    if(code==='SS11')assert.ok(count('new support')>=2 && count('reflection')>=1);
    else assert.ok(count('stone push')>=3);
  }else if(code==='SS11'){
    assert.ok(count('mirror push')>=3 && count('prepared reflection')>=3);
  }else{
    assert.ok(refs.some(r=>r.includes(':epoch:5:')));
    assert.ok(count('stone push')>=2 && count('new support')>=3 && count('prepared reflection')>=1);
  }
  return effects;
}
