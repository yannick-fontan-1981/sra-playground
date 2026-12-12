import test from 'node:test';
import assert from 'node:assert/strict';
import { actorRelayFinding, measureRelayReturn } from '../src/sic/actor-relay-return.ts';
import type { DirectionalReturn } from '../src/sic/directional-return.ts';
import type { CapturedChoiceRationale } from '../src/sic/choice-rationale.ts';
import { action, renderSentence } from '../src/sic/reasoning-english.ts';

test('A role comparison requires a changed tile and the native reading of the final image', () => {
  const beforeRef = 'session:epoch:1:revision:1:frame:a', afterRef = 'session:epoch:1:revision:2:frame:b';
  const grid = { pitch:2, phase:[0,0] as const, mask:[0,1,2], floor:1 };
  const a = [0,0], b = [1,0], c = [2,0];
  const before = [[2,0,3,3,7,7],[2,1,3,1,7,1]];
  const after = [[1,1,3,3,2,0],[1,1,3,1,2,1]];
  const boards = { before, after, frames:[before,after] };
  const seen = { actors:[c,b], support:[], subject:[], reflector:[], load:[] };
  function read(reading:unknown, expected = [c], frames = boards.frames, recheckedSupport?:unknown, stepIndex = 0) {
    const groups = ['load','reflector','support','subject'].map(kind =>
      ({ kind, before:kind === 'support' ? expected : [], after:kind === 'support' ? expected : [] }));
    const forecast = { kind:'pose', guard:'relay_pose', fields:[], groups,
      actors:[{ ink:2, from:a, to:c }, { ink:3, from:b, to:b }] };
    const choice: CapturedChoiceRationale = {
      schema:'sic.choice.v1', clause:action('move'), criterion:'actors.follow_required_route', evidence:[beforeRef],
      capturedAt:{ level:1, sequence:0, stepIndex, observationRef:beforeRef },
      facts:{ actor:2, command:'ACTION4', from:a, to:c, forecast },
    };
    const proof = measureRelayReturn(choice, grid, beforeRef, afterRef, { ...boards, frames }, false)!;
    assert.ok(proof);
    const result = actorRelayFinding(choice, {
      sessionId:'session', sequence:1, command:4, fromLevel:1, toLevel:1,
      nativeCheck:{ family:'sic_observed_actor_composition', matched:false, reason:'actor_outcome_contradicted',
        observationRef:afterRef, observationFacts:{ ...proof, reading, recheckedSupport } },
    } as DirectionalReturn, false, { ...boards, frames });
    assert.ok(result);
    return renderSentence(result);
  }
  // A missing role reading permits only the visible overlap. It does not
  // establish a lost foothold or give a cause for the failed board check.
  assert.match(read(undefined), /did not confirm the predicted board.*covers the pattern of the expected foothold at row 1, column 3/);
  const recheck = { at:c, first:[], later:[c], pattern:[7,7,7,1] };
  assert.match(read(undefined,[c],boards.frames,recheck,1),
    /covers the pattern.*The first check did not confirm the foothold, but SIC identified it from the recorded pattern.*revise the route/);
  for (const report of [{ ...recheck, at:a }, { ...recheck, first:[c] }, { ...recheck, later:[] },
    { ...recheck, pattern:[7,7,7,7] }, { ...recheck, later:[c,c] }])
    assert.doesNotMatch(read(undefined,[c],boards.frames,report,1), /recorded pattern/);
  assert.doesNotMatch(read(undefined,[c],boards.frames,recheck), /recorded pattern/);
  assert.doesNotMatch(read(seen,[c],boards.frames,recheck,1), /recorded pattern/);
  for (const text of [read(undefined,[]),read(seen),read(undefined,[c],[after,after])])
    assert.doesNotMatch(text, /covers the pattern/);
  assert.match(read(seen), /Both positions matched.*did not confirm the expected foothold at row 1, column 3.*revise the route/);
  assert.match(read({ ...seen, support:[a] },[]), /identified an unexpected foothold at row 1, column 1/);
  for (const text of [
    read(undefined), read(seen,[b]), read({ ...seen, actors:[b,c] }), read({ ...seen, support:[a] }),
    read({ ...seen, support:[c,c] }), read(seen,[c],[after,after]),
  ]) assert.match(text, /did not confirm the predicted board/);
});

test('Only the unique moving motif can contradict a stationary pattern forecast', () => {
  const b = 's:epoch:1:revision:1:frame:a', a = 's:epoch:1:revision:2:frame:b';
  const grid = { pitch:2, phase:[0,0] as const, mask:[0,1,2], floor:1 };
  const from = [0,0], to = [2,0], fixed = [1,0], site = [0,1];
  const groups = ['load','reflector','support','subject'].map(kind => {
    const sites = kind === 'subject' ? [site] : [];
    return { kind, before:sites, after:sites };
  });
  const forecast = { kind:'pose', guard:'relay_pose', fields:[], groups,
    actors:[{ ink:2, from, to }, { ink:3, from:fixed, to:fixed }] };
  const choice: CapturedChoiceRationale = {
    schema:'sic.choice.v1', clause:action('move'), criterion:'actors.follow_required_route', evidence:[b],
    capturedAt:{ level:1, sequence:0, stepIndex:0, observationRef:b },
    facts:{ actor:2, command:'ACTION4', from, to, forecast },
  };
  function motif(...xs:number[]) {
    const rows = [Array(6).fill(1),Array(6).fill(1)];
    for (const x of xs) { rows[0]!.splice(x,2,6,7); rows[1]!.splice(x,2,7,6); }
    return rows;
  }
  const origin = [[2,0,3,3,7,7],[2,1,3,1,7,1]];
  function render(first:number[], final:number[]) {
    const before = [...origin,...motif(0)];
    const after = [[1,1,3,3,2,0],[1,1,3,1,2,1],...motif(...final)];
    const boards = { before, after, frames:[[...origin,...motif(...first)], [...origin,...motif(2)], after] };
    const observationFacts = measureRelayReturn(choice, grid, b, a, boards, false)!;
    const result = actorRelayFinding(choice, {
      sessionId:'s', sequence:1, command:4, fromLevel:1, toLevel:1,
      nativeCheck:{ family:'sic_observed_actor_composition', matched:false, reason:'actor_outcome_contradicted',
        observationRef:a, observationFacts },
    } as DirectionalReturn, false, boards);
    return renderSentence(result!);
  }
  assert.match(render([1],[]), /stationary pattern.*Frame 1 shows a rightward shift of 1 pixel.*Frame 3 shows no matching pattern/);
  for (const text of [render([1,4],[]),render([1],[0]),render([0],[])]) assert.doesNotMatch(text,/shift/);
});
