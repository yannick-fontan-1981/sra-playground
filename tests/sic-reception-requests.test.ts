import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createSicReceptionAccess } from '../src/sic/reception-access.ts';
import { supportChoiceRationale, type SupportChoiceFacts } from '../src/sic/choice-reception-access-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const read = (name: string) => JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/' + name, import.meta.url))).toString());
const retained = read('sic-reception-activation-public.json.gz').family.remembered;
const corpus = read('sic-reception-requests-public.json.gz');

test('only the measured command reaching the enclosed mark establishes a one-move contact', () => {
  const facts: SupportChoiceFacts = { kind: 'activation', stage: 'contact', command: 'ACTION4',
    from: [18, 8], to: [22, 8], target: [22, 8], controlledInk: 10, activeColor: 9,
    inactiveColor: 8, controls: { ACTION4: [4, 0] } };
  const why = (patch: Partial<SupportChoiceFacts>) => renderSentence(supportChoiceRationale({ ...facts, ...patch }, ['obs']).clause);
  assert.match(why({}), /can reach the enclosed mark at pixel \(22, 8\) in 1 move/);
  for (const patch of [{ controls: {} }, { command: 'ACTION2' }, { from: null }, { to: [26, 8] as const }]) {
    assert.doesNotMatch(why(patch), /in 1 move/);
  }
  assert.match(why({ stage: 'route', target: [46, 12] }), /should reach the support to check whether the support receives/);
});

test('public requests retain both alternatives, reset evidence and unresolved origins across two complete sequences', async () => {
  const measure = async (board: any, revision: number, ref: string) => measureNativeObservation({
    frame_rows: board.frame, frame_hash: await publicFrameHash(board.frame), level: board.level,
    levels_completed: board.levelsCompleted, state: board.state, palette: board.palette,
    available_action_refs: board.availableActionIds.map((id: number) => 'ACTION' + id),
  }, revision, ref.split(':epoch:')[0]);
  const family = createSicReceptionAccess();
  const texts = new Map<number, { why: string; check: string; evidence: readonly string[] }>();
  const seen = new Set<string>();
  for (const [index, row] of corpus.rows.entries()) {
    const sequence = index + corpus.firstSequence, board = row.before;
    if (index === 0 || corpus.rows[index - 1].before.level !== board.level) {
      const start = corpus.starts.find((item: any) => item.epoch === board.level);
      family.restore({ remembered: { ...retained, epoch: start.epoch, evidence: start.memoryEvidence } });
      for (const ref of start.memoryEvidence) seen.add(ref);
    }
    const before = await measure(board, sequence, row.ref);
    assert.equal(before.observation_ref, row.ref);
    seen.add(row.ref);
    const proposal = await family.propose(before, board.frame, [], 150);
    assert.ok(proposal);
    assert.equal(proposal.actions[0]!.action_ref, 'ACTION' + row.command);
    const raw = (proposal.steps![0] as any).resolutionExplanation.choice;
    assert.equal(raw.criterion, row.criterion);
    assert.ok(captureChoiceRationale(raw, { observationRef: row.ref, sequence: sequence - 1, level: board.level, stepIndex: 0 }));
    assert.ok(raw.evidence.every((ref: string) => seen.has(ref)));
    texts.set(sequence, { why: renderSentence(raw.clause, board.palette), check: renderSentence(raw.expected, board.palette), evidence: raw.evidence });
    const next = corpus.rows[index + 1];
    if (!next || next.before.level !== board.level) continue;
    const after = await measure(next.before, sequence + 1, next.ref);
    await family.record(before, after, proposal.actions[0]!, board.frame, next.before.frame, proposal, 0, [next.before.frame]);
  }
  const at = (id: number) => texts.get(id)!;
  assert.match(at(73).why, /11 commands.*blue unserved support.*request at pixel \(24, 57\) changes or the request at pixel \(31, 57\) changes/);
  assert.match(at(75).why, /earlier crossing restored.*timing of the earlier crossing at pixel \(46, 34\)/);
  assert.doesNotMatch(at(77).why, /avoids the timing/);
  assert.match(at(86).check, /stays.*request at pixel \(24, 57\).*or.*request at pixel \(31, 57\)/);
  assert.match(at(93).why, /1 request lacks a recorded change.*request at pixel \(31, 57\) changes/);
  assert.match(at(93).check, /earlier change of the request at pixel \(24, 57\) remains visible/);
  assert.match(at(102).why, /projected position at pixel \(38, 34\) remains unconfirmed/);
  assert.doesNotMatch(at(102).check, /moves from/);
  assert.doesNotMatch(at(107).why, /unconfirmed/);
  assert.match(at(118).why, /earlier crossing restored/);
  assert.doesNotMatch(at(118).why, /did not remain/);
  assert.match(at(138).why, /earlier change of the request at pixel \(24, 57\) did not remain visible/);
  assert.match(at(141).why, /avoids the timing of the earlier crossing at pixel \(46, 26\)/);
  assert.doesNotMatch(at(141).why, /\(50, 18\)/);
  assert.match(at(156).why, /timing of the earlier crossing at pixel \(50, 18\)/);
  assert.ok(at(156).evidence.includes(corpus.rows[138 - corpus.firstSequence].ref));
  assert.doesNotMatch(at(158).why, /avoids the timing/);
});

test('the corner color of the first public board cannot qualify a deferred step', async () => {
  const { before, decisionRef, commands, memoryEvidence, cornerReadings } = corpus.simpleRoute;
  const observation = await measureNativeObservation({
    frame_rows: before.frame, frame_hash: await publicFrameHash(before.frame), level: before.level,
    levels_completed: before.levelsCompleted, state: before.state, palette: before.palette,
    available_action_refs: before.availableActionIds.map((id: number) => 'ACTION' + id),
  }, 19, decisionRef.split(':epoch:')[0]);
  const family = createSicReceptionAccess();
  family.restore({ remembered: { ...retained, epoch: observation.level_epoch, evidence: memoryEvidence } });
  const route = await family.propose(observation, before.frame, [], 150);
  assert.ok(route);
  assert.deepEqual(route.actions.map(a => Number(a.action_ref.slice(6))), commands);
  for (const [index, step] of route.steps!.entries()) {
    const raw = (step.resolutionExplanation as any).choice;
    assert.deepEqual(raw.facts.from, cornerReadings[index].fromPoint);
    if (!index) assert.equal(raw.facts.controlledInk, 10);
    else assert.equal(raw.facts.controlledInk, undefined);
  }
  assert.deepEqual(cornerReadings.at(-1).corners, [0, 0, 0, 0]);
});