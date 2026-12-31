import test from 'node:test';
import assert from 'node:assert/strict';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {emblems} from '../../src/gsa/factors/marks.mjs';
import {ContactIntentions,destinations,admissibleTransfer,intentionLimits} from '../../src/gsa/factors/inferred-arrangements.mjs';
import {chooseProbe} from '../../src/gsa/factors/contact-opportunity.mjs';
import {read} from '../../scripts/unified/harness.mjs';
import {motionCohort,score,paired} from '../../scripts/unified/contact-trials.mjs';

function grid(actor=1,stock=2){
  const data=Array.from({length:21},()=>Array(21).fill(0));
  data[7][4*3+1]=6;data[13][3*3+1]=4;
  data[7][3*actor+1]=9;data[7][3*stock+1]=7;
  return emblems(tiles({w:21,h:21,rows:data},3,[0,0]));
}
function state(m){
  const actor=m.at([1,2]),item=m.at([2,2]);
  const tag=item.fragments.find(f=>f.tone===7).tag;
  const group={tags:[tag],copies:1,h:[1,0],k:[2,0],id:3};
  const grounds=new Set([m.at([0,0]).code]);
  return {actor,item,grounds,group};
}
test('Two distinct distributions can start a search without a supplied target',()=>{
  const m=grid(),{actor,item,grounds,group}=state(m);
  assert.equal(destinations(m,actor,[item],grounds).length,2);
  assert.equal(destinations(m,actor,[item],grounds,{unique:true}).length,0);
  const a=new ContactIntentions();
  const call=(m,s)=>a.consider(m,s,[{group,active:['contingent','chain']}],grounds,new Set(),[1,2,3,4],12);
  assert.deepEqual(a.register(m,actor,group,grounds),{alternatives:2,retained:2});
  const p=call(m,actor);
  assert.equal(p.route.length,2);
  assert.equal(p.route[0].command,4);
  assert.equal(p.meter.plausible,2);
  assert(a.remaining<intentionLimits.branches);
  const second=grid(2,3),control=second.at([2,2]);
  assert.deepEqual(a.close(second,control,p,false),{realized:true});
  const more=call(second,control);
  assert(more.continued);
  assert.equal(more.route.length,1);
  const third=grid(3,4);
  assert.deepEqual(a.close(third,third.at([3,2]),more,false),{realized:true,incomplete:true});
  assert(a.answered.has(more.contract.id));
  assert.equal(a.active,undefined);
  const different=call(third,third.at([3,2]));
  assert.notEqual(different?.contract.id,p.contract.id);
});
test('A prediction is neither a realized move nor a victory, and a drift cannot justify a contact plan',()=>{
  const m=grid(),{actor,grounds,group}=state(m);
  assert(!admissibleTransfer(group,['parallel','drift']));
  assert(!admissibleTransfer({...group,h:[4,2]},['contingent']));
  const a=new ContactIntentions();
  a.register(m,actor,group,grounds);
  const ask=active=>a.consider(m,actor,[{group,active}],grounds,new Set(),[1,2,3,4],12);
  assert.equal(ask(['parallel','drift']),undefined);
  const p=ask(['chain']);
  assert.deepEqual(a.close(m,actor,p,false),{realized:false});
  assert.equal(a.active,undefined);
  assert.equal(a.answered.size,0);
  assert.deepEqual(a.close(undefined,undefined,p,true),{confirmed:false});
  assert.deepEqual(a.close(undefined,undefined,{...p,route:p.route.slice(1)},true),{confirmed:true});
});
test('Probing avoids a denied heading and obeys the supplied action space',()=>{
  const result=chooseProbe([2,4,6],new Set([2]),2,new Map([[4,2]]));
  assert.equal(result.command.d,4);
  assert.equal(chooseProbe([5,6],new Set(),undefined,new Map()),undefined);
});
test('In the first public comparison choosing a destination changes actions without gaining a level',()=>{
  const {roster,arms:[a,b]}=read('docs/unified/evidence/U619c-contacts.json.gz');
  assert.deepEqual(roster,motionCohort());
  assert.equal(roster.length,18);
  for(const arm of [a,b])assert.deepEqual(score(arm.rows),arm.total);
  assert.deepEqual(paired(a,b),b.changes);
  assert.equal(b.changes.length,4);
  assert.equal(a.total.gestures,573);assert.equal(b.total.gestures,629);
  assert.deepEqual([a.total.won,b.total.won,b.total.pursued,b.total.moved,b.total.refused],[3,3,120,111,3]);
  assert.equal(b.total.settled,0);
});
