import { games, start, comparable, progress } from './an469-native.mjs';
import { publish } from './an316-io.mjs';
import { store } from './an352-io.mjs';
import { outcome } from '../../../../../src/gsa/opening-laws.mjs';
import { hash } from './an313-receipts.mjs';
const sources = [],
  unavailable = [];
for (const g of games.filter((g) => g.split === 'development'))
  for (const level of [2, 3]) {
    let scene;
    try {
      scene = await start(g.code, level);
    } catch (e) {
      unavailable.push([g.code, level, String(e.message).slice(0, 100)]);
      continue;
    }
    const { b, commands } = scene,
      rows = [];
    for (const c of commands) {
      const { end } = await scene.run(c);
      rows.push({
        c,
        actual: comparable(b, end) ? Object.fromEntries(outcome(b.frame, end.frame)) : null,
        progress: progress(b, end),
      });
    }
    sources.push({
      fold: g.fold,
      code: g.code,
      level,
      scene: hash(b.frame),
      frame: b.frame,
      legal: b.availableActionIds,
      rows,
    });
  }
const stats = {
  scenes: sources.length,
  actions: sources.flatMap((g) => g.rows).length,
  families: new Set(sources.map((t) => t.fold)).size,
};
publish('AN469.json', { digest: store('AN469', sources), stats, unavailable });
console.log(stats, unavailable.length);
