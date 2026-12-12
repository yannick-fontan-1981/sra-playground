import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createPrismesBackend} from '../src/runtime/prismes-backend.ts';
import {locateDisplays} from '../src/sic/linked-displays.ts';
import {describeSample, explainSelection, explainReturn} from '../src/sic/explain-linked-displays.ts';

test('Names describe visible geometry only and abstain on unknown motifs',()=>{
  assert.equal(describeSample('0,9,0/9,9,9/0,9,0',0),'diamond');
  assert.equal(describeSample('2,2,2/2,1,2/2,2,2',1),'ring');
  assert.equal(describeSample('1,1,0/0,0,0/0,1,0',0),'symbol');
  assert.equal(describeSample('1,0/1,1',0),'symbol');
});

test('Forecast explanations use prior evidence and outcomes follow public returns',async()=>{
  const file=new URL('../docs/diagnostics/sic-bca-experiment/preuves/all.json',import.meta.url);
  const {events}=JSON.parse(readFileSync(file,'utf8'));
  const game=createPrismesBackend(), timeline=[];
  let obs=await game.dispatch({type:'load',code:'PRSM'}), layout;
  for(const [i,e] of events.entries()) {
    if(!i || events[i-1].level!==e.level) layout=locateDisplays(obs.frame);
    assert.ok(layout);
    const q=e.forecast, before=obs.frame;
    const excluded=q.kind==='measure' && q.alternatives.length===1?[events[i-1].forecast.control]:[];
    const forecast=explainSelection(layout,q,q.prior,excluded,events[i-1]?.outcome.after);
    assert.ok(forecast.primaryEvidence.every(ref=>e.evidence.includes(ref)));
    assert.ok(!forecast.primaryEvidence.includes(e.outcome.after));
    const [x,y]=e.action;
    obs=await game.dispatch({type:'action',actionId:6,data:{x,y}});
    const observed=explainReturn(layout,q,e.outcome.status,before,obs.frame);
    timeline.push({...forecast,observed});
  }
  const at=(action:number)=>timeline[action-1]!;
  assert.match(at(2).why,/right reader.*unread right source/);
  assert.match(at(5).why,/previously separated/);
  assert.match(at(6).why,/right source.*cross.*left reader.*unread left source/);
  assert.match(at(7).why,/left source.*ring.*left answer/);
  assert.match(at(11).observed,/same recorded symbol/);
  assert.match(at(6).expected,/top edge should change/);
  for(const a of [17,25]) assert.match(at(a).observed,/top edge.*did not change.*cannot be attributed.*now point to different sources/);
  for(const a of [18,20,24]) assert.doesNotMatch(at(a).observed,/now point to different sources/);
  assert.match(at(20).observed,/left source did not change.*cannot be attributed.*diamond.*right source/);
  assert.match(at(21).why,/already been tried.*right reader/);
  assert.equal(at(21).revision?.observationRef,events[19].outcome.after);
  assert.match(at(24).observed,/cannot be attributed/);
  assert.match(at(29).observed,/credited the level/);
});
