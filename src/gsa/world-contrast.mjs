import { ontology, Beliefs } from './ontology.mjs';
import { scenes } from './world-families.mjs';
import patterns from '../sic/coherence-patterns.json' with { type: 'json' };

// Outside proposals can select a known relation. They cannot inject targeting logic.
export function principle(input) {
  if (
    !input ||
    !Object.hasOwn(scenes, input.relation) ||
    !['human', 'llm', 'induction'].includes(input.source) ||
    Object.keys(input).some((k) => !['relation', 'source'].includes(k))
  )
    throw Error('Invalid principle');
  return { ...input, pending: true };
}
export function questionFor(probe) {
  const pattern = patterns.find((p) => p.id === probe.id);
  if (!pattern) throw Error('Unknown coherence');
  const alternatives = Object.values(scenes).filter((s) => s.links.includes(pattern.id));
  const mode = probe.issued
    ? 'intervention'
    : probe.id === 'C12'
      ? 'observation'
      : probe.id === 'C25' && !probe.control
        ? 'release unavailable'
        : probe.ready
          ? 'deferred'
          : 'unbound';
  return {
    mode,
    alternatives: alternatives.map((s) => s.id),
    probe: probe.probe ?? pattern.essai,
    prediction: probe.predict ?? pattern.attente,
    control: (probe.ready && probe.control) || null,
  };
}

// A pair of matched conditions. In the reference condition x=reference and y=baseline.
// Predict y after x changes, BEFORE observing it. Numeric operations require compatible units.
const laws = {
  move: (y, x, r) => y + x - r,
  subtract: (y, x, r) => y - x + r,
  equal: (_, x) => x,
  on: () => 1,
  off: () => 0,
  toggle: (y) => 1 - y,
};
// A kinematic projection is conditional on the assumed movement. It carries
// no evidence of isolation or of the mechanism that produced the movement.
function project(scene, baseline, x, reference) {
  return laws[scene.rule](baseline, x, reference);
}
export function movementBranches(relation, position, delta) {
  const s = scenes[relation];
  if (
    s?.rule !== 'move' ||
    !['assembly', 'container'].includes(relation) ||
    ![position, delta].every((v) => Array.isArray(v) && v.length === 2 && v.every(Number.isSafeInteger))
  )
    throw Error('Invalid displacement');
  return {
    relation,
    question: s.question,
    models: [
      { model: s.expected, position: position.map((v, i) => project(s, v, delta[i], 0)) },
      { model: s.rival, position: [...position] },
    ],
  };
}
export function expect(
  relation,
  { a, b, reference, x, baseline, unit, referenceUnit, isolated, ambiguous, delay = 1, tick = 0 },
) {
  const s = scenes[relation];
  if (!Object.hasOwn(scenes, relation)) throw Error('Unknown relation');
  const scope = JSON.stringify([relation, a?.id, b?.id, unit, delay]);
  const blocked = (reason) => ({ scope, ready: false, reason });
  if (
    ![a, b].every((v) => v && typeof v.id === 'string' && v.id && ontology.isA(v.type, 'entity')) ||
    a.id === b.id
  )
    return blocked('binding');
  if (ambiguous || !isolated) return blocked('confounded');
  if (!Number.isSafeInteger(delay) || delay < 1 || !Number.isSafeInteger(tick) || tick < 0)
    return blocked('clock');
  if (![reference, x, baseline].every(Number.isFinite)) return blocked('unobserved');
  if (!unit || unit !== referenceUnit) return blocked('unit');
  if (
    (relation === 'condition' || ['on', 'off', 'toggle'].includes(s.rule)) &&
    ![baseline, x, reference].every((v) => v === 0 || v === 1)
  )
    return blocked('binary');
  if (['on', 'off'].includes(s.rule) && x !== 1) return blocked('direction');
  if (relation === 'condition' && baseline !== reference) return blocked('counterexample');
  if (x === reference) return blocked('no contrast');
  const next = project(s, baseline, x, reference);
  if (!Number.isFinite(next) || next === baseline) return blocked('no contrast');
  return {
    scope,
    ready: true,
    relation,
    start: tick,
    due: tick + delay,
    unit,
    bindings: [a.id, b.id],
    predictions: { [s.expected]: next, [s.rival]: baseline },
    follow: { [s.expected]: s.yes, [s.rival]: s.no },
  };
}
export function observe(q, { tick, value, unit, visible, confounded }) {
  if (!q.ready || tick !== q.due || !visible || unit !== q.unit || confounded || !Number.isFinite(value))
    return { answer: 'unknown' };
  const model = Object.keys(q.predictions).find((k) => q.predictions[k] === value);
  return model ? { answer: value, model, follow: q.follow[model] } : { answer: 'outside', value };
}

// The event log preserves corrections and provenance. Replay in order for versioned dependencies.
export class WorldEvidence {
  #beliefs = new Beliefs();
  #records = [];
  constructor(log = []) {
    for (const e of log) this.record(e);
  }
  record(entry) {
    const { id, question: q, observation: o, depends = [], source } = entry;
    if (!id || !source || !q.ready || !Number.isInteger(o.tick) || o.tick < q.due)
      throw Error('Missing provenance');
    const result = observe(q, o);
    const status = this.#beliefs.record(id, q.scope, q, result.answer, o.tick, depends);
    this.#records.push(structuredClone(entry));
    return { result, status };
  }
  revoke(source, tick) {
    const latest = new Map(this.#records.map((e) => [e.id, e]));
    const remove = [...latest.values()].filter((e) => e.source === source && !e.revoked);
    if (!Number.isSafeInteger(tick) || remove.some((e) => tick < e.observation.tick))
      throw Error('Invalid revision');
    for (const e of remove)
      this.record({ ...e, revoked: true, depends: [], observation: { tick, visible: false } });
    return remove.length;
  }
  status(scope) {
    return this.#beliefs.status(scope);
  }
  export() {
    return structuredClone(this.#records);
  }
}

// Four cells of the truth table must stay separate, even with sparse evidence.
export function implication(pairs) {
  const rows = pairs.filter((pair) => pair.length === 2 && pair.every((x) => typeof x === 'boolean'));
  const direction = (i) =>
    rows.some((x) => x[i] && !x[1 - i]) ? 'refuted' : rows.some((x) => x[i]) ? 'consistent' : 'unknown';
  return { necessary: direction(1), sufficient: direction(0), missing: pairs.length - rows.length };
}

// A coherence opens competing questions. A measurement must be supplied for each
// matching relation. A shared operand alone is never a typed measurement.
export function investigations(probe, measurements) {
  const q = questionFor(probe);
  return q.alternatives.map((id) => {
    const scene = scenes[id];
    const trial = measurements[id]
      ? expect(id, measurements[id])
      : { ready: false, reason: 'missing measurement' };
    return { scene, mode: q.mode, trial };
  });
}

// Project an intervention down a finite graph. Each branch is conditional on the
// explanations above it. An independent input or a later observation can restart it.
export function consequences(change, edges, maxDepth = 6) {
  if (!Number.isInteger(maxDepth) || maxDepth < 0 || maxDepth > 32) throw Error('Invalid depth');
  function expand({ a, reference, x, unit, tick }, ancestors) {
    if (x === reference) return [];
    return edges
      .filter((edge) => edge.a.id === a.id)
      .map((edge) => {
        const { b, relation } = edge;
        const link = { relation, from: a.id, to: b.id };
        if (ancestors.length >= maxDepth) return { ...link, reason: 'depth' };
        if (ancestors.includes(b.id) || b.id === a.id) return { ...link, reason: 'cycle' };
        if (
          a.type !== edge.a.type ||
          edges.some((other) => other !== edge && other.b.id === b.id && other.a.id !== a.id)
        )
          return { ...link, reason: 'confounded' };
        const trial = expect(relation, { ...edge, reference, x, referenceUnit: unit, tick });
        if (!trial.ready) return { ...link, reason: trial.reason };
        const branches = Object.entries(trial.predictions).map(([model, value]) => ({
          model,
          value,
          children: expand({ a: b, reference: edge.baseline, x: value, unit: edge.unit, tick: trial.due }, [
            ...ancestors,
            a.id,
          ]),
        }));
        return { ...link, trial, branches };
      });
  }
  return expand(change, []);
}
