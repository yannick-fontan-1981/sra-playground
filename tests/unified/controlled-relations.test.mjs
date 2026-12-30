import test from 'node:test';
import assert from 'node:assert/strict';
import {controlledRelations,guardedRelations} from '../../src/gsa/factors/controlled-relations.mjs';
import {bindUses} from '../../src/gsa/factors/variable-participants.mjs';
import {conditioned} from '../../src/gsa/factors/observed-channels.mjs';
import {asCompletion} from '../../src/gsa/factors/completion-binding.mjs';

function network(n=3,offset=0){
  const members=Array.from({length:n},(_,i)=>({id:'box'+i,value:'v'+i}));
  const witnesses=[{input:'dispatch',from:'list',to:members[0].id}];
  const cycle={ids:['list'],input:'next',states:members.map(t=>[t.value]),period:n,transient:0,index:offset};
  const processes=[cycle],terms=[...members,{id:'list',value:members[offset].value}];
  const base={start:'home',sites:[...terms.map(t=>({id:t.id})),{id:'home'}],
    transitions:[{from:'home',to:'list',input:'enter'}],facts:[],inputs:[{input:'dispatch',flip:['lamp']}]};
  const flags=new Map();
  const measured=conditioned(base,processes,()=>true,undefined,flags);
  const hypothesis=controlledRelations({terms,witnesses,processes});
  const world=guardedRelations(measured,hypothesis.edges,flags);
  return {members,witnesses,terms,cycle,processes,measured,flags,hypothesis,world};
}

test('a competing target, another mutable carrier and lack of prior evidence do not authorize a new assignment',()=>{
  const t=network();
  assert.deepEqual(controlledRelations({...t,witnesses:[]}).edges,[]);
  const clash={...t,terms:[...t.terms,{id:'also',value:'v1'}]};
  const q=controlledRelations(clash);
  assert.equal(q.unresolved[0].count,2);
  assert.deepEqual(q.edges.map(e=>e.to),['box0','box2']);
  const other={...t,processes:[t.cycle,{...t.cycle,ids:['box0']}]};
  assert.deepEqual(controlledRelations(other).edges,[]);
  assert.deepEqual(controlledRelations({...t,limit:1}),{cut:true,edges:[],unresolved:[]});
  assert(!guardedRelations(t.measured,[...t.hypothesis.edges,t.hypothesis.edges[0]],t.flags));
  const repeated={...t.world,goal:{at:'box0'},transitions:[...t.world.transitions,t.world.transitions.at(-1)]};
  assert.throws(()=>asCompletion(repeated,{guarded:true}),/Overlapping/);
  assert.throws(()=>asCompletion(repeated),/deterministic/);
});
test('reassignment keeps the old consequence, requires orientation evidence and prices all preparation',()=>{
  const t=network(4),{world,processes,hypothesis}=t;
  assert(!hypothesis.edges.some(t=>t.to==='list'));
  for(let i=0;i<4;i++){
    const problem={...world,goal:{at:'box'+i,need:['lamp']}};
    const p=asCompletion(problem,{guarded:true,directed:true});
    assert.deepEqual(p.steps,[...Array(i).fill('next'),'enter','dispatch']);
    assert.equal(bindUses(p,world.start,processes,hypothesis.edges).uses[0].relation.changed,i!==0);
    assert.equal(asCompletion(problem,{guarded:true,horizon:i+1}).status,'bounded');
    const back={...problem,start:'box'+i,goal:{at:'list'}};
    assert.equal(asCompletion(back,{guarded:true,directed:true}).status,'impossible');
  }
  const reverse=controlledRelations({...t,witnesses:[...t.witnesses,{input:'dispatch',from:'box0',to:'list'}]});
  const option=guardedRelations(t.measured,reverse.edges,t.flags);
  assert.deepEqual(asCompletion({...option,start:'box2',goal:{at:'list'}},{guarded:true}).steps,['next','next','dispatch']);
});
test('regressing the union of possible endpoints preserves the best admissible schedule',()=>{
  for(let n=2;n<=8;n++)for(let start=0;start<n;start++){
    const {world}=network(n,start);
    for(let i=0;i<n;i++){
      const p={...world,goal:{at:'box'+i}};
      const blind=asCompletion(p,{guarded:true}),guided=asCompletion(p,{guarded:true,directed:true});
      assert.equal(blind.steps.length,(n+i-start)%n+2);
      assert.equal(blind.steps.length,guided.steps.length);
      assert(guided.expanded<=blind.expanded);
    }
  }
});
