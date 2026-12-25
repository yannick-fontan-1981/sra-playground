import assert from 'node:assert/strict';
import test from 'node:test';
import {Transformations,Accord} from '../../src/gsa/factors/accord.mjs';
import {form,shapeChange} from '../../src/gsa/factors/orbits.mjs';
import {variation,difference,replace,projectChange} from '../../src/gsa/factors/variables.mjs';
import {configuration,agent} from '../../src/gsa/factors/agent.mjs';
import {trainingPacket,checkPacket} from '../../scripts/unified/panel.mjs';
import {digest} from '../../scripts/unified/harness.mjs';
const figure=tokens=>({tokens,a:3,b:3,mass:tokens.filter(x=>x>=0).length});
const a=figure([3,1,-1,-1,1,-1,1,1,-1]);
const b=figure([3,1,-1,1,-1,1,1,1,1]);
const turn=t=>shapeChange(t,{d:3,palette:[]});
const dye=t=>replace(t,[1,4]);

test('an intervention changes the variable paint while preserving the marker and a novel shape',()=>{
  const memory=new Transformations(),rule=memory.add('observed',a,dye(a),'before');
  assert.deepEqual(variation(a,dye(a)),{mode:'paint',change:[1,4]});
  assert.equal(difference(a,b),undefined);
  assert.equal(variation(a,b).mode,'rewrite');
  assert.deepEqual(projectChange(rule,b,dye(b),memory),[dye(b)]);
  assert.deepEqual(projectChange(rule,dye(b),b,memory),[]);
  assert.deepEqual(dye(turn(b)),turn(dye(b)));
  memory.add('observed',dye(b),b,'later');
  assert.equal(projectChange(rule,dye(a),a,memory).map(form)[0],form(a));
});
test('orientation, conflicting transitions and the empty set of operators remain distinct',()=>{
  const memory=new Transformations(),rule=memory.add('signal',a,turn(a),1);
  assert.equal(rule.mode,'orient');
  assert.deepEqual(memory.predict(rule,dye(a)).map(form),[form(turn(dye(a)))]);
  memory.add('signal',a,b,2);
  assert.equal(rule.possible.size,0);
  assert.deepEqual(memory.predict(rule,a).map(form),[form(turn(a)),form(b)]);
  assert.deepEqual(memory.predict(rule,dye(a)),[]);
});
test('observation across a cancellation is not a claim that an acquired state still holds',()=>{
  const instance=new Accord();
  instance.held.set('active',{});
  instance.reached.set('active',{});
  instance.laws.add('signal',a,b,'previous');
  instance.restore();
  assert.equal(instance.laws.memory.size,1);
  assert.equal(instance.reached.size+instance.held.size,0);
  instance.boundary();
  assert.equal(instance.laws.memory.size,1);
  const fresh=new Accord({noCarryLaw:true});
  fresh.laws.add('signal',a,b,'other');
  fresh.boundary();
  assert.equal(fresh.laws.memory.size,0);
});
test('the comparative prior can be removed independently of local transfer and previous checkpoints',async()=>{
  const load=async policy=>{
    const code='LS20',examples=await trainingPacket(policy,code);
    const factorModules=['gsa/factors/agent.mjs'];
    checkPacket({policy,code,donors:1,memoryDigest:digest(examples),factorModules,modules:digest(factorModules)});
    return agent(configuration(policy),examples);
  };
  const full=await load('factoredaccord'),local=await load('factoredaccordwithoutcomparison');
  assert(full.accord.ranker&&full.mobility.root);
  assert.equal(local.accord.ranker,undefined);
  assert.equal((await load('factoredresponse')).accord,undefined);
  assert.equal((await load('factoredaccordwithoutaccord')).accord,undefined);
  const t=configuration('factoredaccordwithoutamountmarginvariantspropertylawdrift');
  assert(t.noAmount&&t.noMargin&&t.noVariants&&t.isolateProperties&&t.noCarryLaw&&t.noDrift);
});
