import test from 'node:test';
import assert from 'node:assert/strict';
import { readProjection, readFeedback } from '../src/sic/inner-voice-episode-reading.ts';
import {
  consultEpisode,
  interpretEpisode,
  correctReference,
} from '../src/sic/inner-voice-episode-dialogue.ts';
import { generalizeProof, transferProof } from '../src/sic/inner-voice-proof-transfer.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
test('a measured change requires a ticket and a bound prior', () => {
  const f = { before: 'a', ticket: 'b', level: 2, changed: 0, credit: false, matched: true };
  assert.deepEqual(readFeedback('a'), []);
  assert.deepEqual(readFeedback('a', { ...f, ticket: '' }), []);
  assert.throws(() => readFeedback('b', f));
  const say = (matched: boolean) => resolutionSentence(readFeedback('a', { ...f, matched })[0]!.clause);
  assert.ok(say(true) && say(false));
  assert.match(say(false)!, /not match/);
  assert.notEqual(say(true), say(false));
});
test('different roles and premises yield different grounded predictions', () => {
  const p = { ref: 'a', from: 65, to: 66, outcomeCount: 2, peer: true };
  const read = (x: typeof p) => readProjection(x).map((m) => resolutionSentence(m.clause));
  assert.notEqual(read(p)[0], read({ ...p, peer: false })[0]);
  assert.notEqual(read(p)[1], read({ ...p, to: 67 })[1]);
  assert.deepEqual(readProjection({ ref: 'a' }), []);
  assert.equal(readProjection({ ...p, outcomeCount: 1 }).length, 1);
  assert.throws(() => readProjection({ ...p, to: -1 }));
});
test('temporal queries distinguish a later event from contemporaneous disagreement', () => {
  const q = { through: 5, relation: 'credit', scope: 'episode' };
  const first = {
    scope: q.scope,
    at: 3,
    source: 'prior',
    relation: q.relation,
    kind: 'observed' as const,
    subject: 'one',
    value: 'pending',
  };
  const next = { ...first, at: 6, source: 'next', value: 'won', requires: ['prior'] };
  const journal = [next, first];
  assert.deepEqual(
    consultEpisode(journal, q).answers.map((v) => v.source),
    ['prior'],
  );
  assert.equal(consultEpisode(journal, { ...q, through: 6 }).status, 'grounded');
  assert.equal(consultEpisode(journal, { ...q, through: 6, withdraw: ['prior'] }).status, 'unknown');
  assert.equal(
    consultEpisode([first, { ...first, source: 'other', value: 'lost' }], q).status,
    'disagreement',
  );
  assert.equal(interpretEpisode('Crédit au geste 307 ?').through, 307);
  assert.equal(interpretEpisode('Et la météo ?').relation, undefined);
});
test('a correction does not rewrite independent history', () => {
  const q = { through: 4, subject: 'A', scope: 'game', relation: 'health' };
  const other = { ...q, subject: 'independent' };
  const changes = correctReference([], [q, other, { ...q, scope: 'another' }], 'game', 'A', 'B');
  assert.equal(changes.length, 1);
  assert.equal(q.subject, 'A');
  assert.equal(changes[0]!.question.subject, 'B');
});
test('proof transfer rejects cycles, future premises and unbound roles', () => {
  const held = { atom: ['on', 'a', 'b'], time: 1, parents: [], source: 'a1' };
  const goal = { atom: ['hold', 'a'], time: 2, parents: ['held'] };
  assert.throws(() => generalizeProof({ held, goal: { ...goal, parents: ['goal'] } }, 'goal'));
  assert.throws(() => generalizeProof({ held: { ...held, time: 4 }, goal }, 'goal'));
  assert.throws(() => generalizeProof({ held, goal: { ...goal, atom: ['hold', 'other'] } }, 'goal'));
  const rule = generalizeProof({ held, goal }, 'goal');
  const obs = { atom: ['on', 'x', 'y'], time: 4, source: 'b1', truth: true };
  assert.equal(transferProof(rule, [obs], 3).status, 'unknown');
  assert.equal(transferProof(rule, [obs], 4, ['b1']).status, 'unknown');
  assert.deepEqual(transferProof(rule, [obs], 4).answers[0]?.atom, ['hold', 'x']);
  assert.equal(transferProof(rule, [obs, { ...obs, source: 'b2', truth: false }], 5).status, 'suspended');
});
