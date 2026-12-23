import { timing } from './goal-views.mjs';
import { trigger, applies } from './local-trigger.mjs';
// Induce ordered pairs from the episode, without a game-specific alphabet.
// A pair is a subsequence, not necessarily consecutive.
export function temporalFacts(path, i) {
  const flags = timing(path, i);
  const labels = Object.keys(flags).filter((k) => flags[k]);
  const seen = new Set();
  const words = new Set();
  for (const j of path) {
    for (const k of seen) words.add('order/' + k + '/' + j);
    seen.add(j);
  }
  return [
    ...labels,
    ...path
      .slice(-3)
      .reverse()
      .map((j, k) => 'previous/' + (k + 1) + '/' + j),
    ...[...seen].map((k) => 'used/' + k),
    ...[...words],
  ];
}
export function temporalRule(examples, i) {
  const rows = examples.filter((e) => e.i === i);
  const pos = rows.filter((e) => e.pass).map((e) => temporalFacts(e.path, i));
  if (!pos.length) return null;
  const common = pos[0].filter((k) => pos.every((p) => p.includes(k)));
  const varying = new Set(pos.flat().filter((k) => !common.includes(k)));
  const neg = rows.filter((e) => !e.pass).map((e) => temporalFacts(e.path, i).filter((k) => !varying.has(k)));
  return trigger(common, neg);
}
export function interventionPaths(paths, commands, skip, need, i) {
  const pool = new Map();
  for (const p of paths)
    for (let k = 0; k <= p.length; k++)
      for (const j of commands) {
        const q = p.toSpliced(k, 0, j),
          key = q.join('/');
        if (q.length <= 7 && !skip.has(key))
          pool.set(key, { path: q, prediction: applies(need, temporalFacts(q, i)) });
      }
  const items = [...pool.values()];
  return [true, false].flatMap((v) => items.filter((e) => e.prediction === v).slice(0, 8));
}
