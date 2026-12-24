import {test} from 'node:test';
import assert from 'node:assert/strict';
import {shape,predict,domains,offers,complete,itinerary} from '../../src/gsa/profile-algebra.mjs';
import {bench,toolGlyph} from '../../src/gsa/profile-bench.mjs';
import {ProfileAllocation} from '../../src/gsa/profile-allocation.mjs';

function workshop(parts,tools,goals){
  const s={parts:parts.map((p,id)=>({p,id})),focus:0,held:false,sealed:parts.map(()=>false),submitted:[]};
  return {lo:1,hi:4,goals,tools,initial:s,s};
}
test('A partial height change refuses the whole profile at an extreme',()=>{
  assert.equal(shape('121','lower',1,5),undefined);
  assert.equal(shape('225','raise',1,5),undefined);
  assert.equal(shape('234','lower',1,5),'123');
  assert.equal(shape('234','invert',1,6),'543');
});
test('A remapping between two involutions can invalidate cancellation',()=>{
  const apply=(p,...ops)=>ops.reduce((p,op)=>shape(p,op,1,4),p);
  assert.equal(apply('321442','alternate','alternate'),'321442');
  assert.notEqual(apply('321442','alternate','shift','alternate'),apply('321442','shift'));
  assert.notEqual(apply('213441','reverse','shift'),apply('213441','shift','reverse'));
});
test('A single provider can serve several persistent contacts',()=>{
  const m=workshop(['23','11','33'],[null,'reverse',null],['23',null,'32']);
  assert(domains(m));
  const a=offers(m,m.s);
  assert.equal(a.length,2);
  assert(a.every(t=>t.candidates.length===1&&t.candidates[0].id===0));
  const word=itinerary(m,m.s,6);
  assert.equal(word.length,6);
  const v=word.reduce((s,d)=>predict(m,s,d).s,m.s);
  assert(complete(m,v));
  assert.deepEqual(v.submitted,[{i:0,p:'23'},{i:2,p:'32'}]);
  assert.equal(v.parts[0].id,1);
  assert.equal(v.parts[2].id,0);
});
test('A swap places a useful passive part even when the controlled one is irrelevant',()=>{
  const m=workshop(['14','22'],[null,null],['22',null]);
  assert(domains(m));
  let s=predict(m,m.s,'grip').s;
  s=predict(m,s,'next').s;
  assert.equal(s.parts[0].p,'22');
  assert(!complete(m,s));
  assert.equal(predict(m,s,0).kind,'refuse');
  assert.equal(predict(m,s,'test').kind,'blank');
});
test('Wrong pin heights give signed evidence without an acquisition',()=>{
  const m=workshop(['213','331'],['raise',null],['331',null]);
  const s=predict(m,m.s,'grip').s;
  const {s:v}=predict(m,s,'test');
  assert.deepEqual(v.last.gap,[1,2,-2]);
  assert(!v.sealed.some(Boolean));
  assert.equal(predict(m,v,'previous').s.last,v.last);
  assert.deepEqual(predict(m,v,'next').s.submitted,[]);
  assert.equal(predict(m,v,'reset').s,m.initial);
});
test('A contradicting test repairs a mistaken target before planning again',()=>{
  const m=workshop(['234','341'],[null,null],['234',null]);
  m.s={...m.s,held:true};
  m.pending={d:'test',kind:'accept'};m.plan=['test'];
  const v={...m.s,last:{i:0,p:'234',gap:[1,1,-3]}};
  const lab=new ProfileAllocation();
  lab.revise(m,{},{},{},false,true,v,[{matched:false}]);
  assert.equal(m.goals[0],'341');
  assert.equal(m.plan,undefined);
  assert.equal(offers(m,v)[0].candidates[0].id,1);
});
test('A projected domain without a provider cannot certify feasibility',()=>{
  const m=workshop(['11','22'],['shift','raise'],[null,'13']);
  assert(!domains(m));
});
test('Station semantics use shape, not a palette or an empty bar',()=>{
  assert.equal(toolGlyph([[2,7,2],[7,7,7],[2,7,2]],2,0),'raise');
  assert.equal(toolGlyph([[0,3,0],[3,3,3],[0,3,0]],0,10),'raise');
  assert.equal(toolGlyph([[2,2,2]],2,0),null);
  assert.equal(bench(Array.from({length:37},()=>Array(51).fill(1))),undefined);
});
