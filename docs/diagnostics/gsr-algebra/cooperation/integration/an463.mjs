import { read, publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import { store, unpack } from './an352-io.mjs';
import { opening, outcome } from '../../../../../src/gsa/opening-laws.mjs';
import { sceneConditions } from '../../../../../src/gsa/opening-reaction.mjs';
const screens = [];
const data = [],
  seen = new Set(),
  dev = read('AN457.json').partitions.development;
for (const id of ['AN349', 'AN397', 'AN433', 'AN435', 'AN445', 'AN446']) {
  const k = id + '-fresh';
  for (const g of unpack(k, read(k + '.json').sha)) {
    if (!dev.includes(g.fold)) continue;
    const used = new Set();
    for (const [i, cmd] of g.commands.entries()) {
      const [frame, l, score, , legal] = g.frames[i],
        [next, n, total, status] = g.frames[i + 1];
      if (l !== n || score !== total || status !== 'NOT_FINISHED') continue;
      const command = JSON.stringify([l, cmd.id, cmd.data ?? null]);
      if (used.has(command)) continue;
      used.add(command);
      const prefix = hash([frame, legal, cmd]);
      if (seen.has(prefix)) continue;
      seen.add(prefix);
      const initial = opening(frame, cmd, legal),
        t = sceneConditions(initial);
      const outcomes = outcome(frame, next);
      if (outcomes.size)
        screens.push({
          t,
          f: g.fold,
          ref: prefix,
          y: [...outcomes.values()].some((v) => v.some(Boolean)) ? 1 : 2,
          w: 1,
        });
      for (const { role, ...x } of initial) {
        const actual = outcomes.get(role);
        if (!actual) continue;
        data.push({ ...x, actual, f: g.fold, ref: hash([prefix, role]), prefix, first: i === 0 });
      }
    }
  }
}
const digest = store('AN463', data);
const stats = {
  n: data.length,
  mobile: data.filter((x) => x.actual.some(Boolean)).length,
  events: seen.size,
  folds: new Set(data.map((x) => x.f)).size,
};
publish('AN463.json', { digest, stats });
console.log(stats);

publish('AN463-scenes.json', { digest: store('AN463-scenes', screens) });
