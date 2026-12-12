import { test } from 'node:test';
import assert from 'node:assert/strict';
import { measuredPointReturn } from '../src/sic/measured-point-return.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

function sample(ink=3, x=4, reserveColor=1) {
  const frame=(col:number,n:number)=>Array.from({length:6},(_,r)=>Array.from({length:10},(_,i)=>
    r===5 && i<n ? reserveColor : r===2 && i===col ? ink : 0));
  const frames={before:frame(1,9),after:frame(x,7)};
  const choice={criterion:'point.measure_range_and_cost',facts:{actor:[1,2],to:[x,2],contact:false,cost:null as number|null,
    reserve:9,layout:{color:ink,side:1,reserveColor,reserve:[0,5,9,5]}}};
  const receipt={command:6,fromLevel:1,toLevel:1,clickPosition:[x,2],
    nativeCheck:{matched:true,family:'sic_verify_measured_point_access',reason:'point_landing_observed'}};
  return {frames,choice,receipt, read:()=>measuredPointReturn(choice as never, receipt as never, frames)};
}
test('Range and cost follow the two centers and the returned reserve',()=>{
  for (const [ink,x,bar] of [[3,4,1],[8,7,2]]) {
    const text=renderSentence(sample(ink,x,bar).read()!);
    assert.ok(text.includes('pixel (2, 3)') && text.includes('pixel ('+(x!+1)+', 3)'));
    assert.match(text,/shortened by 2 pixels/);
    assert.match(text,/7 pixels/);
  }
});
test('A gap, unexpected cost, wrong click or second motion prevents the assertion',()=>{
  let a=sample();a.frames.after[5]![2]=0;assert.equal(a.read(),undefined);
  a=sample();a.choice.facts.cost=1;assert.equal(a.read(),undefined);
  a=sample();a.receipt.clickPosition=[2,2];assert.equal(a.read(),undefined);
  a=sample();a.frames.after[0]![0]=1;assert.equal(a.read(),undefined);
  a=sample();a.frames.after[2]![1]=3;assert.equal(a.read(),undefined);
});
