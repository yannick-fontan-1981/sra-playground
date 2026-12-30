import test from 'node:test';
import assert from 'node:assert/strict';
import {emblems} from '../../src/gsa/factors/marks.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {MotionAccounts,displacementAccounts,locations,envision,motionBounds} from '../../src/gsa/factors/motion-accounts.mjs';
import {read} from '../../scripts/unified/harness.mjs';
import {accountTotals,compareAccounts} from '../../scripts/unified/motion-accounts.mjs';

function map(p,positions){
  const rows=Array.from({length:24},()=>Array(24).fill(0));
  for(const [x,y]of positions)rows[y*3+1][x*3+1]=7;
  rows[p[1]*3+1][p[0]*3+1]=9;
  return emblems(tiles({w:24,h:24,rows},3,[0,0]));
}
function scene(x,y,...places){return map([x,y],places)}
function op(m,p,d){
  const v=[undefined,[0,-1],[0,1],[-1,0],[1,0]][d];
  return {p,d,to:p.map((x,i)=>x+v[i]),labels:[m.at(p).fragments.find(f=>f.tone===9).tag]};
}
function take(model,m,n,p,d){
  const t=op(m,p,d),before=model.anticipate(m,t);
  const committed=JSON.stringify(before);
  const reply=model.receive(m,n,t,before);
  assert.equal(JSON.stringify(before),committed);
  return {before,reply};
}
test('One observation opens incompatible mechanisms. Crossing the same contact after a turn separates them',()=>{
  const a=scene(1,4,[2,4]),b=scene(2,4,[3,4]),c=scene(2,3,[3,4]),
    d=scene(3,3,[3,4]),e=scene(3,4,[3,5]);
  const reader=new MotionAccounts();
  const {reply}=take(reader,a,b,[1,4],4);
  assert.equal(reply.born.length,1);
  const s=reader.subjects[0];
  assert.deepEqual([s.h,s.k],[[1,0],[2,0]]);
  assert.deepEqual(locations(b,s),[[3,4]]);
  const side=take(reader,b,c,[2,4],1);
  assert.equal(side.before[0].votes,undefined);
  assert.deepEqual(side.reply.measurements[0].retained,['stationary','contingent','chain']);
  take(reader,c,d,[2,3],4);
  const up=take(reader,d,e,[3,3],2);
  assert.deepEqual(up.reply.measurements[0].retained,['contingent','chain']);
  const q=envision(e,s,op(e,[3,4],2));
  assert.equal(q.votes,'3,6');
  const denied=take(reader,e,scene(3,5,[2,5]),[3,4],2);
  assert.equal(denied.reply.measurements[0].contradiction,true);
  assert.equal(s.resets,1);
  assert.equal(s.history.length,0);
});
test('A secondary marker can keep its heading when the actor turns. A single matching step is inconclusive',()=>{
  const a=scene(1,4,[5,4]),b=scene(2,4,[4,4]),c=scene(2,3,[3,4]),d=scene(2,2,[2,4]);
  const reader=new MotionAccounts();
  take(reader,a,b,[1,4],4);
  const second=take(reader,b,c,[2,4],1);
  assert.deepEqual(second.reply.measurements[0].retained,['drift']);
  const third=take(reader,c,d,[2,3],1);
  assert.equal(third.before[0].votes,'2,4');
  assert.equal(third.reply.measurements[0].actual,third.before[0].votes);
});
test('Propagation through indistinguishable objects is a relation rather than the length of the observed line',()=>{
  const a=scene(1,4,[2,4],[3,4]),b=scene(2,4,[3,4],[4,4]);
  const [s]=displacementAccounts(a,b,op(a,[1,4],4));
  assert(s.relay);assert.deepEqual(s.k,[2,0]);
  const {predictions}=envision(b,{...s,history:[]},op(b,[2,4],4));
  assert.equal(predictions.chain,'4,4;5,4');
  assert.equal(predictions.contingent,'3,4;4,4');
  assert.deepEqual(displacementAccounts(a,scene(1,4,[3,4],[4,4]),op(a,[1,4],4)),[]);
});
test('Unobserved positions and missing steps do not silently count as refutations',()=>{
  const a=scene(1,4,[2,4]),b=scene(2,4,[3,4]),c=scene(2,3);
  const reader=new MotionAccounts();
  take(reader,a,b,[1,4],4);
  const unanswered=take(reader,b,c,[2,4],1);
  assert.equal(unanswered.reply.stale,1);
  assert.deepEqual(reader.subjects[0].history,[]);
  assert.equal(locations(c,reader.subjects[0]),undefined);
  assert.equal(take(reader,b,b,[2,4],4).reply.step,false);
  assert.deepEqual(reader.subjects[0].history,[]);
  assert(motionBounds.groups*5<=32);
});
test('The paired prequential control compares the same conserved marks, excluding abstentions separately',()=>{
  const {records,totals}=read('docs/unified/evidence/U618a-accounts.json.gz');
  assert.deepEqual(accountTotals(records),totals);
  assert.equal(totals.tests,4774);
  assert.equal(totals.stepped,4402);
  const q=compareAccounts(records);
  assert.deepEqual([q.eligible,q.both,q.joint,q.solo,q.corrected,q.lost],[4356,3595,3427,3398,49,20]);
  assert.deepEqual([q.contact,q.relocation,q.moving],[1304,287,293]);
  assert.equal(q.eligible-q.both,totals.separated);
  assert.equal(q.joint,totals.hits);
  assert.equal(q.leader-q.solo,230);
  const item=records.flatMap(t=>t.episodes.flat())[0];
  item.before.at=0;
  assert.throws(()=>accountTotals(records));
});
