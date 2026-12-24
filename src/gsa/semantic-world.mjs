import { WorldGraph } from './world-schema.mjs';
import { gauge } from './reachable.mjs';
const add = (map, key, value) => {
  if (!map.has(key)) map.set(key, []);
  map.get(key).push(value);
};
const anchor = (xs) =>
  xs.reduce((a, e) => (a.bbox[1] < e.bbox[1] || (a.bbox[1] === e.bbox[1] && a.bbox[0] < e.bbox[0]) ? a : e))
    .bbox;
const shape = (e) => JSON.stringify(e.mask);
export function enclosed(inner, outer) {
  const [l, t, r, b] = outer.bbox,
    [x, y, u, v] = inner.bbox;
  if (!(l < x && x <= u && u < r && t < y && y <= v && v < b)) return false;
  // A bounding box alone does not enclose anything.
  const w = r - l,
    h = b - t;
  return outer.mask.reduce((n, [i, j]) => n + Number(!i || !j || i === w || j === h), 0) === 2 * (w + h);
}
function changed(e, rows) {
  const [x, y] = e.bbox;
  return e.mask.some(([i, j]) => rows[y + j][x + i] !== e.palette_value);
}
export class SemanticWorld {
  constructor(active, memory = new Map(), ontology) {
    this.ontology = ontology;
    this.active = active;
    this.memory = memory;
    this.tick = 0;
    this.local = new Map();
  }
  observe(b) {
    // The common sensor and the controller may request the very same
    // measurement. A repeated raster with a new revision is a new event.
    if (this.measured === b.o) return this.graph;
    this.measured = b.o;
    const entities = b.o.entities,
      g = (this.graph = new WorldGraph(b.o.frame_hash, ++this.tick, this.ontology));
    const ids = (this.ids = new Map()),
      signatures = new Map(),
      shapes = new Map(),
      sizes = new Map();
    this.predictions = new Map();
    this.pending = [];
    this.routing = undefined;
    const counts = {},
      unresolved = new Set(),
      oversized = (b.rows.length * b.rows[0].length) / 3;
    let deferred = 0;
    for (const [i, e] of entities.entries()) {
      const id = g.node('e' + i, 'component', {
        ref: e.id,
        box: e.bbox,
        ink: e.palette_value,
        signature: e.signature,
        ambiguous: e.identity_ambiguous,
        area: e.area,
      });
      ids.set(e, id);
      unresolved.add(id);
      if (e.area <= oversized && e.mask.length) {
        add(signatures, e.signature, e);
        add(shapes, shape(e), e);
      }
    }
    const groups = new Map();
    for (const members of signatures.values()) {
      const set = g.node('p' + groups.size, 'population', { size: members.length });
      groups.set(set, members);
      for (const e of members) g.link(ids.get(e), 'instanceOf', set);
      if (members.length >= 2) add(sizes, members.length, set);
    }
    const echo = (a, r, z, proof = [], missing) => {
      const h = g.echo(g.link(a, r, z), proof, missing);
      counts[r] = (counts[r] ?? 0) + 1;
      for (const id of [a, z]) for (const x of groups.get(id) ?? []) unresolved.delete(ids.get(x));
      unresolved.delete(a);
      unresolved.delete(z);
      return h;
    };
    const forecast = (e, targets, h, contrast = []) => {
      const id = ids.get(e),
        kind = h.schema;
      // Only relative characteristics enter the shared memory.
      const k = [
        kind,
        e.area === targets[0].area ? 'same-size' : 'different-size',
        e.palette_value === targets[0].palette_value ? 'same-ink' : 'different-ink',
        targets.length === 1 ? 'one' : 'many',
      ].join('/');
      const local = JSON.stringify([k, e.signature, e.bbox, targets.map((t) => [t.signature, t.bbox])]);
      add(this.predictions, e, { id, targets, h, k, local, contrast });
    };
    for (const [group, xs] of groups) {
      if (xs.length === 2)
        for (const [a, b] of [xs, xs.toReversed()]) {
          const h = echo(
            ids.get(a),
            'twin',
            ids.get(b),
            g.index.get(ids.get(a)).filter((x) => x.object === group),
          );
          forecast(a, [b], h);
        }
    }
    // Equal cardinalities license a tentative relation. A repeated displacement
    // provides a distinct witness for each participant; otherwise leave a hole.
    for (const [n, sets] of sizes) {
      if (sets.length > 12) {
        deferred += sets.length;
        continue;
      }
      for (const a of sets)
        for (const z of sets) {
          if (a === z) continue;
          const left = groups.get(a),
            right = groups.get(z);
          const [l, t] = anchor(left),
            [r, u] = anchor(right);
          const dx = r - l,
            dy = u - t,
            locations = new Map(right.map((e) => [e.bbox.slice(0, 2).join(), e]));
          const target = left.map((e) => locations.get([e.bbox[0] + dx, e.bbox[1] + dy].join()));
          const resolved = locations.size === n && target.every(Boolean) && new Set(target).size === n;
          const pair = echo(a, 'equalCount', z, [], resolved ? 'occupancy' : 'assignment');
          if (!resolved) continue;
          for (const [i, e] of left.entries()) {
            const peer = target[i];
            const h = echo(ids.get(e), 'translation', ids.get(peer), pair.evidence);
            forecast(e, [peer], h, [target[(i + 1) % n]]);
          }
        }
    }
    for (const xs of shapes.values()) {
      if (xs.length < 3) continue;
      const odd = xs.filter((e) => signatures.get(e.signature).length === 1);
      if (odd.length !== 1) continue;
      const others = xs.filter((e) => e !== odd[0]);
      if (signatures.get(others[0].signature).length !== others.length) continue;
      const e = odd[0],
        group = g.index.get(ids.get(others[0]))[0].object;
      forecast(e, others, echo(ids.get(e), 'contrast', group));
    }
    // Check all local frames using a spatial index; no pairwise scan of a dense grid.
    const cells = new Map();
    for (const e of entities) add(cells, e.bbox.slice(0, 2).join(), e);
    for (const outer of entities) {
      const [l, t, r, bottom] = outer.bbox;
      if (r - l < 2 || bottom - t < 2 || outer.area > oversized || outer.area < 2 * (r - l + bottom - t))
        continue;
      for (let j = t + 1; j < bottom; j++)
        for (let i = l + 1; i < r; i++) {
          for (const e of cells.get(i + ',' + j) ?? []) {
            if (enclosed(e, outer)) forecast(e, [outer], echo(ids.get(e), 'enclosure', ids.get(outer)));
          }
        }
    }
    this.trace = {
      entities: entities.length,
      groups: groups.size,
      unresolved: unresolved.size,
      deferred,
      counts,
    };
    return g;
  }
  route(b, search, proposal) {
    if (!proposal) return;
    const g = this.graph,
      m = search.model,
      t = proposal.meta;
    const goal = g.node('goal', 'site', { site: t.target });
    if (!t.via) return;
    const station = g.node('via', 'station', { site: t.via, kind: t.roles[0] });
    for (const [component, id] of this.ids) {
      const [x, y, r, bottom] = component.bbox;
      for (const [site, point] of [
        [goal, m.target],
        [station, t.via.split(',').map(Number)],
      ]) {
        if (x >= point[0] && r < point[0] + m.n && y >= point[1] && bottom < point[1] + m.n)
          g.link(id, 'atSite', site);
      }
    }
    const aim = g.echo(g.link(station, 'stationTarget', goal, 'route'));
    const before = gauge(m, b.rows);
    this.trace.route = { phase: t.phase, mediator: !!before };
    if (!before) return;
    const display = g.node('remote', 'display', { shape: before.actual, paint: before.paint });
    const comparison = g.link(display, 'comparedWith', goal, 'gauge');
    const h = g.echo(g.link(station, 'stationDisplay', display, 'candidate'), [comparison]);
    aim.missing = 'dependence';
    if (t.phase === 'interact') this.routing = { h, m, before, cmd: proposal.id };
  }
  rate(x) {
    const { yes = 0, no = 0 } = this.memory.get(x.k) ?? {};
    const status = this.local.get(x.local)?.outcome;
    const support = (yes - no) / (yes + no + 2);
    return {
      schema: x.h.schema,
      key: x.k,
      yes,
      no,
      confidence: (yes + 1) / (yes + no + 2),
      status: status ?? 'open',
      weight:
        status === 'against' ? -1 : 1 / (1 + x.targets.length) + support + (x.contrast.length ? 0.5 : 0),
    };
  }
  rank(candidates, prior) {
    const options = candidates.map((x) => {
      const signals = (this.predictions.get(x.e) ?? [])
        .map((p) => this.rate(p))
        .sort((a, b) => b.weight - a.weight);
      const top = signals[0];
      return { x, top, score: x.rank + (x.veto ? 0 : (top?.weight ?? 0)) };
    });
    const selected = options.toSorted((a, b) => b.score - a.score)[0];
    this.trace.vote = {
      prior: prior.cmd,
      projected: selected.x.cmd,
      choices: options.map(({ x, top, score }) => ({ cmd: x.cmd, base: x.rank, top, score })),
    };
    return this.active ? selected.x : prior;
  }
  issue(e, cmd) {
    this.command = cmd;
    this.pending = this.predictions.get(e) ?? [];
    this.trace.tests = this.pending.map((x) => ({
      ...this.rate(x),
      from: x.id,
      to: this.ids.get(x.targets[0]),
      size: x.targets.length,
      control: this.ids.get(x.contrast[0]),
    }));
    if (this.routing?.cmd !== cmd) this.routing = undefined;
    this.trace.links = this.graph.edges.length;
    return this.trace;
  }
  review(b, next, effect, physical) {
    const g = this.graph;
    const complete =
      effect !== 'credit' &&
      next?.rows?.length === b.rows.length &&
      b.rows.every((r, i) => r.length === next.rows[i]?.length);
    const results = this.pending.map((x) => {
      const { targets, h, contrast } = x;
      const mixed = complete && contrast.some((e) => changed(e, next.rows));
      const outcome =
        !complete || mixed ? 'unknown' : targets.some((e) => changed(e, next.rows)) ? 'support' : 'against';
      h.status = outcome;
      if (outcome !== 'unknown') {
        const receipt = {
          frame: g.frame,
          command: this.command,
          tick: g.tick,
          after: next.o?.frame_hash,
          outcome,
        };
        this.local.set(x.local, receipt);
        const record = this.memory.get(x.k) ?? { yes: 0, no: 0 };
        record[outcome === 'support' ? 'yes' : 'no']++;
        record.last = receipt;
        this.memory.set(x.k, record);
      }
      return outcome;
    });
    const result = { results };
    if (this.routing) {
      const { h, m, before } = this.routing;
      const after =
        complete && ['arrival', 'remote-change'].includes(physical) ? gauge(m, next.rows) : undefined;
      if (after && before.target === after.target && before.want === after.want) {
        const distance = (v) => Number(v.actual !== v.target) + Number(v.paint !== v.want);
        result.gap = [distance(before), distance(after)];
        result.display =
          before.actual !== after.actual || before.paint !== after.paint ? 'support' : 'against';
      } else result.display = 'unknown';
      h.status = result.display;
    }
    this.pending = [];
    this.routing = undefined;
    return result;
  }
}
