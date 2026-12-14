// T53/T54. Exercise the real service without injecting observations into the solver.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { peers } from '../rs05k/peers.mjs';
import { BrowserV6Agent } from '../../../../src/runtime/v6-agent.ts';
import { V6AgentService } from '../../../../src/runtime/v6-agent-service.ts';
import { V6_REFERENCE_COMMIT } from '../../../../src/runtime/v6-agent-protocol.ts';
import { createNativeV6Runtime } from '../../../../src/logos-engine/v6-native-runtime.ts';
import { defaultRecoveryPack } from '../../../../src/sic/active-recovery.ts';
import { InnerVoice } from '../../../../src/sic/inner-voice.ts';
import { readNativeResolution } from '../../../../src/sic/native-resolution.ts';

crypto.randomUUID = () => '98d555fa-6cf9-42fc-b483-9225bfc834d9';
const base = new URL(
  '../../../../reference/v6/' + V6_REFERENCE_COMMIT + '/source/agents/yf_arc3_v6/',
  import.meta.url,
);
const read = (p) => JSON.parse(readFileSync(new URL(p, base)));
const common = read('laya_proto/common_frontier_policy.drm.json'),
  strategy = read('morphology_policy/strategy.drm');
const hash = (data) => createHash('sha256').update(JSON.stringify(data)).digest('hex');
const run = async (mode) => {
  const room = peers('TEST', false);
  let board = room.observe(),
    rt,
    ticket,
    awaiting,
    previews = 0;
  const voice = mode === 'observe' ? new InnerVoice() : undefined;
  const service = new V6AgentService(
    async (recovery) => (rt = await createNativeV6Runtime({ common, strategy }, { recovery })),
  );
  const commands = [],
    plans = [],
    returns = [],
    nodes = [],
    memory = [],
    raw = [],
    symbolic = [];
  const started = performance.now(),
    cpu = process.cpuUsage();
  const capture = () => {
    const graph = rt.inspectKnowledge();
    const facts = Object.fromEntries(
      Object.entries(graph.nodes).map(([id, n]) => {
        assert.equal(n.origin.source_digest, rt.sourceDigest);
        // The recovery manifest includes the mode. Keep all payload fields
        // except the wall timestamp of diagnostic traces.
        let value = n.value;
        if (id.startsWith('reasoning:trace:')) {
          assert.equal(n.component, 'native_reasoning_trace');
          const trace = rt.knowledge.stateValue(id);
          assert.ok(Number.isFinite(trace.created));
          const { created, ...content } = trace;
          value = content;
        }
        return [id, hash({ ...n, value, origin: { ...n.origin, source_digest: 'manifest' } })];
      }),
    );
    assert.ok(graph.nodes['reasoning:trace:1']);
    nodes.push(facts);
    memory.push(hash([facts, rt.functionalMemory.read(rt.observation), rt.families.map((f) => f.state())]));
    symbolic.push(hash(rt.inspectRelations() ?? {}));
    raw.push([graph.revision, graph.chain, rt.executionDigest]);
  };
  const agent = new BrowserV6Agent({
    transport: {
      async request(op) {
        if (op.type === 'advance') assert.equal(op.ticketId, ticket.id);
        const r = await service.handle(op);
        ticket = r.ticket;
        if (r.ok) capture();
        return r;
      },
      dispose() {},
      reset() {},
    },
    recoveryConfiguration: () => ({
      ...defaultRecoveryPack,
      solver: 'sic',
      ...(mode === 'sic' ? {} : { relationMode: 'observe' }),
    }),
    getObservation: () => board,
    canDispatch: () => true,
    actionsPerLevel: 6,
    parallelWorkers: 1,
    onState(s) {
      if (awaiting && s.sequence === awaiting && s.actions === s.sequence) {
        voice.acquire(s, board.frame, board.frames, !!board.levelsCompleted);
        awaiting = undefined;
      }
    },
    async dispatch(action) {
      const s = agent.snapshot;
      assert.ok(ticket.nativeExecutionDigest);
      assert.equal(s.phase, 'authorised_not_executed');
      const plan = s.trace.findLast((t) => t.kind === 'sic_native_plan');
      assert.ok(plan);
      plans.push([ticket.observationRef, ticket.actionIndex, ticket.decisionRevision, plan, action]);
      commands.push(action);
      if (voice) {
        const frozen = hash([rt.inspectRelations(), board, s.actions, s.levelsCompleted, ticket]);
        const show = () => [readNativeResolution(s), voice.prepare(s, action, board.frame), voice.selection];
        const first = hash(show());
        for (let i = 0; i < 3; i++) {
          assert.equal(hash(show()), first);
          previews++;
        }
        assert.equal(
          hash([
            rt.inspectRelations(),
            board,
            agent.snapshot.actions,
            agent.snapshot.levelsCompleted,
            ticket,
          ]),
          frozen,
        );
        awaiting = s.sequence + 1;
      }
      board = room.click(action.data);
      returns.push(hash(board));
      return { observation: board, executionMs: 1 };
    },
  });
  try {
    await agent.run(6);
    const elapsed = performance.now() - started;
    const usage = process.cpuUsage(cpu);
    assert.notEqual(agent.snapshot.status, 'error', agent.snapshot.message);
    assert.equal(board.levelsCompleted, 1);
    assert.equal(commands.length, 4);
    assert.equal(agent.snapshot.sicActionCoverage.sicOnly, commands.length);
    assert.equal(awaiting, undefined);
    assert.equal(nodes.length >= commands.length, true);
    return {
      mode,
      previews,
      actions: commands.length,
      wallMs: Math.round(elapsed),
      cpuMs: Math.round((usage.user + usage.system) / 1000),
      peakKiB: process.resourceUsage().maxRSS,
      commands: hash(commands),
      tickets: hash(plans),
      returns: hash(returns),
      memory: hash(memory),
      symbolic: hash(symbolic),
      nodes,
      raw,
    };
  } finally {
    agent.dispose();
  }
};
const results = [];
for (const mode of ['sic', 'observe', 'silent']) results.push(await run(mode));
const [a, o, s] = results;
for (const { nodes, raw, ...summary } of results) console.log(JSON.stringify(summary));
for (const other of [o, s]) {
  for (const [n, record] of a.nodes.entries()) {
    const changed = Object.keys(record).filter((k) => record[k] !== other.nodes[n]?.[k]);
    if (changed.length) console.error(n, changed.slice(0, 6));
  }
  for (const k of ['commands', 'tickets', 'returns', 'memory']) assert.equal(a[k], other[k], k);
}
assert.equal(o.symbolic, s.symbolic);
assert.equal(o.previews, 12);
assert.equal(s.previews, 0);
