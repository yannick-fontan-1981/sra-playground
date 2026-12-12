import test from 'node:test';
import assert from 'node:assert/strict';
import { observedProbe } from '../src/sic/observed-probe.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import type { CapturedChoiceRationale } from '../src/sic/choice-rationale.ts';

const beforeRef = 'before', afterRef = 'after';
const decision = (criterion:string, facts:Record<string,unknown>) => ({
  criterion, facts, capturedAt:{ observationRef:beforeRef, level:2 }
}) as CapturedChoiceRationale;

test('navigation changes the visible group without eliminating hypotheses', () => {
  const point = [4,2] as const;
  const choice = decision('scope.known_navigation', { selected:{ point }, focus:[0,1,2], totalSites:4, possible:[0,1,2,3] });
  const nav = { schema:'sic.subset-experiment-return.v1', beforeRef, afterRef, point, total:4,
    candidatesBefore:4, candidatesAfter:4, completedLevel:null, phase:'navigation',
    navigation:{ visibleBefore:3, visibleAfter:2, newlyVisible:0 } };
  const read = (facts: typeof nav) => observedProbe(choice, facts, afterRef, false, 6, point);
  assert.match(renderSentence(read(nav)!), /from 3 cells to 2 cells.*kept all 4 candidates/i);
  assert.equal(read({ ...nav, candidatesAfter:2 }), undefined);
  assert.equal(read({ ...nav, point:[3,2] }), undefined);
  assert.equal(read({ ...nav, beforeRef:'other' }), undefined);
});

test('a unique match establishes immobility, an unmatched pair does not', () => {
  const previous = { value:5, size:2, boxes:[[4,3,5,4],[6,7,7,8]] };
  const choice = decision('coupled_clarity.measure_direction', { input:'ACTION4', kind:'probe', previous:previous.boxes });
  const facts = { schema:'sic.pair-probe-return.v1', beforeRef, afterRef, previous, command:'ACTION4',
    detected:[previous], match:{ boxes:previous.boxes, deltas:[[0,0],[0,0]] } };
  const render = (f: Record<string, unknown>) => observedProbe(choice, f, afterRef, false, 4);
  assert.match(renderSentence(render(facts)!), /\(4, 5\) stayed in place.*\(8, 7\) stayed in place/);
  assert.equal(render({ ...facts, detected:[] }), undefined);
  const unknown = renderSentence(render({ ...facts, detected:[], match:null })!);
  assert.match(unknown, /did not confirm a unique correspondence/);
  assert.doesNotMatch(unknown, /stayed/);
  assert.equal(render({ ...facts, match:{ ...facts.match, deltas:[[1,0],[0,0]] } }), undefined);
});

test('a mixed fill is a failed prediction even when the surrounding pattern stayed intact', () => {
  const point = [5,3];
  const choice = decision('field-repair.model-consensus-and-independent-rewrite.v1', { point, before:3, expected:6 });
  const data = { schema:'sic.mixed-fill-return.v1', beforeRef, afterRef, point, size:[3,3], value:3,
    expected:6, inks:[6,3], outside:2, otherChanges:0, commandPoint:[6,4] };
  const clause = observedProbe(choice,data,afterRef,false,6,[6,4])!;
  assert.match(renderSentence(clause), /2 colors.*did not appear.*rest of the pattern stayed unchanged.*outside the pattern/i);
  assert.equal(observedProbe(choice,{ ...data, inks:[6,6] },afterRef,false,6,[6,4]), undefined);
  assert.equal(observedProbe(choice,data,afterRef,false,6,[10,7]), undefined);
});

test('a period of two cannot distinguish left from right', () => {
  const choice = decision('input.encounter_order.input_order', {});
  const profile = { schema:'sic.periodic-profile-return.v1', beforeRef, afterRef,
    layout:{ selectors:[[0,0,1,1],[2,0,3,1]], buttons:[[4,0,5,1],[6,0,7,1]], colors:[1,2],
      gauges:[{ x:0,base:8,height:5,box:[0,7,1,8] }], top:2,bottom:6 },
    before:{ profiles:[[1,2],[0,1,0]], selected:0, totals:[1] },
    returned:{ profiles:[[2,1],[0,1,0]], selected:0, totals:[2] },
    actualShifts:[1,0], expectedShifts:null, expectedSelected:0, predictionMatched:true, frameIndex:null,
    completedLevel:null,reverseWasKnown:false,reverseTestedHere:false,remainingReverseUnconfirmed:false };
  const facts = { schema:'sic.profile-direction-return.v1', beforeRef, afterRef, command:'ACTION3', profile };
  const text = renderSentence(observedProbe(choice,facts,afterRef,false,3)!);
  assert.match(text, /Both directions produce the same pattern.*1 of 5 pixels to 2 of 5 pixels/);
  assert.doesNotMatch(text,/leftward|rightward/);
  assert.equal(observedProbe(choice,{ ...facts, profile:{ ...profile, actualShifts:[-1,0] } },afterRef,false,3), undefined);
  assert.equal(observedProbe(choice,facts,afterRef,false,4), undefined);
});
