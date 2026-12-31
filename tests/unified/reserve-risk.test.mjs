import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {verifyRisk,maximumJoint} from '../../scripts/unified/reserve-risk.mjs';
const x=read(evidence+'U690e-protection.json.gz');

test('U690 prices denial at the cost of an opposite failure, at the joint public ceiling',()=>{
  const table=verifyRisk(x);
  assert.equal(Object.values(table).flat().reduce((s,t)=>s+t[1],0),12984);
  assert.deepEqual(table.preserved,[[112,808,16,0],[16,292,0,4]]);
  assert.deepEqual(table.current,[[96,772,0,0],[20,292,0,0]]);
  assert.deepEqual(table.both,[[100,780,4,0],[28,292,8,0]]);
  assert.deepEqual(table.simple,[[112,828,16,0],[16,296,0,4]]);
  for(const k of ['cold','direct'])assert.deepEqual(table[k],table.preserved);
  for(const k of ['noSchedule','noRefusal','noVeto','watch'])assert.deepEqual(table[k],table.current);
  const groups=Object.values(Object.groupBy(x.records,r=>r.group));
  assert.equal(groups.length,12);
  let informed=0,publicBound=0,ambiguous=0;
  for(const group of groups){
    const {individual,public:max}=maximumJoint(group[0].spec);
    informed+=individual*4;
    publicBound+=max*4;
    if(max<individual)ambiguous++;
    for(const members of Object.values(Object.groupBy(group,t=>t.v))){
      assert.equal(members.length,4);
      assert.equal(members.filter(t=>t.shortest<=t.spec.remaining).length,individual);
      for(const k of ['preserved','both','cold','simple'])
        assert.equal(members.filter(t=>t.arms[k].won).length,max);
    }
  }
  assert.deepEqual([informed,publicBound,ambiguous],[140,128,3]);
  assert.equal(x.records.filter(r=>r.arms.preserved.won!==r.arms.both.won).length,24);
  assert(x.records.every(r=>r.arms.preserved.won===r.arms.simple.won));
});

test('U690 one last opportunity cannot be spent twice',()=>{
  function first(base,k){
    const t=x.records.find(t=>t.base===base&&!t.v);
    return x.streams[t.arms[k].id][0].prior;
  }
  const urged=first(7,'preserved');
  assert.equal(urged.left,5);
  assert.deepEqual(first(7,'current').command.p,[32,10]);
  assert.deepEqual(urged.command.p,[11,10]);
  const contested=urged.question.choices.find(t=>t.command.p?.[0]===32);
  assert.deepEqual(contested.consequences.lost,['requires']);
  assert.deepEqual(contested.consequences.plans[3],{price:1,remaining:5});
  assert.deepEqual(urged,first(37,'preserved'));
  assert.deepEqual(first(7,'both').command.p,[32,10]);
  for(const term of ['mobilization.protection.veto','mobilization.protection.funding'])
    assert(urged.question.forms.includes(term));
});
