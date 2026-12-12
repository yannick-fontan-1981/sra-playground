import assert from 'node:assert/strict';
import test from 'node:test';
import { cargoExpectedClause, type CargoStepForecast } from '../src/sic/choice-cargo-expectation.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { cargoChoiceRationale, type CargoChoiceFacts } from '../src/sic/choice-pivot-cargo-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

function rotation(): CargoChoiceFacts {
  return { intent: 'turn', input: 'ACTION5', subject: 0, known: true,
    at: { actor: [8, 0], cargo: [[[8, 1]]], held: 0, delivered: 0 },
    next: { actor: [8, 0], cargo: [[[7, 0]]], held: 0, delivered: 0 },
    nextInteraction: { intent: 'drop', subject: 0, actor: [2, 2], cargo: [[[1, 2]]] },
    placement: [[1, 2]], destinations: [['1,2']], pivot: ['8,0'], floor: ['8,0','7,0','8,1','1,2','2,2'],
    approach: 9, fitsAfterTurn: false, turningCell: true, index: 7, totalSteps: 18 };
}
const explain = (facts: CargoChoiceFacts) => {
  const before = structuredClone(facts);
  const choice = cargoChoiceRationale(facts, ['before']);
  assert.deepEqual(choice.facts, before);
  assert.deepEqual(facts, before);
  assert.deepEqual(choice.evidence, ['before']);
  assert.ok(isReasoningClause(choice.clause));
  const text = renderSentence(choice.clause);
  assert.doesNotMatch(text, /1 of 1 tiles|undefined|NaN/);
  return text;
};

test('a one-tile turn preserves its side at the planned release, not a new footprint', () => {
  const text = explain(rotation());
  assert.match(text, /marked cell at row 1, column 9/);
  assert.match(text, /from row 2, column 9 to the free cell at row 1, column 8 directly to the left/);
  assert.match(text, /same offset should align the tile with the receiving cell at row 3, column 2 when the controlled piece reaches row 3, column 3/);
  assert.doesNotMatch(text, /current orientation does not match|receiving cells|compatible route/);
  const mirrored = rotation();
  mirrored.at = { ...mirrored.at, actor: [4, 3], cargo: [[[4, 2]]] };
  mirrored.next = { ...mirrored.next, actor: [4, 3], cargo: [[[5, 3]]] };
  mirrored.pivot = ['4,3']; mirrored.placement = [[5, 7]]; mirrored.destinations = [['5,7']];
  mirrored.floor = ['4,3','4,2','5,3','4,7','5,7'];
  mirrored.nextInteraction = { intent: 'drop', subject: 0, actor: [4,7], cargo: [[[5,7]]] };
  assert.match(explain(mirrored), /directly to the right.*same offset.*row 8, column 6.*row 8, column 5/);
});

test('a further turn or missing delivery proof never earns the direct alignment claim', () => {
  for (const change of [
    (f: CargoChoiceFacts) => { f.nextInteraction!.actor = [1,3]; },
    (f: CargoChoiceFacts) => { f.nextInteraction!.subject = 1; },
    (f: CargoChoiceFacts) => { f.nextInteraction!.cargo = [[[2,3]]]; },
    (f: CargoChoiceFacts) => { f.destinations = [['0,3']]; },
    (f: CargoChoiceFacts) => { f.at.cargo = [[[8,2]]]; },
    (f: CargoChoiceFacts) => { delete f.placement; },
    (f: CargoChoiceFacts) => { delete f.nextInteraction; },
  ]) {
    const f = rotation(); change(f); assert.doesNotMatch(explain(f), /same offset/);
  }
  const more = rotation();
  more.nextInteraction = { intent: 'turn', subject: 0, actor: [4,3], cargo: [[[4,2]]] };
  const why = explain(more);
  assert.match(why, /later rotation at row 4, column 5.*planned destination.*row 3, column 2/);
  assert.doesNotMatch(why, /same offset/);
});

test('one reachable undelivered load is counted by group and does not guarantee attachment', () => {
  const f = rotation();
  f.intent = 'attach'; f.known = false;
  f.at = { actor: [2, 2], cargo: [[[2, 3]], [[3, 2]]], held: -1, delivered: 2 };
  f.next = { ...f.at, held: 0 };
  f.nextInteraction = { intent: 'turn', subject: 0, actor: [8,0], cargo: [[[7,0]], [[3,2]]] };
  const why = explain(f);
  assert.match(why, /touches 1 unplaced group.*Check whether Space attaches the adjacent tile at row 4, column 3.*rotation at row 1, column 9.*receiving cell at row 3, column 2/);
  assert.doesNotMatch(why, /attached|attachment of 1|receiving cells/);
  f.at.delivered = 0;
  assert.doesNotMatch(explain(f), /touches 1 unplaced group/);
  f.at.cargo = [[[2,3],[3,3],[3,2]]];
  assert.match(explain(f), /touches 1 unplaced group.*adjacent group/);
});

test('the actor reaches the pivot while its tile occupies a different cell, then releases on one receiver', () => {
  const f = rotation();
  f.intent = 'move'; f.input = 'ACTION4';
  f.at = { ...f.at, actor: [7,0], cargo: [[[7,1]]] };
  f.next = { ...f.next, actor: [8,0], cargo: [[[8,1]]] };
  f.nextInteraction = { intent: 'turn', subject: 0, actor: [8,0], cargo: [[[7,0]]] };
  f.approach = 1;
  assert.match(explain(f), /reach the marked cell at row 1, column 9 to rotate the held tile.*free cell at row 1, column 8.*planned destination.*row 3, column 2/);
  f.intent = 'drop'; f.input = 'ACTION5';
  f.at = { actor: [2,2], cargo: [[[1,2]]], held: 0, delivered: 0 };
  f.next = { ...f.at, held: -1, delivered: 1 };
  delete f.nextInteraction;
  assert.match(explain(f), /held tile occupies the receiving cell at row 3, column 2, so Space can release it in place/);
  f.known = false;
  assert.match(explain(f), /Space may release it in place/);
});

test('equally long approaches name both starts without inventing a strict advantage', () => {
  const f = rotation();
  f.intent = 'move'; f.input = 'ACTION2'; f.approach = 7;
  f.approachComparison = { plannedMoves: 7, shortestAlternative: 7, stance: [2,2], otherInputs: ['ACTION3'] };
  const why = explain(f);
  assert.match(why, /7 moves when the route begins with Down.*7 moves.*when the route begins with Left/);
  assert.doesNotMatch(why, /no other direction|fewer moves/i);
});

test('only a fresh, evidenced split of the held group explains the revised plan', () => {
  const before = 'session:epoch:2:revision:9:frame:abcd', after = 'session:epoch:2:revision:10:frame:dead';
  const f = rotation();
  f.at.cargo.push([[8,2],[8,3]]);
  f.index = 0; f.plan = { length: f.totalSteps, method: 'compare_placements' };
  f.recentSplit = { beforeRef: before, afterRef: after, subject: 0, changed: [[8,1]], resting: [[8,2],[8,3]] };
  const why = (g: CargoChoiceFacts, evidence = [after, before]) => {
    const raw = cargoChoiceRationale(g, evidence);
    const bound = captureChoiceRationale(raw, { observationRef: after, sequence: 8, level: 2, stepIndex: 0 });
    assert.ok(bound);
    return renderSentence(bound.clause);
  };
  assert.match(why(f), /Action 8 showed that 1 of 3 tiles changed color, so SIC revised the plan.*complete route of 18 commands uses the fewest commands among the compared routes/);
  assert.doesNotMatch(why(f, [after]), /revised/);
  assert.doesNotMatch(why(f, [before, after]), /revised/);
  assert.doesNotMatch(why({ ...f, index: 1 }), /revised|compared routes/);
  assert.doesNotMatch(why({ ...f, totalSteps: 17 }), /revised|compared routes/);
  for (const patch of [{ subject: 1 }, { beforeRef: after }, { changed: [[8,2]] as [number,number][] },
    { resting: [[8,1],[8,3]] as [number,number][] }, { resting: [[1,3]] as [number,number][] }]) {
    assert.doesNotMatch(why({ ...f, recentSplit: { ...f.recentSplit, ...patch } }), /revised/);
  }
});

test('a matching footprint can still be on the opposite side of the actor at release', () => {
  const f: CargoChoiceFacts = { ...rotation(),
    at: { actor: [6,4], held: 0, delivered: 0, cargo: [[[6,3],[6,2],[6,1]]] },
    next: { actor: [6,4], held: 0, delivered: 0, cargo: [[[7,4],[8,4],[9,4]]] },
    pivot: ['6,4','6,2'], fitsAfterTurn: true, placement: [[3,3],[2,3],[1,3]],
    destinations: [['3,3','2,3','1,3']], nextInteraction: { intent: 'turn', subject: 0,
      actor: [6,2], cargo: [[[6,3],[6,4],[6,5]]] }, turnPath: { releaseActor: [4,3], pivots: [[6,2],[6,2]] } };
  assert.match(explain(f), /projected orientation matches.*directly to the right.*but the planned release requires.*directly to the left of the controlled piece at row 4, column 5.*2 additional rotations at row 3, column 7/);
  for (const change of [
    (g: CargoChoiceFacts) => { g.turnPath!.releaseActor = [0,3]; },
    (g: CargoChoiceFacts) => { g.turnPath!.pivots.pop(); },
    (g: CargoChoiceFacts) => { g.turnPath!.pivots[1] = [0,0]; },
    (g: CargoChoiceFacts) => { g.nextInteraction!.cargo[0]![1] = [7,4]; },
    (g: CargoChoiceFacts) => { g.destinations[0]!.pop(); },
    (g: CargoChoiceFacts) => { delete g.turnPath; },
  ]) {
    const changed = structuredClone(f); change(changed);
    assert.doesNotMatch(explain(changed), /additional rotations|directly to the left/);
  }
});

test('a lateral approach names the blocked tile and the later input without ruling out the other side', () => {
  const f: CargoChoiceFacts = { ...rotation(), intent: 'move', input: 'ACTION3',
    at: { actor: [1,0], held: 0, delivered: 0, cargo: [[[1,1]],[[1,2],[1,3],[1,4]]] },
    next: { actor: [0,0], held: 0, delivered: 0, cargo: [[[0,1]],[[1,2],[1,3],[1,4]]] },
    nextInteraction: { intent: 'drop', actor: [1,7], subject: 0, cargo: [[[1,8]],[[1,2],[1,3],[1,4]]] },
    floor: ['1,0','0,0','1,1','0,1','1,2','1,3','1,4','1,7','1,8'],
    detour: { input: 'ACTION2', start: [0,0], conflict: { origin: [1,1], blocked: [1,2], occupied: true } },
    approachComparison: { plannedMoves: 9, stance: [1,7], shortestAlternative: 9, otherInputs: ['ACTION4'] } };
  assert.match(explain(f), /held tile at row 2, column 2 cannot enter the occupied cell at row 3, column 2 with Down.*Use Left to enable Down from row 1, column 1.*Left and Right tie at 9 moves/i);
  f.at.cargo[1]!.shift();
  assert.doesNotMatch(explain(f), /cannot enter/);
  f.detour!.conflict!.occupied = false;
  assert.doesNotMatch(explain(f), /cannot enter/);
  f.floor = f.floor.filter(p => p !== '1,2');
  assert.match(explain(f), /cannot enter the blocked cell at row 3, column 2/);
  delete f.detour;
  assert.doesNotMatch(explain(f), /cannot enter|enable Down/);
});


test('a bent group lists all three sites once, while a straight group keeps both end points', () => {
  const text = (points: [number,number][]) => {
    const forecast: CargoStepForecast = { guard: 'cargo_pose', basis: 'measured_operation', intent: 'attach', input: 'ACTION5',
      heldBefore: -1, heldAfter: 0, subject: 0, actor: { before: [0,6], after: [0,6], ink: 10 },
      grid: { origin: [7,6], pitch: 5, core: 0 }, receivingCells: [], groups: [{ before: points, after: points, freeInk: 11 }] };
    return renderSentence(cargoExpectedClause(forecast)!);
  };
  assert.match(text([[1,8],[0,8],[0,7]]), /at row 9, column 2, row 9, column 1, and row 8, column 1/);
  assert.match(text([[0,9],[0,8],[0,7]]), /between row 8, column 1 and row 10, column 1/);
});
