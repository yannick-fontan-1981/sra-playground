import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { ReactionStudy,movement,simulate } from '../../src/gsa/reaction-study.mjs';

const scene=(at,...boxes)=>({at,boxes:boxes.sort(),seen:0});
const floor=new Set(Array.from({length:12*7},(_,j)=>[j%12,Math.floor(j/12)].join()));
const setup=(reach=true,spread=true)=>{
  const knowledge=new Knowledge();
  const study=new ReactionStudy({knowledge,options:{reactions:{reach,spread}}});
  return {study,knowledge};
};
const task={floor,targets:new Set(['7,1','10,3','11,5'])};
const before=scene('0,1','1,1','4,3','7,5');
const expected=scene('1,1','2,1','4,3','7,5');
const moved=scene('1,1','4,1','7,3','10,5');
const witness=q=>q.observe(before,3,moved,task,expected,'opening','receipt');

test('infer displacements without retaining pigment, ordering or a fixed extent',()=>{
  const shifts=movement(before,moved,3);
  assert.equal(shifts.filter(x=>x.direct).length,1);
  assert.deepEqual(shifts.map(t=>t.steps),[3,3,3]);
  assert.equal(movement(before,scene('1,1','4,1'),3),undefined);
  assert.equal(movement(before,scene('1,1','4,1','7,4','10,5'),3),undefined);
  assert.equal(movement(before,moved,1),undefined);
});
test('a revision needs both explanatory dimensions and a feasible public path',()=>{
  for(const [reach,spread]of [[true,false],[false,true],[true,true]]){
    const {study}=setup(reach,spread);
    assert.equal(study.propose(task,before,30),undefined);
    witness(study);
    const path=study.propose(task,moved,5);
    if(!spread||!reach){assert.equal(path,undefined);continue}
    assert.equal(path.length,3);
    assert.deepEqual(path.at(-1).after,scene('4,1','7,1','10,3','11,5'));
    const {model,birth,contacts}=study.explanation(path);
    assert.equal(model.reach,3);
    assert.equal(birth,'receipt');
    assert.deepEqual(contacts,['receipt']);
    assert.equal(study.propose(task,moved,2),undefined);
    study.boundary();
    assert.equal(study.propose(task,moved,5),undefined);
  }
});
test('an alternative contradicted by the next return is traceable and no longer eligible',()=>{
  const {study,knowledge}=setup();
  witness(study);
  const path=study.propose(task,moved,5);
  const start=path.at(-2).after;
  const counter=scene('4,1','5,1','7,3','10,5');
  study.observe(start,3,counter,task,path.at(-1).after,'second','observed');
  assert.equal(study.possible.length,0);
  assert.equal(study.propose(task,counter,12),undefined);
  const proofs=[...knowledge.beliefs.proofs.values()];
  assert.equal(proofs.length,1);
  assert(proofs[0].claim.startsWith('against/'));
  assert.equal(proofs[0].source.ref,'observed');
});
test('a translated train cannot pass through a barrier or an occupied cell',()=>{
  const sample=scene('0,4','1,4','2,4','8,4');
  const model={spread:true,reach:4};
  assert.equal(simulate(sample,3,floor,model),undefined);
  assert.deepEqual(simulate(sample,3,floor,{...model,vacate:true}),
    scene('1,4','5,4','6,4','11,4'));
  const broken=new Set(floor);
  broken.delete('3,4');
  assert.equal(simulate(sample,3,broken,{...model,vacate:true}),undefined);
});
