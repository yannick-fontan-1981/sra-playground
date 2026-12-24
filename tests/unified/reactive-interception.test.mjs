import test from 'node:test';
import assert from 'node:assert/strict';
import {nextPursuit,motionFamilies,margins,intercept,loadMotion,responses} from '../../src/gsa/pursuit-search.mjs';
function graph(){
  const m={leaps:new Set(),adj:[],dist:[],center:[],excluded:new Set(),gripOrder:[1,2,3,4],reaction:motionFamilies()[0]};
  const cells=[6,7,8,11,12,13,16,17,18];
  for(const p of cells){
    m.center[p]=[p%5,p/5|0];
    m.adj[p]=[p,p-5,p+5,p-1,p+1].map(q=>cells.includes(q)?q:-1);
    const d=m.dist[p]=[];
    for(const q of cells)d[q]=Math.abs(p%5-q%5)+Math.abs((p/5|0)-(q/5|0));
  }
  m.metric=m.dist;
  return m;
}
test('a lateral translation distinguishes a spatial coupling from pushing',()=>{
  const m=graph(),s={p:12,blocks:[7],prey:[{p:18,ink:4}],grip:-1};
  const held=nextPursuit(m,s,5);
  assert.equal(held.p,s.p);
  assert.equal(held.grip,7);
  assert.deepEqual(nextPursuit(m,held,3).blocks,[6]);
  assert.deepEqual(nextPursuit(m,s,3).blocks,[7]);
  assert.deepEqual(nextPursuit(m,nextPursuit(m,held,5),3).blocks,[7]);
  assert.equal(nextPursuit(m,s,5,1),undefined);
  assert.equal(nextPursuit(m,held,1),undefined);
});
test('a contact leaves the previous cell available only without a trailing block',()=>{
  const m=graph(),s={p:12,blocks:[17],prey:[{p:7,ink:20}],grip:-1};
  const move=loadMotion(m,s,1,1,m.gripOrder);
  assert.equal(responses(m,s,move,m.reaction).prey.length,0);
  m.leaps.add(20);
  assert.deepEqual(responses(m,s,move,m.reaction).prey,[{p:12,ink:20}]);
  assert.deepEqual(nextPursuit(m,{...s,grip:17},1).prey,[]);
  assert.equal(intercept(m,s,2,2,200).steps,undefined); // grip also advances the other actor
  assert.deepEqual(intercept(m,{...s,blocks:[6,8,17]},2,2,200).steps,[5,1]);
});
test('controlling different escape cells changes the same mover’s future',()=>{
  const m=graph(),s={p:17,prey:[{p:12,ink:9}],blocks:[],grip:-1};
  const t={...s,blocks:[7]};
  assert.deepEqual(margins(m,s)[0].choices,[7,13,11]);
  assert.deepEqual(margins(m,t)[0].choices,[13,11]);
  assert.equal(nextPursuit(m,s,4).prey[0].p,7);
  assert.equal(nextPursuit(m,t,4).prey[0].p,11);
});
test('the same reference projects every image of an action and preserves the host menu',async()=>{
  const {SharedFrame}=await import('../../src/gsa/shared-frame.mjs');
  const {coordinates}=await import('../../src/gsa/visual-axes.mjs');
  const frame=new SharedFrame();
  frame.map=coordinates({swap:true,reverseX:false,reverseY:false},64,64);
  const rows=Array.from({length:64},()=>Array(64).fill(0)),early=structuredClone(rows);
  early[2][9]=4;rows[9][11]=3;
  const v=await frame.local({rows,o:{available_action_refs:['ACTION1','ACTION2','ACTION3','ACTION4'],
    level_epoch:1,levels_completed:0,state:'NOT_FINISHED',revision:2},film:[early,rows],left:2,
    canUndo:true,canReset:false},false);
  assert.equal(v.rows[11][9],3);
  assert.equal(v.film[0][9][2],4);
  assert.deepEqual(v.film[1],v.rows);
  assert(v.canUndo&&!v.canReset);
});
