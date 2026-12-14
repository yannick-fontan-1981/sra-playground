import test from 'node:test';
import assert from 'node:assert/strict';
import { attachPrediction, sealPrediction } from '../src/sic/inner-voice-experiment.ts';
import {
  learnRestoration,
  reuseRestoration,
  reviseRestoration,
  arbitrateRestoration,
  type ChoiceFrame,
} from '../src/sic/inner-voice-reuse.ts';

function observe(id: string, actual: string) {
  const stamp = {
    session: 'one',
    episodeNonce: 'first',
    revision: 1,
    frameDigest: 'pixels',
    observationRef: 'observed',
  };
  const ticket = { stamp, id, command: 'select', order: 2, index: 0, planDigest: 'first' };
  const prediction = (hypothesis: string, expected: string) =>
    attachPrediction(
      sealPrediction({
        stamp,
        command: ticket.command,
        available: [ticket.command],
        hypothesis,
        expected,
        binding: 'selected and other',
        guard: 'stable-interface',
        sealedAt: 1,
        hypothesisSince: 1,
        deadline: 3,
      })!,
      ticket,
    )!;
  const bound = prediction('restore-selected', 'selected');
  const alternative = prediction('restore-all', 'all');
  const reading = {
    ticket,
    execution: 'executed' as const,
    actualIndex: 0,
    actualCommand: 'select',
    measuredAt: 3,
    outcome: actual,
    readable: true,
    binding: 'verified' as const,
    guard: true,
  };
  return { bound, reading, alternative };
}
const train = observe('first', 'selected');
const rule = learnRestoration(train.bound, train.reading, {
  unmetBefore: true,
  alternative: train.alternative,
})!;
function frame(domain = 'grid', role = 'site', command = 'point'): ChoiceFrame {
  const scope = { reader: 'measured', domain, property: 'usable', at: 'current' };
  return {
    question: {
      scope,
      now: 3,
      schema: {
        source: 'layout',
        members: [role],
        requirements: [
          {
            role,
            source: 'schedule',
            due: 3,
            origin: 'learned',
            purpose: { capacity: 'resume', source: 'verified-precondition' },
          },
        ],
      },
      witness: { ...scope, visibility: 'covered', source: 'examination' },
      observations: [{ role, status: 'absent', source: 'absence' }],
    },
    offered: [command, 'test'],
    links: [
      {
        role,
        command,
        source: 'measured-interface',
        effect: 'restore-selected',
        guard: 'stable-interface',
        window: 1,
      },
    ],
    otherFacts: ['background'],
  };
}
const budget = { steps: 3, nodes: 32, resource: 1, closed: true };
const finish = (command: string, cost = 1) => ({ command, cost, outcome: 'credit' as const });
test('T47: bijections of role, feature and action preserve unique answers and tied orbits', () => {
  for (const [role, action] of [
    ['blue-left', 'advance'],
    ['gold-right', 'retreat'],
    ['triangle', 'select'],
  ] as const) {
    const f = frame('field', role, action);
    assert.deepEqual(reuseRestoration(rule, f).commands, [action]);
    const pair = {
      ...f,
      offered: [action, 'other'],
      links: [{ ...f.links[0]!, command: 'other' }, ...f.links],
    };
    const reverse = { ...pair, links: [...pair.links].reverse() };
    const left = reuseRestoration(rule, pair),
      right = reuseRestoration(rule, reverse);
    assert.deepEqual(new Set(left.commands), new Set([action, 'other']));
    assert.deepEqual(new Set(left.commands), new Set(right.commands));
    assert.deepEqual(new Set(left.evidence), new Set(right.evidence));
    assert.deepEqual(reuseRestoration(rule, { ...f, offered: ['other'] }).commands, []);
  }
});
test('T48 and T52: matched contrary effect suspends the candidate, no invented causal exception', () => {
  const changed = observe('next', 'other');
  const missing = reviseRestoration(rule, changed.bound, { ...changed.reading, readable: false });
  assert.equal(missing, rule);
  const suspended = reviseRestoration(rule, changed.bound, changed.reading, 'new texture');
  assert.deepEqual(reuseRestoration(suspended, frame()).commands, []);
  assert.equal(suspended.guard, rule.guard);
  assert.equal(suspended.counterexamples.length, 1);
  assert.equal(suspended.counterexamples[0]!.difference, 'new texture');
  assert.deepEqual(reuseRestoration(rule, frame()).commands, ['point']);
});
test('T49 and T50: the same frozen rule binds in a second spatial interface and in inventory', () => {
  assert.deepEqual(reuseRestoration(rule, frame('ring', 'node', 'turn')).commands, ['turn']);
  const f = frame('stock', 'reserve', 'refill');
  assert.deepEqual(reuseRestoration(rule, f).commands, ['refill']);
  const missing = { ...f, links: [] };
  assert.deepEqual(reuseRestoration(rule, missing).commands, []);
  const unsupported = {
    ...f,
    question: {
      ...f.question,
      schema: {
        ...f.question.schema,
        requirements: f.question.schema.requirements.map((r) => ({ ...r, source: 'absence' })),
      },
    },
  };
  assert.deepEqual(reuseRestoration(rule, unsupported).commands, []);
});
test('T51: withdrawal loses a tie breaker, while a cheaper independent plan survives it', () => {
  const f = frame();
  const full = reuseRestoration(rule, f),
    noRule = reuseRestoration(undefined, f),
    noRoot = reuseRestoration(rule, f, rule.source),
    alien = reuseRestoration(rule, f, 'background');
  assert.ok(noRoot.removed && alien.removed);
  assert.deepEqual(noRoot.commands, noRule.commands);
  assert.deepEqual(alien.evidence, full.evidence);
  const choose = (commands: string[], cost = 1) =>
    arbitrateRestoration(f.offered, commands, [[finish('test', cost), finish('point')]], budget).choices;
  assert.deepEqual(choose(full.commands), ['point']);
  assert.deepEqual(choose(noRoot.commands), ['test', 'point']);
  assert.deepEqual(choose(noRule.commands, 2), ['point']);
  assert.deepEqual(choose(alien.commands), ['point']);
});
test('a cheap suggestion cannot replace a policy with an executable continuation', () => {
  const worlds = [
    [finish('point'), finish('test', 2)],
    [{ ...finish('point'), outcome: 'lost' as const }, finish('test', 2)],
  ];
  assert.deepEqual(arbitrateRestoration(frame().offered, ['point'], worlds, budget).choices, ['test']);
});
