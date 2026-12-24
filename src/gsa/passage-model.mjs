// Observe early crossings without interfering with Transfer. On subsequent
// boards carry the *roles*, never a route. Endpoint identity is independent
// of its pairing: the same endpoint can acquire another partner.
import { readPairedField, readPassageMark } from '../sic/paired-passage.ts';
import { parts, dirs } from './causal-relations.mjs';
import { move, only, range, same } from './skill-geometry.mjs';
import { plan } from './skill-planning.mjs';
const at = (p) => p.join();
const plus = ([x, y], d, n) => [x + dirs[d][0] * n, y + dirs[d][1] * n];
const place = (s) => s.actor.bbox.slice(0, 2);
const endpoints = (s) => [...s.pairs.flatMap((t) => t.frames), ...(s.unpaired ?? [])];
const signature = (s) =>
  s.pairs
    .map((t) =>
      t.frames
        .map((f) => at(f.point))
        .sort()
        .join('/'),
    )
    .sort()
    .join(';');
function marks(s, rows) {
  if (!s.flags.length) return [];
  const bottom = Math.min(...s.flags.map((t) => t.bbox[1]));
  const inks = new Set(
    parts(rows)
      .filter((p) => p.y >= bottom && p.w > s.pitch && p.h < s.pitch && p.size === p.w * p.h)
      .map((p) => p.ink),
  );
  const occupied = new Set(endpoints(s).map((f) => at(f.point)));
  occupied.add(at(s.goal.point));
  const [x0, y0] = place(s),
    q = s.pitch;
  const sites = [];
  for (let y = (y0 + q - 1) % q; y + q <= bottom; y += q)
    for (let x = (x0 + q - 1) % q; x + q <= rows[0].length; x += q) {
      const p = [x + 1, y + 1],
        ink = rows[y][x];
      if (!inks.has(ink) || occupied.has(at(p))) continue;
      const r = range(q);
      if (
        !r.every((i) =>
          [rows[y][x + i], rows[y + q - 1][x + i], rows[y + i][x], rows[y + i][x + q - 1]].every(
            (v) => v === ink,
          ),
        )
      )
        continue;
      const inside = new Set(rows.slice(y + 1, y + q - 1).flatMap((a) => a.slice(x + 1, x + q - 1)));
      if (inside.size > 1 && !inside.has(ink)) sites.push(at(p));
    }
  return sites;
}
function transit(s, rows, pos, d) {
  const neighbor = plus(pos, d, s.pitch);
  const entry = at(neighbor);
  for (const pair of s.pairs) {
    const i = pair.frames.findIndex((t) => at(t.point) === entry);
    if (i < 0) continue;
    const exit = pair.frames[1 - i],
      mark = readPassageMark(rows, exit);
    const direction = mark ? Number(mark.direction[0].slice(6)) : d;
    return { p: plus(exit.point, direction, s.pitch), ends: [entry, at(exit.point)], mark };
  }
  return { p: neighbor, ends: [] };
}
export function mapRoute(s, rows, covered, trials, sites, left) {
  const addresses = endpoints(s).map((f) => at(f.point));
  if (addresses.length > 16) return;
  const bits = (keys) =>
    keys.reduce((v, k) => {
      const i = addresses.indexOf(k);
      return i < 0 ? v : v | (1 << i);
    }, 0);
  const all = bits(addresses),
    goal = at(s.goal.point);
  const steps = new Map();
  const edges = (p) => {
    const k = at(p);
    if (!steps.has(k))
      steps.set(
        k,
        [1, 2, 3, 4].map((d) => ({ d, ...transit(s, rows, p, d) })),
      );
    return steps.get(k);
  };
  const available = sites.filter((k) => !trials.has(signature(s) + '|' + k));
  function search(probe) {
    return plan(
      { p: place(s), seen: bits([...covered]) },
      {
        left,
        id: (t) => at(t.p) + '/' + t.seen,
        goal: (t) => (probe ? available.includes(at(t.p)) : t.seen === all && at(t.p) === goal),
        expand: (t) =>
          edges(t.p).flatMap((e) => {
            const k = at(e.p);
            if (sites.includes(k) ? !probe || !available.includes(k) : !s.floor[k]) return [];
            const seen = probe ? 0 : t.seen | bits(e.ends);
            if (k === goal && seen !== all) return [];
            return [{ ...e, state: { p: e.p, seen } }];
          }),
      },
    );
  }
  const direct = s.unpaired?.length ? null : search(false);
  if (direct?.path?.length) return direct;
  if (!available.length) return;
  const experiment = search(true);
  if (experiment.path?.length) return { ...experiment, probe: true };
}
// Fit the coordinate system before interpreting the learned roles. Only
// the observation is projected. The sent direction is in physical axes.
const reflect = (rows) => rows.map((r) => [...r].reverse());
export function physicalDirection(d, mirrored) {
  if (!mirrored) return d;
  const [x, y] = dirs[d];
  return [1, 2, 3, 4].find((k) => dirs[k][0] === -x && dirs[k][1] === y);
}
export class PassageMap {
  boundary() {
    this.observing = false;
    this.mirrored = false;
    this.goal = null;
    this.stop = false;
    this.visited = new Set();
    this.trials = new Set();
    this.sites = null;
    this.sightings = [];
    this.first = null;
  }
  propose(b, control) {
    if (this.stop || !only(b, '12347', '1234')) return;
    let rows = this.mirrored ? reflect(b.rows) : b.rows;
    let s = readPairedField(rows, this.goal, this.known);
    if (!s && !this.goal) {
      rows = reflect(rows);
      s = readPairedField(rows, null, this.known);
      if (s) this.mirrored = true;
    }
    if (!s || s.flags.length < 2) return;
    this.goal = s.goal;
    const learning = !this.known?.outlet;
    if (learning) {
      this.first = s;
      // Transfer can read a directly visible field. When its projection
      // failed, acquire the same two crossing witnesses through the planner.
      if (!this.mirrored) {
        this.observing = true;
        return;
      }
    }
    this.sites ??= control === 'no-detours' ? [] : marks(s, rows);
    const result = mapRoute(s, rows, this.visited, this.trials, this.sites, b.left);
    const a = result?.path?.[0];
    if (!a) return;
    const touch = this.sites.includes(at(a.p));
    const hypothesis = touch
      ? 'revise-links'
      : a.ends.length
        ? 'transport-endpoint'
        : result.probe
          ? 'approach-marker'
          : 'cover-endpoints';
    const trace = {
      hypothesis,
      nodes: result.nodes,
      alternatives: result.alternatives,
      length: result.cost,
      covered: this.visited.size,
      learned: this.known?.outlet.refs.length ?? 0,
      ...(this.mirrored ? { reflected: true } : {}),
    };
    return {
      action: move(physicalDirection(a.d, this.mirrored)),
      trace,
      verify: (next, won) => {
        const after = this.mirrored ? reflect(next.rows) : next.rows;
        if (learning) this.observe({ rows }, move(a.d), { o: next.o, rows: after }, won);
        if (won) return true;
        const observed = readPairedField(after, s.goal, this.known);
        if (!observed || !same(place(observed), a.p)) {
          this.stop = true;
          return false;
        }
        if (touch) this.trials.add(signature(s) + '|' + at(a.p));
        const changed = signature(s) !== signature(observed);
        const expected = a.ends.filter((k) => !this.visited.has(k)).length;
        const flags = s.flags.filter(({ bbox: [x, y] }) => rows[y][x] !== after[y][x]).length;
        if (a.ends.length && expected !== flags) {
          this.stop = true;
          return false;
        }
        for (const k of a.ends) this.visited.add(k);
        return touch === changed;
      },
    };
  }
  listening() {
    return this.observing && !this.mirrored && !this.known?.outlet;
  }
  learnFromPeer({ before, after, trial, credit }) {
    if (!this.listening()) return;
    // The acting skill may have continued for many steps without asking
    // this map for another plan. Rebind to the actual departure.
    const s = readPairedField(before.rows, this.goal);
    if (!s || s.flags.length < 2) return;
    this.first = s;
    const n = this.sightings.length;
    this.observe(before, trial.action, after, credit);
    if (this.known?.outlet) return { learned: 'linked-outlets', evidence: this.known.outlet.refs };
    if (this.sightings.length > n) return { observed: 'crossing', count: this.sightings.length };
  }
  observe(b, command, next, won) {
    const s = this.first;
    if (!s || !command) return;
    if (won) {
      const unique = new Set(this.sightings.map((t) => t.ink));
      if (unique.size === 1 && new Set(this.sightings.map((t) => t.exit)).size >= 2) {
        this.known = {
          side: s.pitch - 2,
          actorPaint: s.actor.color,
          ground: s.ground,
          ref: next.o.observation_ref,
          completed: next.o.levels_completed,
          outlet: { ink: this.sightings[0].ink, refs: this.sightings.map((t) => t.ref) },
        };
      }
      return;
    }
    const d = Number(command.action_ref.slice(6));
    if (!dirs[d] || !d) return;
    const a = transit(s, b.rows, place(s), d);
    if (!a.mark) return;
    const f = readPairedField(next.rows, s.goal);
    if (f && same(place(f), a.p) && s.flags.some(({ bbox: [x, y] }) => b.rows[y][x] !== next.rows[y][x]))
      this.sightings.push({ ink: a.mark.ink, exit: a.ends[1], ref: next.o.observation_ref });
  }
}
