import assert from 'node:assert/strict';
import test from 'node:test';
import { controlFinding, controlSample, openingSample } from '../src/sic/slide-control-return.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
const frame=(x:number,y=3)=>Array.from({length:10},(_,j)=>Array.from({length:12},(_,i)=>
  (j===y||j===y+1)&&(i===x||i===x+1) ? 2 : 0));
function render(frames:number[][][],end=frame(6)) {
  const boards={before:frame(1),after:end,frames}, observationFacts=controlSample('ACTION4','a','b',boards);
  const receipt={command:4,fromLevel:1,toLevel:1,nativeCheck:{family:'sic_cavity_access',reason:'observe_slide_and_stop',matched:null,observationRef:'b',observationFacts}};
  const choice={capturedAt:{observationRef:'a'},criterion:'cavity-access.measured-stop-or-contrasting-control.v1',
    evidence:['a'],facts:{command:'ACTION4',strategy:'learn_slide_control'}};
  const finding=controlFinding(receipt as never,choice as never,boards);
  assert.ok(finding);
  return renderSentence(finding,['#000000','#ffffff','#ff0000']);
}
test('the direction is measured independently of the button and the endpoint pair',()=>{
  assert.match(render([frame(3),frame(6)]),/animation shows that the red shape moved right from pixel.*effect of Right remains unconfirmed/);
  assert.match(render([frame(1,2),frame(1,1)],frame(1,1)),/moved up/);
  for(const frames of [[],[frame(6)],[frame(2,4)],[frame(5),frame(3)],[frame(9)]])
    assert.doesNotMatch(render(frames),/moved|animation/);
});
test('settled openings require complete unchanged regions without extrapolating a crossing',()=>{
  const boards={before:frame(1),after:frame(6)};
  assert.equal(openingSample('ACTION4','a','b',boards,[[0,0,3,2]])?.same,false);
  assert.equal(openingSample('ACTION4','a','b',boards,[[0,0,3,3]]),undefined);
  assert.equal(openingSample('ACTION4','a','b',boards,[[0,0,12,1]]),undefined);
});
