import assert from 'node:assert/strict';
import test from 'node:test';
import { controlFinding, controlSample, openingSample } from '../src/sic/slide-control-return.ts';
import { cavityAccessChoice } from '../src/sic/choice-motion-rationales.ts';
import { renderSentence, isReasoningClause } from '../src/sic/reasoning-english.ts';

const paint = (delta: number) => Array.from({length:18}, (_,y)=>Array.from({length:20}, (_,x)=>{
  if (x>=2+delta && x<=3+delta && y>=2 && y<=3) return 2;
  if (x>=5+delta && x<=6+delta && y>=8 && y<=9) return 3;
  if (x>=15-delta && x<=16-delta && y>=12 && y<=13) return 4;
  return 0;
}));
const boards = {before:paint(0),after:paint(3)};
const boxes = [[1,12,2,13],[1,15,2,16]] as const;
const command='ACTION4';
const criterion='cavity-access.measured-stop-or-contrasting-control.v1';
for (const opening of [false,true]) test('group only equal signed shifts and preserve uncertainty, opening '+opening, ()=>{
  const choice={criterion,evidence:['a'],capturedAt:{observationRef:'a'},facts:{command,
    strategy:opening?'compare_access_to_slot':'learn_slide_control',openings:boxes,slots:2}};
  const observationFacts=opening ? openingSample(command,'a','b',boards,boxes) : controlSample(command,'a','b',boards);
  const receipt={command:4,fromLevel:2,toLevel:2,nativeCheck:{family:'sic_cavity_access',observationRef:'b',
    matched:null,reason:'observe_slide_and_stop',observationFacts}};
  const finding = controlFinding(receipt as never, choice as never, boards);
  assert.ok(finding && isReasoningClause(finding));
  const text=renderSentence(finding);
  assert.match(text,/have matches at pixel/);
  for (const point of ['pixel (6, 3)','pixel (9, 9)']) assert.ok(text.includes(point));
  assert.match(text,/3 pixels to the right of their initial positions/);
  assert.match(text,/pixel \(13, 13\), 3 pixels to the left/);
  assert.match(text,/direct effect of Right remains unconfirmed/);
  assert.equal(text.includes('entry of a piece remains unconfirmed'),opening);
  assert.equal(controlFinding(receipt as never, choice as never, {...boards,after:paint(2)}),undefined);
});

test('remaining commands come only from the complete direct comparison',()=>{
  const comparison={probe:command, alternative:'ACTION2',criterion:'encounter_order',witnessedReturns:1,alternativeReturns:1,
    otherInputs:2, nearestAlternatives:[{action:'ACTION2',returns:1,deferred:false},{action:'ACTION3',returns:2,deferred:false}]};
  const render = (depth:number,otherInputs:number) => cavityAccessChoice({strategy:'compare_access_to_slot',command,
    slots:2,openings:boxes,frontier:{comparison:{...comparison,otherInputs},depth}} as never,['a']);
  const direct=render(0,2);
  assert.match(renderSentence(direct.clause),/Right, Down, and Left are the untested commands in this arrangement.*Right and Down have 1 recorded test each in earlier arrangements.*ranks Right first/);
  assert.match(renderSentence(direct.expected!),/pixel \(2, 13\) and pixel \(2, 16\).*during the animation.*stays outside/);
  for (const other of [render(1,2),render(0,3)]) assert.doesNotMatch(renderSentence(other.clause),/are the untested commands/);
});
