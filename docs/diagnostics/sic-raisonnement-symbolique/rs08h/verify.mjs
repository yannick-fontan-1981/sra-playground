import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const base = (p) => new URL(p, import.meta.url);
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const games = [],
  root = process.argv[2];
const refs = read(base('../rs08g/resultat.json'));
const controls = read(base('contrast.json'));
for (const g of ['SS15', 'SS13']) {
  const local = (s) => join(root, '08H/start', g + s);
  const load = (s) => readFileSync(local(s), 'utf8').trim().split(/\r?\n/).map(JSON.parse);
  const r = read(local('-active.json'));
  const old = refs.find((x) => x.code === g);
  const { events } = r.audit;
  const t = load('.actions.transfer');
  assert.equal(r.code, g);
  assert.equal(r.workers, 1);
  assert.equal(r.cap, 240);
  assert.equal(r.revision, '0283c84c077a8ab63086904c52b239e74a428e4b');
  assert.equal(r.mode, 'active');
  assert.equal(r.credit, r.levels.filter((l) => l.won).length);
  assert.equal(r.reason, 'level_action_budget');
  assert.equal(r.levels.at(-1).actions, r.cap);
  assert.deepEqual(events, load('.actions'));
  assert.equal(
    events.length,
    r.levels.reduce((s, l) => s + l.actions, 0),
  );
  assert.equal(r.levels[0].trace, old.unassisted.levels[0].trace);
  const opening = events.find((e) => e.level === 2),
    comparison = controls.find((x) => x.game === g);
  assert.equal(t[0].source, opening.ref);
  assert.equal(t[0].source, comparison.source);
  assert.equal(t[0].from, opening.ref);
  assert.equal(t[0].gate.source, opening.ref);
  assert.ok(opening.questions.includes('C08'));
  const levels = r.levels.map((l, i) => {
    const e = events.filter((a) => a.level === l.level);
    assert.equal(e.length, l.actions);
    assert.equal(l.level, i + 1);
    const states = new Set(),
      keys = new Set();
    for (const [i, a] of e.entries()) {
      assert.ok(a.digest && a.index < 16 && a.plan);
      if (a.index) {
        assert.equal(a.plan, e[i - 1].plan);
        assert.equal(a.index, e[i - 1].index + 1);
      }
      const frame = a.ref.split(':frame:')[1];
      states.add(frame);
      keys.add(JSON.stringify([frame, a.action]));
    }
    return {
      ...l,
      states: states.size,
      repeated: e.length - keys.size,
      continued: e.filter((t) => t.index > 0).length,
      maxPrefix: Math.max(...e.map((t) => t.index)) + 1,
    };
  });
  const summary = {
    code: g,
    revision: r.revision,
    credit: r.credit,
    reason: r.reason,
    cap: r.cap,
    peakKiB: r.peakKiB,
    levels,
    first: opening,
    admission: t[0],
  };
  if (g === 'SS13') {
    assert.equal(t[0].kind, 'failed');
    assert.equal(t.length, 1);
    assert.deepEqual(
      r.levels.map((l) => l.trace),
      old.unassisted.levels.map((l) => l.trace),
    );
  } else {
    assert.equal(r.levels[1].actions, 31);
    assert.ok(r.levels[1].won);
    assert.equal(levels[1].repeated, 0);
    assert.deepEqual(t[0].models, [['exchange'], ['collective']]);
    assert.equal(t[0].kind, 'propose');
    const chronology = load('.actions.study').filter((e) => e.kind === 'return');
    const proofs = chronology[r.levels[0].actions - 1].proofs;
    assert.deepEqual(t[0].proofs, proofs);
    const guards = t.filter((e) => e.kind === 'guard'),
      returns = t.filter((e) => e.kind === 'return');
    const cmds = events.filter((e) => e.level === 2);
    assert.equal(guards.length, cmds.length);
    assert.equal(returns.length, cmds.length);
    assert.deepEqual(
      t.filter((e) => e.kind === 'reject' || e.suspended),
      [],
    );
    const references = new Set(chronology.slice(0, r.levels[0].actions - 1).map((e) => e.source));
    for (const ref of proofs.flat()) assert.ok(references.has(ref) && guards[0].refs.includes(ref));
    for (const [i, cmd] of cmds.entries()) {
      assert.equal(guards[i].source, cmd.ref);
      assert.equal(returns[i].source, events[i + r.levels[0].actions + 1].ref);
      assert.equal(chronology[i + r.levels[0].actions].step.input, 'ACTION' + cmd.action.id);
    }
    const underPressure = returns.findIndex((e) => e.gate.opened);
    assert.equal(underPressure, 18);
    const press = returns[underPressure],
      holding = returns[underPressure + 1];
    assert.equal(press.source, press.gate.opened);
    assert.ok(press.position.state.actors.includes(press.gate.control));
    assert.ok(holding.position.state.loads.includes(holding.gate.control));
    const crossing = returns.flatMap((e, i) => {
      if (i === cmds.length - 1 || !e.position.state.actors.includes(e.gate.cell)) return [];
      assert.ok(guards[i].refs.includes(press.source));
      assert.ok(e.position.state.loads.includes(e.gate.control));
      return [
        {
          at: i + 1,
          command: cmds[i].action,
          after: e.source,
          actor: e.position.state.actors.indexOf(e.gate.cell),
        },
      ];
    });
    assert.deepEqual(
      crossing.map((t) => t.at),
      [23, 26],
    );
    assert.equal(new Set(crossing.map((t) => t.actor)).size, 2);
    Object.assign(summary, {
      firstGuard: guards[0],
      press,
      holding,
      crossing,
      previousRepeated: old.byLevel[1].repeated,
    });
  }
  games.push(summary);
}
const f = base('resultat.json');
if (process.argv.includes('--write')) writeFileSync(f, JSON.stringify(games, null, 2) + '\n');
assert.deepEqual(read(f), games);
for (const g of games)
  console.log(
    g.code,
    g.credit,
    g.levels.map((l) => [l.actions, l.undo, l.reset, l.repeated]),
  );
