// Lab fixtures are visible to the dispatcher only. The reader sees pixels,
// available commands and a copy of the transfer with interface bindings remapped.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DuoPuzzleSession } from '../../../../experiments/sinking-star-ss11/src/core.ts';
import { SS11_LEVELS } from '../../../../experiments/sinking-star-ss11/src/levels.ts';
import {
  publicFrameHash,
  measureNativeObservation,
} from '../../../../src/logos-engine/v6-native-observer.ts';
import './native.mjs';
const { createObservedActorComposition } = await import('../../../../src/sic/observed-actor-composition.ts');
const saved = JSON.parse(readFileSync(process.argv[2]));
const log = globalThis.maintenanceAudit();
async function run(name) {
  const stage = structuredClone(SS11_LEVELS[6]);
  const flipX = name === 'west',
    flipY = name === 'south';
  const transfer = structuredClone(saved.transfer);
  const map = (i) => (i <= 4 ? (flipX ? 5 - i : flipY ? ((i - 1) ^ 1) + 1 : i) : i);
  const names = {};
  if (flipX || flipY) {
    stage.rows[6] = stage.rows[6].replace('.W...', flipX ? 'Z.W..' : '..ZW.');
    stage.rows[7] = stage.rows[7].replace('Z', '.');
    // Change the contour of the upper chamber and the remote landing.
    stage.rows[1] = stage.rows[1].replace('.g.', flipX ? '#g.' : '.g#');
    stage.circuits[1].buttons = [flipX ? { x: 11, y: 16 } : { x: 12, y: 15 }];
    stage.circuits[0].color = 12;
    stage.circuits[1].color = 14;
    transfer.verifiedRoster.colors.forEach((c, i) => (names[c] = (flipX ? '#BB930' : '#948FC') + i));
    transfer.roles = Object.fromEntries(Object.entries(transfer.roles).map(([k, r]) => [names[k], r]));
    transfer.verifiedRoster.colors = transfer.verifiedRoster.colors.map((k) => names[k]);
    for (const dirs of [transfer.directions, ...Object.values(transfer.roles).map((r) => r.controls ?? [])])
      for (const d of dirs) {
        if (flipX) d.axis[0] *= -1;
        if (flipY) d.axis[1] *= -1;
        d.action = 'ACTION' + map(Number(d.action.slice(6)));
      }
  }
  if (name === 'ambiguous') stage.circuits[0].buttons.push({ x: 7, y: 6 });
  if (name === 'inert') stage.gates = stage.gates.filter((g) => g.closedWhen !== 'pressed');
  const game = new DuoPuzzleSession([stage, SS11_LEVELS[0]]);
  const family = createObservedActorComposition();
  family.restore({ transfer });
  const firstCase = log.cases.length;
  let n = 0;
  async function read(board) {
    const rows = board.frame.map((r) => (flipX ? [...r].reverse() : [...r]));
    if (flipY) rows.reverse();
    const hash = await publicFrameHash(rows);
    const o = await measureNativeObservation(
      {
        frame_rows: rows,
        frame_hash: hash,
        level: 7 + board.levelsCompleted,
        levels_completed: 6 + board.levelsCompleted,
        state: 'NOT_FINISHED',
        palette: board.palette.map((c) => names[c.toUpperCase()] ?? c.toUpperCase()),
        available_action_refs: transfer.interface.split(','),
      },
      215 + n,
      name,
    );
    return { rows, o, hash };
  }
  let b = await read(game.observe());
  const result = { name, start: b.hash, checks: [], remapped: [1, 2, 3, 4].map(map) };
  while (n < 240) {
    const p = await family.propose(b.o, b.rows, {}, 240 - n);
    if (!p?.steps.length || !family.state().relayField?.révision)
      return { ...result, actions: n, status: 'abstain' };
    const trace = log.cases[firstCase];
    if (!n) {
      result.sources = [
        transfer.support.evidence,
        transfer.verifiedRoster.observation,
        transfer.gateReaction,
        transfer.triggerEvidence,
      ];
      assert.ok(result.sources.every((ref) => p.offer.evidence.includes(ref)));
    }
    for (const [i, t] of p.steps.entries()) {
      const guard = await family.before(p, i, { frame_rows: b.rows }, b.o);
      assert.ok(guard.admitted, guard.reason);
      const act = t.action,
        id = Number(act.action_ref.slice(6)),
        { x, y } = act.data;
      const release =
        t.relay &&
        t.relay.before.loads.includes(family.state().relayField.plate) &&
        !t.relay.after.loads.includes(family.state().relayField.plate);
      // In this counter-world a loaded contact is latched. The same
      // reflection command has no effect while the load is on it.
      const locked = name === 'latched' && release;
      const board = locked
        ? game.observe()
        : game.action(map(id), id === 6 ? { x: flipX ? 63 - x : x, y: flipY ? 63 - y : y } : act.data);
      n++;
      const a = await read(board);
      const v = await family.after(p, i, b.o, a.o, b.rows, a.rows, []);
      await family.record(b.o, a.o, act, b.rows, a.rows, p, i, []);
      result.checks.push([b.hash, id, a.hash, !!v.matched, i]);
      if (!v.matched) {
        assert.ok(v.seal_prefix && !family.state().relay?.length);
        assert.equal(family.state().transfer.support.evidence, saved.transfer.support.evidence);
        return { ...result, actions: n, status: 'stopped', reason: v.reason, review: trace.return ?? null };
      }
      if (board.levelsCompleted)
        return {
          ...result,
          actions: n,
          status: 'credit',
          review: trace.return,
          policies: trace.policies.map((p) => [p.name, p.decision, p.operation]),
        };
      b = a;
      if (v.seal_prefix) break;
    }
  }
  return { ...result, actions: n, status: 'bound' };
}
const results = [];
for (const name of ['west', 'south', 'ambiguous', 'inert', 'latched']) results.push(await run(name));
console.log(JSON.stringify(results, null, 2));
