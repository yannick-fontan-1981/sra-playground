import assert from 'node:assert/strict';
import test from 'node:test';
import { jointSlideChoice } from '../src/sic/choice-motion-rationales.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { explainSlide, measureSlide, slideFinding } from '../src/sic/slide-projection-clarity.ts';

function trial(horizontal = false, stale = false, refuted = false) {
  const beforeRef = 'review:epoch:2:revision:8:frame:abcd', afterRef = 'review:epoch:2:revision:9:frame:efab';
  const pt = (x,y) => horizontal ? [y,x] : [x,y];
  const direction = pt(0,1), input = horizontal ? 'ACTION4' : 'ACTION2';
  const board = { pitch: 1, origin: [0,0], width: 9, height: 9, colored: { at: pt(1,2), ink: 1 }, open: pt(2,4) };
  const patrol = x => ({ at: pt(x,5), side: 3, direction: pt(1,0), ink: 3, markerInk: 4 });
  const world = (y,x) => ({ pieces: [{ at: pt(1,y), ink: 1 }, { at: pt(2,3), ink: 2 }], patrols: [patrol(x)] });
  const draw = (y,x) => {
    const rows = Array.from({ length: 9 }, () => Array(9).fill(0));
    const put = ([x,y],ink) => rows[y][x] = ink;
    for (const p of world(y,x).pieces) put(p.at,p.ink);
    for (let r = 4; r <= 6; r++) for (let c = x-1; c <= x+1; c++) put(pt(c,r),3);
    put(pt(x+1,5),4);
    return rows;
  };
  const local = { board, world: world(7,5) };
  const step = { input, direction, next: world(1,6), distance: 5, goal: 'settle', crossedSeam: true };
  const boards = { before: draw(stale ? 1 : 7,5), after: draw(refuted ? 2 : 1,6),
    frames: (stale ? [1,1,1] : [8,0,1]).map(y => draw(y,6)) };
  const base = jointSlideChoice({ before: local.world, projected: step.next, model: { board },
    moved: 1, phaseChanges: true, goal: step.goal, multiple: true, distance: step.distance, crossesSeam: true }, [beforeRef]);
  const choice = captureChoiceRationale(explainSlide(base, local, step, boards.before),
    { observationRef: beforeRef, sequence: 7, level: 2, stepIndex: 0 });
  const observationFacts = measureSlide(local,step,beforeRef,afterRef,boards.before,boards.after,boards.frames);
  const receipt = { command: horizontal ? 4 : 2, nativeCheck: { family: 'sic_cavity_access', observationRef: afterRef,
    matched: !refuted, reason: refuted ? 'slide_projection_refuted' : 'slide_projection_confirmed', observationFacts } };
  const render = clause => renderSentence(clause, ['#000000','#ff0000','#00ff00','#0000ff','#ffffff']);
  return { boards, choice, why: render(choice.clause), check: render(choice.expected),
    result: () => slideFinding(receipt,choice,boards), render };
}

test('The second actor retains its own uncertainty and the obstacle requires its full footprint', () => {
  for (const horizontal of [false,true]) {
    const t = trial(horizontal);
    assert.match(t.why,/obstacle at .*before the slide/);
    const pose = horizontal ? /center at row 7, column 6 and a downward heading/ : /center at row 6, column 7 and a rightward heading/;
    assert.match(t.check,pose);
    const result = t.render(t.result());
    assert.match(result,pose);
    assert.match(result,/piece at .* moved from the edge .*opposite edge/);
    assert.match(result,horizontal ? /crossing of the .*piece at row 3, column 4 remained unconfirmed/ :
      /crossing of the .*piece at row 4, column 3 remained unconfirmed/);
    t.boards.after[horizontal ? 7 : 5][horizontal ? 5 : 7] = 3;
    assert.equal(t.result(),undefined);
  }
});

test('An occupied destination and an incorrect stop have different evidence', () => {
  const t = trial(false,true);
  assert.match(t.why,/model predicts .*but the center/);
  assert.match(t.check,/center .*row 2, column 2 changes during the animation/);
  assert.match(t.render(t.result()),/did not match .*before Down.*remained unchanged.*unconfirmed/);
  assert.doesNotMatch(t.render(t.result()),/moved from the edge/);
  const u = trial(false,false,true);
  assert.match(u.render(u.result()),/matched the prediction before Down.*did not match .*after Down.*ended this route/);
});
