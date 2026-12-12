// Bounded predictions over the public raster. A ray exchange is a witnessed
// effect. Its extension to peers, pushing and the conversion of a load into
// standing room are hypotheses. The caller checks the material changes.
type Axis = readonly [number, number];
type Piece = { cell: string; ink: number };
type Patch = {
  uniform: boolean;
  object: boolean;
  passable: boolean;
  pixels: number[];
  plate: boolean;
  plateAccent: number | null;
  gate: { accent: number; open: boolean } | null;
  mirror: unknown;
};
type Board = { tiles: Map<string, Patch>; actors: Piece[]; active: Piece; goals: string[]; plates: string[] };
export type ExchangeProof = { mask: number[]; pattern: number[]; reference: string };
type World = { a: number; b: number; s: number; l: number[]; u: number[]; v: number };
type Node = { x: World; j: number; prev?: Node; score: number };
export type Pose = {
  actors: string[];
  selected: number;
  loads: string[];
  supports: string[];
  extra: string | null;
  open: number;
};
export type Projection = { axis: Axis | null; before: Pose; after: Pose };
export function projectExchange(
  scene: Board,
  backing: number,
  role: ExchangeProof & { agent: number },
  axes: Axis[],
  depth: number,
): Projection[] | undefined {
  if (
    scene.actors.length !== 2 ||
    scene.tiles.size > 1024 ||
    new Set(axes.map((a) => a.join(','))).size !== 4 ||
    axes.some(([x, y]) => Math.abs(x) + Math.abs(y) !== 1)
  )
    return;
  const width = 600;
  const cells = [...scene.tiles.keys()],
    ix = new Map(cells.map((c, i) => [c, i]));
  const n = cells.length,
    idx = (c: string) => ix.get(c)!,
    tiles = cells.map((c) => scene.tiles.get(c)!);
  const actors = [
    scene.actors.find((a) => a.ink === role.agent)!,
    scene.actors.find((a) => a.ink !== role.agent)!,
  ];
  if (!actors.every(Boolean) || scene.goals.length !== 2 || axes.length !== 4) return;
  const near = cells.map((c) =>
    axes.map(([dx, dy]) => {
      const [x = 0, y = 0] = c.split(',').map(Number);
      return idx([x + dx, y + dy].join(',')) ?? -1;
    }),
  );
  const goals = scene.goals.map(idx),
    plates = scene.plates.map(idx);
  const gates = tiles.map((t, i) => (t.gate ? i : -1)).filter((i) => i >= 0);
  const walls = tiles.map((t) => t.uniform && t.pixels[0] === backing);
  const medium = tiles.map((t, i) => !walls[i] && t.uniform && !t.passable);
  const loads = tiles.flatMap((t, i) =>
    t.object && role.mask.every((k) => t.pixels[k] === role.pattern[k]) ? [i] : [],
  );
  if (!loads.length || !gates.length || gates.length !== plates.length || gates.length > 8 || loads.length > 16)
    return;
  const gaps = medium.some(Boolean);
  const links = gates.map((i) => plates.filter((p) => tiles[p]!.plateAccent === tiles[i]!.gate!.accent));
  if (links.some((l) => l.length !== 1) || new Set(links.flat()).size !== links.length) return;
  const extras = tiles.flatMap((t, i) =>
    !t.uniform &&
    !t.passable &&
    !t.gate &&
    !t.plate &&
    !t.mirror &&
    !goals.includes(i) &&
    !loads.includes(i) &&
    !actors.some((a) => a.cell === cells[i])
      ? [i]
      : [],
  );
  if (extras.length > 1 || tiles.some((t) => t.mirror)) return;
  const start = {
    a: idx(actors[0]!.cell),
    b: idx(actors[1]!.cell),
    s: actors[0]!.ink === scene.active.ink ? 0 : 1,
    l: loads,
    u: [],
    v: extras[0] ?? -1,
  };
  const open = (x: World) =>
    links.reduce((m, [p = -1], i) => m | (x.a === p || x.b === p || x.v === p || x.l.includes(p) ? 1 << i : 0), 0);
  const pass = (i: number, x: World) =>
    i >= 0 && !walls[i] && (!gates.includes(i) || open(x) & (1 << gates.indexOf(i)));
  const water = (i: number, x: World) => medium[i] && !x.u.includes(i);
  const order = (a: number, b: number) => a - b;
  function move(x: World, j: number): World | undefined {
    if (j === 4) return { ...x, s: 1 - x.s };
    const { a, b, s, l, u } = x;
    const t = near[s ? b : a]![j]!;
    if (!pass(t, x)) return;
    if (!s) {
      for (let i = t; pass(i, x); i = near[i]![j]!) {
        if (i === x.v) return { ...x, a: i, v: a };
        if (i === b) return { ...x, a: b, b: a };
        if (l.includes(i)) return { ...x, a: i, l: l.map((q) => (q === i ? a : q)).sort(order) };
      }
      if (!water(t, x)) return { ...x, a: t };
    } else {
      if (water(t, x) || t === a || t === x.v) return;
      if (!l.includes(t)) return { ...x, b: t };
      let i = t;
      while (l.includes(i)) i = near[i]![j]!;
      if (!pass(i, x) || i === a || i === x.v) return;
      if (water(i, x)) return { ...x, b: t, l: l.filter((q) => q !== t), u: [...u, i].sort(order) };
      return { ...x, b: t, l: l.map((q) => (q === t ? i : q)).sort(order) };
    }
  }
  const distanceCache = new Map<string, Int32Array>();
  // Estimate remaining access cost independently of movable occupants.
  function distances(x: World) {
    const id = x.u.join(',') + '/' + open(x);
    if (distanceCache.has(id)) return distanceCache.get(id)!;
    const d = new Int32Array(n).fill(1e5),
      queue = goals.slice();
    for (const g of goals) d[g] = 0;
    for (let k = 0; k < queue.length; k++) {
      const i = queue[k]!,
        cost = d[i]! + (water(i, x) ? 22 : 1) + (gates.includes(i) && !pass(i, x) ? 12 : 0);
      for (const j of near[i]!)
        if (j >= 0 && !walls[j] && cost < d[j]!) {
          d[j] = cost;
          queue.push(j);
        }
    }
    if (distanceCache.size > 1500) distanceCache.clear();
    distanceCache.set(id, d);
    return d;
  }
  const pos = cells.map((c) => c.split(',').map(Number));
  const delta = (a: number, b: number) =>
    Math.abs(pos[a]![0]! - pos[b]![0]!) + Math.abs(pos[a]![1]! - pos[b]![1]!);
  const score = (x: World) => {
    if (!gaps) return 0;
    const d = distances(x);
    const [g = -1, k = -1] = goals;
    const end = Math.min(delta(x.a, g) + delta(x.b, k), delta(x.a, k) + delta(x.b, g));
    return (
      d[x.b]! +
      end * 0.55 +
      d[x.a]! * 0.85 +
      links.reduce(
        (cost, [p = -1]) => cost + (x.l.includes(p) || x.v === p ? 0 : x.a === p || x.b === p ? 2 : 4),
        0,
      ) +
      (loads.length - x.l.length) * 1.6
    );
  };
  const code = (x: World) => [x.s, x.a, x.b, x.v, ...x.l, -1, ...x.u].join(',');
  const visited = new Set([code(start)]);
  let beam: Node[] = [{ x: start, j: -1, score: 0 }];
  const display = (x: World): Pose => ({
    actors: [cells[x.a]!, cells[x.b]!],
    selected: actors[x.s]!.ink,
    loads: x.l.map((i) => cells[i]!),
    supports: x.u.map((i) => cells[i]!),
    extra: cells[x.v] ?? null,
    open: open(x),
  });
  for (let r = 0; r < Math.min(depth, 100); r++) {
    const next: Node[] = [];
    for (const b of beam)
      for (let j = 0; j <= 4; j++) {
        const x = move(b.x, j);
        if (!x || (x.v >= 0 && (delta(x.v, x.a) <= 1 || delta(x.v, x.b) <= 1))) continue;
        const key = code(x);
        if (visited.has(key)) continue;
        visited.add(key);
        if (visited.size > 350000) return;
        const entry: Node = { x, j, prev: b, score: score(x) };
        if (goals.includes(x.a) && goals.includes(x.b) && (gaps || links.every(([p]) => x.l.includes(p!)))) {
          const path: Projection[] = [];
          for (let e = entry; e.prev; e = e.prev)
            path.push({ axis: axes[e.j] ?? null, before: display(e.prev.x), after: display(e.x) });
          return path.reverse();
        }
        next.push(entry);
      }
    next.sort((a, b) => a.score - b.score);
    beam = gaps ? next.slice(0, width) : next;
    if (!beam.length) break;
  }
}
