import { InquiryMap } from '../../../../../src/gsa/inquiry-map.mjs';
import { replays } from './an289-receipts.mjs';
import { read, publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
const manifest = read('AN313.json');
const choices = [];
for await (const g of replays()) {
  const spec = manifest.games.find((s) => s.code === g.code);
  if (spec.split !== 'development') continue;
  let selected;
  for (const [start, end] of spec.episodes) {
    const map = new InquiryMap();
    for (let i = start; i < end; i++) {
      const at = hash(g.packets[i][0]);
      for (const edge of map.routes(at)) {
        if (edge.to === at) continue;
        const plan = map.choose(at, edge.to, 4);
        if (plan.mode !== 'probe') continue;
        const avoid = map.choose(at, edge.to, 1);
        const legal = [plan.probe, edge].every((e) => g.packets[i][5].includes(e.action.id));
        if (!legal) continue;
        selected = {
          code: g.code,
          start,
          i,
          plan,
          avoid,
          at,
          level: g.packets[i][2],
          goal: edge.to,
          prefix: g.effects.slice(0, i).map((e) => e[1]),
          digest: hash(g.packets[i]),
        };
        break;
      }
      if (selected) break;
      map.record(at, g.effects[i][1], hash(g.packets[i + 1][0]));
    }
    if (selected) break;
  }
  if (selected) choices.push(selected);
}
choices.sort((a, b) => a.i - b.i);
publish('AN339.json', { passive: read('AN297.json').scope.passive, choices });
console.log(
  choices.length,
  choices.slice(0, 5).map((p) => [p.code, p.i, p.plan.cost]),
);
