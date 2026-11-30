/** Connected physical control networks. No campaign or solver input. */
import assert from 'node:assert/strict';

const stations = [[4, 4], [11, 4], [4, 11], [11, 11]];
const roles = ['W', 'M', 'T', 'Z'];
const roleNames = { W: 'warrior', M: 'merchant', T: 'thief', Z: 'wizard', B: 'bard' };
export const modes = ['gate', 'platform', 'piston'];
export const extendedModes = [...modes, 'release_gate', 'held_platform'];
const width = 20;
const homeRow = 16;
const goalX = 19;
const position = (x, y) => ({ x, y });
const inside = (point, x, y) => point.x === x && point.y === y;
const stoneAt = ([x, y], outlet) => position(x + (outlet < 3 ? -2 : 2), y + 2 * (outlet % 3 - 1));

export function* wirings(outlets) {
  const all = (1 << outlets) - 1;

  function* extend(columns, first) {
    if (columns.length === stations.length) {
      let reachable = 1, previous;
      do {
        previous = reachable;
        for (const column of columns) if (column & reachable) reachable |= column;
      } while (previous !== reachable);
      if (reachable === all) yield columns;
      return;
    }
    for (let column = first; column <= all; column++) yield* extend([...columns, column], column);
  }

  yield* extend([], 1);
}

export function incoming(columns, outlet) {
  return columns.reduce((mask, column, index) => mask | ((column >> outlet & 1) << index), 0);
}

export function outputModes(count, code, kinds = modes) {
  return Array.from({ length: count }, () => {
    const mode = kinds[code % kinds.length];
    code = Math.floor(code / kinds.length);
    return mode;
  });
}

/** A bit per outlet gives exactly the state of that circuit at a pressure assignment. */
export function truthTable(count, columns) {
  const needs = Array.from({ length: count }, (_, i) => incoming(columns, i));
  const truth = Array.from({ length: 1 << stations.length }, (_, assignment) =>
    needs.reduce((mask, requirement, i) => mask | (Number((assignment & requirement) === requirement) << i), 0));
  return { needs, truth };
}

const platformMode = kind => kind === 'platform' || kind === 'held_platform';
const needsPressure = kind => kind === 'gate' || kind === 'held_platform';

export function buildLevel(count, columns, code, approach = 'open', kinds = modes, initialMask = 0, sharedGoals = false) {
  const bridge = approach === 'bridge';
  const ray = approach === 'ray';
  assert.ok(approach === 'open' || (bridge || ray) && count >= 2);
  const bardRow = bridge || ray ? 18 : homeRow;
  const selected = [...roles.slice(0, count - 1), 'B'];
  const devices = outputModes(count, code, kinds);
  const rows = Array.from({ length: bardRow + 2 }, (_, y) => {
    const row = Array(width).fill('#');
    if (y >= 1 && y <= homeRow || y === bardRow) row.fill('.', 1, 17);
    return row;
  });
  for (const [bank, station] of stations.entries()) {
    for (let slot = 0; slot < 5; slot++) {
      const { x, y } = stoneAt(station, slot);
      rows[y][x + (initialMask >> bank & 1)] = 'o';
      for (const wallY of [y - 1, y + 1]) {
        rows[wallY][x] = '#';
        rows[wallY][x + 1] = '#';
      }
    }
  }
  const endpoints = selected.map((role, index) => {
    const y = role === 'B' ? bardRow : 2 + index * 3;
    rows[y].fill('.', 17, 20);
    if ((!bridge && !ray) || role !== 'W') rows[y][role === 'B' ? ray ? 5 : 1 : 16] = role;
    rows[y][goalX] = 'g';
    if (platformMode(devices[index])) rows[y][17] = '~';
    if (devices[index] === 'piston') {
      rows[y][17] = 'o';
      rows[y][18] = '~';
    }
    return { role, kind: devices[index], y, circuit: 'outlet-' + index, need: incoming(columns, index) };
  });
  if (bridge) {
    rows[homeRow - 1][1] = 'W';
    rows[homeRow][1] = 'o';
    rows[homeRow + 1][1] = '~';
  }
  if (ray) {
    rows[16][1] = 'W';
    rows[15][3] = 'o';
    rows[17].fill('.', 1, 5);
    rows[17][2] = '1';
    rows[17][5] = '~';
    rows[18].fill('#', 1, 5);
  }
  if(sharedGoals){
    assert.ok(count>=2);
    for(let y=endpoints[0].y;y<bardRow;y++)if(rows[y][goalX]==='#')rows[y][goalX]='.';
  }

  const circuits = endpoints.map(({ circuit, need }, outlet) => ({
    id: circuit,
    color: 10,
    buttons: stations.flatMap((station, i) => {
      const { x, y } = stoneAt(station, outlet);
      return need & 1 << i ? [position(x + 1, y)] : [];
    }),
  }));
  const other = stations.flatMap((station, i) => Array.from({ length: 5 }, (_, outlet) => {
    if (columns[i] & 1 << outlet) return null;
    const { x, y } = stoneAt(station, outlet);
    return position(x + 1, y);
  }).filter(Boolean));
  if (other.length) circuits.push({ id: 'unwired', color: 10, buttons: other });
  const spec = {
    id: 'network-' + count + '-' + columns.join('.') + '-' + code + '-' + approach
      + (kinds === modes ? '' : '-extended-' + initialMask) + (sharedGoals ? '-gallery' : ''),
    title: 'Circuits couplés', facing: 'E',
    rows: rows.map(row => row.join('')),
    circuits,
    gates: endpoints.filter(({ kind }) => !platformMode(kind)).map(({ y, circuit, kind }) => ({
      at: position(17, y), circuit, direction: 'E', closedWhen: kind === 'gate' ? 'released' : 'pressed',
    })),
    platforms: endpoints.filter(({ kind }) => platformMode(kind)).map(({ y, circuit, kind }) => ({
      at: position(17, y), circuit, activeWhen: kind === 'platform' ? 'released' : 'pressed',
    })),
  };

  return { spec, endpoints, columns, approach, initialMask, sharedGoals };
}

export function verifyWiring(core, count, columns, approach = 'open') {
  const { spec, endpoints } = buildLevel(count, columns, 0, approach);
  const model = core.compileLevel(spec);
  const start = core.initialState(model);
  const { needs, truth } = truthTable(count, columns);
  const offsetY = Math.floor((20 - spec.rows.length) / 2);
  let contrasts = 0;
  for (const [assignment, expected] of truth.entries()) {
    // Each song translates one bank in lockstep. Devices cannot move its weights.
    const stones = stations.flatMap((station, i) => Array.from({ length: 5 }, (_, outlet) => {
      const { x, y } = stoneAt(station, outlet);
      return position(x + (assignment >> i & 1), y + offsetY);
    }));
    const measured = endpoints.reduce((mask, { circuit }, i) =>
      mask | (Number(core.circuitPressed(model, { ...start, stones }, circuit)) << i), 0);
    assert.equal(measured, expected, spec.id);
  }
  for (const [outlet, need] of needs.entries()) {
    for (let i = 0; i < stations.length; i++) {
      const bit = 1 << i;
      if (!(need & bit)) continue;
      const readout = 1 << outlet;
      assert.equal(truth[need] & readout, readout);
      assert.equal(truth[need ^ bit] & readout, 0);
      contrasts++;
    }
  }
  return { truth, contrasts };
}

export function playCertificate(core, world, { inspectAssignments = false } = {}) {
  const { spec, endpoints, approach, initialMask } = world;
  const model = core.compileLevel(spec);
  let state = core.initialState(model);
  let pressed = initialMask, changes = 0, pistons = 0, platformChanges = 0;
  const actions = [];
  const active = () => state.heroes[state.active];
  const offsetY = Math.floor((20 - spec.rows.length) / 2);
  const row = y => y + offsetY;
  const issue = (id, data) => {
    const before = state;
    const reply = core.stepDetailed(model, before, id, data);
    state = reply.state;
    assert.ok(!state.dead && !state.failed, spec.id + ' rejected ' + id + ' at ' + actions.length);
    actions.push(data ? { id, data } : { id });
    for (const phase of reply.phases) {
      if (phase.kind === 'piston') pistons++;
      if (phase.kind === 'platform') platformChanges++;
    }
  };
  const select = role => {
    if (active().kind === roleNames[role]) return;
    const target = state.heroes.find(hero => hero.kind === roleNames[role]).at;
    const { x, y } = core.cellToPixel(target);
    issue(6, { x: x + 1, y: y + 1 });
    assert.equal(active().kind, roleNames[role]);
  };
  const toX = x => {
    while (active().at.x !== x) {
      const prior = active().at.x;
      const step = Math.sign(x - prior);
      issue(step > 0 ? 4 : 3);
      assert.equal(active().at.x, prior + step);
    }
  };
  const toY = y => {
    const target = row(y);
    while (active().at.y !== target) {
      const prior = active().at.y, step = Math.sign(target - prior);
      issue(step > 0 ? 2 : 1);
      assert.equal(active().at.y, prior + step);
    }
  };
  const setPressure = target => {
    select('B');
    for (const [i, [x, y]] of stations.entries()) {
      const bit = 1 << i;
      if ((target & bit) === (pressed & bit)) continue;
      toY(homeRow);
      toX(target & bit ? x : x + 1);
      toY(y);
      toX(target & bit ? x + 1 : x);
      pressed ^= bit;
      changes++;
      for (const { circuit, need } of endpoints) {
        assert.equal(core.circuitPressed(model, state, circuit), (pressed & need) === need);
      }
    }
    toY(homeRow);
  };

  if (approach === 'bridge') {
    select('W');
    assert.ok(!state.supports.some(p => inside(p, 1, row(homeRow + 1))));
    issue(2);
    assert.ok(state.supports.some(p => inside(p, 1, row(homeRow + 1))));
    toX(15);
    toY(endpoints[0].y);
    toX(16);
    select('B');
    toY(homeRow);
  }
  if (approach === 'ray') {
    select('W');
    issue(2);
    issue(4);
    assert.ok(state.mirrors.some(mirror => inside(mirror.at, 3, row(17))));
    issue(5);
    assert.ok(state.supports.some(p => inside(p, 5, row(17))));
    toX(1);
    toY(homeRow);
    toX(15);
    toY(endpoints[0].y);
    toX(16);
    select('B');
    toY(homeRow);
  }

  if (inspectAssignments) {
    for (let i = 0; i < 1 << stations.length; i++) {
      // A Gray traversal changes exactly one bank from the preceding state.
      const assignment = i ^ (i >> 1);
      setPressure(assignment);
      for (const [bank, station] of stations.entries()) {
        for (let outlet = 0; outlet < 5; outlet++) {
          const { x, y } = stoneAt(station, outlet);
          assert.ok(state.stones.some(p => inside(p, x + (assignment >> bank & 1), row(y))),
            spec.id + ' dislocated bank ' + bank);
        }
      }
      for (const { kind, circuit, y, need } of endpoints) {
        const on = (assignment & need) === need;
        if (platformMode(kind)) {
          const index = model.platforms.findIndex(platform => platform.circuit === circuit);
          assert.equal(core.platformActive(model, state, index), kind === 'platform' ? !on : on);
        } else {
          const index = model.gates.findIndex(gate => gate.circuit === circuit);
          assert.equal(core.gateClosed(model, state, index), kind === 'gate' ? !on : on);
        }
        if (kind === 'piston' && on) assert.ok(state.supports.some(p => inside(p, 18, row(y))));
      }
    }
    assert.equal(state.complete, false, spec.id);
    return { actions, changes, pistons, platformChanges, assignments: 1 << stations.length };
  }

  for (const { role, kind, need, y } of endpoints) {
    if (kind === 'piston') {
      // An earlier outlet may already have fired this piston.
      if (!state.supports.some(p => inside(p, 18, row(y)))) setPressure(need);
      assert.ok(state.supports.some(p => inside(p, 18, row(y))), spec.id + ' missing permanent support');
    }
    setPressure(needsPressure(kind) ? need : need & (need - 1));
    select(role);
    if (role === 'B' && approach !== 'open') {
      toX(approach === 'ray' ? 5 : 1);
      toY(y);
    }
    assert.equal(active().at.y, row(y));
    toX(goalX);
  }

  assert.equal(state.complete, true, spec.id);
  return { actions, changes, pistons, platformChanges };
}
