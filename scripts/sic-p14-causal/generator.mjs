import { createHash } from 'node:crypto';

export const families = ['delay', 'held', 'periodic', 'expiry', 'queue', 'stages', 'ambiguous'];
export const familyNames = {
  delay: 'Effet différé après relâchement',
  held: 'Maintien requis et révocation',
  periodic: 'Fenêtre périodique autonome',
  expiry: 'Expiration depuis création ou renouvellement',
  queue: 'File de deux contrôleurs',
  stages: 'Visibilité partielle et états intermédiaires',
  ambiguous: 'Délai ou commande active suivante',
};

/** Global bounds, identical in every subject input; none is a scenario's true law. */
export const capabilityBounds = Object.freeze({
  delay: [1, 8], period: [2, 12], width: [1, 6], queueService: [1, 6],
  controls: 2, maskPeriods: [2, 3], prepareDuration: [1, 2],
});

export function seededDraw(seed) {
  let word = seed >>> 0;
  return limit => {
    word = (word + 0x6d2b79f5) | 0;
    let value = Math.imul(word ^ word >>> 15, 1 | word);
    value ^= value + Math.imul(value ^ value >>> 7, 61 | value);
    return ((value ^ value >>> 14) >>> 0) % limit;
  };
}

const shuffle = (array, draw) => {
  for (let i = array.length - 1; i > 0; i--) {
    const j = draw(i + 1);
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
};

function publicCard(draw) {
  const identifiers = new Set();
  const opaque = () => {
    let id;
    do { id = 'x' + draw(2 ** 30).toString(36); } while (identifiers.has(id));
    identifiers.add(id);
    return id;
  };
  const controls = [opaque(), opaque()];
  const channels = { gate: opaque(), stage: opaque() };
  const prepareSteps = 1 + draw(3), crossDuration = 1 + draw(2), prepareDuration = 1 + draw(2);
  const actions = [];
  for (const control of controls) for (const value of [0, 1]) actions.push({ id: opaque(), kind: 'set', control, value, duration: 1 });
  for (const duration of [1, 2]) actions.push({ id: opaque(), kind: 'wait', duration });
  actions.push({ id: opaque(), kind: 'inspect', duration: 1 });
  actions.push({ id: opaque(), kind: 'prepare', duration: prepareDuration });
  actions.push({ id: opaque(), kind: 'cross', duration: crossDuration });
  actions.push({ id: opaque(), kind: 'reset', duration: 1 });
  return { controls, channels, actions: shuffle(actions, draw), prepareSteps, crossDuration,
    bounds: structuredClone(capabilityBounds) };
}

export function generateScenario(family, draw, { seed = 26112814, index = 0, negative = false } = {}) {
  if (!families.includes(family)) throw new Error(`Unknown causal P14 family ${family}`);
  const card = publicCard(draw), effectControl = draw(2);
  let worlds;
  if (family === 'delay' || family === 'held') {
    worlds = [{ kind: family, effectControl, delay: 2 + draw(4), visibility: 'full' }];
  } else if (family === 'periodic') {
    const period = 5 + draw(5);
    // Crossing checks both endpoints of each tick, so width must exceed duration.
    const width = card.crossDuration + 1 + draw(4 - card.crossDuration);
    worlds = [{ kind: 'periodic', period, width, phase: draw(period), visibility: 'full' }];
  } else if (family === 'expiry') {
    // Activation itself consumes one tick; arrival must strictly precede expiry.
    const width = card.crossDuration + 2 + draw(3 - card.crossDuration);
    worlds = [{ kind: 'expiry', effectControl, width, visibility: 'full' }];
  } else if (family === 'queue') {
    worlds = [{ kind: 'queue', service: [2 + draw(3), 2 + draw(3)], visibility: 'full' }];
  } else if (family === 'stages') {
    const maskPeriod = 2 + draw(2);
    worlds = [{ kind: 'stages', effectControl, delay: 3 + draw(3), visibility: 'masked',
      maskPeriod, maskPhase: draw(maskPeriod) }];
  } else {
    // The two causal accounts share exactly one public action card and start frame.
    worlds = shuffle([
      { kind: 'delay', effectControl, delay: 2 + draw(4), visibility: 'full' },
      { kind: 'next-command', effectControl, visibility: 'full' },
    ], draw);
  }
  const spec = {
    protocol: 'sic-p14-causal-v1', id: `p14-${family}-${negative ? 'bounded' : 'development'}-${index}`,
    family, seed, negative,
    budget: { actions: 48, ticks: 96, states: 100000 },
    public: card, worlds,
    expected: negative ? 'budget-insufficient' : 'crossing-feasible',
  };
  if (negative) {
    if (index % 2 === 0) {
      // Preparation consumes at least this many actions, leaving no crossing action.
      spec.budget.actions = card.prepareSteps;
      spec.budgetLimit = 'actions';
    } else {
      const preparation = card.actions.find(action => action.kind === 'prepare');
      // Even an already-open gate cannot fit the geometry within this tick budget.
      spec.budget.ticks = card.prepareSteps * preparation.duration + card.crossDuration - 1;
      spec.budgetLimit = 'ticks';
    }
  }
  return spec;
}

function stable(value) {
  if (Array.isArray(value)) return '[' + value.map(stable).join(',') + ']';
  if (value && typeof value === 'object') return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + stable(value[key])).join(',') + '}';
  return JSON.stringify(value);
}

/** Canonical under opaque renaming, command/world ordering and controller exchange. */
export function structuralSignature(spec) {
  const variants = [[0, 1], [1, 0]].map(permutation => {
    const actions = spec.public.actions.map(action => ({ kind: action.kind, duration: action.duration,
      ...(action.kind === 'set' ? { control: permutation[spec.public.controls.indexOf(action.control)], value: action.value } : {}) }));
    const worlds = spec.worlds.map(world => {
      const normalized = structuredClone(world);
      if (normalized.effectControl !== undefined) normalized.effectControl = permutation[normalized.effectControl];
      if (normalized.service) normalized.service = permutation.map(index => world.service[index]);
      return stable(normalized);
    }).sort();
    return stable({ actions: actions.map(stable).sort(), worlds, prepareSteps: spec.public.prepareSteps,
      crossDuration: spec.public.crossDuration, budget: spec.budget });
  }).sort();
  return createHash('sha256').update(variants[0]).digest('hex');
}

/**
 * First causal cycle. Positives and bounded negative diagnostics have separate
 * quotas. An independent oracle must still certify them before publication.
 */
export function generateCorpus({ count = 84, negativeCount = 14, seed = 26112814 } = {}) {
  for (const [name, value] of [['count', count], ['negativeCount', negativeCount]]) {
    if (!Number.isInteger(value) || value < 0 || value % families.length) throw new Error(`${name} must be a nonnegative multiple of ${families.length}`);
  }
  if (!Number.isInteger(seed) || seed < 0 || seed >= 2 ** 32) throw new Error('Invalid unsigned seed');
  const positive = [], negative = [], signatures = new Set(), rejections = {};
  const familySeeds = Object.fromEntries(families.map((family, index) => [family, (seed ^ Math.imul(index + 1, 0x9e3779b9)) >>> 0]));
  for (const family of families) {
    const draw = seededDraw(familySeeds[family]);
    rejections[family] = 0;
    for (const bounded of [false, true]) {
      const quota = (bounded ? negativeCount : count) / families.length;
      for (let index = 0; index < quota; index++) {
        let spec, signature, attempts = 0;
        do {
          if (++attempts > 10000) throw new Error(`Structural space exhausted for ${family}`);
          spec = generateScenario(family, draw, { seed: familySeeds[family], index, negative: bounded });
          signature = structuralSignature(spec);
          if (signatures.has(signature)) rejections[family]++;
        } while (signatures.has(signature));
        signatures.add(signature);
        (bounded ? negative : positive).push({ signature, spec });
      }
    }
  }
  return { protocol: 'sic-p14-causal-cycle-v1', seed, count, negativeCount, familySeeds,
    quotas: Object.fromEntries(families.map(family => [family, count / families.length])),
    diagnosticQuotas: Object.fromEntries(families.map(family => [family, negativeCount / families.length])),
    positive, negative, rejections };
}

/** Outside-quota relabelling and controller exchange for transfer checks. */
export function transformScenario(spec, variant = 1) {
  const result = structuredClone(spec);
  const oldControls = [...result.public.controls];
  const newControls = oldControls.map((_, i) => `control_${variant}_${i}`);
  const reverse = variant % 2 !== 0;
  result.public.controls = reverse ? [...newControls].reverse() : newControls;
  result.public.channels = { gate: `channel_${variant}_g`, stage: `channel_${variant}_s` };
  result.public.actions = result.public.actions.map((action, index) => ({ ...action,
    id: `command_${variant}_${result.public.actions.length - index}`,
    ...(action.control === undefined ? {} : { control: newControls[oldControls.indexOf(action.control)] }) })).reverse();
  if (reverse) for (const world of result.worlds) {
    if (world.effectControl !== undefined) world.effectControl = 1 - world.effectControl;
    if (world.service) world.service.reverse();
  }
  result.worlds.reverse();
  result.id += `-presentation-${variant}`;
  return result;
}
