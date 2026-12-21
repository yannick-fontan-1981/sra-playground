// Isolated decision ablation. Only the public input domain, the observer,
// game dispatcher and watchdog are shared. No SIC solver is asked for a plan.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { GsaPilot } from '../../../../../src/sic/gsa-pilot.ts';
import { observedCommandKey } from '../../../../../src/sic/observed-command-frontier.ts';
import {
  measureNativeObservation,
  ObservedInputDomain,
  publicFrameHash,
} from '../../../../../src/logos-engine/v6-native-observer.ts';

export async function solo(code, board, game, target, budgets, limit) {
  const levelStats = [],
    hash = createHash('sha256');
  let actions = 0,
    revision = 0,
    reason = 'target_levels_completed';
  async function read() {
    const packet = {
      frame_rows: board.frame,
      frame_hash: await publicFrameHash(board.frame),
      level: board.level,
      levels_completed: board.levelsCompleted,
      state: board.state,
      available_action_refs: board.availableActionIds.map((i) => 'ACTION' + i),
    };
    return { packet, o: await measureNativeObservation(packet, ++revision, 'isolated') };
  }
  for (let level = 1; level <= target; level++) {
    const budget = budgets[level - 1],
      start = performance.now(),
      prior = actions;
    process.send({ kind: 'level-started', level, target, budget });
    globalThis.i1Level(level, board);
    const pilot = new GsaPilot(Number(process.env.GSA_FOLD));
    let { packet, o } = await read();
    while (actions - prior < budget.actions && board.levelsCompleted < level) {
      if (board.state === 'GAME_OVER') {
        reason = 'game_over';
        break;
      }
      const domain = new ObservedInputDomain(limit),
        inputs = domain.candidates(o);
      const vote = pilot.choose(o, inputs, budget.actions - (actions - prior), true);
      if (!vote) {
        reason = 'frontier_exhausted';
        break;
      }
      const c = inputs.find((x) => observedCommandKey(x) === vote.command);
      assert(c && vote.source === o.observation_ref);
      const step = { expected_before: o };
      domain.bindProposal({ actions: [c], steps: [step] });
      assert(await ObservedInputDomain.pointGuard(packet, c, step));
      const id = Number(c.action_ref.slice(6)),
        action = { id, ...(id === 6 ? { data: c.data } : {}) };
      const before = board,
        old = o;
      const ticket = 'solo/' + ++actions;
      globalThis.i2Record('pilot', { ticket, ...vote });
      board = await game({ type: 'action', actionId: id, ...(id === 6 ? { data: c.data } : {}) });
      globalThis.i1Effect(action, { id: ticket, family: 'gsa-pilot' }, before, board);
      process.send({
        kind: 'command-applied',
        sicAuthorized: false,
        levelsCompleted: board.levelsCompleted,
        command: { id },
      });
      hash.update(
        JSON.stringify([action, board.frame, board.frames, board.level, board.levelsCompleted, board.state]),
      );
      if (board.levelsCompleted >= level) break;
      ({ packet, o } = await read());
      pilot.record(old, o, c, null);
    }
    const row = {
      level,
      budget,
      won: board.levelsCompleted >= level,
      actions: actions - prior,
      ms: Math.round(performance.now() - start),
      prefixHash: hash.copy().digest('hex'),
    };
    levelStats.push(row);
    process.send({ kind: 'level-finished', level: row });
    if (!row.won) {
      if (row.actions === budget.actions) reason = 'level_action_budget';
      break;
    }
  }
  return {
    code,
    target,
    levelStats,
    actions,
    authority: 0,
    levels: board.levelsCompleted,
    mode: 'gsa-only',
    parallelWorkers: 1,
    reason,
    status: 'stopped',
  };
}
