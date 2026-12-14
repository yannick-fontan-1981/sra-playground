// Dates are local to the level. The two phases of an action have distinct cutoffs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { consultEpisode, interpretEpisode } from '../../../../src/sic/inner-voice-episode-dialogue.ts';
const { rows } = JSON.parse(readFileSync(new URL('reading.json', import.meta.url)));
const memory = [];
for (const r of rows) {
  const scope = r.code + '/L' + r.level,
    subject = String(r.step),
    at = 2 * r.step - 1;
  const before = r.after.sources[0];
  memory.push({
    scope,
    subject,
    at: at - 1,
    source: before,
    relation: 'frame',
    kind: 'observed',
    value: before,
  });
  for (const f of r.before) {
    assert.ok(f.sources.includes(before));
    memory.push({
      scope,
      subject,
      at,
      source: before,
      relation: f.field,
      kind: f.field === 'check' ? 'hypothesis' : 'declared',
      value: f.text,
      requires: f.sources.filter((s) => s !== before),
    });
  }
  memory.push({
    scope,
    subject,
    at: at + 1,
    source: r.after.sources[1],
    relation: r.after.field,
    kind: 'observed',
    value: r.after.text,
    requires: [before],
  });
}
function ask(scope, text, limit = Infinity, withdraw = []) {
  const { through: step, relation } = interpretEpisode(text);
  if (!step || !['why', 'check', 'observed'].includes(relation)) return { status: 'unknown', answers: [] };
  const through = Math.min(limit, 2 * step - (relation === 'observed' ? 0 : 1));
  return consultEpisode(memory, { scope, subject: String(step), through, relation, withdraw });
}
const a = 'SS13/L3',
  why = 'Pourquoi au geste 91 ?',
  q = 'Que vérifier au geste 90 ?',
  o = 'Qu’as-tu observé au geste 90 ?';
const answer = ask(a, why);
assert.equal(answer.status, 'grounded');
assert.equal(ask(a, q).status, 'tentative');
assert.equal(ask(a, o, 179).status, 'unknown');
assert.equal(ask(a, o, 180).status, 'grounded');
assert.equal(ask(a, why, 180).status, 'unknown');
assert.equal(ask(a, why, 181, [answer.answers[0].requires[0]]).status, 'unknown');
assert.equal(ask(a, why, 181, [answer.answers[0].source]).status, 'unknown');
assert.equal(ask('SS15/L2', why).status, 'unknown');
assert.equal(ask(a, 'Pourquoi au geste 89 ?').status, 'unknown');
const [scope, ...question] = process.argv.slice(2);
console.log(
  JSON.stringify(scope ? ask(scope, question.join(' ')) : [q, o, why].map((f) => ask(a, f)), null, 2),
);
