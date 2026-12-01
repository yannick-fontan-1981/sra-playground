/** Evaluator-only native execution, resource lineage and reachability proofs for F4. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const copy = value => structuredClone(value);
const same = (a, b) => a?.x === b?.x && a?.y === b?.y;
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const cell = ({ x, y }) => y * 20 + x;
const materialKinds = ['stones', 'supports', 'monsters', 'mirrors'];
const coordinate = (fixture, p) => p && ({ x: p.x + Math.floor((20 - fixture.spec.rows[0].length) / 2),
  y: p.y + Math.floor((20 - fixture.spec.rows.length) / 2) });

export function projectF4State(core, model, state) {
  return {
    heroes: Object.fromEntries(state.heroes.map(hero => [hero.kind, cell(hero.at)])),
    materials: Object.fromEntries(materialKinds.map(key => [key, state[key].map(item => cell(item.at ?? item))])),
    facing: Object.fromEntries(state.mirrors.map(item => [cell(item.at), item.facing])),
    pressure: model.circuits.filter(c => core.circuitPressed(model, state, c.id)).map(c => c.id),
  };
}

export function f4LocalDelta(first, second) {
  const resources = {};
  for (const key of materialKinds) {
    const before = new Set(first.materials[key]), after = new Set(second.materials[key]);
    const appeared = [...after].filter(x => !before.has(x)).length;
    const disappeared = [...before].filter(x => !after.has(x)).length;
    if (appeared || disappeared) resources[key] = { appeared, disappeared };
  }
  return {
    moved: Object.keys(first.heroes).filter(role => first.heroes[role] !== second.heroes[role]).sort(),
    resources,
    rotated: Object.entries(second.facing).filter(([at, facing]) => first.facing[at] && first.facing[at] !== facing).length,
    pressureOn: second.pressure.filter(id => !first.pressure.includes(id)),
    pressureOff: first.pressure.filter(id => !second.pressure.includes(id)),
  };
}

function initialLineage(fixture) {
  return Object.fromEntries(fixture.meta.resources.map(resource => [resource.id,
    { id: resource.id, kind: 'stone', at: coordinate(fixture, resource.at), events: [] }]));
}

function advanceLineage(lineage, detail, operation) {
  const result = copy(lineage);
  for (const [phaseIndex, phase] of detail.phases.entries()) {
    for (const resource of Object.values(result)) {
      if (resource.kind !== 'stone') continue;
      const motion = phase.moves.find(move => move.actor === 'stone' && same(move.from, resource.at));
      if (motion) {
        resource.events.push({ operation, phase: phaseIndex, cause: phase.kind, from: resource.at, to: motion.to });
        resource.at = { ...motion.to };
      }
      if (!phase.after.stones.some(p => same(p, resource.at))) {
        const converted = phase.after.supports.some(p => same(p, resource.at))
          && !phase.before.supports.some(p => same(p, resource.at));
        resource.kind = converted ? 'support' : 'destroyed';
        resource.events.push({ operation, phase: phaseIndex, cause: phase.kind,
          conversion: converted ? 'stone_to_support' : 'stone_destroyed', at: resource.at });
      }
    }
  }
  return result;
}

function makeReplay(core, fixture) {
  const model = core.compileLevel(fixture.spec);
  const session = new core.DuoPuzzleSession([fixture.spec], 'LAB4');
  let state = core.initialState(model), lineage = initialLineage(fixture);
  let effective = [{ operation: 0, state: copy(state), lineage: copy(lineage) }];
  const history = [], trajectory = [], operations = [];
  const initial = copy(state);
  function apply(operation) {
    const op = operation.method ? { method: operation.method } : { id: operation.id,
      ...(operation.data !== undefined ? { data: operation.data } : {}) };
    const before = hash(core.renderWorld(model, state));
    const index = operations.length + 1;
    let observation, detail = { phases: [] }, changed = false;
    if (op.method === 'reset') {
      observation = session.reset(); state = core.initialState(model); lineage = initialLineage(fixture);
      history.length = 0;
      effective = [{ operation: index, state: copy(state), lineage: copy(lineage) }];
    } else if (op.method === 'undo') {
      observation = session.undo();
      const previous = history.pop();
      if (previous) { state = previous.state; lineage = previous.lineage; effective = previous.effective; }
    } else {
      assert.ok(Number.isInteger(op.id) && op.id >= 1 && op.id <= 6, 'Invalid native action');
      const phaseLineage = copy(lineage);
      detail = core.stepDetailed(model, state, op.id, op.data);
      changed = JSON.stringify(detail.state) !== JSON.stringify(state);
      if (changed && !detail.blockedMirrorIndices?.length) history.push({ state, lineage, effective: [...effective] });
      lineage = advanceLineage(lineage, detail, index);
      state = detail.state;
      observation = session.action(op.id, op.data);
      if (changed || detail.phases.length) effective = [...effective, { operation: index,
        state: copy(state), lineage: copy(lineage), phaseLineage, phases: copy(detail.phases) }];
    }
    assert.equal(hash(core.renderWorld(model, state)), hash(observation.frame), 'Session/core rendered return mismatch');
    assert.equal(observation.state === 'WIN', state.complete, 'Session/core terminal mismatch');
    operations.push(op);
    trajectory.push({ operation: index, command: op, before, after: hash(observation.frame),
      terminal: observation.state, changed, refused: !op.method && op.id !== 6 && !detail.phases.length && state.failed,
      phases: copy(detail.phases), state: copy(state), lineage: copy(lineage) });
    return observation;
  }
  return {
    model, initial, apply, state: () => state, observation: () => session.observe(),
    lineage: () => lineage, effective: () => effective, history, operations, trajectory,
  };
}

function obligations(core, fixture, replay) {
  const source = fixture.meta.order === 'hold_cross_release' ? 'hold' : 'source';
  const access = coordinate(fixture, fixture.meta.accessGate), plate = coordinate(fixture, fixture.meta.finalPlate);
  // The dependency proof must see native piston phases as well as final returns.
  // Undo/reset already retract the corresponding effective records above.
  const timeline = replay.effective().flatMap(item => {
    if (!item.phases?.length) return [item];
    let lineage = item.phaseLineage;
    const expanded = item.phases.map((phase, phaseIndex) => {
      lineage = advanceLineage(lineage, { phases: [phase] }, item.operation);
      return { operation: item.operation, phase: phaseIndex, state: phase.after, lineage };
    });
    expanded.push({ operation: item.operation, phase: 'settled_return', state: item.state, lineage: item.lineage });
    return expanded;
  });
  const sourceHeld = item => core.circuitPressed(replay.model, item.state, source);
  const cargoOnPlate = item => Object.values(item.lineage).find(r => fixture.meta.allowedResourceIds.includes(r.id)
    && r.kind === 'stone' && same(r.at, plate));
  const reached = {};
  for (const [index, item] of timeline.entries()) {
    const remember = (id, evidence = {}) => { reached[id] ??= { id, operation: item.operation,
      phase: item.phase ?? 'settled_return', effectiveIndex: index, ...evidence }; };
    if (sourceHeld(item)) remember('access_prepared', { circuit: source });
    if (item.state.heroes.some(h => h.kind === fixture.meta.accessConsumer && same(h.at, access)))
      remember('access_consumed', { actor: fixture.meta.accessConsumer });
    const cargo = cargoOnPlate(item);
    if (cargo) remember('cargo_transmitted', { resourceId: cargo.id, at: cargo.at });
    if (item.lineage.cargo?.kind === 'support') remember('cargo_consumed_publicly', { resourceId: 'cargo', at: item.lineage.cargo.at });
    if (item.lineage.replacement?.events.length) remember('replacement_acquired', { resourceId: 'replacement' });
    if (reached.access_prepared && !sourceHeld(item)) remember('holder_released');
    if (item.state.complete) remember('two_arrivals');
  }
  if (replay.state().complete && plate) {
    for (const [index, item] of timeline.entries()) {
      const resource = cargoOnPlate(item);
      if (resource && timeline.slice(index).every(next => {
        const cargo = next.lineage[resource.id]; return cargo?.kind === 'stone' && same(cargo.at, plate);
      })) {
        reached.cargo_retained_until_win = { id: 'cargo_retained_until_win', operation: item.operation,
          effectiveIndex: index, resourceId: resource.id, untilOperation: replay.operations.length };
        break;
      }
    }
  }
  // A set of locally observed facts is insufficient. Search one ordered witness,
  // binding retention to the very resource that supplied the transmitted cargo.
  const memo = new Map();
  function orderedFrom(slot, start, resourceId) {
    if (slot === fixture.meta.required.length) return [];
    const key = JSON.stringify([slot, start, resourceId]);
    if (memo.has(key)) return memo.get(key);
    const id = fixture.meta.required[slot];
    let best = [];
    for (let index = start; index < timeline.length; index++) {
      const item = timeline[index], cargo = cargoOnPlate(item);
      let matches = false, nextResource = resourceId, evidence = {};
      if (id === 'access_prepared') { matches = sourceHeld(item); evidence = { circuit: source }; }
      if (id === 'access_consumed') {
        matches = item.state.heroes.some(h => h.kind === fixture.meta.accessConsumer && same(h.at, access));
        evidence = { actor: fixture.meta.accessConsumer };
      }
      if (id === 'cargo_consumed_publicly') { matches = item.lineage.cargo?.kind === 'support'; evidence = { resourceId: 'cargo' }; }
      if (id === 'replacement_acquired') { matches = !!item.lineage.replacement?.events.length; evidence = { resourceId: 'replacement' }; }
      if (id === 'cargo_transmitted') { matches = !!cargo; nextResource = cargo?.id; evidence = cargo ? { resourceId: cargo.id, at: cargo.at } : {}; }
      if (id === 'cargo_retained_until_win') {
        matches = replay.state().complete && !!cargo && cargo.id === resourceId && timeline.slice(index).every(next => {
          const retained = next.lineage[resourceId]; return retained?.kind === 'stone' && same(retained.at, plate);
        });
        evidence = { resourceId, untilOperation: replay.operations.length };
      }
      if (id === 'holder_released') matches = !sourceHeld(item);
      if (id === 'two_arrivals') matches = item.state.complete;
      if (!matches) continue;
      const path = [{ id, operation: item.operation, phase: item.phase ?? 'settled_return',
        effectiveIndex: index, ...evidence }, ...orderedFrom(slot + 1, index, nextResource)];
      if (path.length > best.length) best = path;
      if (path.length === fixture.meta.required.length - slot) break;
    }
    memo.set(key, best);
    return best;
  }
  const ordered = orderedFrom(0, 0, null);
  const missing = fixture.meta.required.slice(ordered.length);
  return { reached: ordered, allReached: Object.values(reached), missing,
    unobserved: fixture.meta.required.filter(id => !reached[id]), firstMissing: missing[0] ?? null,
    complete: replay.state().complete && !missing.length };
}

export function evaluateF4Trajectory(core, fixture, operations) {
  const replay = makeReplay(core, fixture);
  for (const operation of operations) replay.apply(operation);
  const evaluated = obligations(core, fixture, replay);
  return {
    nativeTerminal: replay.observation().state, physicalWin: replay.state().complete,
    operations: replay.operations.length,
    recoveries: replay.operations.filter(op => op.method).length,
    obligationsReached: evaluated.reached, allObligationsObserved: evaluated.allReached,
    missingObligations: evaluated.missing, firstMissingObligation: evaluated.firstMissing,
    unobservedObligations: evaluated.unobserved,
    missingObligationsMeaning: 'remaining ordered suffix; separately see unobservedObligations',
    completeTrajectory: evaluated.complete,
    lineage: copy(replay.lineage()),
    firstPublicRefusal: replay.trajectory.find(row => row.refused)?.operation ?? null,
    effectiveHistory: replay.effective().map(item => ({ operation: item.operation, state: item.state, lineage: item.lineage,
      projection: projectF4State(core, replay.model, item.state) })),
    trajectory: replay.trajectory,
    initialProjection: projectF4State(core, replay.model, replay.initial),
  };
}

function executeAuthorPlan(core, fixture) {
  const replay = makeReplay(core, fixture), marks = new Map();
  for (const command of fixture.meta.authorPlan) {
    if (command.mark) { marks.set(command.mark, hash(replay.state())); continue; }
    if (command.undoTo) {
      assert.ok(marks.has(command.undoTo), 'Unknown author checkpoint');
      let remaining = 100;
      while (hash(replay.state()) !== marks.get(command.undoTo)) {
        assert.ok(remaining-- && replay.history.length, 'Author recovery could not restore checkpoint');
        replay.apply({ method: 'undo' });
      }
    } else if (command.select) {
      const hero = replay.state().heroes.find(hero => hero.kind === command.select);
      const pixel = core.cellToPixel(hero.at);
      replay.apply({ id: 6, data: { x: pixel.x + 1, y: pixel.y + 1 } });
    } else replay.apply(command);
  }
  return replay;
}

/** Exact reachability modulo facing/failed, which do not affect transitions in these mirror-free worlds. */
export function exploreF4Reachability(core, model, initial, { stateCap = 100000 } = {}) {
  assert.equal(initial.mirrors.length, 0, 'Facing quotient requires no mirrors');
  const key = state => JSON.stringify([state.heroes.map(h => [h.kind, h.at.x, h.at.y, !!h.dead]), state.active,
    state.stones, state.supports, state.monsters, state.gateClosed, state.platformActive, state.dead, state.complete]);
  const queue = [initial], seen = new Set([key(initial)]), depth = [0];
  let cursor = 0, transitions = 0;
  while (cursor < queue.length) {
    const state = queue[cursor], steps = depth[cursor++];
    if (state.complete) return { won: true, exhausted: false, states: seen.size, transitions, witnessOperations: steps };
    if (state.dead) continue;
    const actions = [1, 2, 3, 4, 5].map(id => ({ id }));
    for (const hero of state.heroes) {
      const pixel = core.cellToPixel(hero.at); actions.push({ id: 6, data: { x: pixel.x + 1, y: pixel.y + 1 } });
    }
    for (const action of actions) {
      const next = core.stepDetailed(model, state, action.id, action.data).state;
      transitions++;
      const stamp = key(next); if (seen.has(stamp)) continue;
      if (seen.size >= stateCap) return { won: false, exhausted: false, states: seen.size, transitions, reason: 'state_cap' };
      seen.add(stamp); queue.push(next); depth.push(steps + 1);
    }
  }
  return { won: false, exhausted: true, states: seen.size, transitions, quotient: 'facing_and_failed_only_no_mirrors',
    reachableStatesSha256: hash([...seen].sort()) };
}

export function proveF4Case(core, fixture) {
  const authored = executeAuthorPlan(core, fixture);
  const result = evaluateF4Trajectory(core, fixture, authored.operations);
  assert.equal(result.physicalWin, fixture.meta.expectedPhysicalWin, 'Author/native expected terminal mismatch: ' + fixture.id);
  const countertests = [];
  if (fixture.kind === 'compatibility_control') {
    const reachability = exploreF4Reachability(core, authored.model, authored.initial);
    assert.equal(reachability.won, fixture.meta.expectedPhysicalWin);
    if (!fixture.meta.expectedPhysicalWin) assert.equal(reachability.exhausted, true, 'Negative compatibility proof must exhaust the graph');
    const checkpoints = fixture.meta.localCheckpointOperations.map(operation => operation === 0
      ? projectF4State(core, authored.model, authored.initial)
      : projectF4State(core, authored.model, authored.trajectory.find(row => row.operation === operation).state));
    const deltas = checkpoints.slice(1).map((state, i) => f4LocalDelta(checkpoints[i], state));
    countertests.push({ kind: 'native_global_reachability', ...reachability,
      recoveryClosure: 'From this world initial state, undo restores a previously reachable state and reset restores the initial state. Neither adds a forward-unreachable state.' });
    return { ...result, authorOperations: authored.operations, states: result.effectiveHistory.map(item => item.projection),
      localCheckpoints: checkpoints, localDeltas: deltas,
      localPairs: deltas.slice(1).map((right, index) => [deltas[index], right]),
      countertests, limits: fixture.meta.limits };
  }
  const firstConsumption = authored.trajectory.find(row => row.lineage.cargo?.kind === 'support');
  if (firstConsumption && !fixture.meta.replacementAvailable) {
    const reachability = exploreF4Reachability(core, authored.model, firstConsumption.state);
    assert.equal(reachability.won, false, 'A consumed unique cargo unexpectedly admits a forward victory');
    assert.equal(reachability.exhausted, true, 'Unique cargo counterproof must exhaust the graph');
    countertests.push({ kind: 'consumed_unique_cargo_forward_only', afterOperation: firstConsumption.operation, ...reachability,
      recoveryScope: 'This branch is impossible with forward actions. Undo/reset can restore the earlier resource and are counted separately.' });
  }
  if (fixture.meta.replacementAvailable) countertests.push({ kind: 'consumption_recoverable_with_distinct_replacement',
    cargo: result.lineage.cargo, replacement: result.lineage.replacement,
    requiresReset: false, requiresUndo: false });
  countertests.push({ kind: 'native_refusal_and_recovery', firstRefusal: result.firstPublicRefusal,
    methods: authored.operations.filter(op => op.method).map(op => op.method),
    winningFactsRecomputedAfterRecovery: true });
  return { ...result, authorOperations: authored.operations, states: result.effectiveHistory.map(item => item.projection),
    countertests, limits: fixture.meta.limits };
}
