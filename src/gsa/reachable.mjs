// All coordinates and scales are local to one observed scene. No action from a teacher.
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { cycleMoves } from '../sic/inset-cycle-route.ts';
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
export function field(rows) {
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
      .sort((a, b) => support(b) - support(a) || a.area - b.area)[0];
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
    if (frames.size !== 1) continue;
    const [target] = frames.values(),
      tiles = new Map(),
      stations = [];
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
          if (marks.length >= n * n * 0.75 || new Set(marks).size < 2 || ink !== undefined) continue;
          stations.push(point);
        }
        tiles.set(id, point);
      }
    if (stations.length > 5 || !tiles.has(at(target)) || !tiles.has(at(box))) continue;
    worlds.push({
      n,
      tiles,
      target,
      stations,
      pos: [x, y],
      body: patch(rows, box, n),
      surface: surface.bbox,
    });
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
export class ContactSearch {
  blocked = new Set();
  turns = 0;
  offer(b, run, terms, bind) {
    if (!this.turns++ && cycleMoves.every(([a]) => b.o.available_action_refs.includes(a))) {
      this.model = field(b.rows);
      if (this.model) this.model.tried = new Set();
    }
    const m = this.model;
    if (!m || this.done) return;
    if (differs(patch(b.rows, m.pos, m.n), m.body)) {
      this.done = true;
      return;
    }
    const early = this.turns <= Math.max(3, Math.ceil((this.turns + b.left - 1) / 4));
    const options = routes(m, b, this.blocked, run);
    if (!this.curiosity) options.sort((a, b) => a.legs - b.legs);
    const ordered = options.sort(
      (a, b) => (early && this.curiosity ? b.legs - a.legs : 0) || a.steps.length - b.steps.length,
    );

    const r = this.lock ? (ordered.find((x) => at(x.station ?? []) === this.lock) ?? ordered[0]) : ordered[0];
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
      early,
      legs: r.legs,
      alternatives: ordered.map((x) => [x.legs, x.steps.length]),
      cost: r.steps.length,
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
        program: r.legs === 2 ? 'approach/modify/contact' : 'approach/contact',
        operations: r.legs === 2 ? ['P01', 'S01'] : ['P01'],
        test: (next) => !differs(patch(next.rows, dest, m.n), m.body),
      },
    };
  }
  observe(b, next, proposal, outcome, issued, run) {
    const m = this.model;
    if (!m || this.done) return;
    if (!issued) {
      this.lock = undefined;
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
          return 'relocated';
        }
        this.done = true;
      }
      if (this.blocked.size > 10) this.done = true;
      return this.done ? 'unknown' : 'blocked';
    }
    m.pos = dest;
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
    return reacted ? 'remote-change' : 'arrival';
  }
}
