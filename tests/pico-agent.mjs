import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BrowserV6Agent } from '../src/runtime/v6-agent.ts';
import { V6AgentService } from '../src/runtime/v6-agent-service.ts';
import { campaignNodeLimit, createNativeV6Runtime } from '../src/logos-engine/v6-native-runtime.ts';
import { createPicoBackend } from '../src/games/pico/backend.ts';
import { defaultRecoveryPack } from '../src/sic/active-recovery.ts';
import { createTransportPortfolio } from '../src/sic/transport-portfolio.ts';
import { readTransport } from '../src/gsa/observed-transport.ts';

const read = (name) =>
  JSON.parse(
    readFileSync(
      new URL(
        '../reference/v6/786dcf51ca57773d8e3a8948ce9ea3655e7baf8e/source/agents/yf_arc3_v6/' + name,
        import.meta.url,
      ),
      'utf8',
    ),
  );
const declarations = {
  common: read('laya_proto/common_frontier_policy.drm.json'),
  strategy: read('morphology_policy/strategy.drm'),
};
const recovery = { ...defaultRecoveryPack, solver: 'sic', relationMode: 'active' };

test('An initial deadlock resets once and resumes on native tickets', async () => {
  const service = new V6AgentService(() => createNativeV6Runtime(declarations, { recovery }));
  const b = createPicoBackend();
  const root = b.dispatch({ type: 'load', code: 'PICO' });
  let current = b.dispatch({ type: 'action', actionId: 3 }),
    resets = 0;
  const tickets = [],
    stops = [];
  const agent = new BrowserV6Agent({
    transport: {
      async request(op) {
        const result = await service.handle(op);
        if (result.kind === 'stopped') stops.push(result.reason);
        if (result.ticket) tickets.push(result.ticket.actionIndex);
        return result;
      },
      reset() {},
      dispose() {},
    },
    getObservation: () => current,
    canDispatch: () => true,
    onState: () => {},
    resetLevel: async () => {
      resets++;
      current = b.dispatch({ type: 'reset' });
      assert.deepEqual(current.frame, root.frame);
      return current;
    },
    dispatch: async (a) => (current = b.dispatch({ type: 'action', actionId: a.id })),
  });
  await agent.run(17);
  assert.deepEqual(stops, ['sic_observed_transport_deadlock']);
  assert.equal(resets, 1);
  assert.deepEqual(tickets.slice(0, 17), [...Array.from({ length: 16 }, (_, i) => i), 0]);
});

test('Rebind by shape after a palette permutation and translation, reject ambiguous and contradictory frames', async () => {
  const game = createPicoBackend();
  const root = game.dispatch({ type: 'load', code: 'PICO' });
  const shift = (rows) =>
    rows.map((r) =>
      r
        .slice(1)
        .concat(r[0])
        .map((c) => (c + 5) % 16),
    );
  const moved = shift(root.frame);
  assert.deepEqual(readTransport(moved).start, readTransport(root.frame).start);
  const family = createTransportPortfolio(async () => ({ moves: [3], strategy: 'invalid' }));
  const o = {
    observation_ref: 'first',
    available_action_refs: ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4'],
    levels_completed: 0,
  };
  const inputs = o.available_action_refs.map((action_ref) => ({ action_ref, data: {} }));
  const p = await family.propose(o, moved, inputs, 600);
  assert.equal(p.strategy, 'least-actions');
  assert.equal(p.actions.length, 16);
  assert.equal(family.before(p, 0, { frame_rows: moved }).admitted, true);
  assert.equal(family.after(p, 0, o, o, moved, moved).matched, false);
  const broken = structuredClone(moved);
  const { originXPx: x, originYPx: y, cellWidthPx: n } = root.enginePerceptions.grid;
  const scene = readTransport(moved);
  const dst = [...scene.floor].find(
    (i) => !scene.goals.includes(i) && !scene.start.boxes.includes(i) && i !== scene.start.player,
  );
  const src = scene.start.player;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++)
      broken[y + Math.floor(dst / scene.width) * n + j][x - 1 + (dst % scene.width) * n + i] =
        moved[y + Math.floor(src / scene.width) * n + j][x - 1 + (src % scene.width) * n + i];
  assert.equal(readTransport(broken), undefined);
  assert.equal(family.before(p, 0, { frame_rows: broken }).admitted, false);
});

test('Long sessions reserve graph capacity from the declared action budget', () => {
  const campaign = { targetLevels: 20, levelActionCaps: Array(20).fill(600) };
  assert.equal(campaignNodeLimit(campaign), 48000);
  assert.equal(campaignNodeLimit({ ...campaign, maxActions: 800 }), 16384);
  assert.equal(campaignNodeLimit({ targetLevels: 1, levelActionCaps: [600] }), 16384);
  assert.equal(campaignNodeLimit({ targetLevels: 1, levelActionCaps: [1000000] }), 65536);
});
