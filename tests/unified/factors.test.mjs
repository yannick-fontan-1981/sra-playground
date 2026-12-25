import assert from 'node:assert/strict';
import test from 'node:test';
import {scan,representation,displacements} from '../../src/gsa/factors/scene.mjs';
import {balanced,induce,features,describe,checkPrior,predict} from '../../src/gsa/factors/induction.mjs';
import {episode,assimilate,aspects} from '../../src/gsa/factors/effects.mjs';
import {agent,configuration} from '../../src/gsa/factors/agent.mjs';
import {alternatives} from '../../src/gsa/factors/search.mjs';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';
import {mentors} from '../../scripts/unified/distill-records.mjs';
import {priorFor} from '../../scripts/unified/teach-relations.mjs';

const picture=(positions,inks=[2,7])=>{
  const rows=Array.from({length:15},()=>Array(19).fill(inks[0]));
  for(const [x,y] of positions)for(let j=y;j<y+2;j++)rows[j].fill(inks[1],x,x+2);
  return rows;
};
test('a population is rebound after colour, direction and placement change',()=>{
  const a=scan(picture([[3,4],[13,8]]));
  const b=scan(picture([[4,3],[13,7]],[6,12]).reverse());
  assert.equal(a.objects.length,2);
  assert.equal(representation(a,'a',0).models.filter(t=>t.schema==='twin').length,2);
  assert.deepEqual(a.objects.map(describe).sort(),b.objects.map(describe).sort());
  const shifts=displacements(a,scan(picture([[4,4],[12,8]])));
  assert.deepEqual(shifts.pairs.map(t=>t.d),[[1,0],[-1,0]]);
  // Opposite displacements on an equal distance tie are ambiguous.
  const x=scan(picture([[4,6],[12,6]])),y=scan(picture([[8,3],[8,9]]));
  assert.equal(displacements(x,y).pairs.length,0);
});
test('one long demonstration cannot create a transferable prediction on its own',()=>{
  const feature=1<<features.indexOf('square');
  const basket=balanced(Array.from({length:100},()=>({yes:[feature],no:[0,0]})));
  assert.equal(predict(induce([basket]),feature),.5);
  const learned=induce([basket,basket,basket]);
  assert.ok(predict(learned,feature)>predict(learned,0));
  assert.throws(()=>checkPrior({translated:{...learned,action:[3,4]}}));
  assert.throws(()=>checkPrior({translated:{...learned,test:'color'}}));
  assert.throws(()=>agent(configuration('factoredraw'),[learned]));
});
test('a common command can cause opposite motions without exchanging object identities',()=>{
  const a=scan(picture([[4,5],[13,5]])),b=scan(picture([[5,5],[12,5]]));
  const e=episode();
  assimilate(e,a,{d:4},b,'r1');
  assert.deepEqual(b.objects.map(t=>aspects(e,b,{...t,ranks:{translated:.5,responded:.5}}).sign),[[1,1],[-1,1]]);
  const c=scan(picture([[6,5],[13,5]]));
  assimilate(e,b,{d:4},c,'r2');
  assert.equal(e.tracks.size,2);
  assert.equal(e.tracks.get(c.objects[1].signature).moves,2);
});
test('composed effects accept different kinds of state and charge the whole route',()=>{
  const ops=[{command:'up',project:n=>n<5?{state:n+1}:undefined},
    {command:'double',project:n=>n<3?{state:2*n,cost:2}:undefined}];
  const goal={holds:n=>n===4,charge:n=>n,worth:()=>10};
  const run=remaining=>alternatives(1,ops,[goal],{remaining,identify:n=>n});
  assert.equal(run(2).paths.length,0);
  assert.ok(run(3).paths.length>0);
});
test('neither an instructor nor its related variants can train the recipient',()=>{
  const data=read(evidence+'U61-role-priors.json.gz'),partition=read(evidence+'U28-bank.json.gz');
  assert.equal(data.mentors,digest(mentors));
  assert.equal(data.partition,digest(partition.identities));
  const available=new Set(mentors.map(t=>t.code));
  for(const m of mentors){
    const fold=data.folds.find(t=>t.test.includes(m.code));
    const split=partition.cohorts.find(t=>t.test.includes(m.code));
    assert.deepEqual(fold.donors,split.train.filter(c=>available.has(c)));
    assert(!fold.donors.includes(m.code));
    assert.equal(digest(priorFor(m.code)),fold.hash);
  }
  assert.deepEqual(data.folds.flatMap(t=>t.test).sort(),partition.identities.map(t=>t.code).sort());
});
