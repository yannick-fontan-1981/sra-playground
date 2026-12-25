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
import {concepts,context,update,consequence,suitability,vocabulary} from '../../src/gsa/factors/interaction.mjs';
import {refusal} from '../../src/gsa/factors/effects.mjs';
import {operationsFor} from '../../scripts/unified/teach-operations.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';

test('an independent debit does not confirm control or reopen a refused move',()=>{
  const make=(x,count,gap=false)=>{
    const rows=picture([[x,6]]);
    rows[0].fill(9,0,count);
    if(!gap)rows[6][9]=4;
    return scan(rows);
  };
  const a=make(5,14),b=make(7,13),c=make(7,12);
  const e=episode();
  const first=assimilate(e,a,{d:4},b,'r1');
  assert(first.observation.directed);
  const actor=b.objects.find(t=>t.color===7);
  const refusalEvent=assimilate(e,b,{d:4},c,'r2');
  assert(refusalEvent.observation.peripheral);
  assert.equal(refusalEvent.signal,false);
  assert.deepEqual(refusalEvent.refused,[actor.i]);
  assert.equal(refusal(e,c,{t:actor},actor.p,[9,6]),1);
  assert.equal(refusal(e,make(7,11,true),{t:actor},actor.p,[9,6]),0);
  assert.equal(refusal(e,c,{t:actor},actor.p,[5,6]),0);
});

test('a change at another site and a response at the intended site are distinct',()=>{
  const a=scan(picture([[4,7],[13,6]])),b=scan(picture([[4,7],[13,4]]));
  const o=consequence(a,b,{d:6,p:[4,7]});
  assert(!o.addressed&&o.clear&&!o.directed);
  const h=context();
  update(h,consequence(a,a,{d:6,p:[4,7]}));
  const score=suitability(h,a,[1,2,6]);
  assert(score.get('point').score<score.get('direction').score);
  assert.equal(suitability(h,a,[6]).get('point').score,0);
  const before=concepts(context(),a,[1,2,5,6]);
  assert.deepEqual(before,concepts(context(),scan(picture([[4,7],[13,6]],[1,2]).reverse()),[3,4,5,6]));
  assert(vocabulary.length<=30);
});

test('the two lessons can be subtracted independently without changing the learner',async()=>{
  const data=read(evidence+'U62-operations.json.gz'),partition=read(evidence+'U28-bank.json.gz');
  assert.equal(data.mentors,digest(mentors));
  assert.equal(data.partition,digest(partition.identities));
  for(const m of mentors){
    const fold=data.folds.find(t=>t.test.includes(m.code));
    const split=partition.cohorts.find(t=>t.test.includes(m.code));
    assert(fold.donors.every(c=>split.train.includes(c)));
    assert.equal(digest(operationsFor(m.code)),fold.hash);
    const [both]=await trainingPacket('factoredlocal',m.code);
    assert.deepEqual(both,{roles:priorFor(m.code),methods:fold.methods});
    assert.deepEqual(await trainingPacket('factoredraw',m.code),[]);
    assert.deepEqual(await trainingPacket('factoredroles',m.code),[{roles:both.roles}]);
    assert.deepEqual(await trainingPacket('factoredverbs',m.code),[{methods:both.methods}]);
    assert.throws(()=>agent(configuration('factored'),[{...both,actions:[]}]));
  }
});
