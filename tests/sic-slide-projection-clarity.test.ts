import assert from 'node:assert/strict';
import test from 'node:test';
import { jointSlideChoice } from '../src/sic/choice-motion-rationales.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { measuredFinding } from '../src/sic/measured-finding.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { explainSlide, measureSlide } from '../src/sic/slide-projection-clarity.ts';

function make({ stale = true, refuted = false, pitch = 2, ink = 6, sideways = false, second = false, placement = 3 } = {}) {
  const beforeRef = 'review:epoch:2:revision:8:frame:abcd', afterRef = 'review:epoch:2:revision:9:frame:efab';
  const family = 'sic_cavity_access';
  const cell = k => sideways ? [k,1] : [1,k];
  const from = cell(3), to = cell(1), input = sideways ? 'ACTION4' : 'ACTION2';
  const board = { pitch, width: 5, height: 5, origin: [1,2], colored: { at: cell(2), ink },
    ...(second ? { open: [4,4] } : {}) };
  const draw = k => {
    const rows = Array.from({length: 20}, () => Array(20).fill(0));
    for (const [x,y] of [cell(k), ...(second ? [[4,3]] : [])]) {
      for (let u = 0; u < pitch; u++) for (let v = 0; v < pitch; v++) rows[2+y*pitch+v][1+x*pitch+u] = ink;
    }
    return rows;
  };
  const world = at => ({ pieces: [{ at, ink }, ...(second ? [{ at:[4,3], ink }] : [])], patrols: [] });
  const local = { board, world: world(from) };
  const step = { input, direction: sideways ? [1,0] : [0,1], next: world(to), distance: 8, goal: 'settle',
    crossedSeam: true, nextPlacement: second ? { openings: [cell(2)], moves: placement } : undefined };
  const base = jointSlideChoice({ before: local.world, projected: step.next, model: { board }, moved: 1,
    goal: step.goal, multiple: second, distance: step.distance, crossesSeam: true }, [beforeRef]);
  const boards = { before: draw(stale ? 1 : 3), after: draw(refuted ? 2 : 1),
    frames: (stale ? [1,1,1] : [4,0,1]).map(draw) };
  const projected = explainSlide(base, local, step, boards.before);
  const choice = captureChoiceRationale(projected, { observationRef: beforeRef, sequence: 7, level: 2, stepIndex: 0 });
  assert.ok(choice?.expected);
  const plan = { family, resolutionEvidence: { choice } };
  const facts = measureSlide(local, step, beforeRef, afterRef, boards.before, boards.after, boards.frames);
  const receipt = { sequence: 8, command: sideways ? 4 : 2, sessionId: 'review', fromLevel: 2, toLevel: 2,
    nativeCheck: { observationRef: afterRef, boardFingerprint: 'efab', family, matched: !refuted,
      reason: refuted ? 'slide_projection_refuted' : 'slide_projection_confirmed', observationFacts: facts } };
  return { plan, receipt, facts, boards, why: renderSentence(choice.clause), check: renderSentence(choice.expected),
    observed: () => measuredFinding(receipt, plan, false, boards) };
}

test('Agreement at an occupied destination does not establish movement from a stale start', () => {
  const a = make();
  assert.match(a.why, /model predicts .*row 4, column 2/);
  assert.match(a.check, /row 4, column 2.*animation.*row 2, column 2/);
  const report = renderSentence(a.observed());
  assert.match(report, /row 4, column 2 did not match .*before Down/);
  assert.match(report, /row 2, column 2 showed the expected color before Down.*remained unchanged.*unconfirmed/);
  assert.doesNotMatch(report, /moved|stopped|reached/);
});

test('Observed edge transition and refuted final prediction are independent', () => {
  for (const sideways of [true, false]) for (const refuted of [true, false]) {
    const a = make({ stale:false, sideways, refuted, pitch: sideways ? 3 : 2, ink: sideways ? 3 : 9 });
    const report = renderSentence(a.observed());
    assert.match(report, /moved from the edge .*to the opposite edge/);
    assert.equal(report.includes('SIC ended this route'), refuted);
    a.boards.frames[0] = a.boards.before;
    assert.match(renderSentence(a.observed()), /remained unconfirmed/);
  }
  assert.match(renderSentence(make({ refuted:true }).observed()), /did not match.*did not match.*ended this route/);
});

test('Missing, altered or foreign measurements cannot produce a stationary animation report', () => {
  for (const change of [
    a => a.boards.frames[0][5][4] = 4, a => a.boards.frames.pop(), a => delete a.boards.frames,
    a => a.facts.initial[1]++, a => a.facts.settled[0]++, a => a.facts.afterRef = a.facts.beforeRef,
    a => a.receipt.command++, a => a.receipt.toLevel++, a => delete a.receipt.nativeCheck.observationFacts,
    a => a.receipt.nativeCheck.matched = false, a => a.plan.resolutionEvidence.choice.evidence = [],
    a => a.receipt.nativeCheck.family = 'other',
  ]) {
    const a = make();
    change(a);
    assert.equal(a.observed(), undefined);
  }
});

test('Placement and joint occupancy have separate horizons from the same decision', () => {
  for (const placement of [2, 5]) {
    const a = make({ second:true, stale:false, placement });
    assert.ok(a.why.includes('in ' + placement + ' commands'));
    assert.match(a.why, /together in 8 commands/);
    assert.match(a.check, /row 4, column 5 stays in place/);
  }
});
