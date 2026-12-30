import test from 'node:test';
import assert from 'node:assert/strict';
import {permissions,investigate} from '../../src/gsa/factors/precondition-search.mjs';
import {seek,simulate} from '../../src/gsa/factors/symbolic-world.mjs';

test('two unrelated processes compete for a shared permission',()=>{
  const m=permissions({sites:[{id:'draft'},{id:'proof',need:['locked']},{id:'release',avoid:['locked']}],
    start:'draft',goal:{at:'release',need:['signed']},inputs:[{input:'lock',flip:['locked']}],
    transitions:[
      {input:'check',from:'draft',to:'proof'},
      {input:'review',from:'proof',to:'draft',add:['signed']},
      {input:'send',from:'draft',to:'release',need:['signed']}
    ]});
  const r=investigate(m);
  assert.deepEqual(r.steps,['lock','check','review','lock','send']);
  assert.equal(investigate(m,{without:new Set(['lock'])}).status,'impossible');
  assert.equal(investigate(m,{horizon:4}).status,'bounded');
  assert.equal(investigate(m,{limit:1}).status,'bounded');
  assert.equal(seek([m.world]).path.length,5);
});
test('a command must preserve the support underneath the subject',()=>{
  const m=permissions({sites:[{id:0},{id:1,need:['p']},{id:2,avoid:['p']}],
    start:0,facts:['p'],goal:{at:2},inputs:[{input:'change',flip:['p']}],
    transitions:[{input:'step',from:0,to:1},{input:'step',from:1,to:2}]});
  assert.equal(investigate(m).status,'impossible');
  assert.equal(seek([m.world]).status,'impossible');
  const forward=[...m.commands].find(([,v])=>v==='step')[0];
  const flip=[...m.commands].find(([,v])=>v==='change')[0];
  assert(simulate(m.world,[forward,flip]).state.has(m.labels.get('p')));
});
test('simultaneous effects can admit a transition even though its destination was closed',()=>{
  const settings={start:'w',goal:{at:'v'},sites:[{id:'w'},{id:'v',need:['armed'],avoid:['empty']}],
    facts:['empty'],transitions:[{from:'w',input:'turn',to:'v',add:['armed'],flip:['empty']}]};
  assert.deepEqual(investigate(permissions(settings)).steps,['turn']);
  assert.throws(()=>permissions({...settings,inputs:[{input:'bad',add:['armed'],drop:['armed']}]}),/assignments/);
  assert.throws(()=>permissions({...settings,start:'v'}),/starting/);
});
test('a consumable resource can be acquired, spent and replenished, without moving',()=>{
  const m=permissions({sites:[{id:0}],start:0,goal:{need:['packed','paid']},hidden:['credit'],
    inputs:[{input:'earn',avoid:['credit'],add:['credit']},
      {input:'pack',need:['credit'],drop:['credit'],add:['packed']},
      {input:'pay',need:['credit','packed'],drop:['credit'],add:['paid']}]});
  const r=investigate(m);
  assert.deepEqual(r.steps,['earn','pack','earn','pay']);
  assert(!r.trace.some(t=>t.visible.includes(m.labels.get('credit'))));
});
test('the indexed planner agrees with the original interpreter across every assignment of three local predicates',()=>{
  // Each destination can require or forbid a condition, or ignore it.
  let cases=0,success=0,failed=0;
  for(let mode=0;mode<27;mode++)for(let value=0;value<8;value++){
    const facts=[0,1,2].filter(i=>value>>i&1);
    const sites=[{id:0}];
    for(let i=0;i<3;i++){
      const role=Math.floor(mode/3**i)%3;
      sites.push({id:i+1,need:role===1?[i]:[],avoid:role===2?[i]:[]});
    }
    const model=permissions({sites,facts,start:0,goal:{at:3},inputs:[
      {input:'alpha',flip:[0,1]},{input:'beta',flip:[1,2]}],
      transitions:[0,1,2].map(i=>({input:'go',from:i,to:i+1}))});
    const a=investigate(model),b=seek([model.world]);
    assert.equal(a.status,b.status);
    assert.equal(a.steps?.length,b.path?.length);
    if(a.status==='found')success++;else failed++;
    cases++;
  }
  assert.equal(cases,216);assert(success>0&&failed>0);
});
test('duplicate destinations cannot silently create two copies of a subject',()=>{
  const m=permissions({sites:[{id:0},{id:1},{id:2}],start:0,goal:{at:2},transitions:[
    {from:0,to:1,input:'move'},{from:0,to:2,input:'move'}]});
  assert.throws(()=>investigate(m),/Ambiguous/);
});
