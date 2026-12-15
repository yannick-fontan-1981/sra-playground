import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { verify } from '../rs07c/verify.mjs';
const root = process.argv[2],
  dir = join(root, '06M', 'catalogue'),
  out = join(root, '07D');
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const reference = read(new URL('../rs06m/resultats.json', import.meta.url));
const rows = readdirSync(dir)
  .filter((f) => f.startsWith('rs05b-'))
  .flatMap((f) => {
    assert.equal(readFileSync(join(dir, f, 'source.sha'), 'utf8').trim(), reference.sha);
    return readFileSync(join(dir, f, 'strict.jsonl'), 'utf8')
      .trim()
      .split(/\r?\n/)
      .map(JSON.parse);
  });
assert.equal(new Set(rows.map((r) => r.code)).size, 111);

const codes = ['SYME', 'CONN', 'UPST'];
const controls = [];
for (const code of codes) {
  const b = rows.find((g) => g.code === code),
    path = join(out, code + '.jsonl'),
    g = read(path);
  assert.equal(g.reason, 'target_levels_completed');
  assert.equal(g.levels, 1);
  const l = g.levelStats[0];
  assert.equal(l.prefixHash, b.levelStats[0].prefixHash);
  assert.equal(g.actions, b.levelStats[0].actions);
  assert.deepEqual(g.effects, b.effects.slice(0, g.actions));
  assert.ok(l.activeMs <= l.budget.activeTimeMs && l.actions <= l.budget.actions);
  const questions = readFileSync(path + '.audit', 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
  const local = [];
  for (const proof of g.relations.proofs.filter((p) => p.inputTrial)) {
    const trial = proof.inputTrial;
    const id = trial.rules.find((r) => r !== 'C13');
    assert.ok(['C02', 'C20'].includes(id));
    assert.equal(proof.command, trial.action);
    const candidates = questions.filter(
      (q) => q.id === id && q.source.split(':')[0] === proof.at.split(':').at(-1),
    );
    assert.ok(candidates.length);
    if (id === 'C20') assert.ok(candidates.some((q) => q.probe[2] === trial.action));
    assert.ok(trial.without[id] && trial.without[id] !== trial.action);
    assert.equal(trial.without[id], trial.without.C13);
    local.push({
      at: proof.revision,
      id,
      selected: trial.action,
      without: trial.without[id],
      candidates: candidates.length,
    });
  }
  controls.push({ code, prefix: l.prefixHash, actions: g.actions, local });
}
const witnesses = new Map();
const summary = verify(root, { '07D': codes }, (lot, base, q) => {
  if (!witnesses.has(q.id)) witnesses.set(q.id, { lot, base, question: q });
});
assert.equal(witnesses.size, 28);
assert.equal(controls.flatMap((c) => c.local).length, 5);
console.log(
  JSON.stringify(
    {
      reference: reference.sha,
      controls,
      total: summary.total,
      witnesses: [...witnesses].sort().map(([id, w]) => ({ ...w, count: summary.byRule[id].questions })),
    },
    null,
    2,
  ),
);
