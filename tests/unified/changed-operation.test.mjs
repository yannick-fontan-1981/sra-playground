import {test} from 'node:test';
import assert from 'node:assert/strict';
import {changedOperation,contrastsAcross} from '../../src/gsa/factors/changed-operation.mjs';
import {options,trajectory,forecastScore} from '../../scripts/unified/operation-control.mjs';
import {eventId} from '../../scripts/unified/sample-motion-contrasts.mjs';

const row=(...a)=>[a];
const x=row(0,0,0),y=row(2,0,0);
test('a different input that persists under a command is not a changed operation',()=>{
  const flat=changedOperation(x,y,x,y);
  assert.equal(flat.input,1);assert.equal(flat.changed,0);
  assert.equal(changedOperation(x,y,row(0,1,0),row(2,1,0)).changed,0);
  assert.equal(changedOperation(x,y,row(0),y),undefined);
});
test('a new effect outside the preparation can be selective even for a missing or repainted participant',()=>{
  const a=changedOperation(x,y,row(0,1,0),row(2,0,1));
  const b=changedOperation(x,y,row(0,1,0),row(2,1,0));
  assert.equal(a.gained,1);assert.equal(a.lost,1);
  assert.equal(a.outside,2);assert.equal(a.materials,0);
  assert.equal(contrastsAcross([a])[0].varying,0);
  assert.equal(contrastsAcross([a,a])[0].varying,0);
  assert.equal(contrastsAcross([a,b])[0].remoteSelective,2);
  assert.equal(contrastsAcross([a,b])[1].remoteSelective,0);
  assert.throws(()=>contrastsAcross([a,undefined]));
});
test('an added operation, a removed one and a change in content remain distinguishable',()=>{
  const a=changedOperation(x,y,x,row(1,1,0));
  const b=changedOperation(y,x,row(1,1,0),x);
  assert.equal(a.activity,1);assert.equal(a.gained,b.lost);assert.equal(a.lost,b.gained);
  assert.equal(a.outside,b.outside);
  const c=changedOperation(x,y,row(1,0,0),row(1,0,0));
  assert.equal(c.changed,1);assert.equal(c.erased,1);assert.equal(c.both,1);
  assert.equal(c.activity,0);assert.equal(c.outside,0);
  const d=changedOperation(x,y,row(0,1,0),row(2,2,0));
  const e=changedOperation(x,y,row(0,1,0),row(2,3,0));
  const v=contrastsAcross([d,e]);
  assert.equal(v[0].remote,1);assert.equal(v[0].remoteSelective,0);assert(v[0].distinct>0);
});
test('a credit during the comparison is an outcome, not new movement in the next room',()=>{
  const t={level:1,at:0,end:1,history:[{k:1,observation:{levelsCompleted:1}}]};
  const e=[{view:x,menu:[3,4]},{view:y,action:3,menu:[3,4]}];
  const data=new Map();
  for(const i of [0,1])for(const d of [3,4])data.set(eventId(i,d),
    {levelsCompleted:i===0&&d===3?1:0,frame:x,state:'NOT_FINISHED'});
  const a=options(e,data,0,1);
  assert.equal(a[0].outcome,'changed');
  assert.equal(a[1].alternatives,0);
  assert.equal(trajectory(e,t,a).reason,'different outcome');
  assert.deepEqual(trajectory(e,t,a).times,{});
});
test('a revealed direction is a label only for evaluating the earlier ranking',()=>{
  const q={options:[{d:3,sum:2,best:1},{d:4,sum:1,best:1}]};
  const responses=[{d:3,remoteSelective:0},{d:4,remoteSelective:2}];
  assert.deepEqual(forecastScore(q,responses,'remoteSelective'),{cases:true,random:.5,sum:0,best:.5});
});
