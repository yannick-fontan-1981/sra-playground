import assert from 'node:assert/strict';
import test from 'node:test';
import { symbolicDigest } from '../src/logos-engine/v6-hash.ts';
import { explainPushAccessStep } from '../src/sic/observed-push-access.ts';
import { pushAccessFinding } from '../src/sic/push-access-clarity.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

function chain(vertical = false, contradict = false) {
  const point = (x: number, y: number) => vertical ? [y,x] : [x,y];
  const cell = (x: number, y = 0) => point(x,y).join(',');
  const board = (shift: number) => {
    const rows = Array.from({ length: 10 }, () => Array(10).fill(0));
    for (const [x, y, width, ink] of [[shift,0,2,1],[2+shift,contradict ? shift : 0,4,2],[0,6,2,2]])
      for (let i = x; i < x+width; i++) for (let j = y; j < y+2; j++) {
        const [col, row] = point(i,j);
        rows[row][col] = ink;
      }
    return rows;
  };
  const before = board(0), after = board(2), stamp = rows => 'r:frame:' + symbolicDigest(rows).slice(0,16);
  const beforeRef = stamp(before), afterRef = stamp(after), family = 'sic_public_input_exploration';
  const pose = x => ({ actor:cell(x), bodies:[cell(x+2),cell(x+4),cell(0,6)], supports:[] });
  const command = vertical ? 2 : 4, marks = [cell(0,6)], gates = [cell(6,6)];
  const step = { command:{action_ref:'ACTION'+command}, pushed:true, after:pose(2) };
  const plan = { start:pose(0), steps:[step], selection:{commands:12,firstPush:0,basis:'regular'},
    goal:cell(8,8), field:{marks,gates}, evidence:['proof'] };
  const choice = { ...explainPushAccessStep(plan as any,0).choice, capturedAt:{stepIndex:0,observationRef:beforeRef} };
  const observationFacts = { schema:'sic.push-access.return.v1', family, beforeRef, afterRef, before:pose(0), after:step.after,
    delta:point(2,0), marks, pressure:{ref:'proof',closed:'c',open:'o'}, gates:[{at:gates[0],before:'c',after:'c'}] };
  const receipt = { command, fromLevel:1,toLevel:1, nativeCheck:{family,matched:true,reason:'push_access_step_confirmed',
    observationRef:afterRef, observationFacts} };
  const read = () => {
    const result = pushAccessFinding(receipt as any, choice as any, { before, after });
    assert.ok(isReasoningClause(result));
    return renderSentence(result!, ['#000000','#ef4141','#8b5a2b']);
  };
  return { choice, read, after };
}

test('A chain clears the first square, with the far end and the held plate checked separately', () => {
  for (const vertical of [false,true]) {
    const { choice, read, after } = chain(vertical);
    assert.match(renderSentence(choice.clause), vertical
      ? /Down can push 2 blocks one cell to clear the square at pixel \(1, 3\) for the controlled piece/
      : /Right can push 2 blocks one cell to clear the square at pixel \(3, 1\) for the controlled piece/);
    assert.match(renderSentence(choice.expected!), /Check that the controlled piece reaches .* and the block at pixel .* moves to pixel .*Check that 2 blocks advance one cell/);
    const words = read();
    assert.match(words, /2 blocks advanced one cell\. The last block moved from .* to .*plate at pixel .* remained occupied/);
    assert.match(words, /A red shape at pixel .* and a brown shape at pixel .* shifted 2 pixels .*Direct control of these shapes remains unconfirmed/);
    assert.equal(words.match(/shifted/g)?.length, 1);
    assert.match(words, vertical ? /2 pixels down/ : /2 pixels right/);
    after[9][9] = 5;
    assert.doesNotMatch(read(), /shifted/);
  }
});

test('Two visible shifts in different directions never imply a common displacement', () => {
  const { read } = chain(false,true);
  assert.doesNotMatch(read(), /shifted/);
});
