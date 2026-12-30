import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {CreditedRelations} from '../../src/gsa/factors/credited-relations.mjs';
import {OccasionStudy,projectedChoices} from '../../src/gsa/factors/occasion-study.mjs';
import {criterionLimits} from '../../src/gsa/factors/effect-criteria.mjs';

const menu=[2,3];
const intent={d:2},alternative={d:3};
const candidate={command:alternative,relation:'response'};
const tried=()=>false,identity=x=>x;
const sample=n=>scan([[0,0,0],[0,n,0],[0,0,0]]);
function trained(active=true){
  const memory=new CreditedRelations(),a=new OccasionStudy(memory,undefined,{active});
  const s=sample(1),t=sample(2);
  assert.equal(a.propose(s,menu),undefined);
  a.observe(s,intent,false,menu);memory.advance(s,intent,t,false);
  a.observe(t,intent,true,menu);memory.advance(t,intent,undefined,true);
  return a;
}

test('Earlier ordinary use and current alternatives are independent contrasts',()=>{
  const a=trained();
  const b=sample(1),z=sample(2);
  assert.equal(a.propose(b,menu),undefined);
  a.observe(b,intent,false,menu);a.memory.advance(b,intent,z,false);
  const proposal=a.consider(z,menu,candidate,tried,identity);
  assert.equal(proposal.d,2);
  assert.equal(proposal.proof.occasion.earlier,1);
  assert.equal(proposal.proof.occasion.prior,'3');
  assert.equal(proposal.proof.occasion.proposed,'2');
  a.observe(z,intent,false,menu);a.memory.advance(z,intent,b,false);
  assert.equal(a.stats.denied,1);
  a.interrupt(true);a.memory.restart();
  assert.equal(a.propose(z,menu),undefined);
  assert.equal(a.stats.restores,1);
});

function ready(active){
  const a=trained(active),b=sample(1),s=sample(2);
  a.observe(b,intent,false,menu);a.memory.advance(b,intent,s,false);
  return {a,s};
}
test('The observer cannot change a decision or turn a different choice into a denial',()=>{
  const {a,s}=ready(false);
  assert.equal(a.consider(s,menu,candidate,tried,identity),undefined);
  assert.equal(a.stats.changed,1);
  a.observe(s,alternative,true,menu);
  assert.equal(a.stats.lost,1);
  assert.equal(a.stats.confirmed+a.stats.denied+a.stats.issued,0);
});

test('A protected action, committed route, duplicate input or a repeated trial is respected',()=>{
  for(const [plan,avoid,guard,key] of [
    [candidate,tried,true,'guarded'],[{...candidate,route:[3]},tried,false,'guarded'],
    [{...candidate,command:intent},tried,false,'agreed'],[candidate,()=>true,false,'repeated']]){
    const {a,s}=ready(true);
    assert.equal(a.consider(s,menu,plan,avoid,identity,guard),undefined);
    assert.equal(a.stats[key],1);
  }
  const {a,s}=ready(true);
  assert.equal(a.consider(s,menu,undefined,tried,identity,false,true).d,2);
  a.observe(s,intent,true,menu);
  assert.equal(a.stats.confirmed,1);
  assert.equal(a.episodes.length,2);
});

test('A missing or oversized offer does not become evidence by truncating it',()=>{
  const s=sample(1),m=new CreditedRelations();
  const huge={objects:Array.from({length:criterionLimits.representatives+1},(_,i)=>({point:[i,i]}))};
  assert.equal(projectedChoices(huge,[6],()=>{throw Error('read before bounded')}),undefined);
  assert.equal(projectedChoices(s,[1,1,2],m.read(s)).commands.length,2);
  assert.equal(projectedChoices(s,[],m.read(s)).commands.length,0);
});
test('Local trial memory is bounded, incomplete decisions expire',()=>{
  const a=new OccasionStudy(new CreditedRelations()),s=sample(1);
  for(let i=0;i<criterionLimits.episodeUses+40;i++)a.observe(s,intent,false,menu);
  assert.equal(a.rows.length,criterionLimits.episodeUses);
  for(let i=0;i<criterionLimits.episodes+3;i++)a.observe(s,intent,true,menu);
  assert.equal(a.episodes.length,criterionLimits.episodes);
  assert.equal(a.rows.length,0);
  a.before(s,menu);
  assert.throws(()=>a.before(sample(3),menu),/Unresolved/);
  a.interrupt(true);
  assert.equal(a.current,undefined);
});
