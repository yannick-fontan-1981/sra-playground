import { MotionTree } from './motion-tree.mjs';
import { response } from './causal-sensor.mjs';
import { applies, trigger } from './local-trigger.mjs';
const labels = [
  'changed',
  'translated',
  'lost-colour',
  'new-colour',
  'approach',
  'touch',
  'part',
  'align',
  'move',
  'joint',
  'appear',
  'vanish',
  'fewer',
  'more',
];
const mid = (b, k) => (b[k] + b[k + 2]) / 2;
// Only visible transitions. No duration, absolute position or colour index.
export function observed(before, after, previous = null) {
  const effect = response(before, after);
  if (!effect) return null;
  const facts = new Set(labels.filter((_, i) => effect.bits[i]));
  if (previous) {
    for (const [i, name] of labels.entries()) {
      if (previous.bits[i] && !effect.bits[i]) facts.add('end/' + name);
      if (!previous.bits[i] && effect.bits[i]) facts.add('start/' + name);
    }
    if (previous.n !== effect.n) facts.add(previous.n > effect.n ? 'weaker' : 'stronger');
  }
  const old = new MotionTree(before).tracks,
    now = new MotionTree(after).tracks;
  for (const [id, r] of now) {
    const p = old.get(id);
    if (!p) continue;
    for (const k of [0, 1]) {
      const v = mid(r.bbox, k) - mid(p.bbox, k);
      if (!v) continue;
      for (const [other, z] of now) {
        if (id === other || !old.has(other) || old.get(other).bbox.some((x, i) => x !== z.bbox[i])) continue;
        const d = (mid(z.bbox, k) - mid(r.bbox, k)) / v;
        if (d >= -0.5 && d < 0.5) facts.add('centred');
        if (d >= 0.5 && d < 1.5) facts.add('one-step-short');
        if (d < 0 && d >= -1) facts.add('crossed');
        if (r.bbox[k] <= z.bbox[k + 2] && r.bbox[k + 2] >= z.bbox[k]) facts.add('overlap');
        if (r.bbox[k] <= z.bbox[k] && r.bbox[k + 2] >= z.bbox[k + 2]) facts.add('covers');
      }
    }
  }
  return { effect, facts: [...facts].sort() };
}
// Retain a shared discriminant, never a feature specific to one positive.
export function predicate(samples) {
  const pos = samples.filter((x) => x.pass),
    neg = samples.filter((x) => !x.pass);
  if (pos.length < 2 || neg.length < 2) return null;
  const shared = pos[0].facts.filter((f) => pos.every((x) => x.facts.includes(f)));
  const forbidden = new Set(pos.flatMap((x) => x.facts).filter((f) => !shared.includes(f)));
  const need = trigger(
    shared,
    neg.map((x) => x.facts.filter((f) => !forbidden.has(f))),
  );
  if (
    !need ||
    need.every((f) => f.startsWith('!')) ||
    pos.some((x) => !applies(need, x.facts)) ||
    neg.some((x) => applies(need, x.facts))
  )
    return null;
  return need;
}

// Only like roles are compared. A trigger is a prediction made after A,
// before trying B. An absent source leaves the previous policy in charge.
const role = (id) => (id <= 4 ? 'move' : id === 6 ? 'point' : 'switch');
export function rulesFor(data, fold, commands, g) {
  if (!g) return [];
  const signature = [g.a, g.b].map((i) => role(commands[i].id)).join('/');
  return data
    .filter(
      (r) =>
        r.fold !== fold && r.split === 'development' && r.need && r.types.map(role).join('/') === signature,
    )
    .map((r) => ({ fold: r.fold, need: r.need }));
}
export function gate(geometry, rules, initial, reverse = false) {
  let before = initial,
    last = null;
  return (events, frame) => {
    const n = events.length;
    if (!geometry || !rules.length || events.some((e) => e.i !== geometry.a || !e.effect?.n)) return null;
    if (!n) return { i: geometry.a, kind: 'advance' };
    const sample = observed(before, frame, last);
    before = frame;
    last = sample?.effect;
    if (!sample) return null;
    const votes = rules.filter((t) => applies(t.need, sample.facts)).map((t) => t.fold);
    const ready = reverse ? !votes.length : !!votes.length;
    if (!ready && n >= 7) return null;
    return {
      i: ready ? geometry.b : geometry.a,
      kind: ready ? 'release' : 'advance',
      facts: sample.facts,
      votes,
    };
  };
}
