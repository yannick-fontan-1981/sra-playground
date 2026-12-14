import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { action, count, noun, relate, isReasoningClause } from '../../../../src/sic/reasoning-english.ts';
import { resolutionSentence } from '../../../../src/sic/resolution-language-en.ts';
import { retainedSetting } from '../../../../src/sic/retained-setting.ts';
const read = (f) => JSON.parse(readFileSync(f));
const baseline = read(new URL('../rs05s/active.json', import.meta.url));
const src = process.argv[2];
function collect() {
  const g = read(src + '/active.jsonl');
  assert.equal(g.actions, g.authority);
  assert.equal(g.reason, 'target_levels_completed');
  assert.equal(g.levels, 6);
  const prefix = g.levelStats.map(({ actions, prefixHash }) => [actions, prefixHash]);
  const commands = g.effects.map(([id, data]) => ({ id, data }));
  const first = commands.findIndex((c, i) => JSON.stringify(c) !== JSON.stringify(baseline.commands[i])) + 1;
  return {
    version: readFileSync(src + '/active.sha', 'utf8').trim(),
    first,
    commands,
    trace: g.trace,
    prefix,
    reviewed: g.experiment.reviewed,
    strategies: g.effects.map((e) => e[6]),
  };
}
const game = src ? collect() : read(new URL('active.json', import.meta.url));
assert.deepEqual(game.prefix.slice(0, 5), baseline.prefix.slice(0, 5));
const forecasts = [];
for (const r of game.reviewed) {
  const calculated = retainedSetting([r.pending, r.following], r.active);
  assert.deepEqual(calculated.best, r.best);
  assert.deepEqual(calculated.local, r.local);
  if (!r.changed) continue;
  const path = (v) =>
    action('require', {
      subject: noun('route', { with: noun('setting', { numberLabel: v.setting }) }),
      object: count('change', v.changes),
      tense: 'should',
    });
  const clause = relate('while', path(r.best), path(r.local));
  assert.ok(isReasoningClause(clause));
  const why = resolutionSentence(clause);
  assert.ok(why);
  forecasts.push({ at: r.at, why });
}
if (src) console.log(JSON.stringify({ ...game, forecasts }, null, 2));
else {
  assert.deepEqual(forecasts, game.forecasts);
  console.log(forecasts);
}
