import assert from 'node:assert/strict';
import test from 'node:test';
import { ConnectedViews,inferLattice } from '../../src/gsa/connected-views.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { Review,refutationKey } from '../../src/gsa/review.ts';
import { session } from '../../src/gsa/live.mjs';
import { measureNativeObservation,publicFrameHash } from '../../src/logos-engine/v6-native-observer.ts';

function chamber(size=1,palette=[2,7,4,10,8,12,9],extra=false){
  const n=size+2,step=n+1;
  let revision=0;
  return async (x,y,side,flag=false)=>{
    const [wall,road,mover,end,first,inverse,noise]=palette;
    const frame=Array.from({length:6*step},()=>Array(7*step).fill(wall));
    for(const [i,j]of (side?[[1,1],[2,1],[3,1],[2,2]]:[[0,3],[1,3],[3,3],[4,3]]))
      for(let r=0;r<n;r++)frame[step*j+r].fill(road,step*i,step*i+n);
    for(const i of [1,3]){
      const a=step*i,b=step*2;
      for(let r=0;r<n;r++)frame[b+r].fill(r===0?(side?inverse:first):road,a,a+n);
    }
    const paint=(i,j,c)=>{
      for(let r=1;r<=size;r++)frame[step*j+r].fill(c,step*i+1,step*i+1+size);
    };
    paint(x,y,mover);
    if(!side)paint(3,3,end);
    if(extra){for(let r=0;r<n;r++)frame[step*3+r].fill(road,5*step,5*step+n);paint(5,3,11)}
    if(flag)frame.at(-1)[0]=noise;
    const o=await measureNativeObservation({frame_rows:frame,frame_hash:await publicFrameHash(frame),
      level:1,levels_completed:0,state:'NOT_FINISHED',available_action_refs:['ACTION1','ACTION2','ACTION3','ACTION4']},++revision,'isolated');
    return {o,rows:frame,left:30-revision};
  };
}
const options={local:true,reverse:true,similarity:true,episodes:true};
const atlas=(charts=options)=>new ConnectedViews({options:{charts},knowledge:new Knowledge(),scope:'scene/test'});
const feedback=(m,b,c,i,credit=false)=>m.observe({before:b,after:c,trial:{action:{action_ref:'ACTION'+i}},credit});

test('new chart at the same pitch, transfer by role and detour after a localized negative return',async()=>{
  for(const draw of [chamber(),chamber(3,[11,9,6,5,14,3,12])]){
    const start=await draw(1,3,0),other=await draw(1,2,1),wait=await draw(1,2,1,true);
    const m=atlas();
    const change=feedback(m,start,other,1);
    assert.equal(change.to,1);
    const run=session(),shortcut=m.propose(other,run);
    assert.deepEqual(run.receipt().calls,['D02','C05']);
    assert.equal(shortcut.cost,3);
    assert.equal(shortcut.command.action_ref,'ACTION4');
    assert.equal(shortcut.test(wait),false);
    assert(feedback(m,other,wait,4).stationary);
    const plan=m.propose(wait,session());
    assert.equal(plan.cost,5);
    const q=plan.induction.intent.inference;
    assert.equal(q.complete,true);
    assert.equal(q.route.at(-2).rule,'role');
    assert.equal(q.route[0].d,1);
    assert.equal(q.route.at(-1).at,q.goal);
    assert.equal(q.route.at(-1).zone,0);
    assert.equal(q.route.at(-1).d,2);
    const review=new Review();
    review.observe(other,wait,shortcut,false);
    assert(review.priority(shortcut)<0);
    assert.equal(review.priority(plan),0);
    assert.equal(refutationKey({rule:'x'}),'x');
    assert.equal(plan.test(await draw(1,1,1)),true);
    assert.equal(m.rooms.length,2);
    m.boundary();
    assert.equal(m.propose(wait,session()),undefined);
  }
});
test('an untried return via a counterpart is a hypothesis requiring the role and reversibility',async()=>{
  const draw=chamber(2);
  const a=await draw(1,3,0),b=await draw(1,2,1);
  for(const omit of ['similarity','reverse']){
    const m=atlas({...options,[omit]:false});
    feedback(m,a,b,1);
    const plan=m.propose(b,session());
    assert(!plan?.induction.intent.inference.complete);
  }
  assert.equal(inferLattice(a,b,2),undefined);
  const multiple=chamber(2,undefined,true);
  assert.equal(inferLattice(await multiple(1,3,0),await multiple(1,2,1),1),undefined);
});
