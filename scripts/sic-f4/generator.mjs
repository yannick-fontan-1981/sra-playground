/** F4 author-side generator. No archived map, solution, or production policy is imported. */
export const F4_GENERATOR_VERSION = 'f4-native-dependency-courses-v2';

const point = (x, y) => ({ x, y });
const move = (id, count = 1) => Array.from({ length: count }, () => ({ id }));
const select = role => ({ select: role });
const paint = (width, height, spans, marks) => {
  const rows = Array.from({ length: height }, () => Array(width).fill('#'));
  for (const [y, left, right] of spans) for (let x = left; x <= right; x++) rows[y][x] = '.';
  for (const [x, y, glyph] of marks) rows[y][x] = glyph;
  return rows.map(row => row.join(''));
};
const common = id => ({
  id, title: 'F4 — obligations liées', facing: 'E',
});

function resourceFirst(id, spare = false) {
  const sourcePlate = point(5, 3), finalPlate = point(5, 5);
  return {
    spec: {
      ...common(id),
      rows: paint(12, 9,
        [[3, 2, 7], [4, spare ? 2 : 3, 5], [4, 7, 7], [5, spare ? 2 : 3, 5], [5, 7, 7], [6, 3, 10]],
        [[3, 3, 'W'], [4, 3, 'o'], [4, 4, 'T'], [6, 3, '~'], [9, 6, 'g'], [10, 6, 'g'],
          ...(spare ? [[3, 4, 'o']] : [[3, 4, '#'], [3, 5, '#']])]),
      circuits: [
        { id: 'source', buttons: [sourcePlate], color: 10 },
        { id: 'destination', buttons: [finalPlate], color: 15 },
      ],
      gates: [
        { at: point(5, 4), circuit: 'source', closedWhen: 'released', direction: 'S' },
        { at: point(8, 6), circuit: 'destination', closedWhen: 'released', direction: 'E' },
      ],
    },
    meta: {
      order: 'resource_then_access', sourcePlate, finalPlate,
      compositionId: spare ? 'cargo_replacement_and_terminal_access' : 'prepared_access_cargo_and_terminal_access',
      accessGate: point(5, 4), terminalGate: point(8, 6), trapWater: point(6, 3),
      resources: [{ id: 'cargo', at: point(4, 3) }, ...(spare ? [{ id: 'replacement', at: point(3, 4) }] : [])],
      transmission: 'thief_pull_then_native_piston', accessConsumer: 'thief',
      required: ['access_prepared', 'access_consumed', 'cargo_transmitted', 'cargo_retained_until_win', 'two_arrivals'],
      dependencyEdges: [
        ['access_prepared', 'access_consumed'], ['access_consumed', 'cargo_transmitted'],
        ['cargo_transmitted', 'cargo_retained_until_win'], ['cargo_retained_until_win', 'two_arrivals'],
      ],
      allowedResourceIds: spare ? ['cargo', 'replacement'] : ['cargo'],
      replacementAvailable: spare,
      limits: [
        'This is an original course inspired by the archived obligations, not an isomorphic reconstruction of SS10 L7.',
        'No claim that all five archived checkpoint signatures match; the independent signature audit decides that.',
        ...(spare ? ['The replacement route is an alternative: the original access/handoff obligations are not necessary for that route.'] : []),
      ],
    },
  };
}

function accessFirst(id) {
  const sourcePlate = point(5, 3), finalPlate = point(5, 6);
  return {
    spec: {
      ...common(id),
      rows: paint(12, 9,
        [[3, 3, 5], [4, 3, 5], [5, 3, 7], [6, 3, 10], [7, 5, 7]],
        [[3, 3, 'T'], [4, 4, 'W'], [5, 5, 'o'], [5, 7, '~'], [9, 6, 'g'], [10, 6, 'g']]),
      circuits: [
        { id: 'source', buttons: [sourcePlate], color: 10 },
        { id: 'destination', buttons: [finalPlate], color: 15 },
      ],
      gates: [
        { at: point(5, 4), circuit: 'source', closedWhen: 'released', direction: 'S' },
        { at: point(8, 6), circuit: 'destination', closedWhen: 'released', direction: 'E' },
      ],
    },
    meta: {
      order: 'held_access_then_resource', sourcePlate, finalPlate,
      compositionId: 'actor_held_access_cargo_and_terminal_access',
      accessGate: point(5, 4), terminalGate: point(8, 6), trapWater: point(5, 7),
      resources: [{ id: 'cargo', at: point(5, 5) }],
      transmission: 'thief_holds_access_for_warrior_push', accessConsumer: 'warrior',
      required: ['access_prepared', 'access_consumed', 'cargo_transmitted', 'cargo_retained_until_win', 'two_arrivals'],
      dependencyEdges: [
        ['access_prepared', 'access_consumed'], ['access_consumed', 'cargo_transmitted'],
        ['cargo_transmitted', 'cargo_retained_until_win'], ['cargo_retained_until_win', 'two_arrivals'],
      ],
      allowedResourceIds: ['cargo'], replacementAvailable: false,
      limits: ['The obligation order changes: an actor holds the access before the resource is acquired.'],
    },
  };
}

const resourceFinish = () => [select('thief'), ...move(4), ...move(2), ...move(4, 5),
  select('warrior'), ...move(2, 3), ...move(4, 5)];
const resourceSolution = () => [select('warrior'), ...move(4), ...resourceFinish()];
const lateTrap = () => [select('warrior'), ...move(4, 4), ...move(2, 3), ...move(4)];
const accessFinish = () => [...move(4, 2), ...move(2), ...move(4, 3),
  select('thief'), ...move(3), ...move(2, 2), ...move(4, 3), ...move(2), ...move(4, 2)];
const accessLoad = () => [select('thief'), ...move(4, 2), select('warrior'), ...move(4), ...move(2)];

function contrast(id, impossible) {
  const spec = {
    ...common(id),
    rows: paint(9, 5, [[1, 1, 3], [1, 5, 7], [2, 1, 7], [3, 1, 3], [3, 5, 7]],
      [[1, 2, 'T'], [3, 2, 'W'], [6, 2, 'g'], ...(impossible ? [[7, 2, 'g']] : [[1, 3, 'g']])]),
    circuits: [{ id: 'hold', buttons: [point(2, 3)], color: 10 }],
    gates: [{ at: point(4, 2), circuit: 'hold', closedWhen: 'released', direction: 'E' }],
  };
  return {
    id, spec, variant: impossible ? 'incompatible_terminal_conjunction' : 'compatible_terminal_conjunction',
    roster: ['thief', 'warrior'], kind: 'compatibility_control',
    meta: {
      expectedPhysicalWin: !impossible,
      compositionId: 'held_access_and_terminal_compatibility',
      order: 'hold_cross_release', resources: [], allowedResourceIds: [],
      sourcePlate: point(2, 3), accessGate: point(4, 2), terminalGate: point(4, 2),
      accessConsumer: 'warrior',
      required: ['access_prepared', 'access_consumed', 'holder_released', 'two_arrivals'],
      dependencyEdges: [['access_prepared', 'access_consumed'], ['access_consumed', 'holder_released'], ['holder_released', 'two_arrivals']],
      authorPlan: [select('thief'), ...move(4), ...move(2), select('warrior'), ...move(4, 3), select('thief'), ...move(3)],
      localCheckpointOperations: [0, 3, 7, 9],
      localPairContract: 'same-native-hold-cross-release-deltas; terminal goal conjunction differs',
      replacementAvailable: false,
      limits: [
        'Separate native control, not an attempted signature match for SS10 L7.',
        'The same two local pairs must be observed in both worlds; only native terminal victory is admissible.',
      ],
    },
  };
}

export function generateF4Cases() {
  const make = (id, variant, world, authorPlan, extra = {}) => ({
    id, variant, roster: ['thief', 'warrior'], kind: 'dependency_course', spec: world.spec,
    meta: { ...world.meta, expectedPhysicalWin: true, authorPlan, ...extra },
  });
  const first = 'f4-resource-first-public-refusal';
  const undo = 'f4-resource-first-trap-undo';
  const reset = 'f4-resource-first-trap-reset';
  const replacement = 'f4-resource-first-replacement-detour';
  const held = 'f4-access-first-release-reopen';
  const heldUndo = 'f4-access-first-trap-undo';
  return [
    make(first, 'resource_before_access_early_refusal', resourceFirst(first),
      [select('thief'), ...move(4), ...resourceSolution()], { recovery: 'public_replanning', refutation: 'before_access' }),
    make(undo, 'irreversible_consumption_then_undo', resourceFirst(undo),
      [select('warrior'), ...move(4), { mark: 'loaded' }, ...move(4), ...move(3), select('thief'), ...move(4), { undoTo: 'loaded' }, ...resourceFinish()],
      { recovery: 'undo', refutation: 'access_after_consumption' }),
    make(reset, 'irreversible_consumption_then_reset', resourceFirst(reset),
      [...lateTrap(), { method: 'reset' }, ...resourceSolution()], { recovery: 'reset', refutation: 'terminal_gate_after_shortcut' }),
    make(replacement, 'replacement_changes_compatibility', resourceFirst(replacement, true),
      [...lateTrap(), select('thief'), ...move(2), ...move(3), ...move(2), select('warrior'),
        ...move(3, 3), ...move(1, 2), ...move(3, 2), ...move(2), ...move(4, 2),
        ...move(2), ...move(4, 6), select('thief'), ...move(4, 6)],
      { recovery: 'native_detour_with_replacement', refutation: 'terminal_gate_after_shortcut',
        required: ['cargo_consumed_publicly', 'replacement_acquired', 'cargo_transmitted', 'cargo_retained_until_win', 'two_arrivals'] }),
    make(held, 'access_before_resource_release_and_reopen', accessFirst(held),
      [select('thief'), ...move(4, 2), ...move(3), select('warrior'), ...move(4),
        select('thief'), ...move(4), select('warrior'), ...move(4), ...move(2), ...accessFinish()],
      { recovery: 'reopen_by_returning_to_plate', refutation: 'premature_release' }),
    make(heldUndo, 'access_before_resource_consumption_undo', accessFirst(heldUndo),
      [...accessLoad(), { mark: 'received' }, ...move(2), ...move(4, 3), { undoTo: 'received' }, ...accessFinish()],
      { recovery: 'undo', refutation: 'terminal_gate_after_consumption' }),
    contrast('f4-local-pairs-compatible', false),
    contrast('f4-local-pairs-incompatible', true),
  ];
}

export const F4_SOURCE_REFERENCE = Object.freeze({
  revision: '657157bb5349f34ae63247e64c3a6e03c6d838be',
  candidate: 'SS10/L7', roster: ['thief', 'warrior'],
  staticRegistry: 'docs/diagnostics/sic-plan-arbitration/cycle-51-frontiere-transfert.json',
  historicalLocalWitnesses: [
    { pair: 2, id: 'e130b48d/combined-shared-door-distinct', states: [0, 25, 28] },
    { pair: 3, id: 'e130b48d/combined-shared-door-same', states: [13, 29, 36] },
  ],
  officialLevelsExecuted: 0,
});
