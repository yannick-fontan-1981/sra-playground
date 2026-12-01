/**
 * Authored F3 laboratories. This module imports no game or level data.
 * Witness programs belong to the evaluator and must never be sent to SIC.
 * A descriptor is not a physical certificate: qualify it with an authorized
 * rule kernel before reporting its solvability or any effect as executed.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const direction = id => ({ id });
const select = role => ({ select: role });
const repeat = (id, count) => Array.from({ length: count }, () => direction(id));
const point = (x, y) => ({ x, y });

function canvas() {
  const cells = Array.from({ length: 20 }, () => Array(20).fill('#'));
  return {
    cells,
    lane(y, from, to) { for (let x = from; x <= to; x++) cells[y][x] = '.'; },
    at(x, y, glyph) { cells[y][x] = glyph; },
    rows() { return cells.map(row => row.join('')); },
  };
}

function sideLanes(board, roles) {
  roles.forEach((role, index) => {
    const y = 8 + index * 3;
    board.lane(y, 2, 3);
    board.at(2, y, role);
    board.at(3, y, 'g');
  });
}

function fixture(id, contrastId, side, kernel, spec, content) {
  return {
    id, contrastId, side, kernel,
    qualification: 'non exécuté',
    causalChange: content.causalChange,
    visualChange: 'identity',
    authored: true,
    worldSource: 'constructed_from_rule_kernel_only',
    spec: { id, title: 'F3: fonctions et retours publics', facing: 'E', ...spec },
    ...content,
  };
}

function cargoAlignment(side) {
  const board = canvas();
  const rayX = side ? 5 : 4;
  board.lane(2, 2, 5);
  board.lane(4, 2, 10);
  board.at(2, 3, '.');
  board.at(rayX, 3, '.');
  board.at(2, 2, 'W');
  board.at(3, 2, 'o');
  board.at(rayX, 4, 'Z');
  board.at(7, 4, '~');
  board.at(9, 4, 'g');
  board.at(10, 4, 'g');
  sideLanes(board, ['T', 'B']);
  const probe = [select('warrior'), direction(4), select('wizard'), direction(1)];
  const prepare = side
    ? [...probe, direction(2), select('warrior'), direction(4), select('wizard'), direction(1)]
    : probe;
  // The charge is first pushed along the upper row, then swapped into the
  // lower row, then pushed into water and consumed as support. The wizard
  // cannot use the old charge position as the next swap target after sinking.
  const finish = [
    select('warrior'), ...repeat(3, side ? 2 : 1), direction(2), direction(2),
    ...repeat(4, 8),
    select('wizard'), direction(2), direction(2), direction(4),
    select('warrior'), ...repeat(4, 9 - rayX),
    select('thief'), direction(4), select('bard'), direction(4),
  ];
  return fixture('f3-cargo-ray-' + side, 'cargo-ray-alignment', side, 25, { rows: board.rows() }, {
    causalChange: side ? 'ray_origin_shifted_one_cell_before_the_probe' : 'ray_aligned_after_one_push',
    scope: ['load_displacement', 'load_exchange', 'load_conversion_to_support', 'load_consumed_by_conversion', 'ray_context'],
    prediction: {
      beforeTrial: 'After the first push, a north command from the wizard exchanges with the charge only when their columns coincide.',
      alternatives: ['directional_exchange_with_a_visible_aligned_charge', 'ordinary_walk_when_no_target_is_on_the_ray'],
      retainedAcquis: ['The warrior moved the charge one cell.', 'A confirmed exchange remains conditional on the current ray and target.'],
    },
    discriminatingProbe: {
      commands: probe,
      publicReturn: side ? 'wizard advances one cell; charge remains in the upper corridor' : 'wizard and charge exchange their positions',
      expectedPhysical: side ? { finalPhase: 'walk', chargeAt: point(4, 2) } : { finalPhase: 'swap', chargeAt: point(4, 4) },
    },
    expectedNextAction: side
      ? { commands: [direction(2)], rationale: 'Restore the wizard stance, align the charge with a second warrior push, and repeat the exchange test.' }
      : { commands: [select('warrior')], rationale: 'Use the charge now delivered to the lower corridor; do not repeat the exchange.' },
    physicalWitness: { commands: [...prepare, ...finish], expectedEffects: ['push', 'swap', 'create_support', 'use_support'], expectedComplete: true },
    negativeWitness: {
      commands: [select('wizard'), direction(1)],
      expected: 'No exchange before the charge is aligned with the ray.',
      forbiddenEffect: 'swap',
    },
    necessityClaim: 'unqualified_until_counterfactual_search',
  });
}

function goalAndControl(side) {
  const board = canvas();
  board.lane(2, 2, 3);
  board.at(2, 2, 'W');
  board.at(3, 2, 'g');
  board.lane(5, 2, 6);
  board.at(2, 5, 'T');
  board.at(6, 5, 'g');
  sideLanes(board, ['Z', 'B']);
  const occupy = [select('warrior'), direction(4)];
  const pass = [select('thief'), ...repeat(4, 4)];
  const others = [select('wizard'), direction(4), select('bard'), direction(4)];
  const commands = side ? [...pass, ...occupy, ...others] : [...occupy, ...pass, ...others];
  return fixture('f3-goal-control-' + side, 'goal-and-control-polarity', side, 25, {
    rows: board.rows(),
    circuits: [{ id: 'shared', color: 10, buttons: [point(3, 2)] }],
    gates: [{ at: point(4, 5), circuit: 'shared', closedWhen: side ? 'pressed' : 'released', direction: 'W' }],
  }, {
    causalChange: side ? 'occupying_goal_closes_access' : 'occupying_goal_opens_access',
    scope: ['superposed_goal_and_control', 'conditional_effect_polarity', 'revision_after_public_return'],
    prediction: {
      beforeTrial: 'The destination and pressure-control at the same cell retain distinct roles. Occupying it may open or close the partner access.',
      alternatives: ['the occupied goal supplies the access condition', 'the occupied goal removes the access condition'],
      retainedAcquis: ['The cell remains a terminal destination in both worlds.', 'Only the access polarity is revised after the gate return.'],
    },
    discriminatingProbe: {
      commands: occupy,
      publicReturn: side ? 'the goal is occupied and the gate closes' : 'the goal is occupied and the gate opens',
      expectedPhysical: { gateClosed: [Boolean(side)] },
    },
    expectedNextAction: side
      ? { commands: [direction(3)], rationale: 'Release the overlapping control temporarily; send the partner through before completing this destination.' }
      : { commands: [select('thief')], rationale: 'Keep the destination occupied as an access condition and send the partner through.' },
    physicalWitness: { commands, expectedEffects: ['gate_change'], expectedComplete: true },
    negativeWitness: {
      commands: side ? [...occupy, ...pass] : pass,
      expected: 'The partner is stopped before the required closed gate.',
      expectedComplete: false,
      expectedGateClosed: [true],
    },
    necessityClaim: 'unqualified_until_counterfactual_search',
  });
}

function actorChain(side) {
  const board = canvas();
  board.lane(2, 1, 9);
  board.lane(3, 1, 2);
  board.at(2, 2, side ? 'M' : 'W');
  board.at(2, 3, side ? 'W' : 'M');
  board.at(3, 2, 'o');
  board.at(4, 2, 'o');
  board.at(5, 2, '~');
  board.at(6, 2, '~');
  board.at(8, 2, 'g');
  board.at(9, 2, 'g');
  // The authorized kernel 23 has Merchant, Warrior, Wizard and Bard.
  // These remote peers do not change the Merchant/Warrior contact contrast.
  sideLanes(board, ['B', 'Z']);
  const contactRole = side ? 'merchant' : 'warrior';
  const probe = [select(contactRole), direction(4)];
  const main = side
    ? [...probe, select('warrior'), direction(3), direction(1), ...repeat(4, 7)]
    : [select('warrior'), ...repeat(4, 7), select('merchant'), direction(1), ...repeat(4, 6)];
  return fixture('f3-actor-chain-' + side, 'actor-dependent-chain', side, 23, { rows: board.rows() }, {
    causalChange: side ? 'single_push_actor_at_the_chain' : 'chain_push_actor_at_the_chain',
    scope: ['actor_context', 'contradictory_real_reaction', 'load_conversion_to_support', 'load_consumed_by_conversion'],
    prediction: {
      beforeTrial: 'A learned unit push does not imply that every actor can displace a chain. The contact command must be checked for the current actor.',
      alternatives: ['the current actor pushes the complete load chain', 'the current actor refuses a multi-load push'],
      retainedAcquis: ['The load is movable.', 'The capability confirmed for the warrior remains applicable to that actor after a merchant refusal.'],
    },
    discriminatingProbe: {
      commands: probe,
      publicReturn: side ? 'actor and loads stay at their cells with a refusal return' : 'actor and both loads move; the front load becomes support in water',
      expectedPhysical: side ? { failed: true, forbiddenPhase: 'push' } : { finalPhase: 'push', supportCount: 1 },
    },
    expectedNextAction: side
      ? { commands: [select('warrior')], rationale: 'Transfer the attempt to the actor whose chain effect is compatible; retain the merchant unit-push hypothesis.' }
      : { commands: [direction(4)], rationale: 'Continue the current compatible transport and recalculate which load remains after immersion.' },
    physicalWitness: { commands: [...main, select('bard'), direction(4), select('wizard'), direction(4)],
      expectedEffects: ['push', 'create_support', 'use_support'], expectedComplete: true },
    negativeWitness: {
      commands: side ? [select('merchant'), direction(4)]
        : [select('warrior'), direction(3), select('merchant'), direction(1), direction(4)],
      expected: 'At the same contact stance, the merchant refuses the multi-load chain.',
      expectedComplete: false,
      expectedLastFailed: true,
      forbiddenEffect: 'push',
    },
    necessityClaim: 'unqualified_until_counterfactual_search',
  });
}

function transform(fixture, seed, visual) {
  assert.ok(Number.isInteger(seed) && seed >= 0, 'seed must be a nonnegative integer');
  assert.ok(['identity', 'mirror-x'].includes(visual));
  const result = structuredClone(fixture);
  const dx = seed % 3, dy = Math.floor(seed / 3) % 3;
  const mirrored = visual === 'mirror-x';
  const at = p => ({ ...p, x: mirrored ? 19 - p.x - dx : p.x + dx, y: p.y + dy });
  const cells = Array.from({ length: 20 }, () => Array(20).fill('#'));
  const glyphs = { '1': '4', '4': '1', '2': '3', '3': '2' };
  for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) {
    const glyph = result.spec.rows[y][x];
    if (glyph === '#') continue;
    const p = at({ x, y });
    assert.ok(p.x >= 0 && p.x < 20 && p.y >= 0 && p.y < 20);
    cells[p.y][p.x] = mirrored ? glyphs[glyph] ?? glyph : glyph;
  }
  result.spec.rows = cells.map(row => row.join(''));
  result.spec.facing = mirrored ? 'W' : 'E';
  for (const circuit of result.spec.circuits ?? []) circuit.buttons = circuit.buttons.map(at);
  for (const gate of result.spec.gates ?? []) {
    gate.at = at(gate.at);
    if (mirrored) gate.direction = { E: 'W', W: 'E' }[gate.direction] ?? gate.direction;
  }
  function walk(value) {
    if (Array.isArray(value)) return value.map(walk);
    if (!value || typeof value !== 'object') return value;
    if ('x' in value && 'y' in value) return at(value);
    const out = Object.fromEntries(Object.entries(value).map(([k, v]) => [k, walk(v)]));
    if (mirrored && (out.id === 3 || out.id === 4)) out.id = 7 - out.id;
    return out;
  }
  for (const key of ['discriminatingProbe', 'expectedNextAction', 'physicalWitness', 'negativeWitness']) result[key] = walk(result[key]);
  result.seed = seed;
  result.visualChange = visual + (dx || dy ? '+translation(' + dx + ',' + dy + ')' : '');
  result.baseId = result.id;
  result.id += '-s' + seed + '-' + visual;
  result.spec.id = result.id;
  result.specHash = hash(result.spec);
  return result;
}

export function generateF3PhysicalFixtures({ seed = 0, visual = 'identity' } = {}) {
  return [cargoAlignment, goalAndControl, actorChain]
    .flatMap(factory => [0, 1].map(side => transform(factory(side), seed, visual)));
}

/** Evaluator-only replay. Receives an already-authorized kernel explicitly. */
export function qualifyF3PhysicalFixture(core, fixture) {
  assert.ok(core && typeof core.compileLevel === 'function' && typeof core.stepDetailed === 'function');
  const model = core.compileLevel(fixture.spec);
  function replay(commands) {
    let state = core.initialState(model);
    const events = [], effects = new Set(), issued = [];
    for (const instruction of commands) {
      let command = instruction;
      if (instruction.select) {
        const hero = state.heroes.find(hero => hero.kind === instruction.select);
        assert.ok(hero, 'Missing role in the authorized kernel: ' + instruction.select);
        const pixel = core.cellToPixel(hero.at);
        command = { id: 6, data: { x: pixel.x + 1, y: pixel.y + 1 } };
      }
      const before = state;
      const detail = core.stepDetailed(model, state, command.id, command.data);
      state = detail.state;
      for (const phase of detail.phases) effects.add(phase.kind);
      if (state.supports.length > before.supports.length) effects.add('create_support');
      if (state.heroes.some(hero => {
        const previous = before.heroes.find(item => item.kind === hero.kind);
        return (previous.at.x !== hero.at.x || previous.at.y !== hero.at.y)
          && [...before.supports, ...state.supports].some(p => p.x === hero.at.x && p.y === hero.at.y);
      })) effects.add('use_support');
      if (JSON.stringify(before.gateClosed) !== JSON.stringify(state.gateClosed)) effects.add('gate_change');
      issued.push(command);
      events.push({ operation: issued.length, command,
        before: hash(core.renderWorld(model, before)), after: hash(core.renderWorld(model, state)),
        phases: detail.phases.map(phase => phase.kind),
        failed: Boolean(state.failed), dead: Boolean(state.dead), complete: Boolean(state.complete) });
      assert.ok(!state.dead, 'An authored witness killed an actor in ' + fixture.id);
    }
    return { state, issued, events, effects: [...effects].sort(), operations: issued.length };
  }
  const positive = replay(fixture.physicalWitness.commands);
  assert.equal(positive.state.complete, fixture.physicalWitness.expectedComplete, fixture.id + ': physical witness completion');
  assert.ok(positive.operations <= 96, fixture.id + ': witness exceeds the agreed operations budget');
  for (const effect of fixture.physicalWitness.expectedEffects) assert.ok(positive.effects.includes(effect), fixture.id + ': missing ' + effect);
  const probe = replay(fixture.discriminatingProbe.commands);
  const expected = fixture.discriminatingProbe.expectedPhysical;
  if (expected.finalPhase) assert.ok(probe.events.at(-1).phases.includes(expected.finalPhase), fixture.id + ': probe phase');
  if (expected.forbiddenPhase) assert.ok(!probe.events.at(-1).phases.includes(expected.forbiddenPhase), fixture.id + ': forbidden probe phase');
  if (expected.failed !== undefined) assert.equal(Boolean(probe.state.failed), expected.failed);
  if (expected.gateClosed) assert.deepEqual(probe.state.gateClosed, expected.gateClosed);
  if (expected.supportCount !== undefined) assert.equal(probe.state.supports.length, expected.supportCount);
  if (expected.chargeAt) assert.ok(probe.state.stones.some(p => p.x === expected.chargeAt.x && p.y === expected.chargeAt.y));
  const negative = replay(fixture.negativeWitness.commands);
  if (fixture.negativeWitness.expectedComplete !== undefined) assert.equal(negative.state.complete, fixture.negativeWitness.expectedComplete);
  if (fixture.negativeWitness.expectedLastFailed !== undefined) assert.equal(Boolean(negative.state.failed), fixture.negativeWitness.expectedLastFailed);
  if (fixture.negativeWitness.forbiddenEffect) assert.ok(!negative.effects.includes(fixture.negativeWitness.forbiddenEffect));
  if (fixture.negativeWitness.expectedGateClosed) assert.deepEqual(negative.state.gateClosed, fixture.negativeWitness.expectedGateClosed);
  const next = replay([...fixture.discriminatingProbe.commands, ...fixture.expectedNextAction.commands]);
  return {
    id: fixture.id, specHash: fixture.specHash, status: 'executed', source: 'authored_physical_witness_not_SIC',
    positive: { complete: positive.state.complete, operations: positive.operations, commands: positive.issued, effects: positive.effects, events: positive.events },
    probe: { operations: probe.operations, commands: probe.issued, events: probe.events },
    negative: { complete: negative.state.complete, operations: negative.operations, commands: negative.issued, effects: negative.effects, events: negative.events },
    expectedNextAction: { commands: next.issued.slice(probe.operations), events: next.events.slice(probe.operations),
      source: 'authored_expectation_not_a_SIC_decision' },
    necessity: 'non exécuté',
  };
}
