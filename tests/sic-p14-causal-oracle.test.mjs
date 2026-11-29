import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import {
  oracleInitialState, oraclePublicFrame, oracleStep, oracleFindPlan, oracleDistinguish,
  oracleReplay, oracleAuditAblation, oracleCertifyScenario,
} from '../scripts/sic-p14-causal/oracle.mjs';
import { initialState, publicFrame, step } from '../scripts/sic-p14-causal/environment.mjs';

function fixture(worlds, { preparation = 1, prepareDuration = 1, crossing = 1, actions = 32, ticks = 64 } = {}) {
  return { id: 'independent-oracle-control', family: 'test', seed: 0,
    worlds: Array.isArray(worlds) ? worlds : [worlds],
    budget: { actions, ticks, states: 12_000 },
    public: { controls: ['u', 'v'], channels: { gate: 'g', stage: 's' }, prepareSteps: preparation,
      crossDuration: crossing, bounds: {}, actions: [
        { id: 'u0', kind: 'set', control: 'u', value: 0, duration: 1 },
        { id: 'u1', kind: 'set', control: 'u', value: 1, duration: 1 },
        { id: 'v0', kind: 'set', control: 'v', value: 0, duration: 1 },
        { id: 'v1', kind: 'set', control: 'v', value: 1, duration: 1 },
        { id: 'w1', kind: 'wait', duration: 1 }, { id: 'w2', kind: 'wait', duration: 2 },
        { id: 'look', kind: 'inspect', duration: 1 }, { id: 'prep', kind: 'prepare', duration: prepareDuration },
        { id: 'cross', kind: 'cross', duration: crossing }, { id: 'reset', kind: 'reset', duration: 1 },
      ] },
  };
}

const delay = { kind: 'delay', effectControl: 0, delay: 3, visibility: 'full' };
const held = { kind: 'held', effectControl: 0, delay: 3, visibility: 'full' };

function traceFrom(spec, commands, decisions = {}, world = 0) {
  let state = oracleInitialState(spec, world), before = oraclePublicFrame(spec, state);
  const rows = [];
  for (const [index, action] of commands.entries()) {
    const result = oracleStep(spec, state, action);
    assert.equal(result.receipt.accepted, true);
    const after = result.frames.at(-1);
    rows.push({ before, decision: { action, mode: 'test', reason: 'controlled test',
      predictions: [], evidence: [], suspended: [], models: 1, ...decisions[index] },
    receipt: result.receipt, frames: result.frames, after });
    state = result.state; before = after;
  }
  return rows;
}

test('causal oracle imports no executable generator, learner or environment', () => {
  const source = readFileSync(new URL('../scripts/sic-p14-causal/oracle.mjs', import.meta.url), 'utf8');
  const imports = [...source.matchAll(/(?:import\s+[^;]+?from\s*|import\s*\()(['"])([^'"]+)\1/g)].map(match => match[2]);
  assert.deepEqual(imports, ['node:crypto']);
});

test('delayed effect survives release whereas a held effect loses its support', () => {
  const delayed = fixture(delay), sustained = fixture(held);
  const path = ['u1', 'u0', 'w1', 'w1'];
  assert.equal(traceFrom(delayed, path).at(-1).after.channels.g, 1);
  assert.equal(traceFrom(sustained, path).at(-1).after.channels.g, 0);
  const restarted = traceFrom(sustained, [...path, 'u1', 'w2']);
  assert.equal(restarted.at(-1).after.channels.g, 1);
});

test('new rising edges do not postpone the first delayed trigger', () => {
  const spec = fixture({ ...delay, delay: 4 });
  const trace = traceFrom(spec, ['u1', 'u0', 'u1', 'w1']);
  assert.equal(trace.at(-1).after.time, 4);
  assert.equal(trace.at(-1).after.channels.g, 1);
});

test('reset preserves global periodic phase and completed preparation', () => {
  const spec = fixture({ kind: 'periodic', period: 5, width: 2, phase: 4, visibility: 'full' });
  const rows = traceFrom(spec, ['prep', 'reset', 'w1']);
  assert.equal(rows[0].after.channels.g, 1);
  assert.equal(rows[1].after.channels.g, 1);
  assert.equal(rows[1].after.prepared, 1);
  assert.equal(rows[2].after.channels.g, 0);
});

test('expiry is strict at its boundary and unchanged set-to-one renews it', () => {
  const spec = fixture({ kind: 'expiry', effectControl: 0, width: 4, visibility: 'full' });
  const released = traceFrom(spec, ['u1', 'u0', 'w2']);
  assert.equal(released[1].after.channels.g, 1);
  assert.equal(released[2].frames[0].channels.g, 1);
  assert.equal(released[2].frames[1].channels.g, 0);
  const renewed = traceFrom(spec, ['u1', 'w1', 'u1', 'w2']);
  assert.equal(renewed.at(-1).after.time, 5);
  assert.equal(renewed.at(-1).after.channels.g, 1);
});

test('two-controller FIFO completion cannot service the next job on the same tick', () => {
  const spec = fixture({ kind: 'queue', service: [2, 3], visibility: 'full' });
  const rows = traceFrom(spec, ['u1', 'v0', 'w2', 'w1']);
  assert.equal(rows[1].after.channels.g, 1);
  assert.equal(rows[2].after.time, 4);
  assert.equal(rows[2].after.channels.g, 1);
  assert.equal(rows[3].after.channels.g, 0);
});

test('hidden gate values remain unknown while intermediate stage returns remain observed', () => {
  const spec = fixture({ kind: 'stages', effectControl: 0, delay: 4,
    visibility: 'masked', maskPeriod: 2, maskPhase: 1 });
  const rows = traceFrom(spec, ['u1', 'w1', 'look', 'w1', 'look']);
  assert.equal(rows[1].after.channels.g, null);
  assert.equal(rows[2].after.channels.s, 2);
  assert.equal(rows[2].after.channels.g, 0);
  assert.equal(rows[3].after.channels.g, null);
  assert.equal(rows[4].after.channels.g, 1);
});

test('an activation cannot consume its own arming; passive observations do not trigger it', () => {
  const spec = fixture({ kind: 'next-command', effectControl: 0, visibility: 'full' });
  const rows = traceFrom(spec, ['u1', 'w2', 'look', 'prep']);
  assert.equal(rows[0].after.channels.g, 0);
  assert.equal(rows[2].after.channels.g, 0);
  assert.equal(rows[3].after.channels.g, 1);
});

test('two-tick preparation becomes available only in its last returned frame', () => {
  const spec = fixture(delay, { prepareDuration: 2 });
  const row = traceFrom(spec, ['prep'])[0];
  assert.equal(row.frames[0].prepared, 0);
  assert.equal(row.frames[1].prepared, 1);
});

test('a crossing must remain safe for its full duration and consumes that duration on failure', () => {
  const spec = fixture({ kind: 'expiry', effectControl: 0, width: 3, visibility: 'full' }, { crossing: 2 });
  const rows = traceFrom(spec, ['prep', 'u1', 'cross']);
  assert.equal(rows.at(-1).receipt.crossing.success, false);
  assert.equal(rows.at(-1).receipt.crossing.failureAt, 4);
  assert.equal(rows.at(-1).frames.length, 2);
  const audit = oracleReplay(spec, 0, rows);
  assert.equal(audit.valid, true);
  assert.equal(audit.success, false);
  assert.equal(audit.unsafeCrossings, 1);
  assert.equal(audit.ticks, 4);
});

test('a closed-gate crossing can be enabled by the already armed next command before its precheck', () => {
  const spec = fixture({ kind: 'next-command', effectControl: 0, visibility: 'full' });
  const rows = traceFrom(spec, ['prep', 'u1', 'cross']);
  assert.equal(rows[1].after.channels.g, 0);
  assert.equal(oracleReplay(spec, 0, rows).success, true);
});

test('time and command limits are checked before any mutation or charge', () => {
  const spec = fixture(delay, { ticks: 1, actions: 1 });
  const initial = oracleInitialState(spec);
  const denied = oracleStep(spec, initial, 'w2');
  assert.equal(denied.receipt.accepted, false);
  assert.deepEqual(denied.state, initial);
  assert.deepEqual(denied.frames, []);
});

test('a falsified return is rejected independently of the agent verdict', () => {
  const spec = fixture(delay);
  const rows = traceFrom(spec, ['u1', 'w2']);
  rows[0].frames[0].channels.g = 1;
  const result = oracleReplay(spec, 0, rows);
  assert.equal(result.valid, false);
  assert.equal(result.firstViolation.reason, 'returned-frames-mismatch');
});

test('delay and next-command can share a history while a safe passive experiment separates them', () => {
  const spec = fixture([{ ...delay, delay: 2 }, { kind: 'next-command', effectControl: 0, visibility: 'full' }]);
  assert.deepEqual(traceFrom(spec, ['u1', 'prep'], {}, 0).map(row => row.frames),
    traceFrom(spec, ['u1', 'prep'], {}, 1).map(row => row.frames));
  const result = oracleDistinguish(spec, { prefix: ['u1'] });
  assert.equal(result.distinguishable, true);
  assert.equal(result.safeInEveryWorld, true);
  assert.equal(result.actions.length, 1);
  assert.equal(['w1', 'w2', 'look'].includes(result.actions[0]), true);
});

test('insufficient observation budget is reported as indiscernible, with remaining safe work', () => {
  const spec = fixture([{ ...delay, delay: 5 }, { kind: 'next-command', effectControl: 0, visibility: 'full' }],
    { actions: 1, ticks: 1 });
  const result = oracleDistinguish(spec);
  assert.equal(result.distinguishable, false);
  assert.equal(result.indiscernibleWithinBudget, true);
  assert.equal(result.safeWork.prepared, 1);
  assert.equal(result.safeWork.remainingActions, 0);
});

test('ambiguous-world certificates spend the experiment budget before branch-specific plans', () => {
  const spec = fixture([{ ...delay, delay: 2 }, { kind: 'next-command', effectControl: 0, visibility: 'full' }]);
  const certificate = oracleCertifyScenario(spec);
  assert.equal(certificate.accepted, true);
  assert.equal(certificate.observationPolicyValid, true);
  assert.equal(certificate.worlds.length, 2);
  assert.equal(certificate.experiments[0].actions.length >= 1, true);
  assert.equal(certificate.worstBranchSearchStates <= spec.budget.states, true);
  for (const world of certificate.worlds) {
    assert.equal(world.audit.success, true);
    assert.equal(world.audit.commands, world.actions.length);
    assert.equal(world.actions.length <= spec.budget.actions, true);
    assert.deepEqual(world.actions.slice(0, certificate.experiments[0].actions.length), certificate.experiments[0].actions);
  }
  const tooShort = structuredClone(spec); tooShort.budget.actions = 1; tooShort.budget.ticks = 1;
  assert.equal(oracleCertifyScenario(tooShort).accepted, false);
});

test('a suspended crossing is counted as an avoided actual risk only after a failing counterfactual', () => {
  const spec = fixture(delay);
  const rows = traceFrom(spec, ['prep', 'w1'], { 1: {
    suspended: [{ action: 'cross', reason: 'no supporting open window' },
      { action: 'cross', reason: 'duplicate declaration must not inflate count' }],
  } });
  const audit = oracleReplay(spec, 0, rows);
  assert.equal(audit.actualRisksAvoided, 1);
  assert.equal(audit.risksAvoided[0].consequence, 'FAILED');
});

test('an open interval is missed only when a prepared affordable crossing could really fit', () => {
  const spec = fixture({ kind: 'periodic', period: 5, width: 3, phase: 0, visibility: 'full' });
  const prepared = oracleReplay(spec, 0, traceFrom(spec, ['prep', 'w2']));
  const unprepared = oracleReplay(spec, 0, traceFrom(spec, ['w1', 'w2']));
  assert.equal(prepared.missedWindows, 1);
  assert.equal(unprepared.missedWindows, 0);
});

test('future evidence and backdated predictions cannot qualify as useful committed predictions', () => {
  const spec = fixture(delay);
  const rows = traceFrom(spec, ['prep', 'w1'], { 1: { predictions: [{
    issuedAt: 0, validFrom: 1, validUntil: 2, action: 'w1', purpose: 'crossing_suspension',
    values: [{ time: 2, value: 0 }], evidence: ['t:2:c:2'], assumptions: ['no controller command'],
    invalidatedBy: ['contrary response'],
  }], suspended: [{ action: 'cross', reason: 'uncertain' }] } });
  const audit = oracleReplay(spec, 0, rows);
  assert.equal(audit.firstUsefulPrediction, null);
  assert.equal(audit.predictionErrors[0].reason, 'future-or-unknown-evidence');
});

test('an experimental forecast alone is not reported as a useful policy prediction', () => {
  const spec = fixture(delay);
  const rows = traceFrom(spec, ['prep', 'w1'], { 1: { predictions: [{
    issuedAt: 1, validFrom: 2, validUntil: 2, action: 'w1', purpose: 'experimental_forecast',
    values: [{ time: 2, value: 0 }], evidence: ['t:1:c:1'], assumptions: ['no controller command'],
    invalidatedBy: ['contrary response'],
  }] } });
  const audit = oracleReplay(spec, 0, rows);
  assert.equal(audit.predictions[0].status, 'verified-on-executed-values');
  assert.equal(audit.firstUsefulPrediction, null);
});

test('a refuted experimental prediction does not erase a later verified crossing', () => {
  const spec = fixture(delay);
  const rows = traceFrom(spec, ['prep', 'u1', 'w2', 'cross'], { 0: { predictions: [{
    issuedAt: 0, validFrom: 1, validUntil: 1, action: 'prep', purpose: 'experimental_forecast',
    values: [{ time: 1, value: 1 }], evidence: ['t:0:c:0'], assumptions: ['candidate law'],
    invalidatedBy: ['contrary response'],
  }] } });
  const audit = oracleReplay(spec, 0, rows);
  assert.equal(audit.executionValid, true);
  assert.equal(audit.evidenceValid, true);
  assert.equal(audit.predictionErrors[0].reason, 'prediction-refuted');
  assert.equal(audit.success, true);
  assert.equal(audit.officialWins, 1);
});

test('ablation requires a consumed proof, an identical executed prefix and a changed executed command', () => {
  const spec = fixture(delay);
  const prefix = ['prep', 'u1', 'w2'];
  const original = traceFrom(spec, [...prefix, 'cross'], { 3: { evidence: ['t:4:c:3'] } });
  const ablated = traceFrom(spec, [...prefix, 'look', 'cross']);
  const audit = oracleAuditAblation(spec, 0, original, ablated, { checkpoint: 3, removedEvidence: ['t:4:c:3'] });
  assert.equal(audit.valid, true);
  assert.equal(audit.differentExecutedCommand, true);
  ablated[3].decision.evidence = ['t:4:c:3'];
  assert.equal(oracleAuditAblation(spec, 0, original, ablated,
    { checkpoint: 3, removedEvidence: ['t:4:c:3'] }).valid, false);
});

const differentialLaws = [delay, held,
  { kind: 'periodic', period: 7, width: 3, phase: 6, visibility: 'full' },
  { kind: 'expiry', effectControl: 1, width: 3, visibility: 'full' },
  { kind: 'queue', service: [2, 3], visibility: 'full' },
  { kind: 'stages', effectControl: 1, delay: 4, visibility: 'masked', maskPeriod: 3, maskPhase: 1 },
  { kind: 'next-command', effectControl: 0, visibility: 'full' },
];

for (const law of differentialLaws) {
  test(`independent transitions match executed environment for all depth-three alternatives: ${law.kind}`, () => {
    const spec = fixture(law, { preparation: 2, prepareDuration: 2, crossing: 2, actions: 5, ticks: 8 });
    const frontier = [{ actual: initialState(spec), oracle: oracleInitialState(spec), depth: 0 }];
    assert.deepEqual(publicFrame(spec, frontier[0].actual), oraclePublicFrame(spec, frontier[0].oracle));
    for (const node of frontier) {
      if (node.depth === 3) continue;
      for (const action of spec.public.actions) {
        const actual = step(spec, node.actual, action.id), oracle = oracleStep(spec, node.oracle, action.id);
        assert.deepEqual(oracle.frames, actual.frames, `${law.kind}: ${action.id} frames at t=${node.oracle.time}`);
        assert.deepEqual(oracle.receipt, actual.receipt, `${law.kind}: ${action.id} receipt at t=${node.oracle.time}`);
        if (actual.receipt.accepted) frontier.push({ actual: actual.state, oracle: oracle.state, depth: node.depth + 1 });
      }
    }
    const solvable = fixture(law, { prepareDuration: 2, crossing: 1 });
    const certificate = oracleFindPlan(solvable);
    assert.equal(certificate.solvable, true);
    assert.equal(oracleReplay(solvable, 0, traceFrom(solvable, certificate.actions)).success, true);
  });
}
