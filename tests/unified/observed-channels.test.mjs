import test from 'node:test';
import assert from 'node:assert/strict';
import {inferOrbit,conditioned,EvidenceSeries,agrees,successor} from '../../src/gsa/factors/observed-channels.mjs';
import {asCompletion} from '../../src/gsa/factors/completion-binding.mjs';
import {investigate,permissions} from '../../src/gsa/factors/precondition-search.mjs';
import {orderedUses} from '../../src/gsa/factors/temporal-uses.mjs';

function periodic(input,values){
  const id='approval '+input;
  const read=i=>new Map([[id,values[i%values.length]],['permanent',1]]);
  const s=new EvidenceSeries(input,read(0));
  for(let i=1;i<=values.length+1;i++){
    const status=s.append(read(i));
    if(status.channel)return status.channel;
    assert.equal(status.status,'open');
  }
  assert.fail('A complete sample was expected');
}
test('a return via a different predecessor is not necessarily a return to the same state',()=>{
  const c=periodic('phase',[1,2,3,4,3,2]);
  assert.equal(c.period,6);assert.equal(c.overlap,2);assert.equal(c.index,1);
  assert.equal(successor(c,5),0);
  assert.equal(c.states[successor(c,1)][0],3);
  assert.equal(c.states[successor(c,5)][0],1);
  assert.equal(agrees(c,new Map()),null);
  assert.equal(agrees(c,new Map([[c.ids[0],2]])),true);
  assert.equal(agrees(c,new Map([[c.ids[0],4]])),false);
  const t=inferOrbit([[9],[3],[5],[3],[5]]);
  assert.equal(t.transient,1);assert.equal(t.period,2);
  assert(!inferOrbit([[9],[3],[5],[3],[5],[8]]));
  assert(!inferOrbit([[0],[0],[0],[0]]));
});
test('a constant, an occluded change and a second writer cannot prove independent processes',()=>{
  const a=periodic('one',[0,1]),b={...a,input:'two'};
  const q={sites:[{id:a.ids[0]}]};
  assert(!conditioned(q,[a,b],x=>x>0));
  const s=new EvidenceSeries('input',new Map([['a',1],['b',0]]));
  assert.equal(s.append(new Map([['a',1]])).status,'stationary');
  assert.equal(s.append(new Map([['a',0],['b',0]])).status,'open');
  assert.equal(s.append(new Map([['b',1]])).status,'unreadable');
});
test('independently learned permissions compose, including a ban on acting at a closed stage',()=>{
  for(let p=2;p<=6;p++)for(let q=2;q<=6;q++)for(let i=0;i<p;i++)for(let j=0;j<q;j++){
    const list=n=>Array.from({length:n},(_,k)=>k);
    const a=periodic('first',list(p)),b=periodic('second',list(q));
    a.index=i;b.index=j;
    const [x,y]=[a.ids[0],b.ids[0]];
    const problem={sites:[{id:'start'},{id:x},{id:y},{id:'accept'}],
      start:'start',goal:{at:'accept'},transitions:[
        {from:'start',input:'file',to:x},{from:x,input:'forward',to:y},{from:y,input:'deliver',to:'accept'}]};
    const world=conditioned(problem,[a,b],v=>v===0);
    const plan=asCompletion(world),forecast=investigate(permissions(world));
    const min=3+(p-i)%p+(q-j)%q;
    assert.equal(plan.status,'found');assert.equal(forecast.status,'found');
    assert.equal(plan.steps.length,min);assert.equal(forecast.steps.length,min);
    assert.notEqual(asCompletion(world,{horizon:min-1}).status,'found');
  }
});
test('a route can interleave a periodic permission, a displacement and a change of role',()=>{
  for(const rotate of [false,true])for(const scale of [1,3])for(const base of [1,11]){
    const pos=v=>rotate?[8,v*scale+5]:[v*scale+5,8],id=v=>pos(v).join(',');
    const make=(i,open,samples)=>({id:id(i),p:pos(i),open,samples});
    const solid=v=>[base+v,base+v];
    const items=new Map();
    for(let i=0;i<9;i++){
      const samples=i===2||i===6?[base+2,base+4]:[1,3,4,5].includes(i)?solid(0):solid(1);
      items.set(id(i),make(i,samples[0]===base+1,samples));
    }
    const channel=periodic('shift',[1,2,3]);
    channel.ids=[id(1)];channel.index=0;
    channel.states=[solid(0),solid(1),solid(4)].map(z=>[z.join('.')]);
    const field={items,start:id(0),target:id(8),stride:scale};
    const options={field,menu:rotate?[1,2,6]:[3,4,6],links:new Map(),blocked:new Set(),
      background:base,channels:[channel],dormant:[{input:'replace',signs:[base+2]}],
      barred:new Set(),remaining:12};
    const d=rotate?2:4;
    const result=orderedUses(options);
    assert.deepEqual(result.best.steps,['shift',d,d,'replace',d,d]);
    assert.equal(result.best.uses.length,1);
    assert.equal(result.best.arrivals[3],id(6));
    assert(!orderedUses({...options,dormant:[]}).best);
    assert(!orderedUses({...options,channels:[]}).best);
    assert(!orderedUses({...options,remaining:5}).best);
  }
});

import {permutationOnly} from '../../src/gsa/factors/temporal-uses.mjs';

test('the same attempted transition can be refused in one material condition yet admitted in another',()=>{
  for(const ring of [[3,4,5],[9,7],[3,4,3,5]]){
    const c=periodic('vary',ring);c.index=0;
    const gate=c.ids[0],problem={sites:[{id:'one'},{id:gate},{id:'two'}],start:'one',goal:{at:'two'},
      transitions:[{input:'send',from:'one',to:gate},{input:'send',from:gate,to:'two'}]};
    const allowed=()=>true,onlyHere=(v,e)=>e.from!=='one'||v!==ring[0];
    const current=conditioned(problem,[c],allowed,onlyHere);
    assert.deepEqual(asCompletion(current).steps,['vary','send','send']);
    assert.deepEqual(investigate(permissions(current)).steps,['vary','send','send']);
    assert.deepEqual(asCompletion(conditioned(problem,[c],allowed)).steps,['send','send']);
    assert.equal(asCompletion(conditioned(problem,[c],allowed,()=>false)).status,'impossible');
    assert.equal(problem.transitions[0].avoid,undefined);
  }
});
test('reordering is evidence for a change of arrangement with preserved contents',()=>{
  const read=x=>new Map([['key',x]]);
  assert(permutationOnly(read('12.2.11.2'),read('2.11.2.12')));
  assert(!permutationOnly(read('12.2.11.2'),read('2.11.12.12')));
  assert(!permutationOnly(read('12.2.11.2'),read('12.2.11.2')));
  assert(!permutationOnly(read('12.2.11.2'),new Map()));
});
