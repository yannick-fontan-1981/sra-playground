import assert from 'node:assert/strict';
import test from 'node:test';
import { controlFinding, controlSample } from '../src/sic/slide-control-return.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
const board=(x:number,twins=false)=>Array.from({length:10},(_,j)=>Array.from({length:12},(_,i)=>
  (j===3||j===4)&&(i===x||i===x+1||twins&&(i===9||i===10)) ? 2 : 0));
test('a match is located, without inferring control or intermediate motion',()=>{
  const boards={before:board(1),after:board(6)}, observationFacts=controlSample('ACTION4','a','b',boards);
  const receipt={command:4,fromLevel:1,toLevel:1,nativeCheck:{family:'sic_cavity_access', reason:'observe_slide_and_stop',matched:null,observationRef:'b',observationFacts}};
  const choice={capturedAt:{observationRef:'a'},criterion:'cavity-access.measured-stop-or-contrasting-control.v1',
    evidence:['a'],facts:{command:'ACTION4',strategy:'learn_slide_control'}};
  const finding=controlFinding(receipt,choice,boards);
  assert.ok(finding);
  assert.match(renderSentence(finding,['#000000','#ffffff','#ff0000']),/pixel \(2, 4\).*match at pixel \(7, 4\).*direct effect of Right remains unconfirmed/);
  assert.equal(controlFinding(receipt,choice,{...boards,after:board(5)}),undefined);
  assert.equal(controlFinding({...receipt,command:2},choice,boards),undefined);
  assert.equal(controlFinding(receipt,{...choice,evidence:[]},boards),undefined);
});
test('already occupied, duplicated or missing shapes do not establish a shift',()=>{
  for (const after of [board(1),board(4,true),[]])
    assert.equal(controlSample('ACTION4','a','b',{before:board(1),after}),undefined);
});
