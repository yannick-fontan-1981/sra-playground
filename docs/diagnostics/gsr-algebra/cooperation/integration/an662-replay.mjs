import { digest, step, comparable, progress } from './an469-native.mjs';
export const command = (s, e) => (e.point ? { id: 6, data: e.point } : s.commands[e.i]);
export function bank(s) {
  const cache = new Map();
  let calls = 0;
  async function run(commands) {
    const key = JSON.stringify(commands);
    if (cache.has(key)) return cache.get(key);
    let b = s.b,
      d;
    const after = [];
    for (const c of commands) {
      if (!comparable(s.b, b) || !b.availableActionIds.includes(c.id)) break;
      if (!d) {
        const launch = await s.run(c);
        d = launch.d;
        b = launch.end;
      } else b = await step(d, c);
      calls++;
      after.push(digest(b));
    }
    const result = { after, pass: progress(s.b, b) && b.levelsCompleted > s.b.levelsCompleted };
    cache.set(key, result);
    return result;
  }
  return {
    run,
    get calls() {
      return calls;
    },
  };
}
export async function subsets(cache, path) {
  const successes = [];
  for (let mask = 1; mask < 2 ** path.length; mask++) {
    const indices = path.flatMap((_, i) => (mask & (1 << i) ? [i] : []));
    const r = await cache.run(indices.map((i) => path[i]));
    if (r.pass && r.after.length === indices.length) successes.push(indices);
  }
  return successes.sort((a, b) => a.length - b.length);
}
