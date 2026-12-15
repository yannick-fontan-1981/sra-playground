// node ask.mjs IV04 "À T295, avais-tu déjà gagné ?"
// node ask.mjs SS11 "Qu'as-tu observé au geste 262 ?"
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  consultEpisode,
  correctReference,
  interpretEpisode,
} from '../../../../src/sic/inner-voice-episode-dialogue.ts';
import { readProjection, readFeedback } from '../../../../src/sic/inner-voice-episode-reading.ts';
import { resolutionSentence } from '../../../../src/sic/resolution-language-en.ts';
const read = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url)));
const historical = read('../../inner-voice/iv04/ss10.json').moments;
const memo = [],
  scope = 'IV04';
const evidence = (scope, at, subject, relation, value, source, kind = 'observed', requires = []) => ({
  scope,
  at,
  subject,
  relation,
  value,
  source,
  kind,
  requires,
});
for (const t of [295, 301, 307]) {
  const m = historical.find((m) => m.action === t);
  assert.equal(m.verdicts.effect, 'confirmed');
  assert.equal(m.verdicts.end, t === 307 ? 'confirmed' : 'not-tested');
  const ref = 'iv04/ss10.json#' + t;
  memo.push(evidence(scope, t, 'niveau', 'credit', m.after.answer, ref));
}
// No retroactive claim of a deadline. The dependency is cited only when
// the following action actually used the observation.
const next = historical.find((m) => m.action === 296);
assert.equal(next.source.action, 295);
memo.push(
  evidence(
    scope,
    296,
    'reflet',
    'protection',
    historical.find((m) => m.action === 295).usedAt.find((x) => x.action === 296).use,
    'iv04/ss10.json#296',
    'observed',
    ['iv04/ss10.json#295'],
  ),
);
function ask(game, text, withdraw = []) {
  const { relation, through } = interpretEpisode(text);
  if (through === undefined || !relation) return { status: 'clarify', answers: [] };
  if (game === scope) {
    const result = consultEpisode(memo, { scope, relation, through, withdraw });
    if (relation === 'credit' && result.answers.at(-1)?.at !== through)
      return { status: 'unknown', answers: [] };
    return result;
  }
  const gameData = read('reading.json').input.find((x) => x.code === game);
  const x = gameData?.rows[through - 1];
  if (!x) return { status: 'unknown', answers: [] };
  const answers = [
    ...readProjection(x.projection ?? { ref: x.ref }),
    ...(x.other ?? []),
    ...readFeedback(x.ref, x.f),
  ]
    .filter((m) => m.field === relation && !withdraw.includes(m.source))
    .map((m) => ({ at: through, value: resolutionSentence(m.clause), source: m.source, observation: x.ref }));
  return { status: answers.length ? 'grounded' : 'unknown', answers };
}
if (process.argv[2])
  console.log(JSON.stringify(ask(process.argv[2], process.argv.slice(3).join(' ')), null, 2));
else {
  const results = [];
  for (const t of [295, 301, 307]) {
    for (const question of [
      'À T' + t + ', avais-tu déjà gagné ?',
      'Au geste ' + t + ', le crédit était-il acquis ?',
    ]) {
      const r = ask(scope, question);
      assert.equal(r.status, 'grounded');
      assert.deepEqual(
        r.answers.map((a) => a.at),
        [295, 301, 307].filter((i) => i <= t),
      );
      assert.equal(ask(scope, question, ['iv04/ss10.json#' + t]).status, 'unknown');
      results.push({ question, ...r });
    }
  }
  const protection = ask(scope, 'T296 Pourquoi ne pas revenir en arrière ?');
  assert.equal(protection.status, 'grounded');
  assert.equal(
    ask(scope, 'T296 Pourquoi ne pas revenir en arrière ?', ['iv04/ss10.json#295']).status,
    'unknown',
  );
  assert.equal(ask(scope, 'T295 Quelle cause explique cet échec à distance ?').status, 'unknown');
  assert.equal(ask(scope, 'T295 Et si cette caisse était partie ?').status, 'unknown');
  const trial = read('continuity.json').spatial[0];
  assert.equal(trial.results[0].remaining.length, 5);
  const facts = [
    evidence(
      'simulation',
      4,
      'échange',
      'cause',
      trial.results[0].remaining.join(', '),
      'spatial/0',
      'hypothesis',
    ),
    evidence('simulation', 1, 'A', 'protection', 'passage', 'A#1'),
    evidence('simulation', 1, 'B', 'protection', 'aucun appui attesté', 'B#1'),
    evidence(
      'simulation',
      2,
      'A',
      'counterfactual',
      'retrait du dernier appui sous dépendance exclusive',
      'A#2',
      'conditional',
      ['A#1'],
    ),
  ];
  const options = { scope: 'simulation', through: 4 };
  const qs = [
    { ...options, relation: 'protection', subject: 'A' },
    { ...options, relation: 'cause', subject: 'échange' },
    { ...options, relation: 'counterfactual', subject: 'A' },
  ];
  const clarify = consultEpisode(facts, { ...options, relation: 'protection' });
  assert.equal(clarify.status, 'clarify');
  const corrections = correctReference(facts, qs, 'simulation', 'A', 'B');
  assert.deepEqual(
    corrections.map((r) => r.index),
    [0, 2],
  );
  assert.equal(corrections[0].after.answers[0].source, 'B#1');
  assert.equal(corrections[1].after.status, 'unknown');
  assert.equal(consultEpisode(facts, qs[1]).status, 'tentative');
  assert.equal(consultEpisode(facts, qs[2]).status, 'tentative');
  const other = [
    evidence('agenda', 1, 'salle', 'disponibilité', 'libre', 'déclaration-1', 'declared'),
    evidence('agenda', 2, 'salle', 'disponibilité', 'réservée', 'déclaration-2', 'declared'),
  ];
  const q = { scope: 'agenda', through: 2, subject: 'salle', relation: 'disponibilité' };
  const conflict = consultEpisode(other, q);
  assert.equal(conflict.status, 'disagreement');
  assert.equal(consultEpisode(other, { ...q, through: 1 }).answers.length, 1);
  assert.equal(consultEpisode(other, { ...q, scope: 'simulation' }).status, 'unknown');
  console.log(JSON.stringify({ results, protection, clarify, corrections, conflict }, null, 2));
}
