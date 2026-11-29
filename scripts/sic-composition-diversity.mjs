import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { composePlan } from '../src/sic/effect-composer.ts';

const { values } = parseArgs({ options: {
  start: { type: 'string', default: '0' },
  count: { type: 'string', default: '10000' },
  mode: { type: 'string', default: 'guided' },
  roles: { type: 'string', default: '5' },
  effects: { type: 'string', default: '5' },
} });
const start = Number(values.start), count = Number(values.count), useBound = values.mode === 'guided';
const roleCount = Number(values.roles), consumerCount = Number(values.effects);
assert.ok(Number.isInteger(roleCount) && roleCount >= 3 && roleCount <= 6);
assert.ok(Number.isInteger(consumerCount) && consumerCount >= 3 && consumerCount <= 6);
const producers = (1 << roleCount) - 1, complete = (1 << (roleCount + consumerCount)) - 1;
const signal = 1 << (roleCount + consumerCount), hold = signal << 1;
const space = producers ** consumerCount;
assert.ok(Number.isSafeInteger(start) && Number.isSafeInteger(count) && start >= 0 && count > 0 && start + count <= space);
assert.ok(['guided', 'breadth'].includes(values.mode));

const sourceRoles = ['control', 'actor', 'hold', 'support', 'reflector', 'material'].slice(0, roleCount);
const consumerRoles = ['measure', 'cross', 'handoff', 'reorient', 'project', 'release'].slice(0, consumerCount);
const families = ['support_during_motion', 'select_then_prove', 'delayed_return', 'release_after_transfer'];
function gcd(a, b) {
  while (b) [a, b] = [b, a % b];
  return a;
}
let stride = 51121;
while (gcd(stride, producers) !== 1) stride++;
function buildGraph(index) {
  // A coprime stride permutes the real dependency matrices without replacement.
  assert.ok(Number.isSafeInteger(stride * index + 17_336_129));
  let number = (17_336_129 + stride * index) % space;
  const requirements = consumerRoles.map(() => {
    const mask = 1 + (number % producers);
    number = Math.floor(number / producers);
    return mask;
  });
  // Some acquired effects are fed back into later operations. The other
  // dependencies remain available in parallel, including across a role change.
  const previous = requirements.map((mask, i) => (mask & ((1 << i) - 1)) << roleCount);
  const acquireAfterUse = requirements[0] ^ producers;
  // These roles can only be acquired after the first effect succeeds.
  // That effect has no earlier consumer and only depends on the other roles.
  return { requirements, previous, acquireAfterUse, mode: index % 4,
    focal: Math.floor(index / 4) % consumerCount,
    inconsistent: Math.floor(index / 20) % 11 === 0 };
}
function bitCount(value) {
  value -= (value >>> 1) & 0x5555;
  value = (value & 0x3333) + ((value >>> 2) & 0x3333);
  return (((value + (value >>> 4)) & 0x0f0f) * 0x0101 >>> 8) & 0x1f;
}
const has = (state, mask) => (state & mask) === mask;

function projection(spec, state, i, variant) {
  const bit = 1 << (roleCount + i), needed = spec.requirements[i];
  const focal = spec.focal === i, release = focal && spec.mode === 3;
  const active = release ? hold : 1 << (31 - Math.clz32(needed));
  const after = release ? (state | bit) & ~hold : state | bit;
  const required = needed | spec.previous[i] | (focal && (spec.mode === 1 || spec.mode === 2) ? signal : 0);
  return {
    action: { kind: 'use', i, variant },
    after: variant && focal && spec.mode === 1 ? state : after,
    requires: [{ relation: consumerRoles[i], holds: pose => has(pose, required) }],
    maintains: focal && spec.mode !== 1 && spec.mode !== 2
      ? [{ relation: 'hold_through_return', holds: pose => has(pose, active) || release && has(pose, bit) }] : [],
    ensures: [{ relation: 'effect_observed', holds: pose => has(pose, bit) }],
    during: variant && focal && spec.mode !== 1 && spec.mode !== 2 ? [state & ~active] : [],
    evidence: sourceRoles.filter((_, j) => (needed & (1 << j)) !== 0),
  };
}

// Separate transition law. This replay never reads the projections or guards.
function play(spec, state, action) {
  if (action.kind === 'acquire') {
    const role = 1 << action.i;
    if ((spec.acquireAfterUse & role) !== 0 && (state & (1 << roleCount)) === 0) return;
    return state | role;
  }
  if (action.kind === 'sample' || action.kind === 'select') {
    const prerequisite = spec.requirements[spec.focal] | spec.previous[spec.focal];
    const correspondingAction = spec.mode === 1 ? 'select' : 'sample';
    if ((state & prerequisite) === prerequisite && action.kind === correspondingAction) return state | signal;
    return;
  }
  if (action.variant || spec.inconsistent && action.i === spec.focal) return;
  const requirement = spec.requirements[action.i] | spec.previous[action.i];
  if ((state & requirement) !== requirement) return;
  if (spec.focal === action.i) {
    if ((spec.mode === 1 || spec.mode === 2) && !(state & signal)) return;
    if (spec.mode === 3) {
      if (!(state & hold)) return;
      state &= ~hold;
    }
  }
  return state | (1 << (roleCount + action.i));
}

function compare(spec) {
  const focus = spec.requirements[spec.focal] | spec.previous[spec.focal];
  const needsSignal = spec.mode === 1 || spec.mode === 2;
  const initial = spec.mode === 3 ? hold : 0;
  const shortest = roleCount + consumerCount + Number(needsSignal);
  const problem = {
    initial, key: state => state,
    goal: { relation: 'all_effects_verified', holds: state => has(state, complete) },
    budget: { commands: shortest + 1, states: 128 },
    *choices(state) {
      for (let i = 0; i < roleCount; ++i) {
        const bit = 1 << i;
        if (!(state & bit)) yield { action: { kind: 'acquire', i }, after: state | bit,
          requires: (spec.acquireAfterUse & bit) === 0 ? [] :
            [{ relation: 'acquire_role_after_effect', holds: pose => has(pose, 1 << roleCount) }] };
      }
      if (needsSignal && !(state & signal) && has(state, focus)) {
        yield { action: { kind: spec.mode === 1 ? 'select' : 'sample' }, after: state | signal };
      }
      for (let i = 0; i < consumerCount; ++i) {
        if (!has(state, spec.requirements[i] | spec.previous[i]) || state & (1 << (roleCount + i))) continue;
        if (i === spec.focal && spec.mode !== 2) yield projection(spec, state, i, true);
        if (!spec.inconsistent || i !== spec.focal) yield projection(spec, state, i, false);
      }
    },
    ...(useBound ? { lowerBound: state => bitCount(complete & ~state)
      + Number(needsSignal && !(state & signal) && !(state & (1 << (roleCount + spec.focal)))) } : {}),
  };
  const plan = composePlan(problem);
  let invalid = false, early = false, executionOrder = 0;
  if (plan) {
    let observed = initial;
    for (const { action, after } of plan.effects) {
      if (action.kind === 'use' && (observed & producers) !== producers) early = true;
      const ordinal = action.kind === 'acquire' ? action.i : action.kind === 'use' ? roleCount + action.i : roleCount + consumerCount;
      executionOrder = executionOrder * 16 + ordinal + 1;
      observed = play(spec, observed, action);
      if (observed !== after) { invalid = true; break; }
    }
    invalid ||= observed === undefined || !has(observed, complete) || plan.effects.length !== shortest;
  }
  return { won: !!plan && !invalid, invalid, early, executionOrder, explored: plan?.explored ?? 0 };
}

const counts = Object.fromEntries(families.map(name => [name, {
  cases: 0, feasible: 0, won: 0, invalid: 0, early: 0, explored: 0,
}]));
const degreeDistribution = Array(1 + roleCount * (consumerCount + 1) + consumerCount * (consumerCount - 1) / 2).fill(0);
const used = new Set();
const orders = new Set();
let mustInterleave = 0;
const sha = createHash('sha256');
const began = performance.now();
for (let i = start; i < start + count; ++i) {
  const spec = buildGraph(i);
  const id = spec.requirements.reduce((key, value) => key * (producers + 1) + value, 0);
  assert.ok(!used.has(id), 'duplicated dependency matrix');
  used.add(id);
  sha.update(id.toString(36) + '\\n');
  degreeDistribution[[...spec.requirements, ...spec.previous, spec.acquireAfterUse]
    .reduce((sum, mask) => sum + bitCount(mask), 0)]++;
  mustInterleave += Number(spec.acquireAfterUse !== 0);
  const row = counts[families[spec.mode]];
  const result = compare(spec);
  row.cases++;
  row.feasible += Number(!spec.inconsistent);
  row.won += Number(result.won);
  row.invalid += Number(result.invalid || result.won && spec.inconsistent);
  row.early += Number(result.early);
  row.explored += result.explored;
  if (result.won) orders.add(result.executionOrder);
}
const source = createHash('sha256').update(readFileSync(new URL('../src/sic/effect-composer.ts', import.meta.url))).digest('hex');
console.log(JSON.stringify({ start, count, roles: roleCount, effects: consumerCount, mode: values.mode, source, matrixDigest: sha.digest('hex'),
  unique: used.size, mustInterleave, uniqueOrders: orders.size, degreeDistribution, counts, wallMs: Math.round(performance.now() - began) }));
