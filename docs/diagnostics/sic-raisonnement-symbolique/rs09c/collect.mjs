import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const [folder, tag, ...codes] = process.argv.slice(2);
const references = JSON.parse(readFileSync(new URL('../rs05b/reference.json', import.meta.url)));
const hash = (value) =>
  createHash('sha256')
    .update(
      JSON.stringify(value, (_, v) =>
        v && typeof v === 'object' && !Array.isArray(v)
          ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
          : v,
      ),
    )
    .digest('hex');
const results = [];
for (const code of codes) {
  const p = join(folder, code);
  const rows = readFileSync(p + '.actions.joint', 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
  const acts = rows.filter((t) => t.kind === 'action');
  const trial = JSON.parse(readFileSync(p + '-active.json'));
  const { revision, mode, workers, levels, budgets, credit, reason, trace, tickets, audit } = trial;
  assert.equal(mode, 'active');
  assert.equal(workers, 1);
  assert.deepEqual(
    budgets,
    references[code].map(([, , actions, activeTimeMs]) => ({ actions, activeTimeMs })),
  );
  assert.equal(acts.length, audit.events.length);
  assert.equal(
    acts.length,
    levels.reduce((a, l) => a + l.actions, 0),
  );
  // Unhandled controls must be captured and replayed explicitly.
  for (const l of levels) {
    assert.equal(l.undo + l.reset, 0);
    assert.ok(l.actions <= budgets[l.level - 1].actions);
  }
  const actions = acts.map(({ level, ref, action, plan, refs, decision }, i) => {
    const e = audit.events[i];
    assert.deepEqual(
      [e.ref, e.level, e.action, e.family, e.strategy],
      [ref, level, action, plan.family, plan.strategy],
    );
    const record = { level, ref, action, family: e.family, strategy: e.strategy, questions: e.questions };
    if (decision) Object.assign(record, { decision, refs });
    return record;
  });
  // Record the finite feedback inputs and hashes of the original answer sets.
  const feedback = rows
    .filter((t) => t.kind === 'answers')
    .map(({ kind, laws, candidates, ...input }) => ({
      ...input,
      count: candidates.length,
      hash: hash(candidates),
    }));
  const cascades = rows
    .filter((t) => t.kind === 'cascade')
    .map(({ ref, local, current, remaining, layout }) => ({
      ref,
      remaining,
      blocked: local.blocked,
      layout: hash(layout),
      current: hash(current),
      samples: hash(local.samples),
    }));
  const bank = rows.filter((t) => t.kind === 'bank').map((t) => t.ref);
  results.push({
    code,
    revision,
    mode,
    workers,
    budgets,
    credit,
    reason,
    levels,
    trace,
    tickets,
    bank,
    cascades,
    feedback,
    actions,
  });
  console.log(code, credit, acts.length, bank.length, cascades.length, feedback.length);
}
assert.ok(results.length);
writeFileSync(new URL(tag + '.json', import.meta.url), JSON.stringify(results, null, 2) + '\n');
