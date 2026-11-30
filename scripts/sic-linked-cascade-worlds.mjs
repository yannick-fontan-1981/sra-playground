import assert from 'node:assert/strict';

const weights = ['stone', 'monster', 'mirror'];
const typePairs = [[0, 1], [0, 2], [1, 2]];
const fanIns = [1, 2, 3].flatMap(left =>
  [1, 2, 3].filter(right => (left | right) === 3).map(right => [left, right]));
const layerCount = 6;
const capacity = 3 * 21 ** (layerCount - 1);

// Each layer contains independently observable, differently typed outputs.
// A mask specifies which outputs the next actuator needs together.
export function* programs(limit) {
  assert.ok(Number.isSafeInteger(limit) && limit > 0 && limit <= capacity);
  for (let index = 0; index < limit; index++) yield programAt(index);
}

export function programAt(index) {
  assert.ok(Number.isSafeInteger(index) && index >= 0 && index < capacity);
  let code = index * 104729 % capacity;
  const layers = Array.from({ length: layerCount }, (_, layer) => {
    const [left, right] = typePairs[code % 3];
    code = Math.floor(code / 3);
    if (layer === 0) return [{ type: left, mask: 1 }, { type: right, mask: 1 }];
    const [leftMask, rightMask] = fanIns[code % fanIns.length];
    code = Math.floor(code / fanIns.length);
    return [{ type: left, mask: leftMask }, { type: right, mask: rightMask }];
  });
  assert.equal(code, 0, 'Requested population exceeds unique causal programs');
  return { index, layers };
}

const number = (level, port) => level * 2 + port;
const upstream = (layer, mask) => [0, 1].flatMap(port =>
  mask & (1 << port) ? [number(layer - 1, port)] : []);
const point = (x, y) => ({ x, y });
const id = number => 'relay-' + number;

export function linkedSpec(program, side) {
  const rows = Array.from({ length: 20 }, () => Array(20).fill('#'));
  const mark = ({ x, y }, glyph = '.') => { rows[y][x] = glyph; };
  const center = point(3, 2);
  const candidates = [point(2, 2), point(4, 2)];
  const start = point(3, 1);
  mark(start, 'W');
  mark(center, 'g');
  for (const candidate of candidates) mark(candidate);
  const from = point(7, 2), to = point(8, 2);
  mark(from, 'T');
  mark(to);
  mark(point(9, 2), 'g');

  const circuits = [
    { id: 'input', color: 10, buttons: [candidates[side]] },
    { id: 'other-input', color: 10, buttons: [candidates[1 - side]] },
  ];
  const gates = [], mirrors = [];
  const proxy = Array.from({ length: 32 }, (_, j) => point(1 + j % 16, 14 + 2 * Math.floor(j / 16)));
  const gate = (circuit, at, direction = 'E', closedWhen = 'pressed') =>
    gates.push({ circuit, at, direction, closedWhen });
  const copies = (sources, destination) => {
    const buttons = sources.map(source => {
      const site = proxy.shift();
      assert.ok(site, 'The topology does not fit the reserved relay sites');
      mark(site);
      gate(source < 0 ? 'input' : id(source), site);
      return site;
    });
    circuits.push({ id: destination, color: 10, buttons });
  };
  for (const [layer, pair] of program.layers.entries()) for (const [port, node] of pair.entries()) {
    const relay = number(layer, port);
    copies(layer === 0 ? [-1] : upstream(layer, node.mask), id(relay));
    const at = point(2 + 6 * (relay % 3), 5 + 2 * Math.floor(relay / 3));
    const target = point(at.x + 1, at.y);
    mark(at, ['o', 'm', '.'][node.type]);
    mark(target);
    if (node.type === 2) mirrors.push({ at, facing: 'NE' });
    gate(id(relay), at);
  }
  const terminal = program.layers.length - 1;
  copies([number(terminal, 0), number(terminal, 1)], 'arrival');
  gate('arrival', from);
  gate('arrival', to, 'W', 'released');
  return { id: 'ordered-relays-' + program.index, title: 'Relais physiques ordonnés',
    rows: rows.map(row => row.join('')), circuits, gates, mirrors };
}

export function mirrorLinkedSpec(spec) {
  const reflect = ({ x, y }) => ({ x: 19 - x, y });
  const direction = value => value.replace(/[EW]/g, character => character === 'E' ? 'W' : 'E');
  return { ...spec, rows: spec.rows.map(row => [...row].reverse().join('')),
    circuits: spec.circuits.map(circuit => ({ ...circuit, buttons: circuit.buttons.map(reflect) })),
    gates: spec.gates.map(gate => ({ ...gate, at: reflect(gate.at), direction: direction(gate.direction) })),
    mirrors: spec.mirrors.map(mirror => ({ ...mirror, at: reflect(mirror.at), facing: direction(mirror.facing) })) };
}

export function causalEvaluation(program, on, fault) {
  let previous = on ? 1 : 0;
  const readings = [];
  const fired = [];
  for (const [layer, pair] of program.layers.entries()) {
    let next = 0;
    for (const [port, node] of pair.entries()) {
      if (number(layer, port) !== fault && (previous & node.mask) === node.mask) {
        next |= 1 << port;
        readings.push(weights[node.type]);
        fired.push(number(layer, port));
      }
    }
    previous = next;
  }
  return { arrival: previous === 3, readings, fired };
}
