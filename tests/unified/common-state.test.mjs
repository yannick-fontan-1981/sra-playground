import test from 'node:test';
import assert from 'node:assert/strict';
import {categories,functions,knowledge,occupancy} from '../../src/gsa/knowledge/common/knowledge.mjs';
import {passiveModel} from '../../src/gsa/knowledge/common/observer.mjs';
import {passiveReceipt} from '../../scripts/unified/passive-common.mjs';
import {PublicLearner} from '../../src/gsa/factors/public-learner.mjs';
import {tap} from '../../scripts/unified/watch-intact.mjs';

const view=(remaining=9,pixel=4)=>({menu:[6,5],frame:[[pixel,5],[0,1]],remaining});
const touch={d:6,p:[0,0]},signal={d:5};
const compare=r=>r.items.map(x=>x.id);
const signalFact={subject:'site',relation:'belongs',domain:[1,2]};
function build(order=['u','v']){
  const k=knowledge();
  for(const id of order)k.put('assertion',id,signalFact,{status:'observed',sources:['pixel/0/0']});
  k.put('assertion','links',signalFact,{premises:order});
  return k;
}
test('the eleven kinds have a category and a function independent from the producer',()=>{
  assert.equal(Object.keys(categories).length,11);assert.equal(new Set(Object.values(categories)).size,4);
  assert.equal(functions.length,3);
  assert.throws(()=>knowledge({game:'hidden'}));
  const k=build();
  assert.throws(()=>k.put('assertion','a',{...signalFact,priority:1},{sources:['x']}));
  assert.throws(()=>k.put('assertion','a',signalFact,{premises:['no']}));
  assert.throws(()=>k.put('assertion','a',signalFact,{until:-1,sources:['x']}));
  assert.throws(()=>k.put('assertion','a',{...signalFact,domain:[NaN]},{sources:['x']}));
  assert.throws(()=>k.put('assertion','a',signalFact,{sources:['x'],vote:1}));
  assert.throws(()=>k.put('hypothesis','h',{},{}));
});
test('duplicate support is not a second measurement, arrival order is irrelevant',()=>{
  const k=build();
  k.put('assertion','links',signalFact,{premises:['v','u','v']});
  assert.deepEqual(k.snapshot(),build(['v','u']).snapshot());
  assert.deepEqual(k.get('links').basis,['pixel/0/0']);
  assert.throws(()=>k.put('assertion','links',{...signalFact,domain:[]},{premises:['u']}));
  assert.deepEqual(JSON.parse(JSON.stringify(k.snapshot())),k.snapshot());
  assert.throws(()=>k.current('links').value.domain.push('late'));
});
test('withdrawal expires only dependents, expiry alone proves nothing and simulation is isolated',()=>{
  const k=build();
  k.put('assertion','contact',signalFact,{premises:['links'],until:1});
  const branch=k.fork();
  assert.throws(()=>branch.put('assertion','actual',signalFact,{sources:['x'],status:'observed'}));
  assert.deepEqual(branch.retract('u','changed'),['contact','links','u']);
  assert.equal(branch.get('u').status,'contradicted');
  assert.equal(branch.get('links').status,'expired');
  assert.deepEqual(compare(branch.snapshot()),['v']);
  assert(k.current('u'));assert(k.current('contact'));
  assert.deepEqual(k.advance(),[]);
  assert.deepEqual(k.advance(),['contact']);
  assert(k.current('links'));
  assert.throws(()=>k.put('assertion','stale',signalFact,{premises:['contact']}));
});
test('compatible co-located roles consume one physical unit, incompatible or remote roles do not',()=>{
  const t={holder:'x',site:[1,2],role:'support',from:0,until:2};
  const probe={...t,from:2,until:4,role:'sensor'};
  assert(occupancy([t,probe],{x:1}).valid);
  assert.equal(occupancy([t,{...probe,site:[1,1]}],{x:1}).reason,'capacity');
  assert.equal(occupancy([t,{...probe,excludes:['support']}],{x:2}).reason,'incompatible-roles');
  assert(occupancy([t,{...probe,from:3,site:[1,1]}],{x:1}).valid);
});
test('frozen comparison precedes public response and another reader owns the gesture',()=>{
  const s=passiveModel(),c=new PublicLearner(s);
  let v=view();
  assert.equal(c.consider(v),undefined);
  const before=s.read();
  s.consider(v);
  assert.strictEqual(s.read(),before);
  assert.throws(()=>s.consider({...v,choice:touch}));
  assert.throws(()=>s.consider(view(8)));
  assert.throws(()=>s.commit({command:touch,preference:'test'}));
  assert.throws(()=>s.commit({command:{d:6,p:[3,4]}}));
  assert.equal(c.commit(touch).forecast,null);
  assert.throws(()=>s.commit({command:signal}));
  assert.throws(()=>s.boundary({host:'reset'}));
  assert.equal(c.receive({...v,credit:false}).comparison,'unpredicted');
  assert.throws(()=>s.consider(v));
  c.consider(view(8));
  assert.equal(s.read().branches,1);
  const repeated=s.read();
  s.consider(view(8));
  assert.strictEqual(s.read(),repeated);
  assert.equal(c.commit(touch).forecast,'unchanged');
  const changed=c.receive({...view(7,1),credit:false});
  assert.equal(changed.comparison,'contradicted');
  assert.deepEqual(changed.revision,['candidate/0','response/0']);
  assert.equal(repeated.items.find(t=>t.kind==='hypothesis').status,'assumed');
  assert.equal(s.read().items.find(t=>t.kind==='hypothesis').status,'contradicted');
  assert.throws(()=>s.consider(view(7)));
  c.consider(view(7,1));c.commit(signal);c.receive({...view(6),credit:false});
  c.consider(view(6));
  const q=c.commit(touch);
  assert.equal(q.forecast,null);
  assert.deepEqual(q.alternatives,['changed','unchanged']);
  assert.equal(c.receive({...view(5),credit:false}).comparison,'compatible');
});
test('no posterior pixels on credit, no accidental credit for a silent act or refund',()=>{
  const r=passiveModel(),{frame,menu}=view(),v={frame,menu};
  const step=(n,c)=>{r.consider(view(n));r.commit({command:touch});return r.receive(c)};
  step(9,{credit:false,...v});
  r.consider(view(8));r.boundary({host:'undo'});
  assert.throws(()=>r.consider(view(8)));
  r.consider(view(7));assert.equal(r.read().branches,0);
  assert.equal(r.read().tests,1);
  r.boundary({host:'reset'});
  assert.throws(()=>r.consider(view(7)));
  assert.equal(step(6,{credit:false}).comparison,'unmeasured');
  step(5,{credit:false,...v});
  r.consider(view(4));r.commit({command:touch});
  assert.throws(()=>r.receive({...v,credit:true}));
  assert.equal(r.receive({credit:true}).comparison,'unmeasured');
  assert.equal(r.read().items.find(t=>t.value.phase==='after').value.image,null);
  assert.throws(()=>r.consider(view()));
  r.boundary();r.consider(view());assert.equal(r.read().tests,0);
});
test('an identical public stream recreates all three seals, with a separate forgetting control',()=>{
  const run=forget=>{
    const t=passiveReceipt({forget}),c=new PublicLearner(t.learner);
    for(let i=0;i<4;i++){
      c.consider(view(8-i));c.commit(i%2?signal:touch);
      c.receive({...view(),credit:i===3});
    }
    return t.report();
  };
  const a=run(false);
  assert.deepEqual(a.data,run(false).data);
  assert.notEqual(a.data.forecasts,run(true).data.forecasts);
  assert.equal(a.events[2].comparison,'matched');
  assert.equal(a.events[3].comparison,'unmeasured');
});
test('the live tap freezes before release and cannot modify the board, menu or command',async()=>{
  const s=[],v={state:'NOT_FINISHED',level:1,levelsCompleted:0,frame:[[0]],availableActionIds:[5]};
  const sink={consider({frame,menu}){frame[0][0]=9;menu[0]=1;s.push('before')},
    commit({command}){command.d=7;s.push('commit')},receive(q){assert.deepEqual(q,{credit:true});s.push('reply')},
    boundary(){s.push('closed')}};
  const t=tap({async send(q){
    s.push(q.type);
    return q.type==='load'?v:{...v,state:'WIN',levelsCompleted:1};
  },close(){}},[4],sink);
  assert.strictEqual(await t.send({type:'load'}),v);
  assert.equal(v.frame[0][0],0);assert.equal(v.availableActionIds[0],5);
  const msg={type:'action',actionId:5};
  await t.send(msg);t.close();
  assert.equal(msg.actionId,5);
  assert.deepEqual(s,['load','before','commit','action','reply','closed']);
});
