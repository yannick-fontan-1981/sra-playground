import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BrowserV6Agent } from '../src/runtime/v6-agent.ts';
import { V6AgentService } from '../src/runtime/v6-agent-service.ts';
import { createNativeV6Runtime } from '../src/logos-engine/v6-native-runtime.ts';
import { defaultRecoveryPack } from '../src/sic/active-recovery.ts';
import { ObservedInputDomain, measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
import { nativeTransport } from '../src/sic/native-transport.ts';
import { replay } from '../src/gsa/transport/world.ts';

// A public signal row, with a separate bit for the destination, represents
// the machine state. The active connector and the payload can share any
// address with a target. The wiring need not correspond to grid offsets.
function system(order, degree, loadPort, commands, colors = [1, 2, 4]) {
  const edges = order.map(() => Array(degree).fill(-1));
  const link = (a, b, d) => {
    edges[a][d] = b;
    edges[b][d ^ 1] = a;
  };
  for (let i = 1; i < order.length; i++) link(order[i - 1], order[i], i === 1 && degree > 2 ? 2 : loadPort);
  if (degree === 6) link(order.at(-2), order[0], 0);
  const opposite = commands.map((_, d) => d ^ 1);
  const start = { player: order[0], boxes: [order[2]] },
    goals = [order.at(-1)];
  const frame = ({ player, boxes }) => {
    const rows = Array.from({ length: 64 }, () => Array(64).fill(0));
    for (const [i, c] of commands.entries()) if (c.action_ref === 'ACTION6') rows[c.data.y][c.data.x] = i + 3;
    const signals = edges.map(
      (_, p) =>
        (p === player ? colors[0] : 0) |
        (boxes.includes(p) ? colors[1] : 0) |
        (goals.includes(p) ? colors[2] : 0),
    );
    rows[0].splice(0, signals.length, ...signals);
    return rows;
  };
  const network = ([row]) => {
    const find = (c) => row.slice(0, edges.length).flatMap((v, i) => (v & c ? [i] : []));
    const active = find(colors[0]);
    if (active.length !== 1) return;
    return {
      commands,
      problem: {
        edges,
        opposite,
        goals: find(colors[2]),
        start: { player: active[0], boxes: find(colors[1]) },
      },
    };
  };
  return { start, frame, network, commands, order };
}
const direction = (id) => ({ action_ref: 'ACTION' + id, data: {} });
const long = () =>
  system(
    Array.from({ length: 23 }, (_, i) => (i * 7 + 2) % 23),
    2,
    1,
    [direction(5), direction(3)],
  );
const taps = () =>
  system(
    [6, 0, 2, 5, 3, 1, 4],
    6,
    4,
    Array.from({ length: 6 }, (_, i) => ({ action_ref: 'ACTION6', data: { x: 1 + 3 * i, y: 15 - i } })),
    [8, 1, 2],
  );
const obs = (i, sys, won = false) => ({
  observation_ref: 'state-' + i,
  level_epoch: 1,
  levels_completed: Number(won),
  frame_hash: 'h' + i,
  state: won ? 'WIN' : 'NOT_FINISHED',
  available_action_refs: [...new Set(sys.commands.map((c) => c.action_ref))],
});
const settings = { nodes: 512, mem: 64, strategy: 'reverse' };

for (const [label, create] of [
  ['renamed 23-station line', long],
  ['six-port circuit with a shared click command', taps],
])
  test('SRA uses the observed ports on a ' + label + ' and reconciles every ticket', async () => {
    const sys = create(),
      outcomes = [];
    const family = nativeTransport({ network: sys.network, settings, observe: (o) => outcomes.push(o.end) });
    let state = sys.start,
      done = false,
      count = 0;
    while (!done && count < 32) {
      let before = obs(count, sys),
        rows = sys.frame(state);
      before = await measureNativeObservation({ ...before, level: 1, frame_rows: rows }, 1);
      const inputs = new ObservedInputDomain(64).candidates(before);
      const offer = await family.propose(before, rows, inputs, 32 - count);
      assert.equal(offer?.status, 'proposed');
      assert.equal(offer.strategy, 'transport/reverse');
      assert.equal(offer.actions.length, Math.min(16, sys.order.length - count - 2));
      for (const [i, action] of offer.actions.entries()) {
        assert.ok(family.before(offer, i, { frame_rows: rows }, before).admitted);
        if (action.action_ref === 'ACTION6') {
          const packet = { level: 1, frame_rows: rows, frame_hash: before.frame_hash };
          assert.ok(await ObservedInputDomain.pointGuard(packet, action, offer.steps[i]));
          const changed = structuredClone(packet);
          changed.frame_rows[action.data.y][action.data.x] = 0;
          assert.equal(await ObservedInputDomain.pointGuard(changed, action, offer.steps[i]), false);
        }
        const id = 1 + sys.commands.findIndex((c) => JSON.stringify(c) === JSON.stringify(action));
        assert.ok(id);
        const move = replay(sys.network(rows).problem, [id]);
        assert.ok(move);
        state = move.state;
        done = move.solved;
        const next = sys.frame(state),
          after = obs(++count, sys, done);
        assert.equal(family.after(offer, i, before, after, rows, next).matched, true);
        const fact = family.record(before, after, action, rows, next, offer, i).events[0];
        assert.equal(fact.credit, done);
        assert.equal(fact.push, !!move.shifts.length);
        assert.deepEqual(fact.command, action);
        rows = next;
        before = after;
      }
    }
    assert.equal(done, true);
    assert.equal(count, sys.order.length - 2);
    assert.deepEqual(outcomes, ['solved']);
  });

test('Ambiguous bindings, duplicate operators and missing command data do not select a port', async () => {
  const sys = taps(),
    o = obs(0, sys),
    rows = sys.frame(sys.start);
  const family = nativeTransport({ network: sys.network, settings });
  assert.equal(
    await family.propose(
      o,
      rows,
      sys.commands.map((c) => ({ ...c, data: {} })),
      30,
    ),
    null,
  );
  const twin = structuredClone(rows);
  twin[0][1] |= 8;
  assert.equal(await family.propose(o, twin, sys.commands, 30), null);
  sys.commands[0] = sys.commands[1];
  assert.equal(await family.propose(o, rows, sys.commands, 30), null);
});
test('Changing a binding or observing a contradiction invalidates the corresponding proposal', async () => {
  const sys = long(),
    rows = sys.frame(sys.start),
    o = obs(0, sys);
  const family = nativeTransport({ network: sys.network, settings });
  const p = await family.propose(o, rows, sys.commands, 40);
  assert.ok(p);
  sys.commands.reverse();
  assert.equal(family.before(p, 0, { frame_rows: rows }, o).admitted, false);
  sys.commands.reverse();
  assert.equal(family.after(p, 0, o, o, rows, rows).matched, false);
  family.record(o, o, p.actions[0], rows, rows, p, 0);
  assert.equal(await family.propose(o, rows, sys.commands, 40), null);
  sys.commands.reverse();
  assert.equal((await family.propose(o, rows, sys.commands, 40))?.actions[0].action_ref, 'ACTION5');
});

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
for (const [kind, create, strategy] of [
  ['station controls', long],
  ['addressed connections', taps],
  ['station controls with reverse search', long, 'reverse'],
  ['addressed connections with event search', taps, 'fa2'],
])
  test('Native SRA executes ' + kind + ' against the public signal panel', async () => {
    const sys = create();
    const outcomes = [];
    const service = new V6AgentService(() =>
      createNativeV6Runtime(declarations, {
        recovery: { ...defaultRecoveryPack, solver: 'sic', relationMode: 'active' },
        transportNetwork: sys.network,
        transportOptions: strategy
          ? {
              settings: { strategy, nodes: 4096, procs: 1 },
              observe: (out) =>
                outcomes.push([out.stats.details.winner, Object.keys(out.stats.details.portfolio)]),
            }
          : undefined,
      }),
    );
    let s = sys.start,
      done = false;
    function observe() {
      const frame = sys.frame(s);
      return {
        gameCode: 'SIGNALS',
        frame,
        frames: [frame],
        state: done ? 'WIN' : 'NOT_FINISHED',
        availableActionIds: done ? [] : [...new Set(sys.commands.map((c) => Number(c.action_ref.slice(6))))],
        canUndo: false,
        canSelectLevel: false,
        level: 1,
        levelCount: 1,
        levelsCompleted: Number(done),
        defaultFps: 15,
      };
    }
    const tickets = [],
      stops = [],
      events = [];
    let current = observe();
    const agent = new BrowserV6Agent({
      transport: {
        async request(op) {
          const r = await service.handle(op);
          if (r.kind === 'stopped') stops.push(r.reason);
          if (r.ticket) tickets.push(r.ticket);
          return r;
        },
        reset() {},
        dispose() {},
      },
      getObservation: () => current,
      canDispatch: () => true,
      onState: (v) => events.push(v),
      dispatch: async (action) => {
        const id =
          1 +
          sys.commands.findIndex(
            (c) =>
              c.action_ref === 'ACTION' + action.id &&
              Object.keys(c.data).every((k) => c.data[k] === action.data[k]),
          );
        assert.ok(id);
        const next = replay(sys.network(current.frame).problem, [id]);
        assert.ok(next);
        s = next.state;
        done = next.solved;
        return (current = observe());
      },
    });
    await agent.run(32);
    assert.equal(
      done,
      true,
      JSON.stringify({ stops, last: events.at(-1)?.message, tickets: tickets.map((t) => t.actionIndex) }),
    );
    assert.deepEqual(
      tickets.map((t) => t.actionIndex),
      Array.from({ length: sys.order.length - 2 }, (_, i) => i % 16),
    );
    // The second ticket series reuses the remaining route. No search
    // from a hidden level state is available or needed for that suffix.
    if (strategy) assert.deepEqual(outcomes, [[strategy, [strategy]]]);
    assert.ok(new Set(tickets.map((t) => t.decisionRevision)).size === Math.ceil(tickets.length / 16));
  });
