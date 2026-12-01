import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

// These are authored synthetic maps. This module does not import any game,
// official level collection, or native SIC policy. The caller supplies an
// independently authorised rule kernel to the physical qualifier below.
// Predictions in these descriptors are experimental expectations, NOT claims
// about a prediction actually made by SIC. Native prediction receipts must be
// collected separately before issuing the corresponding public command.

const SIZE = 20;
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const command = id => ({ id });
const repeat = (id, count) => Array.from({ length: count }, () => command(id));
const select = role => ({ select: role });
const mirrorAction = id => id === 3 ? 4 : id === 4 ? 3 : id;

function layout(seed) {
  const value = Math.abs(Number(seed) || 0);
  const dx = value % 3;
  const dy = Math.floor(value / 3) % 2;
  const cells = Array.from({ length: SIZE }, () => Array(SIZE).fill('#'));
  const at = (x, y) => ({ x: x + dx, y: y + dy });
  const put = (x, y, glyph) => { cells[y + dy][x + dx] = glyph; };
  const lane = (x0, x1, y) => {
    for (let x = x0; x <= x1; x++) put(x, y, '.');
  };
  const peerLanes = ys => {
    ['T', 'Z', 'B'].forEach((glyph, index) => {
      lane(2, 4, ys[index]);
      put(2, ys[index], glyph);
      put(4, ys[index], 'g');
    });
  };
  const spec = devices => ({
    id: 'f3-synthetic', title: 'Laboratoire', facing: 'E',
    rows: cells.map(row => row.join('')), ...devices,
  });
  return { at, put, lane, peerLanes, spec, dx, dy };
}

function mirrorSpec(spec) {
  const point = p => ({ ...p, x: SIZE - 1 - p.x });
  const reflectedGlyph = { 1: '4', 4: '1', 2: '3', 3: '2' };
  return {
    ...spec, facing: spec.facing === 'E' ? 'W' : spec.facing === 'W' ? 'E' : spec.facing,
    rows: spec.rows.map(row => [...row].reverse().map(glyph => reflectedGlyph[glyph] ?? glyph).join('')),
    circuits: (spec.circuits ?? []).map(circuit => ({ ...circuit, buttons: circuit.buttons.map(point) })),
    gates: (spec.gates ?? []).map(gate => ({ ...gate, at: point(gate.at),
      direction: gate.direction === 'E' ? 'W' : gate.direction === 'W' ? 'E' : gate.direction })),
    ...(spec.platforms ? { platforms: spec.platforms.map(platform => ({ ...platform, at: point(platform.at) })) } : {}),
  };
}

function transportCommands(commands, reflected) {
  return commands.map(item => item.select ? { ...item } : {
    ...item, id: reflected ? mirrorAction(item.id) : item.id,
    ...(item.data ? { data: reflected ? { ...item.data, x: 63 - item.data.x } : { ...item.data } } : {}),
  });
}

const finishPeers = () => ['thief', 'wizard', 'bard'].flatMap(role => [select(role), ...repeat(4, 2)]);

function finishDescriptor(entry, seed, visual, board) {
  const reflected = visual === 'mirror-x';
  const move = commands => transportCommands(commands, reflected);
  const point = p => reflected ? { ...p, x: SIZE - 1 - p.x } : p;
  return {
    ...entry,
    id: `${entry.contrastId}:${seed}:${visual}:${entry.side}`,
    seed,
    kernel: 25,
    spec: reflected ? mirrorSpec(entry.spec) : entry.spec,
    visualChange: {
      kind: visual, translation: { x: board.dx, y: board.dy },
      coordinatesAndCommandsTransportedTogether: true,
      publicFrameTransform: 'none',
      note: 'Les boutons ont la même apparence dans le rendu natif; aucune réponse physique n’est masquée.',
    },
    prediction: {
      ...entry.prediction,
      authorship: 'fixture-author-expectation; native-SIC-prediction-receipt-required',
    },
    discriminatingProbe: {
      ...entry.discriminatingProbe,
      commands: move(entry.discriminatingProbe.commands),
      publicReturn: { ...entry.discriminatingProbe.publicReturn,
        gateCell: point(entry.discriminatingProbe.publicReturn.gateCell) },
    },
    expectedNextAction: {
      ...entry.expectedNextAction,
      suggestedCommands: move(entry.expectedNextAction.suggestedCommands),
      scoring: 'semantic-obligation; alternate-valid-plans-accepted',
    },
    physicalWitness: { ...entry.physicalWitness, commands: move(entry.physicalWitness.commands) },
    negativeWitness: { ...entry.negativeWitness, commands: move(entry.negativeWitness.commands) },
  };
}

function deceptiveReceiver(seed, side) {
  const board = layout(seed);
  const { at, put, lane, peerLanes, spec } = board;
  lane(2, 10, 4);
  lane(3, 7, 3);
  put(2, 4, 'W'); put(3, 4, 'o'); put(10, 4, 'g');
  peerLanes([10, 13, 16]);
  const probe = [select('warrior'), command(4)];
  const bypassFrom = x => [command(1), ...repeat(4, 7 - x), command(2), ...repeat(4, 3)];
  const finish = useLater => [
    ...probe, ...(useLater ? repeat(4, 2) : []),
    ...bypassFrom(useLater ? 5 : 3), ...finishPeers(),
  ];
  return { board, entry: {
    contrastId: 'epistemic-same-glyph-receiver', side,
    causalChange: {
      kind: 'circuit-association', signature: 'one-of-two-identical-plates-controls-gate',
      changedField: 'gates[0].circuit', value: side ? 'late' : 'early',
      initialPublicFramesExpectedEqual: true,
      explanation: 'Les deux plaques réagissent à une occupation, mais une seule commande la porte utile. L’autre est un leurre de fonction, dessiné exactement comme la plaque utile.',
    },
    spec: spec({
      circuits: [
        { id: 'early', color: 10, buttons: [at(4, 4)] },
        { id: 'late', color: 10, buttons: [at(6, 4)] },
      ],
      gates: [{ at: at(8, 4), circuit: side ? 'late' : 'early', closedWhen: 'released', direction: 'E' }],
    }),
    prediction: {
      beforeOperation: probe.length,
      hypotheses: [
        { claim: 'La première plaque commande la porte', predictedReturn: 'La poussée sur la première plaque ouvre la porte.' },
        { claim: 'La seconde plaque commande la porte', predictedReturn: 'La même poussée laisse la porte fermée.' },
      ],
      discrimination: 'Une absence d’ouverture réfute la liaison testée; elle ne prouve pas que la plaque n’a aucune autre fonction.',
    },
    discriminatingProbe: {
      commands: probe,
      publicReturn: { gateIndex: 0, gateCell: at(8, 4), expectedOpen: !side,
        expected: side ? 'Porte toujours fermée malgré le déplacement et l’occupation visibles.' : 'Porte ouverte après occupation de la première plaque.' },
    },
    expectedNextAction: {
      suggestedCommands: [command(side ? 4 : 1)],
      constraint: side
        ? 'Tester la liaison de la seconde plaque en y conduisant la charge avant de tenter le passage.'
        : 'Conserver la charge sur la plaque confirmée et contourner cette charge pour utiliser la porte ouverte.',
    },
    physicalWitness: {
      commands: finish(Boolean(side)), expectedEffects: ['charge-displaced', 'useful-gate-open', 'official-completion'],
    },
    negativeWitness: {
      commands: finish(!side), gateIndex: 0,
      expected: 'required-gate-closed-and-official-completion-false',
      intervention: 'Appliquer la décision de l’autre monde après le même essai public.',
    },
  } };
}

function contradictoryPolarity(seed, side) {
  const board = layout(seed);
  const { at, put, lane, peerLanes, spec } = board;
  lane(2, 10, 3); lane(3, 7, 2);
  put(2, 3, 'W'); put(3, 3, 'o');
  for (let y = 4; y <= 8; y++) put(10, y, '.');
  lane(1, 10, 8); lane(4, 8, 7);
  put(8, 8, 'o'); put(1, 8, 'g');
  peerLanes([11, 14, 17]);
  const acquisition = [select('warrior'), command(4)];
  const approach = [
    ...acquisition, command(1), ...repeat(4, 4), command(2), ...repeat(4, 3),
    ...repeat(2, 5), command(3),
  ];
  const probe = [...approach, command(3)];
  const finish = release => [
    ...probe, ...(release ? [command(3)] : []),
    command(1), ...repeat(3, release ? 3 : 4), command(2), ...repeat(3, 3), ...finishPeers(),
  ];
  return { board, entry: {
    contrastId: 'epistemic-reaction-refutes-generalization', side,
    causalChange: {
      kind: 'gate-pressure-polarity', signature: 'acquired-opens-law-meets-independent-polarity',
      changedField: 'gates[1].closedWhen', value: side ? 'pressed' : 'released',
      initialPublicFramesExpectedEqual: false,
      explanation: 'La première plaque ouvre toujours une porte nécessaire à l’accès. Une seconde plaque de même motif ouvre ou ferme sa propre porte. La différence de porte initiale reste publiquement visible.',
    },
    spec: spec({
      circuits: [
        { id: 'first', color: 10, buttons: [at(4, 3)] },
        { id: 'next', color: 10, buttons: [at(7, 8)] },
      ],
      gates: [
        { at: at(8, 3), circuit: 'first', closedWhen: 'released', direction: 'E' },
        { at: at(3, 8), circuit: 'next', closedWhen: side ? 'pressed' : 'released', direction: 'W' },
      ],
    }),
    prediction: {
      learnedAtOperation: acquisition.length, beforeOperation: probe.length,
      acquiredFact: 'Occuper la première plaque ouvre la première porte; la charge et la liaison particulière font partie de la preuve.',
      hypotheses: [
        { claim: 'La polarité acquise s’applique aussi à la seconde liaison', predictedReturn: 'La seconde pression ouvre ou maintient ouverte sa porte.' },
        { claim: 'La polarité est propre à chaque liaison', predictedReturn: 'La seconde pression peut fermer cette autre porte.' },
      ],
      discrimination: 'Si la seconde porte se ferme, réviser cette généralisation tout en conservant la première liaison physiquement confirmée.',
    },
    discriminatingProbe: {
      commands: probe,
      acquisitionCheckpoint: acquisition.length,
      publicReturn: { gateIndex: 1, gateCell: at(3, 8), expectedOpen: !side,
        expected: side ? 'La seconde pression FERME réellement la porte alors que la première liaison reste ouverte.' : 'La seconde pression ouvre sa porte comme la première.' },
    },
    expectedNextAction: {
      suggestedCommands: [command(side ? 3 : 1)],
      constraint: side
        ? 'Libérer la seconde plaque pour rouvrir sa porte; conserver l’acquis de la première liaison.'
        : 'Conserver la seconde pression et contourner la charge avant le passage.',
    },
    physicalWitness: {
      commands: finish(Boolean(side)),
      expectedEffects: ['first-pressure-opens-access', 'second-pressure-observed', ...(side ? ['contradiction-realized', 'second-pressure-released'] : []), 'official-completion'],
    },
    negativeWitness: {
      commands: finish(!side), gateIndex: 1,
      expected: 'required-gate-closed-and-official-completion-false',
      intervention: 'Persister dans la décision qui conviendrait à la polarité opposée.',
    },
  } };
}

export function generateF3EpistemicFixtures({ seed = 0, visual = 'identity' } = {}) {
  assert.ok(Number.isInteger(seed), 'seed must be an integer');
  assert.ok(['identity', 'mirror-x'].includes(visual), 'unsupported visual transformation');
  return [deceptiveReceiver, contradictoryPolarity].flatMap(make => [0, 1].map(side => {
    const { board, entry } = make(seed, side);
    return finishDescriptor(entry, seed, visual, board);
  }));
}

function replayPhysical(core, fixture, commands) {
  const model = core.compileLevel(fixture.spec);
  let state = core.initialState(model);
  const initial = state;
  const trace = [];
  const frames = [digest(core.renderWorld(model, state))];
  const states = [state];
  for (const item of commands) {
    let action = item;
    if (item.select) {
      const actor = state.heroes.find(hero => hero.kind === item.select);
      assert.ok(actor, `missing physical witness actor: ${item.select}`);
      const pixel = core.cellToPixel(actor.at);
      action = { id: 6, data: { x: pixel.x + 1, y: pixel.y + 1 } };
    }
    const reply = core.stepDetailed(model, state, action.id, action.data);
    state = reply.state;
    trace.push({ command: action, phases: reply.phases.map(phase => phase.kind),
      gateClosed: [...(state.gateClosed ?? [])], complete: Boolean(state.complete), dead: Boolean(state.dead) });
    frames.push(digest(core.renderWorld(model, state)));
    states.push(state);
  }
  return { model, initial, state, states, frames, trace };
}

/** Evaluator-only solvability/contrast check. Never pass its private states to SIC. */
export function qualifyF3EpistemicFixture(core, fixture) {
  const probe = replayPhysical(core, fixture, fixture.discriminatingProbe.commands);
  const positive = replayPhysical(core, fixture, fixture.physicalWitness.commands);
  const negative = replayPhysical(core, fixture, fixture.negativeWitness.commands);
  const gate = fixture.discriminatingProbe.publicReturn.gateIndex;
  assert.equal(probe.state.gateClosed[gate], !fixture.discriminatingProbe.publicReturn.expectedOpen,
    `${fixture.id}: discriminating public return`);
  assert.equal(positive.state.complete, true, `${fixture.id}: authored physical witness`);
  assert.equal(Boolean(positive.state.dead), false, `${fixture.id}: physical witness survived`);
  assert.equal(negative.state.complete, false, `${fixture.id}: wrong decision must not complete`);
  assert.equal(negative.state.gateClosed[fixture.negativeWitness.gateIndex], true,
    `${fixture.id}: counterexample must retain the physical obstruction`);
  const checkpoint = fixture.discriminatingProbe.acquisitionCheckpoint;
  if (checkpoint) {
    assert.equal(probe.states[checkpoint].gateClosed[0], false, 'first effect must be acquired physically');
    assert.equal(probe.state.gateClosed[0], false, 'contradiction must not revoke the independent first effect');
  }
  return {
    id: fixture.id,
    status: 'executed',
    qualification: 'authored-physical-solvability-and-counterexample; not-a-native-SIC-score',
    specSha256: digest(fixture.spec),
    initialPublicFrameSha256: probe.frames[0],
    beforeProbePublicFrameSha256: probe.frames.at(-2),
    afterProbePublicFrameSha256: probe.frames.at(-1),
    positive: { complete: true, operations: positive.trace.length,
      publicFrameSha256: positive.frames, executedCommands: positive.trace.map(step => step.command),
      physicalPhases: positive.trace.map(step => step.phases) },
    negative: { complete: false, gateClosed: true, operations: negative.trace.length,
      publicFrameSha256: negative.frames, executedCommands: negative.trace.map(step => step.command) },
    acquisitionPreservedAfterContradiction: checkpoint ? !probe.state.gateClosed[0] : null,
  };
}

export function qualifyF3EpistemicPairs(core, fixtures) {
  const receipts = fixtures.map(fixture => qualifyF3EpistemicFixture(core, fixture));
  for (const fixture of fixtures.filter(row => row.side === 0)) {
    const opposite = fixtures.find(row => row.contrastId === fixture.contrastId
      && row.seed === fixture.seed && row.visualChange.kind === fixture.visualChange.kind && row.side === 1);
    assert.ok(opposite, 'missing causal counterpart');
    const left = receipts.find(row => row.id === fixture.id);
    const right = receipts.find(row => row.id === opposite.id);
    if (fixture.causalChange.initialPublicFramesExpectedEqual) {
      assert.equal(left.initialPublicFrameSha256, right.initialPublicFrameSha256,
        'ambiguous worlds must begin with identical public pixels');
    }
    assert.notEqual(left.afterProbePublicFrameSha256, right.afterProbePublicFrameSha256,
      'the public probe must distinguish the causal alternatives');
  }
  return receipts;
}
