import { experiment } from './a11-pairs.mjs';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import catalog from './catalog.json' with { type: 'json' };
import prior from './AN8.json' with { type: 'json' };
const [folder, out, id, sha] = process.argv.slice(2);

import folds from './I9-training.json' with { type: 'json' };
import samples from '../../../../../src/gsa/witnesses.json' with { type: 'json' };
import { compile, contact, ports } from '../../../../../src/gsa/structural.ts';
import models from '../../../../../src/gsa/covariance.json' with { type: 'json' };
const proofs = [],
  decisions = [];
assert(/^AN\d+$/.test(id) && /^[0-9a-f]{40}$/.test(sha));
const inspect = ({ code, level, arm, v, result, pre, post }) => {
  const p = v.induction;
  if (p) {
    assert(arm !== 'base');
    const fold = folds.index[code];
    if (p.proposal) {
      assert(['active', 'off'].includes(arm));
      assert(p.proposal.eligible.length >= 2 && !p.proposal.eligible.includes(fold));
      assert.equal(p.axis, p.proposal.axis);
    }
    if (p.kind === 'rear') {
      assert(['active', 'off'].includes(arm));
      const x = samples.find((x) => x.from + '>' + x.to === p.proof.receipt);
      assert(
        x &&
          x.group !== fold &&
          x.group === folds.index[x.source] &&
          x.kind === 'contact' &&
          x.actor === x.dest,
      );
      assert(p.distance >= 1);
    }
    if (p.kind === 'covariance') {
      assert(['active', 'off'].includes(arm));
      for (const witness of p.projection)
        assert(
          models.some(
            (x) =>
              x.pre === witness.pre &&
              x.post === witness.post &&
              x.group !== fold &&
              x.group === folds.index[x.code] &&
              x.parity === witness.parity &&
              x.axis === witness.axis,
          ),
        );
    }
    decisions.push({
      arm,
      code,
      level,
      ticket: v.ticket,
      command: v.command,
      method: v.strategy,
      verdict: result.outcome,
      ...p,
    });
  }
  const a = v.analogy;
  assert.equal(!!a, v.strategy.startsWith('analog-'));
  if (!a) return; // AN56 observe also removes the AN8 projection library.
  const donor = samples.find((x) => x.from + '>' + x.to === a.receipt);
  assert(donor);
  const f = folds.index[code];
  assert.equal(String(folds.index[donor.source]), a.group);
  assert.notEqual(String(f), a.group);
  assert(Number.isSafeInteger(a.distance) && a.distance >= 1 && a.distance <= v.cost);
  const direct = a.distance === 1;
  assert.equal(direct, v.strategy.endsWith('-test'));
  const { r0: actor, r1, r2: input, r3, r4, r5, r6 } = a.roles;
  if (direct) assert.equal(v.command, 'ACTION' + (+input.slice(5) + 1));
  const push = a.effect === 'push';
  assert(push || a.effect === 'cross');
  const premises = push
    ? contact({ actor, axis: r1, input, rear: r3, middle: r4, body: r5, front: r6 }, pre)
    : ports(r1, r3, actor, input, pre);
  const predicted = compile(f).project(premises, push ? 'displaces' : 'arrives', input);
  const { effect, distance, ...proof } = a;
  assert.deepEqual(proof, JSON.parse(JSON.stringify(predicted)));
  if (arm === 'active')
    proofs.push({
      code,
      level,
      ticket: v.ticket,
      command: v.command,
      donor: donor.source,
      sourceTicket: donor.ticket,
      distance,
      effect,
      outcome: result.outcome,
      pre,
      post,
      ...proof,
    });
};
const { source, base, observe, active, off } = experiment(
  folder,
  sha,
  true,
  id === 'AN56' ? ['base', 'observe', 'active', 'off'] : ['base', 'observe', 'active'],
  inspect,
);
const games = [],
  levels = [];
const summary = {
  added: 0,
  lost: 0,
  analogAdded: 0,
  analogLost: 0,
  won: 0,
  stopped: 0,
  unreached: 0,
  beyondTeacher: 0,
  winningGames: 0,
  analogGames: 0,
  changedGames: 0,
  projected: proofs.length,
  tests: proofs.filter((x) => x.distance === 1).length,
};
for (const [i, { code, levels: target }] of catalog.entries()) {
  const old = prior.games[i];
  const ref = base.games[i],
    local = observe.games[i],
    now = active.games[i];
  assert.equal(old.code, code);
  assert.equal(ref.won, old.won, code);
  assert.equal(now.attempts[0].start, ref.attempts[0].start);
  assert.equal(now.attempts[0].start, local.attempts[0].start);
  const uses = proofs.filter((x) => x.code === code);
  let firstDifference = null;
  for (let level = 1; level <= target; level++) {
    const a = ref.attempts[level - 1],
      b = now.attempts[level - 1],
      c = local.attempts[level - 1];
    const other = off?.games[i].attempts[level - 1];
    if (other && level === 1) assert.equal(other.start, b.start);
    const sameOrigin = !!other && !!b && b.start === other.start;
    const divergent =
      sameOrigin &&
      b.won &&
      other.won &&
      (b.trace.length !== other.trace.length || b.trace.some(([cmd], j) => cmd !== other.trace[j]?.[0]));
    const row = prior.levels.find((x) => x.code === code && x.level === level);
    assert.equal(a?.actions, row.actions);
    assert.deepEqual(a?.used, row.methods);
    assert.deepEqual(a?.outcomes, row.outcomes);
    const was = !!a?.won,
      won = !!b?.won,
      localWon = !!c?.won;
    const status = !b ? 'unreached' : won ? 'won' : 'stopped';
    const u = uses.filter((x) => x.level === level);
    if (won && !was) summary.added++;
    if (was && !won) summary.lost++;
    if (won && !localWon) summary.analogAdded++;
    if (localWon && !won) summary.analogLost++;
    if (won && !row.teacher) summary.beyondTeacher++;
    summary[status]++;
    const paired = b && c && b.start === c.start;
    let diff = null;
    if (paired) {
      const j = b.trace.findIndex(([cmd], k) => cmd !== c.trace[k]?.[0]);
      if (j >= 0)
        diff = {
          level,
          step: j + 1,
          local: c.trace[j]?.[0],
          active: b.trace[j][0],
          localRule: c.trace[j]?.[2],
          activeRule: b.trace[j][2],
        };
      if (diff && !firstDifference) firstDifference = diff;
    }
    levels.push({
      code,
      level,
      teacher: row.teacher,
      base: was,
      localWon,
      ...(off
        ? {
            secondaryWon: !!other?.won,
            secondaryActions: other?.actions,
            sameOrigin,
            divergent,
            secondaryMethods: other?.used,
          }
        : {}),
      status,
      baseActions: a?.actions,
      localActions: c?.actions,
      actions: b?.actions,
      sameStart: !!paired,
      difference: diff,
      projections: u.length,
      tests: u.filter((x) => x.distance === 1).map((x) => x.outcome),
      methods: b?.used,
      outcomes: b?.outcomes,
      referenceOwner: row.referenceOwner,
    });
  }
  if (now.won) summary.winningGames++;
  if (uses.length) summary.analogGames++;
  if (firstDifference) summary.changedGames++;
  games.push({
    code,
    target,
    teacher: old.teacher,
    base: ref.won,
    ...(off ? { secondary: off.games[i].won } : {}),
    local: local.won,
    won: now.won,
    delta: now.won - ref.won,
    analogyDelta: now.won - local.won,
    projections: uses.length,
    tests: uses.filter((x) => x.distance === 1).length,
    donors: [...new Set(uses.map((x) => x.donor))],
    firstDifference,
    reason: now.reason,
  });
}
assert.equal(games.length, 137);
assert.equal(levels.length, 923);
assert.equal(summary.won, active.summary.won);
assert.equal(summary.won + summary.stopped, active.summary.attempted);
assert.equal(summary.won - base.summary.won, summary.added - summary.lost);
assert.equal(summary.won - observe.summary.won, summary.analogAdded - summary.analogLost);
if (off) {
  summary.divergent = levels.filter((l) => l.divergent).length;
  summary.double = levels.filter((l) => l.status === 'won' && l.secondaryWon).length;
  summary.extra = levels.filter((l) => l.status !== 'won' && l.secondaryWon).length;
  delete off.games;
}
delete base.games;
delete active.games;
delete observe.games;
const save = (name, data) => writeFileSync(join(out, id + name), data);
save(
  '.json',
  JSON.stringify({ source, base, observe, active, off, summary, games, levels, proofs, decisions }, null, 2) +
    '\n',
);
for (const [rows, suffix] of [
  [games, 'games'],
  [levels, 'levels'],
]) {
  const keys = Object.keys(rows[0]);
  const cell = (v) =>
    '"' + (typeof v === 'object' ? JSON.stringify(v) : String(v ?? '')).replaceAll('"', '""') + '"';
  save(
    '-' + suffix + '.csv',
    [keys.join(','), ...rows.map((r) => keys.map((k) => cell(r[k])).join(','))].join('\n') + '\n',
  );
}
console.log(
  summary,
  base.summary,
  observe.summary,
  active.summary,
  games.filter((g) => g.delta || g.analogyDelta).map((x) => [x.code, x.delta, x.analogyDelta, x.projections]),
);
