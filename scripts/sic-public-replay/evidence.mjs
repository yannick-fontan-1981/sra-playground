/** Evaluator only. Reconstruct every physical transition; never feed this to SIC. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { adjacentWitness, completeWitness, indexHistory } from '../sic-ordered-checkpoints.mjs';

export const sha256 = value => createHash('sha256').update(typeof value === 'string' || Buffer.isBuffer(value)
  ? value : JSON.stringify(value)).digest('hex');
const point = p => `${p.x},${p.y}`;
const cell = p => 20 * p.y + p.x;
const clone = value => structuredClone(value);

export function normalizeOperation(operation) {
  const command = operation.command ?? operation.action ?? operation;
  const method = operation.method ?? command.method;
  if (method !== undefined) {
    assert.ok(method === 'undo' || method === 'reset', 'Unknown recovery operation');
    return { method };
  }
  assert.ok(Number.isInteger(command.id) && command.id >= 1 && command.id <= 6, 'Unknown public action');
  if (command.id === 6) {
    assert.ok(command.data && ['x', 'y'].every(axis => Number.isInteger(command.data[axis])
      && command.data[axis] >= 0 && command.data[axis] < 64), 'Selection requires public pixel coordinates');
  }
  return { id: command.id, ...(command.data ? { data: clone(command.data) } : {}) };
}

function projection(core, model, state) {
  return {
    heroes: Object.fromEntries(state.heroes.map(hero => [hero.kind, cell(hero.at)])),
    materials: Object.fromEntries(['stones', 'supports', 'monsters', 'mirrors']
      .map(kind => [kind, state[kind].map(item => cell(item.at ?? item))])),
    facing: Object.fromEntries(state.mirrors.map(item => [cell(item.at), item.facing])),
    pressure: model.circuits.filter(circuit => core.circuitPressed(model, state, circuit.id)).map(circuit => circuit.id),
  };
}

function initialLineage(state) {
  return [...state.stones.map((at, i) => ({ id: `stone-${i}`, kind: 'stone', at: clone(at), status: 'available' })),
    ...state.supports.map((at, i) => ({ id: `support-${i}`, kind: 'support', at: clone(at), status: 'available' }))];
}

function advanceLineage(lineage, detail) {
  let result = clone(lineage);
  for (const phase of detail.phases) {
    const before = clone(result);
    for (const motion of phase.moves ?? []) {
      if (motion.actor !== 'stone') continue;
      const source = before.find(item => item.status === 'available' && item.kind === 'stone'
        && point(item.at) === point(motion.from));
      assert.ok(source, 'A stone motion has no physical predecessor');
      result.find(item => item.id === source.id).at = clone(motion.to);
    }
    for (const item of result) {
      if (item.status !== 'available') continue;
      if (item.kind === 'stone') {
        if (phase.after.stones.some(at => point(at) === point(item.at))) continue;
        if (phase.after.supports.some(at => point(at) === point(item.at))) item.kind = 'support';
        else item.status = 'destroyed';
      }
    }
  }
  for (const at of detail.state.stones) assert.equal(result.filter(item => item.status === 'available'
    && item.kind === 'stone' && point(item.at) === point(at)).length, 1, 'Stone identity was lost or duplicated');
  return result;
}

/** Session and pure core must agree, including undo stack and refused gestures. */
export function replayPublicOperations(core, Session, fixture, suppliedOperations, { verifyHashes = true } = {}) {
  const model = core.compileLevel(fixture.spec);
  const session = new Session([fixture.spec], 'LAB0');
  let state = core.initialState(model);
  let lineage = initialLineage(state);
  let live = [{ at: 0, state: clone(state), lineage: clone(lineage) }];
  let history = [];
  let epoch = 0;
  const events = [];
  const trace = [];
  let parentReceiptHash = sha256({ schema: 'sic-public-physical-root-v1', spec: fixture.spec });
  const roster = state.heroes.map(hero => hero.kind).sort();
  assert.deepEqual(roster, [...fixture.roster].sort(), 'The synthetic population differs from the candidate population');
  let publicBoard = session.observe();
  assert.equal(sha256(publicBoard.frame), sha256(core.renderWorld(model, state)));
  for (const [index, supplied] of suppliedOperations.entries()) {
    const operation = normalizeOperation(supplied);
    const before = sha256(publicBoard.frame);
    const suppliedBefore = supplied.before ?? supplied.publicBeforeHash ?? supplied.public_before_hash;
    if (verifyHashes && suppliedBefore) assert.equal(suppliedBefore, before, `Operation ${index + 1}: wrong public predecessor`);
    const physicalBefore = sha256(state);
    const lineageBefore = clone(lineage);
    let detail = null;
    let invalidatedOperations = [];
    if (operation.method === 'reset') {
      invalidatedOperations = live.slice(1).map(row => row.at);
      state = core.initialState(model);
      lineage = initialLineage(state);
      live = [{ at: index + 1, state: clone(state), lineage: clone(lineage) }];
      history = [];
      epoch++;
      publicBoard = session.reset();
    } else if (operation.method === 'undo') {
      const previous = history.pop();
      if (previous) {
        invalidatedOperations = live.slice(previous.liveLength).map(row => row.at);
        state = previous.state;
        lineage = previous.lineage;
        live.length = previous.liveLength;
      }
      publicBoard = session.undo();
    } else {
      detail = core.stepDetailed(model, state, operation.id, operation.data);
      const changed = JSON.stringify(detail.state) !== JSON.stringify(state);
      if (changed && !detail.blockedMirrorIndices?.length) history.push({ state: clone(state),
        lineage: clone(lineage), liveLength: live.length });
      lineage = advanceLineage(lineage, detail);
      state = detail.state;
      if (changed) live.push({ at: index + 1, state: clone(state), lineage: clone(lineage) });
      publicBoard = session.action(operation.id, operation.data);
    }
    assert.deepEqual(state.heroes.map(hero => hero.kind).sort(), roster, 'Population changed during the trajectory');
    assert.equal(sha256(publicBoard.frame), sha256(core.renderWorld(model, state)), `Operation ${index + 1}: session/core divergence`);
    assert.equal(publicBoard.state === 'WIN', state.complete, 'Native terminal differs from physical completion');
    const after = sha256(publicBoard.frame);
    const suppliedAfter = supplied.after ?? supplied.publicAfterHash ?? supplied.public_after_hash;
    if (verifyHashes && suppliedAfter) assert.equal(suppliedAfter, after, `Operation ${index + 1}: wrong public return`);
    const event = {
      index: index + 1, epoch, operation, before, after, physicalBefore, physicalAfter: sha256(state),
      nativeState: publicBoard.state, phases: detail?.phases.map(phase => phase.kind) ?? [],
      publicChanged: before !== after, invalidatedOperations, lineageBefore, lineageAfter: clone(lineage),
      projection: projection(core, model, state), parentReceiptHash,
    };
    parentReceiptHash = sha256(event);
    events.push({ ...event, receiptHash: parentReceiptHash });
    trace.push({ at: index + 1, state: clone(state), lineage: clone(lineage), operation,
      before, after, invalidatedOperations, detail });
  }
  return {
    nativeWon: publicBoard.state === 'WIN', nativeTerminal: publicBoard.state, operationCount: suppliedOperations.length,
    roster, trace, events, effectiveOperations: live.slice(1).map(row => row.at),
    effectiveStates: live.map(row => projection(core, model, row.state)), liveTrajectory: live,
    finalState: state, resourceLineage: lineage, chainHead: parentReceiptHash,
  };
}

/** Archives are signatures, not full level specifications or official certificates. */
export function matchStaticCandidate(candidate, replay, id) {
  const [initial, ...steps] = candidate.checkpoints;
  const sameRoster = JSON.stringify([...replay.roster].sort()) === JSON.stringify([...initial.observedRoles].sort());
  const runs = replay.nativeWon && sameRoster ? [indexHistory({ id, states: replay.effectiveStates })] : [];
  return {
    winningTrajectoryRequired: true,
    adjacent: steps.slice(1).map((step, index) => adjacentWitness(steps[index], step, runs)),
    complete: completeWitness(initial, steps, runs),
    officialTransferAttested: false,
    reason: 'The static inventory leaves exhaustive requirements open; no official level was executed.',
  };
}

export function validateNativeEnvelope(manifest, fixture, receipt, replay, manifestHash) {
  const reasons = [];
  const require = (condition, reason) => { if (!condition) reasons.push(reason); };
  require(receipt.schema === 'sic-public-native-receipt-v1', 'receipt_schema');
  require(receipt.fixture === fixture.id, 'fixture_identity');
  require(receipt.manifestHash === manifestHash, 'manifest_identity');
  require(receipt.worldHash === sha256(fixture.spec), 'world_identity');
  require(receipt.kernel === fixture.kernel && receipt.kernelHash === fixture.ruleKernel.sha256, 'kernel_identity');
  require(JSON.stringify(receipt.roster) === JSON.stringify([...fixture.roster].sort()), 'population_identity');
  require(JSON.stringify(receipt.budget) === JSON.stringify(manifest.budget), 'budget_identity');
  require(Object.values(manifest.engines).includes(receipt.engine), 'engine_identity');
  if (manifest.comparison.sourceTrees) require(receipt.engineSourceTree === manifest.comparison.sourceTrees[receipt.engine], 'engine_tree');
  const provenance = receipt.provenance;
  require(provenance?.verified === true && provenance.before?.verified === true
    && provenance.after?.verified === true, 'exact_executable_provenance');
  require(provenance?.manifest?.engine === receipt.engine
    && provenance?.loaded?.exactEngine === receipt.engine, 'loaded_engine_identity');
  require(provenance?.manifest?.engineSourceTree === receipt.engineSourceTree, 'loaded_source_tree');
  if (manifest.comparison.engineTrees) require(provenance?.manifest?.engineTree === manifest.comparison.engineTrees[receipt.engine], 'loaded_commit_tree');
  if (provenance?.manifest) {
    const { manifestHash: expected, ...body } = provenance.manifest;
    require(sha256(body) === expected && receipt.executableManifestHash === expected, 'executable_manifest_integrity');
    require(provenance.before?.manifestHash === expected && provenance.after?.manifestHash === expected
      && provenance.loaded?.executableManifestHash === expected, 'provenance_snapshot_binding');
    const loaded = Object.entries(provenance.loaded?.files ?? {});
    require(loaded.length > 0 && loaded.length === provenance.loaded?.loadedFileCount, 'loaded_inventory');
    for (const [path, entry] of loaded) {
      const expectedFile = provenance.manifest.files?.[path];
      require(expectedFile && entry.sha256 === expectedFile.sha256 && entry.gitBlob === expectedFile.gitBlob
        && entry.bytes === expectedFile.bytes, 'loaded_bytes:' + path);
    }
  }
  require(receipt.activeClock?.kind === 'continuous_parent_monotonic'
    && receipt.activeClock.firstObservationSentAfterReady === true, 'common_active_clock');
  require(receipt.operationCount === receipt.operations.length && receipt.operationCount === replay.operationCount, 'operation_accounting');
  require(receipt.operationCount <= manifest.budget.actions, 'operation_budget');
  const withinActiveBudget = Number.isFinite(receipt.activeMs) && receipt.activeMs >= 0 && receipt.activeMs <= manifest.budget.activeTimeMs;
  // An external watchdog may wake a few milliseconds beyond its deadline. It
  // remains a measured timeout, never a successful execution within the cap.
  require(withinActiveBudget || receipt.stopReason === 'active_time_budget'
    && Number.isFinite(receipt.activeMs) && receipt.activeMs >= manifest.budget.activeTimeMs && !receipt.terminalAcknowledged,
  'cumulative_active_budget');
  require(Boolean(receipt.nativeWon) === replay.nativeWon, 'native_terminal_reproduced');
  require(receipt.executed === true, 'worker_started');
  require(receipt.confinement?.nodePermissions === true && ['experimentsReadable', 'manifestReadable', 'generatorReadable',
    'filesystemWritable', 'childProcessAllowed', 'workerThreadsAllowed'].every(key => receipt.confinement?.[key] === false), 'agent_input_isolation');
  require(receipt.initialPublicHash === (replay.events[0]?.before ?? sha256(null)) || receipt.operations.length === 0, 'initial_public_observation');
  require(receipt.finalPublicHash === replay.events.at(-1)?.after || receipt.operations.length === 0, 'final_public_observation');
  let parent = sha256({ episodeId: receipt.episodeId, worldHash: receipt.worldHash, engine: receipt.engine,
    budget: receipt.budget, initialPublicHash: receipt.initialPublicHash, manifestHash: receipt.manifestHash });
  let lastTime = 0;
  const tickets = new Set();
  for (const [index, operation] of receipt.operations.entries()) {
    require(operation.index === index + 1 && operation.cost === 1, `ordinal_and_cost_at_${index + 1}`);
    require(operation.episodeId === receipt.episodeId && operation.worldHash === receipt.worldHash
      && operation.engine === receipt.engine, `operation_identity_at_${index + 1}`);
    require(operation.parentReceiptHash === parent, `causal_parent_at_${index + 1}`);
    const { receiptHash, ...payload } = operation;
    require(receiptHash === sha256(payload), `receipt_hash_at_${index + 1}`);
    parent = receiptHash;
    const time = operation.activeMs ?? operation.cumulativeActiveMs;
    require(Number.isFinite(time) && time >= lastTime && time <= manifest.budget.activeTimeMs, `clock_at_${index + 1}`);
    lastTime = time;
    const normalized = normalizeOperation(operation);
    if (!normalized.method) {
      const ticket = operation.authority?.ticket;
      require(operation.authority?.plan?.kind === 'sic_native_plan' && typeof ticket?.id === 'string'
        && !tickets.has(ticket.id), `native_authority_at_${index + 1}`);
      tickets.add(ticket?.id);
      require(ticket?.frameHash === operation.before.slice(0, 16) && ticket?.actionRef === 'ACTION' + normalized.id
        && JSON.stringify(ticket?.data) === JSON.stringify(normalized.data ?? {}), `ticket_observation_and_action_at_${index + 1}`);
      require(receipt.computations?.some(computation => computation.cumulativeActiveMs <= time
        && computation.result?.ticket?.id === ticket?.id
        && JSON.stringify(computation.result.ticket) === JSON.stringify(ticket)), `native_computation_at_${index + 1}`);
    } else {
      require(operation.authority?.ticket === null, `recovery_has_no_action_ticket_at_${index + 1}`);
    }
  }
  require(receipt.finalReceiptHash === parent, 'final_receipt_chain');
  require(receipt.activeMs >= lastTime, 'total_clock_contains_operations');
  require(!replay.nativeWon || receipt.terminalAcknowledged === true, 'terminal_reconciliation');
  if (receipt.terminalAcknowledged) require(receipt.computations?.some(computation => computation.type === 'advance'
    && computation.result?.snapshot?.levelsCompleted === 1
    && computation.requestEvidence?.observationState === 'WIN'
    && computation.requestEvidence?.observationFrameHash === receipt.finalPublicHash), 'terminal_advance_evidence');
  return { valid: reasons.length === 0, reasons, withinActiveBudget,
    evidenceScope: 'Host receipts from a trusted pinned worker, with replayed physics; hashes are integrity checks, not an external execution signature.',
    nativeWinInBudget: reasons.length === 0 && replay.nativeWon && withinActiveBudget && receipt.terminalAcknowledged === true };
}

/** A known ceiling is a bounded non-win; an incident is never a comparison loss. */
export function classifyNativeOutcome(receipt, envelope) {
  const result = (kind, qualified, reason, censored = false) => ({ kind, qualified, reason,
    nativeStopReason: receipt.stopReason ?? null, scientificCensoring: censored,
    impossibilityEstablished: false });
  if (!envelope.valid) return result('unqualified', false, 'invalid_receipt');
  if (envelope.nativeWinInBudget) return result('win', true, 'native_win_within_budget');
  if (receipt.stopReason === 'active_time_budget' && receipt.activeMs >= receipt.budget.activeTimeMs)
    return result('non_win', true, 'active_time_ceiling', true);
  const nativeCeilings = ['session_action_budget', 'level_action_budget', 'level_active_time_budget'];
  if (nativeCeilings.includes(receipt.stopReason)) return result('non_win', true, 'native_budget_ceiling', true);
  if (receipt.operationCount === receipt.budget.actions && receipt.process?.exitCode === 0
    && !receipt.error && !['error', null].includes(receipt.nativeStatus))
    return result('non_win', true, 'operation_ceiling', true);
  if (receipt.finalState === 'GAME_OVER' && receipt.process?.exitCode === 0 && !receipt.error)
    return result('non_win', true, 'native_game_over');
  const nativeStops = receipt.computations?.filter(row => row.result?.kind === 'stopped') ?? [];
  if (receipt.process?.exitCode === 0 && !receipt.error && typeof receipt.stopReason === 'string'
    && nativeStops.some(row => row.result.reason === receipt.stopReason)
    && !['error', 'not_initialized'].includes(receipt.stopReason))
    return result('non_win', true, 'documented_native_abstention');
  return result('unqualified', false, 'unknown_stop_or_execution_incident');
}

export function firstCommandDivergence(first, second) {
  for (let i = 0; i < Math.max(first.length, second.length); i++) {
    const a = first[i] ? normalizeOperation(first[i]) : null;
    const b = second[i] ? normalizeOperation(second[i]) : null;
    if (JSON.stringify(a) !== JSON.stringify(b)) return { operation: i + 1, previous: a, reference: b,
      publicBeforePrevious: first[i]?.before ?? null, publicBeforeReference: second[i]?.before ?? null,
      samePublicPredecessor: Boolean(first[i]?.before && first[i].before === second[i]?.before) };
  }
  return null;
}
