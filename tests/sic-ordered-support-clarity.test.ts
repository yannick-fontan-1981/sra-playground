import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { supportChoiceRationale } from '../src/sic/choice-ordered-support-rationale.ts';
import { createSicSupportTransfer } from '../src/sic/support-transfer.ts';
import { ORDERED_SUPPORT_POLICY } from '../src/logos-engine/v6-ordered-support.ts';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const corpus = JSON.parse(readFileSync(new URL('./fixtures/sic-series-03-choice-facts.json', import.meta.url), 'utf8'));
const row = (sequence: number) => corpus.evidence.find((entry: any) => entry.game === 'HANO' && entry.sequence === sequence);
const compose = (entry: any, changes = {}) => {
  // The exact three support click points are independently recorded by the F
  // commands in this level; source order does not imply left/right identity.
  const supportPoints = [[row(40).command.data.x, row(40).command.data.y],
    [row(44).command.data.x, row(44).command.data.y], [row(46).command.data.x, row(46).command.data.y]];
  const raw = supportChoiceRationale({ ...entry.rawChoice.facts, supportPoints, ...changes }, entry.rawChoice.evidence);
  return { raw, why: renderSentence(raw.clause, entry.palette), check: renderSentence(raw.expected!, entry.palette) };
};

test('the actual exposure chain locates the source, receiver and marked destination and measures widths', () => {
  const selection = compose(row(39)), placement = compose(row(40));
  assert.match(selection.why, /reference marks the rightmost support at pixel \(49, 49\)/);
  assert.match(selection.why, /exposed width of 7 pixels is less than the receiving width of 19 pixels/);
  assert.match(selection.why, /selection.*rightmost support.*next transfer to the leftmost support/);
  assert.match(selection.why, /exposes.*width of 11 pixels.*rightmost support/);
  assert.match(placement.why, /moves the selected piece from the rightmost support.*to the leftmost support/);
  assert.match(selection.check, /^Check whether the click selects.*rightmost support/);
  assert.doesNotMatch(selection.check, /reaches|forecast/);
  assert.match(placement.check, /selected piece reaches the leftmost support.*arrangement of all supports matches the forecast/);
  const absentNext = compose(row(39), { nextExposed: null });
  assert.doesNotMatch(absentNext.why, /exposes|following transfer/);
  const differentNext = compose(row(39), { nextExposed: 15 });
  assert.match(differentNext.why, /width of 15 pixels/);
  assert.notEqual(differentNext.why, selection.why);
});

test('support identity follows measured geometry instead of assuming the numbered order', () => {
  const original = compose(row(39)), mirrored = compose(row(39), { supportPoints: [[49, 49], [31, 49], [13, 49]] });
  assert.match(mirrored.why, /reference marks the leftmost support at pixel \(13, 49\)/);
  assert.match(mirrored.why, /next transfer to the rightmost support at pixel \(49, 49\)/);
  assert.notEqual(mirrored.check, original.check);
  assert.deepEqual(mirrored.raw.facts.expected, original.raw.facts.expected);
});

test('the public native first level retains its six commands and guards while each Check follows selection or placement', async () => {
  const fixture = JSON.parse(readFileSync(new URL('./fixtures/v6-ordered-support-reference.json', import.meta.url), 'utf8'));
  const family = createSicSupportTransfer(ORDERED_SUPPORT_POLICY);
  let packet = fixture.session.initial.public;
  let observation = await measureNativeObservation(packet, 0, 'ordered-support-clarity');
  let sequence = 0;
  for (const event of fixture.session.transitions.slice(0, 3)) {
    const proposal = await family.propose(observation, packet.frame_rows, [], event.remaining);
    assert.ok(proposal);
    assert.deepEqual(proposal.actions, event.proposal.actions);
    for (const [index, step] of event.steps.entries()) {
      const raw = proposal.steps[index]!.resolutionExplanation!.choice!;
      const [x, y] = raw.facts.supportPoints[index === 0 ? raw.facts.source : raw.facts.destination];
      assert.deepEqual(proposal.actions[index]!.data, { x, y });
      const text = renderSentence(raw.expected!, observation.palette);
      assert.match(text, index === 0 ? /click selects.*exposed piece/ : /selected piece reaches.*support/);
      const guard = await family.before(proposal, index, packet, observation);
      assert.equal(guard.admitted, true);
      const after = await measureNativeObservation(step.afterPublic, ++sequence, 'ordered-support-clarity');
      const verdict = await family.after(proposal, index, observation, after, packet.frame_rows, step.afterPublic.frame_rows);
      assert.equal(verdict.matched, step.afterGuard.matched);
      await family.record(observation, after, proposal.actions[index]!, packet.frame_rows, step.afterPublic.frame_rows,
        proposal, index, step.afterPublic.frame_packet);
      packet = step.afterPublic; observation = after;
    }
  }
  assert.equal(sequence, 6);
  assert.equal(packet.levels_completed, 1);
});
