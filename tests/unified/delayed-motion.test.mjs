import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {opportunities,validate} from '../../scripts/unified/omit-preparation.mjs';
import {alternatives,Continuity,inspectCase,summarize} from '../../scripts/unified/delayed-motion.mjs';
import {digest} from '../../scripts/unified/harness.mjs';

const view=(x,blocked=true,extra=[])=>{
  const a=Array.from({length:8},()=>Array(12).fill(0));
  if(blocked)a[3][6]=2;
  if(x!=null)a[3][x]=1;
  for(const [i,j,c]of extra)a[j][i]=c;
  return a;
};
const picture=(...args)=>scan(view(...args));
test('the control omits exactly the preparation and keeps the whole remaining public programme',()=>{
  const steps=[6,4,4,5,4,1].map((action,i)=>({action,level:i===5?2:1}));
  const q=[{a:6,i:0,menu:[3,4]}];
  assert.deepEqual(opportunities(steps,q).get(0),{first:0,last:4,at:0,end:2,sequence:[1,2,3,4],recovery:false,added:false});
  assert.equal(opportunities(steps,[{a:6,i:0,menu:[1]}]).size,0);
  steps[4].action='undo';
  assert(opportunities(steps,q).get(0).recovery);
});
test('the earlier intervention must match frame, animation and state',()=>{
  const observation={frame:view(3),state:'NOT_FINISHED'};
  const task={sequence:[1],at:0,end:1};
  const a={...task,i:-1,history:[{k:1,before:'start',after:digest(observation),observation,film:'x',credit:false}],won:false};
  const index=new Map([['0/4',a.history[0]],['1/4',{after:'q'}]]);
  const row={opening:'start',steps:[{action:6},{action:4,after:'q'}]};
  validate(a,row,task,index);
  observation.frame[0][1]=3;assert.throws(()=>validate(a,row,task,index));
});
test('no change at any direction right now is compatible with a later conditional effect',()=>{
  const first=picture(3),second=picture(3,false);
  const z=new Continuity(first,second);
  const options=[[picture(2),picture(2,false)],[picture(4),picture(4,false)]];
  assert.equal(alternatives(first.label([3,3]),options),'same');
  for(let n=3;n<=5;n++)z.update(picture(n),picture(n,false),picture(Math.min(n+1,5)),picture(n+1,false),4);
  const [r]=z.distinct;
  assert.equal(r.j,3);assert.equal(r.change,'enabled');
  assert.equal(r.earlier,2);assert(r.extension&&r.aligned);
  assert(!r.now.swept&&!r.then.swept);
});
test('lost continuity, a second visible copy or a credit supplies no later permission',()=>{
  const x=picture(3);
  for(const corrupt of [picture(null),picture(3,true,[[4,5,1]])]){
    const z=new Continuity(x,x);
    z.update(x,x,corrupt,x,4);z.update(corrupt,x,x,picture(4),4);
    assert.equal(z.distinct.length,0);
    assert.equal(alternatives(x.label([3,3]),[[corrupt,x]]),'unknown');
  }
  const t={at:0,end:1,reason:'complete',won:false,level:1,sequence:[1],history:[{k:1,observation:{state:'NOT_FINISHED',levelsCompleted:0,frame:view(3)}}]};
  const r=inspectCase(t,[{},{credit:true}],()=>x,()=>[]);
  assert.equal(r.first,null);assert.equal(r.limit,'outcome');
  assert.equal(summarize([{code:'sample',items:[r]}]).absent.lost,1);
});
