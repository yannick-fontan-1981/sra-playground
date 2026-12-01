import assert from 'node:assert/strict';
import test from 'node:test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { NativeV6Runtime } from '../src/logos-engine/v6-native-runtime.ts';
import type { NativeCommand, NativeFamily, NativePoint } from '../src/logos-engine/v6-native-types.ts';
import type { GameObservation } from '../src/runtime/browser-games.ts';
import { toV6PublicObservation } from '../src/runtime/v6-agent-protocol.ts';
import { V6AgentService } from '../src/runtime/v6-agent-service.ts';
import { learnPatternAccessId } from '../src/sic/framed-contact.ts';

// The override runs the same public fixture against a git-extracted baseline.
// These contract checks are not physical arena victories.
const moduleUrl = process.env.SIC_F3_CURSOR_MODULE
  ? pathToFileURL(resolve(process.env.SIC_F3_CURSOR_MODULE)).href
  : new URL('../src/sic/cursor-role-memory.ts', import.meta.url).href;
const { createCursorRoleMemory, currentCursorRoles, cursorRoleMemoryId } = await import(moduleUrl);

type Presentation = { floor: [number, number]; ink: number; action: number; other: number; mask: NativePoint[] };
const presentations: Presentation[] = [
  { floor: [0, 1], ink: 9, action: 4, other: 5, mask: [[0, 0], [1, 0], [0, 1], [1, 1]] },
  { floor: [6, 13], ink: 2, action: 1, other: 3, mask: [[0, 0], [1, 0], [1, 1]] },
];

function world(p: Presentation, x: number, level: number): GameObservation {
  const frame = Array.from({ length: 64 }, () => Array.from({ length: 64 }, (_, u) => u < 20 ? p.floor[0] : p.floor[1]));
  for (const [dx, dy] of p.mask) frame[6 + dy]![x + dx] = p.ink;
  return { gameCode: 'UNKNOWN', frame, frames: [frame], state: 'NOT_FINISHED', availableActionIds: [p.action, p.other],
    level, levelCount: 2, levelsCompleted: level - 1, canUndo: false, canSelectLevel: true, defaultFps: 10 };
}

function witnessSource(actions: NativeCommand[]): NativeFamily {
  let calls = 0;
  return {
    id: learnPatternAccessId,
    async propose(observation) {
      if (observation.levels_completed !== 0 || calls === actions.length) return null;
      return { status: 'proposed', kind: learnPatternAccessId, actions: [actions[calls]!], steps: [{}],
        sicLocalDecision: { strategy: 'public_context_fixture' } };
    },
    before: () => ({ admitted: true, reason: 'public_fixture_bound' }),
    after: () => ({ matched: true, seal_prefix: true, reason: 'public_fixture_return' }),
    record: () => { calls++; return { events: [] }; },
    state: () => ({ calls }), restore: state => { calls = state.calls as number; },
  };
}

for (const [presentation, p] of presentations.entries()) {
  test(`native cursor retains two substrate effects and reuses the first scope (${presentation})`, async () => {
    const movement: NativeCommand = { action_ref: `ACTION${p.action}`, data: {} };
    const relocation: NativeCommand = { action_ref: `ACTION${p.other}`, data: {} };
    const family = createCursorRoleMemory();
    const service = new V6AgentService(() => new NativeV6Runtime({
      families: [family, witnessSource([movement, relocation, movement, relocation])],
      maxPointOccurrences: 100, adaptiveReasoning: true, sourceDigest: 'public-substrate-context', now: () => 0,
    }));
    const sessionId = 'native-substrate-' + presentation;
    let sequence = 0;
    const packet = (x: number, level: number) => toV6PublicObservation(world(p, x, level), sequence);
    let reply = await service.handle({ type: 'init', sessionId, sequence, observation: packet(4, 1),
      budgets: { targetLevels: 2, levelActionCaps: [16, 16] } });
    const advance = async (x: number, level: number) => {
      assert.equal(reply.kind, 'action');
      assert.ok(reply.ticket);
      sequence++;
      reply = await service.handle({ type: 'advance', sessionId, sequence, ticketId: reply.ticket.id,
        observation: packet(x, level), executionMs: 0 });
    };
    const resume = async () => {
      assert.equal(reply.kind, 'boundary');
      reply = await service.handle({ type: 'resume', sessionId, sequence });
    };
    // The same input moves two pixels on the first substrate and one on the second.
    await advance(6, 1);
    await resume();
    await advance(22, 1);
    await resume();
    await advance(23, 1);
    await resume();
    await advance(4, 2);
    await resume();

    assert.equal(reply.kind, 'action', 'the older substrate effect must still yield a native ticket');
    assert.equal(reply.command?.actionRef, movement.action_ref);
    const plan = reply.snapshot.trace.findLast((event: any) => event.kind === 'sic_native_plan') as any;
    assert.equal(plan.family, cursorRoleMemoryId);
    assert.equal(plan.strategy, 'reuse_observed_cursor');
    assert.equal(plan.authority, 'sicOnly');
    assert.equal(plan.planned, 2);
    assert.ok(plan.need.evidence.slice(1).every((ref: string) => ref.includes(':epoch:1:')));
    const profile = family.state().profiles.find((item: any) => item.effects.some((effect: any) => effect.action === movement.action_ref));
    assert.deepEqual(profile.effects.filter((effect: any) => effect.action === movement.action_ref).map((effect: any) => effect.floor).sort(),
      p.floor.map(String).sort());
    const revision = reply.ticket?.decisionRevision;
    await advance(6, 2);
    assert.equal(reply.ticket?.decisionRevision, revision);
    assert.equal(reply.ticket?.actionIndex, 1);
    await advance(8, 2);
    const outcome = reply.snapshot.trace.findLast((event: any) => event.kind === 'actual_outcome') as any;
    assert.equal(outcome.reason, 'cursor_role_reused');
  });

  test(`a real contradictory response rejects only its observed substrate (${presentation})`, async () => {
    const family = createCursorRoleMemory();
    const command: NativeCommand = { action_ref: `ACTION${p.action}`, data: {} };
    const observe = async (x: number, level: number, revision: number) => {
      const board = world(p, x, level), rows = board.frame;
      return { rows, observation: await measureNativeObservation({
        frame_rows: rows, frame_hash: await publicFrameHash(rows), level, levels_completed: level - 1,
        state: 'NOT_FINISHED', available_action_refs: board.availableActionIds.map(id => 'ACTION' + id),
      }, revision, 'scope-refutation-' + presentation) };
    };
    const [a, b, c, d] = await Promise.all([observe(4, 1, 0), observe(6, 1, 1), observe(22, 1, 2), observe(23, 1, 3)]);
    family.observePublicOutcome(a.observation, b.observation, command, a.rows, b.rows);
    family.observePublicOutcome(c.observation, d.observation, command, c.rows, d.rows);
    const before = await observe(24, 2, 4);
    const proposal = await family.propose(before.observation, before.rows, [command], 10);
    assert.ok(proposal);
    assert.equal(proposal.effect.floor, String(p.floor[1]));
    assert.deepEqual(proposal.effect.delta, [1, 0]);
    // Movement really occurs, but with a different length than predicted.
    const contradicted = await observe(26, 2, 5);
    const check = await family.after(proposal, 0, before.observation, contradicted.observation, before.rows, contradicted.rows);
    assert.equal(check.matched, false);
    assert.equal(check.seal_prefix, true);
    await family.record(before.observation, contradicted.observation, command, before.rows, contradicted.rows, proposal, 0, []);
    const after = await observe(6, 2, 6);
    const roles = currentCursorRoles(family.state(), after.observation);
    assert.equal(roles.length, 1);
    assert.deepEqual(roles[0].role.effects.map((effect: any) => effect.floor), [String(p.floor[0])]);
    const next = await family.propose(after.observation, after.rows, [command], 10);
    assert.ok(next, 'the unchanged scope must survive a contradiction elsewhere');
    assert.deepEqual(next.effect.delta, [2, 0]);
    assert.deepEqual(next.effect.evidence, [a.observation.observation_ref, b.observation.observation_ref]);
    assert.equal(next.actions[0].action_ref, command.action_ref);
  });
}
