// All coordinates and scales are local to one observed scene. No action from a teacher.
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { framedPatterns } from '../logos-engine/v6-geometric-scene.ts';
import { cycleMoves, readCycleSymbol } from '../sic/inset-cycle-route.ts';
import { observedCommandKey as key } from '../sic/observed-command-frontier.ts';
const width = ([x, , r]) => r - x + 1,
  height = ([, y, , b]) => b - y + 1;
const inside = ([x, y, r, b], [i, j, u, v]) => i >= x && j >= y && u <= r && v <= b;
const at = ([x, y]) => x + ',' + y;
const patch = (rows, [x, y], n) => rows.slice(y, y + n).flatMap((r) => r.slice(x, x + n));
const differs = (a, b) => a.length !== b.length || a.some((x, i) => x !== b[i]);
function bodies(parts) {
  const out = [];
  const rectangles = parts.filter((p) => p.rectangular && p.area >= 4);
  for (const a of rectangles)
    for (const b of rectangles) {
      const [x, y, r, d] = a.bbox,
        [i, j, u, v] = b.bbox;
      if (!((x === i && r === u && d + 1 === j) || (y === j && d === v && r + 1 === i))) continue;
      const box = [x, y, Math.max(r, u), Math.max(d, v)];
      if (width(box) === height(box)) out.push({ box });
    }
  for (const a of parts)
    if (width(a.bbox) === height(a.bbox) && width(a.bbox) >= 3 && a.area === width(a.bbox) ** 2 - 1)
      out.push({ box: a.bbox, ink: a.color });
  return out;
}
export function field(rows, extended = false, infer = false) {
  const parts = geometricComponents(rows);
  if (parts.length > 180) return;
  const worlds = [];
  for (const { box, ink } of bodies(parts)) {
    const n = width(box),
      [x, y] = box;
    if (n < 3) continue;
    const border = [
      [x - 1, y],
      [x + n, y],
      [x, y - 1],
      [x, y + n],
    ].map(([u, v]) => rows[v]?.[u]);
    const support = (p) => border.filter((c) => c === p.color).length;
    const surface = parts
      .filter((p) => p.area >= 5 * n * n && inside(p.bbox, box))
      .sort((a, b) =>
        extended && support(a) && support(b) && inside(b.bbox, a.bbox) !== inside(a.bbox, b.bbox)
          ? inside(b.bbox, a.bbox)
            ? -1
            : 1
          : support(b) - support(a) || a.area - b.area,
      )[0];
    if (!surface) continue;
    const floor = surface.color;
    const grid = (i, j) => [x + Math.round((i - x) / n) * n, y + Math.round((j - y) / n) * n];
    const frames = new Map();
    for (const p of parts) {
      if (p.color === floor || p.rectangular || !inside(surface.bbox, p.bbox)) continue;
      const [i, j, u, v] = p.bbox;
      if (width(p.bbox) !== height(p.bbox) || ![n, n + 2].includes(width(p.bbox))) continue;
      const point = grid((i + u) / 2 - (n - 1) / 2, (j + v) / 2 - (n - 1) / 2);
      if (!inside(p.bbox, [...point, point[0] + n - 1, point[1] + n - 1]) || at(point) === at(box)) continue;
      const area = patch(rows, point, n);
      if (
        ink === undefined
          ? area.includes(floor) || new Set(area).size < 2
          : ink !== p.color || p.area !== 4 * (n - 1)
      )
        continue;
      frames.set(at(point), point);
    }
    if (frames.size !== 1 && (!infer || frames.size > 5)) continue;
    for (const target of frames.values()) {
      const tiles = new Map(),
        stations = [],
        kinds = new Map();
      for (let j = y % n; j + n <= rows.length; j += n)
        for (let i = x % n; i + n <= rows[0].length; i += n) {
          const point = [i, j],
            id = at(point);
          if (!inside(surface.bbox, [i, j, i + n - 1, j + n - 1])) continue;
          const colors = patch(rows, point, n),
            marks = colors.filter((c) => c !== floor);
          const rim =
            Math.abs(i - target[0]) + Math.abs(j - target[1]) === n &&
            marks.length <= n &&
            colors.every(
              (c, k) =>
                c === floor ||
                (Math.abs(i + (k % n) - target[0] - (n - 1) / 2) <= (n + 1) / 2 &&
                  Math.abs(j + Math.floor(k / n) - target[1] - (n - 1) / 2) <= (n + 1) / 2),
            );
          if (!rim && id !== at(box) && id !== at(target) && marks.length) {
            const mixed = new Set(marks).size >= 2;
            const isolated =
              marks.length > 1 &&
              colors.every(
                (v, i) => v === floor || (i % n > 0 && i % n < n - 1 && i >= n && i < n * (n - 1)),
              );
            if (
              (marks.length >= n * n * 0.75 && !(infer && frames.has(id) && mixed)) ||
              (!mixed && !(extended && isolated)) ||
              ink !== undefined
            )
              continue;
            kinds.set(id, infer && frames.has(id) ? 'embedded' : mixed ? 'compound' : 'inset');
            stations.push(point);
          }
          tiles.set(id, point);
        }
      if (stations.length > (infer ? 10 : 5) || !tiles.has(at(target)) || !tiles.has(at(box))) continue;
      worlds.push({
        n,
        tiles,
        target,
        stations,
        kinds,
        pos: [x, y],
        body: patch(rows, box, n),
        floor,
        surface: surface.bbox,
        ...(infer ? { split: ink === undefined, infer } : {}),
      });
    }
  }
  if (infer && worlds.length > 1) {
    const matching = worlds.filter((m) => m.split && gauge(m, rows));
    if (matching.length === 1) return { ...matching[0], hypotheses: worlds.length };
  }
  return worlds.length === 1 ? worlds[0] : undefined;
}
function path(m, from, to, avoid, inputs, blocked) {
  const q = [{ p: from, steps: [] }],
    seen = new Set([at(from), ...avoid.map(at)]);
  for (const { p, steps } of q) {
    if (at(p) === at(to)) return steps;
    for (const [action, dx, dy] of cycleMoves) {
      const command = inputs.find((x) => x.action_ref === action);
      if (!command || blocked.has(at(p) + '/' + action)) continue;
      const dest = [p[0] + dx * m.n, p[1] + dy * m.n];
      if (!m.tiles.has(at(dest)) || seen.has(at(dest))) continue;
      seen.add(at(dest));
      q.push({ p: dest, steps: [...steps, { dest, command }] });
    }
  }
}
export function routes(m, b, blocked, run) {
  const routes = [];
  const { target, stations, pos } = m;
  const direct = path(m, pos, target, stations, b.inputs, blocked);
  if (direct?.length && direct.length <= b.left) routes.push({ legs: 1, steps: direct });
  for (const s of stations) {
    const other = stations.filter((p) => p !== s);
    const first = path(m, pos, s, [target, ...other], b.inputs, blocked);
    const second = path(m, s, target, other, b.inputs, blocked);
    if (!first?.length || !second?.length || first.length + second.length > b.left) continue;
    const T1 = [[at(pos), at(s)]],
      T2 = [[at(s), at(target)]];
    if (!run.rows('S01', { T1, T2, Garde: m.tried.has(at(s)) ? [] : [[at(s)]] }).length) continue;
    routes.push({ legs: 2, station: s, boundary: first.length, steps: [...first, ...second] });
  }
  return routes;
}
// Search a graph of interactions, not a graph of longer walks. Stop at every
// encountered station. Never infer an effect just because there is a path.
export function chains(m, b, blocked, run) {
  const options = [],
    cache = new Map();
  const segment = (from, to) => {
    const edge = at(from) + '>' + at(to);
    if (!cache.has(edge))
      cache.set(
        edge,
        path(
          m,
          from,
          to,
          [m.target, ...m.stations].filter((p) => at(p) !== at(to)),
          b.inputs,
          blocked,
        ),
      );
    return cache.get(edge);
  };
  function extend(p, trail, steps, boundary) {
    const end = segment(p, m.target);
    if (end?.length && steps.length + end.length <= b.left) {
      options.push({
        steps: steps.concat(end),
        legs: trail.length + 1,
        boundary,
        station: trail[0],
        trail: trail.map(at),
        roles: trail.map((s) => m.kinds.get(at(s))),
      });
    }
    if (trail.length >= 4) return;
    for (const station of m.stations) {
      if (m.tried.has(at(station)) || trail.includes(station)) continue;
      const next = segment(p, station);
      if (next?.length && steps.length + next.length < b.left)
        extend(station, [...trail, station], steps.concat(next), boundary ?? next.length);
    }
  }
  extend(m.pos, [], []);
  const proofs = new Map();
  return options.filter((r) => {
    if (!r.station) return true;
    const via = r.trail;
    return via.every((s, i) => {
      const from = m.infer && i ? via[i - 1] : at(m.pos),
        to = via[i + 1] ?? at(m.target),
        edge = [from, s, to].join('/');
      if (!m.infer || !proofs.has(edge))
        proofs.set(edge, run.rows('S01', { T1: [[from, s]], T2: [[s, to]], Garde: [[s]] }).length > 0);
      return proofs.get(edge);
    });
  });
}
// Compare the independent display with the destination. Shape and scale are
// measured on this level. A changed yet unmatched display invites a return.
export function gauge(m, rows) {
  const parts = geometricComponents(rows),
    [x, y] = m.target,
    n = m.n,
    box = [x, y, x + n - 1, y + n - 1];
  const framed = framedPatterns(rows, parts),
    inner = framed.filter((f) => inside(f.bbox, box));
  if (inner.length === 1) {
    const a = inner[0],
      remote = framed.filter(
        (f) =>
          !inside(m.surface, f.bbox) && (m.infer || f.color === a.color) && f.mask.length === a.mask.length,
      );
    if (remote.length === 1)
      return {
        actual: JSON.stringify(remote[0].mask),
        target: JSON.stringify(a.mask),
        ...(m.infer ? { paint: remote[0].color, want: a.color, role: 'framed' } : {}),
      };
  }
  const pixels = patch(rows, m.target, n),
    palette = [...new Set(pixels)].sort(
      (a, b) => pixels.filter((x) => x === b).length - pixels.filter((x) => x === a).length,
    );
  if (palette.length !== 3) return;
  const anchors = parts.filter(
    (p) =>
      p.rectangular &&
      (p.area > 1 || (m.infer && p.color !== palette[0])) &&
      width(p.bbox) === height(p.bbox) &&
      inside(box, p.bbox),
  );
  if (anchors.length !== 1) return;
  const mark = anchors[0],
    scale = width(mark.bbox),
    side = Math.floor((n - 1) / scale);
  if (side < 2 || side > 5) return;
  const outside = parts.filter(
    (p) =>
      p.color === mark.color &&
      p.rectangular &&
      p.area > mark.area &&
      width(p.bbox) === height(p.bbox) &&
      !inside(m.surface, p.bbox),
  );
  if (outside.length !== 1) return;
  const read = (p) =>
    readCycleSymbol(rows, {
      symbol: { side, palette: palette.slice(1), point: p.bbox.slice(0, 2), scale: width(p.bbox) },
    });
  const target = read(mark),
    actual = read(outside[0]);
  if (!palette.slice(1).every((_, i) => actual.split(',').includes(String(i)))) {
    if (!m.infer || scale !== 1) return;
    const other = outside[0],
      origin = other.bbox.slice(0, 2),
      size = width(other.bbox);
    const swatch = patch(rows, origin, side * size);
    if (swatch.length !== (side * size) ** 2) return;
    const paints = [...new Set(swatch)].filter((c) => c !== mark.color);
    if (paints.length !== 2) return;
    const ground = rows[origin[1]]?.[origin[0] - 1];
    if (!paints.includes(ground)) return;
    const paint = paints.find((v) => v !== ground);
    const want = palette.slice(1).find((x) => x !== mark.color);
    const current = readCycleSymbol(rows, {
      symbol: {
        side,
        palette: palette.slice(1).map((c) => (c === want ? paint : c)),
        point: origin,
        scale: size,
      },
    });
    return { actual: current, target, paint, want, role: 'inlaid' };
  }
  return {
    actual,
    target,
    ...(m.infer
      ? {
          paint: palette.slice(1).find((x) => x !== mark.color),
          want: palette.slice(1).find((x) => x !== mark.color),
        }
      : {}),
  };
}
function revisit(m, b, blocked, run) {
  if (!m.retry || at(m.retry) !== at(m.pos)) return;

  for (const p of m.tiles.values()) {
    if (p === m.target || m.stations.includes(p)) continue;
    const first = path(m, m.pos, p, [], b.inputs, blocked),
      back = path(m, p, m.pos, [], b.inputs, blocked);
    if (first?.length !== 1 || back?.length !== 1) continue;
    const tails = chains(m, b, blocked, run).filter((x) => x.steps.length + 2 <= b.left);
    const tail =
      tails.find((x) => x.trail.join('/') === m.plan?.join('/')) ??
      tails.sort((a, b) => a.steps.length - b.steps.length)[0];
    if (!tail || tail.steps.length + 2 > b.left) return;
    if (!run.rows('S01', { T1: [[at(m.pos), at(p)]], T2: [[at(p), at(m.pos)]], Garde: [[at(p)]] }).length)
      continue;
    if (run.ask('I07', { A: [[at(m.pos), at(p)]], B: [[at(p), at(m.pos)]] })[0].rows.length) continue;
    return {
      legs: tail.legs + 1,
      steps: [...first, ...back, ...tail.steps],
      boundary: 2,
      station: m.pos,
      trail: [at(m.pos), ...tail.trail],
      roles: ['retry', ...tail.roles],
    };
  }
}
// A repeated isolated mark may replenish a finite resource. Test it as a
// hypothesis by minimizing the longest unbroken span between such marks.
export function gapRisk(route) {
  const stops = route.trail.flatMap((site, i) =>
    route.roles[i] === 'inset' ? [1 + route.steps.findIndex((step) => at(step.dest) === site)] : [],
  );
  const waypoints = [0, ...stops, route.steps.length];
  return Math.max(...waypoints.slice(1).map((n, i) => n - waypoints[i]));
}
export class ContactSearch {
  blocked = new Set();
  turns = 0;
  offer(b, run, terms, bind) {
    if (!this.turns++ && cycleMoves.every(([a]) => b.o.available_action_refs.includes(a))) {
      this.model =
        field(b.rows, this.extended) ?? (this.infer ? field(b.rows, this.extended, true) : undefined);
      if (this.model) this.model.tried = new Set();
    }
    const m = this.model;
    if (!m || this.done) return;
    if (differs(patch(b.rows, m.pos, m.n), m.body)) {
      this.done = true;
      return;
    }
    const early = this.turns <= Math.max(3, Math.ceil((this.turns + b.left - 1) / 4));
    const options = (this.extended ? chains : routes)(m, b, this.blocked, run);
    if (!this.curiosity) options.sort((a, b) => a.legs - b.legs);
    const bridge = m.infer && early && new Set(m.kinds.values()).size >= 2 ? this.tree?.bridge() : undefined;
    const score = (spread) => (a, b) =>
      (early && this.curiosity
        ? (this.extended
            ? Number(b.roles.includes('compound')) - Number(a.roles.includes('compound')) ||
              new Set(b.roles).size - new Set(a.roles).size
            : 0) || b.legs - a.legs
        : 0) ||
      (this.extended && early && a.legs >= 3 && b.legs >= 3
        ? Number(a.roles[0] === 'compound') - Number(b.roles[0] === 'compound')
        : 0) ||
      (spread ? gapRisk(a) - gapRisk(b) : 0) ||
      a.steps.length - b.steps.length;
    const direct = options.sort(score(false)),
      prior = direct[0];
    const projected = bridge ? direct.toSorted(score(true)) : direct;
    const ordered = bridge && this.tree.enabled ? projected : direct;
    const vote = bridge &&
      prior && {
        bridge,
        prior: prior.trail,
        projected: projected[0].trail,
        span: [gapRisk(prior), gapRisk(projected[0])],
      };
    const repeat = this.extended ? revisit(m, b, this.blocked, run) : undefined;
    if (repeat) ordered.push(repeat);
    const locked = this.remaining?.length
      ? ordered.find((r) => r.trail?.join('/') === this.remaining.join('/'))
      : undefined;
    const r =
      repeat ??
      locked ??
      (this.lock ? (ordered.find((x) => at(x.station ?? []) === this.lock) ?? ordered[0]) : ordered[0]);
    if (!r) return;
    const { command, dest } = r.steps[0],
      id = key(command),
      goal = 'site/' + at(m.target);
    const phase = r.boundary === 1 ? 'interact' : r.steps.length === 1 ? 'contact' : 'approach';
    const role = 'reach/' + at(dest);
    terms.push(
      ['vise', role, goal],
      ['interaction', role, goal],
      ['commande', id],
      ['recommande', 'route', id],
    );
    bind(role, id);
    bind(id, id);
    if (r.station) {
      const site = 'via/' + at(r.station);
      terms.push(
        ['produit', role, site],
        ['requiert', goal, site],
        ['manque', site],
        ['partie', goal, site],
        ['offre', role, site],
        ['partie', goal, 'arrival'],
        ['offre', 'finish', 'arrival'],
      );
    } else if (m.applied) terms.push(['acquis', goal, m.applied], ['reste', goal, role]);
    else terms.push(['marque', role, 'frame'], ['marque', goal, 'frame']);
    const meta = {
      phase,
      ...(this.extended ? { trail: r.trail, roles: r.roles } : {}),
      early,
      legs: r.legs,
      ...(m.infer ? { hypotheses: m.hypotheses ?? 1, vote, locked: !!(repeat || locked || this.lock) } : {}),
      alternatives: ordered.map((x) => [x.legs, x.steps.length]),
      cost: r.steps.length,
      ...(this.extended ? { cycle: this.states?.size ?? 0, repeat: !!repeat } : {}),
      from: at(m.pos),
      dest: at(dest),
      target: at(m.target),
      via: r.station && at(r.station),
      prepared: m.applied,
    };
    return {
      id,
      meta,
      command,
      role,
      dest,
      p: {
        rule: 'investigate-contact',
        cost: r.steps.length,
        support: r.legs,
        command,
        program:
          r.legs > 2
            ? r.roles.concat('contact').join('/')
            : r.legs === 2
              ? 'approach/modify/contact'
              : 'approach/contact',
        operations: r.legs >= 2 ? ['P01', 'S01'] : ['P01'],
        test: (next) => !differs(patch(next.rows, dest, m.n), m.body),
      },
    };
  }
  observe(b, next, proposal, outcome, issued, run) {
    const m = this.model;
    if (!m || this.done) return;
    if (!issued) {
      this.lock = undefined;
      this.remaining = undefined;
      if (differs(patch(next.rows, m.pos, m.n), m.body)) this.done = true;
      return;
    }
    const { dest, command, meta } = proposal;
    if (outcome === 'credit') {
      this.done = true;
      return 'credit';
    }
    const here = patch(next.rows, dest, m.n),
      before = patch(b.rows, m.pos, m.n),
      old = patch(next.rows, m.pos, m.n);
    if (here.length !== before.length || old.length !== before.length) {
      this.done = true;
      return 'unknown';
    }
    const labels = m.body.map((_, i) => [String(i)]);
    const [full] = run.ask('H07', {
      A: labels,
      B: labels.filter((_, i) => here[i] === m.body[i]),
      Voisin: [],
    });
    if (!full.rows.length || !differs(old, before)) {
      this.lock = undefined;
      this.remaining = undefined;
      this.blocked.add(at(m.pos) + '/' + command.action_ref);
      if (differs(old, before)) {
        // Unique re-identification outside the predicted destination. Reject the edge.
        const locations = [...m.tiles.values()].filter((p) => !differs(patch(next.rows, p, m.n), m.body));
        if (
          locations.length === 1 &&
          this.blocked.size <= 10 &&
          at(locations[0]) !== at(dest) &&
          differs(patch(b.rows, locations[0], m.n), m.body)
        ) {
          m.pos = locations[0];
          m.applied = undefined;
          m.retry = undefined;
          return 'relocated';
        }
        this.done = true;
      }
      if (this.blocked.size > 10) this.done = true;
      return this.done ? 'unknown' : 'blocked';
    }
    if (m.retry && meta.phase === 'approach' && meta.via === at(m.retry)) {
      m.tried.delete(at(m.retry));
      m.retry = undefined;
    }
    m.pos = dest;
    this.remaining = meta.trail?.slice(meta.phase === 'interact' ? 1 : 0);
    this.lock = meta.phase === 'interact' ? undefined : meta.via;
    if (meta.phase === 'contact') {
      this.done = true;
      return 'arrival';
    }
    if (meta.phase !== 'interact') return 'moved';
    m.tried.add(at(dest));
    // A mark disappearing under the piece is occlusion, never proof of an effect.
    // Only report a remote change on a separate multicolour display.
    const remote = geometricComponents(b.rows).filter(
      (p) =>
        width(p.bbox) === height(p.bbox) &&
        width(p.bbox) >= 3 &&
        !p.rectangular &&
        !inside(m.surface, p.bbox) &&
        !inside(p.bbox, m.surface),
    );
    const reacted = remote.some((p) => {
      const a = patch(b.rows, p.bbox, width(p.bbox));
      return new Set(a).size >= 2 && differs(a, patch(next.rows, p.bbox, width(p.bbox)));
    });
    m.applied = at(dest);
    if (this.extended) {
      const start = gauge(m, b.rows),
        end = gauge(m, next.rows);
      m.plan = this.remaining;
      if (
        this.infer &&
        start &&
        end &&
        start.paint !== end.paint &&
        end.want != null &&
        end.paint !== end.want
      ) {
        this.inks ??= new Set();
        this.inks.add(start.paint);
        if (!this.inks.has(end.paint) && this.inks.size < 6) m.retry = dest;
      }
      if (start && end && start.target === end.target && start.actual !== end.actual) {
        this.states ??= new Set();
        this.states.add(start.actual);
        if (end.actual !== end.target && !this.states.has(end.actual) && this.states.size < 6) m.retry = dest;
      }
    }
    return reacted ? 'remote-change' : 'arrival';
  }
}
