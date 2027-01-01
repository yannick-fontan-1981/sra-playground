import assert from 'node:assert/strict';
import test from 'node:test';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {restrict} from '../../src/gsa/knowledge/common/binding-domains.mjs';
import {propose,plausible} from '../../src/gsa/knowledge/common/expression-inquiry.mjs';
import {agenda,resolve} from '../../src/gsa/knowledge/common/agenda.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';
const meter=direct=>measure(initialEffort(),{direct});
const row=(accepts,weight=1)=>({accepts,weight,basis:{field:'relation'}});
test('simultaneous conditions reduce the relevant possibilities without counting copies',()=>{
  const a=row([1,0,1]),b=row([1,1,0]),c=row([0,1,0]);
  for(const direct of [false,true]){
    const joint=restrict(3,[a,b],meter(direct));
    assert.deepEqual(joint.live,[0]);
    assert.deepEqual(restrict(3,[a,a,b,a],meter(direct)),joint);
    assert.deepEqual(restrict(3,[b,a],meter(direct)).live,[0]);
    assert.equal(restrict(3,[c,a,a],meter(direct)).conflict,true);
    assert.deepEqual(restrict(3,[a,b,{...c,weight:0}],meter(direct)).live,[0]);
    assert.equal(restrict(3,[a,b],meter(direct),{oneRule:true}).live.length,2);
  }
  const off=measure(initialEffort(),{withdraw:['reasoning.abduction.joint']});
  assert.equal(restrict(3,[a,b],off).live.length,0);
  assert.equal(restrict(3,[a,b],measure({...initialEffort(),edges:0})).cut,'restriction-budget');
});
function progression(counts,possible){
  const values=counts.concat(possible),w=Math.max(...values);
  const forms=Array.from(new Set(values.filter(x=>x!==null))).map(n=>({
    patch:{a:w,b:1,tokens:Array.from({length:w},(_,i)=>Number(i<n))},colors:[2]}));
  const words=values.map((n,i)=>({box:[2*i,0,2*i,0],kind:i<counts.length?1:3,
    symbols:[n===null?null:forms.findIndex(f=>f.patch.tokens.reduce((u,v)=>u+v,0)===n)]}));
  return {relation:'expression',places:words.map((t,i)=>[2*i,0]),words,forms,
    lines:[counts.map((_,i)=>i)],axes:[0],links:[],focus:null};
}
function infer(counts,possible,options={}){
  const x=progression(counts,possible);
  const input={frame:[x.places.flat()],menu:[6],remaining:3};
  const a=agenda(input,[x]),r=a.requests.map(t=>resolve(a.book,t));
  return propose(r,{...input,cost:meter(false)},options,{});
}
test('recover an unseen amount at several offsets and under reordered alternatives',()=>{
  for(const values of [[1,2,3,4,null],[null,4,3,2,1],[1,3,5,null,9]]){
    const v=values.includes(9)?7:5;
    for(const order of [[v,1,3],[1,v,3],[1,3,v]]){
      const r=infer(values,order);
      assert.deepEqual(r.offers[0].steps,[{d:6,p:[2*(values.length+order.indexOf(v)),0]}]);
    }
  }
  assert(!infer([1,2,3,4,null],[5,3,4],{whole:true}).offers.length);
});
test('absence of evidence cannot activate an arbitrary object',()=>{
  const r=infer([1,1,1,null],[4,5]);
  assert(!r.offers.length);
  assert(!plausible({all:[],cells:new Map()},[1,2,3,4,6]));
  assert(!plausible({all:[],cells:new Map()},[1,2,3]));
});
test('no earlier answer, work order or solving routine can enter the isolated decision',async()=>{
  const {receipt,createCommon}=await detached('expression-inquiry');
  assert.equal(typeof createCommon,'function');
  assert(!Object.keys(receipt).some(x=>/\/(missing|synthesis|reconstruction|series-study|credence)\.mjs$/.test(x)));
  assert.deepEqual(receipt['gsa/factors/phrases.mjs'].parts,[[3,4],[8,8],[11,89],[94,103],[120,143]]);
  assert.deepEqual(receipt['gsa/factors/equations.mjs'].parts,[[1,1],[3,57]]);
  assert.throws(()=>createCommon({expression:{target:1}}));
});