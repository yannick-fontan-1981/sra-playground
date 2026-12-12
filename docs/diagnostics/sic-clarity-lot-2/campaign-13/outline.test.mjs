import test from 'node:test';
import assert from 'node:assert/strict';
import {inputChoiceRationale} from '../../../../src/sic/choice-input-rationale.ts';
import {captureChoiceRationale} from '../../../../src/sic/choice-rationale.ts';
import {outlineReading,outlineReturn,outlineResultText} from '../../../../src/sic/outline-reading.ts';
test('A second outline beside a recolored one is insufficient to identify a moving object',()=>{
  const ref='probe:epoch:1:revision:1:frame:0123456789abcdef';
  const a=['ACTION1','ACTION2','ACTION3','ACTION4'];
  const comparison={probe:a[0],alternative:a[1],witnessedReturns:0,alternativeReturns:0,otherInputs:33,
    nearestAlternatives:a.slice(1).map(action=>({action,returns:0,deferred:false})),evidence:[],criterion:'encounter_order'};
  const options=new Map(a.map(action_ref=>[action_ref,{command:{action_ref,data:{}},box:null,marker:false,repeated:false}]));
  const c=captureChoiceRationale(inputChoiceRationale(comparison,0,null,options,[ref]),{observationRef:ref,stepIndex:0,sequence:0,level:1});
  assert.match(outlineReading(c,'expectation',[]),/After Up/);
  const before=Array.from({length:6},()=>Array(19).fill(2));
  function outline(rows,x,ink){for(let j=0;j<3;j++)for(let i=0;i<5;i++)if(i===0||i===4||j!==1)rows[1+j][x+i]=ink;}
  outline(before,1,0);
  const r={command:1,frameCount:1,nativeCheck:{matched:null}};
  const after=structuredClone(before), boards={before,after,frames:[after]};
  outline(after,7,0);
  assert.equal(outlineReturn(c,r,boards),undefined);
  outline(after,1,1);
  const finding=outlineReturn(c,r,boards);
  assert.match(outlineResultText(c,finding,['#FFFFFF','#4FCC30']),/6 pixels.*selection/);
  assert.equal(outlineReturn(c,{...r,command:2},boards),undefined);
  outline(after,13,0);
  assert.equal(outlineReturn(c,r,boards),undefined);
});

test('A retained outline probe must reproduce one complete comparison, including its Check',()=>{
  const ref='outline:epoch:1:revision:1:frame:0123456789abcdef';
  const actions=['ACTION2','ACTION4','ACTION3','ACTION1'];
  const comparison={probe:actions[0],alternative:actions[1],witnessedReturns:0,alternativeReturns:0,otherInputs:12,
    nearestAlternatives:actions.slice(1).map(action=>({action,returns:0,deferred:false})),evidence:[],criterion:'encounter_order'};
  const options=new Map(actions.map(action_ref=>[action_ref,{command:{action_ref,data:{}},box:null,marker:false,repeated:false}]));
  const at={observationRef:ref,stepIndex:0,sequence:0,level:1};
  const scan=rows=>captureChoiceRationale(inputChoiceRationale(comparison,0,null,options,[ref],'current',[],rows),at);
  const hollow=scan([[1,1,1,1,1],[1,0,0,0,1],[1,1,1,1,1]]);
  const solid=scan([[1,1,1,1,1],[1,1,1,1,1],[1,1,1,1,1]]);
  assert.notDeepEqual(hollow.expected,solid.expected);
  assert.match(outlineReading(hollow,'expectation',[]),/^After Down/);
  assert.equal(outlineReading({...hollow,expected:solid.expected},'expectation',[]),undefined);
  assert.equal(outlineReading({...hollow,goal:undefined},'expectation',[]),undefined);
  assert.equal(outlineReading({...hollow,evidence:[]},'expectation',[]),undefined);
});
