import assert from 'node:assert/strict';
import { measureSharedCrossing } from './sic-shared-crossing-continuity.mjs';
import { measureContextRoles, measureAssignedDelivery, measureLivingSupport } from './sic-context-roles-continuity.mjs';
import { measureProjectionInquiry, measureRegressedCrossing, measureInheritedSupport, measureReviewedRelease, measureDependentRelay } from './sic-projection-inquiry-continuity.mjs';
import { requireExecutedPrefix } from './sic-continuity-contract.mjs';
import { requirePassengerContinuity, passengerCeilings, passengerContinuity } from './sic-passenger-continuity-contract.mjs';
import { requireCrossingContinuity, crossingCeilings, crossingContinuity } from './sic-crossing-continuity.mjs';
import { requireCarrierPreparation, carrierPreparationCeilings, carrierPreparationContinuity } from './sic-carrier-preparation-contract.mjs';
import { requireSupportSelection, supportSelectionCeilings, supportSelectionContinuity } from './sic-support-selection-contract.mjs';
import { measuredOpeningPreparation } from './sic-route-opening-continuity.mjs';
import { measuredPopulationPreparation } from './sic-population-continuity.mjs';
import { measurePassageContinuity, passageCeilings, passageContinuity } from './sic-passage-continuity-contract.mjs';
import { measureWorkshopPhaseContinuity, workshopPhaseCeilings, workshopPhaseContinuity } from './sic-workshop-phase-continuity-contract.mjs';
import { measureMatchingEdgeContinuity, measurePublicPanelContinuity, matchingEdgeCeilings, publicPanelCeilings, matchingEdgeContinuity, publicPanelContinuity } from './sic-acquired-control-contract.mjs';
import { measureSurfaceContinuity, surfaceCeilings, surfaceContinuity } from './sic-surface-continuity-contract.mjs';
import { gridCeilings, gridContinuity, requireGridContinuity } from './sic-grid-continuity-contract.mjs';
import { orientedDeliveryCeilings, orientedDeliverySeriesLevels, requireOrientedDelivery } from './sic-oriented-delivery-contract.mjs';
export { measureOrientedDelivery } from './sic-oriented-delivery-contract.mjs';
export { requireExecutedPrefix } from './sic-continuity-contract.mjs';
import { measureReflectedAccess } from './sic-reflected-access-continuity.mjs';
import { measureManipulation, requireManipulation } from './measure-ss01-manipulation.mjs';
import { compileLevel, equal, initialState, stepWorld } from '../experiments/sinking-star-ss02/src/core.ts';
import { SS02_LEVELS } from '../experiments/sinking-star-ss02/src/levels.ts';
import { compileLevel as compilePullLevel, initialState as initialPullState, stepDetailed as stepPullWorld } from '../experiments/sinking-star-ss03/src/core.ts';
import { SS03_LEVELS } from '../experiments/sinking-star-ss03/src/levels.ts';
import { compileLevel as compileExchangeLevel, initialState as initialExchangeState, stepDetailed as stepExchangeWorld, terrainAt as exchangeTerrainAt } from '../experiments/sinking-star-ss04/src/core.ts';
import { SS04_LEVELS } from '../experiments/sinking-star-ss04/src/levels.ts';
import { compileLevel as compileCarryLevel, doorsOpen as carryDoorsOpen, initialState as initialCarryState, stepDetailed as stepCarryWorld } from '../experiments/sinking-star-ss05/src/core.ts';
import { SS05_LEVELS } from '../experiments/sinking-star-ss05/src/levels.ts';
import { compileLevel as compileActorLevel, initialState as initialActorState, stepDetailed as stepActorWorld, circuitPressed as actorCircuitPressed, gateClosed as actorGateClosed } from '../experiments/sinking-star-ss06/src/core.ts';
import { SS06_LEVELS } from '../experiments/sinking-star-ss06/src/levels.ts';
import { compileLevel as compileSetLevel, initialState as initialSetState, stepDetailed as stepSetWorld } from '../experiments/sinking-star-ss07/src/core.ts';
import { SS07_LEVELS } from '../experiments/sinking-star-ss07/src/levels.ts';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { readCohort, requireExecutionAllowed } from './sic-active-receipts.mjs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Contracts are per level. A high count elsewhere must never mask a loss.
// Reference pairs are [commands, commands executed after index zero].
const campaign = [
  [36, 17],
  [32, 22],
  [42, 20],
  [79, 58],
  [62, 14],
  [116, 59],
  [37, 23],
  [41, 30],
];
const requiredPhysical = {
  2: ['mirror', 'position'],
  3: ['crate', 'position'],
  4: ['crate', 'mirror', 'position'],
  5: ['crate', 'mirror'],
  6: ['crate', 'mirror', 'position'],
  7: ['crate', 'position'],
  8: ['crate', 'mirror', 'position'],
};
const sources = { SB26: 'click', FUIT: 'move', EVAS: 'click', SNAR: 'move', ETAG: 'move', SK48: 'mixed', LF52: 'mixed', AR25: 'move', CGWL: 'move', WEAV: 'move', HANO: 'click', DC22: 'mixed', GRAV: 'move', SIGN: 'move', GABA: 'move', LKEY: 'move', COLM: 'move', ESCT: 'move', VOIS: 'mixed', PORT: 'move', LS20: 'move', WA30: 'move', SS02: 'move', SS03: 'move', SS04: 'move', SS05: 'move', SS06: 'move', SS07: 'move', SS11: 'move', SS12: 'move', SS17: 'move', DIMS: 'move', DIM2: 'move', DIM3: 'move' };
const markedFieldContinuity = [[15, 4], [44, 26], [56, 28], [22, 0], [53, 28], [81, 31]];
const cargoContinuity = [[47, 38], [37, 34], [67, 62], [88, 82], [106, 99], [102, 93]];
// Actual [commands, continued commands], chronological 165991ec, 2026-11-27.
// L1 acquires the controls; L2–6 retain preparations, including grip and tools.
const profileContinuity = [[8, 0], [8, 5], [20, 14], [29, 20], [24, 17], [30, 22]];
// Existing strict campaign ceilings; the collector uses their maximum, 36.
const profileCeilings = [13, 13, 24, 34, 29, 36];
// Actual [commands, preparations before receive, prepared receives], b653fada.
// Count only known preparation effects followed by the acquired receive contact
// in the same native decision, independently on each level.
const queueContinuity = [[17, 7, 4], [17, 11, 5], [20, 9, 5], [23, 13, 6], [10, 7, 3], [16, 10, 6]];
const queueCeilings = [22, 34, 63, 32, 69, 26];
const queueOwners = new Set(['sic_queued_placement', 'sic_place_after_observed_queue_controls']);
// Actual [commands, cursor preparations before one observed opening], 31856be8.
// These two openings follow the retained route role; the other levels may be unitary.
const openingContinuity = [[16, 0], [17, 0], [21, 3], [22, 0], [17, 0], [25, 5]];
const openingCeilings = [21, 22, 26, 27, 22, 30];
// Actual [commands, continued commands, prepared selections, movements after selection], 4b611313.
// Early levels acquire directional controls. L3–6 combine a measured selection
// with its learned movement, stopping when a stationary neighbour responds.
const populationContinuity = [[14, 5, 0, 0], [18, 6, 0, 0], [34, 22, 6, 21], [23, 16, 4, 15], [36, 26, 6, 26], [71, 55, 13, 54]];
const populationCeilings = [19, 23, 41, 28, 45, 80];

function confirmedProfileReturn(ticket) {
  const outcome = ticket.outcome;
  return ticket.outcomeCount === 1 && typeof ticket.planId === 'string' && ticket.planId.length > 0
    && outcome?.sic_plan === ticket.planId && outcome.index === ticket.actionIndex
    && outcome.family === 'sic_verify_profile_transfer' && outcome.matched === true;
}

function measuredProfilePreparation(run, issued, groups) {
  const offset = run.executedTickets.indexOf(issued[0]);
  const effects = new Map(issued.map((ticket, index) => [ticket, run.steps?.[offset + index]]));
  const prepared = [];
  for (const group of groups.values()) {
    if (group.length < 2 || !group.some(ticket => ticket.action === 'ACTION5')
      || !group.some(ticket => /^ACTION[1-4]$/.test(ticket.action))
      || !group.every(ticket => {
        const effect = effects.get(ticket);
        return confirmedProfileReturn(ticket) && /^ACTION[1-5]$/.test(ticket.action)
          && effect?.a === Number(ticket.action.slice(6)) && effect.pixels > 0
          && effect.family === ticket.outcome.family;
      })) continue;
    const first = issued.indexOf(group[0]);
    prepared.push({ kind: 'profile preparation with grip', first, last: first + group.length - 1 });
  }
  assert.ok(prepared.length, 'LKEY lost its confirmed profile preparation series');
  return prepared;
}

function measuredQueuePreparation(run, issued, groups) {
  const offset = run.executedTickets.indexOf(issued[0]);
  const effects = new Map(issued.map((ticket, index) => [ticket, run.steps?.[offset + index]]));
  const pair = refs => Array.isArray(refs) && refs.length === 2 && refs[0] !== refs[1]
    && refs.every(ref => typeof ref === 'string' && ref.length > 0);
  const observation = ref => {
    const match = typeof ref === 'string' && /^(.*):epoch:(\d+):revision:(\d+):frame:[0-9a-f]+$/.exec(ref);
    return match ? { scope: match[1], epoch: Number(match[2]), revision: Number(match[3]) } : null;
  };
  const known = ticket => {
    const q = ticket.queued, effect = effects.get(ticket);
    const before = observation(q?.beforeRef), after = observation(q?.afterRef);
    return queueOwners.has(ticket.outcome?.family) && q?.actionRef === ticket.action
      && ['translate', 'reorder', 'receive'].includes(q.role) && pair(q.learnedEvidence)
      && before && after && before.scope === after.scope && before.epoch === q.levelEpoch
      && after.revision > before.revision && q.learnedEvidence.every(ref => {
        const learned = observation(ref);
        return learned && learned.scope === after.scope && learned.epoch <= q.levelEpoch
          && learned.revision <= before.revision;
      })
      && Number.isSafeInteger(q.acquisitionEpoch) && q.acquisitionEpoch > 0 && q.acquisitionEpoch <= q.levelEpoch
      && q.levelEpoch === ticket.level && q.scoreBefore === ticket.level - 1
      && typeof q.beforeRef === 'string' && typeof q.afterRef === 'string' && q.beforeRef !== q.afterRef
      && q.afterRef === ticket.outcome.observation_ref
      && effect?.a === Number(ticket.action.slice(6)) && effect.family === ticket.outcome.family
      && typeof effect.from === 'string' && typeof effect.to === 'string'
      && q.beforeRef.endsWith(':frame:' + effect.from) && q.afterRef.endsWith(':frame:' + effect.to);
  };
  const receipt = ticket => {
    if (!known(ticket) || ticket.queued.role !== 'receive' || ticket.sealCount !== 1
      || ticket.outcome.seal_prefix !== true || ticket.outcome.matched === false) return false;
    const q = ticket.queued, acquired = q.acquisition;
    // The final public score may close the level before owner revalidation.
    // Preserve that boundary as its own evidence instead of inventing acquisition.
    if (ticket.outcome.reason === 'official_boundary') return ticket.outcome.matched === true
      && q.scoreAfter === ticket.level;
    return q.scoreAfter === q.scoreBefore && acquired?.epoch === q.levelEpoch
      && acquired.kind === 'receive' && acquired.revalidatedEpoch === q.levelEpoch
      && acquired.transition === 'received_then_automatic_or_return_unknown'
      && pair(acquired.evidence) && acquired.evidence[0] === q.beforeRef && acquired.evidence[1] === q.afterRef;
  };
  // Validate every known receive, including unitary contacts. A stale record
  // cannot be hidden by an unrelated successful series elsewhere in this level.
  for (const ticket of issued) if (ticket.queued?.role === 'receive') {
    assert.ok(receipt(ticket), 'COLM receive lost its actual contact, acquired proof or official boundary');
  }
  assert.ok(issued.some(ticket => ticket.outcome?.reason === 'official_boundary' && receipt(ticket)),
    'COLM lost its public receive score boundary');
  const prepared = [];
  for (const group of groups.values()) {
    if (group.length < 2 || !group.some(ticket => queueOwners.has(ticket.outcome?.family))) continue;
    assert.ok(receipt(group.at(-1)), 'COLM preparation lost the receive contact at the end of its executed prefix');
    assert.ok(group.slice(0, -1).every((ticket, index) => known(ticket)
      && ['translate', 'reorder'].includes(ticket.queued.role)
      && ticket.queued.scoreAfter === ticket.queued.scoreBefore && effects.get(ticket).pixels > 0
      && ticket.outcome.family === group.at(-1).outcome.family
      && ticket.planId === group.at(-1).planId
      && ticket.queued.afterRef === group[index + 1].queued?.beforeRef),
    'COLM lost its known physical preparation before receive');
    const first = issued.indexOf(group[0]);
    prepared.push({ kind: 'queue preparation then receive', first, last: first + group.length - 1 });
  }
  return prepared;
}

function measuredMotionSeries(run, issued, groups, kind, owners, contact) {
  const offset = run.executedTickets.indexOf(issued[0]);
  const effects = new Map(issued.map((ticket, index) => [ticket, run.steps?.[offset + index]]));
  const series = [];
  const movement = action => /^ACTION[1-4]$/.test(action);
  for (const group of groups.values()) {
    if (group.length < 2 || !group.some(ticket => movement(ticket.action))
      || contact && !group.some(ticket => ticket.action === contact) || !group.every(ticket => {
      const effect = effects.get(ticket);
      return (movement(ticket.action) || ticket.action === contact) && effect?.a === Number(ticket.action.slice(6))
        && effect.pixels > 0 && owners.includes(effect.family);
    })) continue;
    const first = issued.indexOf(group[0]);
    series.push({ kind, first, last: first + group.length - 1 });
  }
  assert.ok(series.length, run.code + ' lost its executed ' + kind + ' series');
  return series;
}

function consecutiveStonePushes(level, tickets) {
  const world = compileLevel(SS02_LEVELS[level - 1]);
  let state = initialState(world), previous;
  const pairs = [];
  const crossed = new Set();
  const pushingFootings = new Set();
  let exitFooting;
  for (const [index, ticket] of tickets.entries()) {
    if (ticket.resets !== previous?.resets) state = initialState(world);
    const next = stepWorld(world, state, Number(ticket.action.slice(6)));
    if (next.supports.some(support => equal(support, next.hero))) crossed.add(`${next.hero.x},${next.hero.y}`);
    // The engine preserves stone order unless a stone is converted into a bridge.
    const moved = state.stones.length === next.stones.length
      ? state.stones.flatMap((stone, i) => equal(stone, next.stones[i]) ? [] : [i]) : [];
    if (state.supports.some(support => equal(support, state.hero))) {
      const footing = `${state.hero.x},${state.hero.y}`;
      if (moved.length || next.stones.length < state.stones.length) pushingFootings.add(footing);
      if (world.doors.some(door => equal(door, next.hero))) exitFooting = footing;
    }
    if (ticket.actionIndex > 0 && ticket.decisionRevision === previous?.revision
      && ticket.resets === previous.resets && moved.some(i => previous.moved.includes(i))) {
      pairs.push({ kind: 'stone', first: index, last: index + 1 });
    }
    previous = { revision: ticket.decisionRevision, resets: ticket.resets, moved };
    state = next;
  }
  assert.equal(state.complete, true, 'Executed SS02 L' + level + ' tickets do not reproduce the official goal');
  assert.ok(pairs.length, 'SS02 L' + level + ' lost consecutive pushes of the same stone');
  if (level >= 3 && world.terrain.includes('~')) {
    assert.ok(crossed.size > 0 && state.supports.length > world.supports.length,
      'SS02 L' + level + ' did not build and traverse an immersed support');
  }
  if (level >= 3) {
    assert.ok(world.buttons.every(mark => state.stones.some(stone => equal(mark, stone))),
      'SS02 L' + level + ' did not leave a stone holding each pressure mark');
  }
  if (level === 5) {
    assert.ok(pushingFootings.size >= 2, 'SS02 L5 did not use separate supports as pushing stances');
    assert.ok(exitFooting && !pushingFootings.has(exitFooting), 'SS02 L5 did not cross a separate support into the exit gate');
  }
  return pairs;
}

function consecutiveStonePulls(level, tickets) {
  const world = compilePullLevel(SS03_LEVELS[level - 1]);
  let state = initialPullState(world), previous;
  const pairs = [];
  const usedPresses = new Set();
  const driver = level === 8 ? world.gates.findIndex(gate => gate.closedWhen === 'pressed'
    && world.gates.filter(other => other.circuit === gate.circuit).length === 1) : -1;
  const control = world.circuits.find(circuit => circuit.id === world.gates[driver]?.circuit)?.buttons[0];
  let released = false, longestStroke = 0;
  for (const [index, ticket] of tickets.entries()) {
    if (ticket.resets !== previous?.resets) state = initialPullState(world);
    const detail = stepPullWorld(world, state, Number(ticket.action.slice(6)));
    for (const phase of detail.phases) {
      if (phase.kind === 'piston' && phase.moves.some(move => move.actor === 'stone')) usedPresses.add(phase.gateIndex);
      if (control && phase.kind === 'pull') {
        released ||= phase.moves.some(move => move.actor === 'stone' && equal(move.from, control));
      }
      if (phase.kind === 'piston' && phase.gateIndex === driver) {
        longestStroke = Math.max(longestStroke, phase.moves.filter(move => move.actor === 'stone').length);
      }
    }
    const phase = detail.phases[0];
    const pull = detail.phases.length === 1 && phase?.kind === 'pull' ? phase.moves.find(move => move.actor === 'stone') : undefined;
    if (pull && previous?.pull && equal(previous.pull.to, pull.from)
      && ticket.actionIndex > 0 && ticket.decisionRevision === previous.revision && ticket.resets === previous.resets) {
      pairs.push({ kind: 'pull', first: index, last: index + 1 });
    }
    previous = { revision: ticket.decisionRevision, resets: ticket.resets, pull };
    state = detail.state;
  }
  assert.equal(state.complete, true, 'Executed SS03 L' + level + ' tickets do not reproduce the official goal');
  assert.ok(pairs.length, 'SS03 L' + level + ' lost consecutive pulls of the same stone');
  if (level === 7) {
    assert.equal(usedPresses.size, 2, 'SS03 L7 did not displace a stone with both presses');
    const exit = world.gates.find(gate => gate.closedWhen === 'released');
    const controls = world.circuits.find(circuit => circuit.id === exit?.circuit);
    assert.ok(controls?.buttons.every(mark => state.stones.some(stone => equal(mark, stone))), 'SS03 L7 did not hold the matched exit controls');
  }
  if (level === 8) {
    assert.ok(released, 'SS03 L8 did not release the initially held press control');
    assert.equal(longestStroke, world.stones.length, 'SS03 L8 did not drive the full file of stones');
    assert.equal(state.stones.length, world.stones.length, 'SS03 L8 lost a stone');
  }
  return pairs;
}

function measuredExchangeSeries(level, tickets) {
  const world = compileExchangeLevel(SS04_LEVELS[level - 1]);
  let state = initialExchangeState(world), previous;
  const entryResets = tickets[0]?.resets ?? 0;
  const mixed = [];
  let deaths = 0, threatExchanges = 0, crossedWater = false, openedWithWeight = false;
  let reflected = false, placed = [];
  const sharedControl = level === 7 ? world.circuits.find(circuit => circuit.buttons.length > 1)?.buttons : undefined;
  let builtFromWeight = 0;
  let reflectedTwice = false, observedRelay = false;
  for (const [index, ticket] of tickets.entries()) {
    if (ticket.resets !== (previous?.resets ?? entryResets)) {
      if (level === 4) assert.ok(state.dead, 'SS04 L4 reset without an observed loss');
      state = initialExchangeState(world);
    }
    const detail = stepExchangeWorld(world, state, Number(ticket.action.slice(6)));
    const kind = detail.phases[0]?.kind;
    if (level === 2) assert.ok(kind === 'walk' || kind === 'swap', 'SS04 L2 used a blocked or speculative action');
    if (level === 4) {
      if (detail.state.dead) deaths++;
      if (kind === 'swap' && !detail.state.dead && detail.phases[0].moves.some(move => move.actor === 'monster')) threatExchanges++;
      if (ticket.resets > entryResets) assert.ok(kind && !detail.state.dead, 'SS04 L4 recovery used an ineffective or fatal arrival');
    }
    if (level === 5) {
      assert.ok(kind === 'walk' || kind === 'swap', 'SS04 L5 used a blocked or speculative action');
      crossedWater ||= kind === 'swap' && detail.phases[0].ray.some(cell => exchangeTerrainAt(world, cell) === '~');
      if (kind === 'swap' && !openedWithWeight && world.buttons.every(mark => detail.state.stones.some(stone => equal(mark, stone)))) {
        openedWithWeight = true;
        mixed.push({ kind: 'load the pressure control', first: index + 1, last: index + 1 });
      }
    }
    if (level === 6) {
      assert.ok(kind === 'walk' || kind === 'swap', 'SS04 L6 used a blocked or speculative action');
      reflected ||= kind === 'swap' && detail.phases[0].ray.some(cell => world.mirrors.some(mirror => equal(mirror.at, cell)));
      const covered = world.buttons.filter(mark => detail.state.stones.some(stone => equal(mark, stone)));
      assert.ok(placed.every(mark => covered.includes(mark)), 'SS04 L6 removed a weight before completing the pressure circuit');
      if (covered.length > placed.length) mixed.push({ kind: 'load a circuit control', first: index + 1, last: index + 1 });
      placed = covered;
    }
    if (level === 7) {
      assert.ok((kind === 'walk' || kind === 'swap') && !detail.state.dead, 'SS04 L7 used an ineffective or unsafe action');
      const constructed = detail.state.supports.length - state.supports.length;
      if (constructed > 0) {
        assert.ok(detail.phases.some(phase => phase.kind === 'piston' && phase.moves.some(move => move.actor === 'stone')),
          'SS04 L7 created a foothold without a witnessed press');
        assert.equal(state.stones.length - detail.state.stones.length, constructed);
        builtFromWeight += constructed;
        mixed.push({ kind: 'press a weight into water', first: index + 1, last: index + 1 });
      }
    }
    if (level === 8) {
      assert.ok((kind === 'walk' || kind === 'swap') && !detail.state.dead, 'SS04 L8 used an ineffective or unsafe action');
      observedRelay ||= detail.phases.filter(phase => phase.kind === 'piston').length > 1
        && detail.state.supports.length > state.supports.length;
      if (kind === 'swap' && detail.phases[0].ray.filter(cell => world.mirrors.some(mirror => equal(mirror.at, cell))).length >= 2) {
        reflectedTwice = true;
        mixed.push({ kind: 'exchange via two mirrors', first: index + 1, last: index + 1 });
      }
    }
    if (kind === 'swap' && previous?.kind === 'walk' && previous.revision === ticket.decisionRevision && ticket.actionIndex > 0) {
      assert.ok(detail.phases[0].moves.some(move => move.actor !== 'hero' && equal(move.to, state.hero)), 'Expected a real exchange');
      mixed.push({ kind: 'walk then swap', first: index, last: index + 1 });
    }
    previous = { kind, revision: ticket.decisionRevision, resets: ticket.resets };
    state = detail.state;
  }
  assert.equal(state.complete, true, 'Executed SS04 L' + level + ' tickets do not reproduce the official goal');
  assert.ok(mixed.some(step => step.kind === 'walk then swap'), 'SS04 L' + level + ' lost continuous positioning into an exchange');
  if (level === 2) {
    assert.ok(world.buttons.every(mark => state.stones.some(stone => equal(mark, stone))), 'SS04 L2 did not hold the pressure control');
  }
  if (level === 4) {
    assert.ok(deaths <= 1 && deaths === previous?.resets - entryResets, 'SS04 L4 failed to retain its first loss across reset');
    assert.ok(threatExchanges > 0, 'SS04 L4 did not exchange with a threat and survive');
  }
  if (level === 5) {
    assert.ok(crossedWater && openedWithWeight, 'SS04 L5 must exchange across water and activate the pressure control with the weight');
    assert.ok(world.buttons.every(mark => state.stones.some(stone => equal(mark, stone))), 'SS04 L5 lost the weight on the pressure control before the goal');
  }
  if (level === 6) {
    assert.ok(reflected && placed.length === world.buttons.length, 'SS04 L6 did not compose mirror exchanges with the full pressure circuit');
  }
  if (level === 7) {
    assert.equal(builtFromWeight, 2, 'SS04 L7 must build both footholds with the presses');
    assert.ok(sharedControl?.length === 2 && sharedControl.every(mark => [...state.stones, ...state.monsters].some(body => equal(mark, body))),
      'SS04 L7 did not keep the shared pressure circuit active');
    assert.ok(sharedControl.some(mark => state.stones.some(body => equal(mark, body)))
      && sharedControl.some(mark => state.monsters.some(body => equal(mark, body))), 'SS04 L7 must use the crate and monster together');
  }
  if (level === 8) {
    assert.ok(observedRelay && reflectedTwice, 'SS04 L8 lost the revealed relay or the exchange via two mirrors');
  }
  return mixed;
}

function measuredCarrySeries(level, tickets) {
  const world = compileCarryLevel(SS05_LEVELS[level - 1]);
  let state = initialCarryState(world), previous, firstCarry;
  let openedWithWeight = false, reflectedWeight = false;
  let separatedWeight = false, crossedOpenGate = false;
  let boardedFrom, crossings = 0, repositioned = 0;
  let firstReflection, heldFinalGate = false;
  const bank = (from, to) => {
    const queue = [from], seen = new Set([from.y * 20 + from.x]);
    for (const point of queue) {
      if (equal(point, to)) return true;
      for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
        const x = point.x + dx, y = point.y + dy, key = y * 20 + x;
        if (x >= 0 && x < 20 && y >= 0 && y < 20 && world.terrain[key] === '.' && !seen.has(key)) {
          seen.add(key); queue.push({ x, y });
        }
      }
    }
    return false;
  };
  const series = [];
  for (const [index, ticket] of tickets.entries()) {
    const result = stepCarryWorld(world, state, Number(ticket.action.slice(6)));
    const phase = result.phases[0];
    const moves = (phase?.moves ?? []).filter(move => move.actor === 'stone');
    const continued = previous?.revision === ticket.decisionRevision && ticket.actionIndex > 0;
    if (level === 5) {
      assert.equal(result.state.stones.length, world.stones.length, 'SS05 L5 consumed the required weight');
      if (phase?.kind === 'reflect') {
        assert.ok(continued, 'SS05 L5 separated the approach from the useful reflection');
        reflectedWeight ||= moves.length > 0;
        series.push({ kind: moves.length ? 'reflect the preserved movable weight' : 'reflect to another route', first: index, last: index + 1 });
      }
      openedWithWeight ||= !carryDoorsOpen(world, state) && carryDoorsOpen(world, result.state)
        && result.state.stones.some(stone => world.buttons.some(button => equal(stone, button)));
    }
    if (level === 6) {
      assert.equal(result.state.stones.length, world.stones.length, 'SS05 L6 consumed the required weight');
      const opened = carryDoorsOpen(world, state);
      if (phase?.kind === 'reflect') {
        const apart = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) > 2;
        if (moves.some(move => !apart(state.hero, move.from) && apart(result.state.hero, move.to))) {
          assert.ok(continued, 'SS05 L6 should reflect the weight out of range in the same series');
          separatedWeight = true;
          series.push({ kind: 'separate the weight from the controller through reflection', first: index, last: index + 1 });
        }
        if (opened && phase.paths?.some(path => path.some(cell => world.doors.some(door => equal(cell, door))))) {
          crossedOpenGate = true;
          series.push({ kind: 'reflect through the activated gate', first: index + 1, last: index + 1 });
        }
      }
      openedWithWeight ||= !opened && carryDoorsOpen(world, result.state)
        && result.state.stones.some(stone => world.buttons.some(button => equal(stone, button)));
    }
    const supports = (phase?.moves ?? []).filter(move => move.actor === 'support');
    if (level === 7) {
      const standing = state.supports.some(spot => equal(spot, state.hero));
      const landed = result.state.supports.some(spot => equal(spot, result.state.hero));
      if (!standing && landed) {
        assert.ok(continued, 'SS05 L7 must board the support in a continuous route');
        boardedFrom = state.hero;
      }
      if (standing && !landed && boardedFrom && !bank(boardedFrom, result.state.hero)) {
        crossings++;
        series.push({ kind: 'cross to another bank using the support', first: index, last: index + 1 });
      }
      if (continued && supports.some(move => previous.supports.some(prior => equal(prior.to, move.from)))) {
        repositioned++;
        series.push({ kind: 'slide the same floating support', first: index, last: index + 1 });
      }
    }
    if (level === 8 && phase?.kind === 'reflect' && phase.moves.some(move => move.actor === 'hero')) {
      firstReflection ??= index + 1;
      const gate = world.gates.find(item => item.circuit === 'final');
      const mark = world.circuits.find(item => item.id === gate.circuit).buttons[0];
      if (phase.paths?.some(path => path.some(cell => equal(cell, gate.at)))) {
        assert.ok(continued, 'SS05 L8 lost the continuous approach to the final reflection');
        heldFinalGate ||= [...state.stones, ...state.monsters].some(cell => equal(cell, mark))
          && !state.gateClosed[world.gates.indexOf(gate)];
      }
      series.push({ kind: 'reflect onto a supported landing', first: index + 1, last: index + 1 });
    }
    if (level === 3 && state.monsters.length - result.state.monsters.length === 2) {
      assert.ok(continued && result.phases.some(phase => phase.kind === 'combat'), 'SS05 L3 lost the deliberate continuous contact');
      series.push({ kind: 'compose the two moving objects', first: index, last: index + 1 });
    }
    if (level === 4 && !carryDoorsOpen(world, state) && carryDoorsOpen(world, result.state)
      && result.state.monsters.some(monster => world.buttons.some(button => equal(button, monster)))) {
      assert.ok(continued && phase?.moves.some(move => move.actor === 'monster'
        && world.buttons.some(button => equal(button, move.to))), 'SS05 L4 lost the continuous placement that opens the exit');
      series.push({ kind: 'place the moving object on the control and open access', first: index, last: index + 1 });
    }
    if (moves.length && !firstCarry) {
      firstCarry = index + 1;
      if (level === 2) {
        assert.ok(continued && previous.kind === 'walk', 'SS05 L2 must approach the first weight and carry it in the same series');
        assert.ok(moves.some(move => equal(move.from, world.stones[0])), 'SS05 L2 bypassed the first accessible weight');
      }
    }
    if (level < 3 && continued && moves.some(move => previous.moves.some(prior => equal(prior.to, move.from)))) {
      series.push({ kind: 'carry the same weight', first: index, last: index + 1 });
    }
    if (level < 3 && continued && moves.length && previous.kind === 'walk') {
      series.push({ kind: 'approach then carry', first: index, last: index + 1 });
    }
    assert.ok(!result.state.dead, 'SS05 lost the actor during the carry');
    previous = { revision: ticket.decisionRevision, kind: phase?.kind, moves, supports };
    state = result.state;
  }
  assert.ok(state.complete, 'SS05 executed tickets do not reach the exit');
  if (level === 5) {
    assert.ok(openedWithWeight && reflectedWeight && series.length >= 3, 'SS05 L5 must use the preserved weight to restore access');
    return series;
  }
  if (level === 6) {
    assert.ok(separatedWeight && openedWithWeight && crossedOpenGate, 'SS05 L6 must separate the weight, activate the control group and reflect through');
    return series;
  }
  if (level === 7) {
    assert.ok(crossings >= 2 && repositioned >= 2, 'SS05 L7 must reposition and cross both supports');
    return series;
  }
  if (level === 8) {
    assert.ok(firstReflection <= 22 && series.length >= 2, 'SS05 L8 delayed or abandoned the verified reflections');
    assert.ok(heldFinalGate, 'SS05 L8 must keep the final gate open with an object while reflecting through');
    return series;
  }
  if (level === 3 || level === 4) {
    assert.equal(series.length, 1, 'SS05 did not execute the expected object composition');
    return series;
  }
  assert.ok(series.some(step => step.kind === 'carry the same weight'), 'SS05 lost consecutive moves of the same weight');
  assert.equal(firstCarry, level === 1 ? 1 : 5, 'SS05 delayed the first useful carry');
  return series;
}

function measureActorComposition(issued) {
  const world = compileActorLevel(SS06_LEVELS[0]);
  let state = initialActorState(world);
  const firstPush = new Map();
  const transfers = new Map();
  const events = [];
  for (const [index, ticket] of issued.entries()) {
    const result = stepActorWorld(world, state, Number(ticket.action.slice(6)), ticket.data);
    const active = state.heroes[state.active].kind;
    const phase = result.phases[0];
    if ((phase?.kind === 'push' || phase?.kind === 'reflect') && phase.moves.length) {
      if (phase.kind === 'push' && phase.moves.some(move => move.actor === 'stone')) {
        if (!firstPush.has(active)) firstPush.set(active, index + 1);
        if (phase.moves.filter(move => move.actor === 'stone').length > 1
          && result.state.supports.length > state.supports.length) {
          events.push({kind: 'push a row to create support', first: index + 1, last: index + 1});
        }
      } else if (phase.kind === 'reflect' && phase.moves.some(move => move.actor === 'hero')) {
        if (!transfers.has(active)) transfers.set(active, index + 1);
      }
    }
    state = result.state;
  }
  assert.equal(state.complete, true, 'SS06 must stand both actor roles on destinations together');
  assert.ok(firstPush.get('merchant') <= 12 && firstPush.get('warrior') <= 20,
    'SS06 must test contact promptly for each controllable actor');
  assert.equal(transfers.size, 2, 'SS06 must use the observed transfer with both actors');
  assert.ok(events.length, 'SS06 must use the distinct line-push capacity to create access');
  return [
    ...[...firstPush].map(([role,index]) => ({kind: 'test push with ' + role, first: index, last: index})),
    ...events,
    ...[...transfers].map(([role,index]) => ({kind: 'use transfer with ' + role, first: index, last: index})),
  ];
}
function measureJointActorTransfer(issued) {
  const world = compileActorLevel(SS06_LEVELS[1]);
  let state = initialActorState(world);
  const preparations = new Map();
  let released = null, joint = null, chained = false;
  assert.equal(issued[0]?.actorPlan?.strategy, 'prepare_transfer_by_moving_reflector',
    'SS06 L2 must start by preparing a transfer using the learned controls');
  assert.ok(issued.every(ticket => ticket.actorPlan && ticket.actorPlan.strategy !== 'calibrate_actor_action'),
    'SS06 L2 recalibrated controls instead of using previously observed roles');
  for (const [i, ticket] of issued.entries()) {
    const result = stepActorWorld(world, state, Number(ticket.action.slice(6)), ticket.data);
    for (const phase of result.phases) {
      if (phase.kind === 'push' && phase.moves.some(move => move.actor === 'mirror')) {
        const role = state.heroes[state.active].kind;
        assert.equal(ticket.actorPlan.strategy, 'prepare_transfer_by_moving_reflector');
        assert.ok(ticket.actorPlan.evidence.some(ref => /:epoch:1:revision:(?:[6-9]|[1-9][0-9]+):/.test(ref)),
          'Mirror preparation must cite a role effect learned in L1');
        preparations.set(role, i + 1);
        chained ||= phase.moves.some(move => move.actor === 'stone');
      } else if (phase.kind === 'piston' && phase.moves.some(move => move.actor === 'stone')) {
        released = i + 1;
      } else if (phase.kind === 'reflect' && phase.moves.filter(move => move.actor === 'hero').length === 2) {
        assert.equal(ticket.actorPlan.strategy, 'compose_simultaneous_observed_transfers');
        joint = i + 1;
      }
    }
    state = result.state;
  }
  assert.equal(state.complete, true, 'SS06 L2 must reach both destinations');
  assert.equal(preparations.size, 2, 'Both learned actor roles must reposition a reflector');
  assert.ok(chained && released && joint && joint > released, 'The chain and linked release must precede the joint transfer');
  return [...[...preparations].map(([role,i])=>({kind:'prepare reflector with '+role,first:i,last:i})),
    {kind:'clear a transfer ray with the linked gate',first:released,last:released},
    {kind:'transfer both actors together',first:joint,last:joint}];
}


function measureLinkedGateRelay(issued) {
  const world=compileActorLevel(SS06_LEVELS[2]);
  let state=initialActorState(world);
  let firstChain=null,firstPress=null,firstUsefulReflection=null;
  const toggled=new Set();
  assert.ok(issued.every(ticket=>ticket.actorPlan&&ticket.actorPlan.strategy!=='calibrate_actor_action'),
    'SS06 L3 must keep the observed actor controls');
  for(const [i,ticket] of issued.entries()){
    const result=stepActorWorld(world,state,Number(ticket.action.slice(6)),ticket.data);
    if(ticket.actorPlan.strategy==='test_reachable_chain_composition'
      &&result.phases.some(phase=>phase.kind==='push'&&phase.moves.filter(move=>move.actor==='stone').length>=2)){
      firstChain??=i+1;
      assert.ok(ticket.actorPlan.evidence.some(ref=>/:epoch:1:revision:(?:[6-9]|[1-9][0-9]+):/.test(ref)),
        'The chain attempt must reuse a prior role effect');
    }
    if(ticket.actorPlan.strategy==='test_reachable_pressure_composition'
      &&!actorCircuitPressed(world,state,world.circuits[0].id)&&actorCircuitPressed(world,result.state,world.circuits[0].id)){
      firstPress??=i+1;
      assert.ok(ticket.actorPlan.evidence.some(ref=>/:epoch:2:revision:/.test(ref)),
        'The new pressure experiment must cite the previously witnessed gate reaction');
    }
    if(result.phases.some(phase=>phase.kind==='reflect'&&phase.moves.length)){
      firstUsefulReflection??=i+1;
      assert.ok(ticket.actorPlan.evidence.some(ref=>/:epoch:1:revision:/.test(ref)),
        'Relay activation must cite evidence from before the current level');
    }
    for(const gate of world.gates.keys()){
      if(actorGateClosed(world,state,gate)!==actorGateClosed(world,result.state,gate))toggled.add(gate);
    }
    state=result.state;
  }
  assert.ok(firstChain!==null&&firstChain<=5,'SS06 L3 must physically test the reachable row promptly');
  assert.ok(firstPress!==null&&firstPress<=10,'SS06 L3 must physically test the reachable button promptly');
  assert.ok(firstUsefulReflection&&toggled.size>=2&&state.complete,
    'SS06 L3 must compose verified reflection and linked gate access through official completion');
  return [
    {kind:'test reachable row',first:firstChain,last:firstChain},
    {kind:'test reachable pressure mark',first:firstPress,last:firstPress},
    {kind:'activate witnessed transport',first:firstUsefulReflection,last:firstUsefulReflection},
  ];
}



function measureBypassWithStackedSupport(issued) {
  const world=compileActorLevel(SS06_LEVELS[3]);
  let state=initialActorState(world), firstExtension=null, layeredLoad=null, beforeMovedBack=null;
  let direction=null, traversed=false, lead=null;
  const matches=(a,b)=>equal(a,b);
  assert.ok(issued.every(ticket=>ticket.actorPlan&&ticket.actorPlan.strategy!=='calibrate_actor_action'),
    'SS06 L4 must use observed control roles without recalibrating them');
  for(const [i,ticket] of issued.entries()){
    const result=stepActorWorld(world,state,Number(ticket.action.slice(6)),ticket.data);
    const phase=result.phases[0], moves=phase?.moves??[];
    if(ticket.actorPlan.strategy==='test_extended_chain_capacity'&&phase?.kind==='push'
      &&moves.filter(move=>move.actor==='stone').length>=4){
      const movement=moves.find(move=>move.actor==='hero');
      assert.ok(ticket.actorPlan.evidence.some(ref=>/:epoch:1:revision:/.test(ref)),
        'The long push must be an extension of an observed role');
      assert.ok(movement);
      direction={x:movement.to.x-movement.from.x,y:movement.to.y-movement.from.y};
      lead=state.heroes[state.active].kind;
      firstExtension??=i+1;
    }
    if(['reflect','push'].includes(phase?.kind)&&moves.some(move=>move.actor==='stone'
      &&state.supports.some(p=>matches(p,move.to))&&result.state.stones.some(p=>matches(p,move.to)))){
      layeredLoad??=i+1;
    }
    if(direction&&lead===state.heroes[state.active].kind){
      if(moves.some(move=>move.actor==='hero'&&state.supports.some(p=>matches(p,move.to))))traversed=true;
      if(traversed&&moves.some(move=>move.actor==='mirror'
        &&(move.to.x-move.from.x)*direction.x+(move.to.y-move.from.y)*direction.y<0)){
        beforeMovedBack??=i+1;
      }
    }
    state=result.state;
  }
  assert.ok(firstExtension!==null&&firstExtension<=6,'SS06 L4 skipped the reachable longer chain');
  assert.ok(layeredLoad&&beforeMovedBack&&traversed&&state.complete,
    'SS06 L4 must use a load on an existing support and reach the other side of the mirror');
  return [
    {kind:'test longer reachable chain',first:firstExtension,last:firstExtension},
    {kind:'land transportable load on an established support',first:layeredLoad,last:layeredLoad},
    {kind:'cross supports and push from behind the reflector',first:beforeMovedBack,last:beforeMovedBack},
  ];
}


function measureSharedPressureTransport(issued) {
  const world=compileActorLevel(SS06_LEVELS[4]);
  const circuit=world.circuits.find(group=>group.buttons.length>2);
  assert.ok(circuit);
  let state=initialActorState(world), piston, pressing, transport, carry, previous;
  assert.ok(issued.every(ticket=>ticket.actorPlan&&ticket.actorPlan.strategy!=='calibrate_actor_action'),
    'SS06 L5 must reuse the observed action and actor roles');
  for(const [i,ticket] of issued.entries()){
    const {state:after,phases}=stepActorWorld(world,state,Number(ticket.action.slice(6)),ticket.data);
    const loadMoves=phases.filter(phase=>phase.kind==='push').flatMap(phase=>phase.moves.filter(move=>move.actor==='stone'));
    if(phases.some(phase=>phase.kind==='piston'&&phase.moves.some(move=>move.actor==='mirror')))piston??=i+1;
    if(ticket.actionIndex>0&&previous?.revision===ticket.decisionRevision
      &&loadMoves.some(move=>previous.loads.some(load=>equal(move.from,load))))carry??=i+1;
    const warrior=after.heroes.find(actor=>actor.kind==='warrior');
    if(!actorCircuitPressed(world,state,circuit.id)&&actorCircuitPressed(world,after,circuit.id)
      &&circuit.buttons.some(cell=>equal(warrior.at,cell))
      &&circuit.buttons.some(cell=>after.stones.some(stone=>equal(stone,cell))))pressing??=i+1;
    if(phases.some(phase=>phase.kind==='reflect'&&phase.moves.filter(move=>move.actor==='hero').length===2))transport??=i+1;
    previous={revision:ticket.decisionRevision,loads:loadMoves.map(move=>move.to)};
    state=after;
  }
  assert.ok(piston&&carry&&pressing&&transport>pressing&&state.complete,
    'SS06 L5 must align a reflector, push a load in series, press the shared circuit and transfer both actors');
  return [[piston,'align reflector by piston'],[carry,'carry the same load during a prefix'],
    [pressing,'press the shared circuit'],[transport,'transfer both actors jointly']]
    .map(([action,kind])=>({kind,first:action,last:action}));
}

function measureReleasedControlCrossing(issued) {
  const world=compileActorLevel(SS06_LEVELS[5]);
  let state=initialActorState(world), continuousAlignment;
  const crossings=new Map(), usedFootings=new Set(), createdFootings=new Set();
  const releases=[];
  assert.ok(issued.every(ticket=>ticket.actorPlan&&ticket.actorPlan.strategy!=='calibrate_actor_action'),
    'SS06 L6 must reuse the learned actors and trigger');
  for(const [i,ticket] of issued.entries()){
    const {state:after,phases}=stepActorWorld(world,state,Number(ticket.action.slice(6)),ticket.data);
    const moved=phases.filter(phase=>phase.kind==='reflect').flatMap(phase=>phase.moves);
    if(ticket.actionIndex>0&&phases.some(phase=>phase.kind==='push'&&phase.moves.some(move=>move.actor==='mirror')))
      continuousAlignment??=i+1;
    for(const move of moved.filter(item=>item.actor==='monster')){
      const gate=world.gates.findIndex(item=>world.circuits.some(circuit=>circuit.id===item.circuit
        &&circuit.buttons.some(button=>equal(button,move.from))));
      if(gate>=0&&actorGateClosed(world,state,gate)&&!actorGateClosed(world,after,gate)){
        assert.equal(ticket.actorPlan.strategy,'transfer_subject_off_linked_control');
        assert.ok(ticket.actorPlan.evidence.some(ref=>/:epoch:1:revision:/.test(ref)),
          'The release must use evidence for the previously observed transfer');
        releases.push(i+1);
      }
    }
    if(after.supports.length>state.supports.length){
      assert.equal(releases.length,world.gates.length,'SS06 L6 consumed a load before releasing its controls');
      for(const cell of after.supports.filter(cell=>!state.supports.some(old=>equal(cell,old))))createdFootings.add(JSON.stringify(cell));
    }
    for(const move of moved.filter(item=>item.actor==='hero')){
      const actor=state.heroes.find(hero=>equal(hero.at,move.from));
      if(actor&&releases.length===world.gates.length&&!crossings.has(actor.kind))crossings.set(actor.kind,i+1);
    }
    for(const hero of after.heroes)if(after.supports.some(cell=>equal(hero.at,cell)))usedFootings.add(JSON.stringify(hero.at));
    state=after;
  }
  assert.ok(releases.length===world.gates.length&&releases.at(-1)<=10&&continuousAlignment&&crossings.size===state.heroes.length&&state.complete,
    'SS06 L6 must release the controls and carry both actors through verified reflections');
  assert.ok([...createdFootings].every(cell=>usedFootings.has(cell)),'SS06 L6 sacrificed a load on an unused foothold');
  return [[continuousAlignment,'position the reflector in series'],[releases[0],'release the first occupied control'],
    [releases[1],'release the second occupied control'],...[...crossings.values()].map(action=>[action,'reflect an actor through the open access'])]
    .map(([action,kind])=>({kind,first:action,last:action}));
}

function measureBridgeToReflector(issued) {
  const world=compileActorLevel(SS06_LEVELS[6]);
  let state=initialActorState(world), held, firstChain, layered, cleared, approach, push;
  const dryByActor=new Map(), created=new Set(), used=new Set(), reflected=new Set();
  const cell=point=>[point.x,point.y].join(',');
  assert.ok(issued.every(ticket=>ticket.actorPlan&&ticket.actorPlan.strategy!=='calibrate_actor_action'),
    'SS06 L7 must reuse controls and learned mobility');
  for(const [index,ticket] of issued.entries()){
    const order=index+1, active=state.heroes[state.active].kind;
    const {state:after,phases}=stepActorWorld(world,state,Number(ticket.action.slice(6)),ticket.data);
    const loads=phases.filter(phase=>phase.kind==='push').flatMap(phase=>phase.moves.filter(move=>move.actor==='stone'));
    if(ticket.actorPlan.strategy==='hold_relay_gate_with_observed_load'&&loads.length>1&&active==='warrior'&&ticket.actionIndex>0){
      assert.ok(ticket.actorPlan.evidence.some(ref=>/:epoch:1:revision:/.test(ref)),
        'The opening composition must reuse the observed controls');
      firstChain??=order;
    }
    if(loads.some(move=>state.supports.some(support=>equal(support,move.to))&&after.stones.some(stone=>equal(stone,move.to)))){
      layered??=order;
    }
    if(!held)for(const [index,gate] of world.gates.entries()){
      if(!actorGateClosed(world,state,index)||actorGateClosed(world,after,index))continue;
      const reserved=world.circuits.find(circuit=>circuit.id===gate.circuit)?.buttons
        .find(button=>loads.some(move=>equal(move.to,button))&&after.stones.some(stone=>equal(stone,button)));
      if(reserved){held={cell:reserved,gate:index,order};break;}
    }
    if(held)assert.ok(after.stones.some(stone=>equal(stone,held.cell))&&!actorGateClosed(world,after,held.gate),
      'SS06 L7 must keep the loaded gate open while spending other weights on access');
    if(phases.some(phase=>phase.kind==='piston'&&phase.moves.some(move=>move.actor==='monster'))
      &&after.monsters.length<state.monsters.length)cleared??=order;
    for(const tile of after.supports)if(!state.supports.some(old=>equal(old,tile)))created.add(cell(tile));
    for(const hero of after.heroes)if(created.has(cell(hero.at))){
      dryByActor.set(hero.kind,order);
      used.add(cell(hero.at));
    }
    if(phases.some(phase=>phase.kind==='push'&&phase.moves.some(move=>move.actor==='mirror'))&&dryByActor.has(active)){
      approach??=dryByActor.get(active);
      push??=order;
    }
    for(const move of phases.filter(phase=>phase.kind==='reflect').flatMap(phase=>phase.moves).filter(move=>move.actor==='hero')){
      const actor=state.heroes.find(hero=>equal(hero.at,move.from));
      if(actor&&cleared&&push)reflected.add(actor.kind);
    }
    state=after;
  }
  assert.ok(firstChain&&held&&layered&&cleared&&approach&&push&&state.complete&&reflected.size===state.heroes.length,
    'SS06 L7 must hold the gate, test a separate control, extend footing, reach and reposition the mirror and cross with both actors');
  assert.ok(created.size>0&&[...created].every(tile=>used.has(tile)),'SS06 L7 must use the footholds it makes');
  return [[firstChain,'push the known row in series'],[held.order,'hold the gate with a load'],
    [cleared,'release the independent actuator'],[layered,'move a load over established footing'],[approach,'walk over new footing'],
    [push,'reposition the reflector after crossing']]
    .map(([action,kind])=>({kind,first:action,last:action}));
}

function measureWeightedPlatformCrossing(issued) {
  const world=compileActorLevel(SS06_LEVELS[7]);
  const anchor=world.circuits.find(circuit=>world.platforms.filter(mark=>mark.circuit===circuit.id).every(mark=>mark.activeWhen==='pressed'));
  const alternating=world.circuits.find(circuit=>new Set(world.platforms.filter(mark=>mark.circuit===circuit.id).map(mark=>mark.activeWhen)).size>1);
  assert.ok(anchor&&alternating);
  assert.ok(issued.every(ticket=>ticket.actorPlan&&ticket.actorPlan.strategy!=='calibrate_actor_action'
    &&ticket.actorPlan.strategy!=='verify_transfer_of_control'),'SS06 L8 must reuse a known role after the roster shrinks');
  let state=initialActorState(world), pressureTransfer, mirrorInSeries, firstToggle, secondToggle, platformWalk;
  for(const [index,ticket] of issued.entries()){
    const order=index+1, {state:after,phases}=stepActorWorld(world,state,Number(ticket.action.slice(6)),ticket.data);
    const reflected=phases.filter(phase=>phase.kind==='reflect').flatMap(phase=>phase.moves).filter(move=>move.actor==='stone');
    if(world.buttons.every(button=>reflected.some(move=>equal(move.to,button)))){
      assert.equal(ticket.actorPlan.strategy,'reflect_loads_onto_linked_controls');
      assert.ok(ticket.actorPlan.evidence.some(ref=>/:epoch:1:revision:/.test(ref)),'Use the witnessed reflection trigger');
      pressureTransfer??=order;
    }
    if(pressureTransfer){
      assert.ok(anchor.buttons.every(button=>after.stones.some(stone=>equal(stone,button))),
        'Keep the permanent bridge load in place throughout alternating transfers');
      if(ticket.actionIndex>0&&phases.some(phase=>phase.kind==='push'&&phase.moves.some(move=>move.actor==='mirror')))
        mirrorInSeries??=order;
      const before=actorCircuitPressed(world,state,alternating.id), pressed=actorCircuitPressed(world,after,alternating.id);
      if(reflected.length&&before&&!pressed)firstToggle??=order;
      if(reflected.length&&!before&&pressed&&firstToggle)secondToggle??=order;
      if(phases.some(phase=>phase.kind==='walk'&&phase.moves.some(move=>world.platforms.some(mark=>equal(move.to,mark.at)))))
        platformWalk??=order;
    }
    state=after;
  }
  assert.ok(pressureTransfer&&mirrorInSeries&&platformWalk&&firstToggle&&secondToggle&&state.complete,
    'SS06 L8 must compose loading two controls, guarding one while alternating the other, and traverse the platforms');
  return [[pressureTransfer,'reflect both loads onto controls'],[mirrorInSeries,'push the ray blocker in series'],
    [platformWalk,'cross the observed platforms'],[firstToggle,'unload the alternating control'],[secondToggle,'load it again']]
    .map(([action,kind])=>({kind,first:action,last:action}));
}

function measureDestinationSet(issued) {
  const world=compileSetLevel(SS07_LEVELS[0]);
  let state=initialSetState(world), firstPull, crossing, reflection, arrangement;
  for(const [index,ticket] of issued.entries()){
    const {state:after,phases}=stepSetWorld(world,state,Number(ticket.action.slice(6)),ticket.data);
    if(phases.some(phase=>phase.kind==='pull'&&phase.moves.some(move=>move.actor==='stone')))firstPull??=index+1;
    if(phases.some(phase=>phase.moves.some(move=>move.actor==='hero'&&state.supports.some(cell=>equal(cell,move.to)))))crossing??=index+1;
    if(phases.some(phase=>phase.kind==='reflect'&&phase.moves.some(move=>move.actor==='hero')))reflection??=index+1;
    if(after.complete&&world.goals.every(goal=>after.heroes.some(hero=>equal(goal,hero.at)))){
      assert.ok(ticket.actorPlan?.strategy==='compose_group_destination_after_access'
        ||ticket.actorPlan?.strategy==='test_complete_destination_arrangement');
      assert.equal(ticket.actorPlan.subjects.length,world.goals.length,'Track the whole destination criterion');
      arrangement=index+1;
    }
    state=after;
  }
  assert.ok(firstPull&&crossing&&reflection&&arrangement,'SS07 L1 needs the observed pull, prepared access, transport and complete placement');
  return [[firstPull,'learn an available withdrawal'],[crossing,'walk on prepared access'],[reflection,'reflect a participant to the reachable side'],
    [arrangement,'occupy all destinations in the same settled state']]
    .map(([action,kind])=>({kind,first:action,last:action}));
}

function measureReflectorWithdrawal(issued) {
  const world=compileSetLevel(SS07_LEVELS[1]);
  let state=initialSetState(world), attached, firstPull, series, turn, transfer, arrangement;
  for(const [index,ticket] of issued.entries()){
    const {state:after,phases}=stepSetWorld(world,state,Number(ticket.action.slice(6)),ticket.data);
    const order=index+1;
    const priorPull=attached;
    assert.notEqual(ticket.actorPlan?.strategy,'calibrate_actor_action','Reuse the controls learned on the first board');
    if(attached){
      const actor=after.heroes.find(hero=>hero.kind===attached.kind);
      const stillThere=after.mirrors.some(mirror=>equal(mirror.at,attached.reflector));
      if(actor&&stillThere&&!equal(actor.at,attached.stance)){
        const dx=actor.at.x-attached.stance.x,dy=actor.at.y-attached.stance.y;
        if(phases.some(phase=>phase.kind==='reflect'&&phase.moves.some(move=>move.actor==='hero'&&equal(move.from,attached.stance))))
          transfer??=order;
        else if(Math.abs(dx)+Math.abs(dy)===1&&dx*attached.dx+dy*attached.dy===0
          &&state.heroes[state.active].kind===actor.kind)turn??=order;
      }
      if(!actor||!stillThere||!equal(actor.at,attached.stance))attached=undefined;
    }
    const pull=phases.find(phase=>phase.kind==='pull'&&phase.moves.some(move=>move.actor==='mirror'));
    if(pull){
      assert.equal(ticket.actorPlan?.strategy,'compose_group_destination_after_access');
      if(firstPull===undefined){
        assert.ok(ticket.actorPlan.evidence.some(ref=>/:epoch:1:revision:/.test(ref)),'Transfer the measured withdrawal role');
        firstPull=order;
      }
      if(ticket.actionIndex>0&&issued[index-1]?.decisionRevision===ticket.decisionRevision
        &&priorPull?.order===order-1)series??=order;
      const hero=pull.moves.find(move=>move.actor==='hero'), reflector=pull.moves.find(move=>move.actor==='mirror');
      attached={kind:state.heroes[state.active].kind,stance:hero.to,dx:hero.to.x-hero.from.x,dy:hero.to.y-hero.from.y,
        reflector:reflector.to,order};
    }
    if(after.complete&&world.goals.every(goal=>after.heroes.some(hero=>equal(goal,hero.at)))){
      assert.equal(ticket.actorPlan?.subjects.length,world.goals.length,'Retain the complete destination criterion');
      arrangement=order;
    }
    state=after;
  }
  assert.ok(firstPull&&series&&turn&&transfer&&arrangement,'SS07 L2 must pull in series, leave the reflector in place by both routes and complete the set');
  return [[firstPull,'pull the reflector'],[series,'continue a pull in series'],[turn,'leave the reflector by turning'],
    [transfer,'leave it by reflection'],[arrangement,'occupy the whole destination set']]
    .map(([action,kind])=>({kind,first:action,last:action}));
}

function measureLinkedReflectorAccess(issued) {
  const world=compileSetLevel(SS07_LEVELS[2]);
  let state=initialSetState(world), landing, crossing, handoff, transfer, arrangement;
  for(const [index,ticket] of issued.entries()){
    const {state:after,phases}=stepSetWorld(world,state,Number(ticket.action.slice(6)),ticket.data);
    const order=index+1;
    assert.notEqual(ticket.actorPlan?.strategy,'calibrate_actor_action','Retain both roles after the previous board');
    const traveler=state.heroes.find(hero=>hero.kind==='thief');
    const reflect=phases.find(phase=>phase.kind==='reflect'&&phase.moves.some(move=>move.actor==='hero'&&equal(move.from,traveler.at)));
    if(reflect&&!landing){
      const arrive=reflect.moves.find(move=>move.actor==='hero'&&equal(move.from,traveler.at)).to;
      const gateIndex=world.gates.findIndex(gate=>gate.at.x===arrive.x&&gate.at.y===arrive.y-1);
      if(gateIndex>=0)landing={order,arrive,gateIndex};
    }
    if(landing&&!crossing&&equal(traveler.at,landing.arrive)&&!state.gateClosed[landing.gateIndex]&&!after.gateClosed[landing.gateIndex]
      &&phases.some(phase=>phase.kind==='walk'&&phase.moves.some(move=>move.actor==='hero'&&equal(move.from,traveler.at)
        &&equal(move.to,world.gates[landing.gateIndex].at)))){
      const gate=world.gates[landing.gateIndex], circuit=world.circuits.find(control=>control.id===gate.circuit);
      assert.ok(circuit.buttons.every(button=>state.heroes.some(hero=>hero!==traveler&&equal(hero.at,button))));
      crossing=order;
    }
    const pull=phases.find(phase=>phase.kind==='pull'&&phase.moves.some(move=>move.actor==='mirror'));
    if(pull&&!handoff){
      const mirror=pull.moves.find(move=>move.actor==='mirror');
      const circuit=world.circuits.find(control=>control.buttons.some(button=>equal(button,mirror.to)));
      if(circuit&&equal(traveler.at,mirror.to)){
        assert.ok(ticket.actorPlan.evidence.some(ref=>/:epoch:1:revision:/.test(ref)),'Reuse the original traction evidence');
        assert.ok(world.gates.every((gate,i)=>gate.circuit!==circuit.id||!state.gateClosed[i]&&!after.gateClosed[i]));
        handoff={order,reflector:mirror.to};
      }
    }
    if(handoff&&!transfer&&reflect&&after.mirrors.some(mirror=>equal(mirror.at,handoff.reflector)))transfer=order;
    if(after.complete&&world.goals.every(goal=>after.heroes.some(hero=>equal(goal,hero.at)))){
      assert.equal(ticket.actorPlan?.subjects.length,world.goals.length);
      arrangement=order;
    }
    state=after;
  }
  assert.ok(landing&&crossing&&handoff&&transfer&&arrangement,'SS07 L3 must cross after reflection, leave a reflector on its control and complete the set');
  return [[landing.order,'reflect to the opened passage'],[crossing,'walk up through the held gate'],[handoff.order,'pull a reflector onto the second control'],
    [transfer,'leave the reflector pressed by transferring'],[arrangement,'occupy the whole destination set']]
    .map(([action,kind])=>({kind,first:action,last:action}));
}

function measureComposedAccess(level,issued) {
  const world=compileSetLevel(SS07_LEVELS[level-1]);
  let state=initialSetState(world), carriedLoad, footing, piston, firstPull, pull, released, arrangement, reflectedSubject, heldControl, crossing;
  for(const [index,ticket] of issued.entries()){
    const order=index+1;
    const {state:after,phases}=stepSetWorld(world,state,Number(ticket.action.slice(6)),ticket.data);
    assert.notEqual(ticket.actorPlan?.strategy,'calibrate_actor_action','Reuse the controls learned earlier in the session');
    if(phases.some(phase=>phase.kind==='reflect'&&phase.moves.some(move=>move.actor==='stone')))carriedLoad??=order;
    if(after.supports.length>state.supports.length)footing??=order;
    if(phases.some(phase=>phase.kind==='piston'))piston??=order;
    if(pull&&!released&&after.mirrors.some(mirror=>equal(mirror.at,pull.reflector))
      &&!equal(after.heroes[pull.actor].at,pull.stance))released=order;
    const withdrawal=phases.find(phase=>phase.kind==='pull'&&phase.moves.some(move=>move.actor==='mirror'));
    if(withdrawal){
      firstPull??=order;
      pull={actor:state.active,stance:after.heroes[state.active].at,reflector:withdrawal.moves.find(move=>move.actor==='mirror').to};
    }
    if(level===6){
      assert.ok(!after.heroes.some(hero=>world.buttons.some(button=>equal(hero.at,button))),
        'Compose with the independent subject before sending a controlled actor to the switch');
      for(const move of phases.filter(phase=>phase.kind==='reflect').flatMap(phase=>phase.moves).filter(move=>move.actor==='monster')){
        assert.equal(ticket.actorPlan?.strategy,'compose_subject_with_linked_control');
        assert.ok(ticket.actorPlan.evidence.some(ref=>/:epoch:1:revision:/.test(ref)));
        if(!world.buttons.some(button=>equal(button,move.to)))reflectedSubject??=order;
        else if(state.gateClosed.some(Boolean)&&after.gateClosed.every(closed=>!closed))heldControl??=order;
      }
      if(heldControl){
        assert.ok(after.monsters.some(monster=>world.buttons.some(button=>equal(monster,button))),'Preserve the placed weight through both exits');
        if(phases.some(phase=>phase.moves.some(move=>move.actor==='hero'&&world.gates.some(gate=>equal(gate.at,move.to)))))crossing??=order;
      }
    }
    if(after.complete&&world.goals.every(goal=>after.heroes.some(hero=>equal(goal,hero.at)))){
      assert.equal(ticket.actorPlan?.subjects.length,world.goals.length);
      arrangement=order;
    }
    state=after;
  }
  assert.ok(arrangement,'Complete the full destination set in one settled state');
  const effects=level===4?[[carriedLoad,'reflect a movable load'],[footing,'build footing from a load']]
    :level===5?[[piston,'use the observed gate actuator'],[firstPull,'pull the reflector'],[released,'leave the reflector in place']]
    :[[reflectedSubject,'reflect the independent subject to a staging cell'],[heldControl,'reflect it onto the control and open the gate'],
      [crossing,'cross the gate held by the subject']];
  assert.ok(effects.every(([action])=>action),'Required physical composition missing at SS07 L'+level);
  if(level===6){
    const tail=issued.slice(-13);
    assert.ok(tail.filter(ticket=>ticket.action==='ACTION6').length<=2,'Charge changes of actor in the shared destination route');
    assert.ok(tail.some(ticket=>ticket.actionIndex>=4),'Keep several finishing moves in a single guarded series');
  }
  return [...effects,[arrangement,'occupy the whole destination set']].map(([action,kind])=>({kind,first:action,last:action}));
}

function measureLinkedCircuitTrials(issued){
  const world=compileSetLevel(SS07_LEVELS[6]);
  let state=initialSetState(world), loadControl, piston, handoff, arrangement;
  for(const [index,ticket] of issued.entries()){
    const order=index+1;
    const {state:after,phases}=stepSetWorld(world,state,Number(ticket.action.slice(6)),ticket.data);
    assert.notEqual(ticket.actorPlan?.strategy,'calibrate_actor_action');
    const reflect=phases.find(phase=>phase.kind==='reflect');
    if(reflect?.moves.some(move=>move.actor==='stone'&&world.buttons.some(button=>equal(move.to,button)))
      &&after.gateClosed.some((closed,i)=>!closed&&state.gateClosed[i]))loadControl??=order;
    if(phases.some(phase=>phase.kind==='piston'&&phase.moves.some(move=>move.actor==='monster'))){
      assert.equal(ticket.actorPlan?.strategy,'test_linked_control_effect');
      assert.ok(ticket.actorPlan.evidence.some(ref=>/:epoch:1:revision:/.test(ref)));
      assert.ok(state.monsters.length>0&&after.monsters.length===0&&phases.some(phase=>phase.kind==='combat'));
      piston??=order;
    }
    if(reflect?.moves.some(move=>move.actor==='hero'&&world.buttons.some(button=>equal(move.to,button))
      &&reflect.moves.some(other=>other.actor==='stone'&&equal(other.from,move.to)))
      &&state.gateClosed.every((closed,i)=>closed===after.gateClosed[i]))handoff??=order;
    if(after.complete&&world.goals.every(goal=>after.heroes.some(hero=>equal(goal,hero.at)))){
      assert.equal(ticket.actorPlan?.subjects.length,world.goals.length);
      arrangement=order;
    }
    state=after;
  }
  assert.ok(loadControl&&piston&&handoff&&arrangement,'Test both circuits and observe the piston effect and the simultaneous handoff');
  return [[loadControl,'reflect a weight onto the first control'],[piston,'actuate the occupied piston and observe the resulting combat'],
    [handoff,'replace the holding weight without closing its gates'],[arrangement,'occupy the whole destination set']]
    .map(([action,kind])=>({kind,first:action,last:action}));
}

function measureHydraulicCrossing(issued) {
  const world = compileSetLevel(SS07_LEVELS[7]);
  const span = world.platforms.map(platform => platform.at);
  let state = initialSetState(world);
  let crossing, trial, bridge, finish;
  for (const [index, ticket] of issued.entries()) {
    const order = index + 1;
    const { state: after, phases } = stepSetWorld(world, state, Number(ticket.action.slice(6)), ticket.data);
    assert.notEqual(ticket.actorPlan?.strategy, 'calibrate_actor_action');
    const heldCrossing = phases.some(phase => phase.kind === 'walk' && phase.moves.some(move => {
      const platform = world.platforms.find(item => equal(item.at, move.to));
      const circuit = world.circuits.find(item => item.id === platform?.circuit);
      return platform && circuit?.buttons.some(button =>
        state.heroes.some(hero => equal(hero.at, button)) && after.heroes.some(hero => equal(hero.at, button)));
    }));
    if (heldCrossing && ticket.actorPlan?.strategy === 'cross_on_held_platforms_and_test_control') crossing ??= order;
    if (ticket.actorPlan?.strategy === 'cross_on_held_platforms_and_test_control' &&
      phases.some(phase => phase.kind === 'piston' && phase.moves.some(move => move.actor === 'stone'))) {
      assert.ok(ticket.actorPlan.evidence.some(ref => /:epoch:1:revision:/.test(ref)), 'Cross with an inherited role');
      trial ??= order;
    }
    const added = after.supports.filter(cell => !state.supports.some(existing => equal(existing, cell)));
    if (added.length || after.stones.length < state.stones.length) {
      assert.equal(ticket.actorPlan?.strategy, 'release_control_to_build_permanent_crossing');
      assert.equal(added.length, span.length);
      assert.equal(state.stones.length - after.stones.length, span.length);
      assert.ok(span.every(cell => state.stones.some(stone => equal(stone, cell)) && added.some(support => equal(support, cell))));
      assert.ok(after.platformActive?.every(active => !active));
      bridge = order;
    }
    if (after.complete && world.goals.every(goal => after.heroes.some(hero => equal(goal, hero.at)))) finish = order;
    state = after;
  }
  assert.ok(crossing && trial > crossing && bridge > trial && finish > bridge,
    'Hold the crossing, test the remote control, prepare every support, and finish with both actors');
  return [[crossing, 'cross while another actor holds the control'], [trial, 'test the remote control and free the load'],
    [bridge, 'release the control after all supports are loaded'], [finish, 'occupy both destinations']]
    .map(([action, kind]) => ({ kind, first: action, last: action }));
}

export function checkRun(run) {
  const { code, executedTickets: tickets, levels } = run;
  const reference = code === 'SS01' ? campaign : null;
  assert.ok(reference || code in sources || code === 'SS10', 'Unexpected game ' + code);
  assert.equal(run.solver, 'sic');
  assert.ok(Array.isArray(tickets) && tickets.length > 0, 'Missing executed tickets');
  assert.equal(tickets.length, run.sic);
  assert.equal(tickets.length, run.issued);
  const campaignLengths = { SB26: 8, FUIT: 6, EVAS: 6, SS11: 5, SS12: 5, DIMS: 7, DIM2: 8, DIM3: 3, SNAR: gridContinuity.length, ETAG: surfaceContinuity.length, SK48: supportSelectionContinuity.length, LF52: carrierPreparationContinuity.length, CGWL: passengerContinuity.length, WEAV: crossingContinuity.length, GRAV: matchingEdgeContinuity.length, DC22: publicPanelContinuity.length, SIGN: 6, GABA: cargoContinuity.length, LKEY: profileContinuity.length, COLM: queueContinuity.length, ESCT: openingContinuity.length, VOIS: populationContinuity.length, PORT: passageContinuity.length, LS20: workshopPhaseContinuity.length, WA30: orientedDeliveryCeilings.length, SS02: 8, SS03: 8, SS04: 8, SS05: 8, SS06: 8, SS07: 8 };
  assert.equal(levels.length, code === 'SS10' ? 7 : reference?.length ?? campaignLengths[code] ?? 1, code + ' incomplete campaign');
  if (code === 'WA30') {
    assert.equal(run.start, 1, 'WA30 must start at level one');
    assert.equal(run.initialCompleted, 0, 'WA30 must preserve one chronological session');
  }
  if (code === 'LKEY') {
    assert.equal(run.start, 1, 'LKEY must start at level one');
    assert.equal(run.initialCompleted, 0, 'LKEY must preserve one chronological session');
  }
  if (code === 'COLM') {
    assert.equal(run.start, 1, 'COLM must start at level one');
    assert.equal(run.initialCompleted, 0, 'COLM must preserve one chronological session');
  }
  if (code === 'ESCT') {
    assert.equal(run.start, 1, 'ESCT must start at level one');
    assert.equal(run.initialCompleted, 0, 'ESCT must preserve one chronological session');
  }
  if (['SB26', 'FUIT', 'EVAS', 'VOIS', 'PORT', 'LS20', 'GRAV', 'DC22', 'CGWL', 'WEAV', 'LF52', 'SK48', 'ETAG', 'SNAR', 'SS10', 'SS11', 'SS12', 'SS17', 'DIMS', 'DIM2', 'DIM3'].includes(code)) {
    assert.equal(run.start, 1, code + ' must start at level one');
    assert.equal(run.initialCompleted, 0, code + ' must preserve one chronological session');
    assert.equal(run.parallelWorkers, 1, code + ' must use one native worker');
  }
  assert.equal(
    tickets.length,
    levels.reduce((n, l) => n + l.actions, 0),
  );
  const result = [];
  for (const [i, row] of levels.entries()) {
    assert.equal(row.level, i + 1);
    assert.equal(row.won, true, code + ' L' + row.level + ' failed to win');
    const issued = tickets.filter((t) => t.level === row.level);
    assert.equal(issued.length, row.actions);
    if (code === 'SS02' && row.level > 1) {
      assert.ok(issued.every(ticket => ticket.resets === 0), 'SS02 must preserve learned access without resetting');
      assert.equal(issued[1]?.decisionRevision, issued[0]?.decisionRevision,
        'SS02 L' + row.level + ' must begin with a plan from the learned controls');
      const ceiling = { 6: 110, 7: 65, 8: 101 }[row.level];
      if (ceiling) assert.ok(issued.length <= ceiling, 'SS02 L' + row.level + ' exceeded its verified action ceiling');
    }
    const groups = new Map();
    let last;
    for (const t of issued) {
      assert.ok(
        Number.isInteger(t.decisionRevision) && /^ACTION[1-7]$/.test(t.action),
        'Missing native command identity',
      );
      if (!groups.has(t.decisionRevision)) groups.set(t.decisionRevision, []);
      else assert.equal(last, t.decisionRevision, 'A sealed decision resumed later');
      const group = groups.get(t.decisionRevision);
      assert.equal(t.actionIndex, group.length, 'Unexpected step inside decision');
      group.push(t);
      last = t.decisionRevision;
    }
    const lengths = [],
      kinds = new Set();
    for (const group of groups.values()) {
      assert.ok(group.length <= 16, 'More than 16 commands under one decision');
      for (const t of group.slice(0, -1)) assert.equal(t.sealed, null, 'Reconciliation before end of series');
      assert.equal(group.at(-1).sealed, group.length, 'Missing final reconciliation of actual commands');
      if (['LKEY', 'COLM', 'ESCT', 'VOIS', 'PORT', 'LS20', 'GRAV', 'DC22', 'CGWL', 'WEAV', 'LF52', 'SK48', 'ETAG', 'SNAR', 'EVAS', 'FUIT', 'SB26'].includes(code)) requireExecutedPrefix(code, group);
      if (group.length < 2) continue;
      lengths.push(group.length);
      const clicks = group.filter((t) => t.action === 'ACTION6').length;
      kinds.add(clicks === group.length ? 'click' : clicks ? 'mixed' : 'move');
    }
    const continued = issued.length - groups.size;
    if (reference) {
      const [actions, minContinued] = reference[i];
      assert.ok(
        continued >= Math.min(issued.length - 1, Math.ceil((minContinued * issued.length) / actions)),
        code + ' L' + row.level + ' lost executed continuity (' + continued + '/' + issued.length + ')',
      );
    } else if (code !== 'FUIT' && code !== 'EVAS' && code !== 'SIGN' && code !== 'LF52' && code !== 'SK48' && (code !== 'LKEY' || profileContinuity[i][1] > 0)
      && (code !== 'ESCT' || openingContinuity[i][1] > 0)
      && (code !== 'LS20' || workshopPhaseContinuity[i][1] > 0)
      && (code !== 'CGWL' || passengerContinuity[i][1] > 0)
      && (code !== 'WEAV' || crossingContinuity[i][1] > 0)
      && (code !== 'GRAV' || matchingEdgeContinuity[i][1] > 0)
      && (code !== 'DC22' || publicPanelContinuity[i][1] > 0)
      && (code !== 'WA30' || orientedDeliverySeriesLevels.has(row.level))) {
      const expectedKind = code === 'VOIS' && row.level <= 2 || code === 'DC22' && ![1, 3].includes(row.level)
        || code === 'SS10' ? 'move' : sources[code];
      assert.ok(kinds.has(expectedKind), code + ' lost its ' + expectedKind + ' series');
    }
    if (code === 'ETAG') {
      const [actions, minimumContinued] = surfaceContinuity[i];
      assert.ok(issued.length <= surfaceCeilings[i] && issued.every(ticket => ticket.resets === 0),
        'ETAG exceeded its unchanged chronological ceiling or reset');
      assert.ok(continued >= Math.min(issued.length - 1, Math.ceil(minimumContinued * issued.length / actions)),
        'ETAG L' + row.level + ' lost native surface continuity');
    }
    if (code === 'GRAV' || code === 'DC22') {
      const ceilings = code === 'GRAV' ? matchingEdgeCeilings : publicPanelCeilings;
      const [actions, minimumContinued] = (code === 'GRAV' ? matchingEdgeContinuity : publicPanelContinuity)[i];
      assert.ok(issued.length <= ceilings[i] && issued.every(ticket => ticket.resets === 0),
        code + ' exceeded its unchanged chronological ceiling or reset');
      assert.ok(continued >= Math.min(issued.length - 1, Math.ceil(minimumContinued * issued.length / actions)),
        code + ' L' + row.level + ' lost acquired-control continuity');
    }
    if (code === 'SB26') {
      const [size, count, limit] = [[9,5,80], [15,11,80], [15,11,80], [15,8,80],
        [17,11,80], [19,13,80], [17,11,22], [17,10,22]][i];
      assert.ok(issued.length <= limit && issued.every(t => t.resets === 0), 'SB26 exceeded its budget or reset');
      for (const group of groups.values()) {
        if (group.length < 2) continue;
        assert.ok(group.every(t => t.action === 'ACTION6' && t.outcome?.matched === true
          && t.outcome?.reason === 'slot_transfer_confirmed'), 'SB26 grouped an unverified transfer');
        for (const t of group.slice(0, -1)) assert.deepEqual(t.nextGuard,
          { index: t.actionIndex + 1, admitted: true, point: true }, 'SB26 continued without its observed point');
      }
      assert.ok(continued >= Math.min(issued.length - 1, Math.ceil(count * issued.length / size)),
        'SB26 L' + row.level + ' lost its confirmed transfers');
    }
    if (code === 'FUIT') {
      const cap = [58, 23, 30, 57, 32, 32][i];
      assert.ok(issued.length <= cap && issued.every(t => t.resets === 0), 'FUIT exceeded its budget or reset');
      // Keep the verified continuations in the tracked and carrying scenes.
      // A gain in another level or unverified commands cannot compensate.
      const [size, count] = [[40, 21], [18, 0], [25, 0], [47, 0], [26, 0], [26, 22]][i];
      const retained = [...groups.values()].reduce((n, group) =>
        n + group.slice(1).filter((t, index) => /^ACTION[1-4]$/.test(t.action)
          && group[index].outcome.matched === true && t.outcome.matched === true).length, 0);
      assert.ok(retained >= Math.min(issued.length - 1, Math.ceil(count * issued.length / size)),
        'FUIT L' + row.level + ' lost its verified movement series');
    }
    if (code === 'EVAS') {
      assert.ok(issued.length <= 80 && issued.every(t => t.resets === 0),
        'EVAS exceeded its original budget or reset');
      const required = [0, 0, 2, 1, 2, 3][i];
      const timed = [...groups.values()].map(group => {
        if (!group.every(t => t.action === 'ACTION6')) return 0;
        return group.slice(0, -1).filter(t => t.outcome.reason === 'patrol_phase_and_arrival_confirmed').length;
      });
      assert.ok(Math.max(0, ...timed) >= Math.min(required, issued.length-1),
        'EVAS L' + row.level + ' lost its confirmed timed clicks in one decision');
    }
    if (code === 'SIGN') {
      const ceiling = [20, 58, 68, 27, 64, 98][row.level - 1];
      const [actions, minContinued] = markedFieldContinuity[i];
      assert.ok(issued.length <= ceiling && issued.every(ticket => ticket.resets === 0),
        'SIGN exceeded its verified action ceiling or reset');
      assert.ok(continued >= Math.min(issued.length - 1, Math.ceil(minContinued * issued.length / actions)),
        'SIGN L' + row.level + ' lost executed marked-field continuity');
    }
    if (code === 'GABA') {
      const [actions, minContinued] = cargoContinuity[i];
      assert.ok(issued.length <= [57, 45, 81, 106, 128, 120][i] && issued.every(ticket => ticket.resets === 0),
        'GABA exceeded its verified action ceiling or reset');
      assert.ok(continued >= Math.min(issued.length - 1, Math.ceil(minContinued * issued.length / actions)),
        'GABA L' + row.level + ' lost executed cargo continuity');
    }
    if (code === 'LKEY') {
      const [actions, minimumContinued] = profileContinuity[i];
      assert.ok(issued.length <= profileCeilings[i] && issued.every(ticket => ticket.resets === 0),
        'LKEY exceeded its verified action ceiling or reset');
      const confirmedContinued = issued.filter(ticket => ticket.actionIndex > 0 && confirmedProfileReturn(ticket)).length;
      assert.ok(confirmedContinued >= Math.min(issued.length - 1, Math.ceil(minimumContinued * issued.length / actions)),
        'LKEY L' + row.level + ' lost confirmed profile continuity');
    }
    if (code === 'COLM') {
      assert.ok(issued.length <= queueCeilings[i] && issued.every(ticket => ticket.resets === 0),
        'COLM exceeded its verified action ceiling or reset');
    }
    if (code === 'ESCT') {
      assert.ok(issued.length <= openingCeilings[i] && issued.every(ticket => ticket.resets === 0),
        'ESCT exceeded its verified action ceiling or reset');
    }
    if (code === 'VOIS') {
      const [actions, minimumContinued] = populationContinuity[i];
      assert.ok(issued.length <= populationCeilings[i] && issued.every(ticket => ticket.resets === 0),
        'VOIS exceeded its verified action ceiling or reset');
      assert.ok(continued >= Math.min(issued.length - 1, Math.ceil(minimumContinued * issued.length / actions)),
        'VOIS L' + row.level + ' lost measured population continuity');
    }
    if (code === 'PORT') {
      assert.ok(issued.length <= passageCeilings[i] && issued.every(ticket => ticket.resets === 0),
        'PORT exceeded its verified action ceiling or reset');
    }
    if (code === 'LS20') {
      assert.ok(issued.length <= workshopPhaseCeilings[i] && issued.every(ticket => ticket.resets === 0),
        'LS20 exceeded its verified action ceiling or reset');
    }
    if (code === 'SS03' && row.level === 2) {
      // The exploratory route needed 111 commands and 95 decisions; the composed route needs 27 and 7.
      assert.ok(issued.length <= 35 && groups.size <= 10, 'SS03 L2 lost the direct pull and gate route');
      assert.ok(issued.every(ticket => ticket.resets === 0), 'SS03 L2 reset during the direct route');
    }
    if (code === 'SS03' && row.level === 3) {
      // The exploratory route stalled at 220 commands and 199 decisions. The composed route completes in 63 and 5.
      assert.ok(issued.length <= 75 && groups.size <= 8, 'SS03 L3 lost the direct pressure route');
      assert.ok(issued.every(ticket => ticket.resets === 0), 'SS03 L3 entered a trap on the direct route');
    }
    if (code === 'SS03' && row.level === 4) {
      // The exploratory route took 84 commands and 48 decisions. The shortest composed route takes 40 and 4.
      assert.ok(issued.length <= 45 && groups.size <= 6, 'SS03 L4 lost the shared pressure route');
      assert.ok(issued.every(ticket => ticket.resets === 0), 'SS03 L4 reset on the shared pressure route');
    }
    if (code === 'SS03' && row.level === 7) {
      // The exploratory route stalled at 220 commands and 153 decisions. The witnessed route completes in 60 and 11.
      assert.ok(issued.length <= 85 && groups.size <= 16, 'SS03 L7 lost the direct press route');
      assert.ok(issued.every(ticket => ticket.resets === 0), 'SS03 L7 trapped the cursor on the direct route');
    }
    if (code === 'SS03' && row.level === 8) {
      // The exploratory run did not finish by 130 commands. The guarded press relay completes in 160.
      assert.ok(issued.length <= 200 && groups.size <= 24, 'SS03 L8 lost the guarded press relay');
      assert.ok(issued.every(ticket => ticket.resets === 0), 'SS03 L8 reset while building the file');
    }
    if (code === 'SS04' && row.level === 1) {
      // Acquiring the exchange previously took 50 decisions for 51 commands. The guarded route takes 26.
      assert.ok(issued.length <= 55 && groups.size <= 32 && continued >= 20, 'SS04 L1 lost its verified exchange series');
      assert.ok(issued.every(ticket => ticket.resets === 0), 'SS04 L1 reset while learning exchanges');
    }
    if (code === 'SS04' && row.level === 2) {
      // The exploratory route took 119 commands and 115 decisions. Transferred exchanges take 54 and 4.
      assert.ok(issued.length <= 60 && groups.size <= 5, 'SS04 L2 lost the direct mixed exchange route');
      assert.ok(issued.every(ticket => ticket.resets === 0), 'SS04 L2 reset during the exchange route');
    }
    if (code === 'SS04' && row.level === 4) {
      // The earlier run made 39 decisions, died twice and stopped. The recovered route must execute verified series.
      assert.ok(issued.length <= 55 && continued >= 30, 'SS04 L4 lost its safe exchange route');
    }
    if (code === 'SS04' && row.level === 5) {
      // Without the earlier transmission witness SIC exhausted 180 commands without one exchange.
      assert.ok(issued.length <= 85 && groups.size <= 6, 'SS04 L5 lost the direct route to the pressure control');
      assert.ok(issued.every(ticket => ticket.resets === issued[0].resets), 'SS04 L5 reset during the pressure route');
    }
    if (code === 'SS04' && row.level === 6) {
      // The older route exhausted 150 commands with 42 exchanges and no lasting placement.
      assert.ok(issued.length <= 42 && groups.size <= 4, 'SS04 L6 lost its direct pressure composition');
      assert.ok(issued.every(ticket => ticket.resets === issued[0].resets), 'SS04 L6 reset during the pressure composition');
    }
    if (code === 'SS04' && row.level === 7) {
      assert.ok(issued.length <= 90 && groups.size <= 7, 'SS04 L7 lost the verified bridge and pressure composition');
      assert.ok(issued.every(ticket => ticket.resets === issued[0].resets), 'SS04 L7 reset during the composition');
    }
    if (code === 'SS04' && row.level === 8) {
      assert.ok(issued.length <= 90 && groups.size <= 8, 'SS04 L8 lost the direct reflected exchange route');
      assert.ok(issued.every(ticket => ticket.resets === issued[0].resets), 'SS04 L8 reset during the reflected route');
    }
    if (code === 'SS05') {
      // The earlier run used 46 isolated actions on L1 and first moved a weight on L2 at action 119.
      const [cap, minimumContinued] = [[42, 18], [75, 50], [55, 42], [96, 75], [40, 24], [38, 20], [90, 40], [55, 30]][row.level - 1];
      assert.ok(issued.length <= cap && continued >= minimumContinued, 'SS05 lost its verified carry series');
      assert.ok(issued.every(ticket => ticket.resets === issued[0].resets), 'SS05 reset during a carry route');
    }
    if (code === 'SS06') {
      const cap=[45,42,115,55,65,65,90,90][row.level-1];
      assert.ok(issued.length <= cap && continued >= 15, 'SS06 lost its guarded multi-actor routes');
      assert.ok(issued.every(ticket => ticket.resets === 0), 'SS06 must retain the prepared access');
    }
    if (code === 'SS07') {
      const cap=[85,85,40,85,85,55,105,150][row.level-1];
      assert.ok(issued.length<=cap&&continued>=(row.level===3?14:20)&&issued.every(ticket=>ticket.resets===0),
        'SS07 must prepare and complete the destination set in guarded series');
    }
    if (code === 'SS11') {
      // Native measurement from L1 with the first acquired transposition.
      // Keep the historical L1 ceiling and require actual continued steps.
      const [ceiling, actions, followUps] = [[82, 63, 38], [29, 29, 12], [17, 17, 7], [31, 31, 23], [40, 40, 27]][i];
      assert.ok(issued.length <= ceiling && issued.every(t => t.resets === 0),
        'SS11 L' + row.level + ' exceeded the credit ceiling or reset');
      assert.ok(continued >= Math.min(issued.length - 1, Math.ceil(followUps * issued.length / actions)),
        'SS11 lost guarded preparation at L' + row.level);
      if (i > 0) assert.ok(issued.every(t => t.outcome?.matched),
        'SS11 transferred a prediction contradicted by the acquired return');
    }
    if (code === 'SS10') {
      if (row.level === 7) assert.ok(issued.length <= 82 && issued.every(t => t.resets === 1),
        'SS10 L7 exceeded its measured route or introduced another reset');
      if (row.level === 6) assert.ok(issued.length <= 73 && issued.every(t => t.resets === 1),
        'SS10 L6 exceeded its measured route or introduced another reset');
      if (row.level < 4) assert.ok(issued.every(ticket => ticket.resets === 0));
      assert.ok(continued >= [30, 40, 28, 18, 5, 50, 59][row.level - 1], 'SS10 lost its guarded preparation routes');
      if (row.level === 2) {
        assert.equal(issued[0]?.pressure?.kind, 'select');
        assert.equal(issued[0]?.pressure?.role, 'pull');
        assert.ok(issued[0]?.pressure?.roleRefs?.length === 3 && issued[0].pressure.roleRefs.every(ref => ref.includes(':epoch:1:')));
        assert.ok(issued.some(ticket => ticket.pressure?.role === 'pull' && ticket.outcome?.reason === 'crate_followed_retreating_actor'));
        assert.ok(issued.some(ticket => ticket.pressure?.role === 'push' && ticket.outcome?.reason === 'crate_displaced_by_contact'));
        const checks = issued.map(ticket => ticket.outcome?.reason).filter(reason => reason?.startsWith('pressure_'));
        assert.deepEqual(checks, ['pressure_placement_1_1_closed_hypothesis', 'pressure_placement_2_2_open_supported']);
        // RS-05H skips 53 commands, including 20 continued commands on the detour.
        const opened = issued.findIndex(t => t.outcome?.reason === checks[1]);
        const exit = issued.slice(opened + 1);
        const proof = exit[0]?.pressure?.information;
        assert.ok(issued.length <= 61 && exit.length <= 15 && exit.length > 0);
        assert.equal(proof?.value.decision, 'common');
        assert.equal(proof?.value.rescued, 0);
        assert.ok(proof?.evidence.length >= 2 && proof.probeSteps > 0 && proof.exitSteps === exit.length);
        assert.ok(exit.every(t => ['exit', 'select'].includes(t.pressure?.kind)),
          'SS10 must leave the held plates intact on the way to both goals');
      }
      if (row.level === 3) {
        const entry = issued[0]?.actorPlan?.access;
        assert.equal(entry?.region, 'upper-right', 'SS10 L3 must start by reserving the crate for the new platform');
        assert.match(entry?.evidence ?? '', /:epoch:1:revision:44:/);
        const placement = issued.findIndex(ticket => ticket.outcome?.reason === 'reserved_support_formed');
        const crossing = issued.findIndex(ticket => ticket.outcome?.reason === 'reserved_access_reached');
        assert.ok(placement >= 0 && crossing > placement);
        assert.deepEqual(issued[placement].actorPlan?.access?.footing, entry.footing);
        assert.deepEqual(issued[crossing].actorPlan?.access?.landing, entry.landing);
      }
      if (row.level === 4) {
        const trials = issued.filter(ticket => ticket.actorPlan?.experiment);
        assert.ok(trials.length && issued.at(-1).resets === 1, 'SS10 L4 must recover once and execute its experiments');
        assert.ok(trials.some(ticket => ticket.actionIndex > 0 && ticket.outcome?.reason === 'verified_preparation'));
        const ends = trials.filter(ticket => ['measured_target_effect', 'official_progress'].includes(ticket.outcome?.reason));
        assert.deepEqual(ends.map(ticket => ticket.actorPlan.experiment.goal),
          ['separate_from_loss_risk', 'gain_access', 'occupy_destinations']);
        assert.ok(ends.every(ticket => ticket.outcome.matched === true && ticket.outcome.seal_prefix && ticket.sealed));
        assert.ok(ends[0].actorPlan.experiment.projected > 0 && ends[0].actorPlan.experiment.subjectsBefore === 2
          && ends[0].actorPlan.experiment.subjectsAfter === 0, 'SS10 L4 lost the measured transfer of a repeated pattern');
        assert.ok(ends[1].actorPlan.experiment.controlHeld, 'SS10 L4 must observe the passage with its control held');
      }
      if (row.level === 5) {
        const trials = issued.filter(ticket => ticket.actorPlan?.experiment);
        const pressure = trials.find(ticket => ticket.outcome?.reason === 'measured_target_effect');
        assert.ok(issued.length <= 24 && issued.every(ticket => ticket.resets === issued[0]?.resets),
          'SS10 L5 lost the prepared route that preserves the reflectors');
        assert.equal(pressure?.actorPlan.experiment.holder, 'reflector');
        assert.ok(pressure?.actorPlan.experiment.reflectorHoldsAlone && pressure.outcome.matched && pressure.sealed);
        const claim = pressure.outcome.controlHoldingClaim;
        assert.equal(claim?.predicate, 'sic.control.maintains_activation');
        assert.equal(claim.rule, 'sic.control.maintains_activation.observed_handoff');
        assert.equal(claim.evidenceRef, pressure.outcome.observation_ref);
        assert.equal(claim.holder.cell, claim.control);
        assert.notEqual(claim.control, claim.passage);
        assert.ok(claim.pull?.capabilityRef.includes(':epoch:1:'), 'SS10 L5 should verify the pull onto the control');
        assert.equal(issued.filter(ticket => ticket.outcome?.controlHoldingClaim).length, 1);
        assert.equal(issued.length, trials.length, 'SS10 L5 has commands outside its two measured experiments');
        const returns = trials.map(ticket => {
          const received = ticket.outcome?.experimentReturn;
          assert.ok(received, 'An experiment command must retain its decision and evidence');
          assert.equal(received.evidenceRef, ticket.outcome.observation_ref);
          return received;
        });
        assert.equal(new Set(returns.map(received => received.experimentId)).size, 2);
        assert.deepEqual(returns.filter(received => received.stop).map(received => [received.effect, received.reason]),
          [['check_holding', 'measured_target_effect'], ['check_destinations', 'official_progress']]);
        assert.ok(returns.some(received => received.effect === 'check_transfer' && !received.stop));
        assert.ok(pressure.actorPlan.experiment.transferred.some(fact => fact.kind === 'pull' && fact.evidence.includes(':epoch:1:')));
        assert.ok(trials[0]?.actorPlan.experiment.transferred.some(fact => fact.kind === 'weighted_access' && fact.evidence.includes(':epoch:4:')));
        const transfers = trials.filter(ticket => ticket.actorPlan.experiment.projected > 0);
        assert.equal(transfers.length, 2);
        assert.ok(transfers.every(ticket => ticket.outcome?.matched && ticket.sealed));
        assert.equal(transfers.at(-1).outcome.reason, 'official_progress');
      }
    }
    const physical = reference ? measureManipulation(row.level, issued)
      : (code === 'SS10' && row.level >= 6) || (code === 'SS11' && row.level >= 4)
        ? measureReflectedAccess(code, row.level, issued)
      : code === 'SIGN' && markedFieldContinuity[i][1] > 0 ? measuredMotionSeries(run, issued, groups, 'marker walk',
        ['sic_verify_marked_lattice', 'sic_learn_marked_lattice'])
      : code === 'GABA' ? measuredMotionSeries(run, issued, groups, 'cargo transport',
        ['sic_pivot_cargo', 'sic_deliver_cargo_after_observed_motion'], 'ACTION5')
      : code === 'LKEY' && profileContinuity[i][1] > 0 ? measuredProfilePreparation(run, issued, groups)
      : code === 'COLM' ? measuredQueuePreparation(run, issued, groups)
      : code === 'ESCT' ? measuredOpeningPreparation(run, issued, groups)
      : code === 'PORT' ? measurePassageContinuity(run, issued, groups)
      : code === 'LS20' ? measureWorkshopPhaseContinuity(run, issued, groups)
      : code === 'CGWL' ? requirePassengerContinuity(run, issued, groups)
      : code === 'WEAV' ? requireCrossingContinuity(run, issued, groups)
      : code === 'GRAV' ? measureMatchingEdgeContinuity(run, issued, groups)
      : code === 'DC22' ? measurePublicPanelContinuity(run, issued, groups)
      : code === 'LF52' ? requireCarrierPreparation(row.level, issued, groups)
      : code === 'SK48' ? requireSupportSelection(row.level, issued, groups)
      : code === 'ETAG' ? measureSurfaceContinuity(run, issued, groups)
      : code === 'SNAR' ? requireGridContinuity(row.level, run, issued, groups)
      : code === 'WA30' ? requireOrientedDelivery(row.level, issued, groups)
      : code === 'SS02' ? consecutiveStonePushes(row.level, issued) : code === 'SS03' ? consecutiveStonePulls(row.level, issued)
      : code === 'SS04' ? measuredExchangeSeries(row.level, issued) : code === 'SS05' ? measuredCarrySeries(row.level, issued)
      : code === 'SS17' ? measureSharedCrossing(issued, continued)
      : code === 'DIMS' ? measureContextRoles(issued, continued, row.level, tickets)
      : code === 'DIM2' ? measureAssignedDelivery(issued, continued, row.level, tickets)
      : code === 'DIM3' ? measureLivingSupport(issued, continued, row.level, tickets)
      : code === 'SS12' ? (row.level === 1 ? measureProjectionInquiry(issued, continued) : row.level === 2 ? measureRegressedCrossing(issued, continued) : row.level === 3 ? measureInheritedSupport(issued) : row.level === 4 ? measureReviewedRelease(issued) : measureDependentRelay(issued, continued))
      : code === 'SS06' ? [measureActorComposition,measureJointActorTransfer,measureLinkedGateRelay,measureBypassWithStackedSupport,measureSharedPressureTransport,measureReleasedControlCrossing,measureBridgeToReflector,measureWeightedPlatformCrossing][row.level-1](issued)
      : code === 'SS07' ? row.level<=3?[measureDestinationSet,measureReflectorWithdrawal,measureLinkedReflectorAccess][row.level-1](issued)
        :row.level===8?measureHydraulicCrossing(issued)
        :row.level===7?measureLinkedCircuitTrials(issued):measureComposedAccess(row.level,issued) : [];
    if (reference) requireManipulation(physical, requiredPhysical[row.level] ?? [], row.level);
    if (code === 'COLM') {
      const [actions, preparations, contacts] = queueContinuity[i];
      assert.ok(physical.length >= Math.ceil(contacts * issued.length / actions)
        && physical.reduce((total, effect) => total + effect.last - effect.first, 0)
          >= Math.ceil(preparations * issued.length / actions),
      'COLM L' + row.level + ' lost continuous preparation followed by receive');
    }
    if (code === 'ESCT') {
      const [actions, preparations] = openingContinuity[i];
      assert.ok(physical.reduce((total, effect) => total + effect.last - effect.first, 0)
        >= Math.min(issued.length - 1, Math.ceil(preparations * issued.length / actions)),
      'ESCT L' + row.level + ' lost cursor preparation followed by its observed opening');
    }
    if (code === 'PORT') {
      const [actions, minimumContinued, minimumNeutral] = passageContinuity[i];
      const moves = physical.reduce((sum, effect) => sum + effect.last - effect.first, 0);
      const neutral = physical.filter(effect => effect.neutral).reduce((sum, effect) => sum + effect.last - effect.first, 0);
      assert.ok(moves >= Math.min(issued.length - 1, Math.ceil(minimumContinued * issued.length / actions))
        && neutral >= Math.min(issued.length - 1, Math.ceil(minimumNeutral * issued.length / actions)),
      'PORT L' + row.level + ' lost known walking between contacts on its observed surface');
    }
    if (code === 'LS20') {
      const [actions, minimumContinued] = workshopPhaseContinuity[i];
      assert.ok(physical.reduce((sum, effect) => sum + effect.continued, 0)
        >= Math.min(issued.length - 1, Math.ceil(minimumContinued * issued.length / actions)),
      'LS20 L' + row.level + ' lost measured station-phase walking and ordered acquisition');
    }
    if (code === 'GRAV') {
      const [actions, minimumContinued, minimumSwitches] = matchingEdgeContinuity[i];
      assert.ok(physical.reduce((sum, effect) => sum + effect.continued, 0)
        >= Math.min(issued.length - 1, Math.ceil(minimumContinued * issued.length / actions))
        && physical.reduce((sum, effect) => sum + effect.switches, 0) >= minimumSwitches,
      'GRAV L' + row.level + ' lost measured settling or acquired attachment switches');
    }
    if (code === 'DC22') {
      const [actions, , preparations, contacts] = publicPanelContinuity[i];
      assert.ok(physical.length >= Math.ceil(contacts * issued.length / actions)
        && physical.reduce((sum, effect) => sum + effect.continued, 0) >= Math.ceil(preparations * issued.length / actions),
      'DC22 L' + row.level + ' lost continuous panel preparation followed by an actual physical contact');
    }
    if (code === 'ETAG') {
      const [actions, ...minimum] = surfaceContinuity[i];
      const metrics = ['continued', 'crossings', 'knownCrossings', 'preparations', 'preparedCrossings'];
      assert.ok(metrics.every((metric, index) => physical.reduce((sum, effect) => sum + effect[metric], 0)
        >= Math.ceil(minimum[index] * issued.length / actions)),
      'ETAG L' + row.level + ' lost physically observed surface preparation, crossing or role reuse');
    }
    const population = code === 'VOIS' ? measuredPopulationPreparation(run, issued, groups) : null;
    if (population) {
      const [actions, minimum, selections, movements] = populationContinuity[i];
      const priorSelectionCount = Math.ceil(selections * issued.length / actions);
      const priorMovementCount = Math.ceil(movements * issued.length / actions);
      const baseline = population.preparedSelections >= priorSelectionCount
        && population.movementsAfterSelection >= priorMovementCount;
      // 09Z can keep a placed piece instead of selecting it twice. In this
      // case require every click after calibration to lead directly to motion,
      // more continuations, and a separate measured reacquisition for at most
      // one movement outside the original decision. Never add it to continued.
      const clicks = issued.filter(t => t.action === 'ACTION6').length;
      const fewerSelections = row.level === 6 && clicks > 1 && clicks <= priorSelectionCount
        && issued.length <= actions && continued > Math.ceil(minimum * issued.length / actions)
        && issued[0].action === 'ACTION6' && issued[0].sealed === 1
        && population.preparedSelections === clicks - 1
        && population.movementsAfterSelection + Number(population.resumedAfterLearning > 0) >= priorMovementCount;
      assert.ok(baseline || fewerSelections,
      'VOIS L' + row.level + ' lost its measured selection followed by learned movements');
      if (row.level === 2) assert.ok(population.neighborEffects > 0, 'VOIS lost the acquired stationary-neighbor response');
      if (row.level === 6) assert.ok(population.unknownSupportTickets > 0,
        'VOIS lost reuse of the observed neighbor response on an unmeasured support');
    }
    result.push({
      game: code,
      level: row.level,
      commands: issued.length,
      continued,
      physical: physical.map(r => r.kind + ' ' + r.first + '-' + r.last).join(', '),
      series: lengths.length,
      longest: Math.max(1, ...lengths),
      ...(population ?? {}),
    });
  }
  return result;
}
export function continuityCohorts() {
  return [
      ['oriented-delivery', 'source:WA30', String(orientedDeliveryCeilings.length), String(Math.max(...orientedDeliveryCeilings))],
      ['mirror-isles', 'SS01', '8', '120'],
      ['la-force-rouge', 'SS02', '8', '160'],
      ['la-ruse-verte', 'SS03', '8', '240'],
      ['l-axe-violet', 'SS04', '8', '150'],
      ['local-carry', 'SS05', '8', '155'],
      ['actor-composition', 'SS06', '8', '125'],
      ['destination-set', 'SS07', '8', '180'],
      ['pressure-transfer', 'SS10', '7', '150'],
      ['exchange-access', 'SS11', '5', '240'],
      ['projection-inquiry', 'SS12', '5', '240'],
      ['shared-crossing', 'SS17', '1', '240'],
      ['context-roles', 'DIMS', '7', '355'],
      ['assigned-delivery', 'DIM2', '8', '142'],
      ['living-support', 'DIM3', '3', '80'],
      ['marked-field', 'source:SIGN', '6', '98'],
      ['slot-reserve', 'source:SB26', '8', '80'],
      ['reactive-motion', 'source:FUIT', '6', '58'],
      ['timed-crossing', 'source:EVAS', '6', '80'],
      ['cargo-transport', 'source:GABA', String(cargoContinuity.length), '128'],
      ['profile-preparation', 'source:LKEY', String(profileContinuity.length), String(Math.max(...profileCeilings))],
      ['queue-receipts', 'source:COLM', String(queueContinuity.length), String(Math.max(...queueCeilings))],
      ['observed-openings', 'source:ESCT', String(openingContinuity.length), String(Math.max(...openingCeilings))],
      ['population-preparation', 'source:VOIS', String(populationContinuity.length), String(Math.max(...populationCeilings))],
      ['passage-walking', 'source:PORT', String(passageContinuity.length), String(Math.max(...passageCeilings))],
      ['workshop-phase', 'source:LS20', String(workshopPhaseContinuity.length), String(Math.max(...workshopPhaseCeilings))],
      ['matching-edges', 'source:GRAV', String(matchingEdgeContinuity.length), String(Math.max(...matchingEdgeCeilings))],
      ['public-panel', 'source:DC22', String(publicPanelContinuity.length), String(Math.max(...publicPanelCeilings))],
      ['guarded-passengers', 'source:CGWL', String(passengerContinuity.length), String(Math.max(...passengerCeilings))],
      ['crossing-rows', 'source:WEAV', String(crossingContinuity.length), String(Math.max(...crossingCeilings))],
      ['carrier-preparation', 'source:LF52', String(carrierPreparationContinuity.length), String(Math.max(...carrierPreparationCeilings))],
      ['support-selection', 'source:SK48', String(supportSelectionContinuity.length), String(Math.max(...supportSelectionCeilings))],
      ['surface-routes', 'source:ETAG', String(surfaceContinuity.length), String(Math.max(...surfaceCeilings))],
      ['grid-navigation', 'source:SNAR', String(gridContinuity.length), String(Math.max(...gridCeilings))],
      ['native-sources', 'source:AR25,HANO', '1', '120'],
  ].map(([name,cohort,end,cap])=>({name,cohort,end:Number(end),cap:Number(cap)}));
}

function main() {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const temp = mkdtempSync(join(tmpdir(), 'sic-continuity-'));
  const env = { ...process.env, SIC_STUDY_CONTINUITY: '1', SIC_STUDY_WORKERS: '1', SIC_STUDY_SOLVER: 'sic' };
  const execute = (args) => {
    const r = spawnSync(process.execPath, args, { env, cwd: root, stdio: 'inherit' });
    if (r.error) throw r.error;
    assert.equal(r.status, 0, 'Check failed: ' + args.join(' '));
  };
  const files = process.argv.slice(2);
  if (!files.length) {
    let prepared = false, reused = 0, started = 0;
    const study = Object.keys(env).some(k=>k.startsWith('SIC_STUDY_') &&
      !['SIC_STUDY_CONTINUITY','SIC_STUDY_WORKERS','SIC_STUDY_SOLVER','SIC_STUDY_PROGRESS'].includes(k));
    for (const {name, cohort, end, cap} of continuityCohorts()) {
      const output = join(temp, name + '.jsonl');
      files.push(output);
      const pending = [], proven = [];
      for (const code of cohort.replace(/^source:/,'').split(',')) {
        const row = study ? undefined : readCohort(code,end,cap);
        if (row) {
          proven.push(row);
          reused++;
        } else {
          requireExecutionAllowed(code);
          pending.push(code);
        }
      }
      if (proven.length) writeFileSync(output,proven.map(r=>JSON.stringify(r)+'\n').join(''));
      if (pending.length) {
        if (!prepared && cohort.startsWith('source:')) {
          execute(['scripts/prepare-python.mjs']);
          prepared = true;
        }
        started+=pending.length;
        const subset = (cohort.startsWith('source:')?'source:':'')+pending.join(',');
        execute(['scripts/compare-source100.mjs', '.', '.', output, subset, '1', String(end), String(cap)]);
      }
      // Refuse an incomplete witness before starting another long campaign.
      for (const line of readFileSync(output, 'utf8').trim().split(/\r?\n/)) checkRun(JSON.parse(line));
    }
    console.log('GSR continuity', {reused,started});
  }
  const runs = files.flatMap((file) =>
    readFileSync(file, 'utf8')
      .trim()
      .split(/\r?\n/)
      .map((line) => JSON.parse(line)),
  );
  assert.deepEqual(runs.map((r) => r.code).sort(), ['AR25', 'CGWL', 'COLM', 'DC22', 'DIM2', 'DIM3', 'DIMS', 'ESCT', 'ETAG', 'EVAS', 'FUIT', 'GABA', 'GRAV', 'HANO', 'LF52', 'LKEY', 'LS20', 'PORT', 'SB26', 'SIGN', 'SK48', 'SNAR', 'SS01', 'SS02', 'SS03', 'SS04', 'SS05', 'SS06', 'SS07', 'SS10', 'SS11', 'SS12', 'SS17', 'VOIS', 'WA30', 'WEAV']);
  console.table(runs.flatMap(checkRun));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
  const { checkRecordedArrivals } = await import('./sic-shared-arrival-continuity.mjs');
  console.log('Archived arrival prefix and current proposals', await checkRecordedArrivals());
  const { checkRecordedReplacements } = await import('./sic-support-replacement-continuity.mjs');
  console.log('Archived transfers and current handovers', await checkRecordedReplacements());
  const { checkRecordedInventory } = await import('./sic-inventory-continuity.mjs');
  console.log('Archived inventory and current prerequisites', await checkRecordedInventory());
  const { checkRecordedPalette } = await import('./sic-palette-continuity.mjs');
  console.log('Archived selection and confirmed beneficiaries', await checkRecordedPalette());
}
