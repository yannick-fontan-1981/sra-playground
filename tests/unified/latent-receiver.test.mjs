import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {segment} from '../../scripts/unified/role-impasses.mjs';
import {RoleDynamics} from '../../src/gsa/factors/role-dynamics.mjs';
import {identify,indexWorld} from '../../src/gsa/factors/processes.mjs';
import {anticipateReceivers,classifyReceiver,receiverBudget} from '../../src/gsa/factors/latent-receiver.mjs';

function line(linked=false){
  const count=10;
  const gates=linked?[{i:8,key:7,open:false}]:[];
  return indexWorld({base:{turn:0,agents:[0],crates:[3,6],threats:[],mirrors:[],bridges:[]},
    w:count,h:1,tones:[2],count,sites:[9],water:Array(count).fill(0),wall:Array(count).fill(0),
    conditions:[{plates:[1],hue:7,linked:gates.slice()},{plates:[4],hue:5,linked:[]}],
    gates,reflectors:[],step:[0,0,0,-1,1].map((d,i)=>
      Array.from({length:count},(_,j)=>i<3||j+d<0||j+d>=count?-1:j+d))});
}
function setup(linked=false){
  const model=new RoleDynamics(line(linked));
  model.live[0]=model.live[0].slice(0,1);
  return {model,q:model.forecast(model.state,4)};
}
const reply=(...crates)=>({state:{...line().base,agents:[1],crates}});

test('An occupied receiver can create a second question before any new image',()=>{
  const {model,q}=setup(),before=structuredClone(model.g);
  const p=anticipateReceivers(model,q);
  assert.equal(p.nominal,1);
  assert.equal(p.distinct,7);
  assert.equal(classifyReceiver(p,reply(4,6)).shortest,1);
  const x=classifyReceiver(p,reply(4,7));
  assert.equal(x.matching,1);
  assert.equal(x.shortest,2);
  assert.deepEqual(x.bindings[0].map(k=>[k.source,k.place,k.dir]),[[0,3,4],[1,6,4]]);
  assert.equal(classifyReceiver(anticipateReceivers(model,q,{depth:1}),reply(4,7)).matching,0);
  assert.equal(classifyReceiver(p,reply(2,7)).matching,0);
  assert.equal(classifyReceiver(p,undefined),undefined);
  assert.deepEqual(model.g,before);
  assert.equal(identify(model.state),q.source);
  assert.deepEqual(q.projections[0].state.crates,[3,6]);
  assert.equal(model.version,0);
});
test('One visible receiver need not exhaust a condition. The graph is isolated.',()=>{
  const {model,q}=setup(true),before=structuredClone(model.g);
  const p=anticipateReceivers(model,q);
  assert.equal(classifyReceiver(p,reply(4,7)).bindings[0][0].known,1);
  assert.equal(anticipateReceivers(model,q,{unlinkedOnly:true}).attempted,0);
  assert.equal(anticipateReceivers(model,model.forecast(model.state,3)).attempted,0);
  assert.deepEqual(model.g,before);
  assert.strictEqual(model.g.gates[0].condition,model.g.conditions[0]);
  assert.strictEqual(model.g.gates[0],model.g.barrier[8]);
});
test('An untested extension cannot support a decision or cross a stale reference',()=>{
  const {model,q}=setup();
  for(const trials of [0,1,3]){
    const p=anticipateReceivers(model,q,{trials});
    assert.equal(p.attempted,trials);assert.equal(p.limited,true);
    assert.equal(classifyReceiver(p,reply(4,7)).matching,0);
  }
  for(const budget of [{trials:-1},{depth:3},{trials:receiverBudget.trials+1},{depth:0.5}])
    assert.throws(()=>anticipateReceivers(model,q,budget),/budget/);
  assert.throws(()=>anticipateReceivers(model,{...q,source:'other'}),/Stale/);
  model.version++;
  assert.throws(()=>anticipateReceivers(model,q),/Stale/);
});
test('Fixed examples start just after the prior completion and end at the next credit',()=>{
  const examples=[{credit:true},{},{credit:true},{}];
  assert.deepEqual(segment(examples,1),examples.slice(1,3));
  assert.throws(()=>segment(examples,2));
});
test('The additional forecasts leave the fixed public experiment unchanged',()=>{
  const a=read('docs/unified/evidence/U613a-boundary.json.gz');
  const b=read('docs/unified/evidence/U613b-boundary.json.gz');
  const entries=b.records.flatMap(t=>t.trace);
  const choices=entries.filter(t=>t.extended);
  const hits=choices.filter(t=>!t.match&&t.extended.reply?.matching);
  assert.equal(b.records.filter(t=>t.status==='unrepresented').length,1);
  assert.equal(entries.length,469);
  assert.equal(entries.filter(t=>!t.match).length,12);
  assert.equal(entries.filter(t=>t.credit&&t.guaranteed).length,9);
  assert.equal(choices.length,29);
  assert.equal(choices.reduce((s,t)=>s+t.extended.attempted,0),705);
  assert.equal(choices.filter(t=>t.extended.limited).length,2);
  assert.equal(hits.length,7);
  assert.equal(hits.filter(t=>t.extended.reply.shortest===2).length,1);
  assert.equal(hits.filter(t=>t.extended.reply.bindings.some(xs=>xs.some(x=>x.known))).length,2);
  assert.equal(Math.max(...choices.map(t=>t.extended.distinct)),67);
  for(const t of choices)delete t.extended;
  assert.deepEqual(b,a);
});
