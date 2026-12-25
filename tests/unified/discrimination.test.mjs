import test from 'node:test';
import assert from 'node:assert/strict';
import {choices} from '../../scripts/unified/independent-probes.mjs';
import {compare,contrast,terms as effects} from '../../scripts/unified/forecast-appraisal.mjs';
import {discriminationFor,prepare} from '../../scripts/unified/teach-discrimination.mjs';
import {compress,conditioned,revise,checkComparisons} from '../../src/gsa/factors/discrimination.mjs';
import {terms} from '../../src/gsa/factors/conditions.mjs';

const directions={menu:[1,2,3,4,5,6],d:2};
test('the independent control contains no future move and excludes the last direction',()=>{
  const list=choices(directions,{d:3});
  assert.deepEqual(list.map(t=>t.action),[1,4]);
  assert.deepEqual(choices({...directions,d:5},{d:3}),[]);
});
test('the click control excludes the two used objects and offers a comparable peer',()=>{
  const frame=Array.from({length:12},(_,y)=>Array.from({length:20},(_,x)=>
    y===5&&[3,8,13,17].includes(x)?1:0).join('')).join('');
  const list=choices({menu:[6],d:6,w:20,frame,xy:[8,5]},{d:6,xy:[3,5]});
  assert.deepEqual(list.map(t=>t.point.x).sort((a,b)=>a-b),[13,17]);
  assert(list.every(t=>t.distance>=0&&t.point.y===5));
});
test('a compact rule transmits only terms capable of distinguishing two commands',()=>{
  const weights=discriminationFor('VC33');
  assert.equal(checkComparisons(weights),weights);
  assert.throws(()=>checkComparisons([{term:'operation',weight:1}]));
  assert.throws(()=>checkComparisons([{term:'command',weight:2,code:'VC33'}]));
  const z=terms.map(()=>0);
  assert.equal(compress(z),null);
  for(const p of [0,.01,.4,.5,.8,1]){
    assert.equal(revise(p,conditioned(weights,null)),p);
    assert(revise(p,1)<=1&&revise(p,0)>=0);
    assert(revise(p,1)>=p&&revise(p,0)<=p);
  }
  z[terms.indexOf('command')]=1;
  const r=conditioned([{term:'command',weight:4}],compress(z));
  assert(r>.5&&r<1);
});
test('physical instruction is independent of which action the teacher chose',()=>{
  const a={truth:1,indices:[1,2,4],v:[[10000,0,0,0,0,0]]};
  const b={truth:0,indices:[8,16,32],v:[null]};
  const make=(a,b)=>prepare({source:[{a,b,separate:1,both:false}]});
  assert.deepEqual(make(a,b),make(b,a));
});
test('paired future comparisons respect reversal, certainty and missing channels',()=>{
  const tree={test:effects[0],then:{belief:.8},else:{belief:.3}};
  assert.equal(compare(tree,[1],[0]),contrast(tree,[1,0]));
  assert.equal(compare(tree,[1],[0]),-compare(tree,[0],[1]));
  assert.equal(compare(tree,[null],[1]),0);
  assert.equal(compare(tree,[.6],[.6]),0);
});
import {trainingPacket} from '../../scripts/unified/panel.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {Forecaster} from '../../src/gsa/factors/forecaster.mjs';
import {binding,remember} from '../../src/gsa/factors/conditions.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';

test('the forecaster separates commands sharing an operation and can abstain from steering',()=>{
  const s=scan([[0,0,0],[0,1,0],[0,0,0]]),c={d:1},d={d:3};
  const probe=(keepFrequency=false)=>{
    const engine=new Forecaster(null,null,{discrimination:true,keepFrequency},null,[{term:'command',weight:4}]);
    const h=engine.memory,read=(x,raw=false)=>engine.question(binding(h,s,x),'shifted',true,!raw);
    assert.equal(read(c).probability,read(d).probability);
    remember(h,binding(h,s,c),{shifted:true});
    remember(h,binding(h,s,d),{shifted:false});
    assert.equal(read(c,true).probability,read(d,true).probability);
    assert.equal(read(c).refinement.proof[0].term,'command');
    assert(read(c).probability>read(d).probability);
    if(keepFrequency)assert.equal(read(c).decision,read(d).decision);
    else assert(read(c).decision>read(d).decision);
    return read(c).probability;
  };
  assert.equal(probe(),probe(true));
});
test('the advice packet is compact and withdrawals do not transmit hidden models',async()=>{
  const policy='factoreddiscrimination';
  const [a]=await trainingPacket(policy,'LS20');
  const [b]=await trainingPacket(policy+'withoutdiscrimination','LS20');
  const {discrimination,...base}=a;
  assert.deepEqual(base,b);
  assert.deepEqual(discrimination,discriminationFor('LS20'));
  assert.equal(configuration(policy).observationOnly,true);
  assert.equal(configuration(policy+'withoutcorrectedchoice').keepFrequency,true);
});
import {compareProposals} from '../../src/gsa/factors/relations.mjs';
test('a correction can reorder equivalent probes without promoting a different operation or goal',()=>{
  const plan=(d,relation,utility,increase)=>({command:{d},relation,utility,forecast:{adjustment:{increase}}});
  const first=plan(1,'translation',1,.01),peer=plan(4,'translation',.99,.05);
  const other=plan(2,'delivery',1,.5),point=plan(6,'translation',1,.6);
  assert.equal(compareProposals([first,other,point,peer]).plan,peer);
  assert.equal(compareProposals([first,other,point]),undefined);
  assert.equal(compareProposals([first,other,point],{anyPurpose:true}).plan,other);
  assert.equal(compareProposals([first,{...peer,utility:.90}]),undefined);
  assert.equal(compareProposals([first,{...peer,utility:1,forecast:first.forecast}]),undefined);
});
