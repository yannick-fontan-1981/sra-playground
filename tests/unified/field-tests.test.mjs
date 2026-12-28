import test from 'node:test';
import assert from 'node:assert/strict';
import {growth,runSuccessor,perturbation} from '../../src/gsa/factors/field-tests.mjs';
import {combineFields} from '../../src/gsa/factors/phrases.mjs';

test('a growing support suggests a precise site after a learned carry',()=>{
  const marks=[0,2,4,12,14];
  const panel=(n,omit=-1)=>({patch:{a:6,b:3,tokens:Array.from({length:18},
    (_,j)=>Number(marks.slice(0,n).includes(j)&&j!==omit))}});
  const t=marks.map((_,j)=>panel(j+1));
  const r=growth(t);assert.equal(r.index,16);assert.equal(r.kept,5);
  assert.equal(growth(t.with(4,panel(5,0))),undefined);
  assert.equal(runSuccessor([[0],[1],[2],[5]]),undefined);
});
test('two explanations agree until a selected intervention changes the input',()=>{
  const a=[1,0,1,0],b=[0,0,1,1],c=[1,0,0,1];
  const t=perturbation([a,b,c,a,b],3,[0,1,1,0],combineFields);
  assert.equal(t.status,'open');assert.deepEqual(t.common,c);
  assert.notDeepEqual(t.probe.composed,t.probe.unchanged);
  assert.equal(perturbation([a,b,c,b,a],3,[0,1,1,0],combineFields),undefined);
});
