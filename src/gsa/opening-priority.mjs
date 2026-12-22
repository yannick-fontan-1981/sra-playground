import { induce, inspect } from './applicability.mjs';
import { equal } from './learn-motion.mjs';
import { moves } from './observable-properties.mjs';
// Conditional suggestion for an experiment. One nomination per legal action.
// Equal vectors are one alternative even if several rules realize it.
function proposals(r) {
  const unique = new Map();
  for (const [id, v] of Object.entries(r.programs)) {
    if (unique.has(v.join())) continue;
    const t = { ...r.t };
    for (const k of [
      'extent',
      'unit',
      'wide',
      'short',
      'pitch',
      'stride',
      'gap',
      'reverse',
      'adjacent',
      'pointer',
    ])
      t['via/' + k] = !!r.programs[k] && equal(r.programs[k], v);
    unique.set(v.join(), { id, v, t });
  }
  return [...unique.values()];
}
export function fitPriority(rows) {
  const training = [];
  for (const r of rows) {
    const options = proposals(r);
    for (const o of options)
      training.push({
        t: o.t,
        y: equal(o.v, r.actual) ? 1 : moves(r.actual) ? 0 : 2,
        w: 1 / options.length,
        ref: r.ref,
        f: r.f,
      });
  }
  const tree = induce(training);
  if (tree.interrupted) throw Error('budget');
  return tree;
}
export function nominate(roles, model) {
  let best = null,
    geometry = null;
  for (const [i, r] of roles.entries()) {
    if ('actual' in r) throw Error('future');
    if (!geometry && r.programs.extent) geometry = { i, v: r.programs.extent };
    for (const o of proposals(r)) {
      const leaf = inspect(model.tree, o.t);
      if (!best || leaf.p > best.p)
        best = { i, v: o.v, id: o.id, p: leaf.p, path: leaf.path, support: leaf.support };
    }
  }
  return { best, geometry };
}
