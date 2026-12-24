// Bounded facts from a single public observation. Never infer semantics from an arity alone.
import { routing } from '../sic/gsa-catalog.mjs';
import patterns from '../sic/coherence-patterns.json' with { type: 'json' };
import { coherenceOperations } from '../sic/algebra/coherence-operations.ts';

const index = new Map(routing.queries.map((q) => [q.id, q]));
export const inventory = routing.queries.map(({ id, required, method }) => ({ id, required, method }));
const unique = (xs) => [...new Set(xs)];
const unary = (xs) => xs.map((x) => [x]);

export function session(rank = true, matches, source) {
  const matchLog=[];
  const calls = [],
    fired = [],
    opportunities = new Set();
  function ask(id, tables) {
    const query = index.get(id);
    const facts = query.method.startsWith('requetes.')
      ? { domain: unique(Object.values(tables).flat(2)), ...tables }
      : tables;
    // Exact task signature across the whole catalogue, then disambiguate by semantic intent.
    const options = routing.candidates(facts);
    for (const q of options) opportunities.add(q.id);
    if (!options.includes(query)) throw Error('Invalid public facts for ' + id);
    const result = routing.solve(facts, query.goal);
    if (
      result.status !== 'answer' ||
      result.steps.length !== 1 ||
      result.steps[0] !== id ||
      result.value?.interrupted
    )
      throw Error('Unresolved route ' + id);
    calls.push(id);
    return result.value;
  }
  function rows(id, facts) {
    return ask(id, facts)[0].rows;
  }
  function project(id, facts, variable) {
    const [{ columns, rows }] = ask(id, facts);
    const i = columns.indexOf(variable);
    if (i < 0) throw Error('Missing variable ' + variable);
    return unique(rows.map((r) => r[i]));
  }
  function probes(source, terms) {
    const facts = terms.map((terms) => ({ source, terms }));
    const options = patterns.flatMap(({ id }) => coherenceOperations(source, facts, id) ?? []);
    fired.push(...options.map((x) => x.id));
    return options;
  }
  return {
    ask, matches, matchLog, source,
    rows,
    project,
    probes,
    rank,
    receipt: () => ({ calls, ...(matchLog.length?{matches:matchLog}:{}), eligible: [...opportunities], fired: unique(fired) }),
  };
}

// Observe one actual (s,a,e) at a time. Distinguish disagreement, missing evidence and refutation.
export function assess(run, history, command, source, previous) {
  const entries = history.filter((x) => x.command === command).slice(-4);
  if (!entries.length) return;
  const contexts = [
    ['input', entries],
    ['after', entries.filter((x) => previous && x.previous === previous)],
    ['state', entries.filter((x) => x.source === source)],
  ];
  const votes = contexts.filter(([, xs]) => xs.length).map(([name, xs]) => [name, xs.at(-1).effect]);
  const pos = unary(votes.filter(([, e]) => e === 'change').map(([m]) => m));
  const neg = unary(votes.filter(([, e]) => e === 'still').map(([m]) => m));
  const conflict =
    run.rows('F08', {
      Pos: entries.some((x) => x.effect === 'change') ? [[command]] : [],
      Neg: entries.some((x) => x.effect === 'still') ? [[command]] : [],
    }).length > 0;
  const Mieux = votes.flatMap(([m], i) => votes.slice(0, i).map(([n]) => [m, n]));
  const [best] = run.rows('L01', {
    Modèle: votes.map(([m]) => [m]),
    Défini: [],
    Observé: [],
    Permis: [],
    Mieux,
  });
  const effect = run.rows('G03', { A: [best], B: neg }).length ? 'change' : 'still';
  return { effect, conflict, model: best[0], support: (effect === 'change' ? pos : neg).length };
}

export function choose(run, source, proposals) {
  // First regress the provisional goal over the predicted one-step transitions.
  const T = proposals.map(({ id, effect }) => ['here', id, effect]);
  const goals = run.project('R01', { T, G: [['advance']] }, 'a');
  if (!goals.length) return;
  const usable = run.project(
    'U03',
    {
      Appel: unary(goals),
      Requis: proposals.flatMap((p) => p.needs.map((k) => [p.id, k])),
      Fourni: proposals.flatMap((p) => p.have.map((k) => [p.id, k])),
    },
    'p',
  );
  const live = proposals.filter((p) => goals.includes(p.id) && usable.includes(p.id));
  if (!live.length) return;
  // Matched ablation. Same proposals and feasibility checks, stable enumeration order.
  if (!run.rank) return live[0];
  const terms = live.flatMap((p) => [
    ['disponible', p.id],
    ...p.for.map((m) => ['recommande', m, p.id]),
    ...p.for.map((m) => ['prévoit', m, p.id, 'advance']),
    ...p.against.map((m) => ['prévoit', m, p.id, 'miss']),
    ...(p.evidence ?? []),
  ]);
  const probes = run.probes(source, terms);
  const score = (p) =>
    Number(probes.some((x) => x.id === 'C24' && x.probe[1] === p.id)) +
    p.for.length -
    p.against.length +
    Number(probes.some((x) => x.id === 'C15' && x.probe[1] === p.id));
  const order = (f) => live.flatMap((a) => live.filter((b) => f(a) >= f(b)).map((b) => [a.id, b.id]));
  const frontier = run.project(
    'E5-14',
    { C: unary(live.map((p) => p.id)), Gain1: order(score), Gain2: order((p) => -p.cost) },
    'm',
  );
  const survivors = live.filter((p) => frontier.includes(p.id));
  // A conflict can motivate an experiment only after admissibility and dominance.
  return survivors.find((p) => probes.some((x) => x.id === 'C13' && x.probe[1] === p.id)) ?? survivors[0];
}
