import test from 'node:test';
import assert from 'node:assert/strict';
import {distill,expandGroup} from '../../src/gsa/factors/subdivision.mjs';
import {grouped,invest} from '../../src/gsa/factors/commitments.mjs';
import {compose,transfer,complete,lifting} from '../../src/gsa/factors/allocation.mjs';
import {indices} from '../../src/gsa/factors/collections.mjs';
function job(n,p){
  return {capacity:Array(p).fill(n),items:indices(n).map(()=>({where:[1]})),
    precedence:indices(n).map(i=>indices(i))};
}
const opening=(n,p)=>indices(p).map(i=>i?[]:indices(n));
function learn(){
  const spec=job(2,3),places=opening(2,3),changes=[places];
  for(const [i,j]of compose(spec,places,8).moves)changes.push(transfer(spec,changes.at(-1),i,j));
  return distill(changes);
}
test('infer a smaller repeated operation from observed successive displacements',()=>{
  assert.deepEqual(learn(),[{arity:3,program:[[1,0,2],[0,0,1],[1,2,1]]}]);
  assert.deepEqual(distill([[[2,1],[],[]],[[2],[],[1]],[[],[2],[1]],[[],[2,1],[]]]),learn());
  assert.deepEqual(distill([[[1,0],[],[]],[[1],[],[0]],[[],[1],[0]],[[],[0,1],[]]]),[]);
  assert.deepEqual(distill([[[1,0],[],[]],[[],[],[1,0]],[[],[1,0],[]]]),[]);
});

test('learned subdivision and independent shortest search agree after changing resources',()=>{
  for(let p=3;p<=5;p++)for(let n=2;n<=5;n++){
    const state=opening(n,p),spec=job(n,p);
    const flat=compose(spec,state,1024,undefined,new Set(),10000);
    const result=grouped(spec,state,1024,undefined,learn());
    assert.equal(flat.moves.length,result.moves.length);
    assert(result.subdivision.binding.depth<n);
    const last=result.moves.reduce((q,[a,b])=>transfer(spec,q,a,b),state);
    assert(complete(spec,last));
    assert.equal(grouped(spec,state,result.cost-1,undefined,learn()),undefined);
    assert.equal(grouped(spec,state,result.cost-1,0,learn()).cost,result.cost-1);
  }
});

test('an occupied or forbidden staging role cannot be reused just because it is present',()=>{
  const spec=job(3,3),places=[[0,1],[],[2]];
  spec.items[2]={where:[2],admissible:[2]};
  assert(!grouped(spec,places,100,undefined,learn()));
  spec.capacity.push(3);places.push([]);
  const saved=grouped(spec,places,100,undefined,learn());
  assert.equal(saved.moves[0][1],3);
  spec.items[1].admissible=[0,1,2];
  assert(!grouped(spec,places,100,undefined,learn()));
  spec.items[1].admissible.push(3);spec.capacity[3]=0;
  assert(!grouped(spec,places,100,undefined,learn()));
});

test('identical effective permissions permit renaming while hidden restrictions still veto a use',()=>{
  const p=5,n=7,spec=job(n,p),places=opening(n,p);
  const plan=grouped(spec,places,38,undefined,learn());
  assert.equal(plan.moves.length,19);
  assert(plan.subdivision.stats.renamed>0);
  assert.equal(plan.subdivision.stats.cut,false);
  const {answer,stats}=expandGroup(learn(),places,{from:0,to:1,size:n},
    (q,i,j)=>transfer(spec,q,i,j),{budget:10});
  assert(!answer&&stats.cut);
  assert.equal(grouped(spec,places,100,1,learn()),undefined);
  assert.equal(grouped(spec,places,100,0,[]),undefined);
});

test('a successful group transfer may still require an independent suffix',()=>{
  const spec=job(3,4),places=[[1,2],[],[0],[]];
  spec.items[0].where=[3];
  const proposal=grouped(spec,places,30,0,learn());
  assert.equal(proposal.subdivision.tail,1);
  const last=proposal.moves.reduce((q,[a,b])=>transfer(spec,q,a,b),places);
  assert(complete(spec,last));
});

test('uncovering a dependent item charges a mandatory return only when its cover has a unique home',()=>{
  const s=job(3,4),state=opening(3,4);
  s.items[2].where=[0];s.items[1].where=[0,3];
  assert.equal(lifting(s,state),4);
  const trial=invest(s,state,20,undefined,learn(),500);
  assert.equal(trial.answer.cost,8);
  assert(trial.paid<=500);
  assert.equal(invest(s,state,7,undefined,learn(),500).answer,undefined);
  assert.equal(invest(s,state,7,0,learn(),500).answer.cost,7);
  assert.equal(invest(s,state,10,1,learn(),500).answer,undefined);
});

test('a speculative upper bound and an independent search share one budget',()=>{
  const s=job(3,3),state=opening(3,3);
  s.precedence=[];
  const trial=invest(s,state,20,undefined,learn(),500);
  assert(trial.upper>trial.answer.cost);
  assert.equal(trial.answer.cost,6);
  for(const k of [0,1,3,20]){
    const q=invest(s,state,20,undefined,learn(),k);
    assert(q.paid<=k);
    if(q.answer)assert(complete(s,q.answer.moves.reduce((p,[a,b])=>transfer(s,p,a,b),state)));
  }
});

test('a partial group must not preempt the joint assignment of dependent destinations',()=>{
  const q=job(3,4),p=[[1,2],[],[0],[]];
  q.items[0].where=[3];
  const plan=invest(q,p,20,undefined,learn(),700);
  assert.equal(plan.spent,0);
  assert(complete(q,plan.answer.moves.reduce((v,[a,b])=>transfer(q,v,a,b),p)));
  const spec=job(3,4),start=opening(3,4);
  spec.items[2].where=[1,3];
  const joint=invest(spec,start,20,undefined,learn(),700);
  assert(joint.answer);
  assert.equal(joint.spent,0);
  assert.equal(joint.answer.cost,compose(spec,start,20).cost);
});
