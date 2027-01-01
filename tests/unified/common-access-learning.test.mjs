import assert from 'node:assert/strict';
import test from 'node:test';
import {access,conversion,acquireAccess,explain} from '../../src/gsa/knowledge/common/access-learning.mjs';
import {acceptAccess} from '../../src/gsa/knowledge/common/access-message.mjs';

const motion={population:[4],effects:[{sign:4,initial:1,final:2,area:null,range:null,chain:null}]};
const claim={stride:2,actor:'4/0.2',cargo:'2/0.3',mark:'9/1',motion,
  conversion:{before:'7.7/7.7',after:'5.1/1.5'},passage:{before:'9.9/9.9',after:'1.9/1.9'}};
test('the channel accepts an observed effect and rejects coordinates, steps and mismatched labels',()=>{
  const v=acceptAccess(claim);assert.deepEqual(v,claim);
  assert(Object.isFrozen(v.motion.effects[0])&&Object.isFrozen(v.passage));
  assert(acceptAccess({...claim,conversion:null}));
  for(const patch of [{stride:1},{role:0},{actor:'7/2'},{mark:'1/1.4'},{mark:'1/1.1'},
    {position:[2,1]},{conversion:null,passage:null},{passage:{...claim.passage,command:2}},
    {motion:{...motion,actions:[]}},{passage:{before:'1.1/1.1',after:'1.1/1.1'}},
    {conversion:{before:'1.1/1.1',after:'1.3/1.2/1.3'}}])assert.throws(()=>acceptAccess({...claim,...patch}));
});
const g={m:{stride:2,cells:Array.from({length:6},(_,i)=>({code:'7.7/7.7',p:[i,0],x:2*i,y:0}))},
  water:[false,false,true,false,false,false]};
const board=a=>Array.from({length:2},()=>a.flatMap(n=>[n,n]));
const image=(n,p=2)=>board(Array.from({length:6},(_,i)=>i===p?n:7));
const state=(actor,crates=[],bridges=[])=>({agents:[actor],crates,bridges});
function transitions(states,p){
  return states.slice(1).map(([b,n],j)=>({a:states[j][0],b,before:image(states[j][1],p),
    after:image(n,p),supports:j?[]:[p]}));
}
test('a disappearance or mere arrival is insufficient, a public reversal cancels an earlier witness',()=>{
  const t=transitions([[state(0,[1]),7],[state(1,[],[2]),5],[state(2,[],[2]),4],
    [state(3,[],[2]),5],[state(4),7]],2);
  for(const i of [1,2,4])assert.equal(conversion(g,t.slice(0,i)).live,null);
  assert.deepEqual(conversion(g,t.slice(0,3)).live,
    {site:2,before:'7.7/7.7',after:'5.5/5.5',changed:1,enter:2,leave:3});
  t[0].supports=[];
  assert.equal(conversion(g,t.slice(0,3)).live,null);
});
test('correlate the last mark with a change and require a separate step onto it',()=>{
  const t=transitions([[state(0,[1]),7],[state(1,[2]),5],[state(3,[2]),5],
    [state(4,[2]),4],[state(5,[2]),7]],4);
  assert.deepEqual(access(g,t.slice(0,3),[2],4),{before:'7.7/7.7',after:'5.5/5.5',changed:1,entered:3});
  assert.equal(access(g,t.slice(0,2),[2],4),undefined);
  assert.equal(access(g,t.slice(0,3),[1,2],4),undefined);
  assert.equal(access(g,t,[2],4),undefined);
});
test('credit cannot reveal the last frame, the model abstains when no budget remains',()=>{
  const v=acquireAccess();
  const last={credit:true,get frame(){throw Error('terminal image')}};
  const cost={left:{edges:0,tests:10},branches:2};
  assert.equal(v.observe({},last,{review:{cost}}).retained,false);
  assert.equal(v.release(motion),null);
  const frame=image(2),x=explain({frame,menu:[1,2,3,4]},[{a:state(0,[1]),after:frame}],cost);
  assert.equal(x.why,'budget');assert.equal(x.spent.edges,0);
});
test('a different mobility vocabulary is an abstention, never an empty inventory',()=>{
  const v=acquireAccess(),s={agents:[0,1],boxes:[2]},frame=image(1);
  v.observe({frame},{frame},{review:{reads:[{relation:'mobility',status:'confirmed',actual:s}]},
    applied:{forecasts:[{from:s,ways:[{state:s}]}]}});
  const r=v.observe({frame},{credit:true},{review:{}});
  assert.equal(r.why,'different-representation');assert.equal(r.retained,false);
  assert.equal(v.release(motion),null);
});