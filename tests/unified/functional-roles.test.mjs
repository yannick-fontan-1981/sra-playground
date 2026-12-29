import test from 'node:test';
import assert from 'node:assert/strict';
import {scan,representation} from '../../src/gsa/factors/scene.mjs';
import {aftermath,anticipate,applyRoles} from '../../src/gsa/factors/functional-roles.mjs';
import {MeaningTree,readings,recognize} from '../../src/gsa/factors/meaning-branches.mjs';
import {previousView} from '../../src/gsa/factors/meaning-choice.mjs';

function sample(...items){
  const rows=Array.from({length:21},()=>Array(23).fill(0));
  for(const [x,y,k,a=1,b=a]of items){
    for(let j=y;j<y+b;j++)for(let i=x;i<x+a;i++)rows[j][i]=k;
  }
  return scan(rows);
}
function labels(w,t){
  const tags=[];applyRoles(w,t,(a,b,c,d)=>tags.push(d));return tags;
}
test('a changed indicator is not required to follow the mover',()=>{
  const s=sample([3,7,2,2],[9,7,4,2],[17,9,3]);
  const n=sample([6,7,2,2],[9,7,4,2],[17,8,3]);
  const v=recognize(s,representation(s,1,1));
  const before=previousView(v,n,{d:4},[],false,true),w=before.functions;
  assert.equal(w.actor,n.label([6,7]));
  assert.deepEqual(labels(w,w.actor),['persistent','follows']);
  assert.equal(anticipate(n,w,4).target,n.label([9,7]));
  const view=recognize(n,representation(n,2,2),before);
  const claims=readings(view,{d:4});
  const claim=claims.find(x=>x.path[2]==='approached');
  assert.equal(claim.subject.color,4);
  assert.equal(claim.other[0].color,2);
  const tree=new MeaningTree([[claim.path.slice(0,5),'local',4,0]]);
  assert.ok(tree.expect(claim.path,'local').inherited);
  const opposite=readings(view,{d:3});
  assert.equal(opposite.some(x=>x.path[2]==='approached'),false);
  assert.equal(previousView(view,undefined,{d:3},opposite,true,true),undefined);
});
test('indistinguishable competing actors with different steps remain unbound',()=>{
  const s=sample([3,4,2],[6,12,4]);
  const n=sample([5,4,2],[9,12,4]);
  const w=aftermath(s,n,{d:4});
  assert.equal(w.actor,undefined);
  assert.equal(anticipate(n,w,4),undefined);
});
test('a click can change a distant subject and another copy can inherit the role of instrument',()=>{
  const s=sample([3,3,1,2],[7,3,1,2],[13,9,8,3]);
  const n=sample([3,3,1,2],[7,3,1,2],[13,9,6,3]);
  const w=aftermath(s,n,{d:6,p:[3,3]});
  assert.ok(labels(w,n.label([7,3])).includes('actuator'));
  const t=n.label([13,9]);
  assert.ok(labels(w,t).includes('triggered'));
  assert.ok(labels(w,t).includes('replaced'));
  assert.ok(!labels(w,t).includes('switchBack'));
  const w2=aftermath(n,s,{d:6,p:[7,3]},w);
  assert.ok(labels(w2,s.label([13,9])).includes('switchBack'));
});
test('losing one member can imply completion, a balance, or expenditure, depending on the intervention',()=>{
  const s=sample([1,2,6],[5,2,6],[9,2,6],[15,15,2,2]);
  const n=sample([1,2,6],[5,2,6],[9,2,8],[15,15,2,2]);
  const h=aftermath(s,n,{d:6,p:[9,2]});
  assert.ok(labels(h,n.label([5,2])).includes('remainder'));
  assert.ok(labels(h,n.label([5,2])).includes('exchange'));
  assert.ok(!labels(h,n.label([5,2])).includes('consumer'));
  const g=aftermath(s,n,{d:6,p:[15,15]});
  assert.ok(labels(g,n.label([5,2])).includes('consumer'));
  assert.ok(!labels(g,n.label([5,2])).includes('remainder'));
});
test('repeated off-axis movement may forecast the same key, no invented transposition of an unknown key',()=>{
  const s=sample([2,2,1]),n=sample([4,3,1]),m=sample([6,4,1]);
  const first=aftermath(s,n,{d:3});
  assert.equal(anticipate(n,first,3),undefined);
  const again=aftermath(n,m,{d:3},first);
  assert.deepEqual(anticipate(m,again,3).p,[8,5]);
  assert.equal(anticipate(m,again,1),undefined);
});
test('a new family cannot smuggle a different role or coherence into a prior',()=>{
  assert.throws(()=>new MeaningTree([[['actor','C16','follows','instrument','movement'],'local',3,0]]));
  assert.throws(()=>new MeaningTree([[['actor','C09','follows','traveller','movement'],'local',3,0]]));
});
