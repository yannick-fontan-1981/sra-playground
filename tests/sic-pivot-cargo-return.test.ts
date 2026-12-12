import { createSicPivotCargo, learnPivotCargoId } from '../src/sic/pivot-cargo.ts';
import assert from 'node:assert/strict';
import test from 'node:test';
import { measurePivotCargo, pivotCargoFinding } from '../src/sic/pivot-cargo-return.ts';
import { renderSentence, isReasoningClause } from '../src/sic/reasoning-english.ts';

const palette = ['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC','#F93C31','#1E93FF','#88D8F1'];
const reference = 'sample:epoch:1:revision:5:frame:abcd';
const returned = 'sample:epoch:1:revision:6:frame:ffff';
const family = 'sic_pivot_cargo';
function fixture(intent = 'attach', split = true, dx = 0) {
  const grid = { origin:[1,1], pitch:5, core:0 };
  const actor = [2+dx,2], tile = [2+dx,3], rest = [2+dx,4];
  const moving = intent === 'move';
  const before = { actor, cargo: [split ? [rest,tile] : [tile], [[6,5]]] };
  const after = { actor: moving ? [1+dx,2] : actor,
    cargo: moving ? [[[1+dx,3]],[[6,5]]] : intent === 'turn' ? [[[1+dx,2]],[[6,5]]] : before.cargo };
  const paint = (pose,attached) => {
    const board = Array.from({length:40},()=>Array(40).fill(2));
    const draw = ([x,y],ink) => {
      for (let a=0; a<5; a++) for(let b=0; b<5; b++) board[1+5*y+b][1+5*x+a] = a===2 && b===2 ? 0 : ink;
    };
    draw(pose.actor,10);
    for (const [i,group] of pose.cargo.entries()) for (const p of group) draw(p, i ? 7 : attached && p !== rest ? 6 : 7);
    return board;
  };
  const first = paint(before,intent !== 'attach'), second = paint(after,intent !== 'drop');
  const revision = split ? {changed:[tile],resting:[rest],commands:17,groups:2} : undefined;
  const observed = measurePivotCargo(reference,returned,grid,before,after,first,second,revision);
  const forecast = { guard:'cargo_pose',intent,subject:0,grid,basis:'measured_operation',input:moving ? 'ACTION3' : 'ACTION5',
    actor:{ ink:10,before:actor,after:after.actor }, heldBefore:intent==='attach' ? -1 : 0,
    heldAfter:intent==='drop' ? -1 : 0, groups:before.cargo.map((cells,i)=>({before:cells,after:after.cargo[i],freeInk:7})),
    receivingCells:[tile] };
  const choice = structuredClone({ criterion:'cargo.'+intent+'_measured',capturedAt:{observationRef:reference,stepIndex:0},
    facts:{index:0,forecast,subject:0,intent,input:forecast.input} });
  const reason = split ? 'attachment_distinguishes_touching_loads' : {attach:'cargo_attachment_confirmed',
    move:'cargo_translation_confirmed',turn:'cargo_rotation_confirmed',drop:'cargo_delivery_confirmed'}[intent];
  const receipt = { command:moving ? 3 : 5, fromLevel:1,toLevel:1,
    nativeCheck:{ family,matched:true,reason,observationRef:returned,observationFacts:observed } };
  const read = () => pivotCargoFinding(receipt,choice,first,second);
  const text = () => { const c = read(); assert.ok(isReasoningClause(c)); return renderSentence(c,palette); };
  return {observed,choice,receipt,first,second,read,text};
}

test('A partial attachment distinguishes the two sets of sites and the new search result', () => {
  const a = fixture();
  assert.match(a.text(), /1 of 2 tiles changed from pink to magenta/);
  assert.match(a.text(), /tile at row 4, column 3 attached to the cyan piece/);
  assert.match(a.text(), /tile at row 5, column 3 kept its color and its position/);
  assert.match(a.text(), /2 separate groups.*new route with 17 commands/);
  const b = fixture('attach',true,1);
  b.observed.revision.commands = 13;
  assert.match(b.text(), /row 4, column 4.*13 commands/);
});

test('The same visual test covers a full attachment, transport, rotation and release', () => {
  assert.match(fixture('attach',false).text(), /stayed in place.*changed from pink to magenta/);
  assert.match(fixture('move',false).text(), /held tile directly below the cyan piece moved from row 4, column 3 to row 4, column 2.*kept its offset/);
  assert.match(fixture('turn',false).text(), /clockwise rotation moved the held tile to row 3, column 2/);
  assert.match(fixture('drop',false).text(), /stayed on the receiving cell.*returned to its pink resting color/);
});

test('A guard match cannot replace the two images or an actual split result', () => {
  for (const edit of [
    a => a.observed.beforeRef = returned, a => a.observed.afterRef = reference,
    a => a.observed.after.groups[0][1] = 7, a => a.observed.revision.resting.pop(),
    a => a.observed.revision.commands = 0, a => delete a.observed.revision,
    a => a.receipt.nativeCheck.reason = 'cargo_attachment_confirmed', a => a.receipt.toLevel++,
    a => a.receipt.command = 1, a => a.receipt.nativeCheck.matched = false,
    a => a.choice.facts.forecast.groups[0].after[1][1]++, a => a.second[16][11] = 7,
    a => a.second[26][31] = 1, a => a.first[16][11] = 6, a => a.second[18][13] = 3,
  ]) {
    const a = fixture();
    edit(a);
    assert.equal(a.read(),undefined);
  }
});

test('A move inside a longer prefix reads the immediately preceding pose in after', () => {
  const a = fixture('move',false);
  const f = a.choice.facts.forecast;
  const pose = x => ({ actor:[x,2], cargo:[[[x,3]],[[6,5]]], held:0, delivered:0 });
  const step = x => ({ input:'ACTION3',intent:'move',subject:0,next:pose(x) });
  const local = { layout:{ ...f.grid, actorColor:10, freeColors:[7,7] }, at:pose(3), steps:[step(2),step(1),step(0)] };
  const run = family => family.after({local,actions:local.steps},1,
    {observation_ref:reference,levels_completed:0}, {observation_ref:returned,levels_completed:0}, a.first,a.second);
  const check = run(createSicPivotCargo());
  assert.equal(check.matched,true);
  assert.equal(check.seal_prefix,false);
  assert.deepEqual(check.resolutionObservation,a.observed);
  assert.equal(run(createSicPivotCargo(learnPivotCargoId)).resolutionObservation,undefined);
});
