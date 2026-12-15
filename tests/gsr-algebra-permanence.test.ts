import assert from 'node:assert/strict';
import test from 'node:test';
import { gridPermanence, maxMissingReturns } from '../src/sic/algebra/grid-permanence.ts';
import { tracker } from '../docs/diagnostics/gsr-algebra/06/transfer.mjs';

const scene=(...points:number[][])=>{
  const frame=Array.from({length:24},()=>Array<number>(24).fill(4));
  for(const [x,y,c] of points)frame[y!]![x!]=c??7;
  return {frame,level:1,levelsCompleted:0,state:'NOT_FINISHED'};
};
const ticket=(n:number,actionRef='ACTION4',epoch=1)=>({id:'t'+n,actionRef,
  observationRef:'session:epoch:'+epoch+':revision:'+n});

test('a short absence has no fabricated position or training example and keeps the earlier motion',()=>{
  const reader=tracker(gridPermanence());
  const at=(x:number)=>scene([x,9]);
  reader.prepare(ticket(1),at(1)).end(at(2));
  reader.prepare(ticket(2),at(2)).end(at(3));
  const first=reader.prepare(ticket(3),at(3));
  assert.deepEqual(first.issued.predicted,{x:4,y:9});
  assert.equal(first.end(scene()).status,'unreadable');
  for(let n=4;n<=5;n++){
    const step=reader.prepare(ticket(n),scene());
    assert.equal(step.issued.predicted,undefined);
    const ret=step.end(n===4?scene():at(12));
    assert.equal(ret.actual,undefined);
    assert.equal(ret.link,n===5?'resumed':undefined);
  }
  const next=reader.prepare(ticket(6),at(12));
  assert.equal(next.issued.lookups,2);
  assert.deepEqual(next.issued.predicted,{x:13,y:9});
  next.end(at(13));
  assert.equal(reader.prepare(ticket(7,'ACTION4',2),at(13)).issued.lookups,0);
});

test('expire on a long absence, a competing twin, a reset or an unrelated frame',()=>{
  for(const cause of ['timeout','twins','reset','unlinked']){
    const detector=gridPermanence(), first=scene([2,3]).frame;
    const [id]=detector.locate(first).keys();
    detector.locate(scene().frame);
    if(cause==='timeout')for(let i=0;i<maxMissingReturns;i++)detector.locate(scene().frame);
    if(cause==='twins')detector.locate(scene([2,3],[8,6]).frame);
    if(cause==='reset')detector.reset();
    if(cause==='unlinked')detector.begin(scene([3,2]).frame);
    assert.ok(!detector.locate(first).has(id!),cause);
  }
});

test('rebind a unique rotation, rescaling or recolouring anchored at a stable centre',()=>{
  const horizontal=scene([5,6],[6,6],[7,6]).frame;
  const vertical=scene([6,5],[6,6],[6,7]).frame;
  const square=(r:number,c:number)=>scene(...Array.from({length:(2*r+1)**2},(_,i)=>
    [6-r+i%(2*r+1),6-r+Math.floor(i/(2*r+1)),c])).frame;
  for(const [a,b] of [[horizontal,vertical],[square(1,7),square(2,7)],[square(1,7),square(1,3)]]) {
    for(const gap of [0,maxMissingReturns]){
      const detector=gridPermanence();
      const [id]=detector.locate(a!).keys();
      for(let i=0;i<gap;i++)assert.ok(!detector.locate(scene().frame).has(id!));
      assert.ok(detector.locate(b!).has(id!));
      assert.equal(detector.link(id!),'transformed');
    }
  }
  const detector=gridPermanence();
  const [id]=detector.locate(horizontal).keys();
  assert.ok(!detector.locate(scene([14,5],[14,6],[14,7]).frame).has(id!));
});

test('a discontinuity remains scored and does not contaminate ordinary movement',()=>{
  const reader=tracker(gridPermanence());
  const at=(x:number)=>scene([x,9]);
  function run(n:number,x:number,to:number,action?:string){
    const turn=reader.prepare(ticket(n,action),at(x));
    return {issued:turn.issued,returned:turn.end(at(to))};
  }
  run(1,1,2);run(2,2,3);
  const jump=run(3,3,15);
  assert.equal(jump.returned.jump,true);
  assert.equal(jump.returned.status,'contradicted');
  assert.deepEqual(run(4,15,16).issued.predicted,{x:16,y:9});
  assert.equal(run(5,16,3,'ACTION5').returned.jump,true);
  assert.equal(run(6,3,15).issued.predicted,undefined);
  run(7,15,3,'ACTION5');
  const repeated=run(8,3,15);
  assert.deepEqual(repeated.issued.predicted,{x:15,y:9});
  assert.equal(repeated.returned.status,'confirmed');
});
