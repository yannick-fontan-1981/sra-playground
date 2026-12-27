import defaults from './grid-principles.json' with { type: 'json' };
import { expectedCoherences } from '../sic/expected-coherences.ts';
import { scan, unit, at, key } from './factors/scene.mjs';
import { survey, surveys } from './factors/grounds.mjs';

export { defaults };

// Finite positive closure per grounding. No inferred fact can seed its own proof.
export function close(facts, rules) {
  if (rules.length > 32) throw RangeError('rule budget');
  const known = new Set(facts), fired = [], predictions = new Map(), conflicts = new Set();
  const pending = new Set(rules);
  for (let progress = true; progress;) {
    progress = false;
    for (const r of pending) {
      if (!r.when.every(x => known.has(x))) continue;
      pending.delete(r);
      fired.push(r.id);
      if (!r.model) known.add(r.then);
      else {
        if (predictions.has(r.model) && predictions.get(r.model) !== r.then) conflicts.add(r.model);
        predictions.set(r.model, r.then);
      }
      progress = true;
    }
  }
  for (const model of conflicts) predictions.delete(model);
  return { facts, fired, conflicts: [...conflicts], predictions: Object.fromEntries(predictions),
    missing: [...pending].map(r => [r.id, r.when.filter(x => !known.has(x))]) };
}

export function examine(rows, available, book = defaults) {
  const frame = survey(scan(rows));
  if (!frame) return { goal: 'locate centre', candidates: [] };
  const { active, floor, d, phase, m } = frame;
  const anchor = { centre: active.source, tone: active.center, d, phase, floor };
  const candidates = [];
  for (const direction of [1,2,3,4]) {
    const command = 'ACTION' + direction;
    if (!available.includes(command)) continue;
    const cell = m.at(at(active.p, unit[direction]));
    const target = at(active.source, unit[direction], d);
    const facts = cell ? ['target', cell.flat ? 'flat' : 'textured',
      cell.center === floor ? 'sameTone' : 'otherTone'] : [];
    const proof = close(facts, book.rules);
    const terms = [['disponible', command], ...Object.entries(proof.predictions)
      .map(([model, effect]) => ['prévoit', model, command, effect])];
    const source = JSON.stringify(anchor);
    const pairs = new Map();
    if (book.strategy?.id === 'C13') {
      for (const q of expectedCoherences(source, terms.map(terms => ({source, terms})), 'C13')) {
        const [,a,b] = q.forecasts[0];
        pairs.set(JSON.stringify([a,b].sort()), q);
      }
    }
    candidates.push({ command, target, ...proof, pairs: [...pairs.values()] });
  }
  const best = candidates.filter(c => c.pairs.length).sort((a,b) => b.pairs.length-a.pairs.length)[0];
  return { anchor, candidates, selected: best?.command, origin: book.origin,
    goal: best ? best.pairs[0].forecasts[0] : 'find divergent predictions' };
}

export function observeCentre(plan, command, rows, credit = false) {
  const { d, phase, tone, centre } = plan.anchor;
  if (credit) return 'boundary';
  const matches = [...surveys(scan(rows), undefined, {d, phase, tones:[tone]})]
    .filter(t => t.active.center === tone);
  if (matches.length !== 1) return 'unreadable';
  const position = key(matches[0].active.source);
  if (position === key(centre)) return 'stay';
  return position === key(plan.candidates.find(c => c.command === command).target) ? 'step' : 'other';
}

// Restrict conclusions to this opening. Do not turn missing evidence into a negative label.
export function revise(plan, command, observed) {
  const test = plan.candidates.find(c => c.command === command);
  if (!test || ['boundary','unreadable'].includes(observed))
    return { command, observed, goal: 'rebind centre', status: 'suspended' };
  const rejected = [], compatible = [];
  for (const [model, effect] of Object.entries(test.predictions))
    (effect === observed ? compatible : rejected).push(model);
  const remaining = plan.candidates.filter(c => c !== test).map(c => {
    const effects = new Set(compatible.map(m => c.predictions[m]));
    return { command: c.command, prediction: effects.size === 1 ? [...effects][0] : undefined };
  });
  return { command, observed, rejected, compatible, remaining,
    status: !compatible.length ? 'gap' : rejected.length ? 'restricted' : 'open',
    goal: !compatible.length ? 'check identity, stride and direction' : 'test another direction' };
}

// Only valid for interventions from the identical opening, never successive moves.
export function reconsider(plan, trials) {
  const remaining = plan.candidates.filter(c => !trials.some(t => t.command === c.command));
  const rejected = new Map();
  for (const {command, observed} of trials) {
    const c = plan.candidates.find(c => c.command === command);
    if (!c) throw Error('unavailable intervention');
    if (['unreadable','boundary'].includes(observed)) continue;
    for (const [model, expected] of Object.entries(c.predictions)) {
      if (expected !== observed) rejected.set(model, {command, expected, observed});
    }
  }
  const options = remaining.map(c => {
    const pairs = c.pairs.filter(q => q.forecasts[0].slice(1,3).every(m => !rejected.has(m)));
    const effects = new Set(Object.entries(c.predictions).filter(([m]) => !rejected.has(m)).map(([,e])=>e));
    return {command:c.command, pairs, prediction:effects.size===1?[...effects][0]:null};
  });
  const next = options.filter(o => o.pairs.length).sort((a,b)=>b.pairs.length-a.pairs.length)[0];
  return {rejected:Object.fromEntries(rejected), options, next:next?.command,
    goal:next?.pairs[0].forecasts[0] ?? (options.some(o=>!o.prediction)?'review representation':'verify consensus')};
}
