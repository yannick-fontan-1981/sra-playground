// Typed, finite expression language. All distances in raster cells or ticks.
// No outcome, game identity or judge-derived predicate is available to this module.
const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
export const add = (p, d) => p.map((x, i) => x + d[i]);
export const diff = (p, q) => p.map((x, i) => x - q[i]);
export const moves = (d) => d?.some(Boolean);
export const vocab = {
  observation: [
    'corners',
    'center',
    'dimensions',
    'trackStep',
    'previousResponse',
    'pointer',
    'uniqueNearestBox',
    'action',
    'raster',
  ],
  operators: {
    translation: ['point', 'vector', 'point', 1],
    lag: ['stream', 'tick', 'value', 1],
    sample: ['raster', 'point', 'ink', 1],
    difference: ['scalar', 'scalar', 'scalar', 1],
    equal: ['T', 'T', 'bool', 1],
    less: ['scalar', 'scalar', 'bool', 1],
  },
  missing: 'null',
  units: { cell: 'raster', age: 'commands' },
  origin: 'upper left',
  source: ['Logos geometricComponents', 'MotionTree.forecast', 'MotionTree.unique'],
};
export function measure(input, part, step, age, scene) {
  const { observations: frames, actions } = input;
  const rows = frames.at(-1),
    action = actions.at(-1);
  const [x, y, u, v] = part.bbox,
    c = [(x + u) >> 1, (y + v) >> 1];
  // Select a public neighbour by minimum distance between rectangles.
  // Ambiguous nearest neighbours are deliberately not broken by track ID.
  const neighbours = [...scene.values()]
    .filter((t) => t !== part)
    .map((t) => {
      const box = t.bbox;
      return {
        box,
        gap: [0, 1].map((i) => Math.max(0, box[i] - part.bbox[i + 2], part.bbox[i] - box[i + 2])),
      };
    });
  const distance = (t) => t.gap[0] + t.gap[1];
  neighbours.sort((a, b) => distance(a) - distance(b));
  const near =
    neighbours.length === 1 || (neighbours.length > 1 && distance(neighbours[0]) < distance(neighbours[1]))
      ? neighbours[0]
      : null;
  const fields = {};
  const put = (k, value) => (fields[k] = value ?? null);
  for (const [name, p] of Object.entries({
    origin: [x, y],
    end: [u, v],
    center: c,
    topRight: [u, y],
    bottomLeft: [x, v],
  })) {
    for (const [vector, d] of Object.entries({
      here: [0, 0],
      response: step,
      inertia: part.step,
      opposite: step.map((x) => -x),
      unit: step.map((x) => Math.sign(x)),
    })) {
      const target = d && add(p, d);
      for (const t of [0, 1])
        put(
          'ink:' + name + '.' + vector + '.' + t,
          target ? frames.at(-1 - t)?.[target[1]]?.[target[0]] : null,
        );
    }
  }
  put('ink:self', part.color);
  const counts = new Map();
  for (const row of rows) for (const pixel of row) counts.set(pixel, (counts.get(pixel) ?? 0) + 1);
  put('ink:dominant', [...counts].sort((a, b) => b[1] - a[1])[0][0]);
  for (const [i, k] of ['x', 'y'].entries()) {
    const low = part.bbox[i],
      high = part.bbox[i + 2];
    const right = (i ? rows.length : rows[0].length) - 1 - high;
    const pointer = action.data?.[k];
    const measures = {
      gap: near?.gap[i],
      neighbor: near ? near.box[i] - low : null,
      extent: near ? near.box[i + 2] - near.box[i] + 1 : null,
      span: high - low + 1,
      before: low,
      after: right,
      motion: step[i],
      speed: Math.abs(step[i]),
      drift: part.step?.[i],
      pointer: pointer == null ? null : pointer - c[i],
      zero: 0,
      unit: 1,
    };
    for (const [name, value] of Object.entries(measures)) put('cell:' + k + '.' + name, value);
  }
  put('tick:age', age);
  for (let i = 1; i <= 3; i++) {
    put('tick:' + i, i);
    put('action:' + i, actions.at(-1 - i)?.id);
  }
  put('action:now', action.id);
  put('base:recent', age === 1);
  put('base:still', !moves(part.step));
  put('base:aligned', same(step, part.step));
  put('base:pointer', action.data?.x != null);
  return fields;
}
export function grammar(fields, { expressionsPerTarget, maxDepth }) {
  const expressions = [];
  const keys = Object.keys(fields).sort();
  for (const a of keys) {
    const type = a.split(':')[0];
    if (type === 'base') {
      expressions.push({ a, op: 'read', depth: 0, cost: 0 });
      continue;
    }
    for (const b of keys) {
      if (a >= b || b.split(':')[0] !== type) continue;
      for (const op of ['cell', 'tick'].includes(type) ? ['equal', 'less', 'greater'] : ['equal']) {
        const depth = type === 'ink' ? 4 : 2;
        if (depth > maxDepth) continue;
        const cost =
          1 +
          [a, b].reduce(
            (s, k) =>
              s +
              (k.startsWith('ink:') && k.includes('.')
                ? 1 + Number(!k.includes('.here.')) + Number(k.endsWith('.1'))
                : Number(k.startsWith('action:') || k.includes('pointer'))),
            0,
          );
        expressions.push({ a, b, op, depth, cost });
      }
    }
  }
  expressions.sort((a, b) => a.cost - b.cost);
  return {
    programs: expressions.slice(0, expressionsPerTarget),
    truncated: expressions.length > expressionsPerTarget,
  };
}
export function value({ op, a, b }, f) {
  const x = f[a],
    y = f[b];
  if (x == null || (op !== 'read' && y == null)) return null;
  switch (op) {
    case 'read':
      return x;
    case 'equal':
      return x === y;
    case 'less':
      return x < y;
    case 'greater':
      return x > y;
    default:
      throw Error('unknown operator');
  }
}
// Equivalence classes are relative to training data. Keep every definition.
export function quotient(programs, examples) {
  const groups = new Map();
  for (const [i, p] of programs.entries()) {
    const bits = examples
      .map((e) => {
        const v = value(p, e.fields);
        return v === null ? '?' : v ? '1' : '0';
      })
      .join('');
    if (!groups.has(bits)) groups.set(bits, []);
    groups.get(bits).push(i);
  }
  return [...groups.values()];
}
