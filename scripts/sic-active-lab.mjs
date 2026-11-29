import { createHash } from 'node:crypto';

/** Generated development habitat. Nothing here loads a native game or a sealed reserve. */
export const ACTIVE_FAMILIES = Object.freeze([
  { id: 'F1', name: 'unknown-permuted-motion' },
  { id: 'F2', name: 'ambiguous-receiver' },
  { id: 'F3', name: 'local-and-remote-effects' },
  { id: 'F4', name: 'joint-object-effects' },
  { id: 'F5', name: 'partially-observed-goal' },
  { id: 'F6', name: 'support-and-consumption' },
  { id: 'F7', name: 'rejected-material-placement' },
  { id: 'F8', name: 'same-prefix-different-commands' },
]);

const copy = value => structuredClone(value);
const mod = (n, size) => ((n % size) + size) % size;
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const factorNames = ['p0', 'p1', 'remote', 'selected', 'support', 'reserve'];

export function activeRandom(seed) {
  if (!Number.isSafeInteger(seed) || seed < 0 || seed > 0xffffffff) throw new RangeError('Seed must be uint32');
  let state = seed >>> 0;
  return upper => {
    if (!Number.isSafeInteger(upper) || upper < 1) throw new RangeError('Positive draw range required');
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ state >>> 15, 1 | state);
    value ^= value + Math.imul(value ^ value >>> 7, 61 | value);
    return ((value ^ value >>> 14) >>> 0) % upper;
  };
}

/** This identical grammar is available for every family; it does not select a true law. */
export function enumerateCommandHypotheses(publicConfig) {
  const out = [{ kind: 'swap' }, { kind: 'remote' }];
  for (const delta of [-2, -1, 1, 2]) {
    if (Math.abs(delta) >= publicConfig.size) continue;
    for (const receiver of ['selected', 0, 1]) {
      for (const kind of ['move', 'coupled', 'supported', 'resource']) out.push({ kind, receiver, delta });
    }
    for (const opposed of [false, true]) out.push({ kind: 'joint', delta, opposed });
  }
  // Equal ring displacements are one hypothesis, e.g. -1 and +2 on a three-site ring.
  const unique = new Map(out.map(model => [JSON.stringify({ ...model,
    ...(model.delta === undefined ? {} : { delta: mod(model.delta, publicConfig.size) }) }), model]));
  return [...unique.values()].map((model, index) => ({ ...model, id: 'law-' + index }));
}

export function goalHypotheses(_publicConfig) {
  return ['matching', 'crossed', 'either', 'occupied'].flatMap(kind => [null, 0, 1].map(remote => ({
    id: `goal-${kind}-${remote ?? 'any'}`, kind, remote,
    clauses: [{ field: kind, equals: true }, ...(remote === null ? [] : [{ field: 'remote', equals: remote }])],
  })));
}

/** Undefined means unobserved, never false. Relational facts are independent of colors/names. */
export function activeFacts(publicConfig, factors) {
  const [a, b] = publicConfig.destinations.map(destination => destination.site);
  const p0 = factors.p0, p1 = factors.p1;
  const complete = Number.isInteger(p0) && Number.isInteger(p1);
  return {
    matching: complete ? p0 === a && p1 === b : undefined,
    crossed: complete ? p0 === b && p1 === a : undefined,
    either: complete ? p0 === a || p1 === a : undefined,
    occupied: complete ? p0 !== p1 && [p0, p1].includes(a) && [p0, p1].includes(b) : undefined,
    remote: factors.remote,
  };
}

export function evaluateGoal(hypothesis, factors, publicConfig) {
  const facts = activeFacts(publicConfig, factors);
  if (facts[hypothesis.kind] === false || hypothesis.remote !== null && facts.remote !== undefined && facts.remote !== hypothesis.remote)
    return false;
  if (facts[hypothesis.kind] === undefined || hypothesis.remote !== null && facts.remote === undefined) return undefined;
  return true;
}

/** Public model prediction. An unknown needed factor yields undefined rather than a fabricated state. */
export function predictActive(publicConfig, factors, action, model = undefined) {
  const next = { ...factors };
  const move = (receiver, delta) => {
    const index = receiver === 'selected' ? next.selected : receiver;
    if (index !== 0 && index !== 1 || !Number.isInteger(next['p' + index])) return false;
    next['p' + index] = mod(next['p' + index] + delta, publicConfig.size);
    return true;
  };
  switch (action.kind) {
    case 'select': next.selected = action.subject; break;
    case 'support': if (next.support === undefined) return undefined; next.support = 1 - next.support; break;
    case 'recharge': next.reserve = 3; break;
    case 'inspect': case 'check': break;
    case 'command': {
      if (!model) return undefined;
      switch (model.kind) {
        case 'move': if (!move(model.receiver, model.delta)) return undefined; break;
        case 'coupled':
          if (next.remote === undefined || !move(model.receiver, model.delta)) return undefined;
          next.remote = 1 - next.remote; break;
        case 'supported':
          if (next.support === undefined) return undefined;
          if (next.support && !move(model.receiver, model.delta)) return undefined;
          break;
        case 'resource':
          if (next.reserve === undefined) return undefined;
          if (next.reserve > 0) {
            if (!move(model.receiver, model.delta)) return undefined;
            next.reserve--;
          }
          break;
        case 'joint':
          if (!move(0, model.delta) || !move(1, model.opposed ? -model.delta : model.delta)) return undefined;
          break;
        case 'swap':
          if (next.p0 === undefined || next.p1 === undefined) return undefined;
          [next.p0, next.p1] = [next.p1, next.p0]; break;
        case 'remote': if (next.remote === undefined) return undefined; next.remote = 1 - next.remote; break;
        default: throw new Error('Unknown public model kind: ' + model.kind);
      }
      break;
    }
    default: throw new Error('Unknown public action kind: ' + action.kind);
  }
  return next;
}

export function activeActions(publicConfig, observation) {
  const factors = observation.factors ?? observation;
  return [
    ...publicConfig.commands.map(command => ({ kind: 'command', command })),
    ...[0, 1].filter(subject => subject !== factors.selected).map(subject => ({ kind: 'select', subject })),
    { kind: 'support' },
    ...(factors.reserve === 3 ? [] : [{ kind: 'recharge' }]),
    ...(publicConfig.visibility.hiddenFactors.length ? [{ kind: 'inspect' }] : []),
    { kind: 'check' },
  ];
}

function observation(config, state, tick, prefix, inspected = false, verdict = null) {
  const hidden = new Set(inspected ? [] : config.visibility.hiddenFactors);
  const factors = Object.fromEntries(factorNames.filter(key => !hidden.has(key)).map(key => [key, state[key]]));
  return { ref: `${prefix}:o${tick}`, tick, factors, officialVerdict: verdict,
    materialPlacement: activeFacts(config, factors).occupied ?? null };
}

export function publicSpec(spec) { return copy(spec.publicSpec); }

export function createActiveWorld(spec, { prefix = 'episode' } = {}) {
  const config = copy(spec.publicSpec);
  let state = copy(spec.privateSpec.initial), tick = 0;
  let seen = observation(config, state, tick, prefix);
  return {
    observation: () => copy(seen),
    step(action) {
      if (tick >= config.budget) throw new Error('Active episode command budget exhausted');
      if (!action || typeof action.kind !== 'string') throw new TypeError('Action required');
      if (action.kind === 'command' && !config.commands.includes(action.command)) throw new Error('Unavailable command');
      if (action.kind === 'select' && ![0, 1].includes(action.subject)) throw new Error('Unknown selected subject');
      const before = copy(seen), model = action.kind === 'command' ? spec.privateSpec.laws[action.command] : undefined;
      const predicted = predictActive(config, state, action, model);
      if (!predicted) throw new Error('Incomplete evaluator state');
      state = predicted;
      tick++;
      const verdict = action.kind === 'check' ? (evaluateGoal(spec.privateSpec.goal, state, config) ? 'accepted' : 'rejected') : null;
      seen = observation(config, state, tick, prefix, action.kind === 'inspect', verdict);
      return { id: `${prefix}:r${tick}`, action: copy(action), before, after: copy(seen), cost: 1 };
    },
  };
}

function configFor(draw, size, sites, hiddenFactors, initial, commands) {
  const colors = [1 + draw(12), 20 + draw(12)], shapes = ['angular-' + draw(8), 'rounded-' + draw(8)];
  const config = { schema: 'sic-active-public-v1', size, commands,
    objects: [0, 1].map(index => ({ id: `object-${draw(1000000)}`, shape: shapes[index], color: colors[index] })),
    destinations: sites.map((site, index) => ({ id: `site-${draw(1000000)}`, site, shape: shapes[index], color: colors[index] })),
    visibility: { hiddenFactors }, budget: 96,
  };
  config.initial = observation(config, initial, 0, 'episode');
  return config;
}

function generateCase(family, seed, index, draw) {
  const size = 3 + draw(5), delta = (draw(2) ? 1 : -1) * (size % 2 ? 1 + draw(2) : 1);
  const site0 = draw(size), site1 = mod(site0 + 1 + draw(size - 1), size);
  const initial = { p0: draw(size), p1: draw(size), remote: draw(2), selected: 0, support: draw(2), reserve: draw(4) };
  const commands = draw(2) ? ['ACTION2', 'ACTION5'] : ['ACTION5', 'ACTION2'];
  let first = { kind: 'move', receiver: 'selected', delta }, second = { kind: 'remote' };
  let goal = { kind: draw(2) ? 'matching' : 'crossed', remote: draw(3) - 1 };
  if (goal.remote < 0) goal.remote = null;
  let hiddenFactors = [];
  if (family === 'F2') {
    const receiver = draw(2);
    first = { kind: 'move', receiver, delta };
    // The stationary peer is already at its required destination; the moving receiver remains unknown.
    const targets = goal.kind === 'matching' ? [site0, site1] : [site1, site0];
    initial['p' + (1 - receiver)] = targets[1 - receiver];
  } else if (family === 'F3') {
    first = { kind: 'coupled', receiver: 'selected', delta };
    goal.remote = draw(2);
  } else if (family === 'F4') {
    first = { kind: 'joint', delta, opposed: Boolean(draw(2)) };
    const turns = 1 + draw(size - 1), targets = goal.kind === 'matching' ? [site0, site1] : [site1, site0];
    initial.p0 = mod(targets[0] - turns * delta, size);
    initial.p1 = mod(targets[1] - turns * (first.opposed ? -delta : delta), size);
  } else if (family === 'F5') {
    hiddenFactors = draw(2) ? ['remote'] : ['p1', 'remote'];
    goal.remote = draw(2);
  } else if (family === 'F6') {
    first = { kind: draw(2) ? 'supported' : 'resource', receiver: 'selected', delta };
    initial.support = 0; initial.reserve = draw(2);
    hiddenFactors = draw(2) ? ['reserve'] : [];
  } else if (family === 'F7') {
    first = draw(2) ? { kind: 'swap' } : { kind: 'move', receiver: 'selected', delta };
    initial.p0 = site0; initial.p1 = site1;
    goal = { kind: 'crossed', remote: draw(3) === 0 ? null : draw(2) };
  } else if (family === 'F8') {
    first = { kind: 'move', receiver: 'selected', delta };
    second = { kind: 'move', receiver: 0, delta };
    initial.p0 = site0; initial.p1 = site1;
    goal = { kind: 'crossed', remote: null };
  }
  const config = configFor(draw, size, [site0, site1], hiddenFactors, initial, commands);
  // Input display order and physical binding are randomized independently.
  const binding = draw(2) ? [first, second] : [second, first];
  const laws = { [commands[0]]: binding[0], [commands[1]]: binding[1] };
  return { schema: 'sic-active-case-v1', id: `active-${family}-${seed}-${index}`, family, seed,
    publicSpec: config, privateSpec: { laws, goal, initial } };
}

/** Canonicalizes object renaming/permutation, command permutation, colors and ring isometries. */
export function activeMechanicalSignature(spec) {
  const config = spec.publicSpec, { initial, laws, goal } = spec.privateSpec, size = config.size;
  const variants = [];
  for (const swapped of [false, true]) for (const sign of [-1, 1]) for (let offset = 0; offset < size; offset++) {
    const point = value => mod(sign * value + offset, size);
    const inverse = value => mod(sign * (value - offset), size);
    const actor = index => swapped ? 1 - index : index;
    const transformedLaws = Object.values(laws).map(model => {
      if (['swap', 'remote'].includes(model.kind)) return [model.kind];
      if (model.kind === 'joint') {
        const vector = [model.delta, model.opposed ? -model.delta : model.delta];
        if (swapped) vector.reverse();
        return [model.kind, vector.map(value => mod(sign * value, size))];
      }
      return [model.kind, model.receiver === 'selected' ? 'selected' : actor(model.receiver), mod(sign * model.delta, size)];
    }).sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
    const accepted = [];
    for (let p0 = 0; p0 < size; p0++) for (let p1 = 0; p1 < size; p1++) for (const remote of [0, 1]) {
      const positions = [inverse(p0), inverse(p1)];
      if (swapped) positions.reverse();
      accepted.push(Number(evaluateGoal(goal, { p0: positions[0], p1: positions[1], remote }, config)));
    }
    variants.push(JSON.stringify({ size, destinations: config.destinations.map(destination => point(destination.site)).sort((a, b) => a - b),
      initial: { p0: point(initial['p' + actor(0)]), p1: point(initial['p' + actor(1)]), remote: initial.remote,
        selected: actor(initial.selected), support: initial.support, reserve: initial.reserve },
      hidden: config.visibility.hiddenFactors.map(key => swapped && /^p[01]$/.test(key) ? 'p' + actor(Number(key[1])) : key).sort(),
      laws: transformedLaws, accepted, budget: config.budget }));
  }
  return digest(variants.sort()[0]);
}

export function generateActiveCases({ seed = 26112841, perFamily = 10 } = {}) {
  if (!Number.isSafeInteger(seed) || seed < 0 || seed > 0xffffffff) throw new RangeError('Seed must be uint32');
  if (!Number.isSafeInteger(perFamily) || perFamily < 1 || perFamily > 1000) throw new RangeError('perFamily must be1..1000');
  const cases = [], rejectedDuplicates = [], seen = new Set();
  for (const [familyIndex, family] of ACTIVE_FAMILIES.entries()) {
    const familySeed = (seed + 1009 * (familyIndex + 1)) >>> 0, draw = activeRandom(familySeed);
    let accepted = 0;
    for (let index = 0; accepted < perFamily; index++) {
      if (index > perFamily * 1000) throw new Error('Mechanical quota exhausted');
      const spec = generateCase(family.id, familySeed, index, draw), signature = activeMechanicalSignature(spec);
      if (seen.has(signature)) { rejectedDuplicates.push({ id: spec.id, signature }); continue; }
      spec.signature = signature; seen.add(signature); cases.push(spec); accepted++;
    }
  }
  return { schema: 'sic-active-batch-v1', seed, perFamily, cases, rejectedDuplicates,
    familySeeds: Object.fromEntries(ACTIVE_FAMILIES.map((family, index) => [family.id, (seed + 1009 * (index + 1)) >>> 0])) };
}

/** Appearance twins preserve the laws and goal. They never count as new mechanics. */
export function transferActiveCase(spec, variant = 1) {
  if (!Number.isSafeInteger(variant) || variant < 1) throw new RangeError('Positive transfer variant required');
  const twin = copy(spec), size = twin.publicSpec.size, offset = 1 + variant % (size - 1);
  const reflect = variant % 2 ? 1 : -1;
  const point = value => mod(reflect * value + offset, size);
  twin.id = spec.id + '-transfer-' + variant;
  twin.transfer = { sourceId: spec.id, variant, kind: 'appearance', countedAsMechanic: false };
  twin.publicSpec.objects = twin.publicSpec.objects.map((object, index) => ({ ...object,
    id: `transfer-${variant}-object-${1 - index}`, shape: `variant-${variant}-${object.shape}`, color: object.color + 40 * variant }));
  twin.publicSpec.destinations = twin.publicSpec.destinations.map((destination, index) => ({ ...destination,
    id: `transfer-${variant}-destination-${1 - index}`, site: point(destination.site),
    shape: twin.publicSpec.objects[index].shape, color: twin.publicSpec.objects[index].color }));
  twin.privateSpec.initial.p0 = point(twin.privateSpec.initial.p0);
  twin.privateSpec.initial.p1 = point(twin.privateSpec.initial.p1);
  for (const model of Object.values(twin.privateSpec.laws)) if (model.delta !== undefined) model.delta *= reflect;
  twin.publicSpec.initial = observation(twin.publicSpec, twin.privateSpec.initial, 0, 'episode');
  twin.signature = activeMechanicalSignature(twin);
  return twin;
}
