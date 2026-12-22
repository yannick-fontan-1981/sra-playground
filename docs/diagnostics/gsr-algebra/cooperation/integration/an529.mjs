import { unpack } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
import { contrast } from '../../../../../src/gsa/branch-contrast.mjs';
import assert from 'node:assert/strict';
const data = unpack('AN505'),
  effects = unpack('AN510'),
  programs = unpack('AN513');
const recall = new Map(
  [0, 1, 2].flatMap((j) => unpack('AN527-recall-' + j)).map((g) => [g.code, g.branches.recall.runs]),
);
const rows = data.map(({ code, blocks: [a, b], split }, j) => {
  assert.equal(code, effects[j].code);
  assert.equal(code, programs[j].code);
  const alias = a.origin.digest === b.origin.digest;
  const conflicts = a.results.flatMap((r, i) => (alias && r.digest !== b.results[i].digest ? [i] : []));
  const roles = programs[j].plans.causal.flatMap(({ kind, slot, subject, target }, p) => {
    if (kind !== 'meet') return [];
    const rows = effects[j].blocks[slot].rows;
    const specific = (role) => rows.filter((_, i) => contrast(rows, i, role)?.specific).length;
    const k = recall.get(code)[p].events.findIndex((e) => e.motion && !e.motion.hit);
    return [
      {
        p,
        actor: specific(subject),
        target: specific(target),
        first: k < 0 ? null : recall.get(code)[p].events[k].motion.label,
      },
    ];
  });
  const loss = [];
  for (const [slot, block] of [a, b].entries())
    for (const [i, r] of block.results.entries()) {
      if (!r.comparable || r.digest === block.origin.digest) continue;
      const tree = new MotionTree(block.origin.frame);
      tree.forecast({ id: null });
      tree.observe(r.frame);
      for (const [id, type] of tree.censored) loss.push(type);
    }
  return { code, split, alias, conflicts, roles, ambiguous: loss.filter((t) => t === 'ambiguous').length };
});
const roles = rows.flatMap((r) => r.roles);
const summary = {
  games: rows.length,
  same: rows.filter((g) => g.alias).length,
  aliasGames: rows.filter((g) => g.conflicts.length).length,
  conflicts: rows.flatMap((g) => g.conflicts).length,
  roles: roles.length,
  specificActor: roles.filter((r) => r.actor).length,
  specificTarget: roles.filter((r) => r.target).length,
  ambiguous: rows.reduce((n, r) => n + r.ambiguous, 0),
  first: Object.fromEntries(
    [...new Set(roles.map((r) => r.first))].map((k) => [k, roles.filter((r) => r.first === k).length]),
  ),
};
assert.equal(recall.size, 137);
publish('AN529.json', { summary, rows });
console.log(summary);
