/** Deterministic corpus of causal programs compiled into worlds using the roster physics. */
import { buildLevel, extendedModes, incoming, outputModes, wirings } from './sic-compositional-level-grid.mjs';

const point = (x, y) => ({ x, y });
const circuit = (id, ...buttons) => ({ id, buttons, color: 10 });

// Short programs with different physical dependencies, useful alongside the
// larger networks. Required transitions are independently checked by search.
export function* exchangePrograms() {
  for (const partner of ['W', 'M', 'T']) {
    yield {
      family: 'exchange_supplies_crossing',
      required: ['swap', 'create_support'],
      spec: {
        id: 'exchange-supply-' + partner, title: 'Transférer la ressource avant le passage',
        rows: ['############', '#' + partner + '.Z.~o..gg#', '##...#######', '############'],
      },
    };
  }
  for (const distance of [3, 4, 5]) {
    const width = distance + 7;
    const wall = '#'.repeat(width);
    yield {
      family: 'exchange_relocates_threat',
      required: ['swap', 'combat'],
      spec: {
        id: 'exchange-threat-' + distance, title: 'Déplacer une menace pour neutraliser le passage',
        rows: [wall, '##m' + '#'.repeat(width - 3),
          '#.Z' + '.'.repeat(distance - 1) + 'm.gg#', '#W' + '#'.repeat(width - 2), wall],
      },
    };
  }
  for (const partner of ['M', 'T', 'Z']) {
    yield {
      family: 'two_conditions_control_lease',
      required: ['create_support', 'platform_change'],
      spec: {
        id: 'two-conditions-' + partner, title: 'Maintenir deux causes pour franchir un passage',
        rows: ['#############', '#Wo.~.~..gg##', '#.###########', '#.o..########',
          '#' + partner + 'o##########', '#############'],
        circuits: [circuit('lease', point(4, 3), point(2, 4))],
        platforms: [{ at: point(6, 1), circuit: 'lease', activeWhen: 'pressed' }],
      },
    };
  }
}

const population = value => {
  let count = 0;
  while (value) { value &= value - 1; count++; }
  return count;
};

export function* networkGraphs(outlets) {
  for (const columns of wirings(outlets)) {
    // wirings enumerates nondecreasing sets of interchangeable control banks.
    // Collapse banks that would have exactly the same causal role.
    if (new Set(columns).size !== columns.length) continue;
    const needs = Array.from({ length: outlets }, (_, port) => incoming(columns, port));
    if (new Set(needs).size !== needs.length || needs.filter(mask => population(mask) >= 2).length < 2) continue;
    const covers = needs.reduce((n, a, i) => n + needs.slice(i + 1).filter(b => a & b).length, 0);
    if (covers < outlets - 1) continue;
    const forks = columns.filter(mask => population(mask) > 1).length;
    if (forks < 2) continue;
    const shape = needs.some((a, i) => needs.some((b, j) => i !== j && (a & b) === a))
      ? 'nested' : 'overlap';
    yield { outlets, columns, needs, shape };
  }
}

const polarity = kind => ['gate', 'held_platform'].includes(kind) ? 'held' : 'released';

export function* networkPrograms(outlets, shape, approach, limit) {
  const graphs = [...networkGraphs(outlets)].filter(graph => graph.shape === shape);
  const modes = [];
  for (let code = 0; code < extendedModes.length ** outlets; code++) {
    const kinds = outputModes(outlets, code, extendedModes);
    const consuming = kinds.includes('piston');
    const temporary = kinds.some(kind => kind === 'held_platform' || kind === 'platform');
    if (consuming && temporary && new Set(kinds.map(polarity)).size === 2) modes.push({ code, kinds });
  }
  const variants = modes.length * 16;
  const family = outlets + ':' + shape + ':' + approach + ':persistent-and-conditional';
  for (let index = 0; index < Math.min(limit, graphs.length * variants); index++) {
    const graphIndex = index % graphs.length;
    const graph = graphs[graphIndex];
    // Cover all topologies before revisiting one. Vary initial state and devices
    // across topologies while traversing each one's finite space without repeats.
    const offset = (Math.imul(graphIndex + 1, 0x9e3779b1) >>> 0) % variants;
    const variant = (Math.floor(index / graphs.length) + offset) % variants;
    yield { ...graph, ...modes[variant >> 4], approach, initialMask: variant & 15, family };
  }
}

export function compileNetwork(program) {
  return buildLevel(program.outlets, program.columns, program.code, program.approach,
    extendedModes, program.initialMask);
}

// A change to a bank has to change the outlet guard at a fixed assignment.
// The expected readout comes from the transposed incidence graph, independently
// of the projection used by the caller.
export function hasDecisiveInterventions({ needs, columns }) {
  return needs.every((need, outlet) => columns.every((column, bank) => {
    const site = 1 << bank;
    const reads = assignment => columns.every((c, ordinal) => !(c & 1 << outlet) || assignment & 1 << ordinal);
    return Boolean(column & 1 << outlet) === (reads(need) && !reads(need ^ site));
  }));
}
