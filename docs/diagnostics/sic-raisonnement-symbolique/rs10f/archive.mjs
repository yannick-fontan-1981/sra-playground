import assert from 'node:assert/strict';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
export const read = (n) => JSON.parse(readFileSync(new URL(n + '.json', import.meta.url), 'utf8'));
export const save = (n, t) =>
  writeFileSync(new URL(n + '.json', import.meta.url), JSON.stringify(t, null, 2) + '\n');
const lines = (p) => readFileSync(p, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const key = ([id, d]) => 'ACTION' + id + (id === 6 ? ':' + d.x + ',' + d.y : '');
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
import { gzipSync } from 'node:zlib';
function collect(root, path) {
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
    const { code, actions, target, mode, parallelWorkers, recoveries, reason } = t;
    const source = path + '.flow.' + code;
    const records = lines(path + '.flow.records').filter((r) => r.proposal.kind === t.effects[0][7]);
    const refs = new Set(records.map((r) => r.before.observation_ref));
    const reviews = lines(path + '.flow.reviews').filter((r) => refs.has(r.source));
    const boards = lines(source + '.boards'),
      physical = lines(source + '.physical'),
      tickets = lines(source + '.tickets');
    for (const xs of [records, boards, physical, tickets]) assert.equal(xs.length, t.actions);
    const rows = t.relations.phases.map((p) => {
      assert.deepEqual(p.rules, ['C24']);
      assert.equal(p.phase, 'intervention');
      const r = records[p.order - 1],
        proposal = r.proposal;
      const test = proposal.delay ?? proposal.delays?.[r.index];
      assert.deepEqual(JSON.parse(p.question), [test.question, test.supports, test.deadline]);
      assert.ok(test.supports.every((ref) => p.proof.includes(ref)));
      assert.deepEqual(
        [p.origin, p.proof, p.at, p.after, p.index, p.family, p.command],
        [
          proposal.phasePlan.origin,
          proposal.phasePlan.proof,
          r.before.observation_ref,
          r.after.observation_ref,
          r.index,
          proposal.kind,
          key(t.effects[p.order - 1]),
        ],
      );
      const { level, order, index, matched, credit, closed } = p;
      const review = reviews.find((a) => a.source === p.at);
      if (review) assert.equal(review.after, p.after);
      const supports = test.supports.map((x) => 1 + records.findIndex((q) => q.after.observation_ref === x));
      assert.ok(supports.every((i) => i > 0 && i < order));
      return {
        order,
        level,
        gesture: order - t.levelStats.slice(0, level - 1).reduce((s, x) => s + x.actions, 0),
        index,
        supports,
        matched,
        credit,
        closed,
        preferred: review ? (review.verdict?.unique ?? 'ambiguous') : 'unread',
        frame: r.completion?.frameIndex ?? null,
      };
    });
    const evidence = {
      records,
      boards,
      physical,
      tickets,
      reviews,
      effects: t.effects.map((e) => e.slice(0, 8)),
      phases: t.relations.phases,
    };
    writeFileSync(
      new URL(code + '.json.gz', import.meta.url),
      gzipSync(JSON.stringify(evidence), { level: 9 }),
    );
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
      C24: t.relations.impact.counts.C24,
      rows,
    });
  }
  assert.deepEqual(
    results.map((r) => r.code),
    ['MOTO', 'WEAV'],
  );
  save('parcours', results);
}
function withdraw(path) {
  const revision = readFileSync(path + '.sha', 'utf8').trim(),
    cuts = lines(path + '.flow.cuts');
  const results = [];
  const reference = read('parcours');
  for (const t of lines(path)) {
    const { code, actions, target, mode, parallelWorkers, recoveries, reason, authority } = t;
    const x = reference.find((r) => r.code === code);
    assert.equal(revision, x.revision);
    assert.equal(t.authority, t.actions);
    if (!t.effects) assert.equal(t.reason, 'level_wall_time_budget');
    else assert.equal(t.effects.length, t.actions);
    const commands = (t.effects ?? []).map(key);
    const at = commands.findIndex((c, i) => c !== x.commands[i]);
    let level = 0,
      start = 0;
    for (const l of t.levelStats) {
      assert.equal(l.budget.actions, x.current.levels[level].limit);
      level++;
      if (start + l.actions > at) break;
      start += l.actions;
    }
    const covered = cuts.filter((r) => r.event.startsWith(code === 'WEAV' ? '[' : 'entry'));
    results.push({
      code,
      revision,
      authority,
      actions,
      target,
      mode,
      parallelWorkers,
      recoveries,
      reason,
      ...compact(t),
      ...(t.recentCommands ? { recentCommands: t.recentCommands } : {}),
      ceilings: t.levelStats.map((l) => l.budget.activeTimeMs),
      effects: t.effects?.map((e) => e.slice(0, 8)),
      durations: t.levelStats.map((l) => l.ms),
      commands,
      delta:
        at < 0
          ? null
          : {
              order: at + 1,
              level,
              gesture: at + 1 - start,
              with: x.commands[at],
              without: commands[at],
              family: t.effects[at][7],
            },
      cuts: covered.map(({ before, after, index, excluded, preferred }) => ({
        before,
        after,
        index,
        excluded,
        preferred,
      })),
    });
  }
  assert.equal(
    results.reduce((s, x) => s + x.cuts.length, 0),
    cuts.length,
  );
  save(process.argv.includes('--diagnostic') ? 'gestes' : 'temoins', results);
}
if (process.argv.includes('--controls')) withdraw(process.argv[2]);
else collect(process.argv[2], process.argv[3]);
