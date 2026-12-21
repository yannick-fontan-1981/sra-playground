// Search a minimal discriminating temporal coordinate. The output is a
// two-history explanation, not a physical interpretation of the hidden bit.
import { read, publish } from './an316-io.mjs';
const laws = read('AN388.json').result.map(({ code, refs, suffixes, single }) => {
  const fit = suffixes.filter((x) => x.observed != null);
  const candidates = Array.from({ length: Math.max(...fit.map((t) => t.length)) }, (_, i) => {
    const lag = i + 1;
    return {
      lag,
      correct: fit.filter((t) => t.observed === (lag <= t.length ? 1 - t.context : t.context)).length,
    };
  }).sort((a, b) => b.correct - a.correct);
  const best = candidates.filter((t) => t.correct === candidates[0].correct);
  const test = single.filter((t) => t.observed != null);
  const law = best.length === 1 ? best[0].lag : null;
  const check =
    law == null
      ? null
      : test.filter((t) => t.observed === (law === t.lag ? 1 - t.context : t.context)).length;
  const protocol = [];
  if (law != null)
    for (const context of [0, 1]) {
      for (const extra of [1, 2, 3, 4, 5, 6, 7, 9])
        for (const target of [true, false]) {
          if (extra === law) continue;
          const substitutions = target ? [extra, law] : [extra];
          protocol.push({ context, substitutions, expected: target ? 1 - context : context });
        }
    }
  return { code, refs, best, fit: fit.length, test: test.length, check, protocol };
});
publish('AN389.json', { laws });
for (const x of laws) console.log(x.code, x.best, x.fit, x.test, x.check, x.protocol.length);
