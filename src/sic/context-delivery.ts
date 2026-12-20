import { readLinks, linkOpen, type Links } from './role-links.ts';
import { atSite, planSupports, supportBindings, type Support } from './context-support.ts';
import { permitted } from './context-material.ts';
import { pushAssignment, pushDistances } from './push-assignment.ts';
import type { NativeRows, NativeExecution } from '../logos-engine/v6-native-types.ts';
import type { Board, Intent } from './context-board.ts';
import { findRelayPlan, relayAxes, type RelayModel, type RelayState } from './observed-relay-plan.ts';
import { diagnoseAccess } from './access-diagnosis.ts';

export type Delivery = {
  links?: Links;
  pulls?: number[];
  support?: Support;
  ground: Record<number, number>;
  covered: number[];
  layers?: Record<number, number[]>;
  sites: number[];
  targets: number[][];
  arrivals: number[];
  owner: number;
  stamp: number;
};
type Piece = { x: number; y: number; ink: number; size: number; marked: boolean };
const only = <T>(xs: T[]) => (xs.length === 1 ? xs[0] : undefined);
const all = (ns: number[], v: number) => ns.every((n) => n === v);

function glyph(q: number) {
  const center = (q * q - 1) / 2;
  const corners = [0, q - 1, q * q - q, q * q - 1];
  const cross = [center - 1, center + 1, center - q, center + q];
  const diagonals = [center - q - 1, center - q + 1, center + q - 1, center + q + 1];
  // Extended glyphs repeat the interior motif up to the outer border.
  if (q > 5) {
    const radius = q >> 1,
      token = [center],
      filled = [center];
    cross.length = diagonals.length = 0;
    for (let i = 0; i < q * q; i++) {
      const x = Math.abs((i % q) - radius),
        y = Math.abs(Math.floor(i / q) - radius);
      if (x && x === y) token.push(i);
      if (Math.max(x, y) >= radius) continue;
      if (x && y) diagonals.push(i);
      if (x + y && (!x || !y || x + y === radius)) cross.push(i);
      if (x + y && Math.max(x, y) < radius - 1) filled.push(i);
    }
    return { center, corners, cross, token, diagonals, filled };
  }
  return {
    center,
    corners,
    cross,
    diagonals,
    token: [...corners, ...diagonals, center],
    filled: [...cross, ...diagonals, center],
  };
}
function patch(rows: NativeRows, g: Board['grid'], n: number) {
  const q = g.pitch,
    x = g.left + (n % 64) * q,
    y = g.top + (n >> 6) * q;
  return Array.from({ length: q * q }, (_, i) => rows[y + Math.floor(i / q)]![x + (i % q)]!);
}
function matches(p: number[], background: number, mask: number[], ink: number) {
  return p.every((v, i) => v === (mask.includes(i) ? ink : background));
}

function bands(stripes: (number | undefined)[]) {
  const q = stripes.length;
  if (!q || stripes.some((v) => v === undefined)) return;
  const colors = (stripes as number[]).filter((v, i) => stripes[i - 1] !== v);
  if (q % colors.length !== 0 || stripes.some((c, j) => c !== colors[Math.floor((j * colors.length) / q)]))
    return;
  return colors;
}

// An oriented key relates a token, movable materials and the surfaces
// that can be traversed. Infer its orientation, not its screen location.
export function keyFor(
  rows: NativeRows,
  pieces: Piece[],
  ink: number,
  marked: boolean,
  expected?: { axis: number; floor?: number; multiple?: boolean },
) {
  const readings = [];
  for (const a of pieces.filter((p) => p.ink === ink && p.marked === marked && p.size % 2 === 0)) {
    const { size: q } = a;
    for (const [x, y] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const bx = a.x + x * q,
        by = a.y + y * q;
      const chip = pieces.find((p) => p.x === bx && p.y === by && p.size === q && !p.marked);
      const columns =
        expected?.multiple && !chip
          ? Array.from({ length: q }, (_, j) => {
              const colors = new Set<number | undefined>();
              for (let i = 0; i < q; i++) {
                const shift = x + y > 0 ? j : q - 1 - j;
                colors.add(
                  rows[by + Math.abs(x) * i + Math.abs(y) * shift]?.[
                    bx + Math.abs(y) * i + Math.abs(x) * shift
                  ],
                );
              }
              return only([...colors]);
            })
          : [];
      const loads = chip ? [chip.ink] : bands(columns);
      if (!loads?.length || (!chip && loads.length === 1)) continue;
      const b = { x: bx, y: by, ink: loads[0]! };
      for (const sign of [1, -1]) {
        const stripes = Array.from({ length: q }, (_, j) => {
          const colors = new Set<number | undefined>();
          const offset = sign === 1 ? q + j : -1 - j;
          for (const chip of [a, b])
            for (let i = 0; i < q; i++)
              colors.add(
                rows[chip.y + Math.abs(y) * i + Math.abs(x) * offset]?.[
                  chip.x + Math.abs(x) * i + Math.abs(y) * offset
                ],
              );
          return only([...colors]);
        });
        const surfaces = bands(stripes);
        if (!surfaces) continue;
        const [floor, peer] = surfaces;
        if (
          floor !== undefined &&
          peer !== undefined &&
          new Set([...surfaces, ink, ...loads]).size === surfaces.length + loads.length + 1
        )
          readings.push({
            floor,
            peer,
            surfaces,
            loads,
            load: b.ink,
            order: sign * (Math.abs(x) * a.y + Math.abs(y) * a.x),
            axis: x ? sign : sign * 64,
          });
      }
    }
  }
  return only(
    !expected
      ? readings
      : readings.filter(
          (t) => t.axis === expected.axis && (expected.floor === undefined || t.floor === expected.floor),
        ),
  );
}

export function readDelivery(rows: NativeRows, pieces: Piece[], cursors: Piece[]): Board | undefined {
  const found: Board[] = [];
  for (const cursor of cursors) {
    const q = cursor.size,
      { corners, center, diagonals, token, cross } = glyph(q);
    const tip = rows[cursor.y + (q >> 1)]![cursor.x + (q >> 1)]!;
    const key = keyFor(rows, pieces, cursor.ink, true);
    if (!key || tip === cursor.ink) continue;
    const grid: Board['grid'] = { pitch: q, tip, top: cursor.y % q, left: cursor.x % q, roles: [] };
    const map = new Map<number, number[]>();
    for (let y = 0; grid.top + (y + 1) * q <= rows.length; y++)
      for (let x = 0; grid.left + (x + 1) * q <= rows[0]!.length; x++)
        map.set(x + 64 * y, patch(rows, grid, x + 64 * y));
    // Read actors independently of the destination. A surface named by a key
    // might belong to another actor, to a movable piece or to neither.
    const tokens = [];
    for (const [n, p] of map) {
      const ink = p[1]!;
      if (ink === key.floor || ink === tip || p[0] === ink) continue;
      const active = p[center] === tip;
      if (!p.every((v, i) => v === (corners.includes(i) ? p[0] : i === center && active ? tip : ink)))
        continue;
      const band =
        keyFor(rows, pieces, ink, active, key) ?? keyFor(rows, pieces, ink, active, { axis: key.axis });
      if (band && band.axis === key.axis && band.surfaces.includes(p[0]!))
        tokens.push({ ...band, ink, n, active });
    }
    const size = tokens.length;
    if (
      size < 2 ||
      size > 6 ||
      tokens.filter((t) => t.active).length !== 1 ||
      new Set(tokens.map((t) => t.order)).size !== size ||
      new Set(tokens.flatMap((t) => [t.ink, t.load])).size !== 2 * size
    )
      continue;
    tokens.sort((a, b) => a.order - b.order);
    const active = tokens.findIndex((t) => t.active);
    if (tokens[active]!.ink !== cursor.ink) continue;
    // A common substrate and distinct role-dependent substrates imply
    // different models. The second requires a visible support relation.
    const heterogeneous = tokens.some((t) => t.floor !== key.floor);
    const support = heterogeneous ? supportBindings(tokens) : undefined;
    if (heterogeneous && !support) continue;
    const positions = tokens.map((t) => t.n),
      marks = tokens.map((t) => t.ink),
      cargo = tokens.map((t) => t.load);
    const sites = tokens.map(() => [] as number[]),
      goals = tokens.map(() => [] as number[]);
    const cells: Record<number, number> = {},
      ground: Record<number, number> = {};
    const stamps = new Set<number>();
    for (const [n, p] of map) {
      const ink = p[0]!,
        bearing = marks.indexOf(ink),
        load = cargo.indexOf(ink);
      const substrate = load < 0 ? ink : tokens[load]!.floor;
      if (
        all(p, ink) &&
        ([key.floor, ...marks, ...cargo].includes(ink) ||
          (support && tokens.some((t) => t.surfaces.includes(ink))))
      ) {
        cells[n] = ink;
        ground[n] = substrate;
      } else if (positions.includes(n)) {
        cells[n] = ink;
        ground[n] = substrate;
      } else if (bearing >= 0 && matches(p, tip, token, ink)) {
        goals[bearing]!.push(n);
        cells[n] = ground[n] = tokens[bearing]!.floor;
      } else if (load >= 0 && matches(p, ink, cross, tip)) {
        sites[load]!.push(n);
        cells[n] = ground[n] = tokens[load]!.floor;
      } else if (
        ink === key.load &&
        p[diagonals[0]!] !== ink &&
        matches(p, ink, diagonals, p[diagonals[0]!]!)
      ) {
        stamps.add(p[diagonals[0]!]!);
        cells[n] = ink;
        ground[n] = key.floor;
      }
    }
    const links = readLinks(
      map,
      q,
      tip,
      tokens.map((t) => t.floor),
      cells,
    );
    if (links) for (const [site, floor] of links.ground) cells[site] = ground[site] = floor;
    const stamp = only([...stamps]);
    if (
      stamp === undefined ||
      goals.some((g) => g.length > 1) ||
      !sites.some((g) => g.length) ||
      sites.some((g, i) => g.length > Object.values(cells).filter((v) => v === cargo[i]).length)
    )
      continue;
    const arrivals = goals.flatMap((g, i) => (g.length ? [i] : []));
    const owner = arrivals[0] ?? active;
    grid.roles = tokens.map((t, i) => ({
      ink: t.ink,
      load: t.load,
      floor: t.floor,
      pass: t.peer,
      surfaces: t.surfaces,
      order: t.order,
      goal: goals[i]![0] ?? t.n,
      cue: 'key',
    }));
    const board = {
      grid,
      positions,
      cells,
      active,
      delivery: {
        owner,
        ...(support ? { support } : {}),
        ...(links ? { links } : {}),
        ground,
        sites: sites[owner]!,
        targets: sites,
        arrivals,
        stamp,
        covered: Object.keys(cells)
          .map(Number)
          .filter((n) => cargo.includes(cells[n]!)),
      },
    };
    if (confirmsDelivery(board, rows)) found.push(board);
  }
  return only(found);
}

export function confirmsDelivery(b: Board, rows: NativeRows) {
  const { targets, arrivals, stamp } = b.delivery!,
    { tip, pitch: q, roles } = b.grid;
  const { corners, center, cross, diagonals, token, filled } = glyph(q);
  const floor = roles[0]!.floor;
  for (const [k, color] of Object.entries(b.cells)) {
    const n = Number(k),
      p = patch(rows, b.grid, n),
      actor = atSite(b, n),
      material = roles[targets.findIndex((s) => s.includes(n))]?.load,
      goal = roles[arrivals.find((i) => roles[i]!.goal === n) ?? -1];
    const links = b.delivery!.links;
    const expanded = links && q > 5;
    if (expanded && (links.plate === n || links.door === n) && roles.some((r) => r.load === color)) {
      const mark = links.patterns[links.plate!]![q + 1]!;
      if (
        !p.every((v, i) => {
          const x = i % q,
            y = Math.floor(i / q),
            depth = Math.min(x, y, q - 1 - x, q - 1 - y);
          if (links.door === n ? depth === 0 : depth === 1) return v === mark;
          return v === (roles[b.active]!.load === color && diagonals.includes(i) ? stamp : color);
        })
      )
        return false;
    } else if (actor >= 0) {
      const ink = roles[actor]!.ink;
      if (expanded && !permitted(roles[actor]!, color) && roles.some((r) => r.load === color)) {
        if (
          !p.every((v, i) => {
            const x = i % q,
              y = Math.floor(i / q),
              depth = Math.min(x, y, q - 1 - x, q - 1 - y);
            if (corners.includes(i)) return v === (goal ? tip : color);
            if (!depth) return v === (i === center - (q >> 1) && b.active === actor ? tip : ink);
            return v === (depth > 1 && i !== center && roles[b.active]!.load === color ? stamp : color);
          })
        )
          return false;
        continue;
      }
      const stacked = b.positions.flatMap((site, i) => (site === n && i !== actor ? [i] : []));
      if (stacked.length) {
        const lower = stacked[0]!,
          base = roles[lower]!.ink;
        if (!b.delivery!.support || stacked.length !== 1) return false;
        if (expanded) {
          if (
            !p.every((v, i) => {
              if (corners.includes(i)) return v === (goal?.ink === base ? tip : (material ?? color));
              const x = i % q,
                y = Math.floor(i / q),
                depth = Math.min(x, y, q - 1 - x, q - 1 - y);
              if (!depth) return v === (i === center - (q >> 1) && b.active === lower ? tip : base);
              return (
                v ===
                (i === center && b.active === actor
                  ? tip
                  : depth === 1 &&
                      diagonals.includes(i) &&
                      (x === 1 || x === q - 2) &&
                      (y === 1 || y === q - 2)
                    ? stamp
                    : ink)
              );
            })
          )
            return false;
          continue;
        }
        const ring = p.filter((_, i) => !corners.includes(i) && !filled.includes(i));
        if (
          !corners.every((i) => p[i] === (material ?? color)) ||
          !diagonals.every((i) => p[i] === stamp) ||
          !cross.every((i) => p[i] === ink) ||
          p[center] !== (b.active === actor ? tip : ink) ||
          ring.filter((v) => v === tip).length !== Number(b.active === lower) ||
          ring.some((v) => v !== base && v !== tip)
        )
          return false;
        continue;
      }
      const focus = actor === b.active ? tip : ink;
      if (
        !p.every(
          (v, i) =>
            v ===
            (corners.includes(i)
              ? goal
                ? goal.ink === ink
                  ? tip
                  : goal.ink
                : (material ?? (links?.door === n ? links.patterns[n]![0] : color))
              : i === center
                ? focus
                : ink),
        )
      )
        return false;
    } else if (b.delivery!.links?.patterns[n] && color === b.delivery!.ground[n]) {
      const links = b.delivery!.links!;
      const expected = links.door === n && linkOpen(b, links) ? links.open! : links.patterns[n]!;
      if (!expected.every((v, i) => p[i] === v)) return false;
    } else if (
      material !== undefined &&
      (color === (b.delivery!.support ? b.delivery!.ground[n] : floor) || color === material)
    ) {
      if (color === material && q > 5) {
        if (
          !p.every(
            (v, i) =>
              v ===
              (filled.includes(i)
                ? tip
                : material === roles[b.active]!.load && diagonals.includes(i)
                  ? stamp
                  : material),
          )
        )
          return false;
      } else if (!matches(p, material, color === material ? filled : cross, tip)) return false;
    } else if (goal && color === goal.floor) {
      if (!matches(p, tip, token, goal.ink)) return false;
    } else if (color === roles[b.active]!.load) {
      if (!matches(p, color, diagonals, stamp)) return false;
    } else if (!all(p, color)) return false;
  }
  return true;
}

// Only an initial load can hide an unobserved material. Once uncovered,
// its substrate is an observation, and a later disagreement is a refutation.
export function exposeGround(before: Board, expected: Board, rows: NativeRows): Board | undefined {
  const delivery = before.delivery;
  if (!delivery || !expected.delivery || expected.active !== before.active) return;
  const actor = expected.active,
    n = expected.positions[actor]!,
    role = expected.grid.roles[actor]!;
  if (
    before.positions.includes(n) ||
    before.cells[n] !== role.load ||
    !delivery.covered.includes(n) ||
    delivery.layers?.[n]?.length ||
    n === before.positions[actor]
  )
    return;
  const pixels = patch(rows, expected.grid, n);
  const { corners } = glyph(expected.grid.pitch);
  const surface = pixels[0];
  if (surface === undefined || !permitted(role, surface) || !corners.every((i) => pixels[i] === surface))
    return;
  const revised = {
    ...expected,
    cells: { ...expected.cells, [n]: surface },
    delivery: {
      ...expected.delivery,
      ground: { ...expected.delivery.ground, [n]: surface },
      covered: delivery.covered.filter((v) => v !== n),
    },
  };
  return confirmsDelivery(revised, rows) ? revised : undefined;
}

const walkable = (b: Board, actor: number, n: number) => permitted(b.grid.roles[actor]!, b.cells[n]);
export function advanceDelivery(b: Board, { actor, axis }: Intent): Board | undefined {
  const links = b.delivery!.links;
  const entry = b.positions[actor]! + axis;
  if (links?.door === entry && !linkOpen(b, links)) return;
  const target = links?.exits[entry] ?? entry,
    beyond = target + axis;
  const role = b.grid.roles[actor]!;
  const occupied = atSite(b, target);
  if (
    atSite(b, b.positions[actor]!) !== actor ||
    (links &&
      !permitted(role, b.cells[b.positions[actor]!]) &&
      b.grid.roles.some((r) => r.load === b.cells[b.positions[actor]!]))
  )
    return;
  const positions = b.positions.slice();
  let cells = b.cells,
    delivery = b.delivery!;
  if (delivery.pulls?.includes(actor)) {
    if (cells[entry] === role.load) return;
    if (occupied >= 0) {
      const support = delivery.support;
      if (
        !support?.pairs.some(([r, c]) => r === actor && c === occupied) ||
        b.positions.filter((n) => n === target).length !== 1
      )
        return;
      delivery = {
        ...delivery,
        support: { ...support, above: [actor, ...support.above.filter((i) => i !== actor)] },
      };
    } else if (!walkable(b, actor, target)) return;
    const from = b.positions[actor]!,
      behind = from - axis;
    if (cells[behind] === role.load) {
      const destination = links?.exits[from] ?? from;
      if (
        destination !== from &&
        (positions.includes(destination) || cells[destination] !== delivery.ground[destination])
      )
        return;
      cells = { ...cells, [behind]: delivery.ground[behind]!, [destination]: role.load };
    }
  } else if (occupied >= 0 && (!links || cells[target] !== role.load)) {
    if (
      b.positions.filter((n) => n === target).length > 1 ||
      !delivery.support?.pairs.some(([rider, carrier]) => rider === actor && carrier === occupied)
    )
      return;
    delivery = {
      ...delivery,
      support: { ...delivery.support, above: [actor, ...delivery.support.above.filter((i) => i !== actor)] },
    };
  } else if (cells[target] === role.load) {
    if (links?.door === beyond && !linkOpen(b, links)) return;
    const carrier = positions.indexOf(beyond);
    if (
      carrier >= 0
        ? !links || !delivery.support?.pairs.some(([r, c]) => r === actor && c === carrier)
        : !walkable(b, actor, beyond)
    )
      return;
    // Restore the material the load was standing on, even when it was
    // itself a movable object. Rendering the top layer cannot erase a peer.
    const layers = { ...delivery.layers };
    const source = layers[target] ?? [];
    const exposed = source.at(-1) ?? delivery.ground[target]!;
    if (occupied >= 0 && delivery.support)
      delivery = {
        ...delivery,
        support: {
          ...delivery.support,
          above: [actor, ...delivery.support.above.filter((i) => i !== actor)],
        },
      };
    if (source.length > 1) layers[target] = source.slice(0, -1);
    else delete layers[target];
    if (cells[beyond] !== delivery.ground[beyond])
      layers[beyond] = [...(layers[beyond] ?? []), cells[beyond]!];
    delivery = { ...delivery, layers };
    cells = { ...cells, [target]: exposed, [beyond]: role.load };
  } else if (!walkable(b, actor, target)) return;
  positions[actor] = target;
  return { ...b, positions, cells, active: actor, delivery };
}

// Use the existing single-actor solver for both the delivery and its
// preparation. The helper needs no personal goal to have a useful action.
export async function planDelivery(b: Board, execution?: NativeExecution) {
  if (b.delivery!.support) return planSupports(b, advanceDelivery, execution);
  const { targets: targetsByRole, arrivals, owner } = b.delivery!,
    helper = 1 - owner,
    roles = b.grid.roles;
  const pieces = (board: Board, index: number) =>
    Object.keys(board.cells)
      .map(Number)
      .filter((n) => board.cells[n] === roles[index]!.load);
  const occupied = (board: Board, index: number) => [board.positions[index]!, ...pieces(board, index)];
  const solve = async (board: Board, actor: number, avoid?: number[], partial?: number[]) => {
    const foreign = roles.flatMap((r, i) =>
      i === actor ? [] : [board.positions[i]!, ...(permitted(roles[actor]!, r.load) ? [] : pieces(board, i))],
    );
    const loads = pieces(board, actor);
    const floor = new Set(
      Object.keys(board.cells)
        .map(Number)
        .filter((n) => (loads.includes(n) || walkable(board, actor, n)) && !foreign.includes(n)),
    );
    const start: RelayState = { actors: [board.positions[actor]!], loads, reflectors: [], supports: [] };
    const goal = roles[actor]!.goal;
    const model: RelayModel = {
      floor,
      water: new Set(),
      plate: null,
      gates: [],
      arms: [],
      trigger: '',
      goals: arrivals.includes(actor) ? [goal] : [],
      capacity: [1],
      controls: [relayAxes.map((axis) => ({ axis, action: String(axis) }))],
    };
    const targets = partial ?? targetsByRole[actor]!;
    const accept = (s: RelayState) =>
      avoid
        ? ![...s.actors, ...s.loads].some((n) => avoid.includes(n))
        : (!!partial || !arrivals.includes(actor) || s.actors[0] === goal) &&
          targets.every((n) => s.loads.includes(n));
    if (accept(start)) return [];
    const coupled = !avoid && (targetsByRole.flat().length > 1 || loads.length > targets.length);
    const estimate = coupled ? pushAssignment(targets.map((n) => pushDistances(floor, n))) : undefined;
    if (estimate && !estimate.admit(start)) return;
    const baseRank = (s: RelayState) =>
      avoid
        ? [...s.actors, ...s.loads].filter((n) => avoid.includes(n)).length
        : targets.filter((n) => !s.loads.includes(n)).length * 4;
    // Cheapest first. A strongly weighted assignment remains a fallback
    // when exploring all shorter prefixes is too expensive. Both searches
    // share the same expansion ceiling and use the same acceptance test.
    let spent = 0,
      exhausted = false;
    const search = (maxNodes: number, rank: (s: RelayState) => number) =>
      findRelayPlan(model, start, {
        singleStep: !coupled,
        maxNodes,
        signal: execution?.signal,
        yieldControl: execution?.yieldControl ?? (async () => {}),
        allowExpansion: () => {
          spent++;
          return true;
        },
        onExhausted: () => {
          exhausted = true;
        },
        objective: { accept, ...estimate, rank },
      });
    const budget = 4096;
    let path = estimate ? await search(budget / 2, estimate.lowerBound) : await search(budget, baseRank);
    if (!path && estimate && !exhausted && !execution?.signal?.aborted)
      path = await search(budget - spent, estimate.rank);
    return path?.map((step) => ({ actor, axis: Number(step.action) }));
  };
  const run = (steps: readonly Intent[], start: Board = b) => {
    let pose: Board | undefined = start;
    for (const step of steps) pose = pose && advanceDelivery(pose, step);
    return pose;
  };
  const satisfies = (state: Board | undefined, i: number) =>
    !!state &&
    (!arrivals.includes(i) || state.positions[i] === roles[i]!.goal) &&
    targetsByRole[i]!.every((n) => state.cells[n] === roles[i]!.load);
  const complete = (end: Board | undefined) => roles.every((_, i) => satisfies(end, i));
  // Relax exactly one role, keeping every other obstacle. The predicted
  // corridor must survive a real preparation and a replay on the full state.
  const assist = async (state: Board, who: number, peer: number, directAlreadyFailed = false) => {
    const obstacles = occupied(state, peer),
      corridor = new Set<number>();
    const relaxed = {
      ...state,
      positions: state.positions.map((n, i) => (i === peer ? -1 : n)),
      cells: { ...state.cells },
    };
    for (const n of pieces(state, peer))
      relaxed.cells[n] = state.delivery!.layers?.[n]?.at(-1) ?? state.delivery!.ground[n]!;
    return diagnoseAccess<Intent>({
      signal: execution?.signal,
      search: async (loose) =>
        !loose && directAlreadyFailed ? undefined : solve(loose ? relaxed : state, who),
      accepts: (steps) => satisfies(run(steps, state), who),
      conflict: (steps) => {
        let pose = relaxed,
          first = -1;
        for (const [i, t] of steps.entries()) {
          const next = advanceDelivery(pose, t);
          if (!next) return;
          for (const n of occupied(next, who)) {
            corridor.add(n);
            if (first === -1 && obstacles.includes(n)) first = i;
          }
          pose = next;
        }
        const sites = obstacles.filter((n) => corridor.has(n));
        if (first !== -1) return { sites, first };
      },
      repair: () => solve(state, peer, [...corridor]),
    });
  };
  const participants = roles.flatMap((_, i) => (arrivals.includes(i) || targetsByRole[i]!.length ? [i] : []));
  if (roles.length > 2 || participants.length > 1 || !arrivals.length) {
    // Try the cyclic order first. Recompute applicability after each task,
    // undo only the failing ordering and preserve the joint terminal test.
    const limit = Math.max(32, roles.length * roles.length * 2);
    let attempts = 0,
      partial = 0,
      preparations = 0;
    const compose = async (state: Board, open: number[]): Promise<Intent[] | undefined> => {
      if (!open.length) return complete(state) ? [] : undefined;
      for (let gap = 0; gap < roles.length; gap++) {
        const who = (state.active + gap) % roles.length;
        if (!open.includes(who)) continue;
        if (execution?.signal?.aborted || ++attempts > limit) return;
        const prefix = await solve(state, who);
        const middle = prefix && run(prefix, state);
        if (!prefix || !middle) continue;
        const rest = await compose(
          middle,
          open.filter((i) => i !== who),
        );
        if (rest) return [...prefix, ...rest];
      }
      // Whole jobs can be mutually blocked. Let a role leave one more
      // load on a site and then yield. Keep every previous obligation.
      for (const who of open) {
        const sites = targetsByRole[who]!;
        const held = sites.filter((n) => state.cells[n] === roles[who]!.load);
        if (sites.length - held.length + (arrivals.includes(who) ? 1 : 0) < 2) continue;
        for (const n of sites) {
          if (held.includes(n)) continue;
          if (execution?.signal?.aborted || ++attempts > limit) return;
          const prefix = await solve(state, who, undefined, [...held, n]);
          const middle = prefix && run(prefix, state);
          if (!prefix?.length || !middle || middle.cells[n] !== roles[who]!.load) continue;
          const rest = await compose(middle, open);
          if (rest) {
            partial++;
            return [...prefix, ...rest];
          }
        }
      }
      // A role may have to move an obstacle even when it has no direct
      // route of its own. Never commit the relaxed witness alone.
      for (const who of open)
        for (const peer of open) {
          if (who === peer) continue;
          if (execution?.signal?.aborted || ++attempts > limit) return;
          const fixed = await assist(state, who, peer, true);
          const prefix = fixed.steps;
          const middle = prefix && run(prefix, state);
          if (!prefix?.length || !middle) continue;
          const rest = await compose(
            middle,
            open.filter((i) => i !== who),
          );
          if (rest) {
            preparations++;
            return [...prefix, ...rest];
          }
        }
    };
    const steps = await compose(b, participants);
    return steps
      ? {
          diagnosis:
            partial || preparations
              ? { kind: 'interleaved' as const, partial, preparations }
              : { kind: 'direct' as const },
          steps,
        }
      : { diagnosis: { kind: 'unresolved' as const, stage: 'replay' as const }, steps: undefined };
  }
  return assist(b, owner, helper);
}
