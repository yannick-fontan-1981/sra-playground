import assert from 'node:assert/strict';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
export const read = (n) => JSON.parse(readFileSync(new URL(n + '.json', import.meta.url), 'utf8'));
export const save = (n, t) =>
  writeFileSync(new URL(n + '.json', import.meta.url), JSON.stringify(t, null, 2) + '\n');
const lines = (p) => readFileSync(p, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const key = ([id, d]) => 'ACTION' + id + (id === 6 ? ':' + d.x + ',' + d.y : '');
const frame = (ref) => ref.slice(ref.indexOf(':epoch:'));
const compact = (t) => ({
  trace: t.trace,
  levels: t.levelStats.map((l) => ({
    level: l.level,
    won: l.won,
    actions: l.actions,
    limit: l.budget.actions,
    hash: l.prefixHash,
  })),
});
function collect(root, path) {
  const measured = lines(path + '.responses');
  const previous = lines(process.argv[4])[0];
  const revision = readFileSync(path + '.sha', 'utf8').trim();
  const references = readdirSync(root)
    .filter((p) => p.startsWith('rs05b-'))
    .flatMap((p) =>
      lines(join(root, p, 'strict.jsonl')).map((t) => ({
        ...t,
        source: readFileSync(join(root, p, 'source.sha'), 'utf8').trim(),
      })),
    );
  const results = [];
  for (const t of lines(path)) {
    const old = references.find((r) => r.code === t.code);
    assert.deepEqual(compact(t), compact(old));
    assert.deepEqual(
      t.effects.map((e) => e.slice(0, 6)),
      old.effects.map((e) => e.slice(0, 6)),
    );
    assert.equal(t.authority, t.actions);
    assert.equal(t.actions, t.effects.length);
    const { code, target, mode, parallelWorkers, recoveries, reason, actions } = t;

    assert.equal(t.code, previous.code);
    assert.deepEqual(
      t.effects.map((e) => e.slice(0, 6)),
      previous.effects.map((e) => e.slice(0, 6)),
    );
    assert.equal(t.trace, previous.trace);
    const earlier = previous.experiment.interactions.filter((g) => g.questions.some((q) => q.id === 'C16'));
    assert.equal(earlier.length, measured.length);
    const rows = measured.map((r, i) => {
      const { source, after, questions, command, move } = r;
      const e = earlier[i],
        order = +source.split(':revision:')[1].split(':')[0],
        effect = t.effects[order - 1];
      assert.deepEqual(
        [frame(source), frame(after), command, move],
        [frame(e.source), frame(e.after), e.input, e.move],
      );
      const strip = (s) => JSON.stringify(s).replace(/sra-v6-[a-f0-9-]+:epoch:/g, ':epoch:');
      assert.equal(strip(questions), strip(e.questions.filter((q) => q.id === 'C16')));
      assert.deepEqual([command.action_ref, command.data], ['ACTION' + effect[0], effect[1]]);
      return {
        ...r,
        order,
        level: e.level,
        gesture: order - t.levelStats.slice(0, e.level - 1).reduce((s, t) => s + t.actions, 0),
      };
    });
    const phases = t.relations.phases.filter((p) => p.rules.includes('C16'));
    for (const p of phases)
      assert.deepEqual([p.command, p.family], [key(t.effects[p.order - 1]), t.effects[p.order - 1][7]]);
    const { C16, C13 } = t.relations.impact.counts;
    results.push({
      code,
      revision,
      reference: old.source,
      prior: compact(old),
      current: compact(t),
      target,
      mode,
      parallelWorkers,
      recoveries,
      reason,
      actions,
      durations: t.levelStats.map((l) => l.ms),
      commands: t.effects.map(key),
      C16,
      C13,
      phases,
      rows,
    });
  }
  assert.deepEqual(
    results.map((t) => t.code),
    ['GARE'],
  );
  save('parcours', results);
}
if (process.argv[2]) collect(process.argv[2], process.argv[3]);
