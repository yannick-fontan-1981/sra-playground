import source from './world-ontology.json' with { type: 'json' };

function requireThat(value, field) {
  if (!value) throw new Error('Invalid ontology: ' + field);
}
function freeze(x) {
  if (x && typeof x === 'object') {
    for (const v of Object.values(x)) freeze(v);
    Object.freeze(x);
  }
  return x;
}
const unique = (xs) => Array.isArray(xs) && new Set(xs).size === xs.length;
const flags = new Set([
  'unobservable',
  'confounded',
  'otherOccupant',
  'publicInput',
  'isolated',
  'delayKnown',
  'vacancy',
  'arrival',
  'response',
  'goalIndicator',
]);
export function compileOntology(input) {
  const data = structuredClone(input);
  const { parents, relations, properties, schemas, defaults, trials, responses } = data;
  requireThat(data.version === 1 && data.source && parents.concept.length === 0, 'version/root');
  const closure = new Map(),
    stack = new Set();
  function lineage(type) {
    if (closure.has(type)) return closure.get(type);
    requireThat(
      Object.hasOwn(parents, type) &&
        !stack.has(type) &&
        unique(parents[type]) &&
        (type === 'concept' || parents[type].length),
      type,
    );
    stack.add(type);
    const all = new Set([type, ...parents[type].flatMap((p) => [...lineage(p)])]);
    stack.delete(type);
    closure.set(type, all);
    return all;
  }
  for (const type of Object.keys(parents)) lineage(type);
  const isA = (t, a) => closure.get(t)?.has(a) ?? false;
  for (const [id, p] of Object.entries(properties))
    requireThat(
      p.length === 2 && closure.has(p[0]) && ['tick', 'count', 'cell', 'palette'].includes(p[1]),
      id,
    );
  for (const [id, signature] of Object.entries(relations))
    requireThat(isA(id, 'relation') && signature.length === 2 && signature.every((t) => closure.has(t)), id);
  for (const [type, needs] of Object.entries(defaults))
    requireThat(closure.has(type) && unique(needs) && needs.every((x) => flags.has(x)), type);
  for (const [id, s] of Object.entries(schemas)) {
    const signature = relations[id];
    requireThat(
      signature &&
        s.condition === id &&
        signature[0] === s.from &&
        signature[1] === s.to &&
        unique(s.roles) &&
        s.roles.length === 2 &&
        s.roles.every((r) => isA(r, 'role')) &&
        (isA(s.expects, 'event') || isA(s.expects, 'outcome')) &&
        s.alternative &&
        s.source &&
        ['target', 'control'].includes(s.witness) &&
        s.scope === 'frame' &&
        unique(s.exceptions) &&
        s.exceptions.every((x) => flags.has(x)),
      id,
    );
  }
  for (const [role, p] of Object.entries(responses))
    requireThat(
      isA(role, 'role') && ['quiet', 'local', 'remote', 'linked', 'departure', 'occupancy'].includes(p),
      role,
    );
  for (const [id, t] of Object.entries(trials)) {
    const outputs = Object.values(t.predictions);
    requireThat(
      isA(id, 'event') &&
        Object.keys(t.arguments).length &&
        Object.values(t.arguments).every((x) => isA(x, 'entity')) &&
        unique(t.required) &&
        unique(t.exceptions) &&
        [...t.required, ...t.exceptions, t.witness].every((x) => flags.has(x)) &&
        !t.required.some((x) => t.exceptions.includes(x)) &&
        new Set(outputs).size >= 2 &&
        Object.entries(t.predictions).every(([k, v]) =>
          id === 'activationTest' ? responses[k] === v : ['on', 'off'].includes(v),
        ),
      id,
    );
  }
  freeze(data);
  function inherited(type, suspended = []) {
    return [...new Set([...lineage(type)].flatMap((t) => defaults[t] ?? []))].filter(
      (x) => !suspended.includes(x),
    );
  }
  // A missing endpoint leaves a query, never an asserted edge.
  function match(id, nodes, known = [], extra) {
    requireThat(Object.hasOwn(schemas, id) && nodes.length === 2, id);
    const s = schemas[id],
      bindings = {},
      missing = [];
    nodes.forEach((n, i) => {
      const role = s.roles[i];
      if (!n) missing.push(role);
      else {
        requireThat(isA(n.type, relations[id][i]) && n.id != null, role);
        bindings[role] = n.id;
      }
    });
    const need = extra ?? s.missing;
    if (need && !known.includes(need)) missing.push(need);
    return {
      id,
      version: data.version,
      bindings,
      missing,
      expects: s.expects,
      alternative: s.alternative,
      suspended: s.exceptions.filter((x) => known.includes(x)),
      witness: s.witness,
      source: s.source,
    };
  }
  function question(id, bindings = {}, observed = [], models) {
    requireThat(Object.hasOwn(trials, id), id);
    const t = trials[id],
      missing = t.required.filter((x) => !observed.includes(x));
    for (const [role, type] of Object.entries(t.arguments)) {
      const n = bindings[role];
      if (!n) missing.push(role);
      else requireThat(n.id != null && isA(n.type, type), role);
    }
    const blocked = t.exceptions.filter((x) => observed.includes(x));
    const predictions = Object.fromEntries(
      (models ?? Object.keys(t.predictions)).map((k) => {
        requireThat(Object.hasOwn(t.predictions, k), k);
        return [k, t.predictions[k]];
      }),
    );
    return {
      id,
      version: data.version,
      bindings,
      missing,
      blocked,
      predictions,
      witness: t.witness,
      ready: !missing.length && !blocked.length && new Set(Object.values(predictions)).size >= 2,
    };
  }
  return Object.freeze({ data, isA, inherited, match, question });
}
export const ontology = compileOntology(source);

// Facts are scoped to an instance, including corrections of earlier observations.
// A correction replaces a witness, never the independent evidence from other trials.
export class Beliefs {
  #records = new Map();
  #live(id, seen = new Set()) {
    const r = this.#records.get(id);
    if (!r || seen.has(id) || !r.valid) return false;
    return r.dependencies.every(
      ([k, version]) => this.#records.get(k)?.version === version && this.#live(k, new Set([...seen, id])),
    );
  }
  record(id, scope, question, answer, tick, depends = []) {
    const prior = this.#records.get(id);
    requireThat(!prior || (prior.scope === scope && tick >= prior.tick), id);
    requireThat(!depends.includes(id) && depends.every((x) => this.#live(x)), id);
    const valid =
      question.ready &&
      answer != null &&
      answer !== 'unknown' &&
      Object.values(question.predictions).includes(answer);
    const r = {
      scope,
      tick,
      question,
      answer,
      valid,
      version: (prior?.version ?? 0) + 1,
      dependencies: depends.map((k) => [k, this.#records.get(k).version]),
    };
    this.#records.set(id, freeze(structuredClone(r)));
    return this.status(scope);
  }
  status(scope) {
    const evidence = {};
    for (const [id, r] of this.#records)
      if (r.scope === scope && this.#live(id)) {
        for (const [k, v] of Object.entries(r.question.predictions)) {
          const e = (evidence[k] ??= { support: [], against: [] });
          e[v === r.answer ? 'support' : 'against'].push(id);
        }
      }
    for (const e of Object.values(evidence))
      e.state = e.support.length ? (e.against.length ? 'conflict' : 'support') : 'against';
    return evidence;
  }
}
