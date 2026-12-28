import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {spans,crossings,captureSearch,contactGoal,applyContact,occupancyOrder,accessDiff,revisionLaws,displacementEvidence} from '../../src/gsa/factors/line-contact.mjs';
import {matchesPopulation} from '../../src/gsa/factors/framed-counts.mjs';
import {recipients,compatibleSelections} from '../../src/gsa/factors/selection.mjs';
import {reserveRelays} from '../../src/gsa/factors/relay-claims.mjs';
const k=(x,y=0)=>JSON.stringify([x,y]);
const map=(keys,rank=1)=>new Map(keys.map((v,i)=>[v,[i===0?1:2,rank]]));
const law={dirs:[[1,0],[-1,0]],paired:new Map(),rank:0};
const line=(points=[0,2,4],n=8)=>({cells:new Map(Array.from({length:n},(_,i)=>[k(i),{i}])),
  law:{...law},bodies:map(points.map(i=>k(i)))});
const moves=(f,i,h=f.law)=>[...crossings(f,h,f.bodies,k(i))];
const plan=f=>captureSearch(f,f.law,{bodies:f.bodies},new Set(),14);

test('W032 M · learn an oblique spaced span from occupied sites and the unfilled continuation',()=>{
  for(const [x,y,d,e] of [[5,8,2,-3],[-2,-3,3,1],[4,9,-1,4]]){
    const chain=[0,1,2,3].map(i=>k(x+i*d,y+i*e));
    const f={cells:new Map(chain.map(key=>[key,{}])),bodies:map(chain.slice(0,2)),law};
    const h=[...spans(f)][0];
    const paths=[...crossings(f,h,f.bodies,chain[0])];
    assert.deepEqual(paths.map(t=>t.click),chain.slice(2));
    const cut={...h,phaseAllows:(_,p)=>p!==chain[2]};
    assert.deepEqual([...crossings(f,cut,f.bodies,chain[0])],[]);
  }
});
test('W032 P · an occupied stop, an absent relay and a new invitation are distinguishable',()=>{
  const f=line(),h=[...spans(f)][0];
  assert.equal(moves(f,0,h).length,0);
  f.bodies.delete(k(4));
  assert.deepEqual(moves(f,0,h).map(t=>t.end),[k(4),k(6)]);
  f.bodies.delete(k(2));assert.equal(moves(f,0,h).length,0);
});
test('W033 M · removing one relay cancels invitations from a materially unchanged actor',()=>{
  const f=line(),m=moves(f,0)[0];
  const after=applyContact(f.bodies,f.law,m);
  const delta=accessDiff(f,f.law,f.bodies,after);
  assert(delta.losses.some(v=>v.origin===k(4)&&v.click===k(1)));
  assert(delta.gains.some(v=>v.origin===k(4)&&v.click===k(2)));
  assert(delta.gains.some(v=>v.origin===k(4)&&v.click===k(1)&&v.victim===m.end));
  assert.equal(f.bodies.size,3);
});
test('W033 P · a route forecast must recompute the second contact after each possible first mover',()=>{
  const f=line();
  const left=moves(f,0)[0],right=moves(f,4)[0];
  assert.equal(left.victim,right.victim);
  const recalc=move=>[...crossings(f,f.law,applyContact(f.bodies,f.law,move),move.end)];
  assert.equal(recalc(left)[0].victim,k(4));
  assert.deepEqual(recalc(right),[]);
  assert.equal([...crossings(f,f.law,applyContact(f.bodies,f.law,right),k(0))][0].victim,right.end);
  assert(plan(f).path.every((t,i)=>!i||t.victim!==left.victim));
});
const marks=new Map([['a',[1,2]],['b',[2,3]]]);
test('W034 M · a repeated focus can replace, accumulate or toggle without a physical displacement',()=>{
  const apply=mode=>recipients(marks,['a','b','a'],mode).at(-1).selected;
  assert.deepEqual(apply('toggle'),['b']);assert.deepEqual(apply('exclusive'),['a']);
  assert.deepEqual(apply('cumulative'),['a','b']);
  assert.deepEqual(recipients(marks,['a','b'],'cumulative')[1].visible.get(2),['a','b']);
});
test('W034 P · a third observation is needed when offers overlap',()=>{
  const q=[[1,2],[1,2,3],[2,3]].map(t=>new Set(t));
  assert.deepEqual(compatibleSelections(marks,['a','b'],q.slice(0,2)),['cumulative','toggle']);
  assert.deepEqual(compatibleSelections(marks,['a','b','a'],q),['toggle']);
  assert.deepEqual(compatibleSelections(marks,['a','b','a'],[...q.slice(0,2),new Set()]),[]);
});
test('W035 M · final capacity, allowed classes and exclusive roles can hold jointly',()=>{
  const restriction={size:{min:2,max:3},allowed:[1,3],roles:[1,[1,3]]};
  assert(matchesPopulation(restriction,[1,3]));assert(!matchesPopulation(restriction,[1,2]));
  assert(!matchesPopulation(restriction,[3,3]));assert(!matchesPopulation(restriction,[1,1,1,1]));
  assert(!matchesPopulation({size:2,exact:[1]},[1]));
});
test('W035 P · preserve a scarce survivor when the size alone would allow the wrong branch',()=>{
  const f=line();
  f.law.population={size:1,roles:[1]};
  const q=plan(f);assert(q.path);
  assert(contactGoal(f.law,q.path.at(-1).state.bodies));
  f.law.population={size:1,roles:[3]};assert(!plan(f).path);
  f.law.population={size:2,roles:[1,2]};assert.equal(plan(f).path.length,1);
});
test('W036 M · either actor can use the same relay but only one allocation meets a tight budget',()=>{
  const f=line();f.law.population={size:1,roles:[1]};
  const q=plan(f),[a]=reserveRelays(f,q.path,3);
  assert.equal(a.role.alternatives.length,1);assert.equal(a.within,false);
  assert.equal(a.different,1);
});
test('W036 P · exclude one assignment, preserve an alternate witness and admit ignorance on truncation',()=>{
  const f=line(),q=plan(f);
  const [a]=reserveRelays(f,q.path,6),[b]=reserveRelays(f,q.path,6,0);
  assert.equal(a.status,'avoidable');assert(a.within&&a.witness.length>0);
  assert.equal(b.status,'undetermined');
});
test('W037 M · reach depends on both carrier rank and the current support',()=>{
  const f=line([0,1],7);
  const h={...law,reach:(rank,t)=>t.short?2:rank+2};
  assert.equal(moves(f,0,h).length,2);
  f.cells.get(k(0)).short=true;
  assert.equal(moves(f,0,h).length,1);
  f.cells.get(k(0)).short=false;f.bodies.get(k(0))[1]=3;
  assert.equal(moves(f,0,h).length,4);
});
test('W037 P · compare open, cut and unknown rays while varying only the rank',()=>{
  const f=line([0,1]);
  for(const rank of [0,1]){
    f.bodies.get(k(0))[1]=rank;
    const before=moves(f,0).length;
    f.cells.delete(k(3));assert.equal(moves(f,0).length,1);
    f.cells.set(k(3),{});assert.equal(moves(f,0).length,before);
    f.bodies.set(k(4),[2,0]);assert.equal(moves(f,0).length,rank+1);f.bodies.delete(k(4));
  }
});
test('W038 M · different trigger phases assign an attribute at different places',()=>{
  const f=line([0,2,4]),m=moves(f,0)[0];
  const ink=(p,phase)=>applyContact(f.bodies,{...law,paint:{k:k(p),ink:8},phase},m).get(m.end);
  assert.deepEqual(ink(1,'passage'),[8,1]);assert.deepEqual(ink(1,'occupied'),[1,1]);
  assert.deepEqual(ink(0,'release'),[8,1]);assert.deepEqual(ink(3,'entry'),[8,1]);
});
test('W038 P · reconcile the public response and retain a learned attribute on a neutral support',()=>{
  const f=line();f.law.paint={k:k(1),ink:8};
  const first=moves(f,0)[0];
  const bodies=applyContact(f.bodies,{...f.law,phase:'passage'},first);
  const offered=[...crossings(f,f.law,bodies,first.end)];
  const after={bodies,available:new Set(offered.map(t=>t.click))};
  const q=displacementEvidence(f,{bodies:f.bodies,focus:first.origin},first.click,after,revisionLaws(f));
  assert(q.length&&q.every(t=>['passage','contact'].includes(t.law.phase)));
  const end=applyContact(bodies,q[0].law,offered[0]);
  assert.deepEqual(end.get(offered[0].end),[8,1]);
});
test('W039 M · the timing of a vacancy changes permission despite a shared destination',()=>{
  const f=line(),m=moves(f,0)[0];
  const check=end=>['before','departed','released'].map(order=>occupancyOrder(f.bodies,{...m,end},order));
  assert.deepEqual(check(m.origin),[false,true,true]);assert.deepEqual(check(m.victim),[false,false,true]);
  assert.deepEqual(check(k(4)),[false,false,false]);
});
test('W039 P · a paired outlet returning to the just-cleared support cannot be used before its release',()=>{
  const f=line(),m=moves(f,0)[0];
  f.law.paired=new Map([[m.click,m.victim]]);
  const jump=moves(f,0)[0];assert.equal(jump.end,m.victim);
  const after=applyContact(f.bodies,f.law,jump);
  assert.deepEqual(after.get(m.victim),[1,1]);
  f.law.order='departed';
  assert(!moves(f,0).some(t=>t.click===m.click));
  assert(!applyContact(f.bodies,f.law,jump));
});
test('contact revisions can be suppressed in isolation',()=>{
  assert(configuration('factoredcontactlaws').contactLaws);
  assert.deepEqual(configuration('factoredcontactlawswithoutcontactlaws'),configuration('factoredstocklaws'));
});
