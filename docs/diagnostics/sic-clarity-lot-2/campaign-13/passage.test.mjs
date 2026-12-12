import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compartmentRecallRationale} from '../../../../src/sic/choice-recalled-rationales.ts';
import {captureChoiceRationale} from '../../../../src/sic/choice-rationale.ts';
import {passageReading,passageReturn,passageResultText} from '../../../../src/sic/passage-count-reading.ts';
const gate={point:[5,4],rooms:[0,1],axis:[1,0]};
const facts={phase:'feed',food:3,grower:8,areas:[1,1],gate:gate.point,rooms:gate.rooms,reference:5,
  feeding:[{gate,participants:1,resources:1,links:1,score:1}]};
const observationRef='session:epoch:1:revision:7:frame:0000000000000000';
const c=captureChoiceRationale(compartmentRecallRationale(facts,[observationRef]),{sequence:6,stepIndex:0,level:1,observationRef});
const palette=Array.from({length:10},(_,i)=>i===3?'#77CB93':'#F1CE62');
const open=Array.from({length:9},()=>Array(11).fill(4));
open[4][8]=6;open[4][2]=3;
const before=structuredClone(open),mid=structuredClone(open),after=structuredClone(open);
for(let j=2;j<=6;j++)before[j][5]=j===4?1:2;
mid[4][5]=6;mid[4][8]=4;after[4][8]=4;after[4][2]=6;
const r={clickPosition:gate.point,command:6,nativeCheck:{matched:true},frameCount:3};
const boards={before,after,frames:[open,mid,after]};
test('Check binds the gate to the ranked option before any click',()=>{
  assert.match(passageReading(c,'expectation',palette),/\(6, 5\).*green resource/);
  assert.equal(passageReading(c,'reason',palette),undefined);
  assert.equal(passageReading({...c,facts:{...facts,gate:[6,4]}},'expectation',palette),undefined);
});
test('The aperture and the resource count alone cannot establish movement or feeding',()=>{
  const clause=passageReturn(c,r,boards);
  assert.match(passageResultText(c,clause,palette),/\(9, 5\).*\(3, 5\).*before counting/);
  for(const frames of [[before,mid,after],[open,open,after],[open,mid,open],[]])
    assert.equal(passageReturn(c,r,{...boards,frames}),undefined);
  assert.equal(passageReturn(c,{...r,clickPosition:[6,4]},boards),undefined);
  assert.equal(passageReturn(c,{...r,nativeCheck:{matched:false}},boards),undefined);
});
