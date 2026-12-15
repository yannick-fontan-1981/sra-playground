// Shared roles survive a change of scene. Positions, open gates, reach and
// prediction histories belong to the current scene and never transfer.
const offsets = [-64, 64, -1, 1];
const axis = (from, to) =>
  from === to
    ? 0
    : from % 64 === to % 64
      ? 64 * Math.sign(to - from)
      : from >> 6 === to >> 6
        ? Math.sign(to - from)
        : 0;
const eq = (a, b) => a.length === b.length && a.every((n, i) => n === b[i]);
export function tiles(rows, shape) {
  const {
    pitch: p,
    mask,
    phase: [u, v],
  } = shape;
  const out = new Map(),
    mid = (p * p - 1) / 2;
  for (let y = v; y + p <= rows.length; y += p)
    for (let x = u; x + p <= rows[0].length; x += p) {
      const at = (x - u) / p + 64 * ((y - v) / p),
        pixel = (i) => rows[y + Math.floor(i / p)][x + (i % p)];
      const cells = Array.from({ length: p * p }, (_, i) => pixel(i));
      const center = cells[mid],
        ink = shape.inks.indexOf(center);
      const missed = mask.filter((i) => pixel(i) !== center);
      const actor = ink >= 0 && missed.length <= 1 ? ink : -1;
      out.set(at, { cells, center, actor, mark: actor >= 0 && missed.length === 1 ? missed[0] : null });
    }
  return out;
}
function locate(map, shape, cargo) {
  const actors = [],
    loads = [];
  let active = -1;
  for (const [n, t] of map) {
    if (t.actor >= 0) {
      if (actors[t.actor] !== undefined) return;
      actors[t.actor] = n;
      if (t.mark !== null) {
        if (active !== -1) return;
        active = t.actor;
      }
    }
    const mid = (t.cells.length - 1) / 2;
    const submerged =
      t.center === t.cells[0] &&
      t.center !== cargo[0] &&
      t.center !== shape.floor &&
      t.center !== shape.backing &&
      shape.mask.every((i) => i === mid || t.cells[i] === cargo[0]);
    if (eq(t.cells, cargo) || submerged) loads.push(n);
  }
  if (active === -1 || shape.inks.some((_, i) => actors[i] === undefined)) return;
  return { actors, loads, active };
}
export function learner(shape, cargo) {
  const directions = new Map(),
    facts = new Map();
  function keep(key, e) {
    const prior = facts.get(key);
    if (!prior || prior.span < e.span) facts.set(key, e);
  }
  function record(first, second, command, before, after) {
    const a = locate(tiles(first, shape), shape, cargo),
      b = locate(tiles(second, shape), shape, cargo);
    if (!a || !b || a.active !== b.active || !before || before === after) return;
    const i = a.active,
      from = a.actors[i],
      to = b.actors[i],
      d = axis(from, to);
    if (!d) return;
    const span = (to - from) / d;
    const e = { before, after, command, actor: i, axis: d, span, from, to };
    const peer = a.actors.indexOf(to);
    if (peer >= 0 && b.actors[peer] === from) keep('peer/' + i, e);
    else if (a.loads.includes(to) && b.loads.includes(from)) keep('cargo/' + i, e);
    else if (span === 1) {
      // Separate translation of an entire neighbourhood from a one-cell pull.
      // The distance is an observed lower bound, not a game constant.
      const pairs = a.actors.flatMap((n, j) =>
        i !== j && b.actors[j] === n + d ? [{ n, kind: 'actor' }] : [],
      );
      const loads = a.loads.flatMap((n) =>
        !b.loads.includes(n) && b.loads.includes(n + d) && !a.loads.includes(n + d)
          ? [{ n, kind: 'load' }]
          : [],
      );
      for (const { n, kind } of [...pairs, ...loads]) {
        const range = Math.max(Math.abs((n % 64) - (from % 64)), Math.abs((n >> 6) - (from >> 6)));
        if (range <= 1) continue;
        const role = 'carry/' + kind + '/' + i,
          prior = facts.get(role);
        if (!prior || prior.range < range) facts.set(role, { ...e, role, subject: n, range });
      }
      const rear = a.actors.indexOf(from - d);
      if (rear >= 0 && b.actors[rear] === from) keep('tow/' + i, { ...e, subject: rear, role: 'tow' });
      if (a.loads.includes(from - d) && b.loads.includes(from) && !b.loads.includes(from - d))
        keep('pull/' + i, e);
      if (eq(a.loads, b.loads) && a.actors.every((n, j) => j === i || n === b.actors[j])) {
        const k = i + '/' + command;
        const prior = directions.get(k);
        if (prior && prior.axis !== d) directions.delete(k);
        else directions.set(k, e);
      }
    }
  }
  function model() {
    const controls = shape.inks.map((_, i) =>
      offsets.map((axis) => {
        const seen = [...directions.values()].filter((e) => e.axis === axis);
        const actions = new Set(seen.map((e) => e.command));
        const proof = seen.find((e) => e.actor === i) ?? (actions.size === 1 ? seen[0] : undefined);
        return { axis, action: proof?.command, evidence: proof };
      }),
    );
    if (controls.some((c) => c.some((t) => !t.action) || new Set(c.map((t) => t.action)).size !== 4)) return;
    const exchanges = shape.inks.map((_, i) => {
      const actor = facts.get('peer/' + i),
        load = facts.get('cargo/' + i);
      if (actor || load) return { actor: actor?.after, cargo: load?.after };
    });
    const jointMotion = shape.inks.map((_, i) => {
      const peer = facts.get('carry/actor/' + i),
        object = facts.get('carry/load/' + i);
      if (peer && object) return { peerReach: peer.range, pieceReach: object.range };
    });
    const pull = shape.inks.map((_, i) => !jointMotion[i] && facts.has('pull/' + i));
    const tow = shape.inks.map((_, i) => facts.get('tow/' + i));
    const evidence = [...facts.values(), ...new Set(controls.flat().map((t) => t.evidence))];
    return { controls, exchanges, pull, tow, jointMotion, capacity: shape.inks.map(() => 0), evidence };
  }
  return { shape, cargo, record, model, facts, directions };
}
export function boundary(rows, memory, gateMark, occupiedControl, interpret, diagonal, report) {
  function reject(reason, facts = {}) {
    report?.({ reason, ...facts });
  }
  const { shape, cargo } = memory,
    roles = memory.model();
  if (!roles) return reject('missing-controls');
  const carries = roles.jointMotion.some(Boolean);
  if (!carries && !roles.exchanges.some((e) => e?.cargo || e?.actor) && !roles.pull.some(Boolean))
    return reject('missing-role');
  const { floor, backing, pitch: p, mask } = shape,
    map = tiles(rows, shape),
    initial = locate(map, shape, cargo);
  if (!initial) return reject('actor-locations');
  const mid = (p * p - 1) / 2,
    gates = [],
    marks = [],
    goals = [],
    ground = new Set(),
    water = new Set();
  for (const [cell, { cells }] of map) {
    const glyph = gateMark(cells, p, floor);
    if (glyph) gates.push({ cell, frame: cells[0], ...glyph });
  }
  if (!gates.length) return reject('missing-gate', { initial });
  const controls = [],
    unknown = [];
  for (const [n, t] of map) {
    const { cells, center, actor } = t;
    if (gates.some((g) => g.cell === n)) {
      ground.add(n);
      continue;
    }
    if (cells.every((x) => x === center)) {
      if (center === floor) ground.add(n);
      else if (center !== backing) water.add(n);
      continue;
    }
    const hidden = actor >= 0 && occupiedControl(cells, mask, p, floor, gates);
    if (hidden) controls.push({ cell: n, accent: hidden.accent });
    if (actor >= 0 || initial.loads.includes(n)) {
      ground.add(n);
      continue;
    }
    if (cells.every((x, i) => (i === mid ? x === floor : x === cells[0])) && cells[0] !== floor) {
      goals.push(n);
      ground.add(n);
      continue;
    }
    if (
      cells.every((x, i) => (mask.includes(i) ? x !== floor : x === floor)) &&
      gates.some((g) => g.accent === center)
    ) {
      controls.push({ cell: n, accent: center });
      ground.add(n);
      continue;
    }
    if (!interpret) return reject('unknown', { cell: n });
    unknown.push(n);
  }
  if (goals.length !== initial.actors.length)
    return reject('goal-count', { initial, goals, controls, gates, unknown });
  if (!initial.loads.length) return reject('no-load', { initial });
  for (const g of gates) {
    const matches = controls.filter((t) => t.accent === g.accent);
    if (matches.length !== 1)
      return reject('control-count', { initial, goals, controls, gates, unknown, gate: g.cell });
    const control = matches[0].cell;
    const held = initial.actors.includes(control) || initial.loads.includes(control);
    marks.push({ cell: g.cell, control, closedWhenPressed: g.open !== held });
  }
  const extra = unknown.length ? interpret({ unknown, roles, shape, map, ground, water, diagonal }) : {};
  if (!extra) return reject('uninterpreted', { initial, goals, controls, gates, unknown });
  const { reflectors = [], arms = [], extension, unbound, monitor, compare } = extra;
  const start = { actors: initial.actors, loads: initial.loads, reflectors, supports: [] };
  return {
    shape,
    initial,
    start,
    monitor,
    compare,
    model: {
      ...roles,
      goals,
      floor: ground,
      water,
      plate: null,
      gates: marks,
      trigger: '',
      arms,
      extension,
      unbound,
      activeActor: initial.active,
    },
    gates,
  };
}
