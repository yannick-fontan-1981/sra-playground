import assert from 'node:assert/strict';
import {test} from 'node:test';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {agenda,resolve} from '../../src/gsa/knowledge/common/agenda.mjs';
import {compare} from '../../src/gsa/knowledge/common/comparison.mjs';
import {inspectSchedules} from '../../src/gsa/knowledge/common/inspect-schedules.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';

const frame=Array.from({length:6},()=>Array(6).fill(0));
const view={frame,menu:[5,6],remaining:8};
const road={relation:'contact',at:0,places:[[0,1],[1,1],[2,1],[3,1]],
  links:[[1,2,3],[3],[1],[]],open:[1,2,3],outlets:[3],visited:[0],residue:'possible',
  association:null,effects:1,accepted:0};
const bindings={relation:'exchange',loose:[[0,0],[1,0],[2,0]],empty:[[0,4],[1,4],[2,4]],
  types:[0,1,2],targets:[{sense:1,contents:[0,1,2]},{sense:-1,contents:[0,2,1]}],
  changes:[],axis:0,response:null,bindings:[],held:null};
const press=p=>({d:6,p});
const route=ids=>ids.map(n=>press(road.places[n]));
const exchange=places=>[...places.flatMap((j,i)=>[press(bindings.loose[i]),press(bindings.empty[j])]),{d:5}];
function check(fact,plans,connect=false){
  const a=agenda(view,[fact]),rs=a.requests.map(r=>resolve(a.book,r)),cost=measure(initialEffort());
  const tested=inspectSchedules(rs,{...view,cost},plans,connect);
  const decision=compare({requests:rs,offers:tested.offers,input:view,cost});
  return {...tested,decision,choice:tested.offers[decision.chosen],price:cost.report()};
}
test('O cannot finish an incomplete path, invent a crossing or accept hidden priority',()=>{
  const short=route([3]),complete=route([2,1,3]);
  const a=check(road,[short,complete]);
  assert.deepEqual(a.choice.steps,complete);
  assert.deepEqual(check(road,[complete,short,complete]),a);
  assert.equal(check(road,[route([2,1])]).choice,undefined);
  assert.equal(check(road,[route([2,3])]).choice,undefined);
  for(const k of ['priority','score','votes','reader','first','menu','project','nomination']){
    assert.throws(()=>check(road,[[{...short[0],[k]:1}]]));
  }
});
test('a conditional transfer can use an actually shared pair, never reorder a pair',()=>{
  const left=exchange([0,1,2]),right=exchange([0,2,1]);
  const a=check(bindings,[left,right],true);
  // Both placements agree on a complete exchange AND the next pickup.
  assert.equal(a.choice.shared,3);
  assert.equal(a.choice.variants.length,2);
  assert.deepEqual(a.choice.steps.slice(0,3),left.slice(0,3));
  assert.notDeepEqual(a.choice.steps[3],a.choice.alternative[3]);
  assert([left,right].some(p=>JSON.stringify(p)===JSON.stringify(a.choice.alternative)));
  assert.equal(check(bindings,[left,right],false).choice,undefined);
  assert.equal(check(bindings,[left,right.slice(2,4).concat(right.slice(0,2),right.slice(4))],true).choice,undefined);
  assert.equal(check(bindings,[left.slice(0,-1)]).choice,undefined);
  assert.equal(check(bindings,[exchange([0,0,2])]).choice,undefined);
});
test('the stripped controller cannot reach any of the supplied-plan modules',async()=>{
  const {createCommon,receipt}=await detached();
  for(const key of ['supplied','legacy-schedules','inspect-schedules']){
    assert(!receipt['gsa/knowledge/common/'+key+'.mjs']);
  }
  for(const key of ['decision-cycle','alternatives','agenda','comparison']){
    assert(receipt['gsa/knowledge/common/'+key+'.mjs']);
  }
  assert.throws(()=>createCommon({packets:[]}));
  assert.throws(()=>createCommon({capture:()=>{}}));
});
