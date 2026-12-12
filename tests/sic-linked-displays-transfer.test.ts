import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createNativeV6Runtime } from '../src/logos-engine/v6-native-runtime.ts';
import { hydrateNativeState, isNativeStateGraph } from '../src/logos-engine/v6-native-state-graph.ts';
import { V6AgentService } from '../src/runtime/v6-agent-service.ts';
import { V6_REFERENCE_COMMIT, type V6PublicObservation, type V6Ticket } from '../src/runtime/v6-agent-protocol.ts';
import { defaultRecoveryPack } from '../src/sic/active-recovery.ts';
import { measurementId } from '../src/sic/measure-and-match.ts';

const root = new URL('../reference/v6/' + V6_REFERENCE_COMMIT + '/source/agents/yf_arc3_v6/', import.meta.url);
const load = async (file: string) => JSON.parse(await readFile(new URL(file, root), 'utf8'));
const [common, strategy] = await Promise.all([
  load('laya_proto/common_frontier_policy.drm.json'), load('morphology_policy/strategy.drm'),
]);

type Point = [number, number];
type Fault = 'duplicate' | 'no_change';

// Two independent sessions. In each one the distinctive switch moves from
// left to right. Switching exposes a second address, either via that same
// port or via its peer. Nothing from the scene except public packets is
// passed to SIC. The environment computes the outcome from the actual click.
function instrument(repeat: boolean, fault?: Fault, cold = false) {
  let level = 1, completed = 0, turns = 0;
  let switched = false, display: number | null = null, replies = 0;
  const measured = new Set<number>();
  function layout() {
    const transfer = level === 2 || cold;
    const flip = repeat !== transfer;
    const y = transfer ? 34 : 29;
    const delta = flip ? 19 : -19;
    const ports: Point[] = transfer ? [[12, y], [48, y]] : [[8, y], [54, y]];
    const fields: Point[] = transfer ? [[19, y + delta], [51, y + delta]] : [[13, y + delta], [42, y + delta]];
    const buttons: Point[] = transfer ? [[10, y - delta], [44, y - delta]] : [[22, y - delta], [47, y - delta]];
    const lever = Number(transfer);
    const initial = Number(flip);
    const portsToSources = [initial, initial];
    if (switched) portsToSources[repeat ? lever : 1 - lever] = 1 - initial;
    const symbols = repeat ? [1, 0] : [0, 1];
    const answers = repeat ? [1, 0] : [0, 1];
    const requests = [initial, 1 - initial];
    return { ports, fields, buttons, lever, initial, portsToSources, symbols, answers, requests,
      direction: Math.sign(delta), transfer, y };
  }
  function visibleLayout() {
    const m=layout();
    const transpose=([x,y]:Point):Point=>[y,x];
    return repeat && m.transfer?{...m,ports:m.ports.map(transpose),
      fields:m.fields.map(transpose),buttons:m.buttons.map(transpose)}:m;
  }
  function packet(stepIndex: number): V6PublicObservation {
    const { ports, fields, buttons, lever, direction, transfer, y, portsToSources, symbols, answers, requests } = layout();
    const ink = (v: number) => (v * (repeat ? 3 : 5) + (transfer ? 7 : 2)) % 16;
    const frame = Array.from({ length: 64 }, () => Array<number>(64).fill(ink(0)));
    function ring([x, y]: Point, w: number, h: number) {
      for (let j = -h; j <= h; j++) for (let i = -w; i <= w; i++)
        if (Math.abs(i) === w || Math.abs(j) === h) frame[y + j]![x + i] = ink(1);
    }
    function stripe([x, y]: Point, width: number, shift: number, colour: number) {
      frame[y + shift]!.fill(ink(colour), x - width, x + width + 1);
    }
    function glyph([x, y]: Point, symbol: number) {
      const points = transfer ? [[0, 0], [1, -1], [-1, -1]] : [[0, 0], [1, 0], [-1, 0]];
      for (const [u, v] of points) frame[y + (symbol ? u! : v!)]![x + (symbol ? v! : u!)] = ink(9);
    }
    const screen: Point = [repeat ? 33 : 29, y];
    ring(screen, 5, 5);
    if (display !== null) glyph(screen, display);
    for (const [i, p] of ports.entries()) {
      ring(p, 4, 4);
      stripe(p, 3, 4 * direction, i + 2);
      frame[p[1]]![p[0]] = ink(10);
      if (i === lever) frame[p[1] + Number(repeat)]![p[0] + 1] = ink(10);
    }
    for (const [i, f] of fields.entries()) {
      ring(f, transfer ? 6 : 5, 4);
      stripe(f, 4, 4 * direction, measured.has(i) ? 5 + i : 4);
      portsToSources.forEach((source, port) => {
        if (source === i) frame[f[1] - 4 * direction]![f[0] + 2 * port - 1] = ink(2 + port);
      });
    }
    for (const [i, p] of buttons.entries()) {
      ring(p, 5, 5);
      if (measured.size === 2) {
        const requested = requests[replies % 2]!;
        stripe(p, 4, direction * 5, 5 + requested);
        glyph(p, transfer && fault === 'duplicate' ? symbols[requested]! : answers[i]!);
      } else frame[p[1]]![p[0]] = ink(8);
    }
    const visible=repeat && transfer?frame[0]!.map((_,i)=>frame.map(row=>row[i]!)):frame;
    return { frame:visible, frames: [visible], level, levelsCompleted: completed, stepIndex,
      availableActionIds: [6], state: completed === 2 ? 'WIN' : 'NOT_FINISHED' };
  }
  function apply(ticket: V6Ticket) {
    const { ports, buttons, lever, transfer, portsToSources, symbols, answers, requests } = visibleLayout();
    const at = ([x, y]: Point) => x === ticket.data.x && y === ticket.data.y;
    const port = ports.findIndex(at), button = buttons.findIndex(at);
    turns++;
    if (port >= 0 && measured.size < 2) {
      const source = portsToSources[port]!;
      if (!(fault === 'no_change' && transfer && measured.size === 1)) {
        measured.add(source);
        display = symbols[source]!;
        if (port === lever) switched = true;
      }
    } else if (button >= 0 && measured.size === 2 && answers[button] === symbols[requests[replies]!]) {
      if (++replies === 2) {
        if (++completed === 1) {
          level++; measured.clear(); switched = false; display = null; replies = 0;
        }
      }
    }
  }
  return { packet, apply, layout:visibleLayout, get completed() { return completed; }, get turns() { return turns; } };
}

async function session(repeat: boolean, fault?: Fault, cold = false) {
  const room = instrument(repeat, fault, cold);
  const service = new V6AgentService(recovery => createNativeV6Runtime({ common, strategy }, { recovery }));
  const sessionId = 'display-transfer';
  let reply = await service.handle({ type: 'init', sessionId, sequence: 0, observation: room.packet(0),
    recovery: { ...defaultRecoveryPack, solver: 'sic' }, budgets: { targetLevels: 2, levelActionCaps: [10, 10] } });
  const seen = new Set<string>();
  async function step(point: Point, status: string, proof: string[] = []) {
    const ticket = reply.ticket;
    assert.ok(ticket, reply.reason ?? 'missing native ticket');
    assert.equal(ticket.actionRef, 'ACTION6');
    assert.ok(ticket.graphChain && ticket.nativeExecutionDigest);
    assert.ok(!seen.has(ticket.id));
    seen.add(ticket.id);
    const trace = reply.snapshot.trace as Record<string, any>[];
    const plan = trace.findLast(t => t.kind === 'sic_native_plan');
    const guard = trace.findLast(t => t.kind === 'before_guard');
    assert.equal(plan?.family, measurementId);
    assert.equal(plan.authority, 'sicOnly');
    assert.equal(plan.observationRef, ticket.observationRef);
    assert.ok(guard?.admitted && guard.point_bound && guard.observation_ref === ticket.observationRef);
    assert.deepEqual(ticket.data, { x: point[0], y: point[1] });
    assert.deepEqual(plan.command.data, ticket.data);
    for (const ref of proof) assert.ok(plan.need.evidence.includes(ref), 'missing prior evidence ' + ref);
    room.apply(ticket);
    reply = await service.handle({ type: 'advance', sessionId, sequence: room.turns, ticketId: ticket.id,
      executionMs: 1, observation: room.packet(room.turns) });
    const log = reply.snapshot.trace as Record<string, any>[];
    const outcomes = log.filter(e => e.kind === 'actual_outcome' && e.sic_plan === plan.id);
    const seals = log.filter(e => e.kind === 'sealed_prefix' && e.revision === ticket.decisionRevision);
    assert.equal(seals.length, 1);
    assert.equal(seals[0]!.family, measurementId);
    assert.equal(seals[0]!.acquired_actions, 1);
    assert.equal(outcomes.length, 1);
    assert.equal(outcomes[0]!.reason, 'coherence_' + status);
    assert.equal(outcomes[0]!.matched, status !== 'contradicted');
    assert.equal(reply.snapshot.actions, room.turns);
    if (reply.kind === 'boundary' && room.completed < 2)
      reply = await service.handle({ type: 'resume', sessionId, sequence: room.turns });
    return [ticket.observationRef, outcomes[0]!.observation_ref as string];
  }
  async function retained() {
    const { knowledge } = await service.handle({ type: 'inspect', sessionId, sequence: room.turns });
    const node = knowledge?.nodes['family_state:' + measurementId];
    assert.ok(node);
    assert.ok(knowledge && isNativeStateGraph(node.value));
    const decoded = hydrateNativeState(node.value, key => knowledge.nodes[key]!.value);
    return decoded as { changedLink?: { before: string; after: string }; local?: {
      facts: { source: string; prior: string; returned: string }[] } };
  }
  return { room, step, retained, get reply() { return reply; } };
}

async function transfer(repeat: boolean, fault?: Fault) {
  const run = await session(repeat, fault);
  const { room, step } = run;
  let role: string[] = [];
  for (const level of [1, 2]) {
    const { ports, buttons, requests, symbols, answers, fields, initial } = room.layout();
    if (level === 2) {
      const memory = await run.retained();
      assert.equal(memory.local, undefined, 'the previous measurements must not be carried over');
      assert.deepEqual([memory.changedLink?.before, memory.changedLink?.after], role);
      assert.deepEqual(room.packet(4).frame, instrument(repeat, fault, true).packet(0).frame);
    }
    const lever = level - 1;
    const first = await step(ports[lever]!, 'confirmed', role);
    if (level === 1) role = first;
    const second = await step(ports[repeat ? lever : 1 - lever]!,
      level === 2 && fault === 'no_change' ? 'contradicted' : 'confirmed', first);
    if (level === 2 && fault) {
      const facts = (await run.retained()).local?.facts;
      assert.ok(facts);
      assert.equal(facts.length, fault === 'duplicate' ? 2 : 1);
      assert.equal(facts[0]!.source, fields[initial]!.join(','));
      assert.deepEqual([facts[0]!.prior, facts[0]!.returned], first);
      break;
    }
    for (const [index, request] of requests.entries()) {
      const answer = answers.indexOf(symbols[request]!);
      await step(buttons[answer]!, index === 0 ? 'next_request' : 'credit', [...first, ...second]);
    }
    assert.equal(room.completed, level);
  }
  return run;
}

for (const repeat of [false, true]) test('full native SIC transfers a moved switch and ' +
    (repeat ? 'repeats it to reach the second field' : 'uses the other port for the second field'), async () => {
  const run = await transfer(repeat);
  assert.equal(run.room.turns, 8);
  assert.equal(run.reply.snapshot.levelsCompleted, 2);
  // Counterfactual: the exact same target pixels alone would elicit the left port.
  const cold = await session(repeat, undefined, true);
  const [x, y] = cold.room.layout().ports[0]!;
  assert.deepEqual(cold.reply.ticket?.data, { x, y });
});

test('two matching answers give no justified reply', async () => {
  const run = await transfer(false, 'duplicate');
  assert.ok(run.reply.ticket, 'a fallback still receives a ticket');
  assert.notEqual((run.reply.snapshot.proposal as any)?.kind, measurementId);
  assert.equal(run.reply.snapshot.levelsCompleted, 1);
});

test('a stationary field contradicts the second measurement without inventing a value', async () => {
  const run = await transfer(true, 'no_change');
  assert.notEqual((run.reply.snapshot.proposal as any)?.trial?.kind, 'reply');
  assert.equal(run.reply.snapshot.levelsCompleted, 1);
});
