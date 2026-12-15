import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { readChoices } from '../../../../src/sic/conditional-choice.ts';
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
async function collect(root, path) {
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
    const { proofs, impact } = t.relations;
    const decisions = proofs.filter((p) => p.viability);
    for (const p of decisions)
      assert.deepEqual([p.command, p.family], [key(t.effects[p.order - 1]), t.effects[p.order - 1][7]]);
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
      C15: impact.counts.C15,
      C13: impact.counts.C13,
      contrasts: proofs
        .filter((p) => p.contrast?.selected)
        .map(({ level, order, at, after, answer, command }) => ({
          level,
          order,
          at,
          after,
          answer,
          command,
        })),
      decisions,
    });
    if (code === 'RSRV') {
      const proof = decisions.find((p) => p.viability.rows.some((r) => !r.veto.length && !r.admitted));
      if (
        existsSync(new URL('reserve.json', import.meta.url)) &&
        !process.argv.includes('--rebuild') &&
        read('reserve').before === proof.at &&
        read('reserve').after === proof.after
      )
        continue;
      // Recover only the public scene just before that decision. No new solver run.
      const host = createGameDispatcher(() => {
        throw Error('unknown backend');
      });
      let board = await host.dispatch({ type: 'load', code, level: 1 });
      for (const [actionId, data] of t.effects.slice(0, proof.order - 1))
        board = await host.dispatch({ type: 'action', actionId, data });
      assert.ok(proof.at.endsWith(':frame:' + (await publicFrameHash(board.frame))));
      const scene = readChoices(board.frame);
      const first = t.effects[proof.order - 1];
      const returned = await host.dispatch({ type: 'action', actionId: first[0], data: first[1] });
      assert.ok(proof.after.endsWith(':frame:' + (await publicFrameHash(returned.frame))));
      save('reserve', { before: proof.at, after: proof.after, scene, observed: readChoices(returned.frame) });
    }
  }
  assert.equal(results.length, 3);
  save('parcours', results);
}
if (import.meta.main) await collect(process.argv[2], process.argv[3]);
