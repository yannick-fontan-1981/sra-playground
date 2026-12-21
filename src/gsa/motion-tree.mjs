// Public rasters and commands only. Tracks are local to one uninterrupted episode.
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { WorldGraph } from './world-schema.mjs';
import { ontology } from './ontology.mjs';
import { enclosed } from './semantic-world.mjs';
import { movementBranches } from './world-contrast.mjs';

const plus = (p, d) => [p[0] + d[0], p[1] + d[1]];
const delta = (a, b) => [a[0] - b[0], a[1] - b[1]];
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const moves = (d) => d && (d[0] !== 0 || d[1] !== 0);
const pos = (p) => p.bbox.slice(0, 2);
const actionKey = (command) => JSON.stringify([command.id, command.data ?? null]);
function index(rows) {
  const groups = new Map();
  const limit = (rows.length * rows[0].length) / 3;
  const parts = geometricComponents(rows);
  const field = parts.find(
    (c) =>
      c.area > limit &&
      c.bbox[0] === 0 &&
      c.bbox[1] === 0 &&
      c.bbox[2] === rows[0].length - 1 &&
      c.bbox[3] === rows.length - 1,
  );
  const fills = [];
  for (const c of parts) {
    if (c.area > limit) continue; // Same large field guard as SemanticWorld.
    // Enclosed negative space can look like a passenger. Leave it unassigned
    // when it spans the inside of the frame and matches the exterior field.
    if (
      field &&
      c.color === field.color &&
      parts.some((p) => p.bbox.every((v, i) => c.bbox[i] === v + (i < 2 ? 1 : -1)) && enclosed(c, p))
    ) {
      fills.push(c.bbox);
      continue;
    }
    const key = JSON.stringify([c.color, c.mask]);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(c);
  }
  return { groups, fills };
}
function outside(a, b, p) {
  const [x, y, r, s] = p.bbox;
  return (
    r < Math.min(a.bbox[0], b.bbox[0]) ||
    s < Math.min(a.bbox[1], b.bbox[1]) ||
    x > Math.max(a.bbox[2], b.bbox[2]) ||
    y > Math.max(a.bbox[3], b.bbox[3])
  );
}
const center = (a, i) => a.bbox[i] + a.bbox[i + 2];
const distance = (a, b) => Math.abs(center(a, 0) - center(b, 0)) + Math.abs(center(a, 1) - center(b, 1));
function nearest(a, list) {
  return list.reduce((best, b) => (!best || distance(a, b) < distance(a, best) ? b : best), null);
}
export class MotionTree {
  #ids = 0;
  #pending;
  constructor(rows) {
    this.tick = 0;
    this.tracks = new Map();
    this.graph = new WorldGraph('t0', 0, ontology);
    this.#read(rows);
  }
  #read(rows, key) {
    this.size = [rows[0].length, rows.length];
    const prior = this.tracks,
      next = new Map(),
      ambiguous = [],
      unique = new Map();
    const graph = new WorldGraph('t' + this.tick, this.tick, ontology);
    const { groups, fills } = index(rows);
    this.unresolvedFills = fills;
    for (const [signature, group] of groups) {
      if (group.length !== 1) {
        ambiguous.push(group.map(pos));
        continue;
      }
      const [part] = group,
        old = prior.get(signature),
        id = old?.id ?? 'track/' + ++this.#ids;
      const step = old ? delta(pos(part), pos(old)) : null;
      const history = old?.history ?? new Map();
      if (step) history.set(key, { step, tick: this.tick });
      const track = { ...part, id, history, step };
      graph.node(id, 'component', { box: part.bbox, ink: part.color, step });
      next.set(signature, track);
      unique.set(id, track);
    }
    this.censored = new Map();
    for (const [sig, t] of prior)
      if (!next.has(sig)) this.censored.set(t.id, groups.has(sig) ? 'ambiguous' : 'missing');
    this.tracks = next;
    this.graph = graph;
    this.unique = unique;
    this.ambiguous = ambiguous;
    // Group by measured displacement. Keep one nearest parent per participating
    // component rather than counting all combinations as independent evidence.
    const moving = new Map(),
      fixed = [];
    for (const p of next.values()) {
      if (!p.step) continue;
      if (!moves(p.step)) {
        fixed.push(p);
        continue;
      }
      const k = p.step.join(',');
      if (!moving.has(k)) moving.set(k, []);
      moving.get(k).push(p);
    }
    const previous = this.links ?? [];
    this.links = [];
    const used = new Set();
    const bind = (a, b, since, priorAnchor) => {
      if (used.has(b.id)) return;
      used.add(b.id);
      const boundary = enclosed(b, a);
      const edge = graph.link(a.id, 'coMotion', b.id, since === this.tick ? 'observation' : 'memory');
      edge.observedAt = since;
      if (boundary) graph.echo(graph.link(b.id, 'enclosure', a.id), [edge]);
      const anchor =
        since === this.tick
          ? nearest(
              a,
              fixed.filter((p) => outside(a, b, p)),
            )
          : fixed.find((p) => p.id === priorAnchor);
      const frame = anchor
        ? 'external'
        : since === this.tick && fixed.length === 0 && moving.size === 1
          ? 'global-compatible'
          : 'uncertain';
      const link = {
        a: a.id,
        b: b.id,
        since,
        frame,
        anchor: anchor?.id,
        relations: boundary ? ['assembly', 'container'] : ['assembly'],
      };
      graph.link(b.id, 'partOf', a.id, 'hypothesis');
      if (anchor) graph.link(a.id, 'comparedWithMotionOf', anchor.id, 'control');
      this.links.push(link);
    };
    for (const group of moving.values()) {
      if (group.length < 2) continue;
      for (const b of group) {
        const candidates = group.filter((p) => p !== b && !enclosed(p, b));
        const containers = candidates.filter((a) => enclosed(b, a));
        const a = nearest(b, containers.length ? containers : candidates);
        if (a) bind(a, b, this.tick);
      }
    }
    // Retain a candidate during a pause, never through an identity break.
    for (const link of previous) {
      const a = unique.get(link.a),
        b = unique.get(link.b);
      if (a && b && !moves(a.step) && !moves(b.step)) bind(a, b, link.since, link.anchor);
    }
    this.stats = {
      unique: unique.size,
      ambiguous: ambiguous.reduce((n, g) => n + g.length, 0),
      moved: [...moving.values()].reduce((n, g) => n + g.length, 0),
      fixed: fixed.length,
      links: this.links.length,
      contained: this.links.filter((l) => l.relations.includes('container')).length,
    };
  }
  forecast(command) {
    if (this.#pending) throw Error('Missing feedback');
    const key = actionKey(command),
      single = [],
      questions = [];
    const leaves = (track, d) =>
      track.bbox.some((v, i) => v + d[i % 2] < 0 || v + d[i % 2] >= this.size[i % 2]);
    for (const t of this.unique.values()) {
      const motion = t.history.get(key);
      if (moves(motion?.step))
        single.push({
          id: t.id,
          at: pos(t),
          next: plus(pos(t), motion.step),
          outside: leaves(t, motion.step),
          learned: motion.tick,
        });
    }
    for (const link of this.links) {
      const a = this.unique.get(link.a),
        b = this.unique.get(link.b),
        anchor = this.unique.get(link.anchor);
      const motion = a.history.get(key);
      if (!moves(motion?.step)) continue;
      const d = motion.step;
      const alternatives = link.relations.map((r) => movementBranches(r, pos(b), d));
      // The material link, independent response and moving frame can agree.
      // Keep their predictions separate even when their positions coincide.
      const response = b.history.get(key);
      const question = {
        ...link,
        learned: motion.tick,
        from: pos(a),
        to: plus(pos(a), d),
        at: pos(b),
        alternatives,
        priorResponse: response?.tick ?? null,
        outside: leaves(a, d) || leaves(b, d),
        inertia: plus(pos(b), b.step),
        response: plus(pos(b), response?.step ?? [0, 0]),
        reference: anchor ? { fixed: pos(anchor), shifted: plus(pos(anchor), d) } : null,
      };
      const event = this.graph.node('motion/' + b.id, 'transformation', { due: this.tick + 1, question });
      for (const id of [a.id, b.id, link.anchor].filter(Boolean))
        this.graph.link(event, 'examines', id, 'expectation');
      questions.push(question);
    }
    const proposal = { at: this.tick, due: this.tick + 1, single, questions };
    this.#pending = { key, proposal: structuredClone(proposal) };
    return proposal;
  }
  observe(rows) {
    if (!this.#pending) throw Error('Forecast first');
    const { key, proposal } = this.#pending;
    this.#pending = null;
    this.tick++;
    this.#read(rows, key);
    const lookup = (id) => (this.unique.has(id) ? pos(this.unique.get(id)) : null);
    const single = proposal.single.map((p) => ({
      ...p,
      actual: lookup(p.id),
      unknown: this.censored.get(p.id),
    }));
    const questions = proposal.questions.map((q) => {
      const a = lookup(q.a),
        b = lookup(q.b),
        ref = lookup(q.anchor);
      const [joint, still] = q.alternatives[0].models;
      const prediction = !b
        ? 'unknown'
        : same(b, joint.position)
          ? 'joint'
          : same(b, still.position)
            ? 'fixed'
            : 'other';
      const witness = !ref
        ? 'unknown'
        : same(ref, q.reference.fixed)
          ? 'fixed'
          : same(ref, q.reference.shifted)
            ? 'shifted'
            : 'other';
      // A failed antecedent says nothing about the conditional transport model.
      const verdict =
        !a || !b
          ? 'unknown'
          : q.outside
            ? 'outside view'
            : !same(a, q.to)
              ? 'antecedent failed'
              : witness !== 'fixed'
                ? 'frame unresolved'
                : prediction === 'joint'
                  ? 'compatible'
                  : 'contradiction';
      return { ...q, actual: { a, b, ref }, prediction, witness, verdict };
    });
    return { single, questions };
  }
}
