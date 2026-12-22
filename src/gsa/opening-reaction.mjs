import { induce, inspect } from './applicability.mjs';

// Act on an observable consequence without requiring an exact metric
// prediction. All fields can be evaluated before any action in this scene.
export function sceneConditions(roles) {
  const a = roles.map((r) => r.t),
    first = a[0] ?? {};
  const directed = a.filter((t) => t.direction && !t.edge);
  return {
    point: !!first.point,
    targets: a.some((t) => t.targeted),
    direction: !!first.direction,
    alternative: !!first.hasPointer,
    vertical: !!first.vertical,
    empty: !a.length,
    sparse: a.length <= 4,
    crowded: a.length >= 10,
    unique: a.some((t) => t.uniqueSize),
    tiny: a.some((t) => t.tiny),
    twin: a.some((t) => t.pair),
    open: a.some((t) => t.open),
    regular: a.some((t) => t.dense && t.square && !t.oneAxis),
    clear: directed.some((t) => t.clear),
    blocked: directed.some((t) => t.contact),
    typicalFree: directed.some((t) => t.typical && t.clear),
    clearSquare: directed.some((t) => t.clear && t.square),
    collision: directed.some((t) => t.mixed),
    peer: directed.some((t) => t.axisPeer),
  };
}
export function fitReaction(rows) {
  const model = induce(rows);
  if (model.interrupted) throw Error('budget');
  const partitions = Map.groupBy(rows, (e) => inspect(model.tree, e.t));
  for (const [leaf, events] of partitions) {
    const sources = Map.groupBy(events, (e) => e.f);
    const rates = [...sources.values()].map((a) => (a.filter((e) => e.y === 1).length + 1) / (a.length + 2));
    leaf.chance = rates.reduce((s, v) => s + v, 0) / rates.length;
  }
  return { model, n: rows.length, prior: rows.filter((e) => e.y === 1).length / rows.length };
}
export function anticipate(roles, fit) {
  const conditions = sceneConditions(roles);
  const leaf = inspect(fit.model.tree, conditions);
  const defaultScore = conditions.direction || conditions.targets ? 1 : 0;
  return { p: leaf.chance, prior: fit.prior, path: leaf.path, sources: leaf.groups, defaultScore };
}
