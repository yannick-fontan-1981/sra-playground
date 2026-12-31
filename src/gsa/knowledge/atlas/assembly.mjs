// Local port meanings for an episode. Nothing is added to the 900 forms.
// A wire changes the representation of a value in a stated frame. Charge
// it as a branch and identify it separately from the methods in the proof.
import { query } from './resolve.mjs';
import { signature } from './catalogue.mjs';
import { normalize } from './contracts.mjs';

const cache = new WeakMap();
const bank = 'walk.batches',
  staff = 'team.allocation';
const scopes = {
  [bank]: {
    output: bank,
    carry: 'walk.minimum',
    inputs: ['cell.links', 'cell.bank', 'bank.toll', 'bank.origin', 'bank.destination', 'supply.stock']
  },
  [staff]: {
    output: staff,
    carry: 'team.supports',
    inputs: ['skill.projections', 'skill.holders', 'skill.key', 'team.priority', 'team.jobs']
  }
};
export const localGoal = (term) => Object.hasOwn(scopes, term);

function link(id, types, out, inputs, output, compute) {
  const names = types.split(' ');
  return {
    id: 'wire.' + id,
    roles: names.map((type) => ({ type })),
    effect: { type: out },
    inputs: inputs.split(' '),
    output,
    guards: [],
    compute
  };
}
function views(atlas) {
  if (cache.has(atlas)) return cache.get(atlas);
  const byEffect = new Map(),
    types = new Map(),
    methods = new Map(),omitted = new Map();
  function port(k, type) {
    if (!type || (types.has(k) && types.get(k) !== type)) throw Error('Local term mismatch ' + k);
    types.set(k, type);
  }
  function add(rule) {
    if (rule.roles.length !== rule.inputs.length || rule.guards.length)
      throw Error('Invalid local rule ' + rule.id);
    if (!byEffect.has(rule.output)) byEffect.set(rule.output, []);
    byEffect.get(rule.output).push(rule);
    methods.set(rule.id, rule);
    port(rule.output, rule.effect.type);
    rule.roles.forEach((p, i) => port(rule.inputs[i], p.type));
  }
  function bind(name, inputs, output) {
    const f = atlas.find('id', name)[0];
    if (!f) {
      const spec=signature(name);
      omitted.set(output,name);
      port(output,spec.output);
      inputs.split(' ').forEach((s,i)=>port(s,spec.inputs[i]));
      return;
    }
    add({ ...f, inputs: inputs.split(' '), output });
  }
  bind('world.network.quotient', 'cell.links cell.bank', 'bank.links');
  add(
    link('arrival', 'edges seq', 'arcs', 'bank.links bank.toll', 'bank.entries', (links, price) => {
      if (links.some(([, j]) => !(price[j] >= 0))) return;
      return links.map(([i, j]) => [i, j, price[j]]);
    })
  );
  bind('reasoning.navigation.weighted', 'bank.entries bank.origin bank.destination', 'walk.minimum');
  add(
    link('oneRoute', 'r', 'rows', 'walk.minimum', 'walk.recipe', (n) =>
      Number.isSafeInteger(n) && n > 0 ? [[n]] : undefined
    )
  );
  bind('world.flow.demand', 'supply.stock walk.recipe', bank);
  bind('reasoning.factor.join', 'skill.projections skill.holders skill.key', 'team.supports');
  add(
    link(
      'jobHolders',
      'rows seq seq',
      'sets',
      'team.supports team.priority team.jobs',
      'team.eligibility',
      (matches, rank, roles) =>
        roles.map((role) =>
          rank.flatMap((a, i) => (matches.some(([, r, j]) => r === role && a === j) ? [i] : []))
        )
    )
  );
  bind('reasoning.constraints.inject', 'team.eligibility', staff);
  const catalogue = {
    size: methods.size,
    properties(term) {
      if (!types.has(term)) throw Error('Unknown local term ' + term);
      return { type: types.get(term) };
    },
    find(k, v) {
      return k === 'id' ? (methods.has(v) ? [methods.get(v)] : []) : (byEffect.get(v) ?? []);
    },
    scan(k, v) {
      return Array.from(methods.values()).filter((x) => (k === 'id' ? x.id === v : x.output === v));
    }
  };
  const result = { catalogue, methods, omitted };
  cache.set(atlas, result);
  return result;
}

export function assemble(atlas, profile, term, values, options) {
  const { catalogue, methods, omitted } = views(atlas),
    scope = scopes[term];
  const observations = new Map();
  let ticket = 0;
  for (const [key, v] of Object.entries(values)) {
    if (!scope.inputs.includes(key)) throw Error('Not a premise ' + key);
    const fact = {
      ticket: ++ticket,
      at: 0,
      until: 0,
      kind: 'assumption',
      value: normalize(catalogue.properties(key).type, v)
    };
    observations.set(key, [fact]);
  }
  const withdrawn = new Set(options.withdraw.filter((x) => methods.has(x)));
  // The same parental requirements apply when an operator appears deep
  // in a proof. A spatial premise never follows from an array alone.
  if (profile)
    for (const [id] of methods)
      if (!id.startsWith('wire.') && !['supported', 'hypothesis'].includes(profile(id).status))
        withdrawn.add(id);
  const q = query(catalogue, (k) => observations.get(k) ?? [], scope.output, {
    ...options,
    withdraw: [...withdrawn]
  });
  const a = q.answers[0],
    carry = q.proof.find((t) => t.term === scope.carry && t.status === 'found')?.value;
  const trace = q.proof.flatMap(
    (t) => t.methods?.map((x) => ({ term: t.term, via: x.id, status: x.status })) ?? []
  );
  const used = trace.flatMap((t) => (t.status === 'found' && !t.via.startsWith('wire.') ? [t.via] : []));
  return {
    answer: { ...a, carry },
    absent:q.proof.flatMap(t=>t.status==='missing'&&omitted.has(t.term)?[omitted.get(t.term)]:[]),
    used,
    trace,
    premises: q.dependencies.filter((k) => observations.has(k)),
    cost: q.cost
  };
}
