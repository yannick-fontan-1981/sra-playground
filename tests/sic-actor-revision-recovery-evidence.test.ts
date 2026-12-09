import assert from 'node:assert/strict';
import test from 'node:test';
import { withActorRevisionRecoveryEvidence, type ActorRevisionRecoveryDetail } from '../src/sic/actor-revision-recovery-evidence.ts';
import { actorRevisionRecoveryCause } from '../src/sic/choice-actor-revision-recovery.ts';
import { actorStopRationale } from '../src/sic/choice-actor-rationales.ts';
import { selectRecoveryRationale } from '../src/sic/choice-recovery-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

const prior = 'revision-proof:epoch:1:revision:3:frame:abc3';
const current = 'revision-proof:epoch:1:revision:8:frame:abc8';
const at = { observationRef: current, level: 1, sequence: 7, stepIndex: 0 };
function detail(dx = 0, dy = 0): ActorRevisionRecoveryDetail {
  const cell = (x: number, y: number) => [x + dx, y + dy] as const;
  return {
    schema: 'sic.actor-revision-recovery.v1',
    baseline: { observation: prior, reflectors: [{ at: cell(3, 5), arms: [[1, 0], [0, -1]] }] },
    current: { observation: current, reflectors: [{ at: cell(2, 5), arms: [[1, 0], [0, -1]] }] },
    grid: { phase: [2, 2], pitch: 3 }, checkedArrangements: 2, goals: [cell(11, 5), cell(11, 8)],
    searches: [prior, current].map((observation, index) => ({ observation,
      actors: [cell(1, 3), cell(1, 6)], reflectors: [cell(3 - index, 5)],
      goals: [cell(11, 5), cell(11, 8)], returnedMoves: 0, atDestinations: false,
      attempts: [{ maxNodes: 100, cancelAdjacentSubjects: false, returnedMoves: 0, result: 'model_exhausted' }] })),
    gateLaws: [
      { control: cell(4, 1), passage: cell(7, 4), closedWhenOccupied: false, evidence: [prior, current], provisional: false },
      { control: cell(4, 1), passage: cell(9, 6), closedWhenOccupied: true, evidence: [prior, current], provisional: false },
    ],
  };
}
function source(value: ActorRevisionRecoveryDetail) {
  return withActorRevisionRecoveryEvidence(actorStopRationale({ reason: 'revision_restart',
    checked: value.checkedArrangements, previousMirrors: 'opaque earlier key', currentMirrors: 'opaque later key',
    laws: value.gateLaws.length }, [current]), value);
}
const select = (value: ActorRevisionRecoveryDetail) => selectRecoveryRationale(source(value), 'reset',
  { reason: 'sic_observed_motion_cycle', automatic: true, canUndo: false, canReset: true }, at);
const cause = (value: ActorRevisionRecoveryDetail) => actorRevisionRecoveryCause(source(value).facts);

test('revision recovery explains both opposite gate laws and transfers its locations with the observed board', () => {
  const selected = select(detail())!;
  const words = resolutionSentence(selected.clause, [], selected)!;
  assert.match(words, /reflector moved from row 6, column 4 to row 6, column 3/);
  assert.match(words, /did not find a route among 2 tested arrangements with the measured rules/);
  assert.match(words, /passage at row 5, column 8 stays open while the mark at row 2, column 5 stays occupied/);
  assert.match(words, /passage at row 7, column 10 stays open while the mark at row 2, column 5 stays empty/);
  assert.match(words, /keeps these rules for the next search/);
  assert.match(words, /resets level 1.*because it cannot undo the last command/);
  // The same evidence structure on a translated board must not retain any old anchor.
  const moved = renderSentence(cause(detail(5, 4))!);
  assert.match(moved, /reflector moved from row 10, column 9 to row 10, column 8/);
  assert.match(moved, /passage at row 9, column 13/);
  assert.doesNotMatch(moved, /row 6, column 4|row 2, column 5/);
});

test('provisional closure never becomes a verified opening after release', () => {
  const value = detail();
  const provisional = { ...value, gateLaws: [{ ...value.gateLaws[1]!, provisional: true }] };
  const words = renderSentence(cause(provisional)!);
  assert.match(words, /passage at row 7, column 10 was closed while the mark at row 2, column 5 was occupied/);
  assert.match(words, /did not verify the opening.*after the release/);
  assert.doesNotMatch(words, /stays open|measured rules/);
  assert.equal(cause({ ...provisional, gateLaws: [{ ...provisional.gateLaws[0]!, closedWhenOccupied: false }] }), undefined);
});

test('a search limit and an interrupted or successful search cannot establish exhausted route alternatives', () => {
  const value = detail();
  const limited = { ...value, searches: value.searches.map(search => ({ ...search,
    attempts: search.attempts.map(attempt => ({ ...attempt, result: 'state_limit' as const })) })) };
  const limitedWords = renderSentence(cause(limited)!);
  assert.match(limitedWords, /did not find a route among 2 tested arrangements/);
  assert.match(limitedWords, /2 searches reached the search limit/);
  assert.doesNotMatch(limitedWords, /impossible|cannot reach|no possible route/);
  for (const result of ['interrupted', 'route_found'] as const) {
    const moves = result === 'route_found' ? 3 : 0;
    const incomplete = { ...value, searches: [{ ...value.searches[0]!, returnedMoves: moves,
      attempts: [{ ...value.searches[0]!.attempts[0]!, result, returnedMoves: moves }] }, value.searches[1]!] };
    const words = renderSentence(cause(incomplete)!);
    assert.doesNotMatch(words, /did not find a route among/);
    assert.match(words, /tested 2 arrangements/);
  }
});

test('orientation changes are located independently without inventing identities between identical reflectors', () => {
  const value = detail();
  const rotated = { ...value, current: { observation: current,
    reflectors: [{ at: [2, 5] as const, arms: [[-1, 0] as const, [0, 1] as const] }] } };
  const words = renderSentence(cause(rotated)!);
  assert.match(words, /reflector at row 6, column 4 pointed in the rightward direction and the upward direction/);
  assert.match(words, /reflector at row 6, column 3 points in the leftward direction and the downward direction/);
  const ambiguous = { ...value,
    baseline: { observation: prior, reflectors: [...value.baseline.reflectors, { ...value.baseline.reflectors[0]!, at: [8, 9] as const }] },
    current: { observation: current, reflectors: [...value.current.reflectors, { ...value.current.reflectors[0]!, at: [9, 9] as const }] } };
  const sets = renderSentence(cause(ambiguous)!);
  assert.match(sets, /reflectors were at row 6, column 4 and row 10, column 9/);
  assert.match(sets, /reflectors are at row 6, column 3 and row 10, column 10/);
  assert.doesNotMatch(sets, /moved from|initial arrangement/);
});

test('typed recovery evidence is immutable, rejects future references and never decodes the old mirror key', () => {
  const value = detail();
  const selected = select(value)!;
  assert.ok(selected);
  (value.current.reflectors[0]!.at as number[])[0] = 40;
  assert.match(resolutionSentence(selected.clause, [], selected)!, /to row 6, column 3/);
  assert.equal(select({ ...detail(), current: { ...detail().current,
    observation: current.replace('revision:8', 'revision:9') } }), undefined);
  const legacy = actorStopRationale({ reason: 'revision_restart', checked: 2, laws: 2,
    previousMirrors: '[[[3,5],[[1,0],[0,-1]]]]', currentMirrors: '[[[2,5],[[1,0],[0,-1]]]]' }, [current]);
  assert.equal(actorRevisionRecoveryCause(legacy.facts), undefined);
  assert.equal(actorRevisionRecoveryCause({ ...source(detail()).facts, checked: 3 }), undefined);
  const unchanged = { ...detail(), current: { observation: current, reflectors: detail().baseline.reflectors } };
  assert.equal(cause(unchanged), undefined);
});
