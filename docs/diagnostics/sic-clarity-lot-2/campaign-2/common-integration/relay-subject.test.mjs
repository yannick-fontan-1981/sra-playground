import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderSentence,isReasoningClause} from '../../../../../src/sic/reasoning-english.ts';
import {relayHandoffReason} from './relay-subject.ts';

// Synthetic plan only. No action stream, observations or responses are supplied.
const make=()=>{
  const state=(a,b)=>({actors:[a,b],loads:[],reflectors:[],supports:[]});
  const poses=[state(0,10),state(1,10),state(2,10),state(2,11),state(2,14)];
  const line=[0,0,1,1].map((actor,i)=>({actor,action:i===3?'ACTION5':'ACTION4',
    before:poses[i],after:poses[i+1],projected:i===3?[14]:[]}));
  const f={index:0,actor:1,command:'ACTION4',from:[0,0],to:[1,0],actors:[{ink:2,cell:[10,0]},{ink:1,cell:[0,0]}],
    relay:{remaining:4,goals:[[2,0],[14,0]],finalActors:[[2,0],[14,0]],
      future:{kind:'transfer',at:[11,0],target:[14,0],remaining:3,command:'ACTION5',evidence:'measured'}}};
  return [f,line,[1,2],['measured']];
};
test('the projected transfer is attributed to its own actor even when the scene is ordered differently',()=>{
  const r=relayHandoffReason(...make());
  assert.deepEqual([r.active,r.owner,r.handoff,r.transfer],[1,2,2,3]);
  assert.ok(isReasoningClause(r.clause));
  const text=renderSentence(r.clause,['#000000','#ff0000','#00ff00']);
  assert.match(text,/Right would move the red piece.*column 2/);
  assert.match(text,/red piece needs 1 additional move.*column 3/);
  assert.match(text,/alignment of the green piece at row 1, column 12/);
  assert.match(text,/Space would move the green piece from row 1, column 12 to row 1, column 15/);
  assert.match(text,/red piece would stay on the marked destination/);
  assert.doesNotMatch(text,/alignment of the red piece|confirmed|reached/);
});
test('an unknown owner, missing proof or disconnected projection leaves the handoff unspoken',()=>{
  for(const mutate of [
    ([f])=>f.select=2,([,,inks])=>inks.reverse(),([,,inks])=>inks.fill(1),([,,,proof])=>proof.pop(),
    ([,line])=>line[3].actor=0,([,line])=>line[3].projected=[2],([,line])=>line[2].before={...line[2].before,actors:[2,8]},
    ([,line])=>line[1].after.actors[1]=9,([f])=>f.relay.finalActors.reverse(),
    ([f])=>f.relay.future.remaining--,([f])=>f.relay.future.command='ACTION2',
    ([f])=>f.relay.future.target=[13,0],([f])=>f.to=[2,0],([f])=>f.relay.goals.pop(),([f])=>f.actors[0].cell=[9,0],([f])=>f.relay.goals[0]=[66,-1],
  ]){const data=make();mutate(data);assert.equal(relayHandoffReason(...data),undefined,String(mutate));}
});
