import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { BrowserV6Agent } from '../../../../src/runtime/v6-agent.ts';
import { V6AgentService } from '../../../../src/runtime/v6-agent-service.ts';
import { V6_REFERENCE_COMMIT } from '../../../../src/runtime/v6-agent-protocol.ts';
import { createNativeV6Runtime } from '../../../../src/logos-engine/v6-native-runtime.ts';
import { defaultRecoveryPack } from '../../../../src/sic/active-recovery.ts';
const base = new URL(
  '../../../../reference/v6/' + V6_REFERENCE_COMMIT + '/source/agents/yf_arc3_v6/',
  import.meta.url,
);
const load = async (path) => JSON.parse(await readFile(new URL(path, base), 'utf8'));
const [common, strategy] = await Promise.all([
  load('laya_proto/common_frontier_policy.drm.json'),
  load('morphology_policy/strategy.drm'),
]);
import { writeFileSync } from 'node:fs';
const [name, mode = 'full', target = '2', code = 'SS10'] = process.argv.slice(2);
const source = createGameDispatcher(async () => {
  throw Error('legacy');
});
// Isomorphic public views. Map the ticket back to the same physical game.
const game = {
  async dispatch(request) {
    const horizontal = mode === 'mirror',
      vertical = mode === 'vertical';
    let command = request;
    if (request.type === 'action' && (horizontal || vertical)) {
      const ids = horizontal ? [0, 1, 2, 4, 3, 5, 6] : [0, 2, 1, 3, 4, 5, 6];
      command = { ...request, actionId: ids[request.actionId] };
      if (request.actionId === 6)
        command.data = {
          x: horizontal ? 63 - request.data.x : request.data.x,
          y: vertical ? 63 - request.data.y : request.data.y,
        };
    }
    const raw = await source.dispatch(command);
    if (!horizontal && !vertical && mode !== 'palette') return raw;
    const n = raw.palette.length,
      shift = horizontal ? 2 : vertical ? 4 : 5;
    const palette = raw.palette.map((_, i) => raw.palette[(i + n - shift) % n]);
    const map = (rows) => rows.map((row, y) => row.map((_, x) => (rawValue(rows, x, y) + shift) % n));
    function rawValue(rows, x, y) {
      return rows[vertical ? 63 - y : y][horizontal ? 63 - x : x];
    }
    return { ...raw, palette, frame: map(raw.frame), frames: raw.frames.map(map) };
  },
};
let obs = await game.dispatch({ type: 'load', code });
const rows = [],
  counts = [],
  service = new V6AgentService((recovery) => createNativeV6Runtime({ common, strategy }, { recovery }));
let ticket;
const transport = {
  async request(op) {
    if (op.type === 'advance') assert.equal(op.ticketId, ticket.id);
    const r = await service.handle(op);
    if (op.type === 'advance') {
      const last = r.snapshot.trace.findLast((t) => t.kind === 'actual_outcome');
      Object.assign(rows.at(-1), { reason: last?.reason, review: last?.returnReview });
      if (last?.returnReview) console.log('review', JSON.stringify(last.returnReview));
    }
    if (op.type === 'undo_action' || op.type === 'reset_level')
      rows.at(-1).receipt = r.snapshot.trace.findLast(
        (t) => t.kind === 'action_undo' || t.kind === 'level_reset',
      );
    ticket = r.ticket;
    return r;
  },
  dispose() {},
  reset() {},
};
async function control(type) {
  rows.push({ level: obs.level, action: type });
  obs = await game.dispatch({ type });
  return obs;
}
const agent = new BrowserV6Agent({
  transport,
  getObservation: () => obs,
  canDispatch: () => true,
  onState() {},
  recoveryConfiguration: () => ({ ...defaultRecoveryPack, solver: 'sic' }),
  parallelWorkers: 1,
  actionsPerLevel: 150,
  targetLevels: +target,
  ...(mode === 'manual' ? {} : { canUndoAction: () => obs.canUndo, undoAction: () => control('undo') }),
  resetLevel: () => control('reset'),
  async dispatch(action) {
    const p = agent.snapshot.proposal,
      follow = p?.discoveryFollowUp,
      pressure = follow?.choice?.pressure;
    assert.ok(ticket.nativeExecutionDigest);
    if (pressure?.information)
      assert.ok(pressure.information.evidence.every((r) => p.question.hypothesis_refs.includes(r)));
    if (pressure?.returnRefs)
      assert.ok(pressure.returnRefs.every((ref) => p.question.hypothesis_refs.includes(ref)));
    rows.push({
      level: obs.level,
      action: action.id,
      data: action.data,
      index: ticket.actionIndex,
      information: pressure?.information,
      pressure: pressure?.kind,
      role: pressure?.role,
      ...(pressure ? { id: follow.id, evidence: pressure.returnRefs } : {}),
      ref: ticket.observationRef,
    });
    const start = performance.now();
    obs = await game.dispatch({ type: 'action', actionId: action.id, data: action.data });
    return { observation: obs, executionMs: performance.now() - start };
  },
});
while (obs.levelsCompleted < +target && agent.snapshot.canRun) {
  const start = rows.length;
  await agent.run(mode === 'single' ? 1 : 256);
  if (start === rows.length || ['error', 'stopped'].includes(agent.snapshot.status)) break;
}
for (let i = 1; i <= +target; i++) counts.push(rows.filter((x) => x.level === i).length);
console.log(name, obs.levelsCompleted, counts, agent.snapshot.status, agent.snapshot.message);
writeFileSync(name, JSON.stringify({ mode, code, counts, credit: obs.levelsCompleted, rows }, null, 2));
agent.dispose();
