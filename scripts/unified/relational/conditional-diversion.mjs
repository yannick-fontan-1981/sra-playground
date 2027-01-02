// C examiner only. The substrate can change at the first deposit.
// The operation and the clock are shared by both visible regimes.
import assert from 'node:assert/strict';
import {cohort as draw,certify as staticCheck} from './diversion-world.mjs';
import {resourceWorld} from './resource-world.mjs';
import {mark} from './stock-draw.mjs';

export function cohort(seed){
  const cards=draw(seed);
  return cards.map(entry=>{
    const initial=cards.find(c=>c.group===entry.group&&c.fixed===entry.fixed&&
      !c.bypass&&c.law===entry.law);
    const id=mark([initial.layout,entry.bypass]);
    return {...entry,id,initial:initial.layout};
  });
}

export function environment(entry){
  const first=resourceWorld({layout:entry.initial,law:entry.law});
  const later=resourceWorld(entry);
  assert.deepEqual(first.start,later.start);
  const which=s=>s.loads.length<first.start.loads.length?later:first;
  return {...first,frame:s=>which(s).frame(s),move:(s,c)=>which(s).move(s,c)};
}

// Certificate after the first deposit. No code in this function is
// available to the policy or used to set the draw.
export function certify(entry){
  const check=staticCheck(entry);
  const g=environment(entry),open=resourceWorld(entry);
  let state=g.start;
  for(let i=0;i<check.first;i++)state=g.move(state,{d:4});
  assert.equal(state.loads.length,g.start.loads.length-1);
  assert.equal(mark(g.frame(state)),check.after);
  // After this event loads can never reappear. The original certificate
  // is valid exactly in the same post-contact world.
  let twin=open.start;
  for(let i=0;i<check.first;i++)twin=open.move(twin,{d:4});
  assert.deepEqual(state,twin);
  return check;
}
